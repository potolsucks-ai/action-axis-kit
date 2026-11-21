---
description: Start a new Ryan video - collect everything the brief needs before any editing, then set up the project and the tools
argument-hint: "[project folder, e.g. F:\Adobe PR X Claude\Ryan 2]"
---

Start a new long-form edit for Ryan in the project folder: $ARGUMENTS

Do not cut or build anything in this command. Its job is a complete brief and a ready project.

1. Read `templates\kickoff-brief.md`, the skills `ryan-channel-style` (all of it, including `references\client-notes.md`) and
   `ai-premiere-ae-pipeline`, and `examples\` to see what the last video looked like.
2. Look in the project folder: the camera file(s) in `Footage\` (frame rate, length), the script, his assets (thumbnails, course images,
   logos), any music already chosen, an existing `.prproj` / `.aep` and what the senior editor already did in them. List what you found.
3. Ask me, in ONE message, only for what is still missing from the brief. Always confirm these, even if you think you know:
   - what to deliver first (hook only for approval, or the whole video) and the deadline;
   - the sequence (4K 25 fps, called `Main`, as on Template?) and whether the senior editor has already cut or enhanced anything;
   - whether Ryan's brand or framing changed since the Template video (white / black Inter / orange, him right at 118 %);
   - which platforms, tools, products or links he talks about (so the real UI can be built), and his own assets you will need
     (thumbnails, course title, numbers) - list them by line;
   - the reference: his own recent videos to match (time ranges), and any new notes from him;
   - music: the senior editor's pick (he lays it) - and whether body music is wanted (on Template it was hook only);
   - the export settings and file name for Ryan (not recorded in this kit);
   - what to do when something is unclear while I am away (default: pick the simpler option and list it in the handover note).
4. When I have answered, write `<project>\brief.md` from the template with my answers, and show it to me for a yes.
5. After the yes: fill `tools\video.json` and run `python tools\new_video.py tools\video.json --dry-run`, then for real; read its report.
   Check the Premiere connection (`verify_premiere_connection`), which project Premiere and After Effects have open, that Inter is installed
   for real in AE (`ae\font_check2.jsx`, no substitutes), that the SFX files are in `<project>\sfx\`, and GPU headroom. Report what is ready
   and what is not.
6. Then begin step 2 of the order of work in `CLAUDE.md` (transcript and drop list) and stop at its checkpoint.
