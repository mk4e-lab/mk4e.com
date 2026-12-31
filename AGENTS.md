# mk4e.com repo conventions

- Commit messages and code comments must be written in English only.
- Specs and plans (docs/superpowers/) must be written in English only.
- No build step, no dependencies: the site is plain static files under `public/`.
- Deploy via Cloudflare Workers Builds on push to `main`; `npm run deploy` is a
  fallback only.
- Verify changes with `npm test` before committing.
