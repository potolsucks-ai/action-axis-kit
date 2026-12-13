# Action Axis house rules

These come from about 20 delivered client videos. A client kit's rules **override** these when they conflict, and these fill in whatever the kit does not cover.

## Cut (Phases 1–2)
- Pacing is as fast as possible. Remove every silence instead of shortening it. Every word still finishes, and breaths come out.
- Fillers (um, uh, erm), false starts, stutters and retakes come out. **The last good take wins.** If an earlier take is clearly better, keep that one and say so.
- Production talk comes out: "let me start again", "is it recording", directions to the camera, "cut that".
- Never cut mid-word. Each cut point sits in the quietest spot within a few frames of the word edge.
- 2-cam:
  - V1 = cam 1 with every cut.
  - **V2 = cam 2 switched in on cuts** (enabled, whole sentences, about 30%). Direct-to-camera lines such as the CTA, link and subscribe stay on cam 1.
  - **V3 = cam 2 un-switched full copy**, same cuts, synced, **disabled**, as the editor's backup.
  - Never just disable cam 2.
  - When there is an external mic or enhanced voice, it is the live audio and the camera tracks are muted (kept, not deleted).
- Vertical clips (rotated 90°) are never part of the A-roll.
- Sony and some other cameras write **drop-frame timecode**. Any re-encoded or relinked copy must keep drop-frame (`-timecode "HH:MM:SS;FF"`), or every in-point shifts.
- Never touch the original media. Save every pass as a new `_V` number with Save As, and never overwrite.

## Graphics (Phases 3–4)
0. **Built as After Effects comps and brought in with Dynamic Link. Never rendered** (no aerender, AME, Premiere export or Python renders) unless the editor asks. Every animation follows the `ae-smooth-animation` skill: designed easing, never linear or default keys, motion blur on moves.
1. A graphic starts **on the A-roll cut** where its footage clip begins, never mid-clip. Word reveals inside the comp still land on the spoken word.
2. The most visuals go in the **first 3 minutes**. That is where retention is won. Overall, animation covers **40 % of the runtime: 10 % on the A-roll (cards, overlays) + 30 % full-screen** (`aa_gates.py coverage`, SKILL ground rule 24.4; a client guide can set other numbers).
3. Animate only the **important lines**, plus the moments the speaker looks down (reading, writing, showing something). Do not animate every beat, and never on a fixed timer. Cutaways and B-roll come in on story cues.
4. Visuals are **practical and literal**. Each one shows the thing being said: a chart, timeline, gauge, receipt, the real app UI, a phone. No mood cards, no "boxes and shapes", no random stock. Widgets stay small, about half the frame or less.
5. When the speaker names a platform or tool (YouTube, Instagram, Stripe…), show its **real UI**, faithfully recreated, with the host's own footage inside it where that fits.
6. Motion is smooth, with soft ease-in AND ease-out. Element moves take at least 1 s and camera moves at least 1.2 s. One move at a time, no wobble, and hold still after the last beat. Entrances start on the word, are short (~0.3 s), and are varied, never the same move every time.
7. **No empty or static frames.** Something is visible from the first frame and something keeps moving. A full-screen scene cuts back to the host about 3 s after its last reveal.
8. Text is minimal and animated **only with TextEvo 2** (`AX.sentence`): one layer per full sentence, revealed by words, Opacity 0, coming only from down or right, with the direction and distance varied per sentence. **Never** Scale or Position keyframes on text, and never letter-tracking or spread-in. Variety rules: `references/animation-ideas.md`.
9. **No shadows** (unless the client brand asks for them). Use hairline borders instead. Text never overlaps other elements. The hierarchy is kicker > title > one subtitle line > visual.
10. Never show the same words twice. If a headline repeats the caption, drop one of them.
11. Captions, if any, are plain white: no shadow, stroke, box or colour highlight.
12. **No zooms, punch-ins, crops or camera moves on the A-roll.** The editor does those. Add graphics only.

## Hook (Phase 3)
- The hook is the most important part of the video. It gets the highest effort and the most creative, highest-impact animation.
- Pacing is fast and tight, with minimal text, and the visuals sit on the strongest words.
- Pitch 2–3 concepts in a few lines, build the strongest one, then **stop for the editor's approval** before body animations.

## From client reviews (Frame.io, 2026-11-08: repeated across clients, so they hold for everyone)
- Every word and sentence finishes. Never cut through a spoken number or name.
- The host sits properly centred (unless the kit places them elsewhere), and the head never touches the top of the frame.
- Check alignment and margins on every scene: centre what should be centred, keep consistent spacing, stay away from the frame edge.
- Scenes start with everything in place: no white or grey lead-in, and elements meant to appear together do. A scene ends when it is done, with no empty tail.
- Real proof beats generic visuals: real screenshots, real posts, real results, and each person's real profile picture.
- Everything on screen must be true and consistent: right year, right direction of a number, right terms and spelling. Check it against what is being said.
- Show a thing at the moment it is talked about and hold it long enough to read. Let an on-screen action finish before cutting away.
- One main thing at a time. Text must never be covered, disappear mid-scene, or be too small.
- Screen recordings: start wide to establish context, then make a modest zoom. Crop to the page only (no OS bar, tabs, URL bar or pointer). Highlight only the exact part named.
- Pixelate private details the same way every time.

## Sound (Phase 5)
- **Never use pop sounds.** Cards and overlays get a clean metallic click.
- Use the three families: riser (into a reveal), whoosh (on the move, peaking at its fastest frame), and impact or hit (on the landing). Layer a whoosh under a hit for big moments.
- Keep it sparse and low. Mute the SFX tracks, then unmute: you should feel them more than hear them. Music sits around −30 to −34 LUFS under speech, and only where the kit says (some clients want it on the hook only).

## Apps and GPU
- **Never run GPU (CUDA) jobs while Premiere or After Effects are open.** On an 8 GB card Premiere hangs when VRAM fills. Phases 1–2 run with both apps closed (`aa_env.py --gpu-phase` checks this).
- Never fire a second Premiere script while one may still be running. Long calls can report "bridge not running" and still finish, so check (`AA.check()`) before retrying.
- Dynamic Link import (`importAEComps`) freezes Premiere on a big `.aep`, especially one AE has open or is saving. Keep the AE project lean (delete superseded comps), **save and close AE before importing**, and import one batch at a time. If Premiere hangs, do not retry blindly: stop and tell the editor.
- After Effects crashing inside `RuntimeInstaller.DLL` is the Adobe licence, not the scripts. The editor needs to sign in to Creative Cloud properly. Run one AE batch at a time.
- App error while the editor is watching: **stop and report.** On an overnight or unattended run: note it, skip, and continue.
- Keep C: empty. Models, caches, renders and downloads go on the project drive (the `cache_dir` set by `install.ps1`).

## A-roll cut (audio-accurate, patch 2026-11-06)
- The transcript decides WHAT is cut; the audio decides WHERE (forced-aligned word edges + measured silence). Never cut on Whisper word times alone.
- Tight but never clipped: about 0.12-0.16 s of air at a cut, no pause of 0.25 s or more left in, soft endings (s / t / th / f) keep their tail, and no kept word is ever lost. The pipeline fixes this itself; the editor never reviews cut points.

## SMOOTH MOTION + TextEvo timing (owner hard rule for EVERY animation, 2026-12-10) — full spec `references/motion-standard.md`
- Every move >= 1.6 s between value keys (growth / entrances 1.8–2.2 s). Graph 84/84, or out 0.1 whip into >= 84 % landing. Only opacity may be short.
- TextEvo Strength >= 1.5 s, first key out 0.1, last key in 100, Opacity 0. Never pass `dur` < 1.5.
- Host speaks fast: start on the word, overlap; a move may drop to 1.0 s only with layer comment `fast`.
- Gate: `AX.smoothCheck(comp)` = motion ok, `AX.textKeyCheck(comp)` = text ok, on every comp.

## SIMPLE PREMIUM (owner hard rule, 2026-12-14) — full spec `references/simple-premium.md`
- Container + content in together; each text line sweeps in whole (<= 0.6 s) then holds; rows one at a time top to bottom; repeated items as one group; one accent per scene; no placeholder squiggles; still background; ~5 reveals per scene max.
