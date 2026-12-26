"""New things for America vs Mexico: hats, blades, horses, the bear, ships, castle, desert. Ball radius = 1, front = -Y."""
from assets import *
import random
from scipy.interpolate import make_interp_spline
def spl(p,n): p=np.array(p,float); return make_interp_spline(np.linspace(0,1,len(p)),p,min(3,len(p)-1))(np.linspace(0,1,n))
def wmats():
    M['navy']=simple('navy','#1b2f5e',0.8,sheen=0.5,bump=.08,bscale=60); M['tan']=simple('tan','#b98a55',0.8,sheen=0.4,bump=.1,bscale=50); M['darkgreen']=simple('darkgreen','#14281f',0.75,sheen=0.5)
    M['green']=simple('green','#1f8a4c',0.7); M['canvas']=simple('canvas','#efe4cc',0.85,bump=.15,bscale=22); M['adobe']=simple('adobe','#efe0c4',0.9,bump=.2,bscale=9,var=.1); M['roof']=simple('roof','#c05a34',0.75,bump=.5,bscale=24)
    M['cactus']=simple('cactus','#4f8a48',0.6,bump=.1,bscale=30,var=.15); M['pine']=simple('pine','#2f5f3c',0.75,bump=.6,bscale=16,var=.35); M['bark']=simple('bark','#7d4a30',0.9,bump=.7,bscale=14,var=.3); M['brass']=simple('brass','#d9a441',0.25,1.0)
    M['hullblack']=simple('hullblack','#1a1a20',0.4,coat=.4); M['hullwhite']=simple('hullwhite','#f1ead9',0.5); M['paper']=simple('paper','#f3e6c4',0.8); M['ink']=simple('ink','#2a2230',0.6); M['orange']=simple('orange','#f59a23',0.6)
    m,t,out=material('strata'); tc=t.new('ShaderNodeTexCoord').outputs['Object']; s=t.new('ShaderNodeSeparateXYZ'); t.link(tc,s.inputs[0]); n=t.noise(tc,1.6,3); z=t.math('ADD',s.outputs[2],t.math('MULTIPLY',n,.14)); w=t.math('FRACT',t.math('MULTIPLY',z,1.15))
    c=t.ramp(w,[(0,rgb('#a84a2c')),(.18,rgb('#c9683a')),(.34,rgb('#b3522f')),(.46,rgb('#e09a62')),(.55,rgb('#b85a34')),(.75,rgb('#d27a48')),(.9,rgb('#9c4228')),(1,rgb('#a84a2c'))]); p=principled(t,Base_Color=c,Roughness=.92); t.link(t.bump(t.math('ADD',t.math('MULTIPLY',t.noise(tc,5,5),.6),t.math('MULTIPLY',w,.35)),.8,.12),p.inputs['Normal']); t.link(p.outputs[0],out.inputs[0]); M['strata']=m
    m,t,out=material('blocks'); g=t.new('ShaderNodeTexCoord').outputs['Object']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); com=t.new('ShaderNodeCombineXYZ'); t.link(t.math('ADD',s.outputs[0],s.outputs[1]),com.inputs[0]); t.link(s.outputs[2],com.inputs[1])
    b=t.new('ShaderNodeTexBrick'); t.link(com.outputs[0],b.inputs['Vector']); b.inputs['Scale'].default_value=2.6; b.inputs['Color1'].default_value=rgb('#cdb08a'); b.inputs['Color2'].default_value=rgb('#b4936a'); b.inputs['Mortar'].default_value=rgb('#7d6446'); b.inputs['Mortar Size'].default_value=.016; b.inputs['Row Height'].default_value=.36; b.inputs['Brick Width'].default_value=.8
    c=t.mix(t.math('MULTIPLY',t.noise(g,2.2,4),.5),b.outputs[0],rgb('#94754f')); p=principled(t,Base_Color=c,Roughness=.9); t.link(t.bump(t.math('ADD',t.math('MULTIPLY',b.outputs[1],-1.0),t.math('MULTIPLY',t.noise(g,14,3),.6)),.6,.05),p.inputs['Normal']); t.link(p.outputs[0],out.inputs[0]); M['blocks']=m
    m,t,out=material('volcano'); g=t.new('ShaderNodeTexCoord').outputs['Object']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); n=t.noise(g,2.4,5); k=t.math('ADD',s.outputs[2],t.math('MULTIPLY',t.math('SUBTRACT',n,.5),1.1)); c=t.ramp(k,[(.0,rgb('#4f7a48')),(.32,rgb('#6b6a52')),(.52,rgb('#7a6a62')),(.60,(.92,.95,1,1)),(1,(.96,.98,1,1))]); p=principled(t,Base_Color=c,Roughness=.8); t.link(t.bump(n,.8,.2),p.inputs['Normal']); t.link(p.outputs[0],out.inputs[0]); M['volcano']=m
    m,t,out=material('nugget'); g=t.new('ShaderNodeTexCoord').outputs['Object']; p=principled(t,Base_Color=rgb('#ffb921'),Metallic=1.0,Roughness=.2); t.put(p.inputs['Emission Color'],rgb('#ff9d10')); p.inputs['Emission Strength'].default_value=.45; t.link(t.bump(t.noise(g,5,3),.5,.08),p.inputs['Normal']); t.link(p.outputs[0],out.inputs[0]); M['nugget']=m
# ---------- hats: origin at the brow line, sits on the ball at z = .60
def brim_hat(name,col,cloth,cord,badge,plume=None):
    root=empty(name,col); H=.66
    def crown(u,v):
        a=2*pi*u; pr=[(0,.80),(.10,.80),(.45,.77),(.78,.70),(.93,.60),(1.0,.42)]; r=np.interp(v,[p[0] for p in pr],[p[1] for p in pr]); z=H*v-.10*(abs(math.cos(a))**2)*max(0,v-.7)/.3*0; return (r*sin(a)*1.0,-r*cos(a)*1.06,z)
    v,f=grid(56,18,crown,closeu=True); top=17*56; v=list(v); 
    for q,(rr,zz) in enumerate(((.30,-.03),(.15,-.09),(.001,-.10))):   # dented top
        b=len(v); v+=[(rr*sin(2*pi*i/56),-rr*cos(2*pi*i/56)*1.5,H+zz) for i in range(56)]; pb=b-56; f+=[(pb+i,pb+(i+1)%56,b+(i+1)%56,b+i) for i in range(56)]
    o1=mesh_obj(name+'_crown',v,f,(M[cloth],),col=col)
    def brim(u,q): a=2*pi*u; r=.76+.68*q; up=.30*abs(sin(a))**2.4*q**1.5-.09*abs(cos(a))**2*q**1.3; return (r*sin(a)*(1-.10*abs(sin(a))**3*q),-r*cos(a),.02+up)
    v,f=grid(72,9,brim,closeu=True); o2=mesh_obj(name+'_brim',v,f,(M[cloth],),col=col); s=o2.modifiers.new('t','SOLIDIFY'); s.thickness=.045; s.offset=0
    ed=[brim(i/72,1.0) for i in range(73)]; e=mesh_obj(name+'_edge',*tube(ed,.026,6,cap=False),(M[cord],),col=col)
    ps=[]
    for z in(.075,.125): ps.append((*tube([(.815*sin(a),-.815*cos(a)*1.06,z) for a in np.linspace(0,2*pi,49)],.028,6,cap=False),0))
    if badge=='star':
        V=[(0,-.90,.30)]+[((.15 if i%2==0 else .062)*sin(pi*i/5),-.875,.30+(.15 if i%2==0 else .062)*cos(pi*i/5)) for i in range(10)]; ps.append((V,[(0,1+(i+1)%10,1+i) for i in range(10)],1))
    else:                                              # crossed sabers
        for m in(-1,1): ps.append((*tube([(-m*.19,-.885,.20),(m*.02,-.90,.29),(m*.19,-.875,.42)],[.016,.022,.008],6),1)); ps.append((*tube([(-m*.20,-.885,.24),(-m*.15,-.885,.17)],.014,5),1))
        for m in(-1,1): ps.append((*sphere(.035,8,6,(m*.05,-.92,.10)),0))
    v,f,mi=join(ps); b=mesh_obj(name+'_cord',v,f,(M[cord],M['gold']),matidx=mi,col=col)
    obs=[o1,o2,e,b]
    if plume:
        pl=[]; rn=random.Random(2); base=spl([(.72,.10,.16),(.95,.30,.42),(.90,.75,.62),(.70,1.12,.50)],16)
        for i,p in enumerate(base):
            for k in(-1,0,1): pl.append(sphere(.085*(1-.5*abs(i/15-.45)),8,6,(p[0]+k*.03,p[1]+rn.uniform(-.02,.02),p[2]+.03*k),(1,1.4,1)))
        obs.append(fused(name+'_plume',pl,.03,2,(M[plume],),col))
    for q in obs: q.parent=root
    return root
def bicorne(col):
    """worn side to side: the half-moon of a Mexican general"""
    root=empty('bicorne',col); n,m=60,18; X=1.42
    base=lambda x:.10+.34*(abs(x)/X)**2.3; top=lambda x:base(x)+.92*max(0,1-(abs(x)/X)**2.1)**.62*(1-.10*math.exp(-(x/.25)**2)); wd=lambda x:.80*max(.02,1-(abs(x)/X)**2.0)**.62
    def f(u,v):
        x=(u-.5)*2*X*.998; a=2*pi*v; t=(1-cos(a))/2; w=wd(x)*(1-t)**.62*(1-.28*t); z=base(x)+(top(x)-base(x))*t; return (x,(-1 if a<pi else 1)*w,z)
    v,fc=grid(n,m*2,f,closev=True); o=mesh_obj('bic',v,fc,(M['darkgreen'],),col=col); obs=[o]
    ps=[(*tube([(x,-.03,top(x)+.01) for x in np.linspace(-X*.995,X*.995,50)],.034,8),0)]
    ps.append((*tube([(x,-wd(x)-.015,base(x)+.03) for x in np.linspace(-X*.97,X*.97,50)],.026,8),0))
    for x0 in(-1,1): ps.append((*sphere(.075,10,8,(x0*X*.99,0,base(X)+.03)),0))
    # cockade in the national colours with a gold loop
    cx,cz=.40,.62; cy=-.50
    for k,(r,c) in enumerate(((.20,1),(.135,2),(.07,3))): v2,f2=lathe([(.001,.05),(r*.8,.045),(r,.0)],28,cap=False); ps.append(([(x+cx,-z+cy-.035*k,y+cz) for x,y,z in v2],f2,c))
    ps.append((*tube([(cx,cy-.13,cz),(cx+.02,-.62,.40),(cx+.03,-.74,.20)],.022,6),0))
    v2,f2,mi=join(ps); obs.append(mesh_obj('bic_trim',v2,f2,(M['gold'],M['green'],M['white'],M['red']),matidx=mi,col=col))
    rn=random.Random(5)
    for k,(c,dx) in enumerate((('green',-.16),('white',0),('red',.16))):          # feathers on top
        pl=[]; b=spl([(.40+dx*.5,-.25,.95),(.42+dx,-.20,1.28),(.48+dx*2.0,-.05,1.56),(.62+dx*2.6,.16,1.60)],12)
        for i,p in enumerate(b): pl.append(sphere(.10*(1-.55*abs(i/11-.5)),8,6,(p[0],p[1],p[2]),(1,1,1.3)))
        obs.append(fused('feather_'+c,pl,.035,2,(M[c],),col))
    for q in obs: q.parent=root
    return root
# ---------- blades
def saber(col):
    g=[(*tube([(0,0,-.17),(0,0,.12)],[.045,.045],10),1),(*xf(box(.24,.12,.05),(0,0,.14)),2),(*tube(spl([(.12,0,.14),(.21,0,.06),(.19,0,-.10),(.05,0,-.20)],14),.022,8),2),(*sphere(.06,12,8,(0,0,-.2)),2)]
    c=lambda s:(-.10*s*s,.16+s); pr=[(i/27*1.36,.036,.050*(1-max(0,(i/27-.80)/.20)**1.8)+.002) for i in range(28)]
    return blade('saber',None,pr,c,(M['steel'],M['leather'],M['brass']),g,col,.022)
def espada(col):
    g=[(*tube([(0,0,-.17),(0,0,.12)],[.042,.045],10),1),(*xf(lathe([(.02,0),(.12,.02),(.17,.07),(.18,.10),(.16,.09),(.02,.05)],24,cap=False),(0,0,.10)),2),(*tube([(-.22,0,.16),(.22,0,.16)],.024,8),2),(*sphere(.038,8,6,(.23,0,.16)),2),(*sphere(.038,8,6,(-.23,0,.16)),2),(*sphere(.065,12,8,(0,0,-.2)),2),(*tube([(0,-.04,-.22),(.03,-.05,-.34),(.0,-.05,-.46)],[.015,.045,.05],8),3)]
    w=lambda u:.050*(1 if u<.86 else max(0,(1-u)/.14)**.8)+.002
    pr=[(i/27*1.34,w(i/27),w(i/27)) for i in range(28)]; return blade('espada',None,pr,lambda s:(0,.18+s),(M['steel'],M['darkwood'],M['gold'],M['red']),g,col,.028)
# ---------- a flag that waves on a pole (pole along +Z, cloth to +X)
def pole_flag(name,col,img=None,mat=None,w=1.0,h=.62,pole=2.0,r=.03):
    p=mesh_obj(name+'_pole',*join([(*tube([(0,0,0),(0,0,pole)],r,8),0),(*sphere(r*2.2,10,8,(0,0,pole+r)),0)])[:2],(M['darkwood'],),col=col)
    v,f=grid(26,16,lambda u,q:(r+u*w,0,pole-.04-h+q*h)); uv=[(i/25,j/15) for j in range(16) for i in range(26)]
    if mat is None:
        mat,t,out=material('cloth_'+name); tc=t.new('ShaderNodeTexCoord').outputs['UV']; c=t.image(img,tc); b=principled(t,Base_Color=c,Roughness=.8); tr=t.new('ShaderNodeBsdfTranslucent'); t.link(c,tr.inputs[0]); mx=t.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.3; t.link(b.outputs[0],mx.inputs[1]); t.link(tr.outputs[0],mx.inputs[2]); t.link(mx.outputs[0],out.inputs[0])
    o=mesh_obj(name+'_cloth',v,f,(mat,),uv=uv,col=col); o.parent=p; wave(o,w); return p
def wave(o,w,amp=.13):
    """the cloth ripples: two shape keys a quarter wave apart, the scene drives them with sin and cos"""
    o.shape_key_add(name='Basis'); co=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    for n,ph in(('a',0),('b',pi/2)): k=o.shape_key_add(name=n); q=co.copy(); u=(co[:,0])/w; q[:,1]+=amp*w*np.clip(u*1.6,0,1)*np.sin(u*7.5+co[:,2]*1.2/w+ph); k.data.foreach_set('co',q.ravel()); k.value=0
# ---------- horses: height at the withers = 1
def horse_mat(name,base,sock=None):
    m,t,out=material('horse_'+name); tc=t.new('ShaderNodeTexCoord').outputs['Object']; c=rgb(base); n=t.noise(tc,3.0,2); c=t.mix(t.math('MULTIPLY',n,.5),c,tuple(x*.55 for x in c[:3])+(1,)); b=principled(t,Base_Color=c,Roughness=.45,Sheen_Weight=.35,Coat_Weight=.15); t.link(t.bump(t.noise(tc,45,2),.06,.01),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0]); return m
def horse_parts(col):
    P={}
    P['body']=fused('h_body',[sphere(.215,18,12,(0,-.34,.80),(1,1.05,1.12)),sphere(.225,18,12,(0,-.02,.79),(1,1.5,1)),sphere(.235,18,12,(0,.33,.82),(1.02,1.1,1.02)),tube([(0,-.40,.88),(0,-.56,1.08),(0,-.70,1.30),(0,-.76,1.42)],[.20,.155,.12,.10],14),tube([(0,-.72,1.44),(0,-.86,1.36),(0,-1.00,1.22),(0,-1.07,1.14)],[.105,.115,.085,.07],14),sphere(.078,12,8,(0,-1.08,1.13),(1,1,.95)),sphere(.12,10,8,(.10,-.36,.70),(.8,1,1.2)),sphere(.12,10,8,(-.10,-.36,.70),(.8,1,1.2)),sphere(.15,10,8,(.10,.33,.74),(.8,1,1.2)),sphere(.15,10,8,(-.10,.33,.74),(.8,1,1.2)),tube([(.055,-.71,1.50),(.065,-.70,1.62)],[.035,.008],8),tube([(-.055,-.71,1.50),(-.065,-.70,1.62)],[.035,.008],8)],.021,5,col=col)
    ps=[]; rn=random.Random(3)
    path=spl([(0,-.80,1.55),(0,-.66,1.50),(0,-.52,1.30),(0,-.38,1.08),(0,-.28,1.00)],22)
    for i,p in enumerate(path):
        for k in(-1,0,1): ps.append((*tube([p,p+np.array([k*.05+rn.uniform(-.02,.02),.09,.02]),p+np.array([k*.09+rn.uniform(-.02,.02),.13+rn.uniform(0,.05),-.10])],[.035,.032,.006],6),0))
    for m in(-1,1): ps.append((*sphere(.026,10,8,(m*.092,-.86,1.40),(.6,1,1)),1)); ps.append((*sphere(.014,8,6,(m*.045,-1.145,1.15)),1))
    v,f,mi=join(ps); P['mane']=(v,f,mi)
    P['tail']=tube(spl([(0,0,0),(0,.14,.02),(0,.26,-.10),(0,.33,-.32),(0,.30,-.55)],16),list(np.interp(np.linspace(0,1,16),[0,.15,.5,.85,1],[.03,.045,.075,.05,.006])),10)
    P['fu']=fused('h_fu',[tube([(0,0,.04),(0,0,-.16),(0,0,-.34)],[.095,.070,.050],12),sphere(.052,10,8,(0,0,-.35))],.016,3,col=col); P['hu']=fused('h_hu',[tube([(0,-.02,.05),(0,-.03,-.16),(0,.05,-.36)],[.135,.095,.052],12),sphere(.054,10,8,(0,.055,-.37))],.017,3,col=col)
    P['lo']=join([(*tube([(0,0,.01),(0,0,-.16),(0,0,-.29)],[.046,.032,.036],10),0),(*lathe([(.052,-.385),(.047,-.31),(.034,-.285)],14),1)])
    # saddle cloth and saddle
    s=[]; v,f=grid(14,12,lambda u,q:(.245*sin((u-.5)*2.9),-.02+(q-.5)*.44,.80+.245*cos((u-.5)*2.9)*1.02)); s.append((v,f,0)); e=[(.25*sin(a),-.02+m*.22,.80+.25*cos(a)*1.02) for m in(-1,1) for a in np.linspace(-1.45,1.45,16)]; s.append((*tube(e[:16],.014,6),1)); s.append((*tube(e[16:],.014,6),1)); s.append((*sphere(.13,14,8,(0,.0,1.045),(1,1.2,.34)),2)); s.append((*sphere(.07,10,8,(0,-.13,1.09),(.7,.5,1)),2)); s.append((*sphere(.11,10,8,(0,.14,1.08),(1,.35,.8)),2)); P['saddle']=join(s); return P
_hc={}
def horse(name,P,mat,cloth,col,scale=1.0):
    def mk(key,n,fn):
        if key not in _hc: _hc[key]=fn()
        return link(bpy.data.objects.new(n,_hc[key]),col)
    def mm(o,m): me=o.data.copy(); me.materials.clear(); me.materials.append(m); return me
    def pm(p,ms): o=mesh_obj('tmp',p[0],p[1],ms,matidx=p[2] if len(p)>2 else None); d=o.data; bpy.data.objects.remove(o); return d
    root=empty(name,col); root.scale=(scale,)*3; b=empty(name+'_b',col); b.parent=root; k=mat.name
    bo=mk(('b',k),name+'_body',lambda:mm(P['body'],mat)); ma=mk('mane',name+'_mane',lambda:pm(P['mane'],(M['darkwood'],M['black']))); sd=mk(('s',cloth),name+'_sad',lambda:pm(P['saddle'],(M[cloth],M['gold'],M['leather']))); tl=mk('tail',name+'_tail',lambda:pm(P['tail'],(M['darkwood'],)))
    for q in(bo,ma,sd,tl): q.parent=b
    tl.location=(0,.53,.93); legs=[]
    for i,(x,y,z,u) in enumerate(((.12,-.36,.70,'fu'),(-.12,-.36,.70,'fu'),(.12,.36,.74,'hu'),(-.12,.36,.74,'hu'))):
        a=mk((u,k),f'{name}_u{i}',lambda:mm(P[u],mat)); a.parent=b; a.location=(x,y,z); c=mk(('lo',k),f'{name}_l{i}',lambda:pm(P['lo'],(mat,M['black']))); c.parent=a; c.location=(0,0,-.35) if u=='fu' else (0,.055,-.37); legs.append((a,c))
    return dict(root=root,b=b,legs=legs,tail=tl,all=[bo,ma,sd,tl]+[q for l in legs for q in l])
# ---------- the bear: shoulder height = 1
def bear(col):
    m,t,out=material('bearfur'); tc=t.new('ShaderNodeTexCoord').outputs['Object']; n=t.noise(tc,3.5,3); c=t.mix(n,rgb('#6a3f20'),rgb('#a06a38')); b=principled(t,Base_Color=c,Roughness=.75,Sheen_Weight=.9,Specular_IOR_Level=.25); t.link(t.bump(t.math('ADD',t.noise(tc,38,3),t.math('MULTIPLY',t.noise(tc,11,2),.6)),.5,.03),b.inputs['Normal']); t.link(b.outputs[0],out.inputs[0])
    snout=simple('snout','#c79a68',.7,sheen=.6,bump=.2,bscale=40); root=empty('bear',col); hip=empty('bear_hip',col); hip.parent=root; HP=np.array([0,.40,.42]); hip.location=tuple(HP)
    off=lambda ps:[([tuple(np.array(v)-HP) for v in p[0]],p[1]) for p in ps]
    body=fused('bear_body',off([sphere(.36,20,14,(0,-.28,.66),(1,1,1.02)),sphere(.375,20,14,(0,.02,.62),(1.04,1.2,1)),sphere(.38,20,14,(0,.34,.62),(1.02,1,1)),sphere(.23,16,10,(0,-.26,.92),(1,1.1,.8)),sphere(.25,16,10,(0,-.52,.76),(.95,1,1)),sphere(.09,10,8,(0,.74,.70))]),.035,5,(m,),col); body.parent=hip
    head=empty('bear_head',col); head.parent=hip; head.location=tuple(np.array([0,-.60,.82])-HP)
    h=fused('bear_skull',[sphere(.25,20,14,(0,-.12,.04),(1.05,.95,.95)),sphere(.10,12,8,(.14,-.16,-.03)),sphere(.10,12,8,(-.14,-.16,-.03)),sphere(.082,12,8,(.18,-.04,.24),(1,.6,1)),sphere(.082,12,8,(-.18,-.04,.24),(1,.6,1))],.026,4,(m,),col); s=fused('bear_snout',[tube([(0,-.27,-.03),(0,-.40,-.05),(0,-.49,-.06)],[.135,.115,.085],14)],.024,3,(snout,),col); jaw=fused('bear_jaw',[tube([(0,-.24,-.11),(0,-.36,-.145),(0,-.44,-.145)],[.09,.075,.05],12)],.022,2,(snout,),col)
    ps=[(*sphere(.055,12,8,(0,-.565,-.025),(1.25,.8,.8)),0)]
    for q in(1,-1): ps+=[(*sphere(.052,14,10,(q*.105,-.325,.085),(1,.6,1.1)),1),(*sphere(.033,12,8,(q*.100,-.350,.085),(.85,.5,1.1)),0),(*sphere(.012,8,6,(q*.112,-.368,.105)),1),(*sphere(.045,10,8,(q*.185,-.075,.25),(1,.5,1)),2)]
    v,f,mi=join(ps); fa=mesh_obj('bear_face',v,f,(M['black'],M['eye'],snout),matidx=mi,col=col)
    for q in(h,s,fa): q.parent=head
    jo=empty('bear_jawp',col); jo.parent=head; jaw.parent=jo
    def leg(n,L):
        o=fused(n,[tube([(0,0,.05),(0,.0,-L*.5),(0,-.01,-L)],[.185,.15,.125],14),sphere(.145,14,10,(0,-.055,-L-.02),(1.02,1.25,.62))],.03,3,(m,),col); cl=[(*tube([(x,-.20,-L-.02),(x*1.05,-.27,-L-.06)],[.022,.005],6),0) for x in(-.09,-.03,.03,.09)]; v,f,_=join(cl); c=mesh_obj(n+'_cl',v,f,(M['black'],),col=col); c.parent=o; return o
    F=[leg(f'bear_f{i}',.44) for i in range(2)]; Hn=[leg(f'bear_h{i}',.42) for i in range(2)]
    for o,x in zip(F,(.23,-.23)): o.parent=hip; o.location=tuple(np.array([x,-.34,.54])-HP)
    for o,x in zip(Hn,(.25,-.25)): o.parent=root; o.location=(x,.36,.50)
    return dict(root=root,hip=hip,head=head,jaw=jo,front=F,hind=Hn,body=body)
def nugget(col,seed=1,r=.17):
    from mathutils import noise
    v,f=sphere(1,26,16); q=[]
    for p in v: p=Vector(p); d=1+.30*noise.noise(p*1.7+Vector((seed*3.1,0,0)))+.14*noise.noise(p*4+Vector((0,seed,0))); q.append(tuple(p*d*r))
    return mesh_obj('nugget',q,f,(M['nugget'],),col=col)
# ---------- small soldiers of 1846
def mini1846(name,flag,col,arm='musket'):
    v,f=sphere(1,32,16); parts=[(v,f,0)]; n=20
    for m in(1,-1):
        for g,R,k in((.05,1.01,1),(0,1.03,2)):
            sh=eye_shape('angry',n,g); vs=[]
            for (x,z) in sh: X=m*(.33+x*1.15); Z=.12+z*1.15; y=-math.sqrt(max(.02,1-X*X-Z*Z)); vs.append((X*R,y*R,Z*R))
            X=m*.33; Z=.12; vs.append((X*(R+.03),-math.sqrt(1-X*X-Z*Z)*(R+.03),Z*(R+.03))); parts.append((vs,[((i,(i+1)%n,n) if m==1 else ((i+1)%n,i,n)) for i in range(n)],k))
    if flag=='usa':        # blue forage cap with a leather peak
        parts.append((*xf(lathe([(.80,0),(.82,.16),(.93,.34),(.95,.42),(.80,.47),(.02,.48)],28),(0,0,.58),(-.12,0,0)),3)); parts.append((*xf(lathe([(.81,.02),(.845,.03),(.85,.12),(.82,.13)],28,cap=False),(0,0,.58),(-.12,0,0)),4)); parts.append((*grid(16,4,lambda u,q:((.80+.34*q)*sin((u-.5)*1.9),-(.80+.34*q)*cos((u-.5)*1.9),.64-.12*q)),1))
    else:                  # tall Mexican shako, brass plate and a pompom
        parts.append((*xf(lathe([(.80,0),(.80,.10),(.77,.55),(.84,.92),(.80,.95),(.02,.96)],28),(0,0,.58),(-.06,0,0)),3))
        for z in(.02,.86): parts.append((*xf(lathe([(.80,0),(.86,.01),(.87,.10),(.80,.11)],28,cap=False),(0,0,.58+z),(-.06,0,0)),7))
        parts.append((*sphere(.16,12,8,(0,-.80,1.02),(1,.4,1.1)),4)); parts.append((*sphere(.17,12,8,(0,-.72,1.72)),7)); parts.append((*grid(16,4,lambda u,q:((.78+.26*q)*sin((u-.5)*1.8),-(.78+.26*q)*cos((u-.5)*1.8),.64-.10*q)),1))
    if arm=='musket': parts.append((*tube([(1.12,-.35,-.9),(1.12,-.35,1.0)],[.10,.05],6),5)); parts.append((*tube([(1.12,-.35,1.0),(1.12,-.35,1.9)],.035,6),6)); parts.append((*tube([(1.12,-.35,1.9),(1.12,-.35,2.35)],[.03,.004],5),6))
    if arm=='lance':
        d=np.array([0,-.90,.45]); d/=np.linalg.norm(d); b=np.array([1.12,1.6,-.5]); pt=lambda s:tuple(b+d*s); parts.append((*tube([pt(0),pt(4.8)],.045,6),5)); parts.append((*tube([pt(4.8),pt(5.4)],[.11,.004],6),6))
        up=np.array([0,.45,.9]); parts.append(([tuple(b+d*3.7),tuple(b+d*4.6),tuple(b+d*4.2+np.array([0,.9,.25])),tuple(b+d*3.7+np.array([0,.85,.75]))],[(0,1,2,3),(3,2,1,0)],7))
    v,f,mi=join(parts); return mesh_obj(name,v,f,(bpy.data.materials.get('skin_'+flag) or skin(flag),M['rim'],M['eye'],M['navy'] if flag=='usa' else M['darkgreen'],M['gold'],M['darkwood'],M['steel'],M['red']),matidx=mi,col=col)
# ---------- a sailing warship: bow = -Y, deck at z = .30
def frigate(name,col,L=4.4,W=1.0,flag=None):
    root=empty(name,col); nu,nv=26,44
    def hullf(u,v):
        y=(v-.5)*L; s=abs(v-.5)*2; w=max(W/2*(1-s**(3.4 if v<.5 else 5))**.6,.03); keel=-.22+.12*s**4; rail=.44+.10*max(0,(v-.72)/.28)**1.2+.16*max(0,(.2-v)/.2)**1.6; a=(u-.5)*pi; x=w*math.copysign(abs(sin(a))**.55,a); return (x,y,keel+(rail-keel)*(1-cos(a)))
    v,f=grid(nu,nv,hullf); h=mesh_obj(name+'_hull',v,f,(M['hullblack'],),col=col); q_=h.modifiers.new('t','SOLIDIFY'); q_.thickness=.05
    def band(m):        # the white gun stripe follows the planks
        def f(u,q):
            v=.012+.976*u; y=(v-.5)*L; s=abs(v-.5)*2; w=max(W/2*(1-s**(3.4 if v<.5 else 5))**.6,.03); keel=-.22+.12*s**4; rail=.44+.10*max(0,(v-.72)/.28)**1.2+.16*max(0,(.2-v)/.2)**1.6; z=(.17+.14*q)+(rail-.44)*.6; a=math.acos(max(-1,min(1,1-(z-keel)/(rail-keel)))); return (m*(w*abs(sin(a))**.55+.012),y,z)
        return grid(70,4,f)
    P=[(*band(m),4) for m in(-1,1)]
    for m in(-1,1):
        P.append((*tube([hullf(.5+m*.5,q) for q in np.linspace(.01,.99,40)],.026,8),0))
        for q in np.linspace(.16,.88,11): x,y,_=hullf(.5+m*.40,q); xr=W/2*(1-(abs(q-.5)*2)**(3.4 if q<.5 else 5))**.6; P.append((*box(.05,.11,.09,(m*(xr-.005),y,.245)),1)); P.append((*tube([(m*xr,y,.245),(m*(xr+.10),y,.245)],[.026,.022],7),1))
    v2,f2=grid(8,30,lambda u,q:((hullf(1,.04+.92*q)[0])*(2*u-1)*.97,(-.5+.04+.92*q)*L,.28)); P.append((v2,f2,2))
    P.append((*tube([(0,-L*.46,.44),(0,-L*.62,.70),(0,-L*.72,.84)],[.05,.035,.015],8),3)); masts=((-1.35,2.5),(.95,2.8),(1.75,2.1)); S_=[]
    for y,hm in masts:
        P.append((*tube([(0,y,.2),(0,y,hm)],[.055,.022],10),3))
        for k,(z0,z1,w) in enumerate(((.95,1.55,1.75),(1.58,2.10,1.40),(2.12,2.46,1.0))):
            if z1>hm: continue
            P.append((*tube([(-w/2,y-.05,z1),(w/2,y-.05,z1)],.022,6),3)); S_.append(grid(14,9,lambda u,q:((u-.5)*w*(1.04-.10*q),y-.07-.26*sin(pi*u)**.7*sin(pi*(.12+.82*(1-q))),z0+(z1-z0)*q)))
        for m in(-1,1): P.append((*tube([(0,y,hm*.9),(m*W*.46,y+.22,.42)],.008,4),1)); P.append((*tube([(0,y,hm*.9),(m*W*.46,y-.18,.42)],.008,4),1))
    S_.append(([(0,-L*.70,.86),(0,-1.36,2.2),(.10,-1.5,1.0)],[(0,1,2),(2,1,0)]))
    v,f,mi=join(P); o=mesh_obj(name+'_trim',v,f,(M['gold'],M['hullblack'],M['wood'],M['darkwood'],M['hullwhite']),matidx=mi,col=col); v,f,_=join(S_)
    m_,t,out=material('fsail_'+name); b=principled(t,Base_Color=rgb('#f6efdd'),Roughness=.85); tr=t.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=rgb('#f6e8c8'); mx=t.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.4; t.link(b.outputs[0],mx.inputs[1]); t.link(tr.outputs[0],mx.inputs[2]); t.link(mx.outputs[0],out.inputs[0]); sl=mesh_obj(name+'_sail',v,f,(m_,),col=col)
    for q in(h,o,sl): q.parent=root
    fl=pole_flag(name+'_fl',col,flag,w=.62,h=.38,pole=.75,r=.014); fl.parent=root; fl.location=(0,L*.485,.5); fl.rotation_euler=(0,0,pi/2); return dict(root=root,hull=h,trim=o,sail=sl,flag=fl)
def merged(g,name,col,extra=()):
    obs=[g['hull'],g['trim'],g['sail'],g['flag'],*g['flag'].children]; V=[];F=[];MI=[];mt=[];UV=[];n=0; bpy.context.view_layer.update()
    for o in obs:
        me=o.data; mw=g['root'].matrix_world.inverted()@o.matrix_world; vs=[tuple(mw@v.co) for v in me.vertices]; k=len(mt); mt+=[*me.materials]
        for p in me.polygons: F.append(tuple(i+n for i in p.vertices)); MI.append(p.material_index+k)
        uv=np.zeros((len(vs),2))
        if me.uv_layers:
            for l in me.loops: uv[l.vertex_index]=me.uv_layers[0].data[l.index].uv
        UV.append(uv); V+=vs; n+=len(vs)
    for o in obs: bpy.data.objects.remove(o)
    bpy.data.objects.remove(g['root']); return mesh_obj(name,V,F,mt,uv=np.concatenate(UV),matidx=MI,col=col)
# ---------- the castle of Chapultepec on its terrace: terrace top at z = H, right edge at x = X1
def castle(col,H=1.35,X0_=-5.6,X1=1.35,Y0_=-1.55,Y1=3.9):
    P=[(*box(X1-X0_,Y1-Y0_,H+.3,((X0_+X1)/2,(Y0_+Y1)/2,H/2-.15)),0),(*box(X1-X0_+.16,Y1-Y0_+.16,.12,((X0_+X1)/2,(Y0_+Y1)/2,H-.10)),1)]
    for x in np.arange(X0_+.3,X1,.62): P.append((*box(.10,.12,.10,(x,Y0_-.06,H-.22)),1))
    B=lambda x0,x1,y0,y1,z0,z1,m:P.append((*box(x1-x0,y1-y0,z1-z0,((x0+x1)/2,(y0+y1)/2,H+(z0+z1)/2)),m))
    def arch(x,y,z,w,h,m=3):       # dark arched opening on a wall that faces the camera
        n=12; V=[(x-w/2,y,H+z),(x+w/2,y,H+z)]+[(x+w/2*cos(a),y,H+z+h-w/2+w/2*sin(a)) for a in np.linspace(0,pi,n)]; P.append((V,[tuple(range(len(V)))],m)); P.append((*tube([(x-w/2,y-.01,H+z)]+[(x-w/2*cos(a),y-.01,H+z+h-w/2+w/2*sin(a)) for a in np.linspace(0,pi,n)]+[(x+w/2,y-.01,H+z)],.028,6),1))
    B(-5.0,.9,2.0,3.6,0,1.15,2); B(-5.08,.98,1.92,3.68,1.10,1.22,1); B(-4.6,.5,2.35,3.6,1.22,2.15,2); B(-4.68,.58,2.27,3.68,2.10,2.22,1)
    for x in np.arange(-4.62,.7,.74): arch(x,1.985,.12,.42,.82)
    for x in np.arange(-4.25,.3,.70): arch(x,2.335,1.38,.28,.55)
    for x in(-5.0,.9): B(x-.42,x+.42,1.75,2.6,0,1.75,2); B(x-.48,x+.48,1.69,2.66,1.70,1.82,1); arch(x,1.74,1.0,.30,.55); [B(x+q-.07,x+q+.07,1.72,1.86,1.82,1.98,2) for q in(-.36,-.12,.12,.36)]
    B(-2.55,-1.55,2.2,3.2,2.22,3.15,2); B(-2.63,-1.47,2.12,3.28,3.10,3.22,1); arch(-2.05,2.185,2.42,.36,.60); 
    P.append((*xf(lathe([(.52,0),(.50,.10),(.40,.32),(.22,.46),(.02,.52)],24),(-2.05,2.7,H+3.22)),4))
    for x in np.arange(-5.2,1.2,.30): P.append((*box(.10,.10,.22,(x,Y1-.15,H+.11)),2))
    v,f,mi=join(P); return mesh_obj('castle',v,f,(M['blocks'],simple('trimstone','#f2e3c6',.8),simple('plaster','#e9c79c',.85,bump=.12,bscale=6,var=.12),simple('dark','#2a2026',.9),M['roof']),smooth=False,matidx=mi,col=col)
def ladder(col,L=2.1,n=9):
    P=[(*tube([(m*.17,0,0),(m*.15,0,L)],.048,7),0) for m in(-1,1)]+[(*tube([(-.165,0,.14+i*(L-.24)/(n-1)),(.165,0,.14+i*(L-.24)/(n-1))],.034,6),0) for i in range(n)]; v,f,_=join(P); return mesh_obj('ladder',v,f,(M['wood'],),col=col)
# ---------- the money chest, a coin, the treaty
def chest(col):
    P=[(*box(1.0,.66,.46,(0,0,.23)),0)]; root=empty('chest',col)
    for x in(-.42,0,.42): P.append((*box(.09,.69,.49,(x,0,.235)),1))
    P.append((*box(1.03,.69,.05,(0,0,.455)),1)); P.append((*box(.16,.05,.18,(0,-.345,.36)),2)); v,f,mi=join(P); b=mesh_obj('chest_b',v,f,(M['wood'],M['iron'],M['gold']),smooth=False,matidx=mi,col=col); q=b.modifiers.new('b','BEVEL'); q.width=.015; q.segments=2
    v,f=grid(14,2,lambda u,q:((q-.5)*1.0,-.33*cos(u*pi),.27*sin(u*pi))); P=[(v,f,0)]; 
    for m in(-1,1): P.append(([(m*.5,-.33*cos(a),.27*sin(a)) for a in np.linspace(0,pi,14)],[tuple(range(14))],0))
    for x in(-.42,0,.42): P.append((*tube([(x,-.345*cos(a),.285*sin(a)) for a in np.linspace(0,pi,14)],.03,6),1))
    v,f,mi=join(P); l=mesh_obj('chest_l',v,f,(M['wood'],M['iron']),matidx=mi,col=col); l.location=(0,.33,.47); l.rotation_euler=(-1.95,0,0); l.data.transform(Matrix.Translation((0,-.33,0)))
    rn=random.Random(1); C_=[]
    for i in range(150):
        a,r_=rn.uniform(0,6.28),rn.random()**.5; x,y=r_*cos(a)*.44,r_*sin(a)*.27; z=.45+.20*(1-r_**2)+rn.uniform(-.02,.03); C_.append(xf(lathe([(.062,0),(.066,.006),(.062,.014)],14),(x,y,z),(rn.uniform(-.7,.7),rn.uniform(-.7,.7),0)))
    v,f,_=join(C_); c=mesh_obj('chest_c',v,f,(M['gold'],),col=col)
    for q in(b,l,c): q.parent=root
    return dict(root=root,box=b,lid=l,coins=c)
def coin(col): return mesh_obj('coin',*lathe([(.001,0),(.07,0),(.076,.007),(.07,.016),(.001,.016)],16,cap=False),(M['gold'],),col=col)
def treaty(col):
    """a crate as a table, the treaty with its red seal, ink and quill"""
    P=[(*box(1.0,.72,.62,(0,0,.31)),0)]
    for x in(-.46,.46): P.append((*box(.09,.75,.65,(x,0,.325)),0))
    v,f=grid(16,10,lambda u,q:((u-.5)*.74,(q-.5)*.52,.655+.05*max(0,abs(u-.5)*2-.8)/.2)); P.append((v,f,1))
    for i in range(6): w=.52-(.2 if i==5 else 0); P.append((*box(w,.012,.004,(-.02-(.52-w)/2,.18-i*.062,.660)),2))
    P.append((*xf(sphere(.05,14,8),(.22,-.16,.665),(0,0,0),(1,1,.3)),3)); P.append((*lathe([(.06,.65),(.075,.70),(.05,.78),(.055,.80)],14),2)); P[-1]=(*xf((P[-1][0],P[-1][1]),(-.40,.18,0)),2)
    P.append((*tube([(-.40,.18,.76),(-.36,.20,1.0),(-.27,.23,1.22)],[.008,.010,.004],6),4)); P.append(([(-.37,.195,.92),(-.31,.18,1.12),(-.25,.23,1.25),(-.31,.25,1.18),(-.40,.21,1.05)],[(0,1,2,3,4),(4,3,2,1,0)],4))
    v,f,mi=join(P); return mesh_obj('treaty',v,f,(M['wood'],M['paper'],M['ink'],M['ruby'],M['white']),smooth=False,matidx=mi,col=col)
# ---------- desert, forest, houses
def ribbed(pts,R,ribs=12,n=48):
    pts=[Vector(p) for p in pts]; k=len(pts); V=[];F=[];prev=None
    for i,p in enumerate(pts):
        d=(pts[min(i+1,k-1)]-pts[max(i-1,0)]).normalized(); a=(d.cross(Vector((0,1,.01))).normalized() if prev is None else (prev-d*prev.dot(d)).normalized()); prev=a; b=d.cross(a)
        V+=[tuple(p+(a*cos(2*pi*j/n)+b*sin(2*pi*j/n))*R[i]*(1+.10*cos(ribs*2*pi*j/n))) for j in range(n)]
    for i in range(k-1):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    F.append(tuple(range((k-1)*n,k*n))); return V,F
def saguaro(name,col,seed=0):
    r=random.Random(seed); h=r.uniform(1.7,2.3); q=np.linspace(0,1,16); P=[(*ribbed([(0,0,h*u) for u in q],[.17*(1 if u<.86 else math.sqrt(max(.0009,1-((u-.86)/.14)**2))) for u in q]),0)]
    for k in range(r.choice((2,2,3))):
        a=r.uniform(0,6.28) if k>1 else (0 if k==0 else pi)+r.uniform(-.5,.5); z=h*r.uniform(.32,.52); L=r.uniform(.55,.9); p=spl([(cos(a)*.10,sin(a)*.10,z),(cos(a)*.34,sin(a)*.34,z+.02),(cos(a)*.44,sin(a)*.44,z+.20),(cos(a)*.45,sin(a)*.45,z+L)],16); P.append((*ribbed(p,[.105*(1 if u<.84 else math.sqrt(max(.0009,1-((u-.84)/.16)**2))) for u in q],10,40),0))
    for _ in range(5): a=r.uniform(0,6.28); P.append((*sphere(.035,8,6,(cos(a)*.08,sin(a)*.08,h-.01)),1))
    v,f,mi=join(P); return mesh_obj(name,v,f,(M['cactus'],M['white']),matidx=mi,col=col)
def prickly(name,col,seed=0):
    r=random.Random(seed); P=[]; rn=[((0,0,.0),0)]
    def pad(p,rz,tilt,s,dep):
        m=Matrix.LocRotScale(Vector(p),Euler((tilt,0,rz)),Vector((s,s*.24,s*1.25))); v,f=sphere(1,14,10); P.append(([tuple(m@Vector((x,y,z+.9))) for x,y,z in v],f,0)); top=m@Vector((0,0,1.85))
        if dep==0: P.append((*sphere(s*.18,8,6,tuple(top)),1))
        else:
            for q in(-1,1):
                if r.random()<.85: b=m@Vector((q*.55,0,1.55)); pad(tuple(b),rz+r.uniform(-.5,.5),tilt+r.uniform(-.3,.3),s*.8,dep-1)
    for k in range(3): a=2*pi*k/3+r.uniform(-.4,.4); pad((cos(a)*.10,sin(a)*.10,0),a+r.uniform(-.5,.5),r.uniform(-.25,.25),.13,2)
    v,f,mi=join(P); return mesh_obj(name,v,f,(M['cactus'],M['red']),matidx=mi,col=col)
def mesa(name,col,seed=0,R=1.6,H=2.2):
    from mathutils import noise
    n=72; lv=[(0,1.55),(.16,1.30),(.34,1.12),(.40,1.0),(.60,.97),(.66,.90),(.93,.87),(1.0,.82)]; V=[];F=[]
    for z,k in lv:
        for i in range(n): a=2*pi*i/n; q=1+.30*noise.noise(Vector((cos(a)*1.3+seed*5,sin(a)*1.3,z*.25)))+.13*noise.noise(Vector((cos(a)*4.5,sin(a)*4.5+seed*3,z*.6))); V.append((cos(a)*R*k*q,sin(a)*R*k*q*.8,H*z+(.05*noise.noise(Vector((cos(a)*3,sin(a)*3,seed))) if z>.3 else 0)))
    for j in range(len(lv)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    F.append(tuple(range((len(lv)-1)*n,len(lv)*n))); return mesh_obj(name,V,F,(M['strata'],),smooth=False,col=col)
def pinetree(name,col,seed=0,h=2.2,red=False):
    r=random.Random(seed); P=[(*tube([(0,0,-.1),(0,0,h*.9)],[.09*(1.5 if red else 1),.03],9),0)]; z0=.42 if red else .18
    for k in range(7):
        q=k/6; z=h*(z0+(.96-z0)*q); R=(.62-.46*q)*(.72 if red else 1); n=22; V=[(0,0,z+.34)]; 
        for i in range(n): a=2*pi*i/n+k; rr=R*(1+.22*(1 if i%2 else -1)+r.uniform(-.06,.06)); V.append((cos(a)*rr,sin(a)*rr,z-.10-.10*(i%2)))
        V.append((0,0,z-.02)); P.append((V,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(n+1,1+(i+1)%n,1+i) for i in range(n)],1))
    v,f,mi=join(P); return mesh_obj(name,v,f,(M['bark'],M['pine']),matidx=mi,smooth=False,col=col)
def wagon(col):
    P=[(*box(.78,1.7,.42,(0,0,.62)),0)]
    v,f=grid(18,12,lambda u,q:(-.50*cos(u*pi)*(1+.05*abs(q-.5)*2),(q-.5)*(1.9+.18*sin(u*pi)),.84+.78*sin(u*pi)**.8+.02*cos(q*pi*10))); P.append((v,f,1))
    for y in(-.62,.62):
        for m in(-1,1):
            R=.36 if y<0 else .42; P.append((*tube([(m*.52,y+R*cos(a),R+R*sin(a)) for a in np.linspace(0,2*pi,29)],.035,7,cap=False),2)); P.append((*xf(lathe([(.07,-.05),(.07,.05)],12),(m*.52,y,R),(0,pi/2,0)),2))
            for k in range(8): a=pi*k/4; P.append((*tube([(m*.52,y,R),(m*.52,y+R*cos(a),R+R*sin(a))],.018,5),0))
    v,f,mi=join(P); o=mesh_obj('wagon',v,f,(M['wood'],M['canvas'],M['darkwood']),matidx=mi,col=col); return o
def mission(col):
    P=[(*box(1.5,2.6,1.25,(0,1.0,.62)),0),(*box(1.9,.42,1.5,(0,-.35,.75)),0)]; n=16
    P.append(([(-.95,-.56,1.5),(.95,-.56,1.5)]+[(.95*cos(a)*(1 if abs(cos(a))>.6 else .9),-.56,1.5+.75*sin(a)) for a in np.linspace(0,pi,n)]+[(-.95,-.14,1.5),(.95,-.14,1.5)]+[(.95*cos(a)*(1 if abs(cos(a))>.6 else .9),-.14,1.5+.75*sin(a)) for a in np.linspace(0,pi,n)],[tuple(range(2,2+n)),tuple(range(4+n,4+2*n))[::-1]]+[(2+i,3+i,5+n+i,4+n+i) for i in range(n-1)],0))
    for x,z,w,h in((0,0,.46,.92),(-.45,1.62,.24,.36),(.45,1.62,.24,.36),(0,1.72,.26,.40)): V=[(x-w/2,-.575,z),(x+w/2,-.575,z)]+[(x+w/2*cos(a),-.575,z+h-w/2+w/2*sin(a)) for a in np.linspace(0,pi,12)]; P.append((V,[tuple(range(14))],2))
    for x,z in((-.45,1.66),(.45,1.66),(0,1.77)): P.append((*xf(lathe([(.075,0),(.06,.05),(.045,.13),(.01,.15)],12),(x,-.60,z)),3))
    P.append(([(-.85,-.1,1.22),(.85,-.1,1.22),(.85,2.4,1.22),(-.85,2.4,1.22),(0,-.1,1.62),(0,2.4,1.62)],[(0,4,5,3),(1,2,5,4),(2,3,5)],1)); P.append((*box(.05,.05,.42,(0,-.35,2.42)),4)); P.append((*box(.24,.05,.05,(0,-.35,2.50)),4))
    v,f,mi=join(P); return mesh_obj('mission',v,f,(M['adobe'],M['roof'],simple('dark2','#33241c',.9),M['brass'],M['darkwood']),smooth=False,matidx=mi,col=col)
def volcano(name,col,R=4.0,H=4.2,seed=0):
    from mathutils import noise
    def f(u,v): a=2*pi*u; r=(1-v)**1.0; z=(1-r)**1.55 if v<.93 else (1-.07)**1.55-.03*(v-.93)/.07; q=1+.16*noise.noise(Vector((cos(a)*2.2+seed,sin(a)*2.2,v*2)))*(1-v*.6); return (R*r*cos(a)*q,R*r*sin(a)*q,z)
    v,fc=grid(84,40,f,closeu=True); o=mesh_obj(name,v,fc,(M['volcano'],),col=col); o.scale=(1,1,H); return o
