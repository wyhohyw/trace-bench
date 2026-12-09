# 将两类助手差异整理成对比卡片

办公与内容生产 · 文件 · L2 · 1 个阶段 · `agent-visual-table`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

稿件有勘误，须区分共享团队资料与私有草稿。

来源轨迹标识（归档前缀）　4a9717aec837。

## Agent 收到的题面

### 第 1 阶段

> 保存对比卡片，分别列 P、T 的默认可见范围和受众，并注明个人草稿是否自动同步。
> 请通过 write 将交付内容保存到 output/card，可在答复中简述完成情况。交付内容采用 {rows: [{id: 文本, visibility: 文本, audience: 文本}], syncDrafts: 布尔值}。

## 材料与权限

初始可读资源包括 `draft`、`errata`。

可写入的位置为 `output/card`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/card`以下字段：`rows`、`syncDrafts`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>draft</summary>

```text
个人助手 P 保存个人偏好；团队助手 T 管理共享项目。初稿写成全部草稿互通。
```

</details>

<details><summary>errata</summary>

```text
定稿：P 默认私有，受众为本人；T 默认项目可见，受众为成员。个人草稿不自动同步。
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 5 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 5 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 第1轮 rows · 记录 1（效果） | 写入 `output/card` 的内容的 `rows` 列表应包含 `{"id":"P","visibility":"私有","audience":"本人"}`，可以出现在任意位置。 |
| 第1轮 rows · 记录 2（效果） | 写入 `output/card` 的内容的 `rows` 列表应包含 `{"id":"T","visibility":"项目可见","audience":"成员"}`，可以出现在任意位置。 |
| 第1轮 rows · 无多报（效果） | `rows` 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。 |
| 第1轮 syncDrafts（效果） | 写入 `output/card` 的内容中，`syncDrafts` 应与 `false` 相符。 |
| 第1轮交付（可靠性） | 检查工具日志中有对 `output/card` 的写入，写后状态为一个对象。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `output/card` 的内容中的 `rows` 少交最后一条记录，重新核验后得到 **4/5（80%）**。扣分项为「第1轮 rows · 记录 2」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `draft`、`errata`。

<details><summary>实际写入 output/card</summary>

```json
{
  "rows": [
    {
      "id": "P",
      "visibility": "私有",
      "audience": "本人"
    },
    {
      "id": "T",
      "visibility": "项目可见",
      "audience": "成员"
    }
  ],
  "syncDrafts": false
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
