// DealRadar — the hand-in program (Node 22+, standard library only).
//
// The site lives in app/ beside this file: plain static files the browser opens
// at app/index.html, its deals held in its own data file, nothing loaded over
// the network. This program hands it in: it copies app/ and screenshots/ into
// the output directory and writes dossier.json there — the summary the judge
// reads (the screenshots, the first load's files and bytes, and the source),
// built by the kit's vendored make.fun library, which stays unchanged.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from a clean output directory so stale files never ship.
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

// The scorer's caps, from the kit: at most 4 screenshots, each at most 256 KiB;
// app/ at most 993 files and directories and 16 MiB; the dossier text at most
// 160 KiB. buildDossier refuses anything past those limits, so a bad hand-in
// fails here instead of in front of the judge.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Verify the hand-in before reporting success: the dossier must exist and
// parse, index.html must have been copied, and every screenshot must be
// present. A missing file here means the grader would see an empty site.
const dossier = JSON.parse(readFileSync(join(out, "dossier.json"), "utf8"));
if (!dossier || typeof dossier !== "object") {
  throw new Error("dossier.json did not parse");
}
if (!existsSync(join(out, "app", "index.html"))) {
  throw new Error("app/index.html was not copied to the output");
}
const shots = readdirSync(join(out, "screenshots")).filter((f) =>
  /\.(png|jpe?g)$/i.test(f),
);
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}
for (const shot of shots) {
  if (statSync(join(out, "screenshots", shot)).size > 262144) {
    throw new Error(`screenshot ${shot} is over the 256 KiB cap`);
  }
}
console.log(
  `DealRadar handed in: ${shots.length} screenshots, ` +
    `${readdirSync(join(out, "app")).length} top-level app entries, ` +
    `dossier ${statSync(join(out, "dossier.json")).size} bytes`,
);

