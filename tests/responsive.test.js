import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "./helpers/dom.js";
import { initResponsiveLayout } from "../assets/js/core/responsive.js";

test("mobile search height follows the keyboard viewport without fighting pinch zoom", () => {
  const { document, window } = setup("<html><body><main></main></body></html>");
  const listeners = new Map();
  window.visualViewport = {
    height: 720,
    scale: 1,
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
  };
  const cleanup = initResponsiveLayout(document);
  assert.equal(initResponsiveLayout(document), cleanup);
  assert.equal(
    document.documentElement.style.getPropertyValue("--visual-viewport-height"),
    "720px",
  );
  window.visualViewport.height = 340;
  listeners.get("resize")();
  assert.equal(
    document.documentElement.style.getPropertyValue("--visual-viewport-height"),
    "340px",
  );
  window.visualViewport.scale = 2;
  listeners.get("resize")();
  assert.equal(
    document.documentElement.style.getPropertyValue("--visual-viewport-height"),
    undefined,
  );
  cleanup();
  assert.equal(listeners.size, 0);
});

test("overflowing math and dynamic matrices become focusable scroll regions and restore existing semantics", async () => {
  const { document, window } = setup(
    '<html><body><main><mjx-container id="math"></mjx-container><div class="table-scroll" tabindex="0" role="region" aria-label="Original table"></div></main></body></html>',
  );
  let callback;
  const tracked = new Set();
  window.ResizeObserver = class {
    constructor(fn) {
      callback = fn;
    }
    observe(node) {
      tracked.add(node);
    }
    unobserve(node) {
      tracked.delete(node);
    }
    disconnect() {
      tracked.clear();
    }
  };
  const math = document.querySelector("#math");
  let contentWidth = 600;
  Object.defineProperties(math, {
    clientWidth: { get: () => 240 },
    scrollWidth: { get: () => contentWidth },
  });
  const table = document.querySelector(".table-scroll");
  Object.defineProperties(table, {
    clientWidth: { get: () => 240 },
    scrollWidth: { get: () => 600 },
  });
  const cleanup = initResponsiveLayout(document);
  assert.equal(math.getAttribute("tabindex"), "0");
  assert.match(math.getAttribute("aria-label"), /scroll horizontally/);
  contentWidth = 220;
  callback([{ target: math }]);
  assert.equal(math.hasAttribute("tabindex"), false);
  assert.equal(math.hasAttribute("role"), false);
  const matrix = document.createElement("div");
  matrix.className = "matrix-table-wrap";
  matrix.innerHTML = "<table><caption>Product AB</caption></table>";
  Object.defineProperties(matrix, {
    clientWidth: { get: () => 240 },
    scrollWidth: { get: () => 400 },
  });
  document.querySelector("main").append(matrix);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(matrix.getAttribute("tabindex"), "0");
  assert.match(matrix.getAttribute("aria-label"), /Product AB/);
  matrix.remove();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(tracked.has(matrix), false);
  cleanup();
  assert.equal(table.getAttribute("aria-label"), "Original table");
  assert.equal(table.getAttribute("role"), "region");
  assert.equal(table.getAttribute("tabindex"), "0");
  assert.equal(tracked.size, 0);
});
