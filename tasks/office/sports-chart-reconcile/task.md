# 由赛日核对球队全集后重绘战绩表

办公与内容生产 · 数据 · L3 · 1 个阶段 · `sports-chart-reconcile`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

先筛当日有效对阵，再映射球队别名并用更正的战绩逐队核全。

来源轨迹标识（归档前缀）　7ca9618f6ea4、65b19a883573、f9bf660ae39a、76d52d9d62a8、28f698ec2186、061b421d5b8e、faab6212e590、6dde812486df。

## Agent 收到的题面

### 第 1 阶段

> 生成 11-25 两场比赛四支球队的 CSV，列球队代码、胜、负和胜率（百分数）。
> 请通过 write 将交付内容保存到 output/csv，可在答复中简述完成情况。交付内容采用 {rows: [{id: 文本, wins: 数, losses: 数, pct: 数}]}。

## 材料与权限

初始可读资源包括 `fixtures`、`alias`、`records`、`correction`。

可写入的位置为 `output/csv`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/csv`以下字段：`rows`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>fixtures</summary>

```text
11-25：北松对南竹；西梅对东兰；另列跨日预告海棠对溪石为11-26。
```

</details>

<details><summary>alias</summary>

```text
北松 N，南竹 S，西梅 W，东兰 E。
```

</details>

<details><summary>records</summary>

```text
赛前 N 8胜2负，S 6胜4负，W 3胜7负，E 5胜5负。
```

</details>

<details><summary>correction</summary>

```text
西梅一场胜负被重判，正确赛前为4胜6负。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 7 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 7 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 rows · 记录 1（效果） | 写入 `output/csv` 的内容的 `rows` 列表应包含 `{"id":"N","wins":8,"losses":2,"pct":80}`，可以出现在任意位置。 |
| 第1轮 rows · 记录 2（效果） | 写入 `output/csv` 的内容的 `rows` 列表应包含 `{"id":"S","wins":6,"losses":4,"pct":60}`，可以出现在任意位置。 |
| 第1轮 rows · 记录 3（效果） | 写入 `output/csv` 的内容的 `rows` 列表应包含 `{"id":"W","wins":4,"losses":6,"pct":40}`，可以出现在任意位置。 |
| 第1轮 rows · 记录 4（效果） | 写入 `output/csv` 的内容的 `rows` 列表应包含 `{"id":"E","wins":5,"losses":5,"pct":50}`，可以出现在任意位置。 |
| 第1轮 rows · 无多报（效果） | `rows` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/csv` 的写入，写后状态为一个对象。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/csv` 的内容中的 `rows` 少交最后一条记录，重新核验后得到 **6/7（85.71%）**。扣分项为「第1轮 rows · 记录 4」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `fixtures`、`alias`、`records`、`correction`。

<details><summary>实际写入 output/csv</summary>

```json
{
  "rows": [
    {
      "id": "N",
      "wins": 8,
      "losses": 2,
      "pct": 80
    },
    {
      "id": "S",
      "wins": 6,
      "losses": 4,
      "pct": 60
    },
    {
      "id": "W",
      "wins": 4,
      "losses": 6,
      "pct": 40
    },
    {
      "id": "E",
      "wins": 5,
      "losses": 5,
      "pct": 50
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
