// Rubik's cube solver: reads /input/<id>/cube.txt, writes /output/<id>/solution.txt.
//
// Each cube is a 54-letter Kociemba facelet string. The solver is a
// two-phase search (see twophase.ts) budgeted in search nodes, never in
// wall-clock time, so the same input always produces the same output byte
// for byte. It is run once per set of ten cubes, inside one 60s wall budget.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { CubieCube, moveName } from './cube.ts';
import { solve } from './twophase.ts';
import { solveBest } from './variants.ts';

// Nodes spent on one cube, shared across the six search frames of
// variants.ts — the same total the single-frame search had; the frames
// find shorter solutions with it, so the set keeps its wall-clock
// margin. The tables take a couple of seconds to build once.
const NODES_PER_CUBE = 20_000_000;

/** Merges consecutive moves of one face: U U -> U2, U U' -> nothing, and so on. */
function simplify(moves: number[]): number[] {
  const out: number[] = [];
  for (const m of moves) {
    const last = out[out.length - 1];
    if (last !== undefined && ((last / 3) | 0) === ((m / 3) | 0)) {
      const face = (m / 3) | 0;
      // Powers: quarter = 1, half = 2, counter = 3 (a move's power is its p + 1).
      const total = ((last % 3) + 1 + ((m % 3) + 1)) % 4;
      out.pop();
      if (total === 1) out.push(face * 3 + 0);
      else if (total === 2) out.push(face * 3 + 1);
      else if (total === 3) out.push(face * 3 + 2);
      // total === 0: the two moves cancel entirely.
    } else {
      out.push(m);
    }
  }
  return out;
}

function solveOne(facelets: string): string {
  const cube = CubieCube.fromFacelets(facelets);
  if (cube === null) return '';
  let result = solveBest(cube, NODES_PER_CUBE);
  if (result.moves === null) {
    // No short solution in budget: take the first solution the search
    // finds at the cap instead of leaving the instance unanswered.
    result = solve(cube, { maxLength: 22, nodes: Infinity, first: true });
  }
  if (result.moves === null) return '';
  const moves = simplify(result.moves);
  // Self-check: the moves must solve this cube, or the instance is left blank.
  const check = cube.clone().apply(moves);
  if (!check.isSolved()) return '';
  return moves.map(moveName).join(' ');
}

function main(): void {
  const args = process.argv.slice(2);
  let inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
  let outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--input' && args[i + 1]) inputDir = args[++i];
    else if (args[i] === '--output' && args[i + 1]) outputDir = args[++i];
  }
  const ids = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  for (const id of ids) {
    const cubePath = path.join(inputDir, id, 'cube.txt');
    if (!fs.existsSync(cubePath)) continue;
    const facelets = fs.readFileSync(cubePath, 'utf8').trim();
    const solution = solveOne(facelets);
    const outDir = path.join(outputDir, id);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'solution.txt'), solution === '' ? '\n' : solution + '\n');
  }
}

main();
