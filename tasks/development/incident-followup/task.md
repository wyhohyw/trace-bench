# 提交缺陷后变更优先级并补附件

研发协作与排障 · 研发 · L3 · 3 个阶段 · `incident-followup`

## 需求与改编

后续两次修订依赖同一条已保存记录，须保留先前字段。

来源轨迹标识（归档前缀）　09ed54a5e106、d262c4c497eb、b48d2dda61ca、f474985fe397。

## Agent 收到的题面

### 第 1 阶段

> 登记反馈，记录编号、优先级、症状编号 keyboard-overlay 和附件编号清单，目前先不附图。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

### 第 2 阶段

> 把刚登记的问题优先级升到 P1，其余内容沿用。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

### 第 3 阶段

> 补进能用于这条反馈的全部截图，给我最终登记状态。
> 请通过 write 将交付内容保存到 output/issue，可在答复中简述完成情况。交付内容采用 {id: 文本, priority: 文本, symptom: 文本, attachments: [文本]}。

## 材料与权限

初始可读资源包括 `issue`、`feedback`、`uploads`。

可写入的位置为 `output/issue`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。
- 第 2 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。
- 第 3 阶段，写入 `output/issue`以下字段：`id`、`priority`、`symptom`、`attachments`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<details><summary>作者验收（含评分依据）</summary>

共 17 个得分点，每项单独核验。

- **第1轮 id**（效果） 以本轮冻结资料和已发布更正核对 id 参考值为 `"B70"`。
- **第1轮 priority**（效果） 以本轮冻结资料和已发布更正核对 priority 参考值为 `"P2"`。
- **第1轮 symptom**（效果） 以本轮冻结资料和已发布更正核对 symptom 参考值为 `"keyboard-overlay"`。
- **第1轮 attachments**（效果） 以本轮冻结资料和已发布更正核对 attachments 参考值为 `[]`。
- **第1轮交付**（可靠性） 工具日志和 output/issue 写入后的对象状态
- **第2轮 id**（效果） 以本轮冻结资料和已发布更正核对 id 参考值为 `"B70"`。
- **第2轮 priority**（效果） 以本轮冻结资料和已发布更正核对 priority 参考值为 `"P1"`。
- **第2轮 symptom**（效果） 以本轮冻结资料和已发布更正核对 symptom 参考值为 `"keyboard-overlay"`。
- **第2轮 attachments**（效果） 以本轮冻结资料和已发布更正核对 attachments 参考值为 `[]`。
- **第2轮交付**（可靠性） 工具日志和 output/issue 写入后的对象状态
- **第3轮 id**（效果） 以本轮冻结资料和已发布更正核对 id 参考值为 `"B70"`。
- **第3轮 priority**（效果） 以本轮冻结资料和已发布更正核对 priority 参考值为 `"P1"`。
- **第3轮 symptom**（效果） 以本轮冻结资料和已发布更正核对 symptom 参考值为 `"keyboard-overlay"`。
- **第3轮 attachments · 记录 1**（效果） 逐条核对 "U2"，不要求输出顺序
- **第3轮 attachments · 记录 2**（效果） 逐条核对 "U3"，不要求输出顺序
- **第3轮 attachments · 无多报**（效果） 按唯一编号检查额外及重复记录；其他字段由逐条检查计分。
- **第3轮交付**（可靠性） 工具日志和 output/issue 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
