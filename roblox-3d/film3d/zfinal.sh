#!/bin/bash
# zfinal.sh k : full-size new frames, part k of 3 (0 and 1 get one core, 2 gets two). One copy takes about 3.7 GB: never run four on 16 GB.
# Starts again by itself; finished frames are skipped, and what is left is split afresh at every start of the script.
cd /home/user/film; q=$(python3 -c "
import os
F=[f for a,b in [(155,218),(274,415),(790,863),(913,964),(1103,1190),(1322,1372)] for f in range(a,b+1)]
F=[f for f in F if not os.path.exists(f'zfinal/{f:05d}.jpg')]
print(','.join(str(f) for i,f in enumerate(F) if (0,1,2,2)[i%4]==$1))"); th=1; [ $1 = 2 ] && th=2
for try in 1 2 3 4 5 6 7 8; do venv/bin/python patch_zoom.py zfinal 1 8 "$q" $th >> log_zfinal3_$1.txt 2>&1 && break; echo "restart $try" >> log_zfinal3_$1.txt; sleep 5; done
