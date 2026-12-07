import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { languages } from "./i18n/languages";

const root = join(import.meta.dirname, "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const grid = html.match(/<div\s[^>]*\bid="move-grid"[^>]*>/)[0];
const attribute = (name) => grid.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

// On a phone the moves are a sideways strip (`overflow-x: auto` in style.css) of cards with nothing focusable in
// them. Safari never puts a scroller like that in the tab order, so the grid has to be a named tab stop itself,
// or a keyboard user sees the first card and can't reach the rest.
test("the moves strip is a named tab stop a keyboard can scroll", () => {
  expect(attribute("tabindex")).toBe("0");
  expect(attribute("role")).toBe("region");
  const key = attribute("aria-label")?.match(/^\{\{([\w.]+)\}\}$/)?.[1];
  expect(key).toBeDefined();
  for (const { code } of languages) {
    const locale = JSON.parse(readFileSync(join(root, `src/i18n/${code}.json`), "utf8"));
    const label = key.split(".").reduce((node, part) => node?.[part], locale);
    expect(typeof label === "string" && /^[^<>&]+$/.test(label), `${code}: ${key}`).toBe(true);
  }
});
