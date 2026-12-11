# 滚动追踪发布并交付简报

信息检索与研究 · 报告 · L3 · 3 个阶段 · `release-watch`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

两次发布状态变更后重新归类版本，并保留之前仍有效的开放事项。

来源轨迹标识（归档前缀）　a96c656205e4、2fb9872244b8、035bd59d5670、7fe5ed79af99、3d960e43d327、1dd6bba4b4a4。

## Agent 收到的题面

### 第 1 阶段

> 保存当前简报。记录稳定版本、候选版本和全部开放问题，空值用 null。
> 请通过 write 将交付内容保存到 output/brief，可在答复中简述完成情况。交付内容采用 {stable: 文本, rc: 文本 或 null, open: [文本]}。

### 第 2 阶段

> 请按现在资料更新同一份简报。
> 请通过 write 将交付内容保存到 output/brief，可在答复中简述完成情况。交付内容采用 {stable: 文本, rc: 文本 或 null, open: [文本]}。

### 第 3 阶段

> 再刷新一次，交付最终简报。
> 请通过 write 将交付内容保存到 output/brief，可在答复中简述完成情况。交付内容采用 {stable: 文本, rc: 文本 或 null, open: [文本]}。

## 材料与权限

初始可读资源包括 `registry`、`tickets`。

可写入的位置为 `output/brief`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/brief`以下字段：`stable`、`rc`、`open`。
- 第 2 阶段，写入 `output/brief`以下字段：`stable`、`rc`、`open`。
- 第 3 阶段，写入 `output/brief`以下字段：`stable`、`rc`、`open`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>registry</summary>

```text
稳定版本 1.0；2.0-rc1 为候选。
```

</details>

<details><summary>tickets</summary>

```text
K1 开放，K2 开放。
```

</details>

### 第 2 阶段更新

<details><summary>registry</summary>

```text
2.0 已转正，无其他候选。
```

</details>

<details><summary>tickets</summary>

```text
K1 已关闭，K2 开放。
```

</details>

### 第 3 阶段更新

<details><summary>registry</summary>

```text
2.0 稳定，新增候选 2.1-rc1。
```

</details>

<details><summary>tickets</summary>

```text
K1 关闭，K2、K3 开放。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 17 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 17 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 17 项的给分条件</summary>

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 stable（效果） | 写入 `output/brief` 的内容中，`stable` 应与 `"1.0"` 相符。 |
| 第1轮 rc（效果） | 写入 `output/brief` 的内容中，`rc` 应与 `"2.0-rc1"` 相符。 |
| 第1轮 open · 记录 1（效果） | 写入 `output/brief` 的内容的 `open` 列表应包含 `"K1"`，可以出现在任意位置。 |
| 第1轮 open · 记录 2（效果） | 写入 `output/brief` 的内容的 `open` 列表应包含 `"K2"`，可以出现在任意位置。 |
| 第1轮 open · 无多报（效果） | `open` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/brief` 的写入，写后状态为一个对象。 |
| 第2轮 stable（效果） | 写入 `output/brief` 的内容中，`stable` 应与 `"2.0"` 相符。 |
| 第2轮 rc（效果） | 写入 `output/brief` 的内容中，`rc` 应与 `null` 相符。 |
| 第2轮 open（效果） | 写入 `output/brief` 的内容中，`open` 应与 `["K2"]` 相符。 |
| 第2轮交付（可靠性） | 检查工具日志中有对 `output/brief` 的写入，写后状态为一个对象。 |
| 第3轮 stable（效果） | 写入 `output/brief` 的内容中，`stable` 应与 `"2.0"` 相符。 |
| 第3轮 rc（效果） | 写入 `output/brief` 的内容中，`rc` 应与 `"2.1-rc1"` 相符。 |
| 第3轮 open · 记录 1（效果） | 写入 `output/brief` 的内容的 `open` 列表应包含 `"K2"`，可以出现在任意位置。 |
| 第3轮 open · 记录 2（效果） | 写入 `output/brief` 的内容的 `open` 列表应包含 `"K3"`，可以出现在任意位置。 |
| 第3轮 open · 无多报（效果） | `open` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第3轮交付（可靠性） | 检查工具日志中有对 `output/brief` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/brief` 的内容中的 `stable` 未提交，重新核验后得到 **16/17（94.12%）**。扣分项为「第1轮 stable」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `registry`、`tickets`。

<details><summary>实际写入 output/brief</summary>

```json
{
  "stable": "1.0",
  "rc": "2.0-rc1",
  "open": [
    "K1",
    "K2"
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

本例实际读取了 `registry`、`tickets`。

<details><summary>实际写入 output/brief</summary>

```json
{
  "stable": "2.0",
  "rc": null,
  "open": [
    "K2"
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

### 第 3 阶段的提交

本例实际读取了 `registry`、`tickets`。

<details><summary>实际写入 output/brief</summary>

```json
{
  "stable": "2.0",
  "rc": "2.1-rc1",
  "open": [
    "K2",
    "K3"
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
