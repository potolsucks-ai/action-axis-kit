"""The kit learns: log a client note that became a rule into that client's editor kit. usage:
  python aa_kit_note.py <kit folder> --rule "No shadows on any card" --quote "remove all the shadows" --video "9 Ways" [--zip]
Appends to <kit>/.claude/skills/<client>-channel-style/references/review-notes-log.md (created if missing) with the date,
so the next editor's /new-edit run reads it. --zip re-zips the kit as "<Client> - Editor Kit.zip" next to the folder
(send that zip to the other editors). Never log private client data.
"""
import datetime
import glob
import os
import shutil
import sys

kit = os.path.abspath(sys.argv[1])
a = sys.argv[2:]


def opt(k):
    return a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else ""


rule, quote, video = opt("--rule"), opt("--quote"), opt("--video")
if not rule:
    sys.exit(__doc__)
style = sorted(glob.glob(os.path.join(kit, ".claude", "skills", "*-channel-style")))
if not style:
    sys.exit(f"no *-channel-style skill in {kit}")
log = os.path.join(style[0], "references", "review-notes-log.md")
os.makedirs(os.path.dirname(log), exist_ok=True)
new = not os.path.exists(log)
with open(log, "a", encoding="utf-8") as f:
    if new:
        f.write("# Review notes log\nEvery client note that became a rule, newest last. Newer notes win over older ones.\n\n")
    said = f' (client: "{quote}")' if quote else ""
    where = f" · {video}" if video else ""
    f.write(f"- **{datetime.date.today().isoformat()}**{where}: {rule}{said}\n")
print("logged ->", log)
skill = os.path.join(style[0], "SKILL.md")
if os.path.exists(skill) and "review-notes-log.md" not in open(skill, encoding="utf-8").read():
    with open(skill, "a", encoding="utf-8") as f:
        f.write("\n\n## Review notes log\nRead `references/review-notes-log.md` before every edit: newer client notes there override this file.\n")
if "--zip" in a:
    z = shutil.make_archive(kit, "zip", os.path.dirname(kit), os.path.basename(kit))
    print("zipped ->", z)
