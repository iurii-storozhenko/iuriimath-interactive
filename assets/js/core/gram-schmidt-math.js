// Two real plane vectors, with a relative guard against unstable normalization.
export function orthonormalize(a, b) {
  for (const v of [a, b])
    if (!Array.isArray(v) || v.length !== 2 || !v.every(x => typeof x === 'number' && Number.isFinite(x)))
      throw new TypeError('Use two finite, two-dimensional vectors.');
  const r11 = Math.hypot(...a);
  if (!Number.isFinite(r11)) throw new RangeError('The first vector length is outside the supported range.');
  if (r11 === 0) throw new RangeError('The first vector must be nonzero.');
  const q1 = a.map(x => x / r11);
  const n = [-q1[1], q1[0]];
  const r12 = q1[0] * b[0] + q1[1] * b[1];
  const signed = n[0] * b[0] + n[1] * b[1];
  const projection = q1.map(x => x * r12);
  const residual = n.map(x => x * signed);
  const r22 = Math.abs(signed), lengthB = Math.hypot(...b);
  if (![r12, r22, lengthB, ...projection, ...residual].every(Number.isFinite))
    throw new RangeError('The result is outside the supported numerical range.');
  const dependent = r22 <= 1e-12 * lengthB;
  return { q1, q2: dependent ? null : n.map(x => x * Math.sign(signed)), projection, residual, r11, r12, r22, dependent };
}
