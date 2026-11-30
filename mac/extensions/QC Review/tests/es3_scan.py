"""ES3 safety scan for every piece of ExtendScript QC Review sends to Premiere / AE.  python -I tests/es3_scan.py
Scans qc_ae_bridge.jsx and the ExtendScript strings in live.py (rendered with sample values), then asks node to
parse each one (syntax only; node accepts more than ES3, so the regex checks below catch the ES5+ features)."""
import ast, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "QC_Review")
sys.path.insert(0, SRC)
import live  # noqa: E402

BAD = [(r"\blet\s", "let"), (r"\bconst\s", "const"), (r"=>", "arrow function"), (r"`", "template string"),
       (r"\bJSON\.", "JSON object (missing in old ExtendScript)"), (r"\.(forEach|map|filter|reduce|some|every)\(", "ES5 array method"),
       (r"\.trim\(\)", "String.trim (ES5)"), (r"\bObject\.(keys|assign|create)", "ES5 Object method"),
       (r"\b(class|native|int|enum|byte|char|goto|long|short|float|double|boolean|abstract|final|synchronized|throws|transient|volatile|interface|package|private|protected|public|static|super|implements|import|export|extends)\s*[=:(,;]",
        "ES3 reserved word used as a name")]

snippets = {}
with open(os.path.join(SRC, "qc_ae_bridge.jsx"), encoding="utf-8") as f:
    snippets["qc_ae_bridge.jsx"] = f.read()
# the ExtendScript live.py really sends (format strings filled with sample values)
st_pr = {"frame": 10, "fps": 29.97, "tb": 8475667200, "timebase": __import__("qc_timecode").make_timebase(29.97, True), "id": "5"}
snippets["live:_PR_STATE program"] = live._PR_STATE % live._PR_POS_PROGRAM
snippets["live:_PR_STATE source"] = live._PR_STATE % live._PR_POS_SOURCE
sent = []
live.pr_run = lambda s, *a: sent.append(("pr", s)) or "ok"
live.ae_run = lambda s, *a: sent.append(("ae", s)) or ("OK|p|c|5|1|25|10|1920|1080|0|0" if "activeItem" in s else "ok")
live.wait_file = lambda p, *a: p
live.pr_seek(st_pr, 12); live.pr_play(st_pr, True); live.pr_play(st_pr, False)
live.pr_grab(st_pr); live.pr_grab_jpg(st_pr); live.pr_grab(dict(st_pr, monitor="source"))
live.src_seek(st_pr, 12); live.src_play(st_pr, True); live.src_play(st_pr, False)
live.ae_state(); live.ae_grab(st_pr); live.ae_seek(st_pr, 3); live.ae_play(st_pr, True)
for i, (app, s) in enumerate(sent):
    snippets[f"live sent #{i} ({app})"] = s

fails = 0
for name, code in snippets.items():
    clean = re.sub(r"'(?:\\.|[^'\\])*'", "''", code)          # ignore what is inside string literals
    clean = re.sub(r"//[^\n]*", "", clean)
    for pat, why in BAD:
        m = re.search(pat, clean)
        if m:
            fails += 1
            print(f"FAIL {name}: {why}: ...{clean[max(0, m.start() - 30):m.end() + 20]}...")
    r = subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0, 'utf8'))"], input=code,
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        fails += 1
        print(f"FAIL {name}: syntax: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else r.returncode}")
print(f"ES3 scan: {len(snippets)} ExtendScript pieces, {'ALL PASS' if not fails else str(fails) + ' FAILED'}")
sys.exit(1 if fails else 0)
