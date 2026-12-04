import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fitThreeSamples } from "../assets/js/core/least-squares-math.js";
import { renderHeroIllustration } from "../assets/js/core/hero-illustrations.js";
import { setup, input, press, answer } from "./helpers/dom.js";
const near = (a,b, tolerance = 1e-11) => assert.ok(Math.abs(a-b) <= tolerance, `${a} ≠ ${b}`);
const objective = (y,m,b) => y.reduce((sum,value,i) => sum+(value-(m*(i-1)+b))**2,0);
test("least-squares worked examples and exact/constant/zero datasets", () => {
  for (const [y,m,b,sse] of [
    [[1,0,2],.5,1,1.5], [[0,1,3],1.5,4/3,1/6],
    [[0,1,2],1,1,0], [[2,2,2],0,2,0], [[0,0,0],0,0,0],
    [[2,0,2],0,4/3,8/3], [[0,0,3],1.5,1,1.5],
    [[-3,0,3],3,0,0], [[3,-3,3],0,1,24],
  ]) {
    const r = fitThreeSamples(y);
    near(r.slope,m); near(r.intercept,b); near(r.sse,sse);
    r.fitted.forEach((value,i) => near(value, m*(i-1)+b));
    near(r.residuals.reduce((sum,value) => sum+value,0),0);
    near(-r.residuals[0]+r.residuals[2],0);
  }
  near(objective([1,0,2],.5,0),4.5);
});
test("every slider dataset satisfies the independent squared-error decomposition", () => {
  // 25³ datasets: every valid combination of the three input sliders.
  for (let a=-12;a<=12;a++) for (let b=-12;b<=12;b++) for (let c=-12;c<=12;c++) {
    const y = [a/4,b/4,c/4], r = fitThreeSamples(y);
    // Orthogonal residual must be a multiple of (1,-2,1).
    const k = (y[0]-2*y[1]+y[2])/6;
    r.residuals.forEach((value,i) => near(value,k*[1,-2,1][i]));
    near(r.sse,(y[0]-2*y[1]+y[2])**2/6);
    for (const [dm,db] of [[1,0],[0,-2],[.25,.5],[-3,3]])
      near(objective(y,r.slope+dm,r.intercept+db),r.sse+2*dm**2+3*db**2);
    assert.ok(r.fitted.every(value => Math.abs(value) <= 4 + 1e-12));
  }
});
test("translation, negative scaling, tiny/large readings, and invalid states", () => {
  const y=[1,0,2], baseline=fitThreeSamples(y), shifted=fitThreeSamples(y.map(x=>x+2));
  near(shifted.slope,baseline.slope); near(shifted.intercept,baseline.intercept+2);
  near(shifted.sse,baseline.sse);
  shifted.residuals.forEach((x,i)=>near(x,baseline.residuals[i]));
  for (const scale of [-2,1e-100,1e100]) {
    const r=fitThreeSamples(y.map(x=>x*scale));
    near(r.slope/scale,baseline.slope); near(r.intercept/scale,baseline.intercept);
    near(r.sse/(scale*scale),baseline.sse);
  }
  for (const invalid of [null,[],[1,2],[1,2,3,4],[NaN,1,2],[Infinity,0,1],["1",0,2]])
    assert.throws(()=>fitThreeSamples(invalid),TypeError);
  assert.throws(()=>fitThreeSamples([1e308,-1e308,1e308]),RangeError);
});
test("fit controls synchronize graph, equations, table, presets, and resets", async () => {
  const {document}=setup('<html><body><div id="least-squares-lab"></div><div id="least-squares-exercises"></div></body></html>');
  await import('../assets/js/lessons/least-squares.js');
  const lab=document.getElementById('least-squares-lab'), result=()=>lab.querySelector('.results').textContent;
  assert.match(result(),/Sum of squared residuals ≈ 1.5/);
  assert.equal(lab.querySelectorAll('.experiment-guide').length,1);
  assert.equal(lab.querySelectorAll('svg circle').length,3);
  const first=lab.querySelector('svg circle'); near(Number(first.getAttribute('cx')),164); near(Number(first.getAttribute('cy')),164);
  const initialGraph=lab.querySelector('svg').innerHTML;
  for (const [name,pattern] of [
    ['Exact line',/Sum of squared residuals ≈ 0/],
    ['Constant data',/y ≈ \(0\)x \+ \(2\)/],
    ['Symmetric data',/Sum of squared residuals ≈ 2.6667/],
    ['One high reading',/y ≈ \(1.5\)x \+ \(1\)/],
    ['All zero',/Sum of squared residuals ≈ 0/],
  ]) {press(lab,name); assert.match(result(),pattern);}
  for (const node of lab.querySelectorAll('input')) for (const value of [-3,0,3]) {
    input(node,value);
    const y=[...lab.querySelectorAll('input')].map(n=>Number(n.value)), r=fitThreeSamples(y);
    assert.ok(!/NaN|Infinity/.test(lab.querySelector('svg').innerHTML));
    const rows=[...lab.querySelectorAll('table tbody tr')];
    assert.equal(rows.length,3);
    rows.forEach((row,i)=>near(Number(row.querySelector('td').textContent),y[i]));
    const circles=[...lab.querySelectorAll('svg circle')];
    circles.forEach((circle,i)=>near(Number(circle.getAttribute('cy')),200-36*y[i]));
    const residualLines=[...lab.querySelectorAll('svg line.original')];
    residualLines.forEach((line,i)=>near(Number(line.getAttribute('y1')),200-36*r.fitted[i]));
    assert.match(lab.querySelector('svg').getAttribute('aria-label'),/Residuals:/);
  }
  input(lab.querySelector('input'),'bad');
  assert.match(result(),/finite measurements/);
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(lab.querySelector('.dynamic-equation').textContent,'');
  assert.equal(lab.querySelectorAll('svg circle').length,0);
  press(lab,'Reset experiment');
  assert.equal(lab.querySelector('svg').innerHTML,initialGraph);
  assert.match(lab.querySelector('.dynamic-equation').textContent,/0.5/);
  const boxes=[...document.querySelectorAll('.exercise')]; assert.equal(boxes.length,3);
  for (const box of boxes) {
    assert.equal(box.querySelector('.exercise-help').textContent,'');
    press(box,'Check Answer'); assert.match(box.querySelector('.feedback').textContent,/Complete/);
    input(box.querySelector('input'),'Infinity');
    box.querySelectorAll('input').forEach((node,i)=>{if(i)input(node,0);});
    press(box,'Check Answer'); assert.match(box.querySelector('.feedback').textContent,/finite/);
    press(box,'Show Hint'); assert.match(box.querySelector('.exercise-help').textContent,/Hint:/);
    press(box,'Show Solution'); assert.match(box.querySelector('.exercise-help').textContent,/Solution:/);
    press(box,'Reset'); assert.equal(box.querySelector('input').value,'');
    assert.equal(box.querySelector('.exercise-help').textContent,'');
  }
  answer(boxes[0],[2,4]); answer(boxes[1],[1.5,1.333333]); answer(boxes[2],[1.5,4.5]);
  input(boxes[0].querySelector('input'),-2);
  assert.equal(boxes[0].querySelector('.feedback').textContent,'');
  press(boxes[0],'Check Answer'); assert.match(boxes[0].querySelector('.feedback').textContent,/Subtract prediction/);
});
test("eighth lesson registration, counts, and homepage illustration agree", () => {
  for (const file of ['lessons/index.qmd','lessons/linear-algebra/index.qmd','lessons/linear-algebra/projections.qmd'])
    assert.match(readFileSync(file,'utf8'),/least-squares.qmd/);
  assert.match(readFileSync('index.qmd','utf8'),/Explore 8 lessons/);
  assert.match(readFileSync('about.qmd','utf8'),/eight chapters/);
  for (const id of ['matrices','matrix-operations','determinants','inverse-matrices','eigenvalues','diagonalization','projections','least-squares'])
    assert.match(readFileSync(`lessons/linear-algebra/${id}.qmd`,'utf8'), /of 8/);
  const {document}=setup(`<html><body><svg>${renderHeroIllustration('least-squares')}</svg></body></html>`);
  const samples=[...document.querySelectorAll('[data-sample]')]; assert.equal(samples.length,3);
  const r=fitThreeSamples(samples.map(node=>Number(node.getAttribute('data-sample').split(',')[1])));
  samples.forEach((node,i)=> {
    near(Number(node.getAttribute('data-prediction')),r.fitted[i]);
    const circle=node.querySelector('circle');
    near(Number(circle.getAttribute('cx')),200+65*(i-1));
    near(Number(circle.getAttribute('cy')),220-65*[1,0,2][i]);
  });
});
