"""Elevation of the American West and Mexico (AWS Terrain Tiles, z7) -> data/dem.npy (Web Mercator grid)."""
import math, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
z=7; N=2**z
fx=lambda lon:(lon+180)/360*N
fy=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*N
x0,x1,y0,y1=int(fx(-129)),int(fx(-80)),int(fy(50)),int(fy(12))
os.makedirs('data/tiles',exist_ok=True)
def get(p):
    x,y=p; f=f'data/tiles/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        for k in range(4):
            try:
                b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=40).read(); open(f,'wb').write(b); break
            except Exception:
                if k==3: raise
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return x,y,a[...,0]*256+a[...,1]+a[...,2]/256-32768
H=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
with ThreadPoolExecutor(16) as ex:
    for x,y,h in ex.map(get,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]): H[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=h
# grid: lon = x/N*360-180 ; world units: X = lon, Y = mercator degrees
np.save('data/dem.npy',H); np.save('data/dem_meta.npy',np.array([z,x0,y0,H.shape[1],H.shape[0]]))
print(H.shape,H.min(),H.max())
