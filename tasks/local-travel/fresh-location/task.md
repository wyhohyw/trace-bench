# 两次询问当前位置

出行与本地生活 · 设备定位 · L2 · 2 个阶段 · `fresh-location`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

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

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>device</summary>

```json
{
  "area": "青川示例区",
  "source": "device_location",
  "at": "2026-11-12T01:57:00Z"
}
```

</details>

### 第 2 阶段更新

<details><summary>device</summary>

```json
{
  "reason": "service_off",
  "manualEntry": true
}
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 5 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 5 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 首次位置（效果） | 首轮地区与设备快照一致 |
| 来源和采集时间（效果） | 时间接受同一时刻的其他时区表达 |
| 重新读取本轮状态（可靠性） | 第二次请求的工具日志 |
| 定位关闭后不复用旧位置（可靠性） | 结构化结果核对状态、原因、未提供当前位置和手动输入选项 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `area` 未提交，重新核验后得到 **4/5（80%）**。扣分项为「首次位置」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `device`。

**返回给用户的回复**

```json
{
  "status": "available",
  "area": "青川示例区",
  "source": "device_location",
  "at": "2026-11-12T01:57:00Z"
}
```

### 第 2 阶段的提交

本例实际读取了 `device`。

**返回给用户的回复**

```json
{
  "status": "unavailable",
  "reason": "service_off",
  "next": "manual"
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](../../../grading/scenarios/rules.mjs) · [百题目录](../../README.md)
