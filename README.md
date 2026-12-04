# VitalOS

Ein Meta-Repository für die private VitalOS-PWA und die Store-Produktvariante.
Beide verwenden dieselben gepinnten App-Submodule. Produkt-Firebase und native
Paketierung bleiben eigene Build- und Release-Ziele.

```text
src/                       private Shell
apps/fitness/, apps/fuel/…    gemeinsame App-Submodule
prod/src/                  Store-Shell: Observe / Operate
prod/android/, prod/ios/    gemeinsames natives Produkt
prod/platforms/fitness-twa/ TWA-Familie: VitalOS/Fitness/6Pack/Fuel/Skills
pnpm-workspace.yaml        gemeinsamer Workspace einschließlich prod
pnpm-lock.yaml             gemeinsamer Abhängigkeitsstand
```

## Einstieg

| Aufgabe | Zuständige Doku |
| --- | --- |
| Ausführlicher Arbeitsstand, Nachweise und offene Abnahmen (28.11.2026) | [Session-Handoff](docs/ARBEITSSTAND-2026-11-28.md) |
| Repo-Rollen, Branches und erlaubte Edit-Orte | [AGENTS.md](AGENTS.md) |
| Gemeinsame Quellen, Befehle und Produkt-Pinning | [Produktstruktur](docs/UNIFIED-PRODUCT.md) |
| Produktstand und nächste Schritte | [Produktstatus](prod/docs/PRODUCT-CHECKOUT.md) |
| Produkt-Firebase, lokale Konfiguration, Deployment | [Firebase-Runbook](prod/docs/FIREBASE.md) |
| Android/TWA, Signing und Store-Release | [Store-Plan](prod/docs/STORE-PUBLISHING-PLAN.md) |
| Private App-/Shell-Veröffentlichung | [Deployment](docs/DEPLOYMENT.md) |

Der Umbau ist lokal auf `dev-product` integriert. Ein Branchname allein ist
kein Veröffentlichungsnachweis. Ein App-Update wird einmal über den jeweiligen
Dev-/Release-Weg in den gemeinsamen Gitlink übernommen; beide Varianten bauen
danach aus diesem Stand. Ein `product-*`-Tag kann einen geprüften Gesamtstand
festhalten. CI lädt seine gespeicherten Gitlinks ohne `--remote`.

`~/vitalos-prod` ist ein lokaler Symlink auf `~/vitalos/prod`. Der frühere
Checkout mit Artefakten und Koordinationsdateien ist unter
`~/vitalos-prod-legacy-2026-11-07` archiviert. Ein gelungener Umzug ist noch
kein neuer Android-Build oder Store-Release.

## Quellstruktur

Die private Shell liegt in `shell/src/`. Die fünf eigenständigen App-Repos
werden als Submodule unter `apps/{fitness,fuel,journal,relax,plan}` eingebunden.
6Pack/Skills gehören zu Plan, Habits zu Journal und Learn zu Fitness;
ihre Standalone-Einstiege bleiben erhalten. `prod/` verwendet dieselben
App-Pins und behält seine eigenen Produkt-, Firebase- und Native-Konfigurationen.
Details und Integrationscheckliste: [apps-Layout](docs/APPS-LAYOUT.md).
