"""Client scene library: approved looks saved into the client's kit, reused on the next video. usage:
  python aa_library.py path <project>                                   the library folder for this project's client (creates it)
  python aa_library.py add  <project> "<entry name>" <aep> [--still png] [--device roadmap] [--comps "A,B"] [--note "approved by client 11-30"]
  python aa_library.py list <project> [device]                          what this client already approved (read before the mockups)
Library = <client kit>/library/ (index.json + <entry>.aep + <entry>.png). Without a client kit: <cache_dir>/library/<client>/.
The .aep is made in AE with AX.saveToLibrary([...comp names], "<library>/<entry>.aep"); the still with AX.qcFrames.
Only add what the CLIENT approved (mockup approved + no notes on it in review). Never copy client-specific text into another client.
"""
import datetime
import os
import re
import shutil
import sys

from aa_common import config, load, save, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass


def libdir(project):
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    if P.get("client_kit") and os.path.isdir(P["client_kit"]):
        d = os.path.join(P["client_kit"], "library")
    else:
        client = P.get("viewz_client") or P.get("client") or "unknown client"
        d = os.path.join(config().get("cache_dir") or os.path.expanduser("~"), "library", re.sub(r'[\\/:*?"<>|]', " ", client))
    os.makedirs(d, exist_ok=True)
    return d


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ("path", "add", "list"):
        sys.exit(__doc__)
    cmd, project = a[0], os.path.abspath(a[1])
    d = libdir(project)
    idx_path = os.path.join(d, "index.json")
    idx = load(idx_path, {"entries": []}) or {"entries": []}
    if cmd == "path":
        print(d)
    elif cmd == "list":
        dev = a[2].lower() if len(a) > 2 else None
        es = [e for e in idx["entries"] if not dev or dev in str(e.get("device", "")).lower()]
        print(f"{len(es)} approved entries in {d}")
        for e in es:
            print(f"  [{e.get('device', '-')}] {e['name']}  comps: {', '.join(e.get('comps', []))}  ({e.get('date')}, {e.get('project')})  {e.get('note', '')}")
            print(f"      aep: {os.path.join(d, e['aep'])}" + (f"   still: {os.path.join(d, e['still'])}" if e.get("still") else ""))
    else:
        if len(a) < 4:
            sys.exit('usage: aa_library.py add <project> "<entry name>" <aep> [--still png] [--device x] [--comps "A,B"] [--note "..."]')
        name, aep = a[2], os.path.abspath(a[3])
        opt = lambda k: a[a.index(k) + 1] if k in a else None  # noqa: E731
        if not os.path.exists(aep):
            sys.exit(f"no such .aep {aep} - make it with AX.saveToLibrary in AE first")
        if any(e["name"].lower() == name.lower() for e in idx["entries"]):
            sys.exit(f"an entry named '{name}' exists - pick a new name")
        safe = re.sub(r'[\\/:*?"<>|]+', " ", name).strip()
        dst = os.path.join(d, safe + ".aep")
        if os.path.abspath(aep) != os.path.abspath(dst):
            shutil.copy2(aep, dst)
        still = opt("--still")
        if still and os.path.exists(still):
            shutil.copy2(still, os.path.join(d, safe + ".png"))
        e = {"name": name, "aep": safe + ".aep", "still": safe + ".png" if still else None, "device": opt("--device") or "",
             "comps": [c.strip() for c in (opt("--comps") or "").split(",") if c.strip()], "note": opt("--note") or "",
             "project": os.path.basename(project), "date": datetime.date.today().isoformat()}
        idx["entries"].append(e)
        save(idx_path, idx)
        print(f"added '{name}' to {d}")


if __name__ == "__main__":
    main()
