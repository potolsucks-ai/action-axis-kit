---
name: amboras-channel-style
description: The look, rules and client review history for Amboras videos - long-form YouTube build-alongs where the Amboras founder (esa / Isa Azam, Amboras AI e-commerce platform, Amboras Academy) builds or clones e-commerce stores with AI agents (Amboras, OpenAI dots, Meta Muse, Claude) and talks to camera in a webcam PiP over his own screen recordings. Use for ANY task on an Amboras video - kickoff, A-roll cut, hook graphics, screen-recording sync, highlights, zooms, PiP, privacy pixelation, screenshot snaps, LATER IN THE VIDEO tease, CTA, SFX, music, grade checks, export, QC and applying Frame.io notes - and whenever someone says "Amboras", "esa's video", "the store-builder / build-along video", "Dots", "Muse", "Chief", "Squatch", "agents in e-commerce" or pastes Amboras review notes.
---

# Amboras channel style

**Who:** the client is **Amboras**. The speaker and final reviewer is the founder, **esa** (spelt "Isa" on screen in Amboras 1). His notes arrive as Frame.io PDFs. **Action Axis** is the agency; it does internal QC rounds before the client sees a cut, and those notes are partly in romanised Bangla.
**What the videos are:** a 11–17 min, 4K YouTube video. It has a ~55–90 s graphics-heavy hook, then he builds or clones a store with AI agents on camera (webcam PiP over his own screen recordings), and ends on A-roll.
**Delivered so far:** Amboras 1 "Amboras OpenAI dots" (Oct 2026, 7 Frame.io rounds) and Amboras 2 "The Art of Using Agents in E-commerce" (Nov 2026, 3 rounds). There are two earlier videos, "Amboras LF" and "LF 2", plus "Amboras 3". Their notes are in `references/earlier-videos-review-notes.md`, but their project files were not available.

Every value below comes from the two project folders, the Frame.io PDFs, the brief and the senior editor's decisions. Where something is unknown it says **ask the senior editor**.

## Files

| File | What it holds |
|---|---|
| `references/client-review-notes.md` | all 182 Frame.io comments from Amboras 1 + 2, verbatim, grouped into rules, with conflicts |
| `references/earlier-videos-review-notes.md` | 210 comments from the earlier videos (IM8 / AG1 / Bloom era) |
| `references/revision-lessons-amboras1.md` | every lesson from Amboras 1's 18 internal revisions (blur, PiP, zoom, Premiere traps) |
| `references/conflicts-and-decisions.md` | where sources disagreed and which rule wins |
| `references/measured-reference-spec.md`, `hook-formula.md` | measurements of the client's reference video (layout, palette, hook beats). Older; overridden where noted |
| `references/motion.md` | the Amboras motion values (house curve) |
| `references/preflight-checklist.md` | the reviewer pre-flight checklist. Run it before every upload |
| `assets/reference-frames/client-reference/` | 20 stills of the client's reference video (layout templates) |
| `assets/reference-frames/delivered-amboras1-final/` | 8 stills of the Amboras 1 final render (2 Nov 2026) |
| `assets/reference-frames/delivered-amboras2-rev02/` | 9 stills of the Amboras 2 Revision 02 render (4 Nov 2026; not yet reviewed by the client) |

## THE rule: the screen shows what he is saying, at the moment he says it

This was the reason for about 30 of the 182 notes. The client said it himself:
> "Please make sure you match what I'm speaking about with what's on screen." (esa, A1 Rev 07, 8:54)
> "Show one by one exactly what he is showing" (Action Axis, A1 Rev 05)

- He names a page, brand, product or element: show **that real thing**, on its real page, on the word. Never use a mock-up, an icon, or a different page ("that is not the hero … Please search what a hero section is", esa A1 Rev 07).
- He sends a prompt. Show the typed prompt in the box, then the **posted** prompt, then **that** prompt's real result. Never show a result before it appears, and never show text he hasn't said yet ("he hasn't put any propmt yet here, hide this", A2 Rev 02; "dont let the viewers know its pre recorded", A1 Rev 03).
- **Typing (senior editor decision, 4 Nov 2026):** if the recording shows him typing, use the real typing. If it does **not**, build a custom typing animation in the prompt field before the send. Then cut to the real send and the real result. Use his exact words, typos included. This replaces the older "no fake typing" rule.
- **He talks through several examples:** show one real screen per example, one by one, in full-size browser cards.
- **He describes a result:** it is already on screen. Let him finish the sentence on that page ("let him finish the sentence", A1 Rev 03).
- **Real assets only.** No icons, invented UI, stock footage or another project's clips to fill a gap. If footage is missing, use a labelled placeholder card and flag it ("MISSING: …").

## Format

| Item | Value | Source |
|---|---|---|
| Timeline | 3840x2160, **23.976 fps**, square pixels (camera is Sony 4:2:2 10-bit 23.976) | both projects |
| Screen recordings | 30 fps; sampled, not blended | both projects |
| Delivery | 4K H.264. "1080p deliveries were rejected" (earlier videos) | A1 render: H.264 Main, 3840x2160, 23.976, ~61 Mb/s, AAC 48 kHz stereo. **Exact export preset: ask the senior editor** |
| Length | A1 16:05, A2 about 11:18 | renders / changelog |
| Captions, intro sting, end card | none. Starts on A-roll (or straight into the hook) and ends on A-roll with a 1 s silent tail | both |

## Look

### Palette (final values used)
| Token | Hex | Use |
|---|---|---|
| cream board | `#F3EEEB` | hook and full-screen graphic background (A2 hook v3+, A1 body/outro) |
| card white | `#FFFFFF` / `#FEFFFD` | cards, pills |
| card border | `#D6D5D3` | 3 px @4K border on cards |
| ink | `#1C1C1C` (A2) / `#111111` (A1) | titles |
| ink 2 | `#454545` | secondary text |
| orange | `#E8742C` | screenshot-card frames, band wipes, tease rim and pill, A-roll label pills, CTA pill, key title word |
| highlight yellow | `#F0DD1B` | the **only** highlight colour: page highlights, spotlight frames |
| privacy | Mosaic (no colour) | pixelation |
| traffic lights | `#FF5F57 #FEBC2E #28C840` | browser-card top bars |

Other oranges also appear. A1's outro highlights use `#EA7A0A`, the A1 CTA uses `#F28A17`, A2's A-roll pills use `#E6871B`, and the A2 render measures `#DD6C30`. A2's yellow boxes use `#EBE720`. **Which orange and yellow are canonical: ask the senior editor.** Until then, use `#E8742C` and `#F0DD1B`.

### Type
- **Inter only** (Bold, Black, SemiBold, Medium). Tracking **-50** on every text layer. Senior editor: "text spacing should be -50 for all text".
- Use **Inter Black** for highlighted words, stat/hero numbers and key words ("more bold for important thing"). Use Inter Bold for the rest.
- White text on orange pills, stamps and buttons is **Inter SemiBold**, one weight everywhere.
- Hook title: black Inter, 120 px @4K, at y 300. Orange sub-label: 84 px at y 450.
- Outro recap: title Inter Bold 150, labels Inter Bold 84.
- Casing is sentence case, exactly: **"E-commerce"** (capital E, flagged 4 times), "Agentic Commerce", "Customer side" / "Brand owner side". Keep his prompt typos exactly as recorded.

### Shapes
- **Screenshot / browser cards:** 90 px margin, 72 px browser bar with traffic lights, radius 30, 3 px `#D6D5D3` border. On hook and outro, use a 10–12 px `#E8742C` frame instead.
- **Pills:** height = 2.05 × text size, horizontal padding 0.85 × size, fully rounded.
- **Soft shadow:** blur 110, 30 px drop, 20 % opacity (pills: 66 / 15 px / 16 %). Turn Gaussian "Repeat Edge Pixels" **off**, and leave a 140 px comp margin, or a hard grey band appears.
- **Cards** are big, centred and evenly spaced. These notes came up 11 times: "Make these bigger", "Too small", "Too much stuff on screen", "dont keep the box".

## Layouts that worked
Open the stills before you build.
1. **Hook board:** cream board, black word-built title with an orange key word, real screenshots or articles in orange-framed browser cards with the key line highlighted yellow, and orange band wipes between scenes.
   - Stills: `delivered-amboras2-rev02/01–03`, `delivered-amboras1-final/02–03`.
   - The client's hook reference is "I Cloned a $600M Brand in 9 Minutes" (Amboras Academy).
2. **LATER IN THE VIDEO tease:**
   - real later footage, fast-forwarded and pixelated (Mosaic)
   - a rounded orange-rim card
   - an orange "LATER IN THE VIDEO" pill
   - the webcam PiP bottom-left
   - Stills: `…amboras1-final/04`, `…amboras2-rev02/04`. The client asked for it again in A2 Rev 02: "show upcoming section here like we did previously".
3. **Screen + webcam PiP:** the screen fills the frame, cropped to the **web page only**. No Mac menu bar, Chrome tab bar or URL bar, and no builder prompt panel while he talks about the result ("client didnt want the upper mackbook bar", "show the webpage only, not with the left prompt bar").
4. **Page highlight / spotlight:**
   - a yellow `#F0DD1B` 16 px frame around the element, with the rest of the web page dimmed 45 %
   - in 5 f, out 4 f, on the word
   - Still: `…amboras2-rev02/08`.
   - From earlier notes: "when he talks about specific elements, gray everything else out and animate that very quickly".
5. **Screenshot snaps (A1 "FX09"):** esa: "I'm really liking this screenshot workflow that you've done."
   - When he takes screenshots: a 20 % white flash, then the capture shrinks 100 → 20 % into a tilted top-right stack (−3/2/−1/3/−2°) with a white border and soft shadow.
   - Moves are 14 f; snaps are 6–7 f apart, each on the frame the page reaches that spot.
   - Show **exactly** as many snaps as end up attached in the chat: "show that exact count—no more, no less". Each one is a different section.
   - Keep the page scrolling continuously under the snaps, and hand each card into its attachment thumbnail.
   - Pattern: `tools/graphics/ae/examples/snap_smooth7.jsx`.
6. **Full-screen explainer cards:** for ideas without screen footage (team of agents, adoption curve, "Dots: its own computer").
   - Cream board, a real screen inside a card, and a slow continuous push.
   - **Hold the card until the screen recording starts, then hard cut.** Never fade to A-roll for a split second.
   - Stills: `…amboras2-rev02/05, 07, 09`.
7. **Outro recap:** cream board, recap cards with orange frames, one orange line. The video ends on A-roll.
8. **CTA:** "Link in the description" orange pill lower third (A1 "Amboras Linked Comp 03": Inter Medium, white on `#E8742C` at 85 %).
   - Placement is mid-video, where he mentions the link.
   - The A2 script says "Keep the single value-led Amboras link mention in the middle", but A2 kept two. **How many: ask the senior editor.**

## Host framing (A-roll and webcam)
- **Webcam PiP:**
  - bottom-right, the same spot on every clip
  - A2 final: Motion scale 45, position 3406,1682, Rounded Crop L 25.81 / R 27.89 / T 7.31 / B 2.16 %, roundness 11. This gives an 800x880 box at x 3006–3806, y 1242–2122, with no border and no shadow.
  - A1 used roundness 12 and a 35 px gap from the edges. (The two projects differ slightly; copy the latest project's values.)
  - Flip it to **bottom-left** (hard cut) when the right side of the UI matters, and in the LATER tease.
- **Headroom:** move the footage *inside* the PiP down (≈60 px @4K), never the window. esa: "the webcam is slightly too low. My head is almost touching the top." and "Bro, what is this framing?"
- **Punch-ins:** 118 % on V1, hard cuts, only at sentence ends, in blocks of at least 8 s. Never zoom out in the last second before a cut.
- **Full-screen A-roll** when he looks at the camera, on emphatic or opinion lines, and whenever he isn't using the laptop ("show his a roll footage in fullscreen. he isnt doing anything on the maptop"; earlier: "punch in on him being full screen rather than keeping him as a webcam the whole time").
- **Lip-sync:** every PiP clip is frame-matched to V1. Re-check after every ripple.
- **Grade:** the senior editor grades inside the A-roll nest, so never touch it. Notes to report to them, not fix:
  - "My skin looks way too white" (esa)
  - "Color grade is too washed out, Match the previous one"
  - Match the previous video side by side, **including skin hue**, not just wall and levels.

## Motion (summary; full values in `references/motion.md`)
The **house curve** is used everywhere: speed 0, out 25 % / in 90 % (cubic-bezier(0.25,0,0.10,1)).
- **Entrances:** slide-up 40 px over 24–30 f plus a 10–12 f fade. Cards settle 80 → 100 % with defocus over 18 f. Words drop 36 px over 12 f.
- **Drift:** a 2.5 % continuous drift on every card, still moving at the cut.
- **Motion blur:** layer and comp, 180°.
- **Never:** scale from 0, overshoot, linear keys or default Easy Ease.
- **Count-ups** land 2 f before the spoken number.
- **Why:** the client found the measured 15/23 f pops "not smooth enough". Run `SM.audit` on every comp.
- **Exceptions:**
  - the orange band wipes (7–10 f, measured per-frame curve)
  - continuous scroll keys in the snap comp
- **Screen zooms:**
  - **few and gentle**, about 112–140 %; never so tight the context is lost
  - 14–24 f on the house curve, target locked, hold through cuts
  - nothing zoomed under the PiP
  - Client: "why is this so zoomed in? Did I upload a zoomed-in version of the screen recording?", "again, super zoomed in. For what?", "You could zoom out a bit - it's fine if the focused content is slightly to the left".
- **Freeze frames still move:** a slow push or pan. Use the recording at real speed: freeze, never slow down, and fast-forward only in the LATER tease.

## Content rules (what needs sign-off)
- **No invented results:** no made-up launch, A/B winner, conversion uplift or sales number. Show only the endpoint actually reached (brief, 22 Oct 2026).
- **Demo data stays demo data:** demo prices, reviews and "illustrative selectors" are not real results. Don't caption them as if they were.
- **Every $ figure or stat on screen must be one he said or showed.** These need client sign-off before delivery:
  - A1: "Hundreds of millions / year", "$200,000/mo", "60,000 stores", "Fastest-growing AI-native platform", £173.49, 78.5 %
  - A2: "brand worth hundreds of millions", "it will be logged too"
- **Remove spoken claims the screen contradicts.**
- **Social proof** = real articles with the key line highlighted (hook), real logos (official assets or Wikimedia), and the client's own logo PNGs. Never make a homemade logo ("Please include the Ridge logo here.").
- **Privacy (esa, every round):**
  - "please always blur my doc when it comes up. Just pixelate it."
  - "don't include the bit where I say I'm going to blur it. Just blur it."
  - "okay, you've pixelated the doc here, but previously the doc wasn't pixelated."
- **Pixelate, one style everywhere:** Mosaic, 96 tiles, tile height 80, roundness 20, on a duplicate of the screen clip at the same source frame, under the PiP, tracked per frame.
- **Cover:** inboxes, account e-mails, other chats, task-history panels, his private docs, addresses, Dock, Downloads names. Crop off the menu bar and tabs.
- Never show the checkout page unless he talks about it.

## Cutting
- Remove every fumble, retake, "um/uh", throat clear, laptop glance and line aimed at the editor. Keep the last clean take.
  - "Bad cut here, DOuble take"
  - "cut the part when he looks at the laptop"
  - "remove this clip where I've said, "But I've noticed the button." That's nonsense." (esa)
- **Never clip a word.** Check every join by ear on the Shure mic. Six notes in A1 Rev 05 alone were clipped words.
- No repeated content: "that repeeated clip, youve already shown this prompt was sent".
- No white flashes, dead screens, 1-frame A-roll slivers or fast switching ("white screen for a long time", "Fix this frame, Its switching fast").

## Sound
- **Dialogue:** the Shure mic WAV, never camera audio. Keep it even: raise quiet clips +2–5 dB. "Audio level dropped here, Lets equalize the audio". "PLEASE CHECK IF THE AUDIO IS DOUBLE OR NOT."
- **SFX: hook only** (senior editor, Phase 10 of Amboras 2: "use some sfx and a BGM for HOOK portion like amboras 1"). The A2 hook cues are in `.claude/skills/amboras-sound/SKILL.md`. No SFX in the body or the outro.
- **Music: hook only**, about −30 dB, with a slow fade out (1–2 s); never stop abruptly. Use a **different but similar** track each video ("do not use same BGM use similar instead"). Tracks used so far, both Epidemic Sound: A1 "My Moon and Your Sun" (Hampus Naeselius), A2 "Fifty Fifty" (Ballpoint).
- **Loudness:** A2 dialogue was about −23 LUFS integrated with true peak ≤ −1.3 dBTP. The A1 plan targeted −21 LUFS / −1 dBTP. **Final master level: ask the senior editor** (they did the master in both videos).

## Client notes that became rules (quotes)
Full list with timecodes: `references/client-review-notes.md`. Rules count in brackets.
- Screen = speech: "Please make sure you match what I'm speaking about with what's on screen." (30)
- Clean cut: "let him finish the sentence" (35)
- Zoom less: "again, super zoomed in. For what?" (15)
- **Highlight the page, not the prompt:**
  - "when I'm talking about the inset, can you highlight it on the page?" / "dont highlight the prompt" (×5) / "mark with yellow" (15)
- **Show pages properly but crop the desktop:**
  - "you don't show the pages properly. Please could you take more time to show them?"
  - "You need to show it elsewhere, but that doesn't mean you need to show the whole screen."
  - (14)
- Relevant screens: "can you show more relevent screenshare here", "show the store, not the product pictures" (6)
- Framing: "My head is almost touching the top." (7)
- Privacy: "please always blur my doc when it comes up. Just pixelate it." (5, all esa)
- Screenshots: "I'm really liking this screenshot workflow", "dont just add the ss, add them in a better way" (5)
- Audio even (6), grade warm and consistent (5), casing "E-commerce" (7), layout big, spaced and uncluttered (11), no repeats (3), no glitches (9).
- **Praised, keep doing:**
  - "this looks great. Thanks for showing it like this." (A1 Rev 07, 6:04)
  - "this was really good." (A1 Rev 06, 5:46)
  - the screenshot workflow (A1 Rev 06, 8:04)
  - earlier videos: the border + slow-flash highlight ("I really like this animation. Use it more throughout")

## Reviewer pre-flight
Run `references/preflight-checklist.md` (or `/qc-before-export`) on Premiere timeline frames before every upload. Re-check every note from the previous round: "This is not fixed yet" happened.


## Review notes log
Read `references/review-notes-log.md` before every edit: newer client notes there override this file.
