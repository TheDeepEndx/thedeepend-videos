#!/bin/bash
cd /home/user/film_west && venv/bin/python mk_scene.py && timeout 170 venv/bin/python scene.py > log_scene.txt 2>&1; grep -E "Error|error|full|saved|river|objects" log_scene.txt | tail -8
