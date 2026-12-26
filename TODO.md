# TODO — VitalOS

- [x] 2026-10-19: VitalOS- und Fitness-Pushes nach App getrennt; VitalOS nutzt
  eigenen Worker, Scope und Token-Lane. Lokal geprüft, noch nicht released.

- [x] Eingebettetes 6pack auf aktuellen Cloud-Sync bringen und vorhandenen Shell-Login weiterreichen.

- [x] 2026-10-17: Nutzer-Abnahme für Selfie-Sync Handy → Laptop und erfolgreiche Production-Veröffentlichung dokumentieren.

- [x] Offline-Cache über App-Updates erhalten: gemeinsame SW-Strategie, API-Migration, vollständiges Asset-Precache und sichere Installation.

- [x] 2026-10-17: Skills aus Fitness-Gitlink auf Production veröffentlichen (eigene Skills-PWA plus Fitness-Host).

- [x] 2026-10-21: 6Pack-Changelog universalisieren, gemeinsame Quelle für VitalOS/Habits/6Pack und Vendor-CLI bereitstellen.

- [x] 2026-10-21: Im Shell-Betrieb einen gemeinsamen VitalOS-Changelog mit App-Änderungen und zentraler Bestätigung nutzen.


## 2026-10-30 — Fuel-Scanner-Release: Firebase-Messaging-Vertrag

- [x] Fehlenden `messaging`-Export im gemeinsamen Shell-Firebase-Layer für eingebettetes Fuel ergänzen, Browserunterstützung vor Initialisierung prüfen und bestehenden asynchronen Getter erhalten.
- [x] Regressionstest für unterstützten Browser, fehlende Unterstützung und fehlschlagende Support-Prüfung; im Shell-CI-Workflow ausführen.
- [x] Vollständiger lokaler `pnpm run build:firebase` erfolgreich.
- [x] Shell-CI 41051683942 mit Fix 2e69ba3 erfolgreich; Live-Bundle enthält Foto-Warteliste/Etikett/Katalogübernahme, frischer Browser rendert ohne unbehandelte JS-Fehler.

## 2026-11-01 — Coach ship

- [x] vos-ship coach ergänzen, standalone Coach mit veröffentlichtem Plan-Pin ausliefern, gemeinsame App-Rules aus VitalOS deployen und Live-SHA prüfen.

## 2026-11-10 — CEO-Dispatch #003

- [ ] C-010 Play Console Closed-Test-Track `com.vitalos.app`: Owner-Klickliste (15 Punkte, Status, Lieferant) in `prod/docs/PLAY-CLOSED-TEST-CLICKLIST.md`. Track-Existenz unbekannt. Kein Console-Klick und kein Upload aus diesem Auftrag.
- [ ] C-011 Live-Smoke nach Live-Deploy (Shell, Journal, 6Pack, Fitness): Tabelle und Regel in `docs/LIVE-SMOKE.md`. Smoke-PRs blockieren keinen Merge und sind erst nach Merge aktiv. Journal-Live ist bei der Probe rot (Syntaxfehler, leeres Root), letzter Deploy-Lauf war grün.

## 2026-11-11 — C-013 Datenschutz und Kontolöschung

- [x] Öffentliche Seiten: `/datenschutz` ist ein Hosting-Redirect 301 auf `https://vitalos.at/vitalos/datenschutz`. `/konto-loeschen` bleibt statisches HTML in `prod/public` und `public`, Rewrite vor dem SPA-Fangnetz.
- [x] Callable `deleteOwnAccount` in `prod/functions` löscht nur die Firestore-Bäume der aufrufenden uid und danach den Auth-Nutzer. Tests mit nachgebautem Firestore, kein Lauf gegen echte Daten.
- [x] Öffentliche Kontaktadresse: `nimmdaniel@gmail.com`. Ort des Verantwortlichen: 1030 Wien, Österreich, ohne Straße. Owner-Freigabe 2026-11-12. Der übrige Datenschutz-Wortlaut ist der Store-Text aus master (Stand 2026-11-12).
- [ ] Blocker: Function-Deploy nach `vitalos-prod` gehört nicht zum Shell-Auto-Deploy. Ohne ihn hat der In-App-Knopf keine Serverwirkung. Weg dafür ist `deploy-delete-own-account.yml` (`workflow_dispatch`, `dry_run` standardmäßig true, nur `functions:vitalos:deleteOwnAccount`). Lauf und Prüfung an einem neuen Wegwerfkonto sind offen. Nie bestehende Personenkonten.

## 2026-11-11 — C-015 Data Safety und AAB

- [x] C-015 Repo-Anteil (2026-11-12 AL): Data Safety / Werbung / Prüferanleitung in `prod/docs/DATA-SAFETY-ANSWERS.md`; Klickliste 7/11/12 bereit; Punkt 13 AAB lokal bereit — Pfad `prod/android/app/build/outputs/bundle/release/app-release.aab`, SHA-256 `682c7ed6557743a3b816bf01434a709f17149f530fef6c8b6b2c22921723865b` (CN VitalOS Product, jarsigner OK). Kein Play-Upload aus diesem Auftrag → Owner.

# TODO — VitalOS

## 2026-11-11 — C-013 Datenschutz und Kontolöschung

- [ ] Blocker: Function-Deploy nach `vitalos-prod` gehört nicht zum Shell-Auto-Deploy. Ohne ihn hat der In-App-Knopf keine Serverwirkung. Weg dafür ist `deploy-delete-own-account.yml` (`workflow_dispatch`, `dry_run` standardmäßig true, nur `functions:vitalos:deleteOwnAccount`). Lauf und Prüfung an einem neuen Wegwerfkonto sind offen. Nie bestehende Personenkonten.

- [x] 2026-12-04: Repo-Anbindungen der Shell auf fünf Owner-Repos konsolidieren; Plan enthält Training/6Pack/Skills, Fitness enthält Learn, Journal enthält Habits. Alte lokale Checkouts erhalten.

- [ ] Architektur: Git-Submodule und pnpm-Workspace in Einklang bringen. Apps als Downstream-Dateien statt Gitlinks (Dev-Repos bleiben Quelle), ein Lockfile, zentrale node_modules. Stand und Optionen in Issue #147 (Vital-OS/vitalos), Doku-Drift in #148.
