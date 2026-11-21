---
name: sound-design
description: How sound effects are chosen, timed, levelled and placed on Mark Edler's videos - the client brief's palette (page turns, cap clicks, marker strokes), the prepared SFX files and their measured peaks, level targets under his voice, track layout, placing by script, and the calm-video rules the senior editor gave. Use whenever placing, checking or revising SFX or judging the mix on a Mark video.
---

# Sound design for Mark's videos

The brief asks for "marker on paper, cap clicks, page turns" and the senior editor asked for a "very minimal, calm video, smooth subtle"
sound, then "its very less sfx now lets add some more". The result that stood: one sound per meaningful movement, felt not heard.
General method (from the tutorials the team studied): the loudest moment of a sound sits on the fastest / decisive frame of its movement;
check the balance at low volume; whatever jumps out is too loud.

## The palette (prepared files, in each project's `sfx\` folder)

| File | Source | Measured | Use |
|---|---|---|---|
| `page_a.wav` | "Turning Page" (WoneX 1000 SFX pack), cut from 0.95 s | 0.85 s, peak at 0.48 s | full-screen scene entering from the host: **peak on the cut** |
| `page_b.wav` | Botanica V4, Foley, "Paper Flip (1)" | 1.83 s, peak at 1.32 s | alternates with page_a for entrances |
| `page_c.wav` | Botanica V4, Foley, "Paper Flip (2)" | 0.70 s, peak at 0.26 s | quiet: scene-to-scene cuts, cut back to the host, paper landing |
| `cap_a.wav` | Botanica V4, Button, "Magnetic, Button (8)" | 0.22 s, peak at 0.04 s | each reveal: row, box, pill, card, overlay in |
| `cap_b.wav` | Botanica V4, Button, "Mechanical, Click (5)" | 0.38 s, peak at 0.15 s | softer reveal; alternates with cap_a |
| `marker_1..4.wav` | "Drawing" (WoneX pack) cut into four | ~0.5 s each | every red-pen mark, **starting with the stroke**; short quiet ones on counters |

The edit log calls the two cap clicks "stand-ins" from the Botanica pack; a real pen-cap sound would fit the brief better if the senior editor has one. Source paths, cut points and measured
loudness are in `sfx_brief_pick.json` (copied into `tools\*\sfx\`). The .wav files themselves are not in this kit: copy them from the last
Mark project's `sfx\` folder, or get the Botanica V4 and WoneX packs from the senior editor.

## Levels

Targets per clip (integrated LUFS of the sound itself, clip gain = target - the file's measured loudness), against a raw dialogue around
-32.6 LUFS integrated / about -20 LUFS short-term (Cashflow):

| Sound | Target |
|---|---|
| page turn (entrance) | -44 |
| marker stroke (pen mark) | -45 |
| cap click a | -46 |
| cap click b | -48 |
| paper flip (scene-to-scene, back to host) | -48.5 |
| soft paper (landing) | -50.5 |
| marker tick (counter) | -50 |

That is about 12-14 LU under his voice. If the dialogue is quieter or louder, shift all targets by the same amount (`DIA_OFF` in
`py/sfx_hook.py`: -5.5 dB on 8 Levels' quiet recording; after the dialogue was levelled to -14 LUFS every SFX clip went up +11 dB).
Never change the music's level.

## Rules

- Calm: no hits, impacts, risers, booms or loops. Whooshes were replaced by page turns when the brief arrived.
- Spacing: about 0.7 s clear of other cues; pops / clicks at least ~3-4 s apart on the same layer; titles get no click (8 Levels).
- One category per track, so the senior editor can mute a layer: A2 pages / paper, A3 cap clicks, A4 marker strokes (9 Ways, 8 Levels).
  Music on its own track (never touched); A7 on 9 Ways held a marker the senior editor placed.
- A full-screen scene entrance gets a page turn with its peak on the cut; the cut back to the host a quiet paper flip; every red-pen mark a
  marker stroke from the frame the stroke starts (the AE build logs marks in `data/pen_marks.txt`).
- When graphics are disabled (density rule), disable their SFX too; when cues move, move the existing clips instead of re-placing all.
- Never re-add a sound the senior editor deleted; never clear a whole layer without listing first (Cashflow lost 3 hand-placed clicks once).
- Nobody can listen from here: verify times and clip gains by script, and say in the handover that the mix has not been checked by ear.

## By script

`py/sfx_hook.py` / `py/sfx_body.py` read the spec cue times and write `ppro/sfx_*.jsx` (one cue per line: time, file, gain, track, why);
`ppro/place_sfx.jsx` imports the files into bin `_SFX` and places the cues on the 25 fps grid with their clip gain. Details in the pipeline
skill.
