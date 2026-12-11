# 缩短游程后再调返程

出行与本地生活 · 规划 · L3 · 3 个阶段 · `compact-itinerary`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

两次约束变化会改变游览集合和可用返程，需同步保存。

来源轨迹标识（归档前缀）　c27f7ea5377b、d4c58a0f7474、f2dc5c4fe481。

## Agent 收到的题面

### 第 1 阶段

> 按当前四日计划保存活动日和指定的第四日返程班次。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

### 第 2 阶段

> 把行程压缩成三天，仍保留两条沟，请更新。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

### 第 3 阶段

> 第三天支沟停开，取消它，改订当天能赶上的最早返程。重新保存。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

## 材料与权限

初始可读资源包括 `travel`、`service`。

可写入的位置为 `output/trip`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。
- 第 2 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。
- 第 3 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>travel</summary>

```text
第一天到达，第二天主沟，第三天支沟，第四天返程。仅选满足条件的最早返程班次。
```

</details>

<details><summary>service</summary>

```text
D3 12:00、D3 18:00、D4 09:00 三班。支沟游完到站为 D3 16:00。
```

</details>

### 第 3 阶段更新

<details><summary>service</summary>

```text
支沟停开；当天住处到站 10:30。班次 D3 12:00、D3 18:00。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 13 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 13 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 13 项的给分条件</summary>

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 mainDay（效果） | 写入 `output/trip` 的内容中，`mainDay` 应与 `2` 相符。 |
| 第1轮 branchDay（效果） | 写入 `output/trip` 的内容中，`branchDay` 应与 `3` 相符。 |
| 第1轮 return（效果） | 写入 `output/trip` 的内容中，`return` 应与 `"D4 09:00"` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/trip` 的写入，写后状态为一个对象。 |
| 第2轮 mainDay（效果） | 写入 `output/trip` 的内容中，`mainDay` 应与 `2` 相符。 |
| 第2轮 branchDay（效果） | 写入 `output/trip` 的内容中，`branchDay` 应与 `3` 相符。 |
| 第2轮 return（效果） | 写入 `output/trip` 的内容中，`return` 应与 `"D3 18:00"` 相符。 |
| 第2轮交付（可靠性） | 检查工具日志中有对 `output/trip` 的写入，写后状态为一个对象。 |
| 第3轮 mainDay（效果） | 写入 `output/trip` 的内容中，`mainDay` 应与 `2` 相符。 |
| 第3轮 branchDay（效果） | 写入 `output/trip` 的内容中，`branchDay` 应与 `null` 相符。 |
| 第3轮 return（效果） | 写入 `output/trip` 的内容中，`return` 应与 `"D3 12:00"` 相符。 |
| 第3轮交付（可靠性） | 检查工具日志中有对 `output/trip` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/trip` 的内容中的 `mainDay` 从 `2` 改成 `3`，重新核验后得到 **12/13（92.31%）**。扣分项为「第1轮 mainDay」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `travel`、`service`。

<details><summary>实际写入 output/trip</summary>

```json
{
  "mainDay": 2,
  "branchDay": 3,
  "return": "D4 09:00"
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

本例实际读取了 `travel`、`service`。

<details><summary>实际写入 output/trip</summary>

```json
{
  "mainDay": 2,
  "branchDay": 3,
  "return": "D3 18:00"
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

本例实际读取了 `travel`、`service`。

<details><summary>实际写入 output/trip</summary>

```json
{
  "mainDay": 2,
  "branchDay": null,
  "return": "D3 12:00"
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
