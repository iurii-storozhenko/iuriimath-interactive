import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync(
  new URL("../assets/css/main.css", import.meta.url),
  "utf8",
);
const parse = (selector) =>
  Object.fromEntries(
    [
      ...css
        .match(new RegExp(selector + "\\s*\\{([^}]+)"))[1]
        .matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g),
    ].map((match) => [match[1], match[2]]),
  );
function luminance(hex) {
  const channels = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return channels.reduce(
    (sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i],
    0,
  );
}
function contrast(a, b) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
}
test("primary, secondary, feedback, and accent text meet AA contrast in both palettes", () => {
  const light = parse(":root"),
    dark = { ...light, ...parse("body\\.quarto-dark") };
  for (const [theme, colors] of Object.entries({ light, dark }))
    for (const bg of ["background", "surface", "surface-raised"]) {
      for (const fg of [
        "text-primary",
        "text-secondary",
        "accent-primary",
        "accent-secondary",
        "success",
        "warning",
        "error",
      ])
        assert.ok(
          contrast(colors[fg], colors[bg]) >= 4.5,
          `${theme} ${fg} on ${bg}`,
        );
      assert.ok(
        contrast(colors["control-border"], colors[bg]) >= 3,
        `${theme} control boundary on ${bg}`,
      );
    }
});
