> **Kit note (2026-11-04).** This is the full lesson file written after Amboras 1 (Oct 2026). It still holds, with these changes decided later by the senior editor:
> - **Typing:** if the recording shows him typing, use the real typing. If it does **not**, build a custom typing animation in the prompt field, then show the real send and the real result. This replaces "Don't build typing animations" in §1 below.
> - **Highlights:** one colour, yellow `#F0DD1B`, on **page elements and answers only. Never highlight the prompt text** (Amboras 2 Rev 01: "dont highlight the prompt"). This replaces "Mark the line he reads" in §1.
> - **Zooms:** few and gentle (about 112–140 %), never so tight that context is lost (esa: "super zoomed in. For what?").
> - **Sound:** SFX and music in the **hook only**. Music fades out slowly.
> - **Archive, never delete:** disable the clip or layer and rename it "ARCHIVE …".
> - Paths and track numbers below are from Amboras 1. Check them against your own project.

# Revision lessons - Amboras "OpenAI dots / Chief" video (Oct 2026)

That video took 18+ internal revisions and 6 Frame.io rounds (v2 to Revision 06). Every rule below cost at least one round.
**This file overrides SKILL.md, style-spec.md and editing-rules.md where they disagree.** Read it before you plan, build or fix any Amboras video.

Who's who:
- **Isa / Esa** is the client and the speaker. His notes arrive as Frame.io PDFs. Some notes are in Bangla.
- **Action Axis** (the senior editor / agency) passes the notes on. They add their own notes and grade the video themselves.
- Project root: `/Volumes/1TB /Action Axis/Amboras/Amboras 1/`. The full log of every round is in `PROGRESS_LOG.md` there.

## 0. Working rules (non-negotiable)

1. **Never edit inside `Nested Sequence 01`.** Never colour grade. The user grades with a Lumetri layer inside the nest. If you see a colour issue, report it; don't fix it.
2. **Back up before every round.** Save `PR/versions/Amboras_REVnn_00_before_<what>.prproj` and the matching `AE/versions/*.aep`. Save again after the round (`_01_<what>`).
3. **Re-read the live timeline before touching anything.** The user edits between rounds: trims, ripples, their own lower thirds, capitalisation and grade tweaks. Keep every one of those changes. Map note timecodes against the latest render in `Render/` (word-aligned) before trusting them.
4. **Never reload a backup over the live project** without saying exactly what will be lost. Prefer undoing your own op.
5. **Do targeted fixes in place.** Never rebuild or recreate an AE comp that is already linked; edit inside it. If Dynamic Link keeps serving a stale length, re-create the comp with a new ID, then delete the old copy.
6. **Don't render to check.** Verify with Premiere frame grabs (`exportFramePNG`). Some effects only fail in playback (see §6), so when you rely on grabs, say so.
7. **Ask when a note is unclear.** Don't guess at notes like "show these more clearly", "A/B: which three are the originals?" or "what does #14 mean". A wrong guess cost a full round three times.
8. **Mark every fix.** Add a sequence marker named "RevNN #N (pdf tc)" with a note of what changed. Green = done, blue = checked, red = not done or needs the user.
9. **Close each round with a report.** List per note what changed, what was left alone and why, and the backup names.

## 1. The one rule: screen = what he says, when he says it

- **Messages and prompts: the field stays blank while he "types", and the sent bubble appears when he finishes the line.**
  This is the "2:46 method" (Revision 05). He called it better and more realistic.
  - Build it with `hold_<src>_nb.png` (no bubble) held over the typing lines, then the real sent frame on his last word.
  - Don't build typing animations, fake typed-text comps or PNG keystroke sequences. Rev 4 and the 2:11 widget sample were both reverted.
  - Use his real typing footage only when the recording actually has it.
- **When he sends, show the real send:** the typed prompt held as a still, then the real send click and result from the recording. Never show a result before he gets to it, and never show text he hasn't said yet.
- **Mark the line he reads.** Use yellow highlights, in order, on each phrase as he says it, and fade them out before the cut.
- **When he names a thing, show that exact thing on the word.** For example, on "green headphones" the click lands on the green swatch.
  - If he names a thing the recording never shows, flag it to the user. Don't fake it.
- **When he talks through several examples** (hook S02/S03 "communication, admin, create stores, A/B tests"), show one real screen per word, in full-size browser cards. Don't use icons or small tiles ("show one by one exactly what he is showing").
- **"Show these more clearly" means content, not design.** Use a tight real crop of exactly what the label says.
- **When a page he means only exists zoomed or partial,** say so and offer options. Don't fake a page from another variant.
- **Let him finish the sentence on the page he's talking about.** Hold a clean still of that page, captured from before any popup appears.

## 2. Screen recordings

- **Use the main screen recording** (`OpenAIridge.mp4`, `RidgeCloner.mp4`) cut and retimed on the timeline.
  - Don't make pre-rendered "sync" movies or AE re-creations of a section ("don't use 'variants open sync'").
  - Don't show "natural frames only" as frozen fakes.
- **Real speed.** Don't slow clips down. The user's own 0.93× clip had to be reset to 100% with a freeze instead.
  - A fast-forward is allowed only when the client asks for one: the "LATER IN THE VIDEO" tease, or "fast-forward opening the pictures one by one". Even then, it must be readable: every step visible and not too fast.
- **When he opens pictures or variants, show each one opening from his own click,** on the word that names it. Never open them abruptly.
- **Keep the recorder's own auto-zooms as they are.** Don't add a zoom-out on top of them ("why zoomed out here").
  - Never show the recorder's zoom transition frames. They smear and stutter. Hard cut to the settled frame, or hold a still.
- **Where the recording drops frames** (stutter, "frame dropping"), replace that stretch with a freeze still.
- **Never show:** a black or empty frame, the A-roll flashing between two screen clips (1-frame holes from 30 fps rounding), private tabs or chats, sign-in popups or Quick Look white flashes.
  - Paint popups out on a clean hold still.
- **Never show edges of the background.** If a still is cropped too tight, rebuild it from the full-screen frame, or join two frames into one tall still, then zoom.
- **When you move between two parts of the same page,** scroll and push in from the previous frame's exact framing. Never hard-swap to a different crop ("it should look like it smoothly scrolls up, subtly zooms in, then highlights").
- **Screenshot-snap beats** (he takes a screenshot): each snap must show a different, natural section of the page. Never show the same picture twice.

## 3. Zooms

- **Screen zooms:** Use 14 f (0.58 s) moves on the house curve. Move scale and position together in a straight line, with 180° motion blur.
  - The reference median is 0.37–0.42 s, with the speed peak about 20 % into the move.
  - Do them on an adjustment layer with Transform on V13/V6. Mirror the same motion onto every overlay that sits on the zoomed screen (highlights, red boxes, typing reveals).
- **Lock the zoom target.** Don't drive a zoom from per-frame tracking. A few px of jitter reads as shake once zoomed.
- **No zoom out and back in across a cut.** Hold the zoom straight through, so the cut is a clean hard cut.
- **Zoomed text must never sit under the webcam PiP.**
- **Remove a zoom when the note says so.** Don't "improve" it. Notes like "anything shouldn't be zoom here" or "remove the zoom, it looks bad" mean stay wide.
- **Freeze frames must still move.** Give them a slow push-in or pan, never a dead still ("the freeze frame should be zooming in/out like moving").
- **A-roll zooms:** 100↔118–120 %, baked per frame on fastSettle over 1 s (keyframe-a-roll-guidelines). Never use two linear keys.
  - Punch-ins change only at sentence ends, with blocks of at least 8 s.
  - Never zoom out on the last second before a cut.

## 4. Highlights and callouts

- **Use one highlight colour in the whole video: yellow.** The red boxes (FX02–05) and blue boxes were all changed to yellow ("stick to a single highlight color").
- **Text must stay fully legible on top of the highlight.**
  - Yellow behind, dark text on top (a multiply or text-on-top layer).
  - A solid yellow block that covers the words was rejected.
  - When it goes solid, check whether the AE text image has come unlinked.
- **Highlights sit exactly on their line** (font-metric band, even padding), land on the spoken phrase, and appear one by one.
- **Boxes draw on after the page stops scrolling,** not during the move.
- **The client turned some callouts off** (FX01, FX02). Leave them disabled.

## 5. Images that pop up (screenshots, cards)

- **Each image needs motion as it enters.** Use a slide-up + fade + settle on the house curve, then a slow drift. Fully static images were rejected.
- **Time each pop to the exact word.** Re-check that each image shows what is being said at that moment.
- **Use real, sharp captures.** No upscaling over about 110 %. Re-grab at 4K or use the official HQ asset.

## 6. Privacy: blur and pixelate

- **One style across the whole video:** Mosaic (block size 96 at 4K), the same everywhere.
  - Don't mix Gaussian haze, half-blurred patches or frosted panels with mosaic ("keep the blur style uniform"; "why pixelated blur?" means it didn't match).
- **Cover only what is sensitive:**
  - home address, login e-mail;
  - dot's "Recent activity" / "Outputs" lists, chat-history sidebar;
  - other people's chats;
  - Downloads file names, macOS Dock (when Isa asks).
- **The blur must hug the item and follow it.** Track per frame through every scroll and zoom.
  - Boxes must not swell or jump when something else on screen moves.
  - Check the frames during zooms. Leaks happen there.
- **Build it in Premiere this way:**
  - Duplicate the V2 clip at the **same source in-point** on a track above it.
  - Add Mosaic to the copy.
  - Use Motion-crop (props 7–10 = L/T/R/B %) to cut it down to the box. Keyframe the crop when the framing changes.
- **Never use a Crop effect on an adjustment layer for a blur region.** It blacks out the whole composite in playback, PiP included, even though `exportFramePNG` looks fine. This made the "everything gets blank / only dock visible" notes (11:48, 11:57, 14:45).
- **When you copy a blur clip's settings from a neighbouring clip with animated crop,** set the crop values explicitly. Premiere read them as 0, so the mosaic covered the whole frame.
- **After any retime or slip of a V2 clip, resync its blur copy to the same source frame.** A stale copy shows an old moment of the recording: a black band and a white box at 14:45.
- **Overwrite clips one frame late.** `overwriteClip` places copies one source frame early, which makes the blur lag the screen.
- **Put blur and frost tracks under the webcam PiP.** Never put them over it. Merge overlapping panels so they never stack.

## 7. Webcam PiP

- **The PiP window stays exactly where the approved version had it:** bottom-right, a 35 px gap to the right and bottom edges, Rounded Crop roundness 12. It's the same spot on every clip.
- **Head room:** move the **footage inside** the PiP down (about 60 px at 4K), not the window ("the head is touching the very top edge"). Apply it to all PiP clips, consistently.
- **Lip-sync:** every PiP clip must be frame-matched to V1. Re-check after every ripple or extract. Look for 2-frame slips at cut points.
- **Never let a 2-frame A-roll sliver make the PiP jump right after a screen cut.**

## 8. Cutting and audio (Action Axis catches these)

- **Remove retakes, fumbles, "um/uh", throat clears, laptop glances, lines aimed at the editor** ("I'm going to blur it because it's my address"), and restarted phrases.
- **Never clip a word** ("AI", "the brand owner", "-ly", "variants"). Let him finish sentences.
  - Verify every join by ear on the clean Shure dialogue, not on the camera audio or a whisper transcript, which gives false alarms.
  - Rebuilt-audio QC misses time-remapped clips. Check the render before you call a cut "broken".
- **Dialogue = Shure mic** (nest A2). Camera audio is muted in the nest. Keep the level even: raise quiet A1 clips +2–5 dB.
- **The music bed plays in the hook only,** then fades out over 2 s. Never stop it abruptly. End the video with a 1 s silence tail after the last word.
- **Ripple safely:** one op per call, one call per track, save after each op, and work from the end of the video backwards. A loop over about 1,800 clips crashed Premiere and lost the work.

## 9. Hook and graphics (approved direction)

- **Hook style = the "I Cloned a $600M Brand" reference:**
  - cream grid board;
  - orange diagonal band wipes;
  - real images in orange-framed rounded browser cards;
  - product cutouts in front of huge orange words;
  - labels typed on;
  - numbers counting up.
- **Real screenshots only.** Never use icons or invented UI.
- **Capitalise exactly:** "E-commerce", "Agentic Commerce", "Customer side" / "Brand owner side". Paired cards are the same size, crop and top bar.
- **"LATER IN THE VIDEO" tease:**
  - the real later footage, fast-forwarded and pixelated;
  - a rounded orange-rim card;
  - an orange pill;
  - the PiP bottom-left (on its own track, cut to match the A-roll underneath).
  - The client's Ridge logo goes into the tease as a transparent PNG. Don't make a homemade logo.
- **The client may swap in their own lower third.** The user did this with "Amboras Linked Comp 01" for link-in-description, replacing my CTA card. Keep theirs.
- **Motion:** house curve (smooth-motion) entrances and drift, layer + comp motion blur. Every move ≥ 1 s unless it's locked to a word. The client called the measured 15/23 f pops not smooth enough. "Butter smooth" is the bar.
- **AE scripting:** AE's engine crashes on implicit array-to-string conversion. Always `.join()`.

## 10. Premiere scripting traps (this project's toolchain)

- **Sequence is 23.976.** Frame f is `f*10594584000` ticks.
- **`exportFramePNG` reads timecode in 30-base labels** on this sequence. Convert with a helper (`tc(f)`), or the grabs land on the wrong frames.
- **Never `overwriteClip` a still at its default duration.** It's minutes long and wipes the track. Set `item.setInPoint(0,4)` and `setOutPoint(n*1001/24000,4)` first, then overwrite, then read the track back. Before and after, compare the clip count and confirm no gaps.
- **Placing stills can overwrite a few frames past their end.** Read back the neighbours after every placement.
- **A 1-frame extract can shift a neighbouring zoom clip's in-point** (one moved 415 f). Re-check zoom/overlay alignment after any ripple.
- **Keep Mattes and holds under `PR/Mattes/`.** Record the exact ffmpeg or source frame for each one in the log, so you can regenerate any of them (the user once deleted them all).

## 11. Pre-delivery cross-check (run on every round, then once more)

1. Every note in the PDF: fixed, marked, and re-checked on the frame and ±12 f around it.
2. Every send/type moment: blank field, then the bubble on his last word.
3. No black, blank or white frame anywhere. Check every adjustment layer: no Crop or matte on adjustment layers.
4. Blurs: one style; nothing sensitive visible; nothing extra covered; the copy's source matches V2.
5. One highlight colour; the text under it is legible; boxes sit on their line.
6. Zooms: smooth, target locked, nothing under the PiP, no zoom-out at cuts, no recorder transition frames.
7. PiP: same spot everywhere, headroom, lip-sync on every clip.
8. Cuts: no clipped words, retakes or flashes. Level even. Music fades.
9. The user's own changes from between rounds are still there.
10. Project saved. Backups listed. Nothing rendered unless asked.
