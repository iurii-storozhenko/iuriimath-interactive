import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "./helpers/dom.js";
import {
  searchExcerpt,
  initSearchMath,
} from "../assets/js/core/search-math.js";

const pause = () => new Promise((resolve) => setTimeout(resolve, 100));
test("search excerpts keep complete matrices even when a match or length limit falls inside TeX", () => {
  const matrix = String.raw`\[AB=\begin{bmatrix}19&22\\43&50\end{bmatrix},\qquad BA=\begin{bmatrix}23&34\\31&46\end{bmatrix}.\]`;
  const source = `An introduction. ${matrix} ${"More explanation. ".repeat(50)}`;
  const excerpt = searchExcerpt(source, "bmatrix", 55);
  assert.deepEqual(
    excerpt.tokens.filter((t) => t.math).map((t) => t.text),
    [matrix],
  );
  assert.ok(excerpt.suffix);
  const tail = searchExcerpt(
    `${"Earlier context. ".repeat(60)}A matrix product is useful.`,
    "matrix product",
  );
  assert.ok(tail.prefix);
  assert.match(tail.tokens.map((t) => t.text).join(""), /matrix product/);
});

test("dynamic search results render full formulas, preserve prose highlights, and respond to replacement", async () => {
  const { document, window } = setup(
    '<html><head></head><body><input class="aa-Input" value="matrix product"><div id="quarto-search-results"></div></body></html>',
  );
  const calls = [];
  window.MathJax = {
    startup: { promise: Promise.resolve() },
    typesetClear() {},
    async typesetPromise([node]) {
      calls.push(node.textContent);
      node.innerHTML = "<mjx-container>rendered matrix</mjx-container>";
    },
  };
  Object.defineProperty(window, "location", {
    configurable: true,
    value: { href: "https://example.com/book/lessons/operations.html" },
  });
  let fetches = 0,
    loads = 0;
  const options = {
    indexURL: new URL("https://example.com/book/search.json"),
    fetch: async () => {
      fetches++;
      return {
        ok: true,
        json: async () => [
          {
            href: "lessons/operations.html#order",
            text: String.raw`A matrix product can change order. \[AB=\begin{bmatrix}19&22\\43&50\end{bmatrix}\] Both products exist.`,
          },
          {
            href: "lessons/inverses.html",
            text: String.raw`The inverse satisfies \(AA^{-1}=I\).`,
          },
        ],
      };
    },
    loadMath: async () => {
      loads++;
    },
  };
  const cleanup = initSearchMath(document, options);
  assert.equal(initSearchMath(document, options), cleanup);
  const root = document.querySelector("#quarto-search-results");
  root.innerHTML =
    '<a class="search-result-link" href="../lessons/operations.html?q=matrix%20product#order"><p class="search-result-text">A matrix product \\[AB=\\begin{b<mark>ma</mark>trix}19…</p></a>';
  await pause();
  assert.equal(fetches, 1);
  assert.equal(loads, 1);
  assert.equal(root.querySelector("mark").textContent, "matrix product");
  assert.equal(root.querySelectorAll("mjx-container").length, 1);
  assert.match(calls[0], /19&22\\\\43&50\\end\{bmatrix\}/);
  assert.ok(!calls[0].includes("<mark"));
  await pause();
  assert.equal(
    calls.length,
    1,
    "MathJax mutations must not cause another rendering pass",
  );
  document.querySelector(".aa-Input").value = "inverse";
  root.innerHTML =
    '<a class="search-result-link" href="/book/lessons/inverses.html?q=inverse"><p class="search-result-text">The inverse satisfies raw TeX</p></a>';
  await pause();
  assert.equal(calls.length, 2);
  assert.equal(fetches, 1);
  assert.equal(loads, 1);
  assert.equal(root.querySelector("mark").textContent, "inverse");
  cleanup();
  root.innerHTML = '<p class="search-result-text">Unchanged after cleanup</p>';
  await pause();
  assert.equal(calls.length, 2);
});

test("unavailable search index leaves original result links and snippets usable", async () => {
  const { document } = setup(
    '<html><head></head><body><div id="quarto-search-results"><a class="search-result-link" href="/lesson.html"><p class="search-result-text">Original snippet</p></a></div></body></html>',
  );
  const cleanup = initSearchMath(document, {
    indexURL: new URL("https://example.com/search.json"),
    fetch: async () => {
      throw Error("offline");
    },
  });
  await pause();
  assert.equal(
    document.querySelector(".search-result-text").textContent,
    "Original snippet",
  );
  assert.equal(
    document.querySelector("a").getAttribute("href"),
    "/lesson.html",
  );
  cleanup();
});
