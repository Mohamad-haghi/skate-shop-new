import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const showcasePath = path.join(projectRoot, "src/app/ShowcaseApp.tsx");
const source = readFileSync(showcasePath, "utf8");
const references = [...source.matchAll(/["'](\/skate-shop-new\/[^"']+\.(?:jpe?g|png|webp|svg))["']/gi)]
  .map((match) => match[1]);

if (references.length === 0) {
  console.error("No showcase image references were found.");
  process.exit(1);
}

const missing = references.filter((reference) => {
  const relativeAssetPath = reference.replace(/^\/skate-shop-new\//, "");
  return !existsSync(path.join(projectRoot, "public", relativeAssetPath));
});

if (missing.length > 0) {
  console.error("Missing showcase image assets:");
  for (const reference of missing) console.error(`- public/${reference.replace(/^\/skate-shop-new\//, "")}`);
  process.exit(1);
}

console.log(`Verified ${references.length} showcase image references.`);
