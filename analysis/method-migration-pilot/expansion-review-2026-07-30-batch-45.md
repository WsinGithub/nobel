# 方法迁移局部图谱扩展审查（第 45 批）

日期：2026-07-30
候选路线：Cell cycle——CDC screen → damage checkpoint / cdc2–CDK1 + cyclin pulse → engine

## 审查结论

**进入 UI。**

这条路线训练的不是记住一组 cell-cycle proteins，而是根据要观察的变量选择
model system：

1. budding yeast 的 arrest phenotype 让 cell-cycle stage 可被遗传筛选；
2. irradiation perturbation 让“继续运行还是暂停修复”成为条件控制问题；
3. 远缘 fission yeast 与 human homolog 检验驱动器是否保守；
4. sea-urchin system 让 cyclin abundance 的周期变化变得醒目；
5. constant kinase 与 oscillating regulator 合并成可解释 phase switching 的机制。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2001 生理学或医学奖 | `for their discoveries of key regulators of the cell cycle` | Hartwell：CDC genes 与 checkpoints；Nurse：cdc2 / CDK1；Hunt：cyclin 周期性降解 |

Canonical record：

- [`prizes/medicine/2001/prize.json`](../../prizes/medicine/2001/prize.json)

## 官方证据核验

### 1. CDC mutant screen

- `press-release`：Hartwell 使用 budding yeast 的 genetic methods，识别超过
  100 个专门控制 cell division 的 CDC genes。
- mutants 在特定 cell-cycle stage arrest，使时间过程变成可评分 phenotype；
  CDC28 控制 Start。

### 2. damage checkpoint

- `press-release`：irradiation 损伤 DNA 后，cell cycle 暂停，为 repair 留出时间。
- Hartwell 将这类控制概括为 checkpoint；这里是从 perturbation 进入的条件
  暂停，而不是周期振荡器本身。

### 3. cdc2 / CDK1 conservation

- Nurse 在 distantly related fission yeast 中沿用遗传方法，识别 cdc2。
- 官方材料明确写出 cdc2 同时控制 G1→S 与 G2→M。
- 对应 human gene 后来命名为 CDK1，支持跨物种保守的 catalytic core。

### 4. cyclin pulse

- Hunt 在 sea-urchin system 中发现 cyclin 会在每次 cell division 周期性形成
  并被降解。
- 证据支持 abundance oscillation；不把所有 cell-cycle regulation 都归约为
  cyclin degradation。

### 5. cyclin–CDK engine

- `press-release` 将 CDK 与 cyclin 描述为 cell-cycle engine 的核心。
- CDK amount 相对恒定，cyclin level 周期变化；不同 cyclin–CDK complexes
  推动不同 phase，形成 engine / gearbox 表达。

本地证据：

- [`hartwell-facts_2026-07-27.html`](../../prizes/medicine/2001/sources/hartwell-facts_2026-07-27.html)
- [`nurse-facts_2026-07-27.html`](../../prizes/medicine/2001/sources/nurse-facts_2026-07-27.html)
- [`hunt-facts_2026-07-27.html`](../../prizes/medicine/2001/sources/hunt-facts_2026-07-27.html)
- [`press-release_2026-07-27.html`](../../prizes/medicine/2001/sources/press-release_2026-07-27.html)
- [`ceremony-speech_2026-07-27.html`](../../prizes/medicine/2001/sources/ceremony-speech_2026-07-27.html)
- [`hartwell-lecture-document_2026-07-27.pdf`](../../prizes/medicine/2001/sources/hartwell-lecture-document_2026-07-27.pdf)
- [`nurse-lecture-document_2026-07-27.pdf`](../../prizes/medicine/2001/sources/nurse-lecture-document_2026-07-27.pdf)
- [`hunt-lecture-document_2026-07-27.pdf`](../../prizes/medicine/2001/sources/hunt-lecture-document_2026-07-27.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| cell biology — 五个奖项侧面 | curated-semantic | 无箭头 | 方法归属 |
| CDC screen → damage checkpoint | curated-semantic | 实线 | 官方从 irradiation perturbation 连接到 checkpoint |
| CDC screen → cdc2 / CDK1 | curated-semantic | 实线 | 官方明确写出在远缘 yeast 中沿用 genetic approach |
| cdc2 / CDK1 → cyclin–CDK engine | curated-semantic | 实线 | 官方 component integration |
| cyclin pulse → cyclin–CDK engine | curated-semantic | 实线 | 官方 component integration |
| cdc2 / CDK1 — cyclin pulse | curated-semantic | 无箭头 | 同奖互补组件；不主张个人传承 |

`direct_cross_prize_bridges = 0`。
未加入 statistical-co-occurrence；未公开 editorial-hypothesis。

## 用户价值

- 先问哪种 model system 能把目标 variable 放大成可评分 observable。
- 用 arrest phenotype 把连续时间过程拆成 discrete stage。
- 用 perturbation 区分 checkpoint response 与 autonomous oscillator。
- 用远缘物种 homolog 检验机制的 conservation，而不是只在一个模型中重复。
- 把相对恒定的 catalytic core 与 oscillatory regulator 分开测量，再组合机制。
- 认识“同一奖项的三项贡献”可以是互补约束，不必画成人物接力。

## 可能误导

- 不是所有 checkpoints 都能归约为 cyclin–CDK regulation。
- cdc2 / CDK1 的 conservation 不表示 yeast 与 human regulatory networks 完全相同。
- sea-urchin cyclin oscillation 不是全部 cell-cycle control。
- 同一官方奖项叙事支持概念整合，不等于三个实验室之间存在一条线性技术传承。
- “engine / gearbox”是解释模型，不应被读成唯一机械部件。

## 缺失证据与边界

- 未展开 cyclin families、CDK inhibitors、ubiquitin ligases 与 mammalian
  restriction point。
- 未把 checkpoint 与 cancer therapy、DNA repair prizes 连接；当前没有足够
  直接官方桥接。
- 未把 discovery year 与 award year 混用。
- 三个 lecture PDF 作为进一步证据保留，但公开主图只使用最小、可审查关系。

## UI 最小表达

默认显示 6 个节点、10 条公开关系：

```text
Cell biology
  ├─ CDC mutant screen ──→ DNA-damage checkpoint
  │          └───────────→ cdc2 / CDK1 ──→ Cyclin–CDK engine
  └─ Cyclin pulse ───────────────────────→┘

cdc2 / CDK1 — Cyclin pulse
（无箭头：保守驱动器与动态调节器互补）
```

卡片保留 role、核心名称、一个 discriminating observable，年份与奖项放在底部。
