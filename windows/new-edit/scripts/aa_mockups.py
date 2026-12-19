"""HTML scene mockups for approval BEFORE any hook or animation is built. usage: python aa_mockups.py <project> [--open]
Each scene = one still design, nothing animated. Claude writes _axis/mockups/scenes/<cue id>.html: a fragment laid out in a 1920x1080 space,
using var(--c-<name>) brand colours and var(--font-1) / var(--font-2) from kit.json (no scripts). Overlay cues get the real host frame behind them.
This builds _axis/mockups/index.html from _axis/cues.json (id, start, line, device, kind) with an Approve / Change + note control per scene
and a Copy notes button; the editor pastes those notes back. Then Claude revises the fragments and re-runs this until approved.
"""
import hashlib
import html
import os
import re
import subprocess
import sys

from aa_common import load, need, timeline, work
from aa_ideas import check as idea_check

project = os.path.abspath(sys.argv[1])
P = load(os.path.join(work(project), "project.json"), {}) or {}
data = load(os.path.join(work(project), "cues.json"))
if data is None:
    sys.exit("no _axis/cues.json - write the cue sheet first")
cues = sorted(data.get("cues", []) if isinstance(data, dict) else data, key=lambda c: float(c.get("start", 0)))
idea_issues = idea_check(cues)[2]
if not os.path.exists(os.path.join(work(project), "idea_notes.md")):
    idea_issues.insert(0, "no _axis/idea_notes.md (references/scene-ideas.md step 1)")
root = work(project, "mockups")
scenes, frames = work(project, "mockups", "scenes"), work(project, "mockups", "frames")
cut = load(os.path.join(work(project), "cut.json"), {}) or {}
clips = timeline(cut) if cut else []
fps = cut.get("fps", 25)
kit = load(os.path.join(P["client_kit"], "kit.json"), {}) if P.get("client_kit") else {}
kit = kit or {}
kit = {**kit, **{k: v for k, v in (load(os.path.join(work(project), "look.json"), {}) or {}).items() if not kit.get(k)}}  # no client kit: _axis/look.json {"colors": {...}, "fonts": [...]}
tokens = "".join(f"--c-{re.sub(r'[^a-z0-9]+', '-', k.lower()).strip('-')}:{v};" for k, v in (kit.get("colors") or {}).items())
tokens += "".join(f"--font-{i + 1}:'{f}',sans-serif;" for i, f in enumerate(kit.get("fonts") or ["Inter"]))
if "--font-2" not in tokens:
    tokens += "--font-2:var(--font-1);"


def host_frame(c):
    t = float(c.get("start", 0)) + 0.5
    f = t * fps
    clip = next((x for x in clips if x["start_f"] <= f < x["start_f"] + x["frames"]), None)
    if not clip:
        return ""
    src = clip["file"]
    if src.lower().endswith((".wav", ".mp3", ".aif", ".aiff", ".m4a")):  # audio-led cut: take the picture from the matching camera file
        stem = re.sub(r"_copy_audio$", "", os.path.splitext(os.path.basename(src))[0], flags=re.I)
        cand = [os.path.join(r, f) for r, _, fs in os.walk(project) for f in fs
                if os.path.splitext(f)[0].lower() == stem.lower() and f.lower().endswith((".mp4", ".mov", ".mxf"))]
        if not cand:
            return ""
        src = cand[0]
    name = re.sub(r"[^A-Za-z0-9_-]", "_", str(c.get("id"))) + ".jpg"
    dst = os.path.join(frames, name)
    if not os.path.exists(dst):
        subprocess.run([need("ffmpeg"), "-v", "error", "-y", "-ss", f"{clip['in'] + (f - clip['start_f']) / fps:.3f}", "-i", src, "-frames:v", "1", "-vf", "scale=1920:-2", "-q:v", "4", dst])
    return "frames/" + name if os.path.exists(dst) else ""


def mmss(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


cards, missing = [], []
for c in cues:
    cid = str(c.get("id"))
    p = os.path.join(scenes, re.sub(r"[^A-Za-z0-9_-]", "_", cid) + ".html")
    if os.path.exists(p):
        frag = re.sub(r"<script.*?</script>", "", open(p, encoding="utf-8").read(), flags=re.S | re.I)
    else:
        missing.append(cid)
        frag = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#c33;font:600 48px sans-serif">Mockup not written</div>'
    full = str(c.get("kind") or "").lower() in ("full", "fullscreen", "full-screen", "scene")
    bg = "" if full else host_frame(c)
    under = f'<img class="host" src="{bg}" alt="">' if bg else ""
    meta = " · ".join(html.escape(str(c[k])) for k in ("device", "kind") if c.get(k))
    ver = hashlib.md5((frag + str(c.get("kind"))).encode("utf-8")).hexdigest()[:10]
    cards.append(f'''<article class="card" data-id="{html.escape(cid)}" data-v="{ver}">
<header><b>{html.escape(cid)}</b><span>{mmss(float(c.get("start", 0)))}</span><span class="meta">{meta}</span></header>
<div class="fit"><div class="stage">{under}<div class="art">{frag}</div></div></div>
<p class="line">{html.escape(str(c.get("line") or c.get("visual") or ""))}</p>
{('<p class="motion">Shows: ' + html.escape(str(c.get("object"))) + ' &middot; ' + html.escape(str(c.get("action") or "")) + '</p>') if c.get("object") else ""}
{('<p class="motion">Beats: ' + html.escape(" → ".join(str(b) for b in c["beats"])) + '</p>') if isinstance(c.get("beats"), list) else ""}
{('<p class="motion">Motion: ' + html.escape(str(c.get("motion"))) + '</p>') if c.get("motion") else ""}
{('<p class="motion">Recipe: ' + html.escape(str(c.get("recipe"))) + ((" (" + html.escape(str(c.get("variant"))) + ")") if c.get("variant") else "") + ((' &middot; <a href="' + html.escape(str(c.get("ref"))) + '" target="_blank" style="color:#8fd3b6">reference</a>') if str(c.get("ref", "")).startswith("http") else ((" &middot; ref: " + html.escape(str(c.get("ref")))) if c.get("ref") else "")) + '</p>') if c.get("recipe") else ""}
<div class="act"><label><input type="radio" name="s-{html.escape(cid)}" value="ok"> Approve</label><label><input type="radio" name="s-{html.escape(cid)}" value="change"> Change</label><textarea placeholder="What should change?" rows="2"></textarea></div>
</article>''')

page = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Scene Mockups</title>
<style>:root{%(tokens)s}
*{box-sizing:border-box}body{margin:0;background:#101114;color:#e9e9ec;font:15px/1.45 Inter,'Segoe UI',sans-serif}
.top{position:sticky;top:0;z-index:9;display:flex;gap:16px;align-items:center;padding:14px 24px;background:#17181dF2;border-bottom:1px solid #2b2d35}
.top h1{font-size:17px;margin:0;font-weight:600}.top .n{color:#9a9ca6}.top button{margin-left:auto;background:#fff;color:#111;border:0;border-radius:8px;padding:9px 16px;font:600 14px Inter,'Segoe UI',sans-serif;cursor:pointer}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%%,520px),1fr));gap:24px;padding:24px}
.card{background:#17181d;border:1px solid #2b2d35;border-radius:12px;overflow:hidden}.card header{display:flex;gap:12px;padding:12px 14px;align-items:baseline}.card header span{color:#9a9ca6;font-size:13px}.meta{margin-left:auto}
.fit{position:relative;aspect-ratio:16/9;overflow:hidden;background:#000}.stage{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden}.stage .host{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover}.art{position:absolute;inset:0}
.prev{margin:0;padding:2px 14px;color:#8a8c96;font-size:12px;font-style:italic}.motion{margin:0;padding:2px 14px 4px;color:#8fd3b6;font-size:13px}.line{margin:0;padding:12px 14px 4px;color:#c8c9d1}.act{display:flex;flex-wrap:wrap;gap:14px;padding:10px 14px 14px;align-items:center}.act textarea{flex:1 1 100%%;background:#101114;color:#e9e9ec;border:1px solid #2b2d35;border-radius:8px;padding:8px;font:inherit}
</style></head><body><div class="top"><h1>Scene Mockups: %(title)s</h1><span class="n">%(n)d scenes, stills only</span><button id="copy">Copy notes for Claude</button></div><textarea id="notesbox" readonly style="display:none;width:calc(100%% - 48px);margin:16px 24px 0;height:160px;background:#101114;color:#e9e9ec;border:1px solid #48AFAB;border-radius:8px;padding:12px;font:14px/1.5 Consolas,monospace"></textarea><main>%(cards)s</main>
<script>
var KEY='aa-mockups-%(title)s';var S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function fit(){document.querySelectorAll('.fit').forEach(function(f){f.firstElementChild.style.transform='scale('+f.clientWidth/1920+')'})}addEventListener('resize',fit);fit();
document.querySelectorAll('article.card').forEach(function(c){var id=c.dataset.id,t=c.querySelector('textarea'),r=c.querySelectorAll('input');var v=S[id]||{};var stale=v.state&&v.v!==c.dataset.v&&!(v.state==='ok'&&!v.v);if(stale){if(v.note){var pn=document.createElement('p');pn.className='prev';pn.textContent='Last round ('+(v.state==='ok'?'approved':'change')+'): '+v.note;c.querySelector('.act').before(pn)}v={}}t.value=v.note||'';r.forEach(function(x){x.checked=v.state===x.value});
function up(){var on=c.querySelector('input:checked');S[id]={state:on?on.value:'',note:t.value,v:c.dataset.v};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}r.forEach(function(x){x.onchange=up});t.oninput=function(){if(t.value){r[1].checked=true}up()}});
document.getElementById('copy').onclick=function(){var ok=[],ch=[],no=[];document.querySelectorAll('article.card').forEach(function(c){var id=c.dataset.id,on=c.querySelector('input:checked'),n=c.querySelector('textarea').value.trim();if(on&&on.value==='ok')ok.push(id);else if(on)ch.push(id+': '+n);else no.push(id)});var txt='Mockup notes\\nApproved: '+(ok.join(', ')||'none')+'\\nChange:\\n'+(ch.join('\\n')||'none')+'\\nNot reviewed: '+(no.join(', ')||'none');var b=this;var box=document.getElementById('notesbox');box.style.display='block';box.value=txt;box.focus();box.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}if(!ok&&navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(function(){b.textContent='Copied'},function(){})}b.textContent=ok?'Copied':'Select the text below and copy it';};
</script></body></html>""" % {"tokens": tokens, "title": html.escape(os.path.basename(project)), "n": len(cues), "cards": "\n".join(cards)}
out = os.path.join(root, "index.html")
open(out, "w", encoding="utf-8").write(page)
# sound-off test: same page with every word hidden; a scene that is now only empty boxes was a text card
MUTE = ".art,.art *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke:0!important}.art svg text{fill:transparent!important;stroke:none!important}"
open(os.path.join(root, "mute.html"), "w", encoding="utf-8").write(page.replace("</style>", MUTE + "</style>", 1))
print(f"{len(cues)} scenes, {len(missing)} without a mockup{': ' + ', '.join(missing[:20]) if missing else ''} -> {out}")
print("sound-off page: " + os.path.join(root, "mute.html"))
if idea_issues:
    print(f"IDEA GATE: {len(idea_issues)} issues, page not opened (run aa_ideas.py, rule 16)")
    for x in idea_issues[:8]:
        print("  " + x)
    if "--force" not in sys.argv:
        sys.exit(1)
if "--open" in sys.argv:
    if os.name == "nt":
        os.startfile(out)  # noqa: S606
    else:
        import subprocess
        subprocess.Popen(["open" if sys.platform == "darwin" else "xdg-open", out])
