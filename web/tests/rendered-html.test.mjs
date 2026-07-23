import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Nobel research atlas", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Nobel Research Atlas<\/title>/i);
  assert.match(html, /Read the prizes/);
  assert.match(html, /Compare the science/);
  assert.match(html, /Lecture slide decks/);
  assert.match(html, /The Nobel Prize in Chemistry 2025/);
  assert.match(html, /Metal–Organic Frameworks \(MOFs\)/);
  assert.match(html, /molecular-scale rooms/);
  assert.match(html, /class="card-tags"/);
  assert.match(html, /材料科学/);
  assert.match(html, /多孔材料/);
  assert.match(html, /催化/);
  assert.match(html, /概念构想/);
  assert.match(html, /奖金份额/);
  assert.doesNotMatch(html, /class="card-footer"/);
  assert.doesNotMatch(html, /No slides confirmed/);
  assert.doesNotMatch(html, /Share 1\/3/);
  assert.doesNotMatch(html, /relation:independent/);
  assert.doesNotMatch(html, /archived locally|logical sources|P0 slide decks/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
  assert.doesNotMatch(html, /react-loading-skeleton/);
});
