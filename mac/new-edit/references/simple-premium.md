# Simple premium (kit hard rule, 2026-12-14)

Origin: a client asked for "simple premium"; the delivered video (LinkedIn pipeline for financial advisors) looked like it was
"animating randomly". Word order was correct. The mess came from dozens of tiny reveals at different times.

## What went wrong (do not repeat)
- A message card: title, then badge, then 6 rows of squiggle placeholders, then all 6 rows typing their words at once at
  different speeds = ~40 reveals in 3 s.
- Text dripped word by word over ~2 s, each word rising with a dim ghost word beside it, while the grid under it also animated.
- Grid cells lit up at scattered spots at different moments, overlapping the title drip.
- Every full-screen scene opened on an empty dark card for 0.3-0.5 s.
- Background gradient blobs moved behind every scene.
- A chart stacked 27 icons one by one over 4 s.

## The rule
1. **Container + content enter together** as one smooth move (motion-standard entrance). No empty box first.
2. **A text line sweeps in whole**, left to right, in <= 0.6 s from its first spoken word (`AX.textEvo` caps `speak` at 0.6),
   then holds still. No word-by-word drip, no ghost/dim words waiting. Words still never reveal before he says the line.
3. **Lists and rows**: one whole line at a time, top to bottom, each on its cue. Never several rows animating at once.
4. **Repeated items** (icons, grid cells, bars, ticks): enter as ONE group with the container. If the count matters,
   a single counter or one bar grow, not item-by-item.
5. **One accent per scene** on the key spoken word: the number, the 2-3 highlighted cells (together), the "?", the gold word.
6. **No placeholders**: no squiggle lines, lorem, fake blurred text. Real short text or empty space.
7. **Background still** (or one very slow drift for the whole scene). No moving blobs/gradients.
8. **Budget**: about 5 separate reveals per scene max (container, title line, 1-3 lines/groups, accent). Count them before building.
9. Motion graphs and durations stay per `motion-standard.md`; this rule is about HOW MANY things move, not how they ease.

## Check before delivery
Strip each scene at 6 fps (ffmpeg fps=6,tile=6x4). If more than ~5 different things change between the first full frame
and the hold, or two things animate at different speeds at the same time, it fails.
