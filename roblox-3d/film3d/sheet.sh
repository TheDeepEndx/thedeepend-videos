#!/bin/bash
# sheet.sh dir cols out width
ffmpeg -v error -y -pattern_type glob -i "$1/*[0-9].jpg" -vf "scale=$4:-1,tile=$2x$5:padding=4" -frames:v 1 $3
