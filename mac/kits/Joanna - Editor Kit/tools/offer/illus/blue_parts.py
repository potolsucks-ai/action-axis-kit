"""Flat-blue crayon objects for the illustration samples (torn-paper edges, paper tooth)."""
import numpy as np
from PIL import Image
from charcoal import crayon_fill, poly_mask, OUT

rng = np.random.default_rng(21)
def torn_rect(w, h, pad=24, jag=4, step=22):
    """rectangle whose edges wobble like torn paper"""
    pts = []
    for x in np.arange(pad, w - pad, step): pts.append((x, pad + rng.normal(0, jag * 0.5)))
    for y in np.arange(pad, h - pad, step): pts.append((w - pad + rng.normal(0, jag * 0.5), y))
    for x in np.arange(w - pad, pad, -step): pts.append((x, h - pad + rng.normal(0, jag * 0.5)))
    for y in np.arange(h - pad, pad, -step): pts.append((pad + rng.normal(0, jag * 0.5), y))
    return pts

def save(name, w, h, polys, seed):
    crayon_fill(poly_mask(w, h, polys), seed=seed).save(OUT + "\\" + name + ".png")

# stair-step blocks (one PNG each so they can rise in staggered)
for i, hgt in enumerate([420, 680, 940]):
    save(f"step{i+1}", 620, hgt + 48, [torn_rect(620, hgt + 48)], 30 + i)
# desk, front view: top slab + modesty panel
W, H = 2700, 760
top = torn_rect(W, 150)
panel = [(x + 110, y + 96) for x, y in torn_rect(W - 220, 664)]
save("desk_w", W, H, [top, panel], 41)
print("ok")
