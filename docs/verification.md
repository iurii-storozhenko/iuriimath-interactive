# Verification record

Original refinement verified on 2026-12-03 with Node 22.21.1 and Quarto 1.8.27.

## Current site inventory

The site has **8 lessons**, **16 interactive experiments**, and **26 exercises**.
All eight lessons appear in the navbar, both catalogs, and homepage feature
rotation. The built site has 16 pages. Earlier sections below record historical
validation results at the time of each change; their counts are historical.

## Repeatable checks

```sh
npm ci
npm test
npm run build
npm run check:site
```

- **62 tests passed, 0 failed.** The suite covers the mathematical examples and edge cases, rectangular arithmetic, eigenspaces, reconstruction and powers, exact flow examples, and numerical stability classification. It now includes positive and negative real parts as small as 10⁻¹⁶ and a saddle exercise with coefficients of 10⁻²⁰⁰.
- DOM regressions initialize all **14 experiments and 20 exercises**. They exercise presets, slider changes, independent state, resets, finite-input handling, invalid dimensions, row/column highlighting, all correct-answer paths, hints, solutions, feedback clearing, and focus preservation on matrix selection.
- Equation tests verify local MathJax scoping, superseded requests, and failure fallback. Navigation tests verify current-lesson state, switch state synchronization, Space activation, cleanup, and the two-stage mobile Escape behavior.
- Color-token tests verify at least 4.5:1 text contrast and 3:1 control-boundary contrast against the background and both surfaces in light and dark palettes. This is a palette check, not a claim of complete WCAG conformance.
- Full Quarto build produces **12 pages**. The generated-site audit checks one main heading per page, six working dropdown destinations, local assets, and prediction/reflection controls in all four lessons.
- `git diff --check` passes.

LinkeDOM is a development dependency. Its missing select-value setter and focus tracking are shimmed in the test helper. DOM checks do not reproduce CSS layout, native popup rendering, touch gestures, or the full Bootstrap browser event lifecycle.

## Browser inspection and remaining limits

The browser automation host returned “unavailable.” Native Chrome access was attempted as a fallback. A light homepage was visually inspected at the device toolbar's **390 px** setting; the layout stacked cleanly and the navigation collapsed. The accessibility tree also confirmed rendered MathJax, the prediction disclosure, experiment controls, exercises, and the theme switch on the diagonalization page.

Native screenshot capture and viewport input were unreliable, and the active window changed during inspection. Consequently, visual checks at **320, 375, 768, 1024, and 1440 px in both themes are not complete**. Desktop dropdown positioning, native-select popups, physical touch interaction, and real-browser keyboard/outside-click regression checks remain manual checks. The dropdown uses the Quarto-supplied Bootstrap implementation rather than a custom menu engine.

Before publication, use `quarto preview` to inspect those five widths in both themes. Open Lessons by click and keyboard, use arrows and Escape, click outside, expand/collapse mobile navigation, inspect long equations and tables, select result cells, change presets, and check the exercise feedback. Nothing has been published or deployed.

Subsequent exercise refinements hide the empty select prompt in the picker, align input/select sizing, and render authored LaTeX in questions, labels, hints, feedback, and solutions. The 35-test suite includes prompt/reset and mixed-prose typesetting regressions.

The spacing pass standardizes shared tokens, exercise-list/card gaps, field and button spacing, panel padding, and equation margins. All 35 tests pass and the twelve-page build/site audit pass. A new native Chrome visual check timed out, so final pixel-level spacing across every viewport has not been visually verified.

Lesson-sharing checks cover canonical/subdirectory URLs, query and fragment removal, copy success, email payloads, native-share cancellation, blocked-clipboard fallback, duplicate initialization, and absence on ordinary pages. All 40 tests pass. These are API-stub/DOM checks; no message or email was sent and no native OS sharing UI was opened during testing.

The social-network extension passes all 42 tests. New checks verify all four provider URL parameters, Unicode title encoding, secure new-tab attributes, clean lesson URLs in both toolbars, and absence of embedded social widgets. Live posting through logged-in social accounts was not performed. Public lesson URLs are needed for other people and network crawlers to access the content; localhost previews remain local.

The icon-toolbar refinement removes top sharing controls and retains a single bottom toolbar. All 43 tests pass, including bottom-only placement and accessible labels on every icon control. Native share/copy/email behavior and social-link payload tests still pass.

## Determinant and inverse lessons

Two lessons add four experiments and six exercises, bringing the platform to six lessons, fourteen experiments, and twenty exercises. All 51 tests pass. New mathematical checks cover inverse products on both sides, small/large uniform scales, unique/infinite/inconsistent systems, zero rows, near-singularity diagnostics, determinant composition, and whole-matrix scaling. DOM checks exercise the four new experiments, preset and slider state, resets, special cases, and all six new exercise answer paths. The complete build now contains fourteen pages, with eight working destinations in the Lessons dropdown. No new real-browser visual review is claimed.

## Search math rendering

Search snippets now use complete formula tokens from the generated index and scoped MathJax rendering. Three additional regressions cover clipping through matrices, phrase highlighting, dynamic replacements, deployment subpaths, observer cleanup, and an unavailable index. All 54 tests, the full build, and the 14-page site audit pass. Browser verification was unavailable because the browser access host could not be reached; no visual search check is claimed.

### Search result URL correction

Quarto appends `?q=<query>` before the section hash in every local search result. The first regression fixtures omitted this parameter, so they did not catch the failed lookup against bare index URLs. Lookup now removes the query string while preserving the hash; fixtures include encoded multiword queries, relative paths, and section fragments. All 54 tests pass with those corrected fixtures. Native Chrome inspection confirmed the original raw-TeX issue; the final screenshot surface was unavailable, so final visual rendering remains unverified.

## Mobile layout refinement

Shared responsive styles now cover all fourteen generated pages. Changes include 44px minimum matrix-cell targets, 16px mobile matrix/search inputs, a flexible compact navbar, consistent exercise action grids, smaller-screen formula sizing, contained equation/matrix scrolling, larger SVG labels, and a full-height mobile search panel that follows the visible keyboard viewport. Math-bearing snippets bypass Quarto's two-line clipping so matrix rows remain visible. Horizontal overflow regions become keyboard reachable only when needed, and preserve their original semantics when overflow disappears. Pinch zoom stays enabled.

All 56 mathematical/DOM tests, the complete Quarto build, and the fourteen-page site audit pass. Two new regressions verify keyboard viewport updates, pinch-zoom handling, dynamically inserted scroll regions, resizing, removed-node cleanup, and restoration of existing accessibility attributes. Generated-page checks confirm responsive styles and a zoom-enabled viewport on every page.

Native Chrome responsive controls were inspected, but their viewport fields and audit action were not reliably operable (the audit action returned `elementHasNoFrame`). No full visual viewport sweep or physical iOS/Android test is claimed. Target sizes remain 320, 375, 390, 430, 768, 1024, and 1440 pixels in both themes, including search with the keyboard open.

## Rotating homepage lesson

The homepage chooses from the six published lessons on each load and restored back/forward visit, excluding the previous stored choice. The hero CTA and illustration stay synchronized with the featured title, description, formula, highlights, counts, and destination. The existing static eigenvalues feature remains the no-JavaScript fallback. Storage denial is handled without breaking navigation; cross-refresh repeat prevention depends on browser storage being available. All 59 tests, the full build, and site audit pass. Checks cover all six choices, no consecutive repeats, complete content/link synchronization, restored pages, denied storage, duplicate initialization, and non-homepage behavior. No new visual browser check is claimed.

## Hero illustration review

All six diagrams now share an SVG renderer and explicit numerical examples. Matrix dimensions highlights entry (2,3)=6; operations illustrates the actual product [[4,4],[10,8]] and its row-column calculation; determinant polygons have an exact 2:1 area ratio; inverse panels use the same coordinate scale; eigenvector arrows show a 3:1 length ratio; diagonalization satisfies AP=PD for an invertible eigenbasis. The no-JavaScript SVG fallback matches the eigenvalues example.

All six actual SVG drawings were rasterized with resvg and visually inspected at 400px and 248px widths in both project palettes, including the site's text-halo styling. Labels, brackets, arrowheads, and spacing were reviewed. This verifies the isolated artwork, not a full mobile browser screenshot. Three new mathematical/geometry checks bring the suite to 62 passing tests. Full build and fourteen-page site audit pass. The renderer was installed only under /tmp; no site dependency was added.

## Orthogonal projections lesson — December 4, 2026

Added exactly one lesson, Lesson 7: Orthogonal projections and closest points.
It fills the gap between matrix transformations/eigenbases and distance
minimization. The lesson derives the closest-point formula, proves uniqueness
by an orthogonal squared-distance decomposition, explains the projection
matrix, works two exact examples, and includes one live graph, three checked
exercises, and an affine-track transfer question. All seven lessons are linked
from both catalogs and the navbar; sequence counts and the previous lesson's
next link are updated. The homepage rotation and complete catalog both include all seven lessons.

Baseline: `npm test` passed all 62 existing tests. Read all six existing lesson
sources and reviewed their explanations, worked examples, exercise wiring, and
shared navigation/controls against the existing mathematical and DOM tests.
No additional mathematical defect was confirmed in those sources. Updated
lesson counts and the generated-site menu expectation for the new destination.
This is a source and automated regression review, not a full visual browser
audit of every lesson.

New independent checks cover exact horizontal/vertical/diagonal projections,
negative projection coefficients, points already on the line, perpendicular
and zero inputs, reversal and direction scales of 10⁻²⁰⁰ and 10²⁰⁰. They verify
perpendicular residuals, squared distances, symmetry, idempotence, zero
determinant, agreement with matrix multiplication, and comparison with other
candidate points on the line. Invalid/nonfinite input, zero direction, and
unsupported overflow are rejected. DOM tests exercise preset changes, all
slider endpoints and midpoints, plotted default coordinates, accessible graph
descriptions, reset, incomplete/invalid/incorrect/correct practice answers,
hints, solution reveal, and stale-feedback clearing.

Validation: all 66 tests pass. `PATH="/private/tmp/bin:$PATH" npm run build`
uses the existing Quarto 1.8.27 installation and renders 15 pages.
`npm run check:site` passes for all 15 pages, including local resources and
nine navbar destinations. There are no lint/type-check scripts in this project.
The browser control host was unavailable in this session, so no 375px/768px/
1440px visual inspection or real-browser end-to-end validation is claimed.
MathJax rendering still depends on its configured CDN. No deployment performed.

### Seven-lesson homepage update

Updated the homepage and About page to say seven lessons. Added projections to
the rotating homepage feature with a matching illustration of v = (2, 0), its
projection p = (1, 1), and the perpendicular residual. Feature selection tests
now cover all seven lessons. Historical test and review records above retain
the counts actually verified at those earlier stages.


## Least squares lesson — December 4, 2026

Added exactly one further lesson, Lesson 8: Least squares and fitting a line.
It extends the projection lesson to an inconsistent, overdetermined system.
The fixed design uses three sample positions −1, 0, 1 with equally weighted
readings. The content defines residuals and units, derives the normal equations,
proves the unique minimum by squared-distance decomposition, works two exact
examples, and distinguishes perpendicular error in data space from vertical
residuals on the measurement graph. One live experiment, three checked exercises,
and a sensor-offset transfer question reuse the existing interaction components.

Updated all current lesson totals, sequence indicators, catalogs, navigation,
the homepage feature rotation, and its matching diagram. Historical verification
sections above retain the counts actually present during those earlier reviews.
The seven prior lessons' source explanations and answer conventions were reviewed
with the existing regression suite; no additional mathematical defect was
confirmed. This does not constitute a complete real-browser audit of all pages.

Baseline: all 66 existing tests and the 15-page generated-site audit passed.
Final: `npm test` passes all 71 tests. Independent checks cover all 15,625 valid
slider datasets using the residual direction (1, −2, 1), squared error
(y₋ − 2y₀ + y₊)²/6, and the increase 2δm² + 3δb² for competing lines.
Checks include exact lines, constant/zero/symmetric measurements, an isolated
high reading, negative/tiny/large scales, constant offsets, and invalid/nonfinite
or overflowing inputs. Graph coordinates, preset/reset state, accessible graph
descriptions, prediction tables, dynamic equations, stale-equation clearing,
practice validation, solution/hint reveal, and homepage geometry are checked.
All fitted sample points stay within ±4, safely inside the fixed graph range ±5.

`PATH="/private/tmp/bin:$PATH" npm run build` succeeds using Quarto 1.8.27,
rendering 16 pages. `npm run check:site` passes with ten navbar destinations.
`git diff --check` passes. The repository has no lint or type-check scripts.
The native Chrome review confirmed the page title, Lesson 8 of 8, rendered
MathJax equations, graph description, predictions, residuals, exercises, and
sharing controls. The desktop title area was visually inspected. Dedicated
browser automation reported an unavailable browser host; a native interaction
attempt timed out and the user changed the browser during subsequent review.
No full interactive browser check or exact 375px/768px/1440px viewport review is
claimed. MathJax retains its configured CDN dependency. No deployment performed.


## Scalable lesson discovery — December 4, 2026

Replaced individual lesson entries in the global dropdown with catalog and
subject links. Catalogs now have keyword search, a subject filter, result
counts, empty states, and 12-result pagination. The current subject stays
highlighted while visiting its lessons without falsely marking the subject
landing page as the current page. Regression tests use 1,000 lesson cards to
verify first/last pages, filtering, no-result recovery, preserved links, and
idempotent initialization. The generated-site audit now validates subject/catalog
menu destinations rather than requiring one menu entry per lesson. This is a
client-side catalog enhancement; all authored cards are still delivered in the
page, so it does not claim server-side pagination or indexed search at scale.
