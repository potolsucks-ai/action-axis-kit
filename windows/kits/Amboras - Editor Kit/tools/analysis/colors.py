import cv2, numpy as np, json, sys
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(cv2.CAP_PROP_FPS); out=[]
while True:
    ok,f=cap.read()
    if not ok: break
    s=cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA).astype(int)
    b,g,r=s[...,0],s[...,1],s[...,2]
    red=int(((r>190)&(g<70)&(b<70)).sum())
    yel=int(((r>225)&(g>195)&(b<90)).sum())
    org=int(((r>230)&(g>120)&(g<180)&(b<60)).sum())
    out.append([red,yel,org])
json.dump({'fps':fps,'c':out},open(sys.argv[2],'w'))
