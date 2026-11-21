# Cut, framing and dialogue (as done on Pierre's videos)

## Paper edit
- Transcribe the whole source with word times (faster-whisper large-v3; WhisperX re-aligns every word). Batched greedy decoding
  (BatchedInferencePipeline, beam 1) ran ~1.8x real time on CPU; beam 5 with fallbacks was 0.33x.
- Whisper silently drops false starts and fillers and can drift 3-5 s; use the 10 ms RMS envelope (`py\envelope.py`,
  `envpeek.py`) and short beam-5 re-transcriptions of exact source windows (`retx_clip.py`, `inspect_word.py`) when unsure.
- Write the paper edit as text: best take per line (clarity, delivery, accuracy - never automatically the first), structural
  moves only when he asks for them on camera (V2: "for the editor editing this, I think we can put this part as I was talking about
  the meeting"; "I forgot to define this earlier"), profanity removed (B2B; listed in `_review\cut_decisions.md` so the editor
  can restore any). List claim-type numbers for sign-off in the same file.
- Hook: one promise -> villain -> reveal from the many retakes (V1 had ~12 hook retakes).

## Cut points
- Cut only in real pauses: energy blocks separated by >= 0.25 s silence; pauses > 0.4 s shortened to 3 + 4 frames of air.
- Word-level cuts only for deliberate in-phrase fixes, at the quietest 10 ms between words.
- Crossfades on the dialogue: Constant Power, centred on each butt cut. V1: 4 frames; V2: 3 frames in pauses, **1 frame on tight
  word cuts** (3 frames faded short words).
- No J/L offsets on jump cuts of a single camera (lips stop matching); J/L only at layout switches (board leads the word by 6-10 f).
- Proof: render the cut's dialogue, re-transcribe, diff against the intended text (`py\qa_cut.py`, V1 `qa_audio.py`); check
  0 silences > 0.5 s, 0 clicks at cuts, level steps, no doubled words. V1 0.979, V2 0.978 similarity, every diff explained.

## Framing
- V2 single camera 1080p: alternate wide / tight (tight 115 %, nose centred) to hide jump cuts; at most one new punch-in every
  6-8 s; no zoom ramps in the body. The hook got slow push-ins (V1: 108->112 %, 118->120 %, 112->122 % by act).
- V1 4K camera in a 1080 sequence at 50 %: lossless punch-ins and the face circle (25 % of 4K, circle r 150 bottom-right).
- Face position per clip from a face track (`py\face_track.py` -> `data\face.json`); V2's host cards follow it by expression.

## Dialogue loudness
- Target about -14 LUFS integrated, true peak below -1 dBTP.
- V1: camera mic -19.7 LUFS -> highpass 80 Hz + light denoise + 2:1 compression + gain + limiter -> -14.3 LUFS / -1.7 dBTP, printed
  offline, delay-compensated, on its own track (raw track muted, not deleted). The OBS mic was 21 dB cleaner than the camera mic.
- V2: -25.6 LUFS source -> highpass 70 Hz, compressor, +26.5 dB, peak compressor, limiter -> -14.5 LUFS on the source; written as
  `..._dialogue.mov` with the video stream copied bit-identical (sync checked to 1 sample).
- Do not add Enhance Speech yourself (not scriptable). If the editor's own mix is quiet (V1: -24.3 LUFS on their enhanced track),
  flag it; do not change it.

## Muffled lav (V2)
The lav was covered by the jacket/hands now and then: the top end above ~4 kHz dropped 6-20 dB in bursts. Order: look for a clean
retake of the same words (`retake_search.py`, `verify_retakes.py` - none existed after the hook), else match-EQ restore against
nearby good speech (`restore_lib.py`, passes 1-3), never on source ranges the editor's hook uses. Before/after WAVs for the editor.
