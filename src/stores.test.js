import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";
import { storeFor } from "./stores.js";

test.each([
  [{ userAgentData: { platform: "Android" }, platform: "Linux armv8l" }, "google"],
  [{ platform: "Linux armv8l", userAgent: "Mozilla/5.0 (Android 16; Mobile)" }, "google"],
  [{ platform: "Win32" }, "windows"],
  [{ platform: "iPhone" }, "apple"],
  [{ platform: "MacIntel" }, "apple"],
  [{ userAgentData: { platform: "Chrome OS" }, platform: "Linux x86_64" }, null],
  [{ platform: "Linux x86_64" }, null],
  [{}, null],
])("visitor %j leads with %s", (visitor, expected) => {
  expect(storeFor(visitor)).toBe(expected);
});

test("both sets of download links offer every store even without JavaScript", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const groups = [...html.matchAll(/<div class="store-buttons">([\s\S]*?)<\/div>/g)];
  expect(groups).toHaveLength(2);
  for (const [, group] of groups) {
    expect([...group.matchAll(/data-store="(\w+)"/g)].map(([, name]) => name)).toEqual([
      "apple",
      "windows",
      "google",
    ]);
    expect(group).not.toContain("<svg");
  }
});
