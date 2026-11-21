# Sean - <Video> - Editor handover

Status <date>: open `<project>_V<n>.prproj`, sequence `<sequence>` (<length>, 25 fps). <Exported / not exported>.
<Nobody has listened / listened by ...>. Backups: `<files>`.

## Needs your attention
1. <script lines that were never recorded, and where the graphic went instead>
2. <fonts missing / standing in>
3. <joins worth a listen, with times>
4. <levels set by measurement, not by ear>

## Judgment calls to review
- <take choices: last complete take unless an earlier one was cleaner>
- <spoken numbers used instead of the script's>
- <numbers on screen that are illustrative, not his data>

## <Round name> (<date>, <n> notes on <version / export>)
Times: "note" = the timecode in the note; "now" = on the timeline today.

| Note | Done |
|---|---|
| <time> "<note in the reviewer's words>" | <what was done, time now; or the answer if nothing was changed> |

Hand edits of yours that I kept: <...>

## Timeline
| Track | What |
|---|---|
| V1 / A1 | A-roll (<n> clips) |
| V2 | full-screen scenes + lesson cards (Dynamic Link, `AE\<project>.aep`) |
| V3 | overlays, key-line captions, CTA pills |
| A2 | whooshes |
| A3 | soft hits + pops |
| A<n> | music (if any) |

## Graphics log
`<edit time> · <track> · <comp> · <type> · <length> · <script line>` - one line per comp (generated: `data\gfx_log.tsv`).

## SFX log
`<edit time> · <track> · <file> · <what it marks>` (generated: `data\sfx_log.tsv`).

## How to change things
take choices `data\drops.txt` -> `py\cut.py build` -> `ppro\sv_edit.jsx`; graphics `py\cues.py` -> `py\gfx.py` -> `ae\build_all.jsx` ->
`ppro\place.jsx`; SFX `py\sfx.py` -> `ppro\place.jsx`; QA `py\qa.py`.

## Not done / open
## Where the files are (everything on the project drive; list anything outside the project folder)
