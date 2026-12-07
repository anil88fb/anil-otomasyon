#!/usr/bin/env bash
# Final audio polish (owner complaint 7 Dec 2026: hissy, unpleasant sound at the start of the videos).
# Run after muzik_ekle.py:  ./ses_temizle.sh videos/<slug>   (final_m.mp4 -> final_c.mp4; publish final_c.mp4)
# De-esses the voice, softens everything above 7.5 kHz, fades the first 40 ms in and re-normalises to -14 LUFS.
set -euo pipefail
cd "$(dirname "$0")"; V=$1
IN="$V/final_m.mp4"; [ -f "$IN" ] || IN="$V/final.mp4"
ffmpeg -y -loglevel error -i "$IN" -c:v copy \
  -af "deesser=i=0.5:m=0.5:f=0.5,highshelf=f=7500:g=-5,afade=t=in:d=0.04,loudnorm=I=-14:TP=-1.5:LRA=11" \
  -ar 48000 -c:a aac -b:a 160k "$V/final_c_tmp.mp4"
mv "$V/final_c_tmp.mp4" "$V/final_c.mp4"
echo "cleaned $V/final_c.mp4"
