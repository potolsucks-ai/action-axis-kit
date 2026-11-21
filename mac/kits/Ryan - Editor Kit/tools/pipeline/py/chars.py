"""chars.py t0 dur: greedy wav2vec2 (LV60K 960h, no LM) character timeline of the SOURCE audio - for stutters / misaligned short words."""
import sys, numpy as np, torch, torchaudio
D = r"F:/Adobe PR X Claude/template/_pipeline/data/"
x = np.load(D + "audio16k.npy"); T0, du = float(sys.argv[1]), float(sys.argv[2])
B = torchaudio.pipelines.WAV2VEC2_ASR_LARGE_LV60K_960H; m = B.get_model().cuda().eval(); lab = B.get_labels()
with torch.inference_mode(): em, _ = m(torch.tensor(x[int(T0 * 16000):int((T0 + du) * 16000)].copy())[None].cuda())
ids = em[0].argmax(-1).tolist(); out = []; prev = None
for k, i in enumerate(ids):
    if i != prev and lab[i] != "-": out.append(" /" if lab[i] == "|" else "%s%.2f" % (lab[i], T0 + k * 0.02))
    prev = i
print(" ".join(out))
