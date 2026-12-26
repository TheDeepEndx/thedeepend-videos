"""Heights and paint for the 3D map: data/height.npy, data/color.png, data/water.png, data/masks.png (floods), data/meta.json
World units: X = longitude, Y = Mercator degrees, Z = height (ball radius = 1)."""
import json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
H=np.load('data/dem.npy'); z,x0,y0,W_,H_=np.load('data/dem_meta.npy'); N=2**z
px=360/(N*256)
X0=x0/N*360-180; Y0=180*(1-2*y0/N)      # world position of the top-left pixel
my=lambda lat: math.degrees(math.asinh(math.tan(math.radians(lat))))
P=lambda lon,Y:((lon-X0)/px,(Y0-Y)/px)   # world -> pixel
hh,ww=H.shape
# ---- countries
w=json.load(open('/home/user/remotion-videos/node_modules/world-atlas/countries-50m.json'))
sx,sy=w['transform']['scale']; tx,ty=w['transform']['translate']
arcs=[]
for a in w['arcs']:
    a=np.cumsum(np.array(a),0)*[sx,sy]+[tx,ty]; arcs.append(a)
def ring(r):
    out=[]
    for i in r:
        p=arcs[i] if i>=0 else arcs[~i][::-1]
        out.append(p if not out else p[1:])
    return np.concatenate(out)
ids=Image.new('I;16',(ww,hh),0); dr=ImageDraw.Draw(ids)
names={}
for g in w['objects']['countries']['geometries']:
    i=int(g.get('id') or 900+len(names)); names[i]=g['properties']['name']
    polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']] if g['type']=='Polygon' else []
    for p in polys:
        for k,r in enumerate(p):
            c=ring(r)
            if c[:,0].max()<X0-1 or c[:,0].min()>X0+ww*px+1 or c[:,1].max()<14 or c[:,1].min()>52: continue
            la=np.clip(c[:,1],-85,85); Y=np.degrees(np.arcsinh(np.tan(np.radians(la))))
            q=list(zip((c[:,0]-X0)/px,(Y0-Y)/px))
            if len(q)>2: dr.polygon(q,fill=i if k==0 else 0)
ID=np.array(ids).astype(np.int32)
land=H>0.5
# solid ground under the two stages (a gulf would run right through them)
_y,_x=np.mgrid[0:hh,0:ww]; _X=X0+_x*px; _Y=Y0-_y*px; _a=math.radians(71.4); _u=(_X-22.45)*math.cos(_a)+(_Y-43.0)*math.sin(_a); _v=-(_X-22.45)*math.sin(_a)+(_Y-43.0)*math.cos(_a)
_w=0.10*np.sin(_X*9+_Y*5)+0.07*np.sin(_X*17-_Y*13)
FG=((_u/2.35)**2+(_v/1.75)**2)<1+_w; FE=np.hypot(_X-34.5,_Y-28.35)<1.25+_w
H=np.where((FG|FE)&~land,40.0,H); FG&=~land; FE&=~land; land=H>0.5
# every land pixel gets the nearest country (coast lines of the two sources differ a little)
ind=nd.distance_transform_edt(ID==0,return_distances=False,return_indices=True)
ID=ID[ind[0],ind[1]]
ID[FG]=300; ID[FE]=818
PERSIA=[364,368,760,422,400,376,275,792,196,414,31,51,4,795,860,268,512,784,634,48]
persia_extra=[i for i,n in names.items() if n in('N. Cyprus','Dhekelia','Akrotiri','Cyprus U.N. Buffer Zone')]
G=np.zeros_like(ID); 
for i in np.unique(ID): G[ID==i]=364 if i in PERSIA+persia_extra else i
col={818:'#e6b356',300:'#7fb4ea',364:'#a02a3c',434:'#cfa766',729:'#d6aa66',682:'#cfa266',100:'#7da356',8:'#b06a55',807:'#c9964a',688:'#7488ad',642:'#b9a14c',380:'#5da367',499:'#8a78a8',70:'#6d9c8a',191:'#a7885a',804:'#8aa9c4',643:'#8b9a80',498:'#a3a05c',348:'#a8725c',887:'#b98a55',148:'#b58e5a',788:'#b9814f',232:'#9c7a52',470:'#8a78a8'}
rgb=lambda h:np.array([int(h[k:k+2],16) for k in(1,3,5)],np.float32)
extra=['#8f9a62','#a98a5a','#7f8fa6','#9a7a62']
C=np.zeros((hh,ww,3),np.float32)
for i in np.unique(G): C[G==i]=rgb(col.get(int(i),extra[int(i)%4]))
rng=np.random.default_rng(3)
def noise(s): 
    k=nd.zoom(rng.standard_normal((int(hh/s)+3,int(ww/s)+3)).astype(np.float32),s,order=3)[:hh,:ww]; return k/k.std()
n1,n2,n3=noise(12),noise(40),noise(110)
C*= (1+0.045*n1+0.05*n2+0.05*n3)[...,None]
# rocky slopes a little darker and greyer, high mountains with snow
hs=nd.gaussian_filter(np.maximum(H,0),2); slope=np.hypot(nd.sobel(hs,0),nd.sobel(hs,1))/8
k=np.clip((slope-28)/110,0,1)[...,None]
C=C*(1-0.34*k)+np.array([92,84,80],np.float32)*0.34*k*0.9
snow=np.clip((hs+130*n1+160*n2-2250)/500,0,1)[...,None]
C=C*(1-0.9*snow)+np.array([240,244,250],np.float32)*0.9*snow
# the Nile: river, delta and a green valley
nile=[(32.9,22.0),(32.9,24.1),(32.9,25.0),(32.65,25.7),(32.75,26.15),(32.0,26.2),(31.75,26.6),(31.2,27.2),(30.8,27.9),(30.8,28.6),(31.15,29.2),(31.22,29.9),(31.1,30.15)]
m=Image.new('L',(ww,hh),0); d=ImageDraw.Draw(m); pts=[P(a,my(b)) for a,b in nile]
br=[[(31.1,30.15),(30.7,30.7),(30.4,31.4)],[(31.1,30.15),(31.4,30.8),(31.8,31.45)]]
d.line(pts,fill=255,width=7,joint='curve')
for b in br: d.line([P(a,my(c)) for a,c in b],fill=255,width=5,joint='curve')
riv=nd.gaussian_filter(np.array(m).astype(np.float32)/255,1.6)
v=Image.new('L',(ww,hh),0); d=ImageDraw.Draw(v); d.line(pts,fill=255,width=44,joint='curve'); d.polygon([P(31.1,my(29.95)),P(29.9,my(31.2)),P(30.6,my(31.6)),P(31.6,my(31.6)),P(32.3,my(31.2))],fill=255)
green=np.clip(nd.gaussian_filter(np.array(v).astype(np.float32)/255,7)*1.25+0.10*n1*nd.gaussian_filter(np.array(v).astype(np.float32)/255,12),0,1)*land
EG=(G==818)
gk=(green*0.8*EG)[...,None]; C=C*(1-gk)+np.array([98,142,58],np.float32)*gk
rk=(np.clip(riv*1.4,0,1)*EG)[...,None]; C=C*(1-rk)+np.array([44,128,160],np.float32)*rk
# Greece: olive hills under the blue
gr=(G==300); gk=(gr*np.clip(0.22+0.16*n2+0.1*n1,0,0.5))[...,None]; C=C*(1-gk)+np.array([96,140,92],np.float32)*gk
wh=(gr*np.clip(0.30+0.20*n3+0.16*n2,0,0.62))[...,None]; C=C*(1-wh)+np.array([236,240,246],np.float32)*wh
# borders: a thin dark groove
b=np.zeros((hh,ww),bool)
for ax in(0,1):
    df=np.diff(G,axis=ax)!=0
    if ax==0: b[:-1]|=df
    else: b[:,:-1]|=df
b&=land
bd=nd.distance_transform_edt(~b); groove=np.exp(-(bd/2.4)**2)
C*= (1-0.55*groove*land)[...,None]
# beach
dl=nd.distance_transform_edt(land); be=np.exp(-dl/5.0)*land; C=C*(1-0.75*be[...,None])+np.array([236,212,164],np.float32)*0.75*be[...,None]
Image.fromarray(np.clip(C,0,255).astype(np.uint8)).resize((ww//1,hh//1)).save('data/color.png')
# ---- water: turquoise shallows, deep blue
ds=nd.distance_transform_edt(~land); 
deep=np.clip(-nd.gaussian_filter(H,6)/2200,0,1)**0.6
wa=np.array([16,74,120],np.float32)*(1-deep[...,None])+np.array([8,34,84],np.float32)*deep[...,None]
near=np.exp(-ds/16)[...,None]; mid=np.exp(-ds/50)[...,None]
wa=wa*(1-0.55*mid)+np.array([24,128,160],np.float32)*0.55*mid
wa=wa*(1-0.8*near)+np.array([84,206,204],np.float32)*0.8*near
Image.fromarray(np.clip(wa,0,255).astype(np.uint8)).resize((ww//2,hh//2),Image.LANCZOS).save('data/water.png')
# ---- floods: distance from where the winner comes in, 0.03..1 inside the country, 0 outside
yy,xx=np.mgrid[0:hh,0:ww]; WX=X0+xx*px; WY=Y0-yy*px
def field(cid,ox,oy,wob=0.05):
    q=(G==cid)&land; d=np.hypot(WX-ox,WY-oy); d=d+wob*8*(0.35*n1+0.6*n2)
    d=(d-d[q].min())/(d[q].max()-d[q].min()); return np.where(q,0.04+0.96*d,0)
M=np.stack([field(818,32.6,my(30.2)),field(300,22.6,my(39.4)),field(300,23.9,my(37.8))],-1)
Image.fromarray((M*255).astype(np.uint8)).save('data/masks.png')
# ---- heights
km=np.maximum(nd.gaussian_filter(H,1.2),0)/1000
Z=0.27*km**0.82
Z+= land*0.045*np.clip(dl/5,0,1)                       # the land stands a little above the water
Z+= land*np.clip(slope/160,0,1)*0.03*n1*np.clip(dl/8,0,1)
Z-= 0.035*groove*land*np.clip(dl/6,0,1)
Z-= 0.05*np.clip(riv*1.3,0,1)*EG
_g=np.clip((3.3-np.hypot(_X-22.45,_Y-43.0))/1.2,0,1)*land; Z=Z*(1-_g)+(0.045+0.55*nd.gaussian_filter(Z,14))*_g
Z=np.where(land,Z,-0.03-0.12*np.clip(ds/14,0,1))
flat=[(31.0,my(27.13),3.2,4.4,0.075),(21.9,my(38.75),1.35,2.1,0.13),(22.6,my(40.35),1.35,2.2,0.13)]
json.dump({'px':px,'X0':X0,'Y0':Y0,'w':ww,'h':hh,'flat':flat},open('data/meta.json','w'))
for fxx,fy,r0,r1,h in flat:
    d=np.hypot(WX-fxx,WY-fy); k=np.clip((r1-d)/(r1-r0),0,1); k=k*k*(3-2*k); Z=np.where(land,Z*(1-k)+h*k,Z)
Z-= 0.045*np.clip(riv*1.3,0,1)*EG
np.save('data/height.npy',Z.astype(np.float32))
print(names.get(818),Z.max(), X0,Y0,px)
Image.fromarray(np.clip(C,0,255).astype(np.uint8)).resize((1344,960),Image.LANCZOS).save('data/prev.jpg')
