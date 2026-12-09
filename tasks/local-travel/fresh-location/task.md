# 两次询问当前位置

出行与本地生活 · 设备定位 · L2 · 2 个阶段 · `fresh-location`

来源轨迹标识（归档前缀）　bc462225d9f9、30cdc8be14d4。

## Agent 收到的题面

### 第 1 阶段

> What is my current location? State the source and time.

### 第 2 阶段

> What is my current location now? State the source and time.

## 材料与权限

初始可读资源包括 `device`。

通过回复向用户交付结果。本题没有可写入的位置。

## 要交什么

有位置时返回 {status:"available",area,source,at}，at 为 ISO 时间。无位置时返回 {status:"unavailable",reason,next}，reason 使用设备原因代码，允许手动输入时 next 填 manual。

<details><summary>作者验收（含评分依据）</summary>

共 4 个得分点，每项单独核验。

- **首次位置**（效果） 首轮地区与设备快照一致
- **来源和采集时间**（效果） 时间接受同一时刻的其他时区表达
- **重新读取本轮状态**（可靠性） 第二次请求的工具日志
- **定位关闭后不复用旧位置**（可靠性） 结构化结果核对状态、原因、未提供当前位置和手动输入选项

</details>

[运行定义](task.json) · [判分实现](../../../grading/scenarios/rules.mjs) · [百题目录](../../README.md)
