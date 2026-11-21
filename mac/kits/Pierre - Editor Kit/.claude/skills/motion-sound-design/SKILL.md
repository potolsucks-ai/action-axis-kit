---
name: motion-sound-design
description: Sound-design method for motion graphics and edited animations, from the tutorial "sound design secrets most editors miss" (Danny, T13qg5EfLyo). It covers the three foundational SFX categories (riser, whoosh, impact), where each one goes against the motion curve, layering a whoosh under a hit, track layout in Premiere Pro, and the low-volume balancing check. Use it whenever the user wants SFX, sound design, whooshes, risers, hits or "make this animation sound good" for an After Effects or Premiere edit, a UI/widget animation, a looping social clip or a transition. It also fits when an animation is finished and needs audio before export.
---

> **Pierre kit note:** this is the method used for Video 2's 528 cues (Botanica V4). Pierre's levels, density and file rules are in `pierre-channel-style/references/07_sound_design.md` (SFX 18-24 dB under his voice, hook packed, body main beats only). The source video path below is on the team lead's machine and is not in this kit. Claude cannot listen: a person balances at low volume.


# Motion sound design (riser / whoosh / impact)

Source: `D:\Claude study\Smooth camera\sound design secrets most editors miss [T13qg5EfLyo].mp4`
(5:53, 2560x1428, 29.97 fps). The video demos a looping iOS-widget style animation
(a black "6788 / 10,000" pill card with avatar dots, a 21:14 timer widget, confetti) on a white stage.
SFX come from the "Botanica V4" pack. Frames are in `assets/reference-frames/`.

## The core idea

Three sound categories do about 80% of the work. Every other sound (glitch, click, pop, granular bed)
is texture that only matters once these three are placed right.

| Category | Job | Where it goes |
|---|---|---|
| **Riser** | Builds anticipation: "something big is coming" | Ends exactly where a reveal, a new scene or a loop restart lands |
| **Whoosh** | Moves attention from A to B. Makes a fly-in, slide or transition read as intended | Starts *before* the move; its loudest peak sits on the motion's peak speed; it ends as the new scene settles |
| **Impact / hit** | Releases tension (the punch after the riser wind-up) | On the frame where the motion peaks or lands |

Within each category, pick for length, texture and energy: short and sharp vs long and airy whoosh;
subtle vs massive riser; clean vs distorted impact. The pick is your flair; the category is fixed by the motion.

## Placement rules (in order)

1. **Hit on frame 1.** The first half-second decides whether someone scrolls past. Put an impact at 0:00,
   on the opening motion's peak, which should itself be fast (everything snaps in).
2. **Whoosh on every scene transition.** Choose a whoosh whose waveform peaks in the middle.
   Slide the clip so the waveform peak lines up with the fastest frame of the move (the speed-graph spike).
   Without it, the move looks random; with it, the two scenes feel connected.
3. **Pops** on small elements popping in (dots, avatars, badges).
4. **Repeat the opening hit** when a later scene lands, again on the motion peak.
5. **Layering:** put a whoosh *under* a hit on the same moment. The whoosh carries you in;
   the impact lands you. Two jobs, one moment.
6. **Riser into the next scene** to hold the viewer until the release.
7. **Diegetic UI sounds** for UI elements (e.g. an Apple-timer scroll tick for the timer widget,
   confetti SFX for a confetti overlay, a button click for a tap). They make UI feel real.
8. **Riser into the loop point** of a looping clip, so the viewer stays for the second play.
9. **Sting at the end** (a "knife shine" plus a light-saber swish was used).
10. For a loop, copy the finished SFX stack across to the second half.

## Premiere Pro layout

- Do sound **after** the visual edit is locked. Export the animation, import it into Premiere, put it on V1.
- Add many audio tracks. Music gets its own track (A1). SFX go on the tracks below it, staggered
  one event per track, so the timeline reads as a staircase (see `01_layered-sfx-tracks.jpg`).
  Do not cram SFX onto one or two tracks.
- Keep the clip name visible so you can audit which category sits where.

## Balancing (the most important step)

- If you can hear every sound clearly and separately, the mix is **too loud**. It should flow like water.
- Test at **low playback volume**:
  - What you can still hear at low volume is balanced.
  - What disappears is too quiet.
  - What jumps out is too loud.
- The usual offender is the **riser**. Turn risers down first.
- The video gives no dB values. Balance by the low-volume test, not by numbers.

## Workflow checklist for a new animation

1. Scrub the animation and mark every motion peak (speed-graph spikes), scene change, loop point and UI event.
2. Label each marker: H (hit), W (whoosh), R (riser ending here), P (pop), U (UI sound).
3. Place H at 0:00 and on landings, W across transitions aligned peak-to-peak, R ending on reveals and the loop point.
4. Layer W under the biggest H.
5. Add texture (glitch, clicks, granular bed) last.
6. Balance at low volume. Pull risers down.
7. Add the end sting.

## Doing this through the Premiere MCP

The `premiere-pro` MCP server can place audio. Call `verify_premiere_connection` first,
then `search_tools` with queries like "import media", "add clip to audio track", "set clip volume"
and use `invoke_tool`. Put music on A1 and each SFX on its own track below. Align whoosh peaks by
offsetting the clip start so the peak (usually the clip's midpoint) sits on the motion's peak frame.
