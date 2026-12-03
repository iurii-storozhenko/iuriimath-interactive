# Verification record

Current refinement verified on 2026-12-03 with Node 22.21.1 and Quarto 1.8.27. The PDF companion was built and inspected earlier with TeX Live 2025; it was not regenerated in this UI/content refinement.

## Repeatable checks

```sh
npm ci
npm test
npm run build
npm run check:site
```

- **43 tests passed, 0 failed.** The suite covers the mathematical examples and edge cases, rectangular arithmetic, eigenspaces, reconstruction and powers, exact flow examples, and numerical stability classification. It now includes positive and negative real parts as small as 10⁻¹⁶ and a saddle exercise with coefficients of 10⁻²⁰⁰.
- DOM regressions initialize all **10 experiments and 14 exercises**. They exercise presets, slider changes, independent state, resets, finite-input handling, invalid dimensions, row/column highlighting, all correct-answer paths, hints, solutions, feedback clearing, and focus preservation on matrix selection.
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
