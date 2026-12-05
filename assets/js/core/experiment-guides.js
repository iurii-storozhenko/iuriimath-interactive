const guides = {
  "gram-schmidt-lab": [
    "Keep a = (1, 1) fixed. Move b, then compare Perpendicular, Parallel, Opposite, and Zero. Reset restores b = (2, 0).",
    "Blue is b; dashed teal is the parallel projection p and the segment joining p to b; dashed green is the remainder w from the origin. The remainder stays perpendicular to a.",
    "Subtract overlap before normalizing. Parallel and zero second vectors leave no second direction; the text reports the unit vectors and QR coefficients.",
  ],
  "least-squares-lab": [
    "Choose Exact line, then Symmetric data. Move only the middle measurement.",
    "An exact line has zero squared error. Moving the middle reading shifts the intercept but leaves the slope unchanged for these symmetric sample positions.",
    "The best fit minimizes squared vertical residuals. In three-dimensional data space, the residual vector is perpendicular to both design-matrix columns.",
  ],
  "projection-lab": [
    "Choose Horizontal line, Vertical line, then Perpendicular point. Reverse the direction and compare the closest point.",
    "The projection keeps the component along the line. Perpendicular inputs project to the origin; reversing the direction leaves the line unchanged.",
    "The error is perpendicular to the line, which makes its length the smallest possible distance.",
  ],
  "determinant-area": [
    "Choose Identity, then Stretch, then Reflection, then Singular. Read the determinant after each click.",
    "The area changes from 1 to 2 to 1 to 0. Reflection has determinant −1 even though its ordinary area is 1.",
    "The determinant is a signed area factor; its absolute value is the ordinary area factor.",
  ],
  "determinant-product": [
    "Choose Reflection for both A and B: (−1) × (−1) = 1. Then change B to Singular.",
    "Two orientation reversals cancel; a collapsed area stays collapsed.",
    "The signed area factors multiply: det(AB) = det(A)det(B).",
  ],
  "inverse-recovery": [
    "Choose Stretch, then Shear, then Singular. The starting vector is always x = (1, 0.5).",
    "Blue shows Ax. When an inverse exists, the dashed green recovery arrow lies on the original cyan arrow. With Singular, no recovery arrow is shown.",
    "An inverse can undo a transformation only when no information has been lost.",
  ],
  "system-solutions": [
    "Choose Unique, then Infinite, then No solution. Compare the two equations below the graph.",
    "Unique marks one intersection. Infinite places both lines on top of each other. No solution separates them into parallel lines.",
    "Invertibility decides uniqueness, while a singular system also depends on its right-hand side.",
  ],
  transform: [
    "Choose Identity, then Shear.",
    "The square changes shape even though both determinants equal 1.",
    "The determinant measures signed area scaling, not the full shape change.",
  ],
  directions: [
    "Choose Stretch and rotate the input vector toward a coordinate axis.",
    "The blue image lines up with the cyan vector only along special directions.",
    "An eigenvector stays on its line; the eigenvalue supplies the signed scale factor.",
  ],
  spectrum: [
    "Choose Rotation, then vary the diagonal entries.",
    "The two roots can leave the real axis as a complex-conjugate pair.",
    "The discriminant determines whether roots are real, repeated, or complex.",
  ],
  stability: [
    "Start with the stable spiral, then choose Rotation.",
    "Spiraling decay becomes closed orbits with no decay.",
    "Real parts govern exponential growth or decay; purely imaginary roots give a center here.",
  ],
  diagonalize: [
    "Compare Symmetric, Repeated scalar, and Defective shear.",
    "A repeated root can have either two independent eigenvectors or just one.",
    "Diagonalization needs a full eigenvector basis, not just solutions of the characteristic equation.",
  ],
  "matrix-powers": [
    "Choose Sign reversal, then compare odd and even values of n.",
    "One eigenbasis coordinate alternates sign while the other decays.",
    "In discrete time, powers of each eigenvalue control its component independently.",
  ],
  "matrix-size": [
    "Build a 2 × 4 matrix, then a 4 × 2 matrix.",
    "Both have eight entries, but different valid row and column indices.",
    "Size records rows first, then columns; entry count alone cannot identify the shape.",
  ],
  "matrix-transpose": [
    "Edit row 2, column 3 of A, then select its image in Aᵀ.",
    "That number moves to row 3, column 2.",
    "Transposition exchanges the two indices without changing any entry values.",
  ],
  "entry-operations": [
    "Edit one entry of A, then compare A + B with kA.",
    "Addition combines matching entries; scalar multiplication rescales all entries of A.",
    "These operations preserve shape, and B is irrelevant when computing kA.",
  ],
  "matrix-multiplication": [
    "Select a result cell, then make the inner dimensions unequal.",
    "The selected row and column explain its sum; incompatible shapes have no product.",
    "Each output entry pairs one full row of A with one full column of B.",
  ],
};
// Guides live beside the experiment so future lesson controllers can reuse the shell.
export function experimentGuide(root, id) {
  const steps = guides[id];
  if (!steps) return;
  const header = root.querySelector(".experiment-header");
  header.querySelector("p:last-child")?.remove();
  const list = document.createElement("dl");
  list.className = "experiment-guide";
  ["Try this", "Observe", "Understand"].forEach((label, i) => {
    const line = document.createElement("div"),
      dt = document.createElement("dt"),
      dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = steps[i];
    line.append(dt, dd);
    list.append(line);
  });
  header.append(list);
}
