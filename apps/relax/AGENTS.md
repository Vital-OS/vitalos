# AGENTS.md — Relax

**Simplicity (Owner 2026-11-11):** So simpel wie möglich. Ausnahme nur `vitalos/prod`. CI-Spine: Check auf PR und `master` → Org-Bot mergt grün → Deploy (vos#187).

<!-- release-weg:start -->
## Release-Weg und Branches (Relax)

Stand 2026-11-30. Entscheid: `org/DECISIONS/2026-11-30-trunk-based-dev-repos.md` in vos (PR nimmsel23/vos#187).

**`master` ist der einzige Hauptbranch** (+ Shell-Pin auf `origin/master`)

| Branch | Rolle | Lokal |
|---|---|---|
| `master` | **Standalone-Prod** (eigene Hosting-Site, siehe `firebase.json`/`.firebaserc`). PRs gehen direkt hierher. Check läuft auf dem PR und auf jedem Push. Live-Deploy nur per CI (`Live Deploy (Relax master)`) | Agenten arbeiten auf `codex/`, `vibe/`, `claude/`, `research/`, `orch/` |
| `dev` | liegt noch remote, wird nicht benutzt. Nicht löschen, nicht neu anlegen | nein |
| `vitalos` | **Legacy** (darf remote noch existieren) — kein Pin-Ziel mehr | nicht für Shell nutzen |

- Agenten öffnen PRs gegen `master`. Der Org-Bot mergt, sobald `check` grün ist. Kein Promote `dev` → `master`.
- `automerge.yml` und `automerge-pr.yml` liegen unter `.github/workflows.disabled/`. Dependabot zielt auf den Default-Branch `master`.
- Preview: ein Kanal je PR. Kein fester Kanal `dev`.
- Shell: `vos-release` / `vos-ship` pinnt `origin/master` (detached im `*-app`) und bumpt den Meta-Pointer → `deploy-shell.yml`. Vorher `vos-overview`.
- `.gitmodules` im Meta-Repo: `branch = master`. Kein Auto-Vorspulen eines App-Branches `vitalos` mehr.
- Parallel-Branches/Worktrees nur mit Owner-Ausnahme.
- Default-Branch des Repos ist `master`; die Workflows auf `master` bestimmen das Live-Verhalten.
<!-- release-weg:end -->

## Vite 8 / Rolldown

`vite.config.js` enthält `fixRolldownPreloadMarker`. Rolldown hängt sonst an
`__VITE_PRELOAD__` einen Hash; Vite ersetzt nur die Marke und lässt `[]<hash>`
im Bundle (SyntaxError → Blackscreen, wie bei `vos-6pack.web.app`). Plugin nicht
entfernen — Relax nutzt `React.lazy` und hat Capacitor-Deps für Native.
