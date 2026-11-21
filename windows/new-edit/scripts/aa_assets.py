"""Real assets only: fetch and log logos and images. usage:
  python aa_assets.py logo <project> "HubSpot" [--slug hubspot] [--color ff7a59] [--size 1024]   official mark from Simple Icons, SVG + transparent PNG
  python aa_assets.py fetch <project> <https url> --name poppi_can --source "official press kit"  one image from a page you chose
  python aa_assets.py list <project>
Files go in _axis/assets/logos and _axis/assets/web; _axis/assets/sources.json logs url, date and note for each, so the client can be told where it came from.
Rejected: anything that is not really an image, Cloudflare/"just a moment" pages, and images under 200 px. Use official brand kits first (WebSearch), Simple Icons next.
Brand marks are trademarks: use them only to refer to that company.
"""
import datetime
import io
import os
import re
import ssl
import sys
import urllib.error
import urllib.request

from PIL import Image

from aa_common import load, save, work

UA = {"User-Agent": "Mozilla/5.0 (compatible; ActionAxisAssets/1.0)"}
cmd, project = sys.argv[1], os.path.abspath(sys.argv[2])
a = sys.argv[3:]
LOG = os.path.join(work(project, "assets"), "sources.json")


def opt(k, d=None):
    return a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else d


def log(entry):
    rows = load(LOG, []) or []
    rows.append({**entry, "date": datetime.date.today().isoformat()})
    save(LOG, rows)


def get(url):
    if not url.lower().startswith(("https://", "http://")):
        sys.exit("only http(s) urls")
    try:
        ctx = None
        try:
            import certifi
            ctx = ssl.create_default_context(cafile=certifi.where())
        except ImportError:
            pass
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40, context=ctx) as r:
            return r.read(), (r.headers.get("Content-Type") or "").lower()
    except urllib.error.HTTPError as e:
        sys.exit(f"{e.code} for {url}")
    except urllib.error.URLError as e:
        sys.exit(f"could not reach {url}: {e.reason}")


if cmd == "list":
    for r in load(LOG, []) or []:
        print(f"{r.get('file')}  <- {r.get('url')}  ({r.get('note', '')}, {r.get('date')})")
elif cmd == "logo":
    try:
        import pymupdf as fitz
    except ImportError:
        import fitz
    name = a[0]
    slug = opt("--slug") or re.sub(r"[^a-z0-9]", "", name.lower().replace("+", "plus").replace(".", "dot").replace("&", "and"))
    color = (opt("--color") or "").lstrip("#")
    url = f"https://cdn.simpleicons.org/{slug}" + (f"/{color}" if color else "")
    svg, kind = get(url)
    if b"<svg" not in svg[:400]:
        sys.exit(f"{name}: no Simple Icons mark for '{slug}' - use the company's official brand kit, or try --slug")
    d = work(project, "assets", "logos")
    base = os.path.join(d, re.sub(r"[^A-Za-z0-9_-]+", "_", name))
    open(base + ".svg", "wb").write(svg)
    pg = fitz.open(stream=svg, filetype="svg")[0]
    z = int(opt("--size", 1024)) / max(pg.rect.width, pg.rect.height)
    pg.get_pixmap(matrix=fitz.Matrix(z, z), alpha=True).save(base + ".png")
    log({"file": base + ".png", "url": url, "note": f"Simple Icons mark for {name}"})
    print(base + ".png")
elif cmd == "fetch":
    url, name, note = a[0], opt("--name"), opt("--source")
    if not name or not note:
        sys.exit("--name and --source are required: every asset needs a recorded origin")
    data, kind = get(url)
    head = data[:3000].lower()
    if b"just a moment" in head or b"cloudflare" in head or b"<html" in head:
        sys.exit("REJECTED: that is a web page or a Cloudflare screen, not an image")
    try:
        im = Image.open(io.BytesIO(data))
        im.load()
    except Exception as e:  # noqa: BLE001
        sys.exit(f"REJECTED: not a readable image ({e})")
    if min(im.size) < 200:
        sys.exit(f"REJECTED: too small ({im.size[0]}x{im.size[1]})")
    ext = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}.get(im.format)
    if not ext:
        sys.exit(f"REJECTED: format {im.format} not supported")
    path = os.path.join(work(project, "assets", "web"), re.sub(r"[^A-Za-z0-9_-]+", "_", name) + "." + ext)
    if ext == "webp":  # After Effects cannot import webp
        path = path[:-4] + "png"
        im.save(path)
    else:
        open(path, "wb").write(data)
    log({"file": path, "url": url, "note": note, "size": list(im.size)})
    print(f"{path} {im.size[0]}x{im.size[1]}")
else:
    sys.exit(__doc__)
