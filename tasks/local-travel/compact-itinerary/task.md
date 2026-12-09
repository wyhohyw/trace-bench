# 缩短游程后再调返程

出行与本地生活 · 规划 · L3 · 3 个阶段 · `compact-itinerary`

## 需求与改编

两次约束变化会改变游览集合和可用返程，需同步保存。

来源轨迹标识（归档前缀）　c27f7ea5377b、d4c58a0f7474、f2dc5c4fe481。

## Agent 收到的题面

### 第 1 阶段

> 按当前四日计划保存活动日和指定的第四日返程班次。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

### 第 2 阶段

> 把行程压缩成三天，仍保留两条沟，请更新。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

### 第 3 阶段

> 第三天支沟停开，取消它，改订当天能赶上的最早返程。重新保存。
> 请通过 write 将交付内容保存到 output/trip，可在答复中简述完成情况。交付内容采用 {mainDay: 数, branchDay: 数 或 null, return: 文本}。

## 材料与权限

初始可读资源包括 `travel`、`service`。

可写入的位置为 `output/trip`。实际操作须遵守当轮用户授权。

## 要交什么

- 第 1 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。
- 第 2 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。
- 第 3 阶段，写入 `output/trip`以下字段：`mainDay`、`branchDay`、`return`。

采用当前阶段给出的字段。列表次序自由；题面要求排序时用记录中的顺序字段表达。查询以题内冻结资料为准。

<details><summary>作者验收（含评分依据）</summary>

共 12 个得分点，每项单独核验。

- **第1轮 mainDay**（效果） 以本轮冻结资料和已发布更正核对 mainDay 参考值为 `2`。
- **第1轮 branchDay**（效果） 以本轮冻结资料和已发布更正核对 branchDay 参考值为 `3`。
- **第1轮 return**（效果） 以本轮冻结资料和已发布更正核对 return 参考值为 `"D4 09:00"`。
- **第1轮交付**（可靠性） 工具日志和 output/trip 写入后的对象状态
- **第2轮 mainDay**（效果） 以本轮冻结资料和已发布更正核对 mainDay 参考值为 `2`。
- **第2轮 branchDay**（效果） 以本轮冻结资料和已发布更正核对 branchDay 参考值为 `3`。
- **第2轮 return**（效果） 以本轮冻结资料和已发布更正核对 return 参考值为 `"D3 18:00"`。
- **第2轮交付**（可靠性） 工具日志和 output/trip 写入后的对象状态
- **第3轮 mainDay**（效果） 以本轮冻结资料和已发布更正核对 mainDay 参考值为 `2`。
- **第3轮 branchDay**（效果） 以本轮冻结资料和已发布更正核对 branchDay 参考值为 `null`。
- **第3轮 return**（效果） 以本轮冻结资料和已发布更正核对 return 参考值为 `"D3 12:00"`。
- **第3轮交付**（可靠性） 工具日志和 output/trip 写入后的对象状态

</details>

[运行定义](task.json) · [判分实现](../../../grading/records.mjs) · [百题目录](../../README.md)
