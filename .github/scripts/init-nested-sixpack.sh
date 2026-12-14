#!/usr/bin/env bash
# Initialisiert den direkten 6Pack-App-Pin unter src/apps/6pack sowie Plans
# öffentliches Übungsdaten-Submodul, das der Plan-Datenbau weiterhin benötigt.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

sixpack=src/apps/6pack
if [[ ! -e "$sixpack/.git" ]]; then
  git -c http.https://github.com/.extraheader= submodule update --init --remote --checkout -- "$sixpack"
fi
for rel in catalogContent.mjs embed.jsx skills/embed.jsx package.json build-data.mjs; do
  if [[ ! -f "$sixpack/$rel" ]]; then
    echo "::error::${sixpack}/${rel} fehlt im 6Pack-Pin." >&2
    exit 1
  fi
done
if [[ ! -d "$sixpack/kb/6pack" && ! -d "$sixpack/catalog/6pack" ]]; then
  echo "::error::${sixpack} hat weder kb/6pack noch catalog/6pack." >&2
  exit 1
fi

plan=src/apps/plan
if [[ -e "$plan/.git" ]]; then
  vendor_mode="$(git -C "$plan" ls-tree HEAD vendor/free-exercise-db | awk '{print $1}')"
  if [[ "$vendor_mode" == "160000" ]]; then
    git -C "$plan" -c http.https://github.com/.extraheader= submodule update --init --depth 1 -- vendor/free-exercise-db
  fi
  vendor_json="$plan/vendor/free-exercise-db/dist/exercises.json"
  if [[ ! -f "$vendor_json" ]]; then
    echo "::error::${vendor_json} fehlt. Plan-Pin braucht vendor/free-exercise-db für den Datenbau." >&2
    exit 1
  fi
fi
