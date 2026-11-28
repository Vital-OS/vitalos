# VitalOS — Arbeitsstand, Entscheidungen und Weiterarbeit

Stand: 28. November 2026. Dieses Dokument fasst die Arbeiten dieser Session zusammen.
Es unterscheidet Quelländerung, Build, Veröffentlichung und praktische Abnahme.
Die angegebenen Revisionen und CI-Läufe bezeichnen den nachgewiesenen Stand dieser
Session; sie sind kein automatisch aktualisiertes Dashboard.

## 1. Ergebnis und verbleibende Grenze

Die private Shell und die Produktvariante haben reparierte Fitness-Navigation und
wieder eine nutzbare Logbuch-Verwaltung. Produkt-Fitness verwendet inzwischen den
vollständigen gemeinsamen Fitness-Einstieg. Fünf TWA-Varianten sind gebaut. Der
Google-Redirect und der gemeldete 6Pack-ReferenceError wurden behoben.

Die zuletzt bestätigte Produktrichtung lautet:

- **Observe:** Clarity Switch als einfacher Journaling-Einstieg.
- **Operate:** der anspruchsvollere, strukturierte AlphaOS-Zweig.
- Gemeinsame Einträge und Entwürfe; kein zweites Journal pro Modus.
- Ansichten sind keine Berechtigungen. KI-Budget und Entitlements bleiben
  serverseitig durchgesetzt.

Observe/Clarity ist implementiert und veröffentlicht. Operate behält die vorhandene
strukturierte Habits-/4B-/Journal-Funktionalität. Ein vollständiger AlphaOS-Prozess
wurde in dieser Session weder neu aufgebaut noch als abgeschlossen abgenommen.

Die wichtigsten noch offenen Arbeiten sind eine echte angemeldete KI-/Geräteabnahme,
der fachliche Operate-Abgleich und ein veröffentlichungsfähiger Android-Signing-/DAL-Weg.

## 2. Quellen, Projekte und tatsächliche Build-Einstiege

| Bereich | Quellort | Bedeutung |
| --- | --- | --- |
| Private VitalOS-Shell | ../src/ | Keine Observe-/Operate-Editionen in diesem App-Einstieg |
| Produkt-Shell | ../prod/src/ | Eigener abgeleiteter Shell-Einstieg mit Produktkonfiguration und Editionen |
| Gemeinsames Fitness-Frontend | ../vos-fitness/src/ | Einzige vollständige Pulse-/Fitness-Wrapper-UI |
| Produkt-Fitness-Einstieg | ../prod/vos-fitness/src/main.jsx | Importiert nur den gemeinsamen Fitness-Einstieg |
| Fitness-Fachcode | ~/dev/fitness-dev | Entwicklung auf dev; Integration über ../fitness-app |
| Journal-Fachcode | ~/dev/journal-dev | Entwicklung auf dev; Integration über ../journal-app |
| Smart-Log-Backend | ~/dev/backend/functions/journal/ | Eigenständig versionierte und deployte Functions |
| Native TWA-Familie | ../prod/platforms/fitness-twa/ | Gemeinsames Android-Projekt, fünf Gradle-Flavors |
| Capacitor-Shell | ../prod/android/ | Bestehender eigener nativer Weg; in dieser Session nicht neu gebaut |
| Früherer Produktpfad | ~/vitalos-prod | Lokaler Symlink auf ~/vitalos/prod |

**Wichtige Unterscheidung:** Nur Produkt-Fitness ist jetzt vollständig auf den
gemeinsamen Frontend-Einstieg zurückgeführt. Die gesamte Produkt-Shell in prod/src
wurde nicht mit der privaten Shell in src zu einer einzigen Implementierung
zusammengelegt. Die Produkt-Editionen sind weiterhin in prod/src implementiert.

### Produkt-Shell

    pnpm run product:build
      → prod/scripts/build-product-cloud.mjs
      → VITE_VOS_EDITION=store, Produktmodus und Produkt-Firebase
      → prod/index.html
      → prod/src/main.jsx
      → prod/src/App.jsx und prod/src/shell/*
      → prod/dist-store

Die gemeinsamen App-Module kommen aus den gepinnten Root-Submodulen.
Die eigenständigen Prototypen vos-observe beziehungsweise prod/vos-observe sind
nicht der Einstieg dieses Store-Builds.

### Produkt-Fitness

Der gesamte Inhalt von prod/vos-fitness/src/main.jsx ist:

    import '../../../vos-fitness/src/main.jsx'

Damit werden AppWrapper, Provider, Login, PulseApp, Seiten, Styles und die
gemeinsamen Fachkomponenten aus derselben Quelle wie beim normalen VOS-Fitness-Build
geladen. 13 zweite UI-Dateien wurden entfernt.

Die getrennte Produkt-Vite-/Buildkonfiguration bleibt nötig: Sie setzt das
Firebase-Projekt, ersetzt Firebase-Konfigurationsimporte, prüft die Isolation
und bestimmt die Hosting-Ausgabe. Gemeinsame Quellen bedeuten nicht automatisch
bytegleiche Ausgaben: Toolchain-Versionen und Buildoptionen unterscheiden sich
derzeit noch.

### Ziele

| Ziel | Firebase-Projekt | Hosting |
| --- | --- | --- |
| Private Shell | fitness-aos | https://vitalos.web.app |
| Privates VOS Fitness | fitness-aos | https://fitness-vos.web.app |
| Produkt-Shell | vitalos-prod | https://vitalos-prod.web.app |
| Produkt-Fitness | vitalos-prod | https://vitalos-fitness-prod.web.app |

Gemeinsame Quellen übertragen keine Accounts, Firebase-UIDs, Entitlements,
Functions oder Runtime-Daten zwischen den Projekten.

## 3. Private Shell: Audit und erste Korrekturen

Die erste Runde betraf die normale Shell. Die Änderungen wurden vor den späteren
Produktkorrekturen implementiert; daraus folgt keine pauschale vollständige
Gleichheit beider Shell-Codebäume.

Commit 3b893c8 korrigiert insbesondere:

- gemeinsamen Query-Client und Cache-Behandlung beim Kontowechsel;
- UID-bezogene Profil-/Fuel-Abfragen und Schutz vor verspäteter Hydrierung;
- doppelten UserProvider und Auth-Aufräumen;
- unbeabsichtigte Cloud-Schreibvorgänge aus lokalen Fuel-Spiegelungen;
- gemeinsame Invalidierung nach Aktivitätsänderungen;
- Hash-Fallbacks, Datumsübergabe und lokale Datumsvalidierung;
- Navigation-/State-Synchronisierung unter anderem in Fuel und Relax;
- passende Shell-Smokeprüfungen und Firebase-Initialisierung im Build.

Dateien zur Orientierung: src/shell/accountState.js, src/shell/hashState.js,
src/shell/activityChanges.js, src/shell/queryClient.js,
src/coach/db.js und src/shell/db/index.js.

**Abnahmegrenze:** Die frühe Browserprüfung verwendete isolierte Daten/Mocks.
Sie war kein angemeldeter Produkt-Test auf einem realen Android-Gerät.

## 4. Fitness: Navigation, Core/6Pack/Skills und Logbuch

### Navigation

Vorher konnten Untertabs zwar erscheinen, führten aber nicht zuverlässig zur
richtigen übergeordneten Route. Betroffen waren beispielsweise Session → Skills
oder 6Pack und Review → Muskeln/Readiness/Protokoll.

Commit 5ff67d2 verbindet die privaten Hosts wieder korrekt:

- eine kontrollierte Route statt auseinanderlaufender Shell-/Review-Zustände;
- Skills und 6Pack innerhalb Fitness erreichbar;
- eigenständige Shell-Einstiege weiterhin lesbar;
- neue und alte Logbuch-/History-Links einschließlich Chronik-Linse berücksichtigt;
- gemeinsame Skills-Quelle aus 6pack-app/skills statt der alten separaten Skills-Kopie;
- passende Vite-/Tailwind-Auflösung und VOS-Fitness-Menüziele.

Die Produkt-Shell erhielt die entsprechenden Korrekturen anschließend separat
in ebbf88b und e84ee6a. Das war notwendig, weil ihre Shell-Dateien eigenständig sind.

### Wiederhergestellte History-/Journal-Funktionen im Logbuch

Fitness e08ecdea und 181b165e stellen die verlorene Session-Verwaltung wieder her:

- gespeicherte Einheit öffnen und bearbeiten;
- Datum einer falsch zugeordneten Einheit ändern;
- gezielt eine einzelne Einheit löschen, mit Bestätigung;
- mehrere Einheiten am selben Tag anhand ihrer konkreten ID unterscheiden;
- vor dem Verschieben das vollständige aktuelle Dokument lesen;
- Notizen und zusätzliche Session-Felder beim Verschieben erhalten;
- aggregierte Ansicht anhand Datum und ID aktualisieren;
- Entwurf erst nach erfolgreicher Operation aufräumen;
- alte History-Links in die Chronik überführen.

Die alte History-Ansicht wurde nicht einfach als zweite tote Oberfläche ergänzt.
Die Verwaltung sitzt im Logbuch.

Einstiegspunkte im Fitness-Quellrepo:

- src/views/Logbuch/SessionActions.jsx
- src/views/Logbuch/sessionActions.js
- src/views/Logbuch/WeekChronik.jsx
- src/views/Logbuch/useLogbook.js
- src/views/Session/useSession.js

Eine isolierte UI-Prüfung verwendete zwei künstliche Einheiten am selben Datum:
Bearbeitung der zusätzlichen Einheit, Verschiebung mit Notizen/Zusatzdaten und
Löschung nur der anderen Einheit. Keine echten Trainingseinträge wurden verändert.

## 5. Produkt-Fitness: Warum es optisch und funktional abwich

prod/vos-fitness besaß eine veraltete zweite Pulse-Implementierung. Es fehlten
unter anderem aktuelle mobile Abstände, Settings-Styles, Seiten-Hintergrundregeln
und neuere Logging-/Datumsbehandlung. Ein gleicher App-Name war deshalb kein
Nachweis gleicher Quellen.

Die Korrektur erfolgte in zwei Stufen:

1. 81f3b1f teilte zunächst Pulse-CSS, PulseFeed und PulseLog direkt.
2. 6c812ea ersetzte die komplette Produkt-UI-Kopie durch den gemeinsamen Einstieg.

In die gemeinsame Quelle wurden dabei notwendige Verbesserungen übernommen:

- UID-geschützte History und Session-Auswahl;
- Übergabe von Session-Draft und Datum beim Öffnen gespeicherter Einheiten;
- alte Verlauf-/History-Links;
- Pulse-Kern bleibt beim Seitenwechsel für laufende Speicherung erhalten;
- Passwort-Reset und Busy-Schutz;
- Settings-/Mobile-Klassen aus der aktuellen gemeinsamen Oberfläche.

Produkt-Firebase bleibt eine Buildentscheidung und wurde nicht durch einen
Import der privaten Firebase-Konfiguration ersetzt. Der Produkt-Isolationstest
muss weiterhin bestehen.

**Weiterarbeit:** Auch die Toolchain vereinheitlichen. Der normale VOS-Fitness-
und der Produkt-Build verwendeten in dieser Session unterschiedliche Vite-Versionen.
Ein gemeinsamer Source-Tree allein verhindert keinen Compilerunterschied.

## 6. Google OAuth: redirect_uri_mismatch

Die Produkt-Buildhilfe schrieb die konfigurierte Auth-Domain abhängig vom
Hosting-Ziel auf vitalos-prod.web.app beziehungsweise vitalos-fitness-prod.web.app um.
Damit änderte sich der OAuth-Handler, ohne dass der neue Redirect dadurch bei
Google registriert wurde.

df5e91f erhält stattdessen die konfigurierte Domain:

    vitalos-prod.firebaseapp.com

Der verwendete Handler ist:

    https://vitalos-prod.firebaseapp.com/__/auth/handler

Nachweis ohne Kontoanmeldung: Die web.app-Variante führte auf Googles
redirect_uri_mismatch-Seite; die firebaseapp.com-Variante auf die reguläre
Anmeldeseite. Beide Produkt-Webziele wurden mit der Korrektur neu veröffentlicht.

Relevante Dateien:

- prod/scripts/product-auth-domain.mjs
- prod/tests/product-auth-domain.test.mjs
- prod/scripts/build-product-cloud.mjs
- prod/scripts/build-fitness-product.sh

Die Buildhilfe prüft Projekt und Auth-Domain. Eine spätere eigene Auth-Domain
erfordert eine bewusst abgestimmte OAuth-Registrierung und eine entsprechende
Anpassung der Tests. Firebase Authorized Domains und Googles OAuth-Redirect-Liste
sind getrennte Konfigurationen.

Ein vollständiger Login-/Popup-/Redirect-/TWA-Roundtrip wurde nicht durchgeführt.
Offizielle Grundlage: https://firebase.google.com/docs/auth/web/redirect-best-practices

## 7. ReferenceError im ausgelieferten 6Pack-Bundle

Gemeldet wurde:

    ReferenceError: a is not defined
    assets/index-k_xnYrPK.js:10813

Der Stack führte zum Updateprüfer aus 6pack-app/appUpdate.js. Dessen
Defaultparameter verwendet einen optionalen bind-Aufruf. Im Produkt-Bundle
war daraus ein Zugriff auf eine Variable außerhalb ihres Gültigkeitsbereichs
entstanden. Der Source-Code allein und ein erfolgreicher Bundle-Build hatten
diesen Laufzeitfehler nicht aufgedeckt.

b355cae setzt für Produkt-Fitness das Ziel esnext wie in der Produkt-Shell.
Damit wird die problematische Umschreibung vermieden.

Zusätzlich prüft prod/scripts/test-product-update-runtime.mjs den fertig
kompilierten Update-Watcher. Der Test reproduzierte den alten Fehler und besteht
mit dem neuen Build. Er ist in build-fitness-product.sh eingebunden. Der
veröffentlichte neue Asset-Stand wurde heruntergeladen und ebenfalls geprüft.

**Grenze dieses Tests:** Er führt die Defaultinitialisierung des kompilierten
Watchers aus. Er testet weder das vollständige React-UI noch echte Service-Worker-
Updates oder eine Android-Installation. Der spätere Produkt-Shell-Build mit
Clarity bestand denselben Watcher-Test ebenfalls.

Die gleichzeitig gemeldete Layout-Warnung und die installHook.js.map-Meldung
wurden nicht als Ursache dieses ReferenceError behandelt und nicht pauschal
als behoben ausgegeben.

## 8. TWA-Familie und native Artefakte

856b2b9 erweitert das bestehende Android-Projekt um fünf Gradle-Flavors.
apps.json unter prod/platforms/fitness-twa ist die Registry.

| Flavor | Paketkennung | Startziel |
| --- | --- | --- |
| fitness | at.vitalos.fitness | https://vitalos-fitness-prod.web.app/ |
| vitalos | at.vitalos.twa | https://vitalos-prod.web.app/ |
| sixpack | at.vitalos.sixpack | https://vitalos-prod.web.app/#sixpack |
| fuel | at.vitalos.fuel | https://vitalos-prod.web.app/#fuel |
| skills | at.vitalos.skills | https://vitalos-prod.web.app/#skills |

Die Paketkennungen sind bis zur endgültigen Store-Registrierung als vorläufig
zu behandeln. at.vitalos.twa ist getrennt vom bestehenden Capacitor-Paket
com.vitalos.app.

Auf ausdrückliche Owner-Wahl öffnen 6Pack, Fuel und Skills derzeit Bereiche der
Produkt-Shell. Eigene Standalone-Produkt-Webseiten sind eine spätere Option,
nicht bereits durch diese APKs entstanden.

Jede Variante hat einen eigenen Namen, ein App-Icon, eine Paketkennung und eine
FileProvider-Authority. Die Komponenten sind vollständig qualifiziert, damit
die gemeinsame Java-Namespace bei verschiedenen applicationIds funktioniert.

Nur VitalOS und Fitness beanspruchen externe Android App Links, je ein Host.
Die Bereichs-Launcher konkurrieren nicht zusätzlich um denselben Host:
URL-Fragmente sind kein geeignetes Android-Intent-Filtermerkmal.

### Gebaut und geprüft

- Fünf Debug-APKs: Signatur mit apksigner geprüft.
- Fünf Release-AABs: gebaut und als unsigniert bestätigt.
- Paketkennung, Label, Start-URL, Provider-Authority, Intent-Filter und
  Web-Herkunftszuordnung mit aapt geprüft.
- JDK 17, SDK/Target API 36, max-workers=1.
- Keine Geräteinstallation, kein Play-Upload, keine Store-Freigabe.

Ausgaben, relativ zu prod/platforms/fitness-twa:

    app/build/outputs/apk/<flavor>/debug/app-<flavor>-debug.apk
    app/build/outputs/bundle/<flavor>Release/app-<flavor>-release.aab

Der alte einzelne Pfad outputs/apk/debug/app-debug.apk kann noch als früheres
Artefakt existieren. Für die Familie die Flavor-Pfade verwenden.

Bauen:

    ./gradlew --no-daemon --max-workers=1 assembleDebug bundleRelease

Die TWA enthält keinen eingefrorenen React-Web-Build, sondern lädt ihr HTTPS-Ziel.
Spätere Web-Fixes und Clarity kamen deshalb ohne native Neuübersetzung an.
Ein von GitHub manuell startbarer Buildweg liegt in product-twa.yml.
Dieser aktualisierte Familien-Workflow wurde nicht als erfolgreicher frischer
CI-Artefaktlauf nachgewiesen; der vollständige Familienbau erfolgte lokal.

**Noch offen:** endgültige IDs, Release-Signing, richtige SHA-256-Fingerprints
in Digital Asset Links, Geräteabnahme und Store-Veröffentlichung.
Zum Prüfzeitpunkt waren die Live-Assetlinks leer. Eine erfolgreiche Debug-Signatur
bedeutet deshalb keine verifizierte TWA-Vertrauensbeziehung.

Capacitor wurde in dieser Session nicht erneut synchronisiert oder gebaut.
TWA-, Capacitor-, Hosting- und Store-Releases sind getrennte Schritte.

## 9. Clarity Switch: Quelle, Verhalten und Datenvertrag

### Grundlage und Entscheidung

Gelesen wurden die lokalen Unterlagen unter ~/Dokumente/Clarity_Switch,
insbesondere The Clarity Switch und Clarity Coach GPT von Elliott Hulse.
Die konkrete Journaling-Adaption beruht auf Truth, Light und The Way sowie
dem Prinzip einer spiegelnden Begleitung.

Die letzte bestätigte Zuordnung ersetzt den Zwischenvorschlag, Clarity
primär in Operate einzubauen: **Observe = Clarity Switch; Operate = AlphaOS.**
Siehe auch ../prod/docs/CLARITY-SWITCH.md.

### Was Observe jetzt tut

1. Einstieg direkt im Journal, nicht zuerst bei den Habits.
2. Freie Eingabe; Start des KI-Modus löst noch keinen Modellaufruf aus.
3. Nach ausdrücklicher Analyse kurze Spiegelung:
   - Truth: berichtete Situation/Geschichte, Beobachtung und Interpretation unterscheiden.
   - Light: ausdrücklich genannte Gefühle/Bedürfnisse; fehlende Zustände bleiben unbekannt.
   - The Way: höchstens ein kleiner nächster Schritt.
4. Höchstens eine offene Vertiefungsfrage.
5. Korrektur der Spiegelung auf Wunsch; nicht drei Pflicht-Eingaben vor jedem Eintrag.
6. „Hier weiterdenken“ ergänzt den Entwurf. Es sendet nicht automatisch erneut an die KI.
7. Der Hauptknopf hält zunächst den Journaleintrag mit Spiegelung fest.
8. Tracker-Daten werden nur nach gesondertem, standardmäßig nicht gesetztem Opt-in übernommen.

Die KI soll keine Diagnose stellen, Gefühle nicht als Wahrheitsbeweis auslegen
und keine spirituelle Deutung ohne ausdrücklichen Wunsch vornehmen.
Ein vorgeschlagener nächster Schritt ist keine bestätigte Absicht und kein
Beleg für eine erledigte Handlung.

### Protokoll

Der neue Client fordert ausdrücklich an:

    framework: "clarity-switch-v1"

Die Antwort liefert statt der vier daily_deposits eine optionale Clarity-Struktur:

    clarity: {
      truth: "...",
      light: "...",
      way: "...",
      question: "..."
    }

Jedes Feld ist ein String mit maximal 500 Zeichen. Der Server validiert die
Struktur. Andere bestehende Tracker-Felder bleiben separat erhalten.

- Ältere Anfragen ohne Framework behalten das bisherige Antwortschema.
- Der Server-Fingerprint berücksichtigt das Framework.
- Die browserseitige Request-ID-Ablage verwendet eine eigene Clarity-Endung.
- Die Spiegelung wird in smartLog.applied.clarity mit dem ursprünglichen Eintrag gespeichert.
- Retry-Daten enthalten die Spiegelung; nach begonnener Übernahme wird sie mit gesperrt.
- Der Originaltext wird nicht durch die KI-Zusammenfassung ersetzt.
- Bestehende Journaleinträge werden nicht migriert oder gelöscht.
- Tracker-Opt-in ist getrennt von der Freigabe des Journaleintrags.
- Moduswechsel remounten die Vorschau; persistierte Entwürfe und Einträge bleiben gemeinsam.

### Zuständige Dateien

Journal:

- src/views/v2/ClarityReflection.jsx
- src/views/v2/JournalV2View.jsx
- src/views/v2/JournalV2Range.jsx
- src/views/v2/journal-v2.css
- src/lib/smartJournalLogger.js
- src/lib/smartJournalApplyCore.js
- tests/smart-journal-apply-core.test.mjs
- CLARITY-SWITCH.md

Backend:

- functions/journal/smart-log.js
- tests/journal/clarity-switch.test.mjs
- CLARITY-SWITCH.md

Produkt:

- prod/src/shell/productEdition.js
- prod/src/shell/JournalApp.jsx
- prod/src/App.jsx
- prod/tests/clarity-edition.test.mjs

### Operate: vorhandener Stand und echte Lücke

Operate startet weiterhin bei den Habits. Im Journal bleiben die bestehenden
Tages-Deposits bearbeitbar; gespeicherte Deposits und die Wochenspur sind dort
wieder sichtbar.

Dabei drei Dinge nicht gleichsetzen:

| Begriff | Tatsächliche Bedeutung im aktuellen Stand |
| --- | --- |
| Body / Being / Balance / Business | Vorhandene 4B-Datenstruktur |
| Doing / Thinking / Feeling / Being | In der vorhandenen Scope-Doku als optionale Tag-Konvention beschrieben; hier kein neues eigenes Datenmodell gebaut |
| Truth / Light / The Way | Neuer Clarity-Reflexionsablauf für Observe |

Die Überschrift „AlphaOS“ ersetzt keinen vollständigen Ablauf. Für Operate
fehlt noch ein expliziter Abgleich von vorhandenen Funktionen und tatsächlichen
AlphaOS-Prozessen, einschließlich der Übergänge von Reflexion zu Handlung und
Review. Private AlphaOS-Dienste, Owner-Werkzeuge und Daten auf dem Laptop wurden
dafür nicht in das Produkt hineingezogen.

### Kontingentfrage für vertiefendes Journaling

Die aktuelle Backend-Policy ist täglich, nicht die alte Wochen-Policy:

- Observe verwendet config.observeDailyLimit, Standardwert 1.
- Ein aktives Operate-Entitlement benötigt ein gültiges dailyLimit.
- Verbrauch bleibt serverseitig geteilt, mit Kanalattribution.

„Hier weiterdenken“ erzeugt keinen kostenlosen unbegrenzten Chat. Eine erneute
Analyse verbraucht das bestehende KI-Kontingent. Vor einer Bewerbung als
mehrstufiger Clarity-Coach müssen Dialogumfang, Kontext und Budget bewusst
entschieden werden. Diese Session hat Preise und Kontingente nicht geändert.

## 10. Revisionen und veröffentlichte Stände

| Bereich | Revision | Inhalt |
| --- | --- | --- |
| Meta | 3b893c8 | Erste Shell-/Account-/Datumsreparaturen |
| Meta | 5ff67d2 | Verschachtelte Fitness-Navigation und gemeinsame Core/Skills-Quelle |
| Fitness | e08ecdea, 181b165e | Logbuch-Verwaltung und Legacy-Chronik |
| Meta | ebbf88b, e84ee6a | Produkt-Navigation und eingebettete Settings |
| Meta | 856b2b9 | Fünf TWA-Flavors |
| Meta | df5e91f | Registrierte OAuth-Domain erhalten |
| Meta | 81f3b1f | Erster gemeinsamer Pulse-UI-Schritt |
| Meta | 6c812ea | Vollständiger gemeinsamer Fitness-Einstieg |
| Meta | b355cae | Bundle-ReferenceError und Post-Build-Runtimecheck |
| Backend dev | 5612446 | Opt-in Clarity-Protokoll |
| Journal dev/master | d57016c | Clarity-UI, Speicherung und Tracker-Opt-in |
| Meta | a243091 | Observe/Operate-Zuordnung und Einstieg |
| Meta | ad3c6ea | Journal-Pin d57016c integriert |

Backend-Revision und Frontend-Gitlink sind getrennte Releases.
Der Meta-Pin allein deployed keine neue Functions-Implementierung.

### Wichtige CI-/Deploy-Belege

| Lauf | Ergebnis in dieser Session |
| --- | --- |
| [Fitness 46136891387](https://github.com/nimmsel23/fitness-dev/actions/runs/46136891387) | Fitness-master-Veröffentlichung erfolgreich |
| [Private Shell 46149981466](https://github.com/nimmsel23/vitalos/actions/runs/46149981466) | Erfolgreich |
| [Privates VOS Fitness 46149981503](https://github.com/nimmsel23/vitalos/actions/runs/46149981503) | Erfolgreich |
| [Produkt 46152706243](https://github.com/nimmsel23/vitalos/actions/runs/46152706243) | Produkt-Build und Hosting erfolgreich |
| [Produkt-Neudeploy 46155231046](https://github.com/nimmsel23/vitalos/actions/runs/46155231046) | Ausdrücklich prod/dist-store veröffentlicht |
| [OAuth-Produktdeploy 46155717608](https://github.com/nimmsel23/vitalos/actions/runs/46155717608) | Erfolgreich |
| [Gemeinsames Fitness 46156357538](https://github.com/nimmsel23/vitalos/actions/runs/46156357538) | Privates Hosting erfolgreich |
| [Produktprüfung 46156357556](https://github.com/nimmsel23/vitalos/actions/runs/46156357556) | Erfolgreich |
| [Journal-Check 46170790747](https://github.com/nimmsel23/journal-dev/actions/runs/46170790747) | d57016c erfolgreich |
| [Journal-Live 46170868783](https://github.com/nimmsel23/journal-dev/actions/runs/46170868783) | Erfolgreich |
| [Clarity-Produktdeploy 46171078677](https://github.com/nimmsel23/vitalos/actions/runs/46171078677) | Erfolgreich |
| [Integrierter Produktcheck 46171022801](https://github.com/nimmsel23/vitalos/actions/runs/46171022801) | Erfolgreich |
| [Live Smoke 46171158304](https://github.com/nimmsel23/vitalos/actions/runs/46171158304) | Erfolgreich |

analyzeSmartLog wurde zusätzlich gezielt in der Journal-Codebase des Projekts
vitalos-prod aktualisiert. Der lokale CLI-Lauf meldete Successful update operation
für europe-west1 und Deploy complete. Es wurde keine echte KI-Anfrage mit einem
Nutzerjournal ausgeführt.

Beim Functions-Deploy fehlte zunächst GOOGLE_OAUTH_CLIENT_ID als Parameter.
Derselbe Wert wurde aus der bestehenden Produktfunktion übernommen und in einer
ignorierten Backend-Environment-Datei bereitgestellt. Kein neuer OAuth-Client
oder neues Secret wurde dafür angelegt. Werte gehören nicht in dieses Dokument.

## 11. Was die Prüfungen tatsächlich belegen

### Bestanden

- Frühe Shell-Smoke-/Navigationsprüfungen und gemeinsame Skills-Embed-Prüfungen.
- Isolierte Klickpfade: Session → Skills/6Pack, Review → Muskeln/Readiness;
  nach Schließen des regulären Changelog-Dialogs keine JS-Fehler in diesen Fixtures.
- Logbuch-Fixture mit mehreren Einheiten und vollständiger Datumsverschiebung.
- Normaler Fitness-Wrapper-Build und Produkt-Fitness-Build.
- Produkt-Firebase-Isolation gegen versehentlich eingebundene private Konfiguration.
- Ausführung des betroffenen Update-Watchers aus dem kompilierten Bundle.
- Fünf Debug-APKs und fünf unsignierte AABs; native Metadaten-/Signaturprüfung.
- Zwei neue Backend-Clarity-Protokolltests.
- 30 gezielte Journal-Apply-/Request-/Fehlerprüfungen.
- 199 Tests im vollständigen lokalen Journal-Testlauf.
- Produkt-Editionstest für Observe- und Operate-Einstieg.
- Produkt-Build, Functions-Update, CI-Produktprüfung und Hosting-Veröffentlichung.
- Markerprüfung des veröffentlichten Clarity-Bundles index-C00PJc_J.js.

### Nicht als bestanden ausgegeben

- echter KI-Lauf und semantische Qualität der erzeugten Spiegelung;
- angemeldete Browserabnahme der neuen Clarity-Oberfläche;
- tatsächlicher Google-Login bis zurück in die App;
- mobile Optik und Bedienung auf einem physischen Gerät;
- echte Offline-/Resume-/Service-Worker-Szenarien;
- Installation und verifizierter Fullscreen-Vertrauenspfad aller TWA-Flavors;
- signierte Store-Release-Artefakte und Store-Upload;
- aktueller Capacitor-Roundtrip;
- vollständiges AlphaOS in Operate.

### Bestehende rote Backend-Tests

Die vorhandene smart-log-functions.test.mjs enthält noch Tests für die frühere
Wochen-Quota. Beim unveränderten Baseline-Modul aus f6f715c und beim geänderten Modul
scheitern dieselben neun Fälle. Die neue Clarity-Suite besteht.
Diese roten Alt-Fixtures wurden nicht durch die Featurearbeit schöngefärbt;
die Quota-Logik wurde nicht angepasst, um alte Erwartungen wieder grün zu machen.

Das ist eine offene Wartungsaufgabe, keine Aussage, dass sämtliche Backend-Tests
grün seien. Die Tests müssen mit der tatsächlich beschlossenen Tages-Policy
abgeglichen werden.

## 12. Deployment-Verdacht und korrigierte Aussagen

Der Owner vermutete, jemand habe die normale src-Shell nach vitalos-prod deployed.
Die überprüfte Hosting-Historie enthielt vor dem erneuten Deploy nur Releases
vom 5. November und vom 28. November. Für den geprüften Deploy vom 28. November
belegt das CI-Log einen Produkt-Build mit VITE_VOS_EDITION=store und Upload aus
prod/dist-store. Der Quellbaum des älteren Releases vom 5. November wurde nicht
abschließend ermittelt.

Daraus folgt weder „der Verdacht ist bewiesen“ noch „ein früherer falscher
Upload ist ausgeschlossen“. Der neue Deploy wurde ausdrücklich aus dem
Produkt-Build durchgeführt.

Zwischenzeitlich wurde im Gespräch aus Buildflags zu viel über die sichtbare
Oberfläche abgeleitet. Ebenfalls irreführend war die Gleichsetzung der Produkt-
Editionen mit dem separaten Observe-Prototyp. Verbindlich sind stattdessen
Build-Einstieg, Alias-Auflösung, tatsächliches Artefakt und passende Abnahme.

## 13. Weiterarbeit mit konkreten Abnahmekriterien

### P0 — Einen echten Clarity-Lauf vollständig abnehmen

Mit einem ausdrücklich geeigneten Testkonto, nicht mit echten privaten
Journaltexten als beliebiger Test-Fixture:

1. Observe kalt starten und Journaleinstieg prüfen.
2. Synthetischen Text mit einer Bewertung, einem genannten Gefühl und einer
   offenen Absicht analysieren.
3. Wahrheit/Interpretation sauber gespiegelt, keine erfundenen Bedürfnisse,
   höchstens eine hilfreiche Frage.
4. Ohne Tracker-Opt-in speichern: nur Journal und Spiegelung, keine anderen Writes.
5. Mit ausdrücklich berichteter Aktivität und gesetztem Opt-in speichern:
   genau die bestätigten Tracker-Daten, keine vorgeschlagenen Fantasie-Termine.
6. Reload, Wiederholung, Unterbrechung und Kontowechsel prüfen:
   keine doppelten Einträge, keine fremden Daten, kein verlorener Originaltext.
7. „Hier weiterdenken“ und Kontingentgrenze prüfen; kein automatischer Modellaufruf.
8. Zu Operate und zurück wechseln; gemeinsame Historie und getrennte Vorschau prüfen.

Erst danach eine semantisch und interaktiv abgenommene Clarity-Erfahrung behaupten.

### P1 — Operate fachlich abgleichen

Eine kleine Feature-/Prozessmatrix erstellen: welcher AlphaOS-Prozess ist
tatsächlich implementiert, welcher nur eine Beschriftung, welcher fehlt?
4B-Domänen, Doing/Thinking/Feeling/Being, Reflexionsschritte, operative Planung
und Review ausdrücklich unterscheiden. Erst dann gezielt erweitern.

Keine privaten Laptop-Endpunkte oder Owner-Integrationen stillschweigend als
Produkt-Backend verwenden.

### P1 — Clarity-Dialog und KI-Budget entscheiden

Klären, ob eine Reflexion genau ein Modellaufruf bleibt oder mehrere
zusammenhängende Turns erhalten soll. Kontext, Wiederaufnahme und Quota müssen
dazu passen. Nicht die UI als Chat ausbauen und die Tagesgrenze dabei vergessen.

### P1 — Backend-Teststand reparieren

Die neun alten Wochen-Tests durch passende Tages-/Zeitzonen-/Reservation-/
Entitlement-/Replay-Erwartungen ersetzen. Bestehende Geschäftsregeln nicht
nebenbei ändern. Baseline zuerst dokumentieren, dann neue Tests wirklich ausführen.

### P1 — Android-Release-Weg fertigstellen

Paketkennungen bestätigen, pro tatsächlich verwendeter Signatur die passenden
Digital Asset Links auf dem richtigen Host veröffentlichen, Release-Signing
einrichten und jeden Flavor auf Android testen. Auth, Zurücknavigation,
Deep Links, Offline/Resume und Custom-Tab-Fallback getrennt prüfen.

Die bestehende Capacitor-App und die TWA-Familie nicht durch gleiche Paketnamen
oder eine ungeprüfte Signaturentscheidung gegenseitig blockieren.

### P2 — Toolchain und gemeinsame Shell-Bausteine

Vite-/Target-/CSS-/Worker-Konfigurationen zusammenführen, soweit die Produkt-
Isolation dabei erhalten bleibt. Für kritische Embeds Post-Build-Runtime- oder
Browser-Smokes beibehalten.

Die restlichen src-/prod/src-Shell-Duplikate inventarisieren und echte gemeinsame
Bausteine herauslösen. Keine pauschale Kopieraktion, die Produktmodi oder private
Datenanbindungen mit überschreibt.

### P2 — Standalone-Produktseiten

Optional eigene Produkt-Webseiten für 6Pack, Fuel und Skills bereitstellen.
Dafür eigene manifeste Startziele, Produkt-Firebase, Auth-Domain-Konzept und
Build-/Deploynachweis vorsehen. Erst anschließend TWA-Ziele umstellen.
Die jetzigen URI-Einstiege sind die ausdrücklich gewählte schnelle Lösung.

## 14. Arbeitsregeln und Handoff

- App-Fachcode in ~/dev/*-dev auf dev bearbeiten; gepinnte *-app nicht als zweite
  Entwicklungsquelle benutzen.
- Meta-Shell-/Produktcode gehört nach ~/vitalos auf master gemäß Repo-Regeln.
- App-Commit, Auto-Promotion, Meta-Pin, Hosting, Functions und Store sind getrennte Schritte.
- Vor Änderungen aktuellen Branch, Dirt, Gitlinks und tatsächlich benutzten Build prüfen.
- Bestehende fremde Änderungen nicht pauschal stagen.
- In fitness-dev wurden package.json und scripts/portal.mjs erhalten.
- In journal-dev blieben die bereits vorhandenen Hosting-/Deployment-/Portal-
  Änderungen einschließlich der Alias-Ablage außerhalb dieser Feature-Commits.
- Keine laufenden Dienste neu starten; kein sudo; AlphaOS ist technisch ein eigenes Projekt.
- RESULTS.md ist ein lokales ignoriertes Ergebnislog, kein zu committendes Artefakt.
- Keine Firebase-Konfigurationswerte, Credentials, OAuth-Secrets oder echten
  Nutzerjournale in neue technische Dokumente kopieren.

Die aktuellen Einstiegspunkte für Weiterarbeit sind
[prod/NEXT.md](../prod/NEXT.md),
[Clarity-Produktvertrag](../prod/docs/CLARITY-SWITCH.md),
[Produkt-Checkout](../prod/docs/PRODUCT-CHECKOUT.md) und
[Deployment](DEPLOYMENT.md).

## 15. Lokale Belege und ihre Haltbarkeit

Ausführliche Terminal-/Fixture-Belege liegen in dieser Session unter /tmp.
Sie sind keine dauerhaften Release-Artefakte und können nach Neustart/Bereinigung
verschwinden. Wichtige Ergebnisse und Grenzen stehen deshalb hier zusätzlich.

| Datei | Beleg |
| --- | --- |
| /tmp/vitalos-subnav-dismissed.log | Frühe isolierte Navigations-Klickpfade |
| /tmp/fitness-history-ui-result.log | Logbuch-Verwaltung mit synthetischen Sessions |
| /tmp/vitalos-twa-family-final-build.log | Erfolgreicher Familienbau |
| /tmp/vitalos-twa-family-acceptance.log | APK-Metadaten-/Signaturprüfungen |
| /tmp/vitalos-twa-family-artifacts.json | AAB-Pfade, Größen und SHA-256 |
| /tmp/vitalos-update-runtime-fix-build.log | Produkt-Fitness mit Runtimecheck |
| /tmp/vitalos-update-runtime-fix-deploy.log | Veröffentlichung des ReferenceError-Fixes |
| /tmp/clarity-journal-all-tests.log | 199 Journal-Tests |
| /tmp/clarity-backend-baseline.log | Alte Backend-Fixture-Fehler vor der Featureänderung |
| /tmp/clarity-backend-tests.log | Vergleich der identischen Alt-Fehler plus neue Tests |
| /tmp/clarity-functions-deploy.log | Gezieltes Produkt-Functions-Update |
| /tmp/clarity-product-build.log | Produktbuild und Firebase-Isolation |

Neue Befunde mit Datum und Umgebung ergänzen. Historische Test-/Deployaussagen
nicht unbesehen als aktuelle Abnahme wiederholen.
