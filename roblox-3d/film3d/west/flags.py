"""Ball skins (front disc) for America, Mexico and Texas, and the California bear flag."""
from PIL import Image, ImageDraw, ImageFilter
import math
S=2048; c=S/2
def new(col,w=S,h=S): im=Image.new('RGB',(w,h),col); return im,ImageDraw.Draw(im)
def P(x,z): return (c+x*c,c-z*c)
def poly(d,pts,fill): d.polygon([P(*p) for p in pts],fill=fill)
def star(d,x,z,r,fill,rot=0,k=.40):
    poly(d,[(x+(r if i%2==0 else r*k)*math.sin(rot+math.pi*i/5),z+(r if i%2==0 else r*k)*math.cos(rot+math.pi*i/5)) for i in range(10)],fill)
def save(im,n): im.filter(ImageFilter.GaussianBlur(1.2)).save(f'data/flag_{n}.png'); im.resize((1024,1024),Image.LANCZOS).save(f'data/flag_{n}.tga')
# America, 28 stars (Texas makes the 28th)
im,d=new('#f7f4ee'); red='#b8182c'; blue='#1f3d7f'
for i in range(0,13,2): d.rectangle([0,S*i/13,S,S*(i+1)/13],fill=red)
d.rectangle([0,0,S*.50,S*7/13],fill=blue)
for r in range(4):
    for q in range(5): star(d,-.90+q*.195,.90-r*.245,.075,'#ffffff')
save(im,'usa')
# Mexico: green, white, red with the eagle on the cactus
im,d=new('#f6f2e8'); d.rectangle([0,0,S*.335,S],fill='#11713f'); d.rectangle([S*.665,0,S,S],fill='#c21c2c')
x,z,s=0,-.40,.30; br,dk,gd='#7a4a20','#4f2d12','#d9a02c'
for m in(-1,1):                                        # wreath
    for i in range(9):
        a=math.radians(-80+i*13); cx,cz=x+m*math.cos(a)*.31,z-.02+math.sin(a)*.31; t=a+math.pi/2; X,Y=P(cx,cz); L=.055
        poly(d,[(cx+math.cos(t)*L*m,cz+math.sin(t)*L),(cx+math.cos(a)*L*.45*m,cz+math.sin(a)*L*.45),(cx-math.cos(t)*L*m,cz-math.sin(t)*L),(cx-math.cos(a)*L*.45*m,cz-math.sin(a)*L*.45)],'#2f7d3c')
for px_,pz,rx,rz in((0,-.24,.085,.055),(-.10,-.19,.05,.06),(.10,-.19,.05,.06)): X,Y=P(x+px_,z+pz); d.ellipse([X-rx*c,Y-rz*c,X+rx*c,Y+rz*c],fill='#3b8a45')
for m in(-1,1):                                        # wings
    for i in range(6):
        a=math.radians(62-i*20); r=.27*(1-.04*i); dx,dz=math.cos(a)*m,math.sin(a); n=(-dz*.030,dx*.030); b=(x+m*.03,z+.03)
        poly(d,[(b[0]+n[0],b[1]+n[1]),(b[0]+dx*r+n[0]*.8,b[1]+dz*r+n[1]*.8),(b[0]+dx*(r+.03),b[1]+dz*(r+.03)),(b[0]+dx*r-n[0]*.8,b[1]+dz*r-n[1]*.8),(b[0]-n[0],b[1]-n[1])],br if i%2==0 else dk)
poly(d,[(x-.06,z+.10),(x+.06,z+.10),(x+.045,z-.15),(x-.045,z-.15)],br); poly(d,[(x-.03,z-.12),(x+.03,z-.12),(x+.07,z-.22),(x-.07,z-.22)],dk)
X,Y=P(x-.02,z+.15); r=.055*c; d.ellipse([X-r,Y-r,X+r,Y+r],fill=br); poly(d,[(x-.06,z+.17),(x-.125,z+.135),(x-.06,z+.125)],gd)
save(im,'mexico')
# Texas
im,d=new('#f7f4ee'); d.rectangle([S*.36,S*.5,S,S],fill='#bf1c2e'); d.rectangle([0,0,S*.36,S],fill='#173a7a'); star(d,-.60,-.30,.20,'#ffffff'); save(im,'texas')
# the California bear flag of June 1846
w,h=1200,760; im,d=new('#f3ead6',w,h); d.rectangle([0,h*.86,w,h],fill='#b5202c')
X,Y,r=210,190,95; d.polygon([(X+(r if i%2==0 else r*.4)*math.sin(math.pi*i/5),Y-(r if i%2==0 else r*.4)*math.cos(math.pi*i/5)) for i in range(10)],fill='#b5202c')
b='#6b4022'
d.ellipse([430,250,900,470],fill=b); d.ellipse([780,215,960,390],fill=b); d.ellipse([890,250,1035,350],fill=b); d.ellipse([815,190,860,240],fill=b)
for x0 in(470,570,760,850): d.rounded_rectangle([x0,400,x0+68,560],20,fill=b)
d.ellipse([935,270,953,288],fill='#111'); d.rectangle([380,556,1010,582],fill='#4b7d36')
im.filter(ImageFilter.GaussianBlur(1)).save('data/bearflag.png')
