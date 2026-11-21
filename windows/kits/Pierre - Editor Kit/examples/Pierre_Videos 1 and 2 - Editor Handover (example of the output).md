# Pierre - Videos 1 and 2 - Editor handover (example)

Written from the real project files (`allegory1\_STATE.md`, `_edit_log.md`, `V 2\_STATE.md`, `_edit_log.md`, `_DYNAMIC_LINK_GUIDE.md`).
It shows what a handover for this client looks like. Paths are relative to `F:\Adobe PR X Claude\allegory1\`.

---

## Video 2 - "The $500K/Month Content Team System"

Status 2026-10-16 01:34: open **`V 2\Pierre_500KContentTeam_02_V27.prproj`**, sequence `Pierre_500KContentTeam_02_EDIT`
(20:28.80, 25 fps). After Effects: `V 2\ae\Pierre 2.aep`. Not exported after the last fixes. SFX levels measured, not listened to by Claude.
Your original `Pierre 2.prproj` was never written; `_V0_BACKUP` is the untouched copy.

### What was built
- **Cut:** 38:26 of raw (1080p50, one camera, two identical audio streams) -> 373 pieces, 20:56.03, then your re-cut to 390 clips,
  20:28.80. 372 Constant Power crossfades (3 f in pauses, 1 f on tight word cuts); wide / tight 115 % framing. Re-transcription
  similarity 0.978, every diff explained. Two structural moves he asked for on camera (leadership definition to the intro; meeting
  structure after the weekly meeting system); 19 profanities removed (list in `_review\cut_decisions.md`).
- **Dialogue:** -25.6 LUFS source -> processed copy `footage\..._dialogue_v7.mov` (video stream bit-identical), export measured
  -14.1 LUFS / -2.2 dBTP. Muffled-lav stretches after the hook restored by match EQ (no clean retakes existed); 3 spots
  (13:02, 13:59, 14:36) remain about 6 dB dull.
- **Hook (0 - 1:37:10):** H01-H07 built from 7 approved mockups (team roles on the left rail + "Content Team System" card; $0 ->
  $1,000,000+ counter, 350M+ digits, Acquisition.com badge, creator chips; split-flap career badge; perspectives Venn; the mistake;
  leadership; the roadmap window with a morphing container).
- **Body:** S08-S36 on V2 (diagnose map, alert feed, ownership line and card, performance waterfall, check cascade, task table,
  Monday meetings, Slack scorecard bot on an iPhone, meeting wins, action items, share + respect, daily calls, time-study countdown,
  Eisenhower matrix, Slack #shout-outs, energy call, your role, a real web-app dashboard with the facecam PiP, name tag + CTA).
- **STEP01-06_Roadmap** on V3, full frame, no portrait, future steps blurred, the current one un-blurs as the line arrives.
- **SFX:** 528 cues from Botanica V4 on A3-A7 (hook 115, body 413), timed from the AE key events; median -23 dB (hook) / -26 dB (body)
  under the voice.
- **Subtitles:** SRT caption tracks (`V 2\subs\*.srt`), only on full-frame host stretches, no gaps; you upgrade them to graphics.

### Rounds
| Note (you) | Done |
|---|---|
| "start animation; portrait scenes never from a blank screen; Matt-Gray-style creative animation" | light burgundy identity kept; host card full from frame 1 |
| "the hook is mine; animate after 1:37:10" | S01/S02 dropped from the timeline (kept in AE) |
| hook mockups approved | H01-H07 built and placed, `_V16` |
| beat zooms and float look bad | removed; smooth ease everywhere (Bezier 40/88, 0.4 s rise + 0.16 s fade, motion blur) |
| "separate scenes whenever he says step N, no portrait, roadmap like the first project" + "future steps blurred" | STEP01-06, `_V18` |
| H01 overlaps the host | centre kept clear, side rails only |
| your re-cut (390 clips) | every scene re-timed by word anchors, AROLL_MASTER regenerated, re-placed, `_V19` |
| S22 / S24 / S25 / S28 / S29 / S30 / S32C / S33 / S34 list | real Slack, clock icon, photos + Respect button, real countdown, word-matched matrix, exact Slack desktop, rebuilt role scene, real dashboard clear of the PiP, `_V20` |
| H02: counter on "seven figure", photos + subscriber counts on the names | counter + creator chips (photos not supplied: initials) |
| fix list 2026-10-16 (keep him centred in all cards, S11 ellipse, S12 knob, S21 highlight, S23 one card at a time, 2-frame flash at 15:23, PiP on top, S35 highlights) | patched in place in AE (your AE edits kept), `_V25` |
| subtitles with gaps / missing words; extra stretches 2:14-2:36 and 6:19-6:34 | re-transcribed edited audio, no-gap SRTs, `_V24`, `_V26`, `_V27` |

### Claims on screen awaiting sign-off
"7 figures+", "350M+ views", Alex / Leila Hormozi and Sharran Srivatsaa, "100% of productive meetings", "Fractional head of media".
### Illustrative values (not his numbers)
S22 slider values, S28 sheet times and tags, S33 goal progress and statuses, S35 table.
### Not done / open
Photos of Alex, Leila and Sharran (`V 2\ae\assets\people\*.jpg`); fonts Instrument Serif / Geist not installed (Georgia / Inter /
Consolas stand-ins); S24 "100%" stamp touches the "Optional" pill; re-added clips contain words cut earlier as profanity (14:44,
15:58-16:31, 17:31) - left as you cut them; music none; final export not made.

---

## Video 1 - "How to Add $100k/Month With YouTube (Full Training)"

Status 2026-10-12 22:15: open **`Allegory1_100kMonthYouTube_01_V11.prproj`** (and the V12 work described below), sequence
`Pieree_EDIT`. After Effects: `ae\Pieree.aep`. Your state before the client revisions: `..._01_V10.prproj` +
`ae\Pieree_BACKUP_before_client_revisions_2026-10-12.aep`. Not rendered after the revisions (a full render takes about 2 h).

### What was built
- **Cut:** 85:40 of raw 4K 25p (an abandoned first attempt, the main take with ~12 hook retakes, the CTA take) -> 32:45, 329 cuts,
  hook up to 29.0 s, six steps + CTA. Then your own cut (hook 0-30 s, Miro, wipes, B-roll; 377 cuts in your `Pieree_EDIT_4`).
- **Layout:** Miro board recordings (OBS 1080p50) as the main picture only where they show what he talks about; the host in a
  white-ringed face circle there (Track Matte Key + `_gfx\` mattes). Board camera moves + 13 dim-and-outline highlights.
- **Graphics:** first a dark card set (63 impacts), then on 2026-10-12 the re-edit after your hook: 110 scenes/overlays, then
  **the light theme for all 146 comps** from your two reference images (#E8E8E8, burgundy titles, dark pills, metric card spacing).
- **Audio:** dialogue processed offline to -14.3 LUFS / -1.7 dBTP; your later enhanced-speech track measured -24.3 LUFS (flagged,
  not changed). 252 SFX cues on A17-A19. No music after the hook (your decision).

### Client rounds
| Note | Done |
|---|---|
| ICP sheet (1:00, 1:23) | PDF-icon lower third "Download your free ICP sheet / in the description" with your 80 % transform |
| add the $ sign (1:06) | "$200K" / "$1M" |
| remove fades on white scenes with the portrait (3:58, 21:07, 25:06) | every opacity ramp in 46 portrait comps made instant; new scenes without fades |
| YouTube strategist card (9:21) | definition card placed where he says it, 9:30.8 |
| awareness animation (15:35) | "Levels of awareness" ladder on his words |
| camera full screen / bigger circle (16:30, 18:35) | full-frame host copies on a higher track + two-colour wipes |
| remove rectangle / highlight (17:12, 17:59) | highlights disabled |
| webinar / book call (22:20) | "Webinar / book call" |
| show example clip (23:17) | your Hormozi B-roll file, muted |
| arrow instead of rectangle (24:37) | burgundy arrow over the 12 video dots |
| cut straight to animation; CTA + link -> hidden VSL (24:56-25:06) | no face between wipe and scene; CTA scene at "Send viewers to the VSL" |
| 3 vertical photos (26:43) | building, Money Models selfie, badge; "MY TIME AT ACQUISITION.COM" |
| people icons (28:10) | founder / one in between / 8 team icons, placed at 28:51 where he says it |
| link in description (29:33) | lower third at 30:19.6 where he says it |
| preview his video (1:12) | not done: needs the video file |
| subtitles | small white subtitles only on full-frame host stretches |

Choices made for you: no stock B-roll; claim numbers from his speech kept off screen until signed off (250M views, 90 % of the
room, +30 % clicks, 100 % of clients ...); STEP04 and the "250M" card built but disabled; no end card.

---

## Lessons carried into this kit
1. Inventory first: the editor curates heavily (deleted most overlays, added their own comps, scaled cards). Never rebuild over it.
2. The light theme, straight cuts and no fades are final. Beat zooms, float and shake are out.
3. Time to words on the real timeline; client timecodes drift.
4. One AE batch at a time; Save As a new `_V`; never `save_project` over a file.
5. Subtitles as an SRT caption track, re-transcribed from the edited audio, no gaps.
