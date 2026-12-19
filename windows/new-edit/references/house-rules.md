# Action Axis house rules

These come from about 20 delivered client videos. A client kit's rules **override** these when they conflict, and these fill in whatever the kit does not cover.

## Cut (Phases 1–2)
- Pacing is as fast as possible. Remove every silence instead of shortening it. Every word still finishes, and breaths come out.
- Fillers (um, uh, erm), false starts, stutters and retakes come out. **The last good take wins.** If an earlier take is clearly better, keep that one and say so.
- Production talk comes out: "let me start again", "is it recording", directions to the camera, "cut that".
- Never cut mid-word. Each cut point sits in the quietest spot within a few frames of the word edge.
- 2+ cameras, one or several people: SKILL rule 3 and `aa_multicam.py` decide the angles. Only for the plain 2-cam plan (`aa_plan.py`):
  - V1 = cam 1 with every cut.
  - **V2 = cam 2 switched in on cuts** (enabled, whole sentences, about 30%). Direct-to-camera lines such as the CTA, link and subscribe stay on cam 1.
  - **V3 = cam 2 un-switched full copy**, same cuts, synced, **disabled**, as the editor's backup.
  - Never just disable cam 2.
  - When there is an external mic or enhanced voice, it is the live audio and the camera tracks are muted (kept, not deleted).
- Vertical clips (rotated 90°) are never part of the A-roll.
- Sony and some other cameras write **drop-frame timecode**. Any re-encoded or relinked copy must keep drop-frame (`-timecode "HH:MM:SS;FF"`), or every in-point shifts.
- Never touch the original media. Save every pass as a new `_V` number with Save As, and never overwrite.

## Graphics
What to show: `scene-ideas.md`. How it moves: `animation.md`. Alignment: `design-rules.md`. Only these house points are extra:
1. A graphic may start anywhere on its word. Within ~15 frames of an A-roll cut it goes exactly on that cut.
2. The best and most visuals go in the **first 3 minutes**. Coverage numbers: SKILL rule 24.4.
3. Animate only the important lines and the moments he looks down. Never on a fixed timer.
4. A platform or tool he names is shown as its real UI, with his own footage inside where it fits.
5. No drop shadows on text, cards or panels unless the client asks. A real object standing on a surface may have its own soft contact shadow. Nothing on screen says the same words twice.
6. Captions only when asked: plain white, no box.
7. No zooms, punch-ins or crops on the A-roll. The editor does those.

## From client reviews (Frame.io, 2026-11-08: repeated across clients, so they hold for everyone)
- Every word and sentence finishes. Never cut through a spoken number or name.
- The host sits properly centred (unless the kit places them elsewhere), and the head never touches the top of the frame.
- Check alignment and margins on every scene: centre what should be centred, keep consistent spacing, stay away from the frame edge.
- A scene opens on its setting, never on an empty white or grey lead-in. Each item then arrives on its word. No empty tail.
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
