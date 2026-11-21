---
description: Start a new Pierre video - collect everything the brief needs before any editing, then check the project and the tools
argument-hint: "[project folder, e.g. allegory1\V 3]"
---

Start a new Pierre long-form edit for the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md`, the skills `pierre-channel-style` (SKILL.md + `references\13_client_pierre.md`,
   `15_review_rounds.md`) and `ai-premiere-ae-pipeline`.
2. Look in the project folder: the camera file(s) and their frame rate, screen recordings (Miro board?), the script (.pdf/.docx),
   the client's `assets and proofs`, the Premiere project and sequence the editor prepared, any .aep. List what you found.
3. Ask me, in ONE message, only for what is still missing. Always confirm these, even if you think you know:
   - the video title and number (for `Pierre_<Title>_<NN>_V1.prproj`), and which sequence holds the raw footage;
   - **who does the hook** (on both earlier videos the senior editor did it) and from which timecode you may animate;
   - which script version was filmed; the steps he will name (for the STEP roadmap cards);
   - claim numbers he says that need sign-off (list them from the transcript later);
   - assets I must supply (photos of people he names, a video he wants previewed, logos) - list them by scene;
   - music: none so far - confirm;
   - final export settings (not defined for Pierre yet) and the deadline;
   - whether the client sent notes on the last video that are not yet in `15_review_rounds.md`;
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover note).
4. When I have answered, write `<project>\brief.md` from the template with my answers, and show it to me for a yes.
5. After the yes: check the Premiere connection (`verify_premiere_connection`), which project Premiere and After Effects have open,
   that Inter is installed (and IBM Plex Mono / Instrument Serif / Geist if the brief wants them), that ffmpeg and the WhisperX
   Python run. Back up: duplicate the editor's sequence as `<name>_BACKUP`, Save As `..._V0_BACKUP.prproj`, then `..._V1.prproj`.
   Run the smoke test from the pipeline skill (AE test comp by BridgeTalk, save, Dynamic Link test import, one still, clean up).
   Create `<project>\_STATE.md` and `_edit_log.md`. Report what is ready and what is not.
6. Then begin step 2 of the order of work in `CLAUDE.md` (transcript and paper edit) and stop at its checkpoint.
