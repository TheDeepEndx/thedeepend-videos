"""data/edges.tga: a thin line along the border and coast of Egypt (red channel) and Greece (green), lights up when the camera is high"""
import numpy as np
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
from scipy import ndimage as nd
m=np.asarray(Image.open('data/masks.png').convert('RGB')); out=np.zeros_like(m)
for c in(0,1):
    q=m[...,c]>2; q=nd.binary_opening(q,iterations=1); lab,n=nd.label(q); sz=nd.sum(q,lab,range(1,n+1)); q=np.isin(lab,1+np.flatnonzero(sz>250))      # no tiny specks
    hl,hn=nd.label(~q); hs=nd.sum(~q,hl,range(1,hn+1)); q|=np.isin(hl,1+np.flatnonzero(hs<9000))      # lakes and pin holes get no ring
    ys,xs=np.where(q); y0,y1,x0,x1=max(0,ys.min()-40),ys.max()+40,max(0,xs.min()-40),xs.max()+40; s=q[y0:y1,x0:x1]
    d=nd.distance_transform_edt(s); w=(5.5,3.2)[c]; e=np.exp(-((d-w)/w)**2)*s; out[y0:y1,x0:x1,c]=(np.clip(e,0,1)*255).astype(np.uint8); print(c,n,(sz>250).sum())
Image.fromarray(out).save('data/edges.tga',compression=None); Image.fromarray(out).resize((1344,960)).save('/tmp/claude-0/s/347558349664/scratchpad/zoom/edges.jpg')
