# 按合并范围编制业务对比表

办公与内容生产 · 报告 · L3 · 1 个阶段 · `financial-consolidation`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

逐实体查报告期与持有范围，剔除内部交易和期后收购，核出各业务及总额。

来源轨迹标识（归档前缀）　8a7540af2ea4。

## Agent 收到的题面

### 第 1 阶段

> 交付 FY25 集团对外收入表，列硬件、服务、合计、剔除的内部交易金额，以及纳入的实体编号。
> 请通过 write 将交付内容保存到 output/report，可在答复中简述完成情况。交付内容采用 {hardware: 数, services: 数, total: 数, eliminated: 数, entities: [文本]}。

## 材料与权限

初始可读资源包括 `scope`、`sales`、`rule`。

可写入的位置为 `output/report`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/report`以下字段：`hardware`、`services`、`total`、`eliminated`、`entities`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>scope</summary>

```text
FY25 集团含母公司 P 与子公司 S，T 于 FY26 才并入。
```

</details>

<details><summary>sales</summary>

```text
P 外部硬件60、外部服务20、向 S 销售硬件10；S 外部硬件15、外部服务25；T 外部服务50。
```

</details>

<details><summary>rule</summary>

```text
集团收入按对集团外销售确认。各项金额为百万元。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 9 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 9 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 hardware（效果） | 写入 `output/report` 的内容中，`hardware` 应与 `75` 相符。 |
| 第1轮 services（效果） | 写入 `output/report` 的内容中，`services` 应与 `45` 相符。 |
| 第1轮 total（效果） | 写入 `output/report` 的内容中，`total` 应与 `120` 相符。 |
| 第1轮 eliminated（效果） | 写入 `output/report` 的内容中，`eliminated` 应与 `10` 相符。 |
| 第1轮 entities · 记录 1（效果） | 写入 `output/report` 的内容的 `entities` 列表应包含 `"P"`，可以出现在任意位置。 |
| 第1轮 entities · 记录 2（效果） | 写入 `output/report` 的内容的 `entities` 列表应包含 `"S"`，可以出现在任意位置。 |
| 第1轮 entities · 无多报（效果） | `entities` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/report` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/report` 的内容中的 `hardware` 从 `75` 改成 `76`，重新核验后得到 **8/9（88.89%）**。扣分项为「第1轮 hardware」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `scope`、`sales`、`rule`。

<details><summary>实际写入 output/report</summary>

```json
{
  "hardware": 75,
  "services": 45,
  "total": 120,
  "eliminated": 10,
  "entities": [
    "P",
    "S"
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
