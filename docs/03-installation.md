# Flowersfrom — Installation & Deployment

## Production host: bananafin (192.168.0.115)

Deployment follows the same convention as the other self-hosted projects: a tarball copied to `~/flowersfrom` on the host and started with Docker Compose. It is not a git checkout on the host.

### First-time setup (already done)

1. Copy the project tarball (excluding `node_modules`, `dist`, `.git`) to `~/flowersfrom` on bananafin.
2. Create `~/flowersfrom/.env` (`chmod 600`) with:

```
POSTGRES_USER=flowersfrom
POSTGRES_PASSWORD=<strong random>
POSTGRES_DB=flowersfrom
DATABASE_URL=postgresql://flowersfrom:<same password>@db:5432/flowersfrom
PORT=4000
SESSION_SECRET=<openssl rand -hex 48>
COOKIE_SECURE=false
PUBLIC_BASE_URL=http://192.168.0.115:3300
ADMIN_SETUP_TOKEN=<openssl rand -hex 24>
APP_PORT=3300
```

3. `docker compose up -d --build` — compose starts `db` (healthcheck), then `api`, then `web`.
4. `python3 ~/flowersfrom/scripts/smoke-test.py` — creates the admin on first run if none exists and writes `~/flowersfrom/ADMIN_LOGIN.txt` (600).

### Deploying an update

```bash
# on the dev machine, from ~/projects
tar czf flowersfrom-deploy.tar.gz --exclude='node_modules' --exclude='dist' --exclude='.git' flowersfrom
scp -i ~/.ssh/id_ed25519_bananafin flowersfrom-deploy.tar.gz bananafin@192.168.0.115:~/flowersfrom-deploy.tar.gz
ssh -i ~/.ssh/id_ed25519_bananafin bananafin@192.168.0.115 \
  'cd ~/flowersfrom && tar xzf ../flowersfrom-deploy.tar.gz --strip-components=1 && rm ../flowersfrom-deploy.tar.gz && docker compose up -d --build'
```

Only the images whose sources changed get rebuilt by compose. Migrations run automatically on API boot (new SQL files in `server/migrations/` are applied once and recorded in `schema_migrations`).

### Local development

```bash
# API (needs a PostgreSQL; e.g. `docker compose up -d db` with .env present)
cd server && npm install && npm run dev      # tsx watch on :4000

# Client
cd client && npm install && npm run dev      # vite on :5173, proxies /api to :4000

# Tests
cd server && npm test                         # 15 unit tests (node:test + tsx)
cd client && npm run build                    # tsc -b && vite build
```

The client build output is `client/dist`; the client Docker image builds it and copies it into `nginx:alpine` with `client/nginx.conf`.

### Ports & URLs

| What | Where |
| --- | --- |
| App (LAN) | `http://192.168.0.115:3300` (host port from `APP_PORT`) |
| API | internal only (`api:4000`) — not published to the host |
| PostgreSQL | internal only (`db:5432`) — not published to the host |
| Public gift link | `http://192.168.0.115:3300/gift/<token>` |

Cloudflare / external HTTPS is **not** configured for this app. If it is added later: put it behind a tunnel/reverse proxy to `:3300`, set `PUBLIC_BASE_URL` to the external https URL, set `COOKIE_SECURE=true`, and restart the api + web containers.
