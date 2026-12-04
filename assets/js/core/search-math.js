import { mathText } from "./equations.js";

// Treat formulas as whole tokens so excerpt limits never cut a matrix in half.
export function searchExcerpt(source, query, budget = 260) {
  const tokens = [];
  const math = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;
  let cursor = 0;
  const prose = (text) => {
    for (const word of text.matchAll(/\S+\s*|\s+/g))
      tokens.push({ text: word[0], math: false });
  };
  for (const match of source.matchAll(math)) {
    prose(source.slice(cursor, match.index));
    tokens.push({ text: match[0], math: true });
    cursor = match.index + match[0].length;
  }
  prose(source.slice(cursor));
  const needle = query.trim().toLowerCase();
  let anchor = needle
    ? tokens.findIndex((t) => !t.math && t.text.toLowerCase().includes(needle))
    : 0;
  if (anchor < 0) {
    const position = source.toLowerCase().indexOf(needle);
    let offset = 0;
    anchor = tokens.findIndex((token) => {
      offset += token.text.length;
      return offset > Math.max(0, position);
    });
  }
  anchor = Math.max(0, anchor);
  let start = anchor,
    before = 0;
  const weight = (token) =>
    token.math ? Math.min(80, token.text.length) : token.text.length;
  while (start > 0 && before + weight(tokens[start - 1]) <= 50)
    before += weight(tokens[--start]);
  let end = start,
    size = 0;
  while (end < tokens.length && (size < budget || end <= anchor))
    size += weight(tokens[end++]);
  return {
    tokens: tokens.slice(start, end),
    prefix: start > 0,
    suffix: end < tokens.length,
  };
}

function appendProse(doc, parent, text, query) {
  const needle = query.trim().toLowerCase();
  let cursor = 0;
  while (needle) {
    const match = text.toLowerCase().indexOf(needle, cursor);
    if (match < 0) break;
    parent.append(doc.createTextNode(text.slice(cursor, match)));
    const mark = doc.createElement("mark");
    mark.className = "search-match";
    mark.textContent = text.slice(match, match + needle.length);
    parent.append(mark);
    cursor = match + needle.length;
  }
  parent.append(doc.createTextNode(text.slice(cursor)));
}

const instances = new WeakMap();
const resultSelector =
  ".search-result-text, .search-result-section, .search-result-title";
export function initSearchMath(doc = document, options = {}) {
  if (instances.has(doc)) return instances.get(doc);
  const win = doc.defaultView;
  const indexURL =
    options.indexURL || new URL("../../../search.json", import.meta.url);
  const fetchIndex = options.fetch || win.fetch?.bind(win);
  let indexPromise,
    enginePromise,
    timer,
    disposed = false;
  const pending = new Set();
  const key = (href, base = indexURL) => {
    const url = new URL(href, base);
    // Quarto appends ?q=... to result links; the index has bare page/section
    // URLs. Keep the section hash, which distinguishes entries on one page.
    url.search = "";
    return url.href;
  };
  const index = () =>
    (indexPromise ||= fetchIndex(indexURL)
      .then((r) => {
        if (!r.ok) throw Error("Search index unavailable");
        return r.json();
      })
      .then(
        (entries) => new Map(entries.map((entry) => [key(entry.href), entry])),
      )
      .catch(() => new Map()));
  const engine = () =>
    (enginePromise ||= (async () => {
      if (options.loadMath) return options.loadMath();
      if (!win.MathJax?.typesetPromise) {
        const existing = [...doc.querySelectorAll("script[src]")].find((s) =>
          /mathjax.*\/.*\.js/i.test(s.src),
        );
        await new Promise((resolve, reject) => {
          const script = existing || doc.createElement("script");
          script.addEventListener("load", resolve, { once: true });
          script.addEventListener("error", reject, { once: true });
          if (!existing) {
            script.src =
              "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml-full.js";
            script.async = true;
            doc.head.append(script);
          }
        });
      }
      await win.MathJax?.startup?.promise;
    })().catch(() => {}));

  async function render(node) {
    const entries = await index();
    if (disposed || !node.isConnected) return;
    const link = node.closest(".search-result-link");
    if (!link) return;
    const entry = entries.get(
      key(link.getAttribute("href"), win.location?.href || indexURL),
    );
    const source = node.classList.contains("search-result-text")
      ? entry?.text
      : node.classList.contains("search-result-section")
        ? entry?.section
        : entry?.title;
    if (!source || !/\\[([]/.test(source)) return;
    const query = doc.querySelector(".aa-Input")?.value || "";
    const excerpt = searchExcerpt(source, query);
    // Disconnect only for our own synchronous replacements. MathJax's later
    // mutations are ignored by the observer because they stay inside search-math.
    observer.disconnect();
    node.replaceChildren();
    if (excerpt.prefix) node.append(doc.createTextNode("… "));
    const formulas = [];
    let prose = "";
    const flush = () => {
      appendProse(doc, node, prose, query);
      prose = "";
    };
    for (const token of excerpt.tokens) {
      if (!token.math) prose += token.text;
      else {
        flush();
        const span = doc.createElement("span");
        span.className = "search-math";
        // Keep snippet equations inline, including originally displayed matrices.
        const text = `\\(${token.text.slice(2, -2)}\\)`;
        span.textContent = text;
        node.append(span);
        formulas.push([span, text]);
      }
    }
    flush();
    if (excerpt.suffix) node.append(doc.createTextNode("…"));
    observe();
    if (!formulas.length) return;
    await engine();
    if (disposed || !node.isConnected) return;
    await Promise.all(
      formulas
        .filter(([span]) => span.isConnected)
        .map(([span, text]) => mathText(span, text)),
    );
  }
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const batch = [...pending];
      pending.clear();
      batch.forEach((node) => {
        void render(node).catch(() => {});
      });
    }, 30);
  };
  const collect = (root) => {
    if (root.nodeType !== 1 || root.closest(".search-math")) return;
    const parent = root.closest(resultSelector);
    if (parent) pending.add(parent);
    root.querySelectorAll(resultSelector).forEach((node) => pending.add(node));
  };
  const observer = new win.MutationObserver((records) => {
    for (const record of records) {
      if (
        record.target.parentElement?.closest(".search-math") ||
        record.target.closest?.(".search-math")
      )
        continue;
      const parent =
        record.target.nodeType === 1
          ? record.target.closest(resultSelector)
          : record.target.parentElement?.closest(resultSelector);
      if (parent) pending.add(parent);
      record.addedNodes.forEach(collect);
    }
    if (pending.size) schedule();
  });
  const observe = () => {
    if (!disposed)
      observer.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
  };
  observe();
  collect(doc.body);
  if (pending.size) schedule();
  const cleanup = () => {
    disposed = true;
    observer.disconnect();
    clearTimeout(timer);
    pending.clear();
    instances.delete(doc);
  };
  instances.set(doc, cleanup);
  return cleanup;
}
