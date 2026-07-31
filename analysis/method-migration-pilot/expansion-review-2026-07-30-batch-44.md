# 方法迁移局部图谱扩展审查（第 44 批）

日期：2026-07-30
候选路线：Neutrino——solar deficit → zenith baseline → CC / NC split → total-flux recovery → mass

## 审查结论

**进入 UI。**

这条路线训练的是“缺失信号”的证据设计。单个 detector 少看见 events 时，至少有
三类解释：

1. source model 预测过高；
2. detector 对某些 events 不敏感；
3. object 在 source 与 detector 之间改变 state。

Super-K 与 SNO 不是简单重复，而是分别用 **geometry / baseline** 和
**reaction-channel sensitivity** 攻击不同替代解释。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2002 物理奖 | `for pioneering contributions to astrophysics, in particular for the detection of cosmic neutrinos` | Davis：chlorine solar-neutrino detection；Koshiba：water-Cherenkov cosmic-neutrino detection 与 source direction |
| 2015 物理奖 | `for the discovery of neutrino oscillations, which shows that neutrinos have mass` | Kajita：atmospheric νμ zenith / L/E disappearance；McDonald：SNO flavour-channel split 与 solar total-flux recovery |

Canonical records：

- [`prizes/physics/2002/prize.json`](../../prizes/physics/2002/prize.json)
- [`prizes/physics/2015/prize.json`](../../prizes/physics/2015/prize.json)

## 官方证据核验

### 1. persistent solar-neutrino deficit

- 2002 `davis-facts`：chlorine atom → argon atom 的 underground capture method。
- 2002 `koshiba-facts`：water Cherenkov flashes 与 cosmic-neutrino detection。
- 2015 `scientific-background` 第 5–8 页：Davis 25 年平均约为 prediction 的
  30%；Kamiokande / Super-K direction measurement 指向 Sun，却仍约为
  expected flux 的 50%。
- 2015 材料明确点名 Davis shared the 2002 Nobel Prize。

### 2. Super-K natural baseline

- `scientific-background` 第 12 页：atmospheric flux 预期近似 isotropic；
  down-going νμ 传播几十公里，up-going νμ 穿过 Earth 数千公里。
- νe 的 zenith distribution 基本不变，而 long-path νμ 显著缺失。
- 第 13 页：νμ flux 随 L/E 出现预期 oscillatory minimum，并排除 decay /
  decoherence 等替代假设。

### 3. SNO channel decomposition

- `scientific-background` 第 8–9 页：heavy water 同时支持：
  - CC：只对 νe；
  - NC：对 νe + νμ + ντ；
  - ES：三种 flavour 都响应，但以 νe 为主且保留 direction。
- 同一 detector / target 的不同 reaction channel 减少跨仪器 normalization
  解释空间。

### 4. total-flux recovery

- 第 9–10 页：NC total 8B flux 与 Standard Solar Model 相符；
  φ(νμ)+φ(ντ) 显著非零，约三分之二 solar νe changed flavour。
- 因此结果不是“太阳少产生 neutrinos”，而是 detector-specific νe deficit。

### 5. oscillation → mass

- 第 13–16 页：flavour states 是 mass eigenstates 的 superpositions；
  oscillation phase 依赖 Δm²L/E。
- 若所有 neutrinos massless，则 Δm² = 0、flavour transition probability 消失。
- 这证明 non-zero mass differences，不等同于直接测得绝对 neutrino mass。

本地证据：

- [`davis-facts_2026-07-27.html`](../../prizes/physics/2002/sources/davis-facts_2026-07-27.html)
- [`koshiba-facts_2026-07-27.html`](../../prizes/physics/2002/sources/koshiba-facts_2026-07-27.html)
- [`kajita-facts_2026-07-26.html`](../../prizes/physics/2015/sources/kajita-facts_2026-07-26.html)
- [`mcdonald-facts_2026-07-26.html`](../../prizes/physics/2015/sources/mcdonald-facts_2026-07-26.html)
- [`popular-information_2026-07-26.pdf`](../../prizes/physics/2015/sources/popular-information_2026-07-26.pdf)
- [`scientific-background_2026-07-26.pdf`](../../prizes/physics/2015/sources/scientific-background_2026-07-26.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| instrumentation & detection — 五个奖项侧面 | curated-semantic | 无箭头 | 方法归属 |
| 2002 solar deficit → SNO CC / NC split | curated-semantic | 跨奖项实线 | 2015 官方直接点名 Davis 2002 Nobel，并把 deficit 接到 SNO design |
| Super-K zenith baseline → oscillation / mass | curated-semantic | 实线 | 官方 measurement → theory inference |
| SNO channel split → total-flux recovery | curated-semantic | 实线 | CC / NC response 直接给出 flavour-resolved flux |
| total-flux recovery → oscillation / mass | curated-semantic | 实线 | 官方 evidence → theory section |
| Super-K zenith baseline — SNO total flux | curated-semantic | 无箭头 | 同奖互补；不表示 detector 或团队传承 |

`direct_cross_prize_bridges = 1`。
未加入 statistical-co-occurrence；未公开 editorial-hypothesis。

## 用户价值

- 遇到 deficit 时先枚举 source、detector、propagation 三类解释。
- 用同源、不同 baseline 构造 natural control。
- 用不同 reaction channels 把 latent composition 变成可解方程。
- 用 total conservation 检查“消失”是否其实是 state conversion。
- 让理论参数决定 observable scaling：这里是 L/E 与 Δm²。
- 认识多实验互补比单一 significance 更能压缩替代解释。

## 可能误导

- Solar deficit 本身不等于 oscillation；它长期也可被解释为 solar-model error。
- Up/down asymmetry 主要是 atmospheric νμ disappearance，不是 solar result。
- SNO 的 CC / NC channels 不是“直接看见每个 νμ / ντ”；它从 flavour sensitivity
  与 flux difference 推断非电子成分。
- Oscillation 证明至少某些 neutrinos 有 non-zero mass differences，不提供绝对
  mass value，也不单独决定 mass ordering。
- 2015 同奖并置 Super-K 与 SNO，不意味着一个 experiment 导致另一个。

## 缺失证据与边界

- 没有展开 reactor / accelerator confirmation、matter effect、CP violation 与
  sterile-neutrino searches。
- 2002 prize 同时包含 Giacconi X-ray astronomy；该侧面不进入此路线。
- 2015 背景还回顾 1995、1988、1979、2013 Nobel，但它们不是本路线最小
  detector-triangulation chain 的必要节点。
- 没有把理论先驱 Pontecorvo / Maki / Nakagawa / Sakata 伪装成 Nobel nodes。

## UI 最小表达

默认显示 6 个节点、10 条公开关系：

```text
仪器与探测
  ├─ Solar νe deficit ──→ CC / NC split ──→ Total flux recovered
  └─ Up / down νμ ─────────────────────────→ Oscillation → mass
                         Total flux recovered ──────────────→┘

Up / down νμ — Total flux recovered
（无箭头：两类互补证据）
```

卡片只保留 role、detector logic、一个 discriminating observable 与底部奖项信息。
