# App installation / repository retirement audit — 2026-12-04

Status: live sites inspected; the corrections below are local commits, not published by this audit. Evidence: [browser results](evidence/2026-12-04-app-installation.json).

## Owner contract

- Plan owns Plan, 6Pack and Skills sources; Fitness owns Learn. Existing standalone URLs and their icon bytes remain.
- Larger apps expose slash routes, with redirects where hosting remains separate. Same-origin nested apps must retain their own manifest and worker scope.
- Embedded UI must not start a child push receiver. The enclosing host supplies notification delivery. Standalone apps may receive their own reminders.
- Habits is an explicit exception: fold its public entry into Journal; no separate Habits PWA identity is required.
- Keep Gradle pinned to 9.9.1; do not carry the old update PR forward.

## Practical live findings

| App | Entry | Chromium installation criteria | Finding |
|---|---|---|---|
| Plan | https://vos-plan.web.app/ | no errors | own Plan icons and root worker |
| 6Pack | https://vos-6pack.web.app/ | no errors | 192/512 icons byte-identical to legacy source |
| Skills | https://vos-skills.web.app/ | no errors | 192/512 icons byte-identical to legacy source |
| Learn | https://learn-vos.web.app/ | no errors | icon bytes preserved, but live React `useCallback` crash |
| Habits | https://habit-vos.web.app/ | initially valid in fresh context | old redirect reached Journal mini; visiting Journal first caused root manifest/worker to replace Habits; owner now retires this separate identity |

Installation criteria were checked in an isolated persistent Chromium profile. This is not a physical iOS/Android installation test. No real account data was changed or real push sent.

Live `/skills` and `/6pack` on Plan Firebase previously returned Plan HTML rather than the respective entry. Fitness `/learn` returned the ordinary Fitness default. VitalOS `/skills` returned its home view. These were real routing failures, not missing icon files.

## Scoped local corrections

- Plan: remove legacy 6Pack/Learn CI clones; use local training and Fitness Learn aliases. Firebase redirects point to existing standalone 6Pack/Skills sites. Vercel retains its combined `/6pack/`, `/skills/`, `/videos/` bundle. Root worker excludes these paths and Firebase auth handlers. Standalone push reception starts only from the two standalone entry files; embedded shared imports no longer start a second listener. Push icon paths follow the owning app scope.
- Fitness: deduplicate Learn's React/Firebase runtime. Add `/learn` redirect and worker bypass for app redirects/auth handlers.
- Journal: legacy Habits host and slash routes target `/#v2/habits`. Remove Habits flavor build. Keep the former worker URLs (including the old habit-vos origin) as self-unregistering workers, without deleting caches, IndexedDB or account data or forcing navigation of an active editor. Root/Game workers exclude child mini-app navigation.
- VitalOS: add missing slash redirects to existing hash routes; pass those paths through its root worker. Gitlinks are unchanged.

## Validation

- Plan combined Vercel build succeeded; 48 core tests and two worker/lifecycle regressions passed. Actual local browser sequence Plan → 6Pack → Skills → offline reload preserved separate manifest/controller URLs.
- Learn build succeeded. Browser reproduced the live crash before the fix; corrected build rendered its Google login screen without runtime errors. Temporary public Firebase config used for the build was restored afterwards.
- Journal root build succeeded; 222 existing tests and two retirement tests passed. Browser followed the retired Habits entry to Journal's Habits mode and root manifest; the old worker unregistered itself.
- VitalOS private Firebase build succeeded; 26 smoke tests and eight offline worker tests passed (including exact Plan-route/API separation). JSON/YAML checks and scoped diff checks passed.

## Authentication and push limits

Plan, 6Pack and Skills use the same fitness-aos project/API key/default Firebase app identity; embedded code reuses the host app. Learn and Journal use their corresponding fitness-aos account stack. Same-origin apps can share persistence; separate origins keep separate browser login sessions. Sharing a Firebase project is not cross-domain single sign-on. Product `prod/` retains its deliberately separate project/account boundary.

The 6Pack scheduler still stores a user-wide token array in `users/{uid}/meta/sixpackPush`; Fitness and VitalOS have separate reminder settings/senders. Same tags and per-scheduler date guards are not proof of device-wide deduplication between origins. Actual authenticated round-trip and real multi-install foreground/background push acceptance remain open. No server-wide deduplication or ownership migration is claimed here.

## Old PRs reviewed — none merged or closed by this audit

| Old repo / PR | Assessment |
|---|---|
| skills-dev #32 | Classic redesign already taken over and developed further in Plan; do not merge back into the retired source |
| skills-dev #30; 6pack-dev #58; habits-dev #20; learn-dev #16 | only dashboard workflow cutovers; obsolete for retiring source repos |
| skills-dev #34; 6pack-dev #59 | only old-repo Actions changes; no app-source migration needed |
| 6pack-dev #60 | Gradle 9.9.1 → 9.9.2; explicitly declined by owner; Plan remains pinned at 9.9.1 |

Old repositories and unique local work remain intact. Archive only as a separate deliberate step; publication and final live acceptance of the prepared changes remain outstanding.

## Prepared source revisions

- Plan: `82d80850` on `codex/consolidation-audit` (full commit-hook lint/build passed).
- Fitness: `1b3d164b` on `codex/learn-installation-contract`.
- Journal: `a50840f` on `codex/mini-worker-isolation`.
- VitalOS: local `master` audit/redirect commit; no Gitlink bump.

The pre-existing Plan `.gitignore` edit was left untouched. No local legacy checkout or unique work was removed.
