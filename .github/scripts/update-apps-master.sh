#!/usr/bin/env bash
# Resolve the app Gitlinks to the current source-repository master heads in CI.
# The parent Gitlink remains a reproducible snapshot for ordinary local checkouts.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

default_paths=(src/apps/fitness src/apps/fuel src/apps/journal src/apps/plan src/apps/relax src/apps/6pack src/apps/training)
if [[ "$#" -eq 0 ]]; then
  paths=("${default_paths[@]}")
else
  paths=("$@")
fi

for path in "${paths[@]}"; do
  key=""
  while read -r candidate configured_path; do
    if [[ "$configured_path" == "$path" ]]; then
      key="${candidate%.path}"
      break
    fi
  done < <(git config -f .gitmodules --get-regexp '^submodule\..*\.path$')
  [[ -n "$key" ]] || { echo "No Gitlink configured for $path" >&2; exit 1; }
  branch="$(git config -f .gitmodules --get "$key.branch" || true)"
  [[ "$branch" == "master" ]] || { echo "$path must track master (configured: ${branch:-unset})" >&2; exit 1; }
done

git submodule sync -- "${paths[@]}"
git submodule update --init --remote --checkout -- "${paths[@]}"

for path in "${paths[@]}"; do
  printf '%s -> %s (master HEAD for this CI run)\n' "$path" "$(git -C "$path" rev-parse HEAD)"
done

# Later steps (check-shared-layout, release-manifest) accept gitlink drift
# against the parent snapshot. Unset locally, the same checks stay strict.
if [[ -n "${GITHUB_ENV:-}" ]]; then
  echo 'VITALOS_CI_APP_MASTER_HEADS=1' >> "$GITHUB_ENV"
fi
