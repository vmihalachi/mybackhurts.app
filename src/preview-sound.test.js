import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { languages } from "./i18n/languages";

const root = join(import.meta.dirname, "..");
const button = readFileSync(join(root, "index.html"), "utf8").match(
  /<button[^>]*class="preview-sound"[\s\S]*?<\/button>/,
)[0];

// Voice Control and Dragon users say the words on the button, so its accessible name has to contain them (WCAG 2.5.3,
// axe's label-content-name-mismatch). The button shows "Sound off" or "Sound on": that text is its name, and
// aria-pressed carries the state.
test("the sound button is named by the words it shows", () => {
  const tag = button.match(/<button[^>]*>/)[0];
  expect(tag).not.toMatch(/aria-label(ledby)?=/);
  expect(tag).toMatch(/aria-pressed="false"/);
  const words = [...button.matchAll(/<span data-sound="(off|on)"([^>]*)>([^<]*)<\/span>/g)];
  expect(words.map(([, state, attributes, text]) => [state, attributes.trim(), text])).toEqual([
    ["off", "", "{{preview.soundOff}}"],
    ["on", "", "{{preview.soundOn}}"],
  ]);
});

test("every language has the sound button's words as plain text", () => {
  for (const { code } of languages) {
    const { preview } = JSON.parse(readFileSync(join(root, "src/i18n", `${code}.json`), "utf8"));
    for (const key of ["soundOff", "soundOn"]) {
      expect(preview[key], `${code} preview.${key}`).toMatch(/^[^<>&]+$/);
    }
  }
});
