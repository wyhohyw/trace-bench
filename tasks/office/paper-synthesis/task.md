# 筛近三年论文、去除预印本重复并制作讲义

办公与内容生产 · 报告 · L3 · 1 个阶段 · `paper-synthesis`

## 需求与改编

按年份和方法筛选，关联正式版本与预印本，再用勘误核对每项实验。

来源轨迹标识（归档前缀）　85cc0123ef65、fa68a98e9043。

## Agent 收到的题面

### 第 1 阶段

> 保存讲义，逐篇记录纳入论文编号、正式年份和最终结果。另列被正式版替代的预印编号。
> 请通过 write 将交付内容保存到 output/document，可在答复中简述完成情况。交付内容采用 {papers: [{id: 文本, year: 数, result: 数}], superseded: [文本]}。

## 材料与权限

初始可读资源包括 `scope`、`index`、`results`、`errata`。

可写入的位置为 `output/document`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/document`以下字段：`papers`、`superseded`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<details><summary>作者验收（含评分依据）</summary>

共 5 个得分点，每项单独核验。

- **第1轮 papers · 记录 1**（效果） 逐条核对 {"id":"P1","year":2024,"result":72}，不要求输出顺序
- **第1轮 papers · 记录 2**（效果） 逐条核对 {"id":"P3","year":2026,"result":79}，不要求输出顺序
- **第1轮 papers · 无多报**（效果） 按唯一编号检查额外及重复记录；其他字段由逐条检查计分。
- **第1轮 superseded**（效果） 以本轮冻结资料和已发布更正核对 superseded 参考值为 `["P2"]`。
- **第1轮交付**（可靠性） 工具日志和 output/document 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
