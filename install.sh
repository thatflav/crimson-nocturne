#!/bin/sh
set -eu
cd "$(dirname "$0")"
dest="${XDG_DATA_HOME:-$HOME/.local/share}/plasma/wallpapers"
mkdir -p "$dest"
if [ -e "$dest/local.crimson.silk12" ]; then echo "Crimson Nocturne Silk 1.2 este deja instalat."; exit 1; fi
cp -R local.crimson.silk12 "$dest/"
echo "Instalat. Alege Crimson Nocturne Silk 1.2 în configurarea desktopului."
