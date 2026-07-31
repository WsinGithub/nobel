# 方法迁移扩展审查：第三十八批

日期：2026-07-30

本批审查：

> 染色体末端：重复序列 → 跨物种保护 → 体外 telomerase → RNA 模板验证

## 判断

**进入 UI；把“端粒与衰老”退到背景，主图只保留能直接审查的 object
enrichment、functional transfer、biochemical reconstitution 与 template
mutation。**

2009 scientific background 说明 Tetrahymena amplified linear rDNA 让 rare
chromosome ends 变成可大量 sequencing 的对象。Blackburn/Szostak 把其 repeats
ligate 到 yeast linear plasmid，两端得到 stable maintenance，证明保护功能跨
远缘物种保守。Greider/Blackburn 再以 cell extract、synthetic primer 与
labelled nucleotides 得到 repeat ladder，最后改变 telomerase RNA guide
sequence，并观察对应 DNA output change。

## 关系强度

- `topic — repeats / protection / assay / template`：无箭头归属。
- `repeat sequence → cross-species protection`：同奖 sequence-to-function，
  实线。
- `protection → telomerase assay`：从 maintenance 现象到 de novo synthesis
  竞争模型，同奖 question transformation 实线。
- `assay → RNA template`：activity decomposition 与 mutation test，同奖实线。
- `repeat sequence → assay`：known sequence 决定 primer 与 expected ladder，
  同奖 assay-design 实线。
- 跨奖项直接桥：0。

## 用户价值

- 看到 model organism 的“奇怪生物学”可以变成天然 enrichment strategy。
- 学会用 cross-species transfer 把相关 sequence 变成功能检验。
- 理解 biochemical reconstitution 的力量：把细胞现象压缩成最小可测反应。
- 看到 strongest mechanism test 不是 component co-purification，而是输入
  template mutation 造成 predicted output mutation。

## 可能误导与缺失证据

- 2009 奖项不等于证明 telomere shortening 是 human ageing 的单一原因；官方
  背景只讨论 cell division、senescence、disease 与 cancer 的复杂联系。
- Tetrahymena 与 yeast 的 conservation 支持 general principle，但不能抹去
  mammalian telomere regulation 的差异。
- Telomerase assay 中的 terminal-transferase-like activity 起初看似
  untemplated；RNA component 和 mutation experiments 才建立 template model。
- Telomerase activation 同时可能支持 stem-cell renewal 与 cancer-cell
  immortality，不能把“提高 telomerase”直接标成治疗方向。
- Frederick Sanger、Joseph Gall、Muller、McClintock 等前史只保留在证据说明，
  没有伪装成直接跨奖项 bridge。

## UI 结论

- 进入 UI，优先级 44。
- 四条同奖证据链实线；方法概念边无箭头。
- 直接跨奖项桥为 0。
- 卡片只保留 `End repeats`、`Protection transfer`、`Telomerase assay`、
  `RNA template`。
