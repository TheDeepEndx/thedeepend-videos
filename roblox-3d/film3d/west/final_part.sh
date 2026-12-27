#!/bin/bash
# final_part.sh k n : draws every n-th full-size frame, starts again by itself if it is stopped (finished frames are skipped)
cd /home/user/film_west; q=$(python3 -c "print(','.join(str(i) for i in range($1,1562,$2)))")
for try in 1 2 3 4 5 6; do venv/bin/python render_final.py final 1 8 "$q" "sc.render.threads_mode='FIXED';sc.render.threads=${3:-1}" >> log_final_$1.txt 2>&1 && break; echo "restart $try" >> log_final_$1.txt; sleep 5; done
