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

test("reader catalog exposes normalized card concepts and three research lenses", async () => {
  const catalog = await loadCatalog();
  assert.deepEqual(
    catalog.cluster_axes.map((axis) => axis.id),
    ["domain", "method", "application"],
  );

  for (const prize of catalog.prizes) {
    assert.ok(prize.display.tags.length >= 1);
    assert.ok(prize.display.tags.length <= 3);
    assert.equal(
      prize.display.tags.filter((tag) => tag.role === "primary").length,
      1,
    );
    assert.equal(prize.display.tags[0].axis, "domain");
    for (const tag of prize.display.tags) {
      assert.equal(typeof tag.id, "string");
      assert.equal(typeof tag.label, "string");
      assert.ok(["domain", "method", "application"].includes(tag.axis));
      assert.ok(["primary", "supporting"].includes(tag.role));
      assert.ok(catalog.clusters.some((cluster) => cluster.id === tag.id));
    }
  }
});

test("statistical concept relations are identified as co-occurrence", async () => {
  const catalog = await loadCatalog();
  for (const cluster of catalog.clusters) {
    for (const relation of cluster.related) {
      assert.equal(relation.relation, "co-occurrence");
      assert.ok(relation.shared_prize_count >= 2);
      assert.notEqual(relation.id, cluster.id);
    }
  }
});
