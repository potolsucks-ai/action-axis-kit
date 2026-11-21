# Animation ideas: variety, not repetition

These come from three high-retention business-channel videos (`F:\New folder (4)`). They are **ideas only**, not a kit and not a brand: the client kit still decides colours and fonts.

The editor's complaint was "your animations are way too repetitive, they all look the same". These videos never show the same device twice in a row, yet the whole video feels like one world.

## What makes them feel premium
- **One stage, many devices.** Every full-screen scene sits on the same stage: a dark background, a soft coloured floor glow and slight vignette. Inside it, each scene gets a different *device*.
- **The camera never stops.** Every scene has a slow push-in, drift or parallax, and 3D layers move at different depths. It never holds dead-still.
- **Things build on the words.** Nothing appears all at once: each element arrives as it is named (node 1 → 2 → 3, step 1 → 5, bar after bar).
- **Text types on, letter by letter**, with fade + blur, left to right (TextEvo style). The title comes first, the subtitle after it in a smaller, lighter weight. Text never scales or slides as a block.
- **Numbers count** (`$1,000 → $2,000`) while their bars grow.
- **Real footage between graphics:** movie or archive clips, the speaker on stage, a hands-on whiteboard. Graphics are one ingredient among several.
- **Short:** most graphic scenes last 2–5 s, then back to the host or to a real clip.

## The device library: rotate through these
| # | Device | What it looks like | Use it when he says… |
|---|---|---|---|
| 1 | **Node chain** | Icons in rounded tiles appear left → right, joined by dotted connectors; a new node slides the chain over | a process, a sequence, "ideas → products → people buy" |
| 2 | **3D stairs / stacked blocks** | Steps rise one by one in perspective, numbered; the camera tilts up; one step lights up with a label | levels, stages, a ladder, "4 levels of…" |
| 3 | **Counting UI card** | A glass card: label, big counting number, small bar chart growing; a second card stacks below and contradicts it ($2,000 vs $25/hr) | money, a metric, a before/after number |
| 4 | **Dot grid** | Hundreds of dots fill in; a few light up in an accent colour; the equation types above (3 / 300 = 1%) | a ratio, a percentage, "1 in 100" |
| 5 | **Stacked tier cards** | Thin cards stacked in depth; the camera moves through them, one comes forward with its label | tiers, ceilings, ranked options |
| 6 | **Orbit / roadmap ellipse** | A glowing ellipse on the floor; numbered points travel around it; the current point's label rises | steps of a framework, "first… second…" |
| 7 | **Chat / prompt box** | An AI prompt bar types a question; the answer card or table builds below | AI, tools, "ask it to…" |
| 8 | **Quote card** | Big quote marks, a two-line quote typing on, the source below | he quotes someone or himself |
| 9 | **Photo card with stat** | A real photo in a rounded frame, slight 3D tilt, caption + highlighted number under it ("First **$750,000** deal") | proof, a story moment, a result |
| 10 | **Name lower third** | A B&W photo of a person + name + one-line role ("Jordan Belfort, The Wolf of Wall Street") | he names a real person |
| 11 | **Choice / fork** | Two pills, "Good option" vs "Bad option"; one fades, the other gets a check badge | a decision, either/or, right vs wrong |
| 12 | **Definition** | A word types on large, then its origin/definition in small type below | he defines a term |
| 13 | **Overlay checklist** (on the host) | A small dark card bottom-left over the A-roll; items add one per line as he says them | a list while he keeps talking |
| 14 | **Side card with arrow** (on the host) | A card on the free side of frame; a curved arrow draws from one word to another (Find → Solve) | cause → effect, from → to |
| 15 | **Problem card** (on the host) | A dark card with a red warning icon, lines typing in ("Approve every invoice", "Team waiting on someone") | symptoms, mistakes, pain points |
| 16 | **Kinetic key line** | One bold sentence, one or two words in the accent colour (blue "right thing", red "wrong order") | the single most important line of a section |
| 17 | **Chapter card** | Chapter title + a small row of chapter chips, the current one highlighted ("How to Unblock Your Business" / "Find Your Bottleneck") | a new section starts |
| 18 | **"Coming up" teaser** | A small framed preview clip + "Coming Up…" | in the hook, a promise of what is later |
| 19 | **Big word over the host** | One huge word behind or over the speaker, typing on | the hook's first beat |
| 20 | **Real clip / B-roll** | A movie scene, archive footage, the speaker on stage, hands on a whiteboard | a story or analogy (only with assets the client can use) |

## Variety rules (checked by `aa_variety.py`)
1. **Never the same device twice in a row**, and no device more than about 20% of all graphics in a video.
2. **Alternate scale:** full-screen scene → overlay on the host → real clip → full-screen… Never three full-screens of the same layout back to back.
3. **Vary the entrance of every element.** Rotate builds from left, from depth (z), a draw-on line, a count-up, and a type-on; vary the TextEvo direction and delay per text. No two neighbouring scenes open the same way.
4. **Vary the camera:** push-in, lateral drift, tilt up, rack through depth. Never the same move on consecutive scenes.
5. **Every scene must be a different picture from the last one.** A thumbnail of each scene should not look like its neighbour.
6. **Build on the words:** one element per spoken item, each landing on its word (the cue sheet gives the times).

## How to use this in a project
- When writing `_axis/cues.json`, give every cue a `"device"` (a number or name from the table above), plus `"entrance"` and `"camera"`.
- Pick the device from **what he says** (the "Use it when" column), not by rotation alone. Then run `aa_variety.py "PROJ"` and fix every repeat it reports before building.
- Match the client's look: the kit's colours, fonts and stage. The stage above (dark navy, blue glow) is the reference's look, not a rule.
