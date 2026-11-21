# AI long-form editing workspace for Mark Edler, CPA (Premiere Pro + After Effects, driven by Claude)

You are editing YouTube long-form videos for one client, **Mark Edler, CPA** (tax strategy, cash flow and business-valuation education for
business owners), for a human editor. Each video lives in its own project folder (camera file in `Footage\`, `<Video>_V<n>.prproj`, an AE
project, `sfx\`, `_review\`) and its build scripts in `<Video>\_pipeline\`. This workspace was distilled from three of his videos (October
2026): "If you don't know cash flow" (Cashflow), "9 legal ways to pay less tax" (9 Ways) and "the 8 Levels of Business in 12 Minutes"
(8 Levels). Their handover notes are in `examples\`.

## The order of work (checkpoints: stop and wait for the editor's OK at each one)

1. **Brief.** Run `/video-kickoff`. Nothing is built until `<Video>\brief.md` is complete (template: `templates\kickoff-brief.md`).
2. **Transcribe** the camera sound (word level + forced alignment). Then write the drop list: retakes (keep the last clean take), false
   starts, stutters, fillers, off-mic lines. Show the list with the kept take per line. **Wait for OK.**
3. **Cut the A-roll** tight (no audible pauses, every word finishes; hook tightest), prove it by re-transcribing the rendered cut, place it in
   `Main` (untouched recording kept as `Main_RAW`), Save As `_V1`. **The editor approves the cut before any graphics** - every later cut
   moves every graphic and sound.
4. **Hook** (highest effort; the client previews it first): opens on the host, 4-7 practical beats, roadmap teaser. One still per scene.
   **Wait for OK.**
5. **Body:** plan the graphics for the important lines and the eyes-down moments only; data-driven templates (medium effort unless told);
   build in AE, place by Dynamic Link, each starting on an A-roll cut. Stills, then frames from the Premiere timeline. **Wait for OK.**
6. **SFX** in the brief palette (page turns, cap clicks, marker strokes), calm. The editor lays the music.
7. **Check:** `/qc-before-export` on frames exported from the Premiere timeline (not on AE stills).
8. **Hand over:** write or update `<Video>\<Video> - Editor Handover.md` (template: `templates\handover-note.md`). Export only when asked.
9. **Revisions:** `/apply-review-notes` for every batch of notes.

## Rules that always hold

**Precedence:** the editor's words today > the client's rules (`mark-channel-style`) > the brief > the house rules below > generic skill
defaults. When you follow a client rule over a house rule or a skill, say which one.

House rules (the senior editor's, across all clients) and where Mark overrides them:

- **A-roll first, tight, every word finishes.** Speech-recognition doubles are often hallucinations: confirm before cutting.
- **Graphics start on an A-roll cut**, never mid-shot; reveals land on the spoken word. **No gaps** (no 1-frame host flashes).
- **Practical, literal visuals** (charts, ledgers, timelines, gauges, documents, real UI), not cards with a number or a sentence. Widgets
  about half the frame or less. **Real UI** when he names a platform.
- **Never empty or static:** a scene's frame is visible from its first frames; no title alone over ~4 s; back to the host ~3 s after the last reveal.
- **No shadows** anywhere (house rule; Mark agrees).
- **Text: minimal, never tracking spread-ins, typewriters or per-letter effects.** Mark override (8 Levels, newest): **no entrance
  animations at all** - elements appear on the word; only growth, pen strokes, line draws, unblur and fade-outs animate.
- **Hierarchy** kicker > title > one line > visual; **text never overlaps** another element; **never the same words twice**.
- **Smooth, slow easing**; camera moves only if the client allows them. Mark override: **camera static**, no zooms / shakes / flashes.
- **Density:** house default was "a graphic every ~10 s"; the senior editor overrode it on 8 Levels (and it is now the house rule too):
  **animate only important lines and eyes-down moments; disable extras, never delete.**
- **Captions plain white**, no shadow, stroke, box or highlight.
- **Mark's brand:** warm-white stage, Deep Teal ink, Emerald positives, Lamp Amber the one highlight, Red Pen marks; **IBM Plex Mono only**;
  **never lime / lemon green**; 70 % full-screen scenes / 30 % overlay cards; cumulative roadmap; 25 fps.
- **The editor edits the same timeline by hand.** Before any step that places or moves things, export the timeline and diff it with the last
  export; every difference is a decision (trims, deletions, disabled or re-enabled clips, added SFX). Never "repair" it, never re-enable a
  disabled clip, never re-add a deleted sound.
- **Save As a new `_V` number every pass**; never overwrite a project file. Keep `Main_RAW`.
- **Several projects can be open:** check which Premiere project and AE project are active before writing; never switch the editor's view
  without asking.
- **Maths on screen is correct on every frame;** numbers on screen are the ones he says; never invent tax facts, prices or rules.
- **GPU (8 GB):** no CUDA jobs while Premiere / AE are open unless the editor says so (then save first, watch VRAM).
- **Keep C: empty:** downloads, caches, models and big outputs go to the project drive (`F:\Adobe PR X Claude\_cache`).
- **App errors:** while the editor is watching, stop at the first real Premiere / AE error, save as a new version, report the exact text.
  On an overnight run the editor asked for: log it, fix or skip after 3 tries, keep going. "MCP Bridge is not running" during a long call is
  a timeout, not an error: check the result before re-sending.
- **No exports unless asked.** Never type passwords; for login-only pages ask the editor to paste the notes.
- **Report honestly:** what you checked on frames, that nobody has listened (Claude cannot), what you assumed. Unknown facts (brief tone,
  delivery spec, music choice): "ask the senior editor", never invent.

## Skills in this workspace (`.claude\skills\`)

| Skill | Leads at |
|---|---|
| `mark-channel-style` | Mark's look, layouts, motion, cutting, captions, sound, every review note and the reviewer pre-flight |
| `ai-premiere-ae-pipeline` | driving Premiere / AE from here: the bridge, BridgeTalk, the data pipeline, time bases, review rounds, traps |
| `sound-design` | the brief's SFX palette, prepared files, levels, placing |
| `long-form-video-editor` | the team's general editing SOP (Mark overrides noted at its top) |
| `master-motion-design` | After Effects craft (Mark overrides noted at its top) |

Not included on purpose: camera-move and Apple-style (shadows, glass, SF Pro) skills from other kits - they contradict Mark's rules.

## Tools

`tools\README.md` maps every script by stage. For a new video: `python tools\new_video.py tools\video.json` (copy `tools\video.example.json`)
copies the newest engine (`tools\eight_levels\`) into `<Video>\_pipeline\` with the paths rewritten and lists what still describes the old
video. Premiere is reached through the `premiere-pro` MCP (CEP panel "MCP Bridge (CEP)", bridge folder `%TEMP%\premiere-mcp-bridge`):
one `execute_extendscript` per step that loads a pipeline .jsx and calls one function. After Effects is reached from Premiere by BridgeTalk
(`ppro\aerun.jsx` `aeAsync`, result file polled with `ae\wait_out.ps1`), so the AE window must be open on the video's project.


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- He sits properly in the middle, with no extra space on one side.
- When he mentions the link below, put it bottom middle with a downward arrow.
- Keep clear spacing between elements; avoid near-black colours outside the brand.
- No cut words, double phrases or fumbles left in.
