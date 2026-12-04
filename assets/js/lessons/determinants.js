import { determinant, multiply, fmt } from "../core/math-utils.js";
import { matrixProduct } from "../core/diagonalization-math.js";
import { matrixControls } from "../core/sliders.js";
import { planeLab, presetButtons } from "../core/plane-lab.js";
import { matrixTable, selector, action } from "../core/matrix-ui.js";
import { equation } from "../core/equations.js";
import { exercise } from "../core/exercises.js";
const square = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  rows = (A) => [A.slice(0, 2), A.slice(2)];
const area = planeLab(
  "determinant-area",
  "Measure signed area",
  "Change the matrix and compare the transformed parallelogram with the unit square.",
);
if (area) {
  const { controls, out, g } = area;
  const formula = document.createElement("div");
  formula.className = "dynamic-equation";
  out.after(formula);
  const update = (A) => {
    const image = square.map((v) => multiply(A, v)),
      det = determinant(A);
    g.clear(Math.max(2.5, ...image.flat().map(Math.abs)) * 1.2);
    g.path(square, "original", true);
    g.path(image, "transformed", true);
    g.vector([A[0], A[2]], "vector");
    g.vector([A[1], A[3]], "input-vector");
    out.textContent = `det(A) = ${fmt(det)}. Area = ${fmt(Math.abs(det))}. ${det === 0 ? "The image has zero area: a line or point." : det > 0 ? "Orientation is preserved." : "Orientation is reversed."} Dashed outline: unit square. Solid region: its image. Blue and teal arrows: the columns of A.`;
    g.describe(out.textContent);
    equation(
      formula,
      String.raw`\det A=(${fmt(A[0])})(${fmt(A[3])})-(${fmt(A[1])})(${fmt(A[2])})=${fmt(det)}`,
    );
  };
  const editor = matrixControls(controls, [2, 0, 0, 1], update);
  presetButtons(
    controls,
    [
      ["Identity", [1, 0, 0, 1]],
      ["Stretch", [2, 0, 0, 1]],
      ["Reflection", [1, 0, 0, -1]],
      ["Shear", [1, 1, 0, 1]],
      ["Singular", [1, 1, 2, 2]],
      ["Zero", [0, 0, 0, 0]],
    ],
    (A) => editor.set(A),
    () => editor.reset(),
  );
  update([2, 0, 0, 1]);
}
const composition = planeLab(
  "determinant-product",
  "Compose two area changes",
  "Choose A and B. The product AB applies B first, then A.",
);
if (composition) {
  const { controls, out, g } = composition,
    presets = {
      Stretch: [2, 0, 0, 1],
      Reflection: [1, 0, 0, -1],
      Shear: [1, 1, 0, 1],
      Singular: [1, 1, 1, 1],
    };
  let first = "Stretch",
    second = "Shear";
  const update = () => {
    const A = presets[first],
      B = presets[second],
      C = matrixProduct(A, B),
      middle = square.map((v) => multiply(B, v)),
      image = square.map((v) => multiply(C, v));
    g.clear(
      Math.max(
        2.5,
        ...middle.flat().map(Math.abs),
        ...image.flat().map(Math.abs),
      ) * 1.2,
    );
    g.path(square, "original", true);
    g.path(middle, "input-vector", true);
    g.path(image, "transformed", true);
    out.replaceChildren();
    const tables = document.createElement("div");
    tables.className = "matrix-results";
    matrixTable(tables, "A", rows(A));
    matrixTable(tables, "B", rows(B));
    matrixTable(tables, "AB", rows(C));
    const text = document.createElement("p");
    text.textContent = `First B: signed area factor ${fmt(determinant(B))}. Then A: signed area factor ${fmt(determinant(A))}. Combined: det(AB) = ${fmt(determinant(C))} = det(A)det(B). Dashed outline: original unit square. Teal outline: after B. Blue region: after A acts on that result. Outlines can overlap when the shapes agree.`;
    out.append(tables, text);
    g.describe(text.textContent);
  };
  const a = selector(
      controls,
      "A — applied second",
      Object.keys(presets),
      (v) => {
        first = v;
        update();
      },
    ),
    b = selector(controls, "B — applied first", Object.keys(presets), (v) => {
      second = v;
      update();
    });
  b.value = second;
  action(controls, "Reset experiment", () => {
    first = "Stretch";
    second = "Shear";
    a.value = first;
    b.value = second;
    update();
  });
  update();
}
const parent = document.getElementById("determinant-exercises");
if (parent) {
  exercise(parent, {
    question: String.raw`1. Calculate \(\det A\) for \(A=\begin{bmatrix}2&1\\3&4\end{bmatrix}\)`,
    fields: [{ label: String.raw`\(\det A\)` }],
    check: ([v]) =>
      Math.abs(v - 5) < 1e-6
        ? "Correct. The signed area factor is 2 × 4 − 1 × 3 = 5."
        : "Use the product of the main-diagonal entries minus the other diagonal product: 8 − 3.",
    hint: String.raw`For a 2 × 2 matrix, \(\det A=ad-bc\).`,
    solution: String.raw`\(\det A=2\cdot4-1\cdot3=5\). The unit square maps to a parallelogram of area 5 with preserved orientation.`,
  });
  exercise(parent, {
    question: String.raw`2. Interpret \(A=\begin{bmatrix}1&2\\2&4\end{bmatrix}\)`,
    fields: [
      { label: String.raw`\(\det A\)` },
      {
        label: "Image of the whole plane",
        options: ["A line", "The whole plane", "A single point"],
      },
    ],
    check: ([v, kind]) =>
      v === 0 && kind === "A line"
        ? "Correct. The columns are dependent but not both zero, so the image is a line."
        : "Compute 1 × 4 − 2 × 2. Since A is not the zero matrix, it does not send the entire plane to one point.",
    hint: "The second column is twice the first.",
    solution: String.raw`\(\det A=0\) and the image is \(\operatorname{span}\{(1,2)^T\}\), a line. Zero determinant alone does not distinguish a line from a point.`,
  });
  exercise(parent, {
    question: String.raw`3. If \(\det A=-3\), find \(\det(2A)\) for a 2 × 2 matrix`,
    fields: [
      { label: String.raw`\(\det(2A)\)` },
      { label: "Orientation of 2A", options: ["Preserved", "Reversed"] },
    ],
    check: ([v, s]) =>
      Math.abs(v + 12) < 1e-6 && s === "Reversed"
        ? "Correct. Both columns double, so signed area scales by 4 and stays negative."
        : "Doubling the entire 2 × 2 matrix doubles both spanning edges. Multiply the determinant by 2².",
    hint: String.raw`\(\det(kA)=k^2\det A\) in two dimensions.`,
    solution: String.raw`\(\det(2A)=2^2(-3)=-12\). Ordinary areas scale by 12; orientation is reversed.`,
  });
}
