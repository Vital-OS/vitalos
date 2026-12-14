const base = require('../src/apps/fitness/tailwind.config.cjs')

module.exports = {
  ...base,
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './index.html',
    '../src/apps/fitness/src/**/*.{js,jsx,ts,tsx}',
    '../src/apps/plan/training/6pack/skills/**/*.{js,jsx,ts,tsx}',
    '../src/apps/plan/training/6pack/*.{js,jsx,ts,tsx}',
    '../src/apps/journal/src/**/*.{js,jsx,ts,tsx}',
    '../src/apps/journal/apps/habits/src/**/*.{js,jsx,ts,tsx}',
    '../src/apps/fitness/src/**/*.{js,jsx,ts,tsx}',
    '../src/apps/fuel/src/**/*.{js,jsx,ts,tsx}',
    '../src/apps/relax/src/**/*.{js,jsx,ts,tsx}',
  ],
}
