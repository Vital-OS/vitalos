# App-Quellen der VitalOS-Shell

Stand 2026-12-04. Gilt für private Shell, gemeinsame Produktquelle und Fitness-Wrapper.

| Funktion | Gitlink / Quelle |
| --- | --- |
| Fitness und Learn | `src/apps/fitness`, Learn unter `src/views/Learn` |
| Plan, Training, 6Pack, Skills | `src/apps/plan`, Core-Apps unter `training/6pack` |
| Journal und Habits | `src/apps/journal`, Habits unter `apps/habits` |
| Fuel | `src/apps/fuel` |
| Relax | `src/apps/relax` |

Die Gitlinks `learn-app`, `6pack-app`, `skills-app` wurden aus dem Index und
`.gitmodules` entfernt. Lokale Verzeichnisse, Git-Stores, unabhängige Dev-Repos
und dortige Änderungen bleiben unangetastet. GitHub-Archivierung ist ein
separater Schritt: zuerst offene Arbeit zuordnen und verbliebene Abhängigkeiten
in den Quellrepos prüfen. Insbesondere Plan-Master enthält noch historische
CI-Checkouts des alten 6Pack-Repos; dieser Shell-Umbau ändert diese CI nicht.

`packages/cross-app-aliases/mini-apps.mjs` löst alte Fitness-Imports auf Plan auf,
vereinheitlicht Runtime-Abhängigkeiten und liefert den Plan-Video-Worker.
Der Build bricht ab, wenn ein altes Repo oder die historische Trainingskopie
unter Fitness tatsächlich in den Modulgraph gelangt. Der Skills-Firebase-
Redirect, Push-Worker, Tailwind-Scans und Produkt-Firebase-Isolation verwenden
nun dieselben Plan-Quellen.

Release-Namen bleiben kompatibel: `skills`/`6pack` → `plan`, `learn` → `fitness`,
`habits` → `journal`. `--all` aktualisiert nur die fünf Owner-Repos.
Standalone-Hosting, Firestore-Daten und Produkt-Release-Gates ändern sich nicht.
