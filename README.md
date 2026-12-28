# Flowersfrom

> **A little bouquet, a lot of love.**

Flowersfrom is a self-hosted, interactive digital flower gift studio. You arrange a bouquet in a visual studio — picking illustrated SVG flowers, background, vibe, wrapping, ribbon, message and message animation — then publish it as a unique link. The recipient opens the link (no account needed), taps a closed gift box, watches it burst open and the bouquet bloom in, followed by the personalised message.

- **Production:** https://flowersfrom.banaantjejowie.com (Cloudflare Tunnel) https://flowersfrom.banaantjejowie.com
- **Stack:** React 18 + TypeScript + Vite + Framer Motion (client) · Node 22 + Express + PostgreSQL 16 (API) · Docker Compose behind nginx
- **Rendering:** strictly 2D — hand-illustrated SVG sprites, CSS layers, no WebGL/Three.js

---

## Features

| Area | What's there |
| --- | --- |
| **Gift studio** | Drag-to-arrange canvas, 37 illustrated SVG sprites (19 flowers, 9 foliage & branches, 9 fillers — incl. pampas, wheat, cotton, bunny tails, twigs, thistle, billy buttons —) with 139 colour variants, per-element scale/rotation/layer, optional stem per element (toggle in the Element tab — stems curve into the wrapping), blooms sit tucked behind the wrapping paper/cone, undo/redo (Ctrl+Z / Ctrl+Shift+Z), keyboard nudge (arrows), Ctrl+S save, duplicate/remove |
| **Scene** | 10 backgrounds (solid, gradient, patterns, paper grain), 9 vibes (palette, decoration type, motion intensity), 4 wrapping styles, 4 ribbon styles with colour palettes |
| **Text** | Title, recipient, sender, main + secondary message, signature, 4 font families, 4 sizes, colour, alignment, position (below / over canvas), 6 message animations with delay |
| **Presets** | 8 built-in curated presets (incl. *Dried Meadow* and *Cottage Garden*) + "save current bouquet as preset" (custom presets) |
| **Publishing** | Each publish creates an immutable snapshot + a 256-bit unguessable token → `/gift/<token>`. Re-publishing makes a new link; links can be revoked individually; the bouquet keeps evolving without changing sent gifts |
| **Gift experience** | Illustrated closed gift box (tap to open), lid-burst animation with sparkles, staggered bloom-in of the bouquet, animated message typography, drifting vibe decorations, replay button, `prefers-reduced-motion` support, mobile-first layout |
| **Accounts** | Invite-only multi-user: the first account is the **owner** (bootstrapped with the one-time `ADMIN_SETUP_TOKEN`); the owner creates single-use **invite links** (`/register?invite=<token>`, 1–30 day expiry, revocable) and members join with their own username + password. Everyone can change their own username/password on `/account`. Owner-only: team list, remove member (signed out immediately), invite management. scrypt hashing, Postgres sessions, login rate limiting (10 / 15 min) |
| **Sound & music** | Synthesised in the browser with WebAudio (no audio files): ribbon slide, paper rustle, box pop, whoosh, petal-burst sparkles, a soft F-major chime when the message lands, plus a gentle looping music-box arpeggio. Starts on the first tap (autoplay rules), mute button top-right on the gift page (remembered in `localStorage['ff-sound']`), pauses when the tab is hidden. Senders can switch a gift's sound off in the studio → **Text** tab → *Opening sounds & music* (`animation.sound`, undefined = on, so older snapshots stay on). |
| **Editing** | Drag to move · **right-drag** or the **↻ knob** to rotate (knob works on touch) · **scroll wheel** to resize · arrow keys nudge · `[` `]` rotate · `+` `−` scale · undo/redo (gestures merge into one step) · rotate reset · layer order with rank · optional stem per element · presets |

---

## Repository layout

```
flowersfrom/
├── docker-compose.yml        # db + api + web
├── .env.example              # full environment contract
├── server/                   # Express + TypeScript API
│   ├── Dockerfile            # multi-stage node:22-alpine, non-root runtime
│   ├── migrations/001_init.sql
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
│       ├── components/       # BouquetCanvas, GiftBox, GiftExperience, TextAnimator, …
│       ├── pages/            # Login, Dashboard, Studio, Gift
│       ├── studio/           # library + inspector panels
│       └── styles/           # design tokens + custom CSS identity
├── docs/                     # longer-form documentation (also published to BookStack)
└── scripts/smoke-test.py     # end-to-end deployment smoke test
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

**Auth** — `admin_users` holds `scrypt:<salt>:<hash>`; sessions live in Postgres (`sessions` table, created on boot), cookie `ffsid` (httpOnly, sameSite=lax, 30-day rolling, `Secure` when `COOKIE_SECURE=true`). The JSON body limit is 512 KB; a bad payload is rejected by zod before touching the DB.

---

## Running locally

Requirements: Node 22+, npm, PostgreSQL 16 (or a `docker compose up db`).

```bash
# 1. API
cd server
cp ../.env.example ../.env         # fill in values (see table below)
npm install
npm run dev                         # tsx watch on :4000 (runs migrations + seeds catalog on boot)
npm test                            # node:test unit tests (15 tests)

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

- `PUBLIC_BASE_URL` is baked into share links at publish time — changing the public URL/hostname only affects *new* publications.
- Google Fonts is loaded from the public CDN (`fonts.googleapis.com`); offline deployments fall back to system serif/sans stacks.
- Single admin account; no user management UI (password reset via `node dist/scripts/create-admin.js <user> <pass>` inside the api container).
- No email sending; gift links are copied/shared manually.
