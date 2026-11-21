"""lint_jsx.py: flag lines where a // comment is followed by more code (an edit that put a comment mid-line silently drops the rest)."""
import re, glob
CODE = re.compile(r"(\bvar\s+\w+\s*=|\b[UA]\.\w+\(|\w+\.property\(|=\s*[UA]\.\w+\(|\);\s*\w|,\s*\w+\s*=\s*[\[\w]|\];\s*$)")   # incl. a cut-off declaration list ", RN = [], ...;"
def check(line):
    s = re.sub(r'"[^"]*"', '""', line)   # ignore // inside strings (URLs)
    m = s.find("//")
    return m > 0 and s[:m].strip() != "" and bool(CODE.search(s[m + 2:]))
assert check('var a = 1;   // note foo(); U.inn(x, 1);') and check('x = 2   // note = A.measure(ui, "q");') and not check('var a = 1;   // plain note, ok') and check('var T = [1]   // note, RN = [], RL = [];')
bad = 0
for f in glob.glob(r"F:/Adobe PR X Claude/template/_pipeline/ae/*.jsx"):
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        if check(line): print("%s:%d: %s" % (f.split("/")[-1], n, line.strip()[:170])); bad += 1
print(bad, "suspicious lines")
