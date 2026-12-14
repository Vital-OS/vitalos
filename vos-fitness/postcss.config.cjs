const path = require("path")

// src/apps/fitness (src/styles.css) ist auf Tailwind 4 umgestellt (@import "tailwindcss" + @config). Pulse verarbeitet dieselbe
// Datei, also muss auch hier das Tailwind-4-Plugin laufen — es liegt in src/apps/fitness/node_modules (Workspace-Mitglied),
// nicht im Root (dort liegt für die Shell noch Tailwind 3).
const FITNESS_APP = path.resolve(__dirname, "..", "src/apps/fitness")
const tailwindPostcss = require(require.resolve("@tailwindcss/postcss", { paths: [FITNESS_APP] }))

module.exports = {
  plugins: [tailwindPostcss(), require("autoprefixer")],
}
