# 方法迁移扩展审查：第二十一批

日期：2026-07-30

本批审查：

> 荧光标签：可见 → 可开关 → 稀疏定位

## 判断

**进入 UI，并从已有显微总图中抽出一条可比较的局部路线。**

2014 官方通俗材料明确写道，Moerner 向单分子显微迈出的下一步建立在此前
获得 Nobel 的 GFP 发现之上，并直接链接 2008 获奖者 Roger Tsien。材料继而
说明 Moerner 发现 GFP 变体可由不同波长在亮态与暗态间切换。

2014 官方颁奖词把这一分子开关与 Betzig 的 PALM 连接得更具体：分批激活少量
GFP 分子，使同一时刻发光的分子彼此超过 Abbe 极限距离；逐个定位、重复成像，
再把多帧坐标叠加为完整超分辨图像。

Hell 的 STED 不放在这条传承线上。它通过第二束环形光在空间上关闭焦点周围
荧光，与 PALM 的时间稀疏构成并行策略。

## 逐边审查

### `topic:microscopy — chemistry-2008`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2008 popular information
- 结论：GFP 可由基因融合到目标蛋白，并在活细胞内自行形成荧光标签。

### `topic:microscopy — chemistry-2014-moerner`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2014 popular information
- 结论：从大量分子的平均荧光转向单个分子的检测与光学状态控制。

### `topic:microscopy — chemistry-2014-betzig`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2014 presentation speech
- 结论：分批点亮、定位与叠加把时间稀疏转换为更高空间分辨率。

### `topic:microscopy — chemistry-2014-hell`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2014 popular information
- 结论：STED 通过受激辐射耗尽关闭焦点周围荧光，压缩有效发光区域。

### `chemistry-2008 → chemistry-2014-moerner`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：2008 summary、2014 popular information
- 结论：2014 材料明确称该步骤建立在此前获得 Nobel 的 GFP 发现上，并直接
  链接 2008 获奖者 Tsien。

### `chemistry-2008 → chemistry-2014-betzig`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：2008 summary、2014 presentation speech
- 结论：2014 材料明确说明 Betzig 使用可光激活 GFP 标记生物结构并实现 PALM。

### `chemistry-2014-moerner → chemistry-2014-betzig`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：2014 presentation speech
- 结论：Moerner 表征的 GFP 分子开关为 Betzig 的稀疏定位构想提供可实现组件；
  这是同奖内部的方法组件桥，不计作跨奖项回溯。

### `chemistry-2014-betzig — chemistry-2014-hell`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2014 popular information
- 结论：PALM 在时间上分开相邻分子，STED 在空间上压窄发光区域；二者是两种
  破除混叠的策略，不是升级关系。

## 用户价值

- 把“更亮的标签”与“可控制状态的标签”区分开。
- 展示一个实验设计原则：若对象无法在空间上分开，可以让它们在时间上分开。
- 对比两种超分辨策略，促使读者追问光毒性、时间分辨率、标记密度和重建假设。
- 显示单分子检测、分子工程与计算叠加怎样组合成新成像方法。

## 可能误导

- 2008 GFP Nobel 不等于所有 PALM 标签只使用原始 GFP；实际需要可光激活或
  可光转换荧光蛋白。
- Moerner 的单分子工作不仅是 GFP，2014 奖也不能缩写成 GFP 工程奖。
- PALM 的超分辨来自稀疏激活、定位精度与多帧重建的组合，不能只归功于软件。
- STED 与 PALM 的样品、速度、光强和标记要求不同；图谱不宣称一种普遍优于
  另一种。

## 缺失证据

- 本路线没有把 2008 GFP 连接到 STED；当前审查未找到 2014 官方材料将该 Nobel
  直接写成 Hell 路线的必要前身。
- 近场显微、STORM、MINFLUX 与更晚的活细胞单分子追踪不在最小图中。
- 若以后公开技术参数比较，需要另补原始论文或权威综述，不能仅靠 Nobel
  通俗材料推导定量优劣。

## UI 结论

- 进入 UI，优先级 27。
- 2008 GFP 分别指向 Moerner 与 Betzig 两条官方跨奖项实线。
- Moerner → Betzig 为同奖组件实线。
- Betzig 与 Hell 无箭头并列，卡片分别突出“时间稀疏”和“空间抑制”。
