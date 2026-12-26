from PIL import Image
for n in('color','masks','masks2','water'):
    im=Image.open(f'data/{n}.png').convert('RGB')
    if n.startswith('flag'): im=im.resize((1024,1024),Image.LANCZOS)
    im.save(f'data/{n}.tga')
