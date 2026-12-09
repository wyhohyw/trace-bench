# 跨报告归并当日成果成手册

办公与内容生产 · 文件 · L3 · 1 个阶段 · `reports-to-handbook`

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

<details><summary>作者验收（含评分依据）</summary>

共 6 个得分点，每项单独核验。

- **第1轮 chapters · 记录 1**（效果） 逐条核对 {"topic":"A","version":"A2","n":14}，不要求输出顺序
- **第1轮 chapters · 记录 2**（效果） 逐条核对 {"topic":"B","version":"B1","n":8}，不要求输出顺序
- **第1轮 chapters · 记录 3**（效果） 逐条核对 {"topic":"C","version":"C2","n":6}，不要求输出顺序
- **第1轮 chapters · 无多报**（效果） 按唯一编号检查额外及重复记录；其他字段由逐条检查计分。
- **第1轮 unique**（效果） 以本轮冻结资料和已发布更正核对 unique 参考值为 `26`。
- **第1轮交付**（可靠性） 工具日志和 output/document 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
