# AGENTS.md — mybackhurts.app

The landing page of mybackhurts (public). The app's private repository mounts this one as a submodule at
`landing/`, and most changes are made from there (its `AGENTS.md`, `localization` skill and `scripts/verify.sh`
cover this page). Commit and push here first, then commit the new submodule pointer in the app repository.

- `index.html` is a `{{key}}` template filled from `src/i18n/<code>.json`; add new strings to `en.json` and
  translate them through the app repository's `localization` skill.
- `app-data/app.json` is a snapshot of the app's exercises and default interval. A build inside the app
  repository rewrites it; a standalone build (CI here) reads it. Never edit it by hand.
- No third-party scripts, fonts or requests: the CSP in the generated `_headers` has `connect-src 'none'`.
- Before pushing: `npm run check` (`vp check`, `vp test run`, `vp build`, `laching-landing check`, then the site
  check). `deploy.yml` runs the same steps and deploys `main` to Cloudflare.
- `npm run site-check` (`scripts/site-check.mjs`, copy verbatim from `agent-setup`, never edit here)
  fails a built `dist` on text under 17px (14px inside a drawing), a range-syntax media query or a template
  tell. An exception goes in `site-check.json` with a `why` that says whose decision it is.

## Vite+

`vp <name>` runs a built-in. `vp run <name>` runs the project script or task.
Use the full check above after changes. See `node_modules/vite-plus/docs` or `vp env doctor` for setup issues.
