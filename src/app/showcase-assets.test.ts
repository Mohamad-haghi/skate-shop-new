import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const showcaseSource = path.join(projectRoot, "src/app/ShowcaseApp.tsx");

describe("showcase image assets", () => {
  it("keeps every image referenced by the showcase in the public directory", async () => {
    const { readFile } = await import("node:fs/promises");
    const source = await readFile(showcaseSource, "utf8");
    const references = [...source.matchAll(/["'](\/skate-shop-new\/[^"']+\.(?:jpe?g|png|webp|svg))["']/gi)]
      .map((match) => match[1]);

    expect(references.length).toBeGreaterThan(0);

    for (const reference of references) {
      const relativeAssetPath = reference.replace(/^\/skate-shop-new\//, "");
      expect(
        existsSync(path.join(projectRoot, "public", relativeAssetPath)),
        `Missing showcase asset: public/${relativeAssetPath}`
      ).toBe(true);
    }
  });
});
