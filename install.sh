#!/bin/sh
set -eu
cd "$(dirname "$0")"
dest="${XDG_DATA_HOME:-$HOME/.local/share}/plasma/wallpapers"
mkdir -p "$dest"
if [ -e "$dest/io.github.thatflav.crimsonnocturne" ]; then echo "Crimson Nocturne is already installed."; exit 1; fi
cp -R io.github.thatflav.crimsonnocturne "$dest/"
echo "Installed. Select Crimson Nocturne in Desktop Settings."
