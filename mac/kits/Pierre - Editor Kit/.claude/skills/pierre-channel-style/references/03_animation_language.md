# 03 Animation language (Pierre only)

Newest decisions win: the client asked for **smooth** motion and removed beat zooms, floating and glitchy morphs. The earlier
fast "Matt Gray" timing (5-8 frame snaps) is replaced by the softer timing below.

## Easing (After Effects)
- Every key: temporal ease, speed 0. Default influence **70 %**; position **80 %** (soft settle); opacity **60 %**.
- Entrance curve used in Video 2: outgoing influence 40 %, incoming 88 % (Bezier from rest, long soft landing).
- Never linear (except constant ticking like a clock hand or a timer ring).
- Overshoot only on small pops (4-8 %): scale 90 -> 103 -> 100 over ~0.4 s.
- Motion blur ON for every moving layer (comp shutter 180, phase -90).

## Timing at 25 fps
| Move | Duration |
|---|---|
| Element entrance (rise +20-26 px + fade) | 0.4 s move, 0.16 s fade |
| Pop (badge, chip, node) | 0.35-0.45 s |
| Stagger between siblings | 0.12-0.25 s (or exactly on each spoken word) |
| Card / window slide in | 0.45-0.6 s |
| Line draw (trim paths) | 0.3-0.8 s |
| Counter roll | from the first related word to the payoff word (1-3 s) |
| Hold a key idea | at least 1 s on screen |
| Slow push-in on a scene | 100 -> 102.5-103 % over the whole scene (the only "persistent" camera move) |

## Word sync
- Every reveal lands on the spoken word that names it (use word timestamps). Lists build one item per word.
- The burgundy "active" state jumps to the item he is naming (active-state swap instead of adding new elements).
- Scene timing comes from the edit, not the script.

## Text animation
- Minimal and calm: soft fade + small rise, one line or one pointer at a time.
- Never: letter tracking/spread-in, typewriter, per-letter bounce, flashy kinetic type.
- Typing is allowed only inside a real UI (a composer field, a search bar) where it is diegetic.

## Transitions
- **Default: straight cut** between scenes, on an A-roll cut.
- **No fades** (in or out) on portrait/host scenes (client note, several times). Elements hold and the scene cuts.
- **No A-roll-to-card/shape morph** (the live frame shrinking into the portrait card): client said it is very glitchy.
- Inside a scene, items can swap with a slide (old slides out one side, new slides in) - used for "one card at a time".
- Bigger section change: optional two-colour rectangle wipe (black `#0B0B0B` then burgundy, ~0.5 s each, 0.1 s apart) with
  a wipe sound. Max a few per video.
- Glitch/flash cuts: max 2, hook only.
- Graphics slide **underneath** the host: the host card/PiP/circle is always the top layer.
- Never leave 1-2 frame flashes of the plain A-roll between a scene and the next shot: align scene starts/ends to the A-roll cut.

## Banned motion (client removed these)
- Beat zooms on words, gentle float / camera wiggle / shake, bouncy cartoon motion.
- Random zooms, decorative movement with no meaning.
- Fade-from-blank starts on host scenes.

## Techniques that produce the house feel
- **Overlapping keyframes:** split multi-step moves across a parent null that starts halfway through the first move, so
  nothing comes to a dead stop.
- **Shape morph container (Apple style):** one rounded rectangle morphs Size + Roundness + Position between states; its
  content enters 6 frames from below with a fade and exits upward, staggered 1-2 frames. Used for evolving panels.
- **Progress / roadmap:** trim-path progress line, current node burgundy with a soft pulsing halo, future nodes blurred.
- **Counters:** Source Text expression with easeOut and comma formatting (see `11_ae_production.md`).
- **Timers:** ring and digits driven by the same loop schedule so the countdown and the ring drain together.
