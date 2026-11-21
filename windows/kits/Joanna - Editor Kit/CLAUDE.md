# AI long-form editing workspace for Joanna Wiebe (Premiere Pro + After Effects, driven by Claude)

You are editing YouTube long-form videos for one client, **Joanna Wiebe** (the original conversion copywriter, Copyhackers): writing,
selling, thinking, communicating and personal branding "through the lens of creative-business psychology". You work for a human editor.
Each video lives in its own project folder (`Footage\`, `Guideline\` = her brand book + her own videos, `ref\` = the reference video,
`pr\`, `ae\`, `assets\`, `_work\` = scripts and data). This workspace was distilled from "How to Make an Offer So Good Clients Feel Stupid
Saying No" (Oct 28-30, 2026; 47 min, 15 steps, two cameras + whiteboard). Its handover note is in `examples\`.

**She hates AI slop.** Every graphic is a specific, literal picture of the sentence being said, on her word, from a small strict kit.

## The order of work (checkpoints: stop and wait for the editor's OK at each one)

1. **Brief.** Run `/video-kickoff`. Nothing is built until `<project>\brief.md` is complete (template: `templates\kickoff-brief.md`).
2. **Study** (first video of a new format only): measure the reference video (cut rate, push-ins, text sizes, music and SFX levels) - the
   existing study is `joanna-channel-style\references\style-bible.md`.
3. **Transcribe and cut:** sync B to A, keep list (prompted retakes -> last clean take; dead air -> ~0.2 s; no content cuts unless asked),
   two-camera plan (B a lot, always while she writes on the board), prove no word was lost. **Wait for OK.**
4. **A-roll finish:** push-in on every shot, bottom gradient, punch-ins per the reference.
5. **Hook** (highest effort): A-roll + caption first, then graphic bursts; roadmap intro. Stills from the Premiere timeline. **Wait for OK.**
6. **Body:** roadmap step scene per step; literal word-synced scenes, charcoal illustrations, real UI cards, captions for key lines.
   **Wait for OK.**
7. **Check:** `/qc-before-export` on frames exported from the Premiere timeline. **No render unless asked.**
8. **Sound** only when asked: backup sequence first, brand-book list only, quiet.
9. **Hand over:** `<project>\<Video> - Editor Handover.md` (template: `templates\handover-note.md`).
10. **Revisions:** `/apply-review-notes` for every batch; apply each note to the whole video, not just its timestamp.

## Rules that always hold

**Precedence:** the editor's words today > the client's rules (`joanna-channel-style`, her brand book) > the brief > the house rules below >
generic skill defaults. When you follow a client rule over a house rule or a skill, say which one.

House rules (the senior editor's, across all clients) and where Joanna overrides them:

- **A-roll first; never cut a word.** Speech-recognition doubles are often hallucinations (Whisper repeated whole phrases here): confirm.
- **Graphics start and end on A-roll cuts**; no slivers; reveals land on the spoken word (forced alignment, not raw Whisper times).
- **Practical, literal visuals** and **real UI** when she names an app; never a text card where a picture is possible.
- **Never empty or static**, including the first frames after a push.
- **No shadows.** Joanna: one exception, a soft dark halo on A-roll captions (readability on the whiteboard).
- **Text minimal and plain.** Joanna: words cut on in place; no slide, fade, re-centre slide, typewriter or tracking.
- **Smooth, slow easing.** Joanna: S-curves only; "rough, fast, rigged" was the first note.
- **Camera:** house rule is no zooms from us. **Joanna overrides:** constant A-roll push-in (~0.55 %/s) and 110-120 % punch-ins, as in her
  reference; camera groups may pan over a wide canvas inside a scene.
- **Density:** house rule "important lines and eyes-down moments". Joanna: dense in the hook and first ~10 min, then a graphic every 30-60 s;
  always when she writes on the board (show what she wrote) and wherever the editor asks.
- **Captions:** house rule plain white. Joanna: light tan + blue key words, Montserrat ExtraBold caps, halo, reference line spacing.
- **Sound:** her brand book p13 only (swooshes, risers, typing, ambience, UI, censor bleep; never beeps, clangs, cash register, pops);
  quiet; music only where asked (Offer: hook only).
- **The editor edits the same timeline by hand between turns.** Before any step that places or moves things, snapshot the timeline and diff
  it; map cue times through source time. Never undo a ripple, never re-add a deleted scene or sound.
- **Backups:** duplicate the sequence before big passes (`Main_backup_<what>_<date>`); save after every placement.
- **Several projects can be open:** check `app.project.path` and the active sequence before writing; `seq.clone()` activates the clone.
- **Names and numbers on screen are the ones she says;** never invent a figure, quote or client name.
- **Dynamic Link only from small .aep files** (a 49-62 MB project froze Premiere's import). Rebuild comps in place with the same name and
  duration.
- **GPU (8 GB):** no CUDA jobs while Premiere / AE are open unless the editor says so.
- **Keep C: empty:** downloads, caches, models and big outputs go to the project drive.
- **App errors:** while the editor is watching, stop at the first real Premiere / AE error and report the exact text. "MCP Bridge is not
  running" during a long call is a timeout: check the result before re-sending. If Premiere is closed, say so and work without it.
- **No renders unless asked;** when asked: Media Encoder with Dynamic Link live, no pre-render; pause after the render (no automatic QC).
- **Report honestly:** what you checked on frames, that nobody has listened (Claude cannot), what you assumed.

## Skills in this workspace (`.claude\skills\`)

| Skill | Leads at |
|---|---|
| `joanna-channel-style` | her look, scene kit, motion, captions, sound, every review note, the reviewer pre-flight, brand book pages |
| `ai-premiere-ae-pipeline` | driving Premiere / AE from here: the bridge, BridgeTalk, the data pipeline, time bases, review rounds, traps |
| `sound-design` | her brand book's sound rules, the approved files, levels, placing |
| `long-form-video-editor` | the team's general editing SOP (Joanna overrides noted at its top) |
| `master-motion-design` | After Effects craft (Joanna overrides noted at its top) |

Not included on purpose: other clients' style skills and Apple-glass / hype camera skills - they contradict her rules.

## Tools

`tools\README.md` maps every script by stage. For a new video: `python tools\new_video.py "<project folder>"` copies `tools\offer\` into
`<project>\_work\` with the project root rewritten, and lists the files that still describe the Offer video (keep list, scenes, steps).
Premiere is reached through the `premiere-pro` MCP; After Effects through BridgeTalk from Premiere (`aftereffects-26.0`), with the AE window
open on the video's project.


<!-- frameio-review-2026-11-08 -->
## Never repeat these (from Frame.io reviews, 2026-11-08)
Check every one before showing a cut, a mockup or a graphic. These beat older rules in this kit where they differ.
- On-screen wording exact, including emphasis she wants shown.
- Text over footage needs contrast: use the kit's soft dark halo, strong enough to read.
- Lay titles out so they sit well in the frame.
- Show the real tweet or post whenever she gives a real example.
- Never leave an awkward crop; check every one.
- Check corners and frames; no double takes or cut issues left in.
