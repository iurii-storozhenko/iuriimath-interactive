import { experimentGuide } from "../core/experiment-guides.js";
import {
  multiply,
  determinant,
  eigen,
  stability,
  flow,
  fmt,
  complexText,
} from "../core/math-utils.js";
import { slider, matrixControls } from "../core/sliders.js";
import { graph } from "../core/plot-utils.js";
import { exercise } from "../core/exercises.js";
import { equation } from "../core/equations.js";
const presets = {
  Identity: [1, 0, 0, 1],
  Stretch: [2, 0, 0, 1],
  Rotation: [0, -1, 1, 0],
  Reflection: [1, 0, 0, -1],
  Shear: [1, 1, 0, 1],
  "Singular matrix": [1, 1, 1, 1],
};
function lab(id, title, instructions, initial, draw, extra) {
  const root = document.getElementById(id);
  if (!root) return;
  root.className = "experiment";
  root.innerHTML = `<div class="experiment-header"><p class="eyebrow">Interactive experiment</p><h3>${title}</h3><p>${instructions}</p></div><div class="lab-grid"><div class="parameters"><div class="parameter-heading"><span>Matrix A</span><div class="matrix" aria-label="Current matrix"></div></div></div><div><div class="plot"></div><p class="legend"></p></div></div><div class="lab-results"><div class="results" aria-live="polite"></div><div class="dynamic-equation"></div></div>`;
  experimentGuide(root, id);
  const params = root.querySelector(".parameters"),
    out = root.querySelector(".results"),
    g = graph(
      root.querySelector(".plot"),
      id === "spectrum" ? "Complex eigenvalue plane" : title,
    );
  let A = [...initial];
  const state = { theta: 35, x: 1, y: 0.6, time: 3, reveal: false };
  const update = () => {
    root.querySelector(".matrix").replaceChildren(
      ...A.map((x) => {
        const s = document.createElement("span");
        s.textContent = fmt(x);
        return s;
      }),
    );
    root
      .querySelectorAll(".presets button")
      .forEach((button) => button.setAttribute("aria-pressed", "false"));
    draw({ A, state, g, out, root });
    g.describe(out.textContent);
  };
  const controls = matrixControls(params, initial, (v) => {
    A = v;
    update();
  });
  if (extra) extra({ params, state, update, root });
  const buttons = document.createElement("div");
  buttons.className = "presets";
  buttons.setAttribute("aria-label", "Matrix presets");
  params.append(buttons);
  for (const [name, values] of Object.entries(presets)) {
    const b = document.createElement("button");
    b.textContent = name;
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      controls.set(values);
      b.setAttribute("aria-pressed", "true");
    };
    buttons.append(b);
  }
  const reset = document.createElement("button");
  reset.textContent = "Reset experiment";
  reset.type = "button";
  reset.onclick = () => {
    state.theta = 35;
    state.x = 1;
    state.y = 0.6;
    state.time = 3;
    state.reveal = false;
    root.querySelectorAll("[data-extra]").forEach((el) => {
      el.value = el.dataset.default;
      el.setAttribute("aria-valuetext", el.value);
      el.parentElement.querySelector("output").value = el.value;
    });
    controls.reset();
  };
  buttons.append(reset);
  update();
}
function extraSlider(params, state, update, key, label, min, max, step) {
  const c = slider(params, {
    label,
    min,
    max,
    step,
    value: state[key],
    onChange: (v) => {
      state[key] = v;
      update();
    },
  });
  c.input.dataset.extra = key;
  c.input.dataset.default = state[key];
}
lab(
  "transform",
  "Transform the plane",
  "Predict what will happen to area before changing a coefficient.",
  [2, 0, 0, 1],
  ({ A, g, out, root }) => {
    const corners = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ].map((v) => multiply(A, v));
    g.clear(Math.max(2.5, ...corners.flat().map(Math.abs)) * 1.2);
    const square = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    g.path(square, "original", true);
    g.path(
      square.map((v) => multiply(A, v)),
      "transformed",
      true,
    );
    for (const v of [
      [1, 0],
      [0, 1],
    ]) {
      g.vector(v, "input-vector");
      g.vector(multiply(A, v), "vector");
    }
    const det = determinant(A);
    out.textContent = `det(A) = ${fmt(det)}. ${Math.abs(det) < 1e-12 ? "Area collapses to a line or point." : `Areas scale by ${fmt(Math.abs(det))}; orientation is ${det < 0 ? "reversed" : "preserved"}.`}`;
    root.querySelector(".legend").textContent =
      "Cyan / dashed: original square and basis. Blue: transformed square and basis.";
  },
);
lab(
  "directions",
  "Find an invariant direction",
  "Rotate the cyan vector. When does its blue image lie on the same line?",
  [2, 0, 0, 1],
  ({ A, state, g, out, root }) => {
    const theta = (state.theta * Math.PI) / 180,
      v = [Math.cos(theta), Math.sin(theta)],
      w = multiply(A, v),
      cross = v[0] * w[1] - v[1] * w[0],
      e = eigen(A),
      aligned = Math.abs(cross) <= 1e-8 * Math.max(1, Math.hypot(...w));
    const range = Math.max(1.5, ...w.map(Math.abs)) * 1.35;
    g.clear(range);
    g.vector(v, "input-vector");
    g.vector(w, aligned ? "eigenline" : "vector");
    if (Math.hypot(...w) < 1e-12) {
      g.point([0, 0]);
      g.text([range * 0.08, range * 0.1], "Av = 0");
    }
    let message = "";
    if (state.reveal) {
      for (const d of e.directions)
        g.line(
          d.map((x) => -range * x),
          d.map((x) => range * x),
          "eigenline",
        );
      message =
        e.kind === "complex"
          ? " No real eigendirections exist: no nonzero real vector stays on its own line under this transformation."
          : e.kind === "scalar"
            ? " Every nonzero vector is an eigenvector. The two lines shown form a basis."
            : e.kind === "defective"
              ? " One independent eigendirection (a defective matrix)."
              : " Two independent eigendirections.";
    }
    out.textContent = `θ = ${state.theta}°. Av = (${w.map(fmt).join(", ")}). det[v, Av] = ${fmt(cross)}. ${aligned ? "Eigenvector alignment detected (tolerance 10⁻⁸; a zero image is allowed)." : "Not aligned."}${message}`;
    root.querySelector(".legend").textContent =
      "Cyan: v. Blue: Av. Green: detected or revealed eigendirection.";
  },
  ({ params, state, update }) => {
    extraSlider(
      params,
      state,
      update,
      "theta",
      "Vector angle θ (degrees)",
      0,
      360,
      1,
    );
    const b = document.createElement("button");
    b.textContent = "Reveal Eigenvectors";
    b.onclick = () => {
      state.reveal = true;
      update();
    };
    params.append(b);
  },
);
let equationTimer;
lab(
  "spectrum",
  "Watch the spectrum",
  "Move from a stretch to a rotation and watch the roots leave the real axis.",
  [2, 0, 0, 1],
  ({ A, g, out, root }) => {
    const e = eigen(A),
      r =
        Math.max(
          2,
          ...e.values.map((z) => Math.max(Math.abs(z.re), Math.abs(z.im))),
        ) * 1.3;
    g.clear(r);
    e.values.forEach((z, i) => {
      g.point([z.re, z.im]);
      g.text(
        [z.re + (z.re >= 0 ? -1 : 1) * r * 0.05, z.im + (i ? -0.13 : 0.13) * r],
        `λ${i + 1}`,
        z.re >= 0 ? "end" : "start",
      );
    });
    out.textContent = `Trace = ${fmt(e.trace)}; determinant = ${fmt(e.det)}; D = ${fmt(e.discriminant)}. λ₁ = ${complexText(e.values[0])}; λ₂ = ${complexText(e.values[1])}. ${e.kind === "complex" ? "Complex-conjugate roots." : e.kind === "distinct" ? "Two distinct real roots." : "Repeated real root."}`;
    clearTimeout(equationTimer);
    equationTimer = setTimeout(
      () =>
        equation(
          root.querySelector(".dynamic-equation"),
          `p(\\lambda)=\\lambda^2-(${fmt(e.trace)})\\lambda+(${fmt(e.det)})`,
        ),
      120,
    );
  },
);
lab(
  "stability",
  "Explore a phase portrait",
  "Compare the field with trajectories. All trajectories start at t = 0.",
  [-1, -1, 1, -1],
  ({ A, state, g, out, root }) => {
    g.clear(4);
    for (let x = -3; x <= 3; x++)
      for (let y = -3; y <= 3; y++) {
        const v = multiply(A, [x, y]),
          n = Math.hypot(...v);
        if (n) {
          const tip = [x + (0.32 * v[0]) / n, y + (0.32 * v[1]) / n];
          g.line([x, y], tip, "field");
          const u = v.map((z) => z / n);
          g.path(
            [
              [
                tip[0] - 0.1 * u[0] + 0.06 * u[1],
                tip[1] - 0.1 * u[1] - 0.06 * u[0],
              ],
              tip,
              [
                tip[0] - 0.1 * u[0] - 0.06 * u[1],
                tip[1] - 0.1 * u[1] + 0.06 * u[0],
              ],
            ],
            "field",
          );
        }
      }
    for (const seed of [
      [state.x, state.y],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const points = [];
      for (let i = 0; i <= 300; i++) {
        const p = flow(A, seed, (state.time * i) / 300);
        if (!p.every(Number.isFinite) || Math.max(...p.map(Math.abs)) > 4)
          break;
        points.push(p);
      }
      if (points.length) g.path(points, "trajectory");
    }
    g.point([state.x, state.y]);
    const e = eigen(A);
    out.textContent = `${stability(A)} Eigenvalues: ${e.values.map(complexText).join("; ")}. Forward time: ${state.time}. Curves are clipped at the viewing window.`;
    root.querySelector(".legend").textContent =
      "Gray arrows: normalized vector field (direction only). Blue curves: exact trajectories. Dot: adjustable initial condition.";
  },
  ({ params, state, update }) => {
    extraSlider(params, state, update, "x", "Initial x", -3, 3, 0.1);
    extraSlider(params, state, update, "y", "Initial y", -3, 3, 0.1);
    extraSlider(params, state, update, "time", "Simulation time", 0.2, 10, 0.2);
  },
);
const parent = document.getElementById("exercises"),
  near = (a, b) => Math.abs(a - b) <= 1e-6;
const result = (ok, yes, no) => (ok ? `Correct. ${yes}` : `Try again. ${no}`);
if (parent) {
  exercise(parent, {
    question: String.raw`1. Calculate the eigenvalues of \(A=\operatorname{diag}(2,3)\)`,
    fields: [{ label: "First eigenvalue" }, { label: "Second eigenvalue" }],
    check: ([a, b]) =>
      result(
        (near(a, 2) && near(b, 3)) || (near(a, 3) && near(b, 2)),
        "The coordinate axes are eigendirections.",
        "For diag(2,3), solve (2 − λ)(3 − λ) = 0.",
      ),
    hint: "The eigenvalues of a diagonal matrix are its diagonal entries.",
    solution: String.raw`For \(A=\operatorname{diag}(2,3)\), the eigenvalues are \(2\) and \(3\), with eigenvectors \((1,0)^T\) and \((0,1)^T\).`,
  });
  exercise(parent, {
    question: String.raw`2. Test \(\mathbf v=(1,1)^T\) for \(A=\begin{bmatrix}2&1\\1&2\end{bmatrix}\)`,
    fields: [
      {
        label: String.raw`Is \(\mathbf v\) an eigenvector?`,
        options: ["Yes", "No"],
      },
      {
        label: String.raw`Scalar \(\lambda\) such that \(A\mathbf v=\lambda\mathbf v\)`,
      },
    ],
    check: ([v, l]) =>
      result(
        v === "Yes" && near(l, 3),
        String.raw`\(A\mathbf v=(3,3)^T=3\mathbf v\).`,
        "Multiply the matrix by (1,1), then compare both coordinates.",
      ),
    hint: "Both output coordinates are 2 + 1.",
    solution: String.raw`Yes. \(A\mathbf v=(3,3)^T=3(1,1)^T\), so \(\lambda=3\).`,
  });
  exercise(parent, {
    question: String.raw`3. A quarter-turn: \(A=\begin{bmatrix}0&-1\\1&0\end{bmatrix}\)`,
    fields: [
      { label: "Real part of either root" },
      { label: "Positive imaginary part" },
      {
        label: "Why complex?",
        options: ["No real direction is preserved", "The determinant is zero"],
      },
    ],
    check: ([r, i, why]) =>
      result(
        near(r, 0) && near(i, 1) && why === "No real direction is preserved",
        String.raw`\(\lambda^2+1=0\) gives \(\lambda=\pm i\).`,
        "A quarter-turn preserves no real line through the origin.",
      ),
    hint: String.raw`The characteristic polynomial is \(\lambda^2+1\).`,
    solution: String.raw`The roots are \(+i\) and \(-i\). A \(90^\circ\) rotation cannot map a nonzero real vector onto its own line.`,
  });
  exercise(parent, {
    question: "4. Construct a saddle matrix",
    fields: [
      ...["a", "b", "c", "d"].map((label) => ({ label })),
      {
        label: "Stability",
        options: ["Saddle (unstable)", "Asymptotically stable"],
      },
    ],
    check: (v) => {
      const roots = eigen(v.slice(0, 4)).values;
      return result(
        roots.some((z) => z.re > 0) &&
          roots.some((z) => z.re < 0) &&
          v[4] === "Saddle (unstable)",
        "A negative determinant gives two real roots of opposite signs.",
        "Check that the two real eigenvalues have opposite signs. Try diag(1,−1): one direction grows and the other decays.",
      );
    },
    hint: "For a diagonal matrix choose diagonal entries of opposite signs.",
    solution: String.raw`One example is \(\begin{bmatrix}1&0\\0&-1\end{bmatrix}\). Eigenvalues 1 and −1 give a saddle, which is unstable.`,
  });
  exercise(parent, {
    question: String.raw`5. Repeated roots: \(A=\begin{bmatrix}1&1\\0&1\end{bmatrix}\)`,
    fields: [
      { label: "Repeated eigenvalue" },
      { label: "Eigenspace dimension", options: ["One", "Two"] },
    ],
    check: ([l, n]) =>
      result(
        near(l, 1) && n === "One",
        "(A − I)v = 0 requires the second coordinate to vanish.",
        "A repeated eigenvalue does not guarantee two independent eigenvectors.",
      ),
    hint: "Subtract I and solve y = 0.",
    solution: String.raw`The root is \(\lambda=1\) twice, but the eigenspace is \(\operatorname{span}\{(1,0)^T\}\), of dimension one. Compare with \(I\), whose eigenspace is all of \(\mathbb R^2\).`,
  });
}
