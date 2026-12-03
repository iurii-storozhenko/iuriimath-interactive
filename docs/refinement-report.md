# UI and educational refinement

The existing Quarto architecture, four-lesson sequence, numerical modules, and client-side operation are preserved.

## Changes implemented

- A single-level Lessons dropdown links the catalog, linear algebra, and four published lessons. Native Quarto/Bootstrap behavior handles dropdown activation and closure. Styling covers compact desktop menus, mobile expansion, active links, touch targets, focus, and both themes. No unavailable lessons are advertised in the dropdown.
- Native parameter and exercise selects share one treatment. Form boundaries, labels, sliders, focus indicators, and theme-switch semantics are consistent. A skip link, keyboard-scrollable reference tables, reduced-motion rules, and forced-color states improve access.
- Every lesson has an intuitive motivation, a prediction with a revealable explanation, and an optional written self-reflection with a model answer. The eigenvalue lesson now derives the characteristic equation explicitly, solves both eigenspaces in the worked example, verifies by substitution, and shows that general eigenvectors need not be perpendicular. Matrix multiplication is derived from composition; diagonalization explains independence for distinct roots.
- All ten experiments have concise Try this / Observe / Understand guidance. Matrix multiplication highlights the actual source row and column. SVG geometry clips to the plot area; revealed eigendirections use the current range; compact eigenvalue labels leave full values in the text readout. Dynamic SVG descriptions include calculated results.
- Exercise feedback clears after edits, rejects nonfinite values, distinguishes completion/correctness states, and exposes hint/solution state to assistive technology. Matrix-entry selection and rebuilt reset controls preserve keyboard focus. Mathematical text explanations are self-checks and are not falsely presented as automatically graded.
- Dynamic MathJax work is serialized per container and superseded requests are discarded. Experiment reset no longer redraws once per auxiliary slider.

## Mathematical corrections

The old stability classifier treated small nonzero real parts as zero. It now preserves their signs: a spiral with real part +10⁻¹⁶ is unstable, one with −10⁻¹⁶ is stable, and a center requires zero real part. The saddle exercise no longer requires an arbitrarily large negative determinant; it checks the signs of the scaled solver's eigenvalues, avoiding determinant underflow on small matrices. Both changes have regression tests.

The existing core formulas and worked numerical examples reviewed were consistent. Explanations were expanded where intermediate algebra or assumptions were missing; no unsupported nonlinear stability claims were introduced.

## Files modified or added in this refinement

Navigation and configuration:

- `_quarto.yml`
- `_includes/site-scripts.html`
- `_includes/skip-link.html`
- `assets/js/core/site.js`
- `assets/css/navigation.css`

Shared interface, mathematics, and styling:

- `assets/css/main.css`
- `assets/css/lessons.css`
- `assets/css/interactive.css`
- `assets/js/core/equations.js`
- `assets/js/core/exercises.js`
- `assets/js/core/experiment-guides.js`
- `assets/js/core/math-utils.js`
- `assets/js/core/matrix-ui.js`
- `assets/js/core/plot-utils.js`
- `assets/js/core/sliders.js`

All four lesson sources and their controllers:

- `lessons/linear-algebra/matrices.qmd`
- `lessons/linear-algebra/matrix-operations.qmd`
- `lessons/linear-algebra/eigenvalues.qmd`
- `lessons/linear-algebra/diagonalization.qmd`
- `assets/js/lessons/matrices.js`
- `assets/js/lessons/matrix-operations.js`
- `assets/js/lessons/eigenvalues.js`
- `assets/js/lessons/diagonalization.js`

Checks, dependencies, and documentation:

- `tests/contrast.test.js`
- `tests/eigenvalues.test.js`
- `tests/equations.test.js`
- `tests/interactions.test.js`
- `tests/navigation.test.js`
- `tests/helpers/dom.js`
- `scripts/check-site.mjs`
- `package.json`
- `package-lock.json`
- `.github/workflows/publish.yml`
- `README.md`
- `docs/architecture.md`
- `docs/deployment.md`
- `docs/ui-ux-audit.md`
- `docs/verification.md`
- `docs/refinement-report.md`

## Validation and limitations

See [verification](verification.md) for actual results and browser limitations. The automated suite and generated-site audit are repeatable. The five requested viewport widths and both themes have not all been visually verified because browser access and native capture were unreliable. Deployment remains an explicitly triggered action; this refinement did not publish anything.
