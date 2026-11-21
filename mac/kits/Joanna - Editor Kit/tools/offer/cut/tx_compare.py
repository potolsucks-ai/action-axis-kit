import json, re, difflib
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=8)
def tx(p): return ' '.join(s.text for s in m.transcribe(p,language='en',beam_size=1,vad_filter=False)[0])
n=lambda s: re.sub(r"[^a-z0-9' ]"," ",s.lower()).split()
A=n(tx(r'F:\Adobe PR X Claude\Joanna\_work\cut\aud_user16.wav')); B=n(tx(r'F:\Adobe PR X Claude\Joanna\_work\cut\aud_sim16.wav'))
sm=difflib.SequenceMatcher(None,A,B,autojunk=False); dels=[]
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op in('delete','replace') and (i2-i1)>(j2-j1): dels.append((' '.join(A[max(0,i1-4):i1]),' '.join(A[i1:i2]),' '.join(B[j1:j2])))
json.dump(dels,open(r'F:\Adobe PR X Claude\Joanna\_work\cut\tx_compare.json','w'),indent=1)
print('words user',len(A),'sim',len(B),'deletion spots',len(dels))
for d in dels[:40]: print(d)
