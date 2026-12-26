#!/usr/bin/env bash
# Jeder Gitlink muss auf dem in .gitmodules vorgesehenen Quellbranch liegen.
# ahead/diverged ist der Zustand von ce2bd836 (6pack-app auf einem
# vitalos-Zweig) und bricht hier mit einer eigenen Meldung ab.
#
# Auf pull_request zählen nur Gitlinks, die der PR gegenüber seiner Base
# ändert (git diff base...head, Modus 160000). Ein PR ohne solche Änderung
# erbt den Pin-Zustand von master und darf daran nicht scheitern.
# push, schedule, workflow_dispatch und ein lokaler Lauf prüfen alle Pins.
set -euo pipefail

pin_relation_on_master() {
  case "$1" in
    identical|behind) return 0 ;;
    *) return 1 ;;
  esac
}

# Alles außer pull_request prüft jeden Pin. Leer (lokaler Lauf) zählt dazu.
event_checks_all_pins() {
  [[ "${1:-}" != "pull_request" ]]
}

# Pfade, deren Gitlink im Drei-Punkt-Diff von base nach head anders ist.
# Feld 1 ist ":alter-Modus neuer-Modus <shas> Status". Ein neuer Gitlink
# beginnt mit ":000000 160000", ein geänderter oder gelöschter mit ":160000".
# Eine Zeile pro Pfad; Umbenennungen liefern den Zielpfad.
gitlinks_changed_since_merge_base() {
  local base="$1" head="$2"
  git -c color.ui=never diff --raw "${base}...${head}" | awk -F '\t' '
    $1 ~ /^:160000 / || $1 ~ /^:[0-7]+ 160000 / { print $NF }
  '
}

# SHA des Gitlinks path an rev, sonst Exit 1 (gelöscht oder kein Gitlink).
gitlink_sha_at() {
  local rev="$1" path="$2" line mode
  line="$(git ls-tree "$rev" -- "$path")"
  mode="${line%% *}"
  [[ "$mode" == "160000" ]] || return 1
  git rev-parse "${rev}:${path}"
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
  expect_eq() {
    local want="$1" desc="$2" got
    shift 2
    got="$("$@")"
    if [ "$got" = "$want" ]; then
      echo "ok  $desc"
    else
      echo "FAIL $desc"
      echo "  got:  $(printf '%q' "$got")"
      echo "  want: $(printf '%q' "$want")"
      fail=1
    fi
  }
  expect 0 "identical" pin_relation_on_master identical
  expect 0 "behind" pin_relation_on_master behind
  expect 1 "ahead" pin_relation_on_master ahead
  expect 1 "diverged" pin_relation_on_master diverged
  expect 1 "leer" pin_relation_on_master ""
  expect 1 "pull_request nur Diff" event_checks_all_pins pull_request
  expect 0 "push vollständig" event_checks_all_pins push
  expect 0 "schedule vollständig" event_checks_all_pins schedule
  expect 0 "workflow_dispatch vollständig" event_checks_all_pins workflow_dispatch
  expect 0 "lokaler Lauf vollständig" event_checks_all_pins ""

  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  git -C "$tmp" init -q -b master
  git -C "$tmp" config user.email "pin-guard@example.com"
  git -C "$tmp" config user.name "pin-guard"
  git -C "$tmp" commit -q --allow-empty -m root
  sha_a="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" commit -q --allow-empty -m other
  sha_b="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B master "$sha_a"
  git -C "$tmp" update-index --add --cacheinfo "160000,${sha_a},src/apps/fitness"
  git -C "$tmp" update-index --add --cacheinfo "160000,${sha_a},src/apps/fuel"
  git -C "$tmp" commit -q -m pins
  base="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B pr-file
  echo x > "$tmp/readme.txt"
  git -C "$tmp" add readme.txt
  git -C "$tmp" commit -q -m file
  file_head="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B pr-pin "$base"
  git -C "$tmp" update-index --cacheinfo "160000,${sha_b},src/apps/fitness"
  git -C "$tmp" commit -q -m pin
  pin_head="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B pr-both "$base"
  git -C "$tmp" update-index --cacheinfo "160000,${sha_b},src/apps/fitness"
  git -C "$tmp" update-index --cacheinfo "160000,${sha_b},src/apps/fuel"
  git -C "$tmp" commit -q -m both
  both_head="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B pr-del "$base"
  git -C "$tmp" update-index --force-remove src/apps/fitness
  git -C "$tmp" commit -q -m del
  del_head="$(git -C "$tmp" rev-parse HEAD)"
  git -C "$tmp" checkout -q -B pr-add "$base"
  git -C "$tmp" update-index --add --cacheinfo "160000,${sha_b},src/apps/plan"
  git -C "$tmp" commit -q -m add
  add_head="$(git -C "$tmp" rev-parse HEAD)"

  sorted_changed() {
    gitlinks_changed_since_merge_base "$1" "$2" | sort
  }
  pushd "$tmp" >/dev/null
  expect_eq "" "Datei ohne Gitlink" \
    gitlinks_changed_since_merge_base "$base" "$file_head"
  expect_eq "src/apps/fitness" "nur fitness-Gitlink" \
    gitlinks_changed_since_merge_base "$base" "$pin_head"
  expect_eq $'src/apps/fitness\nsrc/apps/fuel' "beide Gitlinks" \
    sorted_changed "$base" "$both_head"
  expect_eq "src/apps/fitness" "gelöschter Gitlink bleibt im Diff" \
    gitlinks_changed_since_merge_base "$base" "$del_head"
  expect_eq "src/apps/plan" "neuer Gitlink (Modus 000000 -> 160000)" \
    gitlinks_changed_since_merge_base "$base" "$add_head"
  expect_eq "$sha_b" "SHA des neuen Gitlinks" gitlink_sha_at "$add_head" src/apps/plan
  expect_eq "$sha_b" "neuer fitness-Pin" gitlink_sha_at "$pin_head" src/apps/fitness
  expect_eq "$sha_a" "fuel unverändert" gitlink_sha_at "$pin_head" src/apps/fuel
  expect 1 "gelöschter Pfad ist kein Gitlink" gitlink_sha_at "$del_head" src/apps/fitness
  popd >/dev/null
  exit "$fail"
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
cd "$ROOT"

event="${PIN_CHECK_EVENT:-${GITHUB_EVENT_NAME:-}}"
rev="HEAD"
fail=0
checked=0

path_in_list() {
  local path="$1" list="$2"
  [[ -n "$list" ]] || return 1
  printf '%s\n' "$list" | grep -Fxq -- "$path"
}

changed=""
if ! event_checks_all_pins "$event"; then
  base="${PIN_CHECK_BASE:-}"
  head="${PIN_CHECK_HEAD:-}"
  if [[ -z "$base" || -z "$head" ]]; then
    echo "::error title=Pin-Guard ohne Base/Head::pull_request braucht PIN_CHECK_BASE und PIN_CHECK_HEAD (git diff base...head)."
    exit 1
  fi
  ensure_commit() {
    local sha="$1"
    git cat-file -e "${sha}^{commit}" 2>/dev/null && return 0
    git fetch --no-tags origin "$sha"
    git cat-file -e "${sha}^{commit}"
  }
  if ! ensure_commit "$base" || ! ensure_commit "$head"; then
    if [[ "${GITHUB_REF:-}" == refs/pull/*/merge ]]; then
      n="${GITHUB_REF#refs/pull/}"
      n="${n%/merge}"
      git fetch --no-tags origin "pull/${n}/head"
    fi
    ensure_commit "$base"
    ensure_commit "$head"
  fi
  rev="$head"
  changed="$(gitlinks_changed_since_merge_base "$base" "$head")"
fi

# GitHub compare rendert den ganzen Diff. Nach dem 6pack-Gitlink in plan-dev
# antwortet das mit HTTP 422 ("taking too long"). Abstammung braucht den Diff nicht.
relation_via_git() {
  local repo="$1" base="$2" head="$3" tmp
  tmp="$(mktemp -d)"
  git -C "$tmp" init -q
  git -C "$tmp" remote add origin "https://github.com/${repo}.git"
  git -C "$tmp" fetch --filter=blob:none --no-tags origin "$base"
  git -C "$tmp" cat-file -e "${head}^{commit}" 2>/dev/null || git -C "$tmp" fetch --filter=blob:none --no-tags origin "$head"
  if git -C "$tmp" merge-base --is-ancestor "$head" "$base"; then
    if [ "$head" = "$base" ]; then printf 'identical'; else printf 'behind'; fi
  elif git -C "$tmp" merge-base --is-ancestor "$base" "$head"; then
    printf 'ahead'
  else
    printf 'diverged'
  fi
  rm -rf "$tmp"
}

compare_status() {
  local repo="$1" base="$2" head="$3" err relation
  err="$(mktemp)"
  if relation="$(gh api "repos/${repo}/compare/${base}...${head}" -q .status 2>"$err")"; then
    rm -f "$err"
    printf '%s' "$relation"
    return 0
  fi
  if grep -Eq 'taking too long|HTTP 422' "$err"; then
    echo "compare ${repo} zu groß, Ancestry per git" >&2
    rm -f "$err"
    relation_via_git "$repo" "$base" "$head"
    return 0
  fi
  cat "$err" >&2
  rm -f "$err"
  return 1
}

while read -r key path; do
  if ! event_checks_all_pins "$event"; then
    path_in_list "$path" "$changed" || continue
  fi
  if ! current="$(gitlink_sha_at "$rev" "$path")"; then
    echo "ok  ${path} ist im geprüften Stand kein Gitlink mehr"
    checked=1
    continue
  fi
  checked=1
  name="${key#submodule.}"
  name="${name%.path}"
  url="$(git config -f .gitmodules --get "submodule.${name}.url")"
  repo="${url#*github.com:}"
  repo="${repo#https://github.com/}"
  repo="${repo%.git}"
  target="$(git config -f .gitmodules --get "submodule.${name}.branch" || printf '%s' master)"
  source_head="$(gh api "repos/${repo}/commits/${target}" -q .sha)"
  relation="$(compare_status "$repo" "$source_head" "$current")"
  short_cur="${current:0:12}"
  short_head="${source_head:0:12}"
  if pin_relation_on_master "$relation"; then
    echo "ok  ${path} ${short_cur} ist ${relation} von ${repo}/${target}@${short_head}"
  else
    echo "::error title=Pin liegt nicht auf Quellbranch::${path} (${repo}) ist '${relation}' gegenüber ${target} ${short_head}."
    fail=1
  fi
done < <(git config -f .gitmodules --get-regexp '^submodule\..*\.path$')

if ! event_checks_all_pins "$event" && [[ "$checked" -eq 0 ]]; then
  echo "ok  Pull Request ändert keinen Gitlink; Pins auf master werden nicht geprüft."
fi

exit "$fail"
