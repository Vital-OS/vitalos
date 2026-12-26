#!/usr/bin/env bash
# Vercel-Install für vos-shell: Submodule + Fitness-KB + privates backend.
# Öffentliche Vital-OS-Repos reichen per HTTPS; nimmsel23/backend braucht
# GH_SUBMODULE_TOKEN (fine-grained/classic read Contents).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# Vercel stellt den Build-Cache vor dem Install wieder her. Darin liegen die
# node_modules der Workspace-Pakete (src/apps/fitness, src/apps/fuel, …) ohne .git.
# Der CI-Checkout folgt beim Build dem aktuellen master-HEAD der App-Repos.
# Beim Wiederherstellen eines Vercel-Caches können unter apps/* alte
# node_modules ohne Git-Metadaten liegen. Nur solche veralteten Arbeitsordner
# werden entfernt; initialisierte Submodule bleiben erhalten und folgen danach
# für den Build dem aktuellen master-HEAD.
clear_stale_submodule_worktrees() {
  local toplevel line key name path dir git_top dir_phys top_phys modules
  toplevel=$(git rev-parse --show-toplevel)
  if [[ ! -f "$toplevel/.gitmodules" ]]; then
    return 0
  fi
  while IFS= read -r line || [[ -n "${line}" ]]; do
    [[ -z "${line}" ]] && continue
    key=${line%% *}
    path=${line#"${key}" }
    path=${path#"${path%%[![:space:]]*}"}
    name=${key#submodule.}
    name=${name%.path}
    case "${path}" in
      ''|/*|..|../*|*/..|*/../*) continue ;;
    esac
    case "${name}" in
      ''|.*|*/*|*..*) continue ;;
    esac
    dir="${toplevel}/${path}"
    if [[ ! -d "${dir}" || -L "${dir}" ]]; then
      continue
    fi
    dir_phys=$(cd "${dir}" && pwd -P)
    git_top=$(git -C "${dir}" rev-parse --show-toplevel 2>/dev/null || true)
    if [[ -n "${git_top}" ]]; then
      top_phys=$(cd "${git_top}" && pwd -P)
      if [[ "${top_phys}" == "${dir_phys}" ]]; then
        continue
      fi
    fi
    if [[ -z $(find "${dir}" -mindepth 1 -print -quit) ]]; then
      continue
    fi
    echo "vos-vercel-install: removing uninitialized submodule directory ${path}" >&2
    rm -rf "${dir}"
    modules="${toplevel}/.git/modules/${name}"
    if [[ -e "${modules}" && ! -L "${modules}" ]]; then
      rm -rf "${modules}"
    fi
  done < <(git config -f "${toplevel}/.gitmodules" --get-regexp '^submodule\..*\.path$' || true)
}

if [[ "${1:-}" == "--clear-stale-submodules" ]]; then
  clear_stale_submodule_worktrees
  exit 0
fi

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

clear_stale_submodule_worktrees
bash .github/scripts/update-apps-master.sh
bash .github/scripts/init-nested-sixpack.sh

# KB-SOT (öffentlich), gleiches Muster wie deploy-shell.yml
if [[ ! -d fitness-kb/.git ]]; then
  rm -rf fitness-kb
  git clone --depth 1 --branch main --recurse-submodules --shallow-submodules \
    https://github.com/Vital-OS/fitness.git fitness-kb
fi
mkdir -p src/apps/fitness/fitness/catalog
ln -sfn "$(pwd)/fitness-kb" src/apps/fitness/fitness/catalog/kb
test -d src/apps/fitness/fitness/catalog/kb/exercises/6pack

# fuel shared SOT (privat)
if [[ ! -d backend/fuel ]]; then
  if [[ -z "${TOKEN}" ]]; then
    echo "vos-vercel-install: GH_SUBMODULE_TOKEN fehlt — backend (nimmsel23/backend) kann nicht geklont werden." >&2
    exit 1
  fi
  rm -rf backend
  git clone --depth 1 --branch main "${GH_BASE}nimmsel23/backend.git" backend
fi

export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
corepack enable
corepack prepare pnpm@11.3.0 --activate
pnpm install --no-frozen-lockfile
