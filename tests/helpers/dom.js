import { parseHTML } from "linkedom";
import assert from "node:assert/strict";

export function setup(html) {
  const { document, window } = parseHTML(html);
  // LinkeDOM does not implement select.value's browser setter or focus tracking.
  Object.defineProperty(window.HTMLSelectElement.prototype, "value", {
    configurable: true,
    get() {
      return (
        this.querySelector("option[selected]")?.value ??
        this.querySelector("option")?.value ??
        ""
      );
    },
    set(value) {
      this.querySelectorAll("option").forEach((option) =>
        option.toggleAttribute("selected", option.value === value),
      );
    },
  });
  let focused = document.body;
  Object.defineProperty(document, "activeElement", {
    configurable: true,
    get: () => focused,
  });
  window.HTMLElement.prototype.focus = function () {
    focused = this;
  };
  Object.assign(globalThis, {
    document,
    window,
    Event: window.Event,
    MutationObserver: window.MutationObserver,
  });
  return { document, window };
}
export function press(root, text) {
  const button = [...root.querySelectorAll("button")].find(
    (node) => node.textContent === text,
  );
  assert.ok(button, `Missing button: ${text}`);
  button.onclick();
  return button;
}
export function input(node, value, event = "input") {
  node.value = String(value);
  node.dispatchEvent(new Event(event));
}
export function answer(box, values) {
  values.forEach((value, index) =>
    input(box.querySelectorAll("input,select")[index], value),
  );
  press(box, "Check Answer");
  assert.match(box.querySelector(".feedback").textContent, /^Correct\./);
}
