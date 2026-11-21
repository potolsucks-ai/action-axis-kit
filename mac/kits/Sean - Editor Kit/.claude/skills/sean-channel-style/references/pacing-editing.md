# Sean - pacing, cutting, captions, graphics density, SFX, music

## A-roll (Sean's talking head)

Footage: one long OBS recording (talking head, sometimes switching to a screen-share scene with a small facecam).
Sequence: 1920x1080, **25 fps**.

- **Script is the source of truth** for content and order. The hook is word-for-word; talking points are beats.
- **Retakes:** keep the **last complete take** of a line (Sean restarts after a stumble) unless an earlier one is clearly
  cleaner. Splice two takes only at a clause boundary.
- **Remove:** um/uh, false starts, repeated words, "okay / all right / let me restart" chatter, abandoned sentences.
  Careful: auto-transcripts invent doubled words ("support support") - check the waveform before cutting a "double".
- **Pauses:** any silence over 0.3 s is closed to a natural breath of 0.1-0.2 s.
  Leave ~0.06 s before a word starts and ~0.10 s after it ends. **Never clip the start or end of a word.**
- **Hook:** fast - tight pauses, every word still finishes. The hook should feel like one breath.
- **Screen-share sections** (strategy walkthrough, payout dashboards, Instagram scroll, prop-firm checkout) stay as
  recorded. Do not cover them with full-screen graphics.
- Jump cuts are fine and normal (single camera). Don't add punch-in zooms or shakes - the client keeps it clean.
- If anyone (the client or a senior) trims the timeline by hand, their cut wins - re-time graphics to it, never revert it.

## Graphics density and placement

- **Max ~10 s of Sean just talking** without a graphic, outside screen-share sections.
- Mix: full-screen practical scenes (most), small widgets beside Sean (left third), key-line captions.
- Every graphic **starts on an A-roll cut** (or exactly where the previous graphic ends inside one continuous shot).
- Key reveal on the spoken word (within 1-2 frames).
- Full-screen scenes: typical 4-12 s on screen; cut back to Sean ~3 s after the last reveal.
- Overlays never sit on top of a full-screen scene.
- Typical density on a 31-min video: ~110 graphics (lesson cards 9, practical full-screen ~60, widgets ~15, captions ~25).

## Captions (key lines only, not full subtitles)

- Only for the sentence that matters in that moment (the thesis, the rule, the punchline) - ~1 per 1-2 minutes.
- Inter Bold 56 px, Off White `#F3F4EF`, bottom centre (baseline y ~935), one line.
- **No box, no shadow, no stroke, no colour highlight.** Words fade up on the spoken word; exit 10-frame fade.
- Wording = what Sean actually says (light trims allowed). Sentence case.

## SFX (subtle, never meme)

- Categories: soft whoosh, soft low hit, soft pop. Nothing cartoony, no risers in body sections, no dings, no cash
  registers, no vine booms.
- **Whoosh** on every full-screen scene entrance: the whoosh's loudest point sits ~3 frames after the cut (the fastest
  part of the entrance). Alternate two whooshes so it doesn't repeat.
- **Soft hit** layered under the whoosh on the 9 lesson cards, peaking as the card lands (~frame 6).
- **Soft pop** on overlay widgets and CTA pills (on the element's pop).
- Nothing on plain A-roll cuts or captions.
- **Level:** each SFX peaks **18-24 dB under the dialogue** (house value -21 dB vs the dialogue's typical level).
  Check at low playback volume: if you hear every effect clearly, it's too loud.
- Tracks: A1 dialogue, A2 whooshes, A3 hits + pops, A4 music.

## Music (subtle low bed)

- One calm, minimal, instrumental bed (no vocals, no big drops) - modern/ambient/lo-fi-tech feel to match the dark,
  clean look.
- Sits **~22-26 dB under the dialogue** (it should be felt more than heard) and ducks a further 3-4 dB under fast hook
  delivery. No music changes mid-sentence; change beds only at section breaks (e.g. lesson changes) with 1-2 s fades.
- Never louder than the SFX at their peaks; check on phone speakers.
- If a track has a strong melody that competes with speech, it's the wrong track.

## Audio QA

- Dialogue normalised for YouTube (see `platform-youtube.md`).
- No pops at cuts (cuts land in silence; 2-frame crossfade if a cut lands on sound).
- Listen through the hook and every lesson card once at normal volume and once at low volume.
