import ProductDelivery from './ProductDelivery';
import pinAudit from './pins.json';
import {useState, useEffect} from 'react';
type Task={id:number;area:string;title:string;status:string;p:string;variant:string;detail:string;next:string;source:string;date:string};
const areas=['Produkt','Technik','Rechtliches','Domains/Webseiten','Google Play','Monetarisierung'];
const raw=[
  [
    "Produkt",
    "Produktstrategie V1.3.0 freigegeben",
    "Erledigt",
    "P1",
    "Beide",
    "V1.3.0 ist im Meta-Repo weiterhin die freigegebene Strategie. Neuere Produkt-/Geschäftsprioritäten in der öffentlichen Rollenübersicht setzen Store und Feature-Roadmap hinter belegte Nachfrage. Eine neuere Strategieversion liegt im geprüften Meta-Tree nicht vor.",
    "Bestehendes Werkzeug im Coaching nutzen; Store-Roadmap erst nach erfülltem Geschäftsgate aktivieren.",
    "AGENTS.md; dashboards/gh-pages/vitalos/index.html · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Produkt",
    "Observe / Free mit Clarity Switch",
    "Erledigt",
    "P1",
    "Observe",
    "Analyse wird ausdrücklich gestartet. Speichern und Tracker-Übernahme erfordern Bestätigung.",
    "Manuellen Ablauf auf einem Telefon mit Testkonto abnehmen.",
    "Vital-OS/vitalos@a86dc49 · .gitmodules und Gitlinks; App-master am 28.12. gelesen",
    "14.12.2026"
  ],
  [
    "Produkt",
    "Operate / Premium mit AlphaOS",
    "Erledigt",
    "P1",
    "Operate",
    "Strukturierter Ablauf mit gemeinsamen Journaleinträgen. KI-Rechte und Budget werden serverseitig geprüft.",
    "Preis, Kontingent und Zahlungsweg erst im freigegebenen Premium-Vorhaben entscheiden.",
    "Vital-OS/vitalos@edd7124 · .gitmodules, APPS-LAYOUT.md und CLARITY-SWITCH.md",
    "07.12.2026"
  ],
  [
    "Produkt",
    "Durchgängigen Tagesablauf abnehmen",
    "Offen",
    "P1",
    "Beide",
    "Manueller Kern, Suche, Wochenbilanz und Voice-Reflexion liegen im integrierten Journal-Pin. Eine vollständige native Abnahme des aktuellen Gesamtstands ist daraus nicht belegt.",
    "Bei freigegebener Geräteabnahme Login, Eintrag, Wiederfinden, Offline-Verhalten und Kontolöschung protokollieren.",
    "journal-app@04836dc; prod/docs/NATIVE-HEALTH-PROFILE.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Produkt",
    "Wochenbilanz und Voice in Quelle integriert",
    "Erledigt",
    "P2",
    "Beide",
    "Wochenbilanz mit Habit-Auswertung und Wochenspiegel sowie regelbasierte Voice-Reflexion am integrierten journal-app-Pin 04836dc gelesen. Das ersetzt die frühere Aussage „Umsetzung nicht bestätigt“. Keine Geräte- oder KI-Abnahme.",
    "Kein erneuter Implementierungsauftrag; Verhalten im nächsten freigegebenen Nutzertest prüfen.",
    "journal-dev@04836dc: JournalV2Range.jsx, VoicePanel.jsx, habitsToday.js · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Technik",
    "React · pnpm · Firebase Hosting",
    "Erledigt",
    "P1",
    "Beide",
    "React-/pnpm-Workspace mit gemeinsamer Lockdatei, privater Root-Shell und getracktem Produktbereich prod/. Beide verwenden dieselben neun Root-Gitlinks. Firebase Hosting und Sites sind getrennte Ziele.",
    "Bei Releases den Gesamtcommit und die tatsächlich eingebundenen App-Pins dokumentieren.",
    "README.md; AGENTS.md; .gitmodules · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Technik",
    "Firestore eur3 · Google Auth",
    "Erledigt",
    "P0",
    "Beide",
    "Firestore eur3, Firebase Auth und Google-Login sind im Produkt-Runbook dokumentiert. Datenbankstandort, Functions-Region und Vertex-Region sind verschiedene Angaben. Native Google-Anmeldung bleibt separat nachzuweisen.",
    "Login und Datenisolation auf dem vorgesehenen Release-Artefakt prüfen.",
    "prod/docs/FIREBASE.md; DATA-SAFETY-ANSWERS.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Technik",
    "Firebase Blaze aktiviert",
    "Erledigt",
    "P1",
    "Beide",
    "Am 05.11. wurde VitalOS auf Blaze umgestellt und Cloud Billing verknüpft. Dies belegt noch keine serverseitige KI-Implementierung.",
    "Budgetwarnungen und tatsächliche Kosten prüfen.",
    "Firebase-Benachrichtigung · im Verlauf ermittelt",
    "05.11.2026"
  ],
  [
    "Technik",
    "Sieben App-Pins geprüft",
    "Erledigt",
    "P0",
    "Beide",
    "6Pack und Skills gehören zu Plan, Habits zu Journal und Learn zu Fitness. Am 28.12. sind sieben App-Gitlinks unter src/apps/ eingebunden. Einschließlich Training entsprechen alle sieben den gelesenen master-Spitzen.",
    "Im Sub-App-Drilldown lässt sich jede Differenz am konkreten Commit prüfen.",
    "Vital-OS/vitalos@edd7124 · .gitmodules, APPS-LAYOUT.md und CLARITY-SWITCH.md",
    "07.12.2026"
  ],
  [
    "Technik",
    "Smart Logging serverseitig absichern",
    "Unbekannt",
    "P0",
    "Beide",
    "Der Produkt-Webbuild enthält die Journal-Anbindung und Kontingentanzeige. Das Runbook dokumentiert am 26.11. zwei vorhandene Analyse-/Kontingent-Funktionen. Ein echter Produktaufruf mit berechtigtem Konto ist ungeprüft.",
    "Für die Produktabnahme den Ablauf mit Konto, Kontingent und bestätigter Übernahme nachvollziehen.",
    "prod/docs/PRODUCT-CHECKOUT.md · vitalos@2e4372e · geprüft 28.11.2026",
    "28.11.2026"
  ],
  [
    "Technik",
    "Offline-Sync und Datenisolation",
    "Unbekannt",
    "P0",
    "Beide",
    "Offline-Cache bleibt dokumentiert. Für deleteOwnAccount nennt DATA-SAFETY-ANSWERS einen erfolgreichen Wegwerfkonto-Test am 12.11. Vollständige Offline-/Zwei-Nutzer-Abnahme des aktuellen Pins ist damit nicht belegt.",
    "Offene Offline- und Isolationsfälle getrennt vom bereits dokumentierten Löschtest abnehmen.",
    "prod/docs/DATA-SAFETY-ANSWERS.md; FIREBASE.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Rechtliches",
    "Datenschutzerklärung erstellt",
    "Erledigt",
    "P0",
    "Beide",
    "Datenschutz-URL ist im Produkt auf https://vitalos.at/vitalos/datenschutz vereinheitlicht. Die Datenfluss-Dokumentation wurde ergänzt. Erstellung und Verlinkung sind belegt; Live-Erreichbarkeit und Abdeckung des neuen Health-Imports bleiben offen.",
    "Vor einem neuen Store-Build Gesundheitsimport und tatsächlich ausgelieferte SDKs mit der öffentlichen Erklärung abgleichen.",
    "prod/docs/DATA-SAFETY-ANSWERS.md; FIREBASE.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Rechtliches",
    "Impressum: aktueller Live-Stand ungeprüft",
    "Unbekannt",
    "P0",
    "Beide",
    "Die frühere Platzhalter-Meldung stammt aus dem gespeicherten Stand vom 09.11. Neuere Projektunterlagen dokumentieren eine freigegebene Kontakt-/Ortsangabe; das aktuelle Live-Impressum konnte nicht geladen werden. Eine weiterhin fehlende Anschrift wird nicht ungeprüft behauptet.",
    "Bei nächster Website-Prüfung den tatsächlichen Impressumsinhalt und Betreiberangaben bestätigen.",
    "FIREBASE.md; Live-Abruf am 16.11. nicht möglich · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Rechtliches",
    "Kontolöschung implementiert und Test dokumentiert",
    "Erledigt",
    "P0",
    "Beide",
    "In-App-Einstieg, öffentliche Löschseite und deleteOwnAccount sind implementiert. DATA-SAFETY-ANSWERS dokumentiert am 12.11. den Function-Deploy und einen erfolgreichen Wegwerfkonto-End-to-End-Test. Kein eigener Cloud-Test in diesem Lauf.",
    "Keinen erneuten Implementierungsauftrag erzeugen; Live-URL und Regression des späteren Release-Kandidaten prüfen.",
    "prod/docs/DATA-SAFETY-ANSWERS.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Rechtliches",
    "Datenflüsse und Fristen klären",
    "Offen",
    "P0",
    "Beide",
    "Für Health-Import und die neue Smart-Logging-Anbindung steht der Abgleich von ausgeliefertem Bundle, öffentlicher Erklärung und Store-Datensicherheitsangaben aus. Aufbewahrungsfristen sind ungeprüft.",
    "Die Angaben am konkreten Release-Build mit den aktiven Datenflüssen abgleichen.",
    "prod/docs/PRODUCT-CHECKOUT.md · vitalos@2e4372e · geprüft 28.11.2026",
    "28.11.2026"
  ],
  [
    "Domains/Webseiten",
    "Beide Domains gekauft",
    "Erledigt",
    "P1",
    "Beide",
    "vitalos.at und daniel-nimmrichter.at sind für ein Jahr registriert. vitalos.at laut Bestellverlauf ohne automatische Verlängerung.",
    "Verlängerung im Registrar-Konto prüfen und einplanen.",
    "Bestätigung im Verlauf · 03.11.2026",
    "03.11.2026"
  ],
  [
    "Domains/Webseiten",
    "Produkt- und Personenseite vorhanden",
    "Erledigt",
    "P1",
    "Beide",
    "VitalOS-Produktseite in Sites; persönliche Seite daniel-nimmrichter.at und Vitaltrainer-Angebot separat. Veröffentlichung im Verlauf gemeldet.",
    "Aktuelle Domain-Zuordnung und Verlinkung kontrollieren.",
    "Veröffentlichungsmeldungen 03.–04.11.",
    "04.11.2026"
  ],
  [
    "Domains/Webseiten",
    "DNS, TLS und Domain-Nachweis",
    "Unbekannt",
    "P0",
    "Beide",
    "Direkte Abrufe der Produkt-Rechtsseiten, Löschseite und daniel-nimmrichter.at waren am 16.11. über das Recherchewerkzeug nicht möglich. Das ist kein Ausfallnachweis. DNS, TLS, Registrar- und Play-Domainnachweis wurden nicht live geprüft.",
    "Erreichbarkeit und Besitznachweis bei verfügbarem Domain-/Console-Zugriff prüfen.",
    "Abrufversuche 16.11.2026 · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Domains/Webseiten",
    "Rechtliche URLs kontrollieren",
    "Offen",
    "P0",
    "Beide",
    "Kanonische Datenschutz-URL, Hosting-Redirect /datenschutz und /konto-loeschen sind im Repo dokumentiert. Die neueren URLs ersetzen die alten pauschalen Routenannahmen. Aktuelle HTTP-Antworten konnten nicht verifiziert werden.",
    "vitalos.at/vitalos/datenschutz, Impressum und vitalos.web.app/konto-loeschen ohne Login prüfen.",
    "prod/docs/FIREBASE.md; PLAY-CLOSED-TEST-CLICKLIST.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Google Play",
    "Entwicklerkonto & Gebühr",
    "Erledigt",
    "P0",
    "Beide",
    "Am 03.11.2026 erstellt und Registrierungsgebühr bezahlt. Kein Nachweis für abgeschlossene Identitätsprüfung oder Production Access.",
    "Console-Verifikationsstatus erfassen.",
    "Nutzerbestätigung 03.11.2026",
    "03.11.2026"
  ],
  [
    "Google Play",
    "App-Eintrag dokumentiert; Console-Status unbekannt",
    "Unbekannt",
    "P0",
    "Beide",
    "Die aktuelle Klickliste dokumentiert den bestehenden Play-App-Eintrag com.vitalos.app und C-001 als erledigt. Console-Verifikation, Testtrack, Tester und Produktionszugang sind weiterhin nicht direkt zugänglich oder belegt.",
    "Nur verbleibende Console-Zustände erfassen, wenn der Store-Auftrag wieder freigegeben ist.",
    "prod/docs/PLAY-CLOSED-TEST-CLICKLIST.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Google Play",
    "Release-AAB signiert und im Emulator gestartet",
    "Erledigt",
    "P0",
    "Beide",
    "Am 22.11. ist ein signierter Build von 6bc092c dokumentiert. Installation und Start auf API 37 erfolgreich.",
    "Anmeldung mit Testkonto und reale Geräteabnahme dokumentieren.",
    "prod/docs/PLAY-CLOSED-TEST-CLICKLIST.md",
    "23.11.2026"
  ],
  [
    "Google Play",
    "Store-Angaben und Testfreigabe",
    "Offen",
    "P0",
    "Beide",
    "Feature Graphic und vier Phone-Screenshots liegen laut Branding-README vor; sie zeigen lokale Shell-/Leerzustände, keine angemeldete Geräteabnahme. Data-Safety-Antworten und Prüferanleitung sind vorbereitet. Console-Einreichung bleibt unbelegt.",
    "Vor dem nächsten autorisierten Upload Grafiken, Health-Angaben und Formulare auf den tatsächlichen Build abstimmen.",
    "prod/branding/store/README.md; DATA-SAFETY-ANSWERS.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Google Play",
    "Produktionsveröffentlichung",
    "Blockiert",
    "P0",
    "Beide",
    "Kein Store-Upload oder veröffentlichter Track belegt. Die aktuelle öffentliche Rollenübersicht stellt Play-Veröffentlichung und Feature-Roadmap hinter belegte Nachfrage und eine bewusste Freigabe. Dieses Dashboard öffnet das Gate nicht.",
    "Kein Upload-Auftrag aus diesem Status. Erst Geschäftsgate und Release-Abnahme belegen.",
    "dashboards/gh-pages/vitalos/index.html; PLAY-CLOSED-TEST-CLICKLIST.md · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Monetarisierung",
    "Freemium-Modell festgelegt",
    "Erledigt",
    "P1",
    "Beide",
    "Observe und Operate sind Free-/Premium-Zugänge eines Produkts. V1.3.0 ist freigegeben. 6,90 und 9,90 Euro pro Monat sind Testvarianten; 300 Logs sind eine frühere Hypothese. Coaching-Umsatz wird separat betrachtet.",
    "Kosten je erfolgreicher Analyse und Zahlungsbereitschaft messen.",
    "GitHub vitalos@a1b762e · Prüfung 09.11.2026 · V1.3.0",
    "09.11.2026"
  ],
  [
    "Monetarisierung",
    "Zahlungsweg & Entitlements",
    "Offen",
    "P0",
    "Operate",
    "Stripe ist eine frühere Web-Hypothese, kein bestätigter Produkt-Zahlungsweg. Google Play Billing, Abostatus und serverseitige Entitlements sind eigenständige offene Produktarbeit. Edition-Umschalten beweist keine Kaufberechtigung.",
    "Bei freigegebenem Premium-Vorhaben Zahlungsweg und serverseitige Rechte gemeinsam entscheiden.",
    "CEO-STRATEGY-DELTA.md; productEdition.js · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Monetarisierung",
    "Preis und Premium-Kontingent",
    "Unbekannt",
    "P1",
    "Operate",
    "Premium-Preis und Kontingent bleiben offen. V1.3.0 sieht Tests von 6,90 und 9,90 Euro vor. Modell-/Hostingkosten, Store-Auszahlung und Nachfrage sind zu messen; keine belegte Kostendeckung.",
    "Pilotdaten sammeln und Kostenobergrenze definieren.",
    "GitHub vitalos@a1b762e · Prüfung 09.11.2026 · V1.3.0",
    "09.11.2026"
  ],
  [
    "Technik",
    "Shell-Deploy und Smoke am Stand vom 23.11. belegt",
    "Erledigt",
    "P0",
    "Beide",
    "GitHub Actions bestätigt diese drei Abläufe für den Meta-Head 36fc655.",
    "Für spätere Builds die jeweilige Revision prüfen.",
    "Actions 45134479894 / 45134718573 / 45134637876",
    "23.11.2026"
  ],
  [
    "Google Play",
    "Anmeldung und Geräteabnahme offen",
    "Offen",
    "P0",
    "Beide",
    "Die Anmeldeansicht wurde im Emulator erreicht. Ein erfolgreicher Login mit Konto ist weiterhin offen.",
    "Den vollständigen Ablauf auf einem freigegebenen Testgerät prüfen.",
    "prod/docs/PLAY-CLOSED-TEST-CLICKLIST.md",
    "23.11.2026"
  ],
  [
    "Produkt",
    "Feature-Freeze Fach-Apps beschlossen",
    "Erledigt",
    "P1",
    "Beide",
    "Owner-Abnahme 08.11.: Fitness, Fuel, Relax, Plan und 6Pack bis 07.02.2027 nur Wartung mit Nutzerbezug. Neue Funktionen sind nicht freigegeben.",
    "M1-RC und Testuser priorisieren; Kernablauf-Lücken dokumentieren.",
    "vitalos Commit 3485b26 · E2",
    "09.11.2026"
  ],
  [
    "Monetarisierung",
    "Coaching priorisiert; App-Umsatz nicht belegt",
    "Offen",
    "P1",
    "Beide",
    "Coaching ist eine eigenständige Umsatzspur; App-Premium darf daraus nicht als verkauft gelten. Die öffentliche Rollenübersicht priorisiert persönliche Leads und aktive Kanäle vor dem Store. Vertrauliche Klienten-, Finanz- und Org-Daten werden hier nicht übernommen.",
    "Bestehendes Coaching-Angebot über persönliche Kontakte validieren; App-Arbeit an konkrete Nutzungssignale binden.",
    "dashboards/gh-pages/vitalos/index.html · vitalos@6bb6b08 · geprüft 16.11.2026",
    "16.11.2026"
  ],
  [
    "Technik",
    "Produktregressionen am aktuellen Pin unbelegt",
    "Unbekannt",
    "P0",
    "Beide",
    "Der Produkt-Webbuild mit Journal-Pin e742021 sowie neun gezielte Produkttests sind am 26.11. dokumentiert. Für den späteren Gesamtstand 2e4372e liegt hier keine vollständige Produktabnahme vor.",
    "Für die nächste Abnahme Gesamtcommit, Build und Gerät zusammen erfassen.",
    "prod/docs/PRODUCT-CHECKOUT.md · vitalos@2e4372e · geprüft 28.11.2026",
    "28.11.2026"
  ],
  [
    "Technik",
    "PR #42 abgeschlossen",
    "Erledigt",
    "P1",
    "Beide",
    "Live geprüft: closed, merged=true, Merge am 14.11.2026. Head ebadb1f; eine APPROVED-Review, keine ungelösten Review-Threads, zwei erfolgreiche Check Runs. Legacy-Status pending mit total_count=0 bedeutet keinen laufenden Check. Kein offener Meta-PR beim Abruf.",
    "Historischer Abschluss.",
    "GitHub PR #42 / Reviews / Threads / Checks am exakten Head · 16.11.2026",
    "16.11.2026"
  ],
  [
    "Produkt",
    "Freiwilliger Health-Profilimport in Quelle",
    "Erledigt",
    "P1",
    "Beide",
    "Im Meta-Stand integriert: freiwilliger nativer Import von Größe/Gewicht, Vorschau und ausdrückliche Bestätigung. Kein Hintergrundsync. Implementierung ist kein Geräte- oder Store-Nachweis.",
    "Offene native Gerätefälle im später freigegebenen Abnahmelauf prüfen.",
    "prod/docs/NATIVE-HEALTH-PROFILE.md · vitalos@6bb6b08",
    "16.11.2026"
  ],
  [
    "Rechtliches",
    "Health-Import vor Release deklarieren",
    "Offen",
    "P0",
    "Beide",
    "Neuer Datenfluss seit 14.11. verlangt Abgleich von öffentlicher Datenschutzerklärung, Health-Connect-/Data-Safety-Angaben und finalem Bundle. Eine Console-Einreichung ist nicht belegt.",
    "Nur für den nächsten autorisierten Release den neuen Import in Erklärung und Formularen abbilden.",
    "prod/docs/NATIVE-HEALTH-PROFILE.md; DATA-SAFETY-ANSWERS.md",
    "16.11.2026"
  ],
  [
    "Technik",
    "Fuel-Upstream integriert",
    "Erledigt",
    "P1",
    "Beide",
    "Der Meta-Pin 29d4c77 entspricht dem am 21.12. gelesenen fuel-dev/master. Ein neuer Produkt- oder Gerätetest folgt daraus nicht.",
    "Änderungen im nächsten Produkt-Checkout mit tatsächlicher Nutzerprüfung abnehmen.",
    ".gitmodules und GitHub-master · Vital-OS/vitalos@a196681 · geprüft 21.12.2026",
    "14.12.2026"
  ],
  [
    "Technik",
    "iOS-Archiv und iPhone-Abnahme",
    "Unbekannt",
    "P1",
    "Beide",
    "Das native Projekt liegt unter prod/ios/. Signiertes Xcode-Archiv, TestFlight, iPhone-Abnahme und App-Store-Einreichung sind ungeprüft.",
    "Bei Freigabe der iOS-Linie zuerst das archivierte Build einer Revision zuordnen.",
    "prod/docs/STORE-PUBLISHING-PLAN.md · vitalos@2e4372e",
    "28.11.2026"
  ]
];
const tasks:Task[]=raw.map((r,id)=>({id,area:r[0],title:r[1],status:r[2],p:r[3],variant:r[4],detail:r[5],next:r[6],source:r[7],date:r[8]}));
const summaries=["Manueller Kern und Health-Import in Quelle; Geräteabnahme offen.", "Sieben App-Pins geprüft; alle entsprechen master.", "Löschtest dokumentiert. Health-Datenschutz und Live-Impressum offen.", "Routen in Quelle geklärt; aktueller DNS-/HTTP-Nachweis fehlt.", "AAB und Grafiken dokumentiert. Kein Track-/Upload-Nachweis.", "Coaching vor Store. Premium-Preis, Zahlung und Entitlements offen."];
const phases=[["01", "Clarity und die fünf integrierten Apps abnehmen", "Aktuell", [3, 8, 10, 27, 31, 32, 33, 35]], ["02", "Android- und iOS-Abnahme getrennt führen", "Bei Gerätefreigabe", [6, 13, 28, 36]], ["03", "Release-Voraussetzungen prüfen", "Nach Geschäftsgate", [12, 14, 17, 18, 20, 21, 22, 34]], ["04", "Observe veröffentlichen", "Nur nach Freigabe", [23]], ["05", "Operate erproben", "Später", [9, 25, 26, 30]]];
const history=[["03.11.", "Grundlage geschaffen", "Produktstrategie, Entwicklerkonto, Domainkäufe und rechtliche Dokumente liegen vor."], ["04.11.", "Webseiten im Verlauf ergänzt", "Produkt- und Personenseite vorhanden; aktuelle Domain-Routen noch nicht live verifiziert."], ["05.11.", "Firebase Blaze aktiviert", "Cloud Billing wurde verknüpft. Kostenlimits und serverseitiger Analysepfad bleiben zu prüfen."], ["07.11.", "Projektstand konsolidiert", "Erste Dashboard-Version: 27 Punkte, V1.2.0 und wöchentliches Free-Budget als damaliger Kenntnisstand."]];
const earlierThisWeek=[["23.11.","Produktintegration","Acht von neun Pins auf master-Stand. Nur fuel-dev liegt neun Commits vor dem Produkt."],["23.11.","Android-Abnahme","Frisch signiertes Release-AAB im Emulator installiert und gestartet. Login mit Konto, Gerätetest und Play-Track bleiben unbestätigt."],["23.11.","Firebase","Shell-Deploy, Live-Smoke und Firestore-Regel-Deploy am geprüften Head erfolgreich."]];
const archive50=[["07.12.", "Fünf App-Repositories eingebunden", "6Pack und Skills gehören zu Plan, Habits zu Journal und Learn zu Fitness. Fitness liegt einen Commit und Plan zwei Commits vor ihrem Pin."], ["07.12.", "Produktvarianten und Hosting", "Observe startet mit Clarity Switch. Operate behält den strukturierten AlphaOS-Ablauf. Der Handoff dokumentiert das Firebase-Hosting des Clarity-Builds. Ein angemeldeter End-to-End-Test bleibt offen."]];
const archive51=[["14.12.", "Fünf App-Pins erneut geprüft", "Meta 67fab60 bindet Fitness 62e7dbb, Fuel 4bc5388, Journal 006f9a8, Plan 0f8fb0d und Relax fabf8a0 ein. Fitness und Fuel haben neuere master-Stände; deren Änderungen sind noch nicht integriert."], ["14.12.", "Relax wieder als Gitlink", "Die frühere Downstream-Kopie ist im aktuellen Meta-Tree ein Submodul von Vital-OS/relax-dev. Vier weitere App-Pins und focus-pet sind ebenfalls Gitlinks."], ["14.12.", "Release-Nachweisgrenze", "Produktdokumente und Closed-Test-Klickliste wurden erneut gelesen. Kein direkter Play-Console-, Geräte-, Registrar- oder Firebase-Console-Nachweis für eine neue Freigabe."]];
const archive52=[["21.12.","App-Layout und sechs Pins","Meta a196681 führt die Apps unter src/apps/. 6Pack ist jetzt ein eigener Gitlink. Fitness, Fuel, Journal und Relax entsprechen master; Plan und 6Pack haben neuere, noch nicht integrierte master-Stände."],["21.12.","Release-Nachweise weiter getrennt","Die Repo-Änderungen belegen Quellintegration. Ein neuer Play-Track, eine Store-Einreichung, iPhone-Abnahme und aktuelle DNS-/Rechtsseiten-Abnahme sind daraus nicht nachgewiesen."]];
const changes=[["28.12.","Sieben App-Pins geprüft","Meta a86dc49 bindet Fitness, Fuel, Journal, Plan, Relax, 6Pack und Training unter src/apps/ ein. Alle sieben Pins entsprechen den am 28.12. gelesenen master-Spitzen."],["28.12.","Produkt- und Dev-Quellen verknüpft","Der App-Drilldown verlinkt Produktbeschreibungen beziehungsweise README und belegte Dev-Boards. Fehlende eigenständige Boards werden ausdrücklich gekennzeichnet."],["28.12.","Release-Nachweise getrennt","Quellintegration beweist weder Play-Upload noch Gerätetest. Console-, DNS- und Live-Rechtsseiten-Status bleiben ohne direkten Nachweis ungeprüft."]];
const previousChanges=[["28.11.", "Alle neun Sub-Apps verglichen", "Seit dem 23.11. sind alle neun Gitlinks weitergerückt. Fuel ist aufgeholt. Plan liegt 12, Relax 6 und Skills 3 Commits vor dem jeweiligen Pin."], ["28.11.", "Smart Logging erreicht die Store-Shell", "Journal e742021 ist eingebunden. Der Produkt-Webbuild mit Kontingentanzeige ist dokumentiert. Der angemeldete Gerätetest bleibt offen."], ["28.11.", "Android und iOS einzeln prüfbar", "Das Dashboard führt Build, Test, Einreichung und Veröffentlichung je Plattform. Der letzte dokumentierte Android-Emulatorstart gehört zum Build vom 22.11."]];
const archive47=[["16.11.", "Meta-Stand und Pins geprüft", "6bb6b08 mit neun zugänglichen Gitlinks. Journal 04836dc integriert; vier andere Master-Stände sind neuer als ihre Pins."], ["16.11.", "PR #42 erledigt; keine Merge-Aufforderung", "Merge vom 14.11. frisch geprüft, einschließlich Head, Reviews, Threads und Checks. Keine offenen Meta-PRs beim Abruf."], ["16.11.", "Löschung und Store-Vorbereitung nachträglich belegt", "Neuere Dokumente belegen Lösch-Function-Test, signiertes AAB und Store-Grafiken. Kein in diesem Lauf ausgeführter Build der App und kein Console-Upload."], ["16.11.", "Health-Import erweitert den Prüfbedarf", "Code/Runbook vom 14.11. vorhanden. Native Gerätefälle sowie öffentliche Datenschutz-/Console-Angaben bleiben offen."], ["16.11.", "KI-Stand korrigiert", "Neuere Scope- und Data-Safety-Doku beschreiben Store ohne aktive KI. Die frühere Deployment-Meldung aus KW 46 ist kein aktueller Endnachweis."], ["16.11.", "Wochenbilanz und Voice bereits integriert", "Dateien am gepinnten journal-app-Commit gelesen. Kein erneuter Implementierungsauftrag."], ["16.11.", "Dashboard-Ablage zentralisiert", "Website-/vos-Kopien nur zur Migration gelesen. Öffentliche Ausgabe enthält keine Mail-Links, Browserdaten, Klienten-/Finanzdaten oder Zugangsdaten."]];
const archive46=[["09.11.", "V1.3.0 und Tagesbudget übernommen", "Am 08.11. freigegeben: Body, Business, Balance, Being; eine kostenlose Analyse pro Tag. Feature-Freeze bis 07.02.2027 dokumentiert."], ["09.11.", "Android-Artefakte nachträglich belegt", "Dokumentation vom 06.11. belegt Debug-APK und signierte AAB aus cb4a55b. Geräteabnahme und Store-Upload bleiben offen."], ["09.11.", "Shell-Deploy wieder grün", "GitHub bestätigt erfolgreichen Shell-Deploy für a1b762e am 08.11. nach Lockfile-Fix."], ["09.11.", "SmartLog-Deployment gemeldet", "CEO-Dispatch meldet Backend-Deployment am 08.11.; Emulator-Endnachweis fehlt weiterhin."], ["09.11.", "Premium und Coaching getrennt", "6,90 / 9,90 Euro sind Preistests. Coaching/Patreon ist als parallele Spur freigegeben, nicht als gestartetes Angebot."], ["09.11.", "Prüfgrenzen aktualisiert", "Rechtsdokumente gelesen, Domain-Abrufe fehlgeschlagen, Play Console nicht direkt zugänglich. Keine Releasefreigabe bestätigt."]];
const fitnessHistory=["13.11.","Fitness-Produktdashboard ergänzt","Anfänger-Einstieg, freiwillige Detailtiefe, explizite Bestätigung und zwei Trainingsmodi als Konzept festgehalten; keine Implementierungsfreigabe."];
const evidence=[["Aktuelles App-Layout","https://github.com/Vital-OS/vitalos/blob/edd7124f37558cf9c392e36bfbfce537dd71cb06/docs/APPS-LAYOUT.md"],["Produkt-Hosting und Clarity","https://github.com/Vital-OS/vitalos/blob/edd7124f37558cf9c392e36bfbfce537dd71cb06/docs/ARBEITSSTAND-2026-11-28.md"],["Integration und Produktabnahme","https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/PRODUCT-CHECKOUT.md"],["Android und iOS","https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/STORE-PUBLISHING-PLAN.md"],["Meta-Stand und Submodule", "https://github.com/Vital-OS/vitalos/tree/67fab60e3a2dce140cfd1ca5ac382700f11f4a50"], ["Submodul-Ursprünge", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/.gitmodules"], ["Observe / Operate Scope", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/SCOPE-OBSERVE-V1.md"], ["Firebase und URL-Zuordnung", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/FIREBASE.md"], ["Data Safety / dokumentierter Löschtest", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/DATA-SAFETY-ANSWERS.md"], ["Native Health-Gerätefälle", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/NATIVE-HEALTH-PROFILE.md"], ["Play-Vorbereitung, keine Einreichung", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/docs/PLAY-CLOSED-TEST-CLICKLIST.md"], ["Store-Grafiken und Grenzen", "https://github.com/Vital-OS/vitalos/blob/67fab60e3a2dce140cfd1ca5ac382700f11f4a50/prod/branding/store/README.md"], ["Journal am integrierten Pin", "https://github.com/Vital-OS/journal-dev/tree/006f9a8df97389fa86b470c7d167ea039a0bd188"], ["PR #42 bereits gemergt", "https://github.com/Vital-OS/vitalos/pull/42"], ["Shell-Deploy vom 23.11.", "https://github.com/Vital-OS/vitalos/actions/runs/45134479894"], ["Öffentliche Rollenübersicht / Geschäftsgate", "https://github.com/nimmsel23/dashboards/blob/9b40fde4a6b30a97e6dae2da38946a03bf5764b2/vitalos/index.html"]];
const statusClass=(s:string)=>s==='Erledigt'?'done':s==='Blockiert'?'blocked':s==='Unbekannt'?'unknown':'open';
const fitnessDecisions = [
 ['Anfänger zuerst','Bestätigt','P0','Angeleitet ins Training starten und den eigenen Körper besser verstehen.','Erstes Workout ohne zusätzliche Erklärung beginnen können.'],
 ['Coach-Plan oder Vorlage','Bestätigt','P0','Ein bereitgestellter Coach-Plan oder ein vorgefertigtes Workout gibt den Einstieg.','Umfang der Planerstellung und Zuweisung durch Coaches klären.'],
 ['Explizit bestätigen','Bestätigt','P0','Übungen und Sätze abhaken; Eingaben und Korrekturen bleiben möglich. Planwerte sind keine automatisch absolvierten Werte.','Abhaken, Ändern und Überspringen im Ablauf konkretisieren.'],
 ['Freiwillige Detailtiefe','Bestätigt','P0','Auch ein Split ohne Übungen ist ein gültiger Eintrag. Auswertungen bleiben auf die vorhandenen Daten begrenzt.','Für jede Eingabestufe nachvollziehbare Auswertungen definieren.'],
 ['Zwei Trainingsmodi','Bestätigt','P1','Skills-Runner für Zirkel, Calisthenics und Sixpack; freies Logging über vorausgefüllte Session oder Plan-Tab.','Beide Abläufe an einem Beispielworkout durchspielen.'],
 ['Gemeinsamer Session-Kern','Vorschlag','P1','Beide Modi könnten denselben Plan, dieselben Bestätigungen und dieselbe Historie nutzen.','Mit vorhandener Architektur abgleichen; noch keine Umsetzung bestätigt.'],
 ['Belastung & Superkompensation','Offen','P1','Muskelvisualisierung und relative Superkompensationswerte gehören zur ursprünglichen Vision. Modell, Datenbasis und Aussagegrenzen sind offen.','Modell fachlich prüfen; Schätzungen sichtbar von gemessenen Daten trennen.'],
 ['Skills, Coaching & Tarife','Offen','P2','Bedeutung von Skills, Coach-Editor, Plan-Zuweisung und Fitness-Grenzen zwischen Observe/Free und Operate/Premium sind noch offen.','Entscheidungen im CPO-Gespräch treffen; keine Tarifzuordnung vorwegnehmen.']
];
function FitnessDashboard(){
 const [mode,setMode]=useState('Runner'),[level,setLevel]=useState(0),[state,setState]=useState('Alle'),[prio,setPrio]=useState('Alle');
 const levels=[['Nur Split','Push / Pull / Legs','Split-Ratio im Trainingszyklus','Keine konkreten Übungen, keine individuelle Muskelbelastung.'],['Übungen','Split + ausgeführte Übungen','Zuordnung zu beanspruchten Muskeln','Keine quantifizierte Belastung ohne weitere Angaben.'],['Sätze & Wiederholungen','Übungen + bestätigte Sätze / Wiederholungen','Dokumentierter Trainingsumfang','Gewicht, Anstrengung und Erholung bleiben unbekannt.'],['Weitere Details','Zusätzlich Gewicht und optional Anstrengung','Detaillierter Verlauf vergleichbarer Einträge','Kein direkt gemessener Erholungs- oder Superkompensationswert.']];
 const list=fitnessDecisions.filter(x=>(state==='Alle'||x[1]===state)&&(prio==='Alle'||x[2]===prio));
 return <div className="fitness">
 <section className="fitness-hero"><div><div className="eyebrow">VITALOS / FITNESS · PRODUKTVISION</div><h2>Wissen, was zu tun ist.<br/>Verstehen, was es bewirkt.</h2><p>Anfänger starten mit einem Plan, dokumentieren so viel sie möchten und entdecken ihr Training durch verständliche Visualisierungen.</p><span className="fitness-stamp">Konzeptstand · 13. November 2026</span></div><div className="fitness-cycle"> <span>01 <b>Orientierung</b><small>Coach-Plan oder Workout-Vorlage</small></span><span>02 <b>Durchführung</b><small>Explizit abhaken und frei ergänzen</small></span><span>03 <b>Verständnis</b><small>Auswertung passend zur Datentiefe</small></span></div></section>
 <div className="fitness-metrics"><div><strong>2</strong><span>Trainingsmodi</span></div><div><strong>4</strong><span>Stufen der Eingabetiefe</span></div><div><strong>5</strong><span>Bestätigte Produktentscheidungen</span></div><div><strong>Offen</strong><span>Implementierungsnachweis</span></div></div>
 <div className="sectiontitle"><h2>Ein Training. Zwei Bedienweisen.</h2><span>Beschlossener Produktumfang</span></div>
 <section className="fitness-panel"><div className="segmented" aria-label="Trainingsmodus">{['Runner','Freies Logging'].map(x=><button key={x} aria-pressed={mode===x} className={mode===x?'on':''} onClick={()=>setMode(x)}>{x==='Runner'?'Skills-Runner':x}</button>)}</div><div className="fitness-mode"><div><div className="eyebrow">{mode==='Runner'?'GEFÜHRTER ABLAUF':'FLEXIBLE SESSION'}</div><h3>{mode==='Runner'?'Schritt für Schritt durchs Workout':'Der Plan bleibt sichtbar. Du bleibst flexibel.'}</h3><p>{mode==='Runner'?'Für Zirkeltraining, Calisthenics und Sixpack-Workouts: Die aktuelle Station steht im Mittelpunkt. Ausgeführte Schritte werden ausdrücklich bestätigt; Angaben lassen sich ergänzen.':'Start über eine vorausgefüllte Session oder einen eigenen Plan-Tab. Übungen und Sätze sind frei zugänglich, editierbar und einzeln bestätigbar.'}</p></div><ol>{(mode==='Runner'?['Workout auswählen','Aktuelle Übung ausführen','Abhaken und Angaben ergänzen','Zum nächsten Schritt wechseln']:['Session oder Plan öffnen','Übung und Satz auswählen','Ausführung bestätigen und Werte eingeben','Session mit tatsächlichen Einträgen abschließen']).map(x=><li key={x}>{x}</li>)}</ol></div><p className="notice">Gemeinsame Regel: Geplant ist nicht absolviert. Nur bestätigte Ausführung fließt in die Trainingshistorie ein. Dies ist eine Ablaufbeschreibung, kein laufender Workout-Tracker.</p></section>
 <div className="sectiontitle"><h2>Du bestimmst die Detailtiefe.</h2><span>Interaktive Produktlogik</span></div>
 <section className="fitness-panel"><div className="fitness-levels">{levels.map((x,i)=><button key={x[0]} aria-pressed={level===i} className={level===i?'chosen':''} onClick={()=>setLevel(i)}><small>0{i+1}</small>{x[0]}</button>)}</div><div className="fitness-data" aria-live="polite"><div><small>ERFASST</small><h3>{levels[level][1]}</h3></div><div><small>DARAUS SICHTBAR</small><h3>{levels[level][2]}</h3></div></div><p className="notice"><b>Aussagegrenze:</b> {levels[level][3]} Mehr Details sind optional. Es werden keine fehlenden Werte erfunden.</p></section>
 <div className="sectiontitle"><h2>Entscheidungen & offene Fragen</h2><span>{list.length} von {fitnessDecisions.length} Punkten</span></div><div className="filters"><select aria-label="Fitness Entscheidungsstatus" value={state} onChange={e=>setState(e.target.value)}>{['Alle','Bestätigt','Vorschlag','Offen'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Fitness Priorität" value={prio} onChange={e=>setPrio(e.target.value)}>{['Alle','P0','P1','P2'].map(x=><option key={x}>{x}</option>)}</select><button className="reset" onClick={()=>{setState('Alle');setPrio('Alle')}}>Zurücksetzen</button></div><p className="fitness-caption">„Bestätigt“ = im Gespräch entschieden, nicht entwickelt oder veröffentlicht. Prioritäten sind ein CPO-Vorschlag.</p>
 <div className="fitness-decisions">{list.map(([title,status,p,detail,next])=><details key={title}><summary><span className={'badge '+(status==='Bestätigt'?'done':'open')}>{status}</span><strong>{title}</strong><span className="priority">{p}</span><span>⌄</span></summary><div><p>{detail}</p><p className="next"><b>Nächster Schritt:</b> {next}</p></div></details>)}{!list.length&&<p className="empty">Keine Punkte für diese Filter.</p>}</div>
 <div className="sectiontitle"><h2>Roadmap für das Fitness-Produkt</h2><span>Vorschlag · keine zugesagten Termine</span></div><div className="fitness-roadmap">{[['01','Produktregeln festhalten','Eingabetiefe, Bestätigung und die zwei Modi sind beschrieben.','Nächster Schritt: offene Begriffe und Coach-Rolle entscheiden.'],['02','Einen Trainingsablauf erproben','Eine Vorlage durch Runner und freie Session führen.','Abnahmevorschlag: Ein Anfänger startet und beendet das Workout ohne mündliche Hilfe; keine Planwerte werden ungefragt als Leistung gespeichert.'],['03','Visualisierung prüfen','Split-Ratio und Muskelzuordnung getrennt entwickeln und testen.','Gate: Erfasste Daten und Aussagegrenzen sind sichtbar; ein Belastungs- oder Erholungsmodell benötigt einen eigenen fachlichen Nachweis.']].map(([n,t,d,a])=><details key={n}><summary><b>{n}</b><strong>{t}</strong><span>⌄</span></summary><p>{d}</p><p className="notice">{a}</p></details>)}</div>
 <section className="fitness-panel fitness-source"><div className="eyebrow">HERKUNFT & EINORDNUNG</div><h3>Aus Erfahrung mit Fitness-Apps entstanden.</h3><div className="fitness-tags">{['Madbarz','Thenics','6 Pack Promise','Strong'].map(x=><span key={x}>{x}</span>)}</div><p>Vom Gründer genannte Inspirationsquellen. Welche konkreten Funktionen übernommen oder verbessert werden sollen, ist noch zu klären; kein geprüfter Vergleich der Apps.</p><p><b>Quelle:</b> CPO-Gespräch in diesem Thread, 13.11.2026. Fitness ist Teil des VitalOS Skill Stacks. Die Zuordnung zu Observe/Free und Operate/Premium bleibt offen.</p><p><b>Wochenänderung · KW 46:</b> Ursprüngliche Fitness-Vision, Anfänger-Einstieg, freiwillige Detailtiefe, explizites Abhaken und zwei Trainingsmodi erstmals als Produktdashboard festgehalten.</p><p className="notice">Kein neuer Git-/Release-Abgleich für Fitness in dieser Ergänzung. Bestehende Projekt- und Wochenstände bleiben erhalten. Die Produktplanung ist keine Freigabe einer App-Implementierung oder einer Änderung des dokumentierten Feature-Freeze.</p></section>
 </div>
}
function LinearActions({ task, sourceUrl }: { task: Task; sourceUrl: string }) {
  const storageKey = 'vitalos:linear:' + JSON.stringify([task.area, task.title]);
  const [issueUrl, setIssueUrl] = useState('');
  const [savedUrl, setSavedUrl] = useState('');
  const [message, setMessage] = useState('');

  function validatedIssueUrl(value: string) {
    try {
      const url = new URL(value.trim());
      if (url.origin !== 'https://linear.app' || url.username || url.password) return '';
      if (!/^\/[^/]+\/issue\/[A-Z0-9]+-\d+(?:\/[^/]+)?\/?$/i.test(url.pathname)) return '';
      return url.origin + url.pathname;
    } catch {
      return '';
    }
  }

  useEffect(() => {
    try {
      const url = validatedIssueUrl(localStorage.getItem(storageKey) ?? '');
      setSavedUrl(url);
      setIssueUrl(url);
    } catch {
      setMessage('Dieser Browser kann die Zuordnung nicht dauerhaft speichern.');
    }
  }, [storageKey]);

  function saveLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = validatedIssueUrl(issueUrl);
    if (issueUrl.trim() && !url) {
      setMessage('Bitte einen Linear-Link im Format linear.app/workspace/issue/TEAM-123 einfügen.');
      return;
    }
    setSavedUrl(url);
    setIssueUrl(url);
    try {
      if (url) localStorage.setItem(storageKey, url);
      else localStorage.removeItem(storageKey);
      setMessage(url ? 'Ticket in diesem Browser verknüpft.' : 'Zuordnung entfernt.');
    } catch {
      setMessage('Die Zuordnung gilt nur, solange dieses Detail geöffnet ist.');
    }
  }

  const draftUrl = new URL('https://linear.new/');
  draftUrl.search = new URLSearchParams({
    title: task.title,
    description: [
      'Bereich: ' + task.area + ' · Dashboard-Priorität: ' + task.p,
      '',
      'Quellenstand: ' + task.date,
      'Projektquelle: ' + sourceUrl,
    ].join('\n'),
  }).toString();

  return (
    <section className="linear-actions" aria-label="Linear">
      <h3>Linear</h3>
      {savedUrl && <a href={savedUrl} target="_blank" rel="noopener noreferrer">In Linear öffnen ↗</a>}
      <form onSubmit={saveLink}>
        <label htmlFor="linear-issue-url">Vorhandenes Ticket verknüpfen</label>
        <div className="linear-input-row">
          <input id="linear-issue-url" type="url" value={issueUrl}
            onChange={event => { setIssueUrl(event.target.value); setMessage(''); }}
            placeholder="https://linear.app/…/issue/TEAM-123" />
          <button type="submit">Speichern</button>
          {savedUrl && <button type="button" onClick={() => {
            setIssueUrl('');
            setSavedUrl('');
            try {
              localStorage.removeItem(storageKey);
              setMessage('Zuordnung entfernt.');
            } catch {
              setMessage('Die gespeicherte Zuordnung konnte nicht entfernt werden.');
            }
          }}>Entfernen</button>}
        </div>
      </form>
      <p role="status">{message}</p>
      {!savedUrl && (task.status === 'Offen' || task.status === 'Blockiert') && (
        <>
          <p>Vor dem Anlegen offene und geschlossene Tickets und PRs auf Duplikate prüfen.</p>
          <a href={draftUrl.toString()} target="_blank" rel="noopener noreferrer">Linear-Ticket vorbereiten ↗</a>
        </>
      )}
    </section>
  );
}

export default function Page(){const [view,V]=useState('Produktentwicklung'),[area,A]=useState('Alle Bereiche'),[priority,P]=useState('Alle Prioritäten'),[status,S]=useState('Alle Status'),[variant,F]=useState('Alle'),[query,Q]=useState(''),[selected,D]=useState<Task|null>(null),[week,W]=useState('Diese Woche');
const pages:Record<string,string>={'Produktentwicklung':'produkt','Überblick':'bereiche','Fitness':'fitness','Roadmap':'roadmap','Wochenansicht':'woche','Stack & Varianten':'stack'};
function navigate(name:string){V(name);window.location.hash=pages[name];}
useEffect(()=>{function sync(){const key=window.location.hash.slice(1);V(Object.keys(pages).find(name=>pages[name]===key)||'Produktentwicklung');}sync();window.addEventListener('hashchange',sync);return ()=>window.removeEventListener('hashchange',sync);},[]);
const filtered=tasks.filter(t=>(area==='Alle Bereiche'||t.area===area)&&(priority==='Alle Prioritäten'||t.p===priority)&&(status==='Alle Status'||t.status===status)&&(variant==='Alle'||t.variant===variant||t.variant==='Beide')&&`${t.title} ${t.detail} ${t.area}`.toLowerCase().includes(query.toLowerCase()));
const row=(t:Task)=><button className="task" key={t.id} onClick={()=>D(t)}><span className={'mark '+statusClass(t.status)}>{t.status==='Erledigt'?'✓':t.status==='Blockiert'?'!':t.status==='Unbekannt'?'?':'○'}</span><span className="taskname">{t.title}<small>{t.area} · {t.variant==='Beide'?'Gemeinsam':t.variant}</small></span><span className="priority">{t.p}</span><span className={'badge '+statusClass(t.status)}>{t.status}</span><span className="arrow">↗</span></button>;
return <div className="shell"><aside className="sidebar"><a className="brand" href="#produkt"><b className="logo">V</b>VitalOS<span>DEV</span></a><div className="projectlabel">DEVELOPMENT WORKSPACE</div><nav>{Object.keys(pages).map((n,i)=><button className={view===n?'active':''} key={n} onClick={()=>navigate(n)}><span>{['◈','◫','◇','⌁','▤','⊞'][i]}</span>{n}{n==='Wochenansicht'&&<em>KW 53</em>}</button>)}</nav><div className="projectlabel">PROJEKTBEREICHE</div><nav>{areas.map((a,i)=><button key={a} className={area===a?'selected':''} onClick={()=>{A(a);navigate('Überblick')}}><span className={'dot d'+i}/>{a}<em>{tasks.filter(t=>t.area===a&&t.status!=='Erledigt').length}</em></button>)}</nav><div className="sidebarfoot"><span className="live"/> Android und iOS<p>Daniel Nimmrichter<br/>Quellenbasiertes Projektdashboard</p></div></aside><main><header><div>Workspace <span>/</span> VitalOS <span>/</span> <b>{view}</b></div><span className="snapshot">{view==='Fitness'?'◷ Konzept 13. Nov. 2026':'Stand 28. Dez. 2026'}</span></header><div className="content"><div className="heading"><div className="eyebrow">VITALOS · PRODUKT & ENTWICKLUNG</div><h1>{view==='Produktentwicklung'?'VitalOS Produktentwicklung':view==='Fitness'?'Fitness. Der Ursprung von VitalOS.':view==='Überblick'?'Projektbereiche':view==='Roadmap'?'Der Weg zum Release.':view==='Wochenansicht'?'Was sich bewegt hat.':'Eine Basis. Zwei Varianten.'}</h1><p>{view==='Produktentwicklung'?'Von der einzelnen App über die gemeinsame Shell bis zur Auslieferung auf dem Handy.':view==='Fitness'?'Produktentscheidungen, Trainingsmodi und die nächsten offenen Fragen.':view==='Überblick'?'Sechs Bereiche. Ein klarer nächster Schritt. Dein VitalOS-Projekt im Überblick.':view==='Roadmap'?'Etappen aufklappen, Aufgaben prüfen und Abhängigkeiten verstehen.':view==='Wochenansicht'?'Datierte Fortschritte und offene Prüfungen in einer kompakten Wochenübersicht.':'Observe und Operate teilen Daten und Tagespraxis. Premium soll die KI-Nutzung erweitern.'}</p></div>{view==='Produktentwicklung'?<ProductDelivery openWeek={()=>navigate('Wochenansicht')}/>:view==='Fitness'?<FitnessDashboard/>:<><div className="topline"><div className="segmented">{['Alle','Observe','Operate'].map(x=><button key={x} className={variant===x?'on':''} onClick={()=>F(x)}>{x==='Alle'?'Gesamtprojekt':x+(x==='Observe'?' / Free':' / Premium')}</button>)}</div><span className="muted">Dokumentierter Stand · kein Live-Sync</span></div>
<div className="stats">{[['Erledigte Punkte','Erledigt','green'],['Offene Aufgaben','Offen','blue'],['Blocker','Blockiert','red'],['Noch zu klären','Unbekannt','gray']].map(([label,st,color])=><button className={'stat '+color} key={st} onClick={()=>{S(status===st?'Alle Status':st);navigate('Überblick')}}><span>{label} ↗</span><strong>{tasks.filter(t=>t.status===st&&(variant==='Alle'||t.variant===variant||t.variant==='Beide')).length.toString().padStart(2,'0')}</strong><small>{st==='Erledigt'?'Bestätigt oder dokumentiert':st==='Blockiert'?'Abhängigkeiten auflösen':st==='Unbekannt'?'Nachweise fehlen':'Nächste Umsetzung'}</small></button>)}</div>
{view!=='Stack & Varianten'&&<div className="filters"><input aria-label="Aufgaben suchen" placeholder="⌕  Aufgaben durchsuchen …" value={query} onChange={e=>Q(e.target.value)}/><select aria-label="Bereich" value={area} onChange={e=>A(e.target.value)}>{['Alle Bereiche',...areas].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Priorität" value={priority} onChange={e=>P(e.target.value)}>{['Alle Prioritäten','P0','P1','P2'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Status" value={status} onChange={e=>S(e.target.value)}>{['Alle Status','Erledigt','Offen','Blockiert','Unbekannt'].map(x=><option key={x}>{x}</option>)}</select><button className="reset" onClick={()=>{A('Alle Bereiche');P('Alle Prioritäten');S('Alle Status');Q('');F('Alle')}}>Zurücksetzen</button></div>}
{view==='Überblick'&&<><section className="focus"><span className="focusicon">↗</span><div><div className="eyebrow">NÄCHSTER MEILENSTEIN</div><h2>Produktstand sichern. Geschäftsgate beachten.</h2><p>Shell-Stand und neue Datenflüsse sind dokumentiert. Store-Arbeit folgt erst nach belegter Nachfrage und eigener Freigabe.</p></div><button onClick={()=>navigate('Roadmap')}>Roadmap öffnen →</button></section><div className="sectiontitle"><h2>Projektbereiche</h2><span>{filtered.length} passende Punkte · P0 zuerst</span></div><div className="cards">{areas.map((a,i)=>{const list=filtered.filter(t=>t.area===a);if(!list.length)return null;const done=tasks.filter(t=>t.area===a&&t.status==='Erledigt').length,total=tasks.filter(t=>t.area===a).length;return <section className="card" key={a}><div className="cardhead"><span className={'areaicon d'+i}>{['◈','⌘','§','◎','▷','€'][i]}</span><span className="cardcount">{done}/{total} dokumentiert erledigt</span></div><h2>{a}</h2><p className="summary">{summaries[i]}</p><div className="bar"><i style={{width:`${done/total*100}%`}}/></div>{list.sort((a,b)=>a.p.localeCompare(b.p)).map(row)}</section>})}</div>{!filtered.length&&<div className="empty">Keine Aufgaben für diese Filter. <button onClick={()=>{S('Alle Status');A('Alle Bereiche');P('Alle Prioritäten');Q('')}}>Filter löschen</button></div>}</>}
{view==='Roadmap'&&<section className="roadmap"><p className="notice">Reihenfolge statt zugesagter Termine. Release-Gates gelten erst nach belegter Abnahme als erfüllt.</p>{phases.map(([num,title,when,ids])=>{const list=filtered.filter(t=>(ids as number[]).includes(t.id));return <details key={num as string} open={num==='01'}><summary><b className="phase">{num}</b><span><strong>{title}</strong><small>{when} · {list.length} passende Aufgaben</small></span><span className="chevron">⌄</span></summary><div className="phasebody">{list.length?list.map(row):<p>Keine passenden Aufgaben unter den aktuellen Filtern.</p>}<p className="accept"><b>Abnahme:</b> {num==='01'?'Commit, Datenpfade und Konto-/Domainstatus sind nachvollziehbar dokumentiert.':num==='02'?'Einträge bleiben nach Offline-Sync erhalten; erneute Übernahme erzeugt keine Duplikate.':num==='03'?'Testpaket, finale URLs und Console-Angaben sind vollständig geprüft.':num==='04'?'Tests und kontospezifische Freigaben sind abgeschlossen; Einreichung ist bestätigt.':'Berechtigungen, Kontingente, Zahlungsstatus und Fehlerfälle sind serverseitig geprüft.'}</p></div></details>})}</section>}
{view==='Wochenansicht'&&<section className="week"><div className="sectiontitle"><h2>{week==='Archiv KW 45'?'02.–08. November · KW 45':week==='Archiv KW 46'?'09.–15. November · KW 46':week==='Archiv KW 47'?'16.–22. November · KW 47':week==='Archiv KW 48'?'23.–29. November · KW 48':week==='Archiv KW 50'?'07.–13. Dezember · KW 50':week==='Archiv KW 51'?'14.–20. Dezember · KW 51':week==='Archiv KW 52'?'21.–27. Dezember · KW 52':'28. Dezember–03. Januar · KW 53'}</h2><select aria-label="Zeitraum" value={week} onChange={e=>W(e.target.value)}><option>Diese Woche</option><option>Seit letztem Quellenstand</option><option>Archiv KW 52</option><option>Archiv KW 51</option><option>Archiv KW 50</option><option>Archiv KW 48</option><option>Archiv KW 47</option><option>Archiv KW 46</option><option>Archiv KW 45</option></select></div><p className="notice">Vergleich mit dem zuletzt veröffentlichten Stand vom 21.12. KW 45–52 bleiben als Archiv erhalten. Unveränderte Aufgaben tragen ihr letztes eigenes Prüfdatum.</p>{(week==='Archiv KW 45'?history:week==='Archiv KW 46'?[...archive46,fitnessHistory]:week==='Archiv KW 47'?archive47:week==='Archiv KW 48'?[...previousChanges,...earlierThisWeek]:week==='Archiv KW 50'?archive50:week==='Archiv KW 51'?archive51:week==='Archiv KW 52'?archive52:changes).map(([d,t,b])=><div className="event" key={d+t}><time>{d}</time><span className="eventdot"/><div><h3>{t}</h3><p>{b}</p></div></div>)}<h2 className="weeksubtitle">{week.startsWith('Archiv')?'Historische Quellenlage · keine aktuellen Aufgaben':'Neu bewertete Aufgaben'}</h2>{!week.startsWith('Archiv')&&filtered.filter(t=>t.date==='21.12.2026').map(row)}<h2 className="weeksubtitle">Quellen & Prüfgrenzen</h2><ul>{evidence.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title} ↗</a></li>)}</ul><p className="notice">GitHub-Quellen und alle fünf Pins zugänglich. Kein direkter Zugriff auf Play Console, Firebase Console, Registrar, lokale Artefakte oder Testgeräte. Live-Webabrufe waren nicht möglich; daraus folgt kein Ausfall. App Store Connect und TestFlight wurden nicht direkt geprüft. Preis-/Bedarfsannahmen und historische Angaben ohne neuen Nachweis bleiben als solche gekennzeichnet.</p></section>}
{view==='Stack & Varianten'&&<><div className="variants">{[['Observe','FREE','Manueller Kern. KI als späteres Kontingent.','Ziel: eine KI-Analyse pro Tag. Nutzung am Gerät ungeprüft.','prod/src/shell/productEdition.js · observe'],['Operate','PREMIUM','Gleiche Praxis. Mehr KI als Produktziel.','Premium-Kontingent noch offen','prod/src/shell/productEdition.js · operate']].filter(x=>variant==='Alle'||variant===x[0]).map(([name,label,desc,quota,repo])=><section className="variant" key={name}><span className="badge done">{label}</span><h2>{name}</h2><p>{desc}</p><ul><li>Journal, vier Deposits und manuelle Skills</li><li>Direkte Tags wie +hot</li><li>{quota}</li><li>Gemeinsame Speicher- und Punkteregeln</li></ul><code>{repo}</code></section>)}</div><section className="stack"><h2>Technische Basis</h2><div className="stackgrid">{[['Frontend','React · pnpm'],['Hosting','Firebase Hosting + Sites für Webseiten'],['Daten','Cloud Firestore · eur3'],['Identität','Google Login · Firebase Auth'],['Analyse','Vertex AI / Gemini · Produktanbindung im Webbuild belegt'],['Abrechnung','Blaze dokumentiert · Produkt-Zahlungsweg offen']].map(([a,b])=><div key={a}><small>{a}</small><strong>{b}</strong></div>)}</div><h2>Repositories & Zuständigkeit</h2>{[['journal-dev','Journal-Kern, Freitextanalyse, Vorschau und Übernahme','https://github.com/Vital-OS/journal-dev'],['vitalos','Meta-Repository, Integration und Skill-Submodule','https://github.com/Vital-OS/vitalos'],['vos-observe/','Historischer PWA-Prototyp im Meta-Repo; nicht die gemeinsame Store-Shell',''],['prod/src/shell/productEdition.js','Observe/Operate sind Editionen desselben Produkts','']].map(([r,d,url])=><div className="repo" key={r}><code>{url?<a href={url} target="_blank" rel="noreferrer">{r} ↗</a>:r}</code><span>{d}</span></div>)}<p className="notice">Quellprüfung 28.12. · Meta a86dc49. Die Tabelle zeigt sieben App-Gitlinks; focus-pet ist ein zusätzlicher, separat geführter Gitlink. Sie trennt gespeicherte Gitlinks von den am Prüfungstag gelesenen master-Spitzen. Upstream-Fortschritt ist keine Produktintegration; Branch-Konfiguration ersetzt keinen Pin.</p><div className="pin-table"><table><caption>Sieben App-Submodule · Prüfung 28.12.2026</caption><thead><tr><th>Meta-Pfad / Ursprung</th><th>Eingebunden</th><th>Upstream master</th><th>Vergleich</th></tr></thead><tbody>{pinAudit.map(p=><tr key={p.path}><td>{p.path}<small>{p.repo}</small></td><td><a href={`https://github.com/${p.repo}/commit/${p.pin}`} target="_blank" rel="noreferrer">{p.pin.slice(0,7)}</a></td><td><a href={`https://github.com/${p.repo}/commit/${p.upstream}`} target="_blank" rel="noreferrer">{p.upstream.slice(0,7)}</a></td><td>{p.ahead?"Neuerer master-Stand · nicht integriert":"identisch"}</td></tr>)}</tbody></table></div></section></>}
</>}<footer>VitalOS · Aufmerksamkeit und Alltag bewusster steuern.<span>Quellenstand 28.12.2026</span></footer></div></main>{selected&&<div className="overlay" onClick={()=>D(null)}><section className="drawer" role="dialog" aria-modal="true" aria-label={selected.title} onClick={e=>e.stopPropagation()}><button className="close" aria-label="Details schließen" autoFocus onClick={()=>D(null)}>×</button><div className="eyebrow">{selected.area} / {selected.variant}</div><h2>{selected.title}</h2><div className="detailtags"><span className={'badge '+statusClass(selected.status)}>{selected.status}</span><span className="priority">{selected.p} · {selected.p==='P0'?'Release-relevant':selected.p==='P1'?'Hoch':'Später'}</span></div><h3>Aktueller Stand</h3><p>{selected.detail}</p><h3>Nächster Schritt</h3><div className="next">→ {selected.next}</div><LinearActions key={selected.id} task={selected} sourceUrl={evidence[0][1]} /><h3>Nachweis & Einordnung</h3><p>{selected.source}</p><small>Quellen-/Prüfdatum: {selected.date}<br/>Stand zusammengetragen am 28.12.2026</small><p className="notice">„Erledigt“ bezieht sich nur auf den genannten Punkt. Verfügbarkeit und Umsetzung abhängiger Schritte sind separat ausgewiesen.</p><button className="primary" onClick={()=>D(null)}>Zurück zum Dashboard</button></section></div>}</div>}
