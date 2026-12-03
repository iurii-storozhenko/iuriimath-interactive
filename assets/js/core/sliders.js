export function slider(
  parent,
  { label, min = -3, max = 3, step = 0.1, value = 0, onChange },
) {
  const el = document.createElement("label");
  el.className = "control";
  const name = document.createElement("span");
  name.textContent = label;
  const out = document.createElement("output");
  const input = document.createElement("input");
  input.type = "range";
  Object.assign(input, { min, max, step, value });
  input.setAttribute("aria-label", label);
  out.setAttribute("aria-hidden", "true");
  el.append(name, out, input);
  parent.append(el);
  const update = () => {
    out.value = input.value;
    input.setAttribute("aria-valuetext", input.value);
    onChange?.(Number(input.value));
  };
  input.addEventListener("input", update);
  out.value = input.value;
  input.setAttribute("aria-valuetext", input.value);
  return {
    input,
    set(v) {
      input.value = v;
      out.value = input.value;
      input.setAttribute("aria-valuetext", input.value);
    },
    reset() {
      this.set(value);
      update();
    },
  };
}
export function matrixControls(parent, initial, onChange) {
  const A = [...initial];
  const controls = initial.map((value, i) =>
    slider(parent, {
      label: [
        "Entry a (row 1, column 1)",
        "Entry b (row 1, column 2)",
        "Entry c (row 2, column 1)",
        "Entry d (row 2, column 2)",
      ][i],
      value,
      onChange: (v) => {
        A[i] = v;
        onChange([...A]);
      },
    }),
  );
  return {
    set(values) {
      values.forEach((v, i) => {
        A[i] = v;
        controls[i].set(v);
      });
      onChange([...A]);
    },
    reset() {
      this.set(initial);
    },
  };
}
