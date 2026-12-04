import { inverseAnalysis, solveSystem } from "../core/linear-systems.js";
import { multiply, fmt } from "../core/math-utils.js";
import { matrixControls, slider } from "../core/sliders.js";
import { planeLab, presetButtons } from "../core/plane-lab.js";
import { matrixTable } from "../core/matrix-ui.js";
import { equation } from "../core/equations.js";
import { exercise } from "../core/exercises.js";
const rows = (A) => [A.slice(0, 2), A.slice(2)];
const undo = planeLab(
  "inverse-recovery",
  "Transform, then undo",
  "Change A and compare x, Ax, and A⁻¹Ax when the inverse exists.",
);
if (undo) {
  const { controls, out, g } = undo,
    x = [1, 0.5];
  const update = (A) => {
    const analysis = inverseAnalysis(A),
      image = multiply(A, x),
      recovered = analysis.inverse ? multiply(analysis.inverse, image) : null;
    g.clear(Math.max(2, ...image.map(Math.abs)) * 1.3);
    g.vector(x, "input-vector");
    g.vector(image, "vector");
    if (recovered) g.vector(recovered, "eigenline");
    if (Math.hypot(...image) === 0) g.point([0, 0]);
    out.replaceChildren();
    const tables = document.createElement("div");
    tables.className = "matrix-results";
    matrixTable(tables, "A", rows(A));
    if (analysis.inverse) matrixTable(tables, "A⁻¹", rows(analysis.inverse));
    const text = document.createElement("p");
    if (recovered)
      text.textContent = `det(A) = ${fmt(analysis.det)}. x = (1, 0.5); Ax = (${image.map(fmt).join(", ")}); A⁻¹Ax = (${recovered.map(fmt).join(", ")}). The recovered green vector retraces the original cyan vector. ${analysis.condition > 1e8 ? "Warning: this inverse is sensitive to rounding." : ""}`;
    else
      text.textContent =
        analysis.status === "singular"
          ? "A is singular: different inputs can have the same output, so no inverse exists. Blue shows Ax; there is no green recovery arrow."
          : "Rounding makes this inverse unreliable to display. Try Identity or Shear to see a clear recovery example.";
    out.append(tables, text);
    g.describe(text.textContent);
  };
  const editor = matrixControls(controls, [2, 1, 1, 1], update);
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
  update([2, 1, 1, 1]);
}
const systems = planeLab(
  "system-solutions",
  "Intersect two linear equations",
  "Change A and b. Each row of Ax = b is an equation in x₁ and x₂.",
  ["x₁", "x₂"],
);
if (systems) {
  const { controls, out, g } = systems;
  let A = [1, 1, 1, -1],
    b = [2, 0];
  const formula = document.createElement("div");
  formula.className = "dynamic-equation";
  out.after(formula);
  const update = () => {
    const solution = solveSystem(A, b),
      point = solution.kind === "unique" ? solution.x : null,
      R =
        1.15 * Math.min(12, Math.max(4, ...(point ? point.map(Math.abs) : [])));
    g.clear(R);
    for (let i = 0; i < 2; i++) {
      const u = A[2 * i],
        v = A[2 * i + 1],
        length = Math.hypot(u, v);
      if (!length) continue;
      const foot = [
          (b[i] / length) * (u / length),
          (b[i] / length) * (v / length),
        ],
        direction = [-v / length, u / length];
      g.line(
        foot.map((q, k) => q - 4 * R * direction[k]),
        foot.map((q, k) => q + 4 * R * direction[k]),
        i === 0 ? "system-line-a" : "system-line-b",
      );
    }
    let message;
    if (point) {
      const visible = point.every((v) => Math.abs(v) <= R);
      if (visible) {
        g.point(point);
        g.text(
          [point[0] + (point[0] >= 0 ? -1 : 1) * R * 0.08, point[1] + R * 0.1],
          "solution",
          point[0] >= 0 ? "end" : "start",
        );
      }
      message = `Exactly one solution: x = (${point.map(fmt).join(", ")}). ${visible ? "The two lines meet at the marked point: its coordinates satisfy both equations." : "The solution lies outside the displayed window."} ${solution.condition > 1e8 ? "The matrix is nearly singular; small changes can greatly affect this answer." : ""}`;
    } else if (solution.kind === "infinite")
      message =
        solution.rank === 0
          ? "Infinitely many solutions: every point in the plane satisfies this zero system."
          : "Infinitely many solutions: both equations describe the same line, or one is the identity 0 = 0. Any point on the remaining line is a solution.";
    else if (solution.kind === "inconsistent")
      message =
        "No solution: the equations are incompatible. Their lines are parallel and distinct, or a row asserts 0 equals a nonzero number.";
    else
      message =
        "This system is too close to singularity or exceeds the numerical range for reliable classification. No numerical solution is shown.";
    out.textContent = `${message} Blue solid: first equation. Teal dashed: second equation. A zero row has no individual line.`;
    g.describe(out.textContent);
    equation(
      formula,
      String.raw`\begin{aligned}(${fmt(A[0])})x_1+(${fmt(A[1])})x_2&=${fmt(b[0])}\\(${fmt(A[2])})x_1+(${fmt(A[3])})x_2&=${fmt(b[1])}\end{aligned}`,
    );
  };
  const editor = matrixControls(controls, A, (value) => {
    A = value;
    update();
  });
  const rhs = b.map((value, i) =>
    slider(controls, {
      label: `Right-hand side b${i + 1}`,
      min: -3,
      max: 3,
      step: 0.1,
      value,
      onChange: (v) => {
        b[i] = v;
        update();
      },
    }),
  );
  const set = (value) => {
    b = [...value.b];
    rhs.forEach((s, i) => s.set(b[i]));
    editor.set(value.A);
  };
  presetButtons(
    controls,
    [
      ["Unique", { A: [1, 1, 1, -1], b: [2, 0] }],
      ["Infinite", { A: [1, 1, 2, 2], b: [1, 2] }],
      ["No solution", { A: [1, 1, 2, 2], b: [1, 3] }],
      ["Zero system", { A: [0, 0, 0, 0], b: [0, 0] }],
    ],
    set,
    () => set({ A: [1, 1, 1, -1], b: [2, 0] }),
  );
  update();
}
const parent = document.getElementById("inverse-exercises");
if (parent) {
  exercise(parent, {
    question: String.raw`1. Find \(A^{-1}\) for \(A=\begin{bmatrix}2&1\\1&1\end{bmatrix}\)`,
    fields: [
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
    ].map(([row, column]) => ({
      label: `Row ${row}, column ${column} of \\(A^{-1}\\)`,
    })),
    check: (v) =>
      v.every((x, i) => Math.abs(x - [1, -1, -1, 2][i]) < 1e-6)
        ? "Correct. Multiplying A by your inverse gives the identity."
        : "The determinant is 1. Swap the diagonal entries and negate the off-diagonal entries; keep the entry positions consistent.",
    hint: String.raw`For \(\begin{bmatrix}a&b\\c&d\end{bmatrix}\), use \(\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}\).`,
    solution: String.raw`\(A^{-1}=\begin{bmatrix}1&-1\\-1&2\end{bmatrix}\). Check \(AA^{-1}=I\).`,
  });
  exercise(parent, {
    question: String.raw`2. Solve \(\begin{bmatrix}2&1\\1&1\end{bmatrix}\mathbf x=\begin{bmatrix}3\\2\end{bmatrix}\)`,
    fields: [{ label: String.raw`\(x_1\)` }, { label: String.raw`\(x_2\)` }],
    check: ([x, y]) =>
      Math.abs(x - 1) < 1e-6 && Math.abs(y - 1) < 1e-6
        ? "Correct. Substitution gives 2(1) + 1 = 3 and 1 + 1 = 2."
        : "Subtract the second equation from the first to find x₁, then substitute back. Check both original equations.",
    hint: String.raw`Use the inverse from Exercise 1, or eliminate \(x_2\) by subtraction.`,
    solution: String.raw`\(\mathbf x=\begin{bmatrix}1&-1\\-1&2\end{bmatrix}\begin{bmatrix}3\\2\end{bmatrix}=\begin{bmatrix}1\\1\end{bmatrix}\).`,
  });
  exercise(parent, {
    question: String.raw`3. Classify two systems with \(A=\begin{bmatrix}1&1\\2&2\end{bmatrix}\)`,
    fields: [
      {
        label: String.raw`If \(\mathbf b=(2,4)^T\)`,
        options: ["Exactly one", "Infinitely many", "No solution"],
      },
      {
        label: String.raw`If \(\mathbf b=(2,5)^T\)`,
        options: ["Exactly one", "Infinitely many", "No solution"],
      },
    ],
    check: ([a, b]) =>
      a === "Infinitely many" && b === "No solution"
        ? "Correct. The second row requires twice the first right-hand side: 4 agrees, but 5 does not."
        : "A zero determinant rules out a unique solution, but b decides whether the dependent equations agree.",
    hint: "Compare the second equation with twice the first equation.",
    solution: String.raw`With \(\mathbf b=(2,4)^T\), both equations reduce to \(x_1+x_2=2\). With \((2,5)^T\), they require both \(2x_1+2x_2=4\) and \(2x_1+2x_2=5\), which is impossible.`,
  });
}
