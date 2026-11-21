"""scenes_rev2.py : client list 2 (2026-10-12), mapped through the user's final cut Pieree_EDIT_4 (data/client_map.json).
New comps (ids 153+) -> data/scenes_rev2.json; retimes 150 (#31 CTA+link -> hidden VSL) and 152 (#35 link) in data/scenes_rev.json;
text fixes #16 #18 #27 in data/scenes_final.json (comps unchanged by the user, rebuilt in place)."""
import json, re, shutil
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
A = "F:/Adobe PR X Claude/allegory1/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
NW = [norm(w["w"]) for w in W]

def t_at(phrase, near, win=4.0):
    toks = [norm(t) for t in phrase.split()]
    best = None
    for i in range(len(W) - len(toks) + 1):
        if abs(W[i]["s"] - near) > win: continue
        if all(NW[i + k] == toks[k] for k in range(len(toks))):
            if best is None or abs(W[i]["s"] - near) < abs(W[best]["s"] - near): best = i
    if best is None: raise SystemExit("phrase not found: %r near %s" % (phrase, near))
    return W[best]["s"]

OUT = []
# #12 same lower third as #9, over the user's ICP card slot (81.80-86.12)
OUT.append(dict(id="153_R12_icp_download2", mode="overlay", tpl="L3ICON", icon="pdf", lines=["Download your free ICP sheet", "in the description"], beats=[81.85], t0=81.85, t1=86.02, wipe=False))
# #14 the user's Miro "3-6 MONTH LAG" board (10-03 recording, 10:26) between the STEP 02 card (wipe cover 151.135) and the 15/85 scene (156.36)
OUT.append(dict(id="154_R14_miro_lag", mode="scene", tpl="MIROCLIP", src=A + "Footage/2026-10-03 16-49-24.mp4", srcIn=626.0, scale=134, pos=[846, 473], circle=[198, 864, 163],
                beats=[151.14], t0=151.14, t1=156.3, wipe=False))
# #29 small arrow travelling over the other videos (dots) on the board, replaces the rectangle BH_13 (1511.96-1520.0)
dots = [[700, 29], [600, 123], [499, 217], [400, 311], [314, 404], [237, 498], [237, 592], [315, 686], [401, 779], [499, 873], [601, 967], [700, 1056]]
OUT.append(dict(id="155_R29_dots_arrow", mode="overlay", tpl="ARROWPATH", pts=dots, hub=[961, 544], step=0.5, off=64, beats=[1512.1], t0=1511.96, t1=1520.0, wipe=False))
# #33 three vertical proof photos from the user's assets (building, Money Models selfie, Acquisition.com YouTube manager badge)
tj = t_at("i first joined", 1645.0)
OUT.append(dict(id="156_R33_hormozi_photos", mode="scene", tpl="PHOTOS3", title="MY TIME AT ACQUISITION.COM",
                images=[A + "_proofs_png/acq_building_upright.png", A + "_proofs_png/money_models_selfie.png", A + "_proofs_png/IMG_5831_upright.png"],
                beats=[tj + 0.1, tj + 0.75, tj + 1.4], t0=round(tj - 0.3, 3), t1=round(tj + 5.9, 3), wipe=False))
json.dump(OUT, open(D + "scenes_rev2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in OUT: print("%-26s %-8s %-9s %8.2f-%8.2f" % (o["id"], o["mode"], o["tpl"], o["t0"], o["t1"]))

# #31 / #30 / #32: the CTA+link -> hidden VSL scene goes where the client meant it (over "Send viewers to the VSL", 25:37), starting at the wipe cover
p = D + "scenes_rev.json"; shutil.copy(p, D + "scenes_rev_before_list2.json"); R = json.load(open(p, encoding="utf-8"))
for o in R:
    if o["id"] == "150_R6_cta_to_vsl":
        b_link, b_cta, b_vsl = t_at("in the description", 1538.4) + 0.2, t_at("a CTA in", 1541.1) + 0.1, t_at("that video right", 1543.5)
        o.update(items=["Link in the description", "CTA in the video"], beats=[b_link, b_cta, b_vsl], t0=1536.44, t1=1546.4, wipe=True)
        print("150 ->", o["t0"], o["t1"], [round(x, 2) for x in o["beats"]])
    if o["id"] == "152_R8_link_description":
        o.update(beats=[1819.6], t0=1819.6, t1=1826.7); print("152 ->", o["t0"], o["t1"])
json.dump(R, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# #16 #18 #27 text fixes
p = D + "scenes_final.json"; shutil.copy(p, D + "scenes_final_before_list2.json"); S = json.load(open(p, encoding="utf-8"))
for o in S:
    if o["id"] == "014_I08_Trap": o["big"] = "Changing strategy too soon"; print("014 ->", o["label"], "/", o["big"])
    if o["id"] == "032_N10_views_vanity":
        o["rows"] = [["Random people" if r[0] == "Random TAM" else r[0], r[1]] for r in o["rows"]]; print("032 ->", o["rows"])
    if o["id"] == "073_I47_AudienceMatch":
        o["rows"] = [[r[0], "Webinar / book call" if r[1] == "Book a call" else r[1]] for r in o["rows"]]; print("073 ->", o["rows"])
json.dump(S, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
