# 方法迁移扩展审查：第二十二批

日期：2026-07-30

本批审查：

> 输血肝炎：已知抗原 → 剩余病例 → 病毒序列 → 因果证明

## 判断

**进入 UI。**

2020 官方科学背景直接回溯 Baruch Blumberg 因 HBV 与首代疫苗获得 1976
Nobel。更重要的是，材料没有把它只当作历史前奏，而是明确写出一个新问题
如何由成功筛查的残差产生：

- HBV 抗原筛查显著减少输血后肝炎，却只解释约 20% 病例；
- 剩余病例被定义为 non-A, non-B hepatitis；
- 传播实验证明存在未知感染因子；
- cDNA 免疫筛选找到 HCV 序列；
- 工程化完整 HCV RNA 单独重建持续感染与肝炎，补上因果证明。

这是一条从排除法到病原体身份、再到充分性检验的科研问题链。

## 逐边审查

### `topic:infectious-disease — medicine-1976-hbv`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：1976 press release
- 结论：Australia antigen 从意外血清反应变成 HBV 携带者筛查与疫苗线索。

### `topic:infectious-disease — medicine-2020-alter`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2020 scientific background
- 结论：排除 HAV/HBV、长期队列与黑猩猩传播实验共同定义未知感染实体。

### `topic:infectious-disease — medicine-2020-houghton`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2020 scientific background
- 结论：在无法培养病原体时，用 cDNA library、患者抗体与宿主序列排除寻找
  病毒信号。

### `topic:infectious-disease — medicine-2020-rice`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2020 scientific background
- 结论：工程化完整 RNA 是一个直接充分性检验，不只是又一次相关性测量。

### `medicine-1976-hbv → medicine-2020-alter`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：1976 press release、2020 scientific background
- 结论：2020 材料直接点名 1976 Nobel，并说明 HBV 筛查后的残差如何生成
  non-A, non-B hepatitis 研究对象。

### `medicine-2020-alter → medicine-2020-houghton`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：2020 scientific background
- 结论：临床实体、感染材料和动物模型先把“未知对象”固定下来，分子克隆再给
  出病毒序列身份。

### `medicine-2020-houghton → medicine-2020-rice`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：2020 scientific background
- 结论：官方材料明确说序列与疾病的牢固相关仍不能排除必要辅助因子；完整
  HCV RNA 单独致病把相关性升级为因果充分性。

## 用户价值

- 展示“成功排除已知原因”本身可以制造一个更清晰的新问题。
- 区分三种证据：临床/传播实体、分子身份、充分因果证明。
- 说明病原体无法培养时，分子筛选如何绕开传统病毒学瓶颈。
- 让读者看到负结果的价值：约百万克隆中只有一个信号，失败不是噪音背景。

## 可能误导

- HBV 与 HCV 是不同病毒；1976 → 2020 不是病毒进化或直接技术传承线。
- Blumberg 的 1976 奖与 Gajdusek 共享，但本节点只显示 HBV 侧面。
- Houghton 找到 HCV 序列后已建立很强相关，但尚未单独证明该病毒足以致病。
- 2020 获奖工作依赖黑猩猩模型；图谱不把这一历史事实等同于当代伦理许可。

## 缺失证据

- 细胞培养与 subgenomic replicon 对抗病毒药开发至关重要，但不是 2020 三位
  Nobel 获奖者之间的最小主线，暂留详情。
- 当前路线没有加入 HAV 发现，因为其作用主要是排除已知病原体，未形成独立
  Nobel 节点。
- 若扩展到药物开发，需要补充非 Nobel 的复制子系统、蛋白酶/聚合酶抑制剂与
  联合疗法证据，不能从“发现病毒”直接跳到“可治愈”。

## UI 结论

- 进入 UI，优先级 28。
- 1976 → Alter 为官方跨奖项实线。
- Alter → Houghton → Rice 为同一 2020 奖内的问题推进实线。
- 卡片分别突出“已知原因、残差定义、分子身份、因果证明”，避免重复写病毒名。
