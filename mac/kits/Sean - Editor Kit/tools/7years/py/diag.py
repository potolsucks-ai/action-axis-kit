import json, numpy as np, sys
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
K = json.load(open(D + "keep.json")); I = json.load(open(D + "qa_issues.json")); rms = np.load(D + "src_rms10ms.npy")
def env(t0, t1): return "".join("#" if v > -40 else ("+" if v > -52 else ".") for v in rms[int(t0*100):int(t1*100)])
for c, tc, pre, post in I["hot"]:
    a, b = K[c-1], K[c]
    ea = a["src_out"]; sb = b["src_in"]
    print("cut %d @%s pre %.0f post %.0f" % (c, tc, pre, post))
    print("   A ..%s | src_out %.2f  env[-0.3,+0.3]: %s|%s" % (a["text"][-45:], ea, env(ea-0.3, ea), env(ea, ea+0.3)))
    print("   B %s.. | src_in %.2f  env[-0.3,+0.3]: %s|%s" % (b["text"][:45], sb, env(sb-0.3, sb), env(sb, sb+0.3)))
