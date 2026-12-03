import { add, scale, product } from "../core/matrices.js";
import {
  matrixLab,
  matrixTable,
  matrixEditor,
  action,
  selector,
  resizeMatrix,
} from "../core/matrix-ui.js";
import { slider } from "../core/sliders.js";
import { exercise } from "../core/exercises.js";
import { fmt } from "../core/math-utils.js";
const entryLab = matrixLab(
  "entry-operations",
  "Combine corresponding entries",
  "Edit the matrices, choose an operation, then select a result entry to see its calculation.",
);
if (entryLab) {
  const { controls, workspace, out } = entryLab;
  let A = [
      [1, 2],
      [3, 4],
    ],
    B = [
      [5, 6],
      [7, 8],
    ],
    op = "A + B",
    k = 2,
    selected = [0, 0],
    aEditor,
    bEditor;
  const editors = document.createElement("div");
  editors.className = "matrix-workspace";
  controls.append(editors);
  const render = () => {
    workspace.replaceChildren();
    const a = aEditor.read(),
      b = bEditor.read();
    if (!a || (op !== "kA" && !b)) {
      out.textContent =
        "Enter a finite number in every matrix cell used by this operation.";
      return;
    }
    const C = op === "kA" ? scale(a, k) : add(a, b, op === "A − B" ? -1 : 1);
    if (!C.flat().every(Number.isFinite)) {
      out.textContent =
        "The result exceeds the numerical range. Use smaller entries or a smaller scalar.";
      return;
    }
    matrixTable(workspace, op, C, {
      selected,
      onSelect: (i, j) => {
        selected = [i, j];
        render();
      },
    });
    const [i, j] = selected;
    out.textContent = `Result size: 2 × 2. Entry (${i + 1}, ${j + 1}): ${op === "kA" ? `${fmt(k)} × (${fmt(a[i][j])})` : `(${fmt(a[i][j])}) ${op === "A + B" ? "+" : "−"} (${fmt(b[i][j])})`} = ${fmt(C[i][j])}. ${op === "kA" ? "B is not used in scalar multiplication." : "Only corresponding entries are combined."}`;
  };
  aEditor = matrixEditor(editors, "A", A, render);
  bEditor = matrixEditor(editors, "B", B, render);
  const select = selector(
    controls,
    "Operation",
    ["A + B", "A − B", "kA"],
    (value) => {
      op = value;
      render();
    },
  );
  const scalar = slider(controls, {
    label: "Scalar k (used for kA)",
    min: -3,
    max: 3,
    step: 0.5,
    value: 2,
    onChange: (v) => {
      k = v;
      render();
    },
  });
  action(controls, "Reset experiment", () => {
    A = [
      [1, 2],
      [3, 4],
    ];
    B = [
      [5, 6],
      [7, 8],
    ];
    op = "A + B";
    k = 2;
    selected = [0, 0];
    select.value = op;
    scalar.set(2);
    editors.replaceChildren();
    aEditor = matrixEditor(editors, "A", A, render);
    bEditor = matrixEditor(editors, "B", B, render);
    render();
  });
  render();
}
const multiplication = matrixLab(
  "matrix-multiplication",
  "Multiply rows by columns",
  "Set the shapes of A and B independently. When AB exists, select a result cell to inspect its dot product.",
);
if (multiplication) {
  const { controls, workspace, out } = multiplication;
  let dims = [2, 3, 3, 2],
    A = [
      [1, 2, 3],
      [4, 5, 6],
    ],
    B = [
      [1, 2],
      [0, 1],
      [-1, 0],
    ],
    selected = [0, 0],
    aEditor,
    bEditor;
  const editors = document.createElement("div");
  editors.className = "matrix-workspace";
  controls.append(editors);
  const result = document.createElement("div");
  result.className = "matrix-workspace";
  workspace.append(result);
  const render = () => {
    result.replaceChildren();
    const [m, k, p, n] = dims;
    if (k !== p) {
      out.textContent = `AB is not defined: A is ${m} × ${k}, while B is ${p} × ${n}. The inner dimensions ${k} and ${p} must match. No entries are multiplied until they do.`;
      return;
    }
    const a = aEditor.read(),
      b = bEditor.read();
    if (!a || !b) {
      out.textContent =
        "Enter finite numbers in every cell before calculating AB.";
      return;
    }
    selected = [Math.min(selected[0], m - 1), Math.min(selected[1], n - 1)];
    const [i, j] = selected,
      C = product(a, b);
    if (!C.flat().every(Number.isFinite)) {
      out.textContent =
        "The product exceeds the numerical range. Use smaller entries.";
      return;
    }
    matrixTable(result, `AB (${m} × ${n})`, C, {
      selected,
      onSelect: (r, c) => {
        selected = [r, c];
        render();
      },
    });
    aEditor.highlight(i);
    bEditor.highlight(-1, j);
    const terms = a[i]
      .map((x, r) => `(${fmt(x)}) × (${fmt(b[r][j])})`)
      .join(" + ");
    out.textContent = `(${m} × ${k}) · (${p} × ${n}) → ${m} × ${n}. Entry c${i + 1},${j + 1} uses row ${i + 1} of A and column ${j + 1} of B: ${terms} = ${fmt(C[i][j])}.`;
  };
  const rebuild = () => {
    A = resizeMatrix(A, dims[0], dims[1]);
    B = resizeMatrix(B, dims[2], dims[3]);
    editors.replaceChildren();
    aEditor = matrixEditor(editors, `A (${dims[0]} × ${dims[1]})`, A, render);
    bEditor = matrixEditor(editors, `B (${dims[2]} × ${dims[3]})`, B, render);
    render();
  };
  const sliders = [
    "Rows of A",
    "Columns of A",
    "Rows of B",
    "Columns of B",
  ].map((label, i) =>
    slider(controls, {
      label,
      min: 1,
      max: 4,
      step: 1,
      value: dims[i],
      onChange: (v) => {
        dims[i] = v;
        rebuild();
      },
    }),
  );
  action(controls, "Reset experiment", () => {
    dims = [2, 3, 3, 2];
    A = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    B = [
      [1, 2],
      [0, 1],
      [-1, 0],
    ];
    selected = [0, 0];
    sliders.forEach((s, i) => s.set(dims[i]));
    rebuild();
  });
  rebuild();
}
const parent = document.getElementById("operations-exercises");
if (parent) {
  exercise(parent, {
    question: "1. Add corresponding entries",
    fields: [
      { label: String.raw`Top-left entry of \(A+B\)` },
      { label: String.raw`Bottom-right entry of \(A+B\)` },
    ],
    check: ([a, b]) =>
      Math.abs(a - 6) < 1e-6 && Math.abs(b - 12) < 1e-6
        ? "Correct. 1 + 5 = 6 and 4 + 8 = 12."
        : "Try again. Addition combines matching positions, not rows with columns.",
    hint: "Add the two top-left entries, then the two bottom-right entries.",
    solution: String.raw`For A = \(\begin{bmatrix}1&2\\3&4\end{bmatrix}\) and B = \(\begin{bmatrix}5&6\\7&8\end{bmatrix}\), A + B = \(\begin{bmatrix}6&8\\10&12\end{bmatrix}\).`,
  });
  exercise(parent, {
    question: "2. Check product dimensions",
    fields: [
      { label: String.raw`Does \(AB\) exist?`, options: ["Yes", "No"] },
      { label: String.raw`Rows of \(AB\)` },
      { label: String.raw`Columns of \(AB\)` },
    ],
    check: ([yes, m, n]) =>
      yes === "Yes" && m === 2 && n === 4
        ? "Correct. (2 × 3)(3 × 4) gives a 2 × 4 matrix."
        : "Try again. The inner dimensions must agree; the outer dimensions give the result.",
    hint: "The common dimension 3 is summed over.",
    solution:
      "A is 2 × 3 and B is 3 × 4, so AB exists and is 2 × 4. BA is not defined because 4 ≠ 2.",
  });
  exercise(parent, {
    question: "3. Compute a row–column dot product",
    fields: [{ label: String.raw`Entry \(c_{12}\) of \(AB\)` }],
    check: ([v]) =>
      Math.abs(v - 22) < 1e-6
        ? "Correct. Row 1 of A dotted with column 2 of B gives 1 × 6 + 2 × 8 = 22."
        : Math.abs(v - 12) < 1e-6
          ? "12 is only 2 × 6. Pair the whole first row (1,2) with the second column (6,8), then add both products."
          : "Use row 1, (1,2), and column 2, (6,8). Multiply the first pair, multiply the second pair, then add.",
    hint: "Column 2 of B is (6,8)ᵀ.",
    solution: String.raw`For A = \(\begin{bmatrix}1&2\\3&4\end{bmatrix}\) and B = \(\begin{bmatrix}5&6\\7&8\end{bmatrix}\), AB = \(\begin{bmatrix}19&22\\43&50\end{bmatrix}\), so c₁₂ = 22.`,
  });
}
