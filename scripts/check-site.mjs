import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseHTML } from "linkedom";
const root = resolve(fileURLToPath(new URL("../_site", import.meta.url)));
async function walk(path) {
  const files = await readdir(path, { withFileTypes: true });
  return (
    await Promise.all(
      files.map((entry) =>
        entry.isDirectory()
          ? walk(resolve(path, entry.name))
          : [resolve(path, entry.name)],
      ),
    )
  ).flat();
}
const files = await walk(root),
  pages = files.filter(
    (file) =>
      file.endsWith(".html") &&
      !relative(root, file).startsWith("assets/") &&
      !relative(root, file).startsWith("site_libs/"),
  );
const issues = [];
for (const file of pages) {
  const { document } = parseHTML(await readFile(file, "utf8"));
  if (document.querySelectorAll("main h1").length !== 1)
    issues.push(`${relative(root, file)} needs one main heading`);
  const menu = document.querySelector(".navbar .dropdown-menu");
  const menuLinks = [...(menu?.querySelectorAll("a") || [])];
  if (!menuLinks.some(link => link.textContent.trim() === "Browse all lessons") ||
      menuLinks.some(link => !/(?:\/|index\.html)$/.test(link.getAttribute("href") || "")))
    issues.push(`${relative(root, file)} needs a catalog/subject menu without individual lesson links`);
  for (const node of document.querySelectorAll("[href],[src]")) {
    const value = node.getAttribute("href") ?? node.getAttribute("src");
    if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) continue;
    const path = decodeURIComponent(value.split(/[?#]/)[0]);
    if (!path) continue;
    const destination = path.startsWith("/")
      ? resolve(root, "." + path)
      : resolve(dirname(file), path);
    if (!destination.startsWith(root + "/") && destination !== root) {
      issues.push(`Escaping resource: ${value}`);
      continue;
    }
    try {
      await stat(destination);
    } catch {
      issues.push(`${relative(root, file)}: missing ${value}`);
    }
  }
  if (file.includes("/linear-algebra/") && !file.endsWith("/index.html")) {
    for (const selector of [
      ".lesson-path",
      ".prediction details",
      ".reflection textarea",
      ".reflection details",
    ])
      if (!document.querySelector(selector))
        issues.push(`${relative(root, file)} missing ${selector}`);
  }
}
if (issues.length) {
  issues.forEach((issue) => console.error(issue));
  process.exitCode = 1;
} else
  console.log(
    `Site audit passed: ${pages.length} pages; headings, lesson menus, local resources, prediction disclosures, and reflection controls.`,
  );
