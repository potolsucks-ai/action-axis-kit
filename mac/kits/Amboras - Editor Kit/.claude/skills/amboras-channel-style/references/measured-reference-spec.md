> **Kit note.** These measurements come from the client's reference video "Watch me build a $1m ecom store in X minutes revised 3" (the Graza rebuild, 29.97 fps). Use them for **layout, palette and beat structure**. They are overridden on these points:
> - **Motion:** use the house curve, not the 16/93 pops (see `motion.md`).
> - **Frame rate:** 23.976, not 29.97.
> - **Sound:** SFX and music in the hook only.
> - **Highlights:** never on the prompt.
> - **Zooms:** few and gentle.
> - **Red boxes:** not used; one yellow highlight colour.
> - **Webcam PiP:** use the size and position in `SKILL.md`.

# Amboras style - measured spec

All px values at 1920x1080; double them on the 3840x2160 timeline. Frames at 29.97 fps.

## 1. Format and delivery

| Item | Value |
|---|---|
| Resolution / fps | 3840x2160, 29.97 fps CFR, progressive, Rec.709 |
| Codec | H.264 Main, ~8.7 Mbps; AAC-LC 48 kHz stereo 128 kbps |
| Length | 11:32 for one full store build |
| Loudness | -20.9 LUFS integrated, LRA 4.2 LU (aim -21 LUFS, TP ≤ -1 dBTP) |
| Speech rate | 238 wpm overall, 206 wpm in the hook; word gaps median 0 s, sentence gaps 0.14 s |

## 2. Runtime map (reference)

| Time | Section | Picture |
|---|---|---|
| 0:00-1:02 | Hook | A-roll + graphics (62% graphics) - see `hook.md` |
| 1:02-2:00 | Reference teardown (Graza site) | Screen + PiP, red boxes on design details, sped-up scrolls |
| 2:00-3:03 | Setup: brand context prompt | Zoomed Amboras chat, yellow highlighter while he reads, red boxes on the result table |
| 3:03-3:12 | Why it matters | A-roll |
| 3:12-6:26 | Landing page build: screenshots → prompt → model pick → result → fixes | Screen + PiP, hard-cut zoom levels, highlighter on prompts |
| 6:26-6:29 | Aside | A-roll (looking at laptop) |
| 6:29-8:52 | Product page build (reference PDP → prompt → result → fixes) | Screen + PiP |
| 8:52-9:06 | Platform plug | A-roll + platform homepage b-roll still (slow push) |
| 9:06-10:24 | Cart drawer / checkout build | Screen + PiP (PiP flips left over the cart drawer) |
| 10:24-11:32 | Explainer outro | A-roll + off-white explainer graphics, ends on A-roll |

Shot lengths: hook A-roll shots 0.7-7 s; body screen sections 10-67 s with hard-cut zoom jumps inside; A-roll interjections 2.5-12 s.

## 3. Palette (sampled)

| Token | Hex | Use |
|---|---|---|
| bg-graphic | `#F3EEEB` | hook and outro graphic background |
| bg-white | `#FEFFFD` | social-proof page, card fill |
| card-border | `#D6D5D3` | 1 px border on cards, pills, windows |
| ink | `#000000` / `#111111` | titles and pill text |
| brand-chip | `#F6E6D7` | brand logo chip fill (match the reference brand) |
| pill-warm | `#FBF0EA` fill, `#DBD2CD` border | "Blank draft" / "$200M Ready store" labels |
| number-gradient | top `#DA760E` → `#B6620B` → `#864908` → bottom `#5A3207` (vertical linear) | hero $ numbers in the hook |
| stat-yellow | `#E9C306` | boxes behind spoken stats and the name wipe |
| highlighter | `#F0DD1B` | prompt text highlighter (screen recordings) |
| callout-red | `#DA0000` | red box callouts |
| accent-orange | `#EA7A0A` (highlight) / `#F28A17` (pill) | outro highlights, "AI-Ready" pill |
| tease-sage | `#AEC1AE` | LATER IN THE VIDEO pill |
| tease-mint | `#DEFAE1` edges → `#EEF5EE` | glow background of the tease |
| webcam wall | ~`#9E9C9D` | neutral grey; keep skin natural, no pink cast |

## 4. Type

- Titles: bold grotesk (visual match: Inter Display Bold / SF Pro Display Bold), tracking -2 to -4%, sentence case. Hook titles ~60 px; outro titles ~72 px; outro sub-lines ~56 px medium.
- Pills: same family, medium, ~40 px, centred.
- "LATER IN THE VIDEO": same family, heavy, all caps, ~64 px, tracking -2%.
- Website/screens keep their own fonts; never re-type UI text.

## 5. Layouts

| Template | Geometry @1080 | Still |
|---|---|---|
| Flowchart | centred column; cards 600-880 wide, 165 tall, radius ~10, 1 px border; arrows 1.5 px black with small filled head, labels 36 px right of arrow | 02 |
| Title + pills | title y ≈ 130; pills 605x72, radius 10, gap ~18 px, centred; optional screenshot card 550 wide below | 03, 08 |
| LATER IN THE VIDEO | card x 125-1795, y 70-1010, radius 12, white 4 px rim, shadow ~30 px blur offset (8,10) 45%; PiP 317x408 bottom-left (x 13, y 660), radius 8; pill x 489-1430, y 840-987, radius 12 | 04 |
| Credential page | full-frame screenshot with radial white vignette; yellow box behind the name | 05 |
| Social proof | full-frame site screenshot, yellow boxes padded ~40 px left/right behind numbers | 06 |
| Transformation | two pills top (y ≈ 195), two windows (≈655x465) left and right, black arrow between | 07 |
| Screen + PiP | screen full frame; PiP 400x440 at x 1511, y 634 (8 px from right/bottom), radius ~10, 1 px light rim, no shadow | 09-14 |
| Outro compare | two white cards 820x860, 1 px border, radius 8; grey pill vs orange pill on top; bold title; wireframe vs real screenshot | 16 |
| Outro statement | title centred y ≈ 380, hand-drawn-style arrow down, sub-line y ≈ 630, orange boxes behind key words | 17 |
| Outro list | title + 3 white pills, same as hook list | 18 |

## 6. Motion (measured)

Amboras curve = **cubic-bezier(0.16, 0, 0.07, 1)**; AE: both keys speed 0, start key outgoing influence 16%, end key incoming influence 93%. Peak speed at ~10% of the move, 50% done at 21%, 90% done at 57%. Fitted to two independent pops (RMS error 0.006 and 0.005).

| Animation | Duration | Detail | Evidence |
|---|---|---|---|
| Chip / pill pop | 15 f | scale 0→100% from own centre; progress per frame 7, 28, 46, 61, 71, 78, 84, 88, 91, 94, 96, 97, 99, 99.3, 100% | bursts/logo_pop, list_items |
| Window / screenshot pop | 23 f | scale 0→100% from own centre (3, 13, 28, 42, 52, 60, 66, 72, 77, 81, 85, 88, 90, 92, 94, 95, 97 ...100%), strong motion blur | bursts/blank_draft_pop, list_screenshot |
| Word drop | 5-6 f per word | word on at 100% opacity, 28 px above baseline, drops to baseline; vertical motion blur; next word starts on its spoken onset | bursts/were_going_text, word_drop_every_frame_hires |
| Hero count-up | 19 f | linear, ~+4.5% of target per frame, card pops at the same time | bursts/graza_flow1 |
| Stat roll-up | 10 f | linear from ~33% of target; opacity 0→100 in 3 f, vertical blur; caption words type on after | bursts/counter |
| Yellow box wipe | 5 f | scale-X 0→100 from left edge | bursts/highlight_wipe |
| Red box draw-on | 6 f | trim path from left-middle both ways, meeting right-middle; Amboras curve | bursts/red_box_draw_on_every_frame |
| Red box hold / out | 2-4.5 s / 8 f | opacity 100→0 | bursts/red_box_fade_out_every_frame |
| Prompt highlighter | reading speed | per phrase, wipe L→R in time with the VO; persists | stills 11 |
| Outro text | ~15 f | fade from 30% to 100% with slight blur, sub-line words staggered | body-transitions/tr_06 |
| Graphic drift | whole shot | linear push ≈1% per 5-6 s | camera tracking |
| B-roll still push | whole shot | ≈1.3% per 1.5 s; LinkedIn 3% per 0.7 s | camera tracking |
| A-roll punch-in | 0 f | hard cut 100% ↔ 117-120% | aroll strips |
| Scene change inside a graphic | 0 f | 2 empty bg frames, then next title builds | bursts/flow_to_list |

No overshoot, bounce, rotation, 3D or slide transitions anywhere. Cross-dissolves: none.

## 7. Audio

- Voice: dry, close mic, levelled; pauses removed.
- Music: low bed under the whole video (side-channel 34-50 dB under the voice), slight swells between sections. Not supplied separately - pick a soft lo-fi/ambient track.
- SFX: short soft whoosh/pop on every hook/outro graphic entry and every pill/list item, onset on the event frame. Measured onsets in the hook: 0.76, 5.76, 6.76, 8.16, 17.58, 19.78, 33.62, 42.50, 43.26, 44.30, 45.80, 47.34, 49.04 s.
