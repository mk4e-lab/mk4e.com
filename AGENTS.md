# mk4e.com repo conventions

- Commit messages and code comments must be written in English only.
- Specs and plans are written in Chinese (see global AGENTS.md).
- No build step, no dependencies: the site is plain static files under `public/`.
- Deploy with `npm run deploy` (wrangler), assets from `public/`.
- Verify changes with `npm test` before committing.
