# Trainings-App aus Fitness herauslösen

## Umsetzung am 22. Dezember 2026

- [Training](https://github.com/Vital-OS/training-dev) ist privat. Der Gitlink
  `src/apps/training` zeigt auf `e52b5de`. Der bestehende Checkout mit
  Onboarding und v1 ist dorthin umgezogen. Die bisherigen Pfade sind Aliase.
- Die Session-Historie aus Fitness `f408e8ce` ist über den Split `48dc675`
  eingebunden. Der Pfad bleibt `src/views/Session`. Ein separates Vite-Bundle
  ergänzt die bisherige PWA um `/session.html`. Die Shell nutzt vorerst Fitness.
- Der gemeinsame Build enthält die eingefrorene v1. Die 17 eingebauten Tests
  prüfen die bisherige Plan- und Satzlogik. Ein echter Konto- und Offline-Durchlauf
  steht aus. Der Demo-Modus schreibt keine Sessions.
- [Fitness-PR #224](https://github.com/Vital-OS/fitness-dev/pull/224) entfernt das Hosting-Ziel
  aus Konfiguration, Skripten und Workflow-Matrix. Erst nach dem Merge ist
  die alte Veröffentlichungsquelle auf master abgeschaltet.
- Fitness bleibt zuständig für Logbuch, Review, Atlas, Touren, Setup,
  Anamnese, Fokus, Learn und die bestehende Fitness-App. Vor dem Einfrieren
  je Ziel Nachfolge oder Stilllegung entscheiden. Der neue Fitness-Client
  braucht noch einen eigenen Funktionsumfang und eine Hosting-Entscheidung.
- Vor der manuellen Veröffentlichung den Abnahmeabschnitt unten abarbeiten.
  Für den Rückweg den letzten funktionierenden Hosting-Release verwenden.
  `vos-logbuch` bleibt verfügbar, auch für lokal gespeicherte Entwürfe.

## Ursprünglicher Plan und Ausgangsstand

## Zielbild

- `training-dev` wird die eigenständige Klienten-Trainings-App: Plan-Onboarding,
  heutige Einheit und Krafttraining-Tracking.
- Die Session aus `fitness-dev` wird mit ihrer Git-Historie herausgelöst und in
  diese App integriert. Krafttraining ist der Hauptfall; vorhandene Cardio-Daten
  und die wenigen Cardio-Abläufe bleiben les- und nutzbar.
- `vos-training.web.app` bleibt die kanonische Adresse. Die bestehende
  Klienten-App und ihre v1-Referenz bleiben erreichbar.
- `fitness-dev` wird nach der Migration als Legacy-Quelle eingefroren. Eine
  neue, schlanke Fitness-App entsteht anschließend separat und übernimmt keine
  ungeprüften Alt-Abhängigkeiten.
- Plan-Veröffentlichung bleibt in `plan-dev`; die KB bleibt im eigenständigen
  Repo `Vital-OS/fitness`; 6Pack und Core Skills bleiben in `6pack-dev`.

## Verifizierter Ausgangsstand

1. `fitness-dev/src/views/Session/` ist ein historisch gewachsener React-Bereich
   mit 258 Änderungen in seiner Pfad-Historie. Er umfasst Kraft- und
   Cardio-Modus, mehrere Sessions pro Tag, Autosave, Übungssuche, Vorwerte,
   Plan-Übergabe, lokale Speicherung und Firestore-Sync. `ARCHITECTURE.md`
   beschreibt bislang retrospektives Logging. Für die neue Produktdefinition
   ist Krafttraining der Kern; Cardio bleibt ein kompatibler Nebenpfad.
2. Der lokale Git-Checkout `~/.local/dev/vos-training` existiert bereits
   (Branch `master`, HEAD `ceb02db`). Er hat noch kein GitHub-`origin`, aber
   lokale Remotes zu Fitness und Plan. Er enthält eine neue Vanilla-JS-App unter
   `app/`, eine eingefrorene v1 unter `v1/`, eigene Build-/Deploy-Skripte und
   `PRODUCT.md`. Der Stand dokumentiert v2 als am 9. Dezember live deployed und
   Deploys als manuell.
3. Die Quellen verwenden momentan widersprüchliche Zuordnungen für denselben
   Firebase-Hosting-Site-Namen:
   - In `fitness-dev/scripts/miniapps.json` baut `training` aus `client-plan/`
     nach `vos-training`; `logbuch` baut den Session-Tab nach `vos-logbuch`.
   - Der eigenständige `vos-training`-Checkout baut `app/` nach `vos-training`.
   - Damit gibt es zwei mögliche Build-Quellen für `vos-training`. Der alte
     Fitness-Miniapp-Workflow darf nach der Übernahme nicht mehr versehentlich
     den neuen Build überschreiben.
4. Die neue `vos-training`-App verwaltet Plan-Abschlüsse unter
   `fitness/{uid}/macrocycles/{planId}/completions/{date}` und Antworten unter
   `planResponses/...`. Die Session-Funktionen speichern zusätzlich unter
   `fitness/{uid}/sessions`. Das sind getrennte bestehende Verträge; eine
   Migration oder Zusammenführung der Daten ist nicht Teil des Splits.
5. Firestore-Regeln haben ihre Source of Truth im VitalOS-Root. Der neue
   Trainings-Client darf sie nicht aus einem neuen App-Repo deployen.
6. Die Arbeitskopien haben relevante bestehende Änderungen in Fitness
   (`apps/kb`, `firebase.config.js`, `scripts/portal.mjs`, `ABTEILUNG.md`),
   6Pack (`video-control`-Gitlink), Plan (`scripts/portal.mjs`) und VitalOS.
   Diese Änderungen bleiben bei allen Phasen unangetastet.

## Zielstruktur

```text
training-dev/
  app/                 bestehende Mein-Training-App und Onboarding
  session/             aus Fitness herausgelöste Session-Oberfläche
  adapters/            Auth, Firestore, Offline-Speicher, Übungs-/Planverträge
  v1/                  eingefrorene alte PWA, Pfad bleibt erreichbar

fitness-dev/           eingefrorener Legacy-Bucket nach abgeschlossener Ablösung
fitness-app/           späterer Neuaufbau; Name, Repo und Hosting noch festzulegen
plan-dev/              Plan-Editor und veröffentlichte Pläne
6pack-dev/             6Pack und Core Skills
Vital-OS/fitness        Anatomie-/Übungs-KB
```

Die Session-UI bleibt als React-Code aus der bisherigen App erhalten. Da
`vos-training/app/` heute Vanilla JS mit esbuild ist, darf die Integration nicht
still einen Framework-Neubau voraussetzen. In der ersten Architekturentscheidung
sind ein kleiner separat gebauter Session-Bundle und ein gemeinsamer Vite-Host
zu vergleichen. Empfehlung für den Start: die bestehende v2-Oberfläche samt
Onboarding erhalten und Session als klar abgegrenzten Einstieg ergänzen; erst
später über eine vollständige Shell-Migration entscheiden.

## Migrationsphasen

### 0. Doppel-Deploy beseitigen und Baseline festhalten

- `training-dev` aus dem existierenden `~/.local/dev/vos-training`-Checkout
  weiterentwickeln; vor dem Anlegen des GitHub-Remotes dessen Commits und lokale
  Fitness-/Plan-Remotes festhalten.
- `fitness-dev`-CI für `vos-training` so abgrenzen, dass sie während der
  Migration nicht gegen den neuen Build deployt. `vos-logbuch` bleibt bis zur
  Ablösung beim bisherigen Session-Build.
- Hosting-Site, Projekt `fitness-aos`, Build-Ausgabe, Root-Pfad, `/v1/`,
  Manifest, Icons und Service-Worker als Kompatibilitätsvertrag dokumentieren.
- WIP in den betroffenen Checkouts separat sichern; kein Reset, kein
  Submodul-Update und kein Parent-Pin-Bump als Teil dieses Schritts.

**Gate:** Es gibt genau einen freigegebenen Deploy-Owner für
`vos-training.web.app`; die bestehende Live-App und `/v1/` bleiben erreichbar.

### 1. Session-Quellgrenze bestimmen und Git-Historie splitten

- `git subtree split` auf `fitness-dev/src/views/Session` ausführen und den
  erzeugten Commit als historische Quelle für `training-dev/session/` verwenden.
  Der Split enthält die Session-Pfad-Historie, aber nicht automatisch ihre
  geteilten Abhängigkeiten.
- Vor dem Import die tatsächliche Import- und Datenabhängigkeit erfassen:
  Session-CRUD (`src/lib/db`), lokale/offline Speicherung, Session-Runtime-Drafts,
  Übungssuche/KB, Plan-Gate, Auth, gemeinsame Komponenten und CSS.
- Diese Abhängigkeiten einzeln als `training-dev`-Adapter übernehmen oder über
  stabile kleine Verträge beziehen. Keine Fitness-Gesamt-App und keine fremden
  Gitlinks als versteckte Laufzeitvoraussetzung mitnehmen.
- Tests und Datenformate mit der Quelle übernehmen; den Session-View nicht
  vorzeitig aus Fitness löschen.

**Gate:** Training kann Sessions aus `fitness/{uid}/sessions` mit denselben
UIDs lesen und schreiben; lokale/offline Einträge bleiben zuordenbar.

### 2. Bestehendes Mein Training mit Session verbinden

- Die vorhandene `app/`-PWA als Plan-Onboarding und Klienten-Einstieg erhalten.
- Session bekommt einen eigenen klaren Einstieg in derselben Trainings-App.
  Keine doppelte Speicherung desselben Abschlusses: Macrocycle-Completion und
  Session-Dokument bleiben getrennte Signale, bis ein expliziter Datenvertrag
  eine Verbindung definiert.
- Plan-Editor und Zuweisung bleiben in `plan-dev`; der Trainings-Client liest
  veröffentlichte Pläne und schreibt weiter in die vorhandenen Completion- und
  `planResponses`-Pfade.
- Die App bleibt krafttrainingszentriert. Cardio-Sessions und vorhandene
  Cardio-Felder müssen erhalten bleiben, bekommen aber keine eigene
  Produktnavigation oder Ausbau-Roadmap.

**Gate:** Neue Nutzer können sich anmelden und den Kein-Plan-Zustand sehen;
zugewiesene Nutzer können Plan, Satz-Tracking und manuelles Session-Logging
verwenden. Vorhandene Session-Daten bleiben unverändert lesbar.

### 3. Repo- und Release-Eigentum umstellen

- GitHub-Repo `training-dev` für den bestehenden Produkt-Checkout anlegen und
  dessen Historie erhalten; erst danach neue Gitlinks setzen.
- Den Training-Gitlink in VitalOS aufnehmen und die VitalOS-Workspace-, Resolver-,
  Firebase- und Changelog-Konfiguration auf den neuen Root ausrichten.
- `vos-training` nur noch aus `training-dev` deployen. Den alten
  `fitness-dev`-Training-Build und seinen Hosting-Eintrag erst nach erfolgreicher
  Übergabe entfernen.
- `vos-logbuch.web.app` zunächst als kompatiblen Einstieg erhalten. Nach
  Prüfung installierter PWAs und Deep Links entweder auf den Session-Einstieg in
  `vos-training` weiterleiten oder als schlanke Kompatibilitäts-Site behalten.
- Firestore-Regeländerungen weiter ausschließlich über VitalOS freigeben und
  deployen.

**Gate:** Ein CI-/Release-Lauf aus `training-dev` baut den gewünschten Stand;
kein Fitness-Workflow kann `vos-training` überschreiben; Login, Redirects,
Service Worker und alte Installationen funktionieren weiter.

### 4. Fitness als Legacy markieren und neue Fitness-App planen

- `fitness-dev` erst nach vollständiger Eigentumsinventur als Legacy markieren.
  Es enthält neben Session weitere Mini-Apps (Logbuch, Review, Atlas, Touren,
  Setup, Anamnese, Fokus, Learn). Ihre verbleibenden Hosts und Deploy-Owner
  müssen einzeln zugeordnet werden; nicht alle sind automatisch Teil von
  `training-dev`.
- Danach eine neue Fitness-App ohne alte Session-/Shell-Kopplung aufsetzen.
  Sie soll den Krafttrainings-Client sinnvoll ergänzen, nicht ein zweites
  Session- oder Plan-Backend schaffen.
- Vor dem Neuaufbau entscheiden: Repo-Name, VOS-Pfad, Hosting-Site, ob der
  Übungskatalog nur gelesen oder auch bearbeitet wird und welche Funktion neben
  `training-dev` tatsächlich zur Fitness-App gehört.
- Die bisherige Fitness-App, ihre Firestore-Daten und installierten PWAs nicht
  löschen. `fitness-dev` bleibt als Legacy-Referenz, bis sämtliche Verbraucher
  und Releases abgelöst sind.

## Abnahme vor Live-Umschaltung

- Plan-Onboarding, kein-Plan-Zustand, Anmeldung und echte Zuweisung funktionieren.
- Kraft-Sessions mit mehreren Übungen/Sätzen, mehrere Sessions pro Tag,
  Vorwerte, Autosave und Offline-Wiederkehr sind erhalten.
- Bestehende Session-Dokumente und Macrocycle-Abschlüsse werden nicht migriert,
  gelöscht oder doppelt geschrieben.
- Cardio-Ausnahmen bleiben sichtbar und speicherbar.
- `vos-training`-Root, `/v1/`, Manifest, Icons und Service-Worker sind geprüft;
  `vos-logbuch`-Altlinks haben einen getesteten Übergang.
- Plan-, 6Pack-, Core-Skills- und KB-Gitlinks bleiben auf ihren jeweiligen
  Eigentümer-Repositories.
- Der Fitness-Legacy-Status ändert sich erst, wenn alle verbleibenden
  Mini-App-Deploys einen aktiven Owner haben.

## Noch offene Produktentscheidungen

1. Ist `vos-training` der eine neue Einstieg, der Onboarding und Session unter
   einer App vereint? Dieser Plan nimmt das an, weil dort bereits die v2-PWA und
   der Onboarding-Fluss liegen.
2. Wird `vos-logbuch` nach der Übergangszeit Redirect oder eigenständiger
   Kompatibilitäts-Einstieg?
3. Wie heißt und wo lebt die neu aufzubauende Fitness-App? `fitness-dev` soll
   Legacy werden; deshalb darf der neue Fitness-Client nicht unbesehen wieder
   dort hineingebaut werden.
4. Soll `training-dev` die React-Session als getrennten Bundle-Einstieg in die
   bestehende Vanilla-App integrieren, oder ist ein Vite-/React-Shell-Neubau
   gewollt? Der Plan empfiehlt den getrennten Einstieg als risikoärmeren ersten
   Schritt.

