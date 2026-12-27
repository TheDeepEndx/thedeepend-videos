# ================================================================ particles: written once, reused all film long
class Pool:
    def __init__(s,name,mesh,n): s.o=[link(bpy.data.objects.new(f'{name}{i}',mesh),C['fx']) for i in range(n)]; s.loc=np.zeros((n,N,3)); s.loc[...,2]=-60; s.q=np.zeros((n,N,4)); s.q[...,0]=1; s.sc=np.zeros((n,N,3)); s.used=np.zeros((n,N),bool); s.miss=0
    def add(s,t0,life,fl,fs,fq=None):
        a=max(0,int(math.floor(t0*FPS+1e-6))); b=min(N,a+int(life*FPS)+1)
        if a>=N: return
        free=~s.used[:,max(0,a-2):b+2].any(1)
        if not free.any(): s.miss+=1; return
        i=int(np.argmax(free)); t=T[a:b]-t0; s.used[i,a:b]=True; s.loc[i,a:b]=fl(t); s.sc[i,a:b]=fs(t); s.loc[i,b-1:b+1]=s.loc[i,b-1]
        if a>0: s.loc[i,a-1]=s.loc[i,a]
        if fq is not None: s.q[i,a:b]=fq(t); s.q[i,max(0,a-1)]=s.q[i,a]
    def bake(s):
        for i,o in enumerate(s.o): bake_obj(o,loc=s.loc[i],quat=s.q[i],scale=s.sc[i])
        if s.miss: print('pool full',s.o[0].name,s.miss)
def zq(v):   # turn +Z into the flight direction
    v=v/np.linalg.norm(v,axis=1)[:,None]; x=np.cross(v,[.3,.2,1.0]); x/=np.linalg.norm(x,axis=1)[:,None]; y=np.cross(v,x); return R3.from_matrix(np.stack([x,y,v],-1)).as_quat()[:,[3,0,1,2]]
spm=mesh_obj('spm',*box(.0085,.0085,1.25,(0,0,0)),(M['spark'],),col=C['fx']); spm.location=(0,0,-60); sparks=Pool('spark',spm.data,140)
st_=[]
for i in range(22):
    a=2*pi*i/22+rnd.uniform(-.09,.09); L_=rnd.uniform(.38,1.12)*(1.0 if i%4 else 1.25); w_=rnd.uniform(.014,.028); d_=np.array([math.cos(a),0,math.sin(a)]); n_=np.array([-math.sin(a),0,math.cos(a)]); st_.append(([tuple(n_*w_),tuple(d_*L_),tuple(-n_*w_),(0,-.02,0)],[(0,1,3),(1,2,3)]))
v_,f_,_=join(st_+[sphere(.10,14,8)]); stm=mesh_obj('star',v_,f_,(M['flash'],),smooth=False,col=C['fx']); stm.location=(0,0,-60); stars=Pool('star',stm.data,4)
fl=bpy.data.lights.new('clash','POINT'); fl.shadow_soft_size=.12; flo=link(bpy.data.objects.new('clash',fl)); fE=np.zeros(N); fP=np.repeat(np.array([[0,0,-60.]]),N,0)
for c,p,sc_,big in CLASHP:
    f0=int(round(c*FPS)); fr=frz(c); cv=EYE[f0]-p; cv/=np.linalg.norm(cv); pf=p+cv*.25*sc_
    stars.add(c,.14,lambda t:np.repeat(pf[None],len(t),0),lambda t:np.repeat((sc_*big*.95*np.array([1.0,.86,.55,.28,.10,.0])[np.clip(np.round(t*FPS).astype(int),0,5)])[:,None],3,1),lambda t,rl=rnd.uniform(0,6.28):np.repeat((R3.from_euler('z',fr)*R3.from_euler('y',rl)).as_quat()[[3,0,1,2]][None],len(t),0))
    for q,e in enumerate((1,.75,.42,.2,.08)):
        if f0+q<N: fE[f0+q]=e*330*sc_**2*big
    fP[max(0,f0-1):min(N,f0+7)]=p+cv*.55*sc_
    for i in range(int(22*(1.5 if big>1 else 1))):
        v=rnd.normal(0,1,3); v/=np.linalg.norm(v); v=v*rnd.uniform(3.5,10.5)*sc_+np.array([0,0,1.8*sc_]); life=rnd.uniform(.16,.42); g_=np.array([0,0,-13*sc_])
        sparks.add(c,life,lambda t,v=v,g_=g_:p+v*t[:,None]*np.exp(-t*1.5)[:,None]+.5*g_*(t**2)[:,None],lambda t,life=life:np.stack([sc_*(1-t/life*.7),sc_*(1-t/life*.7),sc_*.34*(1-t/life)+.001],1),lambda t,v=v,g_=g_:zq(v+g_*t[:,None]+1e-6))
bake_obj(flo,loc=fP); bake(fl,'energy',fE); fl.color=(1,.86,.6); flo.visible_glossy=False
for o in stars.o: o.visible_glossy=False
dm,dt,do=material('softdust')                              # soft see-through dust: solid in the middle, gone at the edge
lw=dt.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; fc=dt.ramp(lw.outputs['Facing'],[(.04,(1,1,1,1)),(.72,(0,0,0,1))]); nz=dt.ramp(dt.noise(dt.new('ShaderNodeTexCoord').outputs['Object'],3.2,3,.6),[(.30,(.35,.35,.35,1)),(.66,(1,1,1,1))]); ge=dt.new('ShaderNodeNewGeometry').outputs['Backfacing']
al=dt.math('MULTIPLY',dt.math('MULTIPLY',dt.math('MULTIPLY',fc,nz),.62),dt.math('SUBTRACT',1.0,ge)); db=principled(dt,Base_Color=(.80,.62,.40,1),Roughness=1.0,Emission_Color=(.80,.62,.40,1),Emission_Strength=.10); tb=dt.new('ShaderNodeBsdfTransparent'); mx=dt.new('ShaderNodeMixShader'); dt.link(al,mx.inputs[0]); dt.link(tb.outputs[0],mx.inputs[1]); dt.link(db.outputs[0],mx.inputs[2]); dt.link(mx.outputs[0],do.inputs[0]); M['dust']=dm
pf_=fused('puffm',[sphere(.5,12,8,(0,0,0)),sphere(.34,10,8,(.34,.1,.08)),sphere(.32,10,8,(-.30,-.14,.10)),sphere(.30,10,8,(.02,.32,.14))],.06,2,(M['dust'],),C['fx']); pf_.location=(0,0,-60); puffs=Pool('puff',pf_.data,360)
def dust(t,p,sc_,h=1,n=11):
    n=int(n*1.7)
    for i in range(n):
        a=2*pi*i/n+rnd.uniform(-.2,.2); sp=rnd.uniform(1.7,3.0)*sc_*min(1.3,.6+h*.4); d=np.array([math.cos(a),math.sin(a),rnd.uniform(.05,.42)]); z0=rnd.choice([.20,.26,.33,.42,.50])*sc_*min(1.25,.6+h*.4); L_=rnd.uniform(.45,.85); q=np.asarray(p)+d*np.array([.75,.75,0])*sc_+[0,0,.06*sc_]; rq=R3.random(random_state=rnd).as_quat()
        puffs.add(t,L_,lambda t,q=q,d=d,sp=sp:q+d*sp*((1-np.exp(-t*5))/5)[:,None],lambda t,z0=z0,L_=L_:np.repeat((z0*(.35+.65*(t/L_)**.45)*np.clip((L_-t)/(.55*L_),0,1)**.6*1.7)[:,None],3,1),lambda t,rq=rq:np.repeat(rq[None],len(t),0))
def trail(t,p,sc_,back,n=2):                               # small puffs thrown up behind hooves and feet
    for i in range(n):
        d=np.array([back[0]*rnd.uniform(.2,.9)+rnd.uniform(-.5,.5),back[1]*rnd.uniform(.2,.9)+rnd.uniform(-.5,.5),rnd.uniform(.35,1.0)])*sc_; L_=rnd.uniform(.35,.65); z0=rnd.uniform(.24,.46)*sc_; rq=R3.random(random_state=rnd).as_quat()
        puffs.add(t,L_,lambda t,q=np.asarray(p,float),d=d:q+d*((1-np.exp(-t*3))/3)[:,None],lambda t,z0=z0,L_=L_:np.repeat((z0*(.3+.7*(t/L_)**.45)*np.clip((L_-t)/(.55*L_),0,1)**.6*1.7)[:,None],3,1),lambda t,rq=rq:np.repeat(rq[None],len(t),0))
def blob(name,col,rough,em,k=2): v,f=sphere(.5,10,7) if k>1 else sphere(.5,5,3); o=mesh_obj(name,v,f,(simple(name,col,rough,emit=em,coat=.5 if k>1 else 0),),smooth=k>1,col=C['fx']); o.location=(0,0,-60); return o.data
SPR=[Pool('sprayA',blob('spA','#eef8ff',.15,.16),520),Pool('sprayB',blob('spB','#a8dcf4',.12,.06),360)]; GRN=[Pool('grainA',blob('grA','#cfa468',.95,0,1),200),Pool('grainB',blob('grB','#9c6b3c',.95,0,1),160)]
def spray(t,p,z_,up_=5.0,wide=1.9,jets=12,mist=70):        # a crown of thin water fingers that break into drops
    p=np.asarray(p,float); g=13.0*z_; a0=rnd.uniform(0,6.28); L=[]
    for j in range(jets):
        a=a0+2*pi*j/jets+rnd.uniform(-.16,.16); vz=up_*rnd.uniform(.62,1.08); vr=wide*rnd.uniform(.55,1.0)
        for k in range(17): q=.26+.74*k/16; L.append((a+rnd.normal(0,.05),vr*q**.8,vz*q,rnd.uniform(.010,.022)*(1.35-.6*q),3.6))
    for k in range(mist): L.append((rnd.uniform(0,6.28),wide*rnd.uniform(0,1.25),up_*rnd.uniform(.2,1.15),rnd.uniform(.006,.013),2.0))
    for i,(a,vr,vz,d,st) in enumerate(L):
        v0=np.array([math.cos(a)*vr,math.sin(a)*vr,vz])*z_; life=min(2*v0[2]/g+.02,.93); D=d*z_*2; G_=np.array([0,0,-g]); no=np.linalg.norm(v0)+1e-6
        SPR[0 if i%5<3 else 1].add(t+rnd.uniform(0,.03),life,lambda t,v0=v0:p+v0*t[:,None]+.5*G_*(t**2)[:,None],lambda t,D=D,life=life,v0=v0,no=no,st=st:np.stack([D*(1-.35*t/life)]*2+[D*(1-.35*t/life)*(1+st*np.linalg.norm(v0+G_*t[:,None],axis=1)/no)],1),lambda t,v0=v0:zq(v0+G_*t[:,None]+1e-6))
def grains(t,p,z_,n=90,up_=4.2,dirn=None,spread=1.0):     # sand and earth thrown into the air
    p=np.asarray(p,float); G_=np.array([0,0,-11.0*z_])
    for i in range(n):
        if dirn is None: a=rnd.uniform(0,6.28); el=rnd.uniform(.55,1.25); v=np.array([math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)])*(1.2+3.0*rnd.rand()**1.4)*up_/4.2*z_
        else: v=(np.asarray(dirn)*rnd.uniform(.5,1.1)+rnd.normal(0,.35*spread,3))*z_
        v[2]=abs(v[2]); z0=rnd.uniform(.022,.055)*z_*(1.8 if i%15==0 else 1); life=min(2*v[2]/(11.0*z_)+.04,1.2); rq=R3.random(random_state=rnd).as_quat()
        GRN[i%2].add(t+rnd.uniform(0,.04),life,lambda t,v=v,q=p+rnd.normal(0,.05,3)*z_*[1,1,0]:q+v*t[:,None]+.5*G_*(t**2)[:,None],lambda t,z0=z0:np.full((len(t),3),z0),lambda t,rq=rq:np.repeat(rq[None],len(t),0))
# ================================================================ horses
HP=A.horse_parts(C['animals'])
for k in('body','fu','hu'): HP[k].location=(0,0,-60)
HM_=[A.horse_mat('bay','#7a3f1e'),A.horse_mat('chestnut','#9a4f22'),A.horse_mat('white','#e6dccb'),A.horse_mat('black','#2a2224'),A.horse_mat('dun','#c39a62')]
class Horse:
    def __init__(s,i,start,sc,yaw,cloth,rider): s.h=A.horse(f'horse{i}',HP,HM_[i%5],cloth,C['animals'],sc); s.sc=sc; s.i=i; s.p=np.asarray(start,float); s.yaw0=yaw; s.runs=[]; s.turn=[]; ro=link(bpy.data.objects.new(f'rider{i}',rider.data),C['animals']); ro.parent=s.h['b']; ro.location=(0,.02,1.38); ro.scale=(.31,)*3; s.r=ro; s.h['all'].append(ro)
    def run(s,t0,t1,pts,k='o'): s.runs.append((t0,t1,[np.asarray(q,float) for q in pts],k)); return s
    def bake(s,a,b,dusty=True):
        p=np.repeat(s.p[None],N,0); yaw=np.full(N,s.yaw0,float); sp=np.zeros(N); cur=s.p
        for t0,t1,pts,k in s.runs:
            P_=np.array([cur]+pts); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P_[:,:2],axis=0),axis=1))]; m=T>=t0; u=np.clip((T[m]-t0)/(t1-t0),0,1); e={'o':np.where(u<.7,u*1.2,.84+.16*(1-(1-(u-.7)/.3)**2)),'l':u}[k]; q=PchipInterpolator(L/L[-1],P_)(np.clip(e,0,1)); p[m]=q; cur=pts[-1]; dd=np.gradient(q[:,:2],axis=0); v=np.linalg.norm(dd,axis=1)*FPS; idx=np.flatnonzero(m); mv=(u>0)&(u<1)&(v>.02*s.sc); yy=np.unwrap(np.arctan2(dd[:,0],-dd[:,1])); yaw[idx[mv]]=yy[mv]; sp[idx]=np.where(mv,v,0)
            if mv.any(): yaw[idx[-1]+1-len(idx[~mv&(u>=1)]):]=yy[mv][-1]
        yaw=np.unwrap(yaw)
        for t0,t1,y in s.turn: m=T>=t0; u=ss((T[m]-t0)/(t1-t0)); d=(y-yaw[m]+pi)%(2*pi)-pi; yaw[m]=yaw[m]+d*u
        kk=np.exp(-np.linspace(-2,2,7)**2); kk/=kk.sum(); yaw=np.convolve(np.pad(yaw,3,'edge'),kk,'valid'); am=np.clip(sp/(2.2*s.sc),0,1); am=np.convolve(np.pad(am,3,'edge'),kk,'valid')
        ph=2*pi*np.cumsum(np.maximum(sp,0)/(2.9*s.sc))/FPS*1.0+s.i*1.3; ph=2*pi*np.cumsum(np.clip(sp/(2.9*s.sc),0,3.1))/FPS+s.i*1.3
        z=np.maximum(ground(p[:,0],p[:,1]),0); s.P=np.stack([p[:,0],p[:,1],z],1); bake_obj(s.h['root'],loc=s.P,rot=np.stack([0*T,0*T,yaw],1)); bake_obj(s.h['b'],loc=np.stack([0*T,0*T,.13*am*(.5+.5*np.sin(ph*1+.6))],1),rot=np.stack([.13*am*np.sin(ph),0*T,0*T],1))
        for (u_,l_),o,hind in zip(s.h['legs'],(0,.75,pi+.35,pi+1.0),(0,0,1,1)):
            th=am*(.78 if not hind else .72)*np.sin(ph+o); fl_=am*(1.25 if not hind else 1.05)*np.maximum(0,-np.cos(ph+o))+.0; bake_obj(u_,rot=np.stack([th-.08*hind*am,0*T,0*T],1)); bake_obj(l_,rot=np.stack([fl_,0*T,0*T],1))
        paw=(1-am)*.10*np.sin(2*pi*T*.31+s.i*2.1); bake_obj(s.h['tail'],rot=np.stack([.75*am+.08*np.sin(ph),0*T,.30*np.sin(T*2.3+s.i)*(1-.6*am)],1)); bake_obj(s.r,rot=np.stack([.10*am*np.sin(ph+1.2)-.10*am,paw*.5,0*T],1),loc=np.stack([0*T,0*T+.02,1.38+.05*am*np.abs(np.sin(ph))],1))
        for o in s.h['all']: vis(o,(a,b))
        if dusty:
            for f in range(int(a*FPS),min(N,int(b*FPS)),5):
                if am[f]>.5 and s.P[f,2]>.005: trail(T[f],s.P[f]+[0,0,.04*s.sc],s.sc*1.0,(-math.sin(yaw[f])*2.2,math.cos(yaw[f])*2.2),2)
HS=[]; hs=1.18*CC.s
for i in range(7):                                         # America's cavalry follows him over the map to California
    lag=.55+.13*(i//2)+.06*(i%2); off=(-.75+1.5*(i%2),(i//2)*.9); h=Horse(i,wp(-98.2+off[1]*.5,30.9+off[0]*.9+1.2),hs,r(-90),'navy',mu); e=[(3.4,.9),(4.6,-.1),(3.0,2.0),(5.7,.9),(4.4,1.9),(5.4,2.3),(6.4,-.4)][i]
    h.run(b0+lag*.5,16.25+lag*.55,[wp(q[0]+off[1]*.7,q[1]+off[0]*.8) for q in LEAP[:2]]+[ground_pt(CC,11.5+off[0],-7.0-off[1]*.8),ground_pt(CC,e[0]+3.4,e[1]-1.7),ground_pt(CC,*e)]); h.turn=[(16.25+lag*.55,16.7+lag*.55,CC.rot+r(-42))]; h.run(26.45+.07*i,28.4,[ground_pt(CC,e[0]+4,e[1]-1.5),ground_pt(CC,e[0]+10,e[1]-3)],'l'); HS.append((h,12.9,28.4))
for i in range(8):                                         # the lancers come up from the south
    e=[(-3.3,1.0),(-4.2,2.0),(-4.6,.35),(-5.6,1.5),(-3.4,2.3),(-6.0,.2),(-5.0,-.8),(-6.8,1.4)][i]; h=Horse(10+i,ground_pt(CC,-14.5-rnd.uniform(0,2.5),-3.4+rnd.uniform(-1.2,1.2)),hs,CC.rot+r(90),('red','green')[i%2],ml); t1=22.35+.10*i
    h.run(20.35+.06*i,t1,[ground_pt(CC,-10.5,-2.6+.25*(i%4)),ground_pt(CC,e[0]-2.4,e[1]-.6),ground_pt(CC,*e)]); h.turn=[(t1-.05,t1+.4,CC.rot+r(44))]; HS.append((h,20.2,28.4))
for i in range(2):                                         # two dragoons wait behind America on the river
    e=[(4.6,2.3),(-4.9,2.0)][i]; h=Horse(20+i,ground_pt(AA,*e),1.12,r([-52,50][i]),('navy','red')[i],(mu,ml)[i]); HS.append((h,None,None))
for h,a,b in HS:
    if a is None: h.bake(0,TOTAL+1,False); [vis(o,*WIN['A']) for o in h.h['all'] if o.parent is h.h['b']]
    else: h.bake(a,b)
# ================================================================ the bear who found something
BR=A.bear(C['animals']); BC=np.array([.12,1.42]); L_f=.44
def bear():
    p=np.repeat(ground_pt(CC,*BC)[None],N,0); sc_=np.where(T<33,CC.s*1.08,1.06); yaw=np.full(N,CC.rot+r(10)); walk=np.zeros(N)
    path=[ground_pt(AA,11.0,.9),ground_pt(AA,7.8,.9),ground_pt(AA,5.6,.7),ground_pt(AA,3.72,.42)]; m=T>=33; u=np.clip((T[m]-38.2)/(41.85-38.2),0,1); q=PchipInterpolator([0,.42,.75,1],np.array(path))(1-(1-u)**1.25); p[m]=q
    m2=T>=49.55; u2=np.clip((T[m2]-49.55)/(51.35-49.55),0,1); q2=PchipInterpolator([0,.35,1],np.array([path[-1],ground_pt(AA,6.4,-.1),ground_pt(AA,13.2,-1.7)]))(u2**1.35); p[m2]=q2
    v=np.r_[0,np.linalg.norm(np.diff(p[:,:2],axis=0),axis=1)*FPS]; v[T<34]=0; ph=2*pi*np.cumsum(np.minimum(v,7)/1.25)/FPS; am=np.clip(v/.9,0,1)*np.clip(1,0,1); d=np.gradient(p[:,:2],axis=0); go=(v>.05)&(T>34); yw=np.arctan2(d[:,0],-d[:,1]); yaw[T>=34]=r(-90); yaw[go]=np.unwrap(yw[go]) if go.any() else 0
    yaw=np.where((T>=34)&(T<38.2),yw[np.argmax(go)],yaw); st=(T>=41.6)&(T<49.7); a0=yw[int(41.5*FPS)]; yaw=np.where(st,a0+(r(-30)-a0)*ss((T-41.6)/.5),yaw); a1=yw[int(50.0*FPS)]+2*pi*(yw[int(50.0*FPS)]<0)*0; yaw=np.where((T>=49.2)&(T<50.0),r(-30)+((a1-r(-30)+pi)%(2*pi)-pi)*ss((T-49.2)/.8),yaw)
    dig=track([(0,1),(16.50,1),(16.62,0),(19.85,0),(20.1,1),(22.85,1),(22.95,0)]); up_=track([(0,0),(16.62,0),(16.92,1),(17.70,1),(18.05,0),(22.88,0),(23.22,1),(25.0,1),(25.4,0),(44.62,0),(44.98,1),(49.0,1),(49.4,0)]); hold=track([(0,0),(22.80,0),(23.15,1),(25.0,1),(25.3,0),(44.62,0),(44.95,1),(49.0,1),(49.3,0)])
    w=2*pi*T*3.1; hip=-1.22*up_+.24*dig+.05*am*np.sin(ph*2)+.02*np.sin(2*pi*T*.4); shake=np.where((T>16.95)&(T<17.68),.62*np.sin(2*pi*(T-16.95)*2.75)*np.minimum(1,np.minimum((T-16.95)/.08,(17.68-T)/.08)),0)
    look=track([(0,0),(17.75,0),(18.0,.25),(18.6,-.25),(19.4,.2),(19.9,0),(41.9,0),(42.2,.35),(43.4,.35),(43.7,0),(53,0)]); head=.98*up_+.34*dig*(1+.25*np.sin(w))+.08*am*np.sin(ph)
    BR['root'].scale=(1,1,1); bake_obj(BR['root'],loc=p,rot=np.stack([0*T,.05*am*np.sin(ph),yaw],1),scale=np.repeat(sc_[:,None],3,1)); bake_obj(BR['hip'],rot=np.stack([hip,.04*dig*np.sin(w),0*T],1)); bake_obj(BR['head'],rot=np.stack([head,0*T,look+shake],1)); bake_obj(BR['jaw'],rot=np.stack([.30*track([(0,0),(22.95,0),(23.2,1),(24.9,1),(25.2,0),(44.7,0),(45.0,1),(48.8,1),(49.2,0)])+.12*np.where((T>38)&(T<44.6),1,0),0*T,0*T],1))
    th=[]
    for k,o in enumerate(BR['front']): a_=-.45*up_*(1-hold)-(.53+.12*np.sin(2*pi*T*1.1))*hold*up_+dig*(-.45+.60*np.sin(w+pi*k))+.55*am*np.sin(ph+pi*k)-hip*(1-up_); th.append(a_); bake_obj(o,rot=np.stack([a_,0*T,(1 if k else -1)*.42*hold],1))
    for k,o in enumerate(BR['hind']): bake_obj(o,rot=np.stack([.50*am*np.sin(ph+pi*(k+1)+.4),0*T,0*T],1))
    return p,yaw,th[0],w
BP,BY,BTH,BW=bear(); allb=[o for o in C['animals'].objects if o.name.startswith('bear_') and o.type=='MESH']
for o in allb: vis(o,(12.6,28.4),(38.0,51.5))
n1=A.nugget(C['animals'],3,.23); n1.parent=BR['hip']; q=BTH-.06; bake_obj(n1,loc=np.stack([0*T,-.74+.60*np.sin(q),.12-.60*np.cos(q)],1),rot=np.stack([0*T,0*T,.6*T],1)); vis(n1,(22.98,28.4),(44.66,51.5))
n2=A.nugget(C['animals'],3,.20); n2.parent=BR['head']; n2.location=(0,-.47,-.115); vis(n2,(38.0,44.65))
mound=mesh_obj('mound',*xf(sphere(1,28,14),(0,0,0),(0,0,0),(.62,.40,.17)),(simple('earth','#7a4e2c',.95,bump=.8,bscale=9,var=.3),),col=C['props']); put(mound,ground_pt(CC,BC[0]-.02,BC[1]-1.28,-.05),CC.rot,CC.s); vis(mound,*WIN['C'])
for t in np.arange(12.9,22.9,.16):                          # earth flies while he digs
    if 16.45<t<20.0: continue
    grains(t,ground_pt(CC,BC[0]+rnd.uniform(-.2,.2),BC[1]-1.05,.12),CC.s,9,3,(*(CC.r*rnd.choice([-1.6,1.6])+CC.d*rnd.uniform(-.8,.4)),3.4),.8)
grains(22.98,ground_pt(CC,BC[0],BC[1]-1.0,.12),CC.s,40,4.4)
flagb=A.pole_flag('bearflag',C['props'],'/home/user/film_west/data/bearflag.png',w=1.45,h=.92,pole=3.75); put(flagb,ground_pt(CC,-.42,2.05,-.05),CC.rot,CC.s); vis(flagb,*WIN['C'])
def fly(o,w_=1): 
    cl_=o if o.data.shape_keys else [q for q in o.children if q.type=='MESH' and q.data.shape_keys][0]; bake(cl_.data.shape_keys,'key_blocks["a"].value',np.cos(T*7.2)*.8); bake(cl_.data.shape_keys,'key_blocks["b"].value',np.sin(T*7.2)*.8)
fly(flagb)
# ================================================================ the money, the treaty
CH=A.chest(C['props']); c0=ground_pt(AA,-.35,-.92); c1=ground_pt(AA,4.95,-1.45)
k_=track([(0,0),(KICK+.02,0),(KICK+.60,1,'l')]); k2=track([(0,0),(50.20,0),(51.72,1)]); loc=c0+(c1-c0)*(k_-k2)[:,None]; u=np.clip((T-KICK-.02)/.58,0,1); loc[:,2]+=4*.85*u*(1-u)+np.where(T>KICK+.6,.10*np.abs(np.sin((T-KICK-.6)*16))*np.exp(-np.maximum(T-KICK-.6,0)*7),0)
bake_obj(CH['root'],loc=loc,rot=np.stack([0*T,2*pi*ease(u,'l')*(u<1),r(-14)+r(30)*(k_-k2)+.05*np.sin(k2*25)*(k2>0)*(k2<1)],1)); CH['root'].scale=(.72,)*3; vis(CH['root'],*WIN['A'])
co_=A.coin(C['fx']); co_.location=(0,0,-60)
for i in range(16):                                         # the tap of the sword makes them jump
    o=link(bpy.data.objects.new('coin',co_.data),C['fx']); t0=.32+.03*rnd.rand(); v=np.array([rnd.uniform(-.5,.5),rnd.uniform(-.4,.2),rnd.uniform(1.8,3.6)]); tl=2*v[2]/11.; t=np.clip(T-t0,0,tl); p=c0+[rnd.uniform(-.2,.2),rnd.uniform(-.12,.1),.42]+v*t[:,None]; p[:,2]-=5.5*t**2; bake_obj(o,loc=p,rot=np.stack([t*rnd.uniform(8,20),t*rnd.uniform(6,14),0*T],1)); vis(o,(t0,t0+tl+.03))
for i in range(46):                                         # coins spill on the way
    o=link(bpy.data.objects.new('coin',co_.data),C['fx']); t0=KICK+.05+.45*rnd.rand(); f=int(t0*FPS); a=loc[f]+[0,0,.42]; v=np.array([rnd.uniform(.8,4.2),rnd.uniform(-1.6,1.4),rnd.uniform(1.5,4.4)]); g_=11.; tl=(v[2]+math.sqrt(v[2]**2+2*g_*(a[2]-.10)))/g_; t=np.clip(T-t0,0,tl); p=a+v*t[:,None]; p[:,2]-=.5*g_*t**2; e=p[-1].copy(); zz=max(0,gz(e[0],e[1]))+.012+.012*rnd.rand(); p[:,2]=np.where(T>t0+tl,zz,np.maximum(p[:,2],zz)); hop_=np.clip((T-t0-tl)/.22,0,1); p[:,2]+=.32*hop_*(1-hop_)
    fr_=(1-np.clip((T-t0)/(tl+.22),0,1)); bake_obj(o,loc=p,rot=np.stack([fr_*rnd.uniform(8,20),fr_*rnd.uniform(4,14),0*T+rnd.uniform(0,6)],1)); o.scale=(1.05,)*3; vis(o,(t0,14.3))
TRT=A.treaty(C['props']); t_in=track([(0,0),(42.55,0),(43.90,1)]); a=ground_pt(AA,7.2,-2.9); b=ground_pt(AA,-.30,-.98); e=ground_pt(AA,8.6,-3.4); u=np.clip((T-KICK2-.02)/.85,0,1); loc=a+(b-a)*t_in[:,None]; loc[:,2]+=.16*np.where((t_in>0)&(t_in<1),1-.0*T,0)*np.minimum(1,np.minimum(t_in,1-t_in)*8)+.05*np.abs(np.sin(T*13))*((t_in>0)&(t_in<1)); loc=loc+(e-b)*u[:,None]; loc[:,2]+=4*1.5*u*(1-u)
bake_obj(TRT,loc=loc,rot=np.stack([.9*u*2*pi*.5,2*pi*1.6*u,r(-8)+0*T],1)); TRT.scale=(.80,)*3; vis(TRT,(42.4,KICK2+.86))
for k,(dx,dy) in enumerate(((-.70,.12),(.70,-.05))):       # two soldiers carry the table in and run away again
    q=soldier(mu,a+[dx,dy,0],.36,r(-70),[(42.3,46.9)]); s_=.36; n_=8; p0=a+[dx,dy,0]; p1=b+[dx,dy,0]
    for j in range(n_): u0,u1=j/n_,(j+1)/n_; t0,t1=42.55+u0*1.35,42.55+u1*1.35; w_=lambda x:x*x*(3-2*x); q.go(t0,t1-.01,up(p0+(p1-p0)*w_(u1),s_),.10)
    e_=ground_pt(AA,7.5+dx,-3.2+dy)
    for j in range(8): q.go(44.02+.12*j,44.02+.12*(j+1)-.01,up(p1+(e_-p1)*(j+1)/8,s_),.16)
    q.y=track([(0,r(-70)),(43.92,r(-70)),(44.05,r(80)),(53,r(80))]); troops.append(q)
q=soldier(mu,ground_pt(AA,7.5,-2.6),.40,r(-75),[(48.6,53)]); p1=c1+np.array([.78,.05,0])        # one soldier pushes the money back to the front
for j in range(6): q.go(49.30+.14*j,49.30+.14*(j+1)-.01,up(ground_pt(AA,7.5+(5.73-7.5)*(j+1)/6,-2.6+(-1.40+2.6)*(j+1)/6),.40),.18)
for j in range(10): u0=(j+1)/10; q.go(50.20+.152*j,50.20+.152*(j+1),up(c1+(c0-c1)*(u0*u0*(3-2*u0))+[.78,.05,0],.40),.04)
for j in range(3): q.go(51.72+.11*j,51.72+.11*(j+1)-.01,up(c0+[.78+1.7*(j+1),.05-.75*(j+1),0],.40),.16)
q.y=track([(0,r(-75)),(51.68,r(-80)),(51.76,r(80)),(53,r(80))]); troops.append(q)
for s_ in troops+fifty+land: s_.bake()
# ================================================================ ships: the fleet runs for Veracruz
def bobv(k,am): return am*np.sin(2*pi*T*.42+k)
K=2.4*SS.s; FL='/home/user/film_west/data/flag_usa.tga'; FG=A.frigate('flagship',C['sea'],flag=FL)
wm_,wt,wo=material('wake'); g_=wt.new('ShaderNodeTexCoord').outputs['Object']; al=wt.math('MULTIPLY',wt.ramp(wt.noise(g_,7.5,4,.65,w=nval(wt,'wk',T*1.8)),[(.40,(0,0,0,1)),(.58,(1,1,1,1))]),.88); wb=principled(wt,Base_Color=(.93,.98,1,1),Roughness=.5); tb=wt.new('ShaderNodeBsdfTransparent'); wx=wt.new('ShaderNodeMixShader'); wt.link(al,wx.inputs[0]); wt.link(tb.outputs[0],wx.inputs[1]); wt.link(wb.outputs[0],wx.inputs[2]); wt.link(wx.outputs[0],wo.inputs[0])
wk=[]
for m in(-1,1): wk.append(grid(30,5,lambda u,q:(m*(.05+.95*u**.8+(q-.5)*(.10+.42*u)),-2.15+u*6.2,.02+.05*math.sin(pi*q)*(1-u)))) 
wk.append(grid(16,6,lambda u,q:((q-.5)*(.7+.5*u),2.1+u*2.6,.02))); v_,f_,_=join(wk); wake=mesh_obj('wakem',v_,f_,(wm_,),col=C['sea']); wake.location=(0,0,-60)
sh_x=track([(0,shipx(24.0)),(24.0,shipx(24.0)),(31.2,shipx(31.2),'l'),(34.5,shipx(31.2)-2.6,'o')])
def wakeof(p,yaw,sc_,k,w): o=link(bpy.data.objects.new('wake',wake.data),C['sea']); q=p.copy(); q[:,2]=.004; bake_obj(o,loc=q,rot=np.stack([0*T,0*T,yaw],1),scale=np.stack([sc_*(.7+.3*k),sc_*(.25+.75*k),sc_*k],1)); vis(o,*w); return o
p=np.repeat(SS(0,.22,0)[None],N,0); p[:,0]=SS.o[0]+SS.s*sh_x; p[:,2]=.045*K+bobv(.3,.030*SS.s); run_=track([(0,1),(31.2,1),(34.2,0)])
bake_obj(FG['root'],loc=p,rot=np.stack([.025*np.sin(2*pi*T*.36+.3),.035*np.sin(2*pi*T*.42+1.3),np.full(N,-pi/2)],1)); FG['root'].scale=(K,)*3
for o in(FG['hull'],FG['trim'],FG['sail']): vis(o,(26.1,37.0))
vis(FG['flag'],(26.1,37.0)); fly(FG['flag']); bake_obj(FG['sail'],scale=np.stack([1+0*T,1+.14*np.sin(T*2.3)+.05*np.sin(T*5.1),1+0*T],1)); wakeof(p,np.full(N,-pi/2),K,run_,[(26.1,37.0)])
US.dx[:,2]+=np.where((T>=27.95)&(T<=29.79),bobv(.3,.03),0)
sm=A.merged(A.frigate('smallf',C['sea'],flag=FL),'fleetship',C['sea']); sm.location=(0,0,-60)
for i,(x,y,s_) in enumerate(((5.2,5.6,.95),(-1.5,7.4,.9),(11,3.6,1),(9.0,8.6,.9),(3.2,11.5,.85),(15.5,7.0,.9),(-7.5,10.5,.85),(13.5,12.5,.85),(20.5,4.8,.95),(-3.5,15.5,.8),(8.5,16.5,.8),(21,11,.85),(17.5,-1.6,.95))):
    o=link(bpy.data.objects.new('ship',sm.data),C['sea']); xx=x+track([(0,3.5*2.2),(26.0,3.5*2.2),(33.0,-9.0*(1-.03*i),'l'),(36.5,-11.5,'o')]); ph=rnd.uniform(0,6); q=np.stack([SS.o[0]+SS.s*xx,np.full(N,SS.o[1]+SS.s*y),.045*K*s_+bobv(ph,.035*SS.s)],1)
    near=ground(q[:,0],q[:,1])>-.02
    if near.any(): f=np.argmax(near); q[f:,:2]=q[max(0,f-1),:2]
    bake_obj(o,loc=q,rot=np.stack([.03*np.sin(2*pi*T*.36+ph),.045*np.sin(2*pi*T*.42+ph+1),np.full(N,-pi/2+.0)],1)); o.scale=(K*s_,)*3; vis(o,(26.1,37.0)); wakeof(q,np.full(N,-pi/2),K*s_,run_,[(26.1,37.0)])
# ================================================================ the castle and the ladders
ca=put(A.castle(C['props'],H=TER),ground_pt(MM,0,0),0,MM.s); vis(ca,*WIN['M']); mf=A.pole_flag('mexflag',C['props'],'/home/user/film_west/data/flag_mexico.tga',w=1.1,h=.72,pole=1.9); put(mf,MM(-2.05,2.7,TER+3.7),0,MM.s); vis(mf,*WIN['M']); fly(mf)
LAD=A.ladder(C['props'],L=1.95,n=7); LAD.location=(0,0,-60); LT=32.49; LX=(-.45,.62,1.42)
for i,lx in enumerate(LX):                                  # carried in upright, then slammed against the front wall
    o=link(bpy.data.objects.new('ladder',LAD.data),C['props']); t0=LT-.05+.09*abs(i-1); t1=t0+.32; march=(T>30.8)&(T<31.98)
    th=track([(0,.10),(31.95,.10),(t0,.26),(t1,-.39,'i')])+.06*np.sin(T*12+i)*march-np.where(T>=t1,.10*np.abs(np.sin((T-t1)*18))*np.exp(-np.maximum(T-t1,0)*8),0)*-1; x=track([(0,lx+4.6),(30.8,lx+4.6),(31.98,lx,'l')]); y_=track([(0,-2.35),(t0,-2.35),(t1,-2.28)]); z=track([(0,.22),(31.98,.22),(t0,.12),(t1,0)])+.06*np.abs(np.sin(T*12+i))*march
    q=MM.o[None,:]+MM.s*(x[:,None]*MM.r+y_[:,None]*MM.d); bake_obj(o,loc=np.stack([q[:,0],q[:,1],MM.z+MM.s*z],1),rot=np.stack([th,0*T,0*T],1)); o.scale=(MM.s,)*3; vis(o,(30.75,37.4)); dust(t1,MM(lx,-1.7,1.3),.35,.6,4)
    for j in range(2):                                      # two men carry each ladder and climb it
        s_=.36*MM.s; dx=(-.42,.42)[j]; q=soldier(mu,ground_pt(MM,lx+4.6+dx,-2.45),s_,r(-78),[(30.75,37.4)],[(35.75,37.2,.5)]); n_=9
        for k in range(n_): q.go(30.8+1.18*k/n_,30.8+1.18*(k+1)/n_-.01,up(ground_pt(MM,lx+dx+4.6*(1-(k+1)/n_),-2.45),s_),.10)
        q.y=track([(0,r(-78)),(31.95,r(-78)),(32.15,r(-20)),(33.7,r(-20)),(33.9,r(176)),(53,r(176))])
        if i!=1 or j==0:
            t2=34.0+.55*j+.13*i; top=.62-.40*j
            for k in range(5): u0=(k+1)/5; q.go(t2+.19*k,t2+.19*(k+1)-.02,up(MM(lx,-2.50+.62*top*u0*1.0,top*u0),s_),.10)
        land.append(q); q.bake()
# ================================================================ scenery
def many(mk,st,pts,sc_,key,sink=.03,rot=None):
    out=[]
    for i,(x,y,s_) in enumerate(pts): o=mk(i); put(o,ground_pt(st,x,y,-sink),rnd.uniform(0,6.28) if rot is None else rot,sc_*s_*st.s); vis(o,*WIN[key]); out.append(o)
    return out
def clone(o,name='c'): return link(bpy.data.objects.new(name,o.data),C['props'])
def lib_(l):
    for o in l: o.location=(0,0,-60)
    return l
sg=lib_([A.saguaro(f'sag{k}',C['props'],k) for k in range(4)]); pk=lib_([A.prickly(f'prk{k}',C['props'],k) for k in range(4)]); mes=lib_([A.mesa(f'mesa{k}',C['props'],k,1.5+.35*(k%3),2.0+.5*(k%2)) for k in range(4)]); pin=lib_([A.pinetree(f'pine{k}',C['props'],k,2.3+.3*k,k>1) for k in range(4)])
many(lambda i:clone(mes[i%4]),AA,((-5.8,10.5,1.6),(-1.4,14.5,1.9),(3.6,12.6,1.4),(8.6,11.0,1.7),(-11.5,12.5,1.9),(13.5,14.5,1.8),(-8.8,16.5,2.0),(6.2,18.5,2.2)),1.0,'A',.1)
many(lambda i:clone(sg[i%4]),AA,((-3.6,2.0,1.05),(-6.6,3.9,1.15),(-2.4,6.9,1.1),(.2,4.6,1.0),(2.6,7.0,1.1),(7.6,3.4,1.1),(-8.2,1.4,1.0),(9.0,6.0,1.2),(5.6,8.2,1.0),(-5.2,7.6,1.0),(-4.4,-1.9,.0),(11.2,3.2,1.1)),1.0,'A')
many(lambda i:clone(pk[i%4]),AA,((-2.9,-2.1,.85),(-3.6,1.1,1.0),(-.5,3.0,1.1),(4.9,-2.6,.95),(5.9,1.9,1.0),(-5.3,-1.1,1.0),(1.1,3.4,.9),(7.4,-1.0,1.0),(-7.4,-2.2,1.1),(-1.2,5.6,1.1)),1.0,'A')
wg=many(lambda i:A.wagon(C['props']) if i==0 else None,AA,((6.4,4.3,1.0),),1.05,'A',0,r(62))
many(lambda i:clone(pin[(i*3)%4]),CC,((5.2,1.9,1.1),(6.4,.9,1.25),(7.6,2.1,1.3),(4.3,2.5,.95),(8.8,.7,1.3),(3.3,2.7,.85),(9.8,2.0,1.4),(6.9,2.9,1.1),(-8.8,1.6,1.0),(-9.8,.5,1.1),(11.0,1.0,1.4)),1.0,'C')
many(lambda i:A.mission(C['props']),CC,((-4.6,2.7,1.0),),.95,'C',.04,CC.rot+r(24))
pop=[]
for k in range(3):
    P_=[]
    for i in range(46): x,y=rnd.normal(0,.55),rnd.normal(0,.36); h=rnd.uniform(.06,.15); P_.append((*tube([(x,y,-.02),(x+rnd.uniform(-.02,.02),y,h)],.006,4),1)); P_.append((*lathe([(.006,h-.01),(.030,h+.015),(.036,h+.035)],7,cap=False),0)); P_[-1]=(*xf((P_[-1][0],P_[-1][1]),(x,y,0)),0)
    v_,f_,mi=join(P_); pop.append(mesh_obj(f'poppy{k}',v_,f_,(M['orange'],M['leaf']),matidx=mi,col=C['props']))
lib_(pop); many(lambda i:clone(pop[i%3]),CC,((-2.9,-1.6,1),(-1.9,-2.1,.9),(3.1,-1.9,1),(-3.6,.4,1.1),(2.9,1.6,1),(-1.6,1.9,1),(4.3,-1.0,1.1),(-4.4,-1.4,1.1),(1.9,2.2,1),(-2.9,1.9,1.1),(5.4,-1.8,1.1),(-5.8,-.4,1.2),(-.7,2.3,.9)),1.25,'C',0)
vo=[A.volcano(f'volc{k}',C['props'],2.9,5.3+.3*k,k*3) for k in range(2)]
for o,(x,y,s_) in zip(vo,((-6.0,7.0,1.0),(3.4,6.4,.78))): p=ground_pt(MM,x,y,-.2); p[2]=.05; o.location=tuple(p); o.scale=(MM.s*s_,MM.s*s_,o.scale[2]*MM.s*s_); vis(o,*WIN['M'])
many(lambda i:clone(pk[i%4]),MM,((1.2,-3.1,.8),(6.0,-1.4,1.0),(1.9,-3.0,.9),(-1.2,-2.5,1.0),(-3.9,-2.6,1.1),(4.9,2.9,1.1),(3.3,4.4,1.1)),1.0,'M'); ol=lib_([A.tree(f'oli{k}',C['props'],'olive',k) for k in range(2)])
def tree(st,x,y,s_,key):
    b=ol[rnd.randint(2)]; o=clone(b); put(o,ground_pt(st,x,y,-.03),rnd.uniform(0,6),st.s*s_)
    for ch in b.children: c_=clone(ch); c_.parent=o
    vis(o,*WIN[key])
for x,y,s_ in((2.6,3.6,1.7),(4.1,4.4,1.8),(1.9,5.0,1.7),(5.3,3.6,1.7),(-7.0,2.6,1.8),(-6.6,-1.0,1.6),(-.6,-2.9,1.3),(3.1,6.0,1.9)): tree(MM,x,y,s_,'M')
for x,y,s_ in((2.5,2.6,1.3),(-6.0,2.3,1.5),(-2.4,2.6,1.3)): tree(CC,x,y,s_,'C')
rk=lib_([A.rock(f'rk{k}',C['props'],k,M['strata'] if k<3 else M['stone']) for k in range(5)])
for st,key,box_,n in((AA,'A',(-7,7.5,-3.2,5),170),(CC,'C',(-7,7,-3,2.4),110),(MM,'M',(1.6,6,-3.4,4),70)):
    for _ in range(n):
        x,y=rnd.uniform(*box_[:2]),rnd.uniform(*box_[2:])
        if abs(y)<.6 and abs(x)<3.2 and key!='M': continue
        p=ground_pt(st,x,y,-.01)
        if gz(p[0],p[1])<.03: continue
        o=clone(rk[rnd.randint(5)]); put(o,p,rnd.uniform(0,6),st.s*rnd.uniform(.015,.055)*(2.6 if rnd.rand()<.09 else 1)); vis(o,*WIN[key])
# a tumbleweed rolls through
P_=[]
for i in range(26): a=R3.random(random_state=rnd); P_.append((*tube(a.apply(np.stack([np.cos(np.linspace(0,5.6,18)),np.sin(np.linspace(0,5.6,18)),.18*np.sin(np.linspace(0,9,18))],1)*rnd.uniform(.80,1.02)),.022,5),0))
v_,f_,_=join(P_); tw=mesh_obj('tumble',v_,f_,(simple('weed','#a8803e',.9),),col=C['props']); tws=tw
def tumble(o,t0,t1,x0,x1,y,rr):
    x=track([(0,x0),(t0,x0),(t1,x1,'l')]); p=np.stack([AA.o[0]+x,np.full(N,AA.o[1]+y)+.3*np.sin(x*.8),0*T],1); p[:,2]=np.maximum(0,ground(p[:,0],p[:,1]))+rr*.95+.42*np.abs(np.sin((T-t0)*4.2))*rr*1.6; q=(R3.from_rotvec(np.stack([0*T,(x-x0)/rr,0*T],1))).as_quat()[:,[3,0,1,2]]; bake_obj(o,loc=p,quat=q); o.scale=(rr,)*3; vis(o,(t0,t1))
tumble(tw,2.6,8.6,-9,11,2.35,.30); tumble(link(bpy.data.objects.new('tumble2',tw.data),C['props']),37.4,43.6,-9.5,11,2.55,.30)
cl=lib_([A.cloud(f'cloud{k}',C['props'],k) for k in range(4)])
def cloud(p,s_,drift=.05):
    if np.linalg.norm(EYE-np.asarray(p),axis=1).min()<2.9*s_+.6: print('cloud in the way, left out'); return
    o=clone(cl[rnd.randint(4)]); bake_obj(o,loc=np.asarray(p)+np.stack([drift*(T-T[len(T)//2]),0*T,0*T],1)); o.scale=(s_,)*3; o.rotation_euler=(0,0,rnd.uniform(0,6)); return o
for x,y,z,s_ in((-9,17,6.6,1.5),(4.5,19,7.4,1.7),(12,15,6.4,1.4),(-17,14,6.8,1.5),(-1.5,24,8.6,1.9)): o=cloud(AA(x,y,z),s_); o and vis(o,*WIN['A'])
for x,y,z,s_ in((-7,16,5.4,1.3),(6.5,20,6.4,1.6),(-16,22,6.0,1.7),(16,18,5.6,1.5)): o=cloud(CC(x,y,z),s_); o and vis(o,*WIN['C'])
for x,y,z,s_ in((-9,15,7.2,1.2),(7,17,7.6,1.4),(15,13,6.2,1.2)): o=cloud(MM(x,y,z),s_); o and vis(o,(26.4,38))
for t0,t1,a in((12.95,14.1,MX),(26.5,27.7,US),(35.9,37.1,MX)):        # flown past on the way
    for i in range(9):
        t=t0+(t1-t0)*i/8; p=where(a,t); f=frz(t); sd=1 if i%2 else -1; q=rnd.uniform(2.6,4.6); w_=rnd.uniform(3,7); o=cloud(p+np.array([math.cos(f)*sd*q-math.sin(f)*w_,math.sin(f)*sd*q+math.cos(f)*w_,rnd.uniform(-1.6,1.2)]),rnd.uniform(.45,.85),0); o and vis(o,(t0-.6,t1+.7))
# ================================================================ effects tied to the story
for a in(US,MX,TX):
    a.bake()
    if a is TX: vis(a.b['root'],*WIN['A'])
    for t,q,h in a.land:
        w_=gz(q[0],q[1]); scn=float(np.interp(t,T,a.SC))
        if q[2]<=max(0,w_)+.05: dust(t,q,scn,h)
for s_ in land[:10]: dust(s_.m[-1][1],s_.m[-1][2]-[0,0,s_.sc*.9],.22,.5,3)
RIVZ=AA.z*0+.01
dust(KICK+.62,c1,.8,.7,8); grains(KICK,c0+[0,0,.05],.9,40,3.6); dust(KICK2,b,.8,.7,8); grains(KICK2,b+[0,0,.05],.9,40,3.6)
def river_x(y):                                            # where the Rio Grande runs through the stage
    xs=np.linspace(-1.6,1.6,161); z=ground(AA.o[0]+xs,np.full(161,AA.o[1]+y)); return float(xs[int(np.argmin(z))])
print('river at', [(y,round(river_x(y),2)) for y in(-2,-1.3,-.9,0,1,2)])
q=where(TX,7.66); [spray(7.66,[AA.o[0]+river_x(q[1]-AA.o[1]+dy),q[1]+dy,.02],.85,4.6,1.6,11,60) for dy in(-.35,)]; print('stomp river x',river_x(q[1]-AA.o[1]-.35),'texas',q[0]-AA.o[0],q[1]-AA.o[1])
for c in cR: spray(c+.02,[*(AA.o+[river_x(-.55),-.55]),0.02],.50,4.8 if c!=cR[-1] else 6.4,1.8,12 if c!=cR[-1] else 18)
for c in cN[::2]: spray(c+.02,[*(AA.o+[river_x(-.55),-.55]),0.02],.42,4.4,1.7,10)
spray(27.97,SS(shipx(27.95),-1.3,.05),SS.s*1.1,5.4,2.3,14); spray(27.99,SS(shipx(27.95),1.9,.05),SS.s*1.1,5.0,2.3,10)
for t in np.arange(26.5,31.0,.22): x=float(np.interp(t,T,sh_x))-5.0; [spray(t,SS(x,.22+m*.55,.05),SS.s*.55,3.6,2.2,5,10) for m in(-1,1)]
# Texas gets his hat on the word "America", with a burst of gold
HT=5.43; hz=track([(0,7.5),(5.00,7.5),(HT,0,'i')])+np.where(T>=HT,.22*np.abs(np.sin((T-HT)*17))*np.exp(-np.maximum(T-HT,0)*9),0); hz=np.where((T<5.00)|(T>51.9),60.,hz); bake_obj(TX.b['hat'],loc=np.stack([0*T,0*T,hz],1))
f0=int(round(HT*FPS)); p=AA(2.75,-1.85,1.25); cv=EYE[f0]-p; cv/=np.linalg.norm(cv); q_=.72
stars.add(HT,.2,lambda t:np.repeat((p+cv*.5)[None],len(t),0),lambda t:np.repeat((q_*2.1*np.array([.5,1.0,.8,.5,.25,.08,.0])[np.clip(np.round(t*FPS).astype(int),0,6)])[:,None],3,1),lambda t:np.repeat(np.array((1.,0,0,0))[None],len(t),0))
for i in range(34):
    a=2*pi*i/34; v=(math.cos(a)*np.array([1,0,0])+np.array([0,0,1])*math.sin(a)-.4*np.array([0,1,0]))*rnd.uniform(3.5,7)*q_; life=rnd.uniform(.25,.5); sparks.add(HT,life,lambda t,v=v:p+v*t[:,None]*np.exp(-t*2)[:,None],lambda t,life=life:np.stack([.8*(1-t/life),.8*(1-t/life),.3*(1-t/life)+.001],1)*q_,lambda t,v=v:zq(np.repeat(v[None],len(t),0)))
for P_ in(sparks,stars,puffs,*SPR,*GRN): P_.bake()
# nothing may fly through the lens
def near(name,P,rad,w=None):
    d=np.linalg.norm(EYE-P,axis=1)-rad; ok=d>.55*np.maximum(rad,.25)
    if w is not None: ok|=~w
    f=np.flatnonzero(~ok)
    if len(f): print('NEAR LENS',name,P[f[0]].round(1),f'{f[0]/FPS:.2f}-{f[-1]/FPS:.2f}',round(float(d[f].min()),2))
for nm,a in(('US',US),('MX',MX),('TX',TX)): near(nm,a.W+np.stack([0*T,0*T,a.SC],1),a.SC)
for i,(h,a,b) in enumerate(HS): near(f'horse{i}',h.P+[0,0,.8*h.sc],.9*h.sc,None if a is None else (T>=a)&(T<b))
for i,q in enumerate(troops+fifty+land): near(f'sol{i}',q.W,q.sc)
# ================================================================ render settings
sc.frame_start=0; sc.frame_end=N-1; sc.render.fps=FPS; rr=sc.render; rr.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=10; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_quality='FAST'; c.denoising_prefilter='ACCURATE'; c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=2; c.transparent_max_bounces=10; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.sample_clamp_direct=0
c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; sc.world.light_settings.distance=6; rr.use_motion_blur=True; rr.motion_blur_shutter=.42; rr.use_persistent_data=True; rr.resolution_x=1080; rr.resolution_y=1920; rr.image_settings.file_format='JPEG'; rr.image_settings.quality=96; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.look='None'
for m in bpy.data.materials: m.cycles.emission_sampling='NONE'
print('objects',len(bpy.data.objects),'frames',N); bpy.ops.wm.save_as_mainfile(filepath='/home/user/film_west/film.blend',compress=False); print('saved')
