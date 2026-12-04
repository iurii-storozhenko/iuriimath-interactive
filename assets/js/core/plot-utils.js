let plotId = 0;
const NS = "http://www.w3.org/2000/svg";
export function svgNode(name, attrs = {}) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}
export function graph(parent, label, range = 4, axes = null) {
  const svg = svgNode("svg", {
    viewBox: "0 0 400 400",
    role: "img",
    "aria-label": label,
    class: "graph",
  });
  const clipId = `plot-clip-${++plotId}`;
  parent.append(svg);
  let R = range;
  let labelLayer = null;
  const pos = ([x, y]) => [200 + (x * 180) / R, 200 - (y * 180) / R];
  const add = (name, attrs) => {
    const n = svgNode(name, attrs);
    if (name !== "text") n.setAttribute("clip-path", `url(#${clipId})`);
    if (name === "text") (labelLayer || svg).append(n);
    else if (labelLayer) svg.insertBefore(n, labelLayer);
    else svg.append(n);
    return n;
  };
  return {
    svg,
    pos,
    describe(text) {
      svg.setAttribute("aria-label", `${label}. ${text}`);
    },
    clear(r = R) {
      R = r;
      svg.replaceChildren();
      const defs = svgNode("defs");
      const clip = svgNode("clipPath", { id: clipId });
      clip.append(svgNode("rect", { x: 20, y: 20, width: 360, height: 360 }));
      defs.append(clip);
      svg.append(defs);
      labelLayer = svgNode("g", { class: "plot-labels" });
      svg.append(labelLayer);
      for (let i = -4; i <= 4; i++) {
        const p = (i * R) / 4;
        this.line([-R, p], [R, p], "grid-line");
        this.line([p, -R], [p, R], "grid-line");
      }
      const end = R * 0.98,
        head = R * 0.05,
        half = R * 0.025;
      this.line([-R, 0], [end, 0], "axis");
      this.line([0, -R], [0, end], "axis");
      this.path(
        [
          [end - head, half],
          [end, 0],
          [end - head, -half],
        ],
        "axis-arrow",
      );
      this.path(
        [
          [-half, end - head],
          [0, end],
          [half, end - head],
        ],
        "axis-arrow",
      );
      this.text(
        [R * 0.8, -R * 0.12],
        axes?.[0] ?? (label.includes("Complex") ? "Re λ" : "x"),
      );
      this.text(
        [R * 0.08, R * 0.86],
        axes?.[1] ?? (label.includes("Complex") ? "Im λ" : "y"),
      );
      for (const value of [-R / 2, R / 2]) {
        const tick = Number(value.toPrecision(3)).toString();
        this.text([value, -R * 0.1], tick, "middle");
        this.text([-R * 0.06, value], tick, "end");
      }
      this.text([-R * 0.95, -R * 0.95], `range ±${Number(R.toPrecision(3))}`);
    },
    line(a, b, cls) {
      const [x1, y1] = pos(a),
        [x2, y2] = pos(b);
      return add("line", { x1, y1, x2, y2, class: cls });
    },
    path(points, cls, close = false) {
      return add("path", {
        d:
          points
            .map((p, i) => `${i ? "L" : "M"}${pos(p).join(",")}`)
            .join(" ") + (close ? "Z" : ""),
        class: cls,
      });
    },
    vector(v, cls) {
      this.line([0, 0], v, cls);
      const n = Math.hypot(...v);
      if (n) {
        const u = v.map((x) => x / n),
          size = R * 0.055;
        this.path(
          [
            [
              v[0] - size * u[0] + size * 0.5 * u[1],
              v[1] - size * u[1] - size * 0.5 * u[0],
            ],
            v,
            [
              v[0] - size * u[0] - size * 0.5 * u[1],
              v[1] - size * u[1] + size * 0.5 * u[0],
            ],
          ],
          cls,
        );
      }
    },
    point(v) {
      const [cx, cy] = pos(v);
      add("circle", { cx, cy, r: 5, fill: "var(--accent-primary)" });
    },
    text(p, text, anchor = "start") {
      const [x, y] = pos(p);
      const n = add("text", { x, y, "text-anchor": anchor });
      n.textContent = text;
    },
  };
}
