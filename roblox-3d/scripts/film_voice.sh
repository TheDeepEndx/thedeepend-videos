#!/bin/bash
# Voice and sound for FILM STYLE videos (RECIPE.md). Voice "Story Narrator" (Ga8ba3OA8MJvv6FmcdCt, eleven_v4).
#   film_voice.sh speed <take.mp3> <out.wav> [1.11]        a little faster (the example speaks 4.5 syllables a second, this voice 3.9), same pitch and sound
#   film_voice.sh level <paced.mp3> <public/vo/id.mp3>      gentle levelling to about -12.8 LUFS, no distortion
#   film_voice.sh mix <voice.mp3> <music.wav> <seconds> <video.mp4> <out.mp4>   voice + music mixed cleanly and put on the finished picture
set -e
lufs(){ ffmpeg -nostdin -hide_banner -i "$1" -af ebur128=peak=true -vn -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{i=$2} s&&/Peak:/{p=$2} END{print i, p}'; }
T=$(mktemp -d); trap 'rm -r "$T"' EXIT
case "$1" in
speed) ffmpeg -nostdin -v error -y -i "$2" -af "aresample=44100,rubberband=tempo=${4:-1.11}:formant=preserved:pitchq=quality" -c:a pcm_s16le "$3";;
level) ffmpeg -nostdin -v error -y -i "$2" -af "highpass=f=70,acompressor=threshold=-22dB:ratio=3:attack=4:release=130:knee=6:makeup=1" -c:a pcm_f32le "$T/c.wav"
  G=$(lufs "$T/c.wav" | awk '{print -12.7-$1}'); ffmpeg -nostdin -v error -y -i "$T/c.wav" -af "volume=${G}dB,aresample=176400,alimiter=limit=0.93:attack=3:release=60:level=disabled,aresample=44100" -b:a 256k "$3"; echo "LUFS, peak: $(lufs "$3")";;
mix) M="[0:a]aresample=48000,aformat=channel_layouts=stereo,apad[a];[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[b];[a][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:$4"
  ffmpeg -nostdin -v error -y -i "$2" -i "$3" -filter_complex "$M" -c:a pcm_f32le "$T/m.wav"; G=$(lufs "$T/m.wav" | awk '{a=-15-$1; b=-1.6-$2; print (a<b)?a:b}')
  ffmpeg -nostdin -v error -y -i "$5" -i "$T/m.wav" -map 0:v -map 1:a -c:v copy -af "volume=${G}dB" -c:a aac -b:a 256k -ar 48000 -t "$4" -movflags +faststart "$6"; echo "LUFS, peak: $(lufs "$6")";;
esac
