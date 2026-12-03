import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "./helpers/dom.js";
import { enhanceNavigation } from "../assets/js/core/site.js";

const html = `<html><body class="quarto-light"><nav class="navbar"><button class="navbar-toggler" role="menu">Expand</button><div id="navbarCollapse" class="show"><div class="dropdown"><a class="dropdown-toggle" href="#" aria-expanded="false">Lessons</a><ul class="dropdown-menu"><li><a class="dropdown-item" href="./matrices.html">Matrices</a></li><li><a class="dropdown-item" href="./matrix-operations.html">Operations</a></li></ul></div></div><a class="quarto-color-scheme-toggle" href="#">Theme</a></nav></body></html>`;
function key(node, value) {
  const event = new Event("keydown", { bubbles: true, cancelable: true });
  event.key = value;
  node.dispatchEvent(event);
  return event;
}
test("navigation preserves native triggers and marks the actual current lesson", async () => {
  const { document, window } = setup(html);
  window.location = new URL(
    "http://localhost:4200/lessons/linear-algebra/matrices.html",
  );
  const cleanup = enhanceNavigation(document);
  const menu = document.querySelector(".dropdown-toggle");
  assert.equal(menu.getAttribute("role"), "button");
  assert.equal(document.querySelectorAll('[aria-current="page"]').length, 1);
  assert.match(
    document.querySelector('[aria-current="page"]').textContent,
    /Matrices/,
  );
  assert.ok(menu.classList.contains("active"));
  let clicks = 0;
  menu.addEventListener("click", () => clicks++);
  assert.ok(key(menu, " ").defaultPrevented);
  assert.equal(clicks, 1);
  const theme = document.querySelector(".quarto-color-scheme-toggle");
  assert.equal(theme.getAttribute("aria-checked"), "false");
  document.body.className = "quarto-dark";
  await Promise.resolve();
  assert.equal(theme.getAttribute("aria-checked"), "true");
  assert.equal(enhanceNavigation(document), cleanup);
  cleanup();
});
test("mobile Escape closes the outer disclosure only after its submenu is closed", () => {
  const { document } = setup(html);
  const cleanup = enhanceNavigation(document),
    collapse = document.querySelector("#navbarCollapse"),
    trigger = document.querySelector(".navbar-toggler"),
    menu = document.querySelector(".dropdown-menu");
  let clicks = 0;
  trigger.addEventListener("click", () => clicks++);
  assert.equal(trigger.hasAttribute("role"), false);
  menu.classList.add("show");
  key(collapse, "Escape");
  assert.equal(clicks, 0);
  menu.classList.remove("show");
  key(collapse, "Escape");
  assert.equal(clicks, 1);
  assert.equal(document.activeElement, trigger);
  cleanup();
  key(collapse, "Escape");
  assert.equal(clicks, 1);
});
