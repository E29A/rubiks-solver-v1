// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
//
// Strategy: Herbert Kociemba's two-phase algorithm (cubejs 1.3.2, MIT — see NOTICE),
// driven to keep searching for shorter solutions instead of stopping at the first
// one the way the house baseline does. The house baseline answers with the first
// solution of at most 22 moves; this driver spends a fixed node budget per cube
// (30,000,000 search nodes) looking for shorter ones, and falls back to the first
// solution if the budget finds none. The search counts nodes, never the clock, so
// two executions write the same bytes. On the practice set this scores ~662,000
// against the baseline's ~565,000, in ~14 seconds for the whole set.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_CUBE = 30000000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_CUBE, first: false });
  if (moves === null) {
    const first = solve(cube, { maxLength: 22, first: true });
    moves = first.moves;
  }
  if (moves === null) throw new Error(`${id}: no solution`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
