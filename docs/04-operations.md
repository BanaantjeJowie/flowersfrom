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

What is in the DB: admin account, catalog tables (re-seeded on boot from `catalog.ts`), bouquets with flower rows, presets, **published snapshots** and sessions. Restoring the dump restores all gift links.

## Admin account

- First run: created once via the login page's setup form using `ADMIN_SETUP_TOKEN` from `.env`, or by `scripts/smoke-test.py`. The setup endpoint refuses when an admin already exists.
- Stored credentials: `~/flowersfrom/ADMIN_LOGIN.txt` (600). Change the password with `POST /api/auth/password` (authenticated) or reset it from the host:

```bash
docker compose exec api node dist/scripts/create-admin.js admin 'new-long-password'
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
| Fonts look different/offline | Google Fonts CDN unreachable → system serif/sans fallback (cosmetic only) |
