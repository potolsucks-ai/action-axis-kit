> Raw notes taken from contact sheets BEFORE the transcript was read. Where they disagree with SKILL.md, SKILL.md (transcript-verified) wins.

# K6ok5xiwX8Q apple shape morphing (11:50, 2560x1428, 29.97) — dnyxstudios
Morph sequence on white bg: small pill "6788 🏆3" -> expands to card "6788 /10,000 🏆3 + 3 avatars + All Friends pill" -> card morphs to "deuce.mp4 is going to join you for: Run: Sunset group / Sun Jun 14 / Start" square card -> morphs into timer widget "21:14 Stop + teal ring pause" -> "and you're 😅 done" text w/ confetti.
Inspiration: Pinterest UI widgets, storyboard/ideation board.
Build: black rounded rectangle shape layer (Rectangle Path: Size + Roundness keyed) is the container that morphs; content (text, avatars, progress bar) fade/scale in separately, with trim paths on lines/progress bar; small dots/text animate in staggered.
Graph editor: speed graph sharp spike (fast-in/out, ~ pink bell narrow) — Flow plugin curves (graph panel w/ cubic-bezier numbers e.g. 0.21,1.00 / 0.71,0.00,0.25,1.00). PrimeTools panel (Pre-comp, Center in comp, Save frame), Bounce plugin. Masks/track mattes reveal content inside container (alpha matte = container shape duplicate).
Card morph: container rect size & roundness keyed, plus Position; old content scales down/blurs out while new content scales up/blurs in (cross-dissolve with scale+blur), all inside matte.
Second scene: grey bg plate, timer widget under, new card slides over with drop shadow; "5 mins / 10 mins / 20 mins" pill segmented control.
Speed lines overlay meme effect, final: confetti (CC Particle/Particle Playground or stock confetti) on "and you're done".
