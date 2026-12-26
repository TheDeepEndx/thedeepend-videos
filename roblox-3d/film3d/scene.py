"""Persia brought cats: the whole film in one Blender scene. python scene.py -> film.blend"""
import sys, json, random
from lib import *
import assets as A
from assets import M, rad
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R3
pi=math.pi
TM=json.load(open('/home/user/remotion-videos/src/countryball/cats-timing.json')); TOTAL=TM['lines'][-1]['end'] if 'end' in TM['lines'][-1] else 51.117
N=round(TOTAL*FPS); T=np.arange(N)/FPS
WORDS=TM['words']; LINES=TM['lines']
LS=[l['start'] for l in LINES]
# ------------------------------------------------ helpers over time
def ss(u): u=np.clip(u,0,1); return u*u*(3-2*u)
def ease(u,k='s'):
    u=np.clip(u,0,1)
    return {'s':ss(u),'l':u,'i':u**2.4,'o':1-(1-u)**2.4,'h':(u>=1)*1.0,'b':1+2.2*(u-1)**3+1.2*(u-1)**2}[k]
def track(keys,kind='s',t=T):
    v=[np.atleast_1d(np.asarray(k[1],float)) for k in keys]; out=np.repeat(v[0][None],len(t),0)
    for i in range(1,len(keys)):
        t0,t1=keys[i-1][0],keys[i][0]; k=keys[i][2] if len(keys[i])>2 else kind; m=t>=t0; u=ease((t[m]-t0)/max(1e-6,t1-t0),k)[:,None]; out[m]=v[i-1]+(v[i]-v[i-1])*u
    return out[:,0] if out.shape[1]==1 else out
def pulse(c,w,t=T): return np.exp(-((t-c)/w)**2)
def ring(t0,amp,k=8,f=21,t=T): d=t-t0; return np.where(d>=0,amp*np.exp(-k*np.maximum(d,0))*np.cos(f*np.maximum(d,0)),0)
# ------------------------------------------------ map
MD=json.load(open('data/meta.json')); HM=np.load('data/height.npy'); px,X0,Y0=MD['px'],MD['X0'],MD['Y0']
def ground(x,y):
    c=(np.asarray(x)-X0)/px; r=(Y0-np.asarray(y))/px; c=np.clip(c,0,MD['w']-2); r=np.clip(r,0,MD['h']-2); ci,ri=c.astype(int),r.astype(int); fc,fr=c-ci,r-ri
    return HM[ri,ci]*(1-fc)*(1-fr)+HM[ri,ci+1]*fc*(1-fr)+HM[ri+1,ci]*(1-fc)*fr+HM[ri+1,ci+1]*fc*fr
class Stage:
    def __init__(s,o,rot,sc,z): s.o=np.array(o,float); s.rot=rot; s.s=sc; s.z=z; s.r=np.array([math.cos(rot),math.sin(rot)]); s.d=np.array([-math.sin(rot),math.cos(rot)])
    def __call__(s,x,y=0,z=0): xy=s.o+s.s*(x*s.r+y*s.d); return np.array([xy[0],xy[1],s.z+s.s*z])
E=Stage((31.0,28.2),0,1.0,.075)
g0,p0=np.array([21.9,42.09]),np.array([22.6,44.17]); G=Stage((g0+p0)/2,math.atan2(*(p0-g0)[::-1]),.72,.13)
S=Stage((23.95,39.2),pi/2,.18,0.0)
_c=X0+px*np.arange(MD['w'])[None]; _r=Y0-px*np.arange(MD['h'])[:,None]; HM[(_c>23.72)&(_c<25.6)&(_r>38.7)&(_r<40.72)&(HM>-.1)]=-.14; HM[(_c>25.5)&(_c<26.45)&(_r>38.3)&(_r<41.0)&(HM>-.1)]=-.14   # clear water for the fleet
def patch(name,x0,x1,y0,y1,step,mat,hole=None):
    c=np.arange(int((x0-X0)/px),int((x1-X0)/px)+1,step); r=np.arange(int((Y0-y1)/px),int((Y0-y0)/px)+1,step); c=c[(c>=0)&(c<MD['w'])]; r=r[(r>=0)&(r<MD['h'])]
    cc,rr=np.meshgrid(c,r); V=np.stack([X0+px*cc,Y0-px*rr,HM[rr,cc]],-1).reshape(-1,3).astype(np.float32); w,h=len(c),len(r); i=np.arange((h-1)*w).reshape(h-1,w)[:,:-1].ravel(); F=np.stack([i,i+w,i+w+1,i+1],1)
    if hole is not None:
        m=np.zeros(len(F),bool); q=V[F].mean(1)
        for (a,b,c_,d) in hole: m|=(q[:,0]>a+.12)&(q[:,0]<b-.12)&(q[:,1]>c_+.12)&(q[:,1]<d-.12)
        F=F[~m]
    deep=(V[F][:,:,2].max(1)<-.12); F=F[~deep]
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(len(F)*4); me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,len(F)*4,4,dtype=np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.materials.append(mat); return link(bpy.data.objects.new(name,me),LAND)
def anim_value(node,arr): bake(node.id_data,node.path_from_id('outputs[0].default_value') if False else f'nodes["{node.name}"].outputs[0].default_value',arr,0)
def nval(t,name,arr): n=t.new('ShaderNodeValue'); n.name=name; anim_value(n,arr); return n.outputs[0]
def ncol(t,name,arr):
    n=t.new('ShaderNodeRGB'); n.name=name; a=np.concatenate([arr,np.ones((len(arr),1))],1); bake(n.id_data,f'nodes["{name}"].outputs[0].default_value',a,0); return n.outputs[0]
CO=lambda *h:[(t_,rgb(c)[:3]) for t_,c in h]
# light and air through the day (Egypt morning, Greek sunset, dawn at sea, Egypt again)
TA=dict(eg=0,lv=11.4,gr=13.6,gr2=26.4,sa=27.6,sa2=36.7,eg2=39.2)
def day(e,g,s,flat=None): return [(0,e),(TA['lv'],e),(TA['gr'],g),(TA['gr2'],g),(TA['sa'],s),(TA['sa2'],s),(TA['eg2'],e)]
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def sdir(st,x,y,z): return unit(np.array([*(x*st.r+y*st.d),z]))
SHADE=track([(0,1),(19.35,1),(20.35,.42),(23.5,.55),(26.2,.65),(27.4,1)])
SUNV=track(day(sdir(E,.16,-.80,.62),sdir(G,.10,1,.16),sdir(S,-.75,-.45,.42))); SUNV/=np.linalg.norm(SUNV,axis=1)[:,None]
HOR=track([(a,rgb(b)[:3]) for a,b in day('#cfeaff','#ff9a4e','#ffd9b4')]); ZEN=track([(a,rgb(b)[:3]) for a,b in day('#1f86f2','#5a52b4','#2f95e6')]); HAZ=track([(a,rgb(b)[:3]) for a,b in day('#b9d8f2','#ff9f66','#cfd8e8')])
def haze(t,shader,out,k):
    cd=t.new('ShaderNodeCameraData'); f=t.math('SUBTRACT',1.0,t.math('EXPONENT',t.math('MULTIPLY',t.math('MAXIMUM',t.math('SUBTRACT',cd.outputs['View Distance'],nval(t,'haze0',H0)),0.0),nval(t,'hazek',-k))),clamp=True)
    e=t.new('ShaderNodeEmission'); t.link(ncol(t,'hazec',HAZ*SHADE[:,None]**.7),e.inputs[0]); lp=t.new('ShaderNodeLightPath'); f=t.math('MULTIPLY',t.math('MULTIPLY',f,.92),lp.outputs[0]); m=t.new('ShaderNodeMixShader'); t.link(f,m.inputs[0]); t.link(shader,m.inputs[1]); t.link(e.outputs[0],m.inputs[2]); t.link(m.outputs[0],out.inputs[0])
HK=track(day(.030,.055,.10)); H0=track(day(6.0,5.0,2.2))
C={}
def cl(a): return LINES[a]['start']
D={d.get('id',str(i)):d for i,d in enumerate(TM['duels'])} if isinstance(TM['duels'],list) else TM['duels']
CLASH=dict(egypt=[7.504,7.968,8.432,8.911],greece=[23.917,24.157,24.391,24.860,25.324,25.793,26.267],sea=[34.698,34.938,35.172,35.641,36.579],cats=[42.676,43.14,43.604],end=[47.834,48.303,48.777,49.012,49.246,49.710])
Q=lambda c:round(c*FPS)/FPS
CLASH={k:[Q(c) for c in v] for k,v in CLASH.items()}
FLOOD=dict(R1=track([(0,0),(CLASH['egypt'][-1]+.03,0),(CLASH['egypt'][-1]+1.35,1.12,'l')]),R2=track([(0,0),(CLASH['cats'][-1]+.03,0),(CLASH['cats'][-1]+1.2,1.12,'l')]),
           G1=track([(0,0),(CLASH['greece'][-1]+.03,0),(CLASH['greece'][-1]+1.0,1.12,'l')]),G2=track([(0,0),(CLASH['sea'][-1]+.03,0),(CLASH['sea'][-1]+.9,1.12,'l')]))
def land_material():
    m,t,out=material('land'); g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); w,h=MD['w']*px,MD['h']*px
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],1/w,-X0/w),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[1],1/h,-(Y0-h)/h),uv.inputs[1])
    c=t.image('/home/user/film/data/color.tga',uv.outputs[0],interp='Cubic'); mk=t.new('ShaderNodeSeparateColor'); t.link(t.image('/home/user/film/data/masks.tga',uv.outputs[0],noncolor=True),mk.inputs[0])
    # fine grain close to the camera
    n1=t.noise(g,9,5,.6); n2=t.noise(g,46,3,.6); c=t.mix(1.0,c,t.ramp(t.math('ADD',t.math('MULTIPLY',n1,.6),t.math('MULTIPLY',n2,.4)),[(.30,(.74,.74,.74,1)),(.62,(1.14,1.14,1.14,1))]),'MULTIPLY')
    crim=t.mix(1.0,t.mix(.55,c,(.34,.34,.34,1)),(1.25,.115,.17,1),'MULTIPLY'); wob=t.math('MULTIPLY',t.math('SUBTRACT',n1,.5),.16); glow=None; k=None
    def front(mask,name,arr):
        f=nval(t,name,arr); x=t.math('ADD',mask,wob); inside=t.math('GREATER_THAN',mask,.02); d=t.math('SUBTRACT',f,x); on=t.math('MULTIPLY',t.math('SMOOTHSTEP' if False else 'GREATER_THAN',d,0.0),inside); on=t.math('MULTIPLY',on,t.math('GREATER_THAN',f,.001))
        e=t.math('MULTIPLY',t.math('EXPONENT',t.math('MULTIPLY',t.math('ABSOLUTE',d),-42.0)),inside); e=t.math('MULTIPLY',e,t.math('MULTIPLY',t.math('GREATER_THAN',f,.001),t.math('LESS_THAN',f,1.11))); return on,e
    col=c; em=[]
    for ch,(a,b) in zip((0,1),(('R1','R2'),('G1','G2'))):
        o1,e1=front(mk.outputs[ch],a,FLOOD[a]); o2,e2=front(mk.outputs[ch],b,FLOOD[b]); col=t.mix(t.math('MULTIPLY',o1,t.math('SUBTRACT',1.0,o2)),col,crim); em+=[(e1,(1,.25,.12,1)),(e2,(1,.72,.2,1) if ch==0 else (.35,.7,1,1))]
    b=principled(t,Base_Color=col,Roughness=.88,Specular_IOR_Level=.25); 
    rip=t.new('ShaderNodeTexWave'); t.link(g,rip.inputs[0]); rip.inputs['Scale'].default_value=2.3; rip.inputs['Distortion'].default_value=7; rip.inputs['Detail'].default_value=2; rip.bands_direction='DIAGONAL'
    hh=t.math('ADD',t.math('MULTIPLY',n1,.5),t.math('ADD',t.math('MULTIPLY',n2,.28),t.math('MULTIPLY',rip.outputs[1],.10))); t.link(t.bump(hh,.55,.10),b.inputs['Normal'])
    ec=(0,0,0,1)
    for e,cc in em: ec=t.mix(e,ec,cc,'ADD')
    t.put(b.inputs['Emission Color'],ec); b.inputs['Emission Strength'].default_value=2.4
    haze(t,b.outputs[0],out,HK); return m
def water_material():
    m,t,out=material('water'); g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); w,h=MD['w']*px,MD['h']*px
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],1/w,-X0/w),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[1],1/h,-(Y0-h)/h),uv.inputs[1]); c=t.image('/home/user/film/data/water.tga',uv.outputs[0])
    ph=nval(t,'wt',T*.9); sc=nval(t,'wsc',track(day(3.2,4.5,13))); a=t.noise(g,sc,4,.55,w=ph); b2=t.noise(g,t.math('MULTIPLY',sc,3.7),3,.55,w=t.math('MULTIPLY',ph,1.6)); hh=t.math('ADD',a,t.math('MULTIPLY',b2,.32))
    cap=t.ramp(hh,[(.80,(0,0,0,1)),(.90,(1,1,1,1))]); c=t.mix(t.math('MULTIPLY',cap,.55),c,(.9,.97,1,1)); b=principled(t,Base_Color=c,Roughness=.12,Specular_IOR_Level=.6,Coat_Weight=.4); t.link(t.bump(hh,.42,.10),b.inputs['Normal']); haze(t,b.outputs[0],out,HK); return m
def sky():
    w=bpy.data.worlds.new('sky'); bpy.context.scene.world=w
    if not w.node_tree: w.use_nodes=True
    w.node_tree.nodes.clear(); t=NT(w.node_tree); out=t.new('ShaderNodeOutputWorld'); g=t.new('ShaderNodeTexCoord').outputs['Generated']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); z=t.math('MAXIMUM',s.outputs[2],0.0)
    f=t.math('POWER',z,.55); c=t.mix(f,ncol(t,'hor',HOR),ncol(t,'zen',ZEN)); sv=t.new('ShaderNodeCombineXYZ')
    for i in range(3): t.link(nval(t,f'sun{i}',SUNV[:,i]),sv.inputs[i])
    d=t.math('MAXIMUM',t.vmath('DOT_PRODUCT',g,sv.outputs[0]),0.0); warm=ncol(t,'sunc',SUNC); c=t.mix(t.math('MULTIPLY',t.math('POWER',d,9),.55),c,warm); c=t.mix(t.math('MULTIPLY',t.math('POWER',d,60),.9),c,warm,'ADD')
    disc=t.math('MULTIPLY',t.math('SMOOTH_MIN' if False else 'GREATER_THAN',d,.9965),14.0); em=t.vmath('ADD',c,t.vmath('SCALE',warm,sc=disc)); lp=t.new('ShaderNodeLightPath'); dim=nval(t,'dim',SHADE**.8)
    bg=t.new('ShaderNodeBackground'); t.link(em,bg.inputs[0]); t.link(t.math('MULTIPLY',dim,t.math('ADD',.62,t.math('MULTIPLY',lp.outputs[0],.38))),bg.inputs[1]); t.link(bg.outputs[0],out.inputs[0])
SUNC=track([(a,rgb(b)[:3]) for a,b in day('#fff0d8','#ffb060','#ffe2b8')])
def look_quat(d):   # lamp shines along -Z
    d=np.asarray(d); z=d; x=np.cross([0,0,1.0],z); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(z,x); q=R3.from_matrix(np.stack([x,y,z],-1)).as_quat(); return q[:,[3,0,1,2]]
def lights():
    s=bpy.data.lights.new('sun','SUN'); s.angle=.02; o=link(bpy.data.objects.new('sun',s)); bake_obj(o,quat=look_quat(SUNV)); bake(s,'energy',track(day(4.3,4.6,4.0))*SHADE**1.6); bake(s,'color',SUNC)
    fv=track(day(sdir(E,.7,-.8,.5),sdir(G,-.25,-1,.55),sdir(S,.6,-.9,.5))); fv/=np.linalg.norm(fv,axis=1)[:,None]; f=bpy.data.lights.new('fill','SUN'); f.angle=1.2; o=link(bpy.data.objects.new('fill',f)); bake_obj(o,quat=look_quat(fv)); bake(f,'energy',track(day(.55,2.7,1.0))*(.45+.55*SHADE)); bake(f,'color',track([(a,rgb(b)[:3]) for a,b in day('#cfe2ff','#ffd9c4','#dbe8ff')]))
# ------------------------------------------------ camera
CAM=[]
def cam(t,st,eye,tgt,fov=34,roll=0,foc=None):
    e=st(*eye) if st else np.array(eye,float); g=st(*tgt) if st else np.array(tgt,float); CAM.append((t,*e,*g,fov,roll,*( (st(*foc) if st else np.array(foc,float)) if foc is not None else g)))
def finish_camera(shakes):
    k=np.array(sorted(CAM)); f=PchipInterpolator(k[:,0],k[:,1:])(np.clip(T,k[0,0],k[-1,0])); eye,tgt,fov,roll,foc=f[:,:3],f[:,3:6],f[:,6],f[:,7],f[:,8:11]; dist=np.linalg.norm(tgt-eye,axis=1)
    rn=np.random.RandomState(3); hand=np.stack([sum(np.sin(2*pi*(fr*T+rn.rand()))*am for fr,am in((.23,.010),(.41,.007),(.83,.003))) for _ in range(3)],1)*dist[:,None]*.35
    sh=np.zeros((N,3))
    for c,a in shakes:
        d=T-c; e=np.where(d>=0,np.exp(-d*13),0)*a; sh+=np.stack([e*np.sin(d*71),e*np.cos(d*63+.6),e*np.sin(d*83+1.7)],1)*dist[:,None]*.03
    lift=ground(eye[:,0],eye[:,1])+.10*dist/6; eye[:,2]=np.maximum(eye[:,2],lift); eye=eye+hand*.5+sh; tgt=tgt+hand*.6+sh*.7
    d=tgt-eye; d/=np.linalg.norm(d,axis=1)[:,None]; z=-d; x=np.cross(d,[0,0,1.0]); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(z,x); r=np.radians(roll); x2=x*np.cos(r)[:,None]+y*np.sin(r)[:,None]; y2=-x*np.sin(r)[:,None]+y*np.cos(r)[:,None]
    q=R3.from_matrix(np.stack([x2,y2,z],-1)).as_quat()[:,[3,0,1,2]]; c=bpy.data.cameras.new('cam'); o=link(bpy.data.objects.new('cam',c)); bpy.context.scene.camera=o; bake_obj(o,loc=eye,quat=q); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.clip_start=.01; c.clip_end=400; bake(c,'lens',18/np.tan(np.radians(fov)/2))
    c.dof.use_dof=True; fd=np.linalg.norm(foc-eye,axis=1); bake(c.dof,'focus_distance',fd) if False else bake(c,'dof.focus_distance',fd)
    # keep the same softness however big or small the scene is: aperture follows the distance
    lens=18/np.tan(np.radians(fov)/2); blur=track([(0,1.0),(9.6,1.0),(11.2,.35),(13.4,.35),(14.2,1.0),(19.4,.8),(21.3,1),(26.4,.9),(26.8,.5),(27.6,1),(30.2,.9),(30.8,.16),(31.45,.16),(31.95,.9),(33.4,.6),(34.2,.9),(36.8,.8),(37.4,.6),(39.3,1)]); bake(c,'dof.aperture_fstop',np.clip(lens/1000*lens/1000/(2*.0105*blur*18/1000*fd)*fd/ (fd) *1.0/ (lens/1000) ,.01,64) if False else np.clip((lens/1000)/(2*.028*blur*fd/7),.02,64)); return eye,tgt
# ------------------------------------------------ actors
FR=track([(0,0),(11.5,0),(13.6,G.rot),(26.35,G.rot),(27.5,S.rot),(36.7,S.rot),(39.0,0)])      # which way "right" points on the screen
class Actor:
    def __init__(s,name,flag,hat,sword,shield=None):
        s.n=name; s.b=A.ball(flag,C['cast']); s.hat=hat(C['cast']); s.hat.parent=s.b['hat']; s.sw=sword(C['cast']); s.sh=shield(C['cast']) if shield else None
        s.moves=[]; s.yaw=[]; s.scale=[]; s.lean=[]; s.expr=[]; s.gaze=[]; s.sq=np.ones(N); s.dx=np.zeros((N,3)); s.leanx=np.zeros((N,2)); s.spins=[]; s.swk=[]; s.shk=[]; s.start=None; s.blinks=[]; s.land=[]
    def go(s,t0,t1,p,h=0,sc=None,k=None,soft=False): s.moves.append((t0,t1,np.asarray(p,float),h,k or ('l' if h else 's'),soft)); return s
    def words(s,sp,amp=.085,toward=1):
        for w in WORDS:
            if w['speaker' if 'speaker' in w else 'who']!=sp: continue
            a,b=w['start'],w['end']; m=(T>=a-.02)&(T<=b+.10); L=b-a; u=np.clip((T[m]-a+.02)/(L+.12),0,1); big=min(1.5,.75+L*1.3); s.sq[m]+=amp*big*np.sin(pi*u)**1.0*np.cos(pi*u*.35); s.leanx[m,0]+=.085*big*np.sin(pi*u)*toward; s.dx[m,2]+=.05*big*np.sin(pi*u)**2
    def pos(s):
        p=np.repeat(s.start[None],N,0); cur=s.start
        for t0,t1,q,h,k,soft in sorted(s.moves,key=lambda m:m[0]):
            m=T>=t0; u=(T[m]-t0)/(t1-t0); e=ease(u,k)[:,None]; uu=np.clip(u,0,1); p[m]=cur+(q-cur)*e; p[m,2]+=4*h*uu*(1-uu); cur=q
            if h>.15:
                sc=min(1,h/1.2); s.sq[m]+=np.where(u<1,.16*sc*np.sin(pi*uu),0); s.sq+=ring(t1,-.24*sc if not soft else -.1*sc,8,20); b=(T>=t0-.13)&(T<t0); s.sq[b]-=.17*sc*np.sin(pi*(T[b]-t0+.13)/.13*.5)
                if not soft: s.land.append((t1,q,h))
        return p
    def bake(s):
        s.P=s.pos(); s.SC=track(s.scale); Y=track(s.yaw)+0; s.Y=Y; ln=track(s.lean) if s.lean else np.zeros((N,2)); ln=ln+s.leanx; W=s.P.copy(); r=np.stack([np.cos(FR),np.sin(FR)],1); d=np.stack([-np.sin(FR),np.cos(FR)],1)
        W[:,:2]+=(s.dx[:,:1]*r+s.dx[:,1:2]*d)*s.SC[:,None]; W[:,2]+=s.dx[:,2]*s.SC; s.W=W; b=s.b; s.sq=np.clip(s.sq+.012*np.sin(2*pi*T*.7+hash(s.n)%7),.55,1.6)
        bake_obj(b['root'],loc=W,rot=np.stack([np.zeros(N),np.zeros(N),Y],1),scale=np.repeat(s.SC[:,None],3,1)); w=1/np.sqrt(s.sq); bake_obj(b['sq'],rot=np.stack([ln[:,0],ln[:,1],np.zeros(N)],1),scale=np.stack([w,w,s.sq],1))
        rho=np.zeros(N)
        for t0,t1,turns,k in s.spins: rho+=2*pi*turns*(ease((T-t0)/(t1-t0),k))
        # tumble about the axis that points away from the camera
        a=FR-Y; ax=np.stack([-np.sin(a),np.cos(a),np.zeros(N)],1); q=R3.from_rotvec(ax*rho[:,None]).as_quat()[:,[3,0,1,2]]; bake_obj(b['body'],quat=q); s.rho=rho
        ex={}; ks=sorted(s.expr); names={k[1] for k in ks}
        bl=np.zeros(N)
        for c in s.blinks: bl=np.maximum(bl,np.clip(1.25-np.abs(T-c)/.065,0,1))
        for n in A.EXPR:
            if n=='neutral': continue
            v=np.zeros(N)
            for i,(t0,e) in enumerate(ks):
                on=1.0 if e==n else 0.0; m=T>=t0; prev=v[m].copy(); u=ss((T[m]-t0)/.10); v[m]=prev*(1-u)+on*u if i else on
            v=v*(1-bl) if n!='blink' else np.maximum(v,bl); 
            if v.max()>0: ex[n]=v
        sk=b['eyes'].data.shape_keys
        for n,v in ex.items(): bake(sk,f'key_blocks["{n}"].value',v)
        gz=track(s.gaze) if s.gaze else np.zeros((N,2)); bake_obj(b['eyes'],rot=np.stack([gz[:,1],np.zeros(N),gz[:,0]],1))
        # sword: grip relative to the ball in screen axes, angle from upright (positive = to the right), tilt towards the camera
        k=track(sorted(s.swk,key=lambda q:q[0])); s.K=k; c0=np.array([0,0,1.0]); rel=k[:,:3]-c0; cr,sr=np.cos(rho),np.sin(rho); rx=rel[:,0]*cr+rel[:,2]*sr; rz=-rel[:,0]*sr+rel[:,2]*cr; ph=k[:,3]+rho; tl=k[:,4]
        dv=np.stack([np.sin(ph)*np.cos(tl),-np.sin(tl),np.cos(ph)*np.cos(tl)],1); side=k[:,5] if k.shape[1]>5 else np.ones(N); ed=np.stack([np.cos(ph),np.zeros(N),-np.sin(ph)],1)*np.where(side>0,1,-1)[:,None]; ed-=dv*(ed*dv).sum(1)[:,None]; ed/=np.linalg.norm(ed,axis=1)[:,None]; yy=np.cross(dv,ed); F=np.stack([r[:,0],r[:,1]],1)
        def wd(v): o=np.zeros_like(v); o[:,:2]=v[:,:1]*r+v[:,1:2]*d; o[:,2]=v[:,2]; return o
        g=W+wd(np.stack([rx,rel[:,1],rz],1)*s.SC[:,None]); g[:,2]+=s.SC; bake_obj(s.sw,loc=g,quat=R3.from_matrix(np.stack([wd(ed),wd(yy),wd(dv)],-1)).as_quat()[:,[3,0,1,2]],scale=np.repeat(s.SC[:,None],3,1)); s.grip=g; s.blade=wd(dv)
        if s.sh is not None:
            k=track(sorted(s.shk,key=lambda q:q[0])); rel=k[:,:3]-c0; rx=rel[:,0]*cr+rel[:,2]*sr; rz=-rel[:,0]*sr+rel[:,2]*cr; g=W+wd(np.stack([rx,rel[:,1],rz],1)*s.SC[:,None]); g[:,2]+=s.SC; q=(R3.from_rotvec(np.stack([np.zeros(N),np.zeros(N),FR],1))*R3.from_rotvec(np.stack([np.zeros(N),rho,np.zeros(N)],1))*R3.from_euler('xyz',np.stack([k[:,4],np.zeros(N),k[:,3]],1))).as_quat()[:,[3,0,1,2]]; bake_obj(s.sh,loc=g,quat=q,scale=np.repeat((s.SC*k[:,5])[:,None],3,1)); s.shW=(g,q)
CLASHP=[]   # (time, world point, scale, size)
def fight(st,L,Rr,xl,xr,cl,kinds,attack,win,y=0.0,cy=-.88,zf=0.0):
    """blades meet exactly on the clash frames; kinds: high/low/mid/over; attack: which side swings big; win: 1 = left wins"""
    Z={'high':(1.95,.84),'low':(.78,1.78),'mid':(1.42,1.30),'over':(2.12,.52)}
    for a,x,sg in((L,xl,1),(Rr,xr,-1)):
        last=len(cl)-1; ks=[]
        for i,c in enumerate(cl):
            lose=(i==last) and ((sg>0)!=(win>0)); f=.24 if not lose else .1; a.dx[:,0]+=sg*(f*pulse(c+.005,.075)-(.20 if not lose else 0)*pulse(c+.17,.085)); a.leanx[:,1]+=sg*(.17*pulse(c,.08)-.13*pulse(c+.17,.09)); a.sq+=-.10*pulse(c+.03,.045)+.06*pulse(c-.07,.05)
        P=[a.dx[min(N-1,int(round(c*FPS)))].copy() for c in cl]; prev=None
        for i,c in enumerate(cl):
            z,ph=Z[kinds[i%len(kinds)]]; mid=(xl+xr)/2+.12*(1 if attack[i%len(attack)]=='L' else -1); big=(attack[i%len(attack)]=='L')==(sg>0); Ln=.92; ph=ph+(.10 if big else -.05); gx=mid-sg*Ln*math.sin(ph)-x-P[i][0]; gz=z-Ln*math.cos(ph)+zf; gy=cy-P[i][1]
            gap=(c-cl[i-1]) if i else .47; kd=kinds[i%len(kinds)]; back=(-.95 if kd!='low' else 2.75) if big else (-.15 if kd!='low' else 2.2); wx,wz=((.10,1.55) if kd!='low' else (.35,.62)) if big else ((.62,1.15) if kd!='low' else (.7,.75)); tm=c-min(.30,gap*.5)
            ks.append((tm,(sg*wx,cy+.05,wz,sg*back,.45 if big else .15,sg),'s')); ks.append((c-.012,(gx,gy,gz,sg*ph,0,sg),'i')); ks.append((c+.03,(gx,gy,gz,sg*ph,0,sg),'l'))
            if gap>.4 or i==0: a.dx[:,2]+=.30*np.where((T>c-min(.34,gap*.62))&(T<c),np.sin(pi*np.clip((T-c+min(.34,gap*.62))/min(.34,gap*.62),0,1)),0)
            if sg>0: CLASHP.append((c,st((xl+xr)/2+.12*(1 if attack[i%len(attack)]=='L' else -1),y+cy,z+zf),st.s,1.5 if i==last else 1.0))
        a.swk+=ks
def idle(a,t,side,armed=1,up=.35,tr=.25,z=.85,out=1.06,cam=-.5):
    """rest pose: sword held out in front, side=+1 faces right"""
    a.swk.append((t,(side*out,cam,z,side*up,.12,side),'s'))
def lower(a,t,side): a.swk.append((t,(-side*.80,-.92,.62,-side*2.05,.1,side),'s'))
def rest(a,t,side,up=.35,z=.88,k='s'): a.swk.append((t,(-side*.66,-.98,z,-side*up,.1,side),k))
exec(open('story.py').read())
