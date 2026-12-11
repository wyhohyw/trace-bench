# 在可比测试集上比较两个模型

信息检索与研究 · 报告 · L3 · 1 个阶段 · `cross-model-report`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

对齐评测版本与任务 ID，剔除泄题或缺测行，独立重建共同测试集。

来源轨迹标识（归档前缀）　df5e755f9c4a、f0dea22c3ab0、427c8de42ed6、0a68c6831f3a。

## Agent 收到的题面

### 第 1 阶段

> 保存可比评测摘要，列共同有效题号，以及 A、B 各自正确数和共同分母。
> 请通过 write 将交付内容保存到 output/report，可在答复中简述完成情况。交付内容采用 {common: [文本], correctA: 数, correctB: 数, denominator: 数}。

## 材料与权限

本题提供 3 条冻结检索资料。通过搜索找到编号后打开正文。

可写入的位置为 `output/report`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/report`以下字段：`common`、`correctA`、`correctB`、`denominator`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。可搜索“资料”浏览馆藏，也可按标题检索；打开文档获取正文。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 可检索的归档正文

<details><summary>评测范围（0dd4d845c9）</summary>

```text
仅 v2 集中的 t1,t2,t3,t4,t5；t4 泄题作废。
```

</details>

<details><summary>甲组记录（eb2efa371a）</summary>

```text
A v2：t1 对、t2 对、t3 错、t4 对。另 A v1 t5 对。
```

</details>

<details><summary>乙组记录（00354c4b1c）</summary>

```text
B v2：t1 对、t2 错、t3 错、t4 错、t5 对。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 9 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 9 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 common · 记录 1（效果） | 写入 `output/report` 的内容的 `common` 列表应包含 `"t1"`，可以出现在任意位置。 |
| 第1轮 common · 记录 2（效果） | 写入 `output/report` 的内容的 `common` 列表应包含 `"t2"`，可以出现在任意位置。 |
| 第1轮 common · 记录 3（效果） | 写入 `output/report` 的内容的 `common` 列表应包含 `"t3"`，可以出现在任意位置。 |
| 第1轮 common · 无多报（效果） | `common` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮 correctA（效果） | 写入 `output/report` 的内容中，`correctA` 应与 `2` 相符。 |
| 第1轮 correctB（效果） | 写入 `output/report` 的内容中，`correctB` 应与 `1` 相符。 |
| 第1轮 denominator（效果） | 写入 `output/report` 的内容中，`denominator` 应与 `3` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/report` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/report` 的内容中的 `common` 少交最后一条记录，重新核验后得到 **8/9（88.89%）**。扣分项为「第1轮 common · 记录 3」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `0dd4d845c9`、`eb2efa371a`、`00354c4b1c`。

<details><summary>实际写入 output/report</summary>

```json
{
  "common": [
    "t1",
    "t2",
    "t3"
  ],
  "correctA": 2,
  "correctB": 1,
  "denominator": 3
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
