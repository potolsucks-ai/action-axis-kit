---
description: Start a new Phil video - collect everything the brief needs before any editing, then check the project, fonts and tools
argument-hint: "[project folder name, e.g. Phil Video 3]"
---

Start a new Phil edit for the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md` and the skills `phil-channel-style` and `long-form-video-editor`.
2. Look in the project folder: the A-roll, any second angle / B-roll, the script or outline, the list of neighborhoods, photos, maps,
   client B-roll, sound effects (`whoosh_v2`, `hit_v2`, `slide_v2` or new ones), music. List what you found. If the project came from the
   Mac (paths `/Volumes/...`), follow `ai-premiere-ae-pipeline/references/relink-mac-project.md` first.
3. Ask me, in ONE message, only for what is still missing from the brief. Always confirm these, even if you think you know:
   - the target length (Video 2: under 18 minutes) and whether the hook goes to the client first;
   - 4K 29.97 as before? which file is the A-roll, and what `B-Roll a` / `b` style files are (second angle of Phil, or drive / walk footage);
   - the neighborhoods / chapters in order, and the "of N" count for the Openers;
   - the mono font (IBM Plex Mono from the brand board, or Menlo as found in the delivered v2 file);
   - prices, schools and facts on screen come only from what Phil says: any list or links he wants used;
   - the B-roll and photos we may use, and their licences (client footage, CC clips, web photos, YouTube "real examples");
   - the music track for the hook (Epidemic Sound, the editor's pick) and the sound-effect files;
   - the CTA lines (Video 2's first graphics plan: "Weighing two neighborhoods?" / "Questions about your move?" + "Link in the description") and where they go;
   - export settings and file naming (not recorded for Phil);
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover note).
4. When I have answered, write `<project>\brief.md` from the template with my answers, and show it to me for a yes.
5. After the yes: check the Premiere connection (`verify_premiere_connection` with `launchIfNeeded: false`), which projects Premiere and
   After Effects have open, that Archivo Narrow Bold and the approved mono font are installed (`app.fonts` in AE or the Windows fonts
   folder), and that `tools\ae\phil_lib.jsx` / `phil_templates.jsx` are copied into `_claude_build\<Video>\ae\` with their paths fixed.
   Report what is ready and what is not.
6. Then begin step 2 of the order of work in `CLAUDE.md` (transcript and drop list) and stop at its checkpoint.
