# 方法迁移局部图谱扩展审查（第 43 批）

日期：2026-07-30
候选路线：Graphene——tape exfoliation → optical contrast → AFM → Hall bar → ambipolar / QHE

## 审查结论

**进入 UI。**

2010 scientific background 对这条路线给出了异常清晰的 bottleneck definition：
graphene-like fragments 并不难偶然产生，真正困难的是 isolate sufficiently large
individual sheets、identify、characterize，并验证其 unique 2D properties。

这使路线不再是“胶带制造神奇材料”的趣闻，而是一条完整实验链：

1. sample generation；
2. rare-candidate selection；
3. orthogonal structural confirmation；
4. device integration；
5. property-level verification。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2010 物理奖 | `for groundbreaking experiments regarding the two-dimensional material graphene` | Geim / Novoselov：produce、isolate、identify、characterize graphene，并以 transport experiment 验证二维电子性质 |

Canonical record：
[`prizes/physics/2010/prize.json`](../../prizes/physics/2010/prize.json)

## 官方证据核验

### 1. repeated mechanical exfoliation

- `popular-information` 第 2 页：adhesive tape 重复 10–20 次，flakes 逐渐变薄。
- `scientific-background` 第 5 页：simple but effective Scotch-tape mechanical
  exfoliation，并转移到 silicon substrate。

### 2. oxidized-silicon optical contrast

- `popular-information` 第 2 页：SiO₂ thickness 造成 microscope interference
  colours，使 layer number 可见。
- `scientific-background` 第 5 页：此前 mechanical method 已有人尝试，但未识别
  monolayers；Manchester group 的 optical method 解决 identification。

### 3. AFM confirmation

- `scientific-background` 第 5–6 页：2004 work 包含 AFM characterization；
  图示区分 monolayer、few-layer 与 substrate。
- 因此 optical colour 是筛选，不单独承担最终 structural confirmation。

### 4. Hall-bar device integration

- `scientific-background` 第 5–7 页：few-layer samples 被 pattern 成 Hall bar、
  attached electrodes，并测 longitudinal / Hall resistance 与 gate response。
- 这一步把 microscopy object 转成 electrically interrogable device。

### 5. ambipolar transport / unusual QHE

- `scientific-background` 第 7 页：ambipolar field effect 显示 gate 两侧分别
  electron / hole doping。
- 第 6–7 页：unusual half-integer quantum Hall effect 与 linear Dirac
  dispersion 相符，成为 unique 2D electronic-property evidence。

本地证据：

- [`summary_2026-07-27.html`](../../prizes/physics/2010/sources/summary_2026-07-27.html)
- [`geim-facts_2026-07-27.html`](../../prizes/physics/2010/sources/geim-facts_2026-07-27.html)
- [`novoselov-facts_2026-07-27.html`](../../prizes/physics/2010/sources/novoselov-facts_2026-07-27.html)
- [`popular-information_2026-07-27.pdf`](../../prizes/physics/2010/sources/popular-information_2026-07-27.pdf)
- [`scientific-background_2026-07-27.pdf`](../../prizes/physics/2010/sources/scientific-background_2026-07-27.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| materials science — 五个奖项侧面 | curated-semantic | 无箭头 | 方法归属 |
| tape exfoliation → optical contrast | curated-semantic | 实线 | 官方直接制样—筛选顺序 |
| optical contrast → AFM | curated-semantic | 实线 | candidate selection → independent confirmation |
| optical contrast → Hall bar | curated-semantic | 实线 | 官方直接说明 identified samples 被 pattern / contacted |
| AFM → Hall bar | curated-semantic | 实线 | structural identity 与 electrical interrogation 的同奖实验闭环 |
| Hall bar → ambipolar / QHE | curated-semantic | 实线 | device directly enables transport observables |

`direct_cross_prize_bridges = 0`。
未加入 statistical-co-occurrence；未公开 editorial-hypothesis。

## 用户价值

- 训练区分“生成对象”与“找到目标对象”。
- 认识 visibility engineering 可以是发现瓶颈，而不是包装步骤。
- 要求 optical candidate 接受独立 structural confirmation。
- 看见 microscopy object 必须经过 contacts / gate / geometry 才能回答 transport
  问题。
- 以 property-level anomaly 检查“这真是新系统”，而不只靠样品厚度或名称。
- 提供可迁移问题：我的实验失败，是没有样品、没有筛选器、没有确认器，还是没有
  把对象接入可测 readout？

## 可能误导

- Scotch tape 并不是 graphene 的全部突破；没有 optical identification、
  characterization 与 transport device，它只会产生不可检索的 fragments。
- Optical colour 是 layer-number candidate，不应单独当作 definitive monolayer
  proof。
- AFM apparent height 与理想 graphite interlayer spacing 不完全等同。
- Ambipolar field effect 与 QHE 回答 electronic properties，不等同于证明所有
  mechanical / thermal / application claims。
- 不能把 2004 sample fabrication 与后续所有 graphene application 压成一条
  必然商业化路线。

## 缺失证据与边界

- 没有展开 Raman spectroscopy、TEM、later large-area growth 与 industrial
  transfer；它们重要，但不是最小获奖实验闭环所必需。
- 没有把 1996 fullerene Nobel 画成直接上游；2010 背景只是将 carbon allotropes
  作结构对照，没有提供 direct inheritance。
- 没有把 Ruoff、de Heer、Kim 等其他团队变成 Nobel nodes；review 文本只保留
  他们作为 competing / parallel methods 的历史背景。

## UI 最小表达

默认显示 6 个节点、10 条公开关系：

```text
材料科学
  └─ Tape exfoliation → Optical contrast → AFM confirmation
                              └──────────→ Graphene Hall bar
             AFM confirmation ──────────→ Graphene Hall bar
                                           └→ Ambipolar / QHE
```

卡片只保留 role、method / readout、一个 bottleneck / output，以及底部
`2010 · 物理学奖`。
