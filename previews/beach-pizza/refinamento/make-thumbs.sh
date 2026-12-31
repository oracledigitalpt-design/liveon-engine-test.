#!/usr/bin/env bash
set -euo pipefail

site=${1:?Indica a pasta do site Beach Pizza}
mkdir -p "$site/menu-thumbs"
if command -v magick >/dev/null; then
  converter=magick
else
  converter=convert
fi

for source in "$site"/menu-media/*.webp "$site"/catalog-assets/pepperoni.webp; do
  name=${source##*/}
  if [[ "$source" == */catalog-assets/* ]]; then
    name=classic-pepperoni.webp
  fi
  "$converter" "$source" -resize '352x288>' -strip -quality 76 "$site/menu-thumbs/$name"
done

test "$(find "$site/menu-thumbs" -name '*.webp' | wc -l)" -eq 101
