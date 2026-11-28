# Produkt — nächste Schritte

Stand: 2026-11-28. Vollständiger Bericht und Abnahmekriterien:
[Arbeitsstand](../docs/ARBEITSSTAND-2026-11-28.md).
Die folgenden fünf Punkte sind priorisiert; vorhandene Nachweise stehen im Bericht.

1. [ ] **P0 — Echte angemeldete Clarity-Abnahme.** Observe kalt starten; KI-Spiegelung, Korrektur, Vertiefung, Speichern ohne/mit Tracker-Opt-in, Reload, Retry, Kontowechsel und Moduswechsel mit geeignetem Testkonto prüfen. Danach Desktop und Android/iPhone optisch abnehmen. Bisher gibt es keinen echten KI-/Browser-/Gerätelauf der neuen Oberfläche.
2. [ ] **P1 — Operate gegen AlphaOS abgleichen.** Prozess-/Featurematrix erstellen: 4B-Domänen, Doing/Thinking/Feeling/Being, Reflexion, Handlung und Review getrennt beurteilen. Die vorhandene Habits-/4B-Ansicht ist kein Nachweis eines vollständigen AlphaOS. Keine privaten Laptop-Dienste als Produkt-Backend voraussetzen.
3. [ ] **P1 — Clarity-Dialogbudget und Backend-Tests.** Festlegen, wie mehrere Reflexionsrunden zum täglichen KI-Kontingent passen. Die neun bereits zuvor roten Wochen-Quota-Fixtures auf die tatsächlich beschlossene Tages-Policy abgleichen; keine beiläufige Preis-/Quotaänderung.
4. [ ] **P1 — Native Release-Abnahme.** Endgültige TWA-Paketkennungen/Release-Signing festlegen, passende Digital Asset Links veröffentlichen und alle fünf Flavor-APKs auf Android prüfen (Auth, Startbereich, App Links, Zurück, Offline/Resume, Fallback). Signierte Store-Artefakte und Upload bleiben offen. Capacitor separat neu synchronisieren/bauen/abnehmen, wenn dieser Releaseweg verwendet wird.
5. [ ] **P2 — Gemeinsame Buildbasis und optionale Standalone-Produktseiten.** Unterschiedliche Toolchains/Targets und verbleibende Shell-Duplikate gezielt reduzieren. Eigene Produkt-Webseiten für 6Pack, Fuel und Skills bei Bedarf separat mit Produkt-Firebase, Manifesten und Auth-Konfiguration bereitstellen; erst dann die TWA-Ziele umstellen. Aktuell öffnen sie auf Owner-Wunsch direkt die Produkt-Shell-Bereiche.

## Bereits umgesetzt

- Produkt-Fitness importiert den vollständigen gemeinsamen vos-fitness-Einstieg; zweite UI-Kopie entfernt.
- Logbuch-Verwaltung und verschachtelte Fitness-Navigation wiederhergestellt.
- Produkt-OAuth-Redirect und 6Pack-Bundle-ReferenceError korrigiert und veröffentlicht.
- Fünf TWA-Debug-APKs und fünf unsignierte AABs gebaut und technisch geprüft.
- Observe = Clarity Switch; Operate behält den strukturierten Einstieg.
- Clarity-Datenvertrag und UI sind live; Tracker-Schreibzugriffe erfordern zusätzliche Auswahl.
