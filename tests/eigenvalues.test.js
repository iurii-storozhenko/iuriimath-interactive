import test from "node:test";
import assert from "node:assert/strict";
import {
  eigen,
  multiply,
  flow,
  stability,
} from "../assets/js/core/math-utils.js";
const near = (a, b, t = 1e-10) =>
  assert.ok(
    Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b)),
    `${a} ≠ ${b}`,
  );
for (const [name, A, expected, kind] of [
  ["diagonal", [2, 0, 0, 3], [3, 2], "distinct"],
  ["rotation", [0, -1, 1, 0], [0, 0], "complex"],
  ["defective", [1, 1, 0, 1], [1, 1], "defective"],
  ["zero", [0, 0, 0, 0], [0, 0], "scalar"],
  ["saddle", [3, 0, 0, -2], [3, -2], "distinct"],
  ["identity", [1, 0, 0, 1], [1, 1], "scalar"],
  ["singular", [1, 1, 1, 1], [2, 0], "distinct"],
  ["near repeated", [1, 1, 0, 1 + 1e-7], [1 + 1e-7, 1], "distinct"],
])
  test(name, () => {
    const e = eigen(A);
    assert.equal(e.kind, kind);
    e.values.forEach((z, i) => near(z.re, expected[i]));
    for (const v of e.directions) {
      const w = multiply(A, v);
      near(v[0] * w[1] - v[1] * w[0], 0);
    }
    if (kind === "complex") {
      near(e.values[0].im, 1);
      near(e.values[1].im, -1);
    }
    if (kind === "defective") assert.equal(e.directions.length, 1);
  });
for (const scale of [1e-150, 1e150])
  test(`scaled matrix ${scale}`, () => {
    const e = eigen([2 * scale, 0, 0, 3 * scale]);
    near(e.values[0].re / scale, 3);
    near(e.values[1].re / scale, 2);
    assert.ok(e.directions.flat().every(Number.isFinite));
  });
test("matrix exponential exact cases", () => {
  near(flow([0, -1, 1, 0], [1, 0], Math.PI / 2)[1], 1);
  const p = flow([0, 1, 0, 0], [2, 3], 4);
  near(p[0], 14);
  near(p[1], 3);
  near(flow([-1, 0, 0, -2], [1, 1], 2)[0], Math.exp(-2));
});
test("stability boundaries", () => {
  assert.match(stability([0, 1, 0, 0]), /unstable/);
  assert.match(stability([0, 0, 0, 0]), /Every point/);
  assert.match(stability([-1, 0, 0, 0]), /Equilibrium line/);
  assert.match(stability([0, -1, 1, 0]), /Center/);
  assert.match(stability([1, 0, 0, -1]), /Saddle/);
  assert.match(stability([-1, 1, 0, -1]), /Stable node/);
});
test("reject invalid inputs", () =>
  assert.throws(() => eigen([NaN, 0, 0, 1]), TypeError));

test("eigenpairs satisfy Av = λv across non-diagonal examples", () => {
  for (const A of [
    [2, 1, 1, 2],
    [1, 1, 1, 1],
    [1, 2, 0, 3],
    [-1, 2, 0, -1],
  ]) {
    const e = eigen(A);
    e.directions.forEach((v, i) => {
      const actual = multiply(A, v);
      actual.forEach((x, j) => near(x, e.values[i].re * v[j]));
    });
    near(e.values[0].re + e.values[1].re, e.trace);
    near(
      e.values[0].re * e.values[1].re - e.values[0].im * e.values[1].im,
      e.det,
    );
  }
});

test("nonzero real parts are not rounded into centers or zero modes", () => {
  assert.match(stability([1e-16, -1, 1, 1e-16]), /^Unstable spiral/);
  assert.match(stability([-1e-16, -1, 1, -1e-16]), /^Stable spiral/);
  assert.match(stability([1e-16, 0, 0, -1]), /^Saddle/);
  assert.match(stability([-1e-16, 0, 0, -1]), /^Stable node/);
});
