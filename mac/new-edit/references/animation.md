# Animation: HOW it moves (the only motion page)

Ideas come first (`scene-ideas.md`). These numbers match what `AX.motionCheck`, `AX.smoothCheck` and `AX.textKeyCheck` measure. A client kit or reference may change the look; the newest editor note wins over this page.

## The five principles
1. **Every move explains something.** Message sent, money leaves, door opens. If you cannot say what it explains, it does not move.
2. **On the word.** The change is first SEEN when he says it. A long 84 / 84 move looks still for its first 0.3-0.5 s, so start its keys that much earlier. Everything comes in reading order, never on a fixed stagger. Faded or dimmed early = already revealed.
3. **Objects travel, land and stay alive.** A real object comes from somewhere: it slides in, is lowered, swings open, is pushed. It lands softly and then keeps a little life (a sway, a light, a drifting shadow). A scene where everything fades in and freezes is a slideshow: the editor's words were "not smooth and no motion".
4. **Continuity.** The scene changes; it is not swapped for a new card. The object stays and its state moves on.
5. **Smooth at the video's frame rate.** The next move starts before the last one has fully landed, so the scene flows. At 24 fps without motion blur, nothing big jumps more than about 90 px between two frames (1080p): make the move longer or the curve softer.

## The moves
| What | How |
|---|---|
| Flat card, icon, logo over the host | on its word: fade over 10-15 frames with a small rise (up to 24 px, up to 4 % settle), long soft landing. Never a hard cut or a pop. |
| Real object (paper, sign, phone, flyer) | travels in from outside the frame or behind something, 1.0-1.6 s, about 35 / 75 ease, a small turn that straightens as it lands. Comment `travel: <why>`. |
| New object needs room | it pushes the others along; they move together, never swap |
| Hanging or hinged thing | drops open or swings, then dies out in 2-3 small swings: `AX.swing` |
| While it holds | `AX.life`: a slow sway of 0.5-1 degree or 2-4 px, or light / shadow drifting over the set. Barely noticed, never on text alone. |
| Light, night, lamps | sweeps across the picture as a soft edge, not one flat fade |
| Group (apps, bullets, rows) | one by one as he names them; the card first, then its heading, then each line |
| Connection | the line draws from A to B after A is there; B answers when it arrives |
| Story move (prints, fills, opens) | 1.0-2.2 s, about 35 / 75. 84 / 84 only for short distances: over a long one it waits, then jumps. Layer comment `travel: <why>`. |
| Exit, only when it is part of the story | 1.6 s, 84 / 10, fade in the last 0.4 s |
| Line, route, bar, ring | draws or grows from its real start, 1.6-2.2 s, 35 / 75, comment `travel: draws` |
| Number | is not on screen before it counts; starts on its spoken word, tied to a visual that changes with it |
| Camera | locked. One `focus` move only when it shows something new he is talking about. |
| Motion blur | off, comp and every layer |
| Background | the frame never moves; light or shadow on it may drift |

## Text
- One layer per sentence with `AX.sentence` (TextEvo): Strength 1.5 s or more, 0.1 out / 100 in, Opacity 0, direction 1 (left to right), words from below or the right.
- It starts on its first spoken word. A line he says in about a second sweeps in whole. A longer line or a name follows his words (`drip: true`), so no word shows before he says it. Then it stays still. One line finishes before the next starts.
- The whole sentence animates, every line in reading order. Readable first: small text at least 4.5:1 contrast, no glow or gradient behind it.
- Never Scale or Position keys on text. Labels that belong to an object are part of it and ride with it.
- A brand that cuts words on keeps its own style.

## Cards over the host
- Frosted glass (real blurred footage), not a black shade or a drawn phone. On the free side of his face, the right side unless the client says left.
- The card fades in first. Its contents follow at least 0.45 s later, on their words.

## Full-screen scenes
- The scene itself starts and ends as a straight cut; what is inside it never pops.
- Frame 1 shows the setting: never empty, never the finished picture. A prop may already be there if it gives nothing away (the desk, the sign that will change).
- Something new at least every 3 s while he talks; at most about 5 reveals.
- Leave when he finishes the thought: hold about 1 s if he pauses, else go at the end of that clause. An A-roll cut within ~15 frames wins. Never leave mid-clause or while he still says its words. No empty tail.
- Two graphics in a row: something carries over (object, colour area, direction), or the host comes back for at least 1.5 s. Never a hard swap.
- Children (text, icons, clips) are parented to the thing that moves.

## Look at it
Run the gates, then look at the 8 fps strip of every comp from start to end, and every frame around each arrival and exit. A gate measures keys. Only your eyes see whether it is good: would this make someone stop and watch?
