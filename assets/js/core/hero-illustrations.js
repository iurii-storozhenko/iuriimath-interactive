// All coordinates are derived from these examples, rather than sketched to fit.
export const heroExamples = {
  matrices: {
    A: [
      [1, 2, 3],
      [4, 5, 6],
    ],
    selected: [1, 2],
  },
  operations: {
    A: [
      [1, 2],
      [3, 4],
    ],
    B: [
      [2, 0],
      [1, 2],
    ],
  },
  determinants: {
    A: [
      [2, 1],
      [0, 1],
    ],
  },
  inverse: {
    A: [
      [2, 0],
      [0, 1],
    ],
    inverse: [
      [0.5, 0],
      [0, 1],
    ],
    x: [1, 1],
  },
  eigenvalues: {
    A: [
      [2, 1],
      [1, 2],
    ],
    v: [1, 1],
    lambda: 3,
  },
  diagonalization: {
    A: [
      [2, 1],
      [1, 2],
    ],
    P: [
      [1, 1],
      [1, -1],
    ],
    D: [
      [3, 0],
      [0, 1],
    ],
  },
};
const primary = "var(--accent-primary)",
  secondary = "var(--accent-secondary)",
  ink = "var(--text-primary)",
  muted = "var(--text-secondary)";
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const text = (x, y, value, size = 18, color = ink, anchor = "middle") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${escape(value)}</text>`;
const rect = (x, y, width, height, color, opacity = 0.1) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="6" fill="${color}" fill-opacity="${opacity}"/>`;
function arrow(from, to, color = primary, width = 3, dashed = false) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    length = Math.hypot(dx, dy),
    ux = dx / length,
    uy = dy / length;
  const back = [to[0] - 8 * ux, to[1] - 8 * uy];
  return `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"><path d="M${from}L${to}"${dashed ? ' stroke-dasharray="5 5"' : ""}/><path d="M${back[0] - 4 * uy},${back[1] + 4 * ux}L${to}L${back[0] + 4 * uy},${back[1] - 4 * ux}"/></g>`;
}
function vector(origin, v, unit, color, dashed = false) {
  const tip = [origin[0] + v[0] * unit, origin[1] - v[1] * unit];
  return `<g data-vector="${v.join(",")}" data-origin="${origin}" data-tip="${tip}">${arrow(origin, tip, color, 3, dashed)}</g>`;
}
function matrix(A, cx, top, { cell = 34, label = "", size = 22 } = {}) {
  const width = A[0].length * cell,
    height = A.length * cell,
    left = cx - width / 2;
  return `<g data-matrix-values="${A.flat().join(",")}">${label ? text(cx, top - 18, label, 18) : ""}<path d="M${left - 5},${top}H${left - 12}V${top + height}H${left - 5}M${left + width + 5},${top}H${left + width + 12}V${top + height}H${left + width + 5}" fill="none" stroke="${ink}" stroke-width="1.8"/>${A.map((row, i) => row.map((value, j) => text(left + (j + 0.5) * cell, top + (i + 0.5) * cell + size * 0.35, value, size)).join("")).join("")}</g>`;
}
function axes(origin, unit, extent = 2) {
  const [horizontal, vertical] = Array.isArray(extent)
    ? extent
    : [extent, extent];
  return `<g opacity=".65">${arrow([origin[0] - unit * 0.6, origin[1]], [origin[0] + unit * horizontal, origin[1]], muted, 1.2)}${arrow([origin[0], origin[1] + unit * 0.6], [origin[0], origin[1] - unit * vertical], muted, 1.2)}</g>`;
}
const multiply = (A, v) =>
  A.map((row) => row.reduce((sum, value, i) => sum + value * v[i], 0));
const polygon = (points, color, dashed = false) =>
  `<polygon points="${points.map((p) => p.join(",")).join(" ")}" fill="${dashed ? "none" : color}" fill-opacity=".1" stroke="${color}" stroke-width="2"${dashed ? ' stroke-dasharray="5 4"' : ""}/>`;
const heading = (label) => text(200, 32, label, 19);

function matrices() {
  const {
    A,
    selected: [row, col],
  } = heroExamples.matrices;
  return (
    heading("Read a matrix by row and column") +
    text(200, 76, "3 columns", 17, muted) +
    rect(102, 164, 198, 50, primary) +
    rect(231, 108, 50, 106, secondary) +
    matrix(A, 200, 108, { cell: 56, size: 26 }) +
    `<rect x="231" y="164" width="50" height="50" rx="6" fill="none" stroke="${primary}" stroke-width="2"/>` +
    text(62, 198, "Row 2", 16, muted) +
    text(200, 264, `a₂₃ = ${A[row][col]}`, 24, primary) +
    text(200, 295, "2 rows × 3 columns", 17, muted)
  );
}
function operations() {
  const { A, B } = heroExamples.operations;
  const C = A.map((row) =>
    B[0].map((_, j) => row.reduce((sum, value, k) => sum + value * B[k][j], 0)),
  );
  return (
    heading("One row · one column · one entry") +
    rect(42, 112, 68, 34, primary) +
    rect(164, 112, 32, 80, secondary) +
    rect(288, 112, 32, 34, primary) +
    matrix(A, 76, 110, { cell: 40, label: "A" }) +
    text(138, 159, "×", 24, muted) +
    matrix(B, 200, 110, { cell: 40, label: "B" }) +
    text(262, 159, "=", 24, muted) +
    matrix(C, 324, 110, { cell: 40, label: "AB" }) +
    text(
      200,
      251,
      `${A[0][0]} × ${B[0][0]} + ${A[0][1]} × ${B[1][0]} = ${C[0][0]}`,
      23,
      primary,
    ) +
    text(200, 287, "Row 1 of A meets column 1 of B", 17, muted)
  );
}
function determinants() {
  const { A } = heroExamples.determinants;
  const square = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    unit = 50;
  const place = (v, x) => [x + v[0] * unit, 210 - v[1] * unit];
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  return (
    heading("Area changes by the determinant") +
    text(85, 133, "Area 1", 19, secondary) +
    text(285, 133, `Area ${det}`, 19, primary) +
    polygon(
      square.map((v) => place(v, 60)),
      secondary,
      true,
    ) +
    arrow([138, 184], [183, 184], muted, 2) +
    polygon(
      square.map((v) => place(multiply(A, v), 210)),
      primary,
    ) +
    matrix(A, 132, 251, { cell: 25, size: 18, label: "" }) +
    text(78, 282, "A =", 18) +
    text(282, 282, `det(A) = ${det}`, 21, primary)
  );
}
function inverse() {
  const { A, inverse, x } = heroExamples.inverse;
  const image = multiply(A, x),
    recovered = multiply(inverse, image);
  const vectors = [x, image, recovered],
    colors = [secondary, primary, "var(--success)"];
  return (
    heading("Transform, then recover the input") +
    vectors
      .map((v, i) => {
        const origin = [28 + i * 132, 205];
        return (
          text(origin[0] + 34, 83, ["x", "Ax", "A⁻¹Ax"][i], 22, colors[i]) +
          axes(origin, 28, 2.7) +
          vector(origin, v, 28, colors[i]) +
          text(origin[0] + 34, 244, `(${v.join(", ")})`, 19, colors[i])
        );
      })
      .join("") +
    arrow([113, 119], [143, 119], muted, 1.8) +
    text(128, 106, "A", 17, muted) +
    arrow([245, 119], [275, 119], muted, 1.8) +
    text(260, 106, "A⁻¹", 17, muted) +
    text(200, 284, "A = diag(2, 1)", 18) +
    text(200, 308, "A⁻¹ = diag(½, 1)", 17, muted)
  );
}
function eigenvalues() {
  const { A, v, lambda } = heroExamples.eigenvalues;
  const origin = [70, 232],
    unit = 48,
    image = multiply(A, v);
  return (
    heading("An eigenvector stays on its line") +
    axes(origin, unit, [5.8, 3.8]) +
    vector(origin, image, unit, primary) +
    vector(origin, v, unit, secondary, true) +
    text(231, 84, `Av = (${image.join(", ")})`, 18, primary, "start") +
    text(137, 193, `v = (${v.join(", ")})`, 18, secondary, "start") +
    text(359, 255, "x", 17, muted) +
    text(48, 56, "y", 17, muted) +
    matrix(A, 130, 257, { cell: 24, size: 18 }) +
    text(77, 286, "A =", 18) +
    text(286, 286, `Av = ${lambda}v`, 23, primary)
  );
}
function diagonalization() {
  const { A, P, D } = heroExamples.diagonalization,
    origin = [190, 150],
    unit = 60;
  const v1 = [P[0][0], P[1][0]],
    v2 = [P[0][1], P[1][1]];
  return (
    heading("Use eigenvectors as coordinates") +
    axes(origin, unit, [2.1, 1.5]) +
    vector(origin, v1, unit, primary) +
    vector(origin, v2, unit, secondary) +
    text(255, 71, `v₁ = (${v1.join(", ")})`, 18, primary) +
    text(284, 115, `× ${D[0][0]}`, 20, primary) +
    text(255, 234, `v₂ = (${v2.join(", ")})`, 18, secondary) +
    text(284, 192, `× ${D[1][1]}`, 20, secondary) +
    matrix(A, 128, 260, { cell: 24, size: 18 }) +
    text(76, 288, "A =", 18) +
    matrix(D, 300, 260, { cell: 24, size: 18 }) +
    text(248, 288, "D =", 18)
  );
}
function projections() {
  // Same scale on both axes: v=(2,0), p=(1,1), residual=(1,-1).
  const origin = [100, 220], unit = 70;
  return heading("Find the closest point on a line") +
    axes(origin, unit, [3.2, 2.1]) +
    `<path d="M65,255L233,87" fill="none" stroke="${muted}" stroke-width="2"/>` +
    vector(origin, [2, 0], unit, secondary) +
    vector(origin, [1, 1], unit, primary) +
    `<path d="M240,220L170,150" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="5 5"/>` +
    text(275, 245, "v = (2, 0)", 17, secondary) +
    text(205, 125, "p = (1, 1)", 17, primary) +
    text(200, 290, "v − p is perpendicular to the line", 17, muted);
}
function leastSquares() {
  const origin = [200, 220], unit = 65;
  const pos = (x,y) => [origin[0] + x*unit, origin[1] - y*unit];
  const readings = [1,0,2];
  return heading("Fit a line to three measurements") +
    axes(origin, unit, [2.2, 2.4]) +
    `<path d="M${pos(-1.8,.1)}L${pos(1.8,1.9)}" fill="none" stroke="${primary}" stroke-width="3"/>` +
    [-1,0,1].map((x,i) => {
      const observed = pos(x,readings[i]), fitted = pos(x,.5*x+1);
      return `<g data-sample="${x},${readings[i]}" data-prediction="${.5*x+1}"><path d="M${observed}L${fitted}" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${observed[0]}" cy="${observed[1]}" r="5" fill="${primary}"/></g>`;
    }).join("") +
    text(200, 268, "Best fit: y = x/2 + 1", 20, primary) +
    text(200, 296, "Dashed segments show vertical errors", 16, muted);
}
function gramSchmidt() {
  const origin = [160, 170], unit = 55;
  return heading("Remove overlap, then normalize") +
    axes(origin, unit, [2.8, 1.8]) +
    vector(origin, [2,0], unit, primary) +
    vector(origin, [1,1], unit, secondary) +
    vector(origin, [1,-1], unit, secondary) +
    text(295, 163, "b", 18, primary) +
    text(225, 106, "p", 18, secondary) +
    text(225, 242, "w", 18, secondary) +
    text(200, 285, "(2, 0) = (1, 1) + (1, −1)", 19, ink);
}
export const heroIllustrations = {
  "gram-schmidt": {
    caption: "For a = (1, 1) and b = (2, 0), the projection is (1, 1) and the perpendicular remainder is (1, −1).",
    draw: gramSchmidt,
  },
  "least-squares": {
    caption: "For readings (1, 0, 2) at x = −1, 0, 1, the best-fit line is y = x/2 + 1; its squared-error sum is 3/2.",
    draw: leastSquares,
  },
  projections: {
    caption: "The closest point to (2, 0) on the line y = x is (1, 1); the error is perpendicular to the line.",
    draw: projections,
  },
  matrices: {
    caption: "A 2 × 3 matrix: the highlighted entry in row 2, column 3 is 6.",
    draw: matrices,
  },
  "matrix-operations": {
    caption:
      "Multiply row 1 of A by column 1 of B to get the top-left entry of AB.",
    draw: operations,
  },
  determinants: {
    caption:
      "This transformation doubles area: det(A) = 2, with orientation preserved.",
    draw: determinants,
  },
  "inverse-matrices": {
    caption:
      "A doubles the first coordinate. Its inverse recovers the original vector.",
    draw: inverse,
  },
  eigenvalues: {
    caption: "For v = (1, 1), Av = (3, 3) = 3v: the direction stays the same.",
    draw: eigenvalues,
  },
  diagonalization: {
    caption:
      "In the eigenvector basis, A becomes D: one direction scales by 3, the other by 1.",
    draw: diagonalization,
  },
};
export function renderHeroIllustration(id) {
  const illustration = heroIllustrations[id];
  if (!illustration) throw new RangeError(`Unknown hero lesson: ${id}`);
  return `<title id="hero-graph-title">${escape(illustration.caption)}</title><g font-family="system-ui, sans-serif">${illustration.draw()}</g>`;
}
