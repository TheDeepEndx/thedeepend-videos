import bpy, math, numpy as np
from mathutils import Vector, Matrix, Quaternion, Euler
FPS=30
def rgb(h,a=1.0):
    c=[int(h[k:k+2],16)/255 for k in(1,3,5)]; c=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]; return (*c,a)
def link(o,col=None): (col or bpy.context.scene.collection).objects.link(o); return o
def collection(name):
    c=bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c
def mesh_obj(name,verts,faces,mats=(),smooth=True,uv=None,matidx=None,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,v)) for v in verts],[],[tuple(map(int,f)) for f in faces]); 
    for m in mats: me.materials.append(m)
    if matidx is not None: me.polygons.foreach_set('material_index',np.asarray(matidx,np.int32))
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    if uv is not None:
        l=me.uv_layers.new(name='UV'); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); l.data.foreach_set('uv',np.asarray(uv,np.float32)[vi].ravel())
    me.update(); o=bpy.data.objects.new(name,me); return link(o,col)
def empty(name,col=None): return link(bpy.data.objects.new(name,None),col)
# ---------- nodes
class NT:
    def __init__(s,tree): s.t=tree; s.n=tree.nodes; s.l=tree.links
    def new(s,typ,**k):
        n=s.n.new(typ)
        for a,b in k.items(): setattr(n,a,b)
        return n
    def link(s,a,b): s.l.new(a,b)
    def val(s,v,name=None):
        n=s.new('ShaderNodeValue'); n.outputs[0].default_value=v
        if name: n.name=name
        return n.outputs[0]
    def rgb(s,c,name=None):
        n=s.new('ShaderNodeRGB'); n.outputs[0].default_value=c
        if name: n.name=name
        return n.outputs[0]
    def put(s,inp,v):
        if hasattr(v,'is_output') or isinstance(v,bpy.types.NodeSocket): s.link(v,inp)
        else: inp.default_value=v
    def math(s,op,a,b=None,c=None,clamp=False):
        n=s.new('ShaderNodeMath',operation=op,use_clamp=clamp); s.put(n.inputs[0],a)
        if b is not None: s.put(n.inputs[1],b)
        if c is not None: s.put(n.inputs[2],c)
        return n.outputs[0]
    def vmath(s,op,a,b=None,sc=None):
        n=s.new('ShaderNodeVectorMath',operation=op); s.put(n.inputs[0],a)
        if b is not None: s.put(n.inputs[1],b)
        if sc is not None: s.put(n.inputs['Scale'],sc)
        return n.outputs['Value'] if op in('DOT_PRODUCT','LENGTH','DISTANCE') else n.outputs[0]
    def mix(s,f,a,b,blend='MIX'):
        n=s.new('ShaderNodeMix',data_type='RGBA',blend_type=blend); s.put(n.inputs[0],f); s.put(n.inputs[6],a); s.put(n.inputs[7],b); return n.outputs[2]
    def noise(s,vec,scale,detail=2.0,rough=0.5,w=None,out='Fac'):
        n=s.new('ShaderNodeTexNoise'); 
        if w is not None: n.noise_dimensions='4D'; s.put(n.inputs['W'],w)
        s.put(n.inputs['Vector'],vec); s.put(n.inputs['Scale'],scale); n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough
        return n.outputs[0] if out=='Fac' else n.outputs[1]
    def image(s,path,vec=None,noncolor=False,ext='EXTEND',interp='Linear'):
        n=s.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(path,check_existing=True); n.extension=ext; n.interpolation=interp
        if noncolor: n.image.colorspace_settings.name='Non-Color'
        if vec is not None: s.link(vec,n.inputs[0])
        return n.outputs[0]
    def ramp(s,f,stops):
        n=s.new('ShaderNodeValToRGB'); e=n.color_ramp.elements
        while len(e)<len(stops): e.new(0.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=c
        s.put(n.inputs[0],f); return n.outputs[0]
    def bump(s,h,strength,dist=0.05,normal=None):
        n=s.new('ShaderNodeBump'); s.put(n.inputs['Height'],h); s.put(n.inputs['Strength'],strength); n.inputs['Distance'].default_value=dist
        if normal is not None: s.link(normal,n.inputs['Normal'])
        return n.outputs[0]
def material(name):
    m=bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes=True
    m.node_tree.nodes.clear(); t=NT(m.node_tree); out=t.new('ShaderNodeOutputMaterial'); return m,t,out
def principled(t,**k):
    b=t.new('ShaderNodeBsdfPrincipled')
    for a,v in k.items(): t.put(b.inputs[a.replace('_',' ')],v)
    return b
def simple(name,color,rough=0.5,metal=0.0,coat=0.0,emit=0.0,bump=0.0,bscale=20.0,var=0.0,spec=0.5,sheen=0.0):
    m,t,out=material(name); c=rgb(color) if isinstance(color,str) else color
    base=c; tc=t.new('ShaderNodeTexCoord').outputs['Object']
    if var: base=t.mix(t.math('MULTIPLY',t.noise(tc,bscale*0.35,3),var*2),c,(c[0]*0.45,c[1]*0.45,c[2]*0.45,1))
    b=principled(t,Base_Color=base,Roughness=rough,Metallic=metal,Coat_Weight=coat,Specular_IOR_Level=spec,Sheen_Weight=sheen)
    if emit: t.put(b.inputs['Emission Color'],c); b.inputs['Emission Strength'].default_value=emit
    if bump: t.link(t.bump(t.noise(tc,bscale,3),bump),b.inputs['Normal'])
    t.link(b.outputs[0],out.inputs[0]); return m
# ---------- geometry pieces: each returns (verts,faces)
def join(parts):
    V=[];F=[];M=[];n=0
    for p in parts:
        v,f=p[0],p[1]; mi=p[2] if len(p)>2 else 0
        V+= [tuple(x) for x in v]; F+=[tuple(i+n for i in q) for q in f]; M+=[mi]*len(f); n+=len(v)
    return V,F,M
def xf(p,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1)):
    if not hasattr(sc,'__len__'): sc=(sc,)*3
    m=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector(sc)); return ([tuple(m@Vector(v)) for v in p[0]],p[1],*p[2:])
def grid(nu,nv,fn,closeu=False,closev=False):
    V=[fn(i/(nu if closeu else nu-1),j/(nv if closev else nv-1)) for j in range(nv) for i in range(nu)]
    F=[]
    for j in range(nv if closev else nv-1):
        for i in range(nu if closeu else nu-1):
            a=j*nu+i; b=j*nu+(i+1)%nu; c=((j+1)%nv)*nu+(i+1)%nu; d=((j+1)%nv)*nu+i; F.append((a,b,c,d))
    return V,F
def lathe(prof,n=32,cap=True):
    """prof: [(r,z)...] bottom to top"""
    V,F=grid(n,len(prof),lambda u,v:(prof[round(v*(len(prof)-1))][0]*math.cos(2*math.pi*u),prof[round(v*(len(prof)-1))][0]*math.sin(2*math.pi*u),prof[round(v*(len(prof)-1))][1]),closeu=True)
    if cap:
        F.append(tuple(range(n))[::-1]); k=(len(prof)-1)*n; F.append(tuple(range(k,k+n)))
    return V,F
def sphere(r=1,n=24,m=12,c=(0,0,0),s=(1,1,1)):
    prof=[(max(1e-4,r*math.sin(math.pi*i/m)),-r*math.cos(math.pi*i/m)) for i in range(m+1)]
    v,f=lathe(prof,n); return [(x*s[0]+c[0],y*s[1]+c[1],z*s[2]+c[2]) for x,y,z in v],f
def box(sx,sy,sz,c=(0,0,0)):
    v=[(x*sx/2+c[0],y*sy/2+c[1],z*sz/2+c[2]) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    return v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def tube(pts,rad,n=10,cap=True):
    """tube along points; rad number or list"""
    pts=[Vector(p) for p in pts]; k=len(pts); R=rad if hasattr(rad,'__len__') else [rad]*k
    V=[];F=[]; up=Vector((0,0,1)); prev=None
    for i,p in enumerate(pts):
        d=(pts[min(i+1,k-1)]-pts[max(i-1,0)]).normalized()
        if prev is None:
            a=d.cross(up if abs(d.dot(up))<0.95 else Vector((1,0,0))).normalized()
        else: a=(prev-d*prev.dot(d)).normalized()
        prev=a; b=d.cross(a)
        V+=[tuple(p+(a*math.cos(2*math.pi*j/n)+b*math.sin(2*math.pi*j/n))*R[i]) for j in range(n)]
    for i in range(k-1):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if cap: F.append(tuple(range(n))[::-1]); F.append(tuple(range((k-1)*n,k*n)))
    return V,F
def fused(name,parts,voxel=0.03,smooth=6,mats=(),col=None,keep=0.0):
    """melt several shapes into one soft body (for animals)"""
    v,f,_=join(parts); o=mesh_obj(name,v,f,mats,col=col)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.factor=0.5; s.iterations=smooth
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old=o.data; o.modifiers.clear(); o.data=me; bpy.data.meshes.remove(old)
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    if not me.materials:
        for m in mats: me.materials.append(m)
    return o
# ---------- keyframes for every frame at once
def _bag(idb):
    ad=idb.animation_data or idb.animation_data_create()
    if ad.action is None:
        a=bpy.data.actions.new(idb.name); sl=a.slots.new(id_type=idb.id_type,name=idb.name); ad.action=a; ad.action_slot=sl
        a.layers.new('L').strips.new(type='KEYFRAME')
    a=ad.action; return a.layers[0].strips[0].channelbag(ad.action_slot,ensure=True)
def bake(idb,path,arr,first=0,index=None,const=False):
    """arr: [frames] or [frames,k]; keys only where something changes"""
    A=np.asarray(arr,np.float64); one=A.ndim==1
    if one: A=A[:,None]
    n=len(A)
    for i in range(A.shape[1]):
        y=A[:,i]; ix=(index if index is not None else (0 if one else i))
        keep=np.ones(n,bool)
        if n>2:
            flat=(np.abs(y[1:-1]-y[:-2])<1e-6)&(np.abs(y[1:-1]-y[2:])<1e-6); keep[1:-1]=~flat
        k=np.flatnonzero(keep)
        fc=_bag(idb).fcurves.new(path,index=ix); fc.keyframe_points.add(len(k)); co=np.empty(len(k)*2); co[0::2]=k+first; co[1::2]=y[k]
        fc.keyframe_points.foreach_set('co',co); fc.keyframe_points.foreach_set('interpolation',np.full(len(k),0 if const else 1,np.int32)); fc.update()
def bake_obj(o,loc=None,rot=None,quat=None,scale=None,first=0):
    if loc is not None: bake(o,'location',loc,first)
    if rot is not None: o.rotation_mode='XYZ'; bake(o,'rotation_euler',rot,first)
    if quat is not None:
        q=np.asarray(quat,np.float64).copy()
        for i in range(1,len(q)):
            if np.dot(q[i],q[i-1])<0: q[i]=-q[i]
        o.rotation_mode='QUATERNION'; bake(o,'rotation_quaternion',q,first)
    if scale is not None: bake(o,'scale',scale,first)
