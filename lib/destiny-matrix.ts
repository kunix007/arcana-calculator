// The destiny-matrix engine, ported 1:1 from the published reference spec
// (github.com/Akarishiki233/destiny-matrix-22-arcana-spec, src/index.mjs):
// reduce22 keeps 1..22 and digit-sums anything above repeatedly; the corners
// are A=reduce22(day), B=reduce22(month), C=reduce22(digitSum(year)),
// D=reduce22(A+B+C), E=reduce22(A+B+C+D); diagonals F..I = reduce22 of adjacent
// corners; E2/E3 the spiritual and planetary centres; the inner square J..M
// hangs off the diagonals with E2; each corner ray carries a near/far/inner
// trio over E; karmic tail [dNear, dFar, D]; love and money lines both pass
// over the shared bridge reduce22(cNear + dNear). Every acceptance vector was
// hand-checked against this file: 1995-10-16 → corners 16/10/6/5/10, tail
// 15-20-5, love 15-19-4, money 4-20-16; 1995-07-14 tail 18-9-9; 1993-02-28
// tail 12-19-7; 2000-01-01 tail 12-16-4; couple 1964-12-22 + 1983-04-05 →
// tail 9-21-12, love 9-20-11, money 11-4-20. Card names come from the site's
// own Major Arcana dataset via lib/birth-cards.
import { arcana } from "./birth-cards";
import { parseBirthDate } from "./birth-cards";

export type MatrixPoints = Record<string, number>;

export type PurposeAxes = {
  sky: number;
  earth: number;
  male: number;
  female: number;
  personal: number;
  social: number;
  general: number;
  planetary: number;
};

export type DestinyMatrix = {
  date: { y: number; m: number; d: number };
  points: MatrixPoints;
  purpose: PurposeAxes;
  tail: [number, number, number];
  talent: [number, number, number];
  loveLine: [number, number, number];
  moneyLine: [number, number, number];
};

export type CoupleMatrix = DestinyMatrix & {
  jointAncestral: { F: number; G: number; H: number; I: number };
  tailCode: string;
};

const digitSum = (n: number): number => String(n).split("").reduce((s, ch) => s + Number(ch), 0);

/** Base-22 arcana reduction: 1..22 stay, anything above digit-sums repeatedly. */
export function reduce22(value: number): number {
  let current = value;
  while (current > 22) current = digitSum(current);
  return current;
}

/** Printable arithmetic for one reduced sum, e.g. "17+3+8=28, 2+8=10". */
export function sumPath(...parts: number[]): string {
  const total = parts.reduce((s, n) => s + n, 0);
  let path = `${parts.join("+")}=${total}`;
  let n = total;
  while (n > 22) {
    const s = digitSum(n);
    path += `, ${String(n).split("").join("+")}=${s}`;
    n = s;
  }
  return path;
}

const CORNERS = ["A", "B", "C", "D"] as const;
const DIAGONALS = ["F", "G", "H", "I"] as const;
const INNER_SQUARE = ["J", "K", "L", "M"] as const;

function buildMatrixFromCorners(A: number, B: number, C: number, D: number): MatrixPoints {
  const E = reduce22(A + B + C + D);
  const F = reduce22(A + B);
  const G = reduce22(B + C);
  const H = reduce22(C + D);
  const I = reduce22(D + A);
  const E2 = reduce22(F + G + H + I);
  const E3 = reduce22(E + E2);
  const points: MatrixPoints = { A, B, C, D, E, E2, E3, F, G, H, I };
  DIAGONALS.forEach((point, index) => {
    const near = INNER_SQUARE[index];
    points[near] = reduce22(points[point] + E2);
    points[point.toLowerCase() + "Far"] = reduce22(points[point] + points[near]);
  });
  for (const axis of CORNERS) {
    const key = axis.toLowerCase();
    points[key + "Near"] = reduce22(points[axis] + E);
    points[key + "Far"] = reduce22(points[axis] + points[key + "Near"]);
    points[key + "Inner"] = reduce22(points[key + "Near"] + E);
  }
  points.bridge = reduce22(points.cNear + points.dNear);
  points.love = reduce22(points.bridge + points.dNear);
  points.money = reduce22(points.bridge + points.cNear);
  return points;
}

function purposeAxes(A: number, B: number, C: number, D: number): PurposeAxes {
  const sky = reduce22(B + D);
  const earth = reduce22(A + C);
  return { sky, earth, personal: reduce22(sky + earth), male: 0, female: 0, social: 0, general: 0, planetary: 0 };
}

function describe(
  points: MatrixPoints,
  corners: { A: number; B: number; C: number; D: number },
): DestinyMatrix {
  const sky = reduce22(corners.B + corners.D);
  const earth = reduce22(corners.A + corners.C);
  const personal = reduce22(sky + earth);
  const male = reduce22(points.F + points.H);
  const female = reduce22(points.G + points.I);
  const social = reduce22(male + female);
  const general = reduce22(personal + social);
  const planetary = reduce22(social + general);
  return {
    date: { y: 0, m: 0, d: 0 },
    points,
    purpose: { sky, earth, personal, male, female, social, general, planetary },
    tail: [points.dNear, points.dFar, corners.D],
    talent: [points.B, points.bFar, points.bNear],
    loveLine: [points.dNear, points.love, points.bridge],
    moneyLine: [points.bridge, points.money, points.cNear],
  };
}

export type MatrixParts = { y: number; m: number; d: number };

/**
 * The full matrix for one birth date, or null when the date is not a real
 * calendar day from 1900 on (the reference engine's range).
 */
export function destinyMatrixFor(input: { y: number; m: number; d: number }): DestinyMatrix | null {
  const iso = `${String(input.y).padStart(4, "0")}-${String(input.m).padStart(2, "0")}-${String(input.d).padStart(2, "0")}`;
  const date = parseBirthDate(iso);
  if (!date || date.y < 1900) return null;
  const A = reduce22(date.d);
  const B = reduce22(date.m);
  const C = reduce22(digitSum(date.y));
  const D = reduce22(A + B + C);
  const points = buildMatrixFromCorners(A, B, C, D);
  const matrix = describe(points, { A, B, C, D });
  matrix.date = { y: date.y, m: date.m, d: date.d };
  return matrix;
}

/** The combined chart of two birth dates: per-coordinate sums, then derived lines. */
export function coupleMatrixFor(
  first: { y: number; m: number; d: number },
  second: { y: number; m: number; d: number },
): CoupleMatrix | null {
  const a = destinyMatrixFor(first);
  const b = destinyMatrixFor(second);
  if (!a || !b) return null;
  const points: MatrixPoints = {};
  for (const [key, value] of Object.entries(a.points)) {
    points[key] = reduce22(value + b.points[key]);
  }
  const combined = describe(points, { A: points.A, B: points.B, C: points.C, D: points.D });
  const date = {
    y: Math.min(a.date.y, b.date.y),
    m: Math.min(a.date.m, b.date.m),
    d: Math.min(a.date.d, b.date.d),
  };
  return {
    ...combined,
    date,
    jointAncestral: { F: points.F, G: points.G, H: points.H, I: points.I },
    tailCode: `${combined.tail[0]}-${combined.tail[1]}-${combined.tail[2]}`,
  };
}
