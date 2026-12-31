import test from "node:test";
import assert from "node:assert/strict";
import { SLOGANS, nextIndex, startRotation } from "../public/main.js";

function createClock() {
  let now = 0;
  const timers = [];

  return {
    setTimer(fn, ms) {
      const timer = { at: now + ms, fn, cancelled: false, fired: false };
      timers.push(timer);
      return timer;
    },
    clearTimer(timer) {
      if (timer) timer.cancelled = true;
    },
    tick(ms) {
      now += ms;
      let due;
      while (
        (due = timers
          .filter((t) => !t.cancelled && !t.fired && t.at <= now)
          .sort((a, b) => a.at - b.at)[0])
      ) {
        due.fired = true;
        due.fn();
      }
    },
  };
}

function createEl() {
  const classes = new Set();
  return {
    textContent: "",
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
  };
}

function createDoc(reducedMotion = false) {
  return {
    documentElement: { lang: "" },
    matchMedia: () => ({ matches: reducedMotion }),
  };
}

function setup({ reducedMotion = false, intervalMs = 3500, fadeMs = 600 } = {}) {
  const clock = createClock();
  const el = createEl();
  const doc = createDoc(reducedMotion);
  const stop = startRotation({
    el,
    doc,
    intervalMs,
    fadeMs,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  return { clock, el, doc, stop };
}

test("SLOGANS covers 9 languages with non-empty text", () => {
  assert.equal(SLOGANS.length, 9);
  assert.deepEqual(
    SLOGANS.map((s) => s.lang),
    ["en", "zh-Hans", "zh-Hant", "ja", "ko", "es", "fr", "de", "ru"],
  );
  for (const slogan of SLOGANS) {
    assert.ok(slogan.text.trim().length > 0, `${slogan.lang} has empty text`);
  }
  assert.equal(SLOGANS.find((s) => s.lang === "zh-Hans").text, "创造，为了每一个人。");
});

test("nextIndex wraps around", () => {
  assert.equal(nextIndex(0, 9), 1);
  assert.equal(nextIndex(8, 9), 0);
});

test("renders English first and sets html lang", () => {
  const { el, doc, stop } = setup();
  assert.equal(el.textContent, "Make, for everyone.");
  assert.equal(doc.documentElement.lang, "en");
  assert.equal(el.classList.contains("is-out"), false);
  stop();
});

test("fades out, then swaps text and fades back in", () => {
  const { clock, el, doc, stop } = setup();

  clock.tick(3500);
  assert.equal(el.classList.contains("is-out"), true);
  assert.equal(el.textContent, "Make, for everyone.");

  clock.tick(600);
  assert.equal(el.classList.contains("is-out"), false);
  assert.equal(el.textContent, "创造，为了每一个人。");
  assert.equal(doc.documentElement.lang, "zh-Hans");

  stop();
});

test("returns to English after a full cycle", () => {
  const { clock, el, doc, stop } = setup();

  for (let i = 0; i < SLOGANS.length; i += 1) {
    clock.tick(3500);
    clock.tick(600);
  }

  assert.equal(el.textContent, "Make, for everyone.");
  assert.equal(doc.documentElement.lang, "en");
  stop();
});

test("swaps immediately when reduced motion is preferred", () => {
  const { clock, el, doc, stop } = setup({ reducedMotion: true });

  clock.tick(3500);
  assert.equal(el.classList.contains("is-out"), false);
  assert.equal(el.textContent, "创造，为了每一个人。");
  assert.equal(doc.documentElement.lang, "zh-Hans");
  stop();
});

test("stops rotating after stop()", () => {
  const { clock, el, stop } = setup();

  stop();
  clock.tick(3500);
  clock.tick(600);

  assert.equal(el.textContent, "Make, for everyone.");
});
