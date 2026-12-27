#!/bin/bash
# zfinal.sh k : full-size new frames, part k of 4; starts again by itself, finished frames are skipped
cd /home/user/film; q=$(python3 -c "
F=[f for a,b in [(155,218),(274,415),(790,863),(913,964),(1103,1190),(1322,1372)] for f in range(a,b+1)]
G=F[::4]+F[2::4]+F[1::4]+F[3::4]; print(','.join(str(f) for f in G[$1::4]))")
for try in 1 2 3 4 5 6; do venv/bin/python patch_zoom.py zfinal 1 8 "$q" 1 >> log_zfinal_$1.txt 2>&1 && break; echo "restart $try" >> log_zfinal_$1.txt; sleep 5; done
