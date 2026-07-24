import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, "..");
const catalogPath = path.join(webRoot, "app", "data", "catalog.json");
const assetRoot = path.join(webRoot, "public", "prize-assets");

async function loadCatalog() {
  return JSON.parse(await readFile(catalogPath, "utf8"));
}

function collectForbiddenKeys(value, location = "$", matches = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectForbiddenKeys(item, `${location}[${index}]`, matches),
    );
    return matches;
  }
  if (!value || typeof value !== "object") {
    return matches;
  }
  const forbidden = new Set([
    "archived",
    "generated_from",
    "priority",
    "source_counts",
  ]);
  for (const [key, child] of Object.entries(value)) {
    if (forbidden.has(key)) {
      matches.push(`${location}.${key}`);
    }
    collectForbiddenKeys(child, `${location}.${key}`, matches);
  }
  return matches;
}

test("reader catalog excludes canonical maintenance metadata", async () => {
  const catalog = await loadCatalog();
  assert.deepEqual(collectForbiddenKeys(catalog), []);
});

test("derived overview asset directory contains only referenced files", async () => {
  const catalog = await loadCatalog();
  const expected = catalog.prizes
    .flatMap((prize) =>
      prize.display.figure
        ? [path.basename(prize.display.figure.src)]
        : [],
    )
    .sort();
  const actual = (await readdir(assetRoot, { withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(actual, expected);
});
