---
description: Start a new Sean video - collect everything the brief needs before any editing, then set up the project folder and the pipeline
argument-hint: "[project folder name, e.g. Sean - 10 Rules of Risk]"
---

Start a new Sean long-form edit for the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md`, the skill `sean-channel-style` (including `references\review-notes-log.md`) and `long-form-video-editor`.
2. Look in the project folder: the recording(s) (OBS file, frame rate, length), the Premiere project and its sequence (frame rate as the
   editor set it - never change it), the After Effects project, the script (`.docx`), brand files, SFX, music. List what you found.
3. Ask me, in ONE message, only for what is still missing from the brief. Always confirm these, even if you think you know:
   - target length; whether the hook goes first for approval;
   - which script version was filmed; lines in the script that may not have been recorded;
   - the screen-share demo stretches, if I know them (otherwise you find them from the facecam framing);
   - CTAs for this video (coaching link, TPT code SOA, end-screen video) and their exact wording;
   - captions: key lines only (default) or something else;
   - music: is there a bed, who picks it, where it is;
   - export: when, and the file name I want;
   - fonts: is Montserrat installed now;
   - GPU: may you transcribe on the GPU with Premiere open (save first, VRAM under ~6.5 GB), or only with the apps closed / on CPU;
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover).
4. When I have answered, write `<project>\brief.md` from the template with my answers and show it to me for a yes.
5. After the yes: create `<project>\_pipeline\` (py, ae, ppro, data, review) and copy the scripts you will use from `tools\7years\`; replace every hard-coded path, sequence name, clip name and `.aep` name (list in `tools\README.md`)
   and show me the list of replacements. Check the Premiere connection (`verify_premiere_connection` with `launchIfNeeded: false`), which
   project Premiere and After Effects have open, the BridgeTalk target version, and the fonts (`ae\probe.jsx`). Report what is ready and what is not.
6. Then begin step 2 of the order of work in `CLAUDE.md` (transcript and take picks) and stop at its checkpoint.
