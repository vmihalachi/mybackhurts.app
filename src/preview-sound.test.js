import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { languages } from "./i18n/languages";

const root = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const button = read("index.html").match(/<button[^>]*class="preview-sound"[\s\S]*?<\/button>/)[0];

// Voice Control and Dragon users say the words on the button, so its accessible name has to contain them (WCAG 2.5.3,
// axe's label-content-name-mismatch). The button shows "Sound off" or "Sound on": that text is its name in every
// language. Its name changes with the state, so it is a plain button with no aria-pressed: a toggle whose name also
// changes says the state twice and reads "Sound off, not pressed" while the film is muted (WAI-ARIA APG, Button).
test("the sound button is named by the words it shows", () => {
  const tag = button.match(/<button[^>]*>/)[0];
  expect(tag).not.toMatch(/aria-label(ledby)?=/);
  expect(tag).not.toMatch(/aria-pressed/);
  const words = [...button.matchAll(/<span data-sound="(off|on)"([^>]*)>([^<]*)<\/span>/g)];
  expect(words.map(([, state, attributes, text]) => [state, attributes.trim(), text])).toEqual([
    ["off", "", "{{preview.soundOff}}"],
    ["on", "", "{{preview.soundOn}}"],
  ]);
});

test("the sound button's state is not aria-pressed in the script or the styles", () => {
  const script = read("src/main.js");
  const sync = script.match(/const syncSound = \(\) => \{[\s\S]*?\n {2}\};/)[0];
  expect(sync).not.toMatch(/aria-pressed/);
  expect(sync).toMatch(/previewSound\.classList\.toggle\("sound-on", !previewVideo\.muted\)/);
  expect(read("src/style.css")).not.toMatch(/\.preview-sound\[aria-pressed/);
});

test("every language has the sound button's words as plain text", () => {
  for (const { code } of languages) {
    const { preview } = JSON.parse(read(`src/i18n/${code}.json`));
    for (const key of ["soundOff", "soundOn"]) {
      expect(preview[key], `${code} preview.${key}`).toMatch(/^[^<>&]+$/);
    }
  }
});
