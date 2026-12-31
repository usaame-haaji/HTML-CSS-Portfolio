#!/usr/bin/env bash
# Copies the newest version of every project website into this folder, so that
# they all open under one address. Run it after changing one of them:
#   ./scripts/sync.sh             from GitHub
#   ./scripts/sync.sh ..          from folders beside this one
set -euo pipefail
cd "$(dirname "$0")/.."
from=${1:-}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# repository, folder inside it, address here
while read -r repo folder to; do
  if [ -n "$from" ]; then source="$from/$repo"; else
    git clone --quiet --depth 1 "https://github.com/usaame-haaji/$repo.git" "$work/$repo"
    source="$work/$repo"
  fi
  rm -rf "${to:?}"
  mkdir -p "$to"
  tar -C "$source/$folder" --exclude=.git --exclude=.github --exclude=.gitignore --exclude=docs --exclude=tests \
    --exclude=node_modules --exclude=README.md --exclude=package.json --exclude=screenshot.png -cf - . | tar -C "$to" -xf -
  echo "$to"
done <<'LIST'
tixraac . tixraac
galmaal . galmaal
heshiis . heshiis
erey-sharci . erey-sharci
garaad-bot docs garaad-bot
hi-message docs hi-message
Somali-Tech-Night . somali-tech-night
LIST
