# Flowersfrom — Architecture

## Stack

- **Client:** React 18, TypeScript, Vite 6, Framer Motion, React Router. No UI framework — a custom CSS design system (`client/src/styles/tokens.css` + `base.css`).
- **API:** Node 22, Express 4, TypeScript (ESM), `pg`, `express-session` + `connect-pg-simple`, `express-rate-limit`, `zod`.
- **Database:** PostgreSQL 16 (alpine), only on an internal Docker network.
- **Edge:** nginx (alpine) serves the built SPA, proxies `/api/*` → `api:4000`, does SPA fallback for `/studio`, `/gift/:token`, `/login`.

## Component map

```
LAN :3300 ──▶ flowersfrom-web (nginx, SPA)
                  │ /api
                  ▼
             flowersfrom-api (Express :4000)  ──▶  flowersfrom-db (postgres :5432)
                                                       volume: flowersfrom_db
```

Boot sequence of the API (`server/src/index.ts`): validate env (fail-fast via zod) → run SQL migrations (`migrate.ts`, tracked in `schema_migrations`) → seed catalog (flowers, backgrounds, vibes, presets) → create `sessions` table if missing → listen.

## Data model

| Table | Purpose |
| --- | --- |
| `admin_users` | accounts; `password_hash` = `scrypt:<salt hex>:<hash hex>`, `role` (`owner` \| `member`), `is_active` |
| `invites` | single-use invite links: `token`, `note`, `role`, `created_by`, `expires_at`, `accepted_at`/`accepted_by`, `revoked_at` |
| `flower_types` | catalog of sprites: `key`, `name`, `category`, `variants` JSONB `[{key,label,colors{primary,secondary,accent,center}}]` |
| `backgrounds`, `vibes` | catalog definitions as JSONB `config` |
| `presets` | `config` JSONB = full composition template; built-in flag |
| `bouquets` | one bouquet: text fields + style columns (`wrapping`, `ribbon`, `typography`, `animation` JSONB) |
| `bouquet_flowers` | normalised placement rows: kind, flower_key, color_variant, x/y (0–100 %), scale, rotation, z_index |
| `publications` | immutable snapshots for sharing: `token` (base64url, 32 random bytes), `snapshot` JSONB, `revoked_at` |
| `sessions` | express-session store |

**Why normalised rows + JSONB style columns?** Compositions stay queryable and portable (count flowers, change one variant), never opaque HTML blobs. The published snapshot, in contrast, is deliberately self-contained (resolved colours included) so a gift is frozen in time.

## API surface (`/api`)

- `GET /health`
- `GET /auth/status`, `GET /auth/me` (returns `username` + `role`), `POST /auth/setup` (token-gated, zero-admin only → owner), `POST /auth/login` (rate limited), `POST /auth/register` (invite token, public), `POST /auth/logout`, `PATCH /auth/account` (change own username and/or password; current password required), `POST /auth/password` (alias)
- `GET /users`, `DELETE /users/:id` (owner only; cannot remove self or the owner; deletes the user's sessions)
- `GET /invites`, `POST /invites` (owner only; `{note?, expiresInDays?}`), `POST /invites/:id/revoke`, `GET /invites/:token` (public validity check for the register page)
- `GET /catalog` (auth)
- `GET /bouquets?q=&status=` (auth; includes lightweight preview + live link count)
- `GET|POST /bouquets`, `PUT|DELETE /bouquets/:id`, `POST /bouquets/:id/duplicate`
- `GET /presets`, `POST /bouquets/:id/save-as-preset`, `DELETE /presets/:id`
- `POST /bouquets/:id/publish`, `GET /bouquets/:id/publications`, `POST /publications/:token/revoke`, `POST /bouquets/:id/unpublish`
- `GET /gift/:token` — public, rate limited (60/min), returns only the snapshot; revoked/unknown tokens → 404

## Client structure

- `pages/` — `LoginPage`, `DashboardPage`, `StudioPage`, `GiftPage`
- `components/` — `BouquetCanvas` (layered renderer + drag/select), `BackgroundLayer`, `Wrapping`/`Ribbon`, `Decorations`, `GiftBox`, `GiftExperience`, `TextAnimator`, `Logo`
- `flowers/` — 20 sprite components + dispatcher (`FlowerSprite`), all in a 100×100 viewBox with deterministic jitter
- `studio/Panels.tsx` — library (left) and inspector tabs (Element / Scene / Text / Presets)
- `lib/api.ts`, `lib/types.ts` — typed fetch wrapper and shared model types

`GiftExperience` is shared by the public gift page and the studio preview modal, so what you preview is exactly what the recipient sees.

## Rendering approach

Everything is 2D: each sprite is an SVG group of layered translucent paths/ellipses; the canvas stacks absolutely-positioned HTML layers (background → wrapping → flowers by `zIndex` → ribbon → decorations) inside an `isolation: isolate` stacking context. No WebGL, no 3D, no canvas bitmaps. Animation is Framer Motion (gift sequence, message typography) and CSS keyframes (ambient decorations).
