import { mathText } from "./equations.js";
import {
  heroIllustrations,
  renderHeroIllustration,
} from "./hero-illustrations.js";

export const featuredLessons = [
  {
    id: "matrices",
    title: "Matrices and their dimensions",
    cta: "Explore matrices",
    description:
      "Start with rows and columns. Learn to read matrix sizes, locate an entry, and see what changes when a matrix is transposed.",
    experiments: 2,
    exercises: 3,
    level: "Foundations",
    formula: String.raw`A\in\mathbb R^{2\times3}`,
    points: [
      "Build matrices of different sizes.",
      "Find an entry by its row and column.",
      "Watch rows become columns under transposition.",
    ],
  },
  {
    id: "matrix-operations",
    title: "Matrix operations",
    cta: "Explore matrix operations",
    description:
      "Add matching entries, scale a matrix, and discover how a row and a column combine to produce a matrix product.",
    experiments: 2,
    exercises: 3,
    level: "Foundations",
    formula: String.raw`C=AB`,
    points: [
      "Add and scale matching entries.",
      "Check whether two matrices can be multiplied.",
      "Build each product entry from a row and a column.",
    ],
  },
  {
    id: "determinants",
    title: "Determinants and area",
    cta: "Explore determinants",
    description:
      "Find the number that measures area scaling. Connect its sign to orientation and discover what happens when the area becomes zero.",
    experiments: 2,
    exercises: 3,
    level: "Foundations",
    formula: String.raw`\det A=ad-bc`,
    points: [
      "Calculate a determinant step by step.",
      "Compare a stretch, reflection, and shear.",
      "See why a zero determinant means area collapses.",
    ],
  },
  {
    id: "inverse-matrices",
    title: "Inverse matrices and linear systems",
    cta: "Explore inverse matrices",
    description:
      "Undo a matrix transformation, recover an input, and see why two equations can have one solution, infinitely many, or none.",
    experiments: 2,
    exercises: 3,
    level: "Foundations",
    formula: String.raw`A^{-1}A=I`,
    points: [
      "Calculate and check an inverse.",
      "Transform a vector, then recover it.",
      "Find solutions where two equation lines meet.",
    ],
  },
  {
    id: "eigenvalues",
    title: "Eigenvalues and eigenvectors",
    cta: "Explore eigenvalues",
    description:
      "Discover how matrices transform space and why certain directions remain unchanged. Connect that geometry to the behavior of a dynamical system.",
    experiments: 4,
    exercises: 5,
    level: "Undergraduate",
    formula: String.raw`A\mathbf v=\lambda\mathbf v`,
    points: [
      "Transform a square and its basis.",
      "Find a direction that stays on its line.",
      "Watch real roots become complex.",
      "Investigate stability in the phase plane.",
    ],
  },
  {
    id: "diagonalization",
    title: "Matrix diagonalization",
    cta: "Explore diagonalization",
    description:
      "Choose coordinates along eigenvectors. Turn a matrix transformation into independent scalings and make repeated matrix powers easier to understand.",
    experiments: 2,
    exercises: 3,
    level: "Undergraduate",
    formula: String.raw`A=PDP^{-1}`,
    points: [
      "Build a coordinate system from eigenvectors.",
      "See when diagonalization is possible.",
      "Compute powers by scaling each eigenvector direction.",
    ],
  },
  {
    id: "projections",
    title: "Orthogonal projections and closest points",
    cta: "Explore projections",
    description:
      "Find the nearest point on a line. Separate a vector into its projection and perpendicular error, then build the matrix that performs the projection.",
    experiments: 1,
    exercises: 3,
    level: "Undergraduate",
    formula: String.raw`P=\frac{\mathbf u\mathbf u^T}{\mathbf u^T\mathbf u}`,
    points: [
      "Find the closest point by dropping a perpendicular.",
      "See why reversing the direction leaves the projection unchanged.",
      "Connect projection matrices to eigenvalues 1 and 0.",
    ],
  },
  {
    id: "least-squares",
    title: "Least squares and fitting a line",
    cta: "Explore least squares",
    description:
      "Fit a line to three measurements that may disagree. Minimize squared residuals and connect the best fit to an orthogonal projection in data space.",
    experiments: 1,
    exercises: 3,
    level: "Undergraduate",
    formula: String.raw`A^TA\boldsymbol\beta=A^T\mathbf y`,
    points: [
      "Compare observations with their predicted values.",
      "Find the slope and intercept that minimize squared error.",
      "Explain why a residual vector is perpendicular to the column space.",
    ],
  },
  {
    id: "gram-schmidt",
    title: "Gram–Schmidt and orthonormal bases",
    cta: "Explore Gram–Schmidt",
    description: "Subtract projection overlap to build perpendicular unit directions. Reconstruct the original vectors through QR factorization.",
    experiments: 1,
    exercises: 3,
    level: "Undergraduate",
    formula: String.raw`A=QR,\quad Q^TQ=I`,
    points: ["Remove the parallel component.", "Detect dependent input vectors.", "Connect orthonormal coordinates to least squares."],
  },
].map((lesson) => ({
  ...lesson,
  caption: heroIllustrations[lesson.id].caption,
}));
const storageKey = "iuriimath:featured-lesson";
export function chooseFeaturedLesson(previous, random = Math.random) {
  const choices = featuredLessons.filter((lesson) => lesson.id !== previous);
  return choices[
    Math.min(
      choices.length - 1,
      Math.max(0, Math.floor(random() * choices.length)),
    )
  ];
}
const instances = new WeakMap();
export function initFeaturedLesson(doc = document, options = {}) {
  const feature = doc.querySelector("[data-featured-lesson]");
  if (!feature) return null;
  if (instances.has(doc)) return instances.get(doc);
  const win = doc.defaultView;
  let storage;
  try {
    storage = options.storage ?? win.localStorage;
  } catch {
    /* Private browsing may deny storage. */
  }
  let current;
  const rotate = () => {
    let previous = current?.id;
    try {
      previous = storage?.getItem(storageKey) || previous;
    } catch {
      /* Keep the in-memory choice. */
    }
    current = chooseFeaturedLesson(previous, options.random);
    try {
      storage?.setItem(storageKey, current.id);
    } catch {
      /* Lesson links still work without persistence. */
    }
    const href = `lessons/linear-algebra/${current.id}.html`;
    feature.dataset.featuredLesson = current.id;
    feature.querySelector("#featured-title").textContent = current.title;
    feature.querySelector("[data-featured-description]").textContent =
      current.description;
    feature.querySelector("[data-featured-meta]").replaceChildren(
      ...[
        `${current.experiments} experiments`,
        `${current.exercises} exercises`,
        current.level,
      ].map((text) => {
        const span = doc.createElement("span");
        span.textContent = text;
        return span;
      }),
    );
    feature.querySelector("[data-featured-link]").setAttribute("href", href);
    const aside = feature.querySelector(".feature-aside");
    aside.replaceChildren();
    const formula = doc.createElement("div");
    formula.className = "formula featured-formula";
    aside.append(formula);
    void mathText(formula, `\\(${current.formula}\\)`);
    for (const point of current.points) {
      const p = doc.createElement("p");
      p.textContent = point;
      aside.append(p);
    }
    const cta = doc.querySelector("[data-hero-lesson-link]");
    if (cta) {
      cta.textContent = current.cta;
      cta.setAttribute("href", href);
    }
    const visual = doc.querySelector(".hero-visual");
    if (visual) {
      const svg = visual.querySelector("svg");
      svg.innerHTML = renderHeroIllustration(current.id);
      visual.querySelector("figcaption").textContent = current.caption;
    }
    return current;
  };
  const restored = (event) => {
    if (event.persisted) rotate();
  };
  win.addEventListener("pageshow", restored);
  const api = {
    lesson: () => current,
    cleanup: () => {
      win.removeEventListener("pageshow", restored);
      instances.delete(doc);
    },
  };
  instances.set(doc, api);
  rotate();
  return api;
}
