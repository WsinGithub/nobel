# 方法迁移局部图谱扩展审查（第 42 批）

日期：2026-07-30
候选路线：气候模型——可控 column → 垂直指纹 → GCM → slow–fast noise → attribution

## 审查结论

**进入 UI。**

这条路线适合训练“模型品味”，因为它没有把模型复杂度误当作可信度，而是展示：

1. 简化模型如何隔离机制；
2. 机制模型如何给出区别替代解释的 pattern；
3. 简化结论如何在更高维模型中接受 robustness check；
4. chaotic weather 与 statistical climate 如何通过 timescale separation 共存；
5. attribution 如何把 signal、noise、observation 与 model uncertainty 放进
   明确的假设检验。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2021 物理奖 | `for the physical modelling of Earth’s climate, quantifying variability and reliably predicting global warming` | Manabe：1D radiative–convective column、vertical CO₂ signature、3D GCM；Hasselmann：slow–fast stochastic climate、optimal fingerprint |

Canonical record：
[`prizes/physics/2021/prize.json`](../../prizes/physics/2021/prize.json)

Parisi 的 spin-glass / disorder work 属于同一奖项的另一半，但不参与本路线；不能
因为总 motivation 提到 complex systems 就把两半画成直接方法链。

## 官方证据核验

### 1. 可控的一维 column

- `manabe-facts`：radiation balance、vertical air transport 与 CO₂ warming。
- `popular-information` 第 3 页：明确说明 Manabe 为使计算 manageable，主动选择
  one-dimensional vertical column；模型仍需数百小时计算。
- `scientific-background` 第 8 页：给出 radiative transfer、convective
  adjustment、fixed relative humidity / water-vapour feedback 与约 2.3°C
  doubled-CO₂ sensitivity。

### 2. vertical signature：让机制可被反驳

- `popular-information` 第 4 页：CO₂ forcing 预测 lower atmosphere warms while
  upper atmosphere cools；若为 stronger solar radiation，则整个 atmosphere
  应共同升温。
- 这不是“预测一个总温度”，而是产生能区分 competing forcing 的 pattern。

### 3. model hierarchy：column → GCM

- `popular-information` 第 4 页：明确说 1D insight led to the 1975 3D model。
- `scientific-background` 第 9 页：1975 GCM 解 global heat、mass、momentum 与
  radiation，使用约 0.5 MB RAM；同时明确列出 no ocean heat transport、
  idealized topography、fixed clouds 等假设。
- 1D / 3D doubled-CO₂ results 分别约 2.3°C / 2.93°C。官方背景据此提醒：
  increasing complexity does not automatically increase fidelity。

### 4. chaotic weather → slow climate

- `hasselmann-facts`：解释天气易变且 chaotic 时 climate model 仍可 reliable。
- `popular-information` 第 5 页：把 rapidly changing weather 纳入为 noise，
  climate 为 slow response。
- `scientific-background` 第 10 页：给出 coupled fast / slow variables、
  stochastic forcing、red-noise response，并明确讨论 timescale-separation
  假设的适用边界。

### 5. optimal fingerprint attribution

- `popular-information` 第 6 页：solar、volcanic 与 greenhouse-gas changes
  留下可分离 fingerprints。
- `scientific-background` 第 11–12 页：以 filtered observations、model
  response patterns、scaling factors 与 internal-variability covariance
  构造 detection / attribution；强调 signal 最强处不一定最有辨识力，noise
  最弱处可能更重要。

本地证据：

- [`manabe-facts_2026-07-25.html`](../../prizes/physics/2021/sources/manabe-facts_2026-07-25.html)
- [`hasselmann-facts_2026-07-25.html`](../../prizes/physics/2021/sources/hasselmann-facts_2026-07-25.html)
- [`popular-information_2026-07-25.pdf`](../../prizes/physics/2021/sources/popular-information_2026-07-25.pdf)
- [`scientific-background_2026-07-25.pdf`](../../prizes/physics/2021/sources/scientific-background_2026-07-25.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| Energy & Climate — 五个奖项侧面 | curated-semantic | 无箭头 | 应用归属 |
| 1D column → vertical signature | curated-semantic | 实线箭头 | 同一模型的官方直接输出 |
| 1D column → 3D GCM | curated-semantic | 实线箭头 | 官方明确的 model hierarchy |
| 3D GCM → slow–fast climate | curated-semantic | 虚线箭头 | 经审校的互补阅读顺序；不声称个人传承 |
| slow–fast climate → optimal fingerprint | curated-semantic | 实线箭头 | 官方直接叙述 method sequence |
| vertical signature → optimal fingerprint | curated-semantic | 虚线箭头 | 二者共享 mechanism-specific pattern 思路，但官方未作历史传承声明 |

`direct_cross_prize_bridges = 0`。
未加入 statistical-co-occurrence；未公开 editorial-hypothesis。

## 用户价值

- 学会把 simplification 当作 experimental control，而不是“低配现实”。
- 要求模型给出 competing hypothesis 的不同 observable pattern。
- 用 model hierarchy 检查结论是否依赖某一级复杂度。
- 把 fast noise 与 slow dynamics 分开，避免用短期不可预测否定长期统计预测。
- 在 attribution 中同时表示 forced signal 与 internal variability。
- 认识“signal 最大”不等于“最可辨识”；noise covariance 决定证据权重。

## 可能误导

- 1D column 不是完整 Earth system，不能单独给出区域气候或所有 feedback。
- 3D GCM 仍含 parameterization 与 idealization；“更复杂”不自动等于“更真实”。
- weather unpredictability 与 climate predictability 不是同一个问题尺度。
- fingerprint 是 model + observation + uncertainty 的统计检验，不是肉眼找相似曲线。
- 这条路线不把 Parisi 的 spin-glass theory 画成 Manabe / Hasselmann 的直接上游。
- 不能把同奖顺序解释为两位获奖者之间已被官方证明的个人影响。

## 缺失证据与边界

- 没有展开 contemporary Earth-system model 的全部 feedback、data assimilation
  与 ensemble practice。
- 没有把 Arrhenius、Fourier、Lorenz 画成 Nobel nodes：官方材料回顾了他们，
  但本路线目标是模型策略，而非完整气候科学史。
- vertical signature → optimal fingerprint 只标为经审校方向性综合。
- GCM → slow–fast climate 只标为互补模型阅读顺序，不称直接继承。

## UI 最小表达

默认显示 6 个节点、10 条公开关系：

```text
Energy & Climate
  ├─ 1D climate column ──→ Vertical CO₂ signature
  │          └───────────→ 3D GCM
  │                              ⇢ Weather → climate
  │                                      └──→ Optimal fingerprint
  └─ Vertical CO₂ signature ─────────────⇢┘
```

卡片只保留 role、method / model、一个 constraint / output 与底部
`2021 · 物理学奖`。详细假设、贡献与证据在右侧展开。
