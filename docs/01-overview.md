# Flowersfrom — Overview

**A little bouquet, a lot of love.**

Flowersfrom is a self-hosted web application for creating and sending interactive digital flower gifts. An administrator arranges a bouquet in a visual studio and publishes it as a unique link. The recipient opens the link without any account, sees an illustrated closed gift box, opens it, and the bouquet blooms in with their personalised message.

## The workflow

1. Sign in at `/login`
2. Open the Dashboard → **+ New bouquet** (or pick an existing one)
3. In the Bouquet Studio: add flowers from the library, drag them into place, pick colour variants and toggle a stem per element
4. Choose background, vibe, wrapping and ribbon in the **Scene** tab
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
| Vibes | 9 — palette, decoration style (hearts, petals, sparkles, leaves, confetti) and motion intensity |
| Wrapping / ribbon | cone, wrap, basket / bow, ribbon, twine, or none |
| Message | title, recipient, sender, main + secondary message, signature; 4 fonts, 4 sizes, alignment, below or over the canvas; 6 animations with delay |
| Presets | 8 built-in (incl. Dried Meadow, Cottage Garden) + user-saved presets |
| Gift experience | Closed box → tap → ribbon unpins, box squashes, bow lets go, lid pops with overshoot then cartwheels off, warm glow + light rays spill out, petal & sparkle burst falls under gravity → cross-fade to the bouquet card (flowers bloom in staggered, stems grow) → message animates (delay + style per bouquet). Replay button resets to the box. |
| Sound & music | WebAudio-synthesised: ribbon slide, paper rustle, pop, whoosh, sparkle burst, chime at the message, soft looping music-box arpeggio (F major). Mute button on the gift page; per-gift switch in the studio (Text tab); pauses while the tab is hidden. |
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

## Status

- Production URL: `https://flowersfrom.banaantjejowie.com` (Cloudflare Tunnel) · LAN: `http://192.168.0.115:3300`
- Host: `bananafin` (192.168.0.115), tarball deploy in `~/flowersfrom`, Docker Compose project `flowersfrom`
- Containers: `flowersfrom-db`, `flowersfrom-api`, `flowersfrom-web`
- Data: Postgres volume `flowersfrom_db`
