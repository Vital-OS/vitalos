# shell/ — VitalOS App-Shell

SOT für alles was vitalos-spezifisch ist. Nichts hier wird aus Sub-Repos kopiert.

## Dateien

| Datei | Rolle |
|---|---|
| `VitalOSApps.js` | App-Registry (`VOS_APPS`) — welche Tempel existieren |
| `NavigationItems.js` | Tab-Registry (`NAV_ITEMS`, `SUB_NAV`, `VALID_TABS`) |
| `AppGate.jsx` | Auth-Gate — entscheidet ob Login oder App |
| `Hub.jsx` | Landing-Screen (Tab `'hub'`, Default) — Tempel-Kachelgrid mit Live-Stats pro Tempel, KEIN Fitness-Dashboard |
| `themes.js` | Theme-Registry SSOT (`DARK_THEMES`/`LIGHT_THEMES`/`THEMES`, nur `bg`+`accent`) — jedes CSS-Theme aus `src/styles/themes/*.css` muss hier registriert sein, sonst im Picker unsichtbar |

**Hub.jsx ist NICHT das Fitness-Dashboard** (Verwechslungsgefahr historisch:
`shell/Dashboard.jsx` bündelte früher 1:1 `src/fitness/Dashboard.jsx` +
`FuelDashboardWidget` und wurde nie wirklich gerendert — der `@view/dashboard`-
Alias war seit einer Umstellung tot, siehe Git-Historie. Entfernt 2026-08-02:
`Hub.jsx` ist der einzige Landing-Screen, zeigt pro Tempel eine Kachel +
optionalen Live-Stat (`FuelHubStat.jsx`, `useFitnessStat`/`useRelaxStat` inline
in `Hub.jsx`) und navigiert in den jeweiligen `*App.jsx`-Tab. Journal/Habits/
Learn haben bewusst keinen Stat — die lokalen Datenpfade dafür sind unklar
(`@habits-db` z. B. importiert hart `@fitness-db/index.firestore.js`, auch im
Coach/Local-Build) und sollten nicht blind auf dem Landing-Screen verdrahtet
werden. `src/fitness/Dashboard.jsx` (Widgets: Header, Heatmap, MuscleBody,
MuscleCoverage, SessionStatus, WeightChart) bleibt das reine Fitness-Tab-
Dashboard, erreichbar nur innerhalb des Fitness-Tabs (`FitnessApp.jsx`
SUB_NAV `dash`), nicht mehr auf dem Hub.

## App-Wrapper Pattern

Pro Sub-Repo ein `*App.jsx` + `*Shell.jsx`:
- `FitnessApp.jsx` — mounted fitness-dev Views, kennt fitness-dev Routing
- `FuelApp.jsx` / `FuelShell.jsx` — mounted fuel-dev, inkl. coach-only Tabs
- `JournalApp.jsx` / `JournalTab.jsx` — journal-dev embedded
- `HabitsApp.jsx` — journal-dev/apps/habits embedded (v1); Aktivitätsdaten bleiben in den bestehenden Firestore-Owner-Pfaden
- `LearnApp.jsx` — learn-dev embedded
- `DoorApp.jsx` — Shell-Door-Tab = Door v2 (`@view/door2`); Door v1 bleibt Standalone/Hash
- `GameApp.jsx` — Game v2 + `#game/door/<phase>` über dieselbe Door-v2-Familie

Bei Tab `game`/`door` setzt `useRasterShellSkin` am Root `data-shell-skin="raster"`
(Papier `#f6f6f2` + Chrome-Tokens), weil embedded Views das Vollbild-Theme bewusst
nicht selbst setzen. Beim Tabwechsel wird der Skin zurückgenommen.

Der `*Shell.jsx` ist für die Layout-Ebene (Sidebar, MobileShell), der `*App.jsx` für den Tab-Content.

## layout/

| Datei | Rolle |
|---|---|
| `Sidebar.jsx` / `VitalOSSidebar.jsx` | Desktop-Navigation |
| `MobileShell.jsx` | Mobile-Wrapper mit Bottom-Nav, reserviert unten Platz für Tab-Bar + Home-Indicator |
| `MobileNav.jsx` | iOS-Tab-Bar: 5 feste Slots (Home · Fitness · Fuel · Relax · Mehr). Aktiven Tab nochmal tippen → Sheet mit Unterbereichen und zusätzlichem Standalone-Link (neuer Tab, URLs in `NavigationItems.js`); Home nochmal tippen → Hub an/aus |
| `FuelMobileLayout.jsx` | Fuel-spezifisches Mobile-Layout |

Die Bottom-Nav lässt sich auf der Leiste nach unten einklappen und über den
sichtbaren Griff nach oben aufziehen. Tippen auf den Griff schaltet ebenfalls
um. Beim Einklappen schließen offene Nav-Menüs; ausgeblendete Tabs sind nicht
fokussierbar. `MobileShell` passt den Inhaltsabstand über `--mobile-nav-height`
an; Griff und Home-Indicator bleiben frei. Die Geste gehört zur Shell und
ändert nicht den gemeinsamen `useSwipeToDismiss`-Hook der App-Sheets.

## Tastaturbedienung

- `Alt+0`: Übersicht; `Alt+1` bis `Alt+7`: Journal, Fitness, 6Pack, Fuel,
  Relax, Habits, Setup (Reihenfolge aus `NAV_ITEMS`).
- `Alt+←/→`: vorherige/nächste App; `?`: Tastaturübersicht. Hilfe auch über
  die Sidebar, mobil unter „Mehr“ bzw. in der Fuel-Navigation.
- `Tab`/`Shift+Tab`: Bedienelemente; Skip-Link „Zum Inhalt springen“.
- Pfeiltasten sowie `Pos1`/`Ende`: Fokus innerhalb markierter Shell-Navs;
  `Enter`/Leertaste aktiviert Buttons. Kein automatischer Appwechsel beim
  Bewegen des Fokus. Raster berücksichtigen die sichtbare Spaltenzahl.
- Die vier Hub-App-Buttons öffnen ihre Unterbereiche per Rechtsklick,
  langem Tippen, Menütaste oder `Shift+F10`. Im Menü funktionieren
  Pfeiltasten, `Pos1`/`Ende`, Buchstabensuche, `Enter` und `Escape`.
  Der gemeinsame Trigger liegt in `packages/mini-app-shell/react/`.
- Shell-Sheets fokussieren beim Öffnen ein Bedienelement, halten den
  Tab-Fokus im Sheet und geben ihn beim Schließen zurück. Escape schließt
  die oberste Shell-Ebene; die native Hilfe lässt darunterliegende Sheets offen.
- App-Shortcuts pausieren in Eingabefeldern, bei Textkomposition und offenen
  Dialogen. Browser-Shortcuts mit Ctrl/Cmd und AltGr bleiben unangetastet.

`keyboard.js` behandelt ausschließlich mit `data-shell-nav` markierte
Shell-Navigationen; die eingebetteten App-Views behalten ihre eigenen Tasten.

## Scroll-Verhalten

Journal und Setup scrollen mit dem Dokument. Die äußeren Wrapper (`html`,
`body`, `.app-shell`) begrenzen horizontalen Überlauf mit `overflow-x: clip`;
`hidden` würde hier zusätzlich vertikale Scroll-Container erzeugen. Der
Journal-Wrapper braucht deshalb weder `h-full` noch `overflow-y-auto`.
Die globale Overscroll-Begrenzung liegt auf `html`, dem Dokument-Scroller.
Offene Sheets behalten ihre begrenzte Höhe und ihren eigenen Scrollbereich.

Die Desktop-`Sidebar` ist höhenbegrenzt (`top-6`/`bottom-6`): Logo und Footer
bleiben fix, Haupt- und Sub-Nav teilen sich einen `min-h-0 flex-1`-Scroller
(`.scroll-y` + `overscroll-contain`), sonst werden untere Einträge
abgeschnitten.

**Sidebar-Drilldown (2026-12-02):** Top-Level Journal/Fitness/Fuel/Relax/Habits/
Door/Game/Setup. Bei Apps mit `SUB_NAV` wechselt die Sidebar in die Sektion
(Zurück = „Apps“). Fitness-Klick → `#skills` / `FitnessSessionGateApp`
(SessionGate). Journal→Fitness (Crossover) → Direkt-Session ohne Gate.
Door/Game bleiben eigene Top-Level-Tabs.

## Settings/ (Setup-Tab)

Eigenständiger Setup-Tab — vitalos SSOT. Shell-eigene Sektionen:
`Account · Profile · Notifications · Appearance · Fuel · LocalDev · Advanced` + Kompositor `index.jsx`.

Der Shell-Setup-Tab ersetzt im VitalOS-Betrieb die Setup-/Settings-Einstiege
der Subapps. Deshalb sind Shell-eigene Settings-Komponenten und Adapter hier
absichtlich erlaubt, auch wenn sie Domain-Controls wie Fitness-Notifications
bedienen. Wichtig ist die Grenze: VitalOS pflegt die Shell-Oberfläche und die
Shell-spezifische `@db`-Adapter-Schicht; die Fachlogik/Views der Fitness-App
bleiben im `src/apps/fitness`-Submodule und werden nicht als stale Kopie nachgebaut.

Importierte Domain-Sektionen (einzige Sub-Repo-Anteile):
- `TrainingSection` ← `@view/fitness-settings/TrainingSection.jsx` (Split, Zyklus, Location)
- `FuelSection` ist shell-eigenes UI über `@fuel/store.js` (Tagesziele)

`LocalDevSection.jsx` = coach-only (Port-Checks, Sync-Trigger) — wird im Firebase-Build nicht angezeigt.

**INVARIANTE (2026-07-16):** Im Shell-Betrieb darf KEINE App einen eigenen
Setup-/Settings-Einstieg haben, der über app-spezifische Funktionen hinausgeht.
Generisches (Account/Auth, Theme, SW-Update, Profil, Layout, Diagnose) lebt
ausschließlich im VitalOS-Setup-Tab. Deshalb: kein `settings`-Eintrag in
`SUB_NAV`, RelaxApp/FuelWrapper routen die Settings-Views der Sub-Repos nicht.
App-spezifische Settings-Modals (z. B. Journal: Darstellung/Telegram) sind ok.

## Regel

Neue Shell-Komponente hier anlegen nur wenn sie wirklich vitalos-übergreifend ist (Navigation, Auth, Layout). Sub-Repo-spezifisches → im Sub-Repo lassen, via `@view/*` Alias einbinden.

## Ping-Pong-Fix (2026-08-22)

Der ausschlaggebende Grund für das mobile Tab-`Ping-Pong` bei Fuel/Relax war
nicht ein einzelner Hash-Bug, sondern zwei gleichzeitig aktive Sync-Quellen:

1. `App.jsx` mountete mobil zeitweise mehr als eine Shell-View gleichzeitig
   (Desktop-/Mobile-Pfad nur per CSS verborgen statt wirklich exklusiv
   gerendert). Dadurch konnten mehrere `Views`/Wrapper parallel auf denselben
   Shell-State reagieren.
2. `FuelWrapper.jsx` und `RelaxApp.jsx` spiegelten einen gerade von der Shell
   gestarteten Subtab-Wechsel sofort wieder zurück via `onSubTab(...)`, bevor
   der Zieltab stabil angekommen war. Das erzeugte das sichtbare Hin-und-Her.

Der wirksame Fix war deshalb:
- in `App.jsx` nur **eine** aktive Mobile-/Desktop-Shell-Instanz rendern
  (`matchMedia`-gesteuert, nicht nur `hidden lg:block`)
- in `FuelWrapper.jsx` und `RelaxApp.jsx` Shell-getriebene Tabwechsel per
  `shellSyncTargetRef` als laufende Synchronisation behandeln und in dieser
  Phase **kein** Echo zurück an die Shell schicken

Kurz: das Problem war eine doppelte Navigation-Synchronisation, nicht einfach
„zu viel Hashing“.

Dieselbe Regel gilt für die Embed-Routen von 6Pack und Skills
(`#sixpack/<route>`, `#skills/<skillId>`). Beide Tabs laufen seit
2026-11-14 über `prod/src/shell/CoreSkillsApp.jsx` (Skills + 6Pack, von
privater und Produkt-Shell geteilt). Eine von der Shell gesetzte Route kommt
als `initialRoute` herein und wird nur lokal übernommen, nie per
`onRouteChange` zurückgeschickt; nur Klicks im Embed melden eine Route. Ein
Reload auf dem Hash öffnet dieselbe Ansicht; die Embeds schreiben
`location.hash` und `documentElement` nicht. Die früheren Einzel-Wrapper
`SixPackApp.jsx`/`SkillsApp.jsx` liegen in
`docs/archive/shell-wrappers-2026-11-14/`.

6Pack-Push (nur private Shell): `src/shell/sixpackPush.js` registriert
`/sixpack-messaging-sw.js` im Scope `/sixpack-push/` über die Shell-Firebase-App
und wird als `enablePush` an `CoreSkillsApp` gegeben (Router und Setup-Tab).
Die Produkt-Shell reicht keinen Push durch (VAPID/Messaging-SW gehören zu
`fitness-aos`); nativ gibt `CoreSkillsApp` nie `enablePush` weiter.

## Mobile-Redesign (2026-10-11)

Ziel: iOS-native Optik statt „alles UPPERCASE + font-black + tracking“.

- **Design-Primitives** in `src/styles.css` (`.vos-bar`, `.vos-surface`,
  `.vos-fill`, `.vos-eyebrow`, `.vos-press`, `.vos-sheet`, Hairlines,
  Sheet-Animationen). Transparenzen IMMER über `color-mix()` — die
  `fit-*`-Tailwind-Farben sind reine `var()`-Werte ohne `<alpha-value>`,
  `bg-fit-card/90` erzeugt deshalb gar nichts (war der Grund für die
  durchsichtige alte Bottom-Bar).
- **Safe-Area:** nicht mehr global als Padding auf `.app-shell/main/
  .mobile-shell` (war verschachtelt → bis zu 3× Inset). Oben konsumiert der
  `ShellHeader` (compact) `--safe-top`, unten `MobileShell`/Tab-Bar
  `--safe-bottom` + `--tabbar-h`.
- **Keine globale 44px-Mindestgröße** mehr für `button/a/input` — hat
  Wochenleiste und Icon-Chips gesprengt. Bei Bedarf `.tap-target`.
- **`ShellHeader`** hat zwei Komponenten: `CompactHeader` (mobil: Sticky-
  Leiste Titel + Datums-Pill mit nativem Datepicker, Wochenleiste mit
  Aktivitäts-Punkten, Sub-Tabs als Pills, kompakte Fuel-Summe) und
  `DesktopHeader` (unverändert). Setup/Coach/6Pack zeigen kein Datum.
- **Themes:** neues Default `vital` (dunkel) / `vital-light`. `App.jsx`
  migriert einmalig (`vitalos-redesign-2026-10`) vom alten Default
  `nordic` → `vital`; bewusst gewählte Themes bleiben.
- **Theme-Bug behoben:** `src/contexts/SettingsContext.jsx` (Legacy, aus
  `main.jsx` gemountet) setzte `data-theme` aus `fitness-theme` und
  überschrieb als Eltern-Effect die Shell-Wahl bei jedem Laden. Entfernt —
  niemand hat den Context konsumiert.
- `App.jsx` setzt `<meta name="theme-color">` auf den `--bg` des Themes
  (iOS-Statusleiste passt sich an).

## Swipe-to-dismiss (2026-10-11)

Alle Bottom-Sheets schließen per Wisch nach unten. SSOT ist
`src/apps/fitness/src/hooks/useSwipeToDismiss.js`, importiert als
`@fitness/hooks/useSwipeToDismiss.js` (Alias in `packages/cross-app-aliases`
+ Fallback-Aliase in habit-app/apps/fuel `vite.config.cjs`). src/apps/relax hat
eine lokale Kopie (standalone, kein `@fitness`-Alias).

Nutzung: `const ref = useSwipeToDismiss(onClose, { enabled, backdropRef, media })`
→ `ref` aufs Sheet-Element. Drag startet nur, wenn der scrollbare Inhalt
unter dem Finger oben steht; horizontale Gesten und Inputs
(`input/textarea/select/[data-no-swipe]`) bleiben unberührt. `media` begrenzt
die Geste z. B. auf Mobile, wenn das Sheet auf Desktop ein Modal/Drawer ist.
Eingebaut: Hub-/Fitness-Gate-Sheet, Tab-Bar-Sheets, Übungs-Detail,
Session-Gate, Session-Sidebar, Habit-Sidebar, Fuel-TapBoard, Relax-Substanz-Detail.

## Pulse und neue Fuel-Untertabs (2026-10-29)

- **Pulse** (Ein-Zeilen-Logger aus `vos-fitness`) ist Fitness-Untertab `pulse` (`#fitness/pulse`, erster Eintrag in `SUB_NAV.fitness` und im Fitness-Gate). `FitnessApp.jsx` importiert den Kern `PulseLog` über den Alias `@pulse` (`vos-fitness/src/pulse`); `user` kommt aus `ShellAppRouter`. Eingebettet über `embedded` (CSS `.pulse-embedded`: kein eigenes Vollbild, Composer klebt über der Bottom-Nav).
- **Fuel-Untertabs** in `SUB_NAV.fuel`: `log-dashboard` und `log-timeline` (Log-Ansichten, Tabs aus `src/apps/fuel/routes.js`), `pots` (Töpfe) und `kitchen` (Küche), außerdem die Schnelleinstiege `tapboard`, `shutter`, `tagesfaden`. Diese drei rendert `ShellAppRouter` über `FuelFrontdoorScreen` (`FuelFrontdoors.jsx`) statt über `FuelWrapper`. Neue Fuel-Tabs in `src/apps/fuel/routes.js` müssen hier ebenfalls in `SUB_NAV.fuel` eingetragen werden, sonst sind sie in der Shell nicht anwählbar.

## Shell-Zustand und Regressionen (2026-11-28)

- Die private Shell hat einen Auth-Listener in `App.jsx`; der alte `src/contexts/UserContext` wird nicht mehr gemountet.
- `accountState.js` trennt Körperprofil und Fuel-Einstellungen nach UID. Unzugeordnete Altwerte bleiben separat erhalten und werden keinem Login automatisch zugeordnet. Verspätete Cloud-Antworten werden verworfen.
- Alle Shell-Query-Provider nutzen `queryClient.js`. Der Cache wird beim Kontowechsel geleert. Fuel-Mutationen und die Shell-DB-Schreibadapter invalidieren die Wochenmarkierungen. Fuel-Profilspiegelung verwendet `setState`, nie die Cloud-schreibenden `setSetting`-Setter.
- Bei Fuel/Relax darf nur eine neue Shell-Route die interne Navigation überschreiben; interne Tabwechsel werden zurückgemeldet.
- `hashState.js` schreibt nur bekannte Kurzrouten ohne App-Präfix. Alle übrigen Untertabs behalten `#fitness/...` oder `#fuel/...`; unbekannte Hauptpfade öffnen das Hub-Gate.
- Pulse erhält in der Shell `date={sessionDate}` und wird beim Datumswechsel neu gemountet. Sein Standalone-Default bleibt heute.
- `pnpm test` führt `scripts/smoke.test.mjs` aus, einschließlich Routing, Kontowechsel, verspäteter Antworten, Datum, Wrapper-Navigation und Pulse-Datum. Shell-CI nutzt denselben Einstieg.
- Beide privaten Build-Modi leiten die Firebase-Initialisierung der Subapps auf die Shell-Instanz um. Der lokale Vite-Proxy reicht `/nutrition`, `/supplements`, `/fuel` an den vorhandenen Fuel-Backend-Port 9000 durch.
