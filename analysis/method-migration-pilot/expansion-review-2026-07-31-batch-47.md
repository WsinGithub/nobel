# 方法迁移局部图谱扩展审查（第 47 批）

日期：2026-07-31
候选路线：因果识别——precise question → field randomisation / natural experiment → comparison group → IV / LATE → generalisation

## 审查结论

**进入 UI。**

这条路线训练的是把“什么造成了什么”拆成六个不同判断：

1. broad policy problem 是否已经缩小成明确 intervention 与 observable outcome；
2. assignment mechanism 是否产生可比 groups；
3. comparison group 是否近似 missing counterfactual；
4. assignment、offer 与 actual uptake 是否被混为一谈；
5. method 真正识别的是哪一群人的 effect；
6. internally valid result 能否跨 context、scale 与 implementation 外推。

它也是当前 pilot 第一条进入 `Experiments & Causal Methods` canonical topic 的路线。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2019 经济学奖 | `for their experimental approach to alleviating global poverty` | precise-question decomposition、random field assignment、mechanism 与 external validity |
| 2021 经济学奖 | `for his empirical contributions to labour economics`；`for their methodological contributions to the analysis of causal relationships` | counterfactual、natural assignment、comparison group、IV 与 LATE |

Canonical records：

- [`prizes/economic-sciences/2019/prize.json`](../../prizes/economic-sciences/2019/prize.json)
- [`prizes/economic-sciences/2021/prize.json`](../../prizes/economic-sciences/2021/prize.json)

## 官方证据核验

### 1. Broad problem → precise question

- 2019 Facts 与 popular information 都明确说明：global poverty 被拆成 smaller、
  manageable / precise questions，再以 specially designed field experiments 回答。
- 这一步先固定 intervention、outcome 与 comparison unit；不是把宏大问题换成
  无意义的小指标。

### 2. Random field assignment

- 直接比较 textbook-rich 与 textbook-poor schools 会混入 family wealth、
  baseline poverty 等差异。
- 官方材料说明，研究者让 chance 决定 schools 进入哪一组，使各组在起点没有
  average differences；later outcome difference 才能较可信地连接到 treatment。
- Everyday environment 增强现实性，但不自动保证跨地点可外推。

### 3. Mechanism 与 external validity

- 2019 材料把“whether it worked”与“why”分开，要求研究 incentives、
  constraints 与 information 如何改变 participant decisions。
- 它同时直接提出 external-validity 问题：Kenya 能否推广到 India、NGO 能否
  换成 public authority、小规模 intervention 放大后是否出现 crowding-out、
  scarcity 或 price spillovers。

### 4. Correlation 与 missing counterfactual

- 2021 popular information 从一个不可观测事实开始：无法同时知道同一主体在
  接受与不接受 choice / policy 下的结果。
- Education–income correlation 混入 ability 与 self-selection；minimum wage
  与 employment 还可能出现 reverse causation。因此 association 不是 causal
  answer。

### 5. Natural assignment 与 comparison group

- Natural experiment 由 chance event、institutional rule 或 policy change
  产生 unintended exposure differences。
- Card / Krueger 的 minimum-wage design 没有只看 New Jersey 前后变化，而是
  加入 neighbouring eastern Pennsylvania 作为相似 labour-market comparison。
- “Natural”本身不是证据；关键是 assignment process 与 comparison trend
  是否可信。

### 6. Noncompliance、IV 与 LATE

- Natural experiment 或 field experiment 往往只改变 eligibility / offer，
  不能强迫或禁止 actual participation。
- 2021 材料用 two-step IV 概括：先估计 assignment 对 participation probability
  的影响，再据此解释 programme effect。
- 在 explicit assumptions 下，识别的是 assignment 改变其行为者的 local
  average treatment effect，而不是 population-wide average。

本地证据：

- [`2019 summary`](../../prizes/economic-sciences/2019/sources/summary_2026-07-25.html)
- [`2019 popular information`](../../prizes/economic-sciences/2019/sources/popular-information_2026-07-25.html)
- [`2019 scientific background`](../../prizes/economic-sciences/2019/sources/advanced-information_2026-07-25.html)
- [`2019 press release`](../../prizes/economic-sciences/2019/sources/press-release_2026-07-25.html)
- [`Duflo Nobel Lecture page`](../../prizes/economic-sciences/2019/sources/duflo-nobel-lecture-page_2026-07-25.html)
- [`2021 summary`](../../prizes/economic-sciences/2021/sources/summary_2026-07-25.html)
- [`2021 popular information`](../../prizes/economic-sciences/2021/sources/popular-information_2026-07-25.html)
- [`2021 scientific background`](../../prizes/economic-sciences/2021/sources/advanced-information-page_2026-07-25.html)
- [`2021 press release`](../../prizes/economic-sciences/2021/sources/press-release_2026-07-25.html)
- [`Card Facts`](../../prizes/economic-sciences/2021/sources/card-facts_2026-07-25.html)
- [`Angrist Facts`](../../prizes/economic-sciences/2021/sources/angrist-facts_2026-07-25.html)
- [`Imbens Facts`](../../prizes/economic-sciences/2021/sources/imbens-facts_2026-07-25.html)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| 实验与因果方法 — 八个奖项侧面 | curated-semantic | 无箭头 | 方法归属 |
| precise question → random field assignment | curated-semantic | 实线 | 2019 官方 question-to-design |
| random field assignment → mechanism / external validity | curated-semantic | 实线 | 2019 官方 design-to-transport |
| correlation / counterfactual → natural assignment | curated-semantic | 实线 | 2021 官方 problem-to-design |
| natural assignment → comparison group | curated-semantic | 实线 | 2021 minimum-wage design |
| comparison group → noncompliance / IV | curated-semantic | 实线 | 2021 官方 assignment-vs-uptake 问题 |
| noncompliance / IV → LATE | curated-semantic | 实线 | 2021 官方 method-to-estimand |
| field randomisation — natural assignment | curated-semantic | 无箭头 | 2021 官方直接比较两类设计，但未回溯 2019 Nobel |

`direct_cross_prize_bridges = 0`。未加入 `statistical-co-occurrence`；未公开
`editorial-hypothesis`。

## 用户价值

- 先设计可回答的问题，而不是先找数据再编故事。
- 把 assignment mechanism 当成核心证据，而不是把“实验”或“自然实验”当标签。
- 强迫自己写出 comparison group 代表的 missing counterfactual。
- 区分 offer、eligibility、participation 与 treatment received。
- 在报告 effect 前先声明 estimand：ATE、某个 subgroup，还是 LATE。
- 把 internal validity、mechanism 与 external validity 分成三个审查门槛。
- 对“反直觉结果”先查 design 和 alternative explanations，而不是直接升格成
  普遍政策定律。

## 可能误导

- Randomised field experiment 不会自动解决 attrition、spillover、measurement
  或 implementation bias。
- Natural experiment 不等于天然随机；制度规则与 policy timing 必须逐案论证。
- 一个 credible comparison group 仍可能受到 differential trends 破坏。
- IV 不是通用去偏工具；first-stage relevance 与 exclusion / monotonicity 等
  assumptions 必须清楚。
- LATE 不是 population ATE，也不自动外推到 never-takers、always-takers 或
  另一个 policy regime。
- Card 的 minimum-wage 结果是特定 design 的识别结果，不是所有地点与幅度下的
  不变规律。
- 2019 与 2021 两项奖共享方法逻辑，不证明两组工作存在单线个人传承。

## 缺失证据与边界

- 未展开 difference-in-differences、regression discontinuity、synthetic control、
  matching 或 modern sensitivity analysis。
- 未把 2002 laboratory experiments、2019 field experiments 与 2021 natural
  experiments 画成线性升级；不同 design 回答不同可行性与外推问题。
- 未对具体 2019 interventions 的 treatment effect 逐项建卡，避免路线变成政策
  成果清单。
- 没有官方材料直接把 2021 Nobel 回溯到 2019 Nobel，因此跨奖项关系无箭头。

## UI 最小表达

默认显示 9 个节点、15 条公开关系：

```text
实验与因果方法
  ├─ Precise question → Field randomisation → Mechanism / external validity
  └─ Correlation ≠ cause → Natural assignment → Comparison group
                                                   ↓
                                             Noncompliance / IV
                                                   ↓
                                                  LATE

Field randomisation — Natural assignment
（无箭头：两类 assignment design 的方法对照）
```

两条方法带保持同层但不要求严格等距。卡片只保留 role、核心设计名称、一个
discriminating observable；获奖年份与奖项固定放在内容末尾。
