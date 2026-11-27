// Deal Scout — Black Friday 2026: the hand-in program.
//
// A plain Node 22 program, standard library only. It takes the static site
// in app/ and the screenshots in screenshots/ from this repository and hands
// them to the grader: it copies both trees into the output directory and
// writes /output/dossier.json, the summary the judge reads, using the
// vendored make.fun library. The library file itself must stay exactly as
// the kit shipped it — the scorer rebuilds the dossier with its own copy
// and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file lives in.
const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate wants 3 or 4 screenshots: refuse to hand in a set that cannot pass.
const shotsDir = join(root, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name))
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}

// Copy the whole site, then the screenshots, into the output directory.
mkdirSync(out, { recursive: true });
cpSync(join(root, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Build the dossier from what was just copied, with the scorer's own caps:
// at most 4 screenshots of 256 KiB each, at most 993 files and 16 MiB in
// app/, and the dossier text capped at 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`handed in ${shots.length} screenshots and the app/ site to ${out}`);
