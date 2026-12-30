## Pfadstand im Branch refactor/apps-layout (2026-12-04)

- Private Shell: `src/shell/`, ohne weitere `shell/`-Ebene.
- App-Submodule: `src/apps/fitness`, `src/apps/fuel`, `src/apps/journal`, `src/apps/plan`, `src/apps/relax`, `src/apps/6pack`, `src/apps/training`.
- `prod/src/` bleibt die eigenständige Produkt-Shell; sie nutzt dieselben App-Submodule.
- `master` ist der Hauptbranch; kein zusätzlicher `dev`-Integrationsschritt. Dieser Worktree ist ausdrücklich vom Owner für den mechanischen Pfadumbau beauftragt.
- Historische Pfad-/Branchangaben weiter unten sind bei Widerspruch überholt.
- Übergabe, Source-Fix und Integrationsgrenzen: `docs/APPS-LAYOUT.md`.

# AGENTS.md — gemeinsames VitalOS-Meta-Repo

## Dokumentationspflicht und Architektur-Einstieg

Jede Änderung und Erweiterung muss im selben Commit in der fachlich passenden
Dokumentation beschrieben werden. Der Einstieg und die Zuständigkeitskarte
stehen in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); von dort aus sind
Firebase- und Cloud-Functions-Dokumente nach Deploy-Ziel und Quellcode-Owner
verlinkt. Produkt-Firebase bleibt separat unter
[prod/docs/FIREBASE.md](prod/docs/FIREBASE.md). Bei Dokuänderungen Links und
benachbarte Owner-Dokumente gemeinsam aktuell halten.

## Simplicity (Owner 2026-11-11)

Alles so simpel wie möglich — Meta-`vitalos` und die `*-dev`-Repos dünn
halten. **Einzige Ausnahme: `vitalos/prod`** (Store/Produkt darf komplex
sein). CI/Docs/Agent-Workflows außerhalb von `prod/` nicht aufblasen.

**Umsetzen vor Dokumentieren:** Sofort Machbares zuerst ändern/pushen,
Doku danach nachziehen — nicht umgekehrt. **Umgesetzt = committed.**

## Produkt-vs.-Technik-Verantwortung (Org-Schnittstelle)

Für Produkt-Portfolio, Product-/PM-Dashboards und die Dev-Dashboards
gilt der zentrale interne [Produkt-/Technik-Vertrag](https://github.com/nimmsel23/vos/blob/main/org/PRODUCT-TECH-CONTRACT.md)
im privaten Org-Repo `nimmsel23/vos` (Zugriff erforderlich).
Dessen Regeln ändern **nicht** die technischen Branch-/Release-/
Sicherheitsvorgaben in diesem Repository.

- **CPO/PM** definieren Zielgruppe, Kundenwert, fachliche Priorität,
  Abnahmekriterien und produktseitige Freigabe; Produkt kann mehrere
  Repos nutzen und ist nicht mit einem Submodule gleichzusetzen.
- **CTO/AL/Dev** verantworten technische Umsetzung, Architektur,
  Repo-Checks und konkrete Integrations-/Release-Nachweise.
- Ein `*-dev`-Commit, grüner Check, gepinnter Meta-Gitlink,
  integrierter Build, Deploy und Gerätetest sind **unterschiedliche**
  Stufen. Jede Aussage braucht Revision, Umgebung und Zeitpunkt.
  Unbekannt nicht als bestanden darstellen.
- Arbeit/Status/Verantwortliche im Linear-Team **ELD**, technische
  PRs/Checks in GitHub. Ein pausierter PM-Timer darf nicht als
  ausführende Instanz aufgeführt werden.
- Kein PR oder Dashboard-Digest an Daniel wegen Routine-CI; nur echte
  Owner-Gates über die zuständige Org-Kette. Keine parallele Produkt-
  oder Dev-Statusdatenbank in einem Dashboard aufbauen.

## Architektur und Zuständigkeit

`~/vitalos` enthält private PWA und Store-Produkt. Die private Shell liegt in
`src/shell/`, die Produkt-Shell in `prod/src/`. `prod/` ist normal getrackt, besitzt
kein eigenes Git-Repo und ist ein Paket im selben pnpm-Workspace, kein zweiter
Workspace. Beide Shells verwenden die App-Gitlinks unter `src/apps/` und das gemeinsame
`pnpm-lock.yaml`. CI löst die sieben App-Gitlinks während des Builds auf ihren
aktuellen Remote-`master` auf; Gitlink-SHAs im Parent sind lokale Snapshots.

Owner-Metapher (2026-11-11): `src/shell/` = Shell-Quellcode; `prod/` = Play-/App-
Store- und Klienten-Gewand derselben Kombi (Analogie `fitness-dev` →
`vos-fitness`). Store-User und private Klienten teilen Quellcode, nicht
Firebase-Projekt/Account — Details und Account-Trennung in
[docs/UNIFIED-PRODUCT.md](docs/UNIFIED-PRODUCT.md) („Owner-Klarstellung
2026-11-11“).

`master` ist Default und private Produktion. Der frühere Umbau-Zweig
`dev-product` (integriert 2026-11-06 als `2fe70f3`) ist nach `master` gemergt
und entfernt. Der Produkt-Importer steht seit `e9ec5e9` im gemeinsamen Lockfile.

**Git-Disziplin (Owner 2026-11-09):** Git-Historie reicht als Versionierung.
Keine Parallel-Branches und keine Extra-Worktrees „zur Sicherheit“ oder für
Agenten-Isolation — außer der Owner fordert es ausdrücklich oder es ist für
einen klaren, kurzen Zweck unvermeidlich (dann sofort wieder aufräumen).
Standard: direkt auf `master` arbeiten, committen, pushen.

`~/vitalos/prod` ist die kanonische Produktquelle. Der frühere lokale Checkout
ist unter `~/vitalos-prod-legacy-2026-11-07` archiviert; lokale Änderungen,
Konfiguration, native Artefakte und Worktrees bleiben dort erhalten.
`~/vitalos-prod` ist ein lokaler Symlink auf `~/vitalos/prod`. Das frühere
GitHub-Repo `vitalos-prod` ist obsolet und wurde beim Org-Umzug
(2026-11-29) gelöscht; Produktquelle ist ausschließlich `vitalos/prod`.

Einstieg: `README.md`, `docs/UNIFIED-PRODUCT.md`,
`prod/docs/PRODUCT-CHECKOUT.md`, `prod/docs/FIREBASE.md` und
`prod/docs/STORE-PUBLISHING-PLAN.md`. Freigegebene Strategie:
`VitalOS-Produktstrategie-V1.3.0.md` (Owner-Abnahme 2026-11-08, E1 Ja).
V1.2.1 und V1.2.0 bleiben als historische Fassungen samt HTML-Export erhalten;
Feature-Freeze Fitness/Fuel/Relax/Plan/6Pack bis 2027-02-07 (E2 Ja): Wartung
nur bei Nutzerbezug, keine neuen Features. Coaching/Patreon als zweite
Umsatzspur parallel freigegeben (E3 Ja) — Start bleibt Owner-Ausführung.
die Android-Roadmap unter
`~/dev/coach-dev/public-coach/vitalos-android-roadmap.html`
ist Planung, kein Nachweis eines Builds oder Releases.

## Edit-Orte und Zusammenarbeit

- Private Shell: `~/vitalos/src/shell`; Produkt-Shell und native Produktkonfiguration:
  `~/vitalos/prod`. Quelländerungen standardmäßig auf `master`.
- App-Quellcode: ein Working Tree pro App. Der Gitlink unter `src/apps/<modul>`
  pinnt einen Commit und ist keine zweite Kopie. Zeigt `~/dev/<modul>-dev`
  per Symlink auf `src/apps/<modul>`, ist das derselbe Baum.
- Keine `.bak`-Dateien anlegen (Git ist die Historie; `*.bak*` ist gitignored).
  Nur eigene Pfade committen. Fremde uncommitted Arbeit nicht anfassen — aber
  dafür keine neuen Worktrees anlegen.
- Laufende Services nicht killen oder neu starten. Kein sudo. AlphaOS bleibt
  ein eigenständiges Projekt und ist kein Ziel dieses Umbaus.

## Commit- und Gitlink-Regeln

**Funktionierende Zwischen- und Endstände sofort committen, ohne nachzufragen.**
Thematisch passende Doku gehört in denselben Commit.

Der Parent speichert App-Gitlinks als Commit-Snapshots. Für Builds sind diese
Snapshots nicht die Quelle: `.github/scripts/update-apps-master.sh` löst die
sieben App-Gitlinks während des CI-Builds auf den aktuellen `master`-HEAD auf. Die Checkouts
liegen dann im üblichen detached HEAD. App-Quellen im Working Tree der App
bearbeiten. Ein Symlink `~/dev/<modul>-dev` auf `src/apps/<modul>` ist derselbe
Baum. Detached CI-Checkouts nicht als Edit-Ort verwenden.

CI installiert mit dem Lockfile-Abgleich gegen die aktuellen App-Manifeste
(`pnpm install --no-frozen-lockfile`); eine App-Änderung braucht keinen
manuellen Parent-Pin oder Lockfile-Commit. Der Auto-Shell-Pin-Workflow pflegt
Gitlink-Snapshots als Metadaten, nicht als Build-Quelle. `.gitmodules`
`branch = master` steuert das CI-Fetch-Ziel.

Hooks können beim Commit/Push Pointer oder Lockfiles berühren; ihren tatsächlichen
Inhalt prüfen. Kein zweites Produkt-Lockfile.
Meta-Repo-Push nur nach ausdrücklichem Auftrag. Grundlage dafür
(verifiziert 2026-11-06): `origin` ist das öffentliche Repo
`Vital-OS/vitalos` (Org-Umzug von `nimmsel23` am 2026-11-29), und
`prod/android/app/google-services.json` ist hier
getrackt — jedes Pushen ohne gelöste Spiegelstrategie würde Firebase- und
Produktwerte in den öffentlichen Ast bringen. Das frühere Repo
`vitalos-prod` samt Remote `product` ist entfernt; `product-*`-Tags nur
nach freigegebenem, dokumentiertem Release.

## Paketmanager und Build-Ziele

Ein Workspace, eine Installation, ein Lockfile. `pnpm-workspace.yaml` listet
nur Pfade in diesem Repo: `.`, `prod`, `src/apps/fitness`, `src/apps/6pack`,
`src/apps/plan`, `src/apps/fuel`, `src/apps/journal`, `src/apps/relax`,
`packages/cross-app-aliases`. `~/dev`, `../<app>-dev` und andere Pfade
außerhalb der Root nicht eintragen. CI hat diese Verzeichnisse nicht.

`pnpm install` nur in der Repo-Root. Der Paketbaum liegt in
`node_modules/.pnpm`. `~/.local/share/pnpm/store` ist der Download-Cache,
kein zweiter Checkout. pnpm 11 lässt einen Member weg, dessen realpath
außerhalb der Root liegt. Ein Symlink `src/apps/<app>` nach außen streicht
die App aus dem Lock (2026-12-15: alle sechs Importer weg). Der Working Tree
gehört in den Member-Pfad. Ein Dev-Name darf nur hineinzeigen. Kein zweites
`node_modules/.pnpm` in einer App. Liegt der reale Pfad im Meta-Repo, läuft
eine Installation im App-Verzeichnis in diesen Workspace hoch.

Gitlinks bleiben Modus 160000. `git add src/apps/<app>` schreibt den
Checkout-SHA als Pin. Das nur tun, wenn der Auftrag ein Pin-Bump ist.
Ein Lockfile-Diff, der Importer streicht, nicht committen. `focus-pet` ist
Gitlink und kein Workspace-Member. Verschachtelte `pnpm-workspace.yaml` in
den Apps gelten für deren Standalone-CI, nicht als zweiter Meta-Workspace.
Layout und CI-Quellauflösung: `docs/DEPLOYMENT.md`. Laptop-Pfade dieses
Rechners: `~/.local/PNPM-WORKSPACE.md`.

Pin `pnpm@11.3.0` beibehalten. Nicht-interaktiv
`--config.confirmModulesPurge=false` setzen. `CI=true` nicht setzen, um die
Rückfrage zu unterdrücken: das erzwingt ein eingefrorenes Lockfile. Bei
`ERR_PNPM_STORE_DIR_OPEN_OPERATION_LOCK` den pnpm-Schreibzugriff in der
zulässigen Umgebung ermöglichen; keinen direkten Vite-Aufruf als Ersatz.
Supply-Chain-Prüfung kann dauern. Registry-Fehler konkret melden, nicht mit
unbegrenzten Installationsschleifen oder abgeschalteten Policies übergehen.

Private Root-Builds und `product:*`-Befehle haben unterschiedliche Ziele.
Produkt-Builds verlangen `vitalos-prod` und ihre eigene Firebase-Konfiguration.
Geheimnisse bleiben in ignoriertem `prod/.product-config/` oder der Build-
Umgebung. Nichts davon ausgeben, kopieren in Doku oder committen.
**Owner 2026-11-11:** Wenn Produkt-CI Secrets in GitHub fehlen und lokal
`prod/.product-config/product.env` plus
`vos-product-firebase-service-account.json` vorliegen, setzt der Agent sie
selbst per `gh secret set` auf `Vital-OS/vitalos` (Namen:
`VITE_VOS_FIREBASE_*`, `FIREBASE_SERVICE_ACCOUNT_VITALOS_PROD`) — Werte nie
loggen oder committen. Das private Secret `FIREBASE_SERVICE_ACCOUNT`
(`fitness-aos`) nicht überschreiben.
Build, native Synchronisierung, APK/AAB, Installation, Anmeldung, Signing und
Veröffentlichung sind getrennte Nachweise. Kein erfolgreicher Teil ersetzt die
übrigen Schritte. Details und Arbeitsverzeichnisse: `docs/UNIFIED-PRODUCT.md`.

## Private App-/Shell-Releases

App-Weg: `dev → master` (Standalone-Live). Shell- und Produkt-CI lösen die
App-Gitlinks beim Build jeweils auf den aktuellen `master`-HEAD auf. `.gitlink`
Snapshots können separat aktualisiert werden, sind aber kein Freigabeschritt
für den Build. `vos-release-pr`, `vos-ship` und `vos-release` gehören zum
privaten Release-Weg, nicht zur Store-Veröffentlichung.

Produkt-Releases pinnen den gesamten Meta-Repo-Stand, optional mit `product-*`-
Tag. Der frühere Remote `product` ist entfernt (Repo gelöscht, 2026-11-29).
Produkt-Hosting, Rules, Functions und Store-Uploads benötigen
ihren jeweiligen expliziten Veröffentlichungsauftrag.

## Plan, Mini-Apps und Coach

Plan besitzt `src/views/Plan`; 6Pack einschließlich Skills kommt eigenständig aus `src/apps/6pack`. Die Shells
und Fitness-Wrapper beziehen Plan aus `src/apps/plan` und 6Pack/Skills aus `src/apps/6pack`.
Learn kommt aus `src/apps/fitness/src/views/Learn`, Habits aus `src/apps/journal/apps/habits`.
Die App-Gitlinks sind `src/apps/fitness`, `src/apps/fuel`, `src/apps/journal`, `src/apps/plan`,
`src/apps/6pack`, `src/apps/relax` und `src/apps/training`. `src/apps/relax` verfolgt ebenfalls `master`.
`learn-app` und `skills-app` sind keine Gitlinks oder Workspace-Pakete mehr. Der frühere Root-Altcheckout `6pack-app` mit lokalen Änderungen liegt außerhalb des Repos im Legacy-Archiv. 6Pack/Skills kommen aus dem Gitlink `src/apps/6pack`.
Mein Training wird eigenständig in src/apps/training gebaut. Den Session-Tab der Shell liefert bis zur Abnahme weiter Fitness.
Der gemeinsame Shell-Resolver liegt in `packages/cross-app-aliases/mini-apps.mjs`.
Release-Aliase: `learn` → Fitness, `6pack`/`skills` → 6Pack, `habits` → Journal.
Keine Standalone-Einstiege oder Hosting-Sites dadurch entfernen.

Coach ist unabhängig in `~/dev/coach-dev`, kein VitalOS-App-Submodul.
Coach besitzt `firestore.rules.part`; nur veröffentlichte Quellen importieren
und Regeln im zuständigen Meta-Repo zusammensetzen. Private Rules und
Produkt-Rules bleiben unterschiedliche Deployment-Ziele. Kein Coach-bedingter
Shell-Pointer-Bump. Details: `prod/docs/FIREBASE.md` und `docs/DEPLOYMENT.md`.

## Org-Taskwarrior (global) — gilt fuer alle Agenten der VitalOS-Org

Verbindlich fuer alle Agenten (Vibe, Claude, Codex, Gemini) in Org-Kontexten
(Owner-Weisung 2026-11-07):

1. EINE globale Org-Task-DB — KEINE eigenen Rollen- oder Repo-DBs mehr:
   `TASKRC=~/.local/state/vitalos-org/taskrc` (DB liegt daneben in `task/`).
   Alte Repo-DBs sind archiviert unter `~/.local/state/vitalos-org/archive-repodb/`.
2. Daniels private Taskwarrior-DB (`~/.task`, u. a. Hotlist `+hot`) bleibt
   TABU fuer Schreibzugriffe — nur lesend (CEO-Runde: Task `status:pending +hot`).
3. Rolle = Tag: Jeder Agent taggt seine eigenen Aufgaben mit seiner Rolle:
   `+ceo`, `+cto`, `+al`, `+pm`, `+alpha`, `+betta` …
4. Abteilung/Repo = project: `project:fitness-dev`, `project:journal-dev`,
   `project:vitalos-prod`, `project:dotfiles`, `project:aos` …
5. Prio-Encoder (in der Org-taskrc verankert):
   - `+hit` und `+br` sind EIN Tier (Hits = Big Rocks, Koeffizient 8.0) —
     hoechste Dringlichkeit, `+hit` = `+br`.
   - `+lr` 2.0 (Little Rocks).
   - `+hot` 1.0 — NUR Potential/Sichtbarkeit, wird NIE automatisch ausgefuehrt;
     ob ein Potential jetzt anfaellt, entscheidet der Door War (Sonntagsrunde).
   - `+s` -1.0 (Sand, Zeitverschwendungsroutine).
   - `+go` ist KEINE Prioritaet und bewirkt nichts — Freigaben laufen ueber
     die Rollen (CTO-Freigabeprozess), nicht ueber Urgency.
6. Aufgaben IMMER per UUID anfassen (`task <uuid> modify|done|info`), NIE per
   ID — IDs renummerieren sich nach jedem `done` (Fehltreffer-Gefahr).
7. Guard: orgsh und die Runner verweigern den Lauf, wenn die Org-taskrc fehlt —
   kein stiller Rueckfall auf die Privat-DB.
8. Uebersicht/Rang: `TASKRC=~/.local/state/vitalos-org/taskrc \
   ~/.org/venv/bin/python ~/aos/bin/aos door plan quadrants --json`
   (Eisenhower-Sicht Q1–Q4).

## Habits gehört zu Journal (2026-12-01)

`habit-app` ist kein Submodul/Workspace-Paket mehr. Habits-v1-Quellen liegen unter `src/apps/journal/apps/habits/src`, die gemeinsame Aktivitätsprojektion unter `src/apps/journal/src/lib/habitEvidence.js`. Die private Shell behält Journal v1. V2/Mini-Habits bleiben Standalone-Einstiege. `vos-release habits` und `vos-ship habits` sind kompatible Aliase für Journal. Ein alter lokaler Habits-Checkout mit eigenen Änderungen darf erhalten bleiben; er ist keine Entwicklungs- oder Build-Quelle.

Release-Reihenfolge: Journal-Quellcommits veröffentlichen/prüfen, danach auf veröffentlichten Journal-Stand pinnen. Kein unveröffentlichter lokaler Commit im Meta-Gitlink. Verifikation und offene Account-Abnahme: `src/apps/journal/docs/CONSOLIDATION.md` bzw. `~/dev/journal-dev/docs/CONSOLIDATION.md`.

## Commit-Nachrichten für das VOS-Changelog

- Formuliere den Titel so, dass Nutzer die sichtbare Änderung ohne Commit-Diff verstehen. Nenne die betroffene Ansicht oder Aktion und das konkrete Ergebnis, etwa `fix(workout): Trainingsentwurf nach Reload wiederherstellen`.
- Verwende `feat` für neue Funktionen und `fix` für Fehlerkorrekturen. Kennzeichne reine Technik- oder Doku-Änderungen entsprechend, damit sie aus dem Changelog herausgefiltert werden können.
- Prüfe bei einem Squash den endgültigen Commit-Titel auf `master`. Der Changelog übernimmt die Titel der dort veröffentlichten Änderungen.

## App-Checkouts

- App-Quellen unter `src/apps/<app>` als Git-Submodule führen. Der zugehörige Gitlink und die URL in `.gitmodules` definieren den Checkout. Den Quellbaum nicht noch einmal daneben kopieren.
