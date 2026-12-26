// Nach vite build: Service Worker (Cache-Version) und Splash wie src/apps/fuel `stamp:sw`.
// Die Mini-App-Shell und mini-app.json liegen in src/apps/fuel, deshalb dort ausführen.
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../dist-firebase");
const fuel = resolve(here, "../../src/apps/fuel");
for (const cmd of ["sw", "splash"]) {
  execFileSync("node", ["scripts/mini-app-shell/cli.mjs", cmd, out, "--app", "fuel"], { cwd: fuel, stdio: "inherit" });
}
