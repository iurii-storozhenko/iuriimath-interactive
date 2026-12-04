import { initCatalog } from "./catalog.js";
import { initLessonSharing } from "./sharing.js";
import { initSearchMath } from "./search-math.js";
import { initResponsiveLayout } from "./responsive.js";
import { initFeaturedLesson } from "./featured-lesson.js";
// Quarto/Bootstrap owns dropdown behavior. Add semantics, current-page state,
// and mobile disclosure cleanup without a competing menu implementation.
const instances = new WeakMap();
export function enhanceNavigation(doc = document) {
  if (instances.has(doc)) return instances.get(doc);
  const listeners = [];
  const listen = (node, type, callback) => {
    node?.addEventListener(type, callback);
    if (node) listeners.push(() => node.removeEventListener(type, callback));
  };
  doc.querySelector("main")?.setAttribute("tabindex", "-1");
  doc.querySelectorAll("main table:not(.matrix-table)").forEach((table) => {
    if (table.parentElement.classList.contains("table-scroll")) return;
    const wrapper = doc.createElement("div");
    wrapper.className = "table-scroll";
    wrapper.tabIndex = 0;
    wrapper.setAttribute("role", "region");
    wrapper.setAttribute(
      "aria-label",
      table.querySelector("caption")?.textContent ||
        "Reference table; scroll horizontally if needed",
    );
    table.before(wrapper);
    wrapper.append(table);
  });
  const toggles = doc.querySelectorAll(".quarto-color-scheme-toggle");
  const syncTheme = () => {
    const dark = doc.body.classList.contains("quarto-dark");
    toggles.forEach((toggle) => {
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", String(dark));
      toggle.setAttribute("aria-label", "Dark theme");
      toggle.setAttribute(
        "title",
        dark ? "Switch to light theme" : "Switch to dark theme",
      );
    });
  };
  syncTheme();
  const activateWithSpace = (event) => {
    if (event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
    }
  };
  toggles.forEach((toggle) => listen(toggle, "keydown", activateWithSpace));
  const observer = new doc.defaultView.MutationObserver(syncTheme);
  observer.observe(doc.body, { attributes: true, attributeFilter: ["class"] });
  const collapse = doc.querySelector("#navbarCollapse"),
    trigger = doc.querySelector(".navbar-toggler");
  const location = doc.defaultView.location;
  const normalize = (path) => path.replace(/\/index\.html$/, "/");
  doc.querySelectorAll(".navbar .dropdown-toggle").forEach((toggle) => {
    toggle.setAttribute("role", "button");
    listen(toggle, "keydown", activateWithSpace);
    if (location?.href) {
      let active = false;
      toggle
        .closest(".dropdown")
        .querySelectorAll(".dropdown-item[href]")
        .forEach((link) => {
          const target = new URL(link.getAttribute("href"), location.href);
          const current =
            target.origin === location.origin &&
            normalize(target.pathname) === normalize(location.pathname);
          const subject = /\/lessons\/[^/]+\/(?:index\.html)?$/.test(target.pathname);
          const inSubject = subject && target.origin === location.origin &&
            location.pathname.startsWith(target.pathname.replace(/index\.html$/, ""));
          link.classList.toggle("active", current || inSubject);
          if (inSubject) active = true;
          if (current) {
            link.setAttribute("aria-current", "page");
            active = true;
          } else link.removeAttribute("aria-current");
        });
      toggle.classList.toggle("active", active);
    }
  });
  trigger?.removeAttribute("role");
  listen(collapse, "keydown", (event) => {
    if (event.key !== "Escape" || !collapse.classList.contains("show")) return;
    if (collapse.querySelector(".dropdown-menu.show")) return; // Close the submenu first via Bootstrap.
    trigger?.click();
    trigger?.focus();
  });
  const cleanup = () => {
    observer.disconnect();
    listeners.forEach((remove) => remove());
    instances.delete(doc);
  };
  instances.set(doc, cleanup);
  return cleanup;
}
if (typeof document !== "undefined") {
  enhanceNavigation();
  initLessonSharing();
  initSearchMath();
  initResponsiveLayout();
  initFeaturedLesson();
  initCatalog();
}
