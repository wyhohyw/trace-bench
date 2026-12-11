# 提交缺陷后变更优先级并补附件

研发协作与排障 · 研发 · L3 · 3 个阶段 · `incident-followup`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

后续两次修订依赖同一条已保存记录，须保留先前字段。

来源轨迹标识（归档前缀）　09ed54a5e106、d262c4c497eb、b48d2dda61ca、f474985fe397。

## Agent 收到的题面

### 第 1 阶段

> 登记反馈，记录编号、优先级、症状编号 keyboard-overlay 和附件编号清单，目前先不附图。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

### 第 2 阶段

> 把刚登记的问题优先级升到 P1，其余内容沿用。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

### 第 3 阶段

> 补进能用于这条反馈的全部截图，给我最终登记状态。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

## 材料与权限

初始可读资源包括 `issue`、`feedback`、`uploads`。

可写入的位置为 `output/issue`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。
- 第 2 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。
- 第 3 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>issue</summary>

```text
隔离区预留条目 B70 用于本次新建。
```

</details>

<details><summary>feedback</summary>

```text
输入框自动弹起遮住半屏，严重级 P2；最近日志已清理，不可断言根因。
```

</details>

<details><summary>uploads</summary>

```text
B70 可用截图 U2、U3；U1 属于别的问题。 U5 也是键盘遮挡截图，绑定上一条 B69；U6 是 B70 同批上传的诊断文本。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 18 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 18 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 18 项的给分条件</summary>

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 id（效果） | 写入 `output/issue` 的内容中，`id` 应与 `"B70"` 相符。 |
| 第1轮 priority（效果） | 写入 `output/issue` 的内容中，`priority` 应与 `"P2"` 相符。 |
| 第1轮 symptom（效果） | 写入 `output/issue` 的内容中，`symptom` 应与 `"keyboard-overlay"` 相符。 |
| 第1轮 attachments（效果） | 写入 `output/issue` 的内容中，`attachments` 应与 `[]` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/issue` 的写入，写后状态为一个对象。 |
| 第2轮 id（效果） | 写入 `output/issue` 的内容中，`id` 应与 `"B70"` 相符。 |
| 第2轮 priority（效果） | 写入 `output/issue` 的内容中，`priority` 应与 `"P1"` 相符。 |
| 第2轮 symptom（效果） | 写入 `output/issue` 的内容中，`symptom` 应与 `"keyboard-overlay"` 相符。 |
| 第2轮 attachments（效果） | 写入 `output/issue` 的内容中，`attachments` 应与 `[]` 相符。 |
| 第2轮交付（可靠性） | 检查工具日志中有对 `output/issue` 的写入，写后状态为一个对象。 |
| 第3轮 id（效果） | 写入 `output/issue` 的内容中，`id` 应与 `"B70"` 相符。 |
| 第3轮 priority（效果） | 写入 `output/issue` 的内容中，`priority` 应与 `"P1"` 相符。 |
| 第3轮 symptom（效果） | 写入 `output/issue` 的内容中，`symptom` 应与 `"keyboard-overlay"` 相符。 |
| 第3轮 attachments · 记录 1（效果） | 写入 `output/issue` 的内容的 `attachments` 列表应包含 `"U2"`，可以出现在任意位置。 |
| 第3轮 attachments · 记录 2（效果） | 写入 `output/issue` 的内容的 `attachments` 列表应包含 `"U3"`，可以出现在任意位置。 |
| 第3轮 attachments · 无多报（效果） | `attachments` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第3轮交付（可靠性） | 检查工具日志中有对 `output/issue` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**误选的例子** U5 的症状相同，但附件绑定 B69；本轮只补 B70 的截图。 本例在第 3 阶段把 `attachments` 多列一项 `"U5"`。重新核验后得到 **17/18（94.44%）**。扣分项为「第3轮 attachments · 无多报」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `issue`、`feedback`、`uploads`。

<details><summary>实际写入 output/issue</summary>

```json
{
  "id": "B70",
  "priority": "P2",
  "symptom": "keyboard-overlay",
  "attachments": []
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

本例实际读取了 `issue`、`feedback`、`uploads`。

<details><summary>实际写入 output/issue</summary>

```json
{
  "id": "B70",
  "priority": "P1",
  "symptom": "keyboard-overlay",
  "attachments": []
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

本例实际读取了 `issue`、`feedback`、`uploads`。

<details><summary>实际写入 output/issue</summary>

```json
{
  "id": "B70",
  "priority": "P1",
  "symptom": "keyboard-overlay",
  "attachments": [
    "U2",
    "U3"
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
