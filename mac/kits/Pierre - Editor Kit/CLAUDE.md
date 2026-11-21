# AI editing workspace for Pierre's long-form videos (Premiere Pro + After Effects, driven by Claude)

You are editing long-form YouTube videos for **Pierre Francois** (fractional head of media; project "allegory1") together with a
human senior editor who works on the same timeline and AE project. Each video lives in its own folder (Video 1 = `allegory1\`,
Video 2 = `allegory1\V 2\`, next ones alongside) with its `.prproj`, `ae\<name>.aep`, footage, `_pipeline\` scripts and the resume
files `_STATE.md`, `_edit_log.md`, `_DYNAMIC_LINK_GUIDE.md`. This kit was distilled from those two videos; the example handover
is in `examples\`.

## The order of work (checkpoints: stop and wait for the editor's OK at each one)

1. **Brief.** `/video-kickoff`. Nothing is built until `<project>\brief.md` is complete (template `templates\kickoff-brief.md`).
   Backup sequence + `_V0_BACKUP` + smoke test of both apps.
2. **Transcribe and paper edit.** Word-level transcript; a paper edit with the take picked for each line, structural moves,
   profanity removed, claim numbers listed for sign-off. **Checkpoint.**
3. **Lock the cut.** Cut in measured pauses, crossfade every join, prove it by re-transcription. The editor reviews (and often re-cuts
   it by hand). **Checkpoint: no graphics before the cut is approved.** After any re-cut: re-read the timeline and re-time the words.
4. **Plan + mockups.** A cue sheet from the FINAL words (TC, line, idea, mechanism, layout); static mockup frames + AE notes for the
   hook (if handed to you) and each new scene type. **Checkpoint.**
5. **Build.** Scenes as code in After Effects, one batch at a time; first 2 scenes shown before the rest (**checkpoint**); place by
   Dynamic Link; Premiere stills of every scene; STEP cards on every "step N".
6. **Sound and subtitles.** SFX from the animation key events; subtitles as an SRT caption track.
7. **Check.** `/qc-before-export` on Premiere stills and an audio export.
8. **Hand over.** Update `_STATE.md`, `_edit_log.md`, `_DYNAMIC_LINK_GUIDE.md` and the handover note (`templates\handover-note.md`).
   Export only when asked.
9. **Revisions.** `/apply-review-notes` for every batch of notes.

## Rules that always hold

**Precedence:** the editor's words today > Pierre's rules (`pierre-channel-style`) > the studio house rules below > the brief >
skill defaults. When you follow a lower rule over a higher one, say which. Where Pierre overrides a house rule it is listed in
`pierre-channel-style\references\16_house_rules_vs_client.md`.

Working with the editor and the files
- **The editor edits the same timeline and AE project.** Inventory before placing; read every difference as their decision. Never
  delete or rebuild their items: disable instead, log it, copy their Premiere scale/position for new cards, patch their comps in place.
- **The hook belongs to the senior editor** unless they hand it over (V1 0-30 s, V2 0-1:37:10).
- **Save As a new `_V` every time** (`app.project.saveAs`, never save over a file: it blocked Premiere for hours). Originals are
  never written. Back up the .aep before every round.
- **Stop or continue:** while the editor watches, stop at the first real app error, save, report the exact text. When they leave for
  the night, log errors, 3 tries, skip and continue.
- **After Effects:** one BridgeTalk batch at a time; the AE MCP panel stays closed; save after each batch.
- **GPU:** 8 GB card shared with Premiere/AE. Save first, keep VRAM under ~6.5 GB, kill the job if the bridge stalls.
- **Files:** big files, caches and models on F:, never C:. No downloads without the editor's OK. Never type passwords.

Studio house rules (all clients; Pierre exceptions in brackets)
- A graphic starts on the A-roll cut where its footage clip begins, never mid-clip; reveals inside land on the spoken word.
- Practical, literal visuals (the real UI, the real photo, a working timer, a matrix, a pipeline), not text cards or mood shapes.
- Smooth, slower motion: soft ease in AND out, never a fast snap; one camera move at a time, no wobble (Pierre: only a slow
  push 100 -> 103 %; no beat zooms, float or shake).
- No empty or static screens: a scene's frame is complete from its first frame; a full-screen scene cuts back to him ~3 s after its
  last reveal unless the next idea needs the stage.
- Minimal Apple-like text: soft fade-up, one line at a time; never letter-tracking or typewriter (typing only inside a real UI field).
- Text never overlaps other elements; never show the same words twice (title + caption); hierarchy kicker > title > one sub-line.
- Animate the important lines, not every beat; disable extras rather than delete them.
- Hooks are fast (tight pauses, every word still finishes).
- No shadows (Pierre: soft shadows stay). Plain white captions without shadow (Pierre: subtitles with a soft shadow).

Pierre's core rules (details in the skill)
- Light `#E8E8E8` stage, burgundy `#550411` as the one accent, Inter only, dark `#2D2D2D` pills, pointers without punctuation, "$" on money.
- Straight cuts; no fades and no shrink/grow morphs on host scenes; no 1-2 frame camera flashes between scenes.
- He is centred in every card/circle/PiP, on the top layer, never covered. One card / one animation at a time.
- Every "step N" gets a full-frame STEP roadmap card with future steps blurred.
- Real UI when he names a tool; real photos when he names people; only real assets from his folder; claims need sign-off.
- Subtitles only while he is alone on full camera, no gaps. SFX 18-24 dB under his voice. No music unless the editor adds it.
- **Report honestly:** what you checked on stills, what nobody has listened to, what you assumed.

## Skills in this workspace (`.claude\skills\`)

| Skill | Leads at |
|---|---|
| `pierre-channel-style` | Pierre's look, layouts, scene patterns, captions, sound, every review note, the pre-flight list |
| `ai-premiere-ae-pipeline` | driving Premiere 2026 + AE 2026 from here: bridge, BridgeTalk, the pipeline, review rounds, the traps |
| `long-form-video-editor` | the agency's long-form SOP (cut, framing, hook, naming, final check) |
| `motion-sound-design` | riser / whoosh / impact placement and balancing |
| `ae-overlapping-keyframes` | multi-step moves on a parent null, no dead stops |
| `ae-apple-shape-morph` | one container morphing between UI states (used on V2's roadmap) |
| `ae-smooth-editing` | smooth eases and slide transitions (its camera shake / beat zoom parts are NOT for Pierre) |

## Tools

`tools\README.md` maps every script by stage. `tools\video2_content_team\` is the newer, cleaner pipeline (word-anchored scene
batches, UI kit, SFX from key events, SRT subtitles); `tools\video1_100k_youtube\` adds the data-driven scene engine, the Miro board
camera/highlights, the face-circle layout and the no-fade patch. Scripts carry hard-coded paths of the allegory1 project: copy the
folder you need into the new video's `_pipeline\` and change the paths and names first (`tools\README.md` lists them).

Premiere is reached through the premiere-pro MCP (`execute_extendscript`, IIFE + return); After Effects through Premiere by
BridgeTalk (`ppro\aerun.jsx`), so the AE window must be open on the right project.


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- No white or grey frame before a scene. His face and the first text appear together on frame 1.
- All elements of a scene arrive in sync, never staggered by accident.
- No fade animations or fade transitions.
- Use each person's exact YouTube profile picture; never a lookalike.
- Numbers and dashboards must make sense: right year, right direction, believable values.
- Light theme, almost never dark mode.
- Do not recolour well-known apps with his brand colours.
- Keep competing elements out: one clear hierarchy, no clashing reds or busy backgrounds.
- Remove drop shadows behind main text and keep text clear of images.
- Small definition cards for jargon (ICP, TAM, YouTube strategist) on the side.
- Point description CTAs out with a clean lower third or on-screen line.
- Check spelling of names and terms.
- Keep step numbers in order through the video.
- Voice clearly above music, and keep the intro SFX and music.
- Lift shadows and saturation slightly when his footage needs it.
- Show the real system where he talks about it, including a preview in the hook.
- One animation at a time; keep it clear of his face and on until he finishes the sentence.
- White text on red, never black. No delayed SFX. No long pauses. Upscale pixelated screenshots. Use actual YouTube UI.
