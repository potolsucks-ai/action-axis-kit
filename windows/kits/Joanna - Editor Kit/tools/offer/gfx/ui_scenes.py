# Real UI (ref: real proof in rounded cards on tan, even margin, slow push). Exec'd by gen_spec after illus_scenes.
# Screens: assets/ui (headless Edge captures of the real public pages, cookie banners cropped out).
UI = "assets/ui/"
def ui(name, phrase, cards, after=0, dur=3.6):
    a = at(phrase, after); t0 = a - 0.12
    els = []
    for k, cd in enumerate(cards):
        p, x, y, w = cd[:4]
        tk = 0.0 if k == 0 else snap(seqw([cd[4]], a)[0] - t0)   # later cards land on their spoken word
        els.append(dict(type="card", path=UI + p, x=x, y=y, w=w, t=tk))
    scene(name, t0, a + dur, els, push=3.0)
ui("U01_dragonfruit", "pay dragonfruit premium prices", [("dragonfruit.png", 1920, 1080, 3300)], after=190)
ui("U02_youtube", "nobody is running a youtube channel", [("youtube.png", 1920, 1080, 3300)], after=220)
ui("U03_instagram", "a lot of instagram agencies go", [("instagram_c.png", 1920, 1080, 3100)], after=320)
ui("U04_link_in_bio", "go to our link in bio", [("stan.png", 1920, 1080, 3300)], after=370)
ui("U05_booking", "drive to an appointment booking funnel", [("calendly_c.png", 1920, 1080, 3200)], after=430)
ui("U06_slack", "you get in their slack", [("slack.png", 1920, 1080, 3300)], after=1365)
ui("U07_drive", "theyre using dropbox we use google drive", [("dropbox_c.png", 1920, 1080, 3300), ("gdrive_c.png", 1920, 1080, 3300, "google")], after=1400)
ui("U08_zoom", "we will also zoom in and help you set", [("zoom_c.png", 1920, 1080, 3300)], after=2160)
