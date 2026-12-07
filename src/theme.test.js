import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "vite-plus/test";

const root = join(import.meta.dirname, "..");
const skip = new Set(["node_modules", "dist", "public", ".claude", ".git"]);

/** Every source page that loads the stylesheet: the home, the 404, the legal pages and the comparison. */
function pages(dir = root) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return skip.has(entry.name) ? [] : pages(path);
    if (!entry.name.endsWith(".html")) return [];
    return readFileSync(path, "utf8").includes('href="/src/style.css"') ? [path] : [];
  });
}

// The block in index.html, byte for byte: the CSP lists the hash of its body, so a copy must not drift.
const themeScript = readFileSync(join(root, "index.html"), "utf8").match(
  /<script>\n\s*\/\/ Apply the saved theme[\s\S]*?<\/script>/,
)[0];

test("every page applies the theme saved on the home page", () => {
  const found = pages();
  expect(found.length).toBeGreaterThan(30);
  const missing = found.filter((path) => !readFileSync(path, "utf8").includes(themeScript));
  expect(missing.map((path) => relative(root, path))).toEqual([]);
});
