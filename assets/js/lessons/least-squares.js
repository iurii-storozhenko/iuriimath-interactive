import { fitThreeSamples } from "../core/least-squares-math.js";
import { planeLab, presetButtons } from "../core/plane-lab.js";
import { slider } from "../core/sliders.js";
import { fmt } from "../core/math-utils.js";
import { matrixTable } from "../core/matrix-ui.js";
import { equation, mathText } from "../core/equations.js";
import { exercise } from "../core/exercises.js";
const display = value => fmt(Math.abs(value) < 1e-12 ? 0 : value);
const lab = planeLab("least-squares-lab", "Fit three measurements",
  "Move one measurement at a time. Blue dots show observations, the blue line is the best fit, and dashed teal segments show vertical residuals. A smaller residual is a better prediction at that x.");
if (lab) {
  let y = [1, 0, 2];
  const formula = document.createElement("div");
  formula.className = "dynamic-equation";
  lab.out.after(formula);
  const update = () => {
    lab.g.clear(5);
    try {
      const r = fitThreeSamples(y);
      lab.g.line([-5, -5 * r.slope + r.intercept], [5, 5 * r.slope + r.intercept], "vector");
      [-1, 0, 1].forEach((x,i) => {
        lab.g.line([x, r.fitted[i]], [x, y[i]], "original");
        lab.g.point([x, y[i]]);
      });
      const text = `Best fit: y ≈ (${display(r.slope)})x + (${display(r.intercept)}). Sum of squared residuals ≈ ${display(r.sse)}. Blue dots: measurements. Blue line: least-squares fit. Dashed teal segments: vertical residuals, not shortest distances to the line. All three measurements have equal weight. Readouts are rounded; magnitudes below 10⁻¹² display as zero.`;
      lab.out.replaceChildren();
      const summary = document.createElement("p");
      summary.textContent = text;
      lab.out.append(summary);
      matrixTable(lab.out, "Rows: x = −1, 0, 1. Columns: observed y, predicted y, residual (observed − predicted).",
        y.map((value,i) => [value,r.fitted[i],r.residuals[i]]));
      equation(formula, String.raw`\widehat y=(${display(r.slope)})x+(${display(r.intercept)}),\qquad S_{\min}\approx ${display(r.sse)}`);
      lab.g.describe(text + ` Observations: ${y.join(", ")}. Predictions: ${r.fitted.map(display).join(", ")}. Residuals: ${r.residuals.map(display).join(", ")}.`);
    } catch (error) {
      lab.out.textContent = error.message;
      mathText(formula, "");
      lab.g.describe(error.message);
    }
  };
  const controls = [-1,0,1].map((x,i) => slider(lab.controls, {
    label: `Measured y at x = ${x}`, value: y[i], min: -3, max: 3, step: 0.25,
    onChange: value => {y[i] = value; update();},
  }));
  const set = values => {y = [...values]; controls.forEach((control,i) => control.set(values[i])); update();};
  presetButtons(lab.controls, [
    ["Exact line", [0,1,2]], ["Constant data", [2,2,2]],
    ["Symmetric data", [2,0,2]], ["One high reading", [0,0,3]],
    ["All zero", [0,0,0]],
  ], set, () => set([1,0,2]));
  update();
}
const parent = document.getElementById("least-squares-exercises");
if (parent) {
  const near = (a,b) => Math.abs(a-b) < 1e-6;
  exercise(parent, {
    question: "1. Observed y is 3 and predicted y is 1 at the same x. Find the residual and its squared contribution.",
    fields: [{label: "Residual (observed − predicted)"}, {label: "Squared residual"}],
    check: ([r,s]) => near(r,2) && near(s,4) ? "Correct. Residual = 3 − 1 = 2, and its squared contribution is 4." : "Subtract prediction from observation, then square that difference. Squaring the two values separately gives a different result.",
    hint: "A residual is an error at the same x, not the height of the predicted point.",
    solution: String.raw`\(r=3-1=2\), so \(r^2=4\). A negative residual would have a positive squared contribution too.`,
  });
  exercise(parent, {
    question: "2. At x = −1, 0, 1, the readings are y = 0, 1, 3. Find the best-fit slope and intercept. Enter decimals to at least six places for a repeating value.",
    fields: [{label: "Slope m"}, {label: "Intercept b"}],
    check: ([m,b]) => near(m,1.5) && near(b,4/3) ? "Correct. m = (3 − 0)/2 = 3/2 and b = (0 + 1 + 3)/3 = 4/3." : "Use half the difference of the endpoint readings for m, and the average of all three readings for b. The best-fit line need not pass through the middle reading.",
    hint: String.raw`For these fixed x-values, \(m=(y_+-y_-)/2\) and \(b=(y_-+y_0+y_+)/3\).`,
    solution: String.raw`\(m=3/2\), \(b=4/3\). Predictions are \((-1/6,4/3,17/6)\), with residuals \((1/6,-1/3,1/6)\).`,
  });
  exercise(parent, {
    question: "3. At x = −1, 0, 1, readings y = 1, 0, 2 have best fit y = x/2 + 1. Find its squared-error sum and that of the competing line y = x/2.",
    fields: [{label: "Squared-error sum of best fit"}, {label: "Squared-error sum of competing line"}],
    check: ([best,other]) => near(best,1.5) && near(other,4.5) ? "Correct. The residuals are (0.5, −1, 0.5) and (1.5, 0, 1.5). Passing through the middle point does not guarantee the smallest total error." : "Calculate three vertical residuals for each line, square each residual, and add. Unsquared residuals can cancel even when the fit is imperfect.",
    hint: "The second line lowers every prediction by 1. Its residuals are therefore each 1 larger.",
    solution: String.raw`Best: \((1/2)^2+(-1)^2+(1/2)^2=3/2\). Competitor: \((3/2)^2+0^2+(3/2)^2=9/2\). The increase is \(3(1)^2=3\).`,
  });
}
