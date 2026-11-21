---
name: amboras-sound
description: Sound design for Amboras videos - Shure dialogue levelling, hook-only SFX grammar and BGM (Epidemic Sound), fades, loudness checks, doubled-audio and clipped-word checks. Use when placing or fixing any audio on an Amboras video.
---

# Amboras sound

## Dialogue
- Use the **Shure mic WAV** (in the A-roll nest on A2). Camera audio stays muted.
- **Sync:** camera audio drifts against the Shure from ≈8 ms at the start to ≈66 ms near the end (Amboras 1). Sync per section if needed.
- **Level:** keep it even.
  - Raise quiet clips +2 to +5 dB; spot fixes of up to +10 dB were needed in A2.
  - A2 dialogue measured ≈ −23 LUFS integrated, LRA 3.9, true peak ≤ −1.3 dBTP.
- **Notes from earlier rounds:**
  - "Audio level dropped here, Lets equalize the audio"
  - "PLEASE CHECK IF THE AUDIO IS DOUBLE OR NOT."
  - Earlier videos: "the audio goes up a lot here", "audio is blasting".
  - Always check for duplicate audio layers after overwriting the nest.
- **Joins:** add 2 f Constant Power crossfades at every A-roll joint (`tools/cut/place_xf.jsx`).
- **Never clip a word.** Check joins by ear on the Shure track, not on a whisper transcript (false alarms). Remove throat clears, "hmm" and fragments at joints. QA with windowed re-transcription: `tools/qc/cut_qa.py`.
- End the video with a 1 s silent tail after the last word.

## SFX: hook only
The senior editor's rule on Amboras 2: "use some sfx and a BGM for HOOK portion like amboras 1". There are no SFX in the body or the outro.

A2 hook grammar (`tools/sound/scr_hook_audio.jsx`, files in `Audio/SFX/`):

| Event | File | Level |
|---|---|---|
| each element entrance | ES_Sci Fi Games, UI Menu, Very Short, Open 04 (Epidemic Sound) | −13 dB |
| element fade-out | … Close 14 (Epidemic Sound) | −9 dB |
| orange band wipe | Whoosh Deep Short.wav | −15 dB |
| scene start | Cinematic Boom Soft.wav | −17.5 dB |
| key reveal ("has been released", "Connected") | Impact Bass Echo.wav | −16 dB |
| into the last hook wipe | ES_Riser Metallic - SFX Producer | −18 dB |

- **Timing:** SFX onset on the event frame. Whooshes 3 f early (A1).
- **Licensing:** Amboras 1 also used a "SFX Pack" with no licence file, and some cues came from another client's folder. **Use only SFX the senior editor confirms are licensed for this client.**

## Music: hook only
- One BGM under the hook at about **−30 dB**, fading out over **1–2 s** before the hook ends. Never stop it abruptly.
  - A2: "Fifty Fifty", Ballpoint (Epidemic Sound), 1 s fade.
  - A1: "My Moon and Your Sun", Hampus Naeselius (Epidemic Sound), 2 s fade.
- **New track each video,** similar mood: "do not use same BGM use similar instead".
- **The senior editor places the BGM themselves.** "I place BGM in the right place… only extend the music." Don't move their placement.
- Earlier-video notes (still valid): "change background music", "music suddenly stops – slow fade out", upbeat and energetic in the opening.

## Master
Master loudness was done by the senior editor on both videos. The A1 plan targeted −21 LUFS integrated with true peak ≤ −1 dBTP; it was not measured on the final. **Ask the senior editor** for the target.

To measure: `ffmpeg -i in.mp4 -af ebur128=peak=true -f null -` (see `tools/analysis/analyze.sh` step 5).
