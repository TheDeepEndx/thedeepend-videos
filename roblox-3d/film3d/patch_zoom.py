"""python patch_zoom.py outdir scale samples frames [threads]: the camera rises over the map at six moments so we see WHERE the scene is.
Reads final.blend, leaves everything else as it is; at both ends of a zoom the picture is exactly the old one, so only these frames are redrawn."""
import bpy, sys, os, math, numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R3
sys.path.insert(0,'/home/user/film'); from lib import bake, _bag, NT
out,scale,spp,fr=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath='/home/user/film/final.blend'); sc=bpy.context.scene; r=sc.render; N=sc.frame_end+1; FPS=30; T=np.arange(N)/FPS
def view(t,at,dist,pitch,head,fov):
    """look at a map point from dist away, pitch degrees down, facing head (0 = north, 90 = west)"""
    p,h=math.radians(pitch),math.radians(head); d=np.array([-math.sin(h)*math.cos(p),math.cos(h)*math.cos(p),-math.sin(p)]); return (t,*at,*d,math.log(dist),fov)
# rise from .. up at .. leaves at .. back down at, the high views in between, which outline lights up
ZOOMS=[
 (5.15,6.15,6.35,7.30,[view(6.1,(30.4,29.6,0),13.5,57,-4,44)],'E'),
 (9.10,10.30,12.75,13.85,[view(10.2,(30.4,29.0,0),14.5,58,-3,44),view(10.9,(30.6,29.6,0),15.2,58,0,44),view(11.55,(31.4,33.0,0),20.5,60,0,45),view(12.2,(30.4,36.4,0),23.5,61,4,46),view(12.85,(28.5,40.4,0),19.0,58,24,46)],'EG'),
 (26.32,27.25,27.80,28.80,[view(27.2,(23.6,41.3,0),15.0,60,58,46),view(27.9,(23.7,40.6,0),12.5,58,66,46)],'G'),
 (30.40,31.25,31.50,32.15,[view(31.2,(24.25,39.5,0),7.6,52,88,47),view(31.6,(24.15,39.4,0),7.0,51,89,47)],''),
 (36.75,37.75,38.70,39.70,[view(37.7,(27.6,36.4,0),21.0,60,30,45),view(38.3,(28.8,33.4,0),19.0,60,8,45),view(38.9,(30.4,29.2,0),14.5,57,0,44)],'E'),
 (44.05,44.80,44.95,45.75,[view(44.8,(30.6,29.4,0),13.0,56,2,44)],'E')]
sm=lambda u:(lambda u:u*u*u*(u*(6*u-15)+10))(np.clip(u,0,1))
co=sc.camera; cd=co.data; ev=lambda idb,path,i=0: np.array([next(f for f in _bag(idb).fcurves if f.data_path==path and f.array_index==i).evaluate(k) for k in range(N)])
eye=np.stack([ev(co,'location',i) for i in range(3)],1); q=np.stack([ev(co,'rotation_quaternion',i) for i in range(4)],1); Ro=R3.from_quat(q[:,[1,2,3,0]]); fd=ev(cd,'dof.focus_distance'); fs=ev(cd,'dof.aperture_fstop'); fov=np.degrees(2*np.arctan(18/ev(cd,'lens')))
d0=-Ro.as_matrix()[:,:,2]; tgt=eye+d0*fd[:,None]
def look(d):
    d=d/np.linalg.norm(d,axis=1)[:,None]; z=-d; x=np.cross(d,[0,0,1.0]); x/=np.linalg.norm(x,axis=1)[:,None]; return R3.from_matrix(np.stack([x,np.cross(z,x),z],-1))
tilt=look(d0).inv()*Ro; W=np.zeros(N); HE=np.zeros(N); HG=np.zeros(N); E2,D2,L2,F2=tgt.copy(),d0.copy(),np.log(fd),fov.copy()
for a,b,c,e,V,hl in ZOOMS:
    w=sm((T-a)/(b-a))*(1-sm((T-c)/(e-c))); m=w>0; V=np.array(V); 
    P=(PchipInterpolator(V[:,0],V[:,1:])(np.clip(T[m],V[0,0],V[-1,0])) if len(V)>1 else np.repeat(V[:1,1:],m.sum(),0)); k=w[m][:,None]
    # the aim moves over first, the height follows: a crane shot, not a jump
    E2[m]=tgt[m]*(1-k)+P[:,:3]*k; D2[m]=d0[m]*(1-k)+P[:,3:6]*k; L2[m]=np.log(fd[m])*(1-w[m])+P[:,6]*w[m]; F2[m]=fov[m]*(1-w[m])+P[:,7]*w[m]; W=np.maximum(W,w)
    if 'E' in hl: HE=np.maximum(HE,sm(w*1.5-.5))
    if 'G' in hl: HG=np.maximum(HG,sm(w*1.5-.5))
HE*=np.interp(T,[11.2,11.9,12.6,13.2],[1,1,.35,0])*(T<20)+(T>=20); HG*=np.interp(T,[10.9,11.6],[0,1])*(T<20)+(T>=20)
D2/=np.linalg.norm(D2,axis=1)[:,None]; dist=np.exp(L2); eye2=E2-D2*dist[:,None]; q2=(look(D2)*tilt).as_quat()[:,[3,0,1,2]]
for i in range(1,N):
    if np.dot(q2[i],q2[i-1])<0: q2[i]=-q2[i]
still=W==0; eye2[still]=eye[still]; 
def rebake(idb,path,arr):
    b=_bag(idb)
    for f in [f for f in b.fcurves if f.data_path==path]: b.fcurves.remove(f)
    bake(idb,path,arr)
rebake(co,'location',eye2); rebake(co,'rotation_quaternion',q2); rebake(cd,'lens',18/np.tan(np.radians(F2)/2)); rebake(cd,'dof.focus_distance',dist); rebake(cd,'dof.aperture_fstop',np.exp(np.log(fs)*(1-np.minimum(1,W*2))+np.log(64)*np.minimum(1,W*2)))
# clear air when we are high up
n=0
for m in bpy.data.materials:
    if not m.node_tree or 'hazek' not in m.node_tree.nodes: continue
    for name,goal in(('haze0',12.0),('hazek',-.012)):
        p=f'nodes["{name}"].outputs[0].default_value'
        try: v=ev(m.node_tree,p)
        except StopIteration: v=np.full(N,m.node_tree.nodes[name].outputs[0].default_value)
        rebake(m.node_tree,p,v*(1-W)+goal*W); n+=1
# clouds that stand between the high camera and the story get out of the way
half=np.tan(np.radians(F2)/2); Rm=R3.from_quat(q2[:,[1,2,3,0]]).as_matrix()
def shot(p,k): v=Rm[k].T@(np.asarray(p,float)-eye2[k]); return np.array([v[0]/(-v[2])/half[k],v[1]/(-v[2])/half[k]]),-v[2]
def spot(o,k): return np.array([ev1(o,'location',i,k) for i in range(3)])
def ev1(o,path,i,k):
    f=next((f for f in _bag(o).fcurves if f.data_path==path and f.array_index==i),None) if o.animation_data else None
    return f.evaluate(k) if f else getattr(o,path)[i]
ROOT=[bpy.data.objects[n_] for n_ in('egypt','persia','greece')]; gone=0
KEEP=[(30.6,29.6,0),(22.9,42.6,0),(24.0,39.3,0)]
for o in [o for o in bpy.data.objects if o.data is not None and o.data.name.startswith('cloud') and o.location.z>-50]:
    s0=np.array(o.scale); f_=np.ones(N); 
    for a,b,c,e,V,hl in ZOOMS:
        k0,k1=int(a*FPS)+1,int(e*FPS); hit=False
        for k in range(k0,k1,3):
            if W[k]<.12: continue
            p,z=shot(spot(o,k),k)
            if z<=0 or abs(p[0])>1.4 or abs(p[1])>2.2: continue
            if z<9: hit=True                                   # right in front of the lens
            for q_ in KEEP+[spot(r_,k) for r_ in ROOT]:
                pq,zq=shot(q_,k)
                if zq>z-1 and np.hypot(*(p-pq))<.30+1.5*s0[0]/z/half[k]: hit=True
        if hit: m=slice(k0,k1); f_[m]=np.minimum(f_[m],1-sm(W[m]*2.2)); gone+=1
    if (f_<1).any(): rebake(o,'scale',np.maximum(.0001,f_)[:,None]*s0[None])
print('clouds moved away',gone)
# the outline of the country lights up
lm=bpy.data.materials['land']; t=NT(lm.node_tree); b=next(x for x in t.n if x.type=='BSDF_PRINCIPLED'); old=b.inputs['Emission Color'].links[0].from_socket; uv=next(x for x in t.n if x.type=='TEX_IMAGE').inputs[0].links[0].from_socket
s=t.new('ShaderNodeSeparateColor'); t.link(t.image('/home/user/film/data/edges.tga',uv,noncolor=True),s.inputs[0])
for ch,(name,arr,colr) in enumerate((('hlE',HE,(1.0,.80,.25,1)),('hlG',HG,(.45,.80,1.0,1)))):
    v=t.new('ShaderNodeValue'); v.name=name; bake(lm.node_tree,f'nodes["{name}"].outputs[0].default_value',arr*.9,0); old=t.mix(t.math('MULTIPLY',s.outputs[ch],v.outputs[0]),old,colr,'ADD')
t.link(old,b.inputs['Emission Color'])
# the fine spray of the water patch
src=open('/home/user/film/patch_water.py').read(); exec(src[src.index('import bpy').__add__(0):src.index('out,scale')]); exec(src[src.index('for o in bpy.data.objects:'):src.index("print('spray drops'")])
if os.path.exists('/home/user/film/patch_zoom_extra.py'): exec(open('/home/user/film/patch_zoom_extra.py').read())
RANGES=[(math.floor(a*FPS)+1,math.ceil(e*FPS)-1) for a,_,_,e,_,_ in ZOOMS]
if fr=='ranges': print('RANGES',RANGES,sum(b-a+1 for a,b in RANGES)); sys.exit()
r.resolution_percentage=round(scale*100); sc.cycles.samples=spp; r.image_settings.quality=97; r.threads_mode='FIXED'; r.threads=int(sys.argv[5]) if len(sys.argv)>5 else 1
SKY=[o for o in bpy.data.objects if o.data is not None and o.data.name.startswith('cloud')]; F=[]
for p in fr.split(','):
    if '-' in p: a,b=map(int,p.split('-')); F+=range(a,b+1)
    elif p: F.append(int(p))
for f in F:
    p=f'{out}/{f:05d}.jpg'
    if os.path.exists(p): continue
    sc.frame_set(f); r.filepath=p[:-4]+'.part.jpg'; bpy.ops.render.render(write_still=True); os.rename(p[:-4]+'.part.jpg',p)
