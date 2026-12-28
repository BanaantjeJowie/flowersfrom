# Flowersfrom — Overview

**A little bouquet, a lot of love.**

Flowersfrom is a self-hosted web application for creating and sending interactive digital flower gifts. An administrator arranges a bouquet in a visual studio and publishes it as a unique link. The recipient opens the link without any account, sees an illustrated closed gift box, opens it, and the bouquet blooms in with their personalised message.

## The workflow

1. Sign in at `/login`
2. Open the Dashboard → **+ New bouquet** (or pick an existing one)
3. In the Bouquet Studio: add flowers from the library, drag them into place, right-drag (or use the ↻ knob) to rotate, scroll to resize, pick colour variants, layer order and toggle a stem per element
4. Choose background, vibe (a whole scene: decoration + motion + suggested background/font), wrapping and ribbon in the **Scene** tab — the ribbon re-ties itself to whatever wrapping you pick
5. Write the message and choose typography + animation in the **Text** tab
6. Try **▷ Preview** to experience the gift exactly as the recipient will
7. Flowers are drawn behind the wrapping cone/basket so the bouquet reads as sitting *in* it; the ribbon ties the mouth
8. Save, then press **Publish** — a new unguessable link appears
9. Send the link; the recipient opens `/gift/<token>` and taps the box

## What ships

| Piece | Details |
| --- | --- |
| Flower library | 37 hand-illustrated SVG sprites: 19 flowers (rose … magnolia, plus ranunculus, gerbera, dahlia, iris, orchid), 9 foliage & branches (eucalyptus, fern, olive, sage, willow, ruscus, monstera, fan palm, dried twig), 9 fillers (baby's breath, wax flower, statice, bunny tails, pampas, wheat, cotton, billy buttons, thistle); 139 colour variants in total; per-element **stem** toggle (Element tab) |
| Backgrounds | 10 (solids, gradients, petal/leaf patterns, paper grain) |
| Vibes | 9 scene presets — palette, ambient decoration (hearts, petals, sparkles, confetti, leaves, **shimmer** golden motes — used by *Elegant* and *Cozy*), motion intensity, suggested background and display font. Picking a vibe follows with its suggested background & font when the current ones are still the previous vibe's suggestions |
| Wrapping / ribbon | cone, wrap, basket, none / bow, ribbon (sash), twine, none — the ribbon ties to the chosen wrapping: per-wrapping tie line, band half-width, bow scale and tail length (cone → bow on the top band; wrap → sash across the paper; basket → smaller bow/twine on the rim; none → small tie around the stems) |
| Message | title, recipient, sender, main + secondary message, signature; 4 fonts, 4 sizes, alignment, below or over the canvas; 6 animations with delay |
| Presets | 15 built-in (Romantic, Spring Garden, Soft & Sweet, Wildflower Meadow, Sunshine, Pastel Dreams, Dried Meadow, Cottage Garden, Elegant Ivory, Starlit Garden, Market Basket, Peach Sunset, Berry Bloom, Kitchen Table, Golden Hour) + user-saved presets; each built-in carries wrapping, ribbon, typography, animation and sound mood |
| Gift experience | Closed box → tap: gold tap sparkle (ring pulse + twinkles at the bow) → bow lets go, body ribbon lifts, box squashes & springs back → lid pops with overshoot, hangs, then cartwheels off → warm glow + tapered light beams spill above the rim → twinkling sparkle fountain (30 twinkles: 4-point stars, `+` crosses, dots) rises and drifts down → cross-fade to the bouquet card (flowers bloom in staggered, stems grow into the wrapping) → message animates (delay + style per bouquet). Replay button resets to the box. |
| Sound & music | WebAudio-synthesised, no audio files. Five choosable **moods**: Music box (F major, I–vi–IV–V, 0.42 s beats), Lullaby (C major, slow, soft), Waltz (G major, 3/4 oom-pah-pah), Starlight (D major, high celesta-like chimes), Playful (C major, short bouncy plucks). Each mood defines its own music loop **and** the tonal effects in the same key (tap sparkle, burst cascade, chime, bloom pad, pop pitch). The opening plays only effects; the tune fades in **when the bouquet appears**. Studio: Text tab → *Opening sounds & music* (On/Off + mood + **▶ Preview** to audition the mood's sounds and loop before publishing; `animation.sound` / `animation.soundMood`). Mute button on the gift page (`localStorage['ff-sound']`); pauses while the tab is hidden. |
| Gift box | 6 box styles: Classic, Hat box (round drum with ribbon stripes), Boutique (slim tall), Kraft (folded edge + round stamp), Noir (dark, gold pinstripes, diamond motif, no tag), Parcel (fold corners, string, postage stamp, address lines). Customisable box colour + box-ribbon colour, chosen in the Scene tab with live thumbnails; all six share the full opening choreography. Stored on `bouquets.giftbox`; `null` in old snapshots → classic look. |
| Publishing | immutable snapshots; multiple links per bouquet; individual revoke |

## Accounts & invites

- The first account created (setup token, or `scripts/smoke-test.py`) is the **owner**.
- The owner opens **Account** (`/account`) → *Invite someone* → gets a single-use link like `/register?invite=<token>` (valid 1–30 days, revocable).
- The invitee opens the link, picks a username + password, and is signed in as a **member**.
- Members share the same bouquet studio/dashboard (bouquets are not per-user).
- Everyone can change their own username and password on `/account`. Only the owner sees **Team** and **Invite someone**; removing a member signs them out immediately.

## Editor gestures

- Drag a flower to move it; the **↻ knob** on a selected element (or **right-drag**) rotates it; the **scroll wheel** resizes it.
- Arrow keys nudge (Shift = bigger steps), `[` / `]` rotate, `+` / `−` scale, Delete removes, Ctrl/Cmd+Z undoes.
- The Element panel has colour variant, stem toggle, size/rotation sliders (with reset), layer order (bring to front … send to back) and duplicate/remove.

## Themes

Light and dark themes share one token set. Toggle with the ☾ / ☀ button (dashboard, studio, account, login). Your choice is remembered per browser; without a choice the system dark-mode preference is used. The recipient gift page always renders in its light palette so bouquets look exactly as designed.

## Handover checklist

| # | Item | Where |
| --- | --- | --- |
| 1 | Architecture | `docs/02-architecture.md` (stack, data model, API, client map, rendering) |
| 2 | Workspace path | dev checkout `~/projects/flowersfrom` (Hermes host); prod copy `~/flowersfrom` on bananafin |
| 3 | Git repository | local git repo, branch `main`, no remote configured |
| 4 | Production host | `bananafin` (192.168.0.115) — tarball deploy (not a git checkout) |
| 5 | Containers | `flowersfrom-db` (postgres:16-alpine, volume `flowersfrom_db`), `flowersfrom-api` (Node 22, :4000 internal), `flowersfrom-web` (nginx, :3300 host) |
| 6 | Access URL | https://flowersfrom.banaantjejowie.com (Cloudflare Tunnel) · LAN http://192.168.0.115:3300 |
| 7 | Database / persistent storage | Postgres volume `flowersfrom_db`; `.env` and `ADMIN_LOGIN.txt` live only on the host in `~/flowersfrom` (chmod 600); backup with `pg_dump` (Operations) |
| 8 | Documentation | `docs/01…06` in the repo, published to BookStack book **Flowersfrom** (id 109, shelf *Projecten*) via `scripts/publish-bookstack.py` |
| 9 | Cloudflare | Tunnel is owner-managed: public hostname `flowersfrom.banaantjejowie.com` → HTTP → `http://192.168.0.115:3300`; no other Cloudflare config required. App env `PUBLIC_BASE_URL=https://flowersfrom.banaantjejowie.com`, `COOKIE_SECURE=auto`. |
| 10 | Remaining limitations | README → *Known limitations* (shared bouquets, invite-only with manual links, synthesised sound only, light-only gift page, Google Fonts CDN, English-only, in-memory rate limits) |

## Status

- Production URL: `https://flowersfrom.banaantjejowie.com` (Cloudflare Tunnel) · LAN: `http://192.168.0.115:3300`
- Host: `bananafin` (192.168.0.115), tarball deploy in `~/flowersfrom`, Docker Compose project `flowersfrom`
- Containers: `flowersfrom-db`, `flowersfrom-api`, `flowersfrom-web`
- Data: Postgres volume `flowersfrom_db`
