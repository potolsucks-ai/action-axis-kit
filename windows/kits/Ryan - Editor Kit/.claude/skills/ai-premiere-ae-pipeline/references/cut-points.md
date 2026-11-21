# Cut points that never clip a word (from `py\cut.py` on the Template video)

- Word times from WhisperX are only a guide: edges are set on the **10 ms RMS envelope** of the source sound (`data/rms10ms.npy`).
- Two thresholds per recording, measured first: **speech** (HI) and **word tail / soft onset** (LO). Ryan's Template mic was about 20 dB
  quieter than earlier projects (noise floor -74 dBFS, speech median -49): HI -60, LO -67 (floor + 7 dB). Measure again on every new
  recording; do not copy the numbers blindly.
- Pacing for Ryan: tight everywhere (the senior editor: "keep it fast paced, all words must finish", "keep no silences"). Silences inside kept
  speech longer than 0.10 s are removed, leaving 0.03 s after the voice decays below LO and 0.02 s before the next onset, with 0.02 s of
  pad for a soft onset (breath, consonant). (Slower body settings in `cut.py`: 0.22 / 0.10 / 0.05 / 0.04, not used on Template.)
- An edge may follow a word's decay at most 0.30 s past its aligned end, and reach back at most 0.20 s for an onset.
- Grid rounding to 25 fps rounds INWARD next to a dropped word (an outward 40 ms snap once pulled a dropped "like" back in).
- Sub-word stutters ("three th-hour") are cut by source seconds in `data/cuts.txt`, found on a wav2vec2 character timeline (`py\chars.py t0 dur`).
- Source at 29.9985 fps in a 25 fps sequence: Premiere floors a set in-point to the source frame and then to the 25 grid, so exact grid
  times came out 40 ms early. `AR.snap()` aims at the middle of the first source frame at or after the planned time. Check in-points
  after any re-place (`AR.check()`).
- Proof every cut: render the plan's audio and re-transcribe it (`py\qa_cut.py`), then window-check doubtful joins (`py\qa_win.py`).
  Only ASR normalisation differences (gonna / going to) may remain.
- Many cuts skip only 1-3 source frames; that is an ordinary tight jump cut. If a stretch looks choppy to the client, Morph Cut (5 frames)
  on the worst joins plus a slightly different framing for that stretch fixed it on Template.
