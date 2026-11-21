# words2.json + spec -> pieces (with filler/double removal) -> frame-exact EDL
import json,sys,re,math,numpy as np
from numpy.lib.stride_tricks import sliding_window_view as swv
D=sys.argv[1]; WF=sys.argv[2] if len(sys.argv)>2 else 'words2.json'
W=json.load(open(D+'/'+WF))
env=np.load(D+'/env5ms.npy'); H=0.005; k=4
sm=10*np.log10(swv(np.pad(10**(env/10),(k,k),constant_values=1e-12),2*k+1).mean(1))
FPS=24000/1001; SIL=-58.0; TAIL=-64.0; LEAD=0.06; TRAIL=0.08; KEEPGAP=0.08; MAXSIL=0.26
FILL={'um','uh','erm','hmm','mm','mmhmm','ah'}
KEEPDUP={'bye','really','very','so','that','had'}
def toks(s): return [t for t in re.split(r"[\s\-]+",re.sub(r"[^a-z0-9\s\-%]","",s.lower())) if t]
T=[]
for i,(s,e,w) in enumerate(W):
    for t in toks(w): T.append((t,i))
tt=[t for t,_ in T]
def find1(p,fromt,k0,maxt):
    for q in range(k0,len(T)-len(p)+1):
        if W[T[q][1]][0] < fromt-0.6: continue
        if W[T[q][1]][0] > maxt: return None
        if tt[q:q+len(p)]==p: return q,q+len(p)-1
    return None
def find(ph,fromt,k0=0,last=False,maxt=1e9):
    p=toks(ph)
    for n in range(len(p),min(2,len(p))-1,-1):   # shrink phrase if whisper wording differs
        sub=p[-n:] if last else p[:n]
        r=find1(sub,fromt,k0,maxt)
        if r:
            if n<len(p): print('  PARTIAL',('last' if last else 'first'),' '.join(sub),'<-',ph)
            return r
    return None
def L(ix): return sm[min(max(ix,0),len(sm)-1)]
def ix(t): return int(round(t/H))
def onset(i):
    s,e,_=W[i]; lo=W[i-1][1] if i>0 else 0
    a=ix(s)
    if L(a)<=SIL:   # whisper start early: move to first loud point
        b=a
        while b<ix(min(s+0.4,e-0.05)) and L(b)<=SIL: b+=1
        if L(b)>SIL: a=b
    while a>ix(max(s-0.2,lo)) and L(a-1)>TAIL: a-=1
    return max(a*H,lo)
def offset(i):
    s,e,_=W[i]; hi=W[i+1][0] if i+1<len(W) else 1e9
    b=ix(e)
    if L(b)>TAIL:
        while b<ix(min(e+0.25,hi)) and L(b+1)>TAIL: b+=1
    else:
        while b>ix(s+0.05) and L(b-1)<=TAIL: b-=1
    return min(b*H,hi)
def dip(t0,t1):   # quietest point between a cut-away word and a kept one
    a=ix(t0); b=ix(t1)
    if b-a<2: return None
    seg=env[a:b]; k=int(np.argmin(seg))   # raw 5 ms envelope: precise dip
    return (a+k)*H if seg[k]<-40 else None
def ext_off(i):
    b=ix(max(offset(i),W[i][1]))
    while b<ix(W[i][1]+0.6) and L(b)>SIL: b+=1
    return b*H+0.01
def ext_on(i):
    a=ix(min(onset(i),W[i][0]))
    while a>ix(W[i][0]-0.6) and L(a-1)>SIL: a-=1
    return a*H-0.01
rows=[];log=[]
for ln in open(D+'/spec.txt'):
    ln=ln.rstrip('\n')
    if not ln or ln.startswith('#'): continue
    f=ln.split('|'); a=find(f[1],float(f[0]))
    if not a: print('NOTFOUND first',ln); continue
    b=find(f[2],0,a[0],last=True,maxt=W[T[a[0]][1]][0]+60)
    if not b: print('NOTFOUND last',ln); continue
    if W[T[a[0]][1]][0]-float(f[0])>4: print(f'FAR {W[T[a[0]][1]][0]-float(f[0]):.1f}',ln)
    idx=list(range(T[a[0]][1],T[b[1]][1]+1))
    # drop fillers
    keep=[i for i in idx if not (toks(W[i][2]) and all(t in FILL for t in toks(W[i][2])))]
    dropped=[W[i][2] for i in idx if i not in keep]
    # drop immediate repeated n-grams (keep last occurrence)
    changed=True
    while changed:
        changed=False
        tk=[' '.join(toks(W[i][2])) for i in keep]
        for n in range(6,0,-1):
            for p in range(len(keep)-2*n+1):
                if tk[p:p+n]==tk[p+n:p+2*n] and tk[p] and not (n==1 and tk[p] in KEEPDUP):
                    dropped+=['['+' '.join(W[i][2] for i in keep[p:p+n])+']']
                    keep=keep[:p]+keep[p+n:]; changed=True; break
            if changed: break
    rows.append(dict(sec=f[3],note=f[4] if len(f)>4 else '',words=keep,text=' '.join(W[i][2] for i in keep),dropped=dropped))
json.dump(rows,open(D+'/pieces2.json','w'),indent=0)
# segments
out=[]
for n,r in enumerate(rows):
    ws=r['words']; runs=[[ws[0]]]
    for i in ws[1:]:
        if i==runs[-1][-1]+1: runs[-1].append(i)
        else: runs.append([i])
    for run in runs:
        segs=[]; st=onset(run[0])
        for x,y in zip(run,run[1:]):
            o=offset(x); on=onset(y)
            if on-o>MAXSIL: segs.append((st,o)); st=on
        segs.append((st,offset(run[-1])))
        # also split on pauses the envelope shows inside a segment (word times can span them)
        s2=[]
        for x,y in segs:
            a=ix(x); b=ix(y); t=a; cur=x
            while t<b:
                if L(t)<=SIL:
                    u=t
                    while u<b and L(u)<=SIL: u+=1
                    if (u-t)*H>MAXSIL and t>a and u<b: s2.append((cur,t*H)); cur=u*H
                    t=u
                else: t+=1
            s2.append((cur,y))
        segs=s2
        # neighbours that are cut away: follow their sound to real silence (whisper ends 'um's early)
        lo=hi=None
        if run[0]>0: lo=dip(W[run[0]-1][1]-0.05,W[run[0]][0]+0.03)
        if lo is None: lo=min(ext_off(run[0]-1),onset(run[0])-0.02) if run[0]>0 else 0
        if run[-1]+1<len(W): hi=dip(W[run[-1]][1]-0.03,W[run[-1]+1][0]+0.05)
        if hi is None: hi=max(ext_on(run[-1]+1),offset(run[-1])+0.02) if run[-1]+1<len(W) else 1e9
        for j,(x,y) in enumerate(segs):
            A=(x-LEAD) if j==0 else (x-KEEPGAP); B=(y+TRAIL) if j==len(segs)-1 else (y+KEEPGAP)
            if j==0: A=max(A,lo)
            if j==len(segs)-1: B=min(B,hi)
            fi=math.floor(A*FPS+1e-6)
            if j==0 and fi/FPS<lo-0.005: fi+=1
            fo=math.ceil(B*FPS-1e-6)
            if j==len(segs)-1 and fo/FPS>hi+0.005: fo-=1
            out.append(dict(piece=n,sec=r['sec'],src_in=fi,src_out=fo))
M=[]
for o in out:
    if M and M[-1]['src_out']>=o['src_in'] and M[-1]['src_in']<o['src_in']:
        M[-1]['src_out']=max(M[-1]['src_out'],o['src_out']); continue
    M.append(o)
EDGE=0.13   # max silence kept at a clip's head or tail
for m in M:
    a=ix(m['src_in']/FPS); b=ix(m['src_out']/FPS)
    f=a
    while f<b and L(f)<=SIL: f+=1
    g=b
    while g>f and L(g-1)<=SIL: g-=1
    if g-f<4: continue
    if (f-a)*H>EDGE: m['src_in']=math.floor((f*H-EDGE)*FPS+1e-6)
    if (b-g)*H>EDGE: m['src_out']=math.ceil((g*H+EDGE)*FPS-1e-6)
M=[m for m in M if m['src_out']>m['src_in']]
M2=[]
for m in M:   # joints that skip only 1-2 frames are pointless clicks: play straight through
    if M2 and 0<=m['src_in']-M2[-1]['src_out']<=2: M2[-1]['src_out']=m['src_out']; continue
    M2.append(m)
M=M2
for m in M:
    if m['src_out']-m['src_in']<=3: print('  short clip',m, '%.2f'%(m['src_in']/FPS))
rec=0
for m in M: m['rec_in']=rec; rec+=m['src_out']-m['src_in']
json.dump(M,open(D+'/edl.json','w'),indent=0)
json.dump([dict(text=r['text']) for r in rows],open(D+'/pieces.json','w'))
print(len(rows),'pieces ->',len(M),'clips; %d f = %d:%04.1f'%(rec,rec/FPS//60,rec/FPS%60),' clips<=3f:',sum(m['src_out']-m['src_in']<=3 for m in M))
for r in rows:
    if r['dropped']: print('  dropped in "%s…": %s'%(r['text'][:40],' '.join(r['dropped'])))
