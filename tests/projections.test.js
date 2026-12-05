import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projectOntoLine } from "../assets/js/core/projection-math.js";
import { setup, press, input, answer } from "./helpers/dom.js";
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-11, `${a} != ${b}`);
const dot = (a,b) => a.reduce((sum,x,i) => sum + x*b[i],0);
const apply = (A,v) => [A[0]*v[0]+A[1]*v[1], A[2]*v[0]+A[3]*v[1]];
test("projection examples, scaling invariance, minimization and matrix identities", () => {
  for (const [v,u,p,d2] of [
    [[2,0],[1,1],[1,1],2],
    [[-2,1],[2,1],[-1.2,-.6],3.2],
    [[3,2],[1,0],[3,0],4],
    [[2,1],[0,1],[0,1],4],
    [[2,2],[1,1],[2,2],0],
    [[1,-1],[1,1],[0,0],2],
    [[0,0],[1,2],[0,0],0],
    [[4,1],[1,2],[1.2,2.4],9.8],
  ]) {
    const r = projectOntoLine(v,u);
    r.point.forEach((x,i) => near(x,p[i]));
    near(r.distance**2,d2);
    near(dot(r.residual,u),0);
    const P = r.matrix;
    near(P[1],P[2]);
    near(P[0]*P[3]-P[1]*P[2],0);
    apply(P,v).forEach((x,i) => near(x,r.point[i]));
    apply(P,r.point).forEach((x,i) => near(x,r.point[i]));
    for (const k of [-3, 1e-200, 1e200])
      projectOntoLine(v,u.map(x => k*x)).point.forEach((x,i) => near(x,p[i]));
    for (const t of [-3,-1,0,.5,1,3]) {
      const candidate = v.map((x,i) => x-t*u[i]);
      assert.ok(dot(candidate,candidate) >= d2 - 1e-11);
    }
  }
});
test("invalid vectors, zero direction and numerical overflow are explicit", () => {
  for (const u of [[0,0], [NaN,1], [Infinity,1], [1]])
    assert.throws(() => projectOntoLine([1,2],u));
  assert.throws(() => projectOntoLine([NaN,1],[1,1]));
  assert.throws(() => projectOntoLine([Number.MAX_VALUE,Number.MAX_VALUE],[1,1]));
});
test("projection controls, endpoints, plot, feedback, reveals and reset work together", async () => {
  const {document} = setup('<html><body><div id="projection-lab"></div><div id="projection-exercises"></div></body></html>');
  await import('../assets/js/lessons/projections.js');
  const lab = document.getElementById('projection-lab');
  const result = () => lab.querySelector('.results').textContent;
  assert.match(result(), /Closest point p ≈ \(1, 1\)/);
  const blue = lab.querySelector('svg line.vector');
  near(Number(blue.getAttribute('x2')),236);
  near(Number(blue.getAttribute('y2')),164);
  const teal = lab.querySelector('svg line.input-vector');
  near(Number(teal.getAttribute('x2')),272);
  near(Number(teal.getAttribute('y2')),200);
  const before = lab.querySelector('svg').innerHTML;
  for (const [name,pattern] of [
    ['Horizontal line', /Closest point p ≈ \(2, 0\)/],
    ['Vertical line', /Closest point p ≈ \(0, 1\)/],
    ['Already on the line', /Distance ≈ 0/],
    ['Perpendicular point', /Closest point p ≈ \(0, 0\)/],
    ['Reverse direction', /Closest point p ≈ \(1, 1\)/],
    ['Zero direction', /zero direction does not define a line/],
  ]) {press(lab,name); assert.match(result(),pattern);}
  assert.equal(lab.querySelectorAll('svg .vector').length,0);
  for (const value of [-3,0,3]) {
    for (const node of lab.querySelectorAll('input')) input(node,value);
    assert.ok(!/NaN|Infinity/.test(lab.querySelector('svg').innerHTML));
    assert.ok(lab.querySelector('svg').getAttribute('aria-label').includes(result()));
  }
  press(lab,'Reset experiment');
  assert.equal(lab.querySelector('svg').innerHTML,before);
  const boxes = [...document.querySelectorAll('.exercise')];
  assert.equal(boxes.length,3);
  for (const box of boxes) {
    press(box,'Check Answer');
    assert.match(box.querySelector('.feedback').textContent,/Complete/);
    press(box,'Show Hint');
    press(box,'Show Solution');
    assert.ok(box.querySelector('.exercise-help').textContent);
    press(box,'Reset');
    assert.equal(box.querySelector('input').value,'');
    input(box.querySelector('input'),'incorrect');
    press(box,'Check Answer');
    assert.ok(!/^Correct/.test(box.querySelector('.feedback').textContent));
    press(box,'Reset');
  }
  answer(boxes[0],[3,0]); answer(boxes[1],[1,1,2]); answer(boxes[2],[1.2,'No']);
  input(boxes[0].querySelector('input'),2);
  assert.equal(boxes[0].querySelector('.feedback').textContent,'');
  press(boxes[0],'Check Answer');
  assert.match(boxes[0].querySelector('.feedback').textContent,/increase the distance/);
});
test("the seventh lesson is registered in both catalogs, navbar and sequence", () => {
  for (const file of ['lessons/index.qmd','lessons/linear-algebra/index.qmd','lessons/linear-algebra/diagonalization.qmd'])
    assert.match(readFileSync(file,'utf8'), /projections.qmd/);
  for (const name of ['matrices','matrix-operations','determinants','inverse-matrices','eigenvalues','diagonalization','projections'])
    assert.match(readFileSync(`lessons/linear-algebra/${name}.qmd`,'utf8'),/of 9/);
});
