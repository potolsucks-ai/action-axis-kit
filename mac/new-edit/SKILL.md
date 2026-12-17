---
name: new-edit
description: Action Axis start-to-finish edit pipeline for a new video project in Premiere Pro + After Effects. The editor gives a project folder and Claude runs everything - intake (3 questions + optional client instructions + Viewz tick box; proxies only checked and told to the editor), client editor-kit pickup, missing-assets list for the client, Phase 1 A-roll cut on the GPU (2-cam sync with cam 2 as a disabled copy on V3, silences / fumbles / retakes out, fastest pacing), Phase 2 A-roll QC by re-transcribing the cut, Premiere build (optionally nested for footage swaps), editor A-roll review gate, whole-video mockups (40 % animation: 10 % on the A-roll, 30 % full screen), Phase 3 hook only then the editor tweaks it, Phase 4 body in the editor's hook style, Phase 5 SFX + measured music + final QC + pre-rendered twin graphics tracks (light project), Phase 6 GPU QC of the editor's rendered export (cut / silence / pause / audio issues are reported to the editor, never fixed by Claude). Use it whenever someone says /new-edit, "new project", "start this edit", "here is the project folder", "Action Axis", or hands over raw footage to be cut and animated - even without naming the skill.
---

# Action Axis: new edit

The editor gives a project folder, and you take it from raw footage to a finished, QC'd timeline. You ask questions **once** at the start and work on your own the rest of the time, except at the **hard-rule stops** of ground rule 24 (missing assets sent, A-roll reviewed by the editor, mockups approved, hook tweaked by the editor).

`S` = this skill's `scripts` folder (`%USERPROFILE%\.claude\skills\new-edit\scripts`), and `PROJ` = the project folder. Every script runs as `python "S\<script>.py" "PROJ"` and works in `PROJ\_axis\`. Read `references/house-rules.md` before Phase 1. It applies to every project unless the client kit says otherwise.

## On a Mac (this is the macOS build of the kit)
The steps below are written with Windows paths. On macOS translate them like this, every time:
- `S` = `~/.claude/skills/new-edit/scripts`. Paths use `/`, never `\`: `PROJ\_axis\x` means `PROJ/_axis/x`. `%USERPROFILE%` = `~`.
- `python` = `~/.claude/aa-python` (the kit's own Python, set up by `install.sh`). Run `~/.claude/aa-python "S/<script>.py" "PROJ"`. Never the system `python3`.
- "GPU" phases: a Mac has no CUDA. Whisper runs on the CPU (int8) and torch steps use the CPU, so Phase 1, Phase 2 and export QC take several times longer than the times quoted below. Say so in the phase report; never skip a QC pass because it is slower. Premiere and AE must still be closed for these phases (they starve the CPU and memory).
- Premiere bridge heartbeat: `/tmp/premiere-mcp-bridge/bridge-heartbeat.json` (not `%TEMP%`).
- Apps: `aa_apps.py` starts them with `open -a` and runs AE scripts through AppleScript (`DoScriptFile`), which works even when AE is already open. The first time, macOS asks to let Claude/Terminal control After Effects: tell the editor to click OK. AE needs Settings > Scripting & Expressions > "Allow Scripts to Write Files and Access Network" on.
- Dialogs: use `~/.claude/aa-python "S/aa_dialogs.py" --log "PROJ/_axis/dialogs.md"` (add `--answer` for the safe answers) instead of `aa_dialogs.ps1`. It needs Accessibility access for the app running Claude; if it reports that it is blocked, tell the editor to allow it in System Settings > Privacy & Security > Accessibility. Never change that setting yourself.
- Fonts: `aa_fonts.py` reads `/Library/Fonts`, `~/Library/Fonts` and the system fonts; per-user fonts are fine on a Mac.
- Reinstall / update = `bash install.sh "<cache folder>"` from the kit folder (not `install.ps1`).
- Old `.ps1` helpers inside a client kit's `tools/` folder are Windows-only history; ignore them.
- Known-safe dialogs on a Mac: `aa_dialogs.py --auto` clicks **Continue** on Crash Repair Options and **Cancel** on save / modified prompts (by button name); `aa_apps.py dialogs --auto` calls it. Closing an app gracefully: `aa_apps.py close premiere|ae` (= Quit from the menu, never a force-quit).
- Proxy check, title, preflight, colour match, relink and the music / SFX pickers all run the same on a Mac (CPU; earshot path from `~/.claude/action-axis.json` "earshot_dir").

## Ground rules (never break these, whatever the phase)
1. **Graphics = After Effects comps + Dynamic Link while building. Never rendered while building.**
   - No aerender, no AE render queue, no Media Encoder, no Premiere export, no Python-rendered PNG/MOV stand-ins, unless the editor asks for a render in words.
   - **One exception (ground rule 24.8):** at the end of Phase 5, every finished animation is pre-rendered with `aa_prerender.py` for the twin tracks. Final video exports stay the editor's job.
   - Check your work from still frames instead: AE `saveFrameToPng`, or Premiere frame grabs.
   - Say in the report what was not checked by playback.
2. **Every AE build uses the `ae-smooth-animation` skill.** Invoke it before writing the first animation script of the project, and apply its easing, influence values, speed graphs and motion blur to every keyframe.
   - Never use linear or default easy-ease keys.
   - Never use one identical reveal on every text: vary the style and values per element.
   - Nothing pops in without motion (exception: a kit that wants hard-cut captions).
   - If the skill isn't installed, run the kit's `install.sh` again (`install.ps1` on Windows; it ships with the kit).
3. **Multicam (2+ cameras) - two types, detected by `aa_multicam.py` (voices + faces), stated in the Phase 2 report:**
   - **Type A - ONE person, several angles:** just angle changes, ON the A-roll cuts, so cuts feel smooth. Each angle holds >= 3.5 s, no A-B-A flashes. A cut too soon to change angle goes on the editor's zoom list.
   - **Type B - several people, one camera per person:** the camera follows the speaker (`aa_speakers.py` labels every word): host talking -> host cam (even across cuts), a guest -> that guest's cam, back to host after; fast back-and-forth -> the wide/two-shot. Never timed or variety switches, never listening shots, never cutaways to hide jump cuts.
   - **Layout:** every camera on its own video track with identical cuts; only the chosen angle is enabled (the editor switches with one click). First a full-length **synced sequence** (`<Title> SYNC`: every camera + every mic aligned by `aa_sync.py`, drift corrected) - the cut is built from it.
   - **Keep all audio (rule 23).** QC before hand-off: camera vs speaker per word, shot lengths, flashes (`aa_multicam.py --qc`).
4. **Zero dialogs, full automation.** A modal box ("save changes?", "project has been modified", locate file) stops everything, so prevent it:
   - **Premiere:** version with `AA.saveAs(path)` (Premiere writes the new `_V` file itself) and open with `AA.open(path)`; both save first. Call `AA.save()` after every step that changes the timeline.
   - **AE:** open, save and close with `aa_ae.jsx`: `AX.open`, `AX.saveAs`, `AX.close`, and wrap build code in `AX.run` (suppresses dialogs).
   - **Never write, copy over or patch a `.prproj` / `.aep` on disk while Premiere or AE has it open** (no Python edits, no file copies). That is what triggers "project has been modified".
   - Never make File > Save As copies outside the app.
   - Before every Dynamic Link import: `AX.close()` in AE, then `AA.importComps(...)`, then `AA.offline()` must report 0.
   - **"Project has been modified" (still seen on 2026-11-07).** Premiere raises it when the `.prproj` it has open was changed on disk by anything else, or when two things save the same file. So:
     - (a) Only `AA.*` helpers save or open. Never the Premiere MCP tools' own save, open or close actions, never `app.project.save()`, never File > Save from a script.
     - (b) Every save is a saveAs to a NEW `_V` file. Never save the file the editor has open: if the editor is working in Premiere, write the next `_V` and tell them its name.
     - (c) Nothing else may write a `.prproj` (no Python, copies, restores or syncing). Keep projects out of OneDrive/Dropbox/Creative Cloud synced folders.
     - (d) One Premiere instance, one copy of each project open.
   - **Dialogs are read, not guessed:** `aa_apps.py dialogs` screenshots every Adobe dialog and reads it with OCR (JSON: text, screenshot path). `aa_apps.py dialogs --auto` answers ONLY the known-safe ones: Crash Repair Options -> Continue; "save changes / has been modified" -> Cancel (then save a new _V). Unknown dialogs are never clicked: report their text + screenshot. Every launch and every script wait runs `--auto` by itself.
   - **Never force-close Premiere or AE** (it makes the Crash Repair dialog appear next launch). Close with AA.quit / AX.quit / ae-quit (save to a new _V first); if the app is still open after 30 s, `aa_apps.py close premiere|ae` (= clicking the window X - tested, it works when a scripted quit is ignored); if it still will not close, tell the editor instead of killing it.
   - **When a step stalls or the bridge times out**, run `powershell -ExecutionPolicy Bypass -File "S\aa_dialogs.ps1" -Log "PROJ\_axis\dialogs.md"` (Mac: `aa_dialogs.py --auto`, see "On a Mac"). It lists every open Premiere/AE dialog with its exact text and buttons.
     - With `-Answer` it clicks only known-safe answers ("modified / changed outside" → Cancel, then `AA.save()` writes a new `_V`). Nothing is overwritten or lost.
     - Unknown dialogs are never clicked: tell the editor the exact text from the log.
5. **No unasked extras.** No captions, music, zooms or crops unless the kit or the editor asks, even when the reference has them.
6. **STUCK = say it within 60 s, never wait 10-20 minutes** (editor rule). Every app wait is capped: `aa_apps.py` exits with code 2 and a `STUCK:` report (dialog text + screenshot) after 60 s; `AA.ae` returns `STUCK:` after 60 s.
   - The moment you are stuck or need something (an app not answering, a dialog you may not answer, a missing font / file / permission, an approval), write one line in chat starting **`STUCK:`** or **`NEED YOU:`** with what, why and exactly what the editor should do - then carry on with any other work that does not depend on it. Also put it in HANDOVER.
   - Never sleep-and-retry in silence. Never poll for more than 60 s without telling the editor.
   - The Premiere MCP tool can report "MCP Bridge is not running" on a LONG script call while the script is still running. Before calling it stuck: `aa_apps.py wait-bridge 60` (heartbeat + scriptOkAt) and check the script's result file.
7. **Unattended by default.** `project.json` → `"unattended": true` unless the editor says they are watching.
   - Unattended: nothing waits on a person except the mockup approval. Errors and stalls go into HANDOVER, the item is skipped, and the work continues.
   - Watching: stop and report instead.
   - The hard-rule stops of ground rule 24 apply in both modes: unattended, write HANDOVER with the waiting gate and stop there.
   - You open, quit and create the Premiere and AE projects yourself (`aa_apps.py`, `AA.newProject`, `AA.quit`). Never ask the editor to do it.
8. **The editor's timeline is the truth.** Before every pass after the A-roll build:
   - `AA.snapshot(...)`, then `aa_diff.py`. Never undo, move, re-trim or re-place anything the editor changed.
   - If they changed the A-roll, run `aa_diff.py --words` and time everything new from that.
   - After your pass: snapshot again, then `aa_diff.py --accept`.
9. **Prove one scene before a batch.** Build one comp, check its stills, then build the rest the same way.
10. **Real assets only.** Logos come from official brand kits or Simple Icons, never screenshots of web or Cloudflare pages, and UIs are faithful recreations. Blur surnames and private details in screenshots. Each beat gets its own designed, practical visual: no text-card templates, stamps, tilts or gimmicks.
11. **Graphics stay off the host's face.** Use `_axis/faces.json` (`aa_faces.py`). Overlays go inside a free zone; only full-screen scenes may cover the host.
12. **Fonts are checked before any AE build** with `aa_fonts.py`. A font that is missing, or installed for this user only, gets silently substituted by AE. Fix it first.
13. **Report after every phase**, in chat and in `PROJ\_axis\reports\phase<N>.md`. Keep it short:
    - what was done (numbers: clips, minutes, comps, SFX)
    - the **QC checklist result**: `aa_checklist.py "PROJ" aroll|hook|body|final`, with every line filled `[x]` pass or `[!]` fail plus proof. Fix the fails first, or list them.
    - what was skipped or not verified, and why
    - the newest `_V` file and sequence
    - what comes next
    In unattended mode, keep going after the report. The only stops are the ground rule 24 gates and the mockup approval.
14. **Name the chat session `<Client> – <Video title>`** as soon as the kit is matched (e.g. "Richard – Bankruptcy & Judgments in NY").
    - The title comes from the script document, else the project folder name, else the first transcript lines once Phase 1 has them. Refine it then if it was a guess.
    - Claude desktop app: load `set_session_title` with ToolSearch (`select:mcp__ccd_session_mgmt__set_session_title`) and set it. No such tool (CLI): tell the editor once to type `/rename <Client> – <title>`.
15. **Text appears with the voice and then stays still** (2026-12-18: TextEvo 2 or a word-timed Expression Selector, the brand decides the per-word look - Joanna = words cut on). Never put Scale or Position keyframes on a text layer, and never reveal text by scaling or sliding it.
    - **STRICT TextEvo timing (owner hard rule, 2026-12-10):** every reveal's Strength keys are **at least 1.5 s apart** (1.0 s only on a `fast` layer, motion-standard rule 4); the **first key leaves at full speed (out influence 0.1)** and the **last key lands at 100 % ease-in**; TextEvo Opacity 0. `AX.textEvo` / `AX.sentence` do this by default: never pass a `dur` under 1.5 and never re-ease the keys. 0.4 s and 1.0 s reveals were both rejected as too fast / AI slop.
    - **One text layer per full sentence, revealed by words.** Never one layer per word. Use `AX.sentence(comp, "Full sentence.", {x, y, size, width, accent: {"key words": [r,g,b]}, from, to, start, speak | delay, dur})` (in `aa_ae.jsx`). Highlighted words stay inside the same layer, long sentences wrap with `width`, and `speak` makes the words arrive as fast as he says them. For existing text layers: `AX.textEvo(layer, {start, dur, delay, dir, set})`. Both use the TextEvo setup from `assets/textevo_template.aep`.
    - **Every sentence looks different:** TextEvo Opacity is always 0, and words come **only from down or right** (Position 25–40), cycling automatically per sentence; `come: "down"|"right"` and `dist` override it. Never from up or left.
    - ExtendScript is old JavaScript: never use a bare `in:` key, and avoid nested `a ? b : c ? -d : e` (it returned the wrong sign).
    - **Words ALWAYS reveal left → right in spoken order (TextEvo direction 1).** Never right→left, centre-out, edges-in or random: those made text "animate randomly" on several videos. `AX.textEvo` forces direction 1; `AX.textKeyCheck` fails any other. Each word arrives when the host says it (`speak` = seconds from first to last word).
    - **Vary every text** only through `come` (down / right), `dist`, `dur` and the look controls from `AX.textEvoParams()` (blur, rotation…), never through direction or order. Never reuse one setting for all texts.
    - Before closing a build, run `AX.textKeyCheck(comp)` on every comp: it must say "text ok". Static text is allowed; only text that animates must be TextEvo.
    - The exception is a kit that wants hard-cut captions.
    - Containers (cards, shapes, icons) may still move, under the smooth-motion hard rule below.
    - **SMOOTH MOTION = HARD RULE (owner 2026-12-10, updated 2026-12-18).** Rule 26 and `references/animation-principles.md` come first: elements appear IN PLACE on their word (5-frame fade, <= 4 % settle) and hold still; only real travel (`travel:` comment) and the one focus camera move (`focus`) use the long 84 / 84 graphs of `references/motion-standard.md`. No camera push on every scene, no slide-ins, no drift. Brand kits change colours, fonts and shadows, never these rules.
    - **SIMPLE PREMIUM = HARD RULE (owner 2026-12-14, client "simple premium" video looked messy/random):** one calm move per element, never a trickle of small pieces. Read `references/simple-premium.md`. In short: the card and its content enter TOGETHER as one move (never an empty box first); each text line sweeps in WHOLE in <= 0.6 s from its first spoken word and then stays still (no word-by-word drip, no ghost words; `AX.textEvo` caps `speak` at 0.6 s); lists/rows come in one after another top to bottom, one whole line each, never several rows typing at once; ONE accent per scene on the key spoken word (number, highlight, "?"); repeated items (icons, cells, bars) come in as one group, not one by one; no placeholder squiggles or fake text; background still (or one very slow drift), no moving blobs. Max ~5 separate reveals per scene.
    - **Tempo follows the video and the host's speech** (motion-standard rule 4): words/s over each graphic's words → calm (< 2.5: the approved 1.6 s+ moves), brisk (2.5–3.3: >= 1.0 s, comment `fast`) or snappy (> 3.3 / hype hooks: Motion Essences timing 0.17–0.5 s + the inertial settle expression, comment `snappy`). Every element starts on its spoken word in every tempo.
    - **Gate:** before closing a build run `AX.smoothCheck(comp)` and `AX.textKeyCheck(comp)` on every comp; both must say "ok". A comp that fails is not shown to anyone.
16. **No repetitive animation, no AI slop: build from the scene library.** Before planning graphics read `references/scene-library/INDEX.md` and `references/scene-library/LESSONS.md` (what our clients approved and rejected), then `references/animation-ideas.md`. Default look = `references/scene-library/SOFT-WHITE-UI.md` (soft white UI, helpers `scripts/aa_softwhite.jsx`) unless the client brand kit says otherwise. When the editor asks for **minimal** animation, use the `/minimalstyle` skill (same look, with reference frames).
    - **Template match FIRST (owner 2026-12-10):** before picking a recipe, match each cue's spoken words against `references/template-catalog.json` (121 ready templates from the gifted packs in `assets/template-packs/`: UI elements — money, charts, messages, notifications, search, social, maps, time, checklists, level-up — plus AI-chat and kinetic text). When the host or video says something a template shows, use it: `AX.importTemplate(entry.aep, entry.comp)`, put the spoken words in its text, recolour to the video's palette and fonts, retime to the host's tempo (motion-standard rule 4), keep it off the host. Mark the cue `"template": "<comp>"` in `cues.json`. No template twice in a row.
    - **Every graphic cue gets a recipe** from the library: `"recipe"`, `"variant"` (A / B / C) and `"ref"` (the reference it copies). Open that recipe file and follow it: its px layout, beat table, easing, camera and DON'T list are the build spec, not suggestions. Claude never invents a scene from scratch when a recipe fits; when nothing fits, say so in the mockup report and pick the closest recipe.
    - `real_media: required` recipes need `"asset"` = the real screenshot / photo / map / B-roll file. Not there = add it to the missing-assets list for the client; never draw a stand-in (fake dashboard, generic icon, lookalike UI).
    - The mockup page shows each scene's recipe and reference link, so the editor sees what it copies.
    - Give every cue in `cues.json` a `device` (from its 20-device library), an `entrance`, a `camera`, a `layout` (centre / left / right / split / grid / full-bleed...) and a `text` reveal style. Pick the device from what is being said.
    - Run `aa_variety.py "PROJ"` and fix every issue it reports before building: no device twice in a row, none over ~20%, entrance / camera / layout / text reveal never the same as either of the 2 cues before, and full-screen / overlay / real clip alternate.
    - **Then check what was really built** (editor: "Claude keeps making the same style animation"): after every batch, `AX.fingerprints([comp names in timeline order], "PROJ/_axis/qc/fingerprints.json")` in AE, then `aa_variety.py "PROJ" --built "PROJ/_axis/qc/fingerprints.json"` must exit 0. It fails a comp 70 %+ the same as either of the 2 before it (same effects, same keyed properties, same timings and easing) and one motion recipe on more than 25 % of comps. Rebuild the flagged comps with a different device, entrance, layout and timing; never just rename layers.
    - Every scene keeps one slow camera move (background itself still) and brings its elements in as a few whole units on the words (simple-premium rule).
17. **Never repeat a past client note.** The kit's `CLAUDE.md` section "Never repeat these" and its `references/review-notes-log.md` are hard rules, and the newest note wins.
    - Read both before the cue sheet.
    - Check every mockup against them before the approval stop, and every built scene before the phase report.
    - `aa_checklist.py` lists each one as a check: a `[!]` fail is fixed, never just reported.
18. **Known traps from real runs:**
    - ExtendScript is ES3: never name a variable `native`, `class`, `int`, `char`, `enum`, `final`... (reserved words break the whole file); no function declarations inside if/for blocks (use `var f = function`).
    - On Windows, `attachProxy` and `changeMediaPath` need BACKSLASH paths (forward slashes silently return false) - use the kit's AA.attachProxies / AA.relink.
    - Write test / helper .jsx files with the Write tool, not shell heredocs or printf (they turn `\n` into real line breaks -> "Unterminated string constant").
    - Never call `app.project.save()` from a script: it hangs Premiere. `AA.save()` does a saveAs to the next `_V`.
    - Run AE scripts with `AA.ae(...)` (BridgeTalk from Premiere). `AfterFX -r` only runs a script when that same call starts AE; an AE that is already open ignores it, so `aa_apps.py ae-*` is only the fallback when Premiere is closed and AE is too.
    - Never use the MCP `add_to_timeline_batch` with `linkAudio:false`: it deletes the overwritten audio clip and floors in-points a frame. Use `aa_build.jsx`.
    - Never run `aa_qa.py` (or any CPU/GPU job) while Premiere is open: the CPU run starved Premiere into bridge timeouts. Run it with the apps closed.
    - Premiere frame export can fail. For overlay QC, composite the AE comp's still over the source frame at the same time instead.
    - A 60 fps camera in a 25 / 29.97 sequence leaves 1-frame gaps. Run `AA.fixGaps([0, 1, 2])` after the build, then `AA.check()`.
19. **Export QC finds cut / silence / pause / audio problems: report them, never fix them.** Those fixes go to the editor (Phase 6). Claude fixes only its own graphics.

20. **Design: perfect alignment and real UI/UX sense** (editor: "the alignments are so bad"). Read `references/design-rules.md` before the mockups and before every AE build.
    - Centred = 0-2 px off the centre line, measured on the visible box. Text in a box = equal padding both sides. Anything that scales or rotates has its anchor on its own centre. One alignment and one spacing value per group, 8 px grid, 5 % safe margin, no overlaps.
    - Use `AX.centerIn(layer, comp, "x"|"y"|"xy")` and `AX.centerAnchor(layer)` instead of placing by eye.
    - **Gate:** `AX.designCheck(comp)` on every comp must say **DESIGN OK** before the comp is saved, imported or shown. It runs `AX.startCheck` (content on frame 0), `AX.layoutCheck` (centring, box padding, near-miss alignment, safe area, overlaps, spacing, anchors) and `AX.textKeyCheck`. Fix every line and re-run; elements it cannot measure (3D / rotated) are checked on the still by eye.

21. **Viewz project (tick box ticked): Viewz's own rules are hard rules.** Read `references/viewz-editing-sop.md` (the newest Viewz Editing SOP - wins where they differ) and `references/viewz.md` (general editing rules, Disclaimer doc, Client Style Guidelines) at the intake. Ask the editor for the video card's **Shoot notes** and **guest list** (live formats) in intake Part B and put them with question 4 - every shoot note is a check; set `project.json` `"format"` for hot seats / 1v10s / room talks, and open its example images in `references/viewz/`.
    - **Client style FIRST (at the intake):** `aa_viewz.py client "PROJ"` (add `"Name"` if it can't match) loads the client's section of the Viewz Client Style Guidelines into `_axis/viewz_client.md` and `project.json` (brand colors + fonts, disclaimer line, music, SFX, pace, captions rule, zoom / whoosh bans, edit reference). **Read that file in full. The client's section beats the general Viewz rules** (e.g. Kieran / Luke / Phil: captions only in the intro, static text after it, no zoom punches or whooshes; Luke and Markets XYZ: no whooshes / hits, only their own SFX; Markets XYZ: their Risk Disclosure; Ant: "Results vary and are not guaranteed."). Missing colors / fonts in the guide → use the client kit. Run `aa_fonts.py` on the fonts.
    - **Cuts:** script first, but follow the transcript when the client's words differ; never drop script lines without checking; the hook keeps its setup line; target 15-18 min (report, never pad).
    - **Disclaimer (Viewz Disclaimer doc):** `aa_viewz.py scan "PROJ"` after Phase 2. With income / results / trading claims, ONE disclaimer as the **last line of the hook** (after the setup line, before talking point #1), **never at the open**, under 5 s, shown while the client says it if he does - plus one at the **start of the CTA** when a platform / service is pushed. Never repeated on every number. Lines by topic (income / trading / tax / sponsor wording). Build with `AX.disclaimer(comp, {kind: "hook"|"cta", text})` (Viewz style: smoked box, red DISCLAIMER label, white line with drop shadow, fades); `AX.disclaimerCheck` ok. Name the comps `DISCLAIMER_HOOK` / `DISCLAIMER_CTA`.
    - **Roadmap:** every video has one, with a **proper title** (not "7 reasons") and numbered points **MOSAIC-blurred** (ADBE Mosaic, never a normal blur) until each is revealed; it returns at each section. Exempt from the variety gate.
    - **Hook:** the opening visual grabs attention like a short; TextEvo text animation on the hook (`references/viewz/hook_text_example.png`).
    - **B-roll:** accurate; client-provided B-roll / assets MUST be used; otherwise copyright-free (YouTube search by the specific name), sources logged.
    - **Music + SFX:** light music in the intro and through the whole video, **new track at almost every talking point / section** (overrides "music only where the kit says"); light SFX throughout (`AA.sfxCheck()` = 0 graphics without SFX); the voice always clear on top.
    - **Smooth A-roll cuts = zooms, done by the EDITOR, never by you.** `aa_viewz.py zooms "PROJ"` → paste its block into chat exactly as printed (big heading, bold timecodes) at the end of Phase 2 and again in the final report. Framing (eye line on the upper third) is reported by `aa_viewz.py check` for the editor; never crop.
    - **Render (editor):** 1080p, Render at Maximum Depth + Maximum Render Quality, 25-30 Mbps - checked in export QC.
    - Gates: `aa_viewz.py check "PROJ"` = OK before the mockups; `AA.viewzCheck({hookEnd: <viewz.json hook_end>, cta: <true if a CTA disclaimer is needed>})` = VIEWZ TIMELINE OK in Phase 5. The checklists include every rule.

22. **Playback performance with ZERO effect on the final picture** (editor: "the project gets heavier, we can't play it back"). Every comp: `AX.perfCheck(comp, {seqW, seqH})` - it sets preview resolution Half/Quarter (preview only) and reports the rest: build at sequence size, right-size images with `aa_imgfit.py --max <px>` (2x their largest on-screen size, animated scale included), bake time-based expressions on many layers with `AX.bakeExpressions(comp)` (pixel-identical; layers with motion blur are left live), precompose static parts, one small .aep per group. NEVER lower motion-blur samples, never swap Gaussian for Fast Box, never turn off DOF / 3D - those change the look.
23. **Keep ALL audio, always** (editor rule). Never delete an audio clip, track or channel - not in the synced sequence, the cut or the multicam build. Every camera's audio and every mic stays on the timeline; the unused ones are MUTED (track mute / clip disabled); multi-channel files keep every channel; every cut is applied to all audio tracks identically.

24. **HARD RULES (owner, 2026-12-03) - very strict, never skipped, never "for speed". Each one is a gate in `aa_gates.py`; `aa_gates.py check PROJ <gate>` exit 1 = STOP.**
    1. **Proxies: Claude NEVER makes them** (not even on a rush job). At the intake `aa_gates.py proxies "PROJ"` checks the footage (4K, 4:2:2, 10-bit, HEVC, very high bitrate) and writes the editor's how-to; paste it to the editor at once. Never run `aa_proxies.py encode` (it refuses).
    2. **A-roll review gate.** After Claude's A-roll is built, the EDITOR checks it and fixes the cuts. `aa_gates.py aroll "PROJ" --claude <built snapshot>`, then STOP. When the editor says it's done: `AA.snapshot` their timeline, `aa_gates.py aroll "PROJ" --editor <snapshot>` (compares the two cuts: what they cut, what they restored, pauses, clipped edges -> `_axis/aroll_review.md` + lessons appended to the kit's `references/cut-lessons.md`), then `--approved "<their words>"`. Nothing after the A-roll starts until `aa_gates.py check "PROJ" aroll` passes. Read the kit's `cut-lessons.md` before every Phase 1 cut of that client.
    3. **Claude never fixes a cut error once the A-roll is built.** Cut, pause, word-clip, sync and audio-edit problems found later (QC, export QC, client notes) are REPORTED to the editor with timecodes, never fixed by Claude (rule 19 for every phase, not only export QC). Claude's own automatic pass in Phases 1-2 (aa_cut / aa_tighten / aa_autofix / aa_qa) is part of making the trim, before the editor sees it.
    4. **Animation = 40 % of the runtime: 10 % on the A-roll (cards, overlays, callouts), 30 % full-screen animation**, the other 60 % clean A-roll (+-3 % each; a client guide / kit.json `"coverage"` can set other numbers and wins). `aa_gates.py coverage "PROJ"` must pass on the cue sheet before the mockups, and `--snapshot` on the built timeline in Phase 5.
    5. **Mock up the WHOLE video, build only the HOOK first.** Then STOP: the editor tweaks the hook's graphics and animation (timing, easing, sizes, fonts, colours, positions). `AX.styleDump` before and after, `aa_gates.py hookstyle "PROJ" <claude.json> <editor.json>` -> `_axis/hook_style.md`; every rule in it is applied to every body comp. The body is never built before `aa_gates.py check "PROJ" hookstyle` passes.
    6. **Missing assets (very strict).** As soon as the transcript gives the overall idea (end of Phase 1), `aa_gates.py assets "PROJ"`, read the candidate lines + the folder inventory, and fill the ASK THE CLIENT table in `_axis/assets_needed.md`: real photo of every person named, every screen / dashboard / message / post talked about, proof of every income or result claim, logos, client B-roll, product shots, documents. Paste it to the editor as a `NEED YOU:` block so they ask the client. Mockups wait until the editor confirms: `aa_gates.py assets "PROJ" --sent "<their words>"` ("nothing missing" is a valid answer).
    7. **Music is never too loud.** `aa_music.py` measures every track and sets it 18 dB under the voice (about -32 LUFS under a -14 LUFS voice). Export QC `MUSIC TOO LOUD` lines go in the report.
    8. **Twin graphics tracks at the end.** When every animation is done: `AX.prerenderInfo` per .aep, `aa_prerender.py render` (Premiere closed; full-screen = ProRes 422 LT, on-A-roll = ProRes 4444 with alpha, no audio), `aa_prerender.py jsx`, then in Premiere `AA.prerenderTracks()` -> the rendered copies on their own tracks above, ENABLED, and the Dynamic Link clips kept, DISABLED. `AA.prerenderCheck()` = TWIN TRACKS OK, then `aa_prerender.py done "PROJ"`. After any later AE change: re-render that comp (`--only`), re-run `AA.prerenderTracks()`.
    9. **Keep the project light, whatever it takes.** `aa_gates.py weight "PROJ"` at the end of Phases 4 and 5: fix every HEAVY line (prune comps, small .aep per group, right-sized images, twin tracks), tell the editor the EDITOR lines (proxies, one grade adjustment layer instead of Lumetri on every clip, old sequences out). Ground rule 22 still forbids quality changes.

25. **TIMING GATE (owner hard rule, 2026-12-14, Ryan 2 "Best Franchises": the editor flagged ~15 comps in one review - "these are basics, ai slop").** Every element appears exactly when he says it, and nothing sits on screen empty or arrives before its container. What went wrong: the build staggered elements on fixed offsets (a pattern, not his speech); a later pass moved only TEXT onto the words and left boxes / lines / photos / logos behind; the editor re-cut and nobody re-mapped the words; QC only checked looks.
    1. **A beat = container + content + decoration.** Box, its text, its line, its photo / logo move TOGETHER. Never retime one layer kind alone (no "text-only" or "box-only" passes).
    2. **Time from the LIVE timeline:** before any timing work or QC, `AA.snapshot("PROJ/_axis/snapshots/timing.tsv", "<seq>")` then `aa_diff.py "PROJ" <that tsv> --words`. Never time from the cut you built if the editor has touched it.
    3. **The gate:** in AE per .aep `$.evalFile("S/aa_ae.jsx"); $.evalFile("S/aa_timing.jsx"); AX.timingDump(null, "PROJ/_axis/qc/timing_<aep>.json")` (read-only), then `python "S/aa_timing.py" "PROJ" <timing.tsv> "PROJ/_axis/qc/timing_*.json"` must print **TIMING OK**. It fails EARLY (shows > 0.6 s before his word), LATE (> 0.5 s after), BEFORE BOX (content starts before its box, or < 0.25 s after it), EMPTY WAIT (box / line waits > 1.5 s for its content), NEVER SEEN (starts after the clip ends). Read `_axis/qc/timing.md`; fix the WHOLE beat, run again. Its NOT SAID list (labels he never says) is checked on the still, not auto-failed.
    4. Runs after every AE batch, after every fix the editor asks for, after every editor re-cut, and before every hand-off. A comp that fails is never shown.
    5. **Stills on the words:** one still at each element's spoken word (not only the end frame) - look that it is there, complete, and its container is already in.
    6. Fix what the editor names one comp at a time; batch re-timing passes only with the editor's OK.

26. **ANIMATION QC = HARD RULE (owner 2026-12-18: "learn how to actually animate stuff" / "follow this animation principle").** Root cause of the Joanna 3 rejection: a builder gave every beat the same 30-56 px diagonal slide, captions slid, every scene got the same push, and QC only looked at end frames and easing numbers.
    1. **Read `references/animation-principles.md` before planning any animation** (12 principles learned frame by frame from pro videos + recipes). Every move must explain something (cause -> effect); otherwise nothing moves.
    2. **Study the reference's MOTION, not only its look:** strip 3-5 animated moments of the reference at 8 fps and write `_axis/ref/motion_spec.md` (how things appear, what travels, holds, transitions) before the mockups are built.
    3. **Mockups carry motion intent:** each scene's mockup says what appears on which word, what travels and why, what holds.
    4. **Samples first, always:** build 2-3 scenes, show their 8 fps strips beside the reference strips, wait for the editor's yes. "Build all" never skips this.
    5. **Gate on every comp:** `AX.motionCheck(comp, {kind, noShadow})` = **MOTION OK** (with `AX.smoothCheck`, `AX.textKeyCheck`, `AX.designCheck`, the timing gate), then `AX.motionFrames` + `aa_motion_strip.py` and LOOK at the strip. A comp that fails is never imported or shown.
    6. **The brand still wins on look:** colours, fonts, shadows (e.g. Joanna: no shadows except the caption halo), caption style.

## Step 0: Start
0. **Newest kit first:** `python "Sa_autoupdate.py" run` (a few seconds; GitHub installs only). If it prints `UPDATED`, read this SKILL.md again before going on - the rules may have changed. If it says the auto-update schedule is off or this PC has no kit clone, tell the editor in one line (install once from the GitHub link). Never stop the edit for it.
1. If a `caveman` skill is available (`caveman:caveman` or `caveman`), invoke it first. Otherwise keep every reply short and direct anyway.
2. Resume check: if `PROJ\_axis\HANDOVER.md` exists, read it and continue from the phase it names. Do not start over.
3. Find the client kit: `python "S\aa_find_kit.py" "PROJ"`.
   - If the session was opened inside a `<Client> - Editor Kit` folder, that kit is already loaded. Use it.
   - If a row has `"match": true`, read that kit's `CLAUDE.md`, its `kit.json` (if present: fps, sequence size, SFX folder, music, captions), its `.claude/skills/<client>-channel-style/SKILL.md` and the references it links (brand, fonts, colours, review-notes log, sound rules, fps, export notes). Set `client_kit` in `_axis/project.json`.
   - **Kit rules beat the house rules.** The kit's `/video-kickoff` command is replaced by this pipeline, but its tools/ scripts and AE engines are what you use for that client's graphics.
   - If there is no match, ask the client name in the intake (question 5). If there is still no kit, use the house rules only. At the end, offer to make a kit with the kit prompt (`PROMPT - Make a client editor kit.txt`, if the editor has it).

## Step 1: Intake (two parts, then no more questions until the mockups)
**Part A - the choices, in ONE AskUserQuestion call (the tool takes at most 4 questions):** questions 1, 2, 6 and, only if no kit matched, 5. Never fold another question into an option or into "Other".
**Part B - the text answers, as a plain chat message right after Part A, and WAIT for the reply (REQUIRED, never skipped, never defaulted):** question 3 (reference), question 4 (client instructions) and, when Viewz is ticked, the video card's **Shoot notes** (+ guest list for live formats). Then record it: `aa_gates.py instructions "PROJ" --answer "<the editor's words>"`. Phase 1 never starts until `aa_gates.py check "PROJ" instructions` passes ("none" is a valid answer, silence is not).

The questions:
1. **4K or 1080p sequence?** 4K = 3840×2160, 1080p = 1920×1080. For a 9:16 job, use 2160×3840 or 1080×1920.
2. **Will the footage be swapped later** (re-graded, enhanced, or replaced by the editor)? If yes, the A-roll is **nested**: cuts live in `A-ROLL` and `<Title>` (the video-title sequence) holds it, so a swap inside `A-ROLL` updates everything.
3. **Reference video?** A file or link to match for style and pacing, or "none".
4. **Client instructions for this video? (Part B, always asked)** Anything the client asked for on THIS video: notes, a brief, a message, a doc or a link. "None" is a fine answer, but it must be the editor's answer.
5. *(Only if no kit matched)* **Which client / brand?**
6. **☐ Viewz project?** A tick box (AskUserQuestion, multiSelect, one option "Viewz project"; unticked = no). Ticked → `project.json` → `"viewz": true`, `"recurring_devices": ["roadmap"]`, and every rule in `references/viewz.md` applies (ground rule 21). Right after the intake run `aa_viewz.py client "PROJ"`.
(No proxies question: Claude never makes proxies - ground rule 24.1.)

**Client instructions (question 4) are hard rules for this video.**
- Save them word for word in `_axis/instructions.md` and as a list in `project.json` → `"instructions": ["...", "..."]` (one rule per item, in the client's words). A file or link: read it and copy the rules out of it.
- Order when rules clash: this video's instructions > SOP (`banned.json`) > client kit > house rules. Say in the phase report when an instruction overrode something.
- `aa_checklist.py` turns every instruction into a check in every phase checklist. Mockups, hook and body are checked against them.
- If an instruction is unclear or impossible, ask the editor in the same intake message, never mid-run.

If the editor skips a Part A choice, use the default and write it in HANDOVER: 1080p, not nested, not a Viewz project. Part B is never defaulted: ask again until the editor answers ("none" counts). Everything else you detect yourself: fps, number of angles, drop-frame timecode, vertical clips, language. Do not ask about those.

Right after the intake:
- `aa_backup.py "PROJ" start`.
- **Proxies (check + tell, never make):** `aa_gates.py proxies "PROJ"`. Paste its block to the editor now (which clips, why, and the Create Proxies steps). Claude never encodes proxies.
- **Footage pre-flight:** `aa_preflight.py "PROJ"` (VFR phone clips, corrupt / truncated files, no / low / clipped audio, frame-rate and resolution mismatches). Tell the editor every HIGH item NOW in one short list (with the exact fix it prints), not hours later.
- **Offline media:** if the folder has a .prproj with offline clips, in Premiere `AA.offlineList("PROJ/_axis/offline.tsv")`, then `aa_relink.py "PROJ"`, then `$.evalFile("PROJ/_axis/relink.jsx"); AA.relink()`; report what is still missing.
- `aa_fonts.py "PROJ"`. If a font needs fixing, tell the editor now, while the GPU phases run, so it is fixed before Phase 3.
- `aa_sop.py extract "PROJ"`. Read `_axis/sop.txt` and write `_axis/banned.json`: `{"banned": [{"pattern": "pounds?", "why": "USD only"}], "checks": ["..."]}`. An SOP overrides the reference and the house rules. Its checks join every QC checklist.
- Project names: `<Name>` = the project folder name (no spaces).
  - If the folder already holds a `.prproj` or `.aep`, use the newest one, and every pass Saves As the next `_V`.
  - Otherwise you create `PROJ\<Name>_V1.prproj` and `PROJ\AE\<Name>_V1.aep` yourself in Phase 2.

## Phase 1: A-roll cut (GPU, Premiere and AE closed)
0. **Gate:** `aa_gates.py check "PROJ" instructions` must pass. If it fails, ask intake Part B now (client instructions + reference, + Shoot notes on Viewz) and wait. Never start the cut without the editor's answer.
1. Close the apps yourself:
   - `python "S\aa_apps.py" status`.
   - AE running: from Premiere, run `AA.ae('$.evalFile("S/aa_ae.jsx"); AX.quit();')`. If Premiere is closed, use `aa_apps.py ae-quit`.
   - Premiere running: via the bridge, `AA.quit()`, then `aa_apps.py wait-exit premiere`.
   - If an app won't exit within 30 s: `aa_apps.py close <app>` (the window X). Still open = a dialog or a long save: `aa_apps.py dialogs`, then STUCK line to the editor (never force-close).
   - Then `python "S\aa_env.py" --gpu-phase` must print READY. FIX lines tell you what is missing; install Python packages yourself.
2. `aa_probe.py`: read the summary and `_axis/project.json`.
   - **2 angles:** `roles.cam2` holds the second camera. **1 angle:** `cam2` is empty and the build is the regular single-camera one.
   - An external mic or enhanced-voice file goes in `roles.voice` (it becomes the live audio).
   - Fix the roles by hand if the guess is wrong, for example card-split files belonging to one camera.
   - Fill in `seq.width/height` (intake), `seq.fps`, `seq.nested`, `reference`, and `language` (`en`, `bn`, …, or `auto`).
   - `seq.fps`: the kit's fps if it states one (Mark = 25 from 60 fps cameras). Otherwise use the camera fps.
3. 2-cam, or any voice file: `aa_sync.py`. Every file needs `OK` (score ≥ 8) with a small fit error. If a file says NO MATCH, it is a different take or has no usable audio. Look before going on.
4. `aa_transcribe.py`: large-v3 on the GPU. Bengali also gets the bengaliAI dialect model for the text.
   Then **`aa_align.py "PROJ"`, always**: forced alignment puts every word edge on the audio (about 20 ms). Whisper's own times drift 100-300 ms, which is what clipped words and left silences. Non-English or a failed alignment marks the project unaligned and the cut pads a little wider; carry on.
5. `aa_cut.py`, then read `_axis/cut_review.txt` **and** the transcript (`_axis/transcripts/*.txt`) yourself. The script catches word-level fumbles. You catch what it can't:
   - the same idea said twice in different words (keep the best take, usually the last),
   - a sentence abandoned halfway,
   - pre-roll and post-roll chatter, production talk, and lines the kit says to cut.
   - Decide every FLAG.
   Write your decisions to `_axis/edits.json` (`drop` / `keep` ranges in source seconds) and re-run `aa_cut.py`. Repeat until the review reads clean.
6. **AUDIO-ACCURATE CUT: `aa_tighten.py "PROJ"`, then `aa_autofix.py "PROJ"`, always, in that order.** The transcript decides WHAT stays; the audio decides WHERE the cut goes. Editors' notes this fixes: "a lot of silence gaps, we want tight spacing", "words don't finish", "he is breathing", "the silence is too long".
   - `aa_tighten.py`: speech islands from the audio, breaths out, and every kept word protected on its aligned edges: 0.04 s before, 0.08 s after (0.12 s after s / t / th / f endings). Air left at a cut is about 0.12-0.16 s. Gaps under 0.08 s stay whole, and edges snap outward to the quietest 10 ms. It settles CONFLICTs itself. Do not loosen the pads: longer reads as dead air.
   - `aa_autofix.py`: CPU, seconds, no review. It loops check → fix until clean: cuts through speech (HOT IN/OUT), clipped or missing kept words, and pauses ≥ 0.25 s inside a clip or across a join. Whatever cannot be fixed stays on the safe side (a word is never removed to win a pause) and is listed in `_axis/autofix_report.txt`. Exit 1 with items left is normal; note them in HANDOVER and move on.
   - Before cutting: read the kit's `references/cut-lessons.md` (what this client's editor changed in earlier A-rolls) and cut that way.
   - Don't stop mid-cut to ask about cut points: the editor reviews the whole A-roll after the build (ground rule 24.2).
7. **Missing assets list (ground rule 24.6):** `aa_gates.py assets "PROJ"`, fill the ASK THE CLIENT table, paste it to the editor as `NEED YOU:`. Carry on with Phase 2 while they ask the client; the mockups wait for `--sent`.

**Sequence name = the video's title, never "Main"** (editor rule). After transcription: `aa_title.py find "PROJ"` - use the script's title if there is one, else write one from the transcript (<= 70 characters, the client's own words, no emojis), then `aa_title.py set "PROJ" "<Title>"`. Every sequence the kit makes is named from it (`<Title>`, `<Title> SYNC`, `<Title> Hook`).

## Phase 2: A-roll QC (GPU), then build in Premiere
1. `aa_qa.py` rebuilds the cut's audio exactly as the timeline will play it, re-transcribes it, and reports REPEAT / RESTART / FILLER / MISSING / CLIPPED / MUSH?. Each issue comes with a ready `edits.json` line. CLIPPED is checked on the aligned source word edges, so it is real. MUSH? is a hint only.
   - Fix real issues: edits.json → `aa_cut.py` → `aa_tighten.py` → `aa_autofix.py` → `aa_qa.py` (never skip tighten + autofix after a re-cut, or the cut loses its audio timing). Loop until it exits 0, or until only false positives remain; list those in HANDOVER. Stop after about 6 loops and report whatever is still left.
   - It also writes `_axis/cut_words.txt`: the final words on the **sequence clock**. Phases 3–5 time everything from it.
2. `aa_plan.py` writes `_axis/plan.jsx`.
3. While the GPU is still free: `aa_faces.py "PROJ"` writes the face-safe zones per camera. 2+ cameras: `aa_speakers.py "PROJ"` (who speaks each word), `aa_multicam.py "PROJ"` (type A / B, camera = person, angle plan, live vs muted audio, synced layout) and `aa_colormatch.py "PROJ"` (camera colour differences + suggested Lumetri values - REPORT ONLY, the editor grades).
4. Open the apps and make the projects yourself:
   - `aa_apps.py premiere "<newest .prproj>"`, or `aa_apps.py premiere` with no argument when there is none.
   - Then call `verify_premiere_connection`.
   - No project yet: `AA.newProject("PROJ/<Name>_V1.prproj")`. It creates the bins `_AXIS footage`, `_AE_GFX`, `_SFX`, `_MUSIC` and `_TRASH`.
   - Existing project: `AA.open(path)`, then `AA.saveAs(<next _V>)`.
   - **Proxies: never made by Claude** (ground rule 24.1). If `_axis/proxies_needed.md` lists clips, remind the editor once in the Phase 2 report.
   - AE: `AA.ae('$.evalFile("S/aa_ae.jsx"); AX.newProject("PROJ/AE/<Name>_V1.aep");')` from Premiere. The fallback is `aa_apps.py ae-new ...`.
   - Run the build through the Premiere MCP script tool (use `search_tools` to find the ExtendScript/eval tool). Each call starts with `$.evalFile("PROJ/_axis/plan.jsx"); $.evalFile("S/aa_build.jsx");`, followed by:
     - **2+ cameras (multicam):** instead of the V1/V2/V3 plan, after `aa_speakers.py` + `aa_multicam.py`: `$.evalFile("PROJ/_axis/multicam.jsx"); $.evalFile("S/aa_build.jsx"); AA.buildSynced("<Title> SYNC")`, then `AA.applyAngles("<Title>", 0, 80)` and the next ranges it prints until "all placed" (it then enables only the planned angle and live audio, keeps everything else off / muted). Then `AA.snapshot(...)` and `aa_multicam.py "PROJ" --qc <snapshot>` must show camera-on-speaker >= 95 % (type B), 0 shots under 3 s, 0 A-B-A, audio miss 0 / wrong 0. Look at `_axis/mc_stills/*.jpg` when the report says ASSUMED and fix roles in `project.json` "multicam" before building. Tested 2026-11-30 in real Premiere (3 cams + 2 lavs).
     - Single camera: the regular plan below.
     - `AA.setup()`
     - `AA.place(0, 60)`, `AA.place(60, 120)`, … until it says "all placed"
     - `AA.finish()`, which disables cam 2, mutes the camera audio when a voice file exists, scales to frame, and nests if asked
     - `AA.check()`, which must report 0 issues
   - One call at a time, using forward slashes in paths. Then `AA.save()`.
   - Version with `AA.saveAs("PROJ/<name>_V<n>.prproj")` before the build, never a file copy.
   - Result (2-cam):
     - V1 = cam 1 with every cut.
     - V2 = cam 2 switched in on cuts (enabled; about 30%, whole sentences; `aa_plan.py` prints the share).
     - V3 = cam 2 un-switched full copy, disabled.
   - Result (1-cam): V1 only.
   - Graphics go from **V4 up**. `AA.check()` also verifies that V2 is on and V3 is off.
   - Then:
     - `AA.crossfades(2)` puts 2-frame Constant Power fades on every butt cut of the live audio (no clicks).
     - `AA.snapshot("PROJ/_axis/snapshots/<seq>_built.tsv", "<seq>")`, then `aa_level.py "PROJ" <that snapshot>` and, in Premiere, `$.evalFile("PROJ/_axis/level.jsx"); ...; AA.level()`. Each voice source reaches the same loudness (−14 LUFS unless `kit.json` has `voice_lufs`). Run `aa_level.py` again with any clip inserted later, so testimonials match.
     - `AA.save()`.
     - `aa_diff.py ... --accept` on that snapshot.
     - `aa_sop.py scan "PROJ"` must report 0 hits. Spoken hits come with a ready `edits.json` line.
     - `aa_backup.py "PROJ" aroll`.
   - If crossfades report FAILED on the first project, check one cut by hand and fix the QE call before the next project.
   - Per-project angle rules (lines that must stay on cam 1, lines that should cut to cam 2) go in `project.json` → `"angles": {"share": 0.3, "front_only": [...], "side_cues": [...]}`. Then re-run `aa_plan.py`.

- **A-ROLL REVIEW STOP (ground rule 24.2):** after the build, `aa_gates.py aroll "PROJ" --claude "PROJ/_axis/snapshots/<seq>_built.tsv"`, end the Phase 2 report with a `NEED YOU:` line ("check the A-roll in `<seq>` and fix any cuts; tell me when done"), write HANDOVER (phase = "waiting for the editor's A-roll review") and STOP. You may finish the assets list and the cue planning meanwhile, nothing in AE or on the timeline. When the editor says done: `AA.snapshot(...)`, `aa_gates.py aroll "PROJ" --editor <snapshot>`, tell them the lessons in 3 lines, `aa_gates.py aroll "PROJ" --approved "<their words>"`, then `aa_diff.py --words` + `--accept` so every later timing uses THEIR cut.
- **Every project (Viewz or not):** run `aa_viewz.py scan "PROJ"` after Phase 2. If it finds income / results / trading / tax claims and the Viewz box is NOT ticked, write a **`NEED YOU:`** line asking whether this video needs the Viewz disclaimer (a missing disclaimer was a repeat November error). If it says TOO LONG, keep one short sentence of the spoken disclaimer.
- **Viewz project:** now run `aa_viewz.py scan "PROJ"` (say its disclaimer WARNING, line and hook end in chat; if the hook end is unknown, find the end of the setup line and set `project.json` → `"hook_end"`) and `aa_viewz.py zooms "PROJ"`, and paste the zoom block into the Phase 2 report exactly as printed, with the cut length and framing lines from `aa_viewz.py check`.

## Scene mockups (the one stop: before any hook or animation is built)
Nothing goes into After Effects until the editor has approved these. **Gates first:** `aa_gates.py check "PROJ" aroll` and `aa_gates.py check "PROJ" assets` must both pass (ground rule 24).
**Mock up the WHOLE video** (hook and every body scene) in this one stop, so the editor sees the full plan; then only the hook is built until the editor has tweaked it (Phase 3).
0. **Client scene library first:** `aa_library.py list "PROJ"` - looks this client already APPROVED (roadmap, disclaimer, title card...). Start those scenes from the approved comp (`AX.importFromLibrary(<aep>)`), new content, motion still varied.
1. Plan every scene, hook and body, in `_axis/cues.json` from `cut_words.txt`: `{id, start (sequence s), end, line, idea, visual, recipe, variant, ref, asset, device, entrance, camera, layout, text, kind: "full"|"overlay"}`. A cue may start anywhere on its word, but a start or end within ~15 frames of an A-roll cut goes EXACTLY on that cut. Scenes open after the host's first shot: never at frame 1.
   - Only important lines and eyes-down moments. Front-load the first 3 minutes.
   - **Coverage (ground rule 24.4):** `kind: "full"` cues = 30 % of the runtime, `kind: "overlay"` (on the A-roll) = 10 %. `aa_gates.py coverage "PROJ"` must exit 0 (a client guide / kit.json `"coverage"` can set other numbers).
   - Each visual is practical and literal. Pitch 2–3 hook concepts to yourself and keep the strongest.
   - `aa_variety.py "PROJ"` must report 0 issues.
   - Viewz project: plan the hook disclaimer (and CTA disclaimer if needed), the roadmaps (proper title, `"blur": "mosaic"`) and music changes per section (ground rule 21); `aa_viewz.py check "PROJ"` must say OK.
2. Get the real assets the scenes need:
   - Official brand kit first (WebSearch), then `aa_assets.py logo "PROJ" "HubSpot"`.
   - Photos and screenshots: `aa_assets.py fetch "PROJ" <url> --name x --source "why it is legitimate"`. It rejects web pages and Cloudflare screens and logs every origin.
   - Anything you can't source legitimately: leave a labelled placeholder in the mockup and ask, never fake it.
3. Write one mockup per cue in `_axis/mockups/scenes/<id>.html` following `references/design-rules.md` (true centring, equal box padding, 8 px grid, safe area): a single still design laid out in a 1920×1080 space, the scene's fully built moment, using `var(--c-<colour-name>)` and `var(--font-1)` / `var(--font-2)` from `kit.json`. No scripts and no animation: just a mockup, nothing else. Overlay cues sit on the real host frame, so placement can be judged.
4. `aa_mockups.py "PROJ" --open` builds `_axis/mockups/index.html`, where the editor marks each scene Approve or Change with a note and copies the notes back.
5. **STOP.** Write HANDOVER (phase = "mockups, waiting for approval"), give the editor the page path, and wait. Revise the changed scenes and re-run until every scene is approved. This is the only APPROVAL stop; the other stops are the ground rule 24 gates (assets sent, A-roll reviewed, hook tweaked).

## Phase 3: Hook (top priority)
1. Study the reference if there is one:
   - Extract a frame every 2 s from its first 60 s with ffmpeg into `_axis/ref/` and look at the frames.
   - Note the pacing, text style, colour, transitions and density.
   - The kit's brand still wins on colour and fonts.
2. Read the first ~60 s of `cut_words.txt`.
   - If the opening is weak, pick the strongest line(s) for a cold open. Put them in `cut.json` → `"hook"` (source in/out), then re-run `aa_autofix.py`, `aa_qa.py` and `aa_plan.py`.
   - Rebuild into a new sequence name (`seq.name` → `<Title> V2`) while the timeline is still bare.
3. Build the hook scenes exactly as approved in the mockups. This is the most creative, highest-impact animation in the video: fast, tight, practical, and on the words.
4. Build it in After Effects:
   - Invoke **`ae-smooth-animation`** first (ground rule 2), plus any other installed `ae-*` motion skills that fit the concept.
   - Use the kit's AE engine/tools if there is one. Otherwise use ExtendScript wrapped in `AX.run`.
   - Run the hard still checks (below) before showing anything, and the TIMING GATE (ground rule 25) = TIMING OK. **No renders.**
   - Then `AX.close()`, `AA.importComps(...)` one batch at a time, `AA.offline()` = 0, and place the comps from V4 up; a comp that starts or ends near a cut sits exactly on it.
   - Run the hard timeline checks (below), add the hook's SFX, then `AA.save()`.
5. **HOOK TWEAK STOP (ground rule 24.5).** In AE: `AX.styleDump([<every hook comp>], "PROJ/_axis/hook_style/claude.json")`, `AA.snapshot(...)` the timeline. Tell the editor: "Hook is built in `<seq>` - tweak its graphics / animation (in AE or Premiere) the way you want the whole video, tell me when done." HANDOVER phase = "waiting for the editor's hook tweaks", STOP.
6. When the editor says done: `AX.styleDump([same comps], "PROJ/_axis/hook_style/editor.json")`, `aa_gates.py hookstyle "PROJ" <claude.json> <editor.json>`, plus `AA.snapshot` + `aa_diff.py` for their Premiere changes. Read `_axis/hook_style.md` and say the rules you will apply in 3-6 lines. Then Phase 4.

## Phase 4: Body animations
0. `aa_gates.py check "PROJ" hookstyle` must pass. Every rule in `_axis/hook_style.md` (sizes, durations, easing, fonts, colours, positions the editor changed) is applied to every body comp; the editor's tweaked hook comps are the style reference.
1. Use the approved scenes in `_axis/cues.json` and their mockups. If a scene has to change while building, say so in the phase report.
2. Build in AE in batches of about 8–12 comps, following `ae-smooth-animation` on every key.
   - Prove **one** scene first (stills at each beat, `AX.designCheck` = DESIGN OK, `aa_timing.py` = TIMING OK), then build the batch.
   - Run the hard still checks, and check motion, overlaps and text on the word. **No renders.**
3. Keep the `.aep` lean: one small `.aep` per group, `AX.prune` superseded comps, and give a comp a new name when its length changes (Dynamic Link caches the old one).
   - `AX.close()` before every Premiere import, then `AA.importComps`, then `AA.offline()` = 0.
   - Place from V4 up, run the hard timeline checks, then `AA.saveAs` a new `_V` after each batch.
4. End of Phase 4: `AA.snapshot` -> `aa_gates.py coverage "PROJ" --snapshot <tsv>` (10 % / 30 %) and `aa_gates.py weight "PROJ"`; fix what they flag.

## Hard graphics checks (every batch; a fail is fixed before moving on)
- **TIMING GATE, every comp, before anyone sees it (hard rule 25):** `AX.timingDump` + `aa_timing.py` = TIMING OK on the editor's LIVE timeline words. smoothCheck / textKeyCheck / designCheck never look at timing - a comp can pass all three and still be AI slop.
- **Performance gate, in AE, every comp:** `AX.perfCheck(comp, {seqW, seqH})` = `PERF ok` or every HEAVY line fixed the zero-quality-change way (ground rule 22).
- **ANIMATION QC gate, in AE, every comp (hard rule 26):** `AX.motionCheck(comp, {kind, noShadow})` = MOTION OK, then `AX.motionFrames(comp, "PROJ/_axis/qc/motion")` + `aa_motion_strip.py "PROJ"`, and look at every strip.
- **Design gate, in AE, every comp:** `AX.designCheck(comp)` = DESIGN OK (ground rule 20), `AX.smoothCheck(comp)` = motion ok and `AX.textKeyCheck(comp)` = text ok (ground rule 15), then after the batch `AX.fingerprints(...)` + `aa_variety.py "PROJ" --built ...` = 0 issues (ground rule 16).
- **Stills, before importing:** in AE, `AX.qcFrames(comp, "PROJ/_axis/qc/stills")` for each comp (keep the project open until the PNGs exist), then `aa_still_check.py "PROJ" "PROJ/_axis/qc/stills"`. It fails an empty first frame and overlays over the host's face (needs `faces.json`).
- **Timeline, after placing:** `AA.snapCuts({frames: 15})`, then `AA.gfxCheck()`. Graphics do NOT have to start on a cut, but one that starts or ends a few frames off a cut (editor's example: an adjustment layer starting 3 frames after the cut into the next clip) reads as a cut error, so it goes exactly onto the cut. `AA.gfxCheck` fails every such NEAR-MISS CUT within 15 frames, on every track above V1 (graphics, adjustment layers, B-roll). `AA.gfxCheck` fails a video that opens on a graphic and any host flash under 10 frames between graphics. Read anything marked NEEDS A LOOK. Also run `AA.snapCuts` after `AA.follow`.

## Phase 5: SFX and final QC
1. SFX:
   - The library is the kit's SFX folder. If there is none, ask the editor once for a folder and save it as `sfx_dir` in `%USERPROFILE%\.claude\action-axis.json`.
   - **SFX picked by ear, by the client's rules:** `aa_sfx.py "PROJ" "<sfx folder>"` (earshot ranks the library per sound type; the client's SFX line wins - e.g. Luke = UI ticks only, Markets XYZ = soft clicks, Kieran / Mark = pen / marker on paper, Ant = Shopify ding on revenue; never pops, never Deep_Mini_Whoosh_2), then in Premiere `$.evalFile("PROJ/_axis/sfx.jsx"); AA.placeAudio()` and `AA.sfxCheck()`.
   - **Music:** only where the kit says - except Viewz projects (music through the whole video, a new track at almost every talking point). `aa_music.py "PROJ" "<music folder>"` picks tracks by ear for the client's mood (viewz_rules.music / kit.json "music"), one per section, **measures each track and sets it 18 dB under the voice** (ground rule 24.7; never a fixed gain on a loud master) with 1.5 s fades, then `$.evalFile("PROJ/_axis/music.jsx"); AA.placeAudio()`. Export QC checks music vs voice.
2. Viewz project: `AA.viewzCheck({hookEnd, cta})` must say VIEWZ TIMELINE OK, then paste `aa_viewz.py zooms "PROJ"` into the final report.
   Timeline QC: `AA.qc()` (same evalFile prefix) checks for flash clips, V1 gaps, offline media and stray disabled clips, and `AA.gfxCheck()` repeats the hard checks now that editing is done. `aa_sop.py scan "PROJ"` must still be clean. Fix everything they find.
3. Frame QC without rendering (ground rule 1):
   - `AA.offline()` must report 0.
   - Grab stills from the Premiere timeline at every graphic's first frame, its last frame, and 2 frames after it ends. Look for an empty first frame, a host flash between graphics, overlaps, and anything over the face.
   - The rendered file is checked in Phase 6, after everything else is done.
   - Fix real issues and re-check until clean, or until each remaining item is explained.
3b. **Viewz project: the Editing SOP gate (every checkbox).** `aa_viewz_sop.py make "PROJ"` writes `_axis/qc/viewz_sop.md` with all 35 boxes of the Viewz Editing SOP checklist (`references/viewz-editing-sop.md`), auto-filling what a script can measure (disclaimer, roadmap, spoken CTAs on screen, editor notes left in the cut, length, live-format n/a). Go through **every other box yourself** and write the proof (still path, timecode list, script result). Fix every fail that is Claude's (graphics, B-roll, photos, music, CTAs, branding); cut / audio / grade / render / length problems are marked `[E]` and reported to the editor, never fixed (ground rule 19); what only the client or editor can supply is `[?] NEED YOU:`. Then `aa_viewz_sop.py verify "PROJ"` **must print PASS before the Phase 5 report** - quote its EDITOR and NEED YOU lines in the report.
3c. **Twin graphics tracks + light project (ground rule 24.8-24.9), after every other Phase 5 check:**
   - In AE, per .aep: `AX.prerenderInfo([<every comp on the timeline from this aep>], "PROJ/_axis/prerender_info_<aep>.json")` (save first). Close Premiere and AE (`AA.quit`, `AX.quit`).
   - `aa_prerender.py render "PROJ" "PROJ/_axis/prerender_info_*.json"` (one path per file; Premiere closed; full = ProRes 422 LT, overlay = ProRes 4444 alpha; long: run in the background) -> `aa_prerender.py jsx "PROJ"`.
   - Open Premiere, `$.evalFile("PROJ/_axis/prerender.jsx"); $.evalFile("S/aa_build.jsx"); AA.prerenderTracks()`, then `AA.prerenderCheck()` = TWIN TRACKS OK, `AA.save()`, `aa_prerender.py done "PROJ"`.
   - `aa_gates.py weight "PROJ"` = 0 HEAVY. Tell the editor: "Graphics play from the pre-rendered tracks (V<n>+). The Dynamic Link copies are underneath, disabled - enable one and Edit Original to change it in AE, then ask me to re-render it."
4. Final HANDOVER and a short report to the editor:
   - what was built, by sequence and track
   - what was left or judged a false positive
   - which defaults were used
   - where the files are
5. Go on to Phase 6.

## Phase 6: Export QC of the rendered file (last step; cuts and audio are REPORT ONLY)
Runs once, after every phase is done and the Phase 5 report is out. Ground rule 1 still stands: Claude never renders.
1. Ask the editor to export the final sequence (named after the video title) with their usual settings (Viewz projects: the installed preset "Viewz H.264 1080p 25-30 Mbps" + tick Use Maximum Render Quality) and send the file path. Unattended: set HANDOVER phase = "waiting for the export for QC" and stop here. Do not render it yourself.
2. Close Premiere and AE yourself, the same way as Phase 1 step 1 (the QC refuses to run while they are open).
3. `python "S\aa_video_qc.py" "<export>" --out "PROJ\_axis\qc\export"` (about 45 s per 9 min on the GPU). It writes `report.txt`, `report.html` and `stills\`, with every issue tagged `editor` or `graphics`.
4. Open every HIGH and MED still or waveform yourself. It is a detector, not a verdict: drop false positives, and say why for each one.
5. **`editor` issues: never fix them, never touch the timeline for them.** That is every cut, silence, pause and audio issue (jump cuts, speaker flashes, chopped words, restarts, double takes, pauses, dropouts, clicks, level or room-tone jumps, loudness, music balance) plus frozen/duplicate frames, colour jumps and export settings. Claude makes mistakes there, so the editor fixes them by hand. No `edits.json`, `aa_cut`, `aa_tighten`, `aa_autofix`, ripple, trim, gain or crossfade for them. List them only.
6. `graphics` issues are Claude's own work: a graphic or A-roll flash 1-4 frames off a cut, a graphic over the face or head, an empty first frame, a video that opens on a graphic. Fix them in the AE comp or on the graphics tracks only (`AA.snapCuts`, move or resize the overlay, never the A-roll), save the next `_V`, and list each change. The editor re-exports; run step 3 again if they send the new file.
7. Report in chat and in `PROJ\_axis\reports\export_qc.md`:
   - the totals and the path to `report.html`
   - **For the editor (not touched):** each confirmed issue in time order as `timecode, type, what is wrong, still path`, grouped by type
   - **Graphics fixed by Claude:** what changed, by comp and track
   - **False positives dropped:** what, and why
   - `aa_checklist.py "PROJ" export`, filled in
   - Viewz project: `aa_viewz_sop.py make "PROJ" --export "<export>"` (measures 1080p + bitrate, -14 LUFS / -1 dB peaks, intro vs body loudness), fill the 4 export boxes from the QC, then `aa_viewz_sop.py verify "PROJ" --stage export` = PASS

## Opening Premiere and the MCP bridge (always yourself)
Never ask the editor to open Premiere, a project or the MCP panel.
- `aa_apps.py premiere ["<newest .prproj>"]`: ALWAYS starts Premiere EMPTY (a project on the command line can open behind a dialog before the bridge loads), clears known-safe startup dialogs (Crash Repair -> Continue), waits until the bridge heartbeat says started AND Premiere's scripting answered, then prints `MCP bridge is UP` and the `AA.open(path)` to run. Exit code 2 = STUCK: tell the editor at once (it prints the dialog text / screenshot and the fix: Window > Extensions > MCP Bridge once).
- Then `verify_premiere_connection`, then `AA.open(path)` or `AA.newProject(path)`.
- If Premiere is already open: `aa_apps.py wait-bridge`, then `AA.open(path)`.

## When the A-roll changes after graphics exist (insert, removal, trim)
1. Have a snapshot from before the change, take one after (`AA.snapshot`), and run `aa_follow.py "PROJ" <before.tsv> <after.tsv>`. Read `_axis/follow_review.txt`.
2. Apply in chunks: `$.evalFile("PROJ/_axis/follow.jsx"); $.evalFile("S/aa_build.jsx"); AA.follow(0, 60)` until it says "all moved". Graphics, SFX, music and the other camera shift by the footage under them, and clips the editor already moved are left alone.
3. Then `AA.snapshot`, `aa_diff.py --accept`, and `aa_diff.py --words` so `cut_words` matches the new timeline.

## Before Phase 3, Phase 4 and every later pass
1. Run `AA.snapshot(...)` and `aa_diff.py`. If the editor changed anything, keep it, and run `aa_diff.py --words` before timing new graphics.
2. Run `AA.offline()`. If it reports anything: `AA.trashOffline()`, re-import those comps, re-place them, and check again (0 offline).
3. `aa_fonts.py` must pass.
4. Overlays are placed inside the zones in `faces.json`.

## Revisions (client notes)
1. `aa_backup.py "PROJ" rev<N>_before`.
2. `aa_notes.py "PROJ" "<notes.pdf>"`. Read `notes.txt` **and look at every page image** (Frame.io drawings live only there).
   - Notes left in Premiere with the **QC Review** panel need no copy-paste: `aa_review_notes.py "PROJ" --open-only` lists them with timecodes.
3. Snapshot and diff, then apply **exactly** what each note asks and nothing more. Tick each note off in `notes.txt`. **Cut / pause / audio-edit notes are the editor's** (ground rule 24.3): list them with timecodes for the editor, never re-cut. After AE changes, re-render those comps and re-run `AA.prerenderTracks()` (ground rule 24.8).
   - Then `AA.snapshot` the result and `aa_changes.py "PROJ" <before.tsv> <after.tsv> --notes notes.txt` writes the **what-changed sheet** (before / after stills of every changed spot, matched to the notes) - give the editor its path.
   - Scenes the client approved without notes: `AX.saveToLibrary([...], "<library>/<entry>.aep")` + `aa_library.py add` so the next video starts from them.
4. Every note that is a lasting preference becomes a kit rule: `aa_kit_note.py "<kit>" --rule "..." --quote "<client words>" --video "<title>" --zip`.
5. Then send the new kit zip to the other editors.

## HANDOVER.md (keep it current: it is how a new session resumes)
Update `PROJ\_axis\HANDOVER.md` at the end of every phase and before any long step:
- current phase and next step
- intake answers and defaults
- kit used
- project and sequence names and the latest `_V` file
- track layout
- open issues
- anything the editor said that changes the rules

Never write client secrets into it.

## When something breaks
- Script error: read it, fix the cause (missing package, bad role, path), and re-run. Do not hand-edit around a broken step silently.
- Premiere or AE hangs or crashes while the editor is watching: **stop and tell them.** Unattended or overnight: note it in HANDOVER, skip that item, and continue with the rest.
- Never run a GPU script while Premiere or AE is open.
