#!/usr/bin/env bash
# Vercel-Install für vos-shell: Submodule + Fitness-KB + privates backend.
# Öffentliche Vital-OS-Repos reichen per HTTPS; nimmsel23/backend braucht
# GH_SUBMODULE_TOKEN (fine-grained/classic read Contents).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

TOKEN="${GH_SUBMODULE_TOKEN:-${GITHUB_REPO_CLONE_TOKEN:-}}"
if [[ -n "${TOKEN}" ]]; then
  GH_BASE="https://x-access-token:${TOKEN}@github.com/"
else
  GH_BASE="https://github.com/"
fi

# SSH-URLs in .gitmodules hart auf HTTPS umbiegen — url.insteadOf greift in
# Vercel-Builds bei Submodule-Clones nicht zuverlässig (Host key verification).
if [[ -f .gitmodules ]]; then
  sed -i "s|git@github.com:|${GH_BASE}|g" .gitmodules
  sed -i "s|ssh://git@github.com/|${GH_BASE}|g" .gitmodules
  sed -i "s|https://github.com/|${GH_BASE}|g" .gitmodules
fi

git submodule sync
# Kein --recursive: journal pinnt private aos-* außerhalb von src/.
git submodule update --init

# KB-SOT (öffentlich), gleiches Muster wie deploy-shell.yml
if [[ ! -d fitness-kb/.git ]]; then
  rm -rf fitness-kb
  git clone --depth 1 --branch main --recurse-submodules --shallow-submodules \
    https://github.com/Vital-OS/fitness.git fitness-kb
fi
mkdir -p apps/fitness/fitness/catalog
ln -sfn "$(pwd)/fitness-kb" apps/fitness/fitness/catalog/kb
test -d apps/fitness/fitness/catalog/kb/exercises/6pack

# fuel shared SOT (privat)
if [[ ! -d backend/fuel ]]; then
  if [[ -z "${TOKEN}" ]]; then
    echo "vos-vercel-install: GH_SUBMODULE_TOKEN fehlt — backend (nimmsel23/backend) kann nicht geklont werden." >&2
    exit 1
  fi
  rm -rf backend
  git clone --depth 1 --branch dev "${GH_BASE}nimmsel23/backend.git" backend
fi

export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
corepack enable
corepack prepare pnpm@11.3.0 --activate
pnpm install --frozen-lockfile
