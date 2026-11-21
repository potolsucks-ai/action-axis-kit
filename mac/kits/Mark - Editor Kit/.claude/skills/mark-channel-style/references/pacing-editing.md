# Cutting, captions, sound, music, dialogue: Mark Edler, CPA

## A-roll (always first, before any graphics)

The senior editor approves the cut before anything is built on it.

- **Tight jump cuts, no audible pauses, every word finishes** (Cashflow: "remove these silences, keep pacing tight, words must finish").
- Remove retakes (keep the last clean take), false starts, stutters, "um / uh", doubled words, restarted outros, off-mic lines
  (Cashflow had "Mango, come on").
- Speech-recognition "doubled words" are often hallucinations: on Cashflow 7 drops deleted real words and were reverted. Confirm every
  double by re-transcribing a narrow window (two models) or a CTC decode before cutting it.
- Cut points come from the 10 ms loudness (RMS) envelope, not from word end times. Numbers that worked (`py/cut.py`):

| | Remove pauses longer than | Air kept after the voice decays | Air kept before the next onset |
|---|---|---|---|
| Body | 0.22 s | 0.10 s | 0.05 s |
| Hook (tightest) | 0.10 s | 0.03 s | 0.02 s |

  Speech threshold about -52 dB, word-tail threshold about -60 dB (measure the noise floor of each recording; 8 Levels was ~5 dB quieter).
  Aligned word spans are protected, so quiet words ("on", "37") are never cut.
- Plan in-points on the **25 fps grid**: Premiere snaps source in-points to it and can land a clip one frame early (aim at the middle of the
  first source frame at or after the grid time; extend 1-frame-short clips to the next clip).
- **Prove the cut:** render the plan's audio, re-transcribe it, compare with the kept words (`py/qa_cut.py`). Expect only wording variants
  (gonna / going to, numerals). Then re-check flagged joins in narrow windows.
- Keep the untouched recording as sequence `Main_RAW`; the cut lives in `Main`.
- The recording, not the script, decides the cut: Mark does not read the script word for word.

## Silences after graphics exist

When the senior editor asks to remove silences on a timeline that already has graphics and SFX: remove them on **every track at once**
(razor all tracks at both edges, delete the slices, shift everything after), so A-roll, comps and SFX stay in sync (`py/silence_cut.py` +
`ppro/silence_ripple.jsx`). Pauses = loudness under about -44 dB (9 Ways) / -48 dB (8 Levels) for at least 0.2 s, breaths included; keep
0.06 s after and 0.05 s before speech. **Never razor the music**: trim its end instead. After this the AE comps and spec files stay in the
pre-silence time base; the placed timeline is a new file (see the pipeline skill).

## Graphics timing

- A graphic starts on the A-roll cut where its footage begins, never mid-shot (`py/snap_cuts.py`: back to the previous cut up to 2 s, or a
  cut up to 0.25 s later). Reveals inside land on the words.
- Graphics butt each other: no 1-frame host flashes (`py/close_gaps.py`).
- Density: only important lines and eyes-down moments (8 Levels rule; see the style skill). Disable extras, do not delete them.
- Any on-screen maths must be correct (Cashflow's P&L was flagged twice: expenses and net income now come from one curve so no frame disagrees).
- Facecam PiP lip-sync breaks when comps move after a build: re-export the timeline, rebuild the spec, rebuild the comps, then check.

## Captions

- Plain **white**, sentence case, one line at a time, no gaps, no missing words. **No shadow, stroke, box or colour highlight.**
  (Cashflow V10 used a soft shadow; the later house rule removed every shadow.)
- If his shirt is light, a soft dark gradient at the bottom of the frame under the caption is allowed (9 Ways hook).
- In all three videos captions were only in the hook and in a few key-line caption comps (AE text layers in Dynamic Link comps, editable in
  AE). The senior editor removed four key-line captions on Cashflow. Full-video subtitles were never made for Mark: ask the senior editor
  before adding any.
- Never the same words twice: drop the caption line when a title or a checklist row already shows it.

## Sound

- **Palette from the brief:** page turns, cap clicks, marker strokes. Calm and subtle. Method and levels: the `sound-design` skill.
- Track layout used: A1 dialogue, A2 page turns / paper flips, A3 cap clicks, A4 marker strokes (9 Ways, 8 Levels). Cashflow spread its
  layers over A2-A7 with music on A8.
- The senior editor adds, moves and deletes SFX by hand. Never clear a whole SFX layer without first listing what is on the timeline
  (Cashflow: a clear removed 3 clicks the senior editor had added).

## Music

- Brief: "ambient, minimal piano". The senior editor picks and lays the music (Cashflow A8 and the 9 Ways hook on A6 both used "Change" by
  DaniHaDani; 8 Levels had none at V7). Never move, cut, razor or re-level it.

## Dialogue

- His voice is the camera's own sound. No Speech Enhance unless asked. (A file `Main_2-enhanced-v2.mp3` exists in the 9 Ways folder; whether
  it was used in the edit is not logged: ask the senior editor.)
- If the level wanders ("sometimes it's low, sometimes it's high", 8 Levels): level it offline with `py/audio_rider.py` (phrase gain rider,
  high-pass 70 Hz, 2:1 compressor over -20 dB, true-peak limiter, -14 LUFS for the edit), put it on a new bottom track with exactly the A1
  cuts (`ppro/dialogue_swap.jsx`), **disable** (not delete) the camera audio, and raise all SFX by the same amount (+11 dB there).

## Working with the senior editor's timeline

- The senior editor trims, deletes, moves, disables and adds things between passes. Treat every change as final; re-time your work to it.
- Save every pass as a new version (`_V7`, `_V8` ...), never overwrite.
- Review notes arrive as timecodes (`00:03:20:06 text overlaps the shape`): fix exactly those, report each.
