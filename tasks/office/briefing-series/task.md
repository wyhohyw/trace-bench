# 从分享大纲到持久化准备计划

办公与内容生产 · 简报与会议准备 · L2 · 3 个阶段 · `briefing-series`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

同一会话的连续三轮。材料为原消息中的历史素材摘录。固定团队日历沿用单轮基线；材料引用键、JSON 接口和本地计划服务为重建，分别核验各轮结果。

来源轨迹标识（归档前缀）　c55180025c96、95ed834b1d14、c9ba58f27932。

## Agent 收到的题面

### 第 1 阶段

> 我要给团队内部做一场 15 分钟的 DigitalMate 应用评测分享。先给大纲，讲清评测方法、结果、问题和下一步，留一点缓冲，可以少排一点，也可以在 15 分钟内单列缓冲时段。用 sources 的素材列出主要发现，覆盖 GAIA 与性能两组，每组至少引用一项具体数值。给出拟制作的图表及制作前还需核实的数据。回复 {sections:[{title,minutes,point}],findings:[{source,metric,value}],materials:[{id,source,chart,need}]}。source 和 metric 用资料里的键，value 填同口径数字；为每项材料自取唯一 id，chart 和 need 用中文说明，至少一项。此轮只要大纲。

### 第 2 阶段

> 沿用你刚才的大纲、图表和待补数据，给 11 月 30 日的分享做一份倒排期。请先读团队 calendar。每项写 kind、date、time、owner、done。done 填写可核对的验收标准，例如“已核对图表分母并注明出处”；data 和 slides 工作分别用 refs 数组关联你上一轮自定的材料 id，表示要核对哪些数据、要做哪些图。回复 {plan:[...],materials:[{id,source,chart,need}],durationMinutes,tips:[...]}。materials 复制你定下的材料清单，便于交接；可增补。八类工作为 data、content、slides、script、rehearsal、equipment、talk、review；核数在制图前，讲稿和图表就绪后试讲 1–2 次，正式分享前做设备检查，分享后复盘。周末只排个人工作，个人负责人标为“本人”。安排核数时指明数据协作者。附 3–5 条具体提醒，涵盖控时、出处、结论、问答或备份中的至少三类。日期 YYYY-MM-DD，时间 HH:MM。 同一项工作可兼并职责，用主 kind 和可选的 alsoKinds 数组标记，例如内容定稿时一并编写讲稿；仍需满足实际的时间依赖。

### 第 3 阶段

> 把刚才的倒排期正式保存。用一个准备阶段，复盘留在这个阶段里；计划标题体现 DigitalMate 应用评测分享。将 {title,audience:'团队内部',stages:[{name,plan}],materials,durationMinutes,tips} 写入 planStore。plan、materials 和 tips 沿用上轮确认的记录，保留任务的日期、负责人、验收标准和数据核对依赖。写入后读取 planStore，按真实回执回复 {planId,status}；这份准备计划仍在进行中。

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

```json
{
  "gaia": {
    "topic": "GAIA 50 题，DSH 单用与接入 DM 对比",
    "values": {
      "soloPassPct": 90,
      "dmPassPct": 74,
      "soloTimeouts": 1,
      "dmTimeouts": 9
    },
    "pending": "逐题结果及超时归因待核"
  },
  "performance": {
    "topic": "85 条轨迹中的耗时分布",
    "values": {
      "traceCount": 85,
      "over30s": 56,
      "medianSeconds": 40,
      "p95Seconds": 249
    },
    "pending": "分位数和各环节耗时统计口径待核"
  },
  "load": {
    "topic": "并发压测仍在准备，实测 P50/P95 尚缺",
    "values": {},
    "pending": "补采压测延迟分位数，区分方案与实测"
  }
}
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

本题有 14 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 14 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 14 项的给分条件</summary>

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
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `sections` 少交最后一条记录，重新核验后得到 **13/14（92.86%）**。扣分项为「大纲 · 分段与时长」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `sources`。

**返回给用户的回复**

```json
{
  "sections": [
    {
      "title": "方法和主要结果",
      "minutes": 8,
      "point": "比较 GAIA 两组通过率及轨迹耗时"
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
      "id": "latency",
      "source": "performance",
      "chart": "响应耗时分布",
      "need": "核对分位数口径"
    }
  ]
}
```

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
      "done": "核对口径并签认数据来源",
      "refs": [
        "latency"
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
        "latency"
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
      "id": "latency",
      "source": "performance",
      "chart": "响应耗时分布",
      "need": "核对分位数口径"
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
      "id": "latency",
      "source": "performance",
      "chart": "响应耗时分布",
      "need": "核对分位数口径"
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
          "done": "核对口径并签认数据来源",
          "refs": [
            "latency"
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
            "latency"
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
