import test from "node:test";
import assert from "node:assert/strict";
import { setup, press, input, answer } from "./helpers/dom.js";
test("determinant and inverse lessons retain live controls, edge cases, resets, and six checked exercises", async () => {
  const ids = [
    "determinant-area",
    "determinant-product",
    "determinant-exercises",
    "inverse-recovery",
    "system-solutions",
    "inverse-exercises",
  ];
  const { document } = setup(
    `<html><body>${ids.map((id) => `<div id="${id}"></div>`).join("")}</body></html>`,
  );
  await import("../assets/js/lessons/determinants.js");
  await import("../assets/js/lessons/inverse-matrices.js");
  assert.equal(document.querySelectorAll(".experiment").length, 4);
  assert.equal(document.querySelectorAll(".experiment-guide").length, 4);
  const area = document.getElementById("determinant-area");
  press(area, "Reflection");
  assert.match(area.querySelector(".results").textContent, /reversed/);
  press(area, "Singular");
  assert.match(area.querySelector(".results").textContent, /zero area/);
  press(area, "Zero");
  press(area, "Reset experiment");
  assert.match(area.querySelector(".results").textContent, /det\(A\) = 2/);
  input(area.querySelector("input"), 3);
  assert.match(area.querySelector(".results").textContent, /det\(A\) = 3/);
  const product = document.getElementById("determinant-product");
  const selects = product.querySelectorAll("select");
  input(selects[0], "Reflection", "change");
  input(selects[1], "Reflection", "change");
  assert.match(product.querySelector(".results").textContent, /det\(AB\) = 1/);
  input(selects[1], "Singular", "change");
  assert.match(product.querySelector(".results").textContent, /det\(AB\) = 0/);
  press(product, "Reset experiment");
  const undo = document.getElementById("inverse-recovery");
  press(undo, "Singular");
  assert.match(undo.querySelector(".results").textContent, /no inverse/);
  press(undo, "Zero");
  press(undo, "Shear");
  assert.match(
    undo.querySelector(".results").textContent,
    /A⁻¹Ax = \(1, 0.5\)/,
  );
  press(undo, "Reset experiment");
  const system = document.getElementById("system-solutions");
  const axisLabels = [...system.querySelectorAll("svg text")].map(
    (el) => el.textContent,
  );
  assert.ok(axisLabels.includes("x₁"));
  assert.ok(axisLabels.includes("x₂"));
  for (const [label, expected] of [
    ["Unique", /Exactly one/],
    ["Infinite", /Infinitely many/],
    ["No solution", /No solution/],
    ["Zero system", /every point/],
  ]) {
    press(system, label);
    assert.match(system.querySelector(".results").textContent, expected);
  }
  press(system, "Reset experiment");
  const ranges = system.querySelectorAll("input");
  input(ranges[4], 1);
  assert.match(system.querySelector(".results").textContent, /Exactly one/);
  assert.equal(ranges[5].value, "0");
  press(system, "Reset experiment");
  assert.equal(ranges[4].value, "2");
  const exercises = [...document.querySelectorAll(".exercise")];
  assert.equal(exercises.length, 6);
  for (const box of exercises) {
    press(box, "Check Answer");
    assert.match(box.querySelector(".feedback").textContent, /Complete/);
    press(box, "Show Hint");
    assert.ok(box.querySelector(".exercise-help").textContent);
    press(box, "Show Solution");
    press(box, "Reset");
  }
  [
    [5],
    [0, "A line"],
    [-12, "Reversed"],
    [1, -1, -1, 2],
    [1, 1],
    ["Infinitely many", "No solution"],
  ].forEach((values, i) => answer(exercises[i], values));
  await new Promise((resolve) => setTimeout(resolve, 150));
  assert.match(area.querySelector(".dynamic-equation").textContent, /det/);
});
