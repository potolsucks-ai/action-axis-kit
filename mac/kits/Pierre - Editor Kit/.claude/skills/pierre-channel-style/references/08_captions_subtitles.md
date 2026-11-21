# 08 Subtitles and key-line captions (Pierre only)

## Small subtitles (client rule, Video 1 notes, 2026-10-12)
Why (Pierre): "my English is not my first language, I don't articulate very well, and I don't want to lose people."
- **Look:** Inter Medium 42 px, white, soft shadow, sentence case, centred at the bottom (baseline ~y 1004). No box, no stroke,
  no colour highlight, no animation. Smaller than any key-line caption.
- **Lines:** short (<= 36 chars in V2, <= 42 in V1), break at sentence ends, commas and pauses. No end full stops.
- **No gaps** (editor, V2): inside a stretch each line runs until the next one starts; the first line starts with the stretch, the
  last runs to its end. Missing words were a complaint: re-transcribe the EDITED audio, do not just map source words.
- **Where:** only while he is **alone on full camera** (plain A-roll, or graphics laid over the full-frame A-roll). NOT during
  portrait-card, PiP or circle scenes, NOT on STEP cards or full-stage scenes, not in the hook unless asked. The editor adds
  extra stretches by timecode ("subtitles for 2:14:03-2:36:23") - do exactly those.
- **Words:** spell names right: Alex Hormozi, Leila Hormozi, Sharran Srivatsaa, Acquisition.com, Slack ("Slack bot", Whisper
  heard "stack bot"), Paddy Galloway, Jeremy Haynes. Mask profanity (f***, f***ing).

## How they were made
- V1: one After Effects comp `SUBS_HOST` (one text layer per line) on a top track - worked but is not how the editor wants it.
- **V2 (use this):** `py\subs_v2.py` / `subs_v3*.py` -> an `.srt` -> imported and turned into a caption track with
  `Sequence.createCaptionTrack(..., CAPTION_FORMAT_SUBTITLE)`. Caption styling cannot be scripted: the editor applies the style
  once (Inter Medium ~42, white, soft shadow, no background, bottom centre), saves it as a Track Style and runs
  *Upgrade caption to graphic*. Graphic text cannot be read by script either - fix text in the SRT and re-import.

## Key-line captions (sparingly)
A few thesis lines ("It's really who", "Do you have a good system", "Nobody's going to do it for you"): white Inter SemiBold
~64-70 px, one line, bottom centre above the subtitle zone, soft fade-up. V1 used a burgundy chip on the key word
("People buy **you**"); the editor removed most of these overlays in their own pass, so use few. Never more than one caption
line on screen; never with subtitles at the same time; never repeat words already shown as a title.
