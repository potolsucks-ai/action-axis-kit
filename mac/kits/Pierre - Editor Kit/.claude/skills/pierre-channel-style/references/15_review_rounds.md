# 15 Every review note so far (Pierre) and what was done

Two kinds of notes: the **client's** (Pierre, through the PM / Frame.io, on an export) and the **senior editor's** (the user of this
workspace, given while working). Both became rules. Client timecodes were often 10-40 s off what was on the timeline (the client
watched a re-cut export): always map a note to the words he says, and say where you moved it.

## Video 1 - "How to Add $100k/Month With YouTube" (allegory1, Oct 2026)

**Editor, during the build**
- "Build hook scenes ... animations in important parts ... excluding the scenes where the Miro board is present."
- Then the editor cut the hook (0-30 s) and the board/wipe/B-roll themselves: the hook became untouchable.
- 2026-10-12: re-edit everything after 0:30 like `Reference.mp4` (dark scenes, host portrait card) - then the same day, with two
  reference images: **switch every animation to the light theme** (#E8E8E8, burgundy titles, dark pills, metric card spacing).
- The editor then curated the build heavily: deleted most overlays (V6: 63 -> 28), kept 40 scenes, disabled some, added their own
  "shotcraft" IMPACT comps, scaled cards in Premiere (TAM 70 %, ICP 80 %, metric cards 50-66 % at the top). Lesson: fewer,
  better graphics; copy their scale/position for new cards.

**Client list 1 (#9 and the revisions R1-R8, on the V11 timeline)**
| Note | Done |
|---|---|
| 1:00 ICP sheet | lower third with a PDF icon "Download your free ICP sheet / in the description", same transform as the editor's ICP card |
| 1:06 "add the $ sign" | "People at $200K a month" / "Do not watch $200K videos" / "Watch videos for $1M a month" |
| 3:58 "remove fade" in white scenes with the portrait | every opacity ramp in the 46 portrait comps made instant (`nofade_lib.jsx`); new scenes built without fades |
| 9:21 YouTube strategist | small definition card ("YOUTUBE STRATEGIST" tag + burgundy definition) placed where he says it (9:30.8) |
| 15:35 awareness animation | "Levels of awareness" ladder, each stage turns burgundy with its definition on his word |
| 25:03 CTA + link -> hidden VSL | "CTA in the video" + "Link in the description" -> arrows -> "Hidden YouTube VSL" |
| 28:10 people icons | founder / the one in between (burgundy) / 8 content-team icons on his words; labels "Founder" / "Content team" only |
| 29:33 link in description | lower third with a down-arrow icon |
| subtitles (general) | small white subtitles only while he is alone on full camera |

**Client list 2 (#10-#35, on export `Pieree_EDIT_4_1.mp4`, mapped through the editor's 377-cut sequence)**
| Note | Done |
|---|---|
| #11 preview his video (Jeremy Haynes, $1M/month) | NOT done: needs the video file from the editor (no downloads) |
| #12 same lower third as #9 | PDF-icon lower third again at 1:21.8 |
| #14 Miro visual | the editor's "3-6 month lag" board shot with the host circle |
| #16 | "THE BIGGEST TRAP / Changing strategy too soon" |
| #18 | "Random TAM" -> "Random people" |
| #22 / #25 camera full screen / bigger circle | host full screen during those board stretches, two-colour wipes at the switches |
| #23 / #24 remove rectangle / highlight | board highlights disabled |
| #27 | "Book a call" -> "Webinar / book call" |
| #28 show example clip | B-roll from the editor's file (Hormozi's mid-video roadmap CTA), muted |
| #29 arrow instead of rectangle | burgundy arrow travelling over the 12 video dots |
| #30 / #32 cut straight to animation, remove fade | no half second of face between the wipe and the scene; no fades |
| #33 three vertical photos | Acquisition.com building, Money Models selfie, Acquisition.com badge; kicker "MY TIME AT ACQUISITION.COM" |
| #35 link in description | lower third moved to where he says it (30:19.6) |

## Video 2 - "The $500K/Month Content Team System" (allegory1\V 2, Oct 2026)

**Editor**
- "Portrait/host scenes must NOT start from a blank screen" ("header + portrait fade in from blank looked bad").
- "Matt-Gray-style creative animation, not text cards" - ported to the light burgundy identity.
- The hook (0 - 1:37:10) is the editor's; build after it. Later the editor approved 7 static hook mockups -> built H01-H07.
- Beat zooms + float + camera shake (from a skills pass) "look bad" -> removed. **Smooth ease everywhere** (Bezier out 40 / in 88,
  0.4 s rise + 0.16 s fade, motion blur).
- "Whenever he says step 1, 2 ... separate scenes for steps, no portrait, a roadmap like the first project" -> STEP01-06.
  Then: future steps blurred, done + current clear ("like we are progressing").
- H01 overlapped his face -> centre kept clear, graphics on the side rails.
- "Points on the left but nothing on the right" (H07) -> a morphing container illustrates each item.
- Straight cuts: the A-roll shrinking into the card was dropped (no shrink, no grow-back, no end fades).
- Fix list 1: S22 real Slack bot on an iPhone; S24 clock icon; S25 real photos on the names + a better Respect button + real UI;
  S28 a real countdown; S29 match the words; S30 "the exact Slack UI"; S32C "improve a lot"; S33/S34 real dashboard UI that does
  not overlap the A-roll. H02: a counter on "seven figure", names -> creator chips with photos and subscriber counts.
- Fix list 2 (2026-10-16): "keep him in the middle" in ALL 24 host cards (face-track null); S11 a real ellipse with chips on the
  line; S12 nothing hidden under the toggle knob; S21 highlight below the day label; S23 one card at a time; 15:23 a 2-frame
  flash of the camera before S32 removed; S33-S35 PiP on the top layer (panels slide under him); S35 highlights sized to columns.
- Subtitles: gaps and missing words -> re-transcribed the edited audio, no-gap SRT; extra stretches on request.
- Audio: the lav was intermittently covered (muffled top end) -> no clean retakes existed after the hook -> match-EQ restore.
