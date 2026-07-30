# 方法迁移扩展审查：第十七批

日期：2026-07-30

本批只审查一条可进入 UI 的候选路线：

> C. elegans 发育遗传学 / RNAi / microRNA

## 判断

**进入 UI，但不画方向性传承。**

这条路线的价值不在于把三项 Nobel 排成时间线，而在于区分三个层次：

1. `C. elegans` 如何把发育时间与细胞命运变成可追踪的遗传表型；
2. 外加 double-stranded RNA 如何强制关闭匹配的 mRNA；
3. 内源 microRNA 如何用同类细胞机器微调多个基因网络。

## 逐边审查

### `topic:genetics-genomics — medicine-2002`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2002 medicine press release
- 结论：C. elegans 是把细胞谱系、发育时间和 programmed cell death
  变成可遗传分析问题的模型系统。

### `topic:genetics-genomics — medicine-2006`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2006 medicine summary、popular information
- 结论：外加 double-stranded RNA 会按序列特异地清除对应 mRNA，形成
  可操作的 gene-silencing 扰动。

### `topic:genetics-genomics — medicine-2024`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2024 medicine summary、press release
- 结论：microRNA 是内源、翻译后、网络化的基因调控机制，而不是简单的
  “弱版 RNAi”。

### `medicine-2002 — medicine-2024`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2002 medicine summary、2024 medicine press release
- 结论：2024 官方材料明确说明 Ambros 与 Ruvkun 曾在 2002 获奖者
  Horvitz 的实验室研究 C. elegans 发育时间突变体。这支持模型系统与人员环境
  的直接联系，不支持把 2002 获奖贡献画成 microRNA 的方法前身。

### `medicine-2002 — medicine-2006`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2002 Brenner facts、2006 popular information
- 结论：两项工作共享 C. elegans 模型系统；2006 官方材料没有直接回溯
  2002 Nobel，因此只做跨来源综合。

### `medicine-2006 — medicine-2024`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2006 medicine popular information、2024 medicine press release
- 结论：两边官方材料都支持 microRNA 与 RNAi 共用小 RNA 沉默机器，2024
  材料也直接点名 2006 Nobel。但 microRNA 发现发表于 1993，RNAi 发现发表于
  1998，而获奖顺序相反；箭头会混淆发现时间、获奖时间和机制关系。

## 用户价值

- 同一模型生物可以先把表型变成遗传问题，再承载不同的调控机制发现。
- RNAi 是研究者施加的强扰动，microRNA 是细胞内生的调控网络；二者回答的
  科学问题不同。
- “共享 Dicer / RISC 等机器”不自动等于直接传承，适合训练读者区分机制相似、
  实验策略与历史因果。

## 可能误导

- 2002 medicine 的获奖贡献是发育调控与 programmed cell death，不是
  microRNA。
- 2006 的关键实验以外加 dsRNA 触发沉默，不能把所有小 RNA 调控都称作 RNAi。
- 获奖年份不能作为发现顺序；本路线尤其会产生反向时间错觉。
- 人员共处与模型共享不等于方法继承。

## 缺失证据

- 当前官方材料不足以支持 `2002 → 2006` 的直接 Nobel 回溯。
- 当前官方材料不足以给 `2006 ↔ 2024` 指定单一历史方向。
- 若以后要公开更细的 Dicer、Argonaute、RISC 机制节点，需要补充逐机制的官方
  来源，不能只凭名词共现展开。

## UI 结论

- 进入 UI，优先级 23。
- 采用四节点三角布局：一个方法概念、一个模型系统、两类小 RNA 机制。
- 六条边全部无箭头；直接跨奖项方向性桥接数为 0。
- 右侧详情明确显示“模型与人员环境”“共享模型”“共享机制”三种不同关系。
