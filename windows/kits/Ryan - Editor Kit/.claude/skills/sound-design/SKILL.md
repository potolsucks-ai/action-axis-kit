---
name: sound-design
description: How sound effects were chosen, timed, levelled and placed on Ryan's Template video - the subtle UI palette (soft whooshes, pops, clicks, count-up, typing, paper riffle), cue logging from the After Effects builds, track layout A2-A4, levels about 18 dB under the voice, and the rule that his voice and the music belong to the senior editor. Use whenever placing, checking or revising sound on a Ryan video.
---

# Sound design on Ryan's videos

Method in general: `motion-sound-design` (whoosh peak on the fastest frame, pops on arrivals, diegetic UI sounds, balance at low volume).
This file is how it was done for Ryan, by script.

## The palette (`template\sfx\` on the senior editor's drive; levels measured in `tools\pipeline\sfx_info.json`)

| Kind | File | Used for |
|---|---|---|
| whoosh | `whoosh_a_-21dB.wav`, `whoosh_c_-21dB.wav` | every full-screen scene entrance and every cut back to him (peak on the cut) |
| pop | `pop_soft_-21dB.wav` | a card, pill or overlay landing |
| click | `Button_Button_Cursor_Select_3.wav` / `_4.wav` | cursor clicks, orange highlights, booked slots |
| ok | `Button_Correct_Approve_Button_1.wav` | checks |
| count | `Countdown_List_Count_up_2.wav` | counters, timers |
| type | `Typing_v1_Space_Typing_short.wav` | a document writing itself |
| mini | `Whoosh_Deep_Mini_Whoosh_2.wav` | strike-throughs, swaps |
| sparkle | `Sparkle_Shimmer_Sparkle_Glimmer_2.wav` | an AI answer appearing, "structure" |
| glitch / shutter | `Glitch_Flicker_...`, `Foley_Camera_Shutter.wav` | the robot waveform, the camera frame (hook) |
| paper | `Foley_Paper_Flip_1.wav` | the hook page riffle (Ryan asked for "a light sorting through the pages sound") |

These files came from the senior editor's earlier projects (a UI-sound pack and soft whooshes). They are not in this kit: copy the `sfx\`
folder of the last Ryan project, or ask the senior editor.

## Levels and tracks

- A2 whooshes -57 dBFS, A3 pops / clicks / approve -59 to -60, A4 details -61 (400 ms RMS of the cue), against camera dialogue of
  about -38: about 18 dB under his voice. Paper riffle: -33.1 dB clip gain, quiet.
- Overlays get a pop when the card lands, no whoosh. Several things arriving together share one sound.
- Whooshes are aligned by their peak time (`sfx_info.json` "peak"), pops and clicks by their start.
- A5 music and A6 voice are the senior editor's. Never change them unasked; never add Speech Enhance or other processing to his voice.

## By script

1. AE builds log cues: `sp.cue(t, "pop" | "click" | "whoosh" | ..., "why")` -> `data/premium_sfx_<tag>.json` (edit seconds).
2. `python py\sfx_premium.py` merges the newest cue file per scene, adds a whoosh on every full-scene cut (in and out) unless one is
   logged there, and writes `ppro\sfx_premium.jsx`. The hook had its own plan (`py\sfx_hook.py` -> `ppro\sfx_hook.jsx`).
3. Premiere: `ppro\place_sfx.jsx` (`SX.importAll()`, `SX.place(i0, i1)` in batches; bin `_SFX`) and `ppro\place_sfx_prem.jsx`
   (`PREM.clearBody()` removes only palette clips on A2-A4 after the hook, then `PREM.place`, `PREM.check()`). Never `SX.clear()` on a
   timeline with hook sounds you mean to keep.
4. Read back: every cue on its track, at its time, with its gain (`ppro\check_sfx_body.jsx` pattern), no stray clips.
5. When a graphic is removed, remove its sounds too (Template round 2 removed five orphans). After a cut, sounds inside the cut go with it
   (`cut_range.jsx` razors every track), but a whoosh split by the cut must be re-joined or replaced.
6. You cannot listen. Say in the handover that the mix has not been listened to, and offer an audio-only export for the senior editor.
