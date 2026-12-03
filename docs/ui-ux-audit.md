# UI, interaction, and teaching audit

Scope: all four published lessons, homepage, directory and subject pages, shared JavaScript/CSS, Quarto navigation, footer, tests, and deployment configuration. Reviewed before refinement on 2026-12-03.

## Findings and implementation priorities

1. Navigation exposes only a directory link. Add a shallow, click-operated Lessons dropdown linking the directory, subject, and four published lessons. Preserve Quarto/Bootstrap keyboard, Escape, outside-click, and collapsed-navigation behavior rather than writing another menu engine. Future subjects remain labeled coming soon in the directory/homepage, outside the menu.
2. Native selects have two separate visual implementations. Share a chevron, padding, contrast, focus, and minimum touch target while retaining actual select elements. Preset labels and some experiment labels are too small; increase them. Pinning of the header remains required.
3. Matrix result tables replace their buttons on selection, losing focus. Restore focus to the replacement entry for keyboard/touch activation. Highlight the source row/column when inspecting multiplication, not just the destination cell.
4. Exercise validation only checks blanks. Reject nonfinite values, clear stale correctness when a student edits an answer, distinguish helpful feedback states, and identify exercise context directly in each question. Provide optional self-explanations rather than pretending a text explanation can be automatically graded.
5. Eigenvalue derivation compresses the role of the identity and singularity. Add motivation before naming eigenvectors, a complete worked eigenvector calculation verified by substitution, and explain why independent eigenvectors need not be perpendicular. Add prediction disclosures, focused experiment prompts, and reflection in all four lessons.
6. Eigenvector reveal draws hardcoded endpoints outside the adaptive graph window. Clip geometric series to a plot viewport and use its actual range for revealed lines. Separate compact spectrum labels from the full numeric readout to prevent crowding.
7. Dynamic MathJax requests can race under rapid parameter changes. Serialize work for each container and discard superseded updates. Preserve local rendering and a plain-text fallback.
8. Continuous-time classification currently treats small nonzero real parts as zero, and saddle verification rejects small negative determinants. Preserve signs rather than imposing an unrelated absolute cutoff. Add regression tests for these cases.
9. Body text, interactive panels, tables, and mobile grids need explicit width constraints and localized mathematical overflow. Use common reading width, form boundaries, panel spacing, table scroll containers, and motion rules in both themes. Verify actual rendered output where tool access permits.

No framework change, paid services, user tracking, or unpublished lessons are needed. Existing content and numerical modules should be refined rather than replaced.
