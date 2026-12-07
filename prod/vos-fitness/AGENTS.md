# AGENTS.md — Fitness-Produktwrapper

Dieser Ordner gehört zu `~/vitalos/prod`, nicht zu einem eigenen Repository.
Es gelten `../../AGENTS.md` und `../AGENTS.md`. Fitness-, Plan-, 6Pack- und
weitere App-Quellen kommen aus den gemeinsamen Submodulen im Meta-Repo-Root;
keine zusätzlichen App-Kopien hier anlegen.

Der vollständige Frontend-Einstieg kommt aus `../../vos-fitness/src/main.jsx`.
`src/main.jsx` ist nur der Import dieses Einstiegs; hier keine UI-Komponenten,
Styles oder Pulse-Kopien anlegen. Die gemeinsame Oberfläche und ihr Verhalten
werden ausschließlich in `../../vos-fitness/src/` gepflegt. Produkt-Firebase,
Buildkonfiguration und Hosting-/TWA-Ausgabe bleiben hier getrennt konfiguriert.
Fachliche App-Änderungen gehören weiterhin ins zuständige Dev-Repo.

Den Produkt-Build vom Meta-Root mit `pnpm --filter @vitalos/product run
build:fitness:product` ausführen. Die TWA-Webvorbereitung heißt im Root
`pnpm run product:build:twa`; Paket-/Fingerprint-Werte werden dafür zusätzlich
benötigt. Wrapper-Webausgabe: `prod/vos-fitness/dist-firebase`.
Die native TWA-Quelle liegt in `../platforms/fitness-twa`.

Produkt-Firebase ist ausschließlich `vitalos-prod`. Das geerbte lokale
`firebase.json` des Wrappers nennt den privaten Legacy-Weg und darf nicht für
das Produktdeploy verwendet werden. Zuständig ist `../firebase.product-fitness.json`.
Ein Build beauftragt keinen Deploy und keinen Testlauf.

Bei UI-/Importänderungen Vite-Aliase, Tailwind-Quellpfade und zuständige Doku
zusammen pflegen; nur eigene Dateien committen. Produktstatus und Release-Weg:
`../docs/PRODUCT-CHECKOUT.md`, `../docs/FIREBASE.md`,
`../docs/STORE-PUBLISHING-PLAN.md`.
