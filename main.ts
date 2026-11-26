// Hands in the Alvarez household budget site: copies app/ and screenshots/
// from beside this file into the output directory and writes dossier.json
// with the vendored make.fun library. Node 22, standard library only.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(root, "app");
const shotsDir = join(root, "screenshots");

function fail(message) {
  throw new Error("budget-site entry: " + message);
}

if (!existsSync(appDir) || !statSync(appDir).isDirectory()) fail("app/ is missing");
if (!existsSync(join(appDir, "index.html"))) fail("app/index.html is missing");
if (!existsSync(shotsDir)) fail("screenshots/ is missing");

const shots = readdirSync(shotsDir).filter((name) => !name.startsWith("."));
if (shots.length < 3 || shots.length > 4) fail(`expected 3 or 4 screenshots, found ${shots.length}`);
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > 262144) fail(`screenshots/${shot} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
const dossierPath = join(outputDir, "dossier.json");
writeFileSync(dossierPath, dossier);
const dossierBytes = statSync(dossierPath).size;
if (dossierBytes === 0) fail("dossier.json came out empty");
if (dossierBytes > 1572864) fail(`dossier.json is ${dossierBytes} bytes, over the 1.5 MiB cap`);

console.log(`budget-site entry written to ${outputDir} (${shots.length} screenshots: ${shots.sort().join(", ")}, dossier.json ${dossierBytes} bytes)`);
