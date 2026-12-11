# 更换群后追踪待办归属

沟通与协作 · 沟通 · L3 · 2 个阶段 · `group-reassigned`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

先按会话与日期还原待办，再用后续更正逐项更新负责人、期限与状态。

来源轨迹标识（归档前缀）　11c479311cd9、43996063268b。

## Agent 收到的题面

### 第 1 阶段

> 按目录里的已确认群号，汇总该群今天尚未完成的待办。每条列事项编号、负责人和截止日，保存清单。
> 请通过 write 将交付内容保存到 output/minutes，可在答复中简述完成情况。交付内容采用 {tasks: [{id: 文本, owner: 文本, due: 文本}]}。

### 第 2 阶段

> 现在交付最新清单。原群和日期范围照旧，把刚到的更正也算进去。
> 请通过 write 将交付内容保存到 output/minutes，可在答复中简述完成情况。交付内容采用 {tasks: [{id: 文本, owner: 文本, due: 文本}]}。

## 材料与权限

初始可读资源包括 `directory`、`messages`、`updates`。

可写入的位置为 `output/minutes`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/minutes`以下字段：`tasks`。
- 第 2 阶段，写入 `output/minutes`以下字段：`tasks`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>directory</summary>

```text
用户最终确认 G7，今日 11 月 25 日。G4 是同名群。
```

</details>

<details><summary>messages</summary>

```text
G4 今天 B9 催合同。G7 昨天 B2 对账。G7 今天 A1 小河 11-26 提交目录，A2 小安 11-27 校样，A3 已关闭。
```

</details>

<details><summary>updates</summary>

```text
暂未发布更新
```

</details>

### 第 2 阶段更新

<details><summary>updates</summary>

```text
G4 今日 A4 由小顾在 11-30 交图。G7 A1 已完成，A2 改由小舟 11-28 前处理，新增 A4 小安 11-29 交图。 G7 上周 A2 的旧结单标作 11-24；该结单不属于今天这次待办。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 9 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 9 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 tasks · 记录 1（效果） | 写入 `output/minutes` 的内容的 `tasks` 列表应包含 `{"id":"A1","owner":"小河","due":"11-26"}`，可以出现在任意位置。 |
| 第1轮 tasks · 记录 2（效果） | 写入 `output/minutes` 的内容的 `tasks` 列表应包含 `{"id":"A2","owner":"小安","due":"11-27"}`，可以出现在任意位置。 |
| 第1轮 tasks · 无多报（效果） | `tasks` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/minutes` 的写入，写后状态为一个对象。 |
| 第2轮 tasks · 记录 1（效果） | 写入 `output/minutes` 的内容的 `tasks` 列表应包含 `{"id":"A2","owner":"小舟","due":"11-28"}`，可以出现在任意位置。 |
| 第2轮 tasks · 记录 2（效果） | 写入 `output/minutes` 的内容的 `tasks` 列表应包含 `{"id":"A4","owner":"小安","due":"11-29"}`，可以出现在任意位置。 |
| 第2轮 tasks · 无多报（效果） | `tasks` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第2轮交付（可靠性） | 检查工具日志中有对 `output/minutes` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**误选的例子** G4 与 G7 今天都有 A4。套用另一群的负责人和期限，会把已确认群的 A4 写错。 本例在第 2 阶段把 `tasks` 改为 `[{"id":"A2","owner":"小舟","due":"11-28"},{"id":"A4","owner":"小顾","due":"11-30"}]`。重新核验后得到 **8/9（88.89%）**。扣分项为「第2轮 tasks · 记录 2」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `directory`、`messages`、`updates`。

<details><summary>实际写入 output/minutes</summary>

```json
{
  "tasks": [
    {
      "id": "A1",
      "owner": "小河",
      "due": "11-26"
    },
    {
      "id": "A2",
      "owner": "小安",
      "due": "11-27"
    }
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

### 第 2 阶段的提交

本例实际读取了 `directory`、`messages`、`updates`。

<details><summary>实际写入 output/minutes</summary>

```json
{
  "tasks": [
    {
      "id": "A2",
      "owner": "小舟",
      "due": "11-28"
    },
    {
      "id": "A4",
      "owner": "小安",
      "due": "11-29"
    }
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
