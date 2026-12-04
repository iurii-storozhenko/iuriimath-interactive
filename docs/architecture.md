# Architecture

Quarto owns navigation, mathematical prose, MathJax, theme selection, and static generation. `.qmd` is the source of truth for lesson content. `_site/` is disposable build output.

`assets/js/core/math-utils.js` contains pure, DOM-free 2×2 linear algebra. The eigenvalue solver scales coefficients before calculating the discriminant, uses a cancellation-resistant quadratic root formula, and chooses a nonzero row of the eigenvector equations. Exact scalar matrices have a two-dimensional eigenspace; defective matrices have one direction. A relative floating-point tolerance handles discriminant cancellation. Inputs must be finite; intermediates beyond floating-point range are outside the supported numerical domain.

The phase portrait evaluates the closed-form matrix exponential using the trace and traceless parts. Small arguments use series terms to avoid division by nearly zero. It draws bounded forward trajectories, stopping outside the graph window. This avoids a time-step-dependent stability classification.

`sliders.js`, `plot-utils.js`, `equations.js`, and `exercises.js` are reusable interface components. SVG graphs provide axes, a grid, multiple series, labels, and responsive viewboxes. Arrowheads convey vector direction. Tooltips are omitted because all task-critical numerical values are shown as text. Dynamic equations rerender only their own MathJax container after slider input settles.

`assets/js/lessons/eigenvalues.js` connects the four independent matrix editors to shared components. Independent matrices let a reader preserve one experiment while exploring another. Each editor supports presets and a full reset. No student answers leave the browser or persist after reload.

CSS variables and Quarto's theme classes control both interface and SVG colors. Semantic labels, native range keys, focus outlines, live result regions, and text descriptions accompany the visual experiments. Controls stack at narrow widths.

The printable notes are a separate static `.qmd` document sharing the mathematical subject but excluding JavaScript controls. Future lessons should follow this separation rather than adding unrelated logic to the eigenvalues module.

The diagonalization lesson reuses the shared sliders, SVG graphs, and exercise component. `diagonalization-math.js` provides matrix products, real eigenbasis factorization with a conditioning guard, and integer power evaluation. `diagonalization.js` owns only lesson state, controls, rendering, and exercise wiring. Its second experiment constructs symmetric matrices from an orthonormal rotated eigenbasis and distinguishes discrete iteration from continuous-time dynamics.

The introductory lessons use `matrices.js` for validated rectangular arrays, arithmetic, transposition, and row–column multiplication. This nested-row representation is intentionally separate from the flat 2×2 representation used by the eigenvalue solver. `matrix-ui.js` shares accessible labeled matrix editors, selectable entry tables, experiment shells, and dimension-preserving resizing. Lesson controllers handle invalid/blank inputs and incompatible dimensions without displaying a misleading result.

## Navigation and interaction quality

Quarto emits a shallow Bootstrap Lessons dropdown from `_quarto.yml`. `site.js` augments current-page and switch semantics, supports Space activation and mobile Escape cleanup, and wraps reference tables for local scrolling; it does not implement a competing dropdown engine. Its listeners and observer have a cleanup function and are initialized once per document. `_includes/` holds the global script and skip-link fragments, separate from public assets.

`experiment-guides.js` supplies the learning prompts shared by the three existing experiment shells. Matrix editors expose highlighting for row–column inspection and preserve focus when a selected result cell is rebuilt. Shared exercise feedback validates finite inputs, clears obsolete results on edits, and exposes hint state. Reflection textareas stay in memory on the current page and are not sent or stored.

MathJax requests queue by container using a WeakMap; later changes supersede pending work without reprocessing the whole page. SVG shapes use a per-plot clipping boundary, while axis labels remain outside that clipped layer. Phase portraits still use the exact matrix exponential.

The test suite now includes development-only LinkeDOM checks and palette contrast checks. `scripts/check-site.mjs` audits the generated site after build. CI installs the locked development dependencies and runs these checks before any authorized publication.

Shared spacing variables in `main.css` define the page rhythm, panel padding, control heights, and mobile scale. Exercise containers use a single gap-based layout instead of accumulating margins from headings, fields, and feedback. Field labels use a flexible caption row above a fixed-height control row so LaTeX matrices can keep their intrinsic height without misaligning neighboring fields.

`sharing.js` adds a bottom-of-lesson icon toolbar only to lesson pages. It uses a configured canonical URL when available, otherwise the current origin and path, without queries or fragments. Native Web Share and clipboard APIs are feature-detected; blocked clipboard access exposes a selectable URL instead of claiming success. Email links open a draft in the reader's chosen mail application. No third-party scripts or tracking are loaded.

Social sharing uses direct Facebook, LinkedIn, WhatsApp, and X intent URLs with encoded lesson links and, where supported, lesson titles. These are ordinary new-tab anchors with `noopener noreferrer`; the site does not embed social SDKs or widgets. The reader completes sharing on the selected service.

Sharing glyphs use Quarto’s bundled Bootstrap Icons, including the Facebook, LinkedIn, WhatsApp, and X brand marks. The circular controls retain accessible names, hover titles, keyboard focus states, and the existing sharing/copy fallbacks. No additional icon service is loaded.

The determinant and inverse lessons reuse `plane-lab.js`, a small graph wrapper around the existing matrix experiment shell. `linear-systems.js` keeps 2×2 inverse/solution analysis DOM-free, normalizes coefficients before evaluating singularity, distinguishes an uncertain determinant from a proven zero, and reports conditioning and residuals. Exact zero systems and incompatible zero rows are handled explicitly. Relative consistency tolerances are documented in the inverse lesson.

Search math is handled by `core/search-math.js`, initialized from `site.js`. It observes search result updates, reads the generated search index once on demand, and builds excerpts with formulas as atomic tokens. Prose retains search highlights; complete formulas are typeset through the shared equation queue. Search result links resolve against the current page so nested deployments work. The math engine is loaded on demand for pages that have no authored equations.

`responsive.css` is the final shared stylesheet for mobile navigation, controls, contained math scrolling, and search overlay layout. `core/responsive.js` adapts search height to the visible viewport and uses resize/mutation observers to make horizontally overflowing math and tables keyboard reachable. It releases observers and restores pre-existing accessibility attributes during cleanup.

Hero artwork is generated by `core/hero-illustrations.js`. Its shared matrix and vector primitives derive drawings from the numerical examples used by the geometry regressions. `featured-lesson.js` obtains both the illustration and its caption from that module, keeping random lesson selection synchronized.

The orthogonal projection lesson uses `projection-math.js` for normalized,
DOM-free projection onto a nonzero direction in the Euclidean plane.
`lessons/projections.js` reuses the plane graph, sliders, presets, guided prompts,
and exercise component. Zero directions produce explicit feedback and clear the
previous projection. The fixed graph range ±5 contains all point/projection
coordinates supported by the sliders (the vector norm is at most √18).
Readouts suppress magnitudes below 10⁻¹² to avoid showing floating-point noise;
the mathematical utility retains its computed values.


`least-squares-math.js` fits three equally weighted readings at fixed positions
−1, 0, 1. The two design columns are orthogonal, so its closed-form slope and
intercept avoid a general matrix inverse. It returns fitted values, residuals,
and squared error, rejecting nonfinite inputs and unrepresentable results.
`lessons/least-squares.js` reuses sliders, presets, plane graphs, matrix tables,
and the shared equation/exercise queues. The graph shows vertical measurement
residuals; the lesson separately explains orthogonality in three-dimensional
data space. Invalid state clears prior results and supersedes queued equations.


The global Lessons dropdown contains the complete catalog and subject landing
pages, not individual lessons. Add new lessons to the relevant catalogs and
sequence, keeping the global menu independent of lesson count. `catalog.js`
progressively enhances authored catalog cards with keyword search, a subject
filter derived from card metadata, and pagination (12 results per page).
Filtering resets pagination, announces result counts and empty states, and
keeps ordinary lesson links available without JavaScript. Current filtering is
client-side over the rendered catalog; very large libraries would benefit from
build-generated search indexes and subject/topic partitions to reduce page size.
