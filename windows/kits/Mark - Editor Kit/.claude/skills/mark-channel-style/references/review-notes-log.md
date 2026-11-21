# Every review note on Mark's videos, and the rule it became

"Senior editor" = the person who ran these edits and owns this kit (he reviewed every version in Premiere). "Client" = Mark's side.
Timecodes are from the version that was reviewed. Newest first within each video. When two notes conflict, the newer one wins; a rule
marked **(standing)** applies to every new Mark video.

## The 8 Levels of Business in 12 Minutes (24 Oct 2026, V1-V7)

| Version | Note (words as given) | What was done | Rule |
|---|---|---|---|
| V6 > V7 | "sometimes it's low, sometimes it's high" (dialogue) | Phrase-level rider to -14 LUFS (`py/audio_rider.py`), levelled WAV on A6 with the A1 cuts, camera audio disabled, all SFX +11 dB | Level wandering dialogue offline; disable, never delete, the original **(standing)** |
| V5 > V6 | "we don't want any in animation in any animations" | `A.NOIN`: entrances instant on the word; only growth, pen, unblur, fade-outs animate | **No entrance animations (standing, newest)** |
| V5 > V6 | "animate exactly what he says"; "a lot of animations isn't synced to the text"; B16, B42 late; B40 no "10 million" | Every scene re-cued word by word (`py/recue.py`); numbers on the end of the word before; titles when said; examples he never says removed | Element on the word that names it; never an example he does not say **(standing)** |
| V5 > V6 | B47 should be the host's face + elements | New `outro_host`: transparent comp over the host (comment card, Subscribe, links + arrow) | Outro can sit over the host |
| V4 > V5 | "a lot of silences throughout the video, we need to remove them" (screenshot of clip tails) | 216 pauses rippled out on all tracks (11:34 > 10:46) | Remove silences on all tracks at once **(standing)** |
| V3 > V4 | "too much animations ... only add animation when he is talking something important or he is writing or showing something, his eyes is down; just disable the other useless animations, no need to remove them" | 21 body comps + 99 SFX disabled (not deleted); graphics 97 % > 53 % of the body | **Density = important lines + eyes-down moments; disable extras (standing, replaces "every ~10 s")** |
| setup | Sequence `Main` is 25 fps (set by the senior editor) | never changed | Never change the sequence settings |
| V6 | Senior editor's own edits found: 8 A-roll trims, end at 642.04, B04/B07/B09/B30 re-enabled, HOOK_07 disabled | Kept as they are | His timeline edits are final **(standing)** |

## 9 legal ways to pay less tax (19 Oct 2026, V1-V9)

| Version | Note | What was done | Rule |
|---|---|---|---|
| V9 | "01 comes 2-9 blurred; 2 comes, 1 already unblurred, 2 unblurs, rest blurred" | Roadmap made cumulative (9 roadmap comps rebuilt in place) | **Cumulative roadmap (standing)** |
| V7 > V9 | "there are a lot of silences throughout the video, we need to delete them" | 146 pauses (34.8 s) rippled on every track except the music; music end trimmed | Silences on all tracks; never razor music **(standing)** |
| V7 > V8 | 3:20 B08 labels overlapped the shapes | Roomier flow layout; label placement rule (beside / above / right of the line) | **Text never overlaps an element (standing)** |
| V7 > V8 | 3:57 B10 was a title alone for 16 s | Checklist that builds with the sentence | No title-only frame over ~4 s **(standing)** |
| V7 > V8 | 8:55 B24 | Split into "The problem" (taxed twice) + new B44 "The fix" (taxed once) | Problem / fix as two beats |
| V7 > V8 | 13:22 CTA | New B43 CTA card (card + bobbing arrow + red-pen underline) | CTA overlay card |
| V6 > V7 | (QA) B14 / B24 / B38 opened on a title for 13-19 s | Started later, at the sentence that fills them; two host captions added | as above |
| V5 > V6 | "keep the first color theme we did before, we dont need to use the lemon green" | Back to lamp amber + red pen | **No lemon / lime green (standing)** |
| V4 > V5 | Client side: "we used red way more than lemon green ... up to 20 s all is red" | Lemon Green #ADF802 accent, much less red (reverted the same day, row above) | superseded |
| V4 | "build the rest of the body, also keep no silences" | Tight pacing everywhere, not only the hook | Tight cut everywhere |
| V3 > V4 | "never use the text animation on hook 1 line 2" (tracking spread-in); "keep minimal simple text animations like Apple" | One reveal: fade-up 14 px + blur 8 > 0 | **Never tracking / typewriter text (standing)**; Apple-in later replaced by no entrances (8 Levels) |
| V3 > V4 | S1 one line at a time; "a lot of silences in the hook, keep it fast paced, all words must finish" | Hook re-cut tighter (40.92 > 38.56 s), re-transcribed identical | **Hook tightest; one caption line at a time (standing)** |
| V3 > V4 | S2 keep visual hierarchy, no text overlapping elements | kicker > title > one subtitle; stamps on empty card space | **Hierarchy (standing)** |
| V3 > V4 | S5 blur the ways (names), not the whole card | Only names blurred | Blur names only **(standing)** |
| V2 > V3 | S1 captions too fast / all 3 lines the same | (then replaced in V4) | |
| V2 > V3 | S2 drop shadows; S5 "no shadows (never again)" | Every shadow removed | **No shadows anywhere (standing)** |
| V2 > V3 | S3 graphics not aligned with the phone; "want real advice in a real UI" | Real short-video feed UI (`TT_FEED`) | **Real UI for named platforms (standing)** |
| V2 > V3 | S4 "just text", wants practical eye-catching | CPA licence card with the live host, seal, team, client grid, savings meter | **Practical visuals (standing)** |
| V1 | "Recorded hook differs from the script's hook" | The cut follows the recording | The recording decides |
| V1 | Body = low-priority delivery: medium effort, reusable templates; not very low effort either | `TPL.*` templates | Body medium effort by default |

## If you don't know cash flow (16-17 Oct 2026, V1-V21)

| Version | Note | What was done | Rule |
|---|---|---|---|
| V20 > V21 | "use only IBM Plex Mono" | All text Plex Mono, hierarchy by weight; HOOK_01_THESIS left in Inter ("don't touch it") | **One font (standing)** |
| V20 > V21 | 0:32:05 wrong calculation (second time) | Net income computed from the same curve as expenses on every frame | **Maths on screen must be right on every frame (standing)** |
| V20 > V21 | 1:33:22 hold BODY_04 to the end of the sentence | End override to the cut after "...into cashflow." | Hold until the sentence ends |
| V19 > V20 | Client brand brief (colours, Plex Mono + Plex Sans, music "ambient, minimal piano", SFX "marker on paper, cap clicks, page turns") | New palette tokens, red-pen marks (`A.pen`), brief SFX palette | **Brand (standing)** |
| V18 > V19 | 0:32:05 wrong calculation | Expenses count to $4,620,000 and turn red when net flips to -$120,000 | as above |
| V18 > V19 | 1:39:19 fix the cut; 13:13:10 remove that cut | 3-frame blip and a 10-frame "actually" clip removed | No blips |
| V18 > V19 | 2:19:16 overlap; 4:19:00 remove "not your own balance sheet" | Guide line shortened, label moved; line removed | No overlaps |
| V18 > V19 | 8:03:16 end BODY_15 on the cut after "...banking financing partner" | End override | End on the sentence's cut |
| V18 > V19 | 11:39:05 lipsync | Facecam PiPs re-cut from the current timeline | **Re-check PiP lip-sync after any move (standing)** |
| V17 > V18 | "its very less sfx now lets add some more" | Second subtle layer (pops, ticks, exit sweeps), 9 cues / min | SFX present but subtle |
| V16 > V17 | "very minimal, calm video, smooth subtle" SFX | 39 cues (soft whoosh per full-screen entrance, click per overlay) | |
| V15 > V16 | "a lot of animations are misplaced" (mid-shot starts) | `py/snap_cuts.py`: 35 of 43 graphics on a cut | **Graphics start on A-roll cuts (standing)** |
| V14 > V15 | "00:01:40:24 we need an animation from here" | Cash-cycle timeline 1:40:24-2:59 | |
| V12 > V14 | 1:13:05, 1:31:16, 4:14:15, 5:22:12 "only text, make it premium, eye-catchy, practical" | All 11 number scenes became visuals (`viz_lib.jsx`, `viz2_lib.jsx`) | **Practical, not text cards (standing)** |
| V11 > V12 | "there are gaps in a lot of animations, time this correctly" | `py/close_gaps.py`: graphics butt each other | **No gaps (standing)** |
| V10 > V11 | "00:00:25:07 we need to show your 5 reasons but they are blurred" | Blurred roadmap teaser in the hook | Blurred teaser in the hook |
| V9 > V10 | "remove all the impacts and zoom, keep static, I'll add those myself; subtitles clean and minimal, no strokes" | `A.STATIC = true`; plain captions | **Static camera; plain captions (standing)** |
| V8 > V9 | "improve animations till 00:00:29:08, make the hook a banger, start with the host, not an animation scene" | Host-first hook | **Open on the host (standing)** |
| V7 > V8 | Senior editor switched the sequence to 25 fps | Placed clips became the master timing | 25 fps |
| V6 > V7 | "all animations are very fast, we need ease in and out smooth" | `A.SPEED = 3.5`, ease 50 / 78 | **Smooth, slow ease (standing)** |
| V5 > V6 | "you made all animation button/card style, we need 70% full screen, 30% card" | 31 of 44 graphics full-screen; PiP on scenes > 7 s | **70 / 30 (standing)** |
| V4 | User wants a high-effort hook, then clean minimal body animations, everything editable in AE via Dynamic Link | | **Editable comps via Dynamic Link (standing)** |
| V1 > V3 | "remove these silences, keep pacing tight, words must finish" | Tight cut (pauses >= 0.16 s removed) | **Tight cut, words finish (standing)** |

<!-- frameio-review-2026-11-08 -->
- **2026-11-08** · Frame.io: He sits properly in the middle, with no extra space on one side. (team: "he should be in the middle, there are space in his left side")
- **2026-11-08** · Frame.io: When he mentions the link below, put it bottom middle with a downward arrow. (team: "whenever he talks about checking out the link bellow, put that thing in the bottom middle with a downward arrow")
- **2026-11-08** · Frame.io: Keep clear spacing between elements; avoid near-black colours outside the brand. (team: "increase spacing / dont use this black like colour")
- **2026-11-08** · Frame.io: No cut words, double phrases or fumbles left in. (team: "CPA word got cut / for you was told twice / fumble")
