"""transcribe2.py -> data/nest_words2.json: second, hallucination-resistant transcript of the whole nest (nest seconds).
The first pass (transcribe.py, one long decode) loops on this bad audio ("what's going on" x20 etc.). Here the repaired audio
(audio/nest_audio_v1b_fixed.wav) is split at the recording's gate pauses (10 ms RMS of nest_original < -66 dB) into chunks of
at most 12 s, and every chunk is decoded on its own (no carried context), so a loop cannot spread and real retakes stay visible.
Each chunk also gets avg_logprob / compression_ratio / no_speech_prob so unreliable text can be flagged."""
import json, subprocess, time, numpy as np
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/8 Levels/"
DATA = ROOT + "_pipeline/data/"
R = np.load(DATA + "nest_rms10ms.npy"); OPEN = -66
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "audio/nest_audio_v1b_fixed.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
# voiced runs (10 ms frames), bridging closures < 0.25 s
on = R > OPEN; runs = []; i = 0
while i < len(on):
    if on[i]:
        j = i
        while j < len(on) and on[j]: j += 1
        if runs and i - runs[-1][1] < 25: runs[-1][1] = j
        else: runs.append([i, j])
        i = j
    else: i += 1
runs = [r for r in runs if r[1] - r[0] >= 8]
chunks = []
for a, b in runs:   # group runs into <= 12 s chunks
    if chunks and b - chunks[-1][0] <= 1200 and a - chunks[-1][1] < 150: chunks[-1][1] = b
    else: chunks.append([a, b])
print(len(runs), "voiced runs ->", len(chunks), "chunks,", "%.0f s of audio" % (sum(b - a for a, b in chunks) / 100), flush=True)
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
out, t0 = [], time.time()
for n, (a, b) in enumerate(chunks):
    s0 = max(0, a / 100 - 0.25); s1 = b / 100 + 0.25
    seg = x[int(s0 * 16000):int(s1 * 16000)]
    segs, _ = m.transcribe(seg, language="en", beam_size=5, vad_filter=False, word_timestamps=True, condition_on_previous_text=False,
                           temperature=[0.0, 0.2, 0.4], compression_ratio_threshold=2.2, log_prob_threshold=-1.0, no_speech_threshold=0.6,
                           initial_prompt="The 8 levels of small business. Revenue, profit, owner, employees, systems, valuation, EBITDA.")
    for sg in segs:
        out.append(dict(chunk=n, start=round(s0 + sg.start, 3), end=round(s0 + sg.end, 3), text=sg.text.strip(),
                        lp=round(sg.avg_logprob, 3), cr=round(sg.compression_ratio, 2), ns=round(sg.no_speech_prob, 3),
                        words=[dict(w=w.word.strip(), s=round(s0 + w.start, 3), e=round(s0 + w.end, 3), p=round(w.probability, 3)) for w in (sg.words or [])]))
    if n % 25 == 0: print("chunk", n, "/", len(chunks), "t=%.0f" % s1, "elapsed %.0f" % (time.time() - t0), flush=True)
json.dump(dict(chunks=chunks, segments=out), open(DATA + "nest_words2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", "%.0f s" % (time.time() - t0), flush=True)
