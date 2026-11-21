---
description: Start a new Amboras video - read the script + editor note, index the footage and recordings (with private ranges), and fill the kickoff brief. Stops for approval.
argument-hint: <project folder path>
---

Start a new Amboras video in the project folder: $ARGUMENTS

1. Load the `amboras-channel-style` and `amboras-editing-sop` skills. Read `CLAUDE.md` and `BEST VIDEO TYPES.txt`. If this video doesn't fit the kit (see "does NOT fit"), say so first and list what to ask.
2. List the folder (2 levels, sizes). Expect:
   - A-roll camera files
   - the Shure WAV
   - his screen recordings
   - the script + editor note PDF
   - any client references
   
   Report anything missing. **Don't substitute stock or other projects' footage.**
3. Read the script PDF in full. Copy every **italic edit direction** word for word, with its source recording and timestamp. Copy every "do not claim / not verified" line.
4. Probe every media file with ffmpeg: duration, size, fps, audio. Note the frame rates; the timeline is 3840x2160 23.976.
5. Index each screen recording:
   - **What happens when:** 1 fps OCR or a contact sheet.
   - **Private ranges:** inboxes, account e-mails, other chats, task history, private docs, addresses, sign-in screens. Mark them "never use".
   - Write the index to `_review/screen_index.md`. It contains private text; never copy it into anything shared.
6. Fill `templates/kickoff-brief.md` into `_review/kickoff-brief.md`:
   - sections and the recording for each
   - hook idea (hook formula + newer orange-card style)
   - claims and numbers needing sign-off
   - gaps and placeholders
   - private ranges (times only)
   - music and SFX plan (hook only)
   - open questions
7. **Stop.** Show the brief and the open questions, and wait for the senior editor's approval before transcribing or cutting.
