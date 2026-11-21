# Ryan brand and framing: exact values

Everything here is read from the Template project's build code (`tools\pipeline\ae\lib.jsx`, `ui.jsx`) and edit log. Values not listed
were never decided: ask the senior editor.

## Colours (`lib.jsx`, `A.C`)

| Key | Hex | Use |
|---|---|---|
| `bg`, `bgHi`, `card` | `#FFFFFF` | full-screen stage, cards, windows |
| `bgLo` | `#F2F2F2` | inner areas, empty rows |
| `ink` | `#111111` | all titles and body text |
| `kick` | `#222222` | kickers (small uppercase line above a title) |
| `sec` | `#5A5A5A` | secondary text |
| `mut` | `#9B9B9B` | muted / greyed-out options |
| `pill` | `#222222` | dark pills (white text) |
| `edge` | `#E3E3E3` | card and window borders (2 px) |
| `line` | `#C4C4C4` | hairlines, placeholder text lines |
| `lemon` (holds the ORANGE) | `#DD8D45` | the accent: active row / pill fill, calendar blocks, highlights, badges |
| `lemonDeep` (holds the deep orange) | `#C4732C` | pressed / darker orange |
| `screen` | `#1C1C1C` | dark screens (phone, player) |

The keys are still called `lemon` because the first theme used lemon green; after Ryan's brand note the values became orange, so every
scene follows the brand without renaming. Measured in his reference video: an orange of about `#DC9049` with soft shadows.

Platform UI colours (`ui.jsx`): YouTube red `#FF0000`, YouTube ink `#0F0F0F`, grey `#606060`, chips `#F2F2F2`, lines `#E5E5E5`, link blue
`#065FD4`; TikTok `#FE2C55` / `#25F4EE` / bg `#121212`; Instagram `#E1306C`. Use them only inside that platform's UI.

## Type

- Inter only. `lib.jsx` picks the first installed, non-substitute PostScript name of each weight:
  SemiBold `Inter-SemiBold` > `Inter18pt-SemiBold` > `Inter24pt-SemiBold` > Bold; Regular, Medium, Bold likewise; ExtraBold for big numbers.
- Kicker: uppercase Inter Regular 30 px (1080 layout), tracking 60, colour `#222222`, a fading dark hairline under it.
- Titles Inter SemiBold, tight tracking (-20). Pills: text 0.36 x size baseline offset, white on `#222222`; the active twin is orange with ink text.
- Text animation: `A.appleIn` / `A.wordsIn` - fade up a few px with blur 6 -> 0. No tracking or typewriter animation.

## Shadows (`A.shadow(layer, k)`)

Drop Shadow, black, opacity `34 * k` of 255 (k = 1: about 13 %), direction 180 (down), distance `8 + 4k`, softness `30 + 12k`.
k = 1 for cards on white; about 2.5 for paper over video. `A.rrect` adds it automatically to big light panels (stroke `#E3E3E3`, at least
240 x 120). Text never gets a shadow.

## Comps

- Scenes are designed at 1920 x 1080 (`*_IN` comps in folders `HOOK_PARTS` / `BODY_PARTS`) and wrapped at 200 %, collapsed, into
  3840 x 2160 comps (`HOOK` / `BODY` folders) that Premiere links through Dynamic Link. 25 fps.
- Overlay comps are transparent (the host stays on V1). Overlay wrap: anchor (60, 540), position (120, 1080), scale 200 x 1.3 (BODY_17: 1.12),
  float `value + [0, 6 * Math.sin(time * 1.3)]`, fade out over the last 0.4 s.
- Live host footage inside a scene (portrait tile, player, phone, thumbnails) = precomps re-cut from the timeline (`A.hostComp`, lip-synced
  from `data/timeline.json`); audio of those layers muted.

## Host framing in Premiere

| Where | Scale | Position (normalised) |
|---|---|---|
| Every V1 clip (hook and body), since round 1 | 118 % | (0.546, 0.5) |
| Template only: V1 468.48-487.52 s (choppy fix, with Morph Cut 5 frames at 470.76 and 471.72) | 128 % | (0.5366, 0.5139) |

History (do not reuse): 100 % centred in the hook and 125 % at (0.3796, 0.5) "centred" in the body, before Ryan asked to be on the right.

## Audio levels used

| What | Track | Level |
|---|---|---|
| Ryan's enhanced voice (senior editor's file) | A6 | his level +3 dB (about -20.9 LUFS, TP about -1.4 dBTP) |
| Camera sound | A1 | muted (kept for sync) |
| Whooshes (soft, peak on the cut) | A2 | -57 dBFS (400 ms RMS) |
| Pops, clicks, approve | A3 | -59 / -60 dBFS |
| Details (count-up, typing, mini whoosh, sparkle, glitch, shutter) | A4 | -61 dBFS |
| Paper riffle under the hook page flicks | A2 | -33.1 dB clip gain |
| Music "Days Of Forever" (hook 0-48.32 only) | A5 | 0 dB clip gain, senior editor's placement |

The SFX targets were set against camera dialogue of about -38 dBFS (SFX about 18 dB under). After the enhanced voice went on A6 nobody
re-measured them: listen. Premiere clip Volume Level = 10^((dB - 15) / 20) (0 dB = 0.17783).
