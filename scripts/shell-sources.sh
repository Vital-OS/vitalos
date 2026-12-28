#!/usr/bin/env bash
# Stellt die Shell-Build-Quellen sicher, die nicht im Meta-Repo liegen.
# Muster wie .github/workflows/deploy-shell.yml; idempotent:
# existierende Checkouts (Actions liefert beide selbst) bleiben unberuehrt.
#   1. Fitness-KB (SOT: Vital-OS/fitness@main, inkl. vendor/free-exercise-db, oeffentlich)
#   2. backend-SOT (Vital-OS/backend@main, öffentlich) fuer src/apps/fuel src/shared-Re-Exports
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ ! -d "$ROOT/fitness-kb/exercises/6pack" ]; then
  echo "shell-sources: Fitness-KB fehlt - klone Vital-OS/fitness@main"
  git clone --depth 1 --recurse-submodules --shallow-submodules \
    https://github.com/Vital-OS/fitness.git "$ROOT/fitness-kb"
else
  # Bestehender Checkout (z.B. von vos-vercel-install.sh) kann das
  # verschachtelte Vendor-Submodule vermissen - nachziehen.
  VENDOR_JSON="$ROOT/fitness-kb/vendor/free-exercise-db/dist/exercises.json"
  if [ ! -f "$VENDOR_JSON" ]; then
    echo "shell-sources: Vendor-Submodule fehlt - init in fitness-kb"
    git -C "$ROOT/fitness-kb" submodule update --init --recursive
  fi
fi
mkdir -p "$ROOT/src/apps/fitness/fitness/catalog"
ln -sfn "$ROOT/fitness-kb" "$ROOT/src/apps/fitness/fitness/catalog/kb"
test -d "$ROOT/src/apps/fitness/fitness/catalog/kb/exercises/6pack" \
  || { echo "shell-sources: KB-Check fehlgeschlagen" >&2; exit 1; }

if [ ! -d "$ROOT/backend/fuel" ]; then
  echo "shell-sources: backend-SOT fehlt - klone Vital-OS/backend@main"
  git clone --depth 1 -b main \
    "https://github.com/Vital-OS/backend.git" \
    "$ROOT/backend"
fi

echo "shell-sources: ok (Fitness-KB + backend vorhanden)"
