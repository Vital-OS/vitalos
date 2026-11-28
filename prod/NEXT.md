# Produkt — nächste Schritte

- [ ] Optional prüfen: eigene Standalone-Produkt-Webseiten für 6Pack, Fuel und Skills. Aktuell öffnen die getrennten TWA-APKs auf Owner-Wunsch direkt `vitalos-prod.web.app/#sixpack`, `/#fuel` und `/#skills`. Später bei Bedarf eigene Produkt-Builds/Hosts, Web-Manifeste, Icons, Firebase-Isolation und autorisierte Auth-Domains bereitstellen; erst danach TWA-Startziele und Digital Asset Links umstellen. Kein Wechsel auf private Standalone-Hosts.
- [ ] TWA-Familie: endgültige Paketkennungen und Release-Signing festlegen, passende Digital Asset Links veröffentlichen und Android-Geräteabnahme durchführen (Login, richtiger Einstieg, Zurück/Weiter, Offline/Resume). Debug-APKs und unsignierte AABs ersetzen diese Freigabe nicht.

- [x] Produkt-Fitness importiert den kompletten gemeinsamen vos-fitness-Einstieg; zweite UI-Kopie entfernt, Produktkonfiguration bleibt im Build-Wrapper.

- [x] Owner-Richtung: Observe = Clarity Switch, Operate = AlphaOS. Clarity-Spiegelung, optionale Vertiefung und gesonderte Tracker-Zustimmung implementiert; vorhandene strukturierte Operate-Ansicht erhalten.
- [ ] Vollständigen Operate-/AlphaOS-Umfang separat gegen die Prozesse prüfen; vorhandene Habits/4B-Ansicht nicht als vollständiges AlphaOS ausgeben.
