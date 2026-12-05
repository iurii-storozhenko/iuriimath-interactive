import { orthonormalize } from '../core/gram-schmidt-math.js';
import { planeLab, presetButtons } from '../core/plane-lab.js';
import { slider } from '../core/sliders.js';
import { fmt } from '../core/math-utils.js';
import { exercise } from '../core/exercises.js';
const show = v => fmt(Math.abs(v) < 1e-12 ? 0 : v);
const pair = v => `(${v.map(show).join(', ')})`;
const lab = planeLab('gram-schmidt-lab', 'Remove the parallel component',
  'Keep a = (1, 1) fixed and move b. Blue is b; dashed teal is its parallel component p; the green vector w is the perpendicular remainder. The dashed segment joins p to b and equals w.');
if (lab) {
  let b = [2, 0];
  const update = () => {
    lab.g.clear(4);
    try {
      const r = orthonormalize([1, 1], b);
      lab.g.line([-4,-4],[4,4], 'original');
      lab.g.vector(b, 'vector');
      lab.g.vector(r.projection, 'original');
      lab.g.vector(r.residual, 'eigenline');
      lab.g.line(r.projection,b,'original');
      const text = `b = ${pair(b)}; parallel p = ${pair(r.projection)}; remainder w = ${pair(r.residual)}. q₁ ≈ ${pair(r.q1)}. ` +
        (r.dependent ? 'No second basis vector: b is dependent on a, or too close to dependence to normalize reliably.' : `q₂ ≈ ${pair(r.q2)}. Both q vectors have length 1 and dot product 0.`) +
        ` QR coefficients: r₁₁ ≈ ${show(r.r11)}, r₁₂ ≈ ${show(r.r12)}, r₂₂ ≈ ${show(r.r22)}. Readouts are rounded.`;
      lab.out.textContent = text;
      lab.g.describe(text);
    } catch (error) { lab.out.textContent = error.message; lab.g.describe(error.message); }
  };
  const controls = ['x','y'].map((name,i) => slider(lab.controls, {
    label: `Second vector b: ${name} coordinate`, min:-3,max:3,step:.25,value:b[i],
    onChange: value => { b[i]=value; update(); },
  }));
  const set = values => { b=[...values]; controls.forEach((c,i)=>c.set(b[i])); update(); };
  presetButtons(lab.controls, [['Perpendicular',[1,-1]],['Parallel',[2,2]],['Opposite',[-2,-2]],['Zero',[0,0]]],set,()=>set([2,0]));
  update();
}
const parent = document.getElementById('gram-schmidt-exercises');
if (parent) {
  const near = (a,b) => Math.abs(a-b)<1e-6;
  exercise(parent, {
    question:'1. For a = (1, 0) and b = (2, 3), find the remainder w after removing the projection onto a.',
    fields:[{label:'w: x coordinate'},{label:'w: y coordinate'}],
    check:([x,y])=>near(x,0)&&near(y,3)?'Correct. Remove (2, 0) from (2, 3), leaving (0, 3).':'Remove only the parallel component. Normalizing comes after subtraction.',
    hint:'The line through a is the x-axis, so the projection keeps only the x coordinate.',
    solution:'p = (2, 0), w = b − p = (0, 3). The unit vector q₂ would instead be (0, 1).',
  });
  exercise(parent, {
    question:'2. For a = (1, 1) and b = (2, 0), find both coordinates of q₂. Enter decimals to at least six places.',
    fields:[{label:'q₂: x coordinate'},{label:'q₂: y coordinate'}],
    check:([x,y])=>near(x,Math.SQRT1_2)&&near(y,-Math.SQRT1_2)?'Correct. w = (1, −1); dividing by √2 gives q₂.':'Subtract (1, 1) from b, then divide by the length of the remainder. Keep its sign for a positive diagonal in R.',
    hint:'w = (1, −1) has length √2.',
    solution:String.raw`\(q_2=(1/\sqrt2,-1/\sqrt2)\approx(0.707107,-0.707107)\). Its dot product with q₁ is zero.`,
  });
  exercise(parent, {
    question:'3. For a = (1, 0) and b = (2, −3), find r₁₂ and r₂₂ in QR with positive diagonal entries.',
    fields:[{label:'r₁₂'},{label:'r₂₂'}],
    check:([x,y])=>near(x,2)&&near(y,3)?'Correct. r₁₂ = q₁ · b = 2; r₂₂ = ‖(0, −3)‖ = 3. q₂ carries the negative direction.':'r₁₂ is a signed dot product; r₂₂ is a nonnegative length, not a signed coordinate.',
    hint:'q₁ = (1, 0), w = (0, −3), and q₂ = (0, −1).',
    solution:'Q has columns (1, 0) and (0, −1). R has rows (1, 2) and (0, 3). Multiplying QR recovers columns (1, 0) and (2, −3).',
  });
}
