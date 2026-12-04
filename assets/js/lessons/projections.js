import { projectOntoLine } from "../core/projection-math.js";
import { planeLab, presetButtons } from "../core/plane-lab.js";
import { slider } from "../core/sliders.js";
import { fmt } from "../core/math-utils.js";
import { exercise } from "../core/exercises.js";
// Suppress floating-point noise below the readout precision, not in the math.
const display = value => fmt(Math.abs(value) < 1e-12 ? 0 : value);
export function initProjections(doc = document) {
  const lab = planeLab("projection-lab", "Find the closest point on a line",
    "Move the point and the line direction. Notice that the dashed segment meets the line at a right angle. Coordinates use the same dimensionless scale on both axes.");
  if (lab) {
    const initial = [2, 0, 1, 1];
    let state = [...initial];
    const update = () => {
      const v = state.slice(0, 2), u = state.slice(2);
      lab.g.clear(5);
      lab.g.vector(v, "input-vector");
      try {
        const r = projectOntoLine(v, u), q = r.unit;
        lab.g.path([q.map(x => -7.1 * x), q.map(x => 7.1 * x)], "eigenline");
        lab.g.vector(r.point.map(x => Math.abs(x) < 1e-12 ? 0 : x), "vector");
        lab.g.path([v, r.point], "original");
        lab.out.textContent = `Point v = (${v.map(display).join(", ")}). Direction u = (${u.map(display).join(", ")}). Closest point p ≈ (${r.point.map(display).join(", ")}). Residual v − p ≈ (${r.residual.map(display).join(", ")}). Distance ≈ ${display(r.distance)}. Teal arrow: v. Blue arrow: p. Dashed segment: the perpendicular error. Readouts are rounded (magnitudes below 10⁻¹² display as zero); a zero arrow lies at the origin.`;
      } catch (error) {
        lab.out.textContent = error.message + " Choose a nonzero direction; the point remains shown in teal.";
      }
      lab.g.describe(lab.out.textContent);
    };
    const controls = ["Point x", "Point y", "Direction u₁", "Direction u₂"].map((label, i) =>
      slider(lab.controls, {label, value: initial[i], min: -3, max: 3, step: 0.25,
        onChange: value => {state[i] = value; update();}}));
    const set = values => {state = [...values]; controls.forEach((c,i) => c.set(values[i])); update();};
    presetButtons(lab.controls, [
      ["Horizontal line", [2, 1, 1, 0]],
      ["Vertical line", [2, 1, 0, 1]],
      ["Already on the line", [2, 2, 1, 1]],
      ["Perpendicular point", [1, -1, 1, 1]],
      ["Reverse direction", [2, 0, -1, -1]],
      ["Zero direction", [2, 0, 0, 0]],
    ], set, () => set(initial));
    update();
  }
  const parent = doc.getElementById("projection-exercises");
  if (parent) {
    const close = (a, b) => Math.abs(a - b) < 1e-6;
    exercise(parent, {
      question: "1. Project v = (3, 2) onto the horizontal axis. Give the closest point.",
      fields: [{label: "Projection x"}, {label: "Projection y"}],
      check: ([x,y]) => close(x,3) && close(y,0) ? "Correct. Keep the horizontal component and remove the perpendicular component." : "The horizontal axis has y = 0. Changing x away from 3 would increase the distance.",
      hint: "Use u = (1, 0) in the projection formula.",
      solution: String.raw`\(p=(3,0)\). The residual is \((0,2)\), so the distance is 2.`,
    });
    exercise(parent, {
      question: "2. Project v = (2, 0) onto span{(1, 1)}. Give p and the squared distance.",
      fields: [{label: "Projection x"}, {label: "Projection y"}, {label: "Squared distance"}],
      check: ([x,y,d]) => close(x,1) && close(y,1) && close(d,2) ? "Correct. The coefficient is 2/2 = 1 and the residual is (1, −1)." : "Divide v·u by u·u = 2. Squared distance is the sum of the squared residual coordinates, not their sum.",
      hint: "The projection is t(1, 1); solve (v − tu)·u = 0.",
      solution: String.raw`\(t=2/2=1\), \(p=(1,1)\), and \(\|v-p\|^2=1^2+(-1)^2=2\).`,
    });
    exercise(parent, {
      question: "3. For u = (1, 2) and v = (4, 1), find t in p = tu, then choose whether the projection matrix is invertible.",
      fields: [{label: "Coefficient t"}, {label: "Invertible?", options: ["Yes", "No"]}],
      check: ([t,kind]) => close(t,1.2) && kind === "No" ? "Correct. t = 6/5, and the perpendicular direction is lost." : "Use (4 + 2)/(1 + 4). The projection maps every vector perpendicular to u to zero, so it cannot have an inverse.",
      hint: "The eigenvalue along the line is 1; perpendicular to it, the eigenvalue is 0.",
      solution: String.raw`\(t=6/5\), \(p=(6/5,12/5)\). A nonzero perpendicular vector \((-2,1)\) maps to zero, so the matrix is singular.`,
    });
  }
}
if (typeof document !== "undefined") initProjections();
