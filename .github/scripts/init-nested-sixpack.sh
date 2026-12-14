#!/usr/bin/env bash
# src/apps/plan/training/6pack ist ein Gitlink auf Vital-OS/6pack-dev. Die
# CI löst ihn auf den aktuellen master-HEAD auf. Die Shell-CI bleibt ohne --recursive, weil
# src/apps/journal private aos-* Submodule pinnt, die das CI-Token nicht liest.
# Eingehängt werden die Plan-Gitlinks, die der Shell-Build liest.
# Danach müssen die Dateien da sein, die Smoke-Test und Produkt-Build importieren.
#
# Liegt der Katalog nur noch unter kb/ (6pack-dev) und nicht unter catalog/
# (ältere Plan-Bäume), zeigt catalog auf kb. Der gepinnte fitness-dev liest
# catalog/6pack, bis sein Pfad-Fix auf master liegt.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

plan=src/apps/plan
if [[ ! -e "$plan/.git" ]]; then
  echo "init-nested-sixpack: src/apps/plan ist nicht ausgecheckt" >&2
  exit 1
fi

mode="$(git -C "$plan" ls-tree HEAD training/6pack | awk '{print $1}')"
if [[ "$mode" == "160000" ]]; then
  # extraheader des vitalos-Checkouts ist auf dieses Repo beschränkt und
  # liefert auf öffentlichen *-dev-Repos 404. 6pack-dev ist öffentlich.
  git -C "$plan" -c http.https://github.com/.extraheader= submodule update --init --remote --checkout -- training/6pack
fi

root="$plan/training/6pack"
for rel in catalogContent.mjs embed.jsx skills/embed.jsx package.json scripts/workout-validation.mjs; do
  if [[ ! -f "$root/$rel" ]]; then
    echo "::error::${root}/${rel} fehlt. Plan-Pin und verschachtelter 6pack-Stand tragen die Dateien nicht, die der Shell-Build importiert." >&2
    exit 1
  fi
done

if [[ -d "$root/kb/6pack" && ! -e "$root/catalog" ]]; then
  ln -s kb "$root/catalog"
fi
if [[ ! -d "$root/kb/6pack" && ! -d "$root/catalog/6pack" ]]; then
  echo "::error::${root} hat weder kb/6pack noch catalog/6pack." >&2
  exit 1
fi

# Plan-Datenbau (build-exercise-bulk-data) liest den Yuhonas-Katalog.
# Ebenfalls ein Gitlink, öffentlich, flach — der Baum enthält Medien.
vendor_mode="$(git -C "$plan" ls-tree HEAD vendor/free-exercise-db | awk '{print $1}')"
if [[ "$vendor_mode" == "160000" ]]; then
  git -C "$plan" -c http.https://github.com/.extraheader= submodule update --init --depth 1 -- vendor/free-exercise-db
fi
vendor_json="$plan/vendor/free-exercise-db/dist/exercises.json"
if [[ ! -f "$vendor_json" ]]; then
  echo "::error::${vendor_json} fehlt. Plan-Pin braucht vendor/free-exercise-db für den Datenbau." >&2
  exit 1
fi
