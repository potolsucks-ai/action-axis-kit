---
name: ryan-channel-style
description: Ryan Porter's channel look and his review rules for long-form YouTube videos aimed at service businesses (coaches, consultants, agencies) about getting clients from YouTube - first learned on the "Template" video ("I've written 300+ business channel scripts - here's the perfect template"). Use it for ANY task on a Ryan video - cut, hook, graphics plan, After Effects scenes, real platform UI, host framing, captions, sound, music, Frame.io notes, QC, export - even when the user only says "Ryan", "the Template video", "the 300+ scripts video" or pastes Frame.io notes from Ryan. Also the pre-flight list before a draft goes to him.
---

# Ryan: house style and review rules

Learned on the Template video (October 2026): 11 Premiere versions, two internal rounds with the senior editor and two Frame.io rounds
from Ryan (10 comments on the hook in `Template revised.pdf`, 21 comments on the whole video in `Ryan.pdf`). Every note and what was done
is in `references/client-notes.md`. Exact numbers are in `references/brand-spec.md`; the approved scenes are in `references/scene-catalogue.md`;
pictures are in `assets/`.

Precedence: the senior editor's words today > this skill > the brief > the generic skills. Where Ryan overrides one of the senior editor's
house rules, the rule says so ("client override").

## Who he is and what the videos are

- Ryan Porter makes YouTube videos for service-business owners (coaches, consultants, agencies) about getting clients from YouTube.
  His own course: "Full YouTube Course for Coaches & Agencies (3 Hours)", 16 lessons, free (thumbnail in `assets/course_thumb_from_client.jpg`).
- One camera: Ryan at home in front of his kitchen (sofa; his dog sometimes walks in - the senior editor asked to move a card "so the dog shows": keep it visible).
  The Template recording was 4K HEVC at 29.9985 fps; the edit ran in a 25 fps 4K sequence.
- His reference for the look: his own video "How I'd Get Clients From YouTube as a Service Business" (a copy sat in the project folder) and
  the link he gave in his first note, `https://youtu.be/B46e9ex6sKA` ("you can take them from my recent video animations").
  Frames of it: `assets/reference_video_frames_1.jpg`, `_2.jpg`. Study those before designing anything.
- Notes come through Frame.io (the team's Action Axis workspace). He timestamps every comment; the timecodes are on the export he watched.

## The look (his brand guideline, note #2 of round 1)

- **Font: Inter, black.** Titles Inter SemiBold / Bold (ExtraBold for big numbers), body Inter Regular / Medium. One family only.
- **Background: white** (`#FFFFFF`; a very light `#F2F2F2` for inner areas).
- **Accent: orange** `#DD8D45` (deeper `#C4732C` for pressed / dark states). Measured from his reference video (about `#DC9049`).
  Orange is a FILL behind black text (a highlighted row, a pill, a calendar block), not orange text on white.
- Ink `#111111`, secondary grey `#5A5A5A`, muted `#9B9B9B`, hairlines / card borders `#E3E3E3`, dark pills `#222222` with white text.
- **Soft drop shadows on panels** (cards, windows, paper, phones) for readability - **client override** of the senior editor's
  "no shadows" house rule. Ryan asked "add more shadow to the paper scroll so it's easier to read". Shadows stay soft: black,
  about 13 % opacity, straight down, distance 12, softness 42 (stronger, k about 2.5, for paper over video). Text itself never gets a shadow.
- Rounded corners everywhere; flat fills; no gradients on UI, no glow, no glass.
- Real platform colours inside real UI (YouTube red `#FF0000`, TikTok `#FE2C55` / `#25F4EE`, Instagram `#E1306C`, Spotify green) - only
  inside that platform's UI.
- The earlier "lemon green" / grey-stage look from before his brand note is dead: no `#ADF802`, no `#E8E8E8` stage.

## Host framing (round 1, notes #3 and #4)

- **Zoom in on him and drag him right** "so the animation on the left could be more prominent": every A-roll clip on V1 at Motion
  Scale **118 %**, Position **(0.546, 0.5)** (normalised), hook and body alike. One framing for the whole video so cuts never jump.
- **He stays on the right, always.** "Jarring transition because I was on the right, now I'm on the left." Overlays live on the LEFT of
  him; in full-screen scenes his live portrait tile goes on the RIGHT, content on the left. Never flip sides.
- One deliberate exception on Template: a choppy stretch (note #16) got Morph Cut (5 frames) on two joins and that stretch alone was
  framed 128 % at (0.5366, 0.5139) to hide the jumps.
- Overlay cards are scaled up about 1.3x around the left edge so they read next to the bigger host (end CTA card 1.12x) - and they must not
  cover him or the dog.

## Layouts that worked (and were approved)

- **Overlay on the left of the host** (Apple Notes card, YouTube description card, Google Doc, course card): white card, soft shadow,
  gentle float, fade out at the end. Lists = one row per spoken item, the current one in an orange fill.
- **Full-screen real UI** with his own footage inside it (YouTube search results with his thumbnails, YouTube watch page with him
  lip-synced in the player, YouTube Studio retention graph, TikTok phone, Google Docs / Calendar, Notion, Spotify album, ChatGPT,
  Calendly). A slow camera glides over the UI (see `real-ui-motion`).
- **One focal thing in the centre** (round 1, note #5): "move the script to the middle so it's the one thing people will mainly look at.
  Otherwise too much stuff on screen may feel distracting." Show the main object alone and centred first; a second object may come in
  only after it, and the first slides aside.
- **Portrait + content** (hook "who I've written for"): content cards left, his live portrait tile right.
- **Hook proof overlay**: a deck of script pages fanning out over the A-roll, counter #001 to #300, an orange "300+" badge.

## Content rules (from his notes)

- **Realistic numbers.** "Let's lower the view amount" (47,951 became 6,240). Views 1.4K-18K, 3.2K subscribers, 412 votes; the "big hit"
  is the exception and must be clearly the biggest ("make this one have the most plays since it's supposed to be the big hit song":
  412,880 plays against 4K-18K).
- **Don't overstate the work.** Calendar blocks of 1-2 hours ("so people don't think it takes all week to make a video"): Mon planning 2 h,
  Tue packaging 1 h, Wed script writing 1 h, Thu filming 1.5 h.
- **Say it the way he says it / means it:** search "how to get clients"; "Fully booked, working 60-hour weeks" (he added "working");
  Coaches, Consulting and Agencies are three separate businesses (never "Consulting agencies").
- **Only true-to-platform behaviour.** "Since this isn't actually how booking a call works on YouTube, just leave me on screen" - no
  invented YouTube features (end-screen "book a call" boxes were removed).
- **No extra edits.** "This seems like an extra edit that shouldn't be there" and "would cut this": remove decoration that does not say
  what he says. When a box holds text, keep only what he lists ("just list re-hooks and open loops and cut all the other text").
- **Things on screen long enough to read** or not at all ("cut this because it's not up long enough").
- **Show only what he says.** "Did I not mention the outro here?" - he did not (silence in the source), so the outro row was timed to
  "entire template" instead. Never show a step he does not say.
- **His own assets when he gives them** (course thumbnail and exact title "Full YouTube Course for Coaches & Agencies (3 Hours)",
  "there are 16 lessons"). No enrol button or click if the course has no enrolment ("there's no enrollment").
- Things he liked: the music choice, the teleprompter / "word for word" scene ("love this"), the real-UI execution in general.

## Captions, sound, music, voice, export

- **Captions:** only where a scene needs them (hook scene 5: word by word, plain white Inter, no punctuation, no box, no shadow).
  No running subtitles in the body.
- **His voice is the senior editor's job.** After "is there anything else you can do to improve my audio quality?" the senior editor
  makes an enhanced voice file and lays it on its own track (Template: A6 `Main_2-enhanced-v2.mp3`, the camera sound on A1 muted).
  Never process, replace or re-enhance it. Level changes only when Ryan asks ("if there's room to increase my volume without clipping":
  +3 dB on A6, true peak about -1.4 dBTP, about -20.9 LUFS).
- **Any cut must ripple ALL tracks** (picture, camera sound, the enhanced voice, graphics, SFX, music) - `tools\pipeline\ppro\cut_range.jsx`.
  Cutting only V1/A1 puts the enhanced voice out of sync.
- **Sound effects:** subtle, about 18 dB under his voice: soft whooshes on full-screen cuts (A2), pops / clicks / approve on cards and
  highlights (A3), details (count-up, typing, mini whoosh, sparkle) on A4. Diegetic sounds he asked for: "a light sorting through the
  pages sound" on the hook page riffle (paper flip under the page flicks, quiet). Remove orphan SFX when a graphic goes. Method: `sound-design`.
- **Music:** "Days Of Forever" under the hook only (A5, the senior editor's pick and placement; Ryan: "music choice is good"). The senior
  editor removed the body music extension; do not add body music unless asked.
- **Export / delivery:** the files Ryan reviewed were named `Ryan_I've written 300+ business channel scripts.mp4` (Frame.io versions v1,
  v3). The export preset and bitrate used for him are not recorded in the project: **ask the senior editor**. Export only when asked.

## House rules that still hold for Ryan (from the senior editor)

Graphics start on an A-roll cut; every element appears on the word that names it; animate only important lines and the moments he looks
down or away; practical, literal visuals (real UI) rather than boxes; minimal Apple-like text (soft fade-up with a slight blur, never
letter-tracking or typewriter); no text overlapping other elements; never the same words twice on screen; smooth slow eases (see
`real-ui-motion`); hooks fast-paced with tight pauses; nothing empty or static. Overridden for Ryan: shadows (wanted), host framing (right,
118 %), audio (untouched by us).

## Reviewer pre-flight (run on Premiere timeline frames before any export goes to Ryan)

1. Brand: white backgrounds, black Inter, orange only as a fill, no lemon green, no grey stage, no other fonts (AE font check: no substitutes).
2. He is at 118 % / (0.546, 0.5) in every clip and on the RIGHT in every layout; nothing ever puts him on the left.
3. Overlays sit left of him, never cover his face or the dog, and are big enough to read (about 1.3x).
4. Each scene has one focal object; the first thing shown is alone and centred.
5. Every number is realistic (views, subscribers, plays, hours); the "big" one is clearly the biggest.
6. Every word on screen is something he says, spelled his way; no invented platform features; nothing he does not say.
7. Every text is on screen long enough to read; no flash elements.
8. Every graphic starts on an A-roll cut and every element lands on its word.
9. Camera moves are slow, single, eased (peak pan speed about 100 px per frame at 4K or less); no wobble.
10. Sound: SFX audible but under him, none orphaned; music only where the senior editor put it; voice track untouched; no clipping.
11. Every cut rippled on all tracks; enhanced voice in sync with his lips at the start, middle and end.
12. Ask the senior editor for the export settings, then export only when asked.


## Review notes log
Read `references/review-notes-log.md` before every edit: newer client notes there override this file.
