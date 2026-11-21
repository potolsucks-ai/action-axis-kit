# 09 Platform specs and delivery (Pierre only)

Pierre's work so far is **YouTube long-form only**. Instagram, TikTok, LinkedIn and VSL edits have not been defined for this
client: if asked for them, ask the senior editor for the spec before starting. Do not invent one.

## YouTube long-form (what both videos used)
| Item | Spec | Source |
|---|---|---|
| Frame | 1920 x 1080, 16:9, square pixels, progressive | V1 + V2 sequences |
| Frame rate | 25 fps: sequence, every AE comp, every review file | V1 + V2 (V2's camera file was 50p; the sequence was set to 25 fps by script) |
| Footage | V1: Sony 4K 25p A-roll at 50 % in the 1080 sequence (room for punch-ins and the circle reframe) + OBS 1080p50 Miro board recordings. V2: 1080p50 A-roll | V1 / V2 recon |
| Loudness | about -14 LUFS integrated, true peak below -1 dBTP | V1 brief; V2 export measured -14.1 LUFS / -2.2 dBTP |
| Final export preset | **Not defined for Pierre - ask the senior editor.** | - |
| Review files used | V1: Premiere preset "YouTube 720p HD" (a full 30-minute render took about 2 h because of Dynamic Link comps). V2: "Match Source - Adaptive Low Bitrate" + an audio-only "Waveform Audio 48kHz 16-bit" (`video2_content_team\ppro\export_v2.jsx`) | logs |
| Subtitles | only where allowed (see `08`) | client |

## Naming (agency SOP)
- Folder: `Client - Month - Project Number - Project` (the allegory1 media was not moved to match, to keep links; mirror it in bins).
- Premiere project: `ClientName_VideoTitle_Number_Version`: `Allegory1_100kMonthYouTube_01_V11.prproj`,
  `Pierre_500KContentTeam_02_V27.prproj`; the untouched backup `..._V0_BACKUP.prproj`.
- Exports: draft `ClientName_VideoTitle_V1_Date.mp4`, revision `..._V2_Date`, final `..._Final_Date`.
- Every save is a NEW version number (Save As). Never overwrite an earlier version or the original project.
- Delivery: upload to Frame.io as a version and send the link + notes to the PM. Frame.io needs a login: the editor does it.
