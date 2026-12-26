"""python patch_water.py outdir scale samples frames [threads] [copydir]: redraws the water splashes as real spray (reads final.blend)"""
import bpy, bmesh, sys, os, math, shutil, numpy as np
from mathutils import Vector
out,scale,spp,fr=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True); copy=sys.argv[6] if len(sys.argv)>6 else None
bpy.ops.wm.open_mainfile(filepath='/home/user/film/final.blend'); sc=bpy.context.scene; r=sc.render
for o in bpy.data.objects:
    if o.name.startswith('drop') and o.name[4:].isdigit(): o.hide_render=True
rng=np.random.RandomState(9); s=.18
# (first frame, place, size, height, spread, jets)
EV=[(535.2,(23.71,43.06,.46),.72,5.4,1.25,16),
    (996.6,(24.24,39.90,0),s,5.0,2.1,13),(997.1,(24.45,40.065,0),s,5.0,2.1,13),(997.4,(24.29,40.245,0),s*.9,5.0,2.1,12),(997.0,(24.565,40.39,0),s*.9,5.0,2.1,12),(997.2,(24.705,39.99,0),s*.8,5.0,2.1,12),
    (1041.0,(23.79,39.2,0),s,5.8,2.4,16),(1041.0,(24.04,39.2,0),s,5.8,2.4,16),(1111.5,(23.92,39.665,.02),s,5.0,2.5,16)]
def blob(name,col,rough,em):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.5); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=col; b.inputs['Roughness'].default_value=rough; b.inputs['Emission Color'].default_value=col; b.inputs['Emission Strength'].default_value=em; m.cycles.emission_sampling='NONE'; me.materials.append(m); return me
M=[blob('spray0',(.86,.95,1,1),.15,.16),blob('spray1',(.55,.80,.95,1),.10,.06)]
n=0
for f0,p,z_,up,wide,jets in EV:
    p=np.array(p); g=13.0*z_; a0=rng.uniform(0,6.28)
    L=[]
    for j in range(jets):                                    # the crown: thin fingers of water, broken into drops along their length
        a=a0+2*math.pi*j/jets+rng.uniform(-.16,.16); vz=up*rng.uniform(.62,1.08); vr=wide*rng.uniform(.55,1.0)
        K,fine=(13,1) if z_<.5 else (30,.42)
        for k in range(K): q=.30+.70*k/(K-1); L.append((a+rng.normal(0,.05*(1 if fine==1 else 1.6)),vr*q**.8,vz*q,rng.uniform(.030,.062)*(1.35-.6*q)*fine,2.4 if fine==1 else 3.2))
    for k in range(90 if fine==1 else 260): L.append((rng.uniform(0,6.28),wide*rng.uniform(0,1.25),up*rng.uniform(.2,1.15),rng.uniform(.014,.034)*(1 if fine==1 else .55),1.6))   # fine mist
    for a,vr,vz,d,st in L:
        v0=np.array([math.cos(a)*vr,math.sin(a)*vr,vz])*z_; life=min(2*v0[2]/g+.02,.93); t0=f0/30+rng.uniform(0,.03); o=bpy.data.objects.new(f'spray{n}',M[n%3==0]); n+=1; sc.collection.objects.link(o); o.rotation_mode='QUATERNION'
        for f in range(int(f0)-1,int(f0)+32):
            t=f/30-t0; on=0<=t<=life; tt=min(max(t,0),life); v=v0+np.array([0,0,-g*tt]); sp=np.linalg.norm(v)/(up*z_); D=d*z_*2*(1-.35*tt/life)
            o.location=p+v0*tt+np.array([0,0,-.5*g*tt*tt]); o.rotation_quaternion=Vector(v).to_track_quat('Z','Y'); o.scale=(D,D,D*(1+st*sp)) if on else (0,0,0)
            for c in('location','rotation_quaternion','scale'): o.keyframe_insert(c,frame=f)
print('spray drops',n)
r.resolution_percentage=round(scale*100); sc.cycles.samples=spp; r.image_settings.quality=97; r.threads_mode='FIXED'; r.threads=int(sys.argv[5]) if len(sys.argv)>5 else 2
F=[]
for q in fr.split(','):
    if '-' in q: a,b=map(int,q.split('-')); F+=range(a,b+1) if a<=b else range(a,b-1,-1)
    else: F.append(int(q))
for f in F:
    q=f'{out}/{f:05d}.jpg'
    if os.path.exists(q): continue
    sc.frame_set(f); r.filepath=q[:-4]+'.part.jpg'; bpy.ops.render.render(write_still=True); os.rename(q[:-4]+'.part.jpg',q)
    if copy and not os.path.exists(f'{copy}/{f:05d}.jpg'): shutil.copy(q,f'{copy}/{f:05d}.jpg')
