# Flowersfrom — Development

## Repo

- Local dev checkout: `~/projects/flowersfrom` on the Hermes dev host (git repo, branch `main`).
- Production copy lives on bananafin in `~/flowersfrom` (tarball deploy — not a git checkout). Deploy via tar/scp/extract (see Installation).

## Server (`server/`)

- ESM TypeScript, `tsc` to `dist/`, `tsx watch` in dev.
- `npm test` runs `node --import tsx --test tests/*.test.ts`: password hashing round-trips, token entropy/format, zod schema boundaries (colour injection, bounds, caps), auth schema rules. No DB required for the unit suite.
- Migrations: numbered SQL files in `server/migrations/`, applied once each in a transaction; add `002_*.sql` rather than editing `001_init.sql`.
- Catalog: edit `server/src/catalog.ts` (flowers, variants, backgrounds, vibes, presets). Seeded on every boot with upserts for catalog rows; built-in presets are inserted only if a builtin with that name doesn't exist yet.
- New routes go in `server/src/routes.ts`; validation schemas in `server/src/validation.ts`.

## Client (`client/`)

- Vite + React + TS; `npm run build` runs `tsc -b && vite build` (strict).
- Design tokens in `src/styles/tokens.css`; shared components in `src/styles/base.css`; page-specific CSS in `login.css`, `gift.css`, `studio.css`, `decorations.css`.
- Adding a flower sprite:
  1. add the type + variants in `server/src/catalog.ts` (`F(...)`/`v(...)`)
  2. implement the SVG component in `client/src/flowers/flowers-*.tsx` (100×100 viewBox, colors from the variant)
  3. register it in `SPRITES` and `BASE_SIZE` in `client/src/flowers/index.tsx`
- Canvas geometry: flower positions are percentages of the canvas; `BouquetCanvas` stacks background → stems (`Stems`, z 15, one curved stem per element with `stem: true`, converging at 50%,84%) → flowers (z 20+zIndex, max 220) → wrapping (z 230, top 24%, height 78% — so the paper covers the lower part of the blooms) → ribbon (z 240) → decorations. The canvas root uses `isolation: isolate` so its z-indexes never leak over modals.
- During the gift reveal, `Stems` receives `reveal` + `revealDelay` and renders each stem as an SVG `<g class="ff-stem-reveal">` driven by a plain CSS keyframe (`.ff-stem-reveal` in `styles/base.css`: `transform-box: fill-box; transform-origin: 50% 0%`, `scaleY` 0→1 + fade) with `animation-delay` matching that flower's bloom (`revealDelay + 0.35 + index * 0.13`, index in the z-sorted list). Do NOT animate this with framer-motion `motion.g`: v11 overrides the SVG transform origin with its default 50%/50%, which makes stems scale from their middle (looks like they grow out of the wrap). CSS `transform-origin: 50% 0%` pins the origin to the flower head so stems grow downward.
- Stems live on `bouquet_flowers.stem` (migration `002_stems.sql`), travel through validation (`stem` defaults to `false`), snapshots, previews, duplicate and presets; built-in presets set `stem: true` on blooms via the `fan()` helper. `typography.position` is `below` | `over` (the server zod enum must match the client type).
- `GiftExperience` drives the recipient flow (`box → opening → reveal`) and is reused by the studio preview modal (with an opaque background layer).

## Conventions & gotchas

- `prefers-reduced-motion`: the gift experience skips the ceremony and the global CSS rule collapses animations.
- The studio's preview builds a `GiftSnapshot` from the in-memory draft — no save needed to preview.
- Undo/redo only tracks bouquet flower edits (not text/scene fields); drag moves are merged into one undo step within 700 ms.
- Client fetch wrapper throws `ApiError(status, message)`; a 401 triggers the app's auth fallback.
- Secrets: never commit `.env`; the deploy tarball excludes `node_modules`, `dist`, `.git`.

## Useful commands

```bash
# type-check both sides
cd server && npx tsc -p tsconfig.json --noEmit
cd client && npx tsc -p tsconfig.json --noEmit

# server tests
cd server && npm test

# production build of the client
cd client && npm run build

# end-to-end smoke test (on bananafin)
ssh bananafin@192.168.0.115 'python3 ~/flowersfrom/scripts/smoke-test.py'
```
