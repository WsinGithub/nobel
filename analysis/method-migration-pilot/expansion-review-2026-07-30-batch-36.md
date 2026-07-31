# 方法迁移扩展审查：第三十六批

日期：2026-07-30

本批审查：

> 蓝光 LED：异质结原理 → GaN 晶体 → p 型激活 → InGaN 限域发光

## 判断

**进入 UI；把“GaN 很难做”拆成 crystal growth、acceptor activation、
heterostructure confinement 与 device output，不把发光颜色当作唯一突破。**

2014 scientific background 直接说明 low-temperature AlN/GaN buffer 如何让
dislocation density 随生长下降并形成可堆叠 multilayers 的 flat surface；
Mg/Zn acceptors 又会被 hydrogen passivate，需要 electron irradiation 或
thermal annealing 才能得到 p-GaN。随后 AlGaN/GaN 与 InGaN/AlGaN
heterostructures / quantum wells 把 carriers 限域在小体积、降低 losses。

## 关系强度

- `topic — wells / crystal / p-GaN / confinement / LED`：无箭头归属。
- `2000 heterostructure → 2014 InGaN wells`：2014 科学背景直接点名 2000
  Nobel 并连接 confinement principle，跨奖项实线。
- `crystal — p-GaN`：并行材料 failure modes，无箭头。
- `crystal → InGaN wells`：flat device-grade surface 是 multilayer growth 的
  官方直接前置条件，同奖实线。
- `p-GaN → InGaN wells / blue LED`：junction 与 carrier injection 的官方前置
  条件，同奖实线。
- `InGaN wells → efficient blue LED`：confinement-to-efficiency，同奖实线。

## 用户价值

- 学会把模糊的“材料性能差”改写为可测的 mismatch、dislocation、surface、
  passivation、carrier confinement 与 out-coupling 子问题。
- 看见 process step 本身就是 scientific hypothesis：buffer temperature、
  irradiation 和 annealing 都在测试 defect mechanism。
- 理解多个 prerequisite 必须同时满足；单一突破可能没有器件输出。
- 区分 device efficiency 与社会应用：white light 还依赖 phosphor、packaging、
  power electronics、lifetime 与 cost。

## 可能误导与缺失证据

- 2000 heterostructure Nobel 并不等于 Alferov/Kroemer 直接参与 2014 GaN
  programmes；实线只表示 2014 官方材料明确回溯的原理桥。
- Crystal quality 与 p-type activation 是并行问题，不画成单线性发现顺序。
- 三位 laureates 的路线既有 Akasaki/Amano collaboration，也有 Nakamura 的
  independent industrial programme；合并卡片不能抹去差异。
- 2.7% quantum efficiency 是历史里程碑，不应与今天 commercial LED 的
  wall-plug efficiency 混为一谈。
- White light 可以由 blue LED + phosphor 或 RGB mixing 形成；本路线只把前者
  作为官方说明中的主要应用路径。

## UI 结论

- 进入 UI，优先级 42。
- 一条跨奖项实线；五条同奖 device-prerequisite 实线；一条并行约束无箭头。
- 直接跨奖项桥为 1。
- 卡片只保留 `Quantum wells`、`Device-grade GaN`、`p-GaN activation`、
  `InGaN wells`、`Efficient blue LED`。
