# VitalOS Cloud Functions

## Architektur und Quellen

Cloud Functions haben mehrere Owner. Dieses Meta-Repo besitzt Firebase Rules
und kann Functions-Quellen externer Backend-Repositories einbinden; App-Gitlinks
sind nicht automatisch Function-Quellen. Vor Änderungen zuerst die konkreten
Workflow-Pfade, Firebase-Konfiguration und Quellpfade verfolgen.

- Push- und App-Function-Überblick: [PUSH-FUNCTIONS.md](PUSH-FUNCTIONS.md).
- Source-Layout und Migration: [FUNCTIONS-SOURCE-MIGRATION.md](FUNCTIONS-SOURCE-MIGRATION.md).
- Gen-2-Laufzeit und Migration: [FUNCTIONS-GEN2-MIGRATION.md](FUNCTIONS-GEN2-MIGRATION.md).
- Produktziel `vitalos-prod`: [Produkt-Firebase-Runbook](../prod/docs/FIREBASE.md).
- Fuel Functions im zuständigen App-Repo: `fuel-dev/CLOUD-FUNCTIONS.md`.

## Deploy-Grenzen

Rules, private Shell Functions, Produkt Functions und Hosting sind getrennte
Deploy-Ziele. Vor einem Release für jede Function den tatsächlichen Quellpfad,
Firebase-Projekt, Workflow und Secret-Namen verifizieren. Ein Shell- oder
Hosting-Deploy belegt keinen Functions-Deploy. Keine Secrets oder lokalen
Service-Account-Inhalte dokumentieren.

Jede Änderung an Function-Triggern, Datenpfaden, Auth-Prüfungen oder Payloads
muss sowohl hier als auch im fachlich zuständigen Quell-Repo beschrieben werden.
