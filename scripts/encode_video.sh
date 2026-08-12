#!/bin/bash
# Turn the raw fal renders in src/video/*.raw.mp4 into web-ready hero films.
#
#   scripts/encode_video.sh
#
# Three things happen to each clip:
#
#  1. Palindrome. The clip is played forward then backward and the halves are
#     joined, so a 5s push-in becomes a 10s loop that never jump-cuts back to
#     frame one. On a slow dolly the reversal is invisible.
#  2. Downscale to 1920 wide. The renders come back at 2176px, which no hero
#     needs and every phone pays for.
#  3. Two encodes — H.264 for reach and VP9/WebM, which lands roughly 30-40%
#     smaller and is what most visitors will actually receive.
#
# A poster frame is pulled from the first frame so the hero has something sharp
# to show before the film decodes.
set -e
cd "$(dirname "$0")/.."
mkdir -p src/video src/img

for src in src/video/*.raw.mp4; do
  [ -e "$src" ] || continue
  name=$(basename "$src" .raw.mp4)
  echo "→ $name"

  ffmpeg -y -v error -i "$src" \
    -filter_complex "[0:v]scale=1920:-2,setsar=1,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]" \
    -map "[v]" -an -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p \
    -movflags +faststart "src/video/$name.mp4"

  ffmpeg -y -v error -i "$src" \
    -filter_complex "[0:v]scale=1920:-2,setsar=1,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]" \
    -map "[v]" -an -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -deadline good -cpu-used 2 \
    "src/video/$name.webm"

  ffmpeg -y -v error -i "$src" -vf "scale=1920:-2" -frames:v 1 -q:v 3 \
    "src/img/$name-poster.jpg"

  printf '   mp4 %s   webm %s   poster %s\n' \
    "$(du -h "src/video/$name.mp4" | cut -f1)" \
    "$(du -h "src/video/$name.webm" | cut -f1)" \
    "$(du -h "src/img/$name-poster.jpg" | cut -f1)"
done
