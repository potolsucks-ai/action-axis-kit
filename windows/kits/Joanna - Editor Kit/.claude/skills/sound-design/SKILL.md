---
name: sound-design
description: How sound effects and music are chosen, timed, levelled and placed on Joanna Wiebe's videos - her brand book's sound rules (swooshes, risers, typing, ambience, UI, censor bleep; never beeps, clangs, cash register; music without lyrics, cinematic/uplifting/hopeful, piano/strings/orchestra), the approved files, levels against her voice, peak alignment, the Pixabay search, and the Premiere placement script. Use for any SFX, music, mix or "too loud / odd sound" note on a Joanna video.
---

# Sound design for Joanna's videos

**Rule source: her brand book, page 13** (`joanna-channel-style/assets/brand-book/page13.jpg`). When the senior editor says "follow the
guideline" for sound, this page is what they mean - not general web advice. Full table and history:
`joanna-channel-style/references/sound-and-music.md`.

## Palette

| Use | Never |
|---|---|
| swooshes, risers, typing sounds, ambience, user-interface sounds, censor bleep | beeps, clangs, cash register, pops, heavy impact stingers |

Music: no lyrics; cinematic or world; uplifting, epic, hopeful, serious; piano, orchestra, strings, acoustic drums, acoustic guitar.

## Files that were approved (Offer, rev 9)

`<project>\assets\sfx\final2\`: `whoosh_a.wav`, `whoosh_b.wav` (0.5 s, matched to the reference's own swooshes), `step_riser.wav` (Pixabay
390309 "swoosh riser reverb", 3.2 s, peak at 1.70 s), `ui_click.wav` (Pixabay 147352), `info.json` (each file's peak time and level).
Music: `assets\bgm\bgm_hook_613585.wav` (Pixabay 613585, cut to the hook with fades). Ask the senior editor for these files; the kit
holds the method, not the audio.

## Where sounds go

- **Swoosh:** every graphic entrance (push or cut into a scene) and every camera pan inside a scene; the swoosh's peak on the fastest frame
  (for a 16-frame expo push that is the first frames: start the file ~0.1 s before the cut).
- **Step riser:** every roadmap step scene; peak on the badge growth (~0.83 s after the step cut; RM_01 ~1.17 s because it pushes in).
- **UI click:** a real-UI card landing, a pill that is "clicked" (CTA).
- **Typing:** only when text is visibly typed into a UI (a URL bar, a chat).
- Nothing on plain captions. One sound per visual change; never two within 0.6 s (the riser wins).
- Music: only where the senior editor asks; on Offer one track under the hook (0:00-0:51), fading out as step 1 lands.

## Levels (her voice ~-16 dBFS speech RMS in Main)

| Layer | File peak | Clip gain | Net, vs voice |
|---|---|---|---|
| swooshes | -24.6 dBFS | -7 dB | ~15 dB under |
| step riser | -19 dBFS | -9 dB | ~12 dB under |
| UI click | -38.6 dBFS | -4 dB | faint |
| hook music | median -44 dBFS | 0 dB | ~27 dB under |

The reference-matched levels (no clip gain) got "SFX are too loud": this client wants them felt, not heard. One category per track
(A2 music, A3 swooshes, A4 risers, A5 UI) so the senior editor can ride a whole layer with one fader.

## Placing

1. Duplicate the sequence first (`Main_backup_preSFX_<date>`); switch back to `Main`.
2. Snapshot the timeline; build `_work/cut/sfx_events.json` = `[[file, start, track, note], ...]` from scene starts, badge peaks and card
   reveals (start = event time - the file's peak time).
3. `tools\offer\cut\place_sfx2.jsx` (adds tracks to A5, imports into bin `_SFX_REV9`, overwrites clips, saves, logs to `sfx2_log.txt`).
   Clip gain afterwards: set the Volume > Level of every clip on a track (value = 10^((dB-15)/20)).
4. Check offline: mix the dialogue export + music + events in Python, measure voice vs music vs SFX; give the senior editor a short check
   mix. **Claude cannot listen - say so.**

## Picking new sounds or music

Search Pixabay (music or sound-effects) with the brand-book words; read each item's page for the mp3 URL; download the shortlist into
`<project>\assets\...\cand\`; measure (length, peak time, centroid, rise shape; for music: similarity to the reference music stem, energy in
the 1-4 kHz voice band, no big hits in the first minute). Prefer warm, mid-range sounds; avoid hissy bright risers.
