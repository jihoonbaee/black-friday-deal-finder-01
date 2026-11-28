// Friday Finds — black-friday-deal-finder-01 entry (Node 22, standard library
// only). The site is the plain static files in this directory's app/ folder:
// index.html plus its own stylesheet and modules, deals held in app/deals.js,
// no build step and nothing loaded over the network. Each deal links out to
// its store. This program hands the site in: it copies app/ from beside this
// file to /output, decodes screenshots/ (stored in the repository as base64
// text, one *.jpg.b64 file per screenshot, because the push tool only takes
// UTF-8 text) back to JPEG bytes in /output/screenshots/, and writes
// /output/dossier.json, the
// summary the judge reads (the screenshots, the first load's files and bytes,
// and the source), using the vendored make.fun library. Leave
// vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function handIn() {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "app"), join(out, "app"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  // Screenshots travel as base64 text in the repository; decode each one
  // back to its JPEG bytes so /output holds the real screenshots (the
  // dossier is built from /output, so its caps still apply to the JPEGs).
  const shots = join(here, "screenshots");
  if (existsSync(shots)) {
    for (const file of readdirSync(shots)) {
      if (!file.endsWith(".jpg.b64")) continue;
      const jpeg = Buffer.from(readFileSync(join(shots, file), "utf8"), "base64");
      writeFileSync(join(out, "screenshots", file.slice(0, -4)), jpeg);
    }
  }
  // The scorer's own caps: only text_max_bytes shapes the bytes; the rest
  // refuse an entry the scorer would refuse (more than 4 screenshots or one
  // over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
  // app files — app/ counts beside /output's own 1000-entry cap, its
  // screenshots/ and dossier.json).
  writeFileSync(
    join(out, "dossier.json"),
    buildDossier(out, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      app_max_files: 993,
      app_max_bytes: 16777216,
    }),
  );
}

handIn();
console.log(`Friday Finds handed in to ${out} (app/, screenshots/, dossier.json).`);
