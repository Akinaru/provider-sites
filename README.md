# Provider sites

One website per slot provider (Aki Labs, Ouja Games, …). Same code and same art direction for every provider;
only the content changes. Each site only talks about its own games; the footer links to the other studios.

One more site, the **hub** `slots.akinaru.fr` (`PROVIDER=slots`, pages in `hub/`), lists every slot of every provider with its
thumbnail: the 10 latest on the home page, the full list on `/slots/` (no filters, owner 2026-12-17). It reads the same `content/` folder: a new slot JSON + tile is enough to appear there. Cards open the slot on its
own provider site. Slots are sorted by `status`, then by `released` (newest first). No Engine tile yet: `hub-tile.webp` (hub only).

| Provider | Folder | Domain | Slots |
|---|---|---|---|
| Aki Labs | `content/akilabs/` | akilabs.akinaru.fr | Kebab Babe, Astro Buddies, Carnival Snacks, Ice Cold Agent, Grumpy Mole |
| Ouja Games | `content/ouja/` | ouja.akinaru.fr | Cristiane Spa, Cocktail Mambo |
| Hot Brownie Games | `content/hotbrownie/` | hotbrowniegames.akinaru.fr | Angel Crush |
| Botl Games | `content/botl/` | botlgames.akinaru.fr | Hay Babe, Groove Bot |
| Palm Club | `content/palmclub/` | palmclub.akinaru.fr | none yet (the home shows the mark) |

Release dates and states of every slot: `aki-labs-journal/fiches-de-route/` (one spreadsheet per provider). Keep each slot's `status` in line with it.

## Pages
Home (gameplay videos in the hero), Games, one page per slot (video, how to play, features, bonus games,
gallery, FAQ), Studio, Work with us (services + project form), Contact (form), Responsible gaming.
SEO: titles and descriptions per page, canonical URLs, Open Graph, JSON-LD (Organization, WebSite, VideoGame +
VideoObject, FAQPage, BreadcrumbList, Service), `sitemap-index.xml`, `robots.txt`.

## Content
- `content/<provider>/provider.json`: name, domain, tagline, SEO description and keywords, story, values, colour.
- `content/<provider>/slots/<slot>.json`: texts, specs, tags, features, bonus games, FAQ, status
  (`order` 1 = newest, shown first; `live` = Out now, `soon` = Coming soon, `dev` = In the lab), `released` (date accepted by Engine, yyyy-mm-dd), `playUrl` (link to the game, optional).
- `content/<provider>/assets/<slot>/`: `tile.webp` (3:4 lobby tile, used in the game grids, see *Lobby tiles*), `key.webp` (16:9 key art), `card.webp` (fallback when there is no tile), `logo.webp`, `slide.webp`
  (hero background when there is no video), `scene-N.webp` (gallery), `gameplay.mp4` + `gameplay-poster.webp`, `sym/` (symbol art) and `bonus/` (bonus art) used by `symbols`, `features[].img` and `bonuses[].img` in the slot JSON.
- `content/<provider>/assets/studio/mark.svg`: the provider mark (white SVG, recoloured in CSS).

## Lobby tiles
The official 3:4 tile of a slot is always in the slot's own folder: `<slot>/thumbnails/<provider>_<slot>_3x4.png`
(e.g. `angel-crush/thumbnails/hot-brownie-games_angel-crush_3x4.png`). It is the tile uploaded to Stake Engine.
If it is not there, the slot is not on Engine yet: the site shows no tile for it (the card falls back to
`card.webp`) and the tile is added later. To copy the tiles into the site:
```
python3 scripts/sync_tiles.py      # then commit content/*/assets/*/tile.webp
```
Older slots without a `thumbnails/` folder (Grumpy Mole, Carnival Snacks, Ice Cold Agent) keep their committed tile.

## Slot art
`python3 scripts/import_slot_art.py [slot ...]` copies key, card, logo, slide and gallery from the slot folders.
Composed pictures it needs are kept in `art-source/` (key = `thumbnails/background-16x9.png` + `thumbnails/character.png`,
the logo is added on top by the page; Angel Crush logo = its in-game title parts put back together).

## Gameplay videos
Recorded from the real game build (silent headless Chrome + the slot's mock RGS, replay of a real book event):
```
node scripts/record_gameplay.mjs <slot-folder> <frames-dir> <max-seconds> <event-id> [mode]
python3 scripts/encode_gameplay.py <frames-dir> content/<provider>/assets/<slot>/gameplay.mp4
```
The slot needs a fresh `dist/` (`pnpm build` in the slot). Pick a big-win event id from `stake-upload/books_base.jsonl.zst`.

## Run locally
```
npm install
npm run dev                         # Aki Labs, http://127.0.0.1:4321 (no contact form in dev)
PROVIDER=ouja npm run dev           # Ouja Games
PROVIDER=hotbrownie npm run dev     # Hot Brownie Games
PROVIDER=botl npm run dev           # Botl Games
PROVIDER=palmclub npm run dev       # Palm Club
PROVIDER=slots npm run dev          # the hub, slots.akinaru.fr
npm run build && npm run serve      # production build + server with the form, http://127.0.0.1:4331
```

## Coolify
One application per provider, all from this repository (branch `main`):
- Build pack: Dockerfile. Port 80.
- Build argument: `PROVIDER=akilabs` (or `ouja`, `hotbrownie`, `botl`, `palmclub`, `slots` for the hub).
- Domain: `https://akilabs.akinaru.fr` (or `https://ouja.akinaru.fr`, `https://hotbrowniegames.akinaru.fr`, `https://botlgames.akinaru.fr`, `https://palmclub.akinaru.fr`). DNS: an `A` record per sub-domain
  (or a `*.akinaru.fr` wildcard) to the Coolify server.
- Contact form: messages always appear in the application logs. To receive them, add environment variables:
  `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO` (and `CONTACT_FROM`), and/or `CONTACT_WEBHOOK`
  (a Discord webhook URL).
- After a push to `main`, `hotbrownie`, `botl`, `palmclub` and `slots` redeploy by themselves. Start `akilabs` and `ouja` by hand
  in Coolify (project `slot-providers`), then check the sites.

## Add a provider
1. Copy `content/akilabs/provider.json` into `content/<new>/`, change the texts, domain, colour; add `assets/studio/mark.svg`.
2. Add a Coolify application (build argument `PROVIDER=<new>`, domain `https://<new>.akinaru.fr`).

Style rule (owner, 2026-12-17): cards are flat. No shadow and no bottom line on them. No "Out now" badge on the thumbnails (only "Coming soon" / "In the lab").

Fonts: Archivo Black and Bricolage Grotesque, both under the SIL Open Font License.
