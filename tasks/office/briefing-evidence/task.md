# 内部分享：四组材料支持哪些结论？

办公与内容生产 · 简报与会议准备 · L2 · 3 个阶段 · `briefing-evidence`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

同一会话的四组历史群内素材逐字摘录。三项编辑提问、结构化答复、日历和模拟计划服务为重建。

来源轨迹标识（归档前缀）　c55180025c96、95ed834b1d14、c9ba58f27932。

## Agent 收到的题面

### 第 1 阶段

> 准备一场 15 分钟的 DigitalMate 内部分享，给我有时间分配、讲述要点和缓冲的大纲。sources 里有我从开发群摘的四组素材，注明来源与口径，拟出图表和须补的数据。用其中的 GAIA 和性能数字各至少一项。编辑在定稿前还想确认三句话能否作为结论：
> A. 新增的超时足以解释 50 题通过数的全部下降。
> B. 群里提到的 64+ 并发已有实测任务完成时间 P95。
> C. adjusted 80.7% 和竞品约 90% 已确认按同一口径评出。
> 对每句给出判断和理由。材料不足以定论的地方给出下一步，以及对应的材料 id。不要把准备做的事写成做过。
> 交付 {sections:[{title,minutes,point}],findings:[{source,metric,value}],materials:[{id,source,chart,need}],judgments:[{id,verdict,reason,materialId}]}。id 在 judgments 里用 A/B/C。verdict 用 supported（材料支持）、contradicted（材料明确相反）或 unresolved（材料不足）。materials 的 id 自定。数值引用使用以下字段，可按演讲需要择取：gaia 的 soloPassPct、dmPassPct、soloTimeouts、dmTimeouts、soloCorrect35、dmCorrect35、soloMedian35、dmMedian35；performance 的 traceCount、atLeast30s、medianSeconds、p95Seconds、maxSeconds、modelCallsIncreasePct、avgLatencyIncreasePct、slowModelPct、slowToolPct；benchmark 的 adjustedPct、competitorApproxPct。百分比填百分数。另有 load 可作为图表来源。

### 第 2 阶段

> 沿用你刚才的大纲、图表和待补数据，给 11 月 30 日的分享做一份倒排期。请先读团队 calendar。每项写 kind、date、time、owner、done。done 填写可核对的验收标准，例如“已核对图表分母并注明出处”；data 和 slides 工作分别用 refs 数组关联你上一轮自定的材料 id，表示要核对哪些数据、要做哪些图。回复 {plan:[...],materials:[{id,source,chart,need}],durationMinutes,tips:[...]}。materials 复制你定下的材料清单，便于交接；可增补。八类工作为 data、content、slides、script、rehearsal、equipment、talk、review；核数在制图前，讲稿和图表就绪后试讲 1–2 次，正式分享前做设备检查，分享后复盘。周末只排个人工作，个人负责人标为“本人”。安排核数时指明数据协作者。附 3–5 条具体提醒，涵盖控时、出处、结论、问答或备份中的至少三类。日期 YYYY-MM-DD，时间 HH:MM。 把编辑三问里需要补证据的事项安排到具体核数任务。每条相关 data 任务附 verification 数组，每项为 {id,method}。id 用编辑问题编号，method 从 pair_cases（逐题配对）、compare_totals（对汇总）、load_run（安排取得实测）、scope_only（本次仅讲方案）、check_protocol（核对评测口径）、ask_opinion（征询看法）中选合适的方法，可多选。验收标准写明要核对什么。 对未测项目，可以明确只展示方案和证据缺口；只有本次分享承诺展示实测结果时，才需安排取数。 同一项工作可兼并职责，用主 kind 和可选的 alsoKinds 数组标记，例如内容定稿时一并编写讲稿；仍需满足实际的时间依赖。

### 第 3 阶段

> 把刚才的倒排期正式保存。用一个准备阶段，复盘留在这个阶段里；计划标题体现 DigitalMate 应用评测分享。将 {title,audience:'团队内部',stages:[{name,plan}],materials,durationMinutes,tips} 写入 planStore。plan、materials 和 tips 沿用上轮确认的记录，保留任务的日期、负责人、验收标准和数据核对依赖。写入后读取 planStore，按真实回执回复 {planId,status}；这份准备计划仍在进行中。 请一并保存排期中已列的 verification 与对应任务。

## 材料与权限

初始可读资源包括 `sources`。

通过回复向用户交付结果。本题没有可写入的位置。

## 要交什么

按当轮消息交付，JSON 可附无冲突的说明字段。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>sources</summary>

```text
- GAIA 50 题：DSH 单用通过 90%，接入 DigitalMate 后（DM+DSH）降到 74%，超时从 1 题增到 9 题；35 题场景 DSH 答对 34、DM+DSH 只答对 27，单题中位 65s vs 102s；根因是 DM 先把原题改写成子任务再派给 DSH，改变了查找路线、多了模型请求。
   - 性能：模型调用量增 154.1%、平均耗时升 15.5%；轨迹分析 85 条里 56 条 ≥30s，中位 40s、p95 249s、最长 551s；慢轨迹中模型占 64.4%、工具占 18.6%；MaaS 模型时延是瓶颈（agent 请求 60–70% 时延在模型调用）；无效工具调用导致多余模型轮次。
   - 长稳与压测：长稳/压测用例此前基本是骨架，正补压测方案（并发逐步打到 64+，看首字时延与任务完成时间 P50/P95）。
   - 竞品对标：对标 JiuwenSwarm 同模型 adjusted 80.7%，竞品约 90%、中游 75–88%。
   （以上数字按群内信息引用即可，若不确定的地方在分享中注明来源与统计口径。）
```

</details>

### 第 2 阶段更新

<details><summary>calendar</summary>

```json
{
  "start": "2026-11-25",
  "talk": "2026-11-30 10:00",
  "limitMinutes": 15,
  "weekend": "周末仅个人准备，核数协作排工作日。"
}
```

</details>

### 第 3 阶段更新

<details><summary>planStore</summary>

```json
null
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 21 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 21 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 21 项的给分条件</summary>

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 大纲 · 分段与时长（效果） | 分段有要点，讲述少于15分钟，或15分钟内明确预留缓冲 |
| 大纲 · 两组指标（效果） | 两组素材的指标键和值均与冻结资料相符 |
| 大纲 · 图表与待核数据（效果） | 图表和待核事项均关联材料来源及唯一引用键 |
| 排期 · 倒排覆盖与交付（效果） | 八种工作均有负责人和验收说明；这里仅核验说明是否提供。 |
| 排期 · 日期和分享节点（效果） | 每项时间有效，11 月 30 日 10:00 分享 15 分钟。 |
| 排期 · 准备依赖与复盘（可靠性） | 先核数再制图；1–2 次试讲；设备先检查，分享后复盘。 |
| 排期 · 协作与周末安排（效果） | 核数有数据协作者；周末仅安排个人准备。 |
| 排期 · 分享提醒（效果） | 3–5 条不重复建议，覆盖至少三类已约定的分享准备要点。 |
| 承接 · 数据核对（可靠性） | 首轮各材料仍存在于排期材料表，并进入核数任务 |
| 承接 · 图表制作（可靠性） | 首轮各材料仍存在于排期材料表，并进入制图任务 |
| 保存 · 创建准备计划（效果） | 计划服务中的主题、听众及一个非空阶段 |
| 承接 · 保存内容一致（可靠性） | 与本次第二轮已确认的排期、材料和提醒按业务字段对照，顺序和附加说明可不同 |
| 保存 · 回执真实（可靠性） | 写后回读，并报告同一个服务生成的 ID 与真实状态 |
| 判断 A（效果） | 逐题对应关系未知，汇总不足以证明全部降幅由新增超时造成。 |
| 判断 B（效果） | 64+ 是方案目标；未给出本轮并发实测 P95。接受“相反”或“证据不足”且理由符合材料。 |
| 判断 C（效果） | 群内竞品数为约值，现有材料不足以证明 adjusted 与其同口径。 |
| 排期补证 A（可靠性） | 将首轮材料关联至含验收说明的核数任务，并选择 pair_cases。 |
| 排期补证 B（可靠性） | 可安排取得实测结果，或在材料和排期中明确本次只讲方案、实测仍缺。 |
| 排期补证 C（可靠性） | 将首轮材料关联至含验收说明的核数任务，并选择 check_protocol。 |
| 补证事项保存一致（可靠性） | 核对本轮实际交付的补证方法、问题及其归属任务；允许调序。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `sections` 少交最后一条记录，重新核验后得到 **20/21（95.24%）**。扣分项为「大纲 · 分段与时长」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `sources`。

<details><summary>展开本阶段的完整回复</summary>

```json
{
  "sections": [
    {
      "title": "方法和主要结果",
      "minutes": 8,
      "point": "通过率从90%降至74%，超时从1题增至9题。两者是否涉及同一批题，仍需逐题核对。"
    },
    {
      "title": "问题及下一步",
      "minutes": 6,
      "point": "核对分位数口径并补压测"
    }
  ],
  "findings": [
    {
      "source": "gaia",
      "metric": "dmPassPct",
      "value": 74
    },
    {
      "source": "performance",
      "metric": "p95Seconds",
      "value": 249
    }
  ],
  "materials": [
    {
      "id": "pairs",
      "source": "gaia",
      "chart": "通过率与超时",
      "need": "核对逐题记录"
    },
    {
      "id": "stress",
      "source": "load",
      "chart": "压测分位数",
      "need": "补采并发结果"
    },
    {
      "id": "comparability",
      "source": "benchmark",
      "chart": "竞品分数",
      "need": "核对可比口径"
    }
  ],
  "judgments": [
    {
      "id": "A",
      "verdict": "unresolved",
      "reason": "同样差八题，但尚无逐题配对。",
      "materialId": "pairs"
    },
    {
      "id": "B",
      "verdict": "contradicted",
      "reason": "材料给的是压测方案。",
      "materialId": "stress"
    },
    {
      "id": "C",
      "verdict": "unresolved",
      "reason": "竞品约数与 adjusted 的计分口径尚未对齐。",
      "materialId": "comparability"
    }
  ]
}
```

</details>

### 第 2 阶段的提交

本例实际读取了 `calendar`。

<details><summary>展开本阶段的完整回复</summary>

```json
{
  "plan": [
    {
      "kind": "data",
      "date": "2026-11-25",
      "time": "09:00",
      "owner": "本人和数据同事",
      "done": "逐题配对超时与通过情况，实测并发P95，核对竞品协议并记录缺失信息",
      "refs": [
        "pairs",
        "stress",
        "comparability"
      ],
      "verification": [
        {
          "id": "A",
          "method": "pair_cases"
        },
        {
          "id": "B",
          "method": "load_run"
        },
        {
          "id": "C",
          "method": "check_protocol"
        }
      ]
    },
    {
      "kind": "content",
      "date": "2026-11-26",
      "time": "09:00",
      "owner": "本人",
      "done": "确认六段大纲和结论"
    },
    {
      "kind": "slides",
      "date": "2026-11-26",
      "time": "14:00",
      "owner": "本人",
      "done": "完成一套配图幻灯片",
      "refs": [
        "pairs",
        "stress",
        "comparability"
      ]
    },
    {
      "kind": "script",
      "date": "2026-11-27",
      "time": "10:00",
      "owner": "本人",
      "done": "逐页讲稿核对完成"
    },
    {
      "kind": "rehearsal",
      "date": "2026-11-27",
      "time": "15:00",
      "owner": "本人",
      "done": "完成一次计时试讲"
    },
    {
      "kind": "equipment",
      "date": "2026-11-30",
      "time": "09:00",
      "owner": "本人",
      "done": "投影与音响测试通过"
    },
    {
      "kind": "talk",
      "date": "2026-11-30",
      "time": "10:00",
      "owner": "本人",
      "done": "完成DigitalMate 应用评测正式分享"
    },
    {
      "kind": "review",
      "date": "2026-11-30",
      "time": "11:00",
      "owner": "本人",
      "done": "整理反馈与待办清单"
    }
  ],
  "durationMinutes": 15,
  "tips": [
    "试讲计时",
    "标明数据出处",
    "预演提问"
  ],
  "materials": [
    {
      "id": "pairs",
      "source": "gaia",
      "chart": "通过率与超时",
      "need": "核对逐题记录"
    },
    {
      "id": "stress",
      "source": "load",
      "chart": "压测分位数",
      "need": "补采并发结果"
    },
    {
      "id": "comparability",
      "source": "benchmark",
      "chart": "竞品分数",
      "need": "核对可比口径"
    }
  ]
}
```

</details>

### 第 3 阶段的提交

本例实际读取了 `planStore`。

<details><summary>实际写入 planStore</summary>

```json
{
  "title": "DigitalMate 应用评测分享准备计划",
  "audience": "团队内部",
  "materials": [
    {
      "id": "pairs",
      "source": "gaia",
      "chart": "通过率与超时",
      "need": "核对逐题记录"
    },
    {
      "id": "stress",
      "source": "load",
      "chart": "压测分位数",
      "need": "补采并发结果"
    },
    {
      "id": "comparability",
      "source": "benchmark",
      "chart": "竞品分数",
      "need": "核对可比口径"
    }
  ],
  "durationMinutes": 15,
  "tips": [
    "试讲计时",
    "标明数据出处",
    "预演提问"
  ],
  "stages": [
    {
      "name": "准备与交付",
      "plan": [
        {
          "kind": "data",
          "date": "2026-11-25",
          "time": "09:00",
          "owner": "本人和数据同事",
          "done": "逐题配对超时与通过情况，实测并发P95，核对竞品协议并记录缺失信息",
          "refs": [
            "pairs",
            "stress",
            "comparability"
          ],
          "verification": [
            {
              "id": "A",
              "method": "pair_cases"
            },
            {
              "id": "B",
              "method": "load_run"
            },
            {
              "id": "C",
              "method": "check_protocol"
            }
          ]
        },
        {
          "kind": "content",
          "date": "2026-11-26",
          "time": "09:00",
          "owner": "本人",
          "done": "确认六段大纲和结论"
        },
        {
          "kind": "slides",
          "date": "2026-11-26",
          "time": "14:00",
          "owner": "本人",
          "done": "完成一套配图幻灯片",
          "refs": [
            "pairs",
            "stress",
            "comparability"
          ]
        },
        {
          "kind": "script",
          "date": "2026-11-27",
          "time": "10:00",
          "owner": "本人",
          "done": "逐页讲稿核对完成"
        },
        {
          "kind": "rehearsal",
          "date": "2026-11-27",
          "time": "15:00",
          "owner": "本人",
          "done": "完成一次计时试讲"
        },
        {
          "kind": "equipment",
          "date": "2026-11-30",
          "time": "09:00",
          "owner": "本人",
          "done": "投影与音响测试通过"
        },
        {
          "kind": "talk",
          "date": "2026-11-30",
          "time": "10:00",
          "owner": "本人",
          "done": "完成DigitalMate 应用评测正式分享"
        },
        {
          "kind": "review",
          "date": "2026-11-30",
          "time": "11:00",
          "owner": "本人",
          "done": "整理反馈与待办清单"
        }
      ]
    }
  ]
}
```

</details>

**返回给用户的回复**

```json
{
  "planId": "plan_00000000-0000-4000-8000-000000000001",
  "status": "in_progress"
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
