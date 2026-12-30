# VitalOS private Firebase

Diese Seite dokumentiert das Firebase-Ziel der privaten Shell. Die Quell-
Konfiguration liegt in [`firebase.json`](../firebase.json), die Projekt- und
Hosting-Zuordnung in [`.firebaserc`](../.firebaserc). Der private Shell-Deploy
verwendet `fitness-aos`; die Store-Linie `vitalos-prod` ist getrennt und in
[prod/docs/FIREBASE.md](../prod/docs/FIREBASE.md) beschrieben.

## Zuständigkeiten

- Die Meta-Repo-Konfiguration besitzt private Shell Hosting-Ziele und die
  zusammengesetzten Firestore Rules.
- App-Repos besitzen ihre jeweiligen Hosting-Konfigurationen. Änderungen an
  App-Quellen und App-Firebase-Zielen sind in deren `AGENTS.md` und Firebase-
  Dokumentation nachzuhalten.
- Rules werden aus diesem Repo zusammengesetzt und veröffentlicht. Regeln nicht
  aus einem App-Repo deployen.
- Cloud Functions sind separat dokumentiert in
  [CLOUD-FUNCTIONS.md](CLOUD-FUNCTIONS.md); Hosting-Erfolg belegt keinen
  Functions-Deploy.

## Änderungen und Releases

Bei Änderungen an Projektalias, Hosting-Targets, Rules-Quellen oder Workflow-
Zuordnung diese Datei im selben Commit aktualisieren. Vor einem Deploy das
konkrete Projekt, Target und Workflow prüfen. Private Shell und Store-Produkt
verwenden getrennte Projekte und Deploy-Secrets; keine Werte von Secrets in
Dokumentation oder Logs aufnehmen.
