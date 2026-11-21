# Sound and music - Joanna

## The client's rule (brand book p13, `assets/brand-book/page13.jpg`)

- **SFX to use:** risers, typing sounds, swooshes, ambience, user-interface sounds, censor bleep.
- **SFX never:** beeps, clangs, cash register. Heavy impact "stingers" are not on the list; the one we used was rejected ("what is that odd
  sound when step comes"). No pops either (house rule).
- **Music:** lyrics NO. Genre cinematic, world. Mood uplifting, epic, hopeful, serious. Instruments piano, orchestra, strings, acoustic drums,
  acoustic guitar.

## What was approved on "How to Make an Offer" (rev 9)

| Track | Sound | Placement | Level |
|---|---|---|---|
| A2 | One music track, **hook only** (0:00-0:51): Pixabay 613585 "Uplifting Cinematic Music" (AudioDollar) | 0.3 s fade in, 2.6 s fade out as step 1's badge lands | median ~27 dB under her voice (ref: ~28) |
| A3 | Swooshes (two reference-matched, 0.5 s, peak 0.15 s after onset) | every graphic entrance + camera pans in the hook; peak on the fastest frame | file -24.6 dBFS peak, clip -7 dB |
| A4 | Step riser (Pixabay 390309 "swoosh riser reverb", trimmed 3.2 s) | every roadmap step; its peak on the badge growth (~0.83 s after the cut) | file -19 dBFS peak, clip -9 dB |
| A5 | Soft UI click (Pixabay 147352) | real-UI cards landing, CTA pill | file -38.6 dBFS peak, clip -4 dB |

- Her voice in Main sits ~-16 dBFS (speech RMS); the reference voice -17.6 with music -46 and swooshes peaking -26.
- "SFX are too loud" came at the reference-matched levels: this client wants them felt, not heard. Start at the table's final levels.
- **One sound per visual change, never stacked** (a riser wins over a swoosh within 0.6 s). ~1.3 events per minute was accepted.
- Method: `tools/offer/cut/place_sfx2.jsx` reads `sfx_events.json` ([file, start, track, note]); events are built from the timeline
  snapshot + spec (scene starts, badge peaks, card reveals), peak-aligned using each file's measured peak time.
- Always **duplicate the sequence before adding sound** (`Main_backup_preSFX_<date>`), and check with a quick offline mixdown (Claude
  cannot listen: say so).

## Picking music on Pixabay

Search pixabay.com/music with the brand-book words (e.g. "cinematic uplifting piano strings"); the page JSON holds each track's mp3 URL.
Shortlist 5-6 that match the tags, then compare the first ~50 s with the reference's music stem
(`_study/audio/sep/htdemucs/ref/no_vocals.wav`): spectral similarity, brightness (centroid ~1.7 kHz), little energy in the 1-4 kHz voice
band, and no big drops or drum hits under dialogue. Credit: Pixabay content licence (no attribution required); note the track in the handover.
