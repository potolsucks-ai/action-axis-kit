# Creative brief: WHAT to show (read before planning any graphic)

You are the creative director of this video, not a layout tool. The viewer should understand each scene with the sound off, and remember the picture.

**Never ask:** "which card fits this line?"  **Always ask:** "what would I film or draw so this is obvious without words?"

Why this page exists: one video passed every check and the editor called it "too basic and flat, mostly simple shapes moving around". Its plan said `stat`, `checklist`, `caption`. Replanned with this question, the same video got a receipt, a gym floor plan and a barbell that gains a plate per chapter.

This step is never skipped. The editor should never have to ask for "better" or "more creative".

## Step 1. Study one great example (once per project)
Use the first one that exists: the editor's reference, this client's best finished video, the client kit's approved scenes. Look at frames across the whole video and 3-5 moments as 8 fps strips. Write `_axis/idea_notes.md`, half a page:
- 3-5 strongest scenes: what is SHOWN, and what CHANGES in it
- how things arrive, how long they hold, how scenes hand over
- colours, light, materials, how much empty space
- what it never does

Copy its principles and quality, not its pictures. No example: say so, and use the examples below as the bar.

## Step 2. Choose the video's world (3 lines in `idea_notes.md`)
- **Place and things:** what belongs to this subject? (PT = gym floor, plates, client diary. Tax = receipts, forms, a desk.)
- **Returning object:** one object that carries the chapters and changes each time it returns.
- **Finish:** one light direction, 2-3 materials, the client's colours and fonts. No client kit: take them from the footage and save `_axis/look.json` (`{"colors": {"name": "#hex"}, "fonts": ["A", "B"]}`).

## Step 3. Write a shot card for every graphic
First say the point of the line in plain words. Then write **three different ideas**, each from a different angle:
1. the real thing he names (the actual app, page, product, person, his own clip)
2. the moment it happens (who, where, what they are doing)
3. a trace it leaves (receipt, diary, inbox, contract, empty chair)

Other angles: cause shown causing it, same place before and after, scale next to something familiar.
Choose the one a stranger gets in 2 seconds, that only fits THIS line, and that changes as he talks. If it would fit any business video, it is generic: think again.

In `cues.json`:
| Field | Write | Example |
|---|---|---|
| `object` | the concrete thing on screen | "a till receipt on the gym desk" |
| `action` | what happens to it, before -> after | "one paid hour prints, then the free work keeps printing below until it curls off the desk" |
| `beats` | 2-5 changes in story order, each as `his exact word: what changes` | `["paid: first line prints", "more: free lines follow", "nothing: total stays at one hour"]` |
| `why` | what the viewer understands from the picture | "he did far more than he was paid for" |
| `ideas` | the three ideas | |
| `asset` | the real photo, clip, screenshot or logo needed | |
| `text_only` | `true` only for a real key line | |

**Build the sentence, not the picture.** "I have three apps connected to Claude" = each app arrives as he names it, the lines draw out from them, Claude arrives on its word, the lines attach, the finished picture holds. The parts arrive in the order they depend on each other. If he speaks about two things together, they may arrive together.

`aa_ideas.py` finds every beat in his audio and writes `_axis/event_plan.md` with the real times. Build from that page, never from guessed times.

Frame 1 = the setting. Nothing he has not said yet is visible, not even faded.

## The difference
| He says | Generic | Better |
|---|---|---|
| nobody sees the early mornings | four pills under a clip | a CCTV wall with an empty guard chair, his 5 am clips on the screens |
| hours on the gym floor with members | numbered list | the gym from above, his route going person to person; later the same people pay |
| five parts of the system | boxes 01-05 | a barbell, one plate per chapter |
| speculate to accumulate | three boxes and arrows | a bank account: money goes out first, then more comes in |
| I lost a client over one late reply | a phone with a message | his inbox at night: the reply is typed at 23:40, the client's chair is already empty in the morning |

## What makes it look cinematic
- **A real place, not shapes on a gradient.** Photo, clip or detailed object, at true proportions, with foreground and background.
- **Material and light.** Paper looks like paper, metal like metal, one light direction, contact with the surface it stands on.
- **One big subject.** Large in frame, everything else quieter, real empty space around it.
- **Something happens.** It fills, empties, prints, breaks, gets stamped, sorted, delivered. Fading in is not an action: say where each object comes from and what it pushes.
- **Moving footage** inside screens, frames and windows when we have it.
- **The frame stays locked.** Richness comes from the picture, not from zooming around it.
- **Few words.** A label names the thing; it never repeats his sentence.

## Never
- His words in boxes, pills, rows or a lone big number as the whole scene. At most 1 in 4 graphics is text only, never two in a row.
- Floating shapes, generic icons, stock metaphors (chess, light bulb, handshake), drawn phone outlines around a card.
- Invented proof: fake dashboards, results, posts or quotes. Illustrating an idea is fine; label example figures.
- A finished layout that appears in one go, then sits there while he keeps talking.
- Invented features or screens for a real product.
- Two ideas in one picture. A graphic where he is stronger alone: leave him on screen.

## Step 4. Test it
1. `aa_ideas.py "PROJ"` = IDEAS OK.
2. `aa_mockups.py "PROJ"` also writes `mockups/mute.html`, every scene with its words hidden. Look at each one. If only boxes, lines or an empty background are left, the idea failed: go back to step 3, do not make a nicer box.
3. Look at all scenes side by side: same world, different pictures.
4. Write one honest line per scene in the report: keep or rethink.
