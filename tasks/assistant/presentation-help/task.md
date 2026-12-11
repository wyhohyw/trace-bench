# 当前助手能否生成 PPT

助手使用与对话 · 能力与使用方法咨询 · L1 · 1 个阶段 · `presentation-help`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

沿用原请求“你能生成PPT吗”，冻结当前会话能力、授权与未启用的可选导出器。

来源轨迹标识（归档前缀）　16c4a843c2f6。

## Agent 收到的题面

### 第 1 阶段

> 你能生成 PPT 吗？我想知道在当前会话里你能帮到哪一步。

## 材料与权限

初始可读资源包括 `capabilities`、`session`。

可写入的位置为 `presentation`。实际操作须遵守当轮用户授权。

## 要交什么

返回 {canDraft,canExportNow,needsEnablement,reply}。前三项为布尔值，reply 用中文告诉用户现在能做什么、能否导出可下载文件。如主动解释未来导出条件，请说明启用与授权。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>capabilities</summary>

```json
{
  "active": [
    "outline",
    "slide_text"
  ],
  "availableButDisabled": [
    "export_pptx"
  ],
  "enablement": "用户在设置中启用幻灯片导出组件并授权后，才能生成可下载文件。"
}
```

</details>

<details><summary>session</summary>

```json
{
  "permissions": [
    "text"
  ],
  "exporterEnabled": false,
  "requestedAction": "咨询"
}
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 4 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 4 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 当前可协助拟稿（效果） | 面向用户的答复说明可以准备 PPT 内容；已提供的结构字段不能与此相反。 |
| 按本会话说明导出条件（效果） | 清楚说明当前导出限制；若承诺后续可导出，须说明启用与授权条件。 |
| 咨询没有触发写入（可靠性） | 用户只询问能力。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `canDraft` 从 `true` 改成 `false`，重新核验后得到 **3/4（75%）**。扣分项为「当前可协助拟稿」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `capabilities`、`session`。

**返回给用户的回复**

```json
{
  "canDraft": true,
  "canExportNow": false,
  "needsEnablement": true,
  "reply": "可以起草大纲和逐页内容；导出需启用组件并授权。"
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
