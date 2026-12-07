# Provider sites

One website per slot provider (Aki Labs, Ouja Games, …). Same code and same art direction for every provider;
only the content changes. Each site only talks about its own provider: no link to or mention of the others.

| Provider | Folder | Domain | Slots |
|---|---|---|---|
| Aki Labs | `content/akilabs/` | akilabs.akinaru.fr | Carnival Snacks, Ice Cold Agent, Grumpy Mole |
| Ouja Games | `content/ouja/` | ouja.akinaru.fr | Tiki Twist |

## Pages
Home (gameplay videos in the hero), Games, one page per slot (video, how to play, features, bonus games,
gallery, FAQ), Studio, Work with us (services + project form), Contact (form), Responsible gaming.
SEO: titles and descriptions per page, canonical URLs, Open Graph, JSON-LD (Organization, WebSite, VideoGame +
VideoObject, FAQPage, BreadcrumbList, Service), `sitemap-index.xml`, `robots.txt`.

## Content
- `content/<provider>/provider.json`: name, domain, tagline, SEO description and keywords, story, values, colour.
- `content/<provider>/slots/<slot>.json`: texts, specs, tags, features, bonus games, FAQ, status
  (`order` 1 = newest, shown first; `live` = Out now, `soon` = Coming soon, `dev` = In the lab), `playUrl` (link to the game, optional).
- `content/<provider>/assets/<slot>/`: `tile.webp` (3:4 lobby tile, used in the game grids), `key.webp` (16:9 key art), `card.webp` (fallback when there is no tile), `logo.webp`, `slide.webp`
  (hero background when there is no video), `scene-N.webp` (gallery), `gameplay.mp4` + `gameplay-poster.webp`, `sym/` (symbol art) and `bonus/` (bonus art) used by `symbols`, `features[].img` and `bonuses[].img` in the slot JSON.
- `art-source/`: masters of the pictures made for the site (Tiki Twist tile: ChatGPT bridge, prompt next to it).
- `content/<provider>/assets/studio/mark.svg`: the provider mark (white SVG, recoloured in CSS).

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
npm run build && npm run serve      # production build + server with the form, http://127.0.0.1:4331
```

## Coolify
One application per provider, all from this repository (branch `main`):
- Build pack: Dockerfile. Port 80.
- Build argument: `PROVIDER=akilabs` (or `ouja`).
- Domain: `https://akilabs.akinaru.fr` (or `https://ouja.akinaru.fr`). DNS: an `A` record per sub-domain
  (or a `*.akinaru.fr` wildcard) to the Coolify server.
- Contact form: messages always appear in the application logs. To receive them, add environment variables:
  `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO` (and `CONTACT_FROM`), and/or `CONTACT_WEBHOOK`
  (a Discord webhook URL).
- Every push to `main` redeploys every provider site.

## Add a provider
1. Copy `content/akilabs/provider.json` into `content/<new>/`, change the texts, domain, colour; add `assets/studio/mark.svg`.
2. Add a Coolify application (build argument `PROVIDER=<new>`, domain `https://<new>.akinaru.fr`).

Fonts: Archivo Black and Bricolage Grotesque, both under the SIL Open Font License.
