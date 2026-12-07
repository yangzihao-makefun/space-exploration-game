// Starlight Cartographer — entry program for the make.fun space exploration
// game bounty. The game itself is the static site in game/ (open
// game/index.html in a desktop browser, no network needed). This program
// hands the entry in: it copies game/ and screenshots/ to the output
// directory and writes dossier.json with the vendored make.fun library,
// so the judge reads exactly what the scorer recomputes.
//
// How to play: W thrust, A/D turn, S brake, click to set a course, hold E
// near a planet to survey it. Chart all eight worlds to complete the atlas;
// fuel, credits and hull are managed along the way.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: dossier text budget, at most 4
// screenshots of 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('buildDossier refused this entry: ' + err.message);
  process.exitCode = 1;
}
