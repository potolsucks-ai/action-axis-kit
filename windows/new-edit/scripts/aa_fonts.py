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
if os.name == "nt":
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


def mac_fonts(dirs):
    """Family + style names from the font files (fontTools if installed, else the file names)."""
    names = set()
    try:
        from fontTools.ttLib import TTCollection, TTFont
    except ImportError:
        TTFont = None
    for d in dirs:
        for root, _, files in os.walk(d):
            for fn in files:
                ext = os.path.splitext(fn)[1].lower()
                if ext not in (".ttf", ".otf", ".ttc", ".otc", ".dfont"):
                    continue
                names.add(re.sub(r"[-_]", " ", os.path.splitext(fn)[0]).lower())
                if TTFont is None or ext == ".dfont":
                    continue
                try:
                    fonts = TTCollection(os.path.join(root, fn)).fonts if ext in (".ttc", ".otc") else [TTFont(os.path.join(root, fn), lazy=True)]
                    for f in fonts:
                        for rec in f["name"].names:
                            if rec.nameID in (1, 4, 16):
                                names.add(str(rec.toUnicode()).lower())
                except Exception:  # noqa: BLE001
                    pass
    return names


if os.name == "nt":
    system, user = reg_fonts(winreg.HKEY_LOCAL_MACHINE), reg_fonts(winreg.HKEY_CURRENT_USER)
else:
    # macOS: AE sees both /Library/Fonts and ~/Library/Fonts, so per-user fonts are fine there
    system = mac_fonts(["/Library/Fonts", "/System/Library/Fonts", os.path.expanduser("~/Library/Fonts")])
    user = set()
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
        print(f"FIX  {f}: NOT INSTALLED - get it from the kit's START HERE / the brand, install it for all users (Mac: double-click > Install, or Font Book), restart AE")
print("fonts ready" if not bad else f"{bad} font(s) to fix before building graphics")
sys.exit(1 if bad else 0)
