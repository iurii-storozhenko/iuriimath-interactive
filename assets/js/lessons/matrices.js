import {
  matrixLab,
  matrixTable,
  matrixEditor,
  action,
} from "../core/matrix-ui.js";
import { slider } from "../core/sliders.js";
import { transpose } from "../core/matrices.js";
import { exercise } from "../core/exercises.js";

const size = matrixLab(
  "matrix-size",
  "Build a matrix and read its entries",
  "Change the number of rows and columns, then select an entry. Indices start at 1.",
);
if (size) {
  const { controls, workspace, out } = size;
  const state = { rows: 2, cols: 3, selected: [0, 0] };
  const render = () => {
    state.selected = [
      Math.min(state.selected[0], state.rows - 1),
      Math.min(state.selected[1], state.cols - 1),
    ];
    const [r, c] = state.selected;
    const A = Array.from({ length: state.rows }, (_, i) =>
      Array.from({ length: state.cols }, (_, j) => 10 * (i + 1) + j + 1),
    );
    workspace.replaceChildren();
    matrixTable(workspace, "A", A, {
      selected: state.selected,
      highlightRow: r,
      highlightCol: c,
      onSelect: (i, j) => {
        state.selected = [i, j];
        render();
      },
    });
    out.textContent = `Size: ${state.rows} × ${state.cols} (rows × columns). Entries: ${state.rows * state.cols}. Selected entry a${r + 1},${c + 1} = ${A[r][c]}, in row ${r + 1}, column ${c + 1}. ${state.rows === state.cols ? "This matrix is square." : state.rows === 1 ? "This is a row matrix." : state.cols === 1 ? "This is a column matrix." : "This matrix is rectangular and not square."}`;
  };
  const rows = slider(controls, {
      label: "Rows m",
      min: 1,
      max: 5,
      step: 1,
      value: 2,
      onChange: (v) => {
        state.rows = v;
        render();
      },
    }),
    cols = slider(controls, {
      label: "Columns n",
      min: 1,
      max: 5,
      step: 1,
      value: 3,
      onChange: (v) => {
        state.cols = v;
        render();
      },
    });
  const presets = document.createElement("div");
  presets.className = "matrix-actions";
  controls.append(presets);
  const set = (m, n) => {
    state.rows = m;
    state.cols = n;
    state.selected = [0, 0];
    rows.set(m);
    cols.set(n);
    render();
  };
  for (const [label, m, n] of [
    ["Row matrix", 1, 4],
    ["Column matrix", 4, 1],
    ["Square matrix", 3, 3],
    ["Reset experiment", 2, 3],
  ])
    action(presets, label, () => set(m, n));
  render();
}
const flip = matrixLab(
  "matrix-transpose",
  "Turn rows into columns",
  "Edit A, then select an entry of Aᵀ to see which original entry it came from.",
);
if (flip) {
  const { controls, workspace, out } = flip;
  let A = [
      [1, 2, 3],
      [4, 5, 6],
    ],
    editor,
    chosen = [0, 0];
  const render = () => {
    const value = editor.read();
    workspace.replaceChildren();
    if (!value) {
      out.textContent =
        "Enter a finite number in every cell of A before computing its transpose.";
      return;
    }
    const [i, j] = chosen;
    matrixTable(workspace, "Aᵀ (3 × 2)", transpose(value), {
      selected: chosen,
      onSelect: (r, c) => {
        chosen = [r, c];
        render();
      },
    });
    out.textContent = `A is 2 × 3; Aᵀ is 3 × 2. Selected (Aᵀ)${i + 1},${j + 1} = a${j + 1},${i + 1} = ${value[j][i]}. Transposing twice returns the original matrix.`;
  };
  const init = () => {
    controls.replaceChildren();
    editor = matrixEditor(controls, "A (2 × 3)", A, render);
    action(controls, "Reset experiment", () => {
      A = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      chosen = [0, 0];
      init();
    });
    render();
  };
  init();
}
const parent = document.getElementById("matrix-exercises");
if (parent) {
  exercise(parent, {
    question: "1. Read the size",
    fields: [{ label: "Rows m" }, { label: "Columns n" }],
    check: ([m, n]) =>
      m === 2 && n === 3
        ? "Correct. Two horizontal rows and three vertical columns give size 2 × 3."
        : m === 3 && n === 2
          ? "The counts are reversed. A row runs horizontally; write rows first, then columns: 2 × 3."
          : "Count the two horizontal lists first, then the three positions in each list. The entry count 6 is not a dimension.",
    hint: "The matrix in the question has two horizontal lists, each containing three entries.",
    solution: String.raw`For \(\begin{bmatrix}2&-1&4\\0&3&5\end{bmatrix}\), the size is 2 × 3 and there are 6 entries.`,
  });
  exercise(parent, {
    question: "2. Locate an entry",
    fields: [{ label: String.raw`Entry \(a_{21}\)` }],
    check: ([v]) =>
      v === 0
        ? "Correct. Row 2, column 1 contains 0."
        : v === -1
          ? "You found a₁₂. For a₂₁, move to row 2 before selecting column 1."
          : "The first index selects row 2, [0,3,5]. The second index selects its first entry.",
    hint: "Move to the second row, then take its first entry.",
    solution: String.raw`For \(\begin{bmatrix}2&-1&4\\0&3&5\end{bmatrix}\), a₂₁ = 0. The entry a₁₂ is −1; indices cannot be reversed.`,
  });
  exercise(parent, {
    question: "3. Transpose dimensions",
    fields: [
      { label: String.raw`Rows of \(B^T\)` },
      { label: String.raw`Columns of \(B^T\)` },
      { label: String.raw`Is \(B\) square?`, options: ["Yes", "No"] },
    ],
    check: ([m, n, s]) =>
      m === 4 && n === 3 && s === "No"
        ? "Correct. A 3 × 4 matrix becomes 4 × 3; neither is square."
        : "Try again. Transposition exchanges the row and column counts.",
    hint: "If B is m × n, then Bᵀ is n × m.",
    solution:
      "B has 3 rows and 4 columns. Bᵀ has 4 rows and 3 columns. B is not square because 3 ≠ 4.",
  });
}
