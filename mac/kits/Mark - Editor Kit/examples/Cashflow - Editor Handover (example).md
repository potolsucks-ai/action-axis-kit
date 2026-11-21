# Mark Edler, CPA - "If you don't know cash flow" - Editor handover (example, written from the edit log)

Status 2026-10-17: the current project is `Cashflow_V21.prproj`, sequence `Cashflow` (about 14:19, 25 fps, 1920 x 1080). AE project
`ae\Cashflow.aep`. Not exported. SFX placed and checked by script (times, clip gains); nobody has listened. Every pass was saved as a new
`_V` number (V1-V21); `Cashflow.prproj` + sequence `Cashflow_RAW` hold the untouched recording.

## The video
- Recording: two OBS files, `2026-10-11 22-36-43.mp4` (from 66.27 s) + `2026-10-11 22-58-26.mp4`, 60 fps, 30:11 in total.
- Script outline (`Untitled document.pdf`): hook ("If you don't understand cash flow, you don't understand business ..."), disclaimer, then
  5 talking points, each built the same way - sub-hook ("Reason #1 is ..."), a client story (a construction build of 16 months; a scuba
  equipment company with 60 % of revenue in one month; a dumpster-rental forecast with no free cash flow for 5 years; a roof installer;
  debt on top of the other four), the deeper explanation, and "the number to watch / what to change" (cash cycle days and working capital
  to revenue; max cash flow dip; free cash flow; operating leverage; DSCR, target 2x) - then an outro CTA to a related video.

## What was built
| Track | What |
|---|---|
| V1 / A1 | tight A-roll, 436 clips (from 265 in V1 after the "tight pacing" note) |
| V2 | 44 graphics (Dynamic Link): HOOK_02-HOOK_08 + BODY_01-BODY_36; HOOK_01 (host scene with captions) on V3 |
| A2-A7 | SFX in the brief palette (136 cues: page turns, cap clicks, marker strokes; quiet paper flips on exits) |
| A8 | music, the senior editor's ("Change", DaniHaDani) - untouched |

- Hook (0-52 s): host opener with captions ("cash flow", "business"), profit bars every year vs "Cash in the bank $0", name tag
  (Mark Edler - CPA - hundreds of business owners), disclaimer pill, "5 reasons ... cash crisis mode" with the 5 reason cards blurred, a P&L
  ledger flipping to -$120,000 ("Fix this first"), the 5 reason cards, a closing line.
- Body: 5 chapter cards ("Reason N of 5" tracker), practical number scenes (16-month blocks, 180+ day ring, the cash-cycle timeline from
  1:40:24 to 2:59 that shrinks from 60 to 5 days, a 0-25 % gauge, July revenue towering, cash-dip ledger, CapEx onto the balance sheet,
  free-cash-flow waterfall, 30-year axis, fixed vs variable costs, DSCR), list cards, recap of the 5 cards, end pill.
- 31-32 of 44 graphics full-screen on the warm-white stage; facecam PiP (re-cut of the A-roll, lip-synced) on scenes longer than 7 s.
- Builders: `_pipeline/ae/build_hook.jsx`, `build_hook2.jsx`, `build_banger.jsx` (host scenes), `build_body.jsx` + `viz_lib.jsx` +
  `viz2_lib.jsx` + `full_lib.jsx`; `run_brief.jsx` rebuilds everything except HOOK_01_THESIS.

## Rounds (newest first)
| Version | Note | Done |
|---|---|---|
| V21 | "use only IBM Plex Mono" | All text Plex Mono by weight. HOOK_01_THESIS still Inter: not rebuilt, as asked ("don't touch it"). |
| V21 | 0:32:05 wrong calculation | Net income now computed from the expenses curve on every frame. |
| V21 | 1:33:22 hold the scene | BODY_04 holds to the end of "...to turn your profit into cashflow." |
| V21 | (found) your ripple-delete of my two gap fills in V20 | Kept; timeline re-exported, everything rebuilt and SFX re-placed. Three SFX you had added were removed by my clear and restored on A4. |
| V20 | client brand brief | Palette, red-pen marks, brief SFX palette. |
| V19 | 0:32:05 maths; 1:39:19 / 13:13:10 cuts; 2:19:16 overlap; 4:19:00 remove a line; 8:03:16 end; 11:39:05 lip-sync | All fixed; PiPs re-cut from the current timeline. |
| V18 | "its very less sfx now lets add some more" | Second subtle layer, 9 cues / min. |
| V17 | "very minimal, calm video, smooth subtle" SFX | 39 cues. Five suspected doubled words checked with three models: all single, nothing cut. |
| V16 | "a lot of animations are misplaced" | 35 of 43 graphics moved onto A-roll cuts. |
| V15 | "00:01:40:24 we need an animation from here" | Cash-cycle timeline scene. |
| V13-V14 | "only text, make it premium, eye-catchy, practical" (4 timecodes) | All 11 number scenes became visuals. |
| V12 | "there are gaps in a lot of animations" | Graphics butt each other. |
| V11 | "00:00:25:07 ... your 5 reasons but they are blurred" | Blurred teaser. Your 0.12 s ripple trim at ~0:20 and the adjustment layer on V4 kept. |
| V10 | "remove all the impacts and zoom, keep static ... subtitles clean and minimal, no strokes" | Static; plain captions. |
| V9 | "make the hook a banger, start with the host" | Host-first hook. Your Black Video under HOOK_01 disabled, not deleted. |
| V8 | you switched the sequence to 25 fps | Placed clips became the master timing. |
| V7 | "very fast, we need ease in and out smooth" | Slower, ease 50/78. |
| V6 | "we need 70% full screen, 30% card" | 31 of 44 full-screen. |
| V3 | "remove these silences, keep pacing tight, words must finish" | 437-clip tight cut; 7 whisper "doubles" that had removed real words were restored. |

## Choices worth knowing
- "during the business season" (meant busy season) and "not making you my client" kept as spoken: no retake exists.
- Before the brief the theme was cream + Inter + a lime accent taken from the mic's LED; all of that was replaced by the brief (V20-V21).
- Captions in V10 had a soft shadow; the later house rule is no shadows at all.

## Not done / open
- Not exported. Mix not checked by ear. Body captions: none (you removed the four key-line captions).
