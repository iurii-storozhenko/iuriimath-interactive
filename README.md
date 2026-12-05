# IuriiMath Interactive

**Explore Mathematics. Discover Patterns. Understand Why.**

An open-source, client-side mathematics textbook built with Quarto. Nine connected lessons cover matrix dimensions, operations, determinants, inverses and linear systems, eigenvalues, diagonalization, orthogonal projections, least squares, and Gram–Schmidt through seventeen live experiments and twenty-nine exercises with hints, solutions, and numerical feedback.

## Develop locally

Install [Quarto](https://quarto.org/docs/get-started/) 1.8.27 or later and Node.js 20 or later. The site has no runtime npm dependencies. Development-only DOM checks use LinkeDOM.

```sh
npm ci
npm test
npm run preview
npm run build
npm run check:site
```

Open the HTTP URL printed by Quarto; JavaScript modules require HTTP rather than opening files directly. The generated static site is in `_site/`. Quarto supplies MathJax for LaTeX; initial equation rendering requires access to its configured MathJax CDN. Calculations and SVG plots run locally without accounts or paid services. Site-wide Google Analytics is configured in `_quarto.yml` with measurement ID `G-3SRV9LYBSK`.

## Features

- Matrix transformations, unit squares, basis vectors, determinant and presets.
- Rotatable vectors, alignment detection, and revealed real eigenspaces.
- Characteristic polynomials and real/complex eigenvalue plots.
- Continuous-time phase portraits using the exact 2×2 matrix exponential.
- Matrix diagonalization, eigenbasis reconstruction, and discrete matrix powers.
- Matrix dimensions, entry indexing, transposition, and rectangular matrix arithmetic.
- Predict/reveal prompts, guided observations, and optional written reflections in every lesson.
- A compact subject-based Lessons dropdown, searchable catalogs with subject filters and pagination, and keyboard-friendly matrix inspection.
- Lesson sharing via Facebook, LinkedIn, WhatsApp, X, Copy link, Email, and the native share menu on supported devices.
- Determinants as signed area factors, inverse recovery, and line-intersection systems.
- Twenty-six checked exercises; responsive layout and Quarto light/dark themes.
- Least-squares line fitting with vertical residuals and a connection to projections.
- Scaled numerical solver tested on complex, repeated, defective, singular, tiny, and large matrices.

## Add a lesson

Create `lessons/<subject>/<slug>.qmd`, write theory using LaTeX, and load a lesson-specific ES module with a relative path. Reuse the controls, graphs, equation renderer, and exercise component in `assets/js/core/`. Put numerical logic in a DOM-free module and add meaningful Node tests. Link the lesson from its subject and the catalog only when ready. See [architecture](docs/architecture.md).

## Deployment

See [deployment instructions](docs/deployment.md) for GitHub Pages, a subdomain, or `/interactive/` on the main domain. Every push to `main` runs checks and publishes automatically when they pass. Pull requests build only. Manual publication is also available through the workflow's deployment checkbox. Nothing is published by local build commands.

## Verification and limits

Run `npm test` for mathematical and DOM regressions, `npm run build` for the complete website, and `npm run check:site` for generated-page checks. See [verification](docs/verification.md) and the [refinement report](docs/refinement-report.md) for actual results and limitations. Graph windows clip escaping trajectories; field arrows are normalized. UI coefficient sliders are limited to [−3,3]. Numerical alignment is approximate. Future subjects are labeled coming soon.

MIT licensed. Main website: https://iuriimath.com
