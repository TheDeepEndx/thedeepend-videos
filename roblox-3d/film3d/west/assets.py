"""Everything that can be seen: balls, eyes, hats, blades, shields, cats, ships, buildings, plants. Ball radius = 1, front = -Y."""
from lib import *
sin,cos,pi,rad=math.sin,math.cos,math.pi,math.radians
M={}
def mats():
    M['gold']=simple('gold','#f0b03a',0.26,1.0); M['bronze']=simple('bronze','#c98a45',0.32,1.0,bump=0.05,bscale=9); M['steel']=simple('steel','#dfe4ea',0.18,1.0)
    M['leather']=simple('leather','#5b3420',0.6,bump=0.2,bscale=30); M['wood']=simple('wood','#8a5a32',0.65,bump=0.25,bscale=14,var=0.35); M['darkwood']=simple('darkwood','#4a2e1c',0.7,bump=0.2,bscale=16,var=0.3)
    M['red']=simple('red','#c4182a',0.75,sheen=0.4); M['blue']=simple('blue','#1c56b4',0.7); M['ruby']=simple('ruby','#c8102e',0.1,coat=1.0); M['lapis']=simple('lapis','#1b3f9a',0.35,coat=0.5)
    M['white']=simple('white','#f4f1ea',0.7); M['black']=simple('black','#0c0c10',0.45); M['eye']=simple('eye','#ffffff',0.22,coat=0.6,emit=0.34); M['rim']=simple('rim','#08080c',0.35,coat=0.4)
    M['marble']=simple('marble','#efe6d2',0.55,bump=0.08,bscale=8,var=0.12); M['stone']=simple('stone','#a89a86',0.85,bump=0.5,bscale=7,var=0.35); M['cliff']=simple('cliff','#a3917a',0.9,bump=0.8,bscale=3.2,var=0.45)
    M['leaf']=simple('leaf','#5f8f45',0.6,var=0.3,bscale=6); M['palm']=simple('palm','#7aa84a',0.5); M['trunk']=simple('trunk','#7a5a3a',0.85,bump=0.5,bscale=18); M['olive']=simple('olive','#6f8a50',0.7,bump=0.6,bscale=9,var=0.35)
    M['cloud']=simple('cloud','#ffffff',1.0,emit=0.12,bump=0.4,bscale=2.2); M['dust']=simple('dust','#e2c79a',1.0,emit=0.05); M['foam']=simple('foam','#ffffff',0.6,emit=0.1)
    M['spark']=simple('spark','#ffb347',0.5,emit=38.0); M['flash']=simple('flash','#fff0c8',0.5,emit=26.0); M['lamp']=simple('lamp','#ffb257',0.5,emit=14.0); M['cateye']=None
    M['shaft']=simple('shaft','#6b4a2b',0.7); M['feather']=simple('feather','#e8dcc8',0.8); M['iron']=simple('iron','#6b7078',0.35,0.9)
    # pyramids: rows of stone blocks
    m,t,out=material('pyramid'); tc=t.new('ShaderNodeTexCoord').outputs['Object']; sep=t.new('ShaderNodeSeparateXYZ'); t.link(tc,sep.inputs[0])
    com=t.new('ShaderNodeCombineXYZ'); t.link(t.math('ADD',sep.outputs[0],sep.outputs[1]),com.inputs[0]); t.link(sep.outputs[2],com.inputs[1])
    b=t.new('ShaderNodeTexBrick'); t.link(com.outputs[0],b.inputs['Vector']); b.inputs['Scale'].default_value=7; b.inputs['Color1'].default_value=rgb('#e6c07c'); b.inputs['Color2'].default_value=rgb('#cfa35e'); b.inputs['Mortar'].default_value=rgb('#8a6638'); b.inputs['Mortar Size'].default_value=0.018; b.inputs['Row Height'].default_value=0.36; b.inputs['Brick Width'].default_value=0.8
    n=t.noise(tc,5,4); c=t.mix(t.math('MULTIPLY',n,0.45),b.outputs[0],rgb('#a57c46')); p=principled(t,Base_Color=c,Roughness=0.9)
    t.link(t.bump(t.math('ADD',t.math('MULTIPLY',b.outputs[1],-1.0),t.math('MULTIPLY',t.noise(tc,30,2),0.5)),0.6,0.05),p.inputs['Normal']); t.link(p.outputs[0],out.inputs[0]); M['pyramid']=m
def skin(name):
    m,t,out=material('skin_'+name); tc=t.new('ShaderNodeTexCoord').outputs['Object']; s=t.new('ShaderNodeSeparateXYZ'); t.link(tc,s.inputs[0])
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],0.5,0.5),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[2],0.5,0.5),uv.inputs[1])
    c=t.image(f'/home/user/film_west/data/flag_{name}.tga',uv.outputs[0]); g=t.noise(tc,3.2,3); c=t.mix(t.math('MULTIPLY',t.math('SUBTRACT',g,0.35,clamp=True),0.35),c,t.mix(0.75,c,(0.02,0.02,0.03,1)))
    b=principled(t,Base_Color=c,Roughness=0.38,Coat_Weight=0.55,Coat_Roughness=0.16,Specular_IOR_Level=0.45); t.link(t.bump(t.noise(tc,42,2),0.05,0.02),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0]); return m
# ---------- eyes
EXPR={'neutral':(.19,.25,0,None,None),'angry':(.215,.25,0,(.075,.78),None),'flat':(.205,.24,-.02,(.045,.05),None),'smug':(.205,.24,-.02,(.03,.30),(-.13,-.05)),
      'shock':(.245,.31,.02,None,None),'happy':(.21,.23,.03,None,(-.03,.0)),'sad':(.20,.24,-.01,(.08,-.62),None),'blink':(.21,.022,-.03,None,None)}
def eye_shape(e,n,grow=0.0):
    if e=='blink': return [(x,(z)*.085-.035) for x,z in eye_shape('neutral',n,grow)]
    w,h,dz,top,bot=EXPR[e]; out=[]
    for i in range(n):
        a=2*pi*i/n; ca,sa=cos(a),sin(a); r=(abs(ca/w)**2.5+abs(sa/h)**2.5)**(-1/2.5)
        cand=[r]
        if top:
            den=sa-top[1]*ca
            if den>1e-4: cand.append(max(.012,top[0]/den))
        if bot:
            den=-(sa-bot[1]*ca)
            if den>1e-4: cand.append(max(.012,-bot[0]/den))
        k=14.0/0.2; m=-math.log(sum(math.exp(-k*(q-min(cand))) for q in cand))/k+min(cand)   # soft minimum = round corners
        m=min(m,min(cand)); out.append(((m+grow)*ca,(m+grow)*sa+dz))
    return out
def eyes(name,col,cx=.315,cz=.12,n=56):
    rings=[1,.93,.8,.6,.35,.12]; V={}
    def verts(e):
        vs=[]
        for grow,rad0,dome in((.045,1.004,.012),(0,1.014,.028)):
            for m in(1,-1):
                sh=eye_shape(e,n,grow)
                for q in rings:
                    for (x,z) in sh:
                        dzc=EXPR[e][2]; X=m*(cx+x*q); Z=cz+dzc+(z-dzc)*q; d=X*X+Z*Z; y=-math.sqrt(max(.02,1-d)); R=rad0+dome*(1-q*q); vs.append((X*R,y*R,Z*R))
                vs.append(tuple(c*(rad0+dome) for c in(m*cx,-math.sqrt(1-cx*cx-(cz+EXPR[e][2])**2),cz+EXPR[e][2])))
        return vs
    F=[];MI=[]; per=n*len(rings)+1
    for k in range(4):
        o=k*per; flip=(k%2==1)
        for j in range(len(rings)-1):
            for i in range(n):
                q=(o+j*n+i,o+j*n+(i+1)%n,o+(j+1)*n+(i+1)%n,o+(j+1)*n+i); F.append(q[::-1] if flip else q); MI.append(0 if k<2 else 1)
        for i in range(n):
            q=(o+(len(rings)-1)*n+i,o+(len(rings)-1)*n+(i+1)%n,o+per-1); F.append(q[::-1] if flip else q); MI.append(0 if k<2 else 1)
    o=mesh_obj(name+'_eyes',verts('neutral'),F,(M['rim'],M['eye']),matidx=MI,col=col); o.shape_key_add(name='Basis')
    for e in EXPR:
        if e=='neutral': continue
        k=o.shape_key_add(name=e); k.value=0; k.data.foreach_set('co',np.array(verts(e),np.float32).ravel())
    return o
# ---------- hats
def shell(lo,R,nu=96,nv=26,top=90,name='shell',mats_=(),col=None,thick=.05,matfn=None):
    """a hat that covers the ball from its lower edge lo(azimuth) up to the top; azimuth 0 = front, degrees"""
    def f(u,v):
        a=u*360-180; l=lo(a); p=l+(top-l)*v; r=R(a,p); A,Q=rad(a),rad(p); return (r*cos(Q)*sin(A),-r*cos(Q)*cos(A),r*sin(Q))
    v,F=grid(nu,nv,f,closeu=True); mi=None
    if matfn: mi=[matfn((i%nu)/nu*360-180,(i//nu)/(nv-1)) for i in range(len(F))]
    o=mesh_obj(name,v,F,mats_,matidx=mi,col=col); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=thick; s.offset=1; return o
def interp(pts):
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    from scipy.interpolate import PchipInterpolator; f=PchipInterpolator(xs,ys); return lambda a: float(f(min(xs[-1],abs(a))))
def edge(lo,R,r,mat,name,col,dr=.02,step=3):
    pts=[]
    for a in range(-180,181,step): p=lo(a); q=R(a,p)+dr; A,Q=rad(a),rad(p); pts.append((q*cos(Q)*sin(A),-q*cos(Q)*cos(A),q*sin(Q)))
    v,f=tube(pts,r,8,cap=False); return mesh_obj(name,v,f,(mat,),col=col)
def greek_helmet(col):
    lo=interp([(0,-14),(5,-13),(8.5,14),(12,33),(24,38),(34,33),(40,8),(44,-30),(52,-40),(66,-34),(82,-20),(120,-28),(180,-34)])
    sm=lambda x:(lambda k:k*k*(3-2*k))(max(0.,min(1.,x)))
    R=lambda a,p: 1.075+.035*math.exp(-(a/9)**2)*sm((62-p)/34)+.05*math.exp(-((abs(a)-50)/16)**2)*sm((12-p)/24)+.07*(max(0,(-p-10)/30))*(abs(a)>100)
    root=empty('helmet',col); h=shell(lo,R,192,34,name='helmet_shell',mats_=(M['bronze'],),col=col,thick=.045); e=edge(lo,R,.026,M['gold'],'helmet_edge',col,dr=.03,step=2)
    # crest: a comb of red bristles from the brow to the neck
    V=[];n=78
    parts=[]
    import random; rn=random.Random(4)
    for i in range(n):
        q=rad(62+ (222-62)*i/(n-1)); 
        for k in(-1,0,1):
            L=.40*(1-.25*abs((i/(n-1))-.42))*(1+rn.uniform(-.06,.06)); b=(k*.045,-cos(q)*1.12,sin(q)*1.12); t_=(k*.075+rn.uniform(-.01,.01),-cos(q-.05)*(1.12+L),sin(q-.05)*(1.12+L)); parts.append((*tube([b,[(b[j]*.5+t_[j]*.5) for j in range(3)],t_],[.028,.036,.020],6),0))
    base=[(0,-cos(rad(d))*1.12,sin(rad(d))*1.12) for d in range(60,226,6)]; parts.append((*tube(base,.05,8),1))
    v,f,mi=join(parts); c=mesh_obj('crest',v,f,(M['red'],M['gold']),matidx=mi,col=col)
    for o in(h,e,c): o.parent=root
    return root
def nemes(col):
    lo=interp([(0,29),(20,29),(36,24),(46,8),(54,-22),(60,-46),(74,-50),(90,-36),(120,-24),(180,-20)])
    flare=lambda a,p: .19*math.exp(-((abs(a)-82)/26)**2)*max(0,min(1,(62-p)/50))
    R=lambda a,p: 1.06+flare(a,p)+.03*sin(rad(p)*22)*0
    root=empty('nemes',col)
    m,t,out=material('nemes'); tc=t.new('ShaderNodeTexCoord').outputs['Object']; s=t.new('ShaderNodeSeparateXYZ'); t.link(tc,s.inputs[0])
    st=t.math('SINE',t.math('MULTIPLY',t.math('ADD',s.outputs[2],t.math('MULTIPLY',t.math('ABSOLUTE',s.outputs[0]),0.22)),34)); k=t.ramp(t.math('MULTIPLY_ADD',st,0.5,0.5),[(0.44,(0,0,0,1)),(0.52,(1,1,1,1))])
    b=principled(t,Base_Color=t.mix(k,rgb('#17409c'),rgb('#f0b32e')),Roughness=0.42,Coat_Weight=0.3); t.link(k,b.inputs['Metallic']) if False else None
    t.link(t.bump(st,0.25,0.03),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0])
    h=shell(lo,R,144,30,name='nemes_cloth',mats_=(m,),col=col,thick=.05); e=edge(lo,R,.03,M['gold'],'nemes_edge',col,dr=.03,step=3)
    band=[(1.12*cos(rad(31))*sin(rad(a)),-1.12*cos(rad(31))*cos(rad(a)),1.12*sin(rad(31))) for a in range(-38,39,4)]; v,f=tube(band,.055,8); bo=mesh_obj('nemes_band',v,f,(M['gold'],),col=col)
    # the cobra on the forehead
    y=-1.12*cos(rad(38)); z=1.12*sin(rad(38)); pts=[(0,y+.10,z+.06),(0,y-.03,z+.02),(0,y-.13,z+.10),(0,y-.13,z+.22),(0,y-.09,z+.33),(0,y-.13,z+.42),(0,y-.22,z+.45)]
    from scipy.interpolate import make_interp_spline; q=np.linspace(0,1,24); sp=make_interp_spline(np.linspace(0,1,7),np.array(pts),3)(q); rr=np.interp(q,[0,.25,.45,.62,.8,.92,1],[.03,.05,.055,.05,.045,.055,.02])
    p1=tube(sp,list(rr),10); hood=sphere(1,16,10,(0,y-.115,z+.25),(.115,.03,.13)); v,f,mi=join([(*p1,0),(*hood,0),(*sphere(.018,8,6,(-.035,y-.2,z+.47)),1),(*sphere(.018,8,6,(.035,y-.2,z+.47)),1)]); cb=mesh_obj('cobra',v,f,(M['gold'],M['ruby']),matidx=mi,col=col)
    for o in(h,e,bo,cb): o.parent=root
    return root
def persian_crown(col):
    root=empty('crown',col); n=72; r=.70; parts=[]
    ring=lambda r0,r1,z0,z1: lathe([(r0,z0),(r1,z1)],n,cap=False)
    prof=[(r,.0),(r+.02,.0),(r+.045,.03),(r+.045,.09),(r+.015,.12),(r+.05,.36),(r+.07,.38),(r+.07,.44),(r+.04,.46),(r-.02,.46),(r-.03,.36),(r-.04,.0)]
    v,f=lathe(prof+[prof[0]],n,cap=False); parts.append((v,f,0))
    for i in range(12):    # stepped battlements
        a=2*pi*i/12
        for (w,h0,h1) in((.25,.44,.56),(.16,.56,.66),(.075,.66,.76)): parts.append((*xf(box(w,.07,h1-h0,(0,0,(h0+h1)/2)),(sin(a)*(r+.02),-cos(a)*(r+.02),0),(0,0,a)),0))
        a+=pi/12; parts.append((*xf(sphere(.05,12,8),(sin(a)*(r+.05),-cos(a)*(r+.05),.24),(0,0,0),(1,1,1.25)),1 if i%2 else 2))
    for i in range(24): a=2*pi*i/24; parts.append((*sphere(.022,8,6,(sin(a)*(r+.05),-cos(a)*(r+.05),.06)),3))
    v,f,mi=join(parts); c=mesh_obj('crown_gold',v,f,(M['gold'],M['ruby'],M['lapis'],M['white']),matidx=mi,col=col); cap=sphere(1,32,16,(0,0,.1),(.70,.70,.42)); q=mesh_obj('crown_cap',*cap,(simple('capcloth','#7d1230',0.8,sheen=0.6),),col=col)
    c.parent=root; q.parent=root; return root
# ---------- blades (grip at the origin, blade along +Z, edge towards +X)
def blade(name,cols,prof,center,mat,guard,col,depth=.028):
    """prof: [(s,width_left,width_right)], center(s)->(x,z)"""
    V=[];F=[];k=len(prof)
    for i,(s,wl,wr) in enumerate(prof):
        x,z=center(s); x2,z2=center(s+.01); dx,dz=x2-x,z2-z; L=math.hypot(dx,dz); nx,nz=dz/L,-dx/L; m=(wr-wl)/2; d=depth*(1 if i<k-1 else .1)
        V+=[(x-nx*wl,0,z-nz*wl),(x+nx*m,d,z+nz*m),(x+nx*wr,0,z+nz*wr),(x+nx*m,-d,z+nz*m)]
    for i in range(k-1):
        for j in range(4): F.append((i*4+j,i*4+(j+1)%4,(i+1)*4+(j+1)%4,(i+1)*4+j))
    F+= [(3,2,1,0),((k-1)*4,(k-1)*4+1,(k-1)*4+2,(k-1)*4+3)]
    v,f,mi=join([(V,F,0)]+guard); o=mesh_obj(name,v,f,mat,smooth=True,matidx=mi,col=col); me=o.data; nv=len(V)
    # clean bevels: smooth along the blade, a hard line only on the ridge and the two cutting edges
    for e in me.edges:
        p,q=e.vertices
        if p<nv and q<nv and abs(p-q)==4: e.use_edge_sharp=True
    return o
def khopesh(col):
    g=[(*tube([(0,0,-.17),(0,0,.12)],[.045,.04],10),1),(*sphere(.065,12,8,(0,0,-.19)),2),(*tube([(0,0,.12),(0,0,.17)],[.065,.055],12),2)]
    def c(s):
        if s<.42: return (0,.15+s*1.0)
        a=(s-.42)*2.35; return (-.34+.34*cos(a)+.44*sin(a*.5)*0+.0+ .30*(1-cos(a))*2.1, .57+.52*sin(a*.86)) 
    pr=[]; 
    for i in range(34):
        s=i/33*1.42; w=.045+.055*max(0,min(1,(s-.45)/.3))*(1-max(0,(s-1.2)/.24)); pr.append((s,.04 if s<1.3 else .04*(1.42-s)/.12+.003,max(.004,w*1.35 if s<1.36 else .02)))
    return blade('khopesh',None,pr,c,(M['bronze'],M['leather'],M['gold']),g,col,.022)
def shamshir(col):
    g=[(*tube([(0,0,-.17),(0,0,.12)],[.042,.045],10),1),(*xf(box(.30,.09,.055),(0,0,.14)),2),(*sphere(.045,10,8,(.15,0,.14)),2),(*sphere(.045,10,8,(-.15,0,.14)),2),(*sphere(.07,12,8,(0,0,-.2),(1,1,.8)),2),(*sphere(.03,8,6,(0,-.05,.14)),3)]
    c=lambda s:(-.16*s*s,.16+s); pr=[(i/25*1.32,.03+.012*sin(i/25*pi),.062*(1-max(0,(i/25-.72)/.28)**1.6)+.002) for i in range(26)]
    return blade('shamshir',None,pr,c,(M['steel'],M['darkwood'],M['gold'],M['ruby']),g,col,.022)
def xiphos(col):
    g=[(*tube([(0,0,-.17),(0,0,.12)],[.042,.045],10),1),(*xf(box(.32,.1,.06),(0,0,.14)),2),(*sphere(.07,12,8,(0,0,-.2)),2)]
    w=lambda u:(.062+.034*sin(pi*min(1,u/.92))**2*(1 if u>.35 else u/.35))*(1 if u<.8 else max(.0,(1-u)/.2)**.8)+.002
    pr=[(i/27*1.18,w(i/27),w(i/27)) for i in range(28)]; return blade('xiphos',None,pr,lambda s:(0,.16+s),(M['steel'],M['leather'],M['bronze']),g,col,.03)
def hoplon(col):
    """round Greek shield, front = -Y"""
    v,f=lathe([(.001,.16),(.2,.155),(.42,.12),(.60,.045),(.64,.035),(.70,.03),(.71,.0),(.62,-.0),(.45,.06),(.2,.1),(.001,.11)],48,cap=False); parts=[(v,f,0)]
    lam=[box(.10,.03,.62,(0,0,0))]; parts.append((*xf(lam[0],(-.135,0,.02),(0,0,0)),1)) if False else None
    for s in(-1,1): parts.append((*xf(box(.10,.62,.03),(s*.135,-.01,.165),(0,0,s*.42)),1))
    for i in range(20): a=2*pi*i/20; parts.append((*sphere(.02,8,6,(.665*cos(a),.665*sin(a),.045)),2))
    v,f,mi=join(parts); v=[(x,-z,y) for x,y,z in v]; o=mesh_obj('hoplon',v,f,(M['bronze'],M['red'],M['gold']),matidx=mi,col=col); return o
def wicker(col):
    """tall Persian shield, front = -Y"""
    m,t,out=material('wicker'); tc=t.new('ShaderNodeTexCoord').outputs['Object']; w=t.new('ShaderNodeTexWave'); t.link(tc,w.inputs[0]); w.inputs['Scale'].default_value=7; w.bands_direction='Z'; w.inputs['Distortion'].default_value=1.2
    w2=t.new('ShaderNodeTexWave'); t.link(tc,w2.inputs[0]); w2.inputs['Scale'].default_value=9; w2.bands_direction='X'; k=t.math('MULTIPLY',w.outputs[1],w2.outputs[1]); b=principled(t,Base_Color=t.mix(k,rgb('#8a5a2a'),rgb('#e0b064')),Roughness=0.7); t.link(t.bump(k,0.6,0.03),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0])
    v,f=grid(20,28,lambda u,q:((u-.5)*1.0*(1-.0*q),-.10*cos((u-.5)*pi)-.02,(q-.5)*1.36)); o=mesh_obj('wicker',v,f,(m,),col=col); s=o.modifiers.new('t','SOLIDIFY'); s.thickness=.05
    r=[]; 
    for q in np.linspace(0,1,60,endpoint=False):
        a=2*pi*q; x=max(-1,min(1,1.25*cos(a)))*.5; z=max(-1,min(1,1.25*sin(a)))*.68; r.append((x,-.10*cos(x*pi)-.05,z))
    v,f=tube(r+[r[0]],.035,8,cap=False); e=mesh_obj('wicker_rim',v,f,(M['gold'],),col=col); e.parent=o; b=mesh_obj('wicker_boss',*sphere(.15,20,12,(0,-.15,0),(1,.5,1)),(M['gold'],),col=col); b.parent=o; return o
# ---------- a countryball
def ball(name,col,seg=96):
    root=empty(name,col); sq=empty(name+'_sq',col); sq.parent=root      # root: on the ground; sq: squash and lean around the foot
    b=mesh_obj(name+'_body',*sphere(1,seg,seg//2),(skin(name),),col=col); b.parent=sq; b.location=(0,0,1); e=eyes(name,col); e.parent=b
    hat=empty(name+'_hat',col); hat.parent=b; return dict(root=root,sq=sq,body=b,eyes=e,hat=hat,name=name)
# ---------- little soldiers: one mesh each
def mini(name,flag,col,spear=True):
    v,f=sphere(1,32,16); parts=[(v,f,0)]
    n=20
    for m in(1,-1):
        for g,R,k in((.05,1.01,1),(0,1.03,2)):
            sh=eye_shape('angry',n,g); vs=[]; 
            for (x,z) in sh:
                X=m*(.33+x*1.15); Z=.12+z*1.15; y=-math.sqrt(max(.02,1-X*X-Z*Z)); vs.append((X*R,y*R,Z*R))
            X=m*.33; Z=.12; vs.append((X*(R+.03),-math.sqrt(1-X*X-Z*Z)*(R+.03),Z*(R+.03))); F=[((i,(i+1)%n,n) if m==1 else ((i+1)%n,i,n)) for i in range(n)]; parts.append((vs,F,k))
    if flag=='persia':
        parts.append((*xf(lathe([(1.0,0),(1.03,.1),(.9,.45),(.62,.75),(.3,.92),(.02,.95)],28),(0,0,.42)),3)); parts.append((*xf(lathe([(.99,0),(1.06,.02),(1.06,.14),(1.0,.16)],28,cap=False),(0,0,.40)),4))
    else:
        parts.append((*xf(lathe([(1.05,0),(1.09,.02),(1.08,.12),(1.0,.35),(.78,.62),(.42,.78),(.02,.82)],28),(0,0,.34)),4)); 
        for i in range(16): q=rad(55+130*i/15); parts.append((*tube([(0,-cos(q)*1.1,sin(q)*1.1),(0,-cos(q)*1.52,sin(q)*1.52)],[.09,.07],6),3))
    if spear: parts.append((*tube([(1.12,-.35,-1.0),(1.12,-.35,2.1)],.045,6),5)); parts.append((*lathe([(.1,2.1),(.12,2.2),(.001,2.6)],8),6)); parts[-1]=(*xf((parts[-1][0],parts[-1][1]),(1.12,-.35,0)),6)
    if flag=='greece':
        s=lathe([(.001,.2),(.4,.15),(.62,.05),(.72,.03),(.72,0)],24,cap=False); s=([(x,-z,y) for x,y,z in s[0]],s[1]); parts.append((*xf(s,(-.62,-.92,-.12)),4)); 
        for q in(-1,1): parts.append((*xf(box(.12,.04,.7),(-.62+q*.16,-1.12,-.1),(0,q*.44,0)),3))
    v,f,mi=join(parts); cap=simple('minicap','#e0a92e',0.7) if flag=='persia' else M['red']
    o=mesh_obj(name,v,f,(bpy.data.materials.get('skin_'+flag) or skin(flag),M['rim'],M['eye'],cap,M['gold'] if flag=='persia' else M['bronze'],M['shaft'],M['steel']),matidx=mi,col=col)
    return o
# ---------- cats (feet on the ground, front = -Y, shoulder height ~ .42)
def cat_mat(name,base,stripe=None,k=1.0,white=False):
    m,t,out=material('cat_'+name); tc=t.new('ShaderNodeTexCoord').outputs['Object']; c=rgb(base)
    if stripe:
        w=t.new('ShaderNodeTexWave'); q=t.new('ShaderNodeSeparateXYZ'); t.link(tc,q.inputs[0]); cv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('ADD',t.math('MULTIPLY',q.outputs[1],.75),t.math('ADD',q.outputs[2],t.math('MULTIPLY',t.math('ABSOLUTE',q.outputs[0]),-.45))),cv.inputs[1]); t.link(t.math('MULTIPLY',q.outputs[0],.25),cv.inputs[0]); t.link(cv.outputs[0],w.inputs[0]); w.bands_direction='Y'; w.inputs['Scale'].default_value=4.6; w.inputs['Distortion'].default_value=1.6; w.inputs['Detail'].default_value=1.5; c=t.mix(t.ramp(w.outputs[1],[(0.45,(0,0,0,1)),(0.62,(1,1,1,1))]),c,rgb(stripe))
    if white:
        s=t.new('ShaderNodeSeparateXYZ'); t.link(tc,s.inputs[0]); n=t.noise(tc,3,1); c=t.mix(t.ramp(t.math('ADD',s.outputs[2],t.math('MULTIPLY',n,0.2)),[(0.26,(1,1,1,1)),(0.30,(0,0,0,1))]),c,rgb('#f6efe4'))
    b=principled(t,Base_Color=c,Roughness=0.62,Sheen_Weight=0.7,Specular_IOR_Level=0.3); t.link(t.bump(t.noise(tc,60,2),0.12,0.01),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0]); return m
def cat_parts(col):
    """shared meshes: walking body, sitting body, head, leg, tail"""
    P={}
    P['walk']=fused('cat_walk',[sphere(.135,16,10,(0,-.16,.36),(1,1.15,1.08)),sphere(.125,16,10,(0,0,.36),(1,1.4,1)),sphere(.14,16,10,(0,.17,.36),(1,1.15,1.05)),sphere(.09,12,8,(0,-.27,.43),(1,1,1.1)),sphere(.075,10,8,(0,-.17,.27),(1.3,1,1)),sphere(.09,10,8,(0,.2,.28),(1.35,1.1,1))],.018,5,col=col)
    P['sit']=fused('cat_sit',[sphere(.17,16,10,(0,.10,.16),(1.05,1.05,.95)),sphere(.135,16,10,(0,.03,.30),(.98,.95,1.25)),sphere(.115,16,10,(0,-.03,.43),(1,.95,1.1)),sphere(.10,12,8,(.12,.05,.10),(.8,1.3,.95)),sphere(.10,12,8,(-.12,.05,.10),(.8,1.3,.95)),tube([(.06,-.07,.36),(.062,-.12,.18),(.06,-.13,.045)],[.055,.045,.042],10),tube([(-.06,-.07,.36),(-.062,-.12,.18),(-.06,-.13,.045)],[.055,.045,.042],10),sphere(.05,10,8,(.06,-.155,.035),(1,1.25,.7)),sphere(.05,10,8,(-.06,-.155,.035),(1,1.25,.7)),sphere(.05,10,8,(.15,-.05,.035),(1,1.5,.7)),sphere(.05,10,8,(-.15,-.05,.035),(1,1.5,.7))],.016,4,col=col)
    ear=lambda s:([(s*.055,-.02,.10),(s*.165,-.0,.075),(s*.135,-.035,.245),(s*.105,.055,.08)],[(0,1,2),(1,3,2),(3,0,2),(0,3,1)])
    h=fused('cat_head_m',[sphere(.165,20,12,(0,0,.02),(1.06,.92,.94)),sphere(.07,12,8,(.045,-.135,-.035),(1,.8,.8)),sphere(.07,12,8,(-.045,-.135,-.035),(1,.8,.8)),xf(tube([(.10,.0,.09),(.125,0,.17),(.135,0,.235)],[.062,.036,.008],10),(0,0,0)),xf(tube([(-.10,.0,.09),(-.125,0,.17),(-.135,0,.235)],[.062,.036,.008],10),(0,0,0))],.012,3,col=col); P['head']=h
    # face: big eyes, nose, whiskers
    parts=[]
    for s in(1,-1):
        parts.append((*sphere(.052,16,10,(s*.072,-.128,.035),(1,.45,1.08)),0)); parts.append((*sphere(.030,12,8,(s*.068,-.150,.035),(.62,.35,1.25)),1)); parts.append((*sphere(.010,8,6,(s*.080,-.163,.060)),2))
        for k in(-1,0,1): parts.append((*tube([(s*.07,-.185,-.04+k*.012),(s*.25,-.17,-.035+k*.04)],[.0035,.0015],4),2))
    parts.append((*sphere(.018,10,6,(0,-.195,-.012),(1.2,.6,.8)),3)); v,f,mi=join(parts); P['face']=(v,f,mi)
    P['leg']=fused('cat_leg',[tube([(0,0,.02),(0,.005,-.12),(0,0,-.24)],[.058,.042,.038],10),sphere(.048,10,8,(0,-.018,-.262),(1,1.35,.7))],.014,3,col=col)
    from scipy.interpolate import make_interp_spline; q=np.linspace(0,1,16); sp=make_interp_spline(np.linspace(0,1,5),np.array([(0,0,0),(0,.13,.03),(0,.23,.14),(0,.25,.29),(0,.20,.42)]),3)(q); v,f=tube(sp,list(np.interp(q,[0,1],[.036,.028])),10); P['tail']=mesh_obj('cat_tail',v,f,(),col=col)
    P['tailsit']=mesh_obj('cat_tailsit',*tube(make_interp_spline(np.linspace(0,1,5),np.array([(0,.20,.05),(.14,.24,.035),(.25,.12,.035),(.24,-.03,.035),(.17,-.12,.035)]),3)(q),list(np.interp(q,[0,1],[.036,.028])),10),(),col=col)
    return P
def cat(name,P,mat,eyemat,col,pose='walk',scale=1.0):
    dup=lambda o,n:link(_with(o,n,mat),col)
    def _with(o,n,mat):
        k=(o.name,mat.name)
        if k not in _cache: me=o.data.copy(); me.materials.clear(); me.materials.append(mat); _cache[k]=me
        return bpy.data.objects.new(n,_cache[k])
    root=empty(name,col); root.scale=(scale,)*3; b=dup(P['walk' if pose=='walk' else 'sit'],name+'_b'); b.parent=root
    head=empty(name+'_head',col); head.parent=root; head.location=(0,-.33,.55) if pose=='walk' else (0,-.06,.63); h=dup(P['head'],name+'_h'); h.parent=head
    fk=('face',eyemat.name)
    if fk not in _cache: f=mesh_obj('face',*P['face'][:2],(eyemat,M['black'],M['white'],simple('nose','#d8747c',0.5)),matidx=P['face'][2]); _cache[fk]=f.data; bpy.data.objects.remove(f)
    fo=link(bpy.data.objects.new(name+'_f',_cache[fk]),col); fo.parent=head
    legs=[]; tail=dup(P['tail' if pose=='walk' else 'tailsit'],name+'_t'); tail.parent=root
    if pose=='walk':
        tail.location=(0,.30,.40)
        for i,(x,y) in enumerate(((.065,-.19),(-.065,-.19),(.07,.20),(-.07,.20))): l=dup(P['leg'],f'{name}_l{i}'); l.parent=root; l.location=(x,y,.285); legs.append(l)
    return dict(root=root,body=b,head=head,legs=legs,tail=tail,pose=pose)
_cache={}
# ---------- ships: bow = -Y, deck at z = .30 for length 1 -> scaled
def galley(name,col,L=3.6,W=.80,sail='#f5efe0',stripe='#1668c8',emblem=None,oars=15,hull='#7a4a26',trim='gold',big=True):
    root=empty(name,col); nu,nv=26,40; H=.62
    def hullf(u,v):
        y=(v-.5)*L; s=abs(v-.5)*2; w=W/2*(1-s**3.2)**.62*(1 if v<.5 else 1); w=max(w,.012); keel=-.20+.10*s**4; rail=.36+.55*max(0,(v-.80)/.2)**1.8+.22*max(0,(.14-v)/.14)**1.6
        a=(u-.5)*pi; x=w*math.copysign(abs(sin(a))**.62,a); z=keel+(rail-keel)*(1-cos(a))**1.0 if abs(a)<pi/2 else rail; z=keel+(rail-keel)*(1-cos(a)); return (x,y,z)
    v,f=grid(nu,nv,hullf); hm=simple('hull_'+name,hull,0.55,bump=0.3,bscale=12,var=0.3,coat=0.2); h=mesh_obj(name+'_hull',v,f,(hm,),col=col); s=h.modifiers.new('t','SOLIDIFY'); s.thickness=.05
    parts=[]; T=M[trim]
    for m in(-1,1): parts.append((*tube([hullf(.5+m*.5,q) for q in np.linspace(0.01,.99,40)],.028,8),0)); parts.append((*tube([(p[0]*1.02,p[1],p[2]-.13) for p in [hullf(.5+m*.5,q) for q in np.linspace(0.06,.94,36)]],.016,6),0))
    parts.append((*tube([(0,-L*.485,-.02),(0,-L*.56,-.03),(0,-L*.63,-.04)],[.07,.055,.012],10),0))                                   # ram
    e=hullf(1.0,.99); parts.append((*tube([(0,L*.49,.85),(0,L*.53,1.05),(0,L*.51,1.28),(0,L*.45,1.36),(0,L*.40,1.28)],[.05,.05,.045,.035,.015],10),0))      # curled stern
    parts.append((*tube([(0,-L*.488,.5),(0,-L*.52,.72),(0,-L*.50,.9)],[.045,.04,.02],10),0))
    dk=[]; 
    v2,f2=grid(8,30,lambda u,q:((hullf(1,.04+.92*q)[0])*(2*u-1)*.97,(-.5+.04+.92*q)*L,.26+.30*max(0,(.04+.92*q-.82)/.18)**1.6)); parts.append((v2,f2,1))
    for m in(-1,1):          # the painted eye of a Greek ship
        x,y,z=hullf(.5+m*.36,.075); parts.append((*xf(sphere(1,14,10),(x*1.03+m*.012,y,z+.03),(0,0,m*.35),(.02,.10,.065)),2)); parts.append((*xf(sphere(1,10,8),(x*1.03+m*.028,y-.01,z+.03),(0,0,m*.35),(.018,.045,.045)),3))
    parts.append((*tube([(0,.12,.2),(0,.12,2.35)],[.055,.04],10),4)); parts.append((*tube([(-.98,.08,2.05),(.98,.08,2.05)],[.03,.03],8),4))
    for m in(-1,1): parts.append((*tube([(m*.02,.12,2.3),(m*W*.45,.9,.36)],.010,5),5)); parts.append((*tube([(m*.02,.12,2.3),(m*W*.42,-.9,.36)],.010,5),5))
    v,f,mi=join(parts); o=mesh_obj(name+'_trim',v,f,(T,M['wood'],M['white'],M['black'],M['darkwood'],M['shaft']),matidx=mi,col=col)
    m_,t,out=material('sail_'+name); tc=t.new('ShaderNodeTexCoord').outputs['UV']; sx=t.new('ShaderNodeSeparateXYZ'); t.link(tc,sx.inputs[0]); st=t.math('GREATER_THAN',t.math('FRACT',t.math('MULTIPLY',sx.outputs[0],3.5)),0.5); c=t.mix(st,rgb(sail),rgb(stripe))
    if emblem: r=t.math('SQRT',t.math('ADD',t.math('POWER',t.math('SUBTRACT',sx.outputs[0],0.5),2),t.math('POWER',t.math('MULTIPLY',t.math('SUBTRACT',sx.outputs[1],0.5),0.8),2))); c=t.mix(t.math('LESS_THAN',r,0.2),c,rgb(emblem))
    b=principled(t,Base_Color=c,Roughness=0.8,Subsurface_Weight=0.0); tr=t.new('ShaderNodeBsdfTranslucent'); t.link(c,tr.inputs[0]); mx=t.new('ShaderNodeMixShader'); mx.inputs[0].default_value=0.35; t.link(b.outputs[0],mx.inputs[1]); t.link(tr.outputs[0],mx.inputs[2]); t.link(mx.outputs[0],out.inputs[0])
    nU,nV=22,18; sf=lambda u,q:((u-.5)*1.84*(1-.10*(1-q)),.06-.36*sin(pi*u)**.8*sin(pi*min(1,(1-q)*.62+.12)),.92+1.10*q); v,f=grid(nU,nV,sf); uv=[(i/(nU-1),j/(nV-1)) for j in range(nV) for i in range(nU)]; sl=mesh_obj(name+'_sail',v,f,(m_,),uv=uv,col=col)
    for q in(h,o,sl): q.parent=root
    banks=[]
    for m in(-1,1):
        ps=[]
        for i in range(oars):
            q=.17+.62*i/(oars-1); x,y,_=hullf(.5+m*.5,q); ps.append((*tube([(0,y,0),(m*.55,y+.06,-.30)],[.012,.010],5),0)); ps.append((*xf(box(.16,.05,.012),(m*.60,y+.065,-.33),(0,m*.5,0)),0))
        v,f,mi=join(ps); a=mesh_obj(f'{name}_oar{m}',v,f,(M['wood'],),col=col); a.parent=root; a.location=(m*W*.47,0,.24); banks.append(a)
    return dict(root=root,oars=banks,sail=sl,hull=h,trim=o)
def small_ship(name,col,sail,stripe):
    g=galley(name,col,L=3.4,W=.78,sail=sail,stripe=stripe,oars=9); dg=bpy.context.evaluated_depsgraph_get()
    obs=[g['hull'],g['trim'],g['sail'],*g['oars']]; V=[];F=[];MI=[];mt=[];UV=[];n=0
    for o in obs:
        me=o.data; mw=Matrix.Translation(o.location); vs=[tuple(mw@v.co) for v in me.vertices]; k=len(mt); mt+=[*me.materials]
        for p in me.polygons: F.append(tuple(i+n for i in p.vertices)); MI.append(p.material_index+k)
        if me.uv_layers:
            uv=np.zeros((len(vs),2)); 
            for l in me.loops: uv[l.vertex_index]=me.uv_layers[0].data[l.index].uv
        else: uv=np.zeros((len(vs),2))
        UV.append(uv); V+=vs; n+=len(vs)
    for o in obs: bpy.data.objects.remove(o)
    bpy.data.objects.remove(g['root']); return mesh_obj(name,V,F,mt,uv=np.concatenate(UV),matidx=MI,col=col)
# ---------- buildings and plants
def pyramid(name,col,base,h,top=False):
    n=26; parts=[]
    for i in range(n): s=base*(1-i/n); z=h*i/n; parts.append((*box(s,s,h/n*1.0,(0,0,z+h/n/2)),0))
    if top: s=base*.16; parts.append(([(-s/2,-s/2,h*.86),(s/2,-s/2,h*.86),(s/2,s/2,h*.86),(-s/2,s/2,h*.86),(0,0,h*1.03)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],1))
    v,f,mi=join(parts); return mesh_obj(name,v,f,(M['pyramid'],M['gold']),smooth=False,matidx=mi,col=col)
def palm(name,col,h=1.5,seed=0):
    import random; r=random.Random(seed); bend=r.uniform(-.25,.25); pts=[(bend*(q**2)*h*.5,0,h*q) for q in np.linspace(0,1,14)]; parts=[(*tube(pts,[.075*(1-.35*q)*(1+.10*(i%2)) for i,q in enumerate(np.linspace(0,1,14))],9),0)]; top=pts[-1]
    for k in range(13):
        a=2*pi*k/13+r.uniform(-.15,.15); L=.78*r.uniform(.85,1.1)*h/1.5; up=r.uniform(.25,.75); V=[];F=[];n=11
        for i in range(n):
            q=i/(n-1); x=L*q; z=up*x-1.15*x*x/L; w=.13*sin(pi*min(1,q*.92+.08))**.7*h/1.5; 
            for s in(-1,0,1): V.append((top[0]+cos(a)*x-sin(a)*s*w,top[1]+sin(a)*x+cos(a)*s*w,top[2]+z-abs(s)*w*.55))
        for i in range(n-1):
            for s in(0,1): p=i*3+s; F.append((p,p+1,p+4,p+3))
        parts.append((V,F,1))
    for k in range(6): a=2*pi*k/6; parts.append((*sphere(.05,8,6,(top[0]+cos(a)*.08,top[1]+sin(a)*.08,top[2]-.06)),2))
    v,f,mi=join(parts); return mesh_obj(name,v,f,(M['trunk'],M['palm'],M['darkwood']),matidx=mi,col=col)
def temple(name,col):
    parts=[]; 
    for i in range(3): parts.append((*box(3.0-.16*i,1.7-.16*i,.09,(0,0,.045+.09*i)),0))
    cap=lathe([(.10,0),(.105,.03),(.098,.05),(.082,.80),(.12,.86),(.12,.90)],14)
    xs=np.linspace(-1.25,1.25,8); ys=np.linspace(-.58,.58,4)
    for x in xs:
        for y in ys:
            if abs(x)>1.2 or abs(y)>.55: parts.append((*xf(cap,(x,y,.27)),0))
    parts.append((*box(2.76,1.42,.15,(0,0,1.245)),0)); parts.append((*box(2.84,1.5,.05,(0,0,1.345)),1))
    a,b,h=1.45,.78,.42; z=1.37; parts.append(([(-a,-b,z),(a,-b,z),(a,b,z),(-a,b,z),(-a,0,z+h),(a,0,z+h)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(3,2,1,0)],2)); parts.append((*box(1.9,.8,.9,(0,0,.72)),0))
    v,f,mi=join(parts); return mesh_obj(name,v,f,(M['marble'],M['gold'],simple('rooftile','#c8643c',0.7,bump=0.5,bscale=22)),smooth=False,matidx=mi,col=col)
def well(name,col):
    parts=[]; n=14
    for k in range(4):
        for i in range(n): a=2*pi*(i+.5*(k%2))/n; parts.append((*xf(box(.235,.17,.135),(cos(a)*.50,sin(a)*.50,.07+k*.14),(0,0,a+pi/2)),0))
    parts.append((*lathe([(.44,.0),(.44,.03)],24),1)); parts.append((*lathe([(.40,.56),(.60,.56),(.60,.62),(.40,.62),(.40,.56)],28,cap=False),2))
    v,f,mi=join(parts); o=mesh_obj(name,v,f,(M['stone'],M['black'],M['marble']),smooth=False,matidx=mi,col=col); b=o.modifiers.new('b','BEVEL'); b.width=.018; b.segments=2; return o
def tree(name,col,kind='cypress',seed=0):
    import random; r=random.Random(seed)
    if kind=='cypress': o=fused(name,[sphere(.16,12,10,(0,0,.45),(1,1,2.7)),sphere(.12,10,8,(.03,0,.75),(1,1,2.2))],.03,2,(M['leaf'],),col); return o
    ps=[sphere(.17*r.uniform(.8,1.2),12,8,(r.uniform(-.2,.2),r.uniform(-.2,.2),.45+r.uniform(-.06,.16)),(1.1,1.1,.85)) for _ in range(8)]; o=fused(name,ps,.035,2,(M['olive'],),col); t=mesh_obj(name+'_tr',*tube([(0,0,-.05),(.03,.02,.2),(-.01,0,.42)],[.06,.045,.04],8),(M['trunk'],),col=col); t.parent=o; return o
def rock(name,col,seed=0,mat=None):
    from mathutils import noise
    v,f=sphere(1,28,16); q=[]
    for p in v:
        p=Vector(p); d=1+.38*noise.noise(p*1.3+Vector((seed*7.1,0,0)))+.16*noise.noise(p*3.1+Vector((0,seed*3.3,0))); p=p*d; p.z=p.z*.8; q.append(tuple(round(c*5)/5*.35+c*.65 for c in p))
    return mesh_obj(name,q,f,(mat or M['cliff'],),smooth=False,col=col)
def cloud(name,col,seed=0):
    import random; r=random.Random(seed); ps=[]
    for i in range(11): x=r.uniform(-1.5,1.5); s=(.62-.22*abs(x))*r.uniform(.8,1.2); ps.append(sphere(s,14,10,(x,r.uniform(-.35,.35),s*.55+r.uniform(-.05,.12)),(1,1,.85)))
    return fused(name,ps,.09,3,(M['cloud'],),col)
def arrow_mesh(name,col):
    p=[(*tube([(0,0,-.32),(0,0,.32)],.011,5),0),(*lathe([(.03,.30),(.034,.33),(.001,.44)],6),1)]
    for k in range(3): a=2*pi*k/3; p.append(([(0,0,-.32),(cos(a)*.055,sin(a)*.055,-.34),(cos(a)*.055,sin(a)*.055,-.18),(0,0,-.14)],[(0,1,2,3)],2))
    v,f,mi=join(p); return mesh_obj(name,v,f,(M['shaft'],M['iron'],M['feather']),matidx=mi,col=col)
