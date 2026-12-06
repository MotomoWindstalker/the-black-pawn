# Chat relay for "Meet the Crew" — setup guide

This small program sits between your website and Grok. Your website talks to it, it talks to Grok with your secret key, and it sends the crew member's answer back. **Your key stays inside the relay and never goes on the website.**

You do this once. It takes about thirty minutes and costs pennies to run. You do not need to write any code. You will copy, paste and click.

---

## What you will need

- A free **xAI** account (where Grok's API lives)
- A free **Cloudflare** account (where the relay runs)
- Your GitHub Pages website address (for example `https://yourname.github.io`)
- A computer (Mac, Windows or Linux) where you can install a program

---

## Step 1. Get your Grok key and put a safety limit on spending

1. Go to **https://console.x.ai** and sign in (or sign up).
2. Open **Billing**, then **API spend management** (it may also be called **API Credits**).
3. **Buy a small amount of prepaid credits**, for example five or ten dollars. This is your safety net: the API only spends what you pre-bought. Once the credits run out, the chat simply stops working until you add more. Nothing can surprise-charge you.
4. On that same page, find the **invoiced billing limit** and leave it at **zero** (the default). Zero means "never bill me beyond my prepaid credits." That is your spending limit.
5. If **Auto top-up** is switched on, either turn it **off**, or set the **maximum top-up per month** to a small amount you are happy with.
6. Open **API Keys**, click **Create API key**, and give it a name like `black-pawn-chat`.
7. **Copy the key right away.** It is shown only once. Paste it into a password manager or a private note.
   - Never paste this key into the website files, into GitHub, or into a chat with anyone.
   - If it ever leaks, go back to API Keys, delete it, and make a new one.

**What it costs (rough estimate):** each reply uses roughly a tenth of a cent. Five dollars should cover a few thousand messages. Check the **Usage** page in the console now and then to see the real numbers. The latest prices are at https://docs.x.ai/developers/models.

---

## Step 2. Make a free Cloudflare account

1. Go to **https://dash.cloudflare.com/sign-up** and sign up. The free plan is enough.
2. Verify your email address if it asks.

---

## Step 3. Install Node.js (a free helper program)

1. Go to **https://nodejs.org**.
2. Download the **LTS** version and install it, accepting the defaults.
3. To check it worked, open a terminal:
   - **Mac:** open the app called **Terminal**.
   - **Windows:** open **PowerShell** from the Start menu.
4. Type `node --version` and press Enter. You should see a version number.

---

## Step 4. Tell the relay which website may use it

1. Open the file `worker/wrangler.toml` in any text editor (Notepad or TextEdit is fine).
2. Find this line:

   ```
   ALLOWED_ORIGIN = "https://YOURNAME.github.io"
   ```

3. Replace `https://YOURNAME.github.io` with your own website address. Rules:
   - Use only the front part: **`https://yourname.github.io`**, with **no `/` at the end and no folder name after it**, even if your site lives at `yourname.github.io/the-black-pawn`.
   - If you also want to try the chat on your own computer later, you can list two addresses with a comma, like `"https://yourname.github.io,http://localhost:8000"`.
4. Save the file.

---

## Step 5. Put the relay online

In your terminal, move into the `worker` folder. The easiest way: type `cd ` (the letters c, d and a space), then drag the `worker` folder from your file window into the terminal, and press Enter.

Now run these, one at a time, pressing Enter after each:

1. **Log in to Cloudflare**

   ```
   npx wrangler login
   ```

   If it asks to install something, press `y` and Enter. Your web browser opens. Click **Allow**. Then go back to the terminal.

2. **Put the relay online**

   ```
   npx wrangler deploy
   ```

   - The first time, it may ask you to **choose a name for your free workers.dev address**. Pick something short, like your name.
   - When it finishes, it prints a web address that looks like:

     ```
     https://black-pawn-chat.yourname.workers.dev
     ```

   **Copy that address.** You need it in Step 7.

3. **Give the relay your secret key**

   ```
   npx wrangler secret put XAI_API_KEY
   ```

   When it asks for the value, **paste your Grok key** and press Enter. (You will not see the letters appear. That is normal and keeps it private.)

That is the whole install. The key is now stored safely inside Cloudflare.

---

## Step 6. Check the relay is awake

1. Paste your `workers.dev` address into your web browser.
2. You should see a short message saying **Use POST.** That means it is running. (It is meant to be picky; only your website can really talk to it.)

---

## Step 7. Connect your website to the relay

1. Open the file **`config.js`** in the main website folder (not in `worker`).
2. Change this line:

   ```
   const CHAT_ENDPOINT = "";
   ```

   to your address, for example:

   ```
   const CHAT_ENDPOINT = "https://black-pawn-chat.yourname.workers.dev";
   ```

3. Save it and upload (commit) the change to GitHub. After a minute or two, your live website is in **live mode**: the small "Practice mode" note under the chat disappears and the crew answer through Grok.

If you ever want to switch back to practice mode, set it back to `""`.

---

## Changing things later

**Use a different Grok model.** Open `worker/wrangler.toml`, change the line `MODEL = "..."`, save, and run `npx wrangler deploy` again. The default is `grok-4.20-0309-non-reasoning`, a quick Grok model that answers directly. Current model names are listed at https://docs.x.ai/developers/models.

**Change how a crew member talks.** Edit `personas.js` in the main folder. Then, from the main website folder, run `node worker/sync-personas.mjs` to copy it into the relay, and run `npx wrangler deploy` from the `worker` folder.

**Make replies longer or shorter.** In `wrangler.toml`, change `MAX_OUTPUT_TOKENS` (the default is 220, about a few sentences; the relay never allows more than 400).

**Slow down heavy use.** `RATE_PER_MINUTE` and `RATE_PER_HOUR` limit how many messages one visitor can send.

**Turn it all off.** Either delete the worker in the Cloudflare dashboard (Workers & Pages), or delete the API key in the xAI console. The website falls back to an error message in chat; set `CHAT_ENDPOINT` back to `""` for practice mode.

---

## If something goes wrong

| What you see | What it means | Fix |
| --- | --- | --- |
| Chat says "The wind swallowed that message" | The website could not reach the relay | Check the address in `config.js` is exactly the one from Step 5 |
| Browser error mentions **CORS**, or the relay answers "not allowed" | `ALLOWED_ORIGIN` does not match your website | Redo Step 4: only `https://yourname.github.io`, no slash, no folder. Then run `npx wrangler deploy` again |
| "The relay is not set up yet (XAI_API_KEY is missing)" | The secret was not saved | Run `npx wrangler secret put XAI_API_KEY` again |
| "The crew is busy right now" | Grok refused the request, often because the credits ran out or the key is wrong | Check credits on the xAI Billing page and that the key is still active in API Keys |
| "Easy there, the crew needs a moment" | One visitor sent too many messages quickly | Wait a minute. It protects your credits |

---

## Good to know (the honest bits)

- The "allowed website" check stops other **websites** from using your relay in a browser. It cannot stop someone determined who calls the relay directly from a script. That is why the **prepaid credits with a zero invoiced limit** in Step 1 matters: it is the real ceiling on cost.
- The per-visitor rate limit is basic and lives in the relay's memory, so it can reset when Cloudflare restarts the relay. It is a speed bump, not a vault.
- The relay does not store chats. Each request asks xAI not to keep them (`store: false`). The crew only remembers the last few messages, sent along with each request.
- The crew are fictional. The rules built in tell them to stay friendly and PG-13, avoid numbers and Christmas, and politely decline questions about the real people behind the stories. Language models can still occasionally slip, so give the chat a try yourself first.

---

## For the curious (developers)

- `worker.js`: the relay. `personas.js`: the persona prompts, copied from the main folder by `sync-personas.mjs`. `wrangler.toml`: settings.
- The relay calls xAI's **Responses API** (`POST https://api.x.ai/v1/responses`), which xAI recommends over the older Chat Completions API. If you need the older endpoint, set `API_STYLE = "chat"` in `wrangler.toml`; the relay then calls `/v1/chat/completions` instead.
- Tests (no real key, `fetch` mocked): from the main website folder run `node --test worker/worker.test.mjs`.
- Try it locally with a fake key: `npx wrangler dev --local --var XAI_API_KEY:fake-key`.
