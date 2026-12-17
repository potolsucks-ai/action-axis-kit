# Motion standard — HARD RULE for EVERY animation in the kit (owner-approved 2026-12-10, updated 2026-12-18)

> **2026-12-18 update (owner approved the Joanna 3 samples: "great improvements, follow this animation principle"):**
> `references/animation-principles.md` comes FIRST. Things appear **in place** on their word (5-frame fade, at most a 4 % settle) and then
> hold still; nothing drifts, nothing slides in, no camera push on every scene. The long 84/84 moves below are only for things that
> really **travel** (a move that is the idea, comment `travel:`) and for the one **focus** camera move (comment `focus`). Text never
> moves. `AX.motionCheck` = MOTION OK is the gate; `AX.smoothCheck` still checks the graphs of travel / focus moves.

Applies to all clients, all styles (tempo per rule 4) (minimal, brand kits, dark, anything) and every AE build: cards, overlays,
full-screen scenes, hooks, lower thirds, counters, text. A client's brand kit changes colours and fonts, never these graphs.
Approved reference: `assets/easing_lab_approved.aep` (comp **Easing_Lab**, owner: "all looks good, make this the hard rule").
Owner's words: "basically we need smooth clean animations". Short, close-together keys = "looks like AI slop".

## The 16 approved moves (copy these numbers)
| # | Move | Duration (key 1 → key 2) | Graph (key 1 out / key 2 in) |
|---|---|---|---|
| 01 | Card in (rise 60 px + fade) | 1.9 s | 84 / 84 |
| 02 | Card scale settle 94 → 100 % | 1.9 s | 84 / 84 |
| 03 | Pill / tag in from the side (90 px) | 1.75 s | 84 / 84 |
| 04 | Bar grows from its base | 1.9 s | 84 / 84 |
| 05 | Segment / progress grows from the left | 1.9 s | 84 / 84 |
| 06 | Ring / arc progress (trim end) | 2.25 s | 84 / 84 |
| 07 | Line draw (trim end) | 1.9 s | 84 / 84 |
| 08 | Dot / icon pop, staggered | 1.75 s each, 0.12 s apart | 84 / 84 |
| 09 | TextEvo, words from below | 1.5 s Strength | 0.1 / 100 |
| 10 | TextEvo, words from the right | 1.5 s Strength | 0.1 / 100 |
| 11 | Number counter (Slider "Count" after the reveal) | 2.7 s | 84 / 84 |
| 12 | Slow camera / stage push 100 → 108 % | whole scene | 84 / 84 |
| 13 | Element exit (up 70 px, fade on the last 0.4 s) | 1.6 s | 84 / 10 (slow start, leaves fast) |
| 14 | Card swap: A exits as 13, B enters 0.3 s after A starts | 1.6 s / 1.9 s | 84 / 10, then 84 / 84 |
| 15 | Strike-through (trim end) | 1.75 s | 84 / 84 |
| 16 | Highlight sweep behind a word (scale X from the left) | 1.75 s | 84 / 84 |

Opacity fades are the only short keys: fade in over ~6 frames (0.24 s) at the start of the move.

## Rules
1. **Minimums:** every move >= 1.6 s between keys that change value (entrances / growth 1.75–2.25 s). TextEvo Strength >= 1.5 s,
   first key out 0.1, last key in 100, TextEvo Opacity 0. Never 10/90, 33/33, linear, or two value keys a few frames apart.
2. **Graphs:** entrances and growth = 84 / 84. Exits = 84 out, fast leave (in 10), fade on the last 0.4 s. Camera = one long 84 / 84 push.
3. **Overlap instead of shortening:** the next element starts while the last one is still landing (card swap = 0.3 s overlap, dots 0.12 s).
4. **Tempo follows the video and the host's speech (owner 2026-12-10).** Measure words per second over the words each graphic covers
   (from the transcript). Pick the tempo per graphic and write it in the layer comment:
   | Host speech | Tempo | Moves | Graph | Layer comment |
   |---|---|---|---|---|
   | calm, < 2.5 words/s, or no speech | **calm** (the 16 approved moves) | >= 1.6 s (1.75–2.25) | 84 / 84, TextEvo 1.5 s 0.1/100 | none |
   | brisk, 2.5–3.3 words/s | **brisk** | >= 1.0 s | same graphs | `fast` |
   | fast, > 3.3 words/s, hype / list / punchy hooks | **snappy** (Motion Essences timing) | 0.17–0.5 s, then the inertial settle below | 33 out / 98 in, plus overshoot expression | `snappy` |
   Snappy settle expression on every moving property (from Motion Essences, amp 0.06 / 1.8 Hz / decay 5):
   `n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}t=n==0?0:time-key(n).time;if(n>0){v=velocityAtTime(key(n).time-thisComp.frameDuration/10);value+v*0.06*Math.sin(1.8*t*2*Math.PI)/Math.exp(5*t);}else value;`
   Snappy text: TextEvo Strength >= 0.5 s, same 0.1 / 100 graph. Every element in every tempo STARTS on its spoken word.
   Motion blur stays off (editor rule) unless the editor asks for it on a snappy graphic. Never mix tempos inside one graphic.
5. **Gates:** `AX.smoothCheck(comp)` = motion ok and `AX.textKeyCheck(comp)` = text ok on every comp before anyone sees it.
