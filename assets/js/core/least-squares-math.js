// Fit y = m*x + b at the fixed, distinct sample positions x = -1, 0, 1.
// Keeping the design explicit makes its full rank and numerical domain clear.
export function fitThreeSamples(y) {
  if (!Array.isArray(y) || y.length !== 3 || !y.every(Number.isFinite))
    throw new TypeError("Enter three finite measurements at x = −1, 0, 1.");
  const slope = y[2] / 2 - y[0] / 2;
  const intercept = y[0] / 3 + y[1] / 3 + y[2] / 3;
  const fitted = [-slope + intercept, intercept, slope + intercept];
  const residuals = y.map((value, i) => value - fitted[i]);
  const sse = residuals.reduce((sum, value) => sum + value * value, 0);
  if (![slope, intercept, ...fitted, ...residuals, sse].every(Number.isFinite))
    throw new RangeError("The calculation exceeds the supported numerical range.");
  return { slope, intercept, fitted, residuals, sse };
}
