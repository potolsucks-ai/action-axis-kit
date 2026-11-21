---
description: Start a new Joanna Wiebe video - collect everything the brief needs before any editing, then set up the project and the scripts
argument-hint: "[project folder, e.g. F:\Adobe PR X Claude\<Video>]"
---

Start a new Joanna Wiebe long-form edit for the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md`, the skill `joanna-channel-style` (with `references\review-notes-log.md`), and `CLAUDE.md`.
2. Look in the project folder: the camera files (A cam with the good mic, B cam; length, fps), the step list / outline, `Guideline\`
   (brand book + her videos), `ref\`, the Premiere project and sequence (`Main`, 23.976?), the AE projects, any notes. List what you found.
3. Ask me, in ONE message, only for what is still missing. Always confirm these, even if you think you know:
   - which reference video this one should match (the last one was "25 Years of Copywriting Advice in 25 Minutes");
   - content cuts allowed, or retakes and dead air only? Target length?
   - do the newest rules still hold: plain text cut on per word, smooth S-curves, push-in on A-roll + 110-120 % punch-ins, B cam while she
     writes, captions tan + blue with halo, charcoal illustrations + one blue object, real UI for apps?
   - effort: hook high; body density (dense first 10 min, then every 30-60 s)?
   - sound: SFX now or later? music where (Offer: hook only), and is it my pick from Pixabay or the editor's?
   - CTA in the recording (worksheet, link in the description, a related video)?
   - delivery: render or project only (Offer: project only; renders through Media Encoder with Dynamic Link)?
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover note).
4. When I have answered, write `<project>\brief.md` from the template and show it to me for a yes.
5. After the yes: `python tools\new_video.py "<project>" --dry-run`, then for real; report which files still describe the Offer video.
   Check the Premiere connection (`verify_premiere_connection` with `launchIfNeeded: false`), which Premiere and AE projects are open, and
   that Montserrat ExtraBold and Kazimir Text (Regular, Italic) are installed for After Effects. Report what is ready and what is not.
6. Then begin step 3 of the order of work in `CLAUDE.md` (transcribe, sync, keep list) and stop at its checkpoint. Transcribe on the GPU only
   if the Adobe apps are closed (ask me), otherwise on CPU.
