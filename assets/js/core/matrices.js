// General rectangular matrices use arrays of rows. The older 2×2 solver uses flat arrays.
export function shape(A) {
  if (!Array.isArray(A) || !A.length || !Array.isArray(A[0]) || !A[0].length)
    throw new TypeError("A matrix needs at least one row and one column.");
  const cols = A[0].length;
  if (
    !A.every(
      (row) =>
        Array.isArray(row) && row.length === cols && row.every(Number.isFinite),
    )
  )
    throw new TypeError(
      "Matrix rows must have equal length and finite entries.",
    );
  return [A.length, cols];
}
export function add(A, B, sign = 1) {
  const [m, n] = shape(A),
    [p, q] = shape(B);
  if (m !== p || n !== q)
    throw new RangeError(
      "Addition and subtraction require equal matrix dimensions.",
    );
  return A.map((row, i) => row.map((x, j) => x + sign * B[i][j]));
}
export function scale(A, k) {
  shape(A);
  if (!Number.isFinite(k)) throw new TypeError("The scalar must be finite.");
  return A.map((row) => row.map((x) => k * x));
}
export function transpose(A) {
  const [m, n] = shape(A);
  return Array.from({ length: n }, (_, j) =>
    Array.from({ length: m }, (_, i) => A[i][j]),
  );
}
export function product(A, B) {
  const [m, k] = shape(A),
    [p, n] = shape(B);
  if (k !== p)
    throw new RangeError("The columns of A must equal the rows of B.");
  return Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      A[i].reduce((sum, x, r) => sum + x * B[r][j], 0),
    ),
  );
}
