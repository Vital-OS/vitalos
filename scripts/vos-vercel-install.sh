#!/usr/bin/env bash
# Vercel-Install für vos-shell: Submodule + Fitness-KB + privates backend.
# Öffentliche Vital-OS-Repos reichen per HTTPS; nimmsel23/backend braucht
# GH_SUBMODULE_TOKEN (fine-grained/classic read Contents).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

TOKEN="${GH_SUBMODULE_TOKEN:-${GITHUB_REPO_CLONE_TOKEN:-}}"
if [[ -n "${TOKEN}" ]]; then
  git config --global url."https://x-access-token:${TOKEN}@github.com/".insteadOf "git@github.com:"
  git config --global url."https://x-access-token:${TOKEN}@github.com/".insteadOf "https://github.com/"
else
  git config --global url."https://github.com/".insteadOf "git@github.com:"
fi

git submodule sync
# Kein --recursive: journal pinnt private aos-* außerhalb von src/.
git submodule update --init

# KB-SOT (öffentlich), gleiches Muster wie deploy-shell.yml
if [[ ! -d fitness-kb/.git ]]; then
  rm -rf fitness-kb
  git clone --depth 1 --branch main https://github.com/nimmsel23/fitness.git fitness-kb
fi
mkdir -p fitness-app/fitness/catalog
ln -sfn "$(pwd)/fitness-kb" fitness-app/fitness/catalog/kb
test -d fitness-app/fitness/catalog/kb/exercises/6pack

# fuel shared SOT (privat)
if [[ ! -d backend/fuel ]]; then
  if [[ -z "${TOKEN}" ]]; then
    echo "vos-vercel-install: GH_SUBMODULE_TOKEN fehlt — backend (nimmsel23/backend) kann nicht geklont werden." >&2
    exit 1
  fi
  rm -rf backend
  git clone --depth 1 --branch dev "https://x-access-token:${TOKEN}@github.com/nimmsel23/backend.git" backend
fi

export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
corepack enable
corepack prepare pnpm@11.3.0 --activate
pnpm install --frozen-lockfile
