#!/bin/bash
# stills.sh name frames [scale] [spp] : four renders side by side, one thread each, then a contact sheet
cd /home/user/film_west; rm -rf $1; IFS=, read -ra F <<< "$2"; O='sc.render.threads_mode="FIXED";sc.render.threads=1'
for k in 0 1 2 3; do q=""; for i in "${!F[@]}"; do [ $((i%4)) = $k ] && q="$q,${F[$i]}"; done; [ -n "$q" ] && (timeout 280 venv/bin/python render.py $1 ${3:-.3} ${4:-3} ${q#,} "$O" > log_$1_$k.txt 2>&1) & done; wait; grep -h Error log_$1_*.txt; venv/bin/python sheet.py $1.jpg ${5:-7} ${6:-250} $1 $2
