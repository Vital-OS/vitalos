# Deployment — private PWA und gemeinsamer Produktquellstand

## Quellenkonsolidierung 2026-12-04

Die Shell und das Produkt verwenden fünf App-Gitlinks: Fitness, Fuel, Journal,
Relax und Plan. Plan enthält Training, 6Pack und Skills; Fitness enthält Learn;
Journal enthält Habits. Alte lokale `learn-app`-/`6pack-app`-/`skills-app`-Checkouts
bleiben erhalten, werden aber weder installiert noch gebaut. Standalone-URLs
bleiben unverändert. Details: [REPO-CONSOLIDATION.md](REPO-CONSOLIDATION.md).
`vos-release`/`vos-ship`/`vos-release-pr` akzeptieren die alten Modulnamen weiter:
`skills` und `6pack` führen zu Plan, `learn` zu Fitness, `habits` zu Journal.
CI-Builds lesen bei jedem Lauf die aktuellen `master`-Heads der fünf App-Repos
über `.github/scripts/update-apps-master.sh`; der verschachtelte Plan/6Pack-
Gitlink wird ebenso aktualisiert. Gespeicherte Parent-Gitlinks bleiben
Git-Snapshots für normale Checkouts, steuern aber den CI-Build nicht.
`check-shared-layout` vergleicht Checkout und Parent-Snapshot nur ohne
`VITALOS_CI_APP_MASTER_HEADS=1`. Die Produkt-Workflows setzen die Variable nach
dem Master-Fetch; Gitlink-Drift zählt dann nicht als lokale Änderung,
Dateiänderungen in den Apps bleiben ein Fehler. pnpm
gleicht das Lockfile während des Builds gegen die aktuellen App-Manifeste ab.

Die private Shell im Root und das Store-Produkt unter `prod/` verwenden dieselben
App-Gitlinks. App-Releases laufen `dev → master`; bei jedem VitalOS-Build holt
die CI den aktuellen `master` der App-Repos. Gitlink-Snapshots bleiben Metadaten.
Store-Paketierung und Produkt-Firebase sind damit nicht veröffentlicht.

| Aufgabe | Zuständigkeit |
| --- | --- |
| App-Quelländerung | zuständiges `~/dev/*-dev`, dann App-Release/Integration |
| gemeinsamen App-Stand übernehmen | Parent-Gitlink und Root-Lockfile zusammen committen |
| private Shell veröffentlichen | autorisierter privater Release-Weg / Root-CI (`deploy-shell.yml` → `fitness-aos`) |
| Produkt-Web/Native bauen | Root `product:*`; [Befehle](UNIFIED-PRODUCT.md) |
| Produkt-CI prüfen | `product-check.yml` (Push/`workflow_dispatch`); lokal `pnpm run product:check` |
| Produkt-Hosting veröffentlichen | nur Owner: `deploy-product-hosting.yml` (`workflow_dispatch`) → `vitalos-prod`; Secret `FIREBASE_SERVICE_ACCOUNT_VITALOS_PROD` — **kein** privates `FIREBASE_SERVICE_ACCOUNT` |
| Produkt-Firebase Rules/Functions | [Produkt-Runbook](../prod/docs/FIREBASE.md); eigene Owner-Aufträge |
| `deleteOwnAccount` veröffentlichen | nur manuell: `deploy-delete-own-account.yml` (`workflow_dispatch`, `dry_run` standardmäßig true) → nur `functions:vitalos:deleteOwnAccount` auf `vitalos-prod`; Secret `FIREBASE_SERVICE_ACCOUNT_VITALOS_PROD` |
| APK/AAB, Signing, Store | [Store-Plan](../prod/docs/STORE-PUBLISHING-PLAN.md) |
| GitHub Pages (`docs/` → `nimmsel23.github.io/vitalos`) | kein Firebase; Bestand/Empfehlung im [Produkt-Runbook § GitHub Pages](../prod/docs/FIREBASE.md#github-pages-meta-repo-kein-firebase-hosting) — Owner-Gate behalten/deaktivieren |

Private und Produkt-Linie teilen App-Pins, nicht Firebase-Projekt oder Deploy-Secret.
CI-Secret-Namen: [FIREBASE.md § CI Secrets](../prod/docs/FIREBASE.md#ci-secrets-nur-namen-und-deploy-trennung).

`master` ist Default und private Produktion (Shell-CI). Der frühere Umbau-Strang `dev-product` ist nach master gemergt und entfernt. Parallel-Branches/Worktrees nur auf ausdrückliche Owner-Ausnahme — Git-Historie reicht.
Ein älterer lokaler `dev`-Strang und weitere Worktrees sind gesondert zu
erhalten. Keine pauschalen Branch-Wechsel oder Resets aus alten Anleitungen.
Die Release-Helfer werden parallel weiterentwickelt; ihr tatsächlich
ausgecheckter Code und der konkrete Auftrag bestimmen ihr Verhalten.

## Historische private Release-Dokumentation

Der folgende Bestand ist datierte private Betriebs-/Fehlerhistorie. Aussagen
zu `~/*-dev`, festen lokalen Branches, früherer CI, Tests oder Werkzeugständen
nicht ungeprüft auf den aktuellen Produktauftrag übertragen. Dev-Quellen liegen
heute unter `~/dev/*-dev`. App-Workflows können unterschiedliche Buildlayouts
haben; insbesondere der Fitness-Standalone-Deploy nutzt Nachbar-Checkouts.

---

# Deployment — Branch-Modell und Release-Weg

Stand: 2026-10-30. Löst die Beschreibung in `CLAUDE.md` („Deploy-Flow Gesamtbild“, „Der EINZIGE aktive Deploy-Pfad
ist die CI im Meta-Repo“) für die App-Repos ab; die Shell bleibt beim Meta-Repo. Historie und Befund des
PR-Umbaus: `CI-DEPLOY-PR-FLOW.md`.

## Release-Weg: dev → master, CI holt App-master

```
dev ──(Auto-Promote / vos-release-pr)──▶ master ──▶ Standalone-Live
                                             └──▶ VitalOS-Build-CI holt aktuellen HEAD
```

| Branch | Rolle | Lokal? | Deploy |
|---|---|---|---|
| `dev` | Edits und Previews | ja (`~/dev/<modul>-dev`, fest auf `dev`) | Push → Preview-Channel `dev` (24 h), PR → PR-Channel; `Check (<App>)` auf PRs |
| `master` | **Standalone-Prod** und **VitalOS-Build-Quelle** | nein, lokal nicht nötig | Push → `Live Deploy (<App> master)`; VitalOS-CI holt aktuellen HEAD |
| `vitalos` | **Legacy** (existiert ggf. noch remote) | nicht mehr Pin-Ziel | nicht mehr mergen/pushen für Shell; `.gitmodules` hat `branch = master` |

`master` ist der Default-Branch aller neun Repos (journal, fuel, habits, learn, relax, plan, 6pack, skills, fitness).

Die Shell (`vitalos.web.app`) löst ihre App-Gitlinks während des Builds auf
Remote-`master` auf. Der Auto-Shell-Pin-Workflow pflegt Parent-Snapshots separat;
der Snapshot-Bump ist für den Build nicht erforderlich.

## 1. dev → master (Standalone-Prod)

```bash
vos-release-pr <modul>            # PR dev -> master öffnen (oder vorhandenen zeigen)
vos-release-pr <modul> --status   # Checks und Mergebarkeit
```

Module: `fitness fuel habits journal learn relax plan 6pack skills`. Voraussetzung: `dev` ist gepusht und
konfliktfrei gegen `origin/master`.

Ablauf in der CI (je Repo, `.github/workflows/`):

1. `check.yml` — `Check (<App>)`: Build (und Tests, soweit vorhanden) ohne Deploy, ohne Firebase-Secrets.
2. `preview-dev.yml` — Preview-Channel mit PR-Kommentar.
3. `automerge.yml` — nach grünem Check mergt der Workflow den Release-PR `dev → master` mit **Merge-Commit**
   (kein Squash, sonst läuft `dev` von `master` weg). Ein Merge mit `GITHUB_TOKEN` löst keinen Push-Trigger aus,
   deshalb startet der Workflow danach `deploy-master.yml` per `workflow_dispatch` (6pack: `deploy.yml`).
   Rot bleibt liegen. Der Workflow läuft als `workflow_run` und wirkt nur, wenn er im Default-Branch liegt.
4. `deploy-master.yml` — `Live Deploy (<App> master)`: checkt das Meta-Repo `vitalos` (Ref `master`) mit
   Submodulen aus (liefert die Nachbar-Repos für die Cross-Repo-Aliase), setzt `<x>-app` auf `$GITHUB_SHA`,
   installiert mit `pnpm install --no-frozen-lockfile` (Standalone-Prod darf dem Lockfile des Meta-Repos
   vorauslaufen), baut und deployt dieselben Hosting-Targets wie früher der Meta-Workflow.

Ein direkter Push auf `master` deployt ebenfalls (`push: branches: [master]`) — gedacht für Hotfixes, normal ist der PR.

Produktions-Sites (Projekt `fitness-aos`): journal-Kanon **`vos-journal`** (Target `v2`, inkl. `/mini/*`);
Legacy-Targets `journal`/`door`/`voice`/`game`/`tent`/`habits` = **301-Aliase**
(`journal-vos`, `vos-door`, `vos-voice`, `vos-game`, `vos-tent`, `habit-vos` → vos-journal). fuel → `fuel-vos`;
fitness → `fitness-aos` (+ Training/Atlas); plan → `vos-plan`; 6pack → `vos-6pack`; skills → `vos-skills`;
learn/relax je eigene Site. `fuel-os.web.app` hat weiterhin einen eigenen Standalone-Weg.
Details: `docs/HOSTING-TARGETS.md`, `portal/hosting-targets.json`.

## 2. Shell-Promotion (Gitlink-Snapshot)

```bash
vos-release [modul ...]       # oder --all; --dry-run; --yes
vos-ship <modul>              # Live-Deploy abwarten + vos-release in einem Lauf
vos-overview                  # vorher: Klone, Sync, Pointer (nur lesen)
```

Pro Modul:

1. Preflight: `origin/master` im Modul-Repo erreichbar.
2. `vos-release` kann den Gitlink-Snapshot unter `apps/<modul>` auf `origin/master`
   setzen. Das ist Metadatenpflege und kein notwendiger Build-Schritt.
3. Shell- und Produkt-CI lösen die App-Gitlinks beim Build selbst mit
   `.github/scripts/update-apps-master.sh` auf `master` auf; Plan/6Pack wird
   ebenfalls aufgelöst. pnpm aktualisiert den Lockfile-Abgleich im Build.

Das Meta-Repo deployt nur noch: Shell (`deploy-shell.yml`), Firestore-Rules (manuell), Push-Functions,
`vos-fitness`. Die früheren App-Deploys (`deploy-fitness/fuel/habits/journal/learn/relax/plan/skills.yml`) liegen in
`.github/workflows.disabled/` und werden nicht mehr ausgeführt.

## Fitness, Plan, 6Pack, Skills

`fitness-dev` trägt Plan, 6Pack und Skills **nicht mehr als Gitlinks**. Der Fitness-Build (und Shell, Habits, Learn,
vos-fitness) löst sie über die Nachbar-Checkouts auf: `../src/apps/plan` | `../plan-dev`, `../6pack-app` | `../6pack-dev`,
`../skills-app` | `../skills-dev` (Resolver `vite-miniapp-submodules.mjs`; CSS-Importe über die Aliase
`@vos-6pack/…` und `@vos-skills/…`; Tailwind-Quellen und `build:plan-data` ebenso). Die drei sind normale Module
wie die anderen. Alte verschachtelte Checkouts: `~/.bak-nest-submodules/`.

## Regeln

- Der Pin unter `apps/<modul>` ist der veröffentlichte `master` des App-Repos. `~/dev/<modul>-dev` ist die Arbeitskopie; lokale Commits dort werden erst Pin, wenn sie auf diesem `master` sind.
- Agent-/Feature-Branches als Worktree nur mit Owner-Ausnahme (sonst auf `dev`/`master` bleiben).
- Vor jedem Release `vos-overview`. Beim Shell-Release gehen alle lokal unpushed Commits im Meta-Repo mit raus.
- Firestore-Rules nur aus `~/vitalos` (`deploy-firestore-rules.yml` oder lokal), nie aus einem App-Repo.
- Fuel-Mini-Apps (`vos-fuel-*`) laufen nie per CI, nur manuell.

## pnpm-Workspace

Ein Workspace, `~/vitalos`. `prod` ist darin ein Paket neben der privaten Shell, keine zweite Installation und nicht das Gegenstück zu `~/dev`.

| Ort | Rolle | Lock |
|---|---|---|
| `~/vitalos` | Shell, `prod`, App-Pins unter `apps/` | Root `pnpm-lock.yaml` |
| `~/dev/<modul>-dev` | Arbeitskopie und Standalone-CI dieser einen App | eigenes Lockfile |

Mitglieder stehen in `pnpm-workspace.yaml`: `.`, `prod`, `src/apps/fitness`, `src/apps/fuel`, `src/apps/journal`, `src/apps/plan`, `src/apps/plan/training/6pack`, `src/apps/relax`, `packages/cross-app-aliases`. `~/dev` gehört nicht in diese Liste.

Alle fünf `apps/*`-Pfade sind Gitlinks. Normale Checkouts materialisieren den
gespeicherten Snapshot; Build-CI überschreibt ihn auf den aktuellen Remote-
`master`-HEAD. `~/dev/<modul>-dev` bleibt die Arbeitskopie. Der CI-Lockfile-
Abgleich wird gegen die gerade geholten App-Manifeste aktualisiert und nicht
zurück in den Parent committet.

Install:

| Pfad | Inhalt |
|---|---|
| `vitalos/node_modules/.pnpm` | der eine Paketbaum des Meta-Locks |
| `apps/*/node_modules`, `prod/node_modules` | Symlinks in diesen Baum |
| `~/dev/<modul>-dev/node_modules/.pnpm` | zweiter Install, weil die Arbeitskopie ein eigenes Lock hat |
| `~/.local/share/pnpm/store` | Download-Cache |

Node sucht Pakete vom Quellfile aus nach oben durch `node_modules`. Deshalb bleibt `.pnpm` beim Checkout. Checkouts und `.pnpm` liegen nicht unter `~/.local`.

Nach einer Dependency-Änderung im App-Repo: dort committen und auf `master`
veröffentlichen. Der nächste Build holt diesen Stand und löst den Workspace-
Lockfile-Abgleich selbst.

## Fehlerbilder

- **Alle Deploys rot im Schritt „Install“:** `ERR_PNPM_OUTDATED_LOCKFILE` — `pnpm-lock.yaml` im Meta-Repo passt nicht
  zu einer `package.json` eines Moduls (2026-10-29: `pino` in `src/apps/fuel`). Der Lockfile-Check in `vos-release`
  committet das Lockfile jetzt mit; manuell: `pnpm install --no-frozen-lockfile`, committen, pushen. Meta-Workflows
  haben keinen Pfadfilter auf das Lockfile — nach dem Fix den Shell-Push abwarten bzw. betroffene Workflows per
  `gh workflow run` starten.
- **Standalone-Live-Deploy rot, `ERR_PNPM_OUTDATED_LOCKFILE`, direkt nach einem Release mit Dependency-Änderungen:** erwartet
  (Reihenfolge, siehe „Stand 2026-11-01"). `vos-ship` zieht den Root-Lockfile nach und startet den Run neu; manuell:
  `pnpm install --lockfile-only --no-frozen-lockfile` in `~/vitalos`, nur `pnpm-lock.yaml` committen, `vos-release`
  wiederholen, dann `gh workflow run "Live Deploy (<App> master)" -R nimmsel23/<repo> --ref master`.
- **`Deploy VitalOS Shell` rot mit `Could not resolve "../../<app>/…" from "src/shell/…"`:** Ein Modul hat eine von der Shell
  importierte Datei entfernt oder verschoben. Shell-Import anpassen (Beispiel 2026-11-01 oben). Prüfen, bevor man pusht:
  alle `../../<x>-app/…`-Importe unter `src/` und `vos-fitness/` müssen am neuen Pointer existieren.
- **Fitness-Dependabot scheitert beim Skills-Checkout:** `fitness-dev` braucht `SKILLS_DEPLOY_KEY` als Dependabot-Secret; der passende öffentliche Schlüssel muss in `skills-dev` als read-only Deploy Key hinterlegt sein. `Permission denied (publickey)` bedeutet meist, dass beide Schlüssel nicht zusammenpassen.
- **Firebase-Preview für Dependabot:** Der Preview-Deploy benötigt einen Firebase-Service-Account. Diesen nicht als Dependabot-Secret freigeben; Fitness-PR [#15](https://github.com/nimmsel23/fitness-dev/pull/15) überspringt den Preview-Deploy für Dependabot, während der separate Check Lint und Build ausführt. Bis PR #15 gemergt ist, ist diese Ausnahme noch nicht aktiv.
- **Habits-/Learn-Build findet `views/SixPack/workoutDoc.js` nicht:** Der Resolver `miniAppSubmodulePlugin` fehlt oder
  zeigt auf einen Quellbaum ohne Nachbar-Checkout. Habits bindet ihn zusätzlich für `~/vitalos/src/apps/fitness` ein.
- **Logs:** `gh run list -R nimmsel23/<repo>`, `gh run view <id> --log-failed`; Stand der Live-Sites am
  `Last-Modified` von `https://<site>.web.app/sw.js` (Build-Stempel `vos-<app>-v<build>`).

## Changelog / Release-Dialog

Die Release-Notizen („Was ist neu“) kommen aus `vos-release-info.mjs` (SSOT `packages/mini-app-shell`, in den Repos als
`scripts/vos-changelog/` bzw. `scripts/mini-app-shell/` vendored: `node ~/vitalos/packages/mini-app-shell/cli.mjs
vendor-changelog <ordner>`, Drift prüfen mit `--check`). Es zählen nur Commits, die Dateien unter `src/views`
(bzw. `src/client/views`) ändern. **Nicht** in den Changelog gelangen: Merge-Commits, Commits mit den Präfixen
`docs`, `chore`, `ci`, `build`, `test`, `refactor` sowie `fix|feat|perf|style` mit Scope `deps`, `ci`, `build`,
`release`, `tooling`, `tests` — und damit alle reinen Doku-/Markdown-Änderungen (Stand 2026-10-29, in allen neun Repos
neu vendored; vorher hatten die Kopien den Filter nicht).

## Stand 2026-11-01 — `vos-ship`, Lockfile, Standalone-Zielbild, Shell-Kopplung

**Ein Befehl:** `vos-ship <modul>` (Kurzaufruf `fitness-ship`) macht `dev` → `master` (PR) → `vitalos` in einem
Lauf: Preflight → PR → CI-Checks → Auto-Merge → Live-Deploy → `vos-release <modul>` → Nachlauf. `--functions` hängt
für `journal` oder `fitness` den app-isolierten Push-Functions-Deploy samt Run-Warten an. `bin/gh-run-check` wartet
auf einen Actions-Run per ID/URL oder sucht den letzten Run eines Workflows und meldet Abschluss sowie fehlgeschlagene
Schritte kompakt. Beispiel: `vos-ship journal --functions --yes` veröffentlicht zusätzlich die Journal-Push-Function.
`--dry-run` ändert nichts,
`--yes` nur nach ausdrücklicher Freigabe. Bisher nur mit `fitness --dry-run` gegen die echte Umgebung gelaufen; die
Wartepunkte (Schritte 2–5, 7), Lockfile-Wiederholung und Functions-End-to-End-Strecke wurden nicht in einem kompletten
`vos-ship`-Lauf durchlaufen. `gh-run-check` wurde gegen einen echten fehlgeschlagenen Functions-Run geprüft.
`vos-release-pr` brach bei mehr als 30 Commits mit Exit 141 ab (SIGPIPE durch `git log | head` unter `pipefail`) — behoben.
`vos-release` toleriert im `-app`-Worktree eine reine `link:`-Umschreibung in `pnpm-lock.yaml` (pnpm schreibt relative
`link:`-Pfade je nach Standort um); echte Lockfile-Änderungen blockieren weiter.

**Wann laufen die Meta-Workflows?**

- `deploy-shell.yml`: bei **jedem** Push auf `master`, ausgenommen reine Doku (`*.md`, `*.mdx`, `*.txt`, `**/AGENTS.md`,
  `**/docs/**`). Installiert mit `--frozen-lockfile` gegen die **gepinnten** Submodule. Ein Lockfile-Push mit neuen
  Dependencies, solange der Pointer noch auf das alte Modul zeigt, macht ihn rot → **Lockfile und Pointer gehören in einen
  Push** (so arbeitet `vos-release`).
- `deploy-vos-fitness.yml`: laut Daniel Altlast aus der Zeit vor den Master-Checkouts der Standalone-Apps. Läuft nur bei
  `vos-fitness/**`, dem `src/apps/fitness`-Pointer, `firebase.config.js` oder der Workflow-Datei. Noch nicht abgeschaltet.
- Die Standalone-Live-Deploys (`Live Deploy (<App> master)`) checken **heute noch dieses Meta-Repo** aus und installieren
  gegen den Root-Lockfile — der PR-Merge löst sie vor dem Lockfile-Sync aus. Folge: bei geänderten Dependencies ist der
  erste Run einmal rot (`vos-ship` startet ihn nach dem Sync neu).

**Zielbild (Entscheidung Daniel, 2026-11-01): Alle Standalone-Deploys laufen aus den `master`-Checkouts der eigenen Repos,
nicht mehr aus dem Meta-Repo.** Das Meta-Repo gehört der Shell. Umsetzung für Fitness: `fitness-dev/.github/workflows/
deploy-standalone.yml` (siehe `fitness-dev/docs/DEPLOY.md`, Abschnitt 4); Build-Test auf `dev` grün, **Umschaltung der
Live-Pipeline steht aus**. Voraussetzung für jedes Modul: Es muss auf `master` mit `pnpm install --frozen-lockfile`
standalone installierbar sein. Geprüft (frische Klone): `6pack-dev`, `skills-dev`, `learn-dev`, `relax-dev` ok;
`plan-dev` war defekt und ist auf `dev` behoben; `coach-dev` (Paket nicht im Lockfile, 19 Dateien mit Aliasen) und
`habits-dev` (14 Dateien) nutzen `@vos/cross-app-aliases` wirklich und brauchen eine eigene Entscheidung.

**`@vos/cross-app-aliases` in Standalone-Repos nicht (wieder) einführen:** ein relatives `link:`/`workspace:*` macht den
Lockfile abhängig vom Installationsort und lässt sich außerhalb dieses Workspaces nicht installieren. Entfernt aus
`fitness-dev` (nur `@relax`/`@learn` gebraucht) und `plan-dev` (nur `@learn`); beide lösen über `siblingDir()` in
`vite.config.js` auf.

**Shell-Kopplung:** Die Shell importiert alle Apps als Submodule auf ihrem `vitalos`-Branch (stabiler Stand nach `master`).
Shell-Code im Meta-Repo verweist mit Pfaden wie `../../src/apps/fitness/src/lib/…` in die Apps. Entfernt ein Modul eine dort
importierte Datei, bricht der Shell-Build erst nach dem Push — obwohl das Modul-Release grün ist. Vorfall 2026-11-01:
`fitness-dev` entfernte `src/lib/sixpackPush.js` (6Pack-Push gehört nur der 6Pack-App), `src/shell/SixPackApp.jsx`
importierte sie weiter → `Could not resolve …`, `Deploy VitalOS Shell` rot (Live-Shell blieb auf dem letzten grünen
Stand). Der Shell-Wrapper mountet seitdem `6pack-app/embed.jsx` (`SixPackEmbed`) und übergibt die Shell-Firebase-App
an `enableSixpackPush` (`6pack-app/push.js`, keine zweite `initializeApp`). Der Messaging-Service-Worker liegt unter
`/sixpack-messaging-sw.js` (Scope `/sixpack-push/`). `standaloneSync.js` bleibt der Standalone-Weg.

## Hook-Tipps

Die Pre-Push-Hooks (journal, fuel, habits, fitness, relax) zeigen beim Push von `dev` den Weg:
`vos-release-pr <modul>` (dev → master). Danach holt VitalOS-CI den App-`master`.
`<modul>-release` / `vos-release <modul>` pflegen nur den Gitlink-Snapshot.

## Branch-Schutz (seit 2026-10-29)

- **`master` der neun App-Repos:** Required Check `check` (Job-Name aus `check.yml`, Workflow „Check (<App>)"), Force-Push und
  Löschen gesperrt, keine Pflicht-Reviews, `enforce_admins` aus (Hotfix-Push durch den Owner bleibt möglich), **kein**
  „Branch muss aktuell sein" (`strict` aus) — `dev` liegt durch Merge-Commits immer etwas hinter `master`, mit `strict`
  käme der Auto-Merge nie durch. Kein „Linear history", der Auto-Merge nutzt Merge-Commits.
- **Meta-Repo `vitalos` `master`:** nur Force-Push und Löschen gesperrt (`vos-release` pusht den Pointer-Bump direkt).
- **Ohne Schutz:** `dev`. Der Legacy-Branch `vitalos` in App-Repos wird für die Shell nicht mehr beschrieben/gepusht.
- Getestet mit skills PR #5: Check grün → Auto-Merge → `Live Deploy (Skills master)` grün.
- Zurücknehmen: `gh api -X DELETE repos/nimmsel23/<repo>/branches/master/protection`.

## Noch offen

- ~~Branch-Schutz auf `master`~~ — gesetzt am 2026-10-29, siehe „Branch-Schutz".
- Weg PR → Auto-Merge → Deploy ist nur mit `skills-dev` durchgespielt (PR #1, 2026-10-29); die anderen Module sind
  gleich aufgebaut, aber ungetestet.
- `dev` kennt die `master`-Workflows teils noch nicht; sie kommen beim ersten Release-PR über den Merge.
- Lokale Pre-Push-Hooks einzelner Repos (z. B. `plan-dev`) auf Legacy-`vitalos`-Push prüfen/entschärfen.
- Stand der Offline-first-Umbauten: nicht im Browser getestet (siehe `~/OFFLINE-FIRST.md`).
- **Standalone-Deploys auf die eigenen Repos umstellen** (Zielbild oben): Fitness-Workflow ist vorbereitet, Umschaltung von
  `deploy-master.yml` auf `deploy-standalone.yml` steht aus; danach dieselbe Umstellung für die übrigen Module.
- **`coach-dev`, `habits-dev`:** `@vos/cross-app-aliases` wird wirklich genutzt (19 bzw. 14 Dateien) — Standalone-Install auf
  `master` klären (Paket im Lockfile / Aliase über `siblingDir()`).
- **`plan-dev`-Release:** Fix liegt auf `dev` (`8097ef5`), `master` fehlt noch; auf `dev` warten 13 Feature-Commits mit.
- **Option C:** vor dem Meta-`master`-Push prüfen, dass alle App-Importe der Shell am neuen Pointer existieren.
- **6Pack-Push in der Shell:** `SixPackEmbed` registriert Push auf der Shell-Firebase-App. Offen ist der Gerätetest
  (Token, Hintergrund, Auth-Reihenfolge), nicht mehr das fehlende Modul.
- **`deploy-vos-fitness.yml`** prüfen und ggf. abschalten (Altlast).
- `vos-ship` in einem echten Release (nicht nur `--dry-run`) erproben.

## Coach standalone (2026-11-01)

`vos-ship coach --yes` delegates to `~/dev/coach-dev/bin/coach-release`, dispatches the Coach-owned workflow for published `dev`, waits and verifies its live SHA. Coach is not a VitalOS app/submodule and does not require a Shell pointer bump. `--dry-run` is read-only. Source must be published before shipping; local uncommitted changes are excluded.

Rules stay central: Coach owns its `firestore.rules.part`. Run `node scripts/import-coach-rules.mjs [coach-checkout] [published-commit]`, then `node scripts/build-rules.mjs`; commit the imported fragment and composed rules. Plan/Skills/Journal fragments continue to be imported from their pinned sources. Deploy all rules via `deploy-firestore-rules.yml` in this repository. No per-app rules deployment and no Coach application build dependency.

## Update 2026-11-05 — Standalone-Live-Deploys laufen aus den eigenen master-Checkouts

Relax, Plan, Habits, Journal, Fuel und Skills deployen wie Fitness: `deploy-master.yml` checkt **nur das eigene
Repo** (`fetch-depth: 0`, damit der Changelog bei `workflow_dispatch` `git log <parent>..HEAD` lesen kann) und die
benötigten Nachbarn als `master`-Klone daneben, jeweils mit eigenem Lockfile (`--frozen-lockfile --ignore-scripts`),
baut und deployt im eigenen Ordner. Das Meta-Repo `vitalos` wird für Standalone-Deploys nicht mehr ausgecheckt;
Submodul-Pfade (`src/apps/fitness`, `src/apps/plan`, …) bleiben der Shell-Weg; Pin-Quelle ist `origin/master`.

| App | Nachbarn (master) | Besonderheit |
|---|---|---|
| Relax, Skills | – | Skills: `--ignore-workspace` |
| Plan | relax, learn, fitness | `publicHoistPattern: ['*']` in `pnpm-workspace.yaml` (preserveSymlinks) |
| Habits | fitness, fuel, relax, 6pack, plan, skills | eigenes Submodul `journal/` extra installieren; `build:kb-data` in fitness-dev |
| Journal | fitness, fuel, relax, habits, 6pack, plan | `build:kb-data` in fitness-dev |
| Fuel | fitness, habits, journal, relax, 6pack, plan | `build:kb-data`, Firebase-Config aus Secret |

Build-Test vor dem Merge: `git push origin dev:ci-test/<name>` (Nachbarn von `dev`, kein Deploy). Der frühere
Meta-Repo-Workflow liegt je Repo als `deploy-master.yml.bak-meta` daneben.

## Firebase Auth: Domain-Freigaben und gemeinsame Anmeldung (2026-12-01)

`authDomain` benennt den OAuth-Helfer, `authorizedDomains` erlaubt die tatsächlichen App-Origins. Eine gemeinsame `authDomain` ersetzt diese Freigaben nicht und teilt keinen Browser-Speicher zwischen verschiedenen Domains. Firebase Auth mit LOCAL-Persistenz teilt eine Sitzung auf demselben Origin und mit derselben Firebase-App-Identität; keine eigene Anmeldung im Offline-Service-Worker einführen.

Die bestehenden gemeinsamen Fuel-Adressen sind `https://vos-fuel.web.app/{log,supplements,micros,report}/`, Journal-Minis liegen unter `https://vos-journal.web.app/mini/`. Die Rollen in `vitalos-prod` können unter `https://vos-zentrale.web.app/{ceo,coo,cpo,cto}/` dieselbe Zentrale-Anmeldung verwenden. Separate Vercel-Origins brauchen weiterhin eigene Firebase-Domain-Freigaben. Die Firebase-Projekte `fitness-aos` und `vitalos-prod` bleiben getrennt. Bestehende alte Domains werden nicht blind gelöscht oder umgeleitet.

App-spezifische Manifest-/Offline-SW-Scopes unter einem gemeinsamen Origin sind mit einer gemeinsamen Firebase-Anmeldung vereinbar. Push ist davon getrennt: FCM-Registrierung gehört zum Origin/Browser/Service-Worker; ein gemeinsames Firebase-Projekt teilt keine Notification-Permission über Domains. Änderungen an Push-Registrierung müssen Token-Wechsel, Abmeldung und die bereits vorhandenen Supplement-Aktionen erhalten.

Domain-Pflege mit dem vorhandenen Firebase-CLI-Login (keine Tokens in Argumenten/Logs):

```sh
node scripts/auth-domains.mjs --project fitness-aos --prune-expired-previews
node scripts/auth-domains.mjs --project fitness-aos --prune-expired-previews --apply
node scripts/auth-domains.mjs --project vitalos-prod --add vos-coo.vercel.app --add vos-zentrale.vercel.app --apply
```

Ohne `--apply` nur Prüfung. Bereinigt werden ausschließlich Preview-Origins, für die nach vollständig erfolgreicher Hosting-Channel-Abfrage kein aktiver Channel existiert. Produktions-, Vercel- und aktive Preview-Domains bleiben erhalten. Am 2026-12-01 wurden 12 abgelaufene Previews entfernt (123 → 111) und die beiden genannten Org-Vercel-Domains in `vitalos-prod` ergänzt (12 → 14). Die Zentrale-Deploy-Quelle in `vos/zentrale/deploy.py` erhält diese Freigaben ebenfalls.

Referenz: https://firebase.google.com/docs/auth/web/auth-state-persistence und https://firebase.google.com/docs/auth/web/redirect-best-practices
