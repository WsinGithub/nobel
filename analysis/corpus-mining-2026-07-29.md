# Nobel corpus mining memo — 2026-07-29

## 中文摘要

本轮使用 400 条字段完整的奖项记录、751 个“获奖者—奖项”观察值和
3,708 条逻辑来源，得到七个值得继续验证的方向：

1. **奖项单位从个人变成了受三人上限约束的小团队。** 单人奖从
   1903–1949 年的 75.7% 降到 2010–2025 年的 12.5%，三人奖从 4.3%
   升到 59.4%。
2. **获奖年龄显著上升。** 同期近似中位年龄从 50 岁升到 69 岁；仅凭出生
   年份还无法区分“发现到授奖的等待更久”和“决定性工作发生得更晚”。
3. **现代奖项越来越像概念、证据和工程的组合。** 同一奖项覆盖三种贡献
   模式的比例从 6.1% 升到 32.8%；近年物理和化学的工程标签尤其突出。
4. **美国机构集中度先急升、后部分回落。** 美国获奖时机构的分数占比在
   1990–2009 年达到 72.4%，2010–2025 年回落到 63.0%；有效国家数从
   3.3 回升到 4.6，但尚未恢复到早期的分散程度。
5. **少数机构是长期的跨学科“通才”。** Harvard、MIT、Stanford、
   Princeton、Cambridge、Columbia 和 UC Berkeley 都横跨库内四类奖项。
6. **方法迁移可以形成清晰的知识链。** 例如“核磁共振测量 → 精密共振
   方法 → MRI”，以及“X 射线衍射 → 分子结构 → 蛋白质结构 → 抗体功能”。
7. **重要主题更像周期性脉冲，而不是被新主题线性替代。** 催化、量子物理、
   免疫学、材料科学和基因调控都在相隔数十年后被新的方法或应用重新打开。

最值得优先推进的是一个小规模的**方法迁移知识图谱 + 里程碑年份试点**。
它可以直接复用现有 contribution 文本和来源引用，同时检验三个核心假设：
获奖年龄上升是否来自更长的认可滞后、三人奖是否真的更具角色互补性，以及
沉寂主题是否通常由新工具重新激活。

## Snapshot and method

- Snapshot time: 2026-07-29 11:53 CST.
- Input commit: `b6921f24dd4eec484fb1becd7d7d0ac7a06ac374`, plus complete
  uncommitted canonical prize records present at snapshot time.
- Included: 400 complete prize records, 751 laureate-award observations, and
  3,708 logical sources.
- Coverage: all 400 prizes contain `display` and `contributions`; all 751
  laureate-award observations contain an approximate birth year and a role
  profile; 744 have at least one award-time affiliation.
- Excluded: a prize file still being written at snapshot time because it did
  not yet contain laureates, sources, display, or contributions.

The unit of analysis is usually a laureate at one award, not a unique person.
A repeat laureate therefore contributes one observation for each award.
Approximate age is `prize year - birth year`, so it may differ from exact age
by one year.

Country concentration uses award-time affiliations, not nationality. A
laureate with affiliations in several countries contributes a total weight of
one, divided equally among those countries. “Cross-border” means that the
recorded birth country is absent from all recorded award-affiliation countries;
it does not imply nationality or a permanent migration.

Role and topic results use the repository's curated, multi-label editorial
tags. They are useful for hypothesis generation, not causal claims. Institution
names are counted as exact strings and are not yet entity-normalized.

## The corpus in one table

| Award cohort | Prizes | Mean laureates | Solo prizes | Three-person prizes | Median approximate age | All three role modes | Cross-border | US affiliation share | Effective countries |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1903–1949 | 115 | 1.29 | 75.7% | 4.3% | 50.0 | 6.1% | 28.1% | 20.1% | 9.8 |
| 1950–1969 | 61 | 1.85 | 41.0% | 26.2% | 53.0 | 14.8% | 30.1% | 51.8% | 5.3 |
| 1970–1989 | 80 | 1.95 | 37.5% | 32.5% | 59.5 | 22.5% | 32.7% | 58.4% | 4.7 |
| 1990–2009 | 80 | 2.20 | 22.5% | 42.5% | 63.5 | 27.5% | 28.5% | 72.4% | 3.3 |
| 2010–2025 | 64 | 2.47 | 12.5% | 59.4% | 69.0 | 32.8% | 35.3% | 63.0% | 4.6 |

“All three role modes” means the union of laureate tags within a prize contains
`conceptual`, `empirical`, and `engineering`. Role percentages are multi-label.
“Effective countries” is `exp(Shannon entropy)` over fractional affiliation
country weights; a larger number means a more geographically distributed
portfolio.

The first cohort is not a fully closed historical universe because the
repository is still completing a few earliest years. The large directional
changes are nevertheless too large to be explained by one or two additional
records.

## Seven high-value findings

### 1. The award unit changed from an individual to a bounded team

Mean laureates per prize rose from 1.29 to 2.47. Solo prizes fell from 75.7% to
12.5%, while three-person prizes rose from 4.3% to 59.4%.

This is a statement about how Nobel recognition is allocated, not the true size
of a discovery team. Since a prize can recognize at most three people, the
recent distribution is increasingly pressed against the institutional cap.
That makes “who was left outside the prize” a more important research question
in later decades.

### 2. Recognition is getting much older

Median approximate award age rose by 19 years, from 50 to 69. The current data
cannot distinguish among at least four explanations:

1. a longer interval between discovery and recognition;
2. older ages at the decisive work;
3. a backlog caused by more eligible discoveries and a three-person cap;
4. a change toward contributions that require longer validation or diffusion.

Birth year alone identifies the phenomenon but cannot identify its cause. A
small derived milestone dataset would have unusually high explanatory value.

### 3. Modern prizes increasingly combine concept, evidence, and engineering

Prizes whose combined role profile covers all three modes increased from 6.1%
to 32.8%. Recent category signatures are sharply different:

| Category, 2010–2025 | Conceptual | Empirical | Engineering |
| --- | ---: | ---: | ---: |
| Physics | 46.5% | 67.4% | 65.1% |
| Chemistry | 67.4% | 60.5% | 72.1% |
| Physiology or Medicine | 54.1% | 100.0% | 24.3% |
| Economic Sciences | 77.1% | 51.4% | 11.4% |

Chemistry and physics now have the strongest engineering component; medicine
is universally empirical in the current role coding; economics remains mostly
conceptual but has a substantial empirical component. The useful unit for
future analysis is therefore not “theory versus experiment”, but the
multi-label composition of a prize.

### 4. Geographic concentration peaked, then partially unwound

The fractional US share of award-time affiliations rose from 20.1% in
1903–1949 to 72.4% in 1990–2009, then fell to 63.0% in 2010–2025. The effective
number of affiliation countries moved from 9.8 to 3.3 and then back to 4.6.

This looks like partial rebalancing after a strong US-centralization phase, not
a return to the early geographically dispersed pattern. Meanwhile the
cross-border birth-to-award-affiliation measure rose from 28.1% to 35.3%.
Recent cross-border rates are particularly high in physics (40.5%) and
chemistry (41.9%), but lower in medicine (21.6%).

The next useful split is “country that attracts talent” versus “country that
retains locally born talent”, with multi-affiliation handled as a network
rather than a single destination.

### 5. A small group of institutions are durable disciplinary generalists

Exact-string counts already reveal institutions that recur across all four
categories:

| Institution | Laureate-awards | Distinct prizes | Span |
| --- | ---: | ---: | --- |
| Harvard University | 28 | 27 | 1914–2023 |
| Massachusetts Institute of Technology (MIT) | 25 | 22 | 1964–2024 |
| Stanford University | 22 | 21 | 1952–2022 |
| Princeton University | 18 | 17 | 1945–2024 |
| University of Cambridge | 18 | 17 | 1906–2019 |
| Columbia University | 17 | 17 | 1934–2023 |
| University of California, Berkeley | 16 | 14 | 1949–2025 |

The interesting question is not another raw ranking. It is whether generalist
institutions disproportionately produce cross-domain methods and mixed-role
prizes, while specialist institutions produce deeper but narrower pipelines.
Entity normalization must come first: for example, “University of California”
and campus-specific names currently fragment the same system.

### 6. Methods migrate across prize categories in traceable chains

Several curated-tag bridges have enough semantic detail to support case-study
timelines:

- **Magnetic resonance:** Physics 1952 developed nuclear magnetic resonance
  measurement; Physics 1966 extended precision resonance methods; Medicine
  2003 recognized spatial encoding and fast reconstruction for MRI.
- **Diffraction to biological structure:** Physics 1914 and 1915 established
  X-ray diffraction and practical crystal analysis; Chemistry 1936 extended
  diffraction to molecular structure; Chemistry 1962 solved protein structure;
  Medicine 1972 connected protein architecture to antibody function.
- **Electron microscopy:** Medicine 1974 used it to connect organelles with
  function; Chemistry 1982 combined it with diffraction and reconstruction for
  molecular assemblies; Physics 1986 recognized electron optics and
  atomic-resolution instrumentation.

The electron-microscopy sequence is a warning against treating prize year as
the direction of knowledge transfer: applications may be recognized before an
instrumental advance receives its own prize. A proper graph needs typed edges
such as `invented`, `made measurable`, `reconstructed`, `applied`, and
`scaled`, not merely a shared tag.

Across the current tags, chemistry and medicine share 30 labels, physics and
chemistry share 15, and physics and medicine share four. `electron-microscopy`
is the only current label spanning three categories.

### 7. Nobel themes behave like pulses, not a linear frontier

Some topics repeatedly return after long gaps:

- `catalysis`: seven prizes across 1909–2025;
- `quantum-physics`: ten prizes across 1918–2025 and seven decades;
- `immunology`: seven prizes across 1930–2025;
- `materials-science`: 1920, then 2011, 2023, and 2025;
- `gene-regulation`: five prizes across 1965–2024.

This suggests a useful “idea returns” model: a topic can move through discovery,
measurement, mechanism, control, and application waves. The long gaps are
potentially more informative than raw frequency because they may identify the
instrument or conceptual change that reopened a field.

## A taxonomy blind spot

No current display tag bridges Economic Sciences with any of the three natural
science categories. This should not be read as proof of intellectual isolation:
economics shares many institutions with the other categories and its methods
include measurement, prediction, optimization, experiments, computation, and
causal identification.

The tag system is currently strongest as a subject ontology and weaker as a
cross-disciplinary “knowledge function” ontology. A second orthogonal layer
would make cross-category comparison more meaningful:

- `measurement`
- `causal-identification`
- `prediction`
- `classification`
- `optimization`
- `mechanism`
- `design-and-control`
- `scaling`
- `platform-method`
- `computation`

These should not replace domain tags. They would describe what a contribution
does, while the existing tags describe what it is about.

## Brainstorming backlog

### P0 — Recognition-lag atlas

Add a derived milestone table for a deliberately small sample:

```text
prize_id
milestone_year
milestone_type: question | theory | observation | experiment | tool | application
description
source_ids
```

Start with 30 structurally different prizes rather than the whole corpus. Test:

- whether the 19-year rise in award age is mainly recognition lag;
- whether engineering-heavy prizes have different lag distributions;
- whether three-person prizes combine milestones from different decades;
- whether recurring topics are reopened by new tools.

This has the highest explanatory value because it unlocks age, topic-wave, and
team-composition questions at once.

### P0 — Method-migration knowledge graph

Create typed links among prize, method, topic, institution, and role. Begin
with magnetic resonance, diffraction, electron microscopy, catalysis, and
gene regulation. Candidate outputs:

- a timeline showing invention → measurement → application;
- “downstream impact” cards for an enabling method;
- reverse lookup from a medical or materials application to its physical or
  chemical prerequisites;
- detection of old platform methods that have not yet produced a recognized
  downstream application in another category.

### P0 — Institution and talent-flow normalization

Introduce a derived alias table rather than changing canonical organization
strings. Then calculate:

- institution category entropy: generalist versus specialist;
- persistence: one burst versus multi-decade pipeline;
- birth-country → award-country flow;
- institution-to-institution co-affiliation edges;
- whether high-mobility prizes are more likely to bridge topics or role modes.

### P1 — Team archetypes

Cluster prizes by member-level role sets, not just team size:

- single-mode team;
- concept + evidence;
- evidence + engineering;
- full-stack concept + evidence + engineering;
- same-role parallel contributors.

Then compare archetypes by category, decade, age, institution diversity, and
topic recurrence. This could clarify whether three-person prizes are genuinely
more complementary or simply divide credit among similar contributions.

### P1 — Topic pulse detector

For each curated topic, derive:

- first and most recent recognition;
- awards per decade;
- longest quiet interval;
- category transitions;
- role-mode transitions.

Use it to find “dormant but returning” fields and to distinguish a new topic
from a mature topic entering a new phase. Because tags are editorial, every
automatically suggested pulse should link back to the prize contribution text.

## Eight questions worth putting on a whiteboard

1. Is the rise in award age mostly a longer discovery-to-prize lag, or a shift
   toward later-career decisive work?
2. Has the three-person cap become a stronger distortion as recognized science
   becomes more team-based?
3. Do generalist institutions create more cross-category method transfers than
   specialist institutions?
4. Does international mobility correlate with bridge topics, mixed role modes,
   or multi-institution awards?
5. Which methods show a repeated sequence of measurement → mechanism →
   application, and how long is each transition?
6. Which long-dormant topics were revived by a new instrument rather than a new
   theory?
7. Is the post-2010 reduction in US concentration broad-based across categories
   or driven by a few countries and dual affiliations?
8. Is economics genuinely less connected to the natural sciences, or does the
   current subject-tag ontology simply fail to express shared knowledge
   functions?

## Recommended next move

Build the method-migration graph first, but add milestone years to the same
small pilot. It can use existing contribution text and source references,
produces a reader-visible result quickly, and simultaneously tests the richer
derived data model needed for recognition-lag analysis. Normalize only the
institutions encountered in that pilot; a corpus-wide organization cleanup can
wait until the graph proves which distinctions matter.
