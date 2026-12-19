# ✅ Viewz Project rules

## Must-do list (from the main rulebook)
**Viewz project (tick box ticked): Viewz's own rules are hard rules.** Read `references/viewz-editing-sop.md` (the newest Viewz Editing SOP - wins where they differ) and `references/viewz.md` (general editing rules, Disclaimer doc, Client Style Guidelines) at the intake. Ask the editor for the video card's **Shoot notes** and **guest list** (live formats) in intake Part B and put them with question 4 - every shoot note is a check; set `project.json` `"format"` for hot seats / 1v10s / room talks, and open its example images in `references/viewz/`.
- **Client style FIRST (at the intake):** `aa_viewz.py client "PROJ"` (add `"Name"` if it can't match) loads the client's section of the Viewz Client Style Guidelines into `_axis/viewz_client.md` and `project.json` (brand colors + fonts, disclaimer line, music, SFX, pace, captions rule, zoom / whoosh bans, edit reference). **Read that file in full. The client's section beats the general Viewz rules** (e.g. Kieran / Luke / Phil: captions only in the intro, static text after it, no zoom punches or whooshes; Luke and Markets XYZ: no whooshes / hits, only their own SFX; Markets XYZ: their Risk Disclosure; Ant: "Results vary and are not guaranteed."). Missing colors / fonts in the guide → use the client kit. Run `aa_fonts.py` on the fonts.
- **Cuts:** script first, but follow the transcript when the client's words differ; never drop script lines without checking; the hook keeps its setup line; target 15-18 min (report, never pad).
- **Disclaimer (Viewz Disclaimer doc):** `aa_viewz.py scan "PROJ"` after Phase 2. With income / results / trading claims, ONE disclaimer as the **last line of the hook** (after the setup line, before talking point #1), **never at the open**, under 5 s, shown while the client says it if he does - plus one at the **start of the CTA** when a platform / service is pushed. Never repeated on every number. Lines by topic (income / trading / tax / sponsor wording). Build with `AX.disclaimer(comp, {kind: "hook"|"cta", text})` (Viewz style: smoked box, red DISCLAIMER label, white line with drop shadow, fades); `AX.disclaimerCheck` ok. Name the comps `DISCLAIMER_HOOK` / `DISCLAIMER_CTA`.
- **Roadmap:** every video has one, with a **proper title** (not "7 reasons") and numbered points **MOSAIC-blurred** (ADBE Mosaic, never a normal blur) until each is revealed; it returns at each section. Exempt from the variety gate.
- **Hook:** the opening visual grabs attention like a short; TextEvo text animation on the hook (`references/viewz/hook_text_example.png`).
- **B-roll:** accurate; client-provided B-roll / assets MUST be used; otherwise copyright-free (YouTube search by the specific name), sources logged.
- **Music + SFX:** light music in the intro and through the whole video, **new track at almost every talking point / section** (overrides "music only where the kit says"); light SFX throughout (`AA.sfxCheck()` = 0 graphics without SFX); the voice always clear on top.
- **Smooth A-roll cuts = zooms, done by the EDITOR, never by you.** `aa_viewz.py zooms "PROJ"` → paste its block into chat exactly as printed (big heading, bold timecodes) at the end of Phase 2 and again in the final report. Framing (eye line on the upper third) is reported by `aa_viewz.py check` for the editor; never crop.
- **Render (editor):** 1080p, Render at Maximum Depth + Maximum Render Quality, 25-30 Mbps - checked in export QC.
- Gates: `aa_viewz.py check "PROJ"` = OK before the mockups; `AA.viewzCheck({hookEnd: <viewz.json hook_end>, cta: <true if a CTA disclaimer is needed>})` = VIEWZ TIMELINE OK in Phase 5. The checklists include every rule.

## Full rules

Applies when the intake tick box **"Viewz project"** is ticked (`project.json` → `"viewz": true`). **Newest source: the Viewz Editing SOP (`references/viewz-editing-sop.md`, Notion, 2026-11-30) - it wins over the older general rules below where they differ** (e.g. the intro music is driving, never mellow; subtitles on the hook; montage B-roll in a framed background; real photo of every person; facecam same size + spot; -14 LUFS). Its 35-box checklist is the gate after Phase 5: `aa_viewz_sop.py make` + `verify`. Older sources: Viewz's own docs — "Viewz general editing rules" (copy in `references/viewz/`), the **Disclaimer** doc and the **Viewz Client Style Guidelines** (text copy in `references/viewz-client-styles.md`). These are hard rules on top of the client kit and house rules; only the editor's own instructions for this video (intake question 4) rank above them. Where they differ from the house rules, **Viewz wins** (music, drop shadow on the disclaimer).

Example images (open them, don't guess): `references/viewz/framing_eye_level_good.jpg`, `hook_text_example.png`, `disclaimer_style.png`, `roadmap_BAD_title.png`, `roadmap_GOOD_title_mosaic_blur.png`.

## 1. Cuts
- **The script comes first.** Some scripts are only a rough guide and won't match the client's exact words: then follow the **transcript**, so the edit matches what the client actually says.
- **Never cut lines from the script without checking.** The hook **keeps its setup line**.
- Every cut smooth and natural. **A-roll → A-roll cuts get a zoom-in so they feel seamless — the EDITOR does these, never Claude.** Claude posts the list (`aa_viewz.py zooms`) in big bold text in chat.
- Remove double takes, fumbles and long pauses. Never cut a word or sentence partway.
- **Full video about 15–18 minutes.** `aa_viewz.py check` reports the cut length; outside 15–18 min → tell the editor (never pad or over-cut to hit it).

## 2. Framing
- The host's **eyes sit on the upper-third line** (eye level of the audience), body centred — see `framing_eye_level_good.jpg`.
- Claude never crops or zooms the A-roll. `aa_viewz.py check` measures the eye line from `faces.json` per camera and reports any camera that is off, for the editor to reframe.

## 3. Opening visual (the hook)
- The first visual is the most important shot: treat it like the opening of a short — it grabs attention immediately.
- **Text animation on the hook** for emphasis and retention, with **TextEvo** (`AX.sentence`). Style like `hook_text_example.png`: big bold white sentence, 1–2 lines, lower part of the frame, a thin accent underline, clean.

## 4. Disclaimers (Viewz Disclaimer doc)
**A. End of the hook** — every video with money, income or results claims (`aa_viewz.py scan` finds them):
- The disclaimer is the **last line of the hook**: right after the setup line, right before talking point #1. **Never open the video with it** (we lose viewers).
- One sentence, **under 5 seconds**, said word for word on camera. If the client says it, the on-screen text is exactly what he says, shown **while he says it**.
- Filmed but the client did not say it → add the on-screen line at the end of the hook anyway.
- **Said once.** It is NOT repeated every time a number or result shows up.
- Entertainment videos with no income / trading claims skip it.

**B. Start of the CTA** — only when the video pushes a platform or service that needs one (trading apps, brokers, financial products, tax or legal services, sponsors):
- At the very start of the CTA, before the pitch; on screen for the length of the CTA; same style.

**Lines to use** (pick by topic; the client's spoken words win if he said one):
- Income or results: **"Everyone's results are different, and what worked for me is not a promise of what you'll make."**
- Trading or investing: **"This is not financial advice. Trading is risky and you can lose money."**
- Tax or accounting: **"This is general information, not tax advice for your situation. Talk to your own CPA."**
- A platform or sponsor with its own required wording: **their wording exactly.**

**Style** (`disclaimer_style.png` + the doc): lower third, a dark smoked rounded box, a small red monospace **DISCLAIMER** label above, the line in solid white, **drop shadow**, fade in, fade out. Big enough to read (>= 3 % of frame height for the line). Build with `AX.disclaimer(comp, {kind: "hook"|"cta", text: "..."})`; `AX.disclaimerCheck` must be ok.
**C. Description** (Avery's job, not the editor's): line 1 = the first link (the CTA link always wins), line 2 = the disclaimer, both above "show more"; clips get the disclaimer in every caption; sponsored videos get the paid promotion box ticked. `aa_viewz.py scan` writes `_axis/description_disclaimer.txt` for Avery - name it in the handover.

**Videos that already exist:** already posted → description disclaimer only (Avery). Filmed but not edited → the on-screen disclaimer at the end of the hook in the edit (even if he never said it). Not filmed yet → the spoken line goes in the script.

**Who does what:** scripts write the hook + CTA disclaimers and the description; the client says it word for word; **editors put the on-screen text at the end of the hook and the start of the CTA**; Avery does the description, paid promotion box and clip captions.

**Keep it short:** one sentence, under 5 s. If the client rambles or says a long version, keep one short sentence in the cut (Ant: "nothing is guaranteed" only). A client's own note (e.g. "fade in with the last bullet") overrides the default timing for that client.

Source: Viewz **Disclaimer SOP** (Notion, Viewz → Task List, approved 2026-11-19).

## 5. Roadmaps
- **Every video has a roadmap** so viewers understand the process and can follow along.
- **A proper title** that says what the list is: "The 6 Habits of Millionaire Traders" ✅, not "7 reasons" ❌ (`roadmap_BAD_title.png` vs `roadmap_GOOD_title_mosaic_blur.png`).
- **Each point is BLURRED with a MOSAIC (pixelate) blur until it is revealed** — never a normal Gaussian blur. In AE: the `Mosaic` effect (ADBE Mosaic) on each point's text, blocks ~12–20 px, removed (or animated to sharp) when that point starts.
- Layout like the good example: dark stage, title on top, numbered cards `01 /06`, the current point sharp, covered points sharp, upcoming points mosaic.
- The intro roadmap shows all points mosaic; the roadmap returns at each section with that point revealed. Roadmaps repeat on purpose (exempt from the variety gate).

## 6. B-roll
- Relevant footage, as accurate as possible (the real product / app / place — see the house rule "show real stuff").
- **Client-provided B-roll or assets must be used.**
- If you can't find something, search YouTube for the specific name, and use only copyright-free footage. Log every source in `_axis/assets/sources.json`.

## 7. Music and SFX
- **Light music in the intro and through the rest of the video. Change the track at almost every talking point / section.** (Viewz overrides the house rule "music only where the kit says".)
- **Light SFX throughout.** `AA.sfxCheck()` = 0 graphics without SFX.
- Music and SFX support the voice and never overpower it: voice always clear and the main focus. Don't overuse SFX, don't set them loud (music about −24 to −28 dB under the voice, SFX soft).

## 8. Branding
- **Run `aa_viewz.py client "PROJ"` at the intake.** It pulls the client's whole section (colors, typography, music, SFX, disclaimer / risk disclosure, editing style, do's and don'ts, never-list) into `_axis/viewz_client.md`. **That section beats every general rule on this page** - e.g. captions only in the intro and static text after it (Kieran, Luke, Phil), no zoom punches / whooshes (Kieran, Luke, Phil, Markets XYZ), the client's own disclaimer line (Ant) or Risk Disclosure (Markets XYZ), the client's own SFX and music, "edit it like their most recent video" references.
- Every graphic uses the client's **colors and typography from `references/viewz-client-styles.md`** (find the client's "<Name> Style Guidelines" section: Colors, Typography, Visuals). If the client kit disagrees, the Viewz style guide wins for Viewz videos. Put the colors / fonts into `project.json` → `"brand"` at the intake and run `aa_fonts.py` on those fonts.

## 9. Render (the editor exports; Claude checks the export)
- 1080p, no quality drop: Premiere **"Render at Maximum Depth"** and **"Use Maximum Render Quality"** on.
- Bitrate **25–30 Mbps**. Export QC (`aa_video_qc.py`) reports the size and bitrate; anything else → tell the editor.

## Gates
| When | Gate |
|---|---|
| Intake | `aa_viewz.py client` = client found; `_axis/viewz_client.md` read in full; brand colors + fonts in `project.json`; fonts checked |
| End of Phase 2 | `aa_viewz.py scan` (claims, spoken disclaimer, CTA candidates); `aa_viewz.py zooms` pasted in chat; length + framing reported |
| Before mockups | `aa_viewz.py check` = OK (hook disclaimer cue, CTA cue if needed, roadmap with title + mosaic) |
| AE | `AX.disclaimerCheck` ok; roadmap points use Mosaic |
| Phase 5 | `AA.viewzCheck({hookEnd: <s>})` = VIEWZ TIMELINE OK; music through the video, changing per section; SFX on every graphic |
| Export | 1080p, 25–30 Mbps, no glitch at cuts, disclaimer readable |
