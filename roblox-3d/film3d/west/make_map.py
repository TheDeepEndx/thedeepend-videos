"""Heights and paint for the 3D map of the American West and Mexico in 1846: data/height.npy, color.png, water.png, masks.png, masks2.png (floods), meta.json
World units: X = longitude, Y = Mercator degrees, Z = height (ball radius = 1)."""
import json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
H=np.load('data/dem.npy'); z,x0,y0,W_,H_=np.load('data/dem_meta.npy'); N=2**z
px=360/(N*256); X0=x0/N*360-180; Y0=180*(1-2*y0/N)
my=lambda lat: math.degrees(math.asinh(math.tan(math.radians(lat))))
P=lambda lon,Y:((lon-X0)/px,(Y0-Y)/px)
hh,ww=H.shape
def load(path):
    w=json.load(open(path)); sx,sy=w['transform']['scale']; tx,ty=w['transform']['translate']
    return w,[np.cumsum(np.array(a),0)*[sx,sy]+[tx,ty] for a in w['arcs']]
def ring(arcs,r):
    out=[]
    for i in r:
        p=arcs[i] if i>=0 else arcs[~i][::-1]; out.append(p if not out else p[1:])
    return np.concatenate(out)
def raster(path,key,idf):
    w,arcs=load(path); im=Image.new('I;16',(ww,hh),0); dr=ImageDraw.Draw(im); names={}
    for g in w['objects'][key]['geometries']:
        i=idf(g); names[i]=g['properties']['name']; polys=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']] if g['type']=='Polygon' else []
        for p in polys:
            for k,r in enumerate(p):
                c=ring(arcs,r)
                if c[:,0].max()<X0-1 or c[:,0].min()>X0+ww*px+1 or c[:,1].max()<8 or c[:,1].min()>54: continue
                Y=np.degrees(np.arcsinh(np.tan(np.radians(np.clip(c[:,1],-85,85))))); q=list(zip((c[:,0]-X0)/px,(Y0-Y)/px))
                if len(q)>2: dr.polygon(q,fill=i if k==0 else 0)
    return np.array(im).astype(np.int32),names
cnt=[0]
def cid(g): cnt[0]+=1; return int(g.get('id') or 2000+cnt[0])
ID,_=raster('/home/user/remotion-videos/node_modules/world-atlas/countries-50m.json','countries',cid)
ST,stn=raster('data/us-states.json','states',lambda g:int(g['id']))
land=H>0.5; land&=~((ID==0)&(H<3))
# the Salton basin and Death Valley lie below the sea, but they are land
low=(ID>0)&(H<=0.5); lab,n=nd.label(low); 
if n:
    sz=nd.sum(low,lab,range(1,n+1)); 
    for i in np.flatnonzero(sz>400): 
        m=lab==i+1
        if not (nd.binary_dilation(m,iterations=3)&(ID==0)).any(): H[m]=20; land|=m
ind=nd.distance_transform_edt(ID==0,return_distances=False,return_indices=True); ID=ID[ind[0],ind[1]]
us=ID==840; ind=nd.distance_transform_edt((ST==0),return_distances=False,return_indices=True); ST=np.where(us,ST[ind[0],ind[1]],0)
_y,_x=np.mgrid[0:hh,0:ww]; WX=X0+_x*px; WY=Y0-_y*px
# ---- 1846: 1 America, 2 Texas, 3 northern Mexico with New Mexico, 4 California, 5 the rest of Mexico, 6 others
G=np.full((hh,ww),6,np.int32); G[us]=1; G[ST==48]=2; G[np.isin(ST,[35,4])]=3; G[np.isin(ST,[6,32,49])]=4
mex=ID==484; wob=0.35*np.sin(WX*2.1)+0.2*np.sin(WX*5.3+1)
line=np.interp(WX,[-109.5,-107,-104,-101,-97],[my(26.6),my(26.0),my(24.8),my(24.4),my(22.6)])+wob
G[mex]=5; G[mex&(WY>line)&(WX>-109.0+0.3*np.sin(WY*3))]=3; G[(ST==8)&(WX<-106.3+.3*np.sin(WY*3))]=4   # western Colorado went with the Mexican north
col={1:'#6f93c2',2:'#dcae62',3:'#93b45c',4:'#9fb358',5:'#6aa84f',6:'#9a9a78'}
rgb=lambda h:np.array([int(h[k:k+2],16) for k in(1,3,5)],np.float32)
C=np.zeros((hh,ww,3),np.float32)
for i in col: C[G==i]=rgb(col[i])
rng=np.random.default_rng(5)
def noise(s): k=nd.zoom(rng.standard_normal((int(hh/s)+3,int(ww/s)+3)).astype(np.float32),s,order=3)[:hh,:ww]; return k/k.std()
n1,n2,n3=noise(12),noise(40),noise(110)
C*= (1+0.045*n1+0.05*n2+0.05*n3)[...,None]
# desert sand shows through in the dry lands, forest green in the wet ones
lat=np.degrees(np.arctan(np.sinh(np.radians(WY)))); dry=np.clip(1-np.abs(WX+109)/13,0,1)*np.clip(1-np.abs(lat-31)/9,0,1)
k=np.clip(dry*1.1*(0.55+0.28*n2+0.16*n1),0,0.62)[...,None]*np.isin(G,[2,3,4,5])[...,None]; C=C*(1-k)+np.array([222,170,104],np.float32)*k
wet=np.clip((WX+99)/8,0,1)*np.clip((lat-29)/6,0,1)+np.clip((21-lat)/3,0,1)*np.clip((WX+104)/6,0,1)*.7; k=np.clip(wet*(0.35+0.22*n2+0.12*n1),0,0.6)[...,None]; C=C*(1-k)+np.array([78,128,72],np.float32)*k
hs=nd.gaussian_filter(np.maximum(H,0),2); slope=np.hypot(nd.sobel(hs,0),nd.sobel(hs,1))/8
k=np.clip((slope-30)/110,0,1)[...,None]; red=np.clip(dry*1.6,0,1)[...,None]; rock=np.array([96,88,82],np.float32)*(1-red)+np.array([168,92,58],np.float32)*red
C=C*(1-0.42*k)+rock*0.42*k
snow=np.clip((hs+130*n1+160*n2-(3050+60*np.clip(36-lat,0,16)))/420,0,1)[...,None]; C=C*(1-0.9*snow)+np.array([240,244,250],np.float32)*0.9*snow
# ---- rivers: the Rio Grande is the border, the Nueces the "right" river
def polyr(pts,w):
    m=Image.new('L',(ww,hh),0); ImageDraw.Draw(m).line([P(a,my(b)) for a,b in pts],fill=255,width=w,joint='curve'); return np.array(m)>0
bt=(nd.binary_dilation(G==2,iterations=2)&nd.binary_dilation(mex&land,iterations=2))
SA=(-100.70,my(29.02))
dA=np.hypot(WX-SA[0],WY-SA[1]); d=nd.distance_transform_edt(~bt)*px+0.018*n1*np.clip(dA/2,0,1); wd=0.075+0.085*np.clip((3.6-dA)/2.2,0,1); riv=np.clip((wd-d)/0.05+0.5,0,1)
up=nd.gaussian_filter(polyr([(-106.5,31.8),(-107.2,33.2),(-106.9,34.6),(-106.0,36.2),(-105.7,37.4)],9).astype(np.float32),1.6)
nu=nd.gaussian_filter(polyr([(-98.7,31.0),(-97.75,30.2),(-97.35,29.4),(-97.0,28.75),(-96.6,28.3)],22).astype(np.float32),2)
co=nd.gaussian_filter(polyr([(-114.7,32.5),(-114.4,34.2),(-114.6,35.8),(-113.0,36.2),(-111.6,36.8),(-110.4,37.6),(-109.4,38.6)],8).astype(np.float32),1.6)
RV=np.maximum.reduce([riv,up*.9,nu,co*.9])*land
dr=nd.distance_transform_edt(RV<0.4)*px; bank=np.exp(-(dr/0.17)**2)*land*np.isin(G,[2,3,5]); k=np.clip(bank*(0.75+0.2*n1),0,0.85)[...,None]; C=C*(1-k)+np.array([104,146,66],np.float32)*k
k=np.clip(RV*1.3,0,1)[...,None]; C=C*(1-k)+np.array([46,120,140],np.float32)*k
b=np.zeros((hh,ww),bool); G2=np.where(G==3,5,np.where((G==4),5,G))      # before the war all of it is one Mexico: only outer borders are drawn
for ax in(0,1):
    df=np.diff(G2,axis=ax)!=0
    if ax==0: b[:-1]|=df
    else: b[:,:-1]|=df
b&=land&(RV<.2); bd=nd.distance_transform_edt(~b); groove=np.exp(-(bd/2.4)**2); C*=(1-0.55*groove*land)[...,None]
dl=nd.distance_transform_edt(land); be=np.exp(-dl/5.0)*land; C=C*(1-0.75*be[...,None])+np.array([238,216,170],np.float32)*0.75*be[...,None]
Image.fromarray(np.clip(C,0,255).astype(np.uint8)).save('data/color.png')
ds=nd.distance_transform_edt(~land); deep=np.clip(-nd.gaussian_filter(H,6)/2200,0,1)**0.6
wa=np.array([16,74,120],np.float32)*(1-deep[...,None])+np.array([8,34,84],np.float32)*deep[...,None]; near=np.exp(-ds/16)[...,None]; mid=np.exp(-ds/50)[...,None]
wa=wa*(1-0.55*mid)+np.array([24,128,160],np.float32)*0.55*mid; wa=wa*(1-0.8*near)+np.array([84,206,204],np.float32)*0.8*near
kk=np.clip(nd.gaussian_filter((RV>.1).astype(np.float32),3)*2,0,1)[...,None]; wa=wa*(1-kk)+np.array([46,140,150],np.float32)*kk
Image.fromarray(np.clip(wa,0,255).astype(np.uint8)).resize((ww//2,hh//2),Image.LANCZOS).save('data/water.png')
# ---- floods: distance from where the winner comes in, 0.04..1 inside the zone, 0 outside
def field(g,ox,oy,wob=0.05):
    q=(G==g)&land; d=np.hypot(WX-ox,WY-oy); d=d+wob*8*(0.35*n1+0.6*n2); d=(d-d[q].min())/(d[q].max()-d[q].min()); return np.where(q,0.04+0.96*d,0)
SC=(-118.6,my(35.2)); SM=(-100.5,my(19.35))
np8=lambda a:(np.clip(a,0,1)*255).astype(np.uint8)
Image.fromarray(np8(np.stack([field(2,SA[0]+1.5,SA[1]),field(3,SA[0]-.6,SA[1]-.2),field(4,SC[0]-.2,SC[1]+1.3)],-1))).save('data/masks.png')
Image.fromarray(np8(np.stack([field(5,SM[0]+.3,SM[1]),field(4,SC[0],SC[1]-1.3),0*WX],-1))).save('data/masks2.png')
# ---- heights
km=np.maximum(nd.gaussian_filter(H,1.2),0)/1000
Z=0.27*km**0.82; Z+=land*0.045*np.clip(dl/5,0,1); Z+=land*np.clip(slope/160,0,1)*0.03*n1*np.clip(dl/8,0,1); Z-=0.035*groove*land*np.clip(dl/6,0,1)
Z=np.where(land,Z,-0.03-0.12*np.clip(ds/14,0,1))
flat=[(*SA,5.0,6.8,0.085),(*SC,3.6,5.2,0.10),(*SM,3.6,5.0,0.10)]
for fxx,fy,r0,r1,h in flat:
    d=np.hypot(WX-fxx,WY-fy); k=np.clip((r1-d)/(r1-r0),0,1); k=k*k*(3-2*k); Z=np.where(land,Z*(1-k)+(h+.004*n1*(1-k))*k,Z)
# river beds: near the stage they reach below the water plane, elsewhere they are a painted groove
nearA=np.clip((6.4-dA)/1.2,0,1); bed=np.clip(RV*1.25,0,1); Z=np.where(land,Z*(1-bed*nearA)+(-0.07)*bed*nearA-0.05*bed*(1-nearA),Z)
json.dump({'px':px,'X0':X0,'Y0':Y0,'w':ww,'h':hh,'flat':flat,'SA':SA,'SC':SC,'SM':SM},open('data/meta.json','w'))
np.save('data/height.npy',Z.astype(np.float32)); print(Z.max(),X0,Y0,px,ww,hh,flat)
sh=np.clip(1+2.2*(np.roll(Z,3,1)-np.roll(Z,-3,1)),.5,1.5)[...,None]; pv=np.where(land[...,None],C*sh,wa)
Image.fromarray(np.clip(pv,0,255).astype(np.uint8)).resize((ww//4,hh//4),Image.LANCZOS).save('data/prev.jpg')
