# Repository Guidelines

## Status: Grobe Variante

Dies ist die **grobe Variante**: ein schlanker Wrapper, der bewusst vieles aus `src/apps/fitness`
importiert und nur das Nötigste lokal hält. Sie wird **im Nachhinein** (nachträglich) verfeinert
und aufgeräumt — nicht jetzt. Bis dahin gilt: lieber schnell und funktionierend als perfekt,
keine Polierarbeit und keine größeren Umbauten vorziehen.

Das frühere "Mehr"-Sheet (Overlay mit Tab-Navigation) passte nicht zu Pulse und wurde 2026-10-29
durch eigene Seiten ersetzt (`src/pulse/Pages.jsx`, Hash-Routen `#/menu`, `#/review`, …). Pulse
bleibt der eine Screen mit der Ein-Zeilen-Eingabe; Training, Plan, Review, Verlauf, Lernen und
Einstellungen öffnet man bewusst als eigene Seite.

Pulse-Aufbau: `src/pulse/PulseLog.jsx` ist der Kern (Feed, Ein-Zeilen-Eingabe, Speichern) ohne Login,
Seiten und Wischen. `PulseApp.jsx` ist die vos-fitness-Hülle darum (Login, Hash-Seiten, Wischen). Die
VitalOS-Shell bindet denselben Kern über den Alias `@pulse` als Fitness-Untertab `pulse` ein
(`src/shell/FitnessApp.jsx`, `#fitness/pulse`). Änderungen am Kern wirken damit in beiden.

**Datenform (seit 2026-12-27):** Pulse schreibt Übungen in derselben Form wie der Session-Tab
(`useExerciseList.addEx` in `src/apps/fitness`): ID-Fallback `inbox_<slug>`, `source` = Katalogquelle oder
`inbox`, `slotId: null`, Freitext-Übungen ohne Katalogtreffer legt `queueForEnrichment` als Entwurf in der Übungs-Inbox an (nur Name + ID; Muskeln liefert die Anreicherung), Katalogtreffer nie.
Keine Pulse-Sonderfelder mehr (`inferred`, `review_state` als String). Eigene Historie zuerst (`src/pulse/ownHistory.js`): Pulse sucht zuerst unter den eigenen Übungen der letzten 60 Tage + heute
(Alt-Müll `manual_*` / Namen mit `5x` zählt nicht). Exakter Name gewinnt, sonst die häufiger geloggte Übung mit Score ≥ 50 – wer sonst
„Kurzhantel-Schrägbankdrücken“ loggt, bekommt bei „Bankdrücken“ nicht die Langhantel-Variante. Erst danach der Katalog.
Katalogtreffer: identisch (gleiches Wortset) **oder** eindeutig (genau ein kuratierter `expert`-Treffer, Score ≥ 50,
≥ 50 % der Wörter des Katalognamens abgedeckt – `coversName` in `PulseLog.jsx`);
„Langhantelrudern stehend“ → „Vorgebeugtes Langhantelrudern (stehend)“, „Bankdrücken“ → „Bankdrücken LH“, „Rudern“ allein bleibt Freitext. Die Eingabe bleibt dann in der Notiz.
Muskeln kommen nur aus einem Katalogtreffer oder aus der Anreicherung des Inbox-Entwurfs (wger-/yuhonas-Kandidaten → Expert-Eintrag); Pulse leiht keine Muskeln mehr von „ähnlichen“ Übungen. Fehlen Muskeln, zählt die Übung bis zur Freigabe nicht in die Coverage. Identische aufeinanderfolgende Sätze zeigt
`PulseFeed` als einen Chip (`5 × 5 × 100kg`).

**Eingabe-Notation (`src/pulse/parseLog.js`):** `3x8x60kg` = Sätze × Wdh × Gewicht, `3x8` / `3x8 @60` = Sätze × Wdh,
`5x84kg` = Wdh × Gewicht (ein Satz; das `kg` direkt hinter der zweiten Zahl entscheidet, seit 2026-12-27 –
vorher wurde daraus der Name „Klimmzüge 5x“ ohne Wdh).

## Übungs-Erkennung in Pulse (Fuzzy-Matching, Stand 2026-12-27)

Ablauf in `PulseLog.handleLog`, von oben nach unten – der erste Treffer gewinnt:

1. **Eigene Historie** (`ownHistory.js`): Kandidaten = Übungen der letzten 60 Tage + heute,
   `scoreNames(text, [name]) >= 50`. Exakter Name (Score 100) gewinnt sofort, sonst höchster `count`,
   dann jüngstes `last`, dann Score. Alt-Müll (`manual_*`-ID, Name mit `\d+x`) zählt nicht.
2. **Katalog** (`searchExercises` + `pickConfidentHit` aus `lib/exerciseDbs/score.js`):
   - *identisch* = gleiches Wortset nach `fold`/`stem`/DE↔EN-`TRANSLATIONS` → immer akzeptiert.
   - *eindeutig* = genau ein Treffer, `source === 'expert'`, Score ≥ 50 und `coversName` (getippte Wörter
     decken ≥ 50 % der Wörter des Katalognamens, mind. 1 Wort) → akzeptiert, Notiz `Pulse-Log: "<Eingabe>"`.
   - `ambiguous`/`tied` oder nur wger/yuhonas/inbox-Treffer → **kein** Treffer.
3. **Freitext**: ID `inbox_<slug>`, `source: 'inbox'`, `queueForEnrichment` legt einen Entwurf in der
   Übungs-Inbox an. Keine geliehenen Muskeln.

Warum so: Reines „Score ≥ 50“ ergab Fehltreffer („Wide chin ups“ → ROC-IT Pec Fly); reines „identisch“
verwarf eindeutige Fälle („Langhantelrudern stehend“ → „Vorgebeugtes Langhantelrudern (stehend)“). Die
Abdeckungsbremse verhindert „Rudern“ → „Rudern Sitzend, Eng“. Wer die Schwellen ändert, prüft gegen die
freigegebenen Katalog-Übungen (`~/dev/coach-dev/fitness/catalog/kb/exercises/*.yml`, `approved`):
Klimmzüge → Klimmzug im Obergriff, Deadlift → Kreuzheben, Rudern/Curl/Wide chin ups → Freitext.
Offen: Schulterdrücken, Trizepsdrücken, Dips, „Rudern vorgebeugt“ landen noch in der Inbox (Matcher, nicht geprüft,
ob freigegebene Einträge existieren).

## Project Structure & Module Organization

`vos-fitness` (Hosting site `fitness-vos`) is a Vite/React wrapper for the VitalOS fitness Firebase surface.
Local source lives in `src/`: `main.jsx` wires React providers, `AppWrapper.jsx`
renders the "Pulse" UI (`src/pulse/`, look in `src/styles/vos-pulse.css`), and
`styles.css` contains VOS-local CSS. The old tab shell (`App.jsx`) and the
`NavigationItems.js` override were removed; navigation constants come straight
from `src/apps/fitness`. Most runtime UI is imported from sibling
VitalOS modules through aliases in `vite.config.cjs`, especially
`../src/apps/fitness/src`. Static assets and PWA files live in `public/`; production
Firebase output is `dist-firebase/`. Do not edit generated `dist*` files by
hand.

## Build, Test, and Development Commands

- `npm run dev` starts the Vite dev server (`vite.config.cjs`, port 9140).
- `npm run build` creates the cloud/Firebase build in `dist-firebase`.
- `npm run build:cloud` is a compatibility alias for `npm run build`.
- `npm run deploy` deploys the existing `dist-firebase` build only.
- `npm run deploy:cloud` is a compatibility alias for `npm run deploy`.
- `npm run firebase` runs build plus deploy.

This repository is cloud-only; keep `build` as the primary production build
command. The Firebase site is configured in `firebase.json` as `fitness-vos`
under project `fitness-aos`.

## Coding Style & Naming Conventions

Use React function components, ES modules, two-space indentation, and concise
JSX. Prefer existing Tailwind utility patterns and theme variables such as
`fit-bg`, `fit-card`, `fit-line`, and `fit-accent`. Keep aliases in
`vite.config.cjs` and Tailwind content paths aligned whenever importing from
sibling modules, otherwise responsive classes can be purged from the build.

## Testing Guidelines

There is no dedicated test runner in this package. Validate changes with
`npm run build`; for deployment-script changes, also run `npm run deploy` after
a successful build. When touching layout, verify mobile behavior because the app
depends on responsive classes generated from sibling source files.

## Commit & Pull Request Guidelines

History uses short imperative messages, for example `Fix fitness VOS mobile
build styles` and `Normalize fitness VOS Firebase scripts`. Keep commits scoped
to the changed surface. PRs should describe the user-visible effect, list the
commands run, and include screenshots for UI/layout changes.

## Vite 8 / Rolldown (Vorbeuge)

`vite.config.cjs` enthält `fixRolldownPreloadMarker`. Aktuell baut vos-fitness
über Parent-Vite **6.4.5** (kein Rolldown-Bug). Plugin trotzdem behalten: bei
Vite-8-Bump oder Capacitor-Lazy-`import('./web')` aus `src/apps/fitness` sonst
`__VITE_PRELOAD__<hash>` → SyntaxError → Blackscreen auf `fitness-vos.web.app`
(wie `vos-6pack`). Entspricht dem Guard in 6pack/skills/relax.

## Agent-Specific Instructions

Follow the parent VitalOS rule: commit every working intermediate or final state
without asking. Do not push the VitalOS meta-repo unless explicitly requested.
