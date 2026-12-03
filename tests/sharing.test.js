import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "./helpers/dom.js";
import {
  initLessonSharing,
  lessonShareData,
  socialShareLinks,
} from "../assets/js/core/sharing.js";
const html =
  '<html><head><title>Page title</title></head><body><main><h1>Eigenvalues and Eigenvectors</h1><nav class="lesson-path">Linear algebra</nav><p>Lesson content</p></main></body></html>';
function page() {
  const result = setup(html);
  result.window.location = new URL(
    "https://example.com/interactive/lessons/eigenvalues.html?answer=3#practice",
  );
  return result;
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
test("lesson sharing strips query/fragment, preserves deployment paths, and uses configured canonical URL", () => {
  const { document } = page();
  assert.equal(
    lessonShareData(document).url,
    "https://example.com/interactive/lessons/eigenvalues.html",
  );
  const canonical = document.createElement("link");
  canonical.rel = "canonical";
  canonical.href =
    "https://iuriimath.com/interactive/lessons/linear-algebra/eigenvalues.html";
  document.head.append(canonical);
  assert.equal(lessonShareData(document).url, canonical.href);
});
test("copy and email controls use the lesson title and link; initialization is idempotent", async () => {
  const { document } = page();
  const copied = [];
  const bars = initLessonSharing(document, {
    clipboard: { writeText: async (value) => copied.push(value) },
  });
  assert.equal(bars.length, 1);
  assert.equal(initLessonSharing(document, {}).length, 0);
  assert.equal(bars[0].querySelector(".share-native").hidden, true);
  bars[0].querySelector(".share-copy").click();
  await settle();
  assert.deepEqual(copied, [
    "https://example.com/interactive/lessons/eigenvalues.html",
  ]);
  assert.equal(
    bars[0].querySelector(".share-status").textContent,
    "Link copied.",
  );
  const email = new URL(
    bars[0].querySelector(".share-email").getAttribute("href"),
  );
  assert.match(
    email.searchParams.get("subject"),
    /Eigenvalues and Eigenvectors/,
  );
  assert.match(
    email.searchParams.get("body"),
    /https:\/\/example.com\/interactive\/lessons\/eigenvalues.html/,
  );
});
test("native sharing sends only the configured payload, cancellation does not copy", async () => {
  const { document } = page();
  let shared,
    copies = 0;
  const bars = initLessonSharing(document, {
    share: async (value) => {
      shared = value;
      throw Object.assign(new Error("Cancelled"), { name: "AbortError" });
    },
    clipboard: { writeText: async () => copies++ },
  });
  const button = bars[0].querySelector(".share-native");
  assert.equal(button.hidden, false);
  button.click();
  await settle();
  assert.equal(shared.title, "Eigenvalues and Eigenvectors");
  assert.ok(!shared.url.includes("answer="));
  assert.equal(copies, 0);
  assert.equal(button.disabled, false);
});
test("blocked clipboard exposes a selectable link instead of false success", async () => {
  const { document } = page();
  const [bar] = initLessonSharing(document, {
    clipboard: {
      writeText: async () => {
        throw Error("Blocked");
      },
    },
  });
  bar.querySelector(".share-copy").click();
  await settle();
  assert.equal(bar.querySelector(".share-fallback").hidden, false);
  assert.equal(
    bar.querySelector(".share-status").textContent,
    "Copy the link below.",
  );
  assert.equal(document.activeElement, bar.querySelector("input"));
});
test("no lesson controls are added to ordinary pages", () => {
  const { document, window } = setup(
    "<html><body><main><h1>Home</h1></main></body></html>",
  );
  window.location = new URL("https://example.com/");
  assert.deepEqual(initLessonSharing(document, {}), []);
});

test("social share links preserve Unicode titles and encode each provider's lesson URL", () => {
  const data = {
    title: "Matrices & vectors: λ, +, and spaces",
    url: "https://example.com/interactive/lesson.html",
  };
  const links = new Map(
    socialShareLinks(data).map(({ name, url }) => [name, new URL(url)]),
  );
  assert.deepEqual(
    [...links.keys()],
    ["Facebook", "LinkedIn", "WhatsApp", "X"],
  );
  assert.equal(links.get("Facebook").hostname, "www.facebook.com");
  assert.equal(links.get("Facebook").searchParams.get("u"), data.url);
  assert.equal(links.get("LinkedIn").pathname, "/sharing/share-offsite/");
  assert.equal(links.get("LinkedIn").searchParams.get("url"), data.url);
  assert.equal(
    links.get("WhatsApp").searchParams.get("text"),
    `${data.title}\n${data.url}`,
  );
  assert.equal(links.get("X").searchParams.get("url"), data.url);
  assert.equal(
    links.get("X").searchParams.get("text"),
    `${data.title} — IuriiMath Interactive`,
  );
});
test("the bottom sharing bar exposes secure direct social links without embedded widgets", () => {
  const { document } = page();
  const bars = initLessonSharing(document, {});
  for (const bar of bars) {
    const links = [...bar.querySelectorAll(".share-social")];
    assert.equal(links.length, 4);
    for (const link of links) {
      assert.equal(link.target, "_blank");
      assert.match(link.rel, /noopener/);
      assert.match(link.rel, /noreferrer/);
      assert.match(link.getAttribute("aria-label"), /opens in a new tab/);
      assert.ok(
        !decodeURIComponent(link.getAttribute("href")).includes("answer="),
      );
    }
    assert.equal(bar.querySelectorAll("script,iframe,img").length, 0);
  }
});

test("sharing appears only at the bottom and every icon retains an accessible name", () => {
  const { document } = page();
  const [bar] = initLessonSharing(document, {});
  assert.equal(document.querySelectorAll(".lesson-share").length, 1);
  assert.equal(document.querySelector(".lesson-share-top"), null);
  assert.equal(document.querySelector("main").lastElementChild, bar);
  assert.equal(bar.querySelectorAll(".share-icon").length, 7);
  for (const control of bar.querySelectorAll(".share-icon")) {
    assert.ok(control.getAttribute("aria-label"));
    assert.ok(control.title);
    const icon = control.querySelector(".bi");
    assert.ok(icon);
    assert.equal(icon.getAttribute("aria-hidden"), "true");
  }
  assert.ok(bar.querySelector('[data-network="facebook"] .bi-facebook'));
  assert.ok(bar.querySelector('[data-network="linkedin"] .bi-linkedin'));
  assert.ok(bar.querySelector('[data-network="whatsapp"] .bi-whatsapp'));
  assert.ok(bar.querySelector('[data-network="x"] .bi-twitter-x'));
});
