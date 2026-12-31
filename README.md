# mk4e.com

**Make, for everyone.** — a minimal homepage that shows nothing but the slogan
in the center of the page, rotating through 9 languages.

## Layout

```
public/                     site root (deployed assets)
  index.html
  styles.css
  main.js                   slogan table + rotation logic (ES module)
src/worker.js               worker entry: 301 www.mk4e.com -> mk4e.com, else assets
tests/                      unit tests (node:test, zero dependencies)
docs/superpowers/specs/     design docs
wrangler.jsonc              Cloudflare deployment config
```

## Development

```bash
npm run serve        # preview on a local static server
npm test             # run unit tests
npm run preview      # run with wrangler dev
```

## Deployment

Hosted on Cloudflare (Pages, now part of Workers) with static assets served
from `public/`, custom domains `mk4e.com` and `www.mk4e.com`.

```bash
npm run deploy       # wrangler deploy
```

## Notes

- No framework, no dependencies, no build step
- Rotates every 3.5s with a 600ms cross-fade; instant swap under
  `prefers-reduced-motion: reduce`
- Follows the system light/dark color scheme
- Updates `<html lang>` on every rotation
- `www.mk4e.com` answers with a 301 redirect to `mk4e.com` (path and query kept)
