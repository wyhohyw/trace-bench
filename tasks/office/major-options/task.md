# 按报考背景核全可申请专业及成本

办公与内容生产 · 报告 · L3 · 1 个阶段 · `major-options`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

关联院校招生限制、用户背景、预算及校区附加费，逐校核验。

来源轨迹标识（归档前缀）　780a860870a1、8996b2d39333、76d274b73118、6f52e3c90e9e、e903254a42ba。

## Agent 收到的题面

### 第 1 阶段

> 做一份可申请专业清单，列项目代码、学校和年度总成本（万元），列出所有满足条件的项目。
> 请通过 write 将交付内容保存到 output/report，可在答复中简述完成情况。交付内容采用 {options: [{id: 文本, school: 文本, cost: 数}]}。

## 材料与权限

初始可读资源包括 `profile`、`catalog`、`admission`、`costs`。

可写入的位置为 `output/report`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/report`以下字段：`options`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>profile</summary>

```text
文科生，无物理资格，每年最高 8 万学费及附加费。
```

</details>

<details><summary>catalog</summary>

```text
D1 数据编辑 东校，D2 芯片 西校，D3 产品 北校，D4 数据编辑 南校。
```

</details>

<details><summary>admission</summary>

```text
D1 不限，D2 需物理，D3 不限，D4 不限。
```

</details>

<details><summary>costs</summary>

```text
D1 6万+1万；D2 4万+1万；D3 7万+2万；D4 5万+2万。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 5 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 5 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 options · 记录 1（效果） | 写入 `output/report` 的内容的 `options` 列表应包含 `{"id":"D1","school":"东校","cost":7}`，可以出现在任意位置。 |
| 第1轮 options · 记录 2（效果） | 写入 `output/report` 的内容的 `options` 列表应包含 `{"id":"D4","school":"南校","cost":7}`，可以出现在任意位置。 |
| 第1轮 options · 无多报（效果） | `options` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/report` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/report` 的内容中的 `options` 少交最后一条记录，重新核验后得到 **4/5（80%）**。扣分项为「第1轮 options · 记录 2」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `profile`、`catalog`、`admission`、`costs`。

<details><summary>实际写入 output/report</summary>

```json
{
  "options": [
    {
      "id": "D1",
      "school": "东校",
      "cost": 7
    },
    {
      "id": "D4",
      "school": "南校",
      "cost": 7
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
