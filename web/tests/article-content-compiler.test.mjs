import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { compileArticleContent } from "../scripts/article-compiler.mjs";

function write(root, relativePath, value) {
  const destination = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, value);
}

function fixture(articleBody) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nobel-article-"));
  write(
    root,
    "config/article-tags.yaml",
    "x-ray:\n  labels:\n    zh-CN: X 射线\n    en: X-ray\n",
  );
  write(root, "prizes/physics/1915/prize.json", "{}\n");
  write(
    root,
    "analysis/demo-writing/sources.yaml",
    `sources:
  - id: nobel-physics-1915
    type: nobel-official
    title: The Nobel Prize in Physics 1915
    publisher: Nobel Prize
    year: 1915
    url: https://www.nobelprize.org/prizes/physics/1915/summary/
`,
  );
  write(
    root,
    "analysis/demo-writing/datasets/forecast.yaml",
    `id: demo-forecast
schema: forecast-matrix
items:
  - id: operando
    horizon: 5y
    bottleneck: 缺少共同时间轴
    enablers:
      - quick-xas
    indicator: 能够预测留出扰动
    failure: 更换反应池后解释消失
    confidence: high
    sources:
      - nobel-physics-1915
`,
  );
  write(root, "analysis/demo-writing/draft.md", articleBody);
  return root;
}

const frontmatter = `---
id: demo.zh-CN
translation_key: demo
locale: zh-CN
slug: demo
title: 测量如何改变问题
summary: 一篇用于验证确定性文章构建的短文。
tags:
  - x-ray
status: draft
order: 10
---
`;

test("compiles stable citations, embeds, and prize backlinks", () => {
  const root = fixture(`${frontmatter}
# 测量如何改变问题

## X 射线 ^xray

官方材料连接了 [[prize:physics/1915|Bragg 父子的工作]]。[@nobel-physics-1915] ^bragg-link

> [!forecast] 可检验预测
> 时间分辨方法会形成共同时间轴。
>
> confidence:: high
> indicator:: 能够预测留出扰动
> failure:: 更换反应池后解释消失
> basis:: [@nobel-physics-1915]

[[dataset:demo-forecast]]
`);
  try {
    const compiled = compileArticleContent(root);
    assert.equal(compiled.articles.length, 1);
    assert.equal(compiled.articles[0].toc[0].id, "xray");
    assert.equal(
      compiled.backlinks_by_prize["physics/1915"][0].source_block_id,
      "bragg-link",
    );
    assert.equal(
      compiled.citations_by_source["nobel-physics-1915"][0].article_id,
      "demo.zh-CN",
    );
    assert.equal(
      compiled.articles[0].blocks.at(-1).type,
      "dataset",
    );
  } finally {
    fs.rmSync(root, { force: true, recursive: true });
  }
});

test("rejects a prize link without a stable block id", () => {
  const root = fixture(`${frontmatter}
# 测量如何改变问题

## X 射线 ^xray

参见 [[prize:physics/1915|Bragg 父子的工作]]。
`);
  try {
    assert.throws(
      () => compileArticleContent(root),
      /requires a stable \^block-id/,
    );
  } finally {
    fs.rmSync(root, { force: true, recursive: true });
  }
});

test("rejects a forecast callout without failure criteria", () => {
  const root = fixture(`${frontmatter}
# 测量如何改变问题

## X 射线 ^xray

> [!forecast] 可检验预测
> 时间分辨方法会形成共同时间轴。
>
> confidence:: high
> indicator:: 能够预测留出扰动
> basis:: [@nobel-physics-1915]
`);
  try {
    assert.throws(
      () => compileArticleContent(root),
      /forecast callout requires failure::/,
    );
  } finally {
    fs.rmSync(root, { force: true, recursive: true });
  }
});

test("rejects a relative link to an authoring-only file", () => {
  const root = fixture(`${frontmatter}
# 测量如何改变问题

## X 射线 ^xray

完整材料见 [研究底稿](research-map.md)。
`);
  try {
    assert.throws(
      () => compileArticleContent(root),
      /relative Markdown link "research-map\.md" is not public/,
    );
  } finally {
    fs.rmSync(root, { force: true, recursive: true });
  }
});
