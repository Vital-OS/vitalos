#!/usr/bin/env bash
# apps/plan/training/6pack ist seit plan-dev 0f8fb0da ein Gitlink auf
# Vital-OS/6pack-dev. Die Shell-CI bleibt ohne --recursive, weil
# apps/journal private aos-* Submodule pinnt, die das CI-Token nicht liest.
# Eingehängt wird nur dieser eine Gitlink. Danach müssen die Dateien da
# sein, die Smoke-Test und Produkt-Build importieren.
#
# Liegt der Katalog nur noch unter kb/ (6pack-dev) und nicht unter catalog/
# (ältere Plan-Bäume), zeigt catalog auf kb. Der gepinnte fitness-dev liest
# catalog/6pack, bis sein Pfad-Fix auf master liegt.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

plan=apps/plan
if [[ ! -e "$plan/.git" ]]; then
  echo "init-nested-sixpack: apps/plan ist nicht ausgecheckt" >&2
  exit 1
fi

mode="$(git -C "$plan" ls-tree HEAD training/6pack | awk '{print $1}')"
if [[ "$mode" == "160000" ]]; then
  # extraheader des vitalos-Checkouts ist auf dieses Repo beschränkt und
  # liefert auf öffentlichen *-dev-Repos 404. 6pack-dev ist öffentlich.
  git -C "$plan" -c http.https://github.com/.extraheader= submodule update --init -- training/6pack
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
