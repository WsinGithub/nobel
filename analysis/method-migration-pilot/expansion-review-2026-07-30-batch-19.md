# 方法迁移扩展审查：第十九批

日期：2026-07-30

本批审查：

> 单克隆抗体：可重复探针 → 免疫检查点治疗

## 判断

**进入 UI。**

2018 官方科学背景对 1984 Nobel 有直接、明确且与获奖治疗相关的回溯：

- monoclonal antibody technology 为识别 T-cell 表面分子铺路；
- 该技术也对 2018 年获奖的新治疗至关重要；
- anti-CTLA-4 与 anti-PD-1 把同一类高特异性试剂变成阻断免疫刹车的药物。

因此路线聚焦“可重复生产的识别试剂如何迁移成干预载体”，不引入没有直接
桥接证据的 1972 抗体结构节点。

## 逐边审查

### `topic:immunology — medicine-1984-monoclonal`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：1984 medicine speed read
- 结论：hybridoma 解决“特异但短命”与“永生但未知特异性”的矛盾，使一种
  抗体能按相同质量长期生产。

### `topic:immunology — medicine-2018-ctla4`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2018 Allison facts
- 结论：anti-CTLA-4 阻断 T-cell 负调控，解除早期 activation brake。

### `topic:immunology — medicine-2018-pd1`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2018 Honjo facts
- 结论：anti-PD-1 / PD-L1 阻断另一条抑制通路，在多种晚期肿瘤中产生持久
  反应。

### `medicine-1984-monoclonal → medicine-2018-ctla4`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：1984 speed read、2018 scientific background
- 结论：2018 材料直接点名 1984 Nobel，并说明 monoclonal antibody 既用于
  识别 CTLA-4 等表面分子，也作为阻断这些分子的治疗载体。

### `medicine-1984-monoclonal → medicine-2018-pd1`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：1984 summary、2018 scientific background
- 结论：2018 材料直接回溯 1984 技术，并记述 monoclonal antibody 对 PD-1
  表达定位和后续阻断治疗的作用。

### `medicine-2018-ctla4 — medicine-2018-pd1`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2018 press release、scientific background
- 结论：两者是同一奖中的互补 immune checkpoints，作用阶段、疗效与副作用
  不同；联合使用不代表 PD-1 是 CTLA-4 的升级版。

## 用户价值

- 把“抗体有特异性”与“同一特异性可以工业化复制”区分开。
- 展示实验试剂与药物的边界：同一抗体既能标记 receptor，也能占据 receptor
  并改变信号。
- 解释 checkpoint therapy 的反直觉：药物不直接攻击肿瘤，而是解除 T-cell
  的负调控。
- 对比 CTLA-4 与 PD-1 两条刹车，促使读者追问作用位置、时间与毒性为何不同。

## 可能误导

- 1984 Nobel 同时包含 Jerne 的免疫理论；本节点只显示 Köhler / Milstein 的
  monoclonal-antibody 侧面。
- monoclonal antibody technology 不等于所有现代治疗抗体的完整制造技术栈；
  humanization、transgenic mice、工程化 Fc 等不在本试点展开。
- checkpoint antibodies 不直接识别肿瘤抗原；它们主要作用于免疫负调控。
- CTLA-4 与 PD-1 阻断可导致 autoimmune adverse events，不能只画成功而省略
  解除刹车的代价。

## 缺失证据

- 当前审查没有找到把 1972 chemistry antibody structure 直接回溯到 1984
  hybridoma 或 2018 checkpoint therapy 的官方奖项桥，因此不公开该边。
- 现代临床抗体的 humanization 与生产平台大多没有对应 Nobel 节点；应在详情
  中标为非 Nobel 的关键条件。
- 若以后展开 CTLA-4 / PD-1 联合治疗，需要补充疗效、毒性与适应证的官方来源，
  不能从“联合更强”直接推导普遍优越。

## UI 结论

- 进入 UI，优先级 25。
- 一个 1984 方法节点扇出到两个 2018 治疗侧面。
- 两条跨奖项实线；两个 2018 侧面以无箭头关系并列。
- 右侧详情强调“探针 → blocker”的操作变化和解除免疫刹车的副作用。
