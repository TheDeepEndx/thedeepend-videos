"""Ball skins (seen from the front, square = the ball's front disc)."""
from PIL import Image, ImageDraw, ImageFilter
import math
S=2048; c=S/2
def new(col): im=Image.new('RGB',(S,S),col); return im,ImageDraw.Draw(im)
def P(x,z): return (c+x*c,c-z*c)
def poly(d,pts,fill): d.polygon([P(*p) for p in pts],fill=fill)
def falcon(d,x,z,s,gold,dark):
    # spread wings, tail, head: Achaemenid falcon in a simple stamped style
    for m in(-1,1):
        for i in range(5):
            a=math.radians(8+i*17); r=s*(1.0-0.07*i); w=0.085*s
            dx,dz=math.cos(a)*m,math.sin(a)*0.8-0.18
            n=(-dz,dx); L=math.hypot(*n); n=(n[0]/L*w,n[1]/L*w)
            base=(x+m*0.16*s,z+0.02*s); tip=(x+dx*r,z+dz*r)
            poly(d,[(base[0]+n[0],base[1]+n[1]),(tip[0]+n[0]*.9,tip[1]+n[1]*.9),(tip[0]+dx*.06*s,tip[1]+dz*.06*s),(tip[0]-n[0]*.9,tip[1]-n[1]*.9),(base[0]-n[0],base[1]-n[1])],gold)
    poly(d,[(x-.17*s,z+.22*s),(x+.17*s,z+.22*s),(x+.12*s,z-.25*s),(x-.12*s,z-.25*s)],gold)
    poly(d,[(x-.1*s,z-.2*s),(x+.1*s,z-.2*s),(x+.26*s,z-.62*s),(x-.26*s,z-.62*s)],gold)
    r=.15*s; X,Y=P(x,z+.33*s); d.ellipse([X-r*c,Y-r*c,X+r*c,Y+r*c],fill=gold)
    poly(d,[(x+.1*s,z+.37*s),(x+.3*s,z+.29*s),(x+.08*s,z+.27*s)],gold)
    r=.19*s; X,Y=P(x,z+.62*s); d.ellipse([X-r*c,Y-r*c,X+r*c,Y+r*c],outline=gold,width=int(.05*s*c))
def save(im,n): im.filter(ImageFilter.GaussianBlur(1.2)).save(f'data/flag_{n}.png')
# Persia: deep crimson, gold and lapis bands, golden falcon
im,d=new('#9c1730')
for z0,z1,k in((.98,.62,'#e0a92e'),(.60,.52,'#1d3f8f'),(-.70,-.76,'#e0a92e'),(-.78,-1,'#1d3f8f')): d.rectangle([0,P(0,z0)[1],S,P(0,z1)[1]],fill=k)
falcon(d,0,-.40,.33,'#f2bf3c','#7a1024'); save(im,'persia')
# Greece
im,d=new('#ffffff'); b='#1668c8'
for i in range(0,9,2): d.rectangle([0,S*i/9,S,S*(i+1)/9],fill=b)
q=S*5/9*.93; d.rectangle([0,0,q,S*5/9],fill=b); m=q/2; w=S/9; d.rectangle([m-w/2+90,0,m+w/2+90,S*5/9],fill='#fff'); d.rectangle([0,S*2/9,q,S*3/9],fill='#fff'); save(im,'greece')
# Egypt
im,d=new('#ffffff'); d.rectangle([0,0,S,P(0,.36)[1]],fill='#d0202c'); d.rectangle([0,P(0,-.36)[1],S,S],fill='#17171a'); falcon(d,0,-.225,.17,'#d9a019','#7a1024'); save(im,'egypt')
w=Image.new('RGB',(S*3//2,S//2)); [w.paste(Image.open(f'data/flag_{n}.png').resize((S//2,S//2)),(i*S//2,0)) for i,n in enumerate(('egypt','persia','greece'))]; w.resize((900,300)).save('data/flags.jpg')
