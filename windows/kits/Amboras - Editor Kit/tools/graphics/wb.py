# wb.py <png> <x0> <y0> <x1> <y1> "<line text>"  -> word boxes from ink gaps (falls back to proportional)
import subprocess, sys
f, x0, y0, x1, y1, text = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
w, h = x1 - x0, y1 - y0
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf',
                      'crop=%d:%d:%d:%d' % (w, h, x0, y0), '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
bg = max(raw)
ink = [any(raw[r * w + c] < bg - 60 for r in range(h)) for c in range(w)]
runs, c = [], 0
while c < w:
    if ink[c]:
        s = c
        while c < w and ink[c]: c += 1
        runs.append([s, c])
    else: c += 1
words = text.split()
gap = 4
while True:
    segs = []
    for r in runs:
        if segs and r[0] - segs[-1][1] < gap: segs[-1][1] = r[1]
        else: segs.append(list(r))
    if len(segs) <= len(words) or gap > 30: break
    gap += 1
ok = len(segs) == len(words)
if not ok:   # proportional fallback over the inked span
    a, b = runs[0][0], runs[-1][1]; n = len(text); segs = []; pos = 0
    for wd in words:
        i = text.index(wd, pos); segs.append([a + (b - a) * i // n, a + (b - a) * (i + len(wd)) // n]); pos = i + len(wd)
for wd, s in zip(words, segs): print('%d %d %s' % (x0 + s[0], x0 + s[1], wd))
print('# exact' if ok else '# proportional (%d segs vs %d words)' % (len(segs), len(words)), file=sys.stderr)
