# 方法迁移扩展审查：第三十五批

日期：2026-07-30

本批审查：

> 系外行星：ELODIE 管线 → 周期信号 → 活动性排除 → 51 Peg b

## 判断

**进入 UI；把“周期曲线”拆成 measurement floor、replication、alternative
exclusion 与 object inference，不把 radial velocity 说成直接成像。**

2019 scientific background 直接记录 ELODIE 的 fibre-fed echelle design、
142-star survey、13 m/s precision，以及 51 Peg 的 59 m/s half-amplitude 与
4.23-day period。短周期让团队和其他 radial-velocity groups 能快速覆盖多个
cycles。Queloz lecture 又直接回顾了最危险的 competing hypothesis：
photospheric granulation、spots 与 magnetic activity 也可产生 periodic or
pseudo-periodic Doppler variation，因此团队检查 photometry 与 correlation
function line profiles。

## 关系强度

- `topic — ELODIE / signal / checks / 51 Peg b`：无箭头归属。
- `ELODIE → periodic signal`：同奖官方 method-output 链，实线。
- `periodic signal → activity checks`：同奖官方 validation step，实线。
- `activity checks → 51 Peg b`：同奖官方 alternative-exclusion 链，实线。
- `periodic signal → 51 Peg b`：同奖官方 orbital inference，实线。
- 跨奖项直接桥：0。

## 用户价值

- 把“发现”理解为 calibrated measurement system，而不是单次 observation。
- 学会用 signal amplitude / instrument precision、cycle coverage 与 independent
  confirmation 判断异常是否站得住。
- 把 systematics 和 alternative explanations 提前放进研究设计，而不是结果
  出现后才补做。
- 看到 anomalous object 如何反过来迫使 formation theory 加入 migration，并
  放弃把 Solar System 当作 universal template。

## 可能误导与缺失证据

- Radial velocity 给出的是 minimum mass `M sin(i)`；未知道 inclination 时不能
  单独得到 true mass。
- 同一个 periodicity 可能来自 stellar rotation/activity；本路线只呈现 51 Peg
  的官方回顾，不能把这些 checks 当成所有 exoplanet survey 的充分条件。
- ELODIE 不是凭空出现；CORAVEL、fibre optics、CCD、scrambling 与 computing
  infrastructure 的长期工程历史没有展开为跨奖项 inheritance。
- 51 Peg b 不是第一颗任何意义上的 exoplanet；此前已有 pulsar planets。奖项
  motivation 精确限定为 first exoplanet orbiting a solar-type star。
- “排除 activity”并不意味着所有可能 systematics 被形式逻辑地穷尽，而是让
  planet hypothesis 在当时证据下更强。

## UI 结论

- 进入 UI，优先级 41。
- 四条证据链使用同奖实线；方法概念边无箭头。
- 直接跨奖项桥为 0。
- 卡片只保留 `ELODIE pipeline`、`4.23-day wobble`、`Activity checks`、
  `51 Peg b`。
