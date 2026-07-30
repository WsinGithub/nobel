# 方法迁移局部图谱：第四批候选审查

日期：2026-07-30

本批验证两种不适合画成线性传承的产品形态：

1. 一种分析方法支撑多个发现，并在扩大对象范围后自身获奖；
2. 多种合成工具解决同一大问题的不同子问题与权衡。

## 1. 质谱：小分子 → 同位素 / 碳簇 → 生物大分子

UI 判断：以方法扇出进入。

核心证据均来自
`prizes/chemistry/2002/sources/popular-information_2026-07-27.html`：

- 质谱基础形成于十九世纪末，J. J. Thomson 在 1912 年报告小分子分析；
- 1934 年氘发现与 1996 年富勒烯发现直接依赖质谱分析；
- 把质谱用于生物大分子长期受制于如何让大分子完整进入气相；
- Fenn 的电喷雾与 Tanaka 的软激光解吸突破了这一对象尺度瓶颈。

公开关系：

- `topic:instrumentation-detection — physics-1906`：语境关系。2002 材料链接
  Thomson 的 1906 获奖页，但 1906 官方授奖贡献是气体导电与电子研究，不得
  改写为“发明质谱”。
- `topic:instrumentation-detection — chemistry-1934`：质谱支撑氘发现。
- `topic:instrumentation-detection — chemistry-1996`：质谱支撑富勒烯发现。
- `topic:instrumentation-detection — chemistry-2002-ms`：软解吸大分子质谱。
- `physics-1906 → chemistry-2002-ms`：经审校的历史阅读方向。它表达官方
  材料从 Thomson 小分子分析讲到大分子扩展，不主张 1906 获奖工作直接传承
  到 2002。

为什么没有直接跨奖项桥接：

- 2002 材料明确连接了人物、方法史与旧奖项，但 1906 奖的获奖贡献不是质谱；
- 1934、1996 是依赖质谱的发现，不是 2002 方法奖的前身；
- 因此本路线有强官方关系，却仍保持 `direct_cross_prize_bridges: 0`。

节点建模说明：

- `chemistry-2002-ms` 是 analysis pilot 内的奖项侧面节点，指向同一个
  `prizes/chemistry/2002/prize.json`；
- 它只展示 Fenn–Tanaka 质谱半奖；原有 `chemistry-2002` 继续展示 Wüthrich
  NMR 半奖；
- 这是临时产品验证，不是正式 schema。

覆盖：4/4 个代表奖项，12 个节点级官方来源引用，5/5 条 curated 关系，
0 条直接跨奖项回溯。

## 2. 碳骨架构建工具箱

路线：

`Grignard / Diels–Alder / Wittig / Metathesis → 钯交叉偶联`

UI 判断：以并行工具箱进入。

核心证据来自
`prizes/chemistry/2010/sources/popular-information_2026-07-27.html`：

- 官方材料把 1912 Grignard、1950 Diels–Alder、1979 Wittig、2005
  olefin metathesis 与 2010 palladium cross-coupling 放在获得 Nobel
  认可的碳—碳键构建方法家族中；
- 材料进一步说明 Grignard 试剂的高反应性会在复杂分子中产生不可预测反应
  和副产物；
- 钯让两个碳原子在较温和条件下会合，减少副产物并提高多步合成效率。

公开关系：

- `topic:synthesis — chemistry-2010`：钯交叉偶联属于合成工具。
- `chemistry-1912 → chemistry-2010`：经审校的方向性比较，表示从高反应性
  到更温和精确的权衡，不表示单一传承。
- `chemistry-1950 — chemistry-2010`：并行碳键工具家族。
- `chemistry-1979 — chemistry-2010`：并行碳键工具家族。
- `chemistry-2005 — chemistry-2010`：并行碳键工具家族。

卡片必须保留的问题差异：

- Grignard：如何活化碳；代价是高反应性与选择性压力。
- Diels–Alder：如何一次构建六元环。
- Wittig：如何把羰基转成位置可控的双键。
- Metathesis：如何重组已有双键的配对关系。
- Palladium cross-coupling：如何在复杂底物中温和、精确地连接碳片段。

可能误导：

- 2010 官方材料的“五项 Nobel 方法”是工具家族，不是五代连续升级；
- 1950、1979、2005 与 2010 之间没有在已审查材料中建立直接传承；
- 1912 奖还包含 Sabatier 氢化部分，1979 奖还包含 Brown 有机硼部分；路线
  卡片只显示与碳键工具箱相关的 Grignard 与 Wittig 侧面。

覆盖：5/5 个代表奖项，15 个节点级官方来源引用，5/5 条 curated 关系，
0 条直接跨奖项回溯。
