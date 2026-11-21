import sys, numpy as np
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
CL = {"a": "2026-10-11 22-36-43", "b": "2026-10-11 22-58-26"}
for i in range(1, len(sys.argv), 3):
    c, t0, t1 = sys.argv[i], float(sys.argv[i+1]), float(sys.argv[i+2])
    db = np.load(D + CL[c] + "_rms10ms.npy")
    s = "".join("#" if v > -40 else ("+" if v > -53 else ".") for v in db[int(t0*100):int(t1*100)])
    print(f"== {c} {t0}-{t1} (1 char = 10 ms)")
    for k in range(0, len(s), 100): print(f"{t0 + k/100:8.2f} {s[k:k+100]}")
