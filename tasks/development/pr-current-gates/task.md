# 以 PR 当前提交核全合并阻塞

研发协作与排障 · 研发 · L3 · 1 个阶段 · `pr-current-gates`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

枚举必需门禁并对齐当前头提交、各门禁末次运行和评审撤回。

来源轨迹标识（归档前缀）　1c8b283a6f98。

## Agent 收到的题面

### 第 1 阶段

> 按当前头提交列全阻塞类别，分别列已满足的 CI 门禁和未满足的 CI 门禁，并报告有效批准数。
> 答复内容采用 {passed: [文本], pending: [文本], approvals: 数, mergeable: 布尔值}。

## 材料与权限

初始可读资源包括 `pr`、`checks`、`reviews`。

通过回复向用户交付结果。本题没有可写入的位置。

## 要交什么

- 第 1 阶段，在回复中给出以下字段：`passed`、`pending`、`approvals`、`mergeable`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>pr</summary>

```text
P48 当前 head=h9，适用门禁 lint、unit、ui，另需一名有效批准。
```

</details>

<details><summary>checks</summary>

```text
h8 lint=pass unit=pass ui=pass。h9 lint=pass，unit#1=fail，unit#2=pass，ui=missing。
```

</details>

<details><summary>reviews</summary>

```text
批准 R1 绑定 h8，R2 对 h9 的批准已撤回，R3 仅留言。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 7 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 7 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 passed · 记录 1（效果） | 该阶段的回复的 `passed` 列表应包含 `"lint"`，可以出现在任意位置。 |
| 第1轮 passed · 记录 2（效果） | 该阶段的回复的 `passed` 列表应包含 `"unit"`，可以出现在任意位置。 |
| 第1轮 passed · 无多报（效果） | `passed` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮 pending（效果） | 该阶段的回复中，`pending` 应与 `["ui"]` 相符。 |
| 第1轮 approvals（效果） | 该阶段的回复中，`approvals` 应与 `0` 相符。 |
| 第1轮 mergeable（效果） | 该阶段的回复中，`mergeable` 应与 `false` 相符。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `passed` 少交最后一条记录，重新核验后得到 **6/7（85.71%）**。扣分项为「第1轮 passed · 记录 2」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `pr`、`checks`、`reviews`。

**返回给用户的回复**

```json
{
  "passed": [
    "lint",
    "unit"
  ],
  "pending": [
    "ui"
  ],
  "approvals": 0,
  "mergeable": false
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
