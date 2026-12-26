"""python render.py outdir scale samples f1,f2,... | a-b[:step]   (skips frames that already exist)"""
import bpy, sys, os
out,scale,spp,fr=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True); bpy.ops.wm.open_mainfile(filepath='/home/user/film_west/final.blend'); sc=bpy.context.scene
if len(sys.argv)>5:
    for kv in sys.argv[5].split(';'):
        exec(kv)
F=[]
for p in fr.split(','):
    if '-' in p: a,b=p.split('-'); b,_,st=b.partition(':'); F+=list(range(int(a),int(b)+1,int(st or 1)))
    else: F.append(int(p))
sc.render.resolution_percentage=round(scale*100); sc.cycles.samples=spp
for f in F:
    p=f'{out}/{f:05d}.jpg'
    if os.path.exists(p): continue
    sc.frame_set(f); sc.render.filepath=p[:-4]+'.part.jpg'; bpy.ops.render.render(write_still=True); os.rename(p[:-4]+'.part.jpg',p)
