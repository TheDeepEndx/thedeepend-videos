# ================================================================ cats
CP=A.cat_parts(C['cats'])
for k in('walk','sit','head','leg','tail','tailsit'): CP[k].location=(0,0,-60)
ce,ct,co_=material('cat_eye'); GLOW=track([(0,.55),(40.75,.55),(41.05,7.0),(42.6,7.0),(43.6,1.2)]); cb=principled(ct,Base_Color=rgb('#c9e348'),Roughness=.12,Coat_Weight=1.0); ct.put(cb.inputs['Emission Color'],rgb('#d8ff3a')); ct.link(nval(ct,'glow',GLOW),cb.inputs['Emission Strength']); ct.link(cb.outputs[0],co_.inputs[0])
CM=[A.cat_mat('black','#141418'),A.cat_mat('orange','#e08a3a','#b45a1e',white=True),A.cat_mat('grey','#8f949c','#5f646c'),A.cat_mat('cream','#ead6b4'),A.cat_mat('sand','#c79a62','#7d5630'),A.cat_mat('choco','#6b4630')]
def bez(p,u):   # smooth path through points
    p=np.asarray(p,float); f=PchipInterpolator(np.linspace(0,1,len(p)),p); return f(u)
class Cat:
    def __init__(s,i,start,sc,yaw=0): s.w=A.cat(f'cat{i}',CP,CM[i%6],ce,C['cats'],'walk',sc); s.s=A.cat(f'cat{i}s',CP,CM[i%6],ce,C['cats'],'sit',sc); s.p=np.asarray(start,float); s.yaw0=yaw; s.runs=[]; s.sits=[]; s.sc=sc; s.look=[(0,0.0)]; s.turn=[]; s.i=i
    def run(s,t0,t1,pts,h=0): s.runs.append((t0,t1,[np.asarray(q,float) for q in pts],h)); return s
    def bake(s,a,b):
        p=np.repeat(s.p[None],N,0); sp=np.zeros(N); yaw=np.full(N,s.yaw0,float); cur=s.p; air=np.zeros(N)
        for t0,t1,pts,h in s.runs:
            m=T>=t0; u=np.clip((T[m]-t0)/(t1-t0),0,1); e=u if h else np.where(u<.8,u*1.08,.864+(1-.864)*(1-(1-(u-.8)/.2)**1.6)); q=bez([cur]+pts,np.clip(e,0,1)); q[:,2]+=4*h*u*(1-u); p[m]=q; cur=pts[-1]
            dd=np.gradient(q[:,:2],axis=0); v=np.linalg.norm(dd,axis=1)*FPS; mv=(u<1)&(u>0); idx=np.flatnonzero(m); yy=np.arctan2(dd[:,0],-dd[:,1]); yaw[idx[mv]]=yy[mv]; 
            if mv.any(): yaw[idx[~mv]]=yy[mv][-1]
            sp[idx]=np.where(mv,v,0); air[idx]=np.where(mv,h,0)
        yaw=np.unwrap(yaw)
        for (t0,t1,y) in s.turn:       # turn on the spot to look at something
            m=T>=t0; u=ss((T[m]-t0)/(t1-t0)); d=(y-yaw[m]+pi)%(2*pi)-pi; yaw[m]=yaw[m]+d*u
        k=np.exp(-np.linspace(-2,2,5)**2); k/=k.sum(); yaw=np.convolve(np.pad(yaw,2,'edge'),k,'valid')
        g=np.maximum(ground(p[:,0],p[:,1]),0); z=np.where(air>0,p[:,2],g); z=np.where(p[:,2]>g+.4,p[:,2],z); ph=2*pi*np.cumsum(np.clip(sp,0,9)*.62/s.sc)/FPS*.55; amp=np.clip(sp/3.2,0,1)
        sit=np.zeros(N,bool)
        for t0,t1 in s.sits: sit|=(T>=t0)&(T<t1)
        hop=np.zeros(N)
        for t0,t1 in s.sits: hop+=.10*np.clip(1-np.abs(T-t0)/.12,0,1)+.08*np.clip(1-np.abs(T-t1)/.12,0,1)
        loc=np.stack([p[:,0],p[:,1],z+hop+.05*amp*np.abs(np.sin(ph))*s.sc],1); on=(T>=a)&(T<=b); lk=track(s.look)
        for c,show in((s.w,on&~sit),(s.s,on&sit)):
            bake_obj(c['root'],loc=loc,rot=np.stack([-.10*amp*np.cos(ph)*(1 if c is s.w else 0),0*T,yaw],1)); hv=np.where(show,0.,1.)
            for o in[c['body'],c['tail'],*c['legs'],*[q for q in c['head'].children]]: bake(o,'hide_render',hv,const=True)
            bake_obj(c['head'],rot=np.stack([.08*np.sin(T*1.7+s.i)+.1*amp,.10*np.sin(T*1.1+s.i*2),lk+.18*np.sin(T*.9+s.i*1.3)*(np.abs(lk)<.05)],1))
        for l,f in zip(s.w['legs'],(0,.45,pi,pi+.45)): bake_obj(l,rot=np.stack([np.where(air>0,(-1.0 if f<1 else 1.0),.85*amp*np.sin(ph+f)),0*T,0*T],1))
        bake_obj(s.w['tail'],rot=np.stack([-.35*amp+.1*np.sin(T*2.1+s.i),0*T,.35*np.sin(T*2.6+s.i*1.7)],1)); bake_obj(s.s['tail'],rot=np.stack([0*T,0*T,.12*np.sin(T*2.2+s.i)],1)); s.P=loc
def Ez(x,y,z=None): p=ground_pt(E,x,y); return p if z is None else np.array([p[0],p[1],p[2]+z])
spots=[(-3.0,-1.5),(-2.35,-1.75),(-1.65,-1.62),(-.95,-1.75),(-.3,-1.45),(-3.35,-.75),(-3.1,.75),(-2.7,1.45),(-1.9,1.7),(-1.1,1.75),(-.35,1.6),(.35,1.95),(-3.9,-1.35),(-3.9,.1),(.45,-1.95),(-2.0,-2.35),(-.65,-2.45),(-3.6,1.5),(-2.4,2.3),(-.8,2.45),(1.15,-1.9),(1.2,2.1),(-4.4,.95),(2.0,-1.95),(-4.6,-.6),(.1,-2.75)]
CATS=[]; ENDY=lambda x,y,tx,ty: math.atan2(tx-x,-(ty-y)); nl=nr=nf=0; ROW=[(-1.5,-3.5),(.45,-3.75),(2.5,-3.45),(-.55,-3.35),(1.5,-3.55),(-2.5,-3.2),(3.4,-3.2),(-3.3,-2.6),(4.2,-2.6)]
for i,(x,y) in enumerate(spots):
    sx,sy=4.2+rnd.uniform(0,3.2),rnd.uniform(-1.6,2.8); side=-1 if y<0 else 1; c=Cat(i,Ez(sx,sy),rnd.uniform(.88,1.12)); t0=2.72+.035*i+rnd.uniform(0,.12); t1=t0+1.05+.10*abs(x-3.5)*.9; way=Ez(1.5+rnd.uniform(-.2,.4),side*rnd.uniform(1.30,1.75)); c.run(t0,t1,[way,Ez(x+.5,y*1.02),Ez(x,y)]); c.turn=[(t1-.05,t1+.30,ENDY(x,y,-1.5,0))]
    front=y<-1.2 and -2.9<x<2.2; bx,by=x,y; dt=.02*(i%6)
    if front:      # make room for the sword fight, come back later, make room again
        if x<-.8: nl+=1; bx,by=-2.75-.42*(nl%4),-1.0-.38*nl
        else: nr+=1; bx,by=2.75+.40*(nr%3),-1.35-.42*nr
        c.sits=[(t1+.22+.05*(i%4),6.40+dt),(7.15+dt,20.0),(22.0,40.72+.012*i)]; c.run(6.42+dt,6.98+dt,[Ez((x+bx)/2,min(y,by)-.35),Ez(bx,by)]); c.turn.append((6.98+dt,7.2+dt,ENDY(bx,by,0,0))); c.run(20.1,21.5,[Ez(x,y)]); c.run(42.0+dt,42.52+dt,[Ez((x+bx)/2,min(y,by)-.35),Ez(bx,by)]); c.turn.append((42.52+dt,42.75+dt,ENDY(bx,by,.3,0)))
    else: c.sits=[(t1+.22+.05*(i%4),40.72+.012*i)]; c.turn.append((6.6+.02*i,6.9+.02*i,ENDY(x,y,0,0)))
    c.turn+=[(40.62+.010*i,40.90+.010*i,ENDY(x,y,2.1,-1.7)),(41.45,41.75,ENDY(x,y,1.5,0))]
    if i%3==0 and x>-3.2 or i in(1,8,10):        # these throw themselves at Persia
        a=43.62+.03*(i%7); tgt=E(1.9+rnd.uniform(-.3,.5),rnd.uniform(-.4,.3),rnd.uniform(1.0,2.0)); s_=-1 if by<0 else 1; c.run(43.28,a,[Ez(bx+(1.3-bx)*.55,s_*max(1.25,abs(by)*.8))]); c.run(a,a+.24,[tgt],.35); c.run(a+.24,a+.62,[Ez(1.9+rnd.uniform(-.6,1.0),s_*rnd.uniform(1.5,2.2))],.25); 
        if front: bx,by=ROW[nf%len(ROW)]; nf+=1
        ta=45.35 if front else 44.75; c.run(ta+.05*(i%5),ta+1.0+.05*(i%5),[Ez(bx,by)])
        c.sits.append((ta+1.3+.04*(i%5),49.70+.01*i)); c.turn+=[(ta+1.0+.05*(i%5),ta+1.25+.05*(i%5),ENDY(bx,by,.7,0))]
    elif front: c.sits.append((43.9,45.3)); c.turn+=[(43.85,44.15,ENDY(bx,by,3.0,0))]; bx,by=ROW[nf%len(ROW)]; nf+=1; c.run(45.35+dt,46.35+dt,[Ez(bx,by)]); c.turn+=[(46.35+dt,46.6+dt,ENDY(bx,by,.7,0))]; c.sits.append((46.65+dt,49.70+.01*i))
    else: c.sits.append((43.9,49.70+.01*i)); c.turn+=[(43.85,44.15,ENDY(bx,by,3.0,0)),(46.2,46.6,ENDY(bx,by,.7,0))]
    te=49.74+.008*i
    if by<-1: c.run(te,te+.85,[Ez(bx*1.35-(.8 if bx<.3 else -.8),by-1.2),Ez(-6.5 if bx<.3 else bx+3.2,-7.0-abs(bx)*.2)])
    elif bx<.4: c.run(te,te+1.0,[Ez(bx-2.2,by*.8),Ez(-10.5,.6+.05*i)])
    else: c.run(te,te+.95,[Ez(bx+2.0,by+.6),Ez(bx+7,by+2.5)])
    CATS.append(c)
# three that jump right over Persia, one of them lands on Egypt's head
for j,(ex,ey) in enumerate(((-3.5,-1.95),(-1.3,-2.0),(-.2,2.9))):
    i=len(spots)+j; c=Cat(i,Ez(4.6+j*.5,.3-.3*j),1.05); a=2.98+j*.16; c.run(a-.55,a,[Ez(2.75,.1-.1*j)]); c.run(a,a+.34,[E(1.35,-.05-.12*j,2.12)],.45); c.run(a+.38,a+.80,[Ez(-.1-.3*j,-.75 if j<2 else 1.1)],.75)
    if j==1: c.run(a+.95,a+1.40,[E(-1.62,.05,2.02)],.55); c.sits=[(a+1.45,6.80)]; c.turn=[(a+1.40,a+1.6,-.5)]; c.run(6.82,7.18,[Ez(-3.0,-1.2)],.6); c.run(7.2,7.8,[Ez(-3.9,-2.0)]); c.sits.append((7.95,40.7))
    else: c.run(a+.86,a+1.5,[Ez(ex,ey)]); c.sits=[(a+1.7,40.7+.02*j)]; c.turn=[(a+1.5,a+1.7,ENDY(ex,ey,-1.5,0))]
    fx_,fy_=(-3.9,-2.0) if j==1 else (ex,ey); c.turn.append((40.65,40.95,ENDY(fx_,fy_,2.1,-1.7))); c.sits.append((43.9,49.8)); c.run(49.76,50.75,[Ez(fx_-2,fy_*.6),Ez(-10.5,.4+j*.3)]); CATS.append(c)
for c in CATS: c.bake(2.3,51.2)
# ================================================================ ships
def bobv(k,am): return am*np.sin(2*pi*T*.42+k)
GS=A.galley('gship',C['sea'],emblem='#1668c8'); PS=A.galley('pship',C['sea'],L=4.0,W=.92,sail='#8c1a34',stripe='#c8922a',emblem='#f2c04a',hull='#5a2a22')
K=2.4*S.s; adv=track([(0,0),(34.10,0),(34.60,.62),(36.60,.62),(37.2,.62)])
def ship(g,x,yaw,sgn,ph,pw):
    p=np.repeat(S(x,.28,0)[None],N,0); d=(adv*sgn+(-.22*sgn)*np.where(T>=cS[0],np.exp(-np.maximum(T-cS[0],0)*3)*np.sin(np.maximum(T-cS[0],0)*14),0))*S.s; p[:,1]+=d; p[:,2]=.04*K+bobv(ph,.030*S.s)
    rl=.030*np.sin(2*pi*T*.42+ph+1)+.10*ring(cS[0],sgn*.8,3,9)
    if sgn<0: rl+=track([(0,0),(cS[-1],0),(cS[-1]+1.4,1.0)]); p[:,2]-=track([(0,0),(cS[-1]+.3,0),(cS[-1]+2.2,1.4*S.s)])
    bake_obj(g['root'],loc=p,rot=np.stack([.02*np.sin(2*pi*T*.36+ph),rl,np.full(N,yaw)],1)); g['root'].scale=(K,)*3
    for o,s_ in zip(g['oars'],(-1,1)): a=2*pi*T*1.066; o.rotation_mode='XYZ'; w_=pw; bake_obj(o,rot=np.stack([.30*np.sin(a)*w_,s_*(.10+.16*np.cos(a)*w_),0*T],1))
    g['sail'].rotation_mode='XYZ'; bake_obj(g['sail'],scale=np.stack([1+0*T,1+.16*np.sin(T*2.3+ph)+.06*np.sin(T*5.1),1+0*T],1))
    for o in(g['hull'],g['trim'],g['sail'],*g['oars']): vis(o,20.0,39.0) if not o.children else None
ship(GS,-5.0,S.rot+pi/2,1,0.3,track([(0,.6),(33.9,.6),(34.2,1),(34.8,1),(35.2,.1)])); ship(PS,5.45,S.rot-pi/2,-1,1.7,track([(0,.8),(33.9,.8),(34.2,1),(34.8,1),(35.2,.1),(36.6,0)]))
for a,ph,t0,t1 in((GR,.3,27.5,38),(PE,1.7,30.0,36.6)): a.dx[:,2]+=np.where((T>=t0)&(T<=t1),bobv(ph,.03),0)
fp=A.small_ship('fleet_p',C['sea'],'#9c1c38','#c8922a'); fb=bpy.data.objects.new('fleet_b',fp.data); fg=A.small_ship('fleet_g',C['sea'],'#f5efe0','#1668c8'); fp.location=fg.location=(0,0,-60)
def boat(base,keys,yaws,sc,ph,tilt=None,sink=None):
    k=track([(t,S(x,y,0),'l' if j else 's') for j,(t,x,y) in enumerate(keys)])
    # never through the lens, never between the camera and the one who talks or fights
    d=k-EYE; h=np.hypot(d[:,0],d[:,1])/S.s; g=TGT-EYE; gd=np.hypot(g[:,0],g[:,1])/S.s; an=np.degrees(np.abs(np.angle((d[:,0]+1j*d[:,1])*np.conj(g[:,0]+1j*g[:,1])))); low=EYE[:,2]/S.s<4.4; tt=(T>27)&(T<37)
    talk=((T>27.5)&(T<30.9))|((T>31.75)&(T<32.9))|((T>34.0)&(T<37))
    if base is fp and ((tt&low&(h<2.3)).any() or (talk&(an<19)&(h<gd-.8)).any()): return None
    o=link(bpy.data.objects.new('boat',base.data),C['sea']); k[:,2]=bobv(ph,.04*S.s)+.03*S.s; yw=S.rot+track(yaws); rl=.05*np.sin(2*pi*T*.45+ph)+(tilt if tilt is not None else 0)
    if sink: k[:,2]-=track([(0,0),(sink,0),(sink+2,1.5*S.s)]); rl+=track([(0,0),(sink,0),(sink+1.5,1.1*(1 if ph>3 else -1))])
    bake_obj(o,loc=k,rot=np.stack([.05*np.sin(2*pi*T*.38+ph*2),rl,yw],1)); o.scale=(sc*S.s,)*3; vis(o,24.0,39.0); return o
JAM=33.33; n=0
for gx in range(12):
    for gy in range(13):
        ex,ey=3.5+gx*.52+rnd.uniform(-.14,.14)+(gy%2)*.26,-1.35-gy*.60+rnd.uniform(-.15,.15); 
        if ex>9.3: continue
        mx=-3.6+gx*.86+(gy%2)*.43+rnd.uniform(-.08,.08); my_=-3.6-gy*1.45+rnd.uniform(-.12,.12); sx,sy=mx*1.1+.8,my_-9.5; h=lambda a,b: math.atan2(b[0]-a[0],-(b[1]-a[1])); y1=h((sx,sy),(mx,my_)); y2=h((mx,my_),(ex,ey)); y2=y1+(y2-y1+pi)%(2*pi)-pi; tj=JAM-.25+.06*gy+rnd.uniform(-.05,.05); ph=rnd.uniform(0,6)
        tl=ring(tj,.34*(1 if rnd.rand()<.5 else -1),2.2,8)+track([(0,0),(tj,0),(tj+.5,rnd.uniform(-.22,.22))])
        for sh_ in(0,.7,-.7,1.4,-1.4,2.1,-2.1,2.9,-2.9):
          ok=boat(fp,[(27.0,sx+sh_*1.4,sy),(31.35,mx+sh_,my_),(tj,ex,ey),(tj+.35,ex+rnd.uniform(-.12,.12),ey+rnd.uniform(-.1,.1))],[(0,y1),(31.45,y1),(32.2,y2),(tj,y2),(tj+.3,y2+rnd.uniform(-1.0,1.0))],.52,ph,tl,36.7+rnd.uniform(0,.5) if rnd.rand()<.5 else None) is not None
          if ok: n+=1; break
for x,y in((-4.2,2.3),(-6.0,2.9),(-7.6,1.9),(-5.0,-3.4),(-7.4,-2.6),(-9.0,.4)): boat(fg,[(27.0,x-1.2,y),(33.5,x-.4,y),(34.6,x+.9,y),(38,x+1.6,y)],[(0,pi/2)],1.05,rnd.uniform(0,6))
print('boats',n)
# the rest of the thousand: out on the open sea behind them, from the start
nb=0
for gx in range(20):
    for gy in range(12):
        x=-17+gx*1.55+(gy%2)*.77+rnd.uniform(-.38,.38)+gy*.12; y=9.8+gy*2.55+rnd.uniform(-.7,.7); qq=[S(x+dx,y+dy,0) for dx in(-1.2,0,1.2) for dy in(-3.2,0,1.2)]
        if max(gz(q[0],q[1]) for q in qq)>-.0005 or x>11: continue
        boat(fg if 0 else fb,[(27.0,x,y),(38,x+rnd.uniform(-.1,.1),y-2.2)],[(0,rnd.uniform(-.16,.16))],rnd.uniform(.74,.92),rnd.uniform(0,6)); nb+=1
print('boats behind',nb)
# ================================================================ arrows
am=A.arrow_mesh('arrow',C['fx']); am.location=(0,0,-60); av=np.array([v.co[:] for v in am.data.vertices]); af=[tuple(p.vertices) for p in am.data.polygons]; ami=[p.material_index for p in am.data.polygons]
vv=[];ff=[];mm=[]; k=0
for i in range(230): o_=np.array([rnd.uniform(-3.4,3.4),rnd.uniform(-3.4,3.4),rnd.normal(0,1.6)]); vv.append(av*np.array([1.5,1.5,1.25])+o_); ff+=[tuple(j+k for j in f) for f in af]; mm+=ami; k+=len(av)
vol=mesh_obj('volley',np.concatenate(vv),ff,(M['shaft'],M['iron'],M['feather']),matidx=mm,smooth=False,col=C['fx']); vol.location=(0,0,-60)
def zq(v):   # turn +Z into the flight direction
    v=v/np.linalg.norm(v,axis=1)[:,None]; x=np.cross(v,[.3,.2,1.0]); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(v,x); return R3.from_matrix(np.stack([x,y,v],-1)).as_quat()[:,[3,0,1,2]]
for i in range(22):
    o=link(bpy.data.objects.new('vol',vol.data),C['fx']); t0=18.95+.115*i; L_=1.75; y0=rnd.uniform(3,15); a_=G(9+rnd.uniform(-1,3),y0,-1.5); b_=G(-10+rnd.uniform(-2,2),y0*.8-1.0,-1.0); h=rnd.uniform(4.2,6.6)+y0*.18; u=(T-t0)/L_; p=a_+(b_-a_)*u[:,None]; p[:,2]+=4*h*G.s*u*(1-u); v=np.repeat((b_-a_)[None],N,0); v[:,2]+=4*h*G.s*(1-2*u); on=(u>=0)&(u<=1); f=np.clip(u,0,1); p=np.where(on[:,None],p,np.where(u[:,None]<0,p[np.argmax(on)],p[np.flatnonzero(on)[-1]])); vq=np.where(on[:,None],v,v[np.argmax(on)]); bake_obj(o,loc=p,quat=zq(vq)); o.scale=(G.s*.8,)*3; vis(o,t0,t0+L_)
dirn=unit(np.array([*(-1.0*G.r+(-.25)*G.d),-1.9]))
def fall(p,t,sc=.95):
    o=link(bpy.data.objects.new('arr',am.data),C['fx']); q=np.asarray(p)-dirn*.30*G.s; d=np.maximum(t-T,0); loc=q-dirn*(d*15*G.s)[:,None]; wob=.10*np.where(T>=t,np.exp(-np.maximum(T-t,0)*9)*np.sin(np.maximum(T-t,0)*60),0); bake_obj(o,loc=loc,quat=zq(dirn+wob[:,None]*np.array([.6,.3,0]))); o.scale=(G.s*sc,)*3; vis(o,t-.75,27.6); return o
n=0
while n<85:
    x,y=rnd.uniform(-5.2,4.4),rnd.uniform(-2.7,4.6)
    if min(math.hypot(x+1.45,y),math.hypot(x-1.45,y))<1.25 or (abs(y)<.95 and abs(x)<1.6 and rnd.rand()<.8): continue
    fall(ground_pt(G,x,y),21.0+rnd.uniform(0,2.1)); n+=1
for i in range(9):                                        # these hit the shield over his head and stay in it
    o=link(bpy.data.objects.new('sharr',am.data),C['fx']); o.parent=GR.sh; an,ra=rnd.uniform(0,6.28),rnd.uniform(.08,.52); q=np.array([ra*math.cos(an),-.16-.16,ra*math.sin(an)]); t=21.45+.13*i; d=np.maximum(t-T,0); n_=np.array([.25,-1,.1]); bake_obj(o,loc=q+(d*17)[:,None]*n_); o.rotation_mode='QUATERNION'; o.rotation_quaternion=tuple(zq(np.array([[-.25,1,-.1]]))[0]); o.scale=(1.0,)*3; vis(o,t-.6,27.4)
# ================================================================ sparks, flashes, dust, water
class Pool:
    def __init__(s,name,mesh,n): s.o=[link(bpy.data.objects.new(f'{name}{i}',mesh),C['fx']) for i in range(n)]; s.loc=np.zeros((n,N,3)); s.loc[...,2]=-60; s.q=np.zeros((n,N,4)); s.q[...,0]=1; s.sc=np.zeros((n,N,3)); s.used=np.zeros((n,N),bool)
    def add(s,t0,life,fl,fs,fq=None):
        a=max(0,int(math.floor(t0*FPS+1e-6))); b=min(N,a+int(life*FPS)+1)
        if a>=N: return
        for i in range(len(s.o)):
            if not s.used[i,max(0,a-2):b+2].any(): break
        else: return
        t=T[a:b]-t0; s.used[i,a:b]=True; s.loc[i,a:b]=fl(t); s.sc[i,a:b]=fs(t); s.loc[i,b-1:b+1]=s.loc[i,b-1]; 
        if a>0: s.loc[i,a-1]=s.loc[i,a]
        if fq is not None: s.q[i,a:b]=fq(t); s.q[i,max(0,a-1)]=s.q[i,a]
    def bake(s):
        for i,o in enumerate(s.o): bake_obj(o,loc=s.loc[i],quat=s.q[i],scale=s.sc[i])
spm=mesh_obj('spm',*box(.020,.020,1,(0,0,0)),(M['spark'],),col=C['fx']); spm.location=(0,0,-60); sparks=Pool('spark',spm.data,130)
st_=[]; 
for i in range(22):
    a=2*pi*i/22+rnd.uniform(-.09,.09); L_=rnd.uniform(.38,1.12)*(1.0 if i%4 else 1.25); w_=rnd.uniform(.014,.028); d_=np.array([math.cos(a),0,math.sin(a)]); n_=np.array([-math.sin(a),0,math.cos(a)]); st_.append(([tuple(n_*w_),tuple(d_*L_),tuple(-n_*w_),(0,-.02,0)],[(0,1,3),(1,2,3)]))
v_,f_,_=join(st_+[sphere(.10,14,8)]); stm=mesh_obj('star',v_,f_,(M['flash'],),smooth=False,col=C['fx']); stm.location=(0,0,-60); stars=Pool('star',stm.data,4)
fl=bpy.data.lights.new('clash','POINT'); fl.shadow_soft_size=.12; flo=link(bpy.data.objects.new('clash',fl)); fE=np.zeros(N); fP=np.repeat(np.array([[0,0,-60.]]),N,0)
for c,p,sc_,big in CLASHP:
    f0=int(round(c*FPS)); fr=frz(c); ident=(math.cos(fr/2),0,0,math.sin(fr/2)); cv=EYE[f0]-p; cv/=np.linalg.norm(cv); pf=p+cv*.25*sc_
    stars.add(c,.14,lambda t:np.repeat(pf[None],len(t),0),lambda t:np.repeat((sc_*big*.95*np.array([1.0,.86,.55,.28,.10,.0])[np.clip(np.round(t*FPS).astype(int),0,5)])[:,None],3,1),lambda t,rl=rnd.uniform(0,6.28):np.repeat((R3.from_euler('z',fr)*R3.from_euler('y',rl)).as_quat()[[3,0,1,2]][None],len(t),0))
    for q,e in enumerate((1,.75,.42,.2,.08)):
        if f0+q<N: fE[f0+q]=e*330*sc_**2*big
    fP[max(0,f0-1):min(N,f0+7)]=p+cv*.55*sc_
    for i in range(int(22*(1.5 if big>1 else 1))):
        v=rnd.normal(0,1,3); v/=np.linalg.norm(v); v=v*rnd.uniform(3.5,10.5)*sc_+np.array([0,0,1.8*sc_]); life=rnd.uniform(.16,.42); g_=np.array([0,0,-13*sc_])
        sparks.add(c,life,lambda t,v=v,g_=g_:p+v*t[:,None]*np.exp(-t*1.5)[:,None]+.5*g_*(t**2)[:,None],lambda t,life=life:np.stack([sc_*(1-t/life*.7),sc_*(1-t/life*.7),sc_*.34*(1-t/life)+.001],1),lambda t,v=v,g_=g_:zq(v+g_*t[:,None]+1e-6))
bake_obj(flo,loc=fP); bake(fl,'energy',fE); fl.color=(1,.86,.6); flo.visible_glossy=False
for o in stars.o: o.visible_glossy=False
pf=fused('puffm',[sphere(.5,12,8,(0,0,0)),sphere(.34,10,8,(.34,.1,.08)),sphere(.32,10,8,(-.30,-.14,.10)),sphere(.30,10,8,(.02,.32,.14))],.06,2,(M['dust'],),C['fx']); pf.location=(0,0,-60); puffs=Pool('puff',pf.data,260)
drop=mesh_obj('dropm',*sphere(.5,10,6),(simple('drop','#d8f1ff',.08,coat=1.0,emit=.25),),col=C['fx']); drop.location=(0,0,-60); drops=Pool('drop',drop.data,200)
def dust(t,p,sc_,h=1,n=11):
    n=int(n*1.7)
    for i in range(n):
        a=2*pi*i/n+rnd.uniform(-.2,.2); sp=rnd.uniform(1.7,3.0)*sc_*min(1.3,.6+h*.4); d=np.array([math.cos(a),math.sin(a),rnd.uniform(.05,.42)]); z0=rnd.choice([.07,.09,.12,.16,.20])*sc_*min(1.25,.6+h*.4); L_=rnd.uniform(.34,.60); q=np.asarray(p)+d*np.array([.75,.75,0])*sc_+[0,0,.06*sc_]; rq=R3.random(random_state=rnd).as_quat()
        puffs.add(t,L_,lambda t,q=q,d=d,sp=sp:q+d*sp*((1-np.exp(-t*5))/5)[:,None],lambda t,z0=z0,L_=L_:np.repeat((z0*np.clip(t/.05+.35,0,1)*(1-(t/L_)**2)*1.7)[:,None],3,1),lambda t,rq=rq:np.repeat(rq[None],len(t),0))
def splash(t,p,sc_,n=26,up=5,out=1.7,life=(.5,.95),size=.13):
    for i in range(n):
        a=rnd.uniform(0,6.28); v=np.array([math.cos(a)*rnd.uniform(.2,out),math.sin(a)*rnd.uniform(.2,out),rnd.uniform(.45,1)*up])*sc_; L_=rnd.uniform(*life); z0=rnd.uniform(.4,1)*size*sc_*2; drops.add(t+rnd.uniform(0,.05),L_,lambda t,v=v:np.asarray(p)+v*t[:,None]+np.array([0,0,-6.2*sc_])*(t**2)[:,None],lambda t,z0=z0,L_=L_:np.repeat((z0*(1-(t/L_)**3))[:,None],3,1))
for a in(EG,PE,GR):
    a.bake()
    for t,q,h in a.land:
        w_=gz(q[0],q[1]); scn=float(np.interp(t,T,a.SC))
        if q[2]<=max(0,w_)+.05: dust(t,q,scn,h)
for s_ in troops[:12]:
    for t0,t1,q,h,k in s_.m[::2]: dust(t1,q-[0,0,.4],.24,.6,3)
dust(.33,E(.02,-1.2,0),.85,1.0,12); splash(.33,E(.05,-1.2,.05),.8,20,4.4,1.6); dust(1.80,E(-1.2,-.6,0),.6,.7,7)
splash(KICK+.44,G(WELL[0],WELL[1],.55),G.s,30,5.2,1.3)
for x,y,sz in((3.9,-1.6,1),(4.8,-2.8,1),(5.8,-1.9,.9),(4.4,-4.2,.9),(6.6,-3.4,.8)): splash(JAM-.12+.05*sz*rnd.rand(),S(x,y,.1),S.s*sz,14,4.4,2.0)
for y in(-.5,.9): splash(cS[0],S(0,y,.1),S.s,18,5.4,2.2)
splash(37.05,S(2.6,.2,.2),S.s,18,4.5,2.4)
# the helmet of Greece falls on the word "shade", with a burst of gold
HT=22.56; hz=track([(0,7.5),(22.10,7.5),(HT,0,'i')])+np.where(T>=HT,.22*np.abs(np.sin((T-HT)*17))*np.exp(-np.maximum(T-HT,0)*9),0); hz=np.where(T<22.1,60.,hz); bake_obj(GR.b['hat'],loc=np.stack([0*T,0*T,hz],1)); GR.sq+=0
f0=int(round(HT*FPS)); p=G(-1.45,-.4,1.9); cv=EYE[f0]-p; cv/=np.linalg.norm(cv); fr=frz(HT); stars.add(HT,.2,lambda t:np.repeat((p+cv*.7*G.s)[None],len(t),0),lambda t:np.repeat((G.s*2.1*np.array([.5,1.0,.8,.5,.25,.08,.0])[np.clip(np.round(t*FPS).astype(int),0,6)])[:,None],3,1),lambda t:np.repeat(np.array((math.cos(fr/2),0,0,math.sin(fr/2)))[None],len(t),0))
for i in range(34):
    a=2*pi*i/34; v=(math.cos(a)*np.array([*G.r,0])+np.array([0,0,1])*math.sin(a)-.4*np.array([*G.d,0]))*rnd.uniform(3.5,7)*G.s; life=rnd.uniform(.25,.5); sparks.add(HT,life,lambda t,v=v:p+v*t[:,None]*np.exp(-t*2)[:,None],lambda t,life=life:np.stack([.8*(1-t/life),.8*(1-t/life),.3*(1-t/life)+.001],1)*G.s,lambda t,v=v:zq(np.repeat(v[None],len(t),0)))
for P_ in(sparks,stars,puffs,drops): P_.bake()
# ================================================================ render settings
sc.frame_start=0; sc.frame_end=N-1; sc.render.fps=FPS; rr=sc.render; rr.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=10; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_quality='FAST'; c.denoising_prefilter='ACCURATE'; c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=2; c.transparent_max_bounces=4; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.sample_clamp_direct=0
c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; sc.world.light_settings.distance=6; rr.use_motion_blur=True; rr.motion_blur_shutter=.42; rr.use_persistent_data=True; rr.resolution_x=1080; rr.resolution_y=1920; rr.image_settings.file_format='JPEG'; rr.image_settings.quality=96; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.look='None'
for m in bpy.data.materials: m.cycles.emission_sampling='NONE'      # glow is only seen, it does not light: 3x faster
print('objects',len(bpy.data.objects),'frames',N); bpy.ops.wm.save_as_mainfile(filepath='/home/user/film/film.blend',compress=False); print('saved')
