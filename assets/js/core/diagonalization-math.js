import { determinant, eigen, multiply } from "./math-utils.js";

export function matrixProduct(A, B) {
  return [
    A[0] * B[0] + A[1] * B[2],
    A[0] * B[1] + A[1] * B[3],
    A[2] * B[0] + A[3] * B[2],
    A[2] * B[1] + A[3] * B[3],
  ];
}

export function diagonalize(A) {
  const e = eigen(A);
  if (e.kind === "complex") return { status: "complex", eigen: e };
  if (e.kind === "defective") return { status: "defective", eigen: e };
  const [u, v] = e.directions;
  const P = [u[0], v[0], u[1], v[1]],
    det = determinant(P);
  // Do not divide by an almost singular numerical eigenbasis.
  if (Math.abs(det) < 1e-10) return { status: "ill-conditioned", eigen: e };
  const inverse = [P[3] / det, -P[1] / det, -P[2] / det, P[0] / det];
  const D = [e.values[0].re, 0, 0, e.values[1].re];
  return {
    status: "real",
    eigen: e,
    P,
    inverse,
    D,
    reconstructed: matrixProduct(matrixProduct(P, D), inverse),
  };
}

// An orthonormal eigenbasis rotated by angle degrees. A = P D Pᵀ.
export function rotatedDiagonal(lambda1, lambda2, angle) {
  const t = (angle * Math.PI) / 180,
    c = Math.cos(t),
    s = Math.sin(t);
  const P = [c, -s, s, c],
    inverse = [c, s, -s, c],
    D = [lambda1, 0, 0, lambda2];
  return { P, inverse, D, A: matrixProduct(matrixProduct(P, D), inverse) };
}

export function powerAction({ P, inverse, D }, x, n) {
  if (!Number.isInteger(n) || n < 0)
    throw new RangeError("The power must be a nonnegative integer.");
  const z = multiply(inverse, x);
  // A⁰ = I, including for a singular A; JS exponentiation gives 0**0 = 1.
  return multiply(P, [D[0] ** n * z[0], D[3] ** n * z[1]]);
}
