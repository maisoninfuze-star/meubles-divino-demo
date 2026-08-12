#!/bin/bash
# Screenshot a demo page with headless Chrome.
#
#   scripts/shot.sh matelas.html 1440 out.png     # viewport-height shot
#   scripts/shot.sh matelas.html 1440 out.png full # whole page
#
# Reveal-on-scroll animations start at opacity 0, so a headless run would
# otherwise photograph a blank page. `?noreveal` is honoured by app.js and
# turns them off.
set -e
PAGE=${1:-index.html}
WIDTH=${2:-1440}
OUT=${3:-/tmp/shot.png}
MODE=${4:-}

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FLAGS=(--headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1
       --virtual-time-budget=4000 --screenshot="$OUT")

if [ "$MODE" = "full" ]; then
  FLAGS+=(--window-size="$WIDTH",2000 --screenshot-full-page)
else
  FLAGS+=(--window-size="$WIDTH",900)
fi

"$CHROME" "${FLAGS[@]}" "http://localhost:8899/$PAGE?noreveal" >/dev/null 2>&1
echo "$OUT ($(du -h "$OUT" | cut -f1))"
