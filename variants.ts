// Variants of a cube that the two-phase search can attack instead of the
// cube itself: its inverse, and its conjugates by the two 120-degree
// rotations about the URF-DBL axis. A rotation cycles the three slice
// axes, so phase 1 of the rotated cube works toward a different subgroup
// chain and tends to find different phase-1 solutions; the inverse cube
// likewise. A solution of any variant maps back to a solution of the
// original cube with the same length, so the search runs in all six
// frames under one shared node budget and keeps the shortest.

import { CubieCube } from './cube.ts';
import { solve } from './twophase.ts';

// Face indices in FACES order 'URFDLB'.
const U = 0, R = 1, F = 2, D = 3, L = 4, B = 5;

// The face directions of each corner position's facelet slots, and each
// edge position's, in slot order (slot 0 carries the U/D colour).
const CORNER_DIRS: number[][] = [
  [U, R, F], [U, F, L], [U, L, B], [U, B, R],
  [D, F, R], [D, L, F], [D, B, L], [D, R, B],
];
const EDGE_DIRS: number[][] = [
  [U, R], [U, F], [U, L], [U, B], [D, R], [D, F],
  [D, L], [D, B], [F, R], [F, L], [B, L], [B, R],
];

const posByDirs = (table: number[][]): Map<string, number> => {
  const m = new Map<string, number>();
  table.forEach((dirs, i) => m.set(dirs.slice().sort((a, b) => a - b).join(','), i));
  return m;
};
const CORNER_POS = posByDirs(CORNER_DIRS);
const EDGE_POS = posByDirs(EDGE_DIRS);

/** The rotation of the whole cube cycling the axes U->R->F->U, D->L->B->D, as a cubie cube. */
function rotationCube(): CubieCube {
  const faceMap = [R, F, U, L, B, D]; // direction d ends up facing faceMap[d]
  const rot = new CubieCube();
  for (let p = 0; p < 8; p++) {
    const img = CORNER_DIRS[p].map((d) => faceMap[d]);
    const q = CORNER_POS.get(img.slice().sort((a, b) => a - b).join(','))!;
    rot.cp[q] = p;
    rot.co[q] = CORNER_DIRS[q].indexOf(faceMap[CORNER_DIRS[p][0]]);
  }
  for (let p = 0; p < 12; p++) {
    const img = EDGE_DIRS[p].map((d) => faceMap[d]);
    const q = EDGE_POS.get(img.slice().sort((a, b) => a - b).join(','))!;
    rot.ep[q] = p;
    rot.eo[q] = EDGE_DIRS[q].indexOf(faceMap[EDGE_DIRS[p][0]]);
  }
  return rot;
}

export const ROT = rotationCube();

/** a followed by b, as fresh cubes (inputs untouched). */
export function mul(a: CubieCube, b: CubieCube): CubieCube {
  return a.clone().cornerMultiply(b).edgeMultiply(b);
}

/** The inverse cube: c followed by this is the solved cube, and vice versa. */
export function invertCube(c: CubieCube): CubieCube {
  const inv = new CubieCube();
  for (let to = 0; to < 8; to++) inv.cp[c.cp[to]] = to;
  for (let to = 0; to < 8; to++) inv.co[to] = (3 - c.co[inv.cp[to]]) % 3;
  for (let to = 0; to < 12; to++) inv.ep[c.ep[to]] = to;
  for (let to = 0; to < 12; to++) inv.eo[to] = c.eo[inv.ep[to]];
  return inv;
}

export const ROT_INV = invertCube(ROT);

/** The conjugate rot^-1 * c * rot: the same scramble seen in the rotated frame. */
export function conjugate(c: CubieCube): CubieCube {
  return mul(mul(ROT_INV, c), ROT);
}

const INV_POWER = [2, 1, 0];

/** The move sequence that undoes `moves`. */
export function invertMoves(moves: number[]): number[] {
  const out = new Array<number>(moves.length);
  for (let i = 0; i < moves.length; i++) {
    const m = moves[moves.length - 1 - i];
    out[i] = ((m / 3) | 0) * 3 + INV_POWER[m % 3];
  }
  return out;
}

/** Maps a move of the once-rotated frame back: face f becomes the inverse rotation's image of f. */
const FACE_IMAGE_INV = [F, U, R, B, D, L];
export function unrotateMoveInv(m: number): number {
  return FACE_IMAGE_INV[(m / 3) | 0] * 3 + (m % 3);
}

/** Maps a move of the twice-rotated frame back. */
const FACE_IMAGE = [R, F, U, L, B, D];
export function unrotateMove(m: number): number {
  return FACE_IMAGE[(m / 3) | 0] * 3 + (m % 3);
}

// ---------------------------------------------------------------- the search

interface Variant {
  cube: CubieCube;
  back: (moves: number[]) => number[];
}

/** The six frames the search attacks, in the order it tries them. */
function variantsOf(cube: CubieCube): Variant[] {
  const inv = invertCube(cube);
  const rot1 = conjugate(cube);
  const rot2 = conjugate(rot1);
  const rot1i = conjugate(inv);
  const rot2i = conjugate(rot1i);
  return [
    { cube, back: (m) => m },
    { cube: rot1, back: (m) => m.map(unrotateMoveInv) },
    { cube: inv, back: (m) => invertMoves(m) },
    { cube: rot2, back: (m) => m.map(unrotateMove) },
    { cube: rot1i, back: (m) => invertMoves(m.map(unrotateMoveInv)) },
    { cube: rot2i, back: (m) => invertMoves(m.map(unrotateMove)) },
  ];
}

/** Per-frame shares of the node budget, in variantsOf order (they sum to 1). */
const SHARES = [0.28, 0.16, 0.14, 0.14, 0.14, 0.14];

/**
 * The shortest solution the two-phase search finds in any of the six
 * frames under one shared node budget. Each later frame only searches
 * for solutions shorter than the best so far. Deterministic: the budget
 * is in search nodes, never in wall-clock time.
 */
export function solveBest(cube: CubieCube, totalNodes: number): { moves: number[] | null; nodes: number } {
  let best: number[] | null = null;
  let spent = 0;
  const frames = variantsOf(cube);
  for (let i = 0; i < frames.length; i++) {
    const remaining = totalNodes - spent;
    if (remaining <= 0) break;
    const cap = Math.min(Math.ceil(totalNodes * SHARES[i]), remaining);
    const r = solve(frames[i].cube, { maxLength: best ? best.length - 1 : 22, nodes: cap });
    spent += r.nodes;
    if (r.moves) {
      const back = frames[i].back(r.moves);
      if (!best || back.length < best.length) best = back;
    }
  }
  return { moves: best, nodes: spent };
}
