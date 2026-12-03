import test from "node:test";
import assert from "node:assert/strict";
import { equation, mathText } from "../assets/js/core/equations.js";

test("dynamic equations typeset only the changed container", async () => {
  const calls = [];
  globalThis.window = {
    MathJax: {
      startup: { promise: Promise.resolve() },
      typesetClear: (nodes) => calls.push(nodes),
      typesetPromise: async (nodes) => calls.push(nodes),
    },
  };
  const element = { dataset: {}, textContent: "" };
  await equation(element, "x^2");
  assert.equal(element.textContent, "\\[x^2\\]");
  assert.deepEqual(calls, [[element], [element]]);
  await equation(element, "x^2");
  assert.equal(calls.length, 2);
  delete globalThis.window;
});

test("rapid equation updates discard superseded work and serialize typesetting", async () => {
  const calls = [];
  let release;
  const startup = new Promise((resolve) => {
    release = resolve;
  });
  globalThis.window = {
    MathJax: {
      startup: { promise: startup },
      typesetClear: () => {},
      typesetPromise: async ([element]) => calls.push(element.textContent),
    },
  };
  const element = { dataset: {}, textContent: "" };
  const first = equation(element, "old");
  await Promise.resolve();
  const second = equation(element, "new");
  release();
  await Promise.all([first, second]);
  assert.deepEqual(calls, ["\\[new\\]"]);
  assert.equal(element.dataset.latex, "new");
  delete globalThis.window;
});
test("equations preserve a readable fallback when MathJax fails", async () => {
  globalThis.window = {
    MathJax: {
      typesetPromise: async () => {
        throw Error("Unavailable");
      },
      typesetClear: () => {},
    },
  };
  const element = { dataset: {}, textContent: "" };
  await equation(element, "x+1");
  assert.equal(element.textContent, "x+1");
  delete globalThis.window;
});

test("mixed exercise text is locally typeset without overlapping engine work", async () => {
  let active = 0,
    maximum = 0;
  const nodes = [];
  globalThis.window = {
    MathJax: {
      startup: { promise: Promise.resolve() },
      typesetClear: () => {},
      typesetPromise: async ([node]) => {
        active++;
        maximum = Math.max(maximum, active);
        nodes.push(node);
        await new Promise((resolve) => setTimeout(resolve, 5));
        active--;
      },
    },
  };
  const heading = { dataset: {}, textContent: "" },
    solution = { dataset: {}, textContent: "" };
  const question = String.raw`Test \(A=\begin{bmatrix}2&1\\1&2\end{bmatrix}\).`;
  await Promise.all([
    mathText(heading, question),
    mathText(solution, String.raw`\(A\mathbf v=3\mathbf v\)`),
  ]);
  assert.equal(heading.textContent, question);
  assert.deepEqual(nodes, [heading, solution]);
  assert.equal(maximum, 1);
  await mathText(solution, "");
  assert.equal(solution.textContent, "");
  delete globalThis.window;
});
