#!/usr/bin/env bash
# Shell-Pin: jede Mini-App (Fuel eingeschlossen) auf den neuesten
# origin/master-Commit, dessen Check-Job „check“ grün ist. Ein Pin, der
# kein Vorfahre von origin/master ist (diverged oder ahead), wird auf
# diesen Stand zurückgesetzt. Lockfile danach neu schreiben und mit
# pnpm install --frozen-lockfile prüfen.
#
# Idempotent: kein Commit und kein PR, wenn kein Gitlink sich ändert.
# Liegt schon ein offener PR auf codex/shell-pins-*, wird der nachgezogen
# statt ein zweiter geöffnet.
#
# DRY_RUN=1 listet die SHAs und ändert nichts.
# REPORT=deploy wertet einen abgeschlossenen Deploy-/Product-Lauf aus
# (WORKFLOW_NAME, WORKFLOW_CONCLUSION, WORKFLOW_SHA, WORKFLOW_BRANCH, WORKFLOW_URL).
set -euo pipefail

# GitHub compare master...pin: behind/identical = Pin ist Vorfahre oder gleich.
# ahead/diverged = der Pin enthält Commits, die nicht auf master sind.
pin_relation_needs_reset() {
  case "$1" in
    ahead|diverged) return 0 ;;
    *) return 1 ;;
  esac
}

# .gitmodules bleibt bei git@github.com: (lokale SSH-Checkouts). Der Runner
# hat keinen SSH-Key. url.insteadOf allein hat auf ubuntu-26.04 / git 2.56
# nicht gegriffen (Lauf 46467463811: Permission denied publickey für
# git@github.com:Vital-OS/fitness-dev.git). submodule.<name>.url in
# .git/config gewinnt vor .gitmodules; --init überschreibt sie nicht, wenn
# sie schon gesetzt ist.
submodule_https_url() {
  local url="$1"
  url="${url#ssh://git@github.com/}"
  url="${url#git@github.com:}"
  url="${url#https://github.com/}"
  url="${url%.git}"
  printf 'https://github.com/%s.git' "$url"
}

if [[ "${1:-}" == "--self-test" ]]; then
  fail=0
  expect() {
    local want="$1" desc="$2"
    shift 2
    if "$@"; then got=0; else got=1; fi
    if [ "$got" -eq "$want" ]; then
      echo "ok  $desc"
    else
      echo "FAIL $desc (exit $got, want $want)"
      fail=1
    fi
  }
  expect 0 "diverged wird zurückgesetzt" pin_relation_needs_reset diverged
  expect 0 "ahead wird zurückgesetzt" pin_relation_needs_reset ahead
  expect 1 "behind bleibt" pin_relation_needs_reset behind
  expect 1 "identical bleibt" pin_relation_needs_reset identical
  expect 1 "unbekannt bleibt" pin_relation_needs_reset unknown
  [ "$(submodule_https_url 'git@github.com:Vital-OS/fitness-dev.git')" = "https://github.com/Vital-OS/fitness-dev.git" ] \
    && echo "ok  SSH-URL wird HTTPS" || { echo "FAIL SSH-URL wird HTTPS"; fail=1; }
  [ "$(submodule_https_url 'ssh://git@github.com/nimmsel23/backend.git')" = "https://github.com/nimmsel23/backend.git" ] \
    && echo "ok  ssh://-URL wird HTTPS" || { echo "FAIL ssh://-URL wird HTTPS"; fail=1; }
  # Lauf 46772117490: der Merge braucht eine Identität, die bisher erst vor
  # dem späteren Commit gesetzt wurde. DRY_RUN führt diese Zeilen nicht aus.
  # Die Suchmuster werden zusammengesetzt, damit sie sich nicht selbst treffen.
  script="${BASH_SOURCE[0]}"
  cfg="git config"
  name_line="$(grep -n "^[[:space:]]*${cfg} user.name " "$script" | head -1 | cut -d: -f1)"
  email_line="$(grep -n "^[[:space:]]*${cfg} user.email " "$script" | head -1 | cut -d: -f1)"
  merge_cmd="git merge --no-edit origin/master"
  merge_line="$(grep -n "^[[:space:]]*${merge_cmd}" "$script" | head -1 | cut -d: -f1)"
  ident_count="$(grep -c "^[[:space:]]*${cfg} user.name " "$script" || true)"
  if [ -n "$name_line" ] && [ -n "$email_line" ] && [ -n "$merge_line" ] \
    && [ "$name_line" -lt "$merge_line" ] && [ "$email_line" -lt "$merge_line" ] \
    && [ "$ident_count" = 1 ]; then
    echo "ok  Git-Identität steht vor dem Merge"
  else
    echo "FAIL Git-Identität steht vor dem Merge (name=$name_line email=$email_line merge=$merge_line count=$ident_count)"
    fail=1
  fi
  exit "$fail"
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
cd "$ROOT"
# shellcheck source=pin-bump-policy.sh
source "$HERE/pin-bump-policy.sh"
# shellcheck source=shell-pin-issue.sh
source "$HERE/shell-pin-issue.sh"

REPO="${REPO:-Vital-OS/vitalos}"
DRY_RUN="${DRY_RUN:-}"
LOOKBACK="${LOOKBACK:-30}"

api_get() {
  local path="$1"
  local tmp code
  tmp="$(mktemp)"
  code="$(curl -sS -o "$tmp" -w '%{http_code}' \
    -H "Authorization: Bearer ${GH_TOKEN:-}" \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "https://api.github.com/${path}")"
  if [ "$code" = "401" ] || [ "$code" = "403" ]; then
    code="$(curl -sS -o "$tmp" -w '%{http_code}' \
      -H "Accept: application/vnd.github+json" \
      -H "X-GitHub-Api-Version: 2022-11-28" \
      "https://api.github.com/${path}")"
  fi
  if [ "$code" != "200" ]; then
    echo "GitHub API ${path} -> HTTP ${code}" >&2
    cat "$tmp" >&2
    rm -f "$tmp"
    return 1
  fi
  cat "$tmp"
  rm -f "$tmp"
}

# Neuester Check namens „check“ muss completed/success sein. Sonst weiter zurück.
latest_green_source() {
  local repo="$1" target="$2"
  local sha status conclusion payload
  while IFS= read -r sha; do
    [ -n "$sha" ] || continue
    payload="$(api_get "repos/${repo}/commits/${sha}/check-runs?per_page=100")"
    status="$(printf '%s' "$payload" | jq -r '[.check_runs[] | select(.name=="check")][0].status // empty')"
    conclusion="$(printf '%s' "$payload" | jq -r '[.check_runs[] | select(.name=="check")][0].conclusion // empty')"
    if [ "$status" = "completed" ] && [ "$conclusion" = "success" ]; then
      printf '%s' "$sha"
      return 0
    fi
  done < <(api_get "repos/${repo}/commits?sha=${target}&per_page=${LOOKBACK}" | jq -r '.[].sha')
  return 1
}

report_deploy() {
  local files
  [ "${WORKFLOW_BRANCH:-}" = "master" ] || { echo "Nicht master, kein Pin-Report."; exit 0; }
  files="$(api_get "repos/${REPO}/commits/${WORKFLOW_SHA}" | jq -r '.files[]?.filename')"
  pin_files_ok "$files" || { echo "Commit ändert mehr als Pins."; exit 0; }
  if [ "$WORKFLOW_CONCLUSION" = "success" ] && [ "$WORKFLOW_NAME" = "Deploy VitalOS Shell" ]; then
    pin_issue_close_if_open "Deploy VitalOS Shell ist für den Pin-Commit grün: ${WORKFLOW_URL}"
    exit 0
  fi
  if [ "$WORKFLOW_CONCLUSION" = "failure" ]; then
    pin_issue_upsert "$(printf '%s ist rot für einen reinen Pin-Commit auf master.\n%s\nCommit %s\n' \
      "$WORKFLOW_NAME" "$WORKFLOW_URL" "$WORKFLOW_SHA")"
    exit 0
  fi
  echo "Kein Pin-Fehler (${WORKFLOW_NAME} ${WORKFLOW_CONCLUSION})."
}

if [ "${REPORT:-}" = "deploy" ]; then
  report_deploy
  exit 0
fi

# Nur das Protokoll umschreiben. Das App-Token aus GH_TOKEN gilt allein für
# vitalos (create-github-app-token ohne repositories). Hängt es per
# url.insteadOf an https://github.com/, antwortet GitHub auf die öffentlichen
# *-dev-Repos mit 404. Der Push des Pin-Branches bleibt beim lokalen
# extraheader von actions/checkout (persist-credentials).
configure_https_remotes() {
  git config --global url."https://github.com/".insteadOf "git@github.com:"
  git config --global url."https://github.com/".insteadOf "ssh://git@github.com/"
}

date_vienna="$(TZ=Europe/Vienna date +%F)"
branch="codex/shell-pins-${date_vienna}"
if [ "$DRY_RUN" != 1 ]; then
  # Merge in einen offenen Pin-Branch und der spätere Commit schreiben einen
  # Commit. Der Runner hat keine Identität (Lauf 47039600333: empty ident name
  # direkt nach dem Checkout von codex/shell-pins-2026-12-01). Steht sie erst
  # vor dem Commit, scheitert der Merge und pin_issue_upsert legt ein Issue
  # an, ohne den Pin-PR nachzuziehen.
  git config user.name "vitalos-org-bot[bot]"
  git config user.email "357914247+vitalos-org-bot[bot]@users.noreply.github.com"
  open_branch="$(gh pr list -R "$REPO" --state open --limit 30 --json number,headRefName \
    -q '[.[] | select(.headRefName | startswith("codex/shell-pins-"))][0].headRefName // empty')"
  if [ -n "$open_branch" ]; then
    echo "Offener Pin-PR auf ${open_branch}, es wird kein zweiter geöffnet."
    branch="$open_branch"
    git fetch origin "$branch"
    git checkout -B "$branch" "origin/${branch}"
    git merge --no-edit origin/master || {
      pin_issue_upsert "Pin-Branch ${branch} lässt sich nicht mit master zusammenführen."
      exit 1
    }
  fi
  # Zusätzlich zu submodule.<name>.url: Kindprozess sieht url.insteadOf
  # nur global (Lauf 45479978566). Ohne Token, siehe configure_https_remotes.
  configure_https_remotes
fi

rows=""
off_notes=""
changed=0
if [ "$DRY_RUN" != 1 ]; then
  trapped=0
  fail_bump() {
    [ "$trapped" = 1 ] && exit 1
    trapped=1
    pin_issue_upsert "auto-shell-pins abgebrochen (Branch ${branch}, Zeile ${1:-?})." || true
    exit 1
  }
  trap 'fail_bump $LINENO' ERR
fi

while read -r key path; do
  name="${key#submodule.}"
  name="${name%.path}"
  url="$(git config -f .gitmodules --get "submodule.${name}.url")"
  repo="${url#*github.com:}"
  repo="${repo#https://github.com/}"
  repo="${repo%.git}"
  current="$(git rev-parse "HEAD:${path}")"
  target="$(git config -f .gitmodules --get "submodule.${name}.branch" || printf '%s' master)"
  source_head="$(api_get "repos/${repo}/commits/${target}" | jq -r .sha)"
  relation="$(api_get "repos/${repo}/compare/${source_head}...${current}" | jq -r '.status // "unknown"')"
  note="\`check\` grün"
  if ! green="$(latest_green_source "$repo" "$target")"; then
    echo "::warning::${path}: kein grüner check in den letzten ${LOOKBACK} Commits auf ${target}."
    if pin_relation_needs_reset "$relation"; then
      green="$source_head"
      note="kein grüner \`check\`, Pin lag nicht auf ${target}"
    else
      rows="${rows}| ${path} | ${current:0:12} | unverändert | kein grüner \`check\` |"$'\n'
      continue
    fi
  fi
  short_green="${green:0:12}"
  short_cur="${current:0:12}"
  if [ "$current" = "$green" ]; then
    echo "${path} bleibt ${short_cur} (${relation})"
    continue
  fi
  changed=1
  echo "${path}: ${short_cur} -> ${short_green} (${relation})"
  rows="${rows}| ${path} | ${short_cur} | ${short_green} | ${note} |"$'\n'
  if pin_relation_needs_reset "$relation"; then
    only="$(api_get "repos/${repo}/compare/${source_head}...${current}" | jq -r '.commits[]? | "- \(.sha[0:12]) \(.commit.message | split("\n")[0] | .[0:120])"')"
    off_notes="${off_notes}"$'\n'"### ${path} (\`${repo}\`)"$'\n'"${only}"$'\n'
  fi
  if [ "$DRY_RUN" = 1 ]; then
    continue
  fi
  https_url="$(submodule_https_url "$url")"
  git config "submodule.${name}.url" "$https_url"
  # extraheader des Checkouts gilt für vitalos. Leer überschreibt ihn für
  # diesen Aufruf, sonst schickt der Klon das Token an die *-dev-Repos.
  if [ ! -e "${path}/.git" ]; then
    git -c http.https://github.com/.extraheader= submodule update --init -- "$path"
  fi
  git -C "$path" remote set-url origin "$https_url"
  git -C "$path" -c http.https://github.com/.extraheader= fetch --depth=1 origin "$green"
  git -C "$path" checkout --detach "$green"
  git add -- "$path"
done < <(git config -f .gitmodules --get-regexp '^submodule\..*\.path$')

if [ "$changed" = 0 ]; then
  echo "Keine Pin-Änderung. Kein PR."
  exit 0
fi

if [ "$DRY_RUN" = 1 ]; then
  echo "DRY-RUN: würde Branch ${branch} und einen PR öffnen."
  printf '%s\n' "$rows"
  exit 0
fi

# Der Pin-Loop checkt nur geänderte Submodule aus. pnpm wirft Importer
# aus dem Lockfile, deren package.json fehlt. Der Frozen-Check im selben
# Job sieht dieselben Lücken und bleibt grün; die CI (alle Submodule) wird
# rot. Fehlende Workspace-Submodule deshalb hier noch auschecken, mit
# derselben Auth wie oben: HTTPS in submodule.<name>.url (insteadOf greift
# auf dem Runner nicht) und leeres extraheader (vitalos-Token ergibt 404
# auf den öffentlichen *-dev-Repos). Nicht rekursiv — backend bleibt außen.
while read -r key path; do
  name="${key#submodule.}"
  name="${name%.path}"
  url="$(git config -f .gitmodules --get "submodule.${name}.url")"
  git config "submodule.${name}.url" "$(submodule_https_url "$url")"
  if [ ! -e "${path}/.git" ]; then
    git -c http.https://github.com/.extraheader= submodule update --init -- "$path"
  fi
done < <(git config -f .gitmodules --get-regexp '^submodule\..*\.path$')

# training/6pack ist ein Gitlink in src/apps/plan. Ohne den Checkout fehlt
# dessen package.json, und dieser Lauf streicht den Importer aus dem Lockfile.
bash .github/scripts/init-nested-sixpack.sh

if ! pnpm install --lockfile-only --no-frozen-lockfile; then
  pin_issue_upsert "pnpm-lock.yaml ließ sich nach dem Pin-Bump nicht schreiben (Branch ${branch})."
  exit 1
fi
git add -- pnpm-lock.yaml || true
if ! pnpm install --frozen-lockfile; then
  pin_issue_upsert "pnpm install --frozen-lockfile ist nach dem Pin-Bump rot (Branch ${branch})."
  exit 1
fi

if git diff --cached --quiet; then
  echo "Index leer nach Lockfile-Lauf. Kein PR."
  exit 0
fi
git -c core.hooksPath=/dev/null commit -m "chore(submodules): Shell-Pins ${date_vienna}"

git push origin "HEAD:refs/heads/${branch}"

body=$(cat <<EOF
Automatisch von Auto Shell Pins (vitalos-org-bot).

## Pins

| Modul | vorher | nachher | CI |
| --- | --- | --- | --- |
${rows}
Lockfile: \`pnpm install --lockfile-only --no-frozen-lockfile\`, danach \`pnpm install --frozen-lockfile\`.
${off_notes:+
## Nicht auf dem konfigurierten Quellbranch

Diese Pins waren keine Vorfahren ihres konfigurierten Quellbranches. Der Pin folgt dem veröffentlichten Branch. Die Commits bleiben in den Dev-Repos.

${off_notes}
}
## Merge

Reiner Pin-Bump. \`classify-merge\` stuft das als Klasse A ein (kein \`peer-ok\`) und squash-mergt, sobald alle Checks außer \`open-pr\`/\`classify-merge\` grün sind. Danach läuft Deploy VitalOS Shell auf \`master\`.

Absicherung: Diff nur Mini-App-Gitlinks und \`pnpm-lock.yaml\`, beide Seiten bleiben Submodules unter \`nimmsel23/\` oder \`Vital-OS/\`, Autor ist vitalos-org-bot oder der Branch heißt \`codex/shell-pins-*\`.
EOF
)

existing="$(gh pr list -R "$REPO" --head "$branch" --state open --json number -q '.[0].number // empty')"
if [ -n "$existing" ]; then
  gh pr edit "$existing" -R "$REPO" --title "chore(submodules): Shell-Pins ${date_vienna}" --body "$body" >/dev/null
  echo "PR #${existing} aktualisiert."
  exit 0
fi
# Der Push auf codex/** lässt den Org-Bot denselben PR anlegen. Kurz warten, dann nachziehen.
sleep 15
existing="$(gh pr list -R "$REPO" --head "$branch" --state open --json number -q '.[0].number // empty')"
if [ -n "$existing" ]; then
  gh pr edit "$existing" -R "$REPO" --title "chore(submodules): Shell-Pins ${date_vienna}" --body "$body" >/dev/null
  gh pr ready "$existing" -R "$REPO" >/dev/null 2>&1 || true
  echo "PR #${existing} vom Org-Bot übernommen."
  exit 0
fi
if ! gh pr create -R "$REPO" --head "$branch" --base master \
  --title "chore(submodules): Shell-Pins ${date_vienna}" \
  --body "$body"; then
  existing="$(gh pr list -R "$REPO" --head "$branch" --state open --json number -q '.[0].number // empty')"
  [ -n "$existing" ] || exit 1
  gh pr edit "$existing" -R "$REPO" --title "chore(submodules): Shell-Pins ${date_vienna}" --body "$body" >/dev/null
  echo "PR #${existing} nachgezogen."
fi
