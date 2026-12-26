"""America vs Mexico: the whole film in one Blender scene. python scene.py -> film.blend (made by mk_scene.py)"""
import sys, json, random
from lib import *
import west as A
from west import M, rad
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R3
pi=math.pi
TM=json.load(open('/home/user/remotion-videos/src/countryball/west-timing.json')); TOTAL=TM['lines'][-1]['end'] if 'end' in TM['lines'][-1] else 51.117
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
AA=Stage(MD['SA'],0,1.0,.085); CC=Stage(MD['SC'],pi/2,.8,.10); MM=Stage(MD['SM'],0,.8,.10); SS=Stage((-93.9,20.6),0,.2,0.0)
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
def day(a,c,s,m): return [(0,a),(12.75,a),(14.2,c),(26.3,c),(27.8,s),(29.6,s),(30.5,m),(35.7,m),(37.3,a)]
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def sdir(st,x,y,z): return unit(np.array([*(x*st.r+y*st.d),z]))
SHADE=np.ones(N)
SUNV=track(day(sdir(AA,-.38,-.72,.62),sdir(CC,.16,1,.17),sdir(SS,-.70,-.55,.45),sdir(MM,.50,-.72,.42))); SUNV/=np.linalg.norm(SUNV,axis=1)[:,None]
HOR=track([(a,rgb(b)[:3]) for a,b in day('#d6ecff','#ffa052','#d6eefc','#ffe0b0')]); ZEN=track([(a,rgb(b)[:3]) for a,b in day('#1c7fec','#6656b8','#2388e6','#3d86d8')]); HAZ=track([(a,rgb(b)[:3]) for a,b in day('#c6dcf0','#ffa66c','#c4dcf0','#f2d6b4')])
def haze(t,shader,out,k):
    cd=t.new('ShaderNodeCameraData'); f=t.math('SUBTRACT',1.0,t.math('EXPONENT',t.math('MULTIPLY',t.math('MAXIMUM',t.math('SUBTRACT',cd.outputs['View Distance'],nval(t,'haze0',H0)),0.0),nval(t,'hazek',-k))),clamp=True)
    e=t.new('ShaderNodeEmission'); t.link(ncol(t,'hazec',HAZ*SHADE[:,None]**.7),e.inputs[0]); lp=t.new('ShaderNodeLightPath'); f=t.math('MULTIPLY',t.math('MULTIPLY',f,.92),lp.outputs[0]); m=t.new('ShaderNodeMixShader'); t.link(f,m.inputs[0]); t.link(shader,m.inputs[1]); t.link(e.outputs[0],m.inputs[2]); t.link(m.outputs[0],out.inputs[0])
HK=track(day(.026,.050,.045,.034)); H0=track(day(7.0,5.0,3.0,6.0))
C={}
def cl(a): return LINES[a]['start']
D={d.get('id',str(i)):d for i,d in enumerate(TM['duels'])} if isinstance(TM['duels'],list) else TM['duels']
CLASH=dict(river=[11.255,11.719,12.183,12.662],bear=[18.29,18.754,19.218],angeles=[24.381,24.621,24.855,25.324,26.262],castle=[34.234,34.703,35.172,35.407,35.641],end=[48.772,49.241,49.715,49.95,50.184,50.648])
Q=lambda c:round(c*FPS)/FPS
CLASH={k:[Q(c) for c in v] for k,v in CLASH.items()}
OFF=47.16                                                   # "The deal is off!"
def wave_(t0,dur): return track([(0,0),(t0+.03,0),(t0+dur,1.12,'l')])
# (name, start, seconds, where: mask or a circle around a stage, colour, glow)
FLOODS=[('tx',5.43,1.2,'m0','blue',(.35,.7,1,1)),('north',CLASH['river'][-1],1.6,'m1','blue',(.35,.7,1,1)),('cal',CLASH['bear'][-1],1.3,'m2','blue',(.35,.7,1,1)),('calback',CLASH['angeles'][-1],1.2,'n1','base',(.5,1,.3,1)),
        ('mex',CLASH['castle'][-1],1.7,('M',26.,('m2','n0')),'blue',(.35,.7,1,1)),('off',OFF,1.3,('A',25.,('m1','m2','n0')),'base',(1,.82,.25,1)),('txback',50.75,1.0,'m0','base',(1,.72,.3,1))]
def land_material():
    m,t,out=material('land'); g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); w,h=MD['w']*px,MD['h']*px
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],1/w,-X0/w),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[1],1/h,-(Y0-h)/h),uv.inputs[1])
    c=t.image('/home/user/film_west/data/color.tga',uv.outputs[0],interp='Cubic'); K={}
    for f,q in(('masks','m'),('masks2','n')):
        k=t.new('ShaderNodeSeparateColor'); t.link(t.image(f'/home/user/film_west/data/{f}.tga',uv.outputs[0],noncolor=True),k.inputs[0])
        for i in range(3): K[f'{q}{i}']=k.outputs[i]
    n1=t.noise(g,9,5,.6); n2=t.noise(g,46,3,.6); c=t.mix(1.0,c,t.ramp(t.math('ADD',t.math('MULTIPLY',n1,.6),t.math('MULTIPLY',n2,.4)),[(.30,(.74,.74,.74,1)),(.62,(1.14,1.14,1.14,1))]),'MULTIPLY')
    blue=t.mix(1.0,t.mix(.62,c,(.42,.42,.42,1)),(.40,.80,1.95,1),'MULTIPLY'); wob=t.math('MULTIPLY',t.math('SUBTRACT',n1,.5),.16); col=c; ec=(0,0,0,1)
    for name,t0,dur,where_,to,glow in FLOODS:
        if isinstance(where_,str): mask=K[where_]; inside=t.math('GREATER_THAN',mask,.02)
        else:
            o={'A':AA.o,'M':MM.o}[where_[0]]; dx=t.math('SUBTRACT',s.outputs[0],float(o[0])); dy=t.math('SUBTRACT',s.outputs[1],float(o[1])); mask=t.math('ADD',.03,t.math('DIVIDE',t.math('SQRT',t.math('ADD',t.math('MULTIPLY',dx,dx),t.math('MULTIPLY',dy,dy))),where_[1])); q=K[where_[2][0]]
            for z in where_[2][1:]: q=t.math('MAXIMUM',q,K[z])
            inside=t.math('GREATER_THAN',q,.02)
        arr=wave_(t0,dur); f=nval(t,'f_'+name,arr); d=t.math('SUBTRACT',f,t.math('ADD',mask,wob)); live=t.math('GREATER_THAN',f,.001); on=t.math('MULTIPLY',t.math('MULTIPLY',t.math('GREATER_THAN',d,0.0),inside),live)
        e=t.math('MULTIPLY',t.math('EXPONENT',t.math('MULTIPLY',t.math('ABSOLUTE',d),-42.0)),inside); e=t.math('MULTIPLY',e,t.math('MULTIPLY',live,t.math('LESS_THAN',f,1.11))); col=t.mix(on,col,blue if to=='blue' else c); ec=t.mix(e,ec,glow,'ADD')
    b=principled(t,Base_Color=col,Roughness=.88,Specular_IOR_Level=.25)
    rip=t.new('ShaderNodeTexWave'); t.link(g,rip.inputs[0]); rip.inputs['Scale'].default_value=2.3; rip.inputs['Distortion'].default_value=7; rip.inputs['Detail'].default_value=2; rip.bands_direction='DIAGONAL'
    hh=t.math('ADD',t.math('MULTIPLY',n1,.5),t.math('ADD',t.math('MULTIPLY',n2,.28),t.math('MULTIPLY',rip.outputs[1],.10))); t.link(t.bump(hh,.55,.10),b.inputs['Normal'])
    t.put(b.inputs['Emission Color'],ec); b.inputs['Emission Strength'].default_value=2.4
    haze(t,b.outputs[0],out,HK); return m
def water_material():
    m,t,out=material('water'); g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); w,h=MD['w']*px,MD['h']*px
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],1/w,-X0/w),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[1],1/h,-(Y0-h)/h),uv.inputs[1]); c=t.image('/home/user/film_west/data/water.tga',uv.outputs[0])
    ph=nval(t,'wt',T*.9); sc=nval(t,'wsc',track(day(5.0,4.5,12,5.0))); a=t.noise(g,sc,4,.55,w=ph); b2=t.noise(g,t.math('MULTIPLY',sc,3.7),3,.55,w=t.math('MULTIPLY',ph,1.6)); hh=t.math('ADD',a,t.math('MULTIPLY',b2,.32))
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
SUNC=track([(a,rgb(b)[:3]) for a,b in day('#fff1dc','#ffb060','#fff0d8','#ffdca8')])
def look_quat(d):   # lamp shines along -Z
    d=np.asarray(d); z=d; x=np.cross([0,0,1.0],z); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(z,x); q=R3.from_matrix(np.stack([x,y,z],-1)).as_quat(); return q[:,[3,0,1,2]]
def lights():
    s=bpy.data.lights.new('sun','SUN'); s.angle=.02; o=link(bpy.data.objects.new('sun',s)); bake_obj(o,quat=look_quat(SUNV)); bake(s,'energy',track(day(4.4,4.6,4.3,4.4))*SHADE**1.6); bake(s,'color',SUNC)
    fv=track(day(sdir(AA,.75,-.8,.5),sdir(CC,-.25,-1,.55),sdir(SS,.6,-.9,.5),sdir(MM,-.7,-.8,.5))); fv/=np.linalg.norm(fv,axis=1)[:,None]; f=bpy.data.lights.new('fill','SUN'); f.angle=1.2; o=link(bpy.data.objects.new('fill',f)); bake_obj(o,quat=look_quat(fv)); bake(f,'energy',track(day(.60,2.7,.8,.75))*(.45+.55*SHADE)); bake(f,'color',track([(a,rgb(b)[:3]) for a,b in day('#cfe2ff','#ffd9c4','#dbe8ff','#d8e0ff')]))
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
    lens=18/np.tan(np.radians(fov)/2); blur=track([(0,1.0),(12.6,.9),(13.1,.3),(14.0,.35),(14.6,1),(19.3,.8),(19.9,.4),(20.6,.9),(26.2,.8),(26.7,.3),(27.6,.35),(28.1,1),(29.6,.8),(30.2,.5),(31,.7),(35.6,.6),(36.1,.3),(37.2,.4),(37.8,1),(47.1,.8),(47.6,.3),(48.2,.8),(52,1)]); bake(c,'dof.aperture_fstop',np.clip(lens/1000*lens/1000/(2*.0105*blur*18/1000*fd)*fd/ (fd) *1.0/ (lens/1000) ,.01,64) if False else np.clip((lens/1000)/(2*.028*blur*fd/7),.02,64)); return eye,tgt
# ------------------------------------------------ actors
FR=track([(0,0),(12.7,0),(14.2,CC.rot),(26.35,CC.rot),(27.8,0)])      # which way 'right' points on the screen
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
def fight(st,L,Rr,xl,xr,cl,kinds,attack,win,y=0.0,cy=-.88,zf=0.0,base=0.0):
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
            if sg>0: CLASHP.append((c,st((xl+xr)/2+.12*(1 if attack[i%len(attack)]=='L' else -1),y+cy,z+zf+base),st.s,1.5 if i==last else 1.0))
        a.swk+=ks
def idle(a,t,side,armed=1,up=.35,tr=.25,z=.85,out=1.06,cam=-.5):
    """rest pose: sword held out in front, side=+1 faces right"""
    a.swk.append((t,(side*out,cam,z,side*up,.12,side),'s'))
def lower(a,t,side): a.swk.append((t,(-side*.80,-.92,.62,-side*2.05,.1,side),'s'))
def rest(a,t,side,up=.35,z=.88,k='s'): a.swk.append((t,(-side*.66,-.98,z,-side*up,.1,side),k))
exec(open('story.py').read())
