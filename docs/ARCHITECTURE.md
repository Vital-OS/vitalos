# VitalOS Architecture

Diese Seite ist der Einstieg in die Architektur- und Betriebsdokumentation des
Meta-Repos. Private Shell und Store-Produkt sind getrennte Firebase-Ziele; App-
Quellcode liegt in den zuständigen App-Repositories und wird als Gitlink
eingebunden.

## Zuständigkeiten und Referenzen

- Repo-Struktur, Shell, Apps und Gitlinks: [APPS-LAYOUT.md](APPS-LAYOUT.md).
- Build-, Integrations- und Releasewege: [DEPLOYMENT.md](DEPLOYMENT.md).
- Private Shell Firebase-Konfiguration und Ziele: [FIREBASE.md](FIREBASE.md).
- Cloud Functions und deren Quellcode-Owner: [CLOUD-FUNCTIONS.md](CLOUD-FUNCTIONS.md).
- Store-/Produkt-Firebase: [prod/docs/FIREBASE.md](../prod/docs/FIREBASE.md).

## Grundgrenzen

- `src/shell/` ist die private Shell. `prod/src/` ist das eigenständige
  Store-Produkt.
- `src/apps/*` sind App-Gitlinks. Fachliche App-Änderungen und deren Doku
  gehören ins jeweilige App-Repo; der Meta-Pointer ist ein separater Schritt.
- Firebase Hosting, Firestore Rules, Functions und native Store-Veröffentlichung
  haben getrennte Ziele und Nachweise. Ein erfolgreicher Build oder Deploy eines
  Ziels belegt nicht den Zustand der anderen.
- Vor Änderungen aktuelle Konfiguration und Workflow-Pfade prüfen; die
  Referenzdokumente beschreiben Zuständigkeiten und ersetzen keinen Live-Check.
