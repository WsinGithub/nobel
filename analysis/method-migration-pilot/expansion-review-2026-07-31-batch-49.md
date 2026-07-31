# 方法迁移局部图谱扩展审查（第 49 批）

日期：2026-07-31
候选路线：X 射线成像——penetration / shadowgraph → overlap problem →
multi-angle projections → reconstruction matrix → clinical CT

## 审查结论

**进入 UI。**

这条路线训练的不是“影像仪器越来越先进”，而是把一个失败的观测形式改写为
inverse problem：

1. 什么物理量提供体内 contrast；
2. 单张 projection 丢失了哪一维信息；
3. 应该从哪些方向采集哪些 path measurements；
4. mathematical model 怎样把总吸收分解为 local values；
5. theory、detector engineering 与 computer reconstruction 如何组成一个系统；
6. 什么临床可区分对象足以验收整条 signal chain。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 1901 物理学奖 | `in recognition of the extraordinary services he has rendered by the discovery of the remarkable rays subsequently named after him` | penetrating radiation、differential attenuation、photographic shadowgraph |
| 1979 生理学或医学奖 | `for the development of computer assisted tomography` | projection overlap、line-integral reconstruction、multi-angle scanner、attenuation matrix、clinical CT |

Canonical records：

- [`prizes/physics/1901/prize.json`](../../prizes/physics/1901/prize.json)
- [`prizes/medicine/1979/prize.json`](../../prizes/medicine/1979/prize.json)

## 官方证据核验

### 1. Penetrating radiation → shadowgraph

- 1901 Facts 与 perspectives 说明 Röntgen 在 screened cathode-ray apparatus
  附近发现 fluorescent screen 发光，并确认一种此前未知的 penetrating radiation。
- Ceremony speech 明确比较材料的 X-ray penetrability：muscular tissue 较可穿透，
  metal 与部分异物强吸收。
- 把 body part 放在 source 与 photographic plate 之间即可得到 shadowgraph，
  定位 bullet 或 needle。

### 2. Shadowgraph 的 overlap problem

- Shadowgraph 把同一路径上的 attenuation 合并到一个像素，深度方向的 structures
  会重叠。
- 1979 press release 以“without overlapping elements”描述 CT 结果，canonical
  contribution 则明确把 conventional radiograph 的 superposition 作为问题。
- 因此瓶颈不是普通意义上的 sharpness，而是 projection 本身的信息组织方式。

### 3. Multi-angle line integrals

- 1979 press release 说明 Cormack 把问题写成由 X-ray attenuation line integrals
  求 two-dimensional function。
- 1963、1964 model experiments 对 irregular object 做 reconstruction，理论与
  实验相符。
- 这一步把“图像”改写成未知 field，把 detector reading 改写成对 field 的路径积分。

### 4. Source–detector acquisition

- Hounsfield 的 apparatus 让 clusters of X-ray beams 从不同 angles 扫过 body。
- Sensitive crystal detectors 替代 X-ray film；transmitted signals 被储存，
  而不是直接当成最终图像。
- Acquisition geometry 与 reconstruction model 必须匹配，任何一端都不能独立
  产生 CT slice。

### 5. Equation system → attenuation matrix

- Computer 解大量 equations，把路径 measurements 还原为 matrix。
- Matrix element 表示局部 X-ray permeability / attenuation，因此把“沿路径的影子”
  变成“空间中某位置的 tissue property”。
- Cross-sections 还能作为 three-dimensional image 的基础，但 3D 不是单次投影
  直接产生的。

### 6. Clinical validation

- Hounsfield 建成 first clinically usable EMI head scanner。
- 1972 结果让 grey matter、white matter 与 fluid-filled cavities 在不使用原有
  invasive examinations 的情况下可见。
- 随后 CT 扩展至 all organ systems，并对 neurological diagnosis 尤其重要。

本地证据：

- [`1901 Röntgen Facts`](../../prizes/physics/1901/sources/wilhelm-conrad-rontgen-facts-official-indexed-browser-text_2026-07-29.html)
- [`1901 ceremony speech`](../../prizes/physics/1901/sources/physics-1901-ceremony-speech-official-indexed-browser-text_2026-07-29.html)
- [`1901 perspectives`](../../prizes/physics/1901/sources/physics-1901-perspectives-official-indexed-browser-text_2026-07-29.html)
- [`1979 Cormack Facts`](../../prizes/medicine/1979/sources/cormack-facts_2026-07-27.html)
- [`1979 Hounsfield Facts`](../../prizes/medicine/1979/sources/hounsfield-facts_2026-07-27.html)
- [`1979 press release`](../../prizes/medicine/1979/sources/press-release_2026-07-27.html)
- [`1979 ceremony speech`](../../prizes/medicine/1979/sources/ceremony-speech_2026-07-27.html)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| 仪器与探测 — 七个奖项侧面 | curated-semantic | 无箭头 | 方法 / 问题归属 |
| penetrating X-rays → shadowgraph | curated-semantic | 实线 | 1901 ceremony speech 直接连接物性与成像 |
| shadowgraph → overlap problem | curated-semantic | 实线 | 1979 Facts 直接由 X-ray discovery / interior imaging 转入 CT；press release 明确 overlap 目标 |
| overlap problem → line-integral model | curated-semantic | 实线 | 1979 官方 problem-to-model |
| overlap problem → source–detector scan | curated-semantic | 实线 | 1979 官方 problem-to-acquisition |
| line-integral model — scanner engineering | curated-semantic | 无箭头 | Cormack 与 Hounsfield 独立互补贡献 |
| line-integral model → attenuation matrix | curated-semantic | 实线 | 1979 model-to-reconstruction |
| scanner signals → attenuation matrix | curated-semantic | 实线 | 1979 acquisition-to-reconstruction |
| attenuation matrix → clinical cross-section | curated-semantic | 实线 | 1979 reconstruction-to-validation |

`direct_cross_prize_bridges = 1`。1979 Facts 的措辞明确把 X-ray discovery 与
interior imaging 写成 CT 所扩展的方法基础；这支持 method bridge，不表示 Röntgen
参与 CT，也不把 1901 获奖年当成 CT 发明时间。

未加入 `statistical-co-occurrence`；未公开 `editorial-hypothesis`。

## 用户价值

- 当图像信息先天混叠时，优先改 measurement design，而不是只追求 detector
  resolution。
- 把 detector output 与 final image 分开；原始 signals 只是 inverse problem
  的约束。
- 先写出 forward model，再讨论 inversion 与 regularisation。
- 把 sampling geometry、number of measurements 与可恢复 spatial degrees of
  freedom 联系起来。
- 区分 mathematical possibility、engineering implementation 与 clinical
  validation 三道门槛。
- 选择能区分 grey / white matter 与 cavities 的临床 task，作为比“图看起来更清楚”
  更具体的系统验收。

## 可能误导

- CT 不是把普通 X-ray photograph 做数字增强；它需要多角度 measurements。
- Photographic shadowgraph 与 CT slice 都用 X-rays，但像素含义完全不同。
- Cormack 与 Hounsfield 的工作是 independently developed、互补汇合，不是一条
  单线师承。
- “computer assisted”不表示 algorithm 可脱离 detector geometry 与 calibration。
- Cross-section 可支撑 3D image，不等于一次扫描方向直接观察到三维对象。
- 更强计算能力不自动解决 insufficient angles、noise、motion、beam hardening 或
  radiation dose。
- 1979 Facts 的跨奖桥证明方法基础，不证明 1901 Nobel 是 CT 的唯一历史来源。

## 缺失证据与边界

- 未展开 Radon transform、filtered back projection、iterative reconstruction
  或 modern deep-learning reconstruction，因为本地 Nobel 官方材料未给出足够细节。
- 未加入 MRI；它已有独立 NMR → MRI 路线，且 signal physics 不同。
- 未加入 CCD；1979 press release 明确强调 crystal detectors，当前路线无需借
  2009 CCD 奖项补全 detector history。
- 未展开 dose optimisation、contrast agents、helical CT、multi-slice CT 或
  cone-beam CT。

## UI 最小表达

默认显示 8 个节点、15 条公开关系：

```text
仪器与探测
  └─ Penetrating X-rays → Shadowgraph → Overlap problem
                                      ├─ Line-integral model ─┐
                                      └─ Source–detector scan ├→ Attenuation matrix
                                                             └→ Brain cross-section

Line-integral model — Source–detector scan
（无箭头：独立的 theory / engineering 互补）
```

卡片仍只保留 role、核心机制名称与一个 discriminating observable；获奖年份与
奖项固定放在内容末尾。右侧详情负责解释 projection pixel 与 CT matrix element
的语义差异。
