import sys, math; from lib import *; import west as A; from west import M; rad=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; A.mats(); A.wmats(); C=collection('x')
which=sys.argv[1]
def place(o,x,y=0,z=0,s=1,r=0): o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(0,0,r); return o
g=mesh_obj('g',*box(80,80,.1,(0,0,-.05)),(simple('gr','#d9b478',0.9,bump=.3,bscale=4),)); W,H=1280,720
cam=bpy.data.cameras.new('c'); co=link(bpy.data.objects.new('c',cam)); sc.camera=co; cam.lens=50
def look(e,t): co.location=e; co.rotation_euler=(Vector(t)-Vector(e)).to_track_quat('-Z','Y').to_euler()
if which=='balls':
    for i,(n,h,e,sw) in enumerate((('mexico',A.bicorne,'angry',A.espada),('usa',lambda c:A.brim_hat('cav',c,'navy','gold','sabers','black'),'smug',A.saber),('texas',lambda c:A.brim_hat('tex',c,'tan','leather','star'),'happy',None))):
        b=A.ball(n,C); place(b['root'],(i-1)*3.3,0,0,1,[.35,0,-.35][i]); b['eyes'].data.shape_keys.key_blocks[e].value=1; q=h(C); q.parent=b['body']; q.location=(0,0,.60); q.rotation_euler=(-.10,.04,0)
        if n=='mexico': q.location=(0,0,.56)
        if sw: s=sw(C); place(s,(i-1)*3.3+1.2,-.55,.75,1); s.rotation_euler=(0,.35,0)
    look((0,-13,3.2),(0,0,1.15))
if which=='animals':
    P=A.horse_parts(C); hm=[A.horse_mat('bay','#7a3f1e'),A.horse_mat('white','#e6dccb'),A.horse_mat('black','#2a2224')]; mu=A.mini1846('mu','usa',C); mm=A.mini1846('mm','mexico',C,'lance'); place(mu,-6.4,.5,.6,.6,.3); place(A.mini1846('mm2','mexico',C),6.6,.6,.6,.6,-.3)
    for i in range(3):
        h=A.horse(f'h{i}',P,hm[i],['navy','red','green'][i],C,1.9); place(h['root'],-3.6+i*2.5,.8-i*.2,0,1.9,[1.2,.6,-.5][i])
        for k,(a,c) in enumerate(h['legs']): q=.7*math.sin(k*1.9+i); a.rotation_euler=(q,0,0); c.rotation_euler=(max(0,.9*math.sin(k*1.9+i+1.2)),0,0)
        if i==1: mm.parent=h['b']; mm.location=(0,.02,1.36); mm.scale=(.30,)*3
    b=A.bear(C); place(b['root'],3.4,-.6,0,1.25,-.7); b=A.bear(C); place(b['root'],5.4,1.2,0,1.25,-.35); b['hip'].rotation_euler=(-1.25,0,0); b['head'].rotation_euler=(1.0,0,0); [setattr(o,'rotation_euler',(-.5,0,0)) for o in b['front']]; place(A.nugget(C,1,.22),4.2,-1.6,.18)
    for o in P.values():
        if hasattr(o,'hide_render'): o.hide_render=True
    look((0,-13,3.4),(0,0,1.1))
if which=='props':
    c=A.chest(C); place(c['root'],-4.6,-2.4,0,1,.3); place(A.treaty(C),-2.6,-2.4,0,1,.2); place(A.coin(C),-3.6,-2.8,.1,2); place(A.saguaro('s1',C,1),-5.4,1.2); place(A.saguaro('s2',C,2),-4.2,1.8); place(A.prickly('p1',C,1),-1.2,-2.2,0,1); place(A.prickly('p2',C,3),-.3,-1.6,0,1.2); place(A.wagon(C),.6,.6,0,1.1,.9)
    place(A.pinetree('pt',C,1),2.6,.8); place(A.pinetree('pr',C,2,3.4,True),3.6,1.4); place(A.mission(C),5.6,2.2,0,1,-.3); l=A.ladder(C); place(l,2.0,-1.8); l.rotation_euler=(-.3,0,.4); place(A.mesa('m1',C,1),-6,11,0,1.5); place(A.mesa('m2',C,4,1.0,3.0),1,12,0,1.4); place(A.volcano('v',C),10,20,0,1); bf=A.pole_flag('bf',C,'/home/user/film_west/data/bearflag.png',w=1.2,h=.76,pole=2.3); place(bf,1.4,-2.2); look((0,-13,3.6),(0,0,1.1))
if which=='castle':
    place(A.castle(C),0,0); look((1.5,-12,3.2),(-1.2,0,2.0))
if which=='ships':
    g=A.frigate('fr',C,flag='/home/user/film_west/data/flag_usa.tga'); place(g['root'],-1.8,0,.05,1.2,-1.0); s=A.merged(A.frigate('f2',C,flag='/home/user/film_west/data/flag_usa.tga'),'sm',C); place(s,3.4,1,.05,.8,.6); look((0,-12,3.6),(0,0,1.4))
sun=bpy.data.lights.new('s','SUN'); sun.energy=4.2; sun.angle=.03; sun.color=(1,.94,.84); so=link(bpy.data.objects.new('s',sun)); so.rotation_euler=(rad(48),rad(-6),rad(-38))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND'][0]; bg.inputs[0].default_value=(.42,.62,1,1); bg.inputs[1].default_value=.85
sc.render.engine='CYCLES'; c=sc.cycles; c.samples=16; c.use_denoising=True; c.denoising_quality='FAST'; c.max_bounces=3; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform='Khronos PBR Neutral'; c.device='CPU'; sc.render.threads_mode='FIXED'; sc.render.threads=int(sys.argv[2]) if len(sys.argv)>2 else 2
for m in bpy.data.materials: m.cycles.emission_sampling='NONE'
sc.render.filepath=f'/home/user/film_west/a_{which}.png'; bpy.ops.render.render(write_still=True)
