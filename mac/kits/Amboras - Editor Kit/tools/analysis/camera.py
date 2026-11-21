import cv2, numpy as np, sys, json
# camera.py proxy start_s end_s [step]  -> per-frame cumulative scale/tx/ty (PiP corner masked)
V=sys.argv[1]; s=float(sys.argv[2]); e=float(sys.argv[3]); step=int(sys.argv[4]) if len(sys.argv)>4 else 1
cap=cv2.VideoCapture(V); fps=cap.get(cv2.CAP_PROP_FPS)
f0=int(round(s*fps)); f1=int(round(e*fps)); cap.set(cv2.CAP_PROP_POS_FRAMES,f0)
orb=cv2.ORB_create(1500); mask=np.full((270,480),255,np.uint8); mask[150:,370:]=0
prev=None; S=1.0; TX=0; TY=0; i=f0
while i<f1:
    ok,f=cap.read()
    if not ok: break
    if (i-f0)%step: i+=1; continue
    g=cv2.cvtColor(cv2.resize(f,(480,270)),cv2.COLOR_BGR2GRAY)
    kp,des=orb.detectAndCompute(g,mask)
    if prev is not None and des is not None and prev[1] is not None and len(kp)>10:
        m=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(prev[1],des)
        if len(m)>8:
            a=np.float32([prev[0][x.queryIdx].pt for x in m]); b=np.float32([kp[x.trainIdx].pt for x in m])
            M,inl=cv2.estimateAffinePartial2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=2)
            if M is not None:
                sc=float(np.hypot(M[0,0],M[1,0])); S*=sc; TX+=M[0,2]; TY+=M[1,2]
                print('%d %.3f scale=%.4f dS=%.4f tx=%.1f ty=%.1f n=%d'%(i,i/fps,S,sc,M[0,2],M[1,2],int(inl.sum())))
    prev=(kp,des); i+=1
