import cv2, numpy as np, sys, os
# rows.py proxy outprefix t1 t2 ...  -> 6 rows per sheet, each row = frames at offsets
V=sys.argv[1]; O=sys.argv[2]; ts=[float(x) for x in sys.argv[3:]]
cap=cv2.VideoCapture(V); fps=cap.get(cv2.CAP_PROP_FPS); W,H=256,144
offs=[-2,0,2,4,8,15,30]
rows=[]
for t in ts:
    c=int(round(t*fps)); tiles=[]
    for o in offs:
        cap.set(cv2.CAP_PROP_POS_FRAMES,max(0,c+o)); ok,img=cap.read()
        img=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA)
        cv2.rectangle(img,(0,0),(118,14),(0,0,0),-1); cv2.putText(img,'%.2f %+d'%(t,o),(2,11),cv2.FONT_HERSHEY_SIMPLEX,0.38,(0,255,255),1)
        tiles.append(img)
    rows.append(np.hstack(tiles))
for k in range(0,len(rows),6):
    cv2.imwrite('%s_%02d.jpg'%(O,k//6),np.vstack(rows[k:k+6]),[cv2.IMWRITE_JPEG_QUALITY,80])
