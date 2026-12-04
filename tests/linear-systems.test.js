import test from "node:test";
import assert from "node:assert/strict";
import {
  inverseAnalysis,
  solveSystem,
} from "../assets/js/core/linear-systems.js";
import { matrixProduct } from "../assets/js/core/diagonalization-math.js";
import { multiply, determinant } from "../assets/js/core/math-utils.js";
const close = (a, b) =>
  a.forEach((v, i) =>
    assert.ok(
      Math.abs(v - b[i]) <= 1e-10 * Math.max(1, Math.abs(b[i])),
      `${v} ≠ ${b[i]}`,
    ),
  );
test("inverses reconstruct the identity from both sides, including a zero diagonal pivot", () => {
  for (const A of [
    [2, 1, 1, 1],
    [0, 1, 1, 0],
    [1, 1, 0, 1],
    [1, 0, 0, -1],
  ]) {
    const result = inverseAnalysis(A);
    assert.equal(result.status, "invertible");
    close(matrixProduct(A, result.inverse), [1, 0, 0, 1]);
    close(matrixProduct(result.inverse, A), [1, 0, 0, 1]);
  }
});
test("inverses use scaled arithmetic for small and large uniform coefficients", () => {
  for (const s of [1e-150, 1e150]) {
    const result = inverseAnalysis([2 * s, 0, 0, s]);
    assert.equal(result.status, "invertible");
    close(
      result.inverse.map((v) => v * s),
      [0.5, 0, 0, 1],
    );
  }
});
test("linear systems distinguish a unique intersection, coincident equations, and inconsistent equations", () => {
  const unique = solveSystem([2, 1, 1, 1], [3, 2]);
  assert.equal(unique.kind, "unique");
  close(unique.x, [1, 1]);
  assert.ok(unique.residual < 1e-12);
  const many = solveSystem([1, 1, 2, 2], [2, 4]);
  assert.equal(many.kind, "infinite");
  close(multiply([1, 1, 2, 2], many.particular), [2, 4]);
  close(multiply([1, 1, 2, 2], many.nullVector), [0, 0]);
  assert.equal(solveSystem([1, 1, 2, 2], [2, 5]).kind, "inconsistent");
});
test("zero rows and vertical equation lines are handled correctly", () => {
  assert.equal(solveSystem([0, 0, 0, 0], [0, 0]).kind, "infinite");
  assert.equal(solveSystem([0, 0, 0, 0], [0, 1]).kind, "inconsistent");
  assert.equal(solveSystem([0, 0, 1, 1], [0, 2]).kind, "infinite");
  assert.equal(solveSystem([0, 0, 1, 1], [1, 2]).kind, "inconsistent");
  assert.equal(solveSystem([0, 1, 0, 2], [1, 2]).kind, "infinite");
});
test("near singularity warns rather than silently equating invertible and singular matrices", () => {
  const near = inverseAnalysis([1, 1, 1, 1 + 1e-10]);
  assert.equal(near.status, "invertible");
  assert.ok(near.condition > 1e8);
  assert.equal(
    inverseAnalysis([1, 1, 1, 1 + Number.EPSILON]).status,
    "uncertain",
  );
  assert.equal(inverseAnalysis([1, 1, 2, 2]).status, "singular");
});
test("area factors compose and whole-matrix scaling acts on both columns", () => {
  const A = [2, 1, 1, 3],
    B = [1, 0, 0, -1];
  assert.equal(determinant(A), 5);
  assert.equal(
    determinant(matrixProduct(A, B)),
    determinant(A) * determinant(B),
  );
  assert.equal(determinant(A.map((v) => 2 * v)), 4 * determinant(A));
});
test("nonfinite inputs are rejected", () => {
  assert.throws(() => inverseAnalysis([1, 0, 0, NaN]), TypeError);
  assert.throws(() => solveSystem([1, 0, 0, 1], [Infinity, 0]), TypeError);
});
