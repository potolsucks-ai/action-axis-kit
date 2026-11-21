# Assemble cut audio from edl.json, transcribe in overlapping windows, diff vs expected text
import json,sys,re,subprocess,difflib,os,wave,numpy as np
D=sys.argv[1]; FPS=24000/1001; tag=sys.argv[2] if len(sys.argv)>2 else 'qa'
M=json.load(open(D+'/edl.json')); P=json.load(open(D+'/pieces.json'))
w=wave.open(D+'/nest16k.wav'); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16)
parts=[];recmap=[]
for m in M:
    s=round(m['src_in']/FPS*sr); e=round(m['src_out']/FPS*sr); parts.append(a[s:e])
cut=np.concatenate(parts).astype(np.float32)/32768
# joint pops: sample step at each joint
pos=0;pops=[]
for p in parts[:-1]:
    pos+=len(p); st=abs(float(cut[pos])-float(cut[pos-1])); 
    if st>0.05: pops.append((pos/sr,st))
import mlx_whisper
WIN=30;HOP=20;words=[]
dur=len(cut)/sr; t0=0.0
while t0<dur:
    seg=cut[int(t0*sr):int(min(dur,t0+WIN)*sr)]
    r=mlx_whisper.transcribe(seg,path_or_hf_repo='mlx-community/whisper-large-v3-turbo',language='en',word_timestamps=True,condition_on_previous_text=False)
    lo=t0+(5 if t0>0 else 0); hi=t0+WIN-5 if t0+WIN<dur else 1e9
    for sg in r['segments']:
        for wd in sg.get('words',[]):
            st=wd['start']+t0
            if lo<=st<hi: words.append((st,wd['end']+t0,wd['word'].strip()))
    t0+=HOP
json.dump(words,open(D+f'/{tag}_words.json','w'))
def toks(s): return [t for t in re.split(r"[\s\-]+",re.sub(r"[^a-z0-9\s\-]","",s.lower())) if t]
exp=[];
for p in P: exp+=toks(p['text'])
got=[];gt=[]
for st,en,wd in words:
    for t in toks(wd): got.append(t); gt.append(st)
sm=difflib.SequenceMatcher(None,exp,got,autojunk=False)
rep=[]
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op=='equal': continue
    t=gt[j1] if j1<len(gt) else gt[-1]
    rep.append(f"{t:7.2f} {op:8s} expected[{' '.join(exp[i1:i2])}] heard[{' '.join(got[j1:j2])}]")
# repeated trigrams within 7 s
rp=[]
for i in range(len(got)-2):
    tri=got[i:i+3]
    for j in range(i+1,len(got)-2):
        if gt[j]-gt[i]>7: break
        if got[j:j+3]==tri and j>=i+3: rp.append(f"{gt[i]:7.2f} '{' '.join(tri)}' again at {gt[j]:.2f}")
with open(D+f'/{tag}_report.txt','w') as f:
    f.write(f"duration {dur:.1f}s  words heard {len(got)} expected {len(exp)}  ratio {sm.ratio():.4f}\n")
    f.write(f"joint pops (step>0.05): {len(pops)}\n"+''.join(f"  {t:.2f} {s:.3f}\n" for t,s in pops))
    f.write(f"diffs: {len(rep)}\n"+'\n'.join(rep)+f"\nrepeats: {len(rp)}\n"+'\n'.join(rp)+'\n')
print(open(D+f'/{tag}_report.txt').read())
