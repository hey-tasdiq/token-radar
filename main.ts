// Token Radar: score the sealed snapshot with the radar-2 model and write the
// board, the dashboard data and the dossier for the judge to read.
//
// Node 22, standard library only. From the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>

import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { boardIssue, buildRadar, dataScript, parseSnapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

// The dossier's caps: the same limits the gate checks the outputs against.
const DOSSIER_CAPS = {
  text_max_bytes: 65536,
  screenshots: { max: 4, max_bytes: 524288 },
  dashboard: { max_files: 400, max_bytes: 4194304 },
};

const HERE = dirname(fileURLToPath(import.meta.url));

function flagValue(argv: string[], name: string): string | undefined {
  const at = argv.indexOf(name);
  return at >= 0 && at + 1 < argv.length ? argv[at + 1] : undefined;
}

function inputPath(argv: string[]): string {
  return resolve(flagValue(argv, '--input') ?? process.env.MAKEFUN_INPUT ?? '/input/snapshot.json');
}

function outputDir(argv: string[]): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? flagValue(argv, '--output') ?? '/output');
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst);
    else if (entry.isFile()) copyFileSync(src, dst);
  }
}

function main(): void {
  const argv = process.argv.slice(2);
  const snapshot = parseSnapshot(readFileSync(inputPath(argv), 'utf8'));
  const { board, radar } = buildRadar(snapshot);
  const issue = boardIssue(board, snapshot);
  if (issue !== null) throw new Error(`board refused: ${issue}`);

  const out = outputDir(argv);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows: board })}\n`, 'utf8');
  writeFileSync(join(out, 'data.js'), dataScript(radar), 'utf8');
  copyTree(join(HERE, 'dashboard'), join(out, 'dashboard'));
  copyTree(join(HERE, 'screenshots'), join(out, 'screenshots'));
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_CAPS));

  const top = board[0]!;
  console.log(`token-radar: ${board.length} rows, top ${top.name} $${top.implied_value_usd}`);
}

main();
