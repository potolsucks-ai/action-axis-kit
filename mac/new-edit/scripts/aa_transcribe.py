"""Transcribe the cam1 (master) files on the GPU with word timestamps. usage: python aa_transcribe.py <project> [--force]

faster-whisper large-v3 (CUDA int8_float16, batched). A verbatim prompt keeps "um / uh" and false starts in the text,
so aa_cut.py can find them. Language comes from _axis/project.json ("en", "bn", ... or "auto").
Bengali / regional dialect: large-v3 gives the word timing, and bengaliAI's regional Whisper-medium re-reads each segment
for the text (saved as text_bn) - it is far cleaner on dialect speech.
Writes _axis/transcripts/<stem>.json  {file, language, words: [[start, end, word, prob]], segments: [...]}  and <stem>.txt
"""
import os
import sys

from aa_common import SR, audio16, cuda_dlls, load, roles, save, set_cache_env, tc, work

set_cache_env()
cuda_dlls()
import numpy as np  # noqa: E402
from faster_whisper import BatchedInferencePipeline, WhisperModel  # noqa: E402

project = os.path.abspath(sys.argv[1])
force = "--force" in sys.argv
P = roles(project)
lang = P.get("language") or "en"
lang = None if lang == "auto" else lang
OUT = work(project, "transcripts")
VERBATIM = {"en": "Umm, so, uh, I- I was like, you know, hmm. Let me, uh, let me start again. Okay, so the, the thing is..."}

try:
    import torch
    cuda = torch.cuda.is_available()
except ImportError:
    cuda = False
model = WhisperModel("large-v3", device="cuda" if cuda else "cpu", compute_type="int8_float16" if cuda else "int8")
pipe = BatchedInferencePipeline(model)

done = []
for path in P["roles"]["cam1"]:
    stem = os.path.splitext(os.path.basename(path))[0]
    dst = os.path.join(OUT, stem + ".json")
    if os.path.exists(dst) and not force:
        done.append(dst)
        continue
    print("transcribing", stem, flush=True)
    audio = np.asarray(audio16(project, path)).astype(np.float32) / 32768.0
    segs, info = pipe.transcribe(audio, language=lang, batch_size=8 if cuda else 2, vad_filter=True, word_timestamps=True,
                                 initial_prompt=VERBATIM.get(lang or "en"), condition_on_previous_text=False)
    words, rows = [], []
    for s in segs:
        ws = [[round(w.start, 3), round(w.end, 3), w.word, round(w.probability, 3)] for w in (s.words or [])]
        words += ws
        rows.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip()})
        if len(rows) % 100 == 0:
            print(" ", stem, tc(s.end), flush=True)
    save(dst, {"file": path, "language": info.language, "words": words, "segments": rows})
    with open(os.path.join(OUT, stem + ".txt"), "w", encoding="utf-8") as f:
        f.writelines(f"[{tc(r['start'])}] {r['text']}\n" for r in rows)
    print("done", stem, len(words), "words", flush=True)
    done.append(dst)

if (lang or "") == "bn":  # dialect text pass (timing stays from large-v3)
    del pipe, model
    import torch
    from transformers import GenerationConfig, WhisperForConditionalGeneration, WhisperProcessor
    mid = "bengaliAI/tugstugi_bengaliai-regional-asr_whisper-medium"
    proc = WhisperProcessor.from_pretrained(mid)
    bm = WhisperForConditionalGeneration.from_pretrained(mid, torch_dtype=torch.float16 if cuda else torch.float32).to("cuda" if cuda else "cpu")
    bm.generation_config = GenerationConfig.from_pretrained("openai/whisper-medium")  # the repo's own config is outdated
    for dst in done:
        T = load(dst)
        if all("text_bn" in r for r in T["segments"]):
            continue
        a = np.asarray(audio16(project, T["file"])).astype(np.float32) / 32768.0
        for r in T["segments"]:
            clip = a[int(r["start"] * SR):int(min(r["end"], r["start"] + 29.5) * SR)]
            feats = proc(clip, sampling_rate=SR, return_tensors="pt").input_features.to(bm.device, bm.dtype)
            ids = bm.generate(feats, language="bn", task="transcribe", max_new_tokens=220)
            r["text_bn"] = proc.batch_decode(ids, skip_special_tokens=True)[0].strip()
        save(dst, T)
        print("bn text pass done", os.path.basename(dst), flush=True)
print("all transcripts in _axis/transcripts")
