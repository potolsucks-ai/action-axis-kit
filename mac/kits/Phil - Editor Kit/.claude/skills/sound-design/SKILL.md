---
name: sound-design
description: How sound effects are placed and balanced on Phil's videos - the riser / whoosh / impact method (loudest point on the fastest frame, whoosh under a hit, low-volume balance test) cut down to Phil's sparse palette of whoosh, hit and slide, one clip per cue on A2, music only under the hook. Use whenever placing, checking or revising sound effects or music on a Phil video, or when a scene is finished and needs sound before export.
---

# Sound design for Phil

The method comes from the senior editor's sound-design study (riser / whoosh / impact, "sound design secrets most editors miss").
Phil's client rules cut it down hard: his delivered Video 2 used **three sounds, about 2.4 cues a minute**. Phil's rules win where they
differ from the general method; those places are marked **Phil**.

## The three categories (general method)

| Category | Job | Where it goes |
|---|---|---|
| Riser | builds anticipation | ends exactly on the reveal it leads to. **Phil: not used.** |
| Whoosh | carries attention from A to B | starts before the move; its loudest peak sits on the fastest frame of the move; ends as the scene settles |
| Impact / hit | releases tension | on the frame where the motion lands |

Layering a whoosh under a hit on the same moment is the strongest single gesture. **Phil:** keep it for chapter Openers at most.

## Phil's palette and placement (measured on Video 2)

| Sound | File in Video 2 | Length | Where |
|---|---|---|---|
| Whoosh | `whoosh_v2.wav` | 0.43 s | starts about 0.17 s before a full-screen comp's first frame, on most (not all) scene entrances. 30 in Video 2. |
| Hit | `hit_v2.wav` | 0.57 s | on each chapter Opener's number landing. 7 in Video 2. |
| Slide | `slide_v2.wav` | 0.40 s | on photo-strip moves inside Photo scenes. 2 in Video 2. |

- **No** pops or clicks on every element, no typing sounds, no risers, no UI sounds, no end sting.
- All cues on **A2**, **one clip per cue**, named so you can see what each one is for. v1's pre-mixed SFX beds (one long WAV per kind) could
  not follow cut changes and were replaced.
- **Music:** one Epidemic Sound track (`ES_My Moon and Your Sun - Hampus Naeselius_3.mp3` on Video 2) on A4 under the hook only
  (0:00-0:21), ending with the hook. Nothing under the body. The editor picks the track; ask which one for each video.
- The three sound files came from `SFX/rebuild_v2/` in the Video 2 project. Their source pack is not recorded; ask the senior editor for them.

## How to place a cue

1. Measure the file first (you cannot listen): length, peak time, loudness (`ffmpeg -i x.wav -af volumedetect -f null -`, or numpy on the
   samples). A whoosh's peak is usually near its middle.
2. Find the motion's fastest frame. For a `pe()` entrance the fastest part is early in the 30-frame rise; for a comp entrance it is the cut.
3. Slide the clip so the peak sits on that frame (whoosh) or its onset on the landing frame (hit).
4. After any ripple cut, cues inside the cut stay where they were: move or remove them yourself.

## Balance

- Phil's voice is always on top. No dB targets were recorded for Phil. Use the **low-volume test**: play quietly; what you still hear is
  balanced, what disappears is too quiet, what jumps out is too loud.
- If you can hear every sound clearly and separately at normal volume, the mix is too loud.
- Check on an audio-only export (Premiere's Waveform Audio preset) and say in the handover that nobody has listened yet, if that is true.

## In Premiere through Claude

Use the Premiere MCP (`verify_premiere_connection`, then `search_tools` for "add clip to audio track", "set clip volume") or a script in
`_claude_build\<Video>\`. Only place into free slots; never clear a whole audio track the editor may have added sounds to.
