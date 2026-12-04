import test from "node:test";
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";
import {
  heroExamples,
  heroIllustrations,
  renderHeroIllustration,
} from "../assets/js/core/hero-illustrations.js";
import { matrixProduct } from "../assets/js/core/diagonalization-math.js";
const flat = (A) => A.flat();
const apply = (A, v) =>
  A.map((row) => row.reduce((sum, value, i) => sum + value * v[i], 0));
const documentFor = (id) =>
  parseHTML(`<svg>${renderHeroIllustration(id)}</svg>`).document;

test("hero examples satisfy the products, inverse, eigenvector, and diagonalization they illustrate", () => {
  const { A, selected } = heroExamples.matrices;
  assert.equal(A.length, 2);
  assert.equal(A[0].length, 3);
  assert.equal(A[selected[0]][selected[1]], 6);
  const product = matrixProduct(
    flat(heroExamples.operations.A),
    flat(heroExamples.operations.B),
  );
  assert.deepEqual(product, [4, 4, 10, 8]);
  assert.ok(
    documentFor("matrix-operations").querySelector(
      '[data-matrix-values="4,4,10,8"]',
    ),
  );
  const undo = heroExamples.inverse;
  assert.deepEqual(apply(undo.A, undo.x), [2, 1]);
  assert.deepEqual(apply(undo.inverse, apply(undo.A, undo.x)), undo.x);
  assert.deepEqual(
    matrixProduct(flat(undo.A), flat(undo.inverse)),
    [1, 0, 0, 1],
  );
  const eigen = heroExamples.eigenvalues;
  assert.deepEqual(
    apply(eigen.A, eigen.v),
    eigen.v.map((v) => v * eigen.lambda),
  );
  const { A: original, P, D } = heroExamples.diagonalization;
  assert.deepEqual(
    matrixProduct(flat(original), flat(P)),
    matrixProduct(flat(P), flat(D)),
  );
  assert.notEqual(P[0][0] * P[1][1] - P[0][1] * P[1][0], 0);
  assert.ok(
    documentFor("diagonalization").querySelector(
      '[data-matrix-values="3,0,0,1"]',
    ),
  );
});

test("determinant picture has twice the geometric area and eigenvector arrows have a 3:1 scale", () => {
  const polygons = [
    ...documentFor("determinants").querySelectorAll("polygon"),
  ].map((p) =>
    p
      .getAttribute("points")
      .split(" ")
      .map((pair) => pair.split(",").map(Number)),
  );
  const area = (points) =>
    points.reduce((sum, p, i) => {
      const q = points[(i + 1) % points.length];
      return sum + p[0] * q[1] - p[1] * q[0];
    }, 0) / 2;
  assert.equal(area(polygons[1]) / area(polygons[0]), 2);
  const vectors = [
    ...documentFor("eigenvalues").querySelectorAll("[data-vector]"),
  ];
  assert.equal(vectors.length, 2);
  const length = (node) => {
    const origin = node.getAttribute("data-origin").split(",").map(Number),
      tip = node.getAttribute("data-tip").split(",").map(Number);
    return Math.hypot(tip[0] - origin[0], tip[1] - origin[1]);
  };
  assert.ok(Math.abs(length(vectors[0]) / length(vectors[1]) - 3) < 1e-12);
  assert.deepEqual(
    [...documentFor("inverse-matrices").querySelectorAll("[data-vector]")].map(
      (n) => n.getAttribute("data-vector"),
    ),
    ["1,1", "2,1", "1,1"],
  );
});

test("all eight hero drawings keep labels and vector tips inside the shared canvas", () => {
  for (const id of Object.keys(heroIllustrations)) {
    const source = renderHeroIllustration(id),
      doc = documentFor(id);
    assert.doesNotMatch(source, /NaN|Infinity|undefined/);
    assert.equal(doc.querySelectorAll("title").length, 1);
    assert.equal(
      doc.querySelector("title").textContent,
      heroIllustrations[id].caption,
    );
    for (const text of doc.querySelectorAll("text")) {
      assert.ok(
        Number(text.getAttribute("x")) >= 16 &&
          Number(text.getAttribute("x")) <= 384,
        `${id} text x`,
      );
      assert.ok(
        Number(text.getAttribute("y")) >= 20 &&
          Number(text.getAttribute("y")) <= 308,
        `${id} text y`,
      );
    }
    for (const node of doc.querySelectorAll("[data-tip]")) {
      const [x, y] = node.getAttribute("data-tip").split(",").map(Number);
      assert.ok(x >= 16 && x <= 384 && y >= 40 && y <= 252, `${id} vector tip`);
    }
  }
});
