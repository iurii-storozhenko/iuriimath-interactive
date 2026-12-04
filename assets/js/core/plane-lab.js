import { matrixLab, action } from "./matrix-ui.js";
import { graph } from "./plot-utils.js";
export function planeLab(id, title, instructions, axes) {
  const lab = matrixLab(id, title, instructions);
  if (!lab) return null;
  const plot = document.createElement("div");
  plot.className = "plot";
  plot.style.width = "100%";
  lab.workspace.append(plot);
  return { ...lab, g: graph(plot, title, 4, axes) };
}
export function presetButtons(parent, entries, apply, reset) {
  const group = document.createElement("div");
  group.className = "presets";
  parent.append(group);
  entries.forEach(([name, value]) => action(group, name, () => apply(value)));
  action(group, "Reset experiment", reset);
  return group;
}
