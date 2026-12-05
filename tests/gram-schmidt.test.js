import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orthonormalize } from '../assets/js/core/gram-schmidt-math.js';
import { setup, input, press, answer } from './helpers/dom.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
test('Gram–Schmidt independently reconstructs QR and orthonormality, including both worked examples',()=>{
  for(const [a,b] of [[[1,1],[2,0]],[[3,0],[2,-2]],[[2,-1],[-3,2]],[[1,0],[2,-3]],[[2,0],[1,1]]]) {
    const r=orthonormalize(a,b);
    assert.equal(r.dependent,false);
    near(dot(r.q1,r.q1),1); near(dot(r.q2,r.q2),1); near(dot(r.q1,r.q2),0);
    a.forEach((v,i)=>near(v,r.r11*r.q1[i]));
    b.forEach((v,i)=>near(v,r.r12*r.q1[i]+r.r22*r.q2[i]));
    near(dot(a,r.residual),0);
    near(r.r11*r.r22,Math.abs(a[0]*b[1]-a[1]*b[0]));
  }
  const r=orthonormalize([1,1],[2,0]); r.projection.forEach(v=>near(v,1));
  near(r.q2[0],Math.SQRT1_2);near(r.q2[1],-Math.SQRT1_2);
});
test('entire slider grid agrees with exact independent projection formula',()=>{
  for(let x=-12;x<=12;x++)for(let y=-12;y<=12;y++) {
    const b=[x/4,y/4],r=orthonormalize([1,1],b);
    r.projection.forEach(v=>near(v,(x+y)/8));
    near(r.residual[0],(x-y)/8);near(r.residual[1],(y-x)/8);
    assert.equal(r.dependent,x===y);
    for(const v of [...r.projection,...r.residual]) assert.ok(Math.abs(v)<=3+1e-12);
  }
});
test('zero, parallel, opposite, near dependence, extreme scales, and invalid inputs are explicit',()=>{
  for(const b of [[0,0],[2,2],[-2,-2],[1,1+1e-13]])assert.equal(orthonormalize([1,1],b).q2,null);
  for(const scale of [1e-150,1e150]) {
    const r=orthonormalize([scale,scale],[2*scale,0]);near(r.r11/scale,Math.SQRT2);near(r.q2[0],Math.SQRT1_2);
  }
  for(const a of [null,[],[1,Infinity],['1',1]])assert.throws(()=>orthonormalize(a,[1,1]),TypeError);
  assert.throws(()=>orthonormalize([0,0],[1,1]),RangeError);
  assert.throws(()=>orthonormalize([1,1],[NaN,0]),TypeError);
  assert.throws(()=>orthonormalize([1.7e308,1.7e308],[1,1]),RangeError);
});
test('controls, graph, degeneracy, reset and three exercises work together',async()=>{
  const {document}=setup('<html><body><div id="gram-schmidt-lab"></div><div id="gram-schmidt-exercises"></div></body></html>');
  await import('../assets/js/lessons/gram-schmidt.js');
  const lab=document.getElementById('gram-schmidt-lab'),text=()=>lab.querySelector('.results').textContent;
  assert.match(text(),/remainder w = \(1, -1\)/);
  assert.equal(lab.querySelectorAll('.experiment-guide').length,1);
  for(const name of ['Parallel','Opposite','Zero']){press(lab,name);assert.match(text(),/No second basis/);}
  press(lab,'Perpendicular');assert.match(text(),/parallel p = \(0, 0\)/);
  for(const control of lab.querySelectorAll('input'))for(const v of [-3,0,3]){
    input(control,v);assert.doesNotMatch(lab.querySelector('svg').innerHTML,/NaN|Infinity/);
    assert.ok(lab.querySelector('svg').getAttribute('aria-label').includes(text()));
    const b=[...lab.querySelectorAll('input')].map(c=>Number(c.value));
    const line=lab.querySelector('line.vector');
    near(Number(line.getAttribute('x2')),200+45*b[0]);near(Number(line.getAttribute('y2')),200-45*b[1]);
  }
  input(lab.querySelector('input'),'bad');assert.match(text(),/finite/);
  assert.equal(lab.querySelectorAll('line.vector').length,0);
  press(lab,'Reset experiment');assert.match(text(),/remainder w = \(1, -1\)/);
  const boxes=[...document.querySelectorAll('.exercise')];assert.equal(boxes.length,3);
  boxes.forEach(box=>{
    assert.equal(box.querySelector('.exercise-help').textContent,'');
    press(box,'Check Answer');assert.match(box.querySelector('.feedback').textContent,/Complete/);
    press(box,'Show Hint');assert.match(box.querySelector('.exercise-help').textContent,/Hint/);
    press(box,'Show Solution');assert.match(box.querySelector('.exercise-help').textContent,/Solution/);
    press(box,'Reset');assert.equal(box.querySelector('.exercise-help').textContent,'');
  });
  answer(boxes[0],[0,3]);answer(boxes[1],[.707107,-.707107]);answer(boxes[2],[2,3]);
  input(boxes[0].querySelector('input'),2);assert.equal(boxes[0].querySelector('.feedback').textContent,'');
  press(boxes[0],'Check Answer');assert.match(boxes[0].querySelector('.feedback').textContent,/parallel component/);
});
test('new lesson is registered in catalogs, sequence and shared homepage registry',()=>{
  for(const file of ['lessons/index.qmd','lessons/linear-algebra/index.qmd','lessons/linear-algebra/least-squares.qmd'])assert.match(readFileSync(file,'utf8'),/gram-schmidt.qmd/);
  const source=readFileSync('lessons/linear-algebra/gram-schmidt.qmd','utf8');
  assert.match(source,/Lesson 9 of 9/);assert.match(source,/gram-schmidt.js/);
});
