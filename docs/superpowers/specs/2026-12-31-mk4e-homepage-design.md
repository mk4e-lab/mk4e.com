# mk4e.com homepage design (Spec)

Date: 2026-12-31
Status: approved

## Goal

First step of the mk4e (Make, for everyone) initiative: a minimal homepage that
shows nothing but the slogan in the center of the page, rotating through
different languages.

Success criteria:

- Opening `https://mk4e.com` immediately shows one centered slogan — no nav, no
  footer, no extra elements
- The slogan rotates every 3.5s with a cross-fade, cycling through 9 languages
- No build step, no dependencies, plain static files served by Cloudflare
- Under `prefers-reduced-motion: reduce` the text swaps instantly with no fade

## Slogan copy

| Language | Code | Text |
|---|---|---|
| English | `en` | Make, for everyone. |
| Simplified Chinese | `zh-Hans` | 创造，为了每一个人。 |
| Traditional Chinese | `zh-Hant` | 創造，為了每一個人。 |
| Japanese | `ja` | つくる、すべての人のために。 |
| Korean | `ko` | 만들기, 모두를 위해. |
| Spanish | `es` | Crear, para todos. |
| French | `fr` | Créer, pour tous. |
| German | `de` | Machen, für alle. |
| Russian | `ru` | Творить — для каждого. |

No language label is shown; only the slogan text.

## Technical approach

- Layout: all site files live in `public/`, which is the deployed assets directory
  - `public/index.html`: the single page, `<h1>` holds the slogan
  - `public/styles.css`: centered layout, system light/dark palette, cross-fade
  - `public/main.js`: ES module holding the slogan table and the rotation logic
- Typography: `system-ui` stack only — the browser picks the locale-appropriate
  CJK font from `<html lang>` (so `zh-Hant` punctuation renders centered)
- Rotation: `startRotation()` adds `is-out` every `intervalMs`, swaps the text and
  `<html lang>` after `fadeMs`, then removes `is-out`
- Testability: `nextIndex()` and `startRotation()` take timers and document via
  dependency injection, so they can be unit tested in Node with a fake clock
- Tests: `node --test tests/` (Node's built-in runner, zero dependencies)
- Worker: `src/worker.js` returns a 301 to `https://mk4e.com` for `http://`
  requests and for `www.mk4e.com` (path and query preserved), otherwise serves
  the assets via the `ASSETS` binding
- Repository: GitHub `mk4e-lab/mk4e.com`, `main` branch
- Deployment: Cloudflare (Pages is now part of Workers), assets from `public/`,
  custom domains `mk4e.com` and `www.mk4e.com`; Git integration (Workers Builds)
  deploys on push to `main` with `npx wrangler deploy`; local `npm run deploy`
  is only a fallback
- Conventions: commit messages and code comments are English only; specs and
  plans are English only

## Non-goals

- No navigation, footer, extra pages, CMS, or i18n routing for now
- No analytics, comments, or subscriptions
- No CI beyond the Cloudflare Workers Builds integration
