---
name: real-ui-motion
description: How the premium "real UI" scenes on Ryan's videos are built and moved in After Effects - faithful platform UI (YouTube search / watch page / Studio, TikTok and Reels phones, Google Docs / Calendar, Notion, Apple Notes, Spotify, ChatGPT, Calendly) with the host's own footage inside, a slow camera rig over it, morph cards, the five speed-graph eases and the speed limits that came out of reviews. Use when planning, building, timing or reviewing any full-screen or overlay graphic for Ryan, any camera move over UI, or when a scene feels "rough", "too fast" or "just boxes".
---

# Real-UI scenes and their motion

The senior editor's direction on the Template video: "more in-depth premium animation, not just boxes" and "real UI when he talks about
YouTube / TikTok / any others". Then, after the first build: the camera was "very very rough", "too fast, viewers can't process". This skill
is what came out of both. Code: `tools\pipeline\ae\ui.jsx` (the kit) on top of `tools\pipeline\ae\lib.jsx` (brand + helpers).

## What to show

- When he names a platform or tool, show **its real UI**, recreated faithfully in 2D (layout, spacing, real icons and colours of that
  platform), with **his own footage inside** (thumbnails, the player, the phone feed) - not a generic card.
- Only what is true to the platform (Ryan: no invented "book a call" end-screen boxes on YouTube).
- Realistic numbers in the UI (views 1.4K-18K, 3.2K subscribers; the one "hit" clearly bigger).
- One focal object; a scene opens on it whole, then the camera goes to the detail being said.
- Kit pieces in `ui.jsx`: `U.win` (macOS window), `U.docs`, `U.notion`, `U.notes`, `U.ytLogo`, `U.still` / `U.vert` (his footage as a still
  or a live vertical clip), `U.cursor` + `U.click` (cursor with ripple), `U.icon`, `U.morphCard`, `U.eq`, `U.box` / `U.txt` / `U.rmask`.

## The camera rig (`U.rig(scene, canvasComp)`)

The whole UI is drawn flat on a big canvas precomp; the scene holds it as one collapsed 3D layer with motion blur (shutter 180, phase -90).
`R.focus(t, d, x, y, zoom)` moves the canvas anchor point (the point looked at) and its scale together. Built-in limits, all from reviews:

- **One move at a time.** A move starts only when the previous one has landed (`t >= previous end + 0.08 s`). Never overlap camera moves
  (this differs from the generic "overlapping keyframes" advice, which still holds for elements).
- **"camera" ease**: influence 70 / 70, zero speed at both ends - slow start, fast middle, soft landing.
- **Duration scales with distance**: `d = max(1.2 s, 0.9 s + screen distance / 900 px)`, capped at 3.6 s. A 2000 px pan in 1.2 s peaked at
  about 290 px per frame and was rejected; after the rule the peak was about 100 px per frame.
- **No rotation drift, no wobble**, no 3D tilt.
- **Hold still after the last beat** (Ryan's BODY_14: "leave me on screen"; BODY_01: no move after the final line).
- Measure: render the scene and check pan speed (phase correlation between frames) before showing it.

## Element motion

- Element moves (`U.inn` / `U.out`) at least **1.0 s in / 0.7 s out**; morph cards 1.0 s on the camera ease. Staggers with `U.stag`.
- The user's five speed-graph eases (`U.EZ`, as [out speed x average, out influence, in speed x average, in influence]):
  `expoOut [5, 3, 0, 95]`, `easyEase [0, 33.33, 0, 33.33]`, `fastSettle [0, 18, 0, 88]` (default), `slowBuild [0, 50, 0, 17]`,
  `expoIn [0, 50, 5, 3]`, plus `camera [0, 70, 0, 70]`.
- About 1 s between keyframes unless a move lands on a spoken word. Every element lands ON the word that names it.
- Text: soft fade-up with a slight blur-to-sharp, one line at a time. Never letter tracking, typewriters or per-letter effects
  (a typing sound may accompany a doc that "writes itself", but the text reveal stays soft).
- Overlays float gently (`6 * sin(time * 1.3)` px) and fade out over 0.4 s at the end; full scenes cut back to him on an A-roll cut.

## Timing to the edit

- Scene windows come from word ids: a scene starts on the A-roll cut that holds its first word and ends on the cut where the next talking
  stretch starts (`build_body.jsx` writes `data/body_scenes.json`; `build_hook.jsx` writes `data/hook_scenes.json`). After any re-cut,
  re-derive: `ppro/export_timeline.jsx` -> `py/edit_words.py` -> rebuild.
- Rebuild **in place**: same comp name and same length, and Premiere updates through Dynamic Link without re-placing. If a comp must get
  longer, Dynamic Link keeps the old length: re-import and re-place that one comp only.
- Each build logs its sound cues (`sp.cue(t, kind, why)` -> `U.cue` -> `data/premium_sfx_<tag>.json`), so the sound plan follows the picture.

## Gotchas met while building

- A `// comment` put mid-line swallowed the rest of the line four times: run `python tools\pipeline\py\lint_jsx.py` after every edit.
- Adding a stroke or fill to a shape group invalidates an earlier reference to its Rect: re-fetch.
- Children of `A.nul()` live in the null's 100 px space: position [50, 50] is the null's own position.
- `saveFrameToPng` writes asynchronously: wait before reading the still.
- Fonts: AE reports a missing font as a substitute (`isSubstitute`); `A.hasFont` ignores substitutes. Install Inter before building.
