"""chain_test.py : try dialogue chains on the source, report integrated loudness, true peak, LRA and limiter gain reduction."""
import numpy as np, subprocess, sys, re
CH = sys.argv[1:]
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
for ch in CH:
    pre, lim = ch.split("|")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'src48k.wav', '-af', pre, '-c:a', 'pcm_f32le', 'pre_lim.wav'])
    r = subprocess.run(['ffmpeg', '-v', 'info', '-y', '-i', 'pre_lim.wav', '-af', lim + ',ebur128=peak=true', '-c:a', 'pcm_f32le', 'post_lim.wav'], capture_output=True, text=True).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]; P = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1]; LRA = re.findall(r"LRA:\s+(-?[\d.]+) LU", r)[-1]
    a, b = rd('pre_lim.wav'), rd('post_lim.wav'); n = min(len(a), len(b)); H = 480; m = n // H
    ea = np.sqrt((a[:m * H].reshape(m, H) ** 2).mean(1) + 1e-12); eb = np.sqrt((b[:m * H].reshape(m, H) ** 2).mean(1) + 1e-12)
    sp = 20 * np.log10(ea) > -40; gr = 20 * np.log10(ea / eb)[sp]
    print("I %s  TP %s  LRA %s  lim GR>1dB %.1f%% >3dB %.2f%%  | %s" % (I, P, LRA, (gr > 1).mean() * 100, (gr > 3).mean() * 100, ch), flush=True)
