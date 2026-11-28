// Gobble Dash — Thanksgiving Escape: the hand-in program (Node 22, standard
// library only). It takes this repository's game/ and screenshots/ and lays
// them out under /output, then writes /output/dossier.json — the summary the
// judge reads — with the vendored make.fun library. The grader runs it
// twice; both runs must write the same bytes, so there is no timestamp,
// no random value and no absolute path anywhere in what it writes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

// The caps mirror the gate scorer's own: at most 4 screenshots, each at most
// 256 KiB; game/ at most 993 files and 48 MiB, paths at most 1000 bytes; the
// dossier text at most 160 KiB. Anything over would be refused, so refuse
// here first, loudly, instead of handing in an invalid entry.
const dossierText = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);
