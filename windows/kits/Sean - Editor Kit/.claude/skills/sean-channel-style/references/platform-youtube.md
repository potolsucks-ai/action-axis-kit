# Sean - platform specs (YouTube long-form only)

Sean's videos are YouTube long-form, 16:9. No short-form/vertical rules have been set for Sean yet - if someone asks
for Instagram/TikTok/LinkedIn versions, say these aren't defined in Sean's style and ask the senior editor before
inventing them.

## Sequence / project

| Setting | Value |
|---|---|
| Resolution | 1920 x 1080 (16:9), square pixels |
| Frame rate | 25 fps (the source is a 30 fps OBS recording; the sequence and all AE comps are 25 fps) |
| AE comps | 1920x1080, 25 fps, full-screen scenes and overlays |
| Title safe | 96 px from every edge |
| Caption position | bottom centre, baseline ~y 935 |

## Export (Premiere)

| Setting | Value |
|---|---|
| Format | H.264, `.mp4` |
| Preset | Match Source - High Bitrate as a base |
| Bitrate | VBR 2-pass, target ~16 Mbps, max ~24 Mbps (1080p SDR) |
| Frame rate | 25 fps |
| Audio | AAC, 48 kHz, stereo, 320 kbps |
| Loudness | Dialogue around -14 LUFS integrated, true peak <= -1 dBTP (YouTube normalises to about -14) |
| Colour | Rec.709, no HDR |

## Before upload

- Watch the full export once: sync, no black/flash frames between graphics, no clipped words, captions spelled right.
- End screen: Sean points to "a video popping up on the screen right here" near the end - leave space for YouTube's
  end-screen element on the right side during the last ~20 s (the video-card widget sits there in the edit).
- The description must contain the links the video promises: first link = 1-on-1 coaching application; TPT link + code SOA.
