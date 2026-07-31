# 方法迁移扩展审查：第三十七批

日期：2026-07-30

本批审查：

> 生物钟：period 基因 → mRNA/蛋白相位差 → PER/TIM 反馈 → DBT 延迟

## 判断

**进入 UI；重点不是列 clock genes，而是展示哪些动态证据把 gene identity
升级成 oscillator mechanism。**

2017 scientific background 直接说 period cloning and sequencing 并未指出
circadian mechanism。可靠 PER antibodies 才显示 protein abundance 的 24h
cycle；period mRNA 更早达峰，nonsense mutant 丧失 oscillating mRNA，
wild-type PER 又可 rescue。Young 的 timeless forward screen、PER–TIM binding
和 nuclear localization 随后闭合 negative feedback；doubletime-mediated
phosphorylation/degradation 再解释 delay。

## 关系强度

- `topic — cloning / phase / feedback / delay`：无箭头归属。
- `period cloning → mRNA/PER phase`：同奖官方 method-enablement，实线。
- `phase / mutant / rescue → PER/TIM feedback`：同奖 evidence-to-model，实线。
- `DBT delay → feedback loop`：同奖 model refinement，实线。
- `period cloning → feedback`：官方明确的 question transformation，实线。
- 跨奖项直接桥：0。

## 用户价值

- 看到 static parts list 与 dynamic mechanism 的区别；基因名不是机制。
- 学会读取 time-series 的 phase、amplitude 与 delay，而不只看差异表达。
- 理解 rescue、mutual-dependence mutant 与 localization 如何约束 causal model。
- 看到 oscillator timescale 需要显式 delay；fast reactions 不会自动产生 24h。

## 可能误导与缺失证据

- Benzer/Konopka 的 original period mutants 是路线的重要前史，但不是本奖
  laureates；因此没有伪装成 2017 prize node。
- TTFL 是多细胞生物 circadian clock 的主要原则，不应说成所有生物唯一机制；
  官方背景明确提到 cyanobacteria 与 peroxiredoxin 等 non-TTFL oscillations。
- PER/TIM/DBT 图是简化 core loop；CLK/CYC、CRY、post-translational
  modifications、tissue coupling 与 entrainment 没有全部展开。
- Gene discovery 的年份顺序不等于单向个人传承；本路线只画同奖官方机制链。

## UI 结论

- 进入 UI，优先级 43。
- 四条同奖机制实线；方法概念边无箭头。
- 直接跨奖项桥为 0。
- 卡片只保留 `period cloning`、`mRNA / PER lag`、`PER / TIM loop`、
  `DBT delay`。
