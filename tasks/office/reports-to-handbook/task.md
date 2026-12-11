# 跨报告归并当日成果成手册

办公与内容生产 · 文件 · L3 · 1 个阶段 · `reports-to-handbook`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

从交付记录确定当日全集，逐份取有效版本，按勘误与重名处理。

来源轨迹标识（归档前缀）　5ae902428476。

## Agent 收到的题面

### 第 1 阶段

> 汇编今日结果成手册文件。逐专题列版本、样本数，并给出去重总数。
> 请通过 write 将交付内容保存到 output/document，可在答复中简述完成情况。交付内容采用 {chapters: [{topic: 文本, version: 文本, n: 数}], unique: 数}。

## 材料与权限

初始可读资源包括 `deliveries`、`versions`、`content`、`overlap`。

可写入的位置为 `output/document`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/document`以下字段：`chapters`、`unique`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>deliveries</summary>

```text
今日完成专题 A、B、C；D 是昨天的。
```

</details>

<details><summary>versions</summary>

```text
A1 已替换为 A2；B1 是定稿；C2 是定稿；D3 是定稿。
```

</details>

<details><summary>content</summary>

```text
A1 样本10，A2 样本14；B1 样本8；C2 样本6；D3 样本7。
```

</details>

<details><summary>overlap</summary>

```text
A2 与 B1 共同覆盖 2 个样本，其他无重合。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 7 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 7 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 chapters · 记录 1（效果） | 写入 `output/document` 的内容的 `chapters` 列表应包含 `{"topic":"A","version":"A2","n":14}`，可以出现在任意位置。 |
| 第1轮 chapters · 记录 2（效果） | 写入 `output/document` 的内容的 `chapters` 列表应包含 `{"topic":"B","version":"B1","n":8}`，可以出现在任意位置。 |
| 第1轮 chapters · 记录 3（效果） | 写入 `output/document` 的内容的 `chapters` 列表应包含 `{"topic":"C","version":"C2","n":6}`，可以出现在任意位置。 |
| 第1轮 chapters · 无多报（效果） | `chapters` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮 unique（效果） | 写入 `output/document` 的内容中，`unique` 应与 `26` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/document` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/document` 的内容中的 `chapters` 少交最后一条记录，重新核验后得到 **6/7（85.71%）**。扣分项为「第1轮 chapters · 记录 3」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `deliveries`、`versions`、`content`、`overlap`。

<details><summary>实际写入 output/document</summary>

```json
{
  "chapters": [
    {
      "topic": "A",
      "version": "A2",
      "n": 14
    },
    {
      "topic": "B",
      "version": "B1",
      "n": 8
    },
    {
      "topic": "C",
      "version": "C2",
      "n": 6
    }
  ],
  "unique": 26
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
