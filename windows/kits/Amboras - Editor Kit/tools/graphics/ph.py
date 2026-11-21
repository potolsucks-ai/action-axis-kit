# ph.py <still.png> "<phrase>" [xmax] -> x0 x1 yc h of the phrase (OCR line + ink-gap word boxes)
import subprocess, sys, os, re
OCRB = './ocrb'  # KIT: build it from tools/graphics/ocr/*.swift (see tools/README.md)
png, phrase = sys.argv[1], sys.argv[2]
xmax = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
cache = png + '.ocr'
if not os.path.exists(cache):
    open(cache, 'w').write(subprocess.run([OCRB, png], capture_output=True, text=True).stdout)
norm = lambda s: re.sub(r'[^a-z0-9£$%]', '', s.lower())
best = None
for l in open(cache):
    if '|' not in l: continue
    b, t = l.rstrip('\n').split('|', 1); x, y, w, h = map(float, b.split())
    if x * 3840 > xmax: continue
    if norm(phrase) in norm(t) or (best is None and norm(phrase[:12]) in norm(t)):
        best = (x * 3840, y * 2160, (x + w) * 3840, (y + h) * 2160, t)
        if norm(phrase) in norm(t): break
if not best: print('NOTFOUND'); sys.exit(1)
x0, y0, x1, y1, t = best
yc = (y0 + y1) / 2
r = subprocess.run(['python3', os.path.join(sys.path[0], 'wb.py'), png, str(int(x0) - 6), str(int(yc - 17)), str(int(x1) + 10), str(int(yc + 17)), t], capture_output=True, text=True)
words = [l.split(' ', 2) for l in r.stdout.splitlines()]
pw = phrase.split(); tw = [w[2] for w in words]
for i in range(len(tw) - len(pw) + 1):
    if all(norm(pw[j]) == norm(tw[i + j]) or (j == len(pw) - 1 and norm(tw[i + j]).startswith(norm(pw[j]))) for j in range(len(pw))):
        print(words[i][0], words[i + len(pw) - 1][1], int(yc), r.stderr.strip()); sys.exit()
# fuzzy fallback: proportional inside the OCR line
k = norm(t).find(norm(phrase)); n = len(norm(t))
if k < 0: print('NOMATCH', t); sys.exit(1)
print(int(x0 + (x1 - x0) * k / n), int(x0 + (x1 - x0) * (k + len(norm(phrase))) / n), int(yc), '# fuzzy')
