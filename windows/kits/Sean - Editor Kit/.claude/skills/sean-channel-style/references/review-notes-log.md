# Review notes on Sean's videos and the rules they became

Every note below came from the senior editor reviewing a build (quoted as written, typos kept). The right column is the rule it became.
Later notes win over earlier ones where they conflict; the user's later house rules (bottom) override two 7 Years notes, marked.

## "7 Years of Brutal Trading" (sequence `Main_v2`, 30:51, 25 fps)

| Date | Note | Rule |
|---|---|---|
| 18 Oct, 02:10 (Revision 1) | "start an animation whenever the footage starts, not 2 seconds later" | A graphic starts on the A-roll cut where its footage clip begins; inner times shift so word reveals still land on the word. (Also given on the Cashflow video: "you did it again". The most repeated note.) |
| 18 Oct, 02:10 | "subtitles design is very bad, the shadow isn't doing any good, keep all subtitles clean white" | Captions plain Off White, no shadow, stroke, box or highlight. |
| 18 Oct, 02:10 | "we need more creative practical animations, not just card and text" | Practical visuals (charts, gauges, receipts, scales, meters, grids) instead of number cards and text statements. |
| 18 Oct, ~14:40 (Revision 2) | "the animations are very fast and look odd; we need ease in and out, smooth, eye pleasing" | Ease 55 % out / 80 % in on both keys; short UI moves about 2x the Matt Gray frame counts; word fades ~0.3 s; overlay exits 10 frames. |
| 18 Oct, ~14:40 | "there are some animations where there's nothing on the screen and after a while the elements come" | The scene's frame (axes, empty rows, tracks, kicker, title) is on screen within its first frames; sequences run through the lead-in and land on the word. |
| 18 Oct, ~14:40 | "we don't want static screens in animations, and accurate to the host's speaking" | Something always moves (push-in 100 -> 106 %, float, pulse ring, playhead); a full-screen clip ends ~2.8-3 s after its last reveal. |
| 18 Oct, ~15:45 (Revision 3) | "we need more animations, there are many times where he is just talking" | Density: longest plain-talking stretch outside screen-share demos under ~10 s (went from 26 stretches of 12-70 s to a 9.9 s maximum; 45 -> 111 comps). **Replaced by the house rule of 24 Oct (important lines / eyes-down only), below.** |
| 18 Oct, between turns | (hand edit) the editor ripple-trimmed "if you trade supply and demand," at 1:45 | His timeline edits are deliberate: export the timeline and re-sync the cut list before placing anything (`py/sync_timeline.py`); never revert them. |

Decisions made on the build (not notes, but kept as rules because nobody objected): use Sean's spoken numbers over the script's; on-screen
prospect theory without "100x"; losses in Off White; no full-screen graphics inside the screen-share demos; the Lesson 9 card placed on
"no matter what you are trading ... you need to be disciplined" because its sub-hook was never recorded.

## Cross-client house rules from the same reviewer (apply to Sean unless the notes above say otherwise)

From the user's standing rules for every client (`graphics-house-rules`), October 2026:
- No shadows on any graphic ("remove all the shadows, don't keep any shadows for later animations"). Hairline borders.
- Minimal Apple-like text; never the letter-tracking / spread-in animation; no typewriters.
- Hooks fast-paced: tight pauses, every word still finishes.
- Practical = literal: show the thing he is saying; widgets about half the frame width or less ("shapes very big", "not just random").
- Never the same words twice on screen.
- When he names a platform or tool, show its real UI (faithful recreation), not boxes and shapes.
- Camera moves (if any): one at a time, strong ease with a fast middle, at least 1.2 s, no wobble, hold still after the last beat. Sean's
  scenes use only the slow push-in.
- **Density (24 Oct): "you added too much animations"** - animate only important lines and moments when the speaker looks down
  (writing, reading notes, showing something), not every beat; the ~10 s density is too dense. Disable extras rather than delete them.
- **Sync (24 Oct): "animate exactly what he says", "we don't want any in animation"** - each element appears ON the word that names it
  (numbers: cue the end of the word before the number; digit timestamps are unreliable), titles only when said, no entrance fades /
  slides / pops; never show a worked example he does not say.
- Most recent instruction wins; save every working version under a new name (`_V2`, `_V3` ...); never overwrite the previous project file.

<!-- frameio-review-2026-11-08 -->
- **2026-11-08** · Frame.io: Use real examples and real proof: real stock pictures, withdrawal proof, his previous videos. No generic candlestick patterns. (team: "lets not use candlestick patterns / show withdrawal proof / show real stock pictures")
- **2026-11-08** · Frame.io: He finishes every word and sentence; extend a clip rather than cut hard. (client: "extend this clip so he finishes his sentence and so its not such a hard cut")
- **2026-11-08** · Frame.io: Never cut a spoken number. (client: "it cuts sean saying "$360"")
- **2026-11-08** · Frame.io: Transitions between clips must be smooth. (client: "we want the transitions between the different video clips to be more smooth please")
- **2026-11-08** · Frame.io: Remove repeated words and sections the client flags as dead weight. (client: "sean says "time right" twice, cut one of them")
- **2026-11-08** · Frame.io: Listen for audio bugs, glitches and VO overlaps before showing a cut. If raw audio cannot be fixed, say so up front. (team: "sound glitch / vo overlappes i believe")
- **2026-11-08** · Frame.io: Host centred. Check capitalisation and spelling on screen; negative numbers and crosses in red. (team: "He is not in middle / t and d uppercase / showthe number in red")
