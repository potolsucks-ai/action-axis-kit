# Changes

## 2026-12-20b
- **Windows fix, important:** the installer saved the kit's settings in a format the kit's scripts could not read, and switching on auto-update could then wipe the cache folder and client kit list. Both fixed, and this update repairs a PC where it already happened.
- The installer no longer stops when Windows has no Documents folder, and the updater now says so when an install fails.

## 2026-12-20
- **Ideas first.** Every graphic starts from a creative brief (`new-edit/references/scene-ideas.md`): three ideas, then the one that SHOWS the line with the sound off. His words in boxes, pills or rows is a failed scene. New gate `aa_ideas.py`, and `mockups/mute.html` shows every scene with its words hidden.
- **Timing fixed.** Graphics could start up to 0.5 s early after a pause, because some scripts used rough word times. They now use the times matched to the audio, and every change in a scene is tied to his exact word (`_axis/event_plan.md`).
- **One motion page.** `references/animation.md` replaces the old motion pages, which contradicted each other. Objects travel in, land softly and stay alive; the camera is locked; motion blur is off; nothing shows before he says it.
- **New checks:** everything arriving at once, wrong order, leaving early, frozen scenes, jerky moves, low contrast, text outside its box, unbalanced logos. Claude never says something is checked unless it looked.
- **Less to read:** the rules for a normal project went from about 21,600 to 11,600 words. Templates and recipes are optional now.
- **Fixes:** the After Effects "Object of type Error found" box; the auto-update command and its Windows schedule, which were broken. The installer also removes the old pages that this version replaces.
- **Everyone: run the updater once by hand for this version** ("Install / update my Action Axis kit from this link"), because automatic updates may not have been working. The Mac installer had Windows line endings and could not run; fixed.

## 2026-12-18
- **HARD RULE 26 - animation QC.** New `new-edit/references/animation-principles.md` (12 principles learned frame by frame from pro motion videos + AE recipes). Things appear **in place** on the word that names them (5-frame fade), words appear with the voice, numbers count on their word, lines draw when said, then everything holds still. Only real travel (comment `travel: why`) and one focus camera move (comment `focus`) may move. No drift, no slide-ins, no camera push on every scene.
- **New gate `AX.motionCheck(comp, {kind, noShadow})`** must say MOTION OK: fails moving text / captions, drift without a reason, the same drift on 3+ layers, a camera push on everything, scale-ins, motion blur, shadows the brand forbids. Plus `AX.motionFrames` + `aa_motion_strip.py` 8 fps strips that Claude must look at before showing a comp. Samples (2-3 scenes) are shown before any "build all".
- Motion standard updated: the long 84/84 moves are now only for travel and focus moves; in-place reveals are short. Rule 15: text appears with the voice and stays still (TextEvo or word-timed selector, the brand decides).
- **Timing gate tools** (`aa_timing.jsx` / `aa_timing.py`, hard rule 25) now in the kit.
- Joanna kit: approved motion rule added to her style skill (no shadows, plain text cut on, caption halo kept).

## 2026-12-16
- **Editor SOP added:** `Claude SOP.pdf` in the kit folder (10 pages). How to start a video, the four stops, how to tell Claude what you want, common problems and a checklist.

## 2026-12-14
- **Simple premium = hard rule.** About 5 whole reveals per scene: card + content in together, each text line sweeps in whole (<= 0.6 s, `AX.textEvo` caps `speak`), rows one at a time, repeated items as one group, one accent, no placeholder squiggles, still background. See `references/simple-premium.md`.
- **Fix: text animating randomly.** TextEvo words now ALWAYS reveal left to right in the order the host says them (direction 1, forced in `AX.textEvo`; `AX.textKeyCheck` fails anything else). Rule 15 no longer varies direction (right-left / centre-out / random made words pop out of order). Existing projects: paste the fix prompt from the kit owner into Claude.

## 2026-12-10
- **HARD RULE - motion standard for EVERY animation** (`new-edit/references/motion-standard.md`, approved comp `assets/easing_lab_approved.aep`): moves 1.6 s+ (entrances 1.75-2.25 s) on 84/84, exits 84 out then fast, TextEvo 1.5 s. Tempo follows the host's speech: calm / brisk (1.0 s+) / snappy (0.17-0.5 s + inertial settle). Checked by `AX.smoothCheck` and `AX.textKeyCheck`.
- **Template packs in the kit** (`new-edit/assets/template-packs/`): Motion Essences v2 (100 UI elements: money, charts, messages, notifications, search, social, maps, time, checklists...) and the Text Animation Bundle (AI chat, SaaS and kinetic text). When the host or video says something a template shows, Claude uses it (`references/template-catalog.md`, `AX.importTemplate`), with the spoken words, the video's colours and fonts, and the host's tempo. Kit download is bigger now (about 230 MB zipped).
- **HARD RULE - smooth motion:** every move lasts at least 1.0 s (growth / entrances 1.1-1.25 s) with an 84/84 graph or a full-speed start into a 84 %+ landing; never keys a few frames apart. Only opacity fades may be short. New gate `AX.smoothCheck(comp)` must say "motion ok".
- **HARD RULE - TextEvo timing:** every reveal 1.0 s or longer, first key leaves at full speed (0.1), last key lands at 100 %, Opacity 0. Built into `AX.textEvo` / `AX.sentence`; `AX.textKeyCheck` now fails anything shorter or eased differently.
- **New skill /minimalstyle:** when you ask for minimal animation, Claude uses the soft UI look (raised soft-bevel surfaces, sunken wells, one accent, calm motion), always in the video's own colours, theme and fonts. Helpers in `new-edit/scripts/aa_softwhite.jsx`, reference frames in the skill.
- **Scene library** (`new-edit/references/scene-library/`): 33 pro scene recipes (data, story/text, real things / app screens / overlays) with layout in px, timing in frames, easing, camera, premium do's, AI-slop don'ts and 3 variants each, researched from top channels and data teams, plus LESSONS.md from what our clients approved and rejected. Every graphic cue now needs a recipe + variant + reference; scenes that must show real things (dashboards, posts, maps, people) need the real file. Checked by `aa_variety.py`; the mockup page shows each scene's recipe and reference.

## 2026-12-05
- The installer now adds the **caveman** skill (short, direct replies); `/new-edit` switches it on at the start. Credit: github.com/JuliusBrussee/caveman (Apache-2.0).
- **Intake fix:** Claude now always asks for the client instructions for this video (and the Viewz video card's Shoot notes) in a separate message after the choice questions, and waits for your answer ("none" is fine). Phase 1 cannot start until you have answered (new `instructions` gate). Before, this question could get dropped because the question box only holds 4 questions.
- Mockup page: "Copy notes" now also shows the notes in a box to copy by hand if the clipboard is blocked; notes from an older round are shown, not reused, when a scene changed; scene motion is shown.
- After Effects: TextEvo text copies are placed and found reliably.

## 2026-12-03
- **HARD RULES (owner):** Claude never makes proxies - it checks the footage and tells you which clips need them and how (Create Proxies in Premiere). After Claude's A-roll trim YOU check and fix the cuts; Claude compares its cut with yours (lessons saved to the client kit) and does not go on until you have done it. Claude never fixes cut errors after that - they are listed for you.
- Animation = 40 % of the runtime: 10 % on the A-roll (cards / overlays) + 30 % full-screen (checked on the plan and on the built timeline).
- The whole video is mocked up, but only the hook is built first; you tweak the hook's graphics / animation, Claude reads your changes (sizes, timing, easing, fonts, colours) and builds the body the same way.
- Missing assets: right after transcription Claude lists what the client must send (photos of people named, dashboards / messages talked about, proof of claims, logos, B-roll); mockups wait until you confirm you sent it.
- Music is measured per track and sits 18 dB under the voice (no more loud masters at a fixed gain).
- Twin graphics tracks at the end: every animation pre-rendered (full screen ProRes 422 LT, overlays ProRes 4444 with alpha) on its own tracks, the Dynamic Link copies kept underneath, disabled - smooth playback. Project weight check with Claude fixes + tips for you.
- Auto-update: once a day (10:00) and at log-on the kit updates itself from GitHub; /new-edit also checks at its start.
- Viewz Editing SOP (Notion, newest): saved in the kit (`references/viewz-editing-sop.md`, wins over the older general rules). After Phase 5 a gate checks ALL 35 boxes of its "Checklist before review": `aa_viewz_sop.py make` fills what it can measure (disclaimer, roadmap, spoken CTAs on screen, editor notes left in the cut, length, live-format n/a) and Claude proves every other box; `verify` must PASS before the Phase 5 report. In Phase 6 the export is measured too (1080p + bitrate, -14 LUFS / -1 dB peaks, body as loud as the intro). Cut / audio / grade / render problems are reported to the editor, never fixed by Claude.
- Intake for Viewz: shoot notes from the video card + guest list (live formats) become checks; hook checklist now says subtitles on the hook and driving intro music from the first second.
- Disclaimer SOP (Viewz, Notion): the claim scan runs on EVERY video - claims in a video not ticked as Viewz -> Claude asks you; a spoken disclaimer over 5 s is flagged TOO LONG (keep one short sentence); description lines for Avery written to `_axis/description_disclaimer.txt`; SOP parts for existing videos and who does what added to the Viewz rules.
- Fix: the spoken disclaimer is now found at the exact words (before, the sentence in front of it - often the claim itself - could be picked as the on-screen line); two-sentence SOP lines are kept whole.

## 2026-11-30
- Multicam: type A (one person, several angles: angle changes on cuts, >= 3.5 s holds) and type B (one camera per person: camera follows the speaker), auto-detected; a synced sequence of all cameras + mics first; QC camera-on-speaker, shot lengths, flashes.
- Keep ALL audio: nothing is ever deleted - unused camera / mic audio is kept muted.
- Sequence named after the video title (from the script, else the transcript), never "Main".
- Premiere opens empty first and waits for the bridge; STUCK rule: tell the editor within 60 s; dialogs read by OCR - Crash Repair -> Continue, save / modified -> Cancel, unknown -> reported; graceful close (never force-kill).
- After Effects playback: performance check with zero quality change (preview resolution, image right-sizing, pixel-identical expression baking).
- Proxies (tick box, default on): quarter resolution, made in the background after the GPU phases, attached in Premiere (Toggle Proxies).
- Viewz projects: official Viewz rules + every client's style guide section (disclaimer at the end of the hook, mosaic-blurred roadmap with a proper title, music per section, client SFX), Viewz export preset.
- New tools: footage pre-flight, camera colour report, media relinker, revision "what changed" sheet, client scene library, SFX + music picked by ear, QC Review panel (improved: security + timecode fixes) with a notes reader for Claude.

## 2026-11-22
- Mac build (`mac/`): installs with `install.sh`, starts Premiere/AE the Mac way, Mac fonts, Mac dialog helper.
- Intake: optional 4th question "extra client instructions" - saved as hard rules for that video and checked every phase.
- Near-miss cuts: a graphic (or adjustment layer / B-roll) that starts or ends within 15 frames of a cut is snapped EXACTLY onto the cut (AA.gfxCheck "NEAR-MISS CUT"). Graphics far from cuts are free.
- No repeated styles: the built comps are compared (AX.fingerprints + aa_variety.py --built), not just the plan.
- Design gate: every comp must pass AX.designCheck = DESIGN OK (true centring, text centred in its box, anchors centred, aligned edges, safe area, no overlaps). New references/design-rules.md.
- Fixed: After Effects popup "Unable to execute script at line N. Object of type Error found where a Number, Array, or Property is needed" - script errors now come back as text, never a popup.
- Newer cut / autofix / AE-runner fixes from real projects.
