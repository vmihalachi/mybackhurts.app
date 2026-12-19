# mybackhurts.app

The landing page of [mybackhurts](https://mybackhurts.app), an app for Mac, Windows, iPhone, iPad and Android that reminds
you to stand up and move, and can count your reps from the webcam without anything leaving your device.

The app itself lives in a private repository; this page is open source. It's plain HTML, CSS and a little
JavaScript, built with [Vite+](https://viteplus.dev/) into one page per language (17 of them), with no
third-party scripts, fonts or requests (`connect-src 'none'`).

## Build

```sh
vp install
vp dev      # http://localhost:5173
vp check    # format, lint, type check
vp test run # the tests in src/
vp build    # dist/
```

- `index.html` is a template: `{{key}}` placeholders are filled from `src/i18n/<language>.json`, and the
  build fails when a language is missing a key. The plumbing (a page per language, the legal pages' links,
  the sitemap, `_headers` with the CSP) is [`@laching/landing`](https://www.npmjs.com/package/@laching/landing);
  `vite.config.ts` gives it this page's data: languages, URLs, store links, the preview video and poster,
  and the social cards and posters `og/render.ts` draws.
- `app-data/app.json` is what the page knows about the app: the exercises, their goals and translated
  names, and the default reminder interval. `app-sync.ts` fails the build when a move card disagrees with
  it. In the app repository this repo is mounted at `landing/`, and a build there rewrites the snapshot
  from the app's own files; commit it here when it changes.
- `og/` renders the social cards, icons and the printable poster at build time.
- `break-reminder-apps/` is the comparison page, hand-written and in English only. `og.json` beside it is
  the copy of its own social card, and `SOURCES.md` says where each fact comes from (neither is deployed).
  At the start of each quarter `.github/workflows/review-comparison.yml` opens an issue to re-check it.

## Deploy

`.github/workflows/deploy.yml` checks and builds every push and pull request, and deploys `main` to a
Cloudflare Worker serving static assets (`wrangler.json`, with the headers and CSP in the generated
`_headers`).

## License

The code is MIT; the copy, illustrations, videos and brand are not. See [LICENSE](LICENSE).
