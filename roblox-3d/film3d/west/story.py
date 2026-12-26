from lib import _bag
random.seed(12); rnd=np.random.RandomState(12)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; A.mats(); A.wmats()
LAND=collection('land_c')
for n in('cast','props','fx','animals','army','sea'): C[n]=collection(n)
lm=land_material(); FINE=[(-106.5,-95.0,25.0,36.0),(-124.6,-113.6,32.2,43.0),(-106.0,-94.0,15.5,24.4)]
patch('land',-129.3,-79,11.4,59.0,6,lm,FINE)
for i,b in enumerate(FINE): patch(f'fine{i}',b[0],b[1],b[2],b[3],2,lm)
w=mesh_obj('water',*grid(2,2,lambda u,v:(-185+u*130,-15+v*110,0)),(water_material(),),col=LAND); sky(); lights()
r=rad; gz=lambda x,y: float(ground(x,y))
def wp(x,y): return (x,y,max(0.0,gz(x,y)))
cR,cB,cA,cS,cN=[CLASH[k] for k in('river','bear','angeles','castle','end')]
KICK,KICK2=2.92,47.16; TER=1.35; DECK=.72
# ---------------------------------------------------------------- the cast
US=Actor('USA','usa',lambda c:A.brim_hat('cav',c,'navy','gold','sabers','black'),A.saber); MX=Actor('MEX','mexico',A.bicorne,A.espada); TX=Actor('TEX','texas',lambda c:A.brim_hat('tex',c,'tan','leather','star'),lambda c:empty('nosword',c))
for a,z in((US,.60),(MX,.55),(TX,.60)): a.hat.location=(0,0,z); a.hat.rotation_euler=(-.10,.04,0)
shipx=lambda t: 1.5-2.5*(t-27.95)            # the flagship runs west along its stage
US.start=AA(1.5,0); MX.start=AA(-1.5,0); TX.start=AA(9,-1.0)
US.scale=[(0,1),(13.2,1),(15.9,.8),(26.4,.8),(27.85,.2),(29.85,.2),(31.6,.8),(36.1,.8),(37.4,1)]; MX.scale=[(0,1),(12.75,1),(14.2,.8),(35.75,.8),(37.3,1)]; TX.scale=[(0,.6)]
# America
US.go(.04,.33,AA(1.36,-.05),.42); US.go(1.05,1.32,AA(1.44,0),.18); US.go(1.80,1.97,AA(1.26,0),.18); US.go(2.42,2.70,AA(1.5,0),.10); US.go(3.42,3.70,AA(1.62,.05),.22); US.go(4.9,5.2,AA(1.5,0),.12); US.go(5.95,6.2,AA(1.5,0),.28); US.go(9.85,10.1,AA(1.5,0),.22)
LEAP=[(-103.4,33.4),(-107.8,35.6),(-112.2,37.0),(-115.8,38.2)]; b0=13.15; dl=(16.05-b0)/5
US_L=[wp(*LEAP[0]),wp(*LEAP[1]),CC(10.5,-9.5),CC(6.4,-3.4)]
for i,q in enumerate(US_L): US.go(b0+i*dl,b0+(i+1)*dl-.03,q,1.5)
US.go(b0+4*dl,b0+5*dl-.02,CC(1.5,0),1.5); US.go(20.15,20.45,CC(1.5,0),.42); US.go(22.95,23.2,CC(1.5,0),.25)
US.go(cA[-1]+.03,27.95,SS(shipx(27.95),0,DECK),5.0,k='l'); US.spins.append((cA[-1]+.03,27.95,3,'o')); US.go(27.96,29.76,SS(shipx(29.76),0,DECK),0,k='l')
US.go(29.80,30.50,wp(-97.15,19.95),1.1); US.go(30.54,31.05,wp(-97.65,19.75),.6); US.go(31.09,31.72,MM(3.0,-.15),.9)
US.go(32.72,32.98,MM(1.05,-1.95),.35); US.go(33.02,33.30,MM(.62,-1.45,.78),.18); US.go(33.34,33.72,MM(.6,0,TER),.55)
US.go(36.12,37.46,AA(1.5,0),4.2); US.go(40.93,41.2,AA(1.5,0),.14); US.go(43.95,44.25,AA(1.72,.05),.34); US.go(46.0,46.3,AA(1.5,0),.22)
# Mexico
MX.go(2.44,2.74,AA(-1.02,-.50),.26); MX.go(3.34,3.64,AA(-1.5,0),.26); MX.go(8.42,8.74,AA(-1.5,0),.40)
MX.go(cR[-1]+.03,14.26,CC(-1.5,0),4.4,k='l'); MX.spins.append((cR[-1]+.03,14.26,-2,'o')); MX.go(15.30,15.55,CC(-1.5,0),.18)
MX.go(cB[-1]+.03,20.15,CC(-7.4,-1.4,-.4),3.2,k='l'); MX.spins.append((cB[-1]+.03,20.15,-2,'o'))
MX.go(20.95,21.38,CC(-4.4,-.35),.9); MX.go(21.44,21.86,CC(-1.8,0),.9); MX.go(22.80,23.06,CC(-1.5,0),.40)
MX.go(26.62,26.95,CC(-1.5,0),.5); MX.go(27.0,27.35,CC(-1.5,0),.5); MX.go(28.30,29.75,MM(-2.4,0,TER),7.0); MX.go(30.0,30.3,MM(-2.4,0,TER),.4); MX.go(33.0,33.25,MM(-2.4,0,TER),.25)
MX.go(cS[-1]+.03,37.34,AA(-1.5,0),4.6,k='l'); MX.spins.append((cS[-1]+.03,37.34,3,'o')); MX.go(39.32,39.62,AA(-1.5,0),.30); MX.go(41.95,42.22,AA(-1.5,0),.30); MX.go(45.66,46.0,AA(-1.5,0),.55); MX.go(46.70,46.98,AA(-1.02,-.50),.26); MX.go(47.62,47.92,AA(-1.5,0),.26)
# Texas
TX.go(4.02,4.38,AA(5.7,-1.35),.9); TX.go(4.42,4.82,AA(2.75,-1.55),1.0); TX.go(5.46,5.74,AA(2.75,-1.55),.42); TX.go(6.02,6.40,AA(.95,-1.25),.7); TX.go(7.32,7.64,AA(.62,-1.30),.55); TX.go(9.80,10.05,AA(.70,-1.25),.35); TX.go(10.34,10.80,AA(.10,2.35),1.1)
TX.go(49.98,50.40,AA(3.3,2.4),.9); TX.go(50.43,50.83,AA(6.4,.6),.9); TX.go(50.86,51.26,AA(9,-1.0),.9)
# facing: 0 = camera, + = right
Y=lambda deg,st: r(deg)+st.rot
US.yaw=[(0,Y(-58,AA)),(2.3,Y(-58,AA)),(2.8,Y(-46,AA)),(4.9,Y(-40,AA)),(5.3,Y(18,AA)),(6.1,Y(10,AA)),(6.7,Y(-26,AA)),(9.7,Y(-36,AA)),(10.0,Y(30,AA)),(10.4,Y(24,AA)),(10.8,Y(-36,AA)),(12.9,Y(-36,AA)),(13.3,Y(-70,AA)),(15.2,Y(-30,AA)),(16.0,Y(-34,CC)),(16.65,Y(-34,CC)),(16.85,Y(-70,CC)),(17.6,Y(-70,CC)),(17.8,Y(-36,CC)),(19.6,Y(-30,CC)),(20.4,Y(-14,CC)),(21.7,Y(-20,CC)),(22.1,Y(-50,CC)),(23.8,Y(-36,CC)),(26.3,Y(-36,CC)),(27.8,Y(-34,SS)),(29.7,Y(-40,SS)),(31.6,Y(-44,MM)),(32.5,Y(-30,MM)),(33.0,Y(-60,MM)),(33.8,Y(-36,MM)),(36.0,Y(-20,MM)),(37.4,Y(-30,AA)),(42.9,Y(-34,AA)),(43.15,Y(62,AA)),(43.62,Y(62,AA)),(43.9,Y(-24,AA)),(46.5,Y(-34,AA)),(50.8,Y(-36,AA)),(51.6,Y(-58,AA)),(53,Y(-58,AA))]
MX.yaw=[(0,Y(62,AA)),(2.35,Y(60,AA)),(2.75,Y(42,AA)),(3.7,Y(36,AA)),(8.4,Y(44,AA)),(9.6,Y(38,AA)),(12.6,Y(36,AA)),(14.2,Y(30,CC)),(16.6,Y(36,CC)),(16.9,Y(66,CC)),(17.6,Y(66,CC)),(17.8,Y(36,CC)),(19.2,Y(36,CC)),(21.0,Y(40,CC)),(22.0,Y(30,CC)),(26.3,Y(36,CC)),(27.2,Y(0,CC)),(28.3,Y(-20,CC)),(29.7,Y(34,MM)),(35.6,Y(36,MM)),(37.2,Y(28,AA)),(38.2,Y(44,AA)),(41.75,Y(36,AA)),(42.0,Y(60,AA)),(43.4,Y(40,AA)),(44.8,Y(34,AA)),(45.1,Y(56,AA)),(45.9,Y(36,AA)),(50.8,Y(38,AA)),(51.6,Y(62,AA)),(53,Y(62,AA))]
TX.yaw=[(0,Y(-60,AA)),(4.8,Y(-20,AA)),(6.0,Y(-24,AA)),(6.5,Y(-34,AA)),(8.7,Y(-40,AA)),(9.8,Y(-30,AA)),(10.05,Y(64,AA)),(10.4,Y(60,AA)),(10.9,Y(-28,AA)),(41.9,Y(-28,AA)),(42.3,Y(40,AA)),(43.6,Y(40,AA)),(44.0,Y(-20,AA)),(49.9,Y(-24,AA)),(50.1,Y(70,AA)),(51.3,Y(70,AA)),(53,Y(-60,AA))]
# acting
US.expr=[(0,'angry'),(2.75,'neutral'),(3.0,'shock'),(3.9,'flat'),(5.0,'happy'),(6.6,'smug'),(9.9,'shock'),(10.6,'angry'),(cR[-1]+.1,'happy'),(16.3,'smug'),(17.8,'angry'),(cB[-1]+.1,'happy'),(20.4,'smug'),(22.0,'shock'),(23.7,'angry'),(cA[-1],'shock'),(28.05,'angry'),(32.1,'smug'),(33.6,'angry'),(cS[-1]+.1,'happy'),(37.6,'smug'),(40.7,'flat'),(42.9,'shock'),(43.9,'happy'),(45.8,'shock'),(47.9,'angry')]
MX.expr=[(0,'flat'),(2.45,'angry'),(3.4,'smug'),(5.2,'neutral'),(8.6,'angry'),(cR[-1],'shock'),(14.5,'smug'),(16.75,'neutral'),(17.05,'shock'),(17.8,'angry'),(cB[-1],'shock'),(21.8,'smug'),(22.75,'happy'),(23.7,'angry'),(cA[-1]+.1,'happy'),(30.1,'smug'),(32.5,'shock'),(33.6,'angry'),(cS[-1],'shock'),(37.5,'sad'),(39.2,'angry'),(41.0,'flat'),(42.05,'neutral'),(45.0,'shock'),(46.4,'angry'),(51.4,'flat')]
TX.expr=[(0,'happy'),(4.9,'happy'),(6.5,'smug'),(7.5,'angry'),(8.8,'flat'),(9.95,'shock'),(10.9,'angry'),(cR[-1]+.1,'happy'),(37,'happy'),(47.2,'shock'),(48.4,'angry'),(49.9,'sad')]
US.blinks=[2.6,7.4,8.3,15.2,17.0,21.2,28.9,32.0,38.8,41.6,42.2]; MX.blinks=[4.6,5.9,7.1,9.6,15.1,15.9,22.4,30.9,31.7,38.4,40.4,41.3,43.9]; TX.blinks=[5.95,6.9,8.6,9.3]
US.gaze=[(0,(0,0)),(43.0,(0,0)),(43.2,(.2,.1)),(43.7,(0,0)),(44.9,(0,0)),(45.05,(.35,.12)),(45.35,(-.1,0)),(45.6,(.35,.1)),(45.9,(0,0))]; MX.gaze=[(0,(0,0)),(2.1,(0,0)),(2.35,(.05,-.18)),(3.1,(0,0)),(41.8,(0,0)),(42.0,(.2,.10)),(43.5,(.2,.1)),(44.1,(0,0)),(44.5,(.05,-.25)),(44.95,(.05,-.25)),(45.15,(.2,.16)),(46.2,(0,0))]
US.words('USA'); MX.words('MEX'); TX.words('TEX')
def kick(a,t,sg):
    a.dx[:,0]+=sg*(.60*pulse(t,.10)-.18*pulse(t-.24,.09)); a.leanx[:,1]+=sg*(.42*pulse(t,.09)-.25*pulse(t-.22,.09)); a.dx[:,1]-=.42*pulse(t,.12); a.dx[:,2]+=.45*pulse(t,.09)
kick(MX,KICK,1); kick(MX,KICK2,1)
m=(T>45.1)&(T<45.7); US.dx[m,0]+=.018*np.sin(T[m]*58)
# swords at rest: America's pose list is the mirror image of the left fighter's
FZ=(-1.32,-.50,.92,-.10,.12,-1)
US.swk=[(0,FZ,'s'),(.13,(-.70,-.95,1.35,.15,.15,-1),'s'),(.33,(-.42,-1.02,1.52,-2.24,.05,-1),'i'),(.95,(-.42,-1.02,1.54,-2.20,.05,-1),'l'),(1.34,(-.72,-1.0,1.30,-.35,.15,-1),'s'),(1.76,(-.55,-1.05,1.45,.35,.15,-1),'s'),(1.96,(-.42,-1.22,.80,-1.44,.05,-1),'i'),(2.40,(-.36,-1.22,.82,-1.36,.05,-1),'s')]
def RU(t,x=.98,y=-.62,z=.82,up=.32,k='s'): US.swk.append((t,(x,y,z,up,.1,-1),k))
def RM(t,x=-.98,y=-.62,z=.82,up=-.32,k='s'): MX.swk.append((t,(x,y,z,up,.1,1),k))
RU(3.0); RU(10.2); idle(US,10.7,-1,up=.3); idle(US,13.0,-1,up=.4); RU(13.6,z=1.1,up=.7); RU(16.2); RU(17.5); idle(US,17.85,-1,up=.3); idle(US,19.7,-1,up=.2); RU(20.4,.92,-.40,1.75,.05); RU(20.9,.92,-.40,1.7,.05); RU(21.5); RU(23.4); idle(US,23.85,-1,up=.3); idle(US,26.5,-1,up=.3)
RU(27.7); RU(28.7); RU(29.0,.40,-1.05,1.45,-1.25); RU(29.6,.40,-1.05,1.42,-1.2); RU(30.2,z=1.1,up=.7); RU(32.2); RU(33.0); idle(US,33.75,-1,up=.3); idle(US,36.0,-1,up=.2); RU(36.6,z=1.1,up=.7); RU(37.5); RU(40.6); LFT=(-1.22,-.55,.80,-.22,.12,-1); US.swk+=[(41.0,LFT,'s'),(46.3,LFT,'s')]; RU(47.0); RU(47.6); idle(US,48.25,-1,up=.4); idle(US,50.95,-1,up=.4); US.swk.append((51.75,FZ,'s'))
MX.swk=[(0,(-.75,.75,.95,-.5,0,1),'s'),(3.35,(-.75,.75,.95,-.5,0,1),'s')]; RM(3.62,-.95,-.45,1.5,-.35); RM(4.2); RM(8.5); RM(8.8); RM(9.55); RM(9.82,-.20,-1.10,1.35,1.18,'i'); RM(10.3,-.20,-1.10,1.33,1.14); idle(MX,10.75,1,up=.3); idle(MX,13.0,1,up=.2); RM(14.4); RM(17.4); idle(MX,17.85,1,up=.3); idle(MX,19.7,1,up=-.1); RM(21.0,z=1.1,up=-.7); RM(22.0); RM(22.82,-.92,-.4,1.75,-.05); RM(23.3,-.92,-.4,1.7,-.05); idle(MX,23.85,1,up=.3); idle(MX,26.5,1,up=.3); RM(26.9,-.92,-.4,1.75,-.1); RM(27.6,-.92,-.4,1.7,-.1); RM(29.7); RM(33.2); idle(MX,33.75,1,up=.3); idle(MX,36.0,1,up=-.1); RM(37.5,up=-.7); RM(39.3); RM(47.7); idle(MX,48.25,1,up=.4); idle(MX,50.95,1,up=.4); MX.swk.append((51.7,(-.75,.75,.95,-.5,0,1),'s'))
TX.swk=[(0,(0,0,1,0,0,1),'s')]
# ---------------------------------------------------------------- fights
fight(AA,MX,US,-1.5,1.5,cR,['high','low','mid','over'],'RLRR',-1)
fight(CC,MX,US,-1.5,1.5,cB,['mid','high','over'],'RLR',-1)
fight(CC,MX,US,-1.5,1.5,cA,['high','low','mid','over','low'],'LRLRL',1)
fight(MM,MX,US,-2.4,.6,cS,['mid','high','low','mid','over'],'RLRLR',-1,base=TER)
fight(AA,MX,US,-1.5,1.5,cN,['high','low','mid','over','high','mid'],'LRLRLR',1)
# the last one is a draw: nobody is knocked away, both step back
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
F0=((-3.25,-3.7,1.55),(.75,-.05,1.12),36)
cam(0,AA,*F0,roll=-2.5); cam(.33,AA,(-3.15,-3.62,1.42),(.70,-.05,1.05),36); cam(1.25,AA,(-2.85,-3.3,1.28),(.68,-.05,1.10),36); cam(1.97,AA,(-2.45,-2.95,1.12),(.70,-.05,1.12),35); cam(2.36,AA,(-2.2,-3.2,1.2),(.45,-.1,1.08),36.5)
cam(2.80,AA,(1.5,-6.0,1.75),(-.35,-.35,.95),39.5); cam(3.15,AA,(1.55,-5.9,1.7),(.05,-.3,.98),40); cam(3.60,AA,(1.45,-4.8,1.25),(-1.22,0,1.12),37); cam(4.30,AA,(1.2,-4.5,1.12),(-1.2,0,1.14),36.5)
cam(4.80,AA,(.6,-6.3,1.55),(2.35,-1.0,.92),39); cam(5.50,AA,(1.0,-5.7,1.15),(2.55,-1.25,.86),36); cam(6.00,AA,(.9,-5.9,1.25),(2.3,-1.0,.86),38); cam(6.60,AA,(-1.0,-5.6,1.30),(.95,-.95,.70),37); cam(7.66,AA,(-.8,-5.2,1.45),(.55,-1.0,.55),36); cam(8.25,AA,(-.6,-5.6,1.5),(.3,-.8,.62),38)
cam(8.70,AA,(1.5,-5.0,1.40),(-1.15,0,1.12),37.5); cam(9.55,AA,(1.3,-4.7,1.45),(-1.1,0,1.15),37); cam(10.02,AA,(1.5,-6.3,3.3),(3.15,.4,.30),42); cam(10.42,AA,(1.55,-6.3,3.3),(3.10,.4,.30),42); cam(10.95,AA,(.3,-6.8,1.70),(0,0,1.25),40)
cam(12.18,AA,(-1.0,-6.2,1.5),(0,0,1.25),39.5); cam(12.66,AA,(-1.3,-5.9,1.35),(-.1,0,1.35),39.5)
follow(13.05,MX,(.9,-9.2,3.4),44,flatz=1.4); follow(13.55,MX,(.7,-8.8,3.6),44,scale=.95,flatz=1.4)
cam(14.45,CC,(1.8,-5.5,1.5),(-1.18,0,1.12),37.5); cam(15.75,CC,(1.35,-5.1,1.32),(-1.12,0,1.14),36.5); cam(16.22,CC,(-1.1,-5.9,1.55),(1.2,0,1.12),38.5); cam(16.60,CC,(-1.0,-5.7,1.5),(1.0,.2,1.12),38); cam(16.98,CC,(-.35,-5.7,1.75),(.10,1.2,1.32),37); cam(17.50,CC,(-.15,-5.4,1.7),(.08,1.2,1.36),36); cam(17.98,CC,(.2,-6.8,1.7),(0,0,1.25),40); cam(19.22,CC,(1.1,-6.0,1.4),(0,0,1.32),39.5)
cam(19.62,CC,(.7,-7.6,3.2),(.0,.6,.9),43); cam(20.10,CC,(.1,-7.8,3.6),(.4,.6,.8),43); cam(20.65,CC,(-.9,-6.3,1.75),(1.15,-.3,.88),39); cam(21.45,CC,(-.7,-5.9,1.55),(1.1,-.3,.90),38.5)
cam(21.95,CC,(1.2,-6.1,1.6),(-1.9,.1,1.1),40); cam(22.80,CC,(.8,-5.6,1.45),(-1.55,0,1.15),38.5); cam(23.35,CC,(.1,-7.0,1.8),(.1,.3,1.15),41); cam(23.95,CC,(.3,-6.7,1.7),(0,0,1.25),40); cam(25.35,CC,(-.8,-6.2,1.5),(0,0,1.25),39.5); cam(26.26,CC,(-1.2,-5.9,1.38),(.1,0,1.38),39.5)
follow(26.70,US,(.6,-9.6,2.6),45,scale=.8,zoff=.2); follow(27.12,US,(.4,-10.5,2.4),45,scale=.6,zoff=.0); follow(27.58,US,(-.6,-11.0,2.4),44,scale=.36,zoff=.2)
sx=shipx
cam(28.00,SS,(sx(28.0)-2.6,-6.3,2.3),(sx(28.0)+.25,0,1.75),41); cam(29.05,SS,(sx(29.05)-2.3,-5.5,1.9),(sx(29.05)+.2,0,1.72),39); cam(29.60,SS,(sx(29.6)-2.2,-6.6,2.4),(sx(29.6),0,1.7),41)
cam(30.40,MM,(.4,-6.7,2.75),(-2.2,0,2.45),40.5); cam(31.45,MM,(.1,-6.1,2.45),(-2.25,0,2.48),39); cam(31.95,MM,(.6,-7.3,1.7),(2.25,0,1.2),41.5); cam(32.45,MM,(.7,-7.2,1.7),(1.95,0,1.25),41.5); cam(32.98,MM,(.9,-7.9,2.0),(.95,0,1.45),43); cam(33.70,MM,(.1,-7.6,2.7),(-.7,0,2.30),42); cam(34.25,MM,(-.7,-6.8,2.75),(-.9,0,2.58),40.5); cam(35.64,MM,(-1.9,-6.3,2.45),(-.8,0,2.68),39.5)
follow(36.10,MX,(.9,-9.4,4.4),45,scale=.85,flatz=2.0); follow(36.65,MX,(.7,-9.2,5.0),45,scale=.95,flatz=1.6); follow(37.08,MX,(.8,-8.4,5.0),45,scale=1,flatz=1.0)
cam(37.48,AA,(-.3,-6.9,3.1),(.3,0,.95),42); cam(37.85,AA,(-1.3,-5.7,1.5),(1.25,0,1.10),38); cam(39.0,AA,(-1.1,-5.3,1.35),(1.25,0,1.12),37); cam(39.45,AA,(1.5,-5.3,1.4),(-1.2,0,1.12),37.5); cam(40.45,AA,(1.2,-4.9,1.3),(-1.18,0,1.14),36.5); cam(40.98,AA,(-1.0,-6.4,1.65),(2.05,.1,1.12),40.5); cam(42.05,AA,(-.8,-6.3,1.6),(2.2,.1,1.14),40.5)
cam(42.60,AA,(1.6,-5.2,1.4),(-1.15,0,1.13),37.5); cam(43.45,AA,(1.3,-5.0,1.35),(-1.1,0,1.14),37); cam(43.98,AA,(-.8,-6.7,1.75),(1.95,.1,1.22),42); cam(45.35,AA,(-.6,-6.5,1.7),(1.98,.1,1.28),42); cam(45.80,AA,(1.4,-5.1,1.35),(-1.2,0,1.15),37.5); cam(46.75,AA,(1.3,-5.7,1.55),(-.75,-.2,1.05),39.5); cam(47.30,AA,(.8,-6.4,1.95),(.1,-.2,1.05),41.5)
cam(47.72,AA,(.1,-8.6,3.9),(0,1.6,.7),44); cam(48.35,AA,(-.2,-6.9,1.8),(0,0,1.22),40.5); cam(49.8,AA,(-1.0,-6.3,1.55),(0,0,1.24),40); cam(50.66,AA,(-1.5,-5.9,1.5),(.1,0,1.22),40); cam(51.35,AA,(-2.5,-4.7,1.5),(.5,0,1.14),38); cam(51.95,AA,*F0,roll=-2.5); cam(TOTAL+.01,AA,*F0,roll=-2.5)
EYE,TGT=finish_camera([(c,1.5 if c in(cR[-1],cB[-1],cA[-1],cS[-1]) else .55) for c in cR+cB+cA+cS+cN]+[(.33,.9),(1.96,.5),(KICK,.7),(KICK2,.7),(7.64,.4),(14.26,.8),(16.05,.7),(27.95,.7),(37.34,.8),(37.46,.6)])
# ---------------------------------------------------------------- helpers for everything else that moves
BEAT=.46896
WIN=dict(A=[(0,14.3),(35.6,53)],C=[(12.6,28.4)],S=[(26.1,37.0)],M=[(26.2,37.6)])
def put(o,p,rz=0,s=1): o.location=tuple(p); o.rotation_euler=(0,0,rz); o.scale=(s,)*3; return o
def vis(o,*w):
    v=np.ones(N)
    for a,b in w: v[(T>=a)&(T<=b)]=0
    if o.type!='EMPTY':
        cb=_bag(o); old=cb.fcurves.find('hide_render'); old and cb.fcurves.remove(old); bake(o,'hide_render',v,const=True)
    for ch in o.children: vis(ch,*w)
class Puppet:
    """anything that hops or walks along a list of moves"""
    def __init__(s,obs,start,sc,yaw): s.o=obs; s.p=start; s.sc=sc; s.y=yaw; s.m=[]; s.bob=np.zeros(N); s.tilt=np.zeros((N,2))
    def go(s,t0,t1,p,h=.4,k='l'): s.m.append((t0,t1,np.asarray(p,float),h,k)); return s
    def path(s):
        p=np.repeat(np.asarray(s.p)[None],N,0); cur=np.asarray(s.p)
        for t0,t1,q,h,k in sorted(s.m,key=lambda m:m[0]): m=T>=t0; u=(T[m]-t0)/(t1-t0); p[m]=cur+(q-cur)*ease(u,k)[:,None]; uu=np.clip(u,0,1); p[m,2]+=4*h*uu*(1-uu); cur=q
        p[:,2]+=s.bob; return p
    def bake(s):
        s.W=s.path(); bake_obj(s.o,loc=s.W,rot=np.stack([s.tilt[:,0],s.tilt[:,1],s.y if hasattr(s.y,'__len__') else np.full(N,s.y)],1)); s.o.scale=(s.sc,)*3
def cheer(ph,am): return am*np.abs(np.sin(pi*(T/BEAT+ph)))**1.5
def ground_pt(st,x,y,lift=0): p=st(x,y,0); p[2]=max(0,gz(p[0],p[1]))+lift*st.s; return p
mu=A.mini1846('mini_u','usa',C['army']); mm=A.mini1846('mini_m','mexico',C['army']); ml=A.mini1846('mini_l','mexico',C['army'],'lance')
for o in(mu,mm,ml): o.location=(0,0,-50)
def soldier(base,p,sc,yaw,wins,cheers=()):
    o=link(bpy.data.objects.new('sold',base.data),C['army']); pp=Puppet(o,np.asarray(p)+np.array([0,0,sc*.98]),sc,yaw); ph=rnd.rand(); pp.bob=cheer(ph*.18,.06*sc); pp.ph=ph
    for c0,c1,am in cheers: m=(T>c0)&(T<c1); pp.bob=np.where(m,cheer(ph*.25,am*sc)*np.minimum(1,np.minimum((T-c0)/.3,(c1-T)/.3)),pp.bob)
    pp.tilt[:,1]=.06*np.sin(2*pi*T/BEAT/2+ph*6); vis(o,*wins); return pp
troops=[]; up=lambda p,s_: np.asarray(p)+np.array([0,0,s_*.98])
fc=[(11.0,13.4,.6),(36.4,38.0,.7),(48.3,50.8,.55)]
for i in range(18): x,y=1.7+(i%6)*.98+rnd.uniform(-.2,.2),3.0+(i//6)*1.1+rnd.uniform(-.25,.25); troops.append(soldier(mu,ground_pt(AA,x,y),.42,r(-34+rnd.uniform(-10,10)),WIN['A'],fc+[(5.4,6.4,.7)]))
for i in range(18): x,y=-1.9-(i%6)*.98+rnd.uniform(-.2,.2),2.8+(i//6)*1.1+rnd.uniform(-.25,.25); troops.append(soldier(mm,ground_pt(AA,x,y),.40,r(36+rnd.uniform(-10,10)),WIN['A'],fc+[(3.2,4.2,.7),(47.2,48.3,1.0)]))
# fifty tiny men guard California, until they see who is coming
fifty=[]
for i in range(50):
    cx,cy=i%10,i//10; x,y=-.75+cx*.40+rnd.uniform(-.04,.04),-1.62-cy*.30+rnd.uniform(-.03,.03); st0=ground_pt(CC,7.0+cx*.35,-2.0-cy*.35); q=soldier(mu,st0,.125*CC.s,CC.rot+r(-6),[(19.4,25.2)]); n_=7; t0=19.72+.010*i; d=ground_pt(CC,x,y); s0=up(st0,q.sc); s1=up(d,q.sc)
    for k in range(n_): q.go(t0+k*.135,t0+(k+1)*.135-.01,s0+(s1-s0)*(k+1)/n_,.13)
    t1=22.62+.012*(i%10)+.05*rnd.rand(); q.go(t1-.32,t1-.12,s1,.16); e=up(ground_pt(CC,8.6+rnd.uniform(-.4,.8),-2.2-cy*.3),q.sc)
    for k in range(9): q.go(t1+k*.125,t1+(k+1)*.125-.01,s1+(e-s1)*(k+1)/9,.12)
    q.y=track([(0,CC.rot+r(60*0-60)),(t0+.9,CC.rot+r(-60)),(t0+1.05,CC.rot+r(rnd.uniform(-10,4))),(21.75,CC.rot+r(-4)),(21.95,CC.rot+r(-52)),(t1-.1,CC.rot+r(-52)),(t1+.05,CC.rot+r(82)),(53,CC.rot+r(82))]); fifty.append(q)
# Mexico City: the guard on the terrace, and the landing
for i in range(9): x,y=-3.75-(i%3)*.62+rnd.uniform(-.1,.1),-.7+(i//3)*.85+rnd.uniform(-.1,.1); troops.append(soldier(mm,MM(x,y,TER),.36*MM.s,r(38+rnd.uniform(-8,8)),WIN['M'],[(30.4,31.7,.6),(33.8,35.6,.6)]))
land=[]
for i in range(20):
    x,y=(4.35 if i<5 else 2.45)+(i%5)*(.34 if i<5 else .72)+rnd.uniform(-.08,.08),(-1.55 if i<5 else 1.15+((i-5)//5)*.80)+rnd.uniform(-.1,.1); s_=.36*MM.s; a_=SS(-3.2+rnd.uniform(0,6),rnd.uniform(1.0,5.5),.5); q=soldier(mu,a_,s_,r(-40+rnd.uniform(-8,8)),[(29.97,37.0)],[(33.7,35.6,.5),(35.7,36.9,.9)]); e=up(ground_pt(MM,x,y),s_); s0=up(a_,s_); t0=29.95+.03*i; n_=6
    for k in range(n_): u=(k+1)/n_; p=s0+(e-s0)*u; p[2]=max(0,gz(p[0],p[1]))+s_*.98; q.go(t0+k*.27,t0+(k+1)*.27-.02,p,.42)
    q.sg=(x,y); land.append(q)
exec(open('story2.py').read())
