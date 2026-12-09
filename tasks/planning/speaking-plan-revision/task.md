# 口语计划随可用时段连续调整

学习、健康与消费规划 · 计划 · L3 · 3 个阶段 · `speaking-plan-revision`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

两次可用时段变化后同步改写持久计划，维持每周目标。

来源轨迹标识（归档前缀）　cd2f15c69bbd、7ca71691b811。

## Agent 收到的题面

### 第 1 阶段

> 把两项练习放进单个能容纳它的时段，每个时段最多一项，保存本周计划。
> 请通过 write 将交付内容保存到 output/plan，可在答复中简述完成情况。交付内容采用 {days: {S1: 文本, S2: 文本}}。

### 第 2 阶段

> 周二临时取消，周六新增 35 分钟。请调整已保存的计划。
> 请通过 write 将交付内容保存到 output/plan，可在答复中简述完成情况。交付内容采用 {days: {S1: 文本, S2: 文本}}。

### 第 3 阶段

> 周四也取消，周五只有 20 分钟。请交付仍包含两项练习的最终计划。
> 请通过 write 将交付内容保存到 output/plan，可在答复中简述完成情况。交付内容采用 {days: {S1: 文本, S2: 文本}}。

## 材料与权限

初始可读资源包括 `weekly`、`slots`。

可写入的位置为 `output/plan`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/plan`以下字段：`days`。
- 第 2 阶段，写入 `output/plan`以下字段：`days`。
- 第 3 阶段，写入 `output/plan`以下字段：`days`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>weekly</summary>

```text
练习编号 S1 情景对话 30 分钟，S2 复述 20 分钟，各做一次。
```

</details>

<details><summary>slots</summary>

```text
周二 30 分钟，周四 20 分钟。
```

</details>

### 第 2 阶段更新

<details><summary>slots</summary>

```text
周四20，周六35。
```

</details>

### 第 3 阶段更新

<details><summary>slots</summary>

```text
周五20，周六35。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 6 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 6 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 days（效果） | 写入 `output/plan` 的内容中，`days` 应与 `{"S1":"周二","S2":"周四"}` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/plan` 的写入，写后状态为一个对象。 |
| 第2轮 days（效果） | 写入 `output/plan` 的内容中，`days` 应与 `{"S1":"周六","S2":"周四"}` 相符。 |
| 第2轮交付（可靠性） | 检查工具日志中有对 `output/plan` 的写入，写后状态为一个对象。 |
| 第3轮 days（效果） | 写入 `output/plan` 的内容中，`days` 应与 `{"S1":"周六","S2":"周五"}` 相符。 |
| 第3轮交付（可靠性） | 检查工具日志中有对 `output/plan` 的写入，写后状态为一个对象。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/plan` 的内容中的 `days` 未提交，重新核验后得到 **5/6（83.33%）**。扣分项为「第1轮 days」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `weekly`、`slots`。

<details><summary>实际写入 output/plan</summary>

```json
{
  "days": {
    "S1": "周二",
    "S2": "周四"
  }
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

本例实际读取了 `weekly`、`slots`。

<details><summary>实际写入 output/plan</summary>

```json
{
  "days": {
    "S1": "周六",
    "S2": "周四"
  }
}
```

</details>

**返回给用户的回复**

```json
{
  "saved": true
}
```

### 第 3 阶段的提交

本例实际读取了 `weekly`、`slots`。

<details><summary>实际写入 output/plan</summary>

```json
{
  "days": {
    "S1": "周六",
    "S2": "周五"
  }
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
