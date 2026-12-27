#!/bin/bash
# milestone.sh minutes : wait, then report progress and any frame that differs from both neighbours
cd /home/user/film_west; e=$((SECONDS+$1*60)); while [ $SECONDS -lt $e ]; do [ $(ls final | grep -vc part) -ge 1562 ] && break; pgrep -f final_part.sh > /dev/null || { echo "render stopped"; break; }; sleep 20; done
date -u; echo "frames $(ls final | grep -vc part)"; free -m | sed -n 2p; grep -H restart log_final_*.txt; nice -n 10 venv/bin/python /tmp/claude-0/s/347558349664/scratchpad/pops.py final 0 $(( $(ls final | grep -vc part) - 5 )) 2>&1 | tail -5
