# 方法迁移扩展审查：第三十二批

日期：2026-07-30

本批审查：

> 天然产物发现：土壤菌搜索 → 培养物库 → 感染动物筛选 → Ivermectin

## 判断

**进入 UI；1952→2015 有官方直接回溯，路线重点是筛选器迁移与 pipeline
handoff，而不是泛抗生素时间线。**

Waksman 的 systematic soil-microorganism studies 把 Streptomyces secondary
metabolites 变成可搜索空间。Ōmura 解决“多数菌株不可稳定培养”的入口瓶颈，
从数千 strains 选出约 50 个 promising cultures。Campbell 没有继续只看
antibacterial activity，而是把 broths 混入饲料，在 parasite-infected mice
中直接测 phenotype。一个 nearly lethal positive hit 又迫使团队回到 culture
conditions 去除 oligomycin toxicity，随后才解析 avermectin、半合成 ivermectin
并进入人体试验。

## 关系强度

- `topic — Waksman / library / animal assay / ivermectin`：无箭头归属。
- `1952 Waksman → Ōmura library`：2015 科学背景直接点名 1952 Nobel、
  Streptomyces 和人员知识传承，实线。
- `Ōmura library → Campbell assay`：明确的跨机构 sample handoff，实线。
- `Campbell assay → ivermectin`：hit、去毒、成分、半合成、动物和人体验证，
  同奖实线。
- `Ōmura library → ivermectin`：最终 derivative 保留 microbial-source
  lineage，同奖实线；不替代 Campbell 节点。

## 用户价值

- 展示 search space 与 screening function 必须分开设计；同一个 culture
  library 换一种 assay，就可能发现完全不同的药理空间。
- 说明“可培养”本身是一种方法创新：不存在稳定 sample，就不存在可重复
  screening。
- 把毒性 positive hit 重新定义为信息：它既证明活性存在，也暴露混合物与
  assay 的新约束。
- 展示研究协作的接口：strain/culture、broth、animal phenotype、purified
  component、derivative、human endpoint 逐级改变证据类型。

## 可能误导与缺失证据

- 1952 Nobel 是 streptomycin against tuberculosis，不是 avermectin；官方桥
  支持 search strategy 和 Streptomyces lineage，不是同一药物类别。
- Whole-animal phenotypic screening 能保留吸收、毒性和宿主环境，却不会
  自动告诉研究者 molecular target。
- Ōmura 与 Campbell 卡片是帮助理解 pipeline 的角色拆分；实际工作包含
  Miller、Aziz、Woodruff、Merck/Kitasato teams 等更多贡献者。
- 从 avermectin 到 ivermectin 不只是“简单改一个分子”；还包括 potency、
  host safety、species breadth、human trials 与 distribution。
- Mass drug administration 的成效依赖供应、公共卫生与长期实施，不应被
  归约为单一分子性质。

## UI 结论

- 进入 UI，优先级 38。
- 一条 1952→2015 跨奖项官方直接桥。
- 三条 2015 同奖 pipeline 实线。
- 卡片只保留 `Soil microbe screen`、`Culture library`、
  `Infected-mouse assay`、`Ivermectin`。
