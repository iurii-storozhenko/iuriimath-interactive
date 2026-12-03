import { experimentGuide } from "../core/experiment-guides.js";
import { multiply, fmt, complexText } from "../core/math-utils.js";
import {
  diagonalize,
  rotatedDiagonal,
  powerAction,
} from "../core/diagonalization-math.js";
import { matrixControls, slider } from "../core/sliders.js";
import { graph } from "../core/plot-utils.js";
import { exercise } from "../core/exercises.js";

function shell(id, title, instructions) {
  const root = document.getElementById(id);
  if (!root) return null;
  root.className = "experiment";
  root.innerHTML = `<div class="experiment-header"><p class="eyebrow">Interactive experiment</p><h3>${title}</h3><p>${instructions}</p></div><div class="lab-grid"><div class="parameters"></div><div><div class="plot"></div><p class="legend"></p></div></div><div class="lab-results"><div class="results" aria-live="polite"></div></div>`;
  experimentGuide(root, id);
  return {
    root,
    params: root.querySelector(".parameters"),
    out: root.querySelector(".results"),
    g: graph(root.querySelector(".plot"), title),
  };
}
function matrix(parent, label, A) {
  const item = document.createElement("div");
  item.className = "matrix-result";
  const caption = document.createElement("span");
  caption.textContent = label;
  const numbers = document.createElement("div");
  numbers.className = "matrix";
  numbers.setAttribute("aria-label", label);
  for (const n of A) {
    const cell = document.createElement("span");
    cell.textContent = fmt(Math.abs(n) < 1e-12 ? 0 : n);
    numbers.append(cell);
  }
  item.append(caption, numbers);
  parent.append(item);
}
function button(parent, text, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.onclick = action;
  parent.append(b);
}
const basisLab = shell(
  "diagonalize",
  "Find an eigenbasis",
  "Edit A. Can its eigenvectors form a coordinate system for the whole plane?",
);
if (basisLab) {
  const { root, params, out, g } = basisLab;
  const update = (A) => {
    const result = diagonalize(A);
    g.clear(3);
    out.replaceChildren();
    const row = document.createElement("div");
    row.className = "matrix-results";
    matrix(row, "A", A);
    out.append(row);
    for (const direction of result.eigen.directions) {
      g.line(
        direction.map((x) => -3 * x),
        direction.map((x) => 3 * x),
        "eigenline",
      );
      g.vector(direction, "vector");
    }
    const message = document.createElement("p");
    if (result.status === "real") {
      matrix(row, "P", result.P);
      matrix(row, "D", result.D);
      matrix(row, "P⁻¹", result.inverse);
      const error = Math.max(
        ...A.map((v, i) => Math.abs(v - result.reconstructed[i])),
      );
      message.textContent = `Diagonalizable over ℝ. Eigenvalues: ${result.eigen.values.map(complexText).join("; ")}. Reconstruction A = PDP⁻¹ has maximum entry error ${error < 1e-12 ? "below 10⁻¹²" : fmt(error)}.${result.eigen.kind === "scalar" ? " Every nonzero vector is an eigenvector; the displayed basis is one possible choice." : ""}`;
    } else if (result.status === "complex")
      message.textContent = `No real diagonalization: the eigenvalues are ${result.eigen.values.map(complexText).join("; ")}. There are no real eigendirections. This matrix is diagonalizable over ℂ, where the two roots are distinct.`;
    else if (result.status === "defective")
      message.textContent =
        "Not diagonalizable, even over ℂ: the repeated eigenvalue has only one independent eigenvector. A single eigendirection cannot span the plane.";
    else
      message.textContent =
        "The numerical eigenbasis is nearly singular. Reconstruction is withheld to avoid unreliable division. This is a conditioning warning, not a proof of non-diagonalizability.";
    out.append(message);
    g.describe(out.textContent);
    root.querySelector(".legend").textContent =
      "Green lines: real eigendirections. Blue arrows: the chosen eigenbasis vectors. Each column of P matches the same-position diagonal entry of D.";
  };
  const controls = matrixControls(params, [2, 1, 1, 2], update);
  const presets = document.createElement("div");
  presets.className = "presets";
  params.append(presets);
  for (const [name, A] of Object.entries({
    Symmetric: [2, 1, 1, 2],
    "Distinct roots": [2, 1, 0, 1],
    "Repeated scalar": [1, 0, 0, 1],
    "Defective shear": [1, 1, 0, 1],
    Rotation: [0, -1, 1, 0],
    "Zero matrix": [0, 0, 0, 0],
  }))
    button(presets, name, () => controls.set(A));
  button(presets, "Reset experiment", () => controls.reset());
  update([2, 1, 1, 2]);
}
const powersLab = shell(
  "matrix-powers",
  "Use diagonalization to compute powers",
  "Choose the eigenvalues and rotate the eigenbasis. Watch repeated applications of A to x₀ = (1, 0.5).",
);
if (powersLab) {
  const { root, params, out, g } = powersLab,
    state = { l1: 1.2, l2: 0.6, angle: 30, n: 3 },
    x = [1, 0.5];
  const update = () => {
    const decomposition = rotatedDiagonal(state.l1, state.l2, state.angle);
    const points = Array.from({ length: state.n + 1 }, (_, n) =>
      powerAction(decomposition, x, n),
    );
    const y = points.at(-1),
      z = multiply(decomposition.inverse, x);
    const range = Math.max(1.6, ...points.flat().map(Math.abs)) * 1.25;
    g.clear(range);
    for (const direction of [
      [decomposition.P[0], decomposition.P[2]],
      [decomposition.P[1], decomposition.P[3]],
    ])
      g.line(
        direction.map((v) => -range * v),
        direction.map((v) => range * v),
        "eigenline",
      );
    g.path(points, "trajectory");
    g.vector(x, "input-vector");
    g.vector(y, "vector");
    points.forEach((p) => g.point(p));
    out.replaceChildren();
    const row = document.createElement("div");
    row.className = "matrix-results";
    matrix(row, "A", decomposition.A);
    matrix(row, "P", decomposition.P);
    matrix(row, "D", decomposition.D);
    out.append(row);
    const text = document.createElement("p");
    text.textContent = `Eigenbasis coordinates z₀ = (${z.map(fmt).join(", ")}). At n = ${state.n}, Aⁿx₀ = (${y.map(fmt).join(", ")}). Each eigenbasis coordinate is multiplied by its own eigenvalue to the power n. At n = 0 the result is x₀, including when an eigenvalue is zero.`;
    out.append(text);
    g.describe(out.textContent);
    root.querySelector(".legend").textContent =
      "Cyan arrow: x₀. Blue arrow: Aⁿx₀. Dots and connecting segments: discrete iterates, not a continuous-time solution. Green: chosen eigenbasis lines.";
  };
  const controls = [
    ["l1", "Eigenvalue λ₁", -2, 2, 0.1],
    ["l2", "Eigenvalue λ₂", -2, 2, 0.1],
    ["angle", "Eigenbasis angle (degrees)", 0, 180, 1],
    ["n", "Number of applications n", 0, 8, 1],
  ].map(([key, label, min, max, step]) =>
    slider(params, {
      label,
      min,
      max,
      step,
      value: state[key],
      onChange: (value) => {
        state[key] = value;
        update();
      },
    }),
  );
  const presets = document.createElement("div");
  presets.className = "presets";
  params.append(presets);
  const set = (values) => {
    Object.keys(state).forEach((key, i) => {
      state[key] = values[i];
      controls[i].set(values[i]);
    });
    update();
  };
  button(presets, "Decay", () => set([0.8, 0.4, 30, 5]));
  button(presets, "Sign reversal", () => set([-1, 0.5, 30, 5]));
  button(presets, "Growth", () => set([1.4, 0.6, 30, 5]));
  button(presets, "Zero eigenvalue", () => set([0, 1, 30, 3]));
  button(presets, "Reset experiment", () => set([1.2, 0.6, 30, 3]));
  update();
}
const parent = document.getElementById("diagonalization-exercises");
const near = (a, b) => Math.abs(a - b) < 1e-6;
if (parent) {
  exercise(parent, {
    question: "1. Match eigenvectors with eigenvalues",
    fields: [
      { label: String.raw`\(\lambda\) for \(\mathbf v_1=(1,1)^T\)` },
      { label: String.raw`\(\lambda\) for \(\mathbf v_2=(1,-1)^T\)` },
    ],
    check: ([a, b]) =>
      near(a, 3) && near(b, 1)
        ? String.raw`Correct. For A = \(\begin{bmatrix}2&1\\1&2\end{bmatrix}\), Av₁ = 3v₁ and Av₂ = v₂.`
        : "Try again. Multiply A by each vector; the column order in P determines the order in D.",
    hint: "For (1,1), each row sums to 3. For (1,−1), the output is (1,−1).",
    solution: String.raw`P = \(\begin{bmatrix}1&1\\1&-1\end{bmatrix}\) and D = diag(3,1), so A = PDP⁻¹. Scaling or swapping matching eigenpairs is also valid.`,
  });
  exercise(parent, {
    question: "2. Does a repeated eigenvalue prevent diagonalization?",
    fields: [
      {
        label: String.raw`\(I=\begin{bmatrix}1&0\\0&1\end{bmatrix}\)`,
        options: ["Diagonalizable", "Not diagonalizable"],
      },
      {
        label: String.raw`\(J=\begin{bmatrix}1&1\\0&1\end{bmatrix}\)`,
        options: ["Diagonalizable", "Not diagonalizable"],
      },
    ],
    check: ([a, b]) =>
      a === "Diagonalizable" && b === "Not diagonalizable"
        ? "Correct. I has a two-dimensional eigenspace, while J has only one independent eigenvector."
        : "Try again. Count independent eigenvectors, rather than distinct eigenvalues.",
    hint: "For I, every vector is unchanged. For J, solving (J−I)v = 0 forces the second coordinate to vanish.",
    solution:
      "I is already diagonal. J is defective and cannot be diagonalized, despite having the same characteristic polynomial as I.",
  });
  exercise(parent, {
    question: String.raw`3. Compute \(A^3\mathbf x\) using an eigenbasis`,
    fields: [
      { label: String.raw`First coordinate of \(A^3\mathbf x\)` },
      { label: String.raw`Second coordinate of \(A^3\mathbf x\)` },
    ],
    check: ([a, b]) =>
      near(a, 8) && near(b, 8)
        ? "Correct. x = (1,1)ᵀ is an eigenvector with λ = 2, so A³x = 2³x."
        : String.raw`Try again. For A = \(\begin{bmatrix}1.5&0.5\\0.5&1.5\end{bmatrix}\), applying A to (1,1) doubles both entries.`,
    hint: "There is no need to multiply three matrices: use Aⁿv = λⁿv.",
    solution: String.raw`\(A^3(1,1)^T=8(1,1)^T=(8,8)^T\). The other eigenvalue is \(1\) along \((1,-1)^T\).`,
  });
}
