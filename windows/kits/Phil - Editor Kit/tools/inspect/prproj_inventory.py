"""Read-only inventory of a Premiere Pro project (.prproj = gzip XML). Never writes to the project.

Usage:
    python prproj_inventory.py <project.prproj>                      # Premiere build, sequences, media paths
    python prproj_inventory.py <project.prproj> --seq "<sequence>"   # + every clip on every track, with times

Written for the Phil kit to read the archived Mac project without opening Premiere: it shows which sequences
exist, which media paths need relinking (the Mac paths start with "/Volumes/1TB /"), and the clip layout of a
sequence (for handover notes and for diffing your own timeline dumps). Times are in seconds and m:ss.ff.
"""
import gzip
import re
import sys
import xml.etree.ElementTree as ET

TICKS_PER_SECOND = 254016000000


def tc(s):
    return "%d:%05.2f" % (s // 60, s % 60)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    path = sys.argv[1]
    want = None
    if "--seq" in sys.argv:
        want = sys.argv[sys.argv.index("--seq") + 1]
    raw = gzip.open(path).read()
    text = raw.decode("utf8", "replace")

    for key in ("MZ.BuildVersion.Created", "MZ.BuildVersion.Modified"):
        m = re.search(key + r"[^>]*>([^<]*)<", text)
        print(key, ":", m.group(1) if m else "?")

    paths = sorted(set(re.findall(r"<ActualMediaFilePath>([^<]*)</ActualMediaFilePath>", text)))
    print("\nMedia paths (%d):" % len(paths))
    for p in paths:
        print("  ", p)

    root = ET.fromstring(raw)
    by_id = {e.attrib["ObjectID"]: e for e in root if "ObjectID" in e.attrib}
    by_uid = {e.attrib["ObjectUID"]: e for e in root if "ObjectUID" in e.attrib}

    def ref(e):
        if e is None:
            return None
        if "ObjectRef" in e.attrib:
            return by_id.get(e.attrib["ObjectRef"])
        if "ObjectURef" in e.attrib:
            return by_uid.get(e.attrib["ObjectURef"])
        return e

    print("\nSequences:")
    for s in root.findall("Sequence"):
        name_el = s.find("Name")
        name = name_el.text if name_el is not None else "?"
        tracks_out = []
        length = 0.0
        for tg in s.findall("TrackGroups/TrackGroup"):
            g = ref(tg.find("Second"))
            if g is None or ("Video" not in g.tag and "Audio" not in g.tag):
                continue
            letter = "V" if "Video" in g.tag else "A"
            for k, t in enumerate(g.findall(".//Tracks/Track")):
                tr = ref(t)
                rows = []
                for ti in tr.iter("TrackItem"):
                    it = ref(ti)
                    if it is None:
                        continue
                    ci = it.find(".//ClipTrackItem/TrackItem")
                    if ci is None:
                        continue
                    sc = ref(it.find(".//ClipTrackItem/SubClip"))
                    nm = sc.find("Name").text if sc is not None and sc.find("Name") is not None else "?"
                    st = int(ci.find("Start").text) / TICKS_PER_SECOND if ci.find("Start") is not None else 0.0
                    en = int(ci.find("End").text) / TICKS_PER_SECOND
                    rows.append((st, en, nm))
                if rows:
                    rows.sort()
                    length = max(length, max(r[1] for r in rows))
                    tracks_out.append((letter + str(k + 1), rows))
        print("  %-36s length %s" % (name, tc(length)))
        for tname, rows in tracks_out:
            print("      %-4s %4d clips" % (tname, len(rows)))
        if want and name == want:
            print("\n  Clips of", name)
            for tname, rows in tracks_out:
                for st, en, nm in rows:
                    print("    %-4s %s - %s  %6.2f s  %s" % (tname, tc(st), tc(en), en - st, nm))


if __name__ == "__main__":
    main()
