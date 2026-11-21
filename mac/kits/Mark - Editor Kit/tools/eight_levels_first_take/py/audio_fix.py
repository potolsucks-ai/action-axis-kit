"""audio_fix.py -> audio/nest_audio_<tag>.wav: repaired dialogue for the whole "Main nest" (nest seconds, same length as the nest).
The recording (audio/nest_original.wav, dual mono) is limited/clipped at about -9 LUFS, muddy at 200-500 Hz and harsh at 6-7 kHz, and gated to
digital silence between phrases. Chain: mono -> -3 dB headroom -> declip -> 70 Hz high-pass -> mud cut -> presence -> de-harsh -> de-ess
-> two-pass loudnorm to -17 LUFS mono = -14 LUFS as dual-mono stereo (YouTube), -1.5 dBTP. Output is 48 kHz 24-bit dual mono, so it drops into the nest's stereo A2 track.

Swapping in a better version later: py/swap_audio.py <file> lines any new recording up with the nest (cross-correlation) and
ppro/swap_audio.jsx relinks the NEST_AUDIO item in Premiere; every cut sequence updates because they all use the nest."""
import sys, json, subprocess
ROOT = r"F:/Adobe PR X Claude/8 Levels/"
# nest_original.wav = 21-55-16 audio padded to its video length (98.816667 s; the AAC track is 24 ms short) + 20-49-30 padded to 2177.95 s
SRC = ROOT + "audio/nest_original.wav"
TAG = sys.argv[1] if len(sys.argv) > 1 else "v1_fixed"
CHAIN = ("pan=mono|c0=0.5*c0+0.5*c1,volume=-3dB,adeclip=window=55:overlap=75:threshold=8,highpass=f=70:poles=2,"
         "equalizer=f=230:t=q:w=0.9:g=-3.5,equalizer=f=500:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2,"
         "equalizer=f=6500:t=q:w=1.5:g=-2,deesser=i=0.3:f=0.5")
pre = ROOT + "audio/_pre_" + TAG + ".wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-af", CHAIN, "-c:a", "pcm_f32le", pre], check=True)
r = subprocess.run(["ffmpeg", "-nostats", "-i", pre, "-af", "loudnorm=I=-17:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
M = json.loads(r[r.rindex("{"):r.rindex("}") + 1]); print("measured", M)
ln = ("loudnorm=I=-17:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:"
      "offset={target_offset}:linear=true").format(**M)
out = ROOT + "audio/nest_audio_" + TAG + ".wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", ln + ",aresample=48000,pan=stereo|c0=c0|c1=c0", "-c:a", "pcm_s24le", out], check=True)
r = subprocess.run(["ffmpeg", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(out, [l.strip() for l in r.split("\n") if l.strip().startswith(("I:", "Peak:", "LRA:"))][-3:])
import os; os.remove(pre)
