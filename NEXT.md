# NEXT.md

## Stand 2026-12-27 (Fuel AI Logger / Shell / Module)

- [x] **PostHog:** `VITE_POSTHOG_KEY` ist in `fuel-dev`, `vitalos` und `6pack-dev` konfiguriert; Fuel AI-Events und der 6pack-Pilot sind anonym/cookieless. Der anonyme Fuel-Browser-Nachweis ist erfolgt.
- [x] **JSON/App-Check-Implementierung:** Der AI-JSON-Fehler ist in der Retry-Grenze behoben; Fuel-Tests und Deploys sind grün. Der authentifizierte Gerätetest bleibt offen.
- [ ] **App-Check-Gerätestest:** In `vitalos.web.app/#log` Token, reCAPTCHA-Domain-Allowlist für `vitalos.web.app` und „Neu analysieren“ auf einem echten Gerät prüfen. Der grüne Deploy allein ist kein Funktionstest.
- [ ] **Unabhängige Review:** Für diese Integrationsrunde ist keine frische Review erfolgt. Der Owner-Waiver für die vorherigen Fuel-/Shell-Runden ist kein bestandener Review; der aktuelle Merge wurde separat integriert.
- [x] **Vos-release:** `ec4572f4` und `fda648f0` sind vom Owner zur Integration freigegeben und in diesem Merge enthalten.
- [x] **Module:** Der Integrationsstand enthält zusätzlich Shell-Pins #244 (`3b25957a`); fremde dirty Checkouts bleiben unverändert.
- [x] **Remote-Integration:** Pulse-Fixes und Shell-Navigation-Fixtures aus `323f8aaf` sind enthalten. Der 6pack-Pilot ist als PR #96 gemergt; für `f6f3294` sind Check und Deploy grün.
- [ ] **Meta-6pack-Release:** Shell-Import und Fitness-Resolver nutzen direkt `src/apps/6pack`; Fitness PR #232 ist als `6ab43b2` gemergt, der Meta-Pin ist lokal getestet und gebaut. Meta-Push und CI-Nachweis stehen noch aus. Plan und coach-dev bleiben unverändert.
- [ ] **Backend-CI-Fix:** `Vital-OS/backend` ist PUBLIC; Owner-Referenzen und öffentliche Klon-Skripte sind lokal korrigiert und getestet. Push und Produkt-CI-Nachweis stehen noch aus.
- [x] **6pack-Pilot-Merge:** PR #96 ist gemergt; `f6f3294` hat denselben Baum wie `cca7672b`, Check und Preview/Standalone-Deploy sind grün.
- [ ] **6pack-Live-Verifikation:** Reellen anonymen Event-Eingang und die Abwesenheit von Analytics-Cookies im Deploy prüfen.
- [ ] **Coach-dev:** `origin/master` enthält bereits die Backend-Pins `7a491f54` und `cda313f0`; der lokale Checkout ist zwei Commits zurück und bleibt wegen fremder Dateien/Symlink unangetastet.
- [ ] Beim nächsten `vos-release` den Direktpush der coach-dev-Pins real beobachten (bisher nur Dry-Run); `Check (Coach)` auf coach-dev `master` ist rot (curl 503 beim Nachladen von `free-exercise-db`, Ursache ungeklärt), erst danach Pflicht-Check dort setzen.
- [ ] `src/apps/plan`: `submodule.*.ignore=all` ist nur lokale Konfig; Symlinks vs. Submodul-Einträge dauerhaft klären (coach-dev hat dieselben Symlinks, dortiger rekursiver Fetch scheitert). Zusätzlich liegen 21 gestagete Dateien fremder Arbeit im Plan-Checkout.
- [ ] GitHub meldet 33 Dependabot-Schwachstellen auf `vitalos` (6 kritisch), nicht bearbeitet.

## Offen aus 2026-12-20 (Fuel-Pointer Schnelleinstieg)

- [ ] `~/vitalos` pushen (Pointer-Commit `1e531e96`), damit der Shell-Deploy läuft; Owner-Freigabe nötig (Push bleibt separat).
- [ ] CI-Läufe in `src/apps/fuel` prüfen (`gh run list`), Start-Verhalten im Browser testen (`#pots/today` + Reload, App-Start ohne Hash).
- [ ] Entscheidung offen: Beim Wechsel in den Schnelleinstieg per Header-Button bleibt der Hash des vorigen Tabs stehen, ein Reload startet dann wieder dort. Hash dabei leeren?

## Offen aus 2026-12-20 (Release Pulse-Übungssuche)

- [x] `Deploy VitalOS Shell` und `Live Deploy (Fitness master)` sind inzwischen grün (siehe RESULTS 2026-12-20, Shell-Smoke-Test PR #207); nur CI-Läufe geprüft.
- [ ] `vitalos.web.app` (Pulse-Tab) im Browser prüfen, zusätzlich zu `fitness-vos.web.app`.
- [ ] `fitness-vos.web.app` im Browser prüfen (Pulse mit „Wide chin ups“, „Cable Reverse Flys“); der grüne Deploy ist kein Funktionstest.

## Offen aus 2026-12-19 (Pulse-Übungssuche, Branch `pulse-confident-hit`)

- [x] Release des Branchs `pulse-confident-hit` ist erfolgt (siehe RESULTS 2026-12-20); offen bleibt nur die Prüfung im laufenden Overlay unten.
- [ ] Im laufenden Pulse-Overlay ausprobieren (z. B. „Wide chin ups“, „Cable Reverse Flys“); bisher nur Syntaxprüfung der Anbindung.
- [ ] Korrektur der Zeile „ROC-IT Pec Fly machine legs“ im Account nimmdaniel (Vorschlag: „Wide chin ups“) und „Reverse cable fly's“ → „Reverse Cable Flye“ nur nach Owner-Ok schreiben.
- [ ] Katalogqualität (Befund, Entscheidung offen): 22 % der wger-Einträge ohne Primärmuskeln, 16 wger-Einträge stammen aus dem Obsidian-Import („Sample Exercise“, ROC-IT-Maschinen); Pulse wendet den Sprachfilter nicht an. Owner entscheidet, was bereinigt wird.

## Offen aus 2026-12-07 (Submodul/pnpm-Architektur, Issues #147/#148)

- [ ] Architekturentscheidung (#147): Apps als Git-Submodule behalten oder als Downstream-Dateien importieren? Owner-Richtung: vitalos als Shell = Vereinigung der Apps, Dev-Repos bleiben Quelle. Entscheidung steht aus, bevor `bin/vos-release` oder die Pilot-Commits angefasst werden.
- [ ] Branch `pilot/downstream-relax` (lokal, nicht gepusht): Entscheiden, ob er gepusht oder verworfen wird (Push = Owner). Commit `dc1cdfcb` (Lock-Update) ist nicht abschließend erklärt: pnpm meldete zwischenzeitlich „Already up to date“, obwohl die Manifeste abwichen. Der Branch enthält außerdem fremde Focus-Pet-Commits (u. a. `4bd98240`) aus parallelen Sitzungen; die gehören nicht zum Pilot.
- [ ] `bin/vos-release` Lockfile-Lücke schließen: Bei veraltetem Lock soll das Skript das Lock nachziehen oder hart abbrechen, statt still durchzulaufen. Vorschlag steht in #147. Erst nach der Architekturentscheidung umsetzen.
- [ ] node_modules zentralisieren (Owner-Auftrag, offen): `apps/*/node_modules` enthält echte `.pnpm`-Kopien (je ca. 350–600 MB). Node löst die Pakete aber über Symlinks in den Root-Store auf. `src/apps/journal/node_modules` ist ein echtes Verzeichnis mit 14 Symlinks, obwohl die Journal-CLAUDE.md einen Symlink auf Root behauptet. Vorher `/tmp` prüfen (war zwischenzeitlich voll).
- [ ] Doku-Drift aus #148 abarbeiten: Historie-Abschnitte und Hooks-Tabelle in CLAUDE.md, `src/apps/journal/CLAUDE.md`. Fuel-Laufzeit klären: React 18.3.1 (Shell/Fuel) gegen framer-motion@14.10.1, das intern React 19.3.1 lädt. Wirkung im Shell-Bundle ist nicht abschließend belegt. Der Firebase-Build braucht einen Login, den der Owner selbst herstellen muss.
- [ ] Nicht in RESULTS erfasst: `origin/master` enthält Commit `ec369177` (Relax-Gitlink auf `966c30a` = Merge von relax-dev PR #32, Root-`pnpm-lock.yaml` mitcommittet). Die Lock-Änderung ist groß (−2407 / +67 Zeilen) und nicht reviewt. CI auf dem Merge-Commit ist wegen Kontingent nicht grün bestätigt. Zuerst Lock-Diff prüfen und CI-Lauf nachholen, bevor sich darauf verlassen wird.
- [ ] Letzter Owner-Auftrag der Session noch offen: Pilot-Branch `pilot/downstream-relax` pushen und mergen, danach Gitlinks lokal und remote (GitHub + GitLab) auf Downstream bzw. Upstream umstellen. Status: Pilot nicht gepusht, der `focus-pet`-Submodul-Stand ist dirty; Gitlinks `fitness`, `fuel`, `journal`, `plan` sind unverändert. Die Richtungsentscheidung steht in #147 aus.

## Offen aus 2026-12-05 (Lockfile/PR-Sweep)

- [ ] Issue #139 (glob@14.0.3 / minimatch@3.1.5 im Root-Lockfile prüfen, `agent-ready`) bearbeiten; ob der Agent starten soll, war offen.
- [ ] Dependabot-PR #123 (zod 4) schließen/rebasen, nachdem das Handupgrade `73b1b546` in `master` liegt; Drafts #120 (GA4/PostHog) und #81 (Dashboard-Cutover) unverändert offen.
- [ ] Prüfen, ob die pnpm-Alterssperre ausnahmslos nur für Dependabot gelockert bleibt (Owner-Richtung zu „erweitern“ war nicht eindeutig; Stand: nur Dependabot-Bypass).

## Handoff 2026-11-28

Ausführlicher Bericht: [Arbeitsstand](docs/ARBEITSSTAND-2026-11-28.md).
Die fünf priorisierten Produkt-Folgearbeiten stehen in [prod/NEXT.md](prod/NEXT.md).
Vorhandene Einträge darunter bleiben erhalten; historische Abnahmen nicht als aktuelle Tests ausgeben.

- [ ] Living Dev-Dashboard: `dashboard.yml` einmal manuell laufen lassen; Entwicklungsdashboard unter /prod/ prüfen.
- [ ] Native Health-Profilübernahme: echter Android-/iPhone-Roundtrip, Xcode-Build/HealthKit-Provisioning; vor Store-Upload Datenschutz/Health-Erklärungen und neue Buildnummer abgleichen (prod/docs/NATIVE-HEALTH-PROFILE.md).

- [ ] vos-fitness Pulse live im Browser abnehmen (Theme-Zwang `2e4372e`, ggf. alter localStorage); Owner-Kommentare zur „schlechten Wirkung“ noch nicht konkretisiert. Verdacht ungeprüft: komplettes src/apps/fitness-Stylesheet (TW4-Basis + Fitness-Themes) überdeckt Teile des Pulse-Looks. Tote `vos-fitness/tailwind.config.cjs` (TW3) ggf. entfernen.
- [ ] `prod` auf Tailwind 4 umstellen, wenn der laufende Prod-Umbau aufgeräumt wird (aktuell 3.4.19).
- [ ] Betta-Modul-GAPS: fitness/fuel/journal/habits/learn (`~/.vos/cto/DRAFTS/2026-11-11-BETTA-GAPS.md`)
Aktive Arbeitsliste (max. 5 Punkte) fuer das vitalos Meta-Repo.
Stand CTO-Runde 2026-11-09.

## Aktiv (max. 5)

- [x] C-015 Repo-Anteil (2026-11-12 AL): Data Safety + signiertes AAB SHA `682c7ed6…` in Klickliste/DATA-SAFETY; Play-Upload + Firebase-Fingerprints = Owner.
- [x] Owner-Klarstellung Quelle/Store-Gewand (2026-11-11): UNIFIED-PRODUCT + AGENTS + FIREBASE.
- [x] Prod-CI deppensicher (2026-11-11): `product-check` Push+Boundaries, `deploy-product-hosting` dispatch-only, Guards fail-closed; Owner setzt noch GitHub-Secrets.
- [x] Journal-Kanon vos-journal (2026-11-11): journal-vos → 301; Owner OAuth-URIs in fitness-aos auf vos-journal straffen.
- [ ] TWA-APK-Releases als Git-/Release-Link in Settings-Tabs der fitness-aos-Apps anbieten (Owner-Notiz UNIFIED-PRODUCT; Vorbild Skills `android-latest`).
- [x] Journal Solo-Icons unter vos-journal `/mini/…` (2026-11-11, journal-dev `37d58fd`); Live-Abnahme + OAuth auf nur vos-journal straffen (Owner).
- [ ] C-002 Geraeteabnahme (`3c55e958`): Handoff 2026-11-11 ~15:45 — APK/AAB bereit (`app-debug.apk` SHA `ad47e50d…` / `app-release.aab`, `com.vitalos.app`, Meta `021016f`); `adb` leer; leeres DoD-Protokoll; nächster Emulator-Slot **2026-11-17** (CTO ggf. früher). Rest: Live/Emulator Install+Login+Journal+Sync.
- [x] Hub-Hover-Ring + 6Pack Theme-Diebstahl: Shell `9b3ccb7`, 6pack `be9c01f` / Meta-Pin `083b929` (2026-11-10). Live-Abnahme: Sidebar bleibt Shell-Farbe im 6Pack-Tab.
- [x] vos-fitness Subversion baubar (`e83d8daa`, 2026-11-10 AL): Web-Build OK + Debug-APK-Pfad; Host weiter 404; Rest Asset-Links/Keystore/Play.
- [x] M2-APK Simon/Matthias (`c3315277`): Verteilweg `prod/docs/M2-TESTUSER-APK-VERTEILWEG.md` (2026-11-10 AL) — Sideload; Owner teilt privaten Link.
- [x] C-010/C-011 Aufnahme: PR #16 / `e60b4d4` (TODO 2026-11-10 abgehakt).
- [x] Dependabot esbuild Meta (`fdd8b7fd`, 2026-11-11 AL): Befund `prod/docs/DEPENDABOT-ESBUILD-BEFUND.md` — Ursache klar; Fix = CTO (Bump/Override).
- ~~vos-fitness Vite-8 Rolldown `__VITE_PRELOAD__`-Blackscreen~~: `fixRolldownPreloadMarker` lokal vorbereitet (Vite 6 heute; Push Meta auf Zuruf).
- ~~`vitalos-fitness-prod.web.app` 404~~: Hosting live 2026-11-10. Offen: Asset-Links/Play; dauerhaften Deploy-Pfad statt Guard-Bypass.


- [ ] C-001 Play-Console (`c09e4d5c`): 3 Fakten an CEO (Konto/App angelegt?); keine Zahlung.
- [ ] CTO: esbuild Root/`src/apps/fitness` → `^0.28.2` oder pnpm-Override `esbuild: 0.28.2` (Alerts #205/#206; siehe Befund).
- [ ] SmartLog-Beweis (`5f09bbb1`): Emulator 13:00 — Deploy 5f2f694 steht; Gruennachweis abwarten.
- [ ] C-001b Closed-Test-Track (`+cto`): Existenz-Fakt an CEO; Owner-Klickliste C-010.


## 2026-11-13 (Lagezelt-UI)

- [x] Lagezelt-UI (2026-11-24): Koordination liegt in der Org https://github.com/nimmsel23/vos (org/).
- [ ] Playwright-MCP ist hier unbrauchbar (kein Chrome unter `/opt/google/chrome/chrome`); UI-Checks laufen über `thorium-browser-avx2 --headless`. Entweder Playwright auf einen vorhandenen Browser umstellen oder dabei bleiben — nicht entschieden.

## 2026-11-09 — Branch-Modell (nach Shell-Pin auf master)

- [x] Meta: `.gitmodules` `branch=master`, Pins auf `origin/master`, Tooling/Doku nachgezogen.
- [x] Remote-Branches `vitalos` in Modul-Repos gelöscht (2026-11-09).
- [x] Modul-CI bereinigen: `origin/vitalos`-Ancestor-Checks in `deploy-master.yml`, `merge-agent` TARGET_BRANCHES.
- [x] Pre-Push-Hooks die noch `master → vitalos` formulieren, umbiegen.

## BACKLOG.md-Parkplatz (nichts geloescht; aus Aktiv ausgelagert 2026-11-09 C-005)


<!-- vorheriger NEXT-Bestand ab hier -->

- CTO: Shell-CI Lockfile `767c02ad` + SmartLog `5f09bbb1`
- CTO: ORG-LAEUFT H1-H4 starten (Owner-Gates Mistral/State-Repo)
- AL: Feature-Freeze Guides `b0ed4e47`

# NEXT.md

<!-- coo-dispatch-002-al-md -->
- [ ] (2026-11-09 COO→AL/Live) C-002 Geraeteabnahme Org `3c55e958` — AAB/APK Install+Login+Journal+Sync Protokoll; kein Store. Live-Terminal ok.
- [ ] (2026-11-09 COO→AL) C-001 Play-Console Org `c09e4d5c` — 3 Fakten an CEO; Guide/Live.
- [ ] CEO-Entwurf `VitalOS-Produktstrategie-V1.3.0.md` mit Owner abnehmen;
  im M1-RC prüfen, ob ein Freitext-Tag alle vier Deposits (Body, Business,
  Balance, Being) abdeckt. Danach M2-Testuser auf tägliche Nutzung,
  Rückkehr, erlebten Nutzen und Preisinteresse testen (6,90/9,90 Euro als
  Gesprächsvarianten). Danach genau ein Premium-Angebot freigeben und erst
  bei positivem variablem Deckungsbeitrag Reichweite zukaufen. Keine neue
  App vor diesem Demand-Gate; weitere Fach-App-Einstiege nacheinander.
- [ ] Smart-Log-Kosten erfassen: aktueller Backendpfad nutzt `gemini-2.5-flash`,
  speichert aber im Smart-Log-Ergebnis bislang keine Provider-Tokenmetrik.
  Abrechnungsart und reale Kosten je erfolgreicher Analyse vor dem
  Premium-Kontingent klären.
- [x] Session 4af6f88b nachdokumentiert (2026-11-14 AL, Ist-Stand statt Transcript): 0 offene PRs (#23/#38 merged 12.11., #22 closed). 10 Worktrees, davon 6 sauber und verwaist → CEO: `/tmp/pr-merge-vitalos-{22,23,38}` (PRs erledigt, Remote-Branches #23/#38 gelöscht) + 3 detached `scratchpad/vitalos-{apps,master,zelt}` (Session 4639faa8); aktiv/fremd: coach-traction-rules, `~/dev/.vitalos` (dev), vos-editions. 26 lokale Branches, u. a. `codex/coach-unread-index` (502 hinterher) und `feat/vos-ship-functions` (481 hinterher) = Archiv-Kandidaten. Dependabot: 43 offen (10 high/26 medium/7 low) — Schwerpunkt `vite` (pnpm-lock + `prod/` + `prod/fuel-os`), `zod` high, `prod/functions/package-lock.json` (busboy/body-parser/grpc/qs/uuid) → CTO. Kein Aufräumen/Merge durch AL.

Aktive Arbeitsliste (max. 5 Punkte) für das vitalos Meta-Repo.

## 2026-11-08 (Aktuelle Org-Hits & Meta-Repo-Fokus)

- [x] Org-Task c3315277: M2-Verteilweg erledigt 2026-11-10 AL — `prod/docs/M2-TESTUSER-APK-VERTEILWEG.md` (Sideload; Owner teilt Link).
- [x] Org-Task 378427eb (+cto +hit): GitHub-Pages-Kanal erfasst (2026-11-09 AL): Legacy `master`/`/docs` → `nimmsel23.github.io/vitalos` (Root 404, `Index.html` 200); 17 Dateien inkl. Ops-Runbooks; keine Rohsecrets, wohl SA-Mails/Secret-Namen; Empfehlung deaktivieren/beschneiden — Owner-Gate. Doku: `prod/docs/FIREBASE.md` § GitHub Pages + Verweise in `docs/DEPLOYMENT.md` / `docs/UNIFIED-PRODUCT.md`.
- [ ] Nur-gemeldet-Punkte beobachten (fremde Linien, nicht anfassen): CTO-Notiz der Org (https://github.com/nimmsel23/vos, org/), D vitalos.html, Untracked 20/docs/Index.html; +-Drift src/apps/journal (9502f2b, heads/vitalos).
- [ ] Submodule-Pointer-Bumps & Shell-Tailwind-4: Modul-PRs master → vitalos und Shell-Upgrade auf Tailwind 4 nach Abschluss der aktiven Dev-Stränge abgleichen.

## 2026-11-06 (Android-Produktlinie, APK/AAB gebaut)

- [ ] Identity Platform in `vitalos-prod` ist aktiviert (Owner, 2026-11-06, per read-only API-Check verifiziert); als Nächstes nativen Google-Sign-In auf einem Gerät abnehmen — Installation + Login sind separate Nachweise, bisher nicht ausgeführt.
- [ ] Vor erstem Play-Upload entscheiden: Play App Signing oder eigener Upload-Key; danach erst `product-*`-Tag/Release-Mirror beauftragen (nicht Teil der Build-Session).
- [ ] Bei zukünftigen Bauten: `prod/android/keystore.properties` lokal korrekt halten (PKCS12-Key nutzt das Store-Passwort; `keyPassword` war falsch und wurde lokal angeglichen).

## 2026-11-06 (Release-Ablauf master → vitalos, Shell-Tailwind-4)

- [ ] `vos-ship`/`vos-release`-Umbau (`58f1ecf`/`36292cd`) ist nur lokal committet und nur per Dry-Run/Syntaxcheck geprüft: einmal real durchlaufen lassen (z. B. `vos-ship learn`) und erst dann pushen. `~/vitalos` steht auf `dev-product`, `vos-release` verlangt `master`.
- [ ] Pointer-Bumps im Meta-Repo fehlen: auf `master` liegt mehr als auf `vitalos` (fitness +14, fuel +3, habits +3, relax +3, 6pack +3). Modul-PRs `master → vitalos` sollte Vibe-Agent B machen (Ergebnis in `~/dev/HANDOFF-ERGEBNIS-module-prs.md`); Ergebnis prüfen.
- [ ] Shell auf Tailwind 4 (Agent A, Worktree `~/dev/.vitalos`, Übergabe `~/dev/HANDOFF-vitalos-tw4-shell-2026-11-06.md`): Stand und Build (Shell, `vos-fitness`, `vos-fuel`, Fuel-Embedded-CSS ohne Base-Schicht) prüfen, danach Lockfile, Push, Shell-CI. Nichts davon verifiziert.
- [ ] Meta-Repo-PR #12 (Functions-CI-Fix) ist mergebar, aber offen; erst nach dem Shell-Push mergen, da beide `master` ändern.
- [ ] `docs/DEPLOYMENT.md` und `CLAUDE.md` beschreiben noch `dev → master (PR) → vitalos`; auf den neuen Ablauf (`dev` Preview, `master` live, `master → vitalos` per PR) angleichen.
- [ ] Offen aus dem Zielmodell: Dependabot (weniger, Ziel `master`), `ci-test/**`-Branches lösen in acht Modulen Live-Deploys aus, `coach-dev` hat keinen `master`, `automerge.yml` greift nur für Quelle `dev`.

## 2026-11-05 (Backend-Auslagerung, Dependabot)

- [ ] Dependabot-Rest (130 Alerts, überwiegend Frontend-Pakete) nach Rescan neu bewerten; Dependabot-Update-Läufe waren gestartet, PRs standen noch aus.
- [ ] relax-dev: prüfen, ob `server.py`, `server/` und der `server.mjs`-Stub archiviert werden können (angeboten, nicht bestätigt). Pre-push-Hook von src/apps/relax/src/apps/plan scheitert am lokalen `firebase deploy` (Permission): Firebase-Login/Rechte prüfen.
- [ ] Docs mit alten Pfaden (`src/server`, `node-backend`) in `fuel-dev` (`CLAUDE.md`, `ARCHITECTURE.md`) nachziehen. Die neuen Backend-Repos haben kein `node_modules`, ihre Tests wurden nicht ausgeführt.
- [ ] Plan live (`vos-plan.web.app`) im Browser ansehen (Routinen, Makrozyklen, Fortschritt): bisher nur HTTP 200 und Build.

## 2026-11-04 (vos-fitness Stabilitätsrunde)

- [ ] `15daf57` und `fcf2717` (vos-fitness) sind nur lokal committet: Push und damit CI-Deploy nach `fitness-vos.web.app` erst auf Zeichen des Nutzers. Danach auf dem iPhone prüfen (Layout, Wischen, Logbuch) – bisher nichts gesehen.
- [ ] Offene Entscheidungen in `src/apps/fitness` (fremdes Repo, deployt auch nach `fitness-aos`): (1) Learn-Detail-Overlay `z-[100]` liegt vermutlich über dem `ExerciseInsightModal` `z-50` (Mobile, nur aus Code abgeleitet); (2) `settingsStore.js` greift ohne `try/catch` auf `localStorage` zu (weißer Bildschirm bei gesperrtem Storage); (3) `saveSession` überschreibt den ganzen Tag, gleichzeitiges Schreiben von Pulse und Training: letzter gewinnt.
- [ ] Pulse-Parser ausbauen (Reihenfolge vorgeschlagen): mehrere Übungen pro Zeile, RPE/Pausen, Vorbelegung aus dem heutigen Plan (`useTodayPlan()`). Cardio steckt weiter als Text im `reps`-Feld (Schema kennt nur `reps`/`weight`). Zusammenhang Journal ↔ Pulse-Parser ungeklärt (`src/apps/journal` nutzt weder `parseLogText` noch `@pulse`).
- [ ] Ungeklärt/ungeprüft: Update-Knopf in den Einstellungen (braucht `window.__swRegistration` und `sw-update-available`), Manifest-Icons `"any maskable"` getrennt eintragen, Logout ohne Bestätigung, stille Leerzustände im Lernen-Tab, ob `fitness/kb/*` ohne Login lesbar ist.

## 2026-11-02 (Shell-Menüs, Hash, firebase/ai)

- [ ] Auf Gerät/Browser bedienen (nur Ladetest gesehen): Rechtsklick/Long-Press in Hub-Kacheln und Bottom-Nav, Klick auf „Heute"/‹ ›/Datepicker ändert den URL-Hash. Prüfen, ob die CI-Deploys nach den Pushes (`0f7ae5e`) grün wurden.
- [ ] Google-Tasks-Login: Origin(s) (`http://localhost:9190`, Shell-Prod-Host, `vos-journal.web.app`/`vos-door.web.app`) in der Cloud Console beim OAuth-Web-Client unter „Autorisierte JavaScript-Quellen" eintragen (Nutzer-Aufgabe); ob `GOOGLE_OAUTH_CLIENT_SECRET` gesetzt ist, wurde nicht geprüft.
- [ ] firebase-Versionen angleichen: Root und die meisten Apps auf firebase 11, `fitness-dev` auf 13 (Workaround `AgentPlatformBackend ?? VertexAIBackend` in `src/apps/fitness/src/firebase.js`, Build-Warnung zu `VertexAIBackend` harmlos). Root auf 13 zu heben betrifft alle Apps — nicht entschieden.

## 2026-11-02 (Fuel-Mini-Apps, Worktree-Aufräumen)

- [ ] Die vier `vos-fuel-*-app`-Ordner stehen im Meta-Repo weiter als ` M` (Checkout `12cd6b3`, Pointer `b5ec24b`), bewusst nicht gebumpt (laut Doku stabile Fallbacks, durch `vos-fuel-mini` überflüssig). Entscheidung offen: Submodule entfernen oder Pointer bumpen; vorher nie aus einem der Klone pushen (alle teilen `fuel-dev`/`vitalos`).
- [ ] Auth-Domain pro Mini-App (`vos-fuel-<x>.web.app`) ist nicht umgesetzt (Domains in Firebase freigeschaltet, Apps nutzen `fitness-aos.firebaseapp.com`). Falls gewollt: eigene Branches in `fuel-dev` pro App, nicht auf `vitalos`.
- [ ] Mini-Apps auf einem Gerät prüfen (nichts gesehen, nur HTTP 200 für Seite und `sw.js`).
- [ ] Lokale Branches ohne Worktree aufräumen (`git branch -d`, noch nicht gefragt/gelöscht): `worktree-*`, `feat/vos-ship-functions`, `fix/push-function-test-runwith`, `codex/coach-unread-index`, `feat/relax-session-desktop-width` (lokal + Remote). `codex/coach-communication` und `backup/coach-communication-2026-11-02` (enthält den nicht übernommenen Rules-Test samt Doku) erst löschen, wenn der Test sicher nicht gebraucht wird.

## 2026-11-02 (Pulse, schwarze Bildschirme)

- [x] `372336e` ist gepusht und über die CI live (`fitness-vos.web.app`, `sw.js` = `fitness-vos-v4`). Offen nur: Pointer-Bump im Meta-Repo nach dem üblichen Release-Weg, falls für `vos-fitness` nötig (es ist ein Ordner im Meta-Repo, vermutlich nichts zu tun).
- [ ] `CLAUDE.md` (Abschnitt „vos-fitness Auto-Deploy“) beschreibt noch den Deploy per `.githooks/pre-push`; tatsächlich prüft der Hook nur das Lockfile, deployt wird per CI `deploy-vos-fitness.yml`. Doku bei Gelegenheit angleichen.
- [ ] Auf dem iPhone prüfen (nichts gesehen): Web-App einmal komplett schließen und neu öffnen (neuer Service Worker `fitness-vos-v4`), dann Tab-Wechsel in Review/Lernen/Einstellungen und Layout unten (`100dvh`, Safe-Area). Tritt noch ein Fehler auf, steht jetzt die Meldung der `PageBoundary` auf dem Bildschirm — Text an Claude geben; die eigentliche Absturzursache ist nicht bewiesen.
- [ ] Alte Bug-Liste `src/apps/fitness/BUGLIST.md` (22.07., Session-Workout-Details überlappen, Journal-Modal an falscher Position, Composer-Prompt fehlt im Journal) wurde nicht angegangen und betrifft die alte Tab-Oberfläche, nicht Pulse; Katalog-Punkte sind Datenfehler.
- [ ] `.bak`-Dateien aus dieser Session in `vos-fitness/` (`public/sw.js.bak`, `src/pulse/*.bak*`) aufräumen.

## 2026-11-01 (Standalone-Deploy, vos-ship)

- [ ] Prüfen, ob der Shell-Deploy zu `8c511df` grün wurde (`gh run list -R nimmsel23/vitalos --limit 2`); beim Sessionende lief er noch. Die zwei roten `npm_and_yarn`-Einträge bei `bc92f31` sind Dependabot, schon vorher da.
- [x] 6Pack-Push in der Shell: `SixPackEmbed` registriert über die Shell-Firebase-App (`src/shell/SixPackApp.jsx`, Service Worker `/sixpack-messaging-sw.js`, Scope `/sixpack-push/`). Gerätetest (Token, Hintergrund, Auth-Reihenfolge) steht aus. Die Submodule zeigen bis zum Merge von 6pack-dev#46 und skills-dev#21 auf die Draft-Heads, danach auf `master`.
- [ ] `habits-dev` (`a6f8e1a`, nur `dev`) ist nicht released; `coach-dev` auf `master` ist ein Altstand (dort arbeitet eine andere Session). Weitere Repos mit `@vos/cross-app-aliases` nach dem Muster prüfen.
- [ ] `plan-dev`: Entfernung des verschachtelten `6pack-dev` (`b208e32`, plus `docs/DEPLOY.md`-Hinweis) liegt nur auf `dev`, nicht auf `master`/`vitalos`. `vos-ship plan` erst starten, wenn die andere Plan-Session fertig ist: `dev` enthält deren Commit `58ee478` (Klienten-Feedback, `firestore.rules.part`, Rules noch nicht freigegeben) und uncommittete Änderungen im Arbeitsordner; Nutzer hat nicht entschieden, ob trotzdem released wird.
- [ ] Mögliche Umzugs-Folgefehler nach `~/dev` (Symlinks, Lockfile-`link:`-Pfade) in weiteren Repos/Worktrees; `vos-release` fängt nur die bekannten Fälle ab. Ein Umzug der `-app`-Checkouts (z. B. `~/.local/vitalos/`) wurde bewusst nicht gebaut, vorher wäre ein lesendes Inventar der Pfad-Abhängigkeiten (`/opt`-Ketten, systemd-Units, Release-Skripte) nötig.
- [ ] Dependabot-Fehlermeldung `.github/dependabot.yml` in `plan-dev` (Ursache nur auf der GitHub-Seite sichtbar) nicht verfolgt.

## 2026-11-01 (Tent Push)

- [ ] Functions-Deploy wiederholen, sobald `fitness-pwa-deploy@fitness-aos.iam.gserviceaccount.com` `secretmanager.secrets.get` auf `GOOGLE_OAUTH_CLIENT_SECRET` lesen darf. Workflow-Run `41299433483` stoppt bei dieser fehlenden Metadatenberechtigung; die aktive lokale Identität darf die Secret-IAM-Policy nicht ändern.

## 2026-10-31 (Shell-Release Door v2)

- [ ] Entscheidung offen: Der Shell-Fix `28cec44` (statische Importe `hotFromJournal`/`profitFromJournal` wegen Build-Guard `vite-no-dynamic-chunks`) liegt nur auf `vitalos` in journal-dev, nicht auf `dev`; jeder Release stolpert deshalb im Import-Block von `src/apps/journal/src/lib/db/journal.js` über denselben Bereich. Nach `dev` zu übernehmen kollidiert mit dem bewusst lazy geladenen Standalone-Build — Architekturentscheidung des Nutzers, nichts getroffen.
- [ ] Auf dem Handy prüfen (nichts gesehen): Shell nach dem Release `9526677` (Seite online öffnen, zweimal neu laden wegen Service Worker), Door v2 Offline-first/Autosave, Frame-Maps mit Tippen, App-Kill und Flugmodus. Der Shell-Build lief nur in der CI.
- [ ] Optional: `.github/workflows/deploy-push-functions.yml` deployt nur `scheduledJournalPushReminders`; die Google-Functions und `scheduledDoorReminders` (live, aus journal-dev deployt) kennt er nicht. Harmlos, aber bei einer Absicherung dort wäre ein eigener Eintrag nötig (dann auch `scripts/test-push-function-isolation.mjs` anpassen).

## 2026-10-29 (Pulse, Shell-Tabs)

- [ ] Im Browser und auf dem Handy prüfen (nichts gesehen): Pulse-Composer in der Shell über der Bottom-Nav (`.pulse-embedded` in `pulse.css`), Wischgesten (Schwellen `MIN_DX`/`MAX_MS` in `vos-fitness/src/pulse/useSwipe.js`), eigene Seiten mit Zurück-Taste, neue Fuel-Untertabs. Töpfe, Küche und Tagesfaden wurden ohne ausdrücklichen Auftrag aufgenommen — Nutzer soll entscheiden, ob sie bleiben.
- [ ] Pulse-Verfeinerung (vorgeschlagen, nicht umgesetzt): Parser („3 Sätze à 8 mit 60“, Supersätze, RPE, Pausen, mehrere Übungen pro Zeile, Cardio mit Distanz/Puls), Plan-Bezug (heutigen Plan-Vorschlag und letzte Gewichte vorbelegen), Streak mit Rest-/Deload-Tagen, Offline-Queue und Undo/Edit eines Eintrags, Auth-Maske auslagern, `.bak`-Dateien in `vos-fitness/src` aufräumen.

## 2026-10-29 (Branch-Schutz auf master)

- [ ] Der Satz zum Branch-Schutz steht nur in der `AGENTS.md` von skills; die übrigen acht App-Repos bekommen ihn erst mit dem nächsten Release. Der PR-Weg unter Schutz ist nur mit skills PR #5 durchgespielt, die anderen acht Repos sind ungeprüft (ein Required Check `check`, der nie läuft, würde dort jeden PR blockieren).

## 2026-10-29 (Release-Weg dev → master → vitalos)

- [ ] Shell-Promotion nachziehen: Nach den Release-PRs aller neun Module steht `vitalos` (Shell) hinter `master`; `vos-release --all` würde die Pointer bumpen und die Shell neu deployen — nicht ausgeführt, Freigabe offen.
- [ ] Die lokalen Pre-Push-Hooks in `fitness-dev` und `plan-dev` prüfen (deployen bei Push auf `vitalos` evtl. noch lokal live) und die `*-release`-Wrapper in `~/vitalos/bin` (Wirkung nach dem Umbau ungeprüft).
- [ ] `CLAUDE.md` in `~/vitalos` beschreibt den Deploy-Weg noch alt („Der EINZIGE aktive Deploy-Pfad ist die CI im Meta-Repo“, `vitalos` als Prod-Branch); `docs/DEPLOYMENT.md` löst das ab, der Verweis in `CLAUDE.md` fehlt. `vos-overview` zeigt die entfernten verschachtelten Klone als „fehlt“ und kennt `skills-app` nicht.
- [ ] Im Browser/auf dem Gerät prüfen (nichts gesehen): Offline-first-Umbau (Prüfschritte in `~/OFFLINE-FIRST.md`), Notizfeld Door v2 Potential in `journal-vos`, Changelog-Filter gegen echte Commits.
- [ ] Aufräumen: `~/.local/vos-apps/*-app` (Arbeitskopien für die `master`-Anlage) und `~/.bak-nest-submodules/` können weg; `fuel-os.web.app` (Stand 28. Okt.) hat weiter einen eigenen Standalone-Weg außerhalb von `vos-release`.

## 2026-10-29 (Coach-Tab, Fuel-Average, Vite-Dev, Door v1)

- [ ] Im Browser prüfen (nichts davon gesehen): Coach-Tab mit `CoachApp`-Wrapper (Unter-Tabs „Katalog Browser“ und „Klienten“, Mobil, Firebase-Build) und Fuel-Average-Widgets mit leeren Tagen. Offen: soll der Shell-Coach-Tab langfristig auf die eigenständige `~/coach-dev` verweisen (Coach ist bewusst kein Submodul mehr)?
- [ ] Vite-Dev-Server (:9190) beobachten: nach dem Neustart ~530 MB, ob `watch.ignored`/`optimizeDeps.entries` das Wachstum Richtung 2 GB dauerhaft verhindern, ist ungemessen. Wächst er weiter, Tailwind-`content`-Pfade und Submodul-Aliase prüfen.
- [ ] Vite-Dev-Server (:9190) wurde am 2026-10-29 gegen 16:00 vom System beendet, weil der Rechner fast keinen freien Speicher mehr hatte (138 MB frei, 794 MB verfügbar von 7,2 GB); im Server-Log kein Absturz, nur HMR-Updates. Nicht neu gestartet. Vor dem nächsten Start prüfen, welcher andere Prozess den Speicher belegt.
- [ ] Changelog-Lücke: Folge-Deploys ohne Shell-Änderung (reine Pointer-Bumps) überschreiben `release-info.json` mit `null`; Changelog-Quelle müsste über den letzten Deploy mit Änderung statt `before..after` gebaut werden — nicht entschieden. Stand der Diagnose (Live-Deploy `b67893d`: `release-info.json` fehlt, SPA-Fallback; `HEAD~3..HEAD` ergäbe nur den Journal-Eintrag): zwei Wege vorgeschlagen — (1) Zeitfenster (z. B. 14 Tage) bzw. Bereich ab dem letzten Produkt-Release in `vos-release-info.mjs`, (2) vorige `release-info.json` von der Live-Seite übernehmen, wenn der Push nichts Produktrelevantes enthält (`id` bleibt stabil, Dialog erscheint nicht doppelt; braucht Netzzugriff im Build). Empfehlung war Weg 2; nichts gebaut, Freigabe offen.
- [ ] Fuel-Auswertungen im Fuel-Repo (Report, Micros, `FirstMealTrend`) rechnen leere Tage evtl. weiter mit; nicht geprüft.
- [ ] Door v1 (Google Tasks) im Shell-Tab braucht die dauerhafte Google-Verbindung: OAuth-Client/Secret `GOOGLE_OAUTH_CLIENT_SECRET` und Deploy von `functions:journal` aus `~/journal-dev` stehen aus (manuelle Schritte des Nutzers); Migration alter Hot-List-Einträge aus Taskwarrior/Firestore nicht gebaut.

## 2026-10-28 (Hub-Sheet Desktop)

- [ ] Hub-Layout ab `lg` (Hauptteil + Fitness links, Fuel rechts über 2 Spalten) im echten Browser prüfen; nur die erste Stufe wurde headless bei 1800 px gesehen. Offen: sehr breite Fenster, `DashboardSections` bei 1400 px, 2×2-Kacheln in der schmalen Spalte, Fitness gestapelt.
- [ ] Dev-Proxy in `vite.config.js` zeigt jetzt auf `:9150`; mit laufendem `fitness-api` nicht getestet (Session lief nur Frontend).

## 2026-10-26 (mini-app-shell, Fuel-Release)

- [ ] `register.reloadWindowMs` setzt noch keine `mini-app.json` — Option ist durchgereicht und getestet, aber ungenutzt; welche App wann `0` oder einen anderen Wert bekommt, ist nicht entschieden. Ob der Push von `635ea53` einen CI-Deploy ausgelöst hat, wurde nicht geprüft.
- [ ] `src/apps/fuel` per `fuel-release` ausgeliefert (`fuel-vos.web.app`), aber nicht im Browser angesehen (Service-Worker-Cache: ggf. Update-Button nötig).
- [ ] Entscheidung offen: `fuel-os.web.app` wird bisher aus `~/vitalos/fuel-os/` (Standalone mit Wochen-Planer, 180 Dateien) bedient; ein `master`-Workflow in `fuel-dev` zielt seit dieser Session ebenfalls auf diese Site und würde sie überschreiben. Beide Codebasen teilen kein Fundament — zusammenlegen, getrennt lassen oder dritte Site, ungeklärt.

## 2026-10-25 (Shell Door/Game, Plan/Skills)

- [ ] Im Browser prüfen (nichts davon gesehen): Door-/Game-Tab samt Rechtsklick-Menü, vertikale Sidebar, Plan-Tab in `fitness-aos.web.app` (Hard-Reload wegen Service Worker) und in der Shell, Skills-Subtab aus `skills-app`.
- [ ] `vos-release` und `vos-overview` kennen `skills-app` nicht (`src/apps/plan` schon) — Pointer-Bump von `skills-app` läuft nicht automatisch mit.
- [ ] Alte eingebettete Kopien `src/apps/fitness/src/views/{Plan,Skills,SixPack}` sind tote Doppel (Build nutzt immer die Submodule) — archivieren statt löschen, vorher Aufrufer prüfen.
- [ ] Journal-Tags für Plan/Production (Idee: `+q1`–`+q4`, `+hit`) nicht gebaut, Verhalten ungeklärt; `+potential`/`+door` feuern im lokalen Coach-Build nicht (Hooks fehlen in `src/apps/fitness`-Journal-Schicht).
- [ ] Door-Zeile im „Mehr"-Sheet (Mobil) hat noch keine Direktwahl.
- [x] `skills-submodule-auth` richtet keinen SSH-Deploy-Key mehr ein und ruft `api.github.com/meta` nicht mehr auf. `skills-dev` ist öffentlich; der folgende Checkout klont per HTTPS + Token.

## 2026-10-23 (journal-rules / CI)

- [ ] `scripts/build-rules.mjs` vor `firebase deploy --only firestore:rules` einhängen (Script/Workflow `deploy-firestore-rules.yml`); bisher nur von Hand aufrufbar. Gegen Rules-Emulator ungetestet.
- [ ] Rules per `workflow_dispatch` deployen, falls noch nicht geschehen (Stand der Session: nicht geprüft/ausgelöst).
- [ ] Plan-Fallback (`planVersions.js`) steht doppelt (`vite.config.js`, `vos-fitness/vite.config.cjs`) — ggf. in `packages/cross-app-aliases` zusammenführen.
- [ ] Fehlerfall des Lockfile-Checks in `vos-release` nie erzwungen getestet; offen, ob alle `*-release`-Skripte `vos-release` aufrufen.

## 2026-10-18 (src/apps/journal)

- [ ] Prüfen, ob `deploy-habits.yml` / `deploy-learn.yml` ebenfalls `--only hosting` mit mehreren Hosting-Einträgen nutzen (gleiches Muster wie bei `deploy-journal.yml`); nicht geprüft.
- [ ] `journal/{uid}/**`-Rules und Frame-Map-Pfad mit echten Daten im Browser testen (bisher nur deployt).

## 2026-10-17 (vos-fitness)

- [ ] Entscheidung offen: Soll die Shell `PulseApp` aus `vos-fitness` rendern (neuer Fitness-Tab oder Ersatz für `FitnessApp.jsx`)? Koppelt die Shell an `vos-fitness`, dessen Zweck die Shell-Unabhängigkeit war.
- [ ] Klären, was `vos-training` als Session-Tab in `vos-fitness` sein soll (Ordner/Repo existiert nicht; evtl. `@view/session` aus src/apps/fitness).
- [ ] `standaloneUrl` in der Shell-Navigation: Fitness, Fuel, Relax, Skills und 6Pack (`https://vos-6pack.web.app`) sind gesetzt. Plan und Coach weiter offen.
- [ ] `vos-fitness`: Pre-Push-Hook und CI deployen bei Änderungen unter `vos-fitness/` doppelt — Hook-Deploy ggf. entfernen.

## 2026-10-17

- [ ] Nach dem Login in der Cloud-PWA prüfen, ob `users/{uid}/meta/profile` und `users/{uid}/devices/{deviceId}` angelegt werden (bisher nur gebaut, nicht im Browser mit echten Daten getestet).
- [ ] Write-through auf `users/{uid}` / `fitness/{uid}/profile/metadata` beibehalten, bis Coach-Panel und evtl. Python-Tools auf `meta/profile` umgestellt sind; ob ein Python-Tool den alten Pfad liest, ist ungeprüft.
- [ ] Offen/optional: Geräteliste in den Einstellungen anzeigen; `UserContext` in fitness und vitalos auf ein einziges Profil-Objekt zusammenlegen.

## 2026-10-16

- [ ] CI-Lauf `Deploy Fuel PWA` zu `5f93106` prüfen — erster Lauf mit `--only hosting:client`.
- [ ] Mini-App-CI für `vos-fuel-*` (`deploy-fuel-<x>.yml`, Pfadfilter `src/apps/fuel/**`); Pointer-Bump deployt sonst nur `hosting:client`. Berührt `pnpm-workspace.yaml` + Lockfile.
- [ ] `packages/mini-app-shell/` ist untracked bzw. noch nicht Teil eines Releases — `fuel-dev` hält eine vendored Kopie (`vendor --check` zeigt Drift).
- [ ] `bin/learn-release` ist eine fremde, ungetrackte Datei in `~/vitalos` und wird bei `vos-ship` nicht mitcommittet; prüfen, ob sie entfernt oder getrackt werden soll.
- [ ] **Coach-Deploy-CI-Fix:** Der Preview-Deploy für `coach-dev` ist fehlgeschlagen, da das Submodul `daniel-vitaltrainer-firebase` (privates Repo) nicht ausgecheckt werden konnte. Entscheidung offen: (1) Read-only Deploy-Key in `daniel-vitaltrainer-firebase` und Secret `WEBSITE_DEPLOY_KEY` in `coach-dev` anlegen, (2) Personal Access Token als `GH_SUBMODULE_TOKEN` in `coach-dev` eintragen, oder (3) Submodul als externes Dependency-Target anbinden.

## Archiv: Gemini-Reviews (Oktober 2026 — konsolidiert)

Historische Review-Feststellungen aus den Oktober-Sessions wurden konsolidiert:
- **Verifikation & Tests:** Fehlende Browser-/Gerätetests für migrierte Schemata (Profile, Geräte) und UI-Features (Pulse, Hub) wurden in den nachfolgenden Testläufen (u. a. Emulator-Runden 1 & 2 für Fokus Stufe 0/1) adressiert.
- **Rules & Auth:** Firestore-Rules für Journal, Coach und TractionDaily wurden per modulspezifischem Rules-Build und zentralem Deploy (41319760105) verifiziert.
- **CI/CD & Submodule:** Lockfile-Synchronisation und Standalone-Deploy-Pfade (vos-ship, vos-release) wurden etabliert; redundante Pre-Push-Deploys zugunsten von CI-Pipelines deaktiviert.

- [ ] #21 Kontaktadresse mergen; deleteOwnAccount auf vitalos-prod (Owner-Terminal falls nötig)

**Gemini-Review (potenzielle blinde Flecken, 2026-11-13):**
*   **Fehlende explizite Verifikation des `fetch`-Verhaltens:** Obwohl der Server an `127.0.0.1` gebunden wurde, wird nicht explizit bestätigt, dass die UI die Markdown-Dateien auch tatsächlich erfolgreich von diesem lokalen Ursprung abruft (Screenshots prüfen primär das Layout).
*   **Inkonsistente Portnummer beim Aufräumen:** Der `pkill`-Befehl versucht, einen Server auf Port `8766` zu beenden, obwohl der in der README und für die UI vorgesehene Port `8765` ist.

## 2026-11-13 07:06 CET — CEO-Folgepunkte (CTO-Linie)

- [x] Bestehende Pages-/Journal-CI-Befunde `43335029283` / `43343151315` einordnen; Strukturangaben in `docs/UNIFIED-PRODUCT.md` angleichen (Details letzte CEO-SEKTION). Keine Gate-Freigabe. — AL 2026-11-13 Nachmittag: beide Reds durch grüne Folgeläufe abgelöst (Pages `43412923585`, Journal `43431548812` nach Biome-Ignore-Fix); Besitz-Tabelle UNIFIED-PRODUCT auf Symlink/Legacy-Archiv/`master` angeglichen.

## 2026-11-13 (Repo-Zustand vitalos)

- [ ] **`vitalos`**: `master` liegt 2 Commits vor und 2 zurück gegenüber `origin`. Die Pointer `6pack-app`, `src/apps/plan` und `skills-app` sind modifiziert. Dies ist ein aktueller Drift, der geprüft und behoben werden sollte.

**Gemini-Review (potenzielle blinde Flecken, 2026-11-13):**
*   **Unverifizierte Verifikation:** Die Selbstzusammenfassung des "Lagezelt-UI" berichtet "Verifikation: Screenshots...", obwohl die Ausgabe direkt danach angibt, dass die benötigten Tools (`Playwright-MCP`, `thorium-browser`) nicht gefunden wurden, was auf eine fehlgeschlagene oder unvollständige Verifikation hindeutet.
*   **Falsche Annahme über Code-Eigentümerschaft:** Claude behauptete, uncommittete Löschungen und Gitlinks in `coach-dev` seien "nicht von mir", was der Nutzer umgehend korrigierte ("Das ist von mir. waren nur die löschungen der dopplungen vom forken"). Dies zeigt eine ungeprüfte

## Aktiv (max. 5)

- [ ] Uncommittete Portal-Dateien (`bin/vos-portal` und Stash mit Lockfile-Änderung) in `~/vitalos`-Checkout committen.
- [ ] Video-Upload auf dem Handy testen (angemeldet ein Video an einer Übung hochladen und prüfen, ob es abspielt).

**Gemini-Review (potenzielle blinde Flecken, 2026-11-21):**
*   **Fehlende `vitalos`-Dateimodifikationen:** Die Transkription zeigt nicht die konkreten Schritte, wie `storage.rules` in das `vitalos`-Repo eingefügt und dessen `firebase.json` (falls nötig) angepasst wurde. Die Zusammenfassung behauptet diese Aktionen als erledigt, aber die Ausführung in `vitalos` selbst ist im Protokoll nicht ersichtlich, nur der erfolgreiche Push und Deploy.
*   **Ungeprüfte Annahme zur `vitalos`-CI-Konfiguration:** Der erfolgreiche automatische Deploy der Storage-Regeln setzt voraus, dass der `deploy-firestore-rules.yml`-Workflow in `vitalos` bereits entsprechend erweitert wurde. Die Transkription zeigt nicht, wie Claude diese Erweiterung vorgenommen hat, sondern nur den erfolgreichen CI-Lauf, was eine vorherige, nicht gezeigte Konfigurationsänderung in `vitalos` impliziert.
*   **Ungetesteter kritischer Pfad:** Der Video-Upload auf dem Handy, ein zentraler Anwendungsfall des Features, wurde explizit als "noch offen" markiert und nicht im Rahmen der Session verifiziert.

## 2026-11-28 — App-Shell: Fehlerbehebung nach Top-down-Review

- [x] Deep-Link-Roundtrips, unbekannte Routen und lokale Fuel-Anmeldung korrigieren.
- [x] Gemeinsamen Query-Cache beim Kontowechsel leeren; persönliche Shell-/Fuel-Werte pro UID sichern; verspätete Hydration abweisen.
- [x] Wochenmarkierungen nach Schreibaktionen aktualisieren; Datumswechsel und Profilname korrigieren.
- [x] Abschließende Firebase-/Local-Builds, 19 Regressionstests und isolierter Desktop-/Mobile-Smoke grün; Pulse zeigt den ausgewählten historischen Tag.
- [x] Ergebnisse lokal dokumentiert und scoped committed. Kein Push/Deploy.

## 2026-11-28 — Verschachtelte Fitness-Navigation

- [x] Review-Routenbindung und abweichende IDs Logbuch/Protokoll prüfen.
- [x] Session → Skills/6Pack und Review → Muskeln/Readiness korrigiert; echte Browser-Klicks bei Desktop/Mobil ohne Laufzeitfehler.
- [x] Untertab-Regressionen, private Shell-/vos-fitness-Builds und lokales Ergebnislog abgeschlossen; Änderungen lokal committed.

## 2026-11-28 — Integrations-Nachwehen Fitness / Core / Logbuch

- [x] Veraltete Skills-Quellen gegen gemeinsame Quelle `6pack-app/skills` abgleichen und Wrapper/Resolver/CSS nachziehen.
- [x] Skills/6Pack als Fitness-Unterbereiche mit Rückweg integrieren; Review, Logbuch-/Protokoll-IDs und verschachtelte Links korrigieren.
- [x] vos-fitness: Session-Links und Menü für Skills/6Pack ergänzen, mit Workout-Logging und Rückweg.
- [x] Fitness-Quellfix für Chronik-Verwaltung geprüft: Bearbeiten, Datum ändern, Löschen mit vollständigem Dokument; Shell Local/Firebase gebaut und Klickpfade abgenommen.
- [ ] Veröffentlichung/Integration der lokalen Fitness-Commits separat; src/apps/fitness-Pin bleibt unverändert.
- [x] Prod/TWA/APK nach späterem Owner-Auftrag geprüft: Produkt-Hosting veröffentlicht, fünf TWA-Entwürfe gebaut; offene Release-Schritte in prod/NEXT.md.

- [x] Produkt-Shell und Produkt-Fitness: Navigation/Logbuch-Fixes und Firebase-Konfigurationspfade nachgezogen; Builds und Isolation geprüft.
- [x] Produkt-Shell und Produkt-Fitness veröffentlicht; Fitness-TWA-Debug-APK und unsigniertes AAB gebaut.
- [ ] Fitness-TWA: Release-Signing und Digital Asset Links einrichten; Android-Geräteabnahme durchführen.

- [x] TWA-Familie VitalOS/Fitness/6Pack/Fuel/Skills: fünf getrennte Debug-APKs und unsignierte AABs gebaut; Paketkennungen, URLs, Herkunft, Provider und Signaturen geprüft. Folgearbeit: prod/NEXT.md.

- [x] 2026-12-01 Habits/Journal: Journal PR #78 nach grünem Pflichtcheck gemergt; veröffentlichter Stand c582bf3, Journal Check und Firebase-Live-Deploy erfolgreich. Autorisierter Shell-Pin auf c582bf3 übernommen; Shell-Liveprüfung folgt separat.
- [ ] In Arbeit im Branch `refactor/apps-layout` (2026-12-04), Owner-Idee 2026-12-01: `src/` nach `src/shell/`, Modulpfade nach `apps/<name>/` ohne Suffix; als separaten mechanischen Pfadwechsel prüfen, nicht mit Datenverhalten vermischen.

## 2026-12-04 — Repo-Konsolidierung

- GitHub-Archivierung separat abschließen: alte PRs/Issues zuordnen, lokale Änderungen sichern, historische Nachbar-Checkouts insbesondere in Plan-CI entfernen. Die Shell benötigt nur noch fünf Owner-Repos.

## 2026-12-04 — Installation and repository retirement

- [ ] Publish Plan/Fitness/Journal PWA correction commits through their existing checks; then update relevant shell pins and publish the prepared slash redirects.
- [ ] Authenticated same-account round-trip and real multi-install push acceptance: verify foreground/background ownership and cross-origin duplicate reminder behavior.
- [ ] Close superseded legacy PRs and archive the named repos only after the remaining acceptance; retain unique local work. See docs/APP-INSTALLATION-AUDIT.md.
## 2026-12-04 — Apps-Layout-Branch

- Mechanischer Umbau im separaten Worktree: `src/shell/` und fünf `apps/<name>`-Submodule; keine zusätzliche Shell-Ebene.
- [x] Fitness-Kompatibilität veröffentlicht und akzeptiert: PR153/PR168, master `ea0cd185`; kein lokal-only Gitlink.
- Vor Merge aktuellen master integrieren, Builds wiederholen und lokale Services/Boot-Registry auf alte Quellpfade prüfen. Hauptcheckout wurde nicht umgestellt.
- [x] Fitness-KB auf Owner-Auftrag per gh nach `Vital-OS/fitness` übertragen; Ziel geprüft, lokaler Remote und KB-CI-Referenzen im Umbau-Branch aktualisiert. Andere Consumer separat nachziehen.
- Nachweise und Grenzen: `docs/APPS-LAYOUT.md`.
