export const SLOGANS = [
  { lang: "en", text: "Make, for everyone." },
  { lang: "zh-Hans", text: "创造，为了每一个人。" },
  { lang: "zh-Hant", text: "創造，為了每一個人。" },
  { lang: "ja", text: "つくる、すべての人のために。" },
  { lang: "ko", text: "만들기, 모두를 위해." },
  { lang: "es", text: "Crear, para todos." },
  { lang: "fr", text: "Créer, pour tous." },
  { lang: "de", text: "Machen, für alle." },
  { lang: "ru", text: "Творить — для каждого." },
];

export const INTERVAL_MS = 3500;
export const FADE_MS = 600;

export function nextIndex(current, length) {
  return (current + 1) % length;
}

/**
 * Rotate the slogan on a fixed interval.
 * Timers and document are injectable so the logic can be tested without a DOM.
 * Returns a stop function.
 */
export function startRotation({
  el,
  slogans = SLOGANS,
  intervalMs = INTERVAL_MS,
  fadeMs = FADE_MS,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
  doc = typeof document !== "undefined" ? document : undefined,
}) {
  let index = 0;
  let tickTimer = null;
  let fadeTimer = null;

  const reducedMotion =
    doc?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  function render(i) {
    const slogan = slogans[i];
    el.textContent = slogan.text;
    if (doc) doc.documentElement.lang = slogan.lang;
  }

  function advance() {
    index = nextIndex(index, slogans.length);

    if (reducedMotion) {
      render(index);
      return;
    }

    el.classList.add("is-out");
    fadeTimer = setTimer(() => {
      fadeTimer = null;
      render(index);
      el.classList.remove("is-out");
    }, fadeMs);
  }

  function schedule() {
    tickTimer = setTimer(() => {
      advance();
      schedule();
    }, intervalMs);
  }

  render(0);
  if (slogans.length > 1) schedule();

  return function stop() {
    if (tickTimer !== null) clearTimer(tickTimer);
    if (fadeTimer !== null) clearTimer(fadeTimer);
    tickTimer = null;
    fadeTimer = null;
  };
}

if (typeof document !== "undefined") {
  const el = document.getElementById("slogan");
  if (el) startRotation({ el });
}
