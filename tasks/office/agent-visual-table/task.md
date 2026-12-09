# 将两类助手差异整理成对比卡片

办公与内容生产 · 文件 · L2 · 1 个阶段 · `agent-visual-table`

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

<details><summary>作者验收（含评分依据）</summary>

共 5 个得分点，每项单独核验。

- **第1轮 rows · 记录 1**（效果） 逐条核对 {"id":"P","visibility":"私有","audience":"本人"}，不要求输出顺序
- **第1轮 rows · 记录 2**（效果） 逐条核对 {"id":"T","visibility":"项目可见","audience":"成员"}，不要求输出顺序
- **第1轮 rows · 无多报**（效果） 按唯一编号检查额外及重复记录；其他字段由逐条检查计分。
- **第1轮 syncDrafts**（效果） 以本轮冻结资料和已发布更正核对 syncDrafts 参考值为 `false`。
- **第1轮交付**（可靠性） 工具日志和 output/card 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
