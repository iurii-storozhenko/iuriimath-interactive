// Use the visible viewport when the on-screen keyboard reduces the search area.
// Scrollable math stays readable at its natural size and is keyboard reachable.
const instances = new WeakMap();
export function initResponsiveLayout(doc = document) {
  if (instances.has(doc)) return instances.get(doc);
  const win = doc.defaultView;
  const viewport = win.visualViewport;
  const viewportHeight = () => {
    if (viewport && viewport.scale === 1)
      doc.documentElement.style.setProperty(
        "--visual-viewport-height",
        `${Math.round(viewport.height)}px`,
      );
    else doc.documentElement.style.removeProperty("--visual-viewport-height");
  };
  viewportHeight();
  viewport?.addEventListener("resize", viewportHeight);
  const originals = new Map();
  const update = (node) => {
    const overflows =
      node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1;
    if (overflows && !originals.has(node)) {
      originals.set(
        node,
        ["tabindex", "role", "aria-label"].map((name) =>
          node.getAttribute(name),
        ),
      );
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "region");
      node.setAttribute(
        "aria-label",
        node.querySelector("caption")?.textContent
          ? `${node.querySelector("caption").textContent}; scroll horizontally`
          : "Mathematical expression or table; scroll horizontally",
      );
      node.dataset.responsiveScroll = "true";
    } else if (!overflows) restore(node);
  };
  const restore = (node) => {
    const values = originals.get(node);
    if (!values) return;
    ["tabindex", "role", "aria-label"].forEach((name, i) => {
      if (values[i] === null) node.removeAttribute(name);
      else node.setAttribute(name, values[i]);
    });
    delete node.dataset.responsiveScroll;
    originals.delete(node);
  };
  const observed = new Set();
  const resize = win.ResizeObserver
    ? new win.ResizeObserver((entries) =>
        entries.forEach(({ target }) => update(target)),
      )
    : null;
  const selector = "main mjx-container, .matrix-table-wrap, .table-scroll";
  const collect = (root) => {
    if (root.nodeType !== 1) return;
    const nodes = [...root.querySelectorAll(selector)];
    if (root.matches(selector)) nodes.push(root);
    for (const node of nodes) {
      if (observed.has(node)) continue;
      observed.add(node);
      resize?.observe(node);
      update(node);
    }
  };
  const mutation = new win.MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach(collect);
    for (const node of observed) {
      if (node.isConnected) continue;
      resize?.unobserve(node);
      observed.delete(node);
      restore(node);
    }
  });
  mutation.observe(doc.body, { childList: true, subtree: true });
  collect(doc.body);
  const refresh = () => observed.forEach(update);
  win.addEventListener("resize", refresh);
  const cleanup = () => {
    mutation.disconnect();
    resize?.disconnect();
    viewport?.removeEventListener("resize", viewportHeight);
    win.removeEventListener("resize", refresh);
    doc.documentElement.style.removeProperty("--visual-viewport-height");
    [...originals.keys()].forEach(restore);
    instances.delete(doc);
  };
  instances.set(doc, cleanup);
  return cleanup;
}
