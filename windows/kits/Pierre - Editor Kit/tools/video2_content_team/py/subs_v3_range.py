"""subs_v3.py : re-transcribe what is actually heard on the EDIT (not the source mapping) inside the stretches the user kept subtitles
(clusters of their upgraded Graphic clips on V4, data/subs_gfx.json), then rebuild the lines with NO gaps: every line runs until the next
one starts; the last line of a stretch runs to the stretch end. CPU only (Premiere/AE are open). Output subs/Pierre_V2_subtitles_v2.srt."""
import json, re, subprocess, os, sys
import numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"; OUT = "F:/Adobe PR X Claude/allegory1/V 2/subs/"; SR = 16000
T = json.load(open(D + "timeline_actual_new.json", encoding="utf-8")); G = json.load(open(D + "subs_gfx.json"))
# stretches = the user's subtitle coverage (graphics closer than 1.2 s belong together)
import sys as _s
R = [[float(_s.argv[1]), float(_s.argv[2])]]   # one requested stretch
print("stretches", len(R), "total %.0f s" % sum(b - a for a, b in R))
# the edited dialogue (source + the user's audio cut)
raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", "F:/Adobe PR X Claude/allegory1/V 2/footage/2026-10-05 21-44-30_dialogue_v7.mov", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
src = np.frombuffer(raw, dtype=np.float32); N = int(T["end"] * SR) + SR; dia = np.zeros(N, np.float32)
for a in T["a"]:
    s0, e0, si = a[0], a[1], a[2]; n = int((e0 - s0) * SR); seg = src[int(si * SR): int(si * SR) + n]; o = int(s0 * SR); dia[o:o + len(seg)] += seg
from faster_whisper import WhisperModel
import whisperx
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=8)
am, meta = whisperx.load_align_model(language_code="en", device="cpu")
words = []
for k, (a, b) in enumerate(R):
    pa, pb = max(0, a - 0.4), min(T["end"], b + 0.4); x = dia[int(pa * SR): int(pb * SR)].copy()
    segs, _ = m.transcribe(x, language="en", beam_size=5, vad_filter=False, condition_on_previous_text=False,
                           initial_prompt="Pierre, Alex Hormozi, Leila Hormozi, Sharran Srivatsaa, Acquisition.com, Slack, YouTube, content team, scorecards.")
    segs = [dict(start=s.start, end=s.end, text=s.text) for s in segs]
    if not segs: continue
    al = whisperx.align(segs, am, meta, x, "cpu", return_char_alignments=False)
    for s in al["segments"]:
        for w in s.get("words", []):
            if "start" in w and "end" in w:
                t0, t1 = pa + w["start"], pa + w["end"]
                if a - 0.15 <= (t0 + t1) / 2 <= b + 0.15: words.append(dict(w=w["word"].strip(), s=round(t0, 3), e=round(t1, 3), k=k))
    print("stretch %d/%d %.1f-%.1f words %d" % (k + 1, len(R), a, b, len(words)), flush=True)
json.dump(dict(R=R, words=words), open(D + "subs_v3_words_extra.json", "w", encoding="utf-8"), ensure_ascii=False)
