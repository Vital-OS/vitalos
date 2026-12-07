const base = require('../apps/fitness/tailwind.config.cjs')

module.exports = {
  ...base,
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './index.html',
    '../apps/fitness/src/**/*.{js,jsx,ts,tsx}',
    '../apps/plan/training/6pack/skills/**/*.{js,jsx,ts,tsx}',
    '../apps/plan/training/6pack/*.{js,jsx,ts,tsx}',
    '../apps/journal/src/**/*.{js,jsx,ts,tsx}',
    '../apps/journal/apps/habits/src/**/*.{js,jsx,ts,tsx}',
    '../apps/fitness/src/**/*.{js,jsx,ts,tsx}',
    '../apps/fuel/src/**/*.{js,jsx,ts,tsx}',
    '../apps/relax/src/**/*.{js,jsx,ts,tsx}',
  ],
}
