"""builds scene.py for America vs Mexico from the tested engine of the last film (../film/scene.py)"""
s=open('../film/scene.py').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
rep('"""Persia brought cats: the whole film in one Blender scene. python scene.py -> film.blend"""','"""America vs Mexico: the whole film in one Blender scene. python scene.py -> film.blend (made by mk_scene.py)"""')
rep('import assets as A\nfrom assets import M, rad','import west as A\nfrom west import M, rad')
rep('cats-timing.json','west-timing.json'); rep('/home/user/film/data','/home/user/film_west/data')
cut("E=Stage((31.0,28.2)","def patch(","""AA=Stage(MD['SA'],0,1.0,.085); CC=Stage(MD['SC'],pi/2,.8,.10); MM=Stage(MD['SM'],0,.8,.10); SS=Stage((-93.9,20.6),0,.2,0.0)
""")
cut("TA=dict(","unit=lambda","""def day(a,c,s,m): return [(0,a),(12.75,a),(14.2,c),(26.3,c),(27.8,s),(29.6,s),(30.5,m),(35.7,m),(37.3,a)]
""")
cut("SHADE=track","def haze(","""SHADE=np.ones(N)
SUNV=track(day(sdir(AA,-.38,-.72,.62),sdir(CC,.16,1,.17),sdir(SS,-.70,-.55,.45),sdir(MM,.50,-.72,.42))); SUNV/=np.linalg.norm(SUNV,axis=1)[:,None]
HOR=track([(a,rgb(b)[:3]) for a,b in day('#d6ecff','#ffa052','#d6eefc','#ffe0b0')]); ZEN=track([(a,rgb(b)[:3]) for a,b in day('#1c7fec','#6656b8','#2388e6','#3d86d8')]); HAZ=track([(a,rgb(b)[:3]) for a,b in day('#c6dcf0','#ffa66c','#c4dcf0','#f2d6b4')])
""")
cut("HK=track(day(","C={}","HK=track(day(.026,.050,.045,.034)); H0=track(day(7.0,5.0,3.0,6.0))\n")
cut("CLASH=dict(","Q=lambda c","CLASH=dict(river=[11.255,11.719,12.183,12.662],bear=[18.29,18.754,19.218],angeles=[24.381,24.621,24.855,25.324,26.262],castle=[34.234,34.703,35.172,35.407,35.641],end=[48.772,49.241,49.715,49.95,50.184,50.648])\n")
cut("FLOOD=dict(","def land_material","""OFF=47.16                                                   # "The deal is off!"
def wave_(t0,dur): return track([(0,0),(t0+.03,0),(t0+dur,1.12,'l')])
# (name, start, seconds, where: mask or a circle around a stage, colour, glow)
FLOODS=[('tx',5.43,1.2,'m0','blue',(.35,.7,1,1)),('north',CLASH['river'][-1],1.6,'m1','blue',(.35,.7,1,1)),('cal',CLASH['bear'][-1],1.3,'m2','blue',(.35,.7,1,1)),('calback',CLASH['angeles'][-1],1.2,'n1','base',(.5,1,.3,1)),
        ('mex',CLASH['castle'][-1],1.7,('M',26.,('m2','n0')),'blue',(.35,.7,1,1)),('off',OFF,1.3,('A',25.,('m1','m2','n0')),'base',(1,.82,.25,1)),('txback',50.75,1.0,'m0','base',(1,.72,.3,1))]
""")
cut("def land_material","def water_material","""def land_material():
    m,t,out=material('land'); g=t.new('ShaderNodeNewGeometry').outputs['Position']; s=t.new('ShaderNodeSeparateXYZ'); t.link(g,s.inputs[0]); w,h=MD['w']*px,MD['h']*px
    uv=t.new('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY_ADD',s.outputs[0],1/w,-X0/w),uv.inputs[0]); t.link(t.math('MULTIPLY_ADD',s.outputs[1],1/h,-(Y0-h)/h),uv.inputs[1])
    c=t.image('/home/user/film_west/data/color.tga',uv.outputs[0],interp='Cubic'); K={}
    for f,q in(('masks','m'),('masks2','n')):
        k=t.new('ShaderNodeSeparateColor'); t.link(t.image(f'/home/user/film_west/data/{f}.tga',uv.outputs[0],noncolor=True),k.inputs[0])
        for i in range(3): K[f'{q}{i}']=k.outputs[i]
    n1=t.noise(g,9,5,.6); n2=t.noise(g,46,3,.6); c=t.mix(1.0,c,t.ramp(t.math('ADD',t.math('MULTIPLY',n1,.6),t.math('MULTIPLY',n2,.4)),[(.30,(.74,.74,.74,1)),(.62,(1.14,1.14,1.14,1))]),'MULTIPLY')
    blue=t.mix(1.0,t.mix(.62,c,(.42,.42,.42,1)),(.40,.80,1.95,1),'MULTIPLY'); wob=t.math('MULTIPLY',t.math('SUBTRACT',n1,.5),.16); col=c; ec=(0,0,0,1)
    for name,t0,dur,where_,to,glow in FLOODS:
        if isinstance(where_,str): mask=K[where_]; inside=t.math('GREATER_THAN',mask,.02)
        else:
            o={'A':AA.o,'M':MM.o}[where_[0]]; dx=t.math('SUBTRACT',s.outputs[0],float(o[0])); dy=t.math('SUBTRACT',s.outputs[1],float(o[1])); mask=t.math('ADD',.03,t.math('DIVIDE',t.math('SQRT',t.math('ADD',t.math('MULTIPLY',dx,dx),t.math('MULTIPLY',dy,dy))),where_[1])); q=K[where_[2][0]]
            for z in where_[2][1:]: q=t.math('MAXIMUM',q,K[z])
            inside=t.math('GREATER_THAN',q,.02)
        arr=wave_(t0,dur); f=nval(t,'f_'+name,arr); d=t.math('SUBTRACT',f,t.math('ADD',mask,wob)); live=t.math('GREATER_THAN',f,.001); on=t.math('MULTIPLY',t.math('MULTIPLY',t.math('GREATER_THAN',d,0.0),inside),live)
        e=t.math('MULTIPLY',t.math('EXPONENT',t.math('MULTIPLY',t.math('ABSOLUTE',d),-42.0)),inside); e=t.math('MULTIPLY',e,t.math('MULTIPLY',live,t.math('LESS_THAN',f,1.11))); col=t.mix(on,col,blue if to=='blue' else c); ec=t.mix(e,ec,glow,'ADD')
    b=principled(t,Base_Color=col,Roughness=.88,Specular_IOR_Level=.25)
    rip=t.new('ShaderNodeTexWave'); t.link(g,rip.inputs[0]); rip.inputs['Scale'].default_value=2.3; rip.inputs['Distortion'].default_value=7; rip.inputs['Detail'].default_value=2; rip.bands_direction='DIAGONAL'
    hh=t.math('ADD',t.math('MULTIPLY',n1,.5),t.math('ADD',t.math('MULTIPLY',n2,.28),t.math('MULTIPLY',rip.outputs[1],.10))); t.link(t.bump(hh,.55,.10),b.inputs['Normal'])
    t.put(b.inputs['Emission Color'],ec); b.inputs['Emission Strength'].default_value=2.4
    haze(t,b.outputs[0],out,HK); return m
""")
rep("track(day(3.2,4.5,13))","track(day(5.0,4.5,12,5.0))")
rep("SUNC=track([(a,rgb(b)[:3]) for a,b in day('#fff0d8','#ffb060','#ffe2b8')])","SUNC=track([(a,rgb(b)[:3]) for a,b in day('#fff1dc','#ffb060','#fff0d8','#ffdca8')])")
rep("track(day(4.3,4.6,4.0))","track(day(4.4,4.6,4.3,4.4))"); rep("track(day(sdir(E,.7,-.8,.5),sdir(G,-.25,-1,.55),sdir(S,.6,-.9,.5)))","track(day(sdir(AA,.75,-.8,.5),sdir(CC,-.25,-1,.55),sdir(SS,.6,-.9,.5),sdir(MM,-.7,-.8,.5)))")
rep("track(day(.55,2.7,1.0))","track(day(.60,2.7,.8,.75))"); rep("day('#cfe2ff','#ffd9c4','#dbe8ff')","day('#cfe2ff','#ffd9c4','#dbe8ff','#d8e0ff')")
i=s.index("blur=track(["); j=s.index("]); bake(c,'dof.aperture_fstop'",i); s=s[:i]+"blur=track([(0,1.0),(12.6,.9),(13.1,.3),(14.0,.35),(14.6,1),(19.3,.8),(19.9,.4),(20.6,.9),(26.2,.8),(26.7,.3),(27.6,.35),(28.1,1),(29.6,.8),(30.2,.5),(31,.7),(35.6,.6),(36.1,.3),(37.2,.4),(37.8,1),(47.1,.8),(47.6,.3),(48.2,.8),(52,1)"+s[j:]
cut("FR=track(","class Actor","FR=track([(0,0),(12.7,0),(14.2,CC.rot),(26.35,CC.rot),(27.8,0)])      # which way 'right' points on the screen\n")
rep("def fight(st,L,Rr,xl,xr,cl,kinds,attack,win,y=0.0,cy=-.88,zf=0.0):","def fight(st,L,Rr,xl,xr,cl,kinds,attack,win,y=0.0,cy=-.88,zf=0.0,base=0.0):"); rep(",y+cy,z+zf),st.s",",y+cy,z+zf+base),st.s")
rep("rest(a,t,side,up=.35,z=.88,k='s')","rest(a,t,side,up=.35,z=.88,k='s')")
open('scene.py','w').write(s); print('scene.py',len(s))
