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
- `images/` — empty on purpose. Drop portraits here later.
- `chat.html`, `chat.js`, `config.js`, `personas.js` — the Meet the Crew chat (see below)
- `worker/` — the optional chat relay (Cloudflare Worker)

A little vanilla JavaScript hides a missing portrait so the monogram fallback can show. The page reads fine with scripting turned off; a missing image may briefly show a broken-image mark until the script runs.

## Meet the Crew chat

`chat.html` lets visitors pick a crew member and talk with them in character. Crew cards link to it ("Talk to ...").

- `config.js` — the only setting: `CHAT_ENDPOINT`. **Leave it empty for PRACTICE MODE** (a few canned in-character lines per crew member, nothing is sent anywhere; a small "Practice mode" note shows under the chat). Set it to the relay's web address to go live.
- `personas.js` — the shared rules and a short character brief per crew member, built only from the roster above. The same file also feeds the practice-mode lines.
- `chat.js` — the chat page (picker, typing indicator, Enter to send, short in-memory history sent with each request).
- `worker/` — a small Cloudflare Worker relay that holds the Grok (xAI) API key, looks up the persona on the server, trims history, caps reply length, rate-limits and calls xAI. **No API key ever goes in the website files.** See `worker/README.md` for plain step-by-step setup, including setting a spending limit.

Tests (no real key needed): `node --test worker/worker.test.mjs`.

If you edit `personas.js`, run `node worker/sync-personas.mjs` so the relay gets the same copy.

## Adding crew portraits

Place a photograph at `images/<slug>.jpg`. The card is already wired for that path. If the file is missing, a gold-ringed circle shows the character's monogram instead.

Slugs:

- `motomo-windstalker.jpg`
- `silver.jpg`
- `sablecross.jpg`
- `nightfang.jpg`
- `thunder.jpg`
- `mossfang.jpg`
- `reggie-frostworth.jpg`
- `lumin.jpg`
- `sage.jpg`
- `moonfang.jpg`
- `remy-starfox.jpg`
- `brock.jpg`
- `slider.jpg`
- `wah.jpg`
- `cooper.jpg`
- `ash.jpg`
- `monty.jpg`
- `brother-silver.jpg`
- `brother-riff.jpg`
- `sister-solana.jpg`

Square or slightly tall images crop most kindly in the circle.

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
