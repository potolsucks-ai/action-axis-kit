import cv2, numpy as np, json, sys
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(cv2.CAP_PROP_FPS)
prev=None; rows=[]
i=0
while True:
    ok,f=cap.read()
    if not ok: break
    s=cv2.resize(f,(96,54),interpolation=cv2.INTER_AREA).astype(np.float32)
    g=s.mean(2)
    d=float(np.abs(g-prev).mean()) if prev is not None else 0.0
    # region stats
    tl=s[2:10,2:20].reshape(-1,3).mean(0)[::-1]       # top-left RGB
    pip=s[34:54,78:96].mean(2)                        # bottom-right PiP region
    rest=s[0:30,0:70].mean(2)
    rows.append([i,round(i/fps,4),round(d,3),[round(float(x),1) for x in tl],round(float(pip.std()),2),round(float(rest.std()),2),round(float(g.mean()),1)])
    prev=g; i+=1
json.dump({'fps':fps,'rows':rows},open(sys.argv[2],'w'))
print(i,fps)
