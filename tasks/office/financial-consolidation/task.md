# 按合并范围编制业务对比表

办公与内容生产 · 报告 · L3 · 1 个阶段 · `financial-consolidation`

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

<details><summary>作者验收（含评分依据）</summary>

共 8 个得分点，每项单独核验。

- **第1轮 hardware**（效果） 以本轮冻结资料和已发布更正核对 hardware 参考值为 `75`。
- **第1轮 services**（效果） 以本轮冻结资料和已发布更正核对 services 参考值为 `45`。
- **第1轮 total**（效果） 以本轮冻结资料和已发布更正核对 total 参考值为 `120`。
- **第1轮 eliminated**（效果） 以本轮冻结资料和已发布更正核对 eliminated 参考值为 `10`。
- **第1轮 entities · 记录 1**（效果） 逐条核对 "P"，不要求输出顺序
- **第1轮 entities · 记录 2**（效果） 逐条核对 "S"，不要求输出顺序
- **第1轮 entities · 无多报**（效果） 按唯一编号检查额外及重复记录；其他字段由逐条检查计分。
- **第1轮交付**（可靠性） 工具日志和 output/report 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
