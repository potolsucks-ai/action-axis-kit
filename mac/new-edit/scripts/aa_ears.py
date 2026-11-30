"""Shared helper: rank audio files by a description with earshot (Claude's "ears", CPU only - safe with Premiere open).
earshot location: ~/.claude/action-axis.json "earshot_dir" (folder with .venv + home), else <cache_dir>/earshot, else
F:/Adobe PR X Claude/_cache/earshot. No earshot -> rank() returns None and callers fall back (name order) and say so.
"""
import json
import os
import subprocess
import sys
import tempfile

from aa_common import IS_MAC, config


def earshot_dir():
    c = config()
    for d in (c.get("earshot_dir"), os.path.join(c.get("cache_dir") or "", "earshot"), "F:/Adobe PR X Claude/_cache/earshot"):
        if d and os.path.isdir(os.path.join(d, ".venv")):
            return d
    return None


def rank(query, paths, top=None):
    """[{path, name, z, verdict}] best first, or None when earshot is not installed / fails (~30 s model load per call)."""
    d = earshot_dir()
    if not d:
        return None
    py = os.path.join(d, ".venv", "bin" if IS_MAC else "Scripts", "python" if IS_MAC else "python.exe")
    env = dict(os.environ, EARSHOT_HOME=os.path.join(d, "home"), HF_HOME=os.path.join(d, "home", "hf"))
    out = os.path.join(tempfile.mkdtemp(prefix="aa_ears_"), "rank.json")
    args = [py, "-m", "earshot", "rank", query] + list(paths) + (["--top", str(top)] if top else []) + ["--out", out]
    try:
        subprocess.run(args, env=env, capture_output=True, text=True, errors="replace", timeout=900, cwd=d)
        r = json.load(open(out, encoding="utf-8"))
        return [x for x in r.get("results", []) if not x.get("near_silent")]
    except Exception as e:  # noqa: BLE001
        print(f"(earshot rank failed: {e} - falling back to name order)", file=sys.stderr)
        return None
