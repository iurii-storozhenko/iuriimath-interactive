import test from "node:test";
import assert from "node:assert/strict";
import {
  diagonalize,
  matrixProduct,
  rotatedDiagonal,
  powerAction,
} from "../assets/js/core/diagonalization-math.js";
import { multiply } from "../assets/js/core/math-utils.js";
const close = (A, B) =>
  A.forEach((x, i) =>
    assert.ok(
      Math.abs(x - B[i]) < 1e-9 * Math.max(1, Math.abs(x)),
      `${x} != ${B[i]}`,
    ),
  );
test("real diagonalizations reconstruct A and invert the eigenbasis", () => {
  for (const A of [
    [2, 1, 1, 2],
    [2, 1, 0, 1],
    [1, 0, 0, 1],
    [0, 0, 0, 0],
  ]) {
    const d = diagonalize(A);
    assert.equal(d.status, "real");
    close(d.reconstructed, A);
    close(matrixProduct(d.P, d.inverse), [1, 0, 0, 1]);
    close(matrixProduct(A, d.P), matrixProduct(d.P, d.D));
  }
});
test("distinguish defective, complex, and numerically unsafe eigenbases", () => {
  assert.equal(diagonalize([1, 1, 0, 1]).status, "defective");
  assert.equal(diagonalize([0, -1, 1, 0]).status, "complex");
  assert.equal(diagonalize([1, 1, 0, 1 + 1e-12]).status, "ill-conditioned");
});
test("powers agree with direct iteration for rotated and nonorthogonal eigenbases", () => {
  for (const d of [
    rotatedDiagonal(-1.2, 0.4, 35),
    diagonalize([2, 1, 0, 1]),
    rotatedDiagonal(0, 1, 80),
  ]) {
    const A = d.A ?? d.reconstructed;
    let y = [1, 0.5];
    for (let n = 0; n <= 8; n++) {
      close(powerAction(d, [1, 0.5], n), y);
      y = multiply(A, y);
    }
  }
});
test("power zero preserves input for a zero matrix; invalid powers are rejected", () => {
  const d = rotatedDiagonal(0, 0, 30);
  close(powerAction(d, [2, -3], 0), [2, -3]);
  close(powerAction(d, [2, -3], 1), [0, 0]);
  assert.throws(() => powerAction(d, [1, 1], -1), RangeError);
  assert.throws(() => powerAction(d, [1, 1], 0.5), RangeError);
});
