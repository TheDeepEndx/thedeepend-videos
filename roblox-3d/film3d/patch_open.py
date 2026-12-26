"""python patch_open.py outdir scale samples frames : redraws the opening sword slam with sand instead of water drops (reads final.blend)"""
import bpy, sys, os, math, numpy as np
out,scale,spp,fr=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath='/home/user/film/final.blend'); sc=bpy.context.scene; r=sc.render
D=[o for o in bpy.data.objects if o.name.startswith('drop') and o.name[4:].isdigit()]
sc.frame_set(10); P=np.median([o.location for o in D if o.location.z>-50],0); print('slam at',P,len(D))
for o in D: o.hide_render=True
rng=np.random.RandomState(4); dust=next(m for m in bpy.data.materials if m.name.startswith('dust'))
import bmesh
def grain(name,col):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.5)
    for v in bm.verts: v.co*=rng.uniform(.75,1.2)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=col; b.inputs['Roughness'].default_value=.95; m.cycles.emission_sampling='NONE'; me.materials.append(m); return me
G=[grain('grainA',(.66,.40,.13,1)),grain('grainB',(.80,.54,.22,1)),grain('grainC',(.42,.24,.08,1))]
t0,FPS=.33,30
for i in range(330):
    o=bpy.data.objects.new(f'grain{i}',G[i%3]); sc.collection.objects.link(o); a=rng.uniform(0,6.28); fast=rng.uniform(0,1)**1.4; el=rng.uniform(.55,1.25); sp=1.3+3.3*fast; v=np.array([math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)])*sp; z=rng.uniform(.022,.055)*(1.7 if i%17==0 else 1); g=11.; life=2*v[2]/g+.03; o.rotation_euler=rng.uniform(0,6,3); p0=P+np.array([rng.normal(0,.05),rng.normal(0,.05),0])
    for f in range(8,42):
        t=f/FPS-t0; on=0<=t<=life; tt=min(max(t,0),life); o.location=p0+v*tt+np.array([0,0,-.5*g*tt*tt]); o.scale=(z,)*3 if on else (0,)*3
        o.keyframe_insert('location',frame=f); o.keyframe_insert('scale',frame=f)
r.resolution_percentage=round(scale*100); sc.cycles.samples=spp; r.image_settings.quality=97; r.threads_mode='FIXED'; r.threads=int(sys.argv[5]) if len(sys.argv)>5 else 2
F=[]
for p in fr.split(','):
    if '-' in p: a,b=map(int,p.split('-')); F+=range(a,b+1)
    else: F.append(int(p))
for f in F:
    p=f'{out}/{f:05d}.jpg'
    if os.path.exists(p): continue
    sc.frame_set(f); r.filepath=p[:-4]+'.part.jpg'; bpy.ops.render.render(write_still=True); os.rename(p[:-4]+'.part.jpg',p)
