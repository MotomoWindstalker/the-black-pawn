# The Black Pawn

A first-draft static website for **The Black Pawn**, the pirate ship and found-family world of Motomo Windstalker — AI video artist, writer, musician and producer. He shares the voyages on TikTok as [@starwolven](https://www.tiktok.com/@starwolven).

This folder is meant to be published later with GitHub Pages, as a work link for a Grok for Builders application.

## How to open it

There is no build step and no package install. Open `index.html` in a browser, or serve the folder from its root:

```
python3 -m http.server
```

For GitHub Pages, publish the repository from the root of this folder (the folder that contains `index.html`), not from a `docs`, `dist`, `build`, or `out` directory.

## What is in this folder

- `index.html` — the page
- `styles.css` — all layout and the moonlit look
- `emblem.svg` — the flag emblem (white wolf head over crossed sabers)
- `favicon.svg` — the same emblem, used as the tab icon
- `fonts/` — bundled Cinzel and Cormorant Garamond (SIL Open Font License). The live page does not call any font or script CDN. The only outside call is the chat relay, and only after `CHAT_ENDPOINT` is set.
- `images/` — a round-cropped portrait for each crew member who has a picture, named after the crew member (for example `sister-echo.jpg`). Anyone without a picture shows a gold-ringed monogram instead.
- `chat.html`, `chat.js`, `config.js`, `personas.js` — the Meet the Crew chat (see below)
- `captain.html`, `captain.js` — The Captain page, a gallery of Motomo's forms with a lightbox (images in `images/captain/`; add a form by adding one entry to the list in `captain.js`)
- `forms.html`, `forms.js` — The Captain's Many Forms, a gallery of Motomo's looks
- `worker/` — the optional chat relay (Cloudflare Worker)

Crew members without a picture simply show their monogram. The page reads fine with scripting turned off.

## Meet the Crew chat

`chat.html` lets visitors pick a crew member and talk with them in character. Crew cards link to it ("Talk to ...").

- `config.js` — the only setting: `CHAT_ENDPOINT`. **Leave it empty for PRACTICE MODE** (a few canned in-character lines per crew member, nothing is sent anywhere; a small "Practice mode" note shows under the chat). Set it to the relay's web address to go live.
- `personas.js` — the shared rules and a short character brief per crew member, built from the crew manifest. The same file also feeds the practice-mode lines.
- `chat.js` — the chat page (picker, typing indicator, Enter to send, short in-memory history sent with each request).
- `worker/` — a small Cloudflare Worker relay that holds the Grok (xAI) API key, looks up the persona on the server, trims history, caps reply length, rate-limits and calls xAI. **No API key ever goes in the website files.** See `worker/README.md` for plain step-by-step setup, including setting a spending limit.

Tests (no real key needed): `node --test worker/worker.test.mjs`.

If you edit `personas.js`, run `node worker/sync-personas.mjs` so the relay gets the same copy.

## The Captain's Many Forms

`forms.html` is a gallery of Captain Motomo Windstalker's looks. His appearance is always shifting, and this page is meant to grow with him.

To add a form, open `forms.js` and add an entry to the `FORMS` list (`slug`, `name`, and `blurb`). Then place a tall portrait at `images/forms/<slug>.jpg`. If the picture is not there yet, the tile shows a quiet placeholder with the ship's emblem until a portrait arrives. Keep the wording free of digits and number words, and keep every form anthropomorphic (Brother Dash, the only feral soul on the ship, is not a Motomo form).

## Adding or changing a crew portrait

Each portrait is a square JPG named after the crew member's short web name (the last part of their chat link, for example `chat.html?c=sister-echo` uses `images/sister-echo.jpg`). Replace the file to change a picture. To give someone a picture for the first time, add the JPG to `images/`, add an `<img>` line to their card in `index.html` (copy any card that already has one), and set `img: true` for them in `personas.js`. Square images, with the face in the upper middle, crop most kindly in the circle.

## Crew section — draft for Motomo to correct

**The crew roster, roles, groupings, and short descriptions are a first draft and should be reviewed and corrected by Motomo.** Nothing here is final lore. In particular, please check:

- Who sits under Captains & Officers, Crew, and Friends of the Ship
- Official titles (including First Mate, Second Mate, and Third Mate)
- Short bios, which stay close to known notes and use only light flavor wording
- Names, spellings, and epithets (including Daddy Ace, the Copper Comet, the Verdant Haven, and the Healing Order)

Please amend freely. The site is a starting point, not a lock.

## Design

A moonlit night sea: deep navy and black, warm lantern-gold, a CSS star field and moon, and gentle waves under the hero. Headings use Cinzel for a carved, ship-plaque feel; body text uses Cormorant Garamond. The flag emblem is a white wolf-head silhouette over crossed sabers on black, drawn in SVG. The layout is mobile-first, for fans arriving from TikTok on a phone.

Visible page text avoids digits and number words, in keeping with Motomo's standing rule. Official ranks such as First Mate are kept as titles and may be reworded if he prefers.

## License notes

Site copy is Motomo Windstalker's world and should not be republished as original work by anyone else without his say-so. The bundled fonts remain under the SIL Open Font License; see `fonts/LICENSE.txt`.
