/** A language's own tags, lowercased: its code and its aliases. */
const tagsOf = (language) =>
  [language.code, ...(language.aliases ?? [])].map((tag) => tag.toLowerCase());

/**
 * The language for a list of wanted tags, most wanted first (`navigator.languages`, or a saved code), by the
 * rule `languages.ts` gives for the root page's redirect: a tag gets the language whose code or alias it is,
 * then the one of its base language (`pt-PT` gets `pt-BR`), unless the tag starts with one of that language's
 * `notFor`. Nothing when no tag names a language.
 */
export function matchLanguage(languages, wantedTags) {
  // A language stays out once a tag it isn't for was named: zh-TW, then the bare zh browsers list after it,
  // must not reach Simplified.
  const out = new Set();
  for (const wanted of wantedTags) {
    const lower = wanted.toLowerCase();
    const base = lower.split("-")[0];
    for (const language of languages)
      if (language.notFor?.some((tag) => lower.startsWith(tag))) out.add(language);
    const open = languages.filter((language) => !out.has(language));
    const found =
      open.find((language) => tagsOf(language).includes(lower)) ??
      open.find((language) => tagsOf(language).includes(base)) ??
      open.find((language) => language.code.toLowerCase().split("-")[0] === base);
    if (found) return found;
  }
  return undefined;
}
