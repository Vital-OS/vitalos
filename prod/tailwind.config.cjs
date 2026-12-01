const base = require('../fitness-app/tailwind.config.cjs')

module.exports = {
  ...base,
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './index.html',
    '../fitness-app/src/**/*.{js,jsx,ts,tsx}',
    '../fitness-app/training/6pack/skills/**/*.{js,jsx,ts,tsx}',
    '../fitness-app/training/6pack/*.{js,jsx,ts,tsx}',
    '../journal-app/src/**/*.{js,jsx,ts,tsx}',
    '../journal-app/apps/habits/src/**/*.{js,jsx,ts,tsx}',
    '../learn-app/src/**/*.{js,jsx,ts,tsx}',
    '../fuel-app/src/**/*.{js,jsx,ts,tsx}',
    '../relax-app/src/**/*.{js,jsx,ts,tsx}',
  ],
}
