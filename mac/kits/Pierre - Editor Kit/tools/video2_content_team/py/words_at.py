# print host words in [a,b) seconds of the actual edit: python words_at.py a b [full]
import json, sys
w = json.load(open(__file__.replace("py\words_at.py", "data/edit_words.json").replace("py/words_at.py", "data/edit_words.json"), encoding="utf-8"))
a, b = float(sys.argv[1]), float(sys.argv[2]); full = len(sys.argv) > 3
t = [x for x in w if a <= x["s"] < b]
if full:
    line = []
    for x in t:
        line.append("%s[%d|%.2f]" % (x["w"], x["i"], x["s"]))
    print(" ".join(line))
else:
    print(" ".join(x["w"] for x in t[:16]), " ... ", " ".join(x["w"] for x in t[-12:]))
