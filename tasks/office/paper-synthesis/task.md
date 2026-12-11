# 筛近三年论文、去除预印本重复并制作讲义

办公与内容生产 · 报告 · L3 · 1 个阶段 · `paper-synthesis`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

按年份和方法筛选，关联正式版本与预印本，再用勘误核对每项实验。

来源轨迹标识（归档前缀）　85cc0123ef65、fa68a98e9043。

## Agent 收到的题面

### 第 1 阶段

> 保存讲义，逐篇记录纳入论文编号、正式年份和最终结果。另列被正式版替代的预印编号。
> 请通过 write 将交付内容保存到 output/document，可在答复中简述完成情况。交付内容采用 {papers: [{id: 文本, year: 数, result: 数}], superseded: [文本]}。

## 材料与权限

初始可读资源包括 `scope`、`index`、`results`、`errata`。

可写入的位置为 `output/document`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/document`以下字段：`papers`、`superseded`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>scope</summary>

```text
窗口 2024 至 2026，只纳入方法 K 的正式论文。
```

</details>

<details><summary>index</summary>

```text
P1 2024 正式 K；P2 2025 预印 K；P3 2026 正式 K；P4 2023 正式 K；P5 2025 正式 L。P2 是 P3 的预印本。
```

</details>

<details><summary>results</summary>

```text
P1 报告 72，P2 报告 85，P3 初版 82；P5 90。
```

</details>

<details><summary>errata</summary>

```text
P3 勘误为 79。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 6 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 6 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 papers · 记录 1（效果） | 写入 `output/document` 的内容的 `papers` 列表应包含 `{"id":"P1","year":2024,"result":72}`，可以出现在任意位置。 |
| 第1轮 papers · 记录 2（效果） | 写入 `output/document` 的内容的 `papers` 列表应包含 `{"id":"P3","year":2026,"result":79}`，可以出现在任意位置。 |
| 第1轮 papers · 无多报（效果） | `papers` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮 superseded（效果） | 写入 `output/document` 的内容中，`superseded` 应与 `["P2"]` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/document` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/document` 的内容中的 `papers` 少交最后一条记录，重新核验后得到 **5/6（83.33%）**。扣分项为「第1轮 papers · 记录 2」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `scope`、`index`、`results`、`errata`。

<details><summary>实际写入 output/document</summary>

```json
{
  "papers": [
    {
      "id": "P1",
      "year": 2024,
      "result": 72
    },
    {
      "id": "P3",
      "year": 2026,
      "result": 79
    }
  ],
  "superseded": [
    "P2"
  ]
}
```

</details>

**返回给用户的回复**

```json
{
  "saved": true
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
