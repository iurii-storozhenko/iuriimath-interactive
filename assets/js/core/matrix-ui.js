import { experimentGuide } from "./experiment-guides.js";
import { fmt } from "./math-utils.js";

export function matrixLab(id, title, instructions) {
  const root = document.getElementById(id);
  if (!root) return null;
  root.className = "experiment";
  root.innerHTML = `<div class="experiment-header"><p class="eyebrow">Interactive experiment</p><h3>${title}</h3><p>${instructions}</p></div><div class="matrix-lab-body"><div class="matrix-lab-controls"></div><div class="matrix-workspace"></div></div><div class="lab-results"><div class="results" aria-live="polite"></div></div>`;
  experimentGuide(root, id);
  return {
    root,
    controls: root.querySelector(".matrix-lab-controls"),
    workspace: root.querySelector(".matrix-workspace"),
    out: root.querySelector(".results"),
  };
}
export function action(parent, label, callback) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.onclick = () => {
    const hadFocus = document.activeElement === b;
    const root = b.closest(".experiment") || parent;
    callback();
    if (
      hadFocus &&
      !b.isConnected &&
      !b.dataset.matrixCell &&
      root.isConnected
    ) {
      [...root.querySelectorAll("button")]
        .find((button) => button.textContent === label)
        ?.focus({ preventScroll: true });
    }
  };
  parent.append(b);
  return b;
}
export function selector(parent, label, options, onChange) {
  const field = document.createElement("label");
  field.className = "matrix-select";
  const name = document.createElement("span");
  name.textContent = label;
  const input = document.createElement("select");
  for (const value of options) {
    const o = document.createElement("option");
    o.textContent = value;
    o.value = value;
    input.append(o);
  }
  field.append(name, input);
  parent.append(field);
  input.addEventListener("change", () => onChange(input.value));
  return input;
}
export function matrixTable(
  parent,
  label,
  A,
  { onSelect, selected, highlightRow, highlightCol } = {},
) {
  const wrap = document.createElement("div");
  wrap.className = "matrix-table-wrap";
  const table = document.createElement("table");
  table.className = "matrix-table";
  const caption = document.createElement("caption");
  caption.textContent = label;
  table.append(caption);
  const body = document.createElement("tbody");
  A.forEach((row, i) => {
    const tr = document.createElement("tr");
    row.forEach((value, j) => {
      const td = document.createElement("td");
      if (i === highlightRow || j === highlightCol)
        td.classList.add("matrix-highlight");
      if (onSelect) {
        const b = action(td, fmt(value), () => {
          const hadFocus = document.activeElement === b;
          onSelect(i, j);
          // Selection replaces the table. Continue keyboard navigation from its replacement.
          if (hadFocus)
            parent
              .querySelector(`[data-matrix-cell="${i}-${j}"]`)
              ?.focus({ preventScroll: true });
        });
        b.dataset.matrixCell = `${i}-${j}`;
        b.setAttribute(
          "aria-label",
          `${label}, row ${i + 1}, column ${j + 1}: ${fmt(value)}`,
        );
        const active = selected?.[0] === i && selected?.[1] === j;
        b.setAttribute("aria-pressed", String(active));
        if (active) td.classList.add("matrix-selected");
      } else td.textContent = fmt(value);
      tr.append(td);
    });
    body.append(tr);
  });
  table.append(body);
  wrap.append(table);
  parent.append(wrap);
  return wrap;
}
export function matrixEditor(parent, label, A, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "matrix-table-wrap";
  const table = document.createElement("table");
  table.className = "matrix-table matrix-editor";
  const caption = document.createElement("caption");
  caption.textContent = label;
  table.append(caption);
  const body = document.createElement("tbody");
  const inputs = [];
  const cells = [];
  A.forEach((row, i) => {
    const tr = document.createElement("tr");
    inputs[i] = [];
    cells[i] = [];
    row.forEach((value, j) => {
      const td = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.step = "any";
      input.value = value;
      input.setAttribute(
        "aria-label",
        `${label}, row ${i + 1}, column ${j + 1}`,
      );
      input.addEventListener("input", () => {
        input.setAttribute(
          "aria-invalid",
          String(
            input.value.trim() === "" || !Number.isFinite(Number(input.value)),
          ),
        );
        if (input.value.trim() !== "" && Number.isFinite(Number(input.value)))
          A[i][j] = Number(input.value);
        onChange();
      });
      inputs[i][j] = input;
      cells[i][j] = td;
      td.append(input);
      tr.append(td);
    });
    body.append(tr);
  });
  table.append(body);
  wrap.append(table);
  parent.append(wrap);
  return {
    highlight(row = -1, col = -1) {
      cells.forEach((line, i) =>
        line.forEach((cell, j) =>
          cell.classList.toggle("matrix-highlight", i === row || j === col),
        ),
      );
    },
    read() {
      return inputs.every((row) =>
        row.every(
          (input) =>
            input.value.trim() !== "" && Number.isFinite(Number(input.value)),
        ),
      )
        ? A
        : null;
    },
  };
}
export function resizeMatrix(A, m, n) {
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => A[i]?.[j] ?? ((i + j) % 4) + 1),
  );
}
