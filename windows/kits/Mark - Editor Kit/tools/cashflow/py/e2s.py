import json, sys
k = json.load(open(r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/keep.json", encoding="utf-8")); F = k["fps"]
for a in sys.argv[1:]:
    m, s = a.split(":"); t = int(m) * 60 + float(s); f = t * F
    for o in k["items"]:
        if o["edit_in"] <= f < o["edit_in"] + o["frames"]:
            src = (o["src_in"] + f - o["edit_in"]) / F
            print(f"{a} -> {'a' if o['clip'].endswith('43') else 'b'} {src:.2f}  range {o['src_in']/F:.2f}-{o['src_out']/F:.2f} | {o['text'][:110]}"); break
