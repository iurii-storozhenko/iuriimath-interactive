import { determinant, multiply } from "./math-utils.js";

/** Scaled 2×2 analysis; avoid an absolute determinant cutoff. */
export function inverseAnalysis(A) {
  if (A.length !== 4 || !A.every(Number.isFinite))
    throw new TypeError("Four finite matrix entries are required.");
  const scale = Math.max(...A.map(Math.abs));
  if (!scale)
    return {
      status: "singular",
      rank: 0,
      inverse: null,
      det: 0,
      condition: Infinity,
    };
  const [a, b, c, d] = A.map((x) => x / scale),
    delta = a * d - b * c;
  const uncertainty = 16 * Number.EPSILON * (Math.abs(a * d) + Math.abs(b * c));
  if (delta === 0)
    return {
      status: "singular",
      rank: 1,
      inverse: null,
      det: 0,
      condition: Infinity,
    };
  if (Math.abs(delta) <= uncertainty)
    return {
      status: "uncertain",
      inverse: null,
      det: determinant(A),
      condition: Infinity,
    };
  const normalizedInverse = [d / delta, -b / delta, -c / delta, a / delta];
  const inverse = normalizedInverse.map((x) => x / scale);
  const norm = Math.max(Math.abs(a) + Math.abs(b), Math.abs(c) + Math.abs(d));
  const inverseNorm = Math.max(
    Math.abs(normalizedInverse[0]) + Math.abs(normalizedInverse[1]),
    Math.abs(normalizedInverse[2]) + Math.abs(normalizedInverse[3]),
  );
  return {
    status: inverse.every(Number.isFinite) ? "invertible" : "range-limit",
    rank: 2,
    inverse: inverse.every(Number.isFinite) ? inverse : null,
    det: determinant(A),
    condition: norm * inverseNorm,
  };
}
export function solveSystem(A, b) {
  if (b.length !== 2 || !b.every(Number.isFinite))
    throw new TypeError("Two finite right-hand-side entries are required.");
  const analysis = inverseAnalysis(A);
  if (analysis.status === "uncertain" || analysis.status === "range-limit")
    return { ...analysis, kind: analysis.status };
  if (analysis.status === "invertible") {
    const x = multiply(analysis.inverse, b);
    if (!x.every(Number.isFinite)) return { ...analysis, kind: "range-limit" };
    const residual = multiply(A, x).map((v, i) => v - b[i]);
    return {
      ...analysis,
      kind: "unique",
      x,
      residual: Math.hypot(...residual),
    };
  }
  if (analysis.rank === 0)
    return b.every((x) => x === 0)
      ? {
          ...analysis,
          kind: "infinite",
          particular: [0, 0],
          nullspace: [
            [1, 0],
            [0, 1],
          ],
        }
      : { ...analysis, kind: "inconsistent" };
  const rows = [
    [A[0], A[1]],
    [A[2], A[3]],
  ];
  const i = Math.hypot(...rows[0]) >= Math.hypot(...rows[1]) ? 0 : 1,
    j = 1 - i;
  const row = rows[i],
    pivot = Math.abs(row[0]) >= Math.abs(row[1]) ? 0 : 1;
  const factor = rows[j][pivot] / row[pivot],
    difference = b[j] - factor * b[i];
  const tolerance =
    32 *
    Number.EPSILON *
    Math.max(Math.abs(b[j]), Math.abs(factor * b[i]), Number.MIN_VALUE);
  if (Math.abs(difference) > tolerance)
    return { ...analysis, kind: "inconsistent" };
  const particular = pivot === 0 ? [b[i] / row[0], 0] : [0, b[i] / row[1]],
    length = Math.hypot(...row);
  return {
    ...analysis,
    kind: "infinite",
    particular,
    nullVector: [-row[1] / length, row[0] / length],
  };
}
