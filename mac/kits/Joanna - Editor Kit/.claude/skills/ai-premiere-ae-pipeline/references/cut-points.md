# The tight cut, and how to prove it

> Written on Mark Edler's videos (25 fps); the method is the same for Joanna (23.976 fps, `toolsoffert`). Joanna specifics: she reads prompted retakes (keep the last clean take), the producer reads each hook line first (`cut/spk.py` finds him), and dead air is tightened to ~0.2 s, never a word cut.

The senior editor's standing note (Cashflow): "remove these silences, keep pacing tight, words must finish". Every cut is made from data,
never by eye on recogniser word times.

## Inputs

- `data/words_flat.json`: one entry per word with an id, source start / end (forced alignment), confidence.
- `data/transcript_ids.txt`: readable phrase lines with word ids, to write the drop list.
- `data/rms10ms.npy`: the source loudness every 10 ms (written by `transcribe.py`).

## The drop list (`data/drops.txt`)

One range per line, `a-b` or a single id, each with a `#` comment saying what it is and which take is kept:
```
0-99        # opening: 5 partial/complete takes ... -> keep the last take #0100
1298-1307   # 1st take "And about 70% of that was in one quarter." (retake: "70% of the year was in one quarter")
```
Keep the last clean take. Mark restarts lines, outros and openings several times; off-mic chatter goes too. Keep a reverted line commented
(`# reverted (whisper hallucinated a doubled word): 790 ...`) so nobody drops it again.

## Edges

`py/cut.py` builds the pieces: inside kept speech it removes pauses longer than SIL_MIN, leaving TAIL of air after the voice decays below the
tail threshold and HEAD before the next onset (numbers in the style skill's `pacing-editing.md`); edges next to dropped words snap to the
quietest 10 ms. Word spans are protected, so quiet words are never cut. Pieces land on the 25 fps grid.

## Proof

1. `py/qa_cut.py` renders exactly the source ranges Premiere will get, re-transcribes them and diffs with the kept words. Expected leftovers
   are wording variants only (gonna / going to, numerals, "5X"). A missing word at a join = clipped; an extra phrase = leftover retake.
2. Re-check every flagged join in a narrow window (Cashflow used large-v3, medium.en and small.en; all heard one word where the transcript had
   a double).
3. After placing in Premiere: `AR.check()` (no gaps, no overlaps, every in-point right).
4. Cashflow's QA (`py/edges.py`) also listed out-points still inside speech: each was a deliberate stumble cut, checked.

Nobody can listen from here: say so in the handover, and ask the senior editor to listen to the hook joins first.
