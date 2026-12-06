/*
 * The Black Pawn — chat relay (Cloudflare Worker).
 *
 * The website sends  POST { character, messages }  here. This worker:
 *   - checks the request comes from your website (CORS / Origin),
 *   - looks up the character's system prompt on the server (visitors cannot change it),
 *   - trims the history and caps the reply length,
 *   - applies a basic per-visitor rate limit,
 *   - calls the xAI API with the secret key (the key never reaches the browser),
 *   - and sends back  { reply }.
 *
 * Settings come from wrangler.toml [vars]; the key comes from the secret XAI_API_KEY.
 */
import PERSONAS from "./personas.js";

const DEFAULTS = {
  MODEL: "grok-4.20-0309-non-reasoning",
  API_STYLE: "responses", // "responses" (xAI's current API) or "chat" (older chat completions)
  XAI_BASE_URL: "https://api.x.ai/v1",
  MAX_OUTPUT_TOKENS: 220, // reply length cap sent to xAI
  MAX_HISTORY_MESSAGES: 10, // most recent messages kept
  MAX_MESSAGE_CHARS: 400, // each message is cut to this length
  RATE_PER_MINUTE: 10, // per visitor address
  RATE_PER_HOUR: 60,
  UPSTREAM_TIMEOUT_MS: 20000,
};
const HARD_MAX_OUTPUT_TOKENS = 400; // even a bad setting can't go above this

// ---- small helpers -------------------------------------------------------

function num(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function settings(env) {
  return {
    model: (env.MODEL || DEFAULTS.MODEL).trim(),
    apiStyle: (env.API_STYLE || DEFAULTS.API_STYLE).trim().toLowerCase() === "chat" ? "chat" : "responses",
    baseUrl: (env.XAI_BASE_URL || DEFAULTS.XAI_BASE_URL).replace(/\/+$/, ""),
    maxOutputTokens: Math.min(num(env.MAX_OUTPUT_TOKENS, DEFAULTS.MAX_OUTPUT_TOKENS), HARD_MAX_OUTPUT_TOKENS),
    maxHistory: Math.floor(num(env.MAX_HISTORY_MESSAGES, DEFAULTS.MAX_HISTORY_MESSAGES)),
    maxChars: Math.floor(num(env.MAX_MESSAGE_CHARS, DEFAULTS.MAX_MESSAGE_CHARS)),
    perMinute: Math.floor(num(env.RATE_PER_MINUTE, DEFAULTS.RATE_PER_MINUTE)),
    perHour: Math.floor(num(env.RATE_PER_HOUR, DEFAULTS.RATE_PER_HOUR)),
    timeoutMs: num(env.UPSTREAM_TIMEOUT_MS, DEFAULTS.UPSTREAM_TIMEOUT_MS),
  };
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGIN || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (origin) Object.assign(headers, corsHeaders(origin));
  return new Response(JSON.stringify(body), { status, headers });
}

// ---- basic rate limiting (kept in memory; best-effort per worker instance) ----

const hits = new Map(); // ip -> array of timestamps (ms)

function rateLimited(ip, cfg, now = Date.now()) {
  const hourAgo = now - 3600 * 1000;
  const minuteAgo = now - 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => t > hourAgo);
  const inMinute = list.filter((t) => t > minuteAgo).length;
  if (inMinute >= cfg.perMinute || list.length >= cfg.perHour) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (!times.length || times[times.length - 1] <= hourAgo) hits.delete(key);
    }
  }
  return false;
}

export function _resetRateLimits() {
  hits.clear();
}

// ---- request cleaning ------------------------------------------------------

export function cleanMessages(raw, cfg) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") continue;
    // Visitors may only send their own lines and the character's earlier replies.
    // Any "system" (or other) role is dropped, so the persona can't be rewritten.
    if (m.role !== "user" && m.role !== "assistant") continue;
    if (typeof m.content !== "string") continue;
    const text = m.content.replace(/\s+/g, " ").trim().slice(0, cfg.maxChars);
    if (!text) continue;
    out.push({ role: m.role, content: text });
  }
  const trimmed = out.slice(-cfg.maxHistory);
  // The conversation must start with the visitor and end with the visitor.
  while (trimmed.length && trimmed[0].role !== "user") trimmed.shift();
  if (!trimmed.length || trimmed[trimmed.length - 1].role !== "user") return null;
  return trimmed;
}

// ---- calling xAI -----------------------------------------------------------

export function buildUpstream(persona, messages, cfg) {
  if (cfg.apiStyle === "chat") {
    return {
      url: cfg.baseUrl + "/chat/completions",
      body: {
        model: cfg.model,
        messages: [{ role: "system", content: persona.prompt }, ...messages],
        max_tokens: cfg.maxOutputTokens,
        temperature: 0.8,
        stream: false,
      },
    };
  }
  return {
    url: cfg.baseUrl + "/responses",
    body: {
      model: cfg.model,
      input: [{ role: "system", content: persona.prompt }, ...messages],
      max_output_tokens: cfg.maxOutputTokens,
      temperature: 0.8,
      store: false, // don't keep the visitors' chats on xAI's servers
    },
  };
}

export function extractReply(data) {
  if (!data || typeof data !== "object") return "";
  // Responses API
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  if (Array.isArray(data.output)) {
    const parts = [];
    for (const item of data.output) {
      if (item && item.type === "message" && Array.isArray(item.content)) {
        for (const c of item.content) {
          if (c && typeof c.text === "string" && (c.type === "output_text" || c.type === "text")) parts.push(c.text);
        }
      }
    }
    if (parts.length) return parts.join("").trim();
  }
  // Chat completions API
  const msg = data.choices && data.choices[0] && data.choices[0].message;
  if (msg && typeof msg.content === "string") return msg.content.trim();
  return "";
}

// ---- main handler ----------------------------------------------------------

export default {
  async fetch(request, env) {
    const origins = allowedOrigins(env);
    const origin = request.headers.get("Origin") || "";
    const originOk = origins.includes(origin);

    if (request.method === "OPTIONS") {
      return originOk ? new Response(null, { status: 204, headers: corsHeaders(origin) }) : new Response(null, { status: 403 });
    }
    if (request.method !== "POST") {
      return json({ error: "Use POST." }, 405, originOk ? origin : "");
    }
    if (!origins.length) {
      return json({ error: "The relay is not set up yet (ALLOWED_ORIGIN is empty)." }, 500, "");
    }
    if (!originOk) {
      return json({ error: "This website is not allowed to use the relay." }, 403, "");
    }
    if (!env.XAI_API_KEY) {
      return json({ error: "The relay is not set up yet (XAI_API_KEY is missing)." }, 500, origin);
    }

    const cfg = settings(env);

    const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown";
    if (rateLimited(ip, cfg)) {
      return json({ error: "Easy there, the crew needs a moment. Please try again shortly." }, 429, origin);
    }

    let payload;
    try {
      const text = await request.text();
      if (text.length > 20000) return json({ error: "That message is too large." }, 413, origin);
      payload = JSON.parse(text);
    } catch (e) {
      return json({ error: "Could not read that request." }, 400, origin);
    }

    const slug = payload && typeof payload.character === "string" ? payload.character : "";
    const persona = Object.prototype.hasOwnProperty.call(PERSONAS.BY_SLUG, slug) ? PERSONAS.BY_SLUG[slug] : null;
    if (!persona) return json({ error: "Unknown crew member." }, 400, origin);

    const messages = cleanMessages(payload.messages, cfg);
    if (!messages) return json({ error: "Please send a message to start." }, 400, origin);

    const upstream = buildUpstream(persona, messages, cfg);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
    let res;
    try {
      res = await fetch(upstream.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.XAI_API_KEY },
        body: JSON.stringify(upstream.body),
        signal: controller.signal,
      });
    } catch (e) {
      return json({ error: "The crew could not be reached. Please try again." }, 504, origin);
    } finally {
      clearTimeout(timer);
    }

    if (!res.ok) {
      // Never pass xAI's error text through; it can mention account details.
      const status = res.status === 429 ? 503 : 502;
      return json({ error: "The crew is busy right now. Please try again in a moment." }, status, origin);
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      return json({ error: "The crew sent back something garbled. Please try again." }, 502, origin);
    }
    const reply = extractReply(data).slice(0, 700);
    if (!reply) return json({ error: "The crew had nothing to say. Please try again." }, 502, origin);
    return json({ reply }, 200, origin);
  },
};
