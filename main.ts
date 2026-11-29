// Cakrawala's packer: the program the judge runs.
//
// It takes the site it sits beside — app/ and screenshots/ — copies both into the output
// directory, and writes dossier.json there, the summary of the entry the judge reads. The
// directory is emptied first, so two runs of the same commit write the same bytes.
//
// Run it outside the grader's container with MAKEFUN_OUTPUT_DIR standing in for /output:
//   MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
//
// Node 22, standard library only, except the vendored make.fun library beside it in vendor/,
// which is left exactly as the kit hands it out.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-frontend.ts';

/** The caps the scorer holds the dossier to; a text file, a screenshot or the site over one is refused. */
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

/** Beside this file: main.ts, app/, screenshots/ and serve.ts all sit in the repository's root. */
const here = fileURLToPath(new URL('.', import.meta.url));

/** Where the judge reads the entry: /output in the grader, whatever MAKEFUN_OUTPUT_DIR says elsewhere. */
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** A single level of the output directory, so a stale file from an earlier run cannot ride along. */
function empty(dir) {
  for (const name of readdirSync(dir)) rmSync(join(dir, name), { recursive: true, force: true });
}

mkdirSync(out, { recursive: true });
empty(out);
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: ${err.message}${err.limit ? ` (${err.limit})` : ''}`);
  process.exitCode = 1;
}
