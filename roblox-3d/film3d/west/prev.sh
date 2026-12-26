#!/bin/bash
# prev.sh dir firstframes(python list expr) : small preview of every frame, four parts, most useful frames first
cd /home/user/film_west; O='sc.render.threads_mode="FIXED";sc.render.threads=1;sc.render.use_motion_blur=False'
for k in 0 1 2 3; do q=$(python3 -c "
A=list($2); L=A+[i for i in [j for s in (0,4,2,6,1,5,3,7) for j in range(s,1562,8)] if i not in set(A)]
print(','.join(map(str,L[$k::4])))"); nohup venv/bin/python render_prev.py $1 .2 2 "$q" "$O" > log_pv_$k.txt 2>&1 & done
