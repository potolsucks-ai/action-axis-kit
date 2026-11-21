"""transcribe_src.py <wav16k> <out_prefix> [threads]
Word-level transcript of the Video 2 A-roll on the CPU (Premiere/AE stay open, so no CUDA; see gpu-contention).
1. faster-whisper large-v3 int8 (cached model), word timestamps, disfluency-friendly prompt  -> <out>_fw.json
2. WhisperX forced alignment with the cached wav2vec2 base model                               -> <out>_wx.json
Read-only on the wav. No network (HF_HUB_OFFLINE)."""
import sys, os, json, time
os.environ["HF_HUB_OFFLINE"] = "1"; os.environ["TRANSFORMERS_OFFLINE"] = "1"
import numpy as np, subprocess
wav, out = sys.argv[1], sys.argv[2]
threads = int(sys.argv[3]) if len(sys.argv) > 3 else 10
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); dur = len(x) / 16000
print("audio %.1f s" % dur, flush=True)
t0 = time.time()
if not os.path.exists(out + "_fw.json"):
    from faster_whisper import WhisperModel
    from faster_whisper import BatchedInferencePipeline
    m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=threads)
    bm = BatchedInferencePipeline(model=m)   # greedy, no temperature fallback: ~3x faster on this CPU; WhisperX re-times the words
    prompt = ("Umm, so, uh, let me think, like, you know... Okay. I manage content teams for Alex Hormozi, Leila Hormozi and Sharran Srivatsaa. "
              "Scorecards, KPIs, TAM, the performance waterfall, Paddy Galloway, head of media, long form, short form, LinkedIn.")
    S, off = [], 0.0
    if os.path.exists(out + "_fw_partial.json"):   # resume after a crash: continue from the end of the last saved segment
        S = json.load(open(out + "_fw_partial.json", encoding="utf-8"))[:-1]; off = S[-1]["e"] if S else 0.0   # last segment may be cut, redo it
        print("resume from %.2f s (%d segments kept)" % (off, len(S)), flush=True)
    segs, info = bm.transcribe(x[int(off * 16000):], language="en", beam_size=int(os.environ.get("BEAM", "1")), temperature=0.0, batch_size=6,
                               vad_filter=True, vad_parameters=dict(min_silence_duration_ms=400, speech_pad_ms=150),
                               word_timestamps=True, initial_prompt=prompt)
    for sg in segs:
        S.append(dict(s=round(sg.start + off, 3), e=round(sg.end + off, 3), text=sg.text.strip(),
                      words=[dict(w=w.word.strip(), s=round(w.start + off, 3), e=round(w.end + off, 3), p=round(w.probability, 3)) for w in (sg.words or [])]))
        if len(S) % 5 == 0:
            el = time.time() - t0; done = sg.end
            print("seg %d t=%.0f/%.0f  elapsed %.0f s  eta %.0f s" % (len(S), done + off, dur, el, el / max(done, 1) * (dur - off - done)), flush=True)
            json.dump(S, open(out + "_fw_partial.json", "w", encoding="utf-8"), ensure_ascii=False)
    json.dump(S, open(out + "_fw.json", "w", encoding="utf-8"), ensure_ascii=False)
    print("FW DONE segments %d words %d in %.0f s" % (len(S), sum(len(s["words"]) for s in S), time.time() - t0), flush=True)
S = json.load(open(out + "_fw.json", encoding="utf-8"))
import whisperx
am, meta = whisperx.load_align_model(language_code="en", device="cpu")
res = whisperx.align([dict(start=s["s"], end=s["e"], text=s["text"]) for s in S], am, meta, x, "cpu", return_char_alignments=False)
W = []
for sg in res["segments"]:
    for w in sg.get("words", []):
        W.append(dict(w=w["word"], s=round(w.get("start", -1), 3) if "start" in w else None, e=round(w.get("end", -1), 3) if "end" in w else None, sc=round(w.get("score", 0), 3) if "score" in w else None))
json.dump(dict(segments=[dict(s=round(sg["start"], 3), e=round(sg["end"], 3), text=sg["text"]) for sg in res["segments"]], words=W),
          open(out + "_wx.json", "w", encoding="utf-8"), ensure_ascii=False)
print("WX DONE words %d (untimed %d) total %.0f s" % (len(W), sum(1 for w in W if w["s"] is None), time.time() - t0), flush=True)
