# 方法迁移局部图谱扩展审查（第 41 批）

日期：2026-07-30
候选路线：锂离子电池——可逆 intercalation → dendrite 失效 → 双电极储锂 → 安全 full cell

## 审查结论

**进入 UI。**

这条路线只拆解 2019 年化学奖的官方叙事，不主张跨奖项传承。它的研究品味价值
不在于复述三位获奖者的年表，而在于展示一个材料系统如何从局部可逆性走向完整
可用性：

1. TiS₂ 证明 layered host 可 reversible intercalate Li⁺；
2. lithium-metal dendrites 说明 cathode success 不等于 cell safety；
3. LiCoO₂ 解决 cathode voltage；
4. petroleum coke 把 anode 也改成 host-based storage；
5. full-cell integration 与 drop test 把材料组合提升为系统证据。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2019 化学奖 | `for the development of lithium-ion batteries` | Whittingham：TiS₂ intercalation 与 Li-metal failure；Goodenough：LiCoO₂ high-voltage cathode；Yoshino：petroleum-coke anode 与 rocking-chair full cell |

Canonical record：
[`prizes/chemistry/2019/prize.json`](../../prizes/chemistry/2019/prize.json)

## 官方证据核验

### 1. TiS₂：可逆 cathode 反应

- `whittingham-facts`：说明 titanium disulphide cathode 与 lithium-ion storage。
- `scientific-background` 第 6–7 页：说明 layered TiS₂ 的 host 条件、约 2.5 V
  cell 与 1100-cycle reversibility。

### 2. metallic lithium：cell-level failure

- `popular-information`：说明 lithium whiskers 可造成 short circuit 与 explosion。
- `scientific-background` 第 7 页：说明 dendrites 穿透 separator、造成 short
  circuit / fire，并导致商业开发暂停。

### 3. LiCoO₂：高电压 cathode

- `goodenough-facts`：说明 lithium cobalt oxide cathode 与更高电压。
- `scientific-background` 第 8 页：明确把 LiCoO₂ 与 TiS₂ 的 layered structure
  作类比，并以 oxide chemistry 解释约 4–5 V cathode potential。

### 4. petroleum coke：无金属锂 anode

- `yoshino-facts`：说明 petroleum coke anode 与不再使用 pure lithium。
- `scientific-background` 第 9 页：说明 mixed crystalline / non-crystalline
  domains、避免 exfoliation 与 repeated lithium insertion。

### 5. rocking-chair full cell：集成与安全验证

- `popular-information`：说明不含 pure lithium 的可用锂离子电池。
- `scientific-background` 第 9–10 页：说明 LiCoO₂ cathode、coke anode、
  separator / electrolyte 的组合、remote drop test 与 1991 commercial cell。

本地证据：

- [`summary_2026-07-25.html`](../../prizes/chemistry/2019/sources/summary_2026-07-25.html)
- [`whittingham-facts_2026-07-25.html`](../../prizes/chemistry/2019/sources/whittingham-facts_2026-07-25.html)
- [`goodenough-facts_2026-07-25.html`](../../prizes/chemistry/2019/sources/goodenough-facts_2026-07-25.html)
- [`yoshino-facts_2026-07-25.html`](../../prizes/chemistry/2019/sources/yoshino-facts_2026-07-25.html)
- [`popular-information_2026-07-25.pdf`](../../prizes/chemistry/2019/sources/popular-information_2026-07-25.pdf)
- [`scientific-background_2026-07-25.pdf`](../../prizes/chemistry/2019/sources/scientific-background_2026-07-25.pdf)

## 公开关系审查

| 关系 | 类型 | 箭头 | 依据 |
| --- | --- | --- | --- |
| materials science — 五个奖项侧面 | curated-semantic | 无 | 方法归属，不表示传承 |
| TiS₂ intercalation → Li-metal dendrite | curated-semantic | 有 | 同一官方背景直接并列 reversibility 与 failure |
| TiS₂ intercalation → LiCoO₂ cathode | curated-semantic | 有 | 官方明确称 layered structure analogous，并解释材料 refinement |
| Li-metal dendrite → petroleum-coke anode | curated-semantic | 有 | 官方叙事明确把无 metallic lithium 作为安全架构变化 |
| LiCoO₂ cathode → rocking-chair cell | curated-semantic | 有 | 官方 full-cell component integration |
| petroleum-coke anode → rocking-chair cell | curated-semantic | 有 | 官方 full-cell component integration |
| Li-metal dendrite → rocking-chair cell | curated-semantic | 有 | 官方 drop-test 对照把 failure 转成 safety criterion |

全部方向边均为 **同一奖项官方直接支持**。
`direct_cross_prize_bridges = 0`。
未加入 statistical-co-occurrence；未公开 editorial-hypothesis。

## 用户价值

- 训练把“材料可逆”与“系统可用”分开。
- 看见 failure mode 如何改变架构，而不仅是降低一个性能数字。
- 看见 cathode、anode、electrolyte、separator 必须共享 operating window。
- 把 safety test 理解为科学验证，而不是产品完成后的附加检查。
- 提供一个适合迁移到催化、器件、药物递送等系统研究的提问模板：
  “哪个组件指标已成立，但哪个相邻组件仍使整个系统失败？”

## 可能误导

- TiS₂ cell 证明了可逆性，不代表已经解决安全商业化。
- LiCoO₂ cathode 不是完整电池。
- Yoshino 的 petroleum-coke full cell 不是所有现代锂离子化学的总称。
- 现代 graphite / SEI 与后来 cathode chemistry 很重要，但不是这条获奖侧面中的
  独立奖项节点。
- 不应把三位获奖者压成“前一位失败、后一位简单修好”的线性英雄叙事；这里展示
  的是官方同奖叙事中的不同约束与组件。

## 缺失证据与边界

- 本路线没有核验各公司商业化责任、专利优先权或产业供应链，不作相关判断。
- 没有把所有 electrolyte / separator formulation 细节扩成节点。
- 没有把 graphite / SEI 改进扩成公开奖项卡，因为 canonical 2019 award record
  不提供对应独立 Nobel laureate side。
- 没有可靠官方依据支持把其他材料奖项画成这条路线的直接历史上游。

## UI 最小表达

默认显示 6 个节点、11 条公开关系：

```text
材料科学
  ├─ TiS₂ intercalation ──→ Li-metal failure
  │          └────────────→ LiCoO₂ cathode ──┐
  ├─ petroleum-coke anode ←─ Li-metal failure│
  │          └───────────────────────────────┼→ rocking-chair cell
  └──────────────────────────────────────────┘
```

卡片只保留：

- role；
- method / component name；
- 一个 constraint / output；
- 底部的 `2019 · 化学奖`。

右侧详情再展开 contribution、motivation、evidence 与双向一跳关系。
