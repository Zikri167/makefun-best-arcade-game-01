// NEON VORTEX — Arena Protocol: deterministic build entry (Node 22, stdlib only).
// Copies game/ and screenshots/ beside this file into the output directory and
// writes dossier.json with the vendored make.fun library. No clock, no randomness,
// no subprocess, no network: two runs must produce byte-identical dossiers.
import { cpSync, existsSync, mkdirSync, writeFileSync, lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function countEntries(dir: string): { entries: number; bytes: number } {
  let entries = 0; let bytes = 0;
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const e of readdirSync(cur, { withFileTypes: true })) {
      entries++;
      const p = join(cur, e.name);
      if (e.isDirectory()) stack.push(p); else if (e.isFile()) bytes += lstatSync(p).size;
    }
  }
  return { entries, bytes };
}
function validateCaps(): void {
  const gameDir = join(here, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) throw new Error('game/index.html is missing');
  const idx = lstatSync(join(gameDir, 'index.html')).size;
  if (idx > 1048576) throw new Error('game/index.html exceeds 1 MiB: ' + idx);
  const { entries, bytes } = countEntries(gameDir);
  if (entries > 993) throw new Error('game/ has too many entries: ' + entries);
  if (bytes > 50331648) throw new Error('game/ is too large: ' + bytes);
  const shots = readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) throw new Error('screenshots/ must hold 3 or 4 images, found ' + shots.length);
  for (const name of shots) {
    const size = lstatSync(join(here, 'screenshots', name)).size;
    if (size > 262144) throw new Error('screenshot too large: ' + name + ' ' + size);
  }
}
validateCaps();
console.log('NEON VORTEX build: caps validated, copying game and screenshots');
// Determinism note: nothing below reads the clock or any random source.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const caps: DossierCaps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: dossier refused: ' + err.message);
  process.exitCode = 1;
}
