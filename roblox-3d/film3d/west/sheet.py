import sys; from PIL import Image, ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); d=sys.argv[4]; F=sys.argv[5].split(',')
ims=[]
for f in F:
    im=Image.open(f'{d}/{int(f):05d}.jpg').convert('RGB'); im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS); ImageDraw.Draw(im).text((4,2),f'{int(f)/30:.2f}',fill='yellow',stroke_width=2,stroke_fill='black'); ims.append(im)
h=ims[0].height; R=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,R*h)); [S.paste(im,((i%cols)*w,(i//cols)*h)) for i,im in enumerate(ims)]; S.save(out,quality=88)
