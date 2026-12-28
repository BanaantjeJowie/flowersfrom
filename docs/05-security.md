# Flowersfrom — Security

## Authentication & sessions

- Single administrator; passwords hashed with **scrypt** (16-byte random salt, 64-byte key, `timingSafeEqual` comparison). Stored as `scrypt:<salt hex>:<hash hex>`.
- Sessions: server-side, stored in Postgres (`sessions`), cookie `ffsid` with `httpOnly`, `sameSite=lax`, 30-day rolling expiry, and `Secure` when `COOKIE_SECURE=true`.
- Login is rate-limited (10 attempts / 15 min). The public gift endpoint is rate-limited (60 / min).
- First-run setup (`POST /api/auth/setup`) requires `ADMIN_SETUP_TOKEN` from the env and is refused (409) as soon as an admin exists. Without `ADMIN_SETUP_TOKEN` the endpoint is disabled entirely.
- `POST /api/auth/login` rotates the session (`req.session.userId` assignment) to mitigate session fixation.

## Multi-user & invites

- Two roles: **owner** (first account) and **member** (invited). Roles live in the session and are re-read from the DB on every authenticated request (`requireAuth` loads the user; a deleted/deactivated account gets 401 immediately).
- Invites: 24 random bytes (base64url) as the token, single-use (`accepted_at` set inside a conditional UPDATE so concurrent claims resolve to one winner), expiry 1–30 days, revocable. `POST /auth/register` only accepts a pending, unexpired, unrevoked token; the invite role is forced to `member`.
- Owner-only endpoints (`/users*`, `/invites*`) are guarded by `requireOwner` (403 for members). You cannot delete the owner or your own account; deleting a member also removes their rows from `sessions`.
- Password change and username change both require the current password (`PATCH /auth/account`). Usernames are unique; the old `POST /auth/password` endpoint is kept as an alias.
- Bouquets are shared across the team (invite-only, trusted users); there is no per-user isolation.

## Input validation

- All write endpoints validate with **zod**: hex-colour regex for every colour field (no `javascript:`/CSS injection), placement bounds (x/y 0–100, scale 0.3–3, rotation ±180, zIndex 0–200), max 80 flowers per bouquet, message length caps (2000), title 1–120.
- Background/vibe keys are checked against the DB catalog before insert (foreign keys as second line of defence).
- JSON body limit 512 KB.

## Output safety

- The recipient endpoint returns only the published snapshot — never admin data, user names of other bouquets, or emails.
- React escapes all text; snapshot strings are rendered as text nodes only.
- Security headers from nginx/the API: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`.

## Tokens

- Publication tokens: 32 random bytes (`crypto.randomBytes`) base64url → 43 chars, unguessable; validated by regex `^[A-Za-z0-9_-]{20,100}$` before hitting the DB; unique index on active tokens.
- Snapshots and links can be revoked individually (`revoked_at`).

## Network exposure

- Postgres and the API are on the internal Docker network only; only the web container publishes a port (`APP_PORT` → 3300).
- No default admin credentials are shipped. Secrets live only in `~/flowersfrom/.env` on the host (600), never in git (`.gitignore` excludes `.env`).
- `trust proxy` is enabled for correct client-IP logging/rate limiting behind nginx/tunnels.

## Not yet in place

- No HTTPS on LAN (`COOKIE_SECURE=false` accordingly). If exposed via Cloudflare Tunnel: set `COOKIE_SECURE=true` and `PUBLIC_BASE_URL=https://…`.
- No 2FA, no audit log, no automatic backups (see Operations for the manual `pg_dump`).
- Dependencies are pinned via lockfiles; run `npm audit` / `npm outdated` periodically.
