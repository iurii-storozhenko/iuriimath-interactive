import test from "node:test";
import assert from "node:assert/strict";
import {
  shape,
  add,
  scale,
  transpose,
  product,
} from "../assets/js/core/matrices.js";
const A = [
    [1, 2],
    [3, 4],
  ],
  B = [
    [5, 6],
    [7, 8],
  ];
test("dimensions distinguish rows and columns; invalid arrays are rejected", () => {
  assert.deepEqual(
    shape([
      [1, 2, 3],
      [4, 5, 6],
    ]),
    [2, 3],
  );
  assert.deepEqual(shape([[1], [2], [3]]), [3, 1]);
  for (const invalid of [
    [],
    [[]],
    [[1], [2, 3]],
    [[NaN]],
    [[Infinity]],
    [1, 2],
  ])
    assert.throws(() => shape(invalid), TypeError);
});
test("addition, subtraction, and scalar multiplication preserve shape without mutating operands", () => {
  assert.deepEqual(add(A, B), [
    [6, 8],
    [10, 12],
  ]);
  assert.deepEqual(add(A, B, -1), [
    [-4, -4],
    [-4, -4],
  ]);
  assert.deepEqual(scale(A, -2), [
    [-2, -4],
    [-6, -8],
  ]);
  assert.deepEqual(A, [
    [1, 2],
    [3, 4],
  ]);
  assert.throws(() => add(A, [[1, 2, 3]]), RangeError);
  assert.throws(() => scale(A, NaN), TypeError);
});
test("transpose swaps rectangular dimensions and is an involution", () => {
  const C = [
    [2, -1, 4],
    [0, 3, 5],
  ];
  assert.deepEqual(transpose(C), [
    [2, 0],
    [-1, 3],
    [4, 5],
  ]);
  assert.deepEqual(transpose(transpose(C)), C);
  assert.deepEqual(transpose([[1, 2, 3]]), [[1], [2], [3]]);
});
test("products use row-column sums, permit rectangular matrices, and reject mismatched shapes", () => {
  assert.deepEqual(product(A, B), [
    [19, 22],
    [43, 50],
  ]);
  assert.deepEqual(product(B, A), [
    [23, 34],
    [31, 46],
  ]);
  assert.deepEqual(
    product(
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
      [
        [1, 2],
        [0, 1],
        [-1, 0],
      ],
    ),
    [
      [-2, 4],
      [-2, 13],
    ],
  );
  assert.deepEqual(product([[1, 2, 3]], [[4], [5], [6]]), [[32]]);
  assert.throws(() => product([[1, 2]], [[1, 2]]), RangeError);
});
test("identity, distributivity, associativity, and transpose order hold in representative cases", () => {
  const I = [
      [1, 0],
      [0, 1],
    ],
    C = [
      [0, -1],
      [2, 0],
    ];
  assert.deepEqual(product(A, I), A);
  assert.deepEqual(product(I, A), A);
  assert.deepEqual(product(A, add(B, C)), add(product(A, B), product(A, C)));
  assert.deepEqual(product(product(A, B), C), product(A, product(B, C)));
  assert.deepEqual(
    transpose(product(A, B)),
    product(transpose(B), transpose(A)),
  );
});
