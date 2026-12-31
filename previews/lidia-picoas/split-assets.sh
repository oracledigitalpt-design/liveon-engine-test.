#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
while read -r sheet names; do
  read -r w h < <(magick identify -format '%w %h\n' "originals/$sheet.png")
  index=0
  for name in $names; do
    if [[ "$name" != - ]]; then
      column=$((index % 3))
      row=$((index / 3))
      x=$((column * w / 3 + 2))
      y=$((row * h / 3 + 2))
      width=$(((column+1)*w/3-x-2))
      height=$(((row+1)*h/3-y-2))
      magick "originals/$sheet.png" -crop "${width}x${height}+${x}+${y}" +repage -trim +repage -resize '430x390>' -strip -quality 83 "site/media/$name.webp"
    fi
    index=$((index+1))
  done
done < assets.txt
magick originals/hero.png -trim +repage -resize '1130x820>' -strip -quality 83 site/media/polvo-cinema.webp
magick originals/hero.png -trim +repage -resize '720x610>' -strip -quality 82 site/media/polvo-mobile.webp
