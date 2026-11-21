import cv2, numpy as np, sys
# bbox.py proxy start_frame n  [x0 y0 x1 y1 roi in 960x540]
V=sys.argv[1]; s=int(sys.argv[2]); n=int(sys.argv[3])
roi=[int(x) for x in sys.argv[4:8]] if len(sys.argv)>7 else [0,0,960,540]
cap=cv2.VideoCapture(V); cap.set(cv2.CAP_PROP_POS_FRAMES,s)
bg=None; out=[]
for i in range(n):
    ok,f=cap.read(); 
    if not ok: break
    r=f[roi[1]:roi[3],roi[0]:roi[2]].astype(int)
    if bg is None: bg=np.median(r.reshape(-1,3),0)
    m=(np.abs(r-bg).sum(2)>30)
    ys,xs=np.where(m)
    if len(xs)<5: out.append((s+i,0,0,0,0,0)); continue
    out.append((s+i,xs.min()+roi[0],ys.min()+roi[1],xs.max()-xs.min(),ys.max()-ys.min(),int(m.sum())))
for o in out: print(*o)
