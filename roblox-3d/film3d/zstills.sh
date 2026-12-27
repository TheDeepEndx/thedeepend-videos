#!/bin/bash
# zstills.sh name frames [scale] [samples] [columns]
cd /home/user/film; rm -rf zt_$1; IFS=, read -ra F <<< "$2"
for k in 0 1 2 3; do q=""; for i in "${!F[@]}"; do [ $((i%4)) = $k ] && q="$q,${F[$i]}"; done; [ -n "$q" ] && (timeout 560 venv/bin/python patch_zoom.py zt_$1 ${3:-.25} ${4:-3} ${q#,} 1 > log_zt_$1_$k.txt 2>&1) & done; wait; grep -h "Error\|Traceback" log_zt_$1_*.txt
venv/bin/python - "$1" "$2" "${5:-8}" <<'P'
import sys; from PIL import Image, ImageDraw
n,f,c=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],int(sys.argv[3]); W,H=250,444
im=Image.new('RGB',(W*c,(H+14)*((len(f)+c-1)//c))); d=ImageDraw.Draw(im)
for i,k in enumerate(f):
    x,y=(i%c)*W,(i//c)*(H+14)
    try: im.paste(Image.open(f'/home/user/film/zt_{n}/{k:05d}.jpg').resize((W,H)),(x,y+14))
    except Exception as e: print(k,e)
    d.text((x+3,y+1),f'{k} {k/30:.2f}s',fill='white')
im.save(f'/tmp/claude-0/s/347558349664/scratchpad/zoom/{n}.jpg',quality=88)
P
