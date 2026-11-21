# Ryan's notes on the Template video, and what was done

Two Frame.io rounds. Timecodes are copied as Frame.io shows them (HH:MM:SS:FF, 25 fps) and are on the export he watched, not on today's timeline. Comment numbers are Frame.io's.
"Internal" rounds (the senior editor's own notes) are listed at the end because several of their rules now hold for Ryan too.

## Round 1 - `Template revised.pdf` (Frame.io v1, comments 22 Oct 2026, hook only)

The senior editor's instruction for this round: apply the ideas to the WHOLE video, and do not touch the audio (he enhances the voice himself).
Result: `Template_V10.prproj`.

| # | Time | Ryan's note | What was done | Rule it became |
|---|---|---|---|---|
| 1 | 00:00:01:23 | "music choice is good" | Kept. | The senior editor picks music. |
| 2 | 00:00:01:23 | Brand guidelines: "Font: black (Inter font) - Background: white - Accent: orange. You can take them from my recent video animations" (link youtu.be/B46e9ex6sKA) | Every hook and body comp rebuilt: white stage, ink #111, orange #DD8D45 fills (the old lemon key in `lib.jsx` now holds orange), Inter. | The look. |
| 3 | 00:00:03:04 | "Zoom in on me and drag me to the right a bit so the animation on the left could be more prominent. Also darken the background, or add more shadow to the paper scroll so it's easier to read." | All 317 V1 clips Scale 118 %, Position (0.546, 0.5). Paper deck 112 %, paper shadows, a soft dark wash on the left. Shadows added to big light panels everywhere. | Host framing; shadows (client override). |
| 4 | 00:00:03:17 | "Jarring transition because I was on the right, now I'm on the left... better viewing experience if you moved me to the right." | Portrait tile on the RIGHT in hook scenes 2 and 6, content left. | He is always on the right. |
| 5 | 00:00:11:03 | "Move the script to the middle so it's the one thing people will mainly look at. Otherwise too much stuff on screen may feel distracting." | Hook scene 3: the script doc alone and centred, slides left only on "book calls". | One focal thing, centred first. |
| 6 | 00:00:15:02 | "Let's lower the view amount" | Views 47,951 became 6,240 (struck through); body counts made realistic too (1.4K-18K views, 3.2K subs, 412 votes, plays 4K-61K). | Realistic numbers. |
| 7 | 00:00:20:16 | "love this" (teleprompter "word for word" scene) | Kept. | - |
| 8 | 00:00:25:14 | "would cut this" (six tangled topics web next to the 20:00 timer) | Removed; timer re-centred. | No extra decoration. |
| 9 | 00:00:27:18 | "this seems like an extra edit that shouldn't be there" ("Word for word / Winged it" chips over his face frame) | Chips removed; face frame moved. | No extra edits. |
| 10 | 00:00:46:19 | "is there anything else you can do to improve my audio quality?" | Not done by us: the senior editor made an enhanced voice file (later on A6). | Voice = senior editor's job. |

Left over: the hook SFX of the removed topic web (~25.9-26.5 s) and checks chips (~27.4 s) had no graphic any more; they were left for the
senior editor in this round (audio untouched).

## Round 2 - `Ryan.pdf` (Frame.io v3, comments 23 Oct 2026, whole video, 21 comments)

Done in `Template_V11.prproj` (end 493.28 s). Before it the senior editor had trimmed 0.8 s in BODY_14 and laid the enhanced voice on A6 (A1 muted).

| # | Time | Ryan's note | What was done |
|---|---|---|---|
| 21 | 00:00:01:02 | "maybe a light sorting through the pages sound would be good here" | Paper riffle (`Foley_Paper_Flip_1.wav`) on A2 at 0.40 s, quiet (-33.1 dB clip gain), under the page flicks. |
| 22 | 00:00:03:16 | "if there's room to increase my volume without clipping let's see if we can turn it up a bit" | A6 voice +3 dB (true peak -4.4 to about -1.4 dBTP; -23.9 to about -20.9 LUFS). |
| 23 | 00:00:05:17 | "'Consulting' and 'Agencies' are two separate businesses" | HOOK_02: three cards Coaches / Consulting (new icon) / Agencies. |
| 24 | 00:01:06:14 | "let's say 'how to get clients' here" | BODY_01 YouTube search text "how to get clients". |
| 1 | 00:01:29:18 | "Let's just do one phone (but you can leave 2 up if that's too much effort) and put different videos in it. Or just make it kinda plain" | BODY_02: ONE phone (TikTok UI, "Reels + TikTok" labels), three plain colour posts + his clip, three swipes. |
| 2 | 00:01:43:22 | "cut that bit of word flub that made it just after the cut" | Cut 103.56-103.72 on all tracks (`cut_range.jsx`); a whoosh split by the cut re-joined. |
| 3 | 00:02:36:12 | "working 60-hour weeks* - Just add working in there" | BODY_04 Plant example "Fully booked, working 60-hour weeks". |
| 4 | 00:03:49:01 | "Let's lower these time blocks to 1-2 hours each so people don't think it takes all week to make a video lol" + Mon planning 2 h / Tue packaging 1 h / Wed script writing 1 h / Thu filming 1.5 h | BODY_07 calendar exactly as listed. |
| 5 | 00:05:23:03 | "make this one have the most plays since it's supposed to be the big hit 'song'" | BODY_10: "The Single" 412,880 plays, others 4K-18K. |
| 7 | 00:06:13:08 | "In the box let's just list rehooks and open loops and cut all the other text" | BODY_12 card: only "Re-hooks", "Open loops" (+ the course chip, note 8). |
| 8 | 00:06:15:24 | "and leave the free 3 hour course text that's good" | "FREE 3-hour course" chip kept. |
| 9 | 00:06:16:22 | "cut this because it's not up long enough" | The link pill under the card removed. |
| 10 | 00:06:48:04 | "cut the 'so you can drop a quick one in the middle'" | Cut 407.00-408.52 on all tracks. |
| 12 | 00:07:00:07 | "bring this up a little bit sooner" (the "In this video" chapters panel with the orange "review" pill) | Not recorded line by line in the log. BODY_14 was rebuilt in this round (NOW pill on "now", one V2 clip 406.84-428.52). **Check the timing with the senior editor before the next round.** |
| 13 | 00:07:09:12 | "since this isn't actually how booking a call works on youtube, I think we should just leave me on screen and not bring these 2 boxes up" | BODY_14: no end-screen boxes; the camera settles on him. |
| 14 | 00:07:27:01 | "can you put my free course video here. Thumbnails attached" (Drive link in the PDF) + title "Full YouTube Course for Coaches & Agencies (3 Hours)" | BODY_15 bottom-of-funnel video = his thumbnail (`template\assets\course_thumb.png`) + that title. |
| 15 | 00:07:38:20 | "did I not mention the outro here?" | He did not (silence in the source 747-751.5 s): the outro row now comes on "entire template". Answered in the handover. |
| 16 | 00:07:52:23 | "this section is a bit choppy can you try and fix" | Morph Cut (5 frames) at 470.76 and 471.72; V1 468.48-487.52 framed 128 % at (0.5366, 0.5139). |
| 19 | 00:08:00:07 | "there are 16 lessons" | BODY_17: 16 lessons. |
| 18 | 00:08:00:07 | "can you use the thumbnail and title I gave you above" | BODY_17: his thumbnail + title. |
| 20 | 00:08:01:14 | "there's no enrollment" | BODY_17: no enrol button, no click. |

Also removed in this round: orphan SFX on A3 at 376.00, 424.16, 426.04, 471.88, 491.64 (their graphics had gone).

## Internal notes from the senior editor that shaped Ryan's look

- 19 Oct (hook rev 1): icons and "more creative animation, not just text"; double takes out; scenes 3-4 without the portrait; scene 5
  captions word by word, Apple style, no punctuation.
- 19 Oct: "make the first scene more engaging, more practical, eye-catching"; "don't touch my additions" (his adjustment-layer zooms,
  Black Video, music on A5).
- 21 Oct: body graphics "only on important / impactful lines", minimal; "use GPU"; then "more in-depth premium animation, not just boxes",
  "real UI when he talks about YouTube / TikTok / any others".
- 21 Oct (round 1 internal): camera "too fast" in BODY_01 (ease in-out, fast middle; no camera move after the last beat); a graphic where he
  looks away (77.88-85.32 became BODY_01B_DELIVER); BODY_02 camera not smooth; BODY_12 "Link is in the description" bottom centre, no URL;
  BODY_17 move the card so the dog shows; ALL body camera keyframes "rough and fast" -> smooth; use real Inter.
