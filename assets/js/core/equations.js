// One queue per container: MathJax never clears a node another update is typesetting.
const queues = new WeakMap();
let typesetting = Promise.resolve();
function renderMath(element, source, fallback, dataKey, value) {
  let state = queues.get(element);
  if (!state) {
    state = { version: 0, source: null, promise: Promise.resolve() };
    queues.set(element, state);
    element.textContent = fallback;
  }
  if (state.source === source) return state.promise;
  state.source = source;
  const version = ++state.version;
  // Without the optional engine, preserve immediate readable feedback.
  if (!globalThis.window?.MathJax?.typesetPromise)
    element.textContent = fallback;
  state.promise = state.promise
    .catch(() => {})
    .then(async () => {
      if (version !== state.version) return;
      const math = globalThis.window?.MathJax;
      try {
        if (math?.typesetPromise) {
          await math.startup?.promise;
          if (version !== state.version) return;
          const task = typesetting
            .catch(() => {})
            .then(async () => {
              if (version !== state.version) return;
              math.typesetClear([element]);
              element.textContent = source;
              if (source) await math.typesetPromise([element]);
            });
          typesetting = task;
          await task;
        } else element.textContent = fallback;
      } catch {
        if (version === state.version) element.textContent = fallback;
      }
      if (version === state.version) element.dataset[dataKey] = value;
    });
  return state.promise;
}
export function equation(element, latex) {
  return renderMath(element, `\\[${latex}\\]`, latex, "latex", latex);
}
// Trusted authored text may mix prose and inline \\( ... \\) mathematics.
export function mathText(element, text) {
  return renderMath(element, text, text, "mathSource", text);
}
