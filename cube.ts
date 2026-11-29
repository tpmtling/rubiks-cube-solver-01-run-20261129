// The 3x3x3 cube in cubie form: the standard Kociemba model the checker
// replays (faces U, R, F, D, L, B; the facelet string is Kociemba's, 54
// letters in the order U, R, F, D, L, B, nine facelets each, read row by
// row as the face is seen from outside with U up).
//
// A cubie cube holds, for the 8 corners and 12 edges, which cubie sits at
// each position (cp / ep) and how it is twisted there (co / eo). A move is
// a face letter for a clockwise quarter turn as seen looking at that face,
// with 2 for a half turn or ' for a counter-clockwise quarter turn; each
// counts one move in the half-turn metric. Move numbers are face * 3 +
// power (power 0 a quarter turn, 1 a half, 2 a counter-quarter).

export const FACES = 'URFDLB';

// Corners URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB; edges UR, UF, UL, UB,
// DR, DF, DL, DB, FR, FL, BL, BR.
export const URF = 0;
export const UFL = 1;
export const ULB = 2;
export const UBR = 3;
export const DFR = 4;
export const DLF = 5;
export const DBL = 6;
export const DRB = 7;
export const UR = 0;
export const UF = 1;
export const UL = 2;
export const UB = 3;
export const DR = 4;
export const DF = 5;
export const DL = 6;
export const DB = 7;
export const FR = 8;
export const FL = 9;
export const BL = 10;
export const BR = 11;

const faceIndex = (face: string, n: number): number => 9 * FACES.indexOf(face) + n - 1;

// The three facelets of each corner, in the order the corner's colours are
// listed (a corner's first colour is U or D, so its twist is read off it).
const CORNER_FACELET: number[][] = [
  [faceIndex('U', 9), faceIndex('R', 1), faceIndex('F', 3)],
  [faceIndex('U', 7), faceIndex('F', 1), faceIndex('L', 3)],
  [faceIndex('U', 1), faceIndex('L', 1), faceIndex('B', 3)],
  [faceIndex('U', 3), faceIndex('B', 1), faceIndex('R', 3)],
  [faceIndex('D', 3), faceIndex('F', 9), faceIndex('R', 7)],
  [faceIndex('D', 1), faceIndex('L', 9), faceIndex('F', 7)],
  [faceIndex('D', 7), faceIndex('B', 9), faceIndex('L', 7)],
  [faceIndex('D', 9), faceIndex('R', 9), faceIndex('B', 7)],
];
const EDGE_FACELET: number[][] = [
  [faceIndex('U', 6), faceIndex('R', 2)],
  [faceIndex('U', 8), faceIndex('F', 2)],
  [faceIndex('U', 4), faceIndex('L', 2)],
  [faceIndex('U', 2), faceIndex('B', 2)],
  [faceIndex('D', 6), faceIndex('R', 8)],
  [faceIndex('D', 2), faceIndex('F', 8)],
  [faceIndex('D', 4), faceIndex('L', 8)],
  [faceIndex('D', 8), faceIndex('B', 8)],
  [faceIndex('F', 6), faceIndex('R', 4)],
  [faceIndex('F', 4), faceIndex('L', 6)],
  [faceIndex('B', 6), faceIndex('L', 4)],
  [faceIndex('B', 4), faceIndex('R', 6)],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

export interface CubieMove {
  cp: number[];
  co: number[];
  ep: number[];
  eo: number[];
}

// The six clockwise face turns as cubie permutations and orientation
// changes (the published Kociemba move tables, U R F D L B).
export const BASIC: CubieMove[] = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export class CubieCube {
  cp: number[];
  co: number[];
  ep: number[];
  eo: number[];

  constructor(o?: CubieCube) {
    this.cp = o ? o.cp.slice() : [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = o ? o.co.slice() : [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = o ? o.ep.slice() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = o ? o.eo.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }

  clone(): CubieCube {
    return new CubieCube(this);
  }

  /** This cube followed by `m`: the cubie now at `to` is the one `m` brings from `m.cp[to]`, twisted by both. */
  cornerMultiply(m: CubieMove): CubieCube {
    const cp = new Array<number>(8);
    const co = new Array<number>(8);
    for (let to = 0; to < 8; to++) {
      const from = m.cp[to];
      cp[to] = this.cp[from];
      co[to] = (this.co[from] + m.co[to]) % 3;
    }
    this.cp = cp;
    this.co = co;
    return this;
  }

  /** The same for the edges. */
  edgeMultiply(m: CubieMove): CubieCube {
    const ep = new Array<number>(12);
    const eo = new Array<number>(12);
    for (let to = 0; to < 12; to++) {
      const from = m.ep[to];
      ep[to] = this.ep[from];
      eo[to] = (this.eo[from] + m.eo[to]) % 2;
    }
    this.ep = ep;
    this.eo = eo;
    return this;
  }

  /** Applies move number `m` (face * 3 + power). */
  turn(m: number): CubieCube {
    const face = BASIC[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.cornerMultiply(face).edgeMultiply(face);
    return this;
  }

  /** Applies a list of move numbers. */
  apply(moves: number[]): CubieCube {
    for (const m of moves) this.turn(m);
    return this;
  }

  isSolved(): boolean {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }

  /** The facelet string this cube names. */
  toFacelets(): string {
    const out = new Array<string>(54);
    for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
    for (let i = 0; i < 8; i++) {
      for (let n = 0; n < 3; n++) out[CORNER_FACELET[i][(n + this.co[i]) % 3]] = CORNER_COLOR[this.cp[i]][n];
    }
    for (let i = 0; i < 12; i++) {
      for (let n = 0; n < 2; n++) out[EDGE_FACELET[i][(n + this.eo[i]) % 2]] = EDGE_COLOR[this.ep[i]][n];
    }
    return out.join('');
  }

  /** The cube a facelet string names, or null when it names none a cube can be in. */
  static fromFacelets(s: string): CubieCube | null {
    if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
    for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
    const c = new CubieCube();
    const seenC = new Set<number>();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELET[i][ori]] !== 'U' && s[CORNER_FACELET[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const col1 = s[CORNER_FACELET[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELET[i][(ori + 2) % 3]];
      const j = CORNER_COLOR.findIndex(
        (cc) => cc[0] === s[CORNER_FACELET[i][ori]] && cc[1] === col1 && cc[2] === col2,
      );
      if (j < 0 || seenC.has(j)) return null;
      seenC.add(j);
      c.cp[i] = j;
      c.co[i] = ori;
    }
    const seenE = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELET[i][0]];
      const b = s[EDGE_FACELET[i][1]];
      let j = EDGE_COLOR.findIndex((ec) => ec[0] === a && ec[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_COLOR.findIndex((ec) => ec[0] === b && ec[1] === a);
        o = 1;
      }
      if (j < 0 || seenE.has(j)) return null;
      seenE.add(j);
      c.ep[i] = j;
      c.eo[i] = o;
    }
    if (c.toFacelets() !== s) return null;
    return c;
  }
}

/** The name of move number m: U, U2, U', R, ... */
export const moveName = (m: number): string => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

/** A move string (moves separated by white space) as move numbers, or null when a token is no move. */
export function parseMoves(text: string): number[] | null {
  const out: number[] = [];
  for (const tok of text.split(/\s+/)) {
    if (tok === '') continue;
    const m = /^([URFDLB])([2']?)$/.exec(tok);
    if (m === null) return null;
    out.push(FACES.indexOf(m[1]) * 3 + (m[2] === '' ? 0 : m[2] === '2' ? 1 : 2));
  }
  return out;
}
