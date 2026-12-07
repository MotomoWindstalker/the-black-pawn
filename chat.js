/* The Black Pawn — "Meet the Crew" chat. Plain JavaScript, no libraries. */
(function () {
  "use strict";

  var cfg = { endpoint: (typeof CHAT_ENDPOINT === "string" ? CHAT_ENDPOINT : "").trim() };
  var PRACTICE = cfg.endpoint === "";
  var MAX_SENT = 10; // how many recent messages are sent along with each request
  var MAX_KEPT = 24; // how many are remembered in memory per crew member
  var TIMEOUT_MS = 25000;

  var data = (window.PERSONAS || {});
  var list = data.LIST || [];
  var bySlug = data.BY_SLUG || {};

  var $ = function (id) { return document.getElementById(id); };
  var picker = $("picker"), panel = $("panel"), head = $("panel-head"), empty = $("panel-empty");
  var log = $("log"), typing = $("typing"), typingLabel = $("typing-label");
  var composer = $("composer"), input = $("input"), sendBtn = $("send"), note = $("note");

  var current = null;
  var histories = {}; // slug -> [{role, content}]  (kept in memory only)
  var practiceIndex = {}; // slug -> next canned line
  var busy = false;

  // ---- portraits (an image if one exists, otherwise a gold-ringed monogram) ----
  function portrait(p, size) {
    var el = document.createElement("div");
    el.className = "portrait portrait--" + size;
    el.setAttribute("data-initials", p.initials);
    if (p.img) {
      var img = document.createElement("img");
      img.alt = "";
      img.src = "images/" + p.slug + ".jpg";
      img.addEventListener("error", function () { img.hidden = true; });
      el.appendChild(img);
    }
    return el;
  }

  // ---- picker ----
  list.forEach(function (p, idx) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pick";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.setAttribute("data-slug", p.slug);
    b.tabIndex = idx === 0 ? 0 : -1;
    b.appendChild(portrait(p, "sm"));
    var label = document.createElement("span");
    label.className = "pick__name";
    label.textContent = p.shortName;
    b.appendChild(label);
    b.addEventListener("click", function () { select(p.slug, true); });
    picker.appendChild(b);
  });

  // ---- tabs: show everyone, or one part of the crew at a time ----
  var tabsEl = $("picker-tabs");
  var groups = data.GROUPS || [];
  var activeGroup = "all";
  function showGroup(id) {
    activeGroup = id;
    Array.prototype.forEach.call(picker.querySelectorAll(".pick"), function (b) {
      var p = bySlug[b.getAttribute("data-slug")];
      b.hidden = !(id === "all" || (p && p.group === id));
    });
    if (tabsEl) {
      Array.prototype.forEach.call(tabsEl.querySelectorAll(".tab"), function (t) {
        t.setAttribute("aria-pressed", t.getAttribute("data-group") === id ? "true" : "false");
      });
    }
    // keep exactly one visible pick in the tab order
    var visible = picker.querySelectorAll(".pick:not([hidden])");
    var current_ = picker.querySelector(".pick.is-active:not([hidden])");
    Array.prototype.forEach.call(visible, function (b) { b.tabIndex = -1; });
    if (current_) current_.tabIndex = 0; else if (visible[0]) visible[0].tabIndex = 0;
    picker.scrollLeft = 0;
  }
  if (tabsEl && groups.length) {
    [{ id: "all", label: "Everyone" }].concat(groups).forEach(function (g) {
      var t = document.createElement("button");
      t.type = "button";
      t.className = "tab";
      t.setAttribute("data-group", g.id);
      t.setAttribute("aria-pressed", g.id === "all" ? "true" : "false");
      t.textContent = g.label;
      t.addEventListener("click", function () { showGroup(g.id); });
      tabsEl.appendChild(t);
    });
  } else if (tabsEl) {
    tabsEl.hidden = true;
  }

  picker.addEventListener("keydown", function (e) {
    var keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
    if (keys.indexOf(e.key) === -1) return;
    var buttons = Array.prototype.slice.call(picker.querySelectorAll(".pick:not([hidden])"));
    var i = buttons.indexOf(document.activeElement);
    if (i === -1) return;
    var next = (e.key === "ArrowRight" || e.key === "ArrowDown") ? i + 1 : i - 1;
    next = (next + buttons.length) % buttons.length;
    buttons[next].focus();
    e.preventDefault();
  });

  // ---- messages ----
  function addBubble(kind, text) {
    var row = document.createElement("div");
    row.className = "msg msg--" + kind;
    var bubble = document.createElement("p");
    bubble.className = "bubble";
    bubble.textContent = text; // textContent only: replies are never treated as HTML
    row.appendChild(bubble);
    log.appendChild(row);
    scrollDown();
    return row;
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function showTyping(on) {
    typing.hidden = !on;
    if (on && current) typingLabel.textContent = bySlug[current].shortName + " is typing";
    if (on) scrollDown();
  }

  function setBusy(on) {
    busy = on;
    sendBtn.disabled = on;
    composer.classList.toggle("is-busy", on);
  }

  // ---- choosing someone ----
  function select(slug, focus) {
    var p = bySlug[slug];
    if (!p) return;
    current = slug;
    if (activeGroup !== "all" && p.group !== activeGroup) showGroup(p.group);
    showTyping(false);
    setBusy(false);

    var buttons = picker.querySelectorAll(".pick");
    Array.prototype.forEach.call(buttons, function (b) {
      var on = b.getAttribute("data-slug") === slug;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.classList.toggle("is-active", on);
      b.tabIndex = on ? 0 : -1;
    });

    // header
    var old = $("panel-portrait");
    var fresh = portrait(p, "md");
    fresh.id = "panel-portrait";
    old.parentNode.replaceChild(fresh, old);
    $("panel-name").textContent = p.name;
    $("panel-role").textContent = p.role;
    head.hidden = false;
    empty.hidden = true;
    log.hidden = false;
    composer.hidden = false;
    input.placeholder = p.shortName.length <= 9 ? "Say something to " + p.shortName + "..." : "Say something...";

    // conversation (greeting first, then anything said earlier in this visit)
    log.textContent = "";
    addBubble("them", p.greeting);
    (histories[slug] || []).forEach(function (m) {
      addBubble(m.role === "user" ? "me" : "them", m.content);
    });

    try {
      if (window.history && history.replaceState) history.replaceState(null, "", "?c=" + encodeURIComponent(slug));
    } catch (e) { /* file:// pages may refuse; harmless */ }

    if (focus) {
      input.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  // ---- notes under the panel ----
  note.textContent = PRACTICE
    ? "Practice mode: these are a few pre-written lines, not a live conversation."
    : "Replies are written live by Grok, in character. Crew members are fictional.";
  note.classList.toggle("is-practice", PRACTICE);

  // ---- getting a reply ----
  function practiceReply(slug) {
    var lines = bySlug[slug].lines;
    var i = practiceIndex[slug] || 0;
    practiceIndex[slug] = (i + 1) % lines.length;
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(lines[i]); }, 900 + Math.floor(Math.random() * 500));
    });
  }

  function liveReply(slug, messages) {
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, TIMEOUT_MS);
    return fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ character: slug, messages: messages }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok || !body || typeof body.reply !== "string" || !body.reply) {
          var err = new Error((body && body.error) || "The wind swallowed that message. Please try again.");
          err.friendly = true;
          throw err;
        }
        return body.reply;
      });
    }).finally(function () { clearTimeout(timer); });
  }

  function send() {
    if (busy || !current) return;
    var text = input.value.replace(/\s+/g, " ").trim();
    if (!text) return;
    var slug = current;

    var hist = histories[slug] = histories[slug] || [];
    hist.push({ role: "user", content: text });
    if (hist.length > MAX_KEPT) hist.splice(0, hist.length - MAX_KEPT);
    addBubble("me", text);
    input.value = "";
    autosize();
    setBusy(true);
    showTyping(true);

    var work = PRACTICE ? practiceReply(slug) : liveReply(slug, hist.slice(-MAX_SENT));
    work.then(function (reply) {
      hist.push({ role: "assistant", content: reply });
      if (slug === current) addBubble("them", reply);
    }).catch(function (err) {
      var msg = err && err.friendly ? err.message : "The wind swallowed that message. Please try again.";
      if (slug === current) addBubble("error", msg);
    }).then(function () {
      if (slug === current) {
        showTyping(false);
        setBusy(false);
        input.focus({ preventScroll: true });
      }
    });
  }

  // ---- composer: Enter sends, Shift+Enter adds a new line ----
  function autosize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  }
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      send();
    }
  });
  composer.addEventListener("submit", function (e) {
    e.preventDefault();
    send();
  });

  // ---- a crew card link (chat.html?c=slug) opens that crew member straight away ----
  var wanted = "";
  try { wanted = new URLSearchParams(window.location.search).get("c") || ""; } catch (e) { /* ignore */ }
  if (wanted && bySlug[wanted]) {
    select(wanted, false);
    var active = picker.querySelector(".pick.is-active");
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
    // Arrived from a crew card: bring the picker and panel into view.
    setTimeout(function () { (tabsEl || picker).scrollIntoView({ block: "start", behavior: "smooth" }); }, 50);
  } else {
    var first = picker.querySelector(".pick:not([hidden])");
    if (first) first.tabIndex = 0;
  }
})();
