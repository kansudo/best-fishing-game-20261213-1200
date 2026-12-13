// The Lantern Tide — entry program (Node 22, standard library only).
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program hands it in: it copies game/ and
// screenshots/ beside this file into the output directory and writes
// dossier.json there with the vendored make.fun library, so the judge reads
// exactly the sources and screenshots that were submitted.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// Fail loudly and early, in words a human can act on, rather than handing in
// a broken entry: the page must exist and the screenshots must be 3 or 4
// images inside the size cap, first by name being the cover.
function preflight(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
    return problems;
  }
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} files, want 3 or 4`);
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 262144 cap`);
    if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
  }
  return problems;
}

const problems = preflight();
if (problems.length) {
  for (const p of problems) console.error(`main.ts: ${p}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotCount = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).length;
  console.log(`The Lantern Tide handed in: game/ + ${shotCount} screenshots, dossier.json ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) console.error(`main.ts: dossier refused: ${err.message}`);
  else throw err;
  process.exitCode = 1;
}
