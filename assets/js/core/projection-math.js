// Coordinates are finite, dimensionless real numbers. Normalize the direction
// before taking dot products to avoid squaring very large or tiny components.
export function projectOntoLine(v, u) {
  if (![v, u].every(a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite)))
    throw new TypeError("Enter two finite coordinates for each vector.");
  const scale = Math.max(...u.map(Math.abs));
  if (scale === 0) throw new RangeError("A zero direction does not define a line.");
  const scaled = u.map(x => x / scale);
  const norm = Math.hypot(...scaled);
  const q = scaled.map(x => x / norm);
  const coefficient = v[0] * q[0] + v[1] * q[1];
  const point = q.map(x => coefficient * x);
  const residual = v.map((x, i) => x - point[i]);
  const distance = Math.hypot(...residual);
  if (![...point, ...residual, distance].every(Number.isFinite))
    throw new RangeError("The result exceeds the supported numerical range.");
  return { point, residual, distance, unit: q,
    matrix: [q[0] ** 2, q[0] * q[1], q[0] * q[1], q[1] ** 2] };
}
