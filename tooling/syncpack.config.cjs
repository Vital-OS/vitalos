/** @type {import("syncpack").RcFile} */
// Nur kritische Pins erzwingen — Rest ist Inventar (`pnpm run tooling:syncpack:all`).
module.exports = {
  source: [
    'package.json',
    'prod/package.json',
    'apps/fitness/package.json',
    'apps/fuel/package.json',
    'apps/journal/package.json',
    'apps/plan/package.json',
    'apps/relax/package.json',
    'packages/*/package.json',
  ],
  versionGroups: [
    {
      // Exakte 1.12.1 kommt aus pnpm-workspace overrides; in package.json reicht die Range.
      label: 'Firebase util pin (Hoist-Kompatibilität)',
      dependencies: ['@firebase/util'],
      pinVersion: '^1.12.1',
    },
    {
      label: 'Rest vorerst nur beobachten (pnpm run tooling:syncpack:all)',
      dependencies: ['**'],
      isIgnored: true,
    },
  ],
}
