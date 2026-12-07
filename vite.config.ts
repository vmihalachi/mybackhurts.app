import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { companionLanding, scriptJson, type Locale } from "@laching/landing";
import { defineConfig } from "vite-plus";
import { assertLandingMatchesApp } from "./app-sync";
import { socialAssetsPlugin } from "./og/render";
import { defaultLanguageCode, languages, type LanguageCode } from "./src/i18n/languages";

const root = __dirname;
const locales = Object.fromEntries(
  languages.map(({ code }) => [
    code,
    JSON.parse(readFileSync(resolve(root, `src/i18n/${code}.json`), "utf8")),
  ]),
) as Record<LanguageCode, any>;

const siteUrl = "https://mybackhurts.app";
/** The App Store listing (Mac, iPhone and iPad). */
const appStoreUrl = "https://apps.apple.com/app/id6817265333";
/** The Microsoft Store listing (Partner Center product 9NT3SV8SQ3KD). */
const microsoftStoreUrl = "https://apps.microsoft.com/detail/9NT3SV8SQ3KD";
/** The FAQ's questions, in `index.html`'s order (`faq.<topic>Question`, `faq.<topic>Answer`). */
const faqTopics = ["schedule", "counting", "office", "call"];

/**
 * The footer's `{{moreFrom}}`: the owner's other apps, each by the name its own landing writes, and Laching. The other
 * landings carry the same list; the plugin leaves out the entry whose `url` is this `siteUrl`, so mybackhurts needs no
 * tagline here. Each sibling's root URL sends a first-time visitor to their own language.
 */
const moreFrom = {
  apps: [
    { name: "mybackhurts", url: "https://mybackhurts.app" },
    {
      name: "Mister Pagliacci",
      url: "https://pagliacci.app",
      tagline: (locale: Locale) => String(locale.footer.taglines.pagliacci),
    },
    {
      name: "sunnysays",
      url: "https://sunnysays.app",
      tagline: (locale: Locale) => String(locale.footer.taglines.sunnysays),
    },
  ],
  label: (locale: Locale) => String(locale.footer.moreFrom),
  builtOn: {
    url: "https://vmihalachi.github.io/laching/",
    label: (locale: Locale) => String(locale.footer.builtOn),
  },
};

/**
 * A language's words for the 404 page's `.more-from` block. The page is built in English and swaps to the visitor's
 * language in `src/not-found.js`, which finds each tagline by its app's link.
 */
const notFoundMoreFrom = (locale: Locale) => ({
  label: moreFrom.label(locale),
  taglines: Object.fromEntries(
    moreFrom.apps.flatMap(({ url, tagline }) => (tagline ? [[url, tagline(locale)]] : [])),
  ),
  builtOn: moreFrom.builtOn.label(locale),
});

const entities: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"' };
/**
 * A locale string as text: its tags dropped (again until none is left, so a removal can't join a new one) and its
 * named entities decoded.
 */
const plainText = (html: string) => {
  let text = html;
  let previous;
  do {
    previous = text;
    text = text.replace(/<[^>]*>/g, "");
  } while (text !== previous);
  return text.replace(/&(\w+);/g, (match, name) => entities[name] ?? match);
};

/**
 * The page's plumbing (every language's home page from `index.html`, the legal pages' links, the sitemap, the
 * `_headers` with its CSP) is Laching's (`@laching/landing`); what's here is mybackhurts' data: its languages and
 * URLs, the store buttons' links, the preview video and poster, and its own social cards (`og/render.ts`, which
 * also renders the printable posters).
 */
const landing = companionLanding({
  root,
  siteUrl,
  appStoreUrl,
  languages,
  defaultLanguageCode,
  locales,
  // Written in English first; translated once Search Console shows it bringing visitors.
  pages: [{ page: "break-reminder-apps", languages: ["en"] }],
  // What `laching-landing check` holds every legal page, in every language, to: each store's name (Google Play has
  // no public listing yet, so no button either) and each platform as the pages write it. They change no page.
  stores: { apple: appStoreUrl, microsoft: microsoftStoreUrl, google: null },
  platforms: ["Mac", "Windows", "iPhone", "iPad", "Android"],
  placeholders: (key, language) => {
    switch (key) {
      case "appStoreUrl":
        return appStoreUrl;
      case "microsoftStoreUrl":
        return microsoftStoreUrl;
      case "posterUrl":
        return `/poster/${language.code}.pdf`;
      // Made by apple/scripts/landing-film-web.sh; Vite hashes them into /assets.
      case "previewVideo":
        return `/src/preview/${language.code}.mp4`;
      // The film's frame at data-poster-time, as a 1280 px WebP (AVIF would need Safari 16; the site supports 15).
      case "previewPoster":
        return `/src/preview/${language.code}.webp`;
      // Reenie Beanie draws Latin only: the Japanese, Korean and Chinese pages write their notes in system
      // faces (style.css), so only the other pages preload it.
      case "handFontPreload":
        return /^(ja|ko|zh)\b/.test(language.code)
          ? ""
          : '<link rel="preload" href="/src/fonts/ReenieBeanie.woff2" as="font" type="font/woff2" crossorigin />';
      case "runtimeJson":
        return scriptJson(locales[language.code as LanguageCode].runtime);
      case "notFoundJson":
        return scriptJson(
          Object.fromEntries(
            languages.map(({ code }) => [
              code,
              {
                ...locales[code].notFound,
                moreFrom: notFoundMoreFrom(locales[code]),
                navAria: locales[code].nav.ariaLabel,
                wordmarkAria: locales[code].nav.wordmarkAria,
              },
            ]),
          ),
        );
      default:
        return undefined;
    }
  },
  // The site's name for search results, the app with its store listings, and the FAQ as it reads on the page.
  jsonLd: (language, locale) => ({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "mybackhurts",
        url: `${siteUrl}/`,
        inLanguage: language.code,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#app`,
        name: "mybackhurts",
        description: locale.meta.description,
        applicationCategory: "HealthApplication",
        operatingSystem: "macOS, iOS, iPadOS, Windows",
        inLanguage: language.code,
        url: `${siteUrl}${language.path}`,
        image: `${siteUrl}/og-${language.code}.png`,
        installUrl: appStoreUrl,
        sameAs: [appStoreUrl, microsoftStoreUrl],
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: "Vlad Mihalachi", url: "https://vmihalachi.com" },
      },
      {
        "@type": "FAQPage",
        inLanguage: language.code,
        mainEntity: faqTopics.map((topic) => ({
          "@type": "Question",
          name: plainText(locale.faq[`${topic}Question`]),
          acceptedAnswer: { "@type": "Answer", text: plainText(locale.faq[`${topic}Answer`]) },
        })),
      },
    ],
  }),
  moreFrom,
  // The preview videos, same origin.
  csp: { mediaSrc: "'self'" },
  // Browsers' built-in PDF viewers are blocked by the page CSP, so the posters get their own. The posters are
  // kept out of search: each language's reads alike to Google, which flagged them as duplicates of one another.
  headers: [
    [
      "/poster/*",
      [
        "! Content-Security-Policy",
        "Content-Security-Policy: frame-ancestors 'none'",
        "X-Robots-Tag: noindex",
      ],
    ],
  ],
  extraPlugins: [
    socialAssetsPlugin({
      ogDir: resolve(root, "og"),
      iconPath: resolve(root, "public/favicon.svg"),
      locales,
      // The comparison page (English only) has its own card; its og:image points at og-break-reminder-apps.png.
      pageCards: [
        {
          name: "break-reminder-apps",
          lang: "en",
          og: JSON.parse(readFileSync(resolve(root, "break-reminder-apps/og.json"), "utf8")),
        },
      ],
    }),
  ],
});

// After companionLanding's own check that every locale has the default's keys.
assertLandingMatchesApp({ landingRoot: root, locales, sourceLanguage: defaultLanguageCode });

export default defineConfig({
  ...landing,
  // The shared site check is a byte-identical copy of agent-setup's (which compares the two), so it keeps that
  // repository's formatting.
  fmt: { ignorePatterns: ["scripts/site-check.mjs"] },
  // Only this checkout's tests: the default pattern would also run the copies in agent worktrees under .claude/.
  test: { include: ["src/**/*.test.js"] },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
