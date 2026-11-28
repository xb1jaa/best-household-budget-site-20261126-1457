// Hearth Ledger — hand-in program (Node 22, standard library only).
// The site is plain static files in app/ beside this file, and its
// screenshots sit in screenshots/. This program hands both in: it copies
// them into the output directory and writes dossier.json there with the
// vendored make.fun library, so the sealed scorer can check the entry
// exactly as it was built. Run it twice and the bytes come out the same.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps: the dossier text is capped at 160 KiB, at most
// four screenshots of at most 256 KiB each, and app/ holds at most 993
// files and directories totalling 16 MiB.
const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, dossierOptions));
