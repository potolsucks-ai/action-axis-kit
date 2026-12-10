# Two gifted template packs — what they contain and how they move (2026-12-10)

Data: full keyframe/expression dumps of every comp (`motion_essence.jsonl`, `text_bundle.jsonl`, `analyse.py`).

## 1. Motion Essences v2 (Editingshift / AM Creator) — `N:\Editingshift - Motions Essences v2`
**Contents:** 100 vertical UI-element comps (1080×1920, 29.97 fps, 10 s each), in 21 folders: Chapters (coming up / next / previous),
Charts (increase / decrease / progress bar), Checkboxes, Elements (delete / live / locked), Files, Handles & Links (IG bio/follow/handle,
YT subscribe/description, browser, badge), Icons, Level Up (3 levels, beginner→pro, fire slider), Maps (destination, A→B, pins), Messages
(bubbles, avatar, voice), Money (balance, debit card, earnings, goal, checkout, receive money, total sales), Notes, Notifications
(app / mail / shop), Search Bars, Social Media (follower count, IG comment, IG dashboard, views, YT comment, YT player), Texts (button,
dots, reveal), Time (countdown, watch, progress), To-Do, Toggles, Viral, Work. Plus 21 `.ffx` text presets (ME 01 Ease Up … Wobble),
a `.mogrt` (AM Creator Text Animations), a Premiere `.prfpset`, 10 call-out `.mov`s (circle, arrows, stars, hand-drawn line), Montserrat + Helvetica Now.

**How it moves (919 moves measured):**
- **Very fast moves:** median 0.20 s (p90 0.47 s). Entrances are ~5–7 frames: e.g. Balance card slides up 246 px and grows 390→714 px wide in 0.20–0.23 s.
- **Graph:** start out 17–46 % (most 33), landing in 75–100 % (98–100 on entrances). Fast attack, hard ease-in landing.
- **The smoothness comes from three things, not from length:**
  1. **Motion blur ON** on 424 of 431 layers and every comp.
  2. **Inertial overshoot expression** on 455 properties (position, scale, size, rotation): after each key the value
     overshoots along its arrival velocity and decays — `amp 0.06, freq 1.8 Hz, decay 5` — a soft ~0.5–0.7 s settle.
  3. **Shape Size morphs** (the container grows into its final shape while it moves) instead of scaling a finished card.
- **Text:** per-character expression-selector bounce (`a = 150, f = 2.1 Hz, d = 5`, 0.01–0.05 s per character) — letters pop and settle.
- Opacity: 0.1 s in, holds, 0.1 s out at ~3 s. Colours are animated (91 props) for state changes (checked, live, etc.).

## 2. Text Animation Bundle (Envato pack via intro-hd) — `N:\text-animation-bundle-65503944`
**Contents:** 212 comps, 5 sections: AI Chat Animations (horizontal + vertical, 2 each), Animated Texts (9), Text Animation toolkit (10),
SaaS Text Animations (9 + backgrounds), Text Presets; 4K (3840×2160) masters, 30 / 29.97 fps; tutorials (mp4), font links (Inter, Archivo, Helvetica), Envato SFX links.

**How it moves (380 moves measured):**
- **Medium moves:** median 0.90 s (p10 0.43, p90 1.27); text reveals by Range-Selector Start/Offset ~0.9 s.
- **Graph:** landing in **100 %** most often (224 of 380); starts vary 17 / 50 / 80–100. 104 moves leave at speed.
- **Continuous zoom-through** (SaaS): each line scales 130 → 90 % over 0.77–1.24 s and the next line starts while the last is still moving,
  so the camera never stops (90/90 drifts between).
- **Look built from effects, not keys:** Fill + Color Controls from one "Settings" layer (global colour / position / rotation),
  4-Colour Gradient and Ramp grounds, Gaussian/Box blur, Turbulent Displace + Noise for glitch, "Flicker In" text animators, tracking-in.
- Motion blur mostly OFF (19 of 699 layers); 26 3D layers.

## 3. Versus our new kit motion standard
| | Our standard (owner 2026-12-10) | Motion Essences | Text Bundle |
|---|---|---|---|
| Move length | >= 1.6 s (1.75–2.25) | 0.2 s + 0.6 s inertial settle | ~0.9 s |
| Graph | 84 / 84 | 33 out / 98 in + overshoot | free out / 100 in |
| Motion blur | off | on everywhere | mostly off |
| Text | TextEvo 1.5 s, 0.1/100 | per-letter bounce expression | range-selector offset, flicker |

The packs are fast and snappy; our approved lab is long and calm. Both read smooth for different reasons (blur + overshoot vs. long ease).
