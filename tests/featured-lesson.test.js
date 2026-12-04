import test from "node:test";
import assert from "node:assert/strict";
import { setup } from "./helpers/dom.js";
import {
  featuredLessons,
  chooseFeaturedLesson,
  initFeaturedLesson,
} from "../assets/js/core/featured-lesson.js";

const html =
  '<html><body><main><a data-hero-lesson-link href="lessons/linear-algebra/eigenvalues.html">Explore eigenvalues</a><figure class="hero-visual"><svg viewBox="0 0 400 320" aria-labelledby="hero-graph-title"></svg><figcaption></figcaption></figure><section data-featured-lesson="eigenvalues"><h2 id="featured-title">Eigenvalues</h2><p data-featured-description></p><div data-featured-meta></div><a data-featured-link>Explore the lesson</a><div class="feature-aside"></div></section></main></body></html>';
function memory() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
}

test("all eight published lessons can be selected and the previous lesson is excluded", () => {
  assert.equal(featuredLessons.length, 8);
  featuredLessons.forEach((lesson, i) =>
    assert.equal(chooseFeaturedLesson(null, () => i / featuredLessons.length).id, lesson.id),
  );
  for (const previous of featuredLessons)
    for (const sample of [0, 0.2, 0.5, 0.8, 0.999999])
      assert.notEqual(
        chooseFeaturedLesson(previous.id, () => sample).id,
        previous.id,
      );
});

test("each selection keeps the homepage title, counts, formula, CTA, and accessible illustration consistent", async () => {
  for (let i = 0; i < featuredLessons.length; i++) {
    const { document } = setup(html);
    const api = initFeaturedLesson(document, {
      storage: memory(),
      random: () => i / featuredLessons.length,
    });
    const lesson = featuredLessons[i];
    assert.equal(api.lesson().id, lesson.id);
    assert.equal(initFeaturedLesson(document), api);
    assert.equal(
      document.querySelector("#featured-title").textContent,
      lesson.title,
    );
    assert.equal(
      document.querySelector("[data-featured-description]").textContent,
      lesson.description,
    );
    const href = `lessons/linear-algebra/${lesson.id}.html`;
    assert.equal(
      document.querySelector("[data-featured-link]").getAttribute("href"),
      href,
    );
    assert.equal(
      document.querySelector("[data-hero-lesson-link]").getAttribute("href"),
      href,
    );
    assert.equal(
      document.querySelector("[data-hero-lesson-link]").textContent,
      lesson.cta,
    );
    assert.deepEqual(
      [...document.querySelectorAll("[data-featured-meta] span")].map(
        (el) => el.textContent,
      ),
      [
        `${lesson.experiments} experiments`,
        `${lesson.exercises} exercises`,
        lesson.level,
      ],
    );
    assert.equal(
      document.querySelector(".feature-aside").querySelectorAll("p").length,
      lesson.points.length,
    );
    assert.equal(
      document.querySelector("#hero-graph-title").textContent,
      lesson.caption,
    );
    assert.equal(
      document.querySelector("figcaption").textContent,
      lesson.caption,
    );
    assert.equal(document.querySelectorAll("svg title").length, 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.ok(
      document
        .querySelector(".featured-formula")
        .textContent.includes(lesson.formula),
    );
    api.cleanup();
  }
});

test("refreshes and restored pages choose a different lesson; blocked storage does not break the homepage", () => {
  const storage = memory();
  const first = setup(html);
  const a = initFeaturedLesson(first.document, { storage, random: () => 0 });
  const before = a.lesson().id;
  a.cleanup();
  const second = setup(html);
  const b = initFeaturedLesson(second.document, { storage, random: () => 0 });
  assert.notEqual(b.lesson().id, before);
  const restored = new second.window.Event("pageshow");
  restored.persisted = true;
  const previous = b.lesson().id;
  second.window.dispatchEvent(restored);
  assert.notEqual(b.lesson().id, previous);
  const after = b.lesson().id;
  b.cleanup();
  second.window.dispatchEvent(restored);
  assert.equal(b.lesson().id, after);
  const third = setup(html);
  const c = initFeaturedLesson(third.document, {
    storage: {
      getItem() {
        throw Error("blocked");
      },
      setItem() {
        throw Error("blocked");
      },
    },
    random: () => 0,
  });
  assert.ok(
    third.document.querySelector("[data-featured-link]").getAttribute("href"),
  );
  c.cleanup();
  const ordinary = setup(
    "<html><body><main>A lesson page</main></body></html>",
  );
  assert.equal(initFeaturedLesson(ordinary.document), null);
});
