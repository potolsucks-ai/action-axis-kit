import cv2, numpy as np, json, sys, os
# usage: strips.py proxy.mp4 outdir spec.json   spec=[[name,[frames...]],...]
V,O,spec=sys.argv[1],sys.argv[2],json.load(open(sys.argv[3]))
os.makedirs(O,exist_ok=True)
cap=cv2.VideoCapture(V); fps=cap.get(cv2.CAP_PROP_FPS); W=480; H=270
for name,frames in spec:
    tiles=[]
    for fr in frames:
        cap.set(cv2.CAP_PROP_POS_FRAMES,fr); ok,img=cap.read()
        if not ok: img=np.zeros((540,960,3),np.uint8)
        img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
        lab='f%d  %.2fs'%(fr,fr/fps)
        cv2.rectangle(img,(0,0),(150,18),(0,0,0),-1); cv2.putText(img,lab,(3,13),cv2.FONT_HERSHEY_SIMPLEX,0.42,(0,255,255),1)
        tiles.append(img)
    cols=3 if len(tiles)>4 else len(tiles)
    while len(tiles)%cols: tiles.append(np.zeros((H,W,3),np.uint8))
    rows=[np.hstack(tiles[i:i+cols]) for i in range(0,len(tiles),cols)]
    cv2.imwrite(os.path.join(O,name+'.jpg'),np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,82])
print('ok',len(spec))
