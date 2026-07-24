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
  assert.match(html, /Inspired by brilliance/);
  assert.match(html, /Imagine beyond/);
  assert.match(html, /Lecture slide decks/);
  assert.match(html, /The Nobel Prize in Chemistry 2025/);
  assert.match(html, /Metal–Organic Frameworks \(MOFs\)/);
  assert.match(html, /molecular-scale rooms/);
  assert.match(html, /class="card-tags"/);
  assert.match(html, /材料科学/);
  assert.match(html, /多孔材料/);
  assert.match(html, /催化/);
  assert.match(html, /概念 · 理论/);
  assert.match(html, /实验 · 实证/);
  assert.match(html, /工程 · 成熟/);
  assert.match(html, /奖金份额/);
  assert.match(html, /Laureates · Who did what\?/);
  assert.match(html, /class="laureate-grid" data-count="3"/);
  assert.doesNotMatch(html, /Contribution at a glance/);
  assert.doesNotMatch(html, /文件树仍是资料的主要组织方式/);
  assert.match(
    html,
    /Demonstrated stable gas adsorption and developed flexible MOFs/,
  );
  assert.match(html, /class="work-reader"/);
  assert.match(html, /aria-label="阅读 Susumu Kitagawa 的官方 Work"/);
  assert.doesNotMatch(html, /class="card-footer"/);
  assert.doesNotMatch(html, /class="work-details"/);
  assert.doesNotMatch(html, /class="work-select"/);
  assert.doesNotMatch(html, /class="work-reader-tabs"/);
  assert.doesNotMatch(html, />阅读官方 Work</);
  assert.doesNotMatch(html, /No slides confirmed/);
  assert.doesNotMatch(html, /Share 1\/3/);
  assert.doesNotMatch(html, /relation:independent/);
  assert.doesNotMatch(html, /archived locally|logical sources|P0 slide decks/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
  assert.doesNotMatch(html, /react-loading-skeleton/);
});
