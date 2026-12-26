random.seed(11); rnd=np.random.RandomState(11)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; A.mats()
LAND=collection('land_c')
for n in('cast','props','fx','cats','army','sea'): C[n]=collection(n)
lm=land_material(); FINE=[(26.2,36.2,24.6,34.4),(19.2,27.2,37.2,47.0)]
patch('land',9,66,19.5,58,6,lm,FINE)
for i,b in enumerate(FINE): patch(f'fine{i}',b[0],b[1],b[2],b[3],2 if i==0 else 2,lm)
w=mesh_obj('water',*grid(2,2,lambda u,v:(-20+u*110,5+v*70,0)),(water_material(),),col=LAND); sky(); lights()
# ---------------------------------------------------------------- the cast
EG=Actor('EGY','egypt',A.nemes,A.khopesh); PE=Actor('PER','persia',A.persian_crown,A.shamshir); GR=Actor('GRE','greece',A.greek_helmet,A.xiphos,A.hoplon)
PE.hat.location=(0,0,.70); PE.hat.rotation_euler=(0,.10,0)
gz=lambda x,y: float(ground(x,y))
def wp(x,y): return (x,y,max(0.0,gz(x,y)))
deck=.72; r=rad
EG.start=E(-1.5,0); PE.start=E(1.5,0); GR.start=G(-1.45,0)
EG.scale=[(0,1)]; PE.scale=[(0,1),(11.5,1),(13.6,.72),(29.4,.72),(30.0,S.s),(36.62,S.s),(38.4,1)]; GR.scale=[(0,.72),(26.3,.72),(27.45,S.s),(37.5,S.s),(38.5,1)]
cE,cG,cS,cC,cN=[CLASH[k] for k in('egypt','greece','sea','cats','end')]
# moves
EG.go(cE[-1]+.03,9.95,E(-5.6,5.0,-.6),3.4,k='l'); EG.spins.append((cE[-1]+.03,9.95,-2,'o'))
EG.go(38.80,39.35,E(-3.7,1.9),.9); EG.go(39.45,39.90,E(-1.5,0),.8); EG.go(44.55,44.95,E(-1.85,0),.2); EG.go(50.05,50.45,E(-1.5,0),.3)
LEAP=[(35.3,33.2),(36.3,39.2),(32.0,41.6),(28.2,43.6)]; b0=11.45; dl=(13.80-b0)/5
PE.go(.50,.80,E(1.20,-.05),.24); PE.go(1.80,2.08,E(1.5,0),.34); EG.go(.04,.33,E(-1.38,-.05),.42); EG.go(.95,1.25,E(-1.44,0),.20); EG.go(1.62,1.80,E(-1.30,0),.16); EG.go(2.35,2.65,E(-1.5,0),.10); PE.go(9.62,10.06,E(-.1,.1),.9); 
for i,q in enumerate(LEAP): PE.go(b0+i*dl,b0+(i+1)*dl-.03,wp(*q),1.7)
PE.go(b0+4*dl,b0+5*dl-.02,G(1.45,0),1.9); PE.go(26.75,27.1,G(.6,0),.3); PE.go(29.42,30.0,S(2.25,0,deck),1.2)
PE.go(cS[-1]+.03,39.42,E(1.5,0),6.2,k='l'); PE.spins.append((cS[-1]+.03,39.42,3,'o'))
PE.go(cC[-1]+.03,44.40,E(3.35,.5),1.5,k='l'); PE.spins.append((cC[-1]+.03,44.40,1,'o'))
PE.go(45.12,45.50,E(2.75,.2),.3); PE.go(45.98,46.42,E(.7,0),.7); PE.go(50.05,50.45,E(1.5,0),.3)
GR.go(cG[-1]+.03,27.50,S(-2.25,0,deck),2.6,k='l'); GR.spins.append((cG[-1]+.03,27.50,-2,'o'))
GR.go(38.0,38.5,E(9.5,4.0),.2); GR.go(46.28,46.90,E(3.25,.05),3.0); GR.go(50.0,50.5,E(5.6,1.6),.5)
# which way they face (0 = camera, + = right)
Y=lambda deg,st: r(deg)+st.rot
EG.yaw=[(0,Y(58,E)),(2.3,Y(58,E)),(2.8,Y(48,E)),(4.4,Y(40,E)),(6.6,Y(36,E)),(8.9,Y(36,E)),(9.9,Y(20,E)),(38.8,Y(30,E)),(39.9,Y(44,E)),(42.2,Y(36,E)),(44.5,Y(50,E)),(47.3,Y(38,E)),(50,Y(40,E)),(50.8,Y(58,E))]
PE.yaw=[(0,Y(-62,E)),(2.4,Y(-60,E)),(2.8,Y(-42,E)),(6.4,Y(-36,E)),(9.0,Y(-36,E)),(9.9,Y(-6,E)),(11.2,Y(12,E)),(11.6,Y(35,E)),(12.6,Y(-20,E)+.4),(13.7,Y(-42,G)),(18.6,Y(-38,G)),(23.4,Y(-36,G)),(26.7,Y(-36,G)),(27.2,Y(-8,G)),(29.4,Y(-20,G)),(30.0,Y(-36,S)),(31.6,Y(-30,S)),(33.2,Y(-10,S)),(34.2,Y(-34,S)),(36.7,Y(-34,S)),(37.9,Y(-14,E)),(39.4,Y(-14,E)),(40.0,Y(-40,E)),(41.2,Y(-44,E)),(41.7,Y(-20,E)),(42.2,Y(-36,E)),(43.7,Y(-40,E)),(44.5,Y(-34,E)),(46.6,Y(-44,E)),(47.05,Y(34,E)),(47.5,Y(-34,E)),(47.86,Y(-34,E)),(48.2,Y(32,E)),(48.33,Y(32,E)),(48.68,Y(-34,E)),(48.80,Y(-34,E)),(48.97,Y(32,E)),(49.03,Y(32,E)),(49.2,Y(-34,E)),(49.27,Y(-34,E)),(49.6,Y(32,E)),(49.8,Y(32,E)),(50.4,Y(-50,E)),(51.0,Y(-62,E))]
GR.yaw=[(0,Y(42,G)),(17.0,Y(42,G)),(17.4,Y(30,G)),(18.2,Y(46,G)),(22.2,Y(34,G)),(23.4,Y(30,G)),(26.3,Y(30,G)),(27.4,Y(26,S)),(29.4,Y(30,S)),(31.8,Y(30,S)),(34.2,Y(27,S)),(37.5,Y(27,S)),(38.4,Y(-28,E)),(51,Y(-28,E))]
# acting
EG.expr=[(0,'angry'),(2.75,'neutral'),(3.55,'shock'),(5.0,'sad'),(6.55,'shock'),(7.3,'angry'),(cE[-1],'shock'),(38.8,'smug'),(41.45,'angry'),(44.4,'happy'),(45.5,'smug'),(47.2,'angry')]
PE.expr=[(0,'flat'),(.55,'smug'),(1.80,'shock'),(2.28,'smug'),(6.5,'angry'),(9.1,'happy'),(11.4,'smug'),(13.7,'smug'),(16.6,'flat'),(17.55,'shock'),(18.35,'angry'),(20.9,'smug'),(23.3,'angry'),(26.35,'happy'),(29.5,'smug'),(32.9,'shock'),(34.3,'angry'),(cS[-1],'shock'),(37.7,'sad'),(39.55,'happy'),(41.2,'shock'),(42.4,'angry'),(cC[-1],'shock'),(44.6,'angry'),(46.95,'shock'),(47.5,'angry'),(50.4,'flat')]
GR.expr=[(0,'flat'),(15.4,'smug'),(17.45,'angry'),(17.9,'happy'),(19.4,'neutral'),(21.2,'flat'),(22.6,'angry'),(cG[-1],'shock'),(27.55,'smug'),(29.5,'flat'),(31.75,'smug'),(33.4,'happy'),(34.3,'angry'),(cS[-1]+.05,'happy'),(46,'angry')]
EG.blinks=[2.55,40.6,45.3]; PE.blinks=[2.62,4.2,10.7,15.35,17.0,21.1,28.0,40.2]; GR.blinks=[14.6,16.35,18.9,21.5,28.4,31.7,32.95]
PE.gaze=[(0,(0,0)),(16.9,(0,0)),(17.3,(-.15,.12)),(18.2,(0,0)),(19.6,(0,0)),(19.9,(0,-.25)),(20.8,(0,0)),(32.7,(0,0)),(33.0,(.45,0)),(34.0,(0,0)),(40.9,(0,0)),(41.2,(-.2,.15)),(41.8,(.25,.1)),(42.1,(0,0))]
GR.gaze=[(0,(0,0)),(16.5,(0,0)),(16.8,(.25,.2)),(18.0,(.1,.1)),(18.4,(0,0)),(19.5,(0,-.1)),(20.0,(0,-.32)),(21.3,(0,0))]
EG.gaze=[(0,(0,0)),(3.4,(0,0)),(3.7,(.1,.22)),(4.6,(-.25,.2)),(5.4,(.3,.2)),(6.1,(-.1,.2)),(6.5,(0,0)),(40.8,(0,0)),(41.1,(0,.15)),(41.6,(0,0))]
EG.words('EGY'); PE.words('PER'); GR.words('GRE')
# Egypt trembles among the cats, Persia shivers when the cats stare, the kick, the brave step
m=(T>4.5)&(T<6.5); EG.dx[m,0]+=.018*np.sin(T[m]*58); m=(T>41.25)&(T<42.1); PE.dx[m,0]+=.02*np.sin(T[m]*60)
KICK=17.40; GR.dx[:,0]+=.66*pulse(KICK,.10)-.18*pulse(KICK-.24,.09); GR.leanx[:,1]+=.42*pulse(KICK,.09)-.25*pulse(KICK-.22,.09); GR.dx[:,1]-=.55*pulse(KICK,.12)
GR.dx[:,2]+=.55*pulse(KICK,.09)
# swords at rest
FZ=(.10,-1.12,1.60,-.52,.15,1)
EG.swk=[(0,FZ,'s'),(.12,(.02,-1.10,1.66,-.80,.15,1),'s'),(.33,(.42,-1.15,.86,2.22,.1,1),'i'),(.80,(.40,-1.15,.88,2.16,.1,1),'l'),(1.22,(.12,-1.15,1.52,-.55,.15,1),'s'),(1.60,(.04,-1.12,1.60,-.90,.15,1),'s'),(1.79,(.42,-1.22,.76,1.44,.05,1),'i'),(2.30,(.36,-1.22,.78,1.36,.05,1),'s')]; rest(EG,2.9,1,up=.3); rest(EG,4.25,1,up=.2); EG.swk+=[(4.78,(.10,-1.12,1.58,-.62,.15,1),'s'),(5.62,(.10,-1.12,1.52,-.48,.15,1),'l')]; lower(EG,6.15,1); lower(EG,6.45,1); idle(EG,6.95,1,up=.3); idle(EG,10.2,1); rest(EG,39.9,1,up=.45,z=1.0); rest(EG,41.9,1,up=.4); idle(EG,42.2,1,up=.3); idle(EG,44.0,1,up=.5); rest(EG,44.8,1,up=.3); idle(EG,47.3,1,up=.6); idle(EG,49.9,1,up=.5); EG.swk.append((50.55,FZ,'s'))
R=lambda t,x=.98,y=-.62,z=.82,up=.32,k='s': PE.swk.append((t,(x,y,z,up,.1,-1),k))
PE.swk=[(0,(.75,.75,.95,.5,0,-1),'s')]; R(2.3,.8,.7,.95,.4); R(2.8); R(6.35); idle(PE,6.75,-1,up=.2); idle(PE,9.45,-1,up=.1); R(10.0); R(10.4,.92,-.40,1.75,.05); R(11.2,.92,-.40,1.65,.1); R(11.6,z=1.1,up=.7); R(13.8); R(18.6); R(19.15,.98,-.4,1.75,.55); R(19.6,.62,-.85,2.0,-1.05,'i'); R(20.4,.62,-.85,1.9,-.9); R(21.1); R(22.9); idle(PE,23.3,-1,up=.3)
R(26.9); R(30.2); R(30.8,1.0,-.2,1.6,.5); R(31.5,1.0,-.2,1.55,.45); R(32.3); R(33.9); idle(PE,34.25,-1,up=.3); R(37.4,up=.7); R(39.6); R(41.9); idle(PE,42.25,-1,up=.3); R(44.7); R(46.9); idle(PE,47.35,-1,up=.4); PE.swk.append((50.6,(.75,.75,.95,.5,0,-1),'s'))
GR.swk=[(0,(.55,.85,.7,.7,0,1),'s')]; GR.swk.append((22.7,(.55,.85,.7,.7,0,1),'s')); idle(GR,23.2,1,up=.4); idle(GR,26.6,1,up=.2); idle(GR,29.0,1,up=.1); idle(GR,34.1,1,up=.4); idle(GR,37.0,1,up=-.1); idle(GR,38.5,-1,up=.4); idle(GR,47.3,-1,up=.4); idle(GR,50.2,-1,up=.3)
rest=(-.72,-.80,.72,-.35,0,.80)
GR.shk=[(0,rest),(20.7,rest),(21.25,(.05,-.15,2.42,0,-1.25,.92),'s'),(23.0,(.05,-.15,2.42,0,-1.25,.92)),(23.35,rest,'s'),(38.0,rest),(38.4,(.72,-.80,.72,.35,0,.80),'s'),(51,(.72,-.80,.72,.35,0,.80))]
# ---------------------------------------------------------------- fights
fight(E,EG,PE,-1.5,1.5,cE,['high','low','mid','over'],'LRLR',-1)
fight(G,GR,PE,-1.45,1.45,cG,['mid','low','high','over','low','high','mid'],'RLRLRLR',-1)
fight(S,GR,PE,-2.25+.75,2.25-.75,cS,['high','mid','low','over','mid'],'LRLRL',1,zf=deck) if False else None
for a,sg in((GR,1),(PE,-1)):          # on the decks they step up to the rail first
    a.dx[:,0]+=sg*track([(0,0),(34.10,0),(34.45,.72),(36.60,.72),(36.75,0)])
fight(S,GR,PE,-2.25,2.25,cS,['high','mid','low','over','mid'],'LRLRL',1)
fight(E,EG,PE,-1.5,1.5,cC,['high','low','over'],'LRL',1)
fight(E,EG,PE,-1.85,.7,[cN[0],cN[2],cN[4]],['high','over','low'],'LRL',1)
fight(E,PE,GR,.7,3.25,[cN[1],cN[3],cN[5]],['mid','high','over'],'RLR',1)
for i,(t,p,s_,z) in enumerate(CLASHP):
    if abs(t-cS[0])<4 and any(abs(t-c)<1e-6 for c in cS): CLASHP[i]=(t,p+np.array([0,0,deck*S.s]),s_,z)
# ---------------------------------------------------------------- where is an actor (without side effects)
def where(a,t):
    p=a.start.copy(); cur=a.start
    for t0,t1,q,h,k,soft in sorted(a.moves,key=lambda m:m[0]):
        if t>=t0: u=min(1,(t-t0)/(t1-t0)); p=cur+(q-cur)*float(ease(np.array(u),k)); p[2]+=4*h*u*(1-u); cur=q
    return p
def frz(t): return float(np.interp(t,T,FR))
def follow(t,a,off,fov=42,scale=1,zoff=1.0,flatz=None):
    p=where(a,t); f=frz(t); r_=np.array([math.cos(f),math.sin(f)]); d_=np.array([-math.sin(f),math.cos(f)]); g=p.copy(); g[2]=(p[2] if flatz is None else flatz)+zoff*scale; e=g.copy(); e[:2]+=scale*(off[0]*r_+off[1]*d_); e[2]+=scale*off[2]; cam(t,None,e,g,fov)
# ---------------------------------------------------------------- the camera: one flight
F0=((3.25,-3.7,1.55),(-.75,-.05,1.12),36)
cam(0,E,*F0,roll=2.5); cam(.33,E,(3.15,-3.62,1.42),(-.70,-.05,1.05),36,roll=0); cam(1.62,E,(2.78,-3.22,1.22),(-.68,-.05,1.10),36); cam(1.90,E,(2.45,-2.92,1.12),(-.72,-.05,1.12),35); cam(2.32,E,(2.36,-2.88,1.12),(-.72,-.05,1.12),35); cam(2.85,E,(-1.9,-4.7,1.25),(1.30,0,1.10),36); cam(3.60,E,(-2.0,-4.7,1.05),(1.25,.1,1.05),36)
cam(4.35,E,(.9,-6.0,2.0),(-.8,0,.95),39); cam(6.30,E,(.5,-5.3,1.5),(-1.15,0,1.05),36); cam(6.95,E,(.3,-6.7,1.65),(0,0,1.25),39.5); cam(8.43,E,(-1.0,-6.1,1.45),(0,0,1.25),39); cam(8.91,E,(-1.4,-5.7,1.28),(-.1,0,1.35),39)
cam(9.35,E,(-.9,-7.0,2.6),(-1.2,.9,1.9),42); cam(10.25,E,(.7,-8.8,7.0),(0,2.1,.2),43); cam(11.25,E,(2.0,-8.4,5.4),(.5,1.0,.7),41)
follow(11.95,PE,(1.4,-9.2,4.6),44,flatz=1.0); follow(12.65,PE,(1.0,-8.6,3.9),44,flatz=1.0); follow(13.25,PE,(.2,-7.4,2.9),42,scale=.85,flatz=.7)
cam(13.85,G,(-1.4,-5.6,1.6),(1.15,0,1.12),37); cam(15.2,G,(-1.6,-5.1,1.40),(1.2,0,1.14),35); cam(15.75,G,(1.3,-6.0,1.9),(-.80,-.2,.98),39); cam(16.75,G,(1.1,-5.8,2.3),(-.45,-.6,.80),38); cam(17.9,G,(.8,-5.6,2.7),(-.10,-.9,.70),37)
cam(18.5,G,(2.0,-5.0,.95),(1.20,0,1.28),37); cam(19.25,G,(1.8,-5.2,.65),(1.05,.4,1.60),40); cam(20.05,G,(1.5,-5.5,.62),(.55,4,3.3),47); cam(20.85,G,(1.2,-5.7,.8),(-.2,3,3.0),47); cam(21.55,G,(.9,-5.6,1.35),(-1.15,0,1.30),39); cam(22.9,G,(.4,-5.0,1.25),(-1.25,0,1.28),35)
cam(23.4,G,(-.5,-6.5,1.90),(0,0,1.22),39.5); cam(25.3,G,(.9,-6.0,1.95),(0,0,1.2),39); cam(26.27,G,(1.1,-5.7,1.70),(-.1,0,1.35),39)
follow(26.85,GR,(.9,-8.0,2.2),44,scale=.50,zoff=.6)
cam(27.6,S,(.9,-5.6,1.95),(-1.95,0,1.65),38); cam(29.3,S,(.4,-5.2,1.7),(-2.05,0,1.70),36); cam(29.95,S,(-1.2,-6.8,2.5),(1.9,0,2.1),41); cam(30.4,S,(-1.4,-6.9,2.7),(2.0,.8,1.9),42); cam(31.28,S,(1.0,-18.5,10.8),(1.6,-3.4,0),50)
cam(31.62,S,(.9,-10.5,7.6),(.2,-1.6,.8),46); cam(32.0,S,(.9,-5.9,1.75),(-1.8,0,1.65),39); cam(32.80,S,(.8,-5.8,1.85),(-1.8,0,1.65),38); cam(33.24,S,(-.4,-8.2,3.0),(3.9,-.6,1.2),44); cam(33.80,S,(-.2,-8.4,2.9),(3.7,-.4,1.2),43); cam(34.20,S,(0,-7.6,2.1),(.1,0,1.75),41); cam(35.64,S,(-.9,-6.6,1.9),(0,0,1.7),39.5); cam(36.58,S,(-1.1,-6.2,1.6),(.1,0,1.8),39)
follow(37.2,PE,(-.6,-8.4,1.0),42,scale=.42); follow(38.0,PE,(-.3,-6.4,.4),37,scale=.95); follow(38.9,PE,(0,-6.4,.7),38,scale=1)
cam(39.45,E,(.3,-6.9,1.9),(.95,0,1.1),41); cam(40.05,E,(2.1,-5.2,1.45),(-1.05,.1,1.08),38); cam(40.92,E,(2.75,-3.75,1.25),(-.95,-.75,.80),38); cam(41.38,E,(2.55,-3.60,1.12),(-.95,-.75,.78),37); cam(41.72,E,(-.9,-5.4,1.25),(1.30,0,1.05),37); cam(42.25,E,(0,-6.5,1.5),(0,0,1.2),40); cam(43.6,E,(.9,-5.8,1.35),(.1,0,1.25),39)
cam(44.25,E,(1.9,-7.6,2.7),(1.7,.4,.95),42); cam(44.95,E,(1.4,-5.4,1.3),(3.0,.4,1.02),37); cam(45.95,E,(1.0,-5.7,1.4),(2.2,.2,1.1),38); cam(46.80,E,(.4,-7.6,1.9),(1.75,.1,1.45),43); cam(47.30,E,(-.1,-7.6,1.8),(-.35,0,1.15),40); cam(47.86,E,(.1,-7.0,1.6),(-.25,0,1.2),39); cam(48.32,E,(.9,-7.0,1.7),(1.65,0,1.2),39); cam(48.78,E,(.4,-7.2,1.6),(.2,0,1.2),40); cam(49.25,E,(.2,-8.0,1.9),(.5,0,1.15),42); cam(49.72,E,(.5,-8.6,2.1),(.7,0,1.15),43); cam(50.35,E,(1.5,-7.0,1.8),(.1,0,1.12),41); cam(50.95,E,*F0,roll=2.5); cam(TOTAL+.01,E,*F0,roll=2.5)
EYE,TGT=finish_camera([(c,1.5 if c in(cE[-1],cG[-1],cS[-1],cC[-1]) else .55) for c in cE+cG+cS+cC+cN]+[(.33,.9),(1.80,.9),(KICK,.4),(33.35,.8),(39.42,1.0),(46.90,.8)])
# ---------------------------------------------------------------- props that move: small helper
BEAT=.46896
def put(o,p,rz=0,s=1): o.location=tuple(p); o.rotation_euler=(0,0,rz); o.scale=(s,)*3; return o
def vis(o,a,b):
    v=np.ones(N); v[(T>=a)&(T<=b)]=0; bake(o,'hide_render',v,const=True)
    for ch in o.children: vis(ch,a,b)
def track3(keys): return track(keys)
class Puppet:
    """anything that hops or walks along a list of moves"""
    def __init__(s,obs,start,sc,yaw): s.o=obs; s.p=start; s.sc=sc; s.y=yaw; s.m=[]; s.bob=np.zeros(N); s.tilt=np.zeros((N,2))
    def go(s,t0,t1,p,h=.4,k='l'): s.m.append((t0,t1,np.asarray(p,float),h,k)); return s
    def path(s):
        p=np.repeat(np.asarray(s.p)[None],N,0); cur=np.asarray(s.p)
        for t0,t1,q,h,k in sorted(s.m,key=lambda m:m[0]): m=T>=t0; u=(T[m]-t0)/(t1-t0); p[m]=cur+(q-cur)*ease(u,k)[:,None]; uu=np.clip(u,0,1); p[m,2]+=4*h*uu*(1-uu); cur=q
        p[:,2]+=s.bob; return p
    def bake(s): bake_obj(s.o,loc=s.path(),rot=np.stack([s.tilt[:,0],s.tilt[:,1],s.y if hasattr(s.y,'__len__') else np.full(N,s.y)],1)); s.o.scale=(s.sc,)*3
def cheer(ph,am): return am*np.abs(np.sin(pi*(T/BEAT+ph)))**1.5
def ground_pt(st,x,y,lift=0): p=st(x,y,0); p[2]=max(0,gz(p[0],p[1]))+lift*st.s; return p
mp=A.mini('mini_p','persia',C['army']); mg=A.mini('mini_g','greece',C['army']); mp.location=mg.location=(0,0,-50)
def soldier(base,p,sc,yaw,a,b,cheers=()):
    o=link(bpy.data.objects.new('sold',base.data),C['army']); pp=Puppet(o,p+np.array([0,0,sc*.98]),sc,yaw); ph=rnd.rand(); pp.bob=cheer(ph*.18,.06*sc)
    for c0,c1,am in cheers: m=(T>c0)&(T<c1); pp.bob=np.where(m,cheer(ph*.25,am*sc)*np.minimum(1,np.minimum((T-c0)/.3,(c1-T)/.3)),pp.bob)
    pp.tilt[:,1]=.06*np.sin(2*pi*T/BEAT/2+ph*6); vis(o,a,b); return pp
troops=[]
for i in range(20):                                       # Persia's army in Egypt; then it follows him over the map
    x,y=3.6+(i%5)*1.05+rnd.uniform(-.2,.2),-.6+(i//5)*1.15+rnd.uniform(-.25,.25); s_=soldier(mp,ground_pt(E,x,y),.42,r(-50+rnd.uniform(-10,10)),0,13.9 if i<12 else 11.9,[(7.0,9.5,.5),(9.6,11.2,.9)]); troops.append(s_)
    if i<12:
        t=b0+.15+.03*i
        for q in range(10):
            u=min(4.999,(q+1)/2.0); k=int(u); pts=[E(-.1,.1)[:2]]+[np.array(v) for v in LEAP]+[G(1.45,0)[:2]]; g_=pts[k]+(pts[k+1]-pts[k])*(u-k); off=np.array([(i%4-1.5)*.95,(i//4)*.95+1.2]); v=g_+off*np.array([1,1]); s_.go(t+q*.235,t+(q+1)*.235-.02,np.array([v[0],v[1],max(0,gz(*v))+.41]),.55)
for i in range(26): x,y=3.3+(i%6)*.98+rnd.uniform(-.2,.2),-1.3+(i//6)*1.15+rnd.uniform(-.25,.25); troops.append(soldier(mp,ground_pt(G,x,y),.40*G.s,G.rot+r(-52+rnd.uniform(-10,10)),13.0,27.4,[(13.4,14.0,.8),(18.4,20.5,.6),(23.4,27.4,.6)]))
for i in range(15): x,y=-3.2-(i%4)*.95+rnd.uniform(-.15,.15),-1.0+(i//4)*1.1+rnd.uniform(-.2,.2); troops.append(soldier(mg,ground_pt(G,x,y),.40*G.s,G.rot+r(50+rnd.uniform(-8,8)),13.0,27.4,[(17.4,18.6,.9),(23.4,26.3,.6)]))
for s_ in troops: s_.bake()
# the messenger who asks for water
WELL=(.55,-1.95); ms=link(bpy.data.objects.new('messenger',mp.data),C['army']); mr=.46*G.s; yw=track([(0,G.rot+r(-60)),(16.3,G.rot+r(-60)),(16.5,G.rot+r(-150)),(TOTAL,G.rot+r(-150))])
q=Puppet(ms,ground_pt(G,2.5,-1.9)+[0,0,mr],mr,yw); top=G(WELL[0]-.20,WELL[1]+.48,.56)+[0,0,mr*.96]
q.go(14.35,14.62,ground_pt(G,1.9,-1.7)+[0,0,mr],.22); q.go(14.80,15.10,ground_pt(G,1.35,-1.35)+[0,0,mr],.22); q.go(16.28,16.55,ground_pt(G,.62,-.98)+[0,0,mr],.2); q.go(16.68,16.98,top,.35); q.go(KICK,KICK+.42,G(WELL[0],WELL[1],-1.6),.62,k='i')
q.tilt[:,0]=track([(0,0),(16.98,0),(17.2,.55),(KICK,.5),(KICK+.4,4.2,'l')]); vis(ms,13.0,18.2); q.bake()
well=put(A.well('well',C['props']),ground_pt(G,*WELL),0,G.s*.94); well.scale=(G.s*.94,)*3
# ---------------------------------------------------------------- scenery
def scatter(mk,st,pts,sc,sink=0,rot=None): return [put(mk(i),ground_pt(st,x,y,-sink),rnd.uniform(0,6.28) if rot is None else rot,sc*s_) for i,(x,y,s_) in enumerate(pts)]
for i,(x,y,b,h) in enumerate(((-6.9,2.3,4.4,3.1),(-3.1,3.7,2.8,1.95),(1.7,4.0,2.0,1.4))): put(A.pyramid(f'pyr{i}',C['props'],b,h,True),ground_pt(E,x,y,-.06),r(8))
def obelisk(n):
    o=mesh_obj(n,*join([([(-.13,-.13,0),(.13,-.13,0),(.13,.13,0),(-.13,.13,0),(-.085,-.085,1.9),(.085,-.085,1.9),(.085,.085,1.9),(-.085,.085,1.9)],[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],0),([(-.085,-.085,1.9),(.085,-.085,1.9),(.085,.085,1.9),(-.085,.085,1.9),(0,0,2.1)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],1),(*box(.42,.42,.14,(0,0,.05)),0)])[:2],(M['marble'],M['gold']),smooth=False,matidx=[0]*5+[1]*4+[0]*6,col=C['props']); return o
put(obelisk('ob1'),ground_pt(E,-3.9,1.5),0,1.0); put(obelisk('ob2'),ground_pt(E,-2.6,2.0),0,.9)
pm=[A.palm(f'palm{k}',C['props'],1.5+.25*k,k) for k in range(4)]
for p in pm: p.location=(0,0,-60)
def clone(o,name='c'): return link(bpy.data.objects.new(name,o.data),C['props'])
for x,y,s_ in((-.35,2.0,.95),(.55,2.4,1.1),(.15,3.0,1.0),(-4.8,.4,1.05),(-5.3,1.2,.9),(-3.1,-1.9,.0),(5.2,3.9,1.1),(2.6,3.2,1.0),(3.2,3.6,.85),(-4.2,2.2,1.1),(-1.3,2.7,.9),(6.4,4.4,1.2),(1.7,2.7,.8)):
    if s_: put(clone(pm[rnd.randint(4)]),ground_pt(E,x,y,-.03),rnd.uniform(0,6),s_)
rk=[A.rock(f'rk{k}',C['props'],k,M['stone']) for k in range(5)]
for p in rk: p.location=(0,0,-60)
for st,box_,n in((E,(-7,7,-3.2,4.5),190),(G,(-6,7,-2.6,6),170)):
    for _ in range(n):
        x,y=rnd.uniform(*box_[:2]),rnd.uniform(*box_[2:]); 
        if abs(y)<.5 and abs(x)<3: continue
        o=clone(rk[rnd.randint(5)]); put(o,ground_pt(st,x,y,-.01),rnd.uniform(0,6),st.s*rnd.uniform(.015,.06)*(2.0 if rnd.rand()<.08 else 1))
tp=A.temple('temple',C['props']); put(tp,ground_pt(G,-3.4,4.1,-.10),G.rot+r(24),G.s*1.15)
cy=A.tree('cyp',C['props']); ol=[A.tree(f'oli{k}',C['props'],'olive',k) for k in range(2)]; 
for o in[cy,*ol]: o.location=(0,0,-60)
def tree(st,kind,x,y,s_):
    b=cy if kind=='c' else ol[rnd.randint(2)]; o=clone(b); put(o,ground_pt(st,x,y,-.03),rnd.uniform(0,6),st.s*s_)
    for ch in b.children: c_=clone(ch); c_.parent=o
for x,y,s_ in((-1.6,3.4,1.5),(-1.1,3.9,1.7),(-5.4,3.4,1.6),(-.4,4.6,1.5),(5.6,4.6,1.6),(-6.2,2.6,1.5),(2.6,5.2,1.7)): tree(G,'c',x,y,s_)
for x,y,s_ in((.6,2.9,1.5),(1.8,3.6,1.6),(-2.2,2.4,1.4),(4.2,3.9,1.5),(-4.7,-1.7,1.3),(-.6,2.6,1.2)): tree(G,'o',x,y,s_)
cl=[A.cloud(f'cloud{k}',C['props'],k) for k in range(4)]
for o in cl: o.location=(0,0,-60)
def cloud(p,s_,drift=.05):
    if np.linalg.norm(EYE-np.asarray(p),axis=1).min()<2.9*s_+.6: print('cloud in the way, left out'); return
    o=clone(cl[rnd.randint(4)]); bake_obj(o,loc=np.asarray(p)+np.stack([drift*(T-T[len(T)//2]),0*T,0*T],1)); o.scale=(s_,)*3; o.rotation_euler=(0,0,rnd.uniform(0,6))
for x,y,z,s_ in((-7,10,4.6,1.2),(3.5,12,5.2,1.4),(9,9,4.8,1.1),(-13,8,5,1.3),(-1.5,15,6.0,1.5)): cloud(E(x,y,z),s_)
for i in range(13):                                       # the flight home goes past these
    t=37.0+i*.18; p=where(PE,t); sd=(1 if i%2 else -1); f=frz(t); cloud(p+np.array([math.cos(f)*sd*rnd.uniform(2.2,4.2)-math.sin(f)*rnd.uniform(3,7),math.sin(f)*sd*rnd.uniform(2.2,4.2)+math.cos(f)*rnd.uniform(3,7),rnd.uniform(-2.2,1.6)]),rnd.uniform(.6,1.1),0)
exec(open('story2.py').read())
