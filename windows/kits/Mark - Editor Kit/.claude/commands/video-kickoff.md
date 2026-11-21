---
description: Start a new Mark Edler video - collect everything the brief needs before any editing, then set up the project and the scripts
argument-hint: "[project folder, e.g. F:\Adobe PR X Claude\<Video>]"
---

Start a new Mark Edler long-form edit for the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md`, the skill `mark-channel-style` (with `references\review-notes-log.md`) and `CLAUDE.md`.
2. Look in the project folder: the camera file(s) (length, fps), the script or outline (.docx / .pdf), the Premiere project and sequence
   (`Main`, 25 fps?), the AE project, any music, any notes. List what you found.
3. Ask me, in ONE message, only for what is still missing. Always confirm these, even if you think you know:
   - target length, and whether the hook goes to the client first;
   - which script version was recorded (Mark does not read it word for word: the cut follows the recording);
   - do the newest rules still hold: animate only important lines + eyes-down moments, **no entrance animations**, static camera,
     IBM Plex Mono only, amber + red pen (no lime), no shadows? Any change from the client since the last video?
   - effort: hook high, body medium (templates) - or more?
   - captions: hook and key lines only, or full subtitles?
   - music: does the senior editor lay it, which track; SFX files available (`sfx\` of the last project)?
   - is the dialogue even, or should it be levelled?
   - any plug or CTA in the recording (e-book, "work with me", a related video)?
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover note).
4. When I have answered, write `<project>\brief.md` from the template with my answers, and show it to me for a yes.
5. After the yes: fill `tools\video.json` (copy `tools\video.example.json`, engine `eight_levels`) and run
   `python tools\new_video.py tools\video.json --dry-run`, then for real; report what it lists as still describing the old video. Copy the
   prepared SFX files into `<project>\sfx\` if I point you to them. Check the Premiere connection (`verify_premiere_connection` with
   `launchIfNeeded: false`), which Premiere and AE projects are open, and that every IBM Plex Mono weight is installed (`ae\fontcheck.jsx`).
   Report what is ready and what is not.
6. Then begin step 2 of the order of work in `CLAUDE.md` (transcribe, drop list) and stop at its checkpoint. Transcribe on the GPU only if the
   Adobe apps are closed (ask me), otherwise on CPU.
