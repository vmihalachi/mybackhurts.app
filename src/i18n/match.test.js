import { expect, test } from "vite-plus/test";
import { languages } from "./languages";
import { matchLanguage } from "./match";

/** The code picked for a browser's language list, against the languages the page is published in. */
const pick = (...tags) => matchLanguage(languages, tags)?.code;

test("Traditional Chinese browsers stay on English, also through the bare zh they list next", () => {
  // Chrome's and Firefox's list for Traditional Chinese.
  expect(pick("zh-TW", "zh", "en-US", "en")).toBe("en");
  expect(pick("zh-HK", "zh", "en")).toBe("en");
  expect(pick("zh-Hant-TW", "en")).toBe("en");
  expect(pick("zh-MO", "zh")).toBeUndefined();
  expect(pick("zh-TW")).toBeUndefined();
});

test("Simplified Chinese browsers get Simplified", () => {
  expect(pick("zh-CN", "zh", "en")).toBe("zh-Hans");
  expect(pick("zh-Hans-CN")).toBe("zh-Hans");
  expect(pick("zh")).toBe("zh-Hans");
  // Simplified first: a later Traditional tag takes nothing back.
  expect(pick("zh-CN", "zh-TW")).toBe("zh-Hans");
});

test("an alias counts like the code, with or without a region", () => {
  expect(pick("nn-NO", "en")).toBe("nb");
  expect(pick("nn", "en")).toBe("nb");
  expect(pick("no", "en")).toBe("nb");
  expect(pick("no-NO", "en")).toBe("nb");
  expect(pick("nb-NO", "nb", "no", "nn", "en-US", "en")).toBe("nb");
});

test("a regional tag gets its base language, and a code its own entry in any case", () => {
  expect(pick("pt-PT", "pt", "en")).toBe("pt-BR");
  expect(pick("fr-CA", "en")).toBe("fr");
  expect(pick("en-GB")).toBe("en");
  // What the switcher saves, and what a path or a hand-typed tag may look like.
  expect(pick("zh-Hans")).toBe("zh-Hans");
  expect(pick("PT-br")).toBe("pt-BR");
});

test("the first tag that names a published language wins; none gives nothing", () => {
  expect(pick("el-GR", "it-IT", "en")).toBe("it");
  expect(pick("el-GR", "he")).toBeUndefined();
  expect(pick()).toBeUndefined();
});
