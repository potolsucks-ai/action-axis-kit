---
name: sound-design
description: How sound effects are placed and levelled on Sean's videos - the general method (whoosh peak on the fastest frame, hit under the whoosh on a landing, pops on small elements, low-volume balance check) applied with Sean's palette (soft whoosh, soft low hit, soft pop) and measured levels (peaks 21 dB under the dialogue), and how it is scripted (py/sfx.py, place.jsx). Use whenever placing, checking or revising SFX or music on a Sean video.
---

# Sound design on Sean's videos

Method from the tutorial "sound design secrets most editors miss" (riser / whoosh / impact), cut down to what Sean's reviewer accepts.

## Rules

- **Three sounds only:** soft whoosh, soft low hit, soft pop. No risers in the body, no cartoon / meme sounds, no dings, no cash registers,
  no vine booms.
- **Whoosh on every full-screen scene entrance** (V2). Measure the file's loudest 100 ms and slide the clip so that peak sits on the
  scene's fastest frame, 3 frames after the cut. Alternate two whooshes so it does not repeat.
- **Soft hit layered under the whoosh** on the lesson cards only, peaking as the card lands (frame 6). The whoosh carries you in, the hit
  lands you.
- **Soft pop** on overlay widgets (bubbles, posts, price tags, video cards) as they appear, and on a CTA pill's arrow circle (frame 12).
- **Nothing on plain A-roll cuts or captions.** Silence is part of the mix.
- **Levels:** each SFX peak about **21 dB under the dialogue's typical level** (house value; acceptable range 18-24 dB). On 7 Years the
  dialogue's median 100 ms level was -30.8 dB, so every file was rendered with its peak at -51.8 dB and laid at 0 dB clip gain, which lets the
  editor ride any of them by ear. If the voice is levelled louder later, raise every SFX by the same amount.
- **Low-volume check:** play at low volume. If you hear every effect clearly and separately, it is too loud; what disappears is too quiet.
  If you cannot listen (Claude cannot), say so in the handover and give the A2 / A3 adjustment to try ("raise A2 by ~3 dB if the whooshes
  vanish").
- **Tracks:** A1 dialogue, A2 whooshes, A3 hits + pops, music on its own track below.
- **After a cut or ripple:** cues inside a removed stretch stay behind; move or remove them. When the editor has removed or trimmed SFX,
  move only the clips that exist onto the new cues; do not re-add the ones he removed.

## Music

One calm instrumental bed (no vocals, no drops), about 22-26 dB under the voice, ducked 3-4 dB more under the hook, beds change only at
section breaks with 1-2 s fades. No music was laid on 7 Years by the build; the bed and who picks it: ask the senior editor.

## By script

- `tools\7years\py\sfx.py`: levelled copies into `<project>\SFX\` (`*_-21dB.wav`) + `data\sfx_cues.json` from `data\gfx_spec.json`. Its `SRC`
  table points at the source files used on 7 Years (soft whooshes and pop from the Cashflow project's `sfx\` folder, the "Impact No FX" hit
  from the allegory1 project, trimmed to 1.6 s with a fade). Point it at this machine's files; ask the senior editor for the team's SFX folder.
- `tools\7years\ppro\place.jsx`: `PL.importSfx`, `PL.placeSfx`, `PL.checkSfx`, `PL.setGain`.
