// Real 2×2 matrices are row-major [a,b,c,d]. Normalize before solving.
export const multiply = ([a, b, c, d], [x, y]) => [
  a * x + b * y,
  c * x + d * y,
];
export const determinant = ([a, b, c, d]) => a * d - b * c;
export function eigen(A) {
  if (A.length !== 4 || !A.every(Number.isFinite))
    throw new TypeError("Four finite coefficients required");
  const scale = Math.max(...A.map(Math.abs));
  if (!scale)
    return {
      values: [
        { re: 0, im: 0 },
        { re: 0, im: 0 },
      ],
      directions: [
        [1, 0],
        [0, 1],
      ],
      kind: "scalar",
      trace: 0,
      det: 0,
      discriminant: 0,
    };
  const [a, b, c, d] = A.map((x) => x / scale),
    t = a + d,
    det = a * d - b * c;
  let D = (a - d) ** 2 + 4 * b * c;
  const tol = 32 * Number.EPSILON * ((a - d) ** 2 + 4 * Math.abs(b * c));
  if (Math.abs(D) <= tol) D = 0;
  let roots;
  if (D < 0)
    roots = [
      { re: t / 2, im: Math.sqrt(-D) / 2 },
      { re: t / 2, im: -Math.sqrt(-D) / 2 },
    ];
  else {
    const q = (t + (t < 0 ? -1 : 1) * Math.sqrt(D)) / 2;
    roots = (D === 0 ? [t / 2, t / 2] : q === 0 ? [0, 0] : [q, det / q]).map(
      (re) => ({ re, im: 0 }),
    );
  }
  const scalar = b === 0 && c === 0 && a === d;
  const directions =
    D < 0
      ? []
      : scalar
        ? [
            [1, 0],
            [0, 1],
          ]
        : roots.slice(0, D === 0 ? 1 : 2).map(({ re: l }) => {
            const u = [b, l - a],
              v = [l - d, c];
            const w = Math.hypot(...u) >= Math.hypot(...v) ? u : v;
            const n = Math.hypot(...w);
            return w.map((x) => x / n);
          });
  return {
    values: roots.map((z) => ({ re: z.re * scale, im: z.im * scale })),
    directions,
    kind:
      D < 0
        ? "complex"
        : scalar
          ? "scalar"
          : D === 0
            ? "defective"
            : "distinct",
    trace: t * scale,
    det: det * scale * scale,
    discriminant: D * scale * scale,
  };
}
export function stability(A) {
  const e = eigen(A),
    s = Math.max(...A.map(Math.abs));
  if (!s)
    return "Every point is an equilibrium (stable, not asymptotically stable).";
  const r = e.values.map((z) => z.re / s),
    complex = e.kind === "complex";
  if (r.some((x) => x < 0) && r.some((x) => x > 0)) return "Saddle — unstable.";
  if (complex) {
    if (r[0] === 0) return "Center — stable, not asymptotically stable.";
    return r[0] < 0
      ? "Stable spiral — asymptotically stable."
      : "Unstable spiral.";
  }
  if (r.every((x) => x < 0)) return "Stable node — asymptotically stable.";
  if (r.some((x) => x > 0))
    return r.every((x) => x > 0)
      ? "Unstable node."
      : "Degenerate equilibrium — unstable (positive eigenvalue).";
  if (r.every((x) => x === 0) && e.kind === "defective")
    return "Nilpotent shear — unstable; linear growth despite zero eigenvalues.";
  return "Equilibrium line — stable, not asymptotically stable.";
}
// Exact 2×2 matrix exponential acting on x, avoiding time-stepping instability.
export function flow(A, x, t) {
  const [a, b, c, d] = A,
    h = (a + d) / 2,
    k = ((a - d) / 2) ** 2 + b * c;
  let C, S;
  if (Math.abs(k) * t * t < 1e-10) {
    C = 1 + (k * t * t) / 2;
    S = t + (k * t * t * t) / 6;
  } else if (k > 0) {
    const q = Math.sqrt(k);
    C = Math.cosh(q * t);
    S = Math.sinh(q * t) / q;
  } else {
    const q = Math.sqrt(-k);
    C = Math.cos(q * t);
    S = Math.sin(q * t) / q;
  }
  const f = Math.exp(h * t);
  return [
    f * (C * x[0] + S * ((a - h) * x[0] + b * x[1])),
    f * (C * x[1] + S * (c * x[0] + (d - h) * x[1])),
  ];
}
export function fmt(x) {
  if (Object.is(x, -0) || x === 0) return "0";
  return Math.abs(x) < 0.0001 || Math.abs(x) >= 10000
    ? x.toExponential(3)
    : Number(x.toPrecision(5)).toString();
}
export const complexText = (z) =>
  z.im === 0
    ? fmt(z.re)
    : `${fmt(z.re)} ${z.im < 0 ? "−" : "+"} ${fmt(Math.abs(z.im))}i`;
