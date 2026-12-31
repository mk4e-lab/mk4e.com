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

test("SLOGANS 覆盖 9 种语言且文案非空", () => {
  assert.equal(SLOGANS.length, 9);
  assert.deepEqual(
    SLOGANS.map((s) => s.lang),
    ["en", "zh-Hans", "zh-Hant", "ja", "ko", "es", "fr", "de", "ru"],
  );
  for (const slogan of SLOGANS) {
    assert.ok(slogan.text.trim().length > 0, `${slogan.lang} 文案为空`);
  }
  assert.equal(SLOGANS.find((s) => s.lang === "zh-Hans").text, "创造，为了每一个人。");
});

test("nextIndex 环形递增", () => {
  assert.equal(nextIndex(0, 9), 1);
  assert.equal(nextIndex(8, 9), 0);
});

test("首屏渲染英文并设置 html lang", () => {
  const { el, doc, stop } = setup();
  assert.equal(el.textContent, "Make, for everyone.");
  assert.equal(doc.documentElement.lang, "en");
  assert.equal(el.classList.contains("is-out"), false);
  stop();
});

test("每个间隔先淡出，淡出结束后切换文案再淡入", () => {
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

test("循环一圈后回到英文", () => {
  const { clock, el, doc, stop } = setup();

  for (let i = 0; i < SLOGANS.length; i += 1) {
    clock.tick(3500);
    clock.tick(600);
  }

  assert.equal(el.textContent, "Make, for everyone.");
  assert.equal(doc.documentElement.lang, "en");
  stop();
});

test("reduced motion 下不做淡出，直接切换", () => {
  const { clock, el, doc, stop } = setup({ reducedMotion: true });

  clock.tick(3500);
  assert.equal(el.classList.contains("is-out"), false);
  assert.equal(el.textContent, "创造，为了每一个人。");
  assert.equal(doc.documentElement.lang, "zh-Hans");
  stop();
});

test("stop 之后不再切换", () => {
  const { clock, el, stop } = setup();

  stop();
  clock.tick(3500);
  clock.tick(600);

  assert.equal(el.textContent, "Make, for everyone.");
});
