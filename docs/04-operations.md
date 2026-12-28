# Flowersfrom — Operations

## Containers

| Container | Image | Notes |
| --- | --- | --- |
| `flowersfrom-db` | postgres:16-alpine | volume `flowersfrom_db` → `/var/lib/postgresql/data`; healthcheck `pg_isready` |
| `flowersfrom-api` | built from `server/Dockerfile` | runs `node dist/index.js` as non-root `node`; healthcheck `/api/health` |
| `flowersfrom-web` | built from `client/Dockerfile` | nginx:alpine on the internal network, published on `${APP_PORT}:80` |

```bash
docker compose ps
docker compose logs -f api
docker compose restart api
docker compose up -d --build web
```

## Where things live (bananafin)

- Deployment directory: `~/flowersfrom` (compose file, `.env` chmod 600, `ADMIN_LOGIN.txt` chmod 600, `scripts/`)
- Database data: Docker named volume `flowersfrom_db` (inspect with `docker volume inspect flowersfrom_db`)
- Uploads: none — Flowersfrom has no file uploads; everything is catalog-driven JSON

## Backup & restore

```bash
# backup
docker exec flowersfrom-db pg_dump -U flowersfrom flowersfrom | gzip > ~/flowersfrom-backup-$(date +%F).sql.gz

# restore (stop api traffic first if you want a clean cut)
gunzip -c ~/flowersfrom-backup-YYYY-MM-DD.sql.gz | docker exec -i flowersfrom-db psql -U flowersfrom -d flowersfrom
```

What is in the DB: accounts (`admin_users`) + invites, catalog tables (re-seeded on boot from `catalog.ts`), bouquets with flower rows, presets, **published snapshots** and sessions. Restoring the dump restores all gift links.

## Accounts & invites

- Roles: **owner** (the first account, created with `ADMIN_SETUP_TOKEN` from the login page's setup form or by `scripts/smoke-test.py`) and **member** (invited). The setup endpoint refuses once any account exists.
- People manage themselves on `/account`: change **username** and/or **password** (current password required). The owner additionally sees **Team** (remove a member — their sessions are dropped at once) and **Invite someone** (create a single-use link `/register?invite=<token>`, 1–30 days, copy/revoke; the list shows pending / accepted / revoked / expired).
- `~/flowersfrom/ADMIN_LOGIN.txt` (600) is written once at first setup and is a **snapshot**: after a rename or password change through the UI it goes stale (the file contains a note explaining the reset). Refresh it by editing the file with the new details.
- Reset or create any account from the host (creates the account if missing, otherwise resets its password; the role argument defaults to `owner`):

```bash
docker compose exec api node dist/scripts/create-admin.js <username> '<new-long-password>' [owner|member]
```

- Inspect accounts / invites (no password hashes shown):

```bash
docker exec flowersfrom-db psql -U flowersfrom -d flowersfrom \
  -c "SELECT id, username, role, is_active, created_at::date FROM admin_users ORDER BY id;" \
  -c "SELECT note, role, expires_at::date, accepted_at IS NOT NULL AS used, revoked_at IS NOT NULL AS revoked FROM invites ORDER BY created_at DESC LIMIT 20;"
```

- Invites are stored as plain base64url tokens (single-use, expiring, revocable); there is no email delivery — copy the link from the Account page.
- `scripts/smoke-test.py` logs in with the credentials in `ADMIN_LOGIN.txt`, so it only passes while that file matches the current account (see Troubleshooting).

## Publishing the docs to BookStack

```bash
cd ~/flowersfrom && set -a && . ~/travel-hub/.env && set +a && python3 scripts/publish-bookstack.py
```

Publishes `README.md` + `docs/01…06` into the BookStack book **Flowersfrom** (id 109, shelf *Projecten*); re-running updates the existing pages in place.

## Catalog & presets

Flowers, colour variants, backgrounds, vibes and the 15 built-in presets are code in `server/src/catalog.ts` and are **re-seeded on every API boot** (built-ins upserted by name; user-saved presets untouched). After deploying a catalog change, restart the api container (the deploy does this automatically with `--build api`) and reload the studio — new sprites, variants, vibe decorations and presets appear without any migration. Quick check:

```bash
docker exec flowersfrom-db psql -U flowersfrom -d flowersfrom \
  -c "SELECT category, count(*) FROM flower_types GROUP BY category ORDER BY category;" \
  -c "SELECT count(*) AS builtin_presets FROM presets WHERE is_builtin;"
```

## Health & monitoring

- `GET /api/health` → `{status:"ok", db:"up"}` (also the api container healthcheck)
- The web container healthcheck fetches `/` through nginx.
- `python3 ~/flowersfrom/scripts/smoke-test.py` runs an end-to-end check (auth, catalog, CRUD, validation, publish, public gift fetch, 404 handling, SPA routes, 401 guard) and prints a checkmark per assertion. It is idempotent.

## Gift links

- Each **Publish** creates a new link on the public domain: `https://flowersfrom.banaantjejowie.com/gift/<43-char base64url token>` (same token also answers on the LAN address).
- Links are immutable snapshots: later edits to the bouquet do not change a sent link.
- In the Studio, **Links (n)** opens the panel listing every link with Open / Copy / Revoke.
- Revoked links return `404 this gift link is no longer available` — the recipient page shows a friendly explanation.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| 502 from nginx on `/api/*` | `docker compose logs api`; usually `DATABASE_URL` mismatch or DB not healthy yet |
| API container exits at boot | logs print per-issue env validation messages (e.g. `SESSION_SECRET` < 16 chars) |
| Login fails instantly with 429 | rate limiter (10 attempts / 15 min); wait or restart api |
| Migrations not applying | `docker compose logs api \| grep migration`; confirm `server/migrations/*.sql` was included in the deploy tarball |
| Gift link 404 although published | the link was revoked, or the token was mistyped; publish again for a fresh link |
| Login returns 401 with the credentials in `ADMIN_LOGIN.txt` | the username/password was changed via the Account page — the file is a setup-time snapshot; reset with `create-admin` (above) and update the file |
| `smoke-test.py` stops at "POST /api/auth/login -> 401" | same cause as above — make `ADMIN_LOGIN.txt` match the current account |
| Gift page looks like an older build | the browser served a cached bundle — hard-refresh (Ctrl/Cmd+Shift+R); `index.html` is revalidated, `/assets/*` is content-hashed |
| No sound on the gift page | audio needs a user gesture (the tap unlocks it); the mute preference is in `localStorage['ff-sound']` (speaker button top-right); the sender may have switched the gift's sound off (studio → Text → *Opening sounds & music*) |
| Music never starts | it begins with the reveal (~1.15 s after the tap), not on the tap; the recipient's chunk of the browser must allow autoplay after a gesture (all normal browsers do) |
| Fonts look different/offline | Google Fonts CDN unreachable → system serif/sans fallback (cosmetic only) |
