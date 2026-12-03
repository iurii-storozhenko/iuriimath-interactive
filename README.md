# IuriiMath Interactive

**Explore Mathematics. Discover Patterns. Understand Why.**

An open-source, client-side mathematics textbook built with Quarto. Four connected lessons cover matrix dimensions, matrix operations, eigenvalues, and diagonalization through ten live experiments and fourteen exercises with hints, solutions, and numerical feedback.

## Develop locally

Install [Quarto](https://quarto.org/docs/get-started/) 1.8.27 or later and Node.js 20 or later. The site has no runtime npm dependencies. Development-only DOM checks use LinkeDOM.

```sh
npm ci
npm test
npm run preview
npm run build
npm run check:site
```

Open the HTTP URL printed by Quarto; JavaScript modules require HTTP rather than opening files directly. The generated static site is in `_site/`. Quarto supplies MathJax for LaTeX; initial equation rendering requires access to its configured MathJax CDN. Calculations and SVG plots run locally without accounts, analytics, or paid services.

## Features

- Matrix transformations, unit squares, basis vectors, determinant and presets.
- Rotatable vectors, alignment detection, and revealed real eigenspaces.
- Characteristic polynomials and real/complex eigenvalue plots.
- Continuous-time phase portraits using the exact 2×2 matrix exponential.
- Matrix diagonalization, eigenbasis reconstruction, and discrete matrix powers.
- Matrix dimensions, entry indexing, transposition, and rectangular matrix arithmetic.
- Predict/reveal prompts, guided observations, and optional written reflections in every lesson.
- An accessible Lessons dropdown, shared native selects, and keyboard-friendly matrix inspection.
- Lesson sharing via Facebook, LinkedIn, WhatsApp, X, Copy link, Email, and the native share menu on supported devices.
- Fourteen checked exercises; responsive layout and Quarto light/dark themes.
- Scaled numerical solver tested on complex, repeated, defective, singular, tiny, and large matrices.

## Add a lesson

Create `lessons/<subject>/<slug>.qmd`, write theory using LaTeX, and load a lesson-specific ES module with a relative path. Reuse the controls, graphs, equation renderer, and exercise component in `assets/js/core/`. Put numerical logic in a DOM-free module and add meaningful Node tests. Link the lesson from its subject and the catalog only when ready. See [architecture](docs/architecture.md).

## Printable notes

`lessons/linear-algebra/eigenvalues-notes.qmd` contains static theory, diagrams, exercises, and answers. Install a TeX distribution with `quarto install tinytex`, then run:

```sh
npm run pdf
```

The PDF build needs TeX and is independent of the HTML website. It does not include interactive controls. The checked-in download is `assets/notes/eigenvalues.pdf`. After editing the notes, rebuild and copy the generated PDF there. HTML remains the primary format.

## Deployment

See [deployment instructions](docs/deployment.md) for GitHub Pages, a subdomain, or `/interactive/` on the main domain. Pull requests build only. Publication requires manually running the workflow with its deployment checkbox enabled. Nothing is published by local build commands.

## Verification and limits

Run `npm test` for mathematical and DOM regressions, `npm run build` for the complete website, and `npm run check:site` for generated-page checks. See [verification](docs/verification.md) and the [refinement report](docs/refinement-report.md) for actual results and limitations. Graph windows clip escaping trajectories; field arrows are normalized. UI coefficient sliders are limited to [−3,3]. Numerical alignment is approximate. Future subjects are labeled coming soon. PDF generation requires a separately installed TeX toolchain.

MIT licensed. Main website: https://iuriimath.com
