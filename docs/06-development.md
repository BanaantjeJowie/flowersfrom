# Flowersfrom — Development

## Repo

- Local dev checkout: `~/projects/flowersfrom` on the Hermes dev host (git repo, branch `main`).
- Production copy lives on bananafin in `~/flowersfrom` (tarball deploy — not a git checkout). Deploy via tar/scp/extract (see Installation).

## Server (`server/`)

- ESM TypeScript, `tsc` to `dist/`, `tsx watch` in dev.
- `npm test` runs `node --import tsx --test tests/*.test.ts` (19 tests): password hashing round-trips, token entropy/format, zod schema boundaries (colour injection, bounds, caps), `stem` + `animation.sound` validation, register / account / invite schema rules. No DB required for the unit suite.
- Migrations: numbered SQL files in `server/migrations/` (`001_init.sql`, `002_stems.sql`, `003_accounts_invites.sql`), applied once each in a transaction; add the next number (`004_*.sql`) rather than editing an applied file.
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

- **Editor interactions (`BouquetCanvas`):** one `gesture` ref holds either `{mode:'move'}` or `{mode:'rotate', cx, cy, startAngle, startRotation}`. Right mouse button (`e.button === 2`, contextmenu prevented) and the ↻ knob both start a rotate gesture around the element's centre (`atan2` delta, wrapped to −180..180). The wheel listener is attached natively with `{passive:false}` (React's onWheel is passive), picks the flower under the cursor via `data-flower-id` or falls back to the selection, and calls `onScale` in ±0.06 steps. The selection frame + knob are rendered in a dedicated overlay layer at `z-index: 245` positioned like the flower (NOT inside the flower div — a flower's own z-index stacking context would let higher flowers cover its knob).
- **Undo:** `patchFlower`, `rotateFlower`, `scaleFlower` and drags all call `pushHistoryMerged(index)` (same element within 700 ms = one undo step), so sliders and gestures are undoable without flooding the stack.
- **Accounts & invites:** `admin_users.role` / `is_active` + `invites` table (migration `003_accounts_invites.sql`). `requireAuth` loads the user each request and sets `req.user`; `requireOwner` guards `/users*` and `/invites*`. Client: `/account` (own username/password + owner team/invite panels), `/register?invite=<token>`, `AuthContext` carries `role`.
- **Mobile studio (≤980px):** fixed-height shell (`100dvh`): compact toolbar → horizontally scrolling library strip → 4:5 canvas sized with container-query units (`100cqw` / `100cqh`) → inspector as an in-flow bottom sheet. The sheet is collapsed to a handle + tab bar (`ff-sheet-closed`); selecting a flower or tapping a tab sets `sheetOpen`, which adds `ff-editing` to the root (hides the library strip so the canvas keeps room) and expands the sheet to ≤48dvh. Handle/tabs are sticky inside the sheet. Screens ≤700px tall fall back to normal page scroll (`@media (max-width: 980px) and (max-height: 700px)`).
- **Canvas touch behaviour:** only the flower elements set `touch-action: none` (so dragging works). Never put `touch-action: none` on the canvas root — it turns the whole canvas into a scroll dead-zone. Drag coordinates are recomputed from `getBoundingClientRect()` on every move, so the canvas may resize while editing (e.g. the sheet opening) without breaking a drag.
- **Per-character message animations (`letters`, `handwritten`)** render each character as an inline-block; inline-blocks create line-break opportunities between them, which split words mid-word on narrow screens. `PerCharText` groups characters into nowrap word units (split on spaces, lines on `\n`). `slide`/`float` use `display: block` (not inline-block) for the same reason.
- **Gift card aspect:** `.ff-gift-canvas-card` is `width: min(100%, 560px, 48vh)` with `aspect-ratio: 4/5` — keep it 4:5 at every size (a `max-height` clamp squashes the proportions the studio previewed).
- **Gift opening (`components/GiftBox.tsx` + `gift.css`):** the outer `motion.div` (bob/hover/tap) is framer-motion; the SVG groups — `.ff-bx-shadow`, `.ff-bx-body`, `.ff-bx-ribbon`, `.ff-bx-bow`, `.ff-bx-lid`, `.ff-bx-tag` — are plain `<g>` elements animated by **CSS keyframes** in `gift.css`, switched on by adding `.ff-box-open` to the `<svg>`. `animation-fill-mode: both` holds the end state; replay just removes the class → everything snaps back to rest. **Do not animate SVG `<g>` with `motion.g` here:** in the production bundle framer applies transforms to `motion.path` / `motion.circle` (the sparkle fountain) but writes **no** transform/origin at all onto `motion.g`, so the lid simply never moved until it was moved to CSS. Set `transform-box: view-box` + `transform-origin` in user units on the animated groups.
  - The glow + rays are wrapped in `<g clipPath="url(#ffBoxTopClip)">` (clip rect height 111 = box rim) so light never washes over the front of the box; rays rotate via a static `<g transform="rotate(deg 120 106)">` wrapper around a `.ff-bx-ray` path.
  - Burst = sparkle fountain only (no petals/confetti): 30 `motion.path`/`motion.circle` twinkles — 4-point stars (`star4(s)`, 5 hero-sized ones forced gold/white), thin `+` crosses (`cross4(s)`) and dots — fanned deterministically (golden-ratio sequence over the index), 6-keyframe animation over `times [0, .2, .4, .6, .8, 1]` with opacity `[0, 1, .4, 1, .65, 0]` so they visibly twinkle as they rise and drift down.
  - Tap sparkle: `.ff-bx-tap-ring` (an ellipse stroked gold, scaling 0.55 → 1.32 while fading) + six `.ff-bx-tap-star` twinkles around the bow, all CSS-driven, mounted only while `live` and drawn after the lid so they sit in front. Rays are `url(#ffRayGrad)` gradient strokes that fade toward the tip, inside a `<g clipPath="url(#ffBoxTopClip)">`; the dark open mouth is only rendered while opening (it would otherwise peek out below the closed lid).
  - `GiftExperience` keeps the same `GiftBox` mounted and flips an `opening` boolean; only at `REVEAL_AT = 1150 ms` does the phase switch to `reveal`. Stages live in `.ff-gift-stack` (grid, children `grid-area: 1 / 1`) so `AnimatePresence` cross-fades box → card. Never render two boxes at once (double image).
- **Hint pulse pitfall:** `.ff-gift-hint` has a CSS `animation` for the pulse; a CSS animation beats inline `style.opacity`, so fading it on open needs a *more specific* class (`.ff-gift-hint.ff-gift-hint-off`) that sets `animation: none`.
- **Sound moods (`lib/sound.ts`):** `SOUND_MOODS` + the `MOODS` table hold five `MoodDef`s (`musicbox`, `lullaby`, `waltz`, `starlight`, `playful`). Each defines `beat`, `pattern` (`[chordToneIndex, gainMultiplier]` steps), `chords` (4 chords, I–vi–IV–V in its own key), `lead {gain, dur, partial, type}`, `pad {gain}` and `sfx {pop:[f0,f1], sparkle[], burst[], burstStep, chime[], bloom[]}`. `setMood()` is called from `GiftExperience.open()` with `snapshot.animation.soundMood` (falls back to `musicbox`); changing it while the loop plays restarts it. `scheduleChord()` reads the current mood on every chord, so the loop length (`beat * pattern.length`) is per mood. **When adding a mood:** keep every frequency in that mood's key (music chords, chime, burst, sparkle, bloom) — the earlier C-major chime over F-major music clashed; also add the key to `animationSchema` in `validation.ts`, the `SoundMood` union in `lib/types.ts` and a test in `server/tests/validation.test.ts`. Studio chips live in the Text tab (`SOUND_MOODS`).
- **Vibes as scenes (`Decorations.tsx`, `catalog.ts`, `studio/Panels.tsx` SceneTab):** a vibe owns `decorations` (incl. `shimmer` — 18 tiny golden motes, slow, twinkling via `.ff-decoration-shimmer .ff-decoration-inner` keyframes), `motion`, `suggestedBackground` and `fonts`. Clicking a vibe chip patches `vibeKey` and also follows with `suggestedBackground` / `fonts.display` **only when the current values still equal the previous vibe's suggestions** (so custom choices are never overwritten). `DEFAULT_DRAFT` in `StudioPage.tsx` must stay aligned with the default vibe (`romantic` → `pink-watercolor`), otherwise the first vibe click has nothing to follow.
- **Ribbon & wrapping (`components/Wrapping.tsx`):** both layers share one 0..100 box (`left 20%, width 60%, top 24%, height 78%`, z 230 wrapping / z 240 ribbon). `TIES` maps the wrapping style to `{y, half, bow, tail}` — the tie line, band half-width, bow scale and tail length — and `Ribbon` takes `wrapping` as a prop (`BouquetCanvas` passes `wrapping.style`). The `Band` strip sags slightly with a highlight and a shadow; `Bow` draws loops + knots + swallow-tail ends around the local origin; `ribbon` (sash) = wide band + folds + a `bow * 0.62` knot; `twine` = three strands + a small twine bow. Wrapping geometry for reference: cone mouth y 30, wrap top y 26–36, basket rim y 44, stems bind at y 84.
- **Presets (`catalog.ts` → `PRESETS`):** 15 built-ins, each `P(name, description, {background, vibe, wrapping, ribbon, typography, animation:{style, delay, soundMood}, flowers: fan([...])})`. `fan()` sets `zIndex` by array order and `stem: true` for `kind === 'flower'`. Seeding upserts built-ins by name (config + description) so edits in code reach the DB on the next API boot. Validate refs with the quick node check: load `catalog.ts` and assert every preset's `flower`/`variant` exists in `FLOWER_TYPES` and `soundMood` is a known mood.
- **Sound (`lib/sound.ts`):** no audio assets — everything is synthesised. **Everything tonal is in F major** (the music loop is I–vi–IV–V in F; chime = F5–A5–C6–F6; burst/sparkle = F-major-pentatonic highs F6 G6 A6 C7 D7 F7; bloom = F3–A3–C4–F4). If you add a tonal sfx, pick notes from that scale — a C-major arpeggio over the F loop clashes. **Music starts at `REVEAL_AT`** (with `bloom`), not on the tap: the opening sfx play alone and the music fades in with the bouquet; `toggleSound` only restarts music when `phase === 'reveal'`. `ensure()` lazily builds the `AudioContext` plus `sfxBus` / `musicBus` gains and a 1 s white-noise buffer; it is first called from the tap handler (`play()`), which is what unlocks audio in browsers. `play(name, delaySec)` schedules one-shots (noise through sweeping band-pass filters, sine/triangle `tone()` with an optional bell partial). Music is a `setInterval` scheduler with a 2.6 s lookahead that keeps scheduling chords (I–vi–IV–V in F) on `musicBus`; `haltMusicEngine()` fades the bus and clears the timer (used by mute and `visibilitychange`), `resumeMusic()` restarts it. The mute preference lives in `localStorage['ff-sound']`. `GiftExperience` calls `stopMusic()` on unmount.
- **Per-gift sound switch:** `animation.sound` (optional boolean, `false` = off) is part of the bouquet JSON and flows through `validation.ts` → snapshot untouched; `undefined` means on, so all existing publications keep their sound. Studio: Text tab → *Opening sounds & music*.
- **Theming:** all colours come from CSS custom properties in `styles/tokens.css`. Light values are declared on `:root, [data-theme='light']`; dark values on `[data-theme='dark']` (attribute can sit on any element). `lib/theme.ts` reads/writes `localStorage['ff-theme']` (defaults to the OS preference), sets `data-theme` on `<html>` and updates `meta[name=theme-color]`. `index.html` has a tiny inline script that sets the attribute before first paint (no flash). `components/ThemeToggle.tsx` is the ☾/☀ button used in the dashboard, account, studio toolbar and login/register.
  - Never hardcode colours in new UI: use semantic vars — `--ok-fg/-bg/-border`, `--danger-fg/-bg/-border`, `--warn-*`, `--neutral-bg`, `--glass-bg`, `--scrim`, `--halo`, `--ghost-hover`, `--on-accent` (text on pink), `--accent-text` (links), `--accent-hover`. Tailwind-style utilities are not used.
  - **Light islands:** the gift page root and the studio preview modal wrapper carry `data-theme="light"` so the recipient experience always uses the bouquet's own light palette (message text colours come from the bouquet config and would be unreadable on dark).
  - `color-scheme` is set per theme so native controls (scrollbars, selects, autofill) follow.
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

## Docs & BookStack

- `README.md` (repo root) + `docs/01-overview.md` … `docs/06-development.md` are the source of truth; `scripts/publish-bookstack.py` mirrors them into the BookStack book **Flowersfrom** (id 109, shelf *Projecten*). It needs the BookStack URL/token from `~/travel-hub/.env` on the host, so run it there:

```bash
cd ~/flowersfrom && set -a && . ~/travel-hub/.env && set +a && python3 scripts/publish-bookstack.py
```

- After changing behaviour, update: README feature rows + limitations, `docs/01` (workflow / what ships / handover), `docs/02` (data model, API, client map), `docs/04` (ops commands, troubleshooting), `docs/05` (security notes) and `docs/06` (code conventions and pitfalls) — then republish.
- The handover checklist (architecture, paths, host, containers, URLs, storage, docs, Cloudflare, limitations) lives in `docs/01-overview.md`.
