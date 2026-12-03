import test from "node:test";
import assert from "node:assert/strict";
import { setup, press, input, answer } from "./helpers/dom.js";
import { exercise } from "../assets/js/core/exercises.js";
import { matrixTable } from "../assets/js/core/matrix-ui.js";

test("exercise feedback clears after editing; finite input and hint states are enforced", () => {
  const { document } = setup(
    '<html><body><div id="exercises"></div></body></html>',
  );
  const box = exercise(document.getElementById("exercises"), {
    question: "A worked numerical check",
    fields: [{ label: "Value" }],
    check: ([n]) =>
      n === 2
        ? "Correct. Twice one equals two."
        : "Double one before comparing.",
    hint: "Add one to itself.",
    solution: "1 + 1 = 2.",
  });
  press(box, "Check Answer");
  assert.equal(box.querySelector(".feedback").dataset.state, "incomplete");
  input(box.querySelector("input"), "Infinity");
  press(box, "Check Answer");
  assert.match(box.querySelector(".feedback").textContent, /finite/);
  answer(box, [2]);
  assert.equal(box.querySelector(".feedback").dataset.state, "correct");
  input(box.querySelector("input"), 3);
  assert.equal(box.querySelector(".feedback").textContent, "");
  press(box, "Check Answer");
  assert.equal(box.querySelector(".feedback").dataset.state, "retry");
  const hint = press(box, "Show Hint");
  assert.equal(hint.getAttribute("aria-expanded"), "true");
  press(box, "Show Solution");
  assert.equal(hint.getAttribute("aria-expanded"), "false");
  press(box, "Reset");
  assert.equal(box.querySelector("input").value, "");
  assert.equal(box.querySelector(".feedback").textContent, "");
});
test("matrix selection restores focus after replacing the table", () => {
  const { document } = setup(
    '<html><body><div id="matrix"></div></body></html>',
  );
  const root = document.getElementById("matrix");
  let selected = [0, 0];
  const render = () => {
    root.replaceChildren();
    matrixTable(
      root,
      "A",
      [
        [1, 2],
        [3, 4],
      ],
      {
        selected,
        onSelect: (i, j) => {
          selected = [i, j];
          render();
        },
      },
    );
  };
  render();
  const button = root.querySelectorAll("button")[2];
  button.focus();
  button.onclick();
  assert.notEqual(document.activeElement, button);
  assert.equal(document.activeElement.dataset.matrixCell, "1-0");
  assert.equal(document.activeElement.getAttribute("aria-pressed"), "true");
});
test("all ten experiments and fourteen exercises retain working controls", async () => {
  const ids = [
    "transform",
    "directions",
    "spectrum",
    "stability",
    "exercises",
    "diagonalize",
    "matrix-powers",
    "diagonalization-exercises",
    "matrix-size",
    "matrix-transpose",
    "matrix-exercises",
    "entry-operations",
    "matrix-multiplication",
    "operations-exercises",
  ];
  const { document } = setup(
    `<html><body>${ids.map((id) => `<div id="${id}"></div>`).join("")}</body></html>`,
  );
  await import("../assets/js/lessons/eigenvalues.js");
  await import("../assets/js/lessons/diagonalization.js");
  await import("../assets/js/lessons/matrices.js");
  await import("../assets/js/lessons/matrix-operations.js");
  assert.equal(document.querySelectorAll(".experiment").length, 10);
  assert.equal(document.querySelectorAll(".experiment-guide").length, 10);
  assert.equal(document.querySelectorAll(".exercise").length, 14);
  for (const lab of document.querySelectorAll(".experiment")) {
    for (const button of [
      ...lab.querySelectorAll(".presets button,.matrix-actions button"),
    ])
      button.onclick();
    for (const range of lab.querySelectorAll("input[type=range]"))
      input(range, range.min);
    press(lab, "Reset experiment");
    assert.ok(lab.querySelector(".results").textContent.length > 20);
  }
  const directions = document.getElementById("directions");
  press(directions, "Rotation");
  press(directions, "Reveal Eigenvectors");
  assert.match(
    directions.querySelector(".results").textContent,
    /No real eigendirections/,
  );
  const stability = document.getElementById("stability");
  input(stability.querySelector("[data-extra=time]"), 8);
  input(stability.querySelector("input"), -2);
  assert.equal(stability.querySelector("[data-extra=time]").value, "8");
  press(stability, "Reset experiment");
  assert.equal(stability.querySelector("[data-extra=time]").value, "3");
  const mul = document.getElementById("matrix-multiplication");
  input(mul.querySelectorAll("input[type=range]")[2], 2);
  assert.match(mul.querySelector(".results").textContent, /not defined/);
  press(mul, "Reset experiment");
  assert.equal(
    mul.querySelectorAll(".matrix-editor .matrix-highlight").length,
    6,
  );
  input(mul.querySelector("input[type=number]"), "");
  assert.match(mul.querySelector(".results").textContent, /finite/);
  press(mul, "Reset experiment");
  const entry = document.getElementById("entry-operations");
  input(entry.querySelector("select"), "kA", "change");
  input(entry.querySelector("input[type=range]"), -2);
  assert.match(entry.querySelector(".results").textContent, /= -2/);
  press(entry, "Reset experiment");
  const exercises = [...document.querySelectorAll(".exercise")];
  for (const box of exercises) {
    press(box, "Show Hint");
    assert.ok(box.querySelector(".exercise-help").textContent);
    press(box, "Show Solution");
    assert.match(box.querySelector(".exercise-help").textContent, /Solution:/);
    press(box, "Reset");
  }
  assert.ok(
    exercises[1]
      .querySelector("h3")
      .textContent.includes(String.raw`\begin{bmatrix}`),
  );
  assert.ok(!exercises[1].querySelector("h3").textContent.includes("[["));
  const answers = [
    [2, 3],
    ["Yes", 3],
    [0, 1, "No real direction is preserved"],
    [1e-200, 0, 0, -1e-200, "Saddle (unstable)"],
    [1, "One"],
    [3, 1],
    ["Diagonalizable", "Not diagonalizable"],
    [8, 8],
    [2, 3],
    [0],
    [4, 3, "No"],
    [6, 12],
    ["Yes", 2, 4],
    [22],
  ];
  exercises.forEach((box, i) => answer(box, answers[i]));
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.match(
    document.querySelector("#spectrum .dynamic-equation").textContent,
    /lambda/,
  );
});

test("select prompt appears in the field but is hidden from available answers", () => {
  const { document } = setup(
    '<html><body><div id="exercise"></div></body></html>',
  );
  const box = exercise(document.getElementById("exercise"), {
    question: "Choose a response",
    fields: [{ label: "Answer", options: ["Yes", "No"] }],
    check: () => "Correct. Checked.",
    hint: "Consider both choices.",
    solution: "Yes.",
  });
  const select = box.querySelector("select"),
    prompt = select.querySelector('option[value=""]');
  assert.equal(prompt.textContent, "Choose an answer");
  assert.equal(prompt.hidden, true);
  assert.equal(prompt.disabled, true);
  assert.equal(select.value, "");
  assert.deepEqual(
    [...select.querySelectorAll("option")]
      .filter((option) => !option.hidden)
      .map((option) => option.value),
    ["Yes", "No"],
  );
  input(select, "Yes", "change");
  press(box, "Reset");
  assert.equal(select.value, "");
});
