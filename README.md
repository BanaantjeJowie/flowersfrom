![Flowersfrom — a little bouquet, a lot of love](docs/img/banner.webp)

# Flowersfrom

> **A little bouquet, a lot of love.**

Flowersfrom is a self-hosted, interactive digital flower gift studio. You arrange a bouquet in a visual studio — picking illustrated SVG flowers, background, vibe, wrapping, ribbon, message and message animation — then publish it as a unique link. The recipient opens the link (no account needed), taps a closed gift box, watches it burst open and the bouquet bloom in, followed by the personalised message.

- **Production:** https://flowersfrom.banaantjejowie.com (Cloudflare Tunnel) https://flowersfrom.banaantjejowie.com
- **Stack:** React 18 + TypeScript + Vite + Framer Motion (client) · Node 22 + Express + PostgreSQL 16 (API) · Docker Compose behind nginx
- **Rendering:** strictly 2D — hand-illustrated SVG sprites, CSS layers, no WebGL/Three.js

---

## Screenshots

| Gift studio | Dashboard |
| --- | --- |
| ![Gift studio — arranging a bouquet](docs/img/studio.webp) | ![Dashboard — your bouquets](docs/img/dashboard.webp) |
| Arrange flowers on the canvas, pick wrapping, ribbon, scene, vibe, text and music mood from the side panels, then publish. | Every bouquet with its live links; search, duplicate or delete. |

| Gift page — closed box | Gift page — revealed bouquet |
| --- | --- |
| ![Gift page with the closed, tap-to-open gift box](docs/img/gift-closed.webp) | ![Gift page after opening the box — bouquet and message](docs/img/gift-open.webp) |
| The recipient gets a link with an illustrated gift box — tap to open. | The box bursts open, the bouquet blooms in and the message appears. |

| Mobile gift view | Sign in |
| --- | --- |
| <img src="docs/img/gift-mobile.webp" alt="Mobile gift view" width="240"> | ![Login page](docs/img/login.webp) |
| Mobile-first gift experience (iPhone safe areas, 100dvh, iOS audio unlock). | Invite-only accounts with light/dark theme. |

---

## Safari / iOS support

Works in desktop Safari and on iPhone/iPad (iOS Safari **15.4+**; iOS 16+ recommended):
- bundle & CSS compiled down to Safari 14 syntax (`build.target: ['es2020', 'safari14']`, `cssTarget: ['safari14']`) so older devices still parse it;
- `100dvh` fallbacks after `100vh` on the gift / login / studio pages; `-webkit-backdrop-filter` alongside `backdrop-filter`;
- iPhone safe areas (`env(safe-area-inset-*)`) on the gift page, login, dashboard header, studio toolbar, bottom sheet and mute button; `viewport-fit=cover` + web-app metas;
- form controls render at 16px on touch devices (no iOS focus zoom), tap highlight removed, `touch-action: manipulation`;
- sound: `webkitAudioContext` fallback, context created + resumed + unlocked **inside the tap** on the gift box, `navigator.audioSession.type = 'playback'` so music plays with the ring switch on (Safari 17+), music starts at the reveal from the already-running context;
- clipboard calls are guarded (`navigator.clipboard?.writeText(...).catch`), no APIs missing in Safari (no `Array.at`/`Object.hasOwn`/`crypto.randomUUID` etc. in the client).

## Features

| Area | What's there |
| --- | --- |
| **Gift studio** | Drag-to-arrange canvas, 37 illustrated SVG sprites (19 flowers, 9 foliage & branches, 9 fillers — incl. pampas, wheat, cotton, bunny tails, twigs, thistle, billy buttons —) with 139 colour variants, per-element scale/rotation/layer, optional stem per element (toggle in the Element tab — a stem curves from the head into the binding point, coloured to fit the element: green for fresh blooms, straw/tan for dried fillers, brown twigs for woody branches, the sprite's own branch colour for foliage), blooms sit tucked behind the wrapping paper/cone, undo/redo (Ctrl+Z / Ctrl+Shift+Z), keyboard nudge (arrows), Ctrl+S save, duplicate/remove |
| **Scene** | 10 backgrounds (solid, gradient, patterns, paper grain), 9 vibes — each a whole scene (ambient decoration: hearts, petals, sparkles, confetti, leaves or golden **shimmer**; motion feel; plus a suggested background & display font that follow when you haven't picked your own yet), 4 wrapping styles (cone, wrap, basket, none), 4 ribbon styles (bow, ribbon, twine, none) with colour palettes. The ribbon ties to the wrapping: each wrapping has its own tie line, band width, bow size and tail length (bow on the cone's top band, sash across the wrap, twine on the basket rim, small bow around the stems when unwrapped) |
| **Text** | Title, recipient, sender, main + secondary message, signature, 4 font families, 4 sizes, colour, alignment, position (below / over canvas), 6 message animations with delay |
| **Presets** | 15 built-in curated presets — Romantic, Spring Garden, Soft & Sweet, Wildflower Meadow, Sunshine, Pastel Dreams, Dried Meadow, Cottage Garden, **Elegant Ivory**, **Starlit Garden**, **Market Basket**, **Peach Sunset**, **Berry Bloom**, **Kitchen Table**, **Golden Hour** — each with its own wrapping/ribbon/typography/animation/sound mood; plus "save current bouquet as preset" (custom presets) |
| **Publishing** | Each publish creates an immutable snapshot + a 256-bit unguessable token → `/gift/<token>`. Re-publishing makes a new link; links can be revoked individually; the bouquet keeps evolving without changing sent gifts |
| **Gift experience** | Illustrated closed gift box (tap to open): a gold **tap sparkle** (ring pulse + twinkles at the bow) → bow lets go, body ribbon lifts, box squashes & springs back → lid pops with overshoot, hangs, then cartwheels off → warm glow + tapered light beams spill above the rim → a **twinkling sparkle fountain** (4-point stars, `+` crosses, dots; 30 twinkles) rises and drifts down → cross-fade to the bouquet card with a staggered bloom-in (stems grow into the wrapping) → animated message typography, drifting vibe decorations, replay button, `prefers-reduced-motion` support, mobile-first layout |
| **Accounts** | Invite-only multi-user: the first account is the **owner** (bootstrapped with the one-time `ADMIN_SETUP_TOKEN`); the owner creates single-use **invite links** (`/register?invite=<token>`, 1–30 day expiry, revocable) and members join with their own username + password. Everyone can change their own username/password on `/account`. Owner-only: team list, remove member (signed out immediately), invite management. scrypt hashing, Postgres sessions, login rate limiting (10 / 15 min) |
| **Sound & music** | Synthesised in the browser with WebAudio (no audio files): paper rustle, ribbon slide, box pop, whoosh, tap sparkle, sparkle-bell cascade, pad swell, message chime and a looping background tune. **Five choosable moods** — *Music box* (F major, dreamy), *Lullaby* (C major, slow), *Waltz* (G major oom-pah-pah, elegant), *Starlight* (D major, bright chimes), *Playful* (C major, bouncy plucks) — each with its own key, chord loop, tempo, timbre **and matching effect pitches** (pop, tap sparkle, burst, chime, bloom all in the same key). Music starts **with the reveal** (not on the tap). Studio → **Text** tab → *Opening sounds & music*: On/Off, mood chips, and a **▶ Preview** button that auditions the selected mood (opening sparkle → pop → burst → chime + ~6 s of its loop, no need to open the gift) (`animation.sound`, `animation.soundMood`; older snapshots default to on + music box). Mute button top-right on the gift page (`localStorage['ff-sound']`), pauses when the tab is hidden. |
| **Gift box** | The recipient opens one of six illustrated boxes — **Classic**, **Hat box** (round), **Boutique** (slim), **Kraft**, **Noir** (dark + gold pinstripes) and **Parcel** (stamp & string) — each with its own box colour and box-ribbon colour, picked in the studio's **Scene** tab with live thumbnails; stored as `bouquets.giftbox { style, color, ribbonColor }`, carried into snapshots (older snapshots fall back to the classic box in the vibe card colour). |
| **Editing** | Drag to move · **right-drag** or the **↻ knob** to rotate (knob works on touch) · **scroll wheel** to resize · arrow keys nudge · `[` `]` rotate · `+` `−` scale · undo/redo (gestures merge into one step) · rotate reset · layer order with rank · optional stem per element · presets |

---

## Repository layout

```
flowersfrom/
├── docker-compose.yml        # db + api + web
├── .env.example              # full environment contract
├── server/                   # Express + TypeScript API
│   ├── Dockerfile            # multi-stage node:22-alpine, non-root runtime
│   ├── migrations/          # 001_init.sql, 002_stems.sql, 003_accounts_invites.sql
│   ├── src/
│   │   ├── index.ts          # app assembly, sessions, security headers, migrations on boot
│   │   ├── routes.ts         # /api/* endpoints
│   │   ├── auth.ts           # scrypt hashing, admin guard
│   │   ├── catalog.ts        # single source of truth: flowers, backgrounds, vibes, presets → seeded to DB
│   │   ├── snapshot.ts       # immutable publish snapshot builder
│   │   ├── validation.ts     # zod schemas (hex colours, placement bounds, …)
│   │   ├── migrate.ts        # schema_migrations runner
│   │   └── scripts/create-admin.ts
│   └── tests/                # node:test unit tests
├── client/                   # React + Vite SPA
│   ├── Dockerfile            # build → nginx:alpine
│   ├── nginx.conf            # static + /api reverse proxy + SPA fallback
│   └── src/
│       ├── flowers/          # 37 hand-drawn SVG sprite components (core, bloom, foliage, extra)
│       ├── lib/              # api.ts, types.ts, sound.ts (WebAudio kit), theme.ts (light/dark)
│       ├── components/       # BouquetCanvas, GiftBox, GiftExperience, TextAnimator, Stems, ThemeToggle, …
│       ├── pages/            # Login, Register, Dashboard, Studio, Account, Gift
│       ├── studio/           # library + inspector panels
│       └── styles/           # design tokens + custom CSS identity
├── docs/                     # longer-form documentation (also published to BookStack)
└── scripts/                  # smoke-test.py (end-to-end check), publish-bookstack.py (docs → BookStack)
```

---

## Architecture

```
             HTTPS :443
                │
        ┌───────▼────────┐   /api/*   ┌────────────────────┐
        │ flowersfrom-web │──────────▶│  flowersfrom-api   │
        │  nginx + SPA    │           │  Express + TS      │
        └────────────────┘           └─────────┬──────────┘
                                                │ internal docker network (not published)
                                       ┌────────▼──────────┐
                                       │  flowersfrom-db   │
                                       │  postgres:16      │  volume flowersfrom_db
                                       └───────────────────┘
```

**Data model** — compositions are stored as *normalised flower rows* (`bouquet_flowers`) + structured style columns on `bouquets` (wrapping/ribbon/typography/animation JSONB), never HTML blobs. Catalog tables (`flower_types`, `backgrounds`, `vibes`, `presets`) are seeded from `server/src/catalog.ts` at boot. Publishing copies a fully self-contained JSON snapshot into `publications` (`snapshot` JSONB with resolved colours) — the recipient route only ever reads that snapshot, so later edits cannot alter sent gifts.

**Auth** — `admin_users` holds `scrypt:<salt>:<hash>`; sessions live in Postgres (`sessions` table, created on boot), cookie `ffsid` (httpOnly, sameSite=lax, 30-day rolling; `COOKIE_SECURE=auto` adds the `Secure` flag whenever the request came in over HTTPS — Cloudflare Tunnel — and keeps plain-HTTP LAN logins working). The JSON body limit is 512 KB; a bad payload is rejected by zod before touching the DB.

---

## Running locally

Requirements: Node 22+, npm, PostgreSQL 16 (or a `docker compose up db`).

```bash
# 1. API
cd server
cp ../.env.example ../.env         # fill in values (see table below)
npm install
npm run dev                         # tsx watch on :4000 (runs migrations + seeds catalog on boot)
npm test                            # node:test unit tests (19 tests)

# 2. Client (separate terminal)
cd client
npm install
npm run dev                         # vite on :5173, proxies /api → localhost:4000
```

Or run everything with Docker: `docker compose up -d --build` (web on `APP_PORT`, default 3300).

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | yes | Postgres credentials (keep DB on the internal network) |
| `DATABASE_URL` | yes | e.g. `postgresql://flowersfrom:<pw>@db:5432/flowersfrom` |
| `SESSION_SECRET` | yes | ≥ 16 chars; `openssl rand -hex 48` |
| `COOKIE_SECURE` | no | `auto` (default): Secure cookie when the request arrives over HTTPS (X-Forwarded-Proto from nginx/Cloudflare Tunnel), plain cookie on LAN HTTP; `true`/`false` to force |
| `PUBLIC_BASE_URL` | no | Base used in share links (default `https://flowersfrom.banaantjejowie.com`) |
| `ADMIN_SETUP_TOKEN` | no | Enables first-run setup while no admin exists; one-time |
| `APP_PORT` | no | Host port for the web container (default 3300) |

---

## Production deployment

Convention matches the other self-hosted projects: tarball deploy to `~/flowersfrom` on the host, data lives in the Docker volume `flowersfrom_db`.

```bash
# from the dev host
tar czf flowersfrom-deploy.tar.gz --exclude='node_modules' --exclude='dist' --exclude='.git' flowersfrom
scp flowersfrom-deploy.tar.gz <user>@<host>:~/flowersfrom-deploy.tar.gz
ssh <user>@<host> \
  'cd ~/flowersfrom && tar xzf ../flowersfrom-deploy.tar.gz --strip-components=1 && rm ../flowersfrom-deploy.tar.gz && docker compose up -d --build'
```

- `.env` is created once by hand on the host (`chmod 600`) and is **not** part of the tarball.
- **Public hostname (Cloudflare Tunnel, owner-managed):** `https://flowersfrom.banaantjejowie.com` → Public hostname → Service type **HTTP** → Service URL `https://flowersfrom.banaantjejowie.com` (same pattern as travel-hub :3100). The host `.env` sets `PUBLIC_BASE_URL=https://flowersfrom.banaantjejowie.com` and `COOKIE_SECURE=auto`. Share links are built when read, from `PUBLIC_BASE_URL` (snapshots store only the token), so every gift link in the UI flips to the new domain — nothing to re-publish. The LAN address keeps working for admin use.
- Containers: `flowersfrom-db`, `flowersfrom-api`, `flowersfrom-web` (`docker compose ps`).
- Smoke test: `ssh <user>@<host> 'python3 ~/flowersfrom/scripts/smoke-test.py'`.
- Admin credentials for the initial account are stored on the host in `~/flowersfrom/ADMIN_LOGIN.txt` (600).

### Backups / restore

```bash
# backup (on the host)
docker exec flowersfrom-db pg_dump -U flowersfrom flowersfrom | gzip > ~/flowersfrom-backup-$(date +%F).sql.gz

# restore
gunzip -c ~/flowersfrom-backup-YYYY-MM-DD.sql.gz | docker exec -i flowersfrom-db psql -U flowersfrom -d flowersfrom
```

### Update procedure

Re-tar the project, scp to the host, extract over `~/flowersfrom`, run `docker compose up -d --build`. The API applies new migrations automatically on boot.

---

## Design identity

- **Palette:** cream `#faf5ec`, paper `#fffdf8`, dusty pink `#e8a7b0`, deep rose `#c9747f`, peach `#f0b48f`, butter `#f2d98c`, lavender `#b9a3d1`, sage `#a8bba2`, mint `#bfd8c9`, coral `#dd8f7d`, ink `#4a3b3e`
- **Type:** Cormorant Garamond (editorial display), Quicksand (UI/body), Caveat (handwritten accents)
- **Illustration:** every sprite is a layered, hand-wobbled composition of layered semi-transparent petals (deterministic jitter, no hard outlines); paper grain is an inline SVG turbulence texture
- **Motion:** Framer Motion for the studio reveal/gift sequence; CSS keyframes for ambient decorations; all motion disabled under `prefers-reduced-motion`
- **Themes:** light + dark. Toggle (☾ / ☀) in the dashboard, studio toolbar, account page and login/register. Choice is stored in `localStorage` (`ff-theme`); with no stored choice the OS `prefers-color-scheme` is used. The initial attribute is set by an inline script in `index.html` (no flash). Dark palette lives in `tokens.css` under `[data-theme='dark']`; the **gift page and studio preview always render in the light palette** (a `data-theme="light"` island) because the bouquet carries its own colours.

## Known limitations

- **Bouquets are shared** across the team (every signed-in account sees and edits all bouquets); there is no per-user ownership or per-bouquet permission model.
- **Invite-only accounts:** no self-service signup and no email delivery — the owner copies the invite link manually. There is no self-service "forgot password"; the owner resets a locked-out member with `docker compose exec api node dist/scripts/create-admin.js <username> <new-password>` (or on the Account page when the password is still known).
- `~/flowersfrom/ADMIN_LOGIN.txt` on the host is a **snapshot** written at first setup: if the username/password is changed via the Account page the file goes stale (a note inside the file explains how to reset).
- **Sound is synthesised in the browser** (WebAudio) — works offline with no assets, but there are no music/audio uploads or per-gift tracks.
- **The gift page always renders in the light palette** (by design — the bouquet snapshot carries its own colours and message ink); the studio chrome, dashboard and account pages follow the light/dark theme.
- Google Fonts is loaded from the public CDN (`fonts.googleapis.com`); offline deployments fall back to system serif/sans stacks.
- No file/photo uploads anywhere: the library is the 37 built-in SVG sprites.
- English-only interface; no publish scheduling, no open/view receipts.
- Rate limits are in-memory per API process (fine for a single API container).

## Documentation

- `docs/01-overview.md` — workflow, feature inventory, accounts, gestures, themes, handover checklist
- `docs/02-architecture.md` — stack, data model, API surface, client structure, rendering approach
- `docs/03-installation.md` — first-time setup, deploy procedure, local dev, ports, Cloudflare Tunnel
- `docs/04-operations.md` — containers, backups, accounts, health checks, gift links, troubleshooting
- `docs/05-security.md` — auth, sessions, invites, validation, output safety, exposure
- `docs/06-development.md` — code map, conventions and gotchas (SVG animation pitfalls, sound kit, theming…)

The same pages live in BookStack (book **Flowersfrom**, shelf *Projecten*). Republish after editing docs on the host:

```bash
ssh <user>@<host> 'cd ~/flowersfrom && set -a && . ~/travel-hub/.env && set +a && python3 scripts/publish-bookstack.py'
```
