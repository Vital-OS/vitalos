# VitalOS Source-Layout

Stand: 2026-12-14. Die private Shell und ihre App-Gitlinks liegen gemeinsam
unter `src/`; der Store behält seine eigenständige Produkt-Shell in `prod/src/`.

## Struktur und Zuständigkeit

```text
vitalos/
  src/shell/                 private Shell inkl. Einstieg, Navigation, Layout und DB
  src/apps/fitness/          Gitlink auf fitness-dev/master; besitzt auch Learn
  src/apps/fuel/             Gitlink auf fuel-dev/master
  src/apps/journal/          Gitlink auf journal-dev/master; besitzt auch Habits
  src/apps/relax/            Gitlink auf relax-dev/master
  src/apps/plan/             Gitlink auf plan-dev/master; besitzt Plan
  src/apps/6pack/            Gitlink auf 6pack-dev/master; besitzt 6Pack inkl. Skills
  prod/src/                  eigene Produkt-Shell
  packages/                 gemeinsame Meta-Pakete
  backend/                  ignorierte externe Backend-Quelle für Fuel
```

## Pins und Install

Alle sechs App-Pfade unter `src/apps/` sind Gitlinks, keine vendorten Kopien der `*-dev`-Checkouts. Der Parent speichert einen reproduzierbaren Commit-Pin; CI aktualisiert die Checkouts für Builds auf den jeweiligen `master` (Skript `.github/scripts/update-apps-master.sh`). `src/apps/6pack` folgt `master` als eigenständiger Pin. Die App-Quellen bearbeitest du nur in `~/dev/<modul>-dev`.

Es gibt einen pnpm-Workspace. `prod` ist ein Paket darin, neben `src/shell` und den sechs App-Pins. `~/dev` steht nicht in `pnpm-workspace.yaml`. Der Paketbaum des Root-Locks liegt in `vitalos/node_modules/.pnpm`; `~/.local/share/pnpm/store` ist nur der Download-Cache. Ausführlich: [Deployment](DEPLOYMENT.md).

Die Shell-Quellen liegen flach unter `src/shell/`; die sechs App-Gitlinks liegen
daneben unter `src/apps/`. Root-`package.json`, Vite-Konfiguration, Workspace,
gemeinsames Lockfile, `public/` und Build-Ausgaben bleiben im Meta-Root.
GitHub-Repo-Namen und Submodule-IDs bleiben von lokalen Pfadnamen unabhängig.

## Anpassungen

- Gitlinks mittels `git mv` nach `src/apps/` verschoben; `.gitmodules`, pnpm-Importer,
  relative Imports, Stylesheets und gemeinsame Komponenten-Symlinks angepasst.
- Private Shell-Aliase zeigen auf die flache Quelle. Produkt-Aliase zu
  `prod/src/` bleiben separat; beide Shells verwenden dieselben sechs App-Pins.
- Vite-Wrapper für Fitness/Fuel/6Pack, Tailwind-Scans, Rules-Generator,
  Hosting-/Produkt-CI, Pin-Prüfungen und Release-Skripte auf neue Pfade gebracht.
- Fuel behält seine eigenständigen relativen Backend-Reexports. Die Meta-
  Auflösung korrigiert die zusätzliche App-Verzeichnistiefe zum Root-backend.
- Release-Metadaten verfolgen Gitlinks auch unter `src/apps/`.
  Eine Regression prüft mehrere Änderungen seit dem vorherigen App-Pin.
- Rückwärtskompatibler Fitness-Quellfix für `plan` zusätzlich zu `plan-app`
  und `plan-dev`, inklusive Training-Resolver, Vite, Tailwind und KB-Build.
  In bestehendem [Fitness-PR #153](https://github.com/Vital-OS/fitness-dev/pull/153)
  veröffentlicht: `8b9e067b`, ergänzt durch `49b65c75` (Plan-Datengenerator und CI-Formatierung). Kein zusätzlicher PR für denselben Trainingsumbau.

## Verifikation und Grenzen

Erste Prüfung mit unveränderten App-Pins und lokalem Fitness-Tailwind-Fix:

- Private Firebase-Shell gebaut, Service Worker und Splash erzeugt.
- Produkt-Shell gebaut; Prüfung auf ausschließlich Produkt-Firebase-Identität bestanden.
- Produkt-Fitness-Web gebaut; Firebase-Isolation und kompilierten Update-Watcher geprüft.
- Shell-Regressionssuite: 27 Tests bestanden (inklusive neuem Layout-Vertrag).
- Produkt-Navigation, Editionen, Legal-/Kontofunktionen: 19 Tests bestanden.
- Skills-Embed: 4 Tests bestanden; Release-Metadaten: 11 Tests bestanden.
- Pin-Policy-/Ancestry-Selbsttests bestanden.
- Fitness-Source-Regressionen: 5 Tests für alte und suffixfreie Nachbarn bestanden.

PR #153 entfernt zusätzlich die historische Trainingskopie aus Fitness.
Die drei Meta-Builds wurden gegen dessen veröffentlichten master-Stand `ce767f5b`
erneut erfolgreich geprüft (private Shell, Produkt-Shell, Produkt-Fitness inkl.
Firebase-Isolation und kompiliertem Update-Watcher).
Die finale Quelle ist der veröffentlichte Fitness-master-Stand `ea0cd185`;
Layoutprüfung und 27 Shell-Tests wurden gegen den endgültigen Pin wiederholt.
Auch der lokale Shell-Modus (Coach-/Local-DB-Aliase) wurde damit erfolgreich gebaut.

Keine Übernahme nach Meta-master, kein Meta-Push, kein Shell-/Produkt-Deploy und
kein APK-/AAB-Release durch diesen Umbau. Die autorisierten Fitness-Source-Merges
lösen ihren eigenständigen CI-/Hosting-Release aus; dieser wird separat geprüft. TWA-Signing/Digital Asset Links werden
nicht geändert. Ein versehentlich aufgerufener TWA-Web-Release-Schritt hat wegen
fehlender Android-Signing-Konfiguration korrekt vor dem Build abgebrochen;
der reine Fitness-Produkt-Build wurde anschließend separat erfolgreich geprüft.

Die breite alte Produktsuite enthält außerdem einen bereits vor dem Umbau
veralteten Tagline-Test. Der Firestore-Regeltest benötigt generierte Regeln und
den Emulator; er wurde durch diesen mechanischen Pfadumbau nicht als bestanden
gewertet. Browser-/Geräteabnahme steht vor Veröffentlichung noch aus.

Technisches Tracking: [VitalOS #112](https://github.com/Vital-OS/vitalos/issues/112).

## Integration

1. Erledigt: Fitness-PRs #153 und #168 nach grünen Pflichtchecks gemergt;
   endgültiger veröffentlichter master-Stand `ea0cd185` ist gepinnt.
2. Erledigt: auf Meta-master `2537a26d` rebasiert, beide NEXT-Einträge beim
   einzigen Konflikt erhalten. Vor späterer Übernahme erneut auf zwischenzeitliche
   master-Änderungen prüfen; fremde Änderungen im Hauptcheckout erhalten.
3. Bei tatsächlicher Umstellung des normalen Checkouts lokale Service-
   Startpfade, Registry/Boot-Report und Shell-PATH-Helfer prüfen. Nicht den
   laufenden Rechner vorab auf den isolierten Refactor-Worktree umbiegen.
4. Bewusste Freigabe für Meta-Push/Merge und die dadurch ausgelösten Deploys.

## Fitness-KB und GitHub-Organisation

Auf ausdrücklichen Owner-Auftrag am 2026-12-04 per GitHub-Transfer-API
von `nimmsel23/fitness` nach `Vital-OS/fitness` übertragen und anschließend
über `gh api repos/Vital-OS/fitness` verifiziert: öffentlich, main, nicht archiviert.
Der lokale Remote von `~/dev/fitness` zeigt auf `git@github.com:Vital-OS/fitness.git`.
Vorhandene uncommittete KB-Arbeit wurde nicht verändert. Die betroffenen
Meta-Hosting-/Produkt-/Preview-Workflows beziehen die KB jetzt aus `Vital-OS/fitness`.
Andere bereits veröffentlichte Consumer können vorerst GitHubs alten Repository-
Redirect nutzen; deren Umstellung erfolgt im jeweiligen Owner-Repo. Die KB bleibt GitHub-SSOT.

## Standalone-Fitness-Nachprüfung

Der eigenständige Live-Build nach #153 deckte zwei zusätzliche Verträge auf,
die der Meta-/Preview-Build nicht geprüft hatte: einen direkten Import nach
`training/6pack` und die Paketauflösung im separat gebauten Clip-Worker.
Der Resolver wurde um den direkten alten Trainingspfad ergänzt und zusätzlich
im Worker-Build aktiviert. Eigener Standalone-Build mit Vite8, sechs
Resolver-Regressionen und Biome bestanden. Die vier aktiven KB-CI-Referenzen
wurden ebenfalls auf die neue Organisation gesetzt. Die notwendige Release-
Reparatur läuft über [Fitness #168](https://github.com/Vital-OS/fitness-dev/pull/168),
Commit `67898019`. Dieser Folge-PR wurde durch die bestehende Repo-Automation
angelegt; kein paralleler manueller PR wurde hinzugefügt. Pflichtcheck und
Standalone-Build sind grün; #168 ist als `ea0cd185` nach master gemergt und
auch im Meta-Branch gepinnt. Der Hosting-Release
[47345670974](https://github.com/Vital-OS/fitness-dev/actions/runs/47345670974)
ist erfolgreich, einschließlich Mini-App-Unterpfaden und Learn-Hosting.
`fitness-aos.web.app` und `learn-vos.web.app` antworteten anschließend mit HTTP 200.
Dies ist ein Build-/Deploy-/HTTP-Nachweis, keine Browser-/Account-/Geräteabnahme.

## Meta-master freigegeben (2026-12-04)

Owner-Auftrag: „push meta branch master now“. Der Hauptcheckout wurde per
Fast-forward integriert. Gitdateien und core.worktree der fünf vorhandenen
App-Checkouts sowie der bereits initialisierten verschachtelten Submodule
wurden an die neue Lage angepasst. Bestehende untracked/ignorierte Dateien
blieben erhalten; die App-Indizes und getrackten Dateien sind sauber.
Der pnpm-Workspace wurde offline/frozen neu verlinkt, die 27 Shell-Tests und
Produkt-Layoutprüfung im echten Hauptcheckout wiederholt. Boot-Report und
Registry prüfen jetzt `src/shell/main.jsx` und die fünf `apps/*/.git`-Pfade
(Dotfiles-Commit `ea631561`); Positiv- und Fehlpfadfall wurden geprüft.
Es wurden keine laufenden Services beendet oder neu gestartet. Die systemd-
Benutzer-Bus-Abfrage war aus dieser Umgebung nicht verfügbar.
Meta-master-Push und dessen Hosting-Läufe werden im lokalen RESULTS.md und
technischen Issue #112 mit dem tatsächlichen Ergebnis nachgetragen.
