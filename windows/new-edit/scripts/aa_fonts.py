"""Check the fonts a project needs BEFORE any After Effects build. usage: python aa_fonts.py <project> ["Font A" "Font B" ...]

Fonts come from the arguments, else the client kit's kit.json "fonts", else project.json "fonts".
Reads the Windows font registry: HKLM = installed for all users (AE sees it), HKCU = installed for this user only
(After Effects often can NOT see these - Clash Display / SF Pro failed that way). Missing or per-user-only fonts = FIX.
A missing font makes AE silently substitute another one - that is what makes a graphic look cheap.
Exit code 0 = all fonts usable.
"""
import os
import re
import sys
import winreg

from aa_common import load, work

project = os.path.abspath(sys.argv[1])
want = sys.argv[2:]
P = load(os.path.join(work(project), "project.json"), {}) or {}
if not want and P.get("client_kit"):
    want = (load(os.path.join(P["client_kit"], "kit.json"), {}) or {}).get("fonts") or []
want = want or P.get("fonts") or []
if not want:
    print("no fonts listed (kit.json / project.json 'fonts') - nothing to check")
    sys.exit(0)


def reg_fonts(root):
    names = set()
    try:
        k = winreg.OpenKey(root, r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts")
    except OSError:
        return names
    i = 0
    while True:
        try:
            n, _, _ = winreg.EnumValue(k, i)
        except OSError:
            break
        names.add(re.sub(r"\s*\((TrueType|OpenType|All res)\)\s*$", "", n, flags=re.I).lower())
        i += 1
    return names


system, user = reg_fonts(winreg.HKEY_LOCAL_MACHINE), reg_fonts(winreg.HKEY_CURRENT_USER)
bad = 0
for f in want:
    fam = f.lower()
    s = sorted(n for n in system if fam in n)
    u = sorted(n for n in user if fam in n)
    if s:
        print(f"OK   {f}: {len(s)} style(s) for all users")
    elif u:
        bad += 1
        print(f"FIX  {f}: installed for THIS USER ONLY ({len(u)} styles) - right-click the font files > 'Install for all users', restart AE")
    else:
        bad += 1
        print(f"FIX  {f}: NOT INSTALLED - get it from the kit's START HERE / the brand, install for all users, restart AE")
print("fonts ready" if not bad else f"{bad} font(s) to fix before building graphics")
sys.exit(1 if bad else 0)
