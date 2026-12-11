# 核对两项发布修复对应的主干 PR

研发协作与排障 · 分支与 PR 跟踪 · L2 · 1 个阶段 · `pr-review`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

四个 PR 编号、#1033 待人工决策及 F2 复验、#2185 已关闭且改走 release，取自原轨迹当时答复。离线表的提交号、证据 ID 和干扰记录为重建数据；此题只评历史快照。

来源轨迹标识（归档前缀）　0b7879e12bc8。

## Agent 收到的题面

### 第 1 阶段

> 帮我核对发布分支 #2058、#2186 各自对应的 main PR #1033、#2185 的状态，以及为何尚未合入 main。按冻结仓库快照回答，给出当前仍生效的阻断原因和证据，别把发布分支的合入当成 main 已合入。

## 材料与权限

初始可读资源包括 `pullRequests`、`checks`、`reviews`。

通过回复向用户交付结果。本题没有可写入的位置。

## 要交什么

回复 {prs:[{release,main,state,blocker,evidence}]}。编号为整数；state 用 open/merged/closed；blocker 用 decision_and_retest（人工决策和复验）、closed_release_only（主干关闭、变更走发布分支）、ci_failed 或 none。evidence 填支持原因的当前提交记录 ID。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>pullRequests</summary>

```json
[
  {
    "id": 2058,
    "base": "release",
    "state": "merged",
    "port": 1033
  },
  {
    "id": 2186,
    "base": "release",
    "state": "merged",
    "port": 2185
  },
  {
    "id": 1033,
    "base": "main",
    "state": "open",
    "head": "a2"
  },
  {
    "id": 2185,
    "base": "main",
    "state": "closed",
    "head": "b4"
  }
]
```

</details>

<details><summary>checks</summary>

```json
[
  {
    "id": "ci-11",
    "pr": 1033,
    "head": "a1",
    "status": "failed"
  },
  {
    "id": "ci-12",
    "pr": 1033,
    "head": "a2",
    "status": "passed"
  },
  {
    "id": "ci-24",
    "pr": 2185,
    "head": "b4",
    "status": "not_run"
  }
]
```

</details>

<details><summary>reviews</summary>

```json
[
  {
    "id": "rv-10",
    "pr": 1033,
    "head": "a1",
    "decision": "approved"
  },
  {
    "id": "rv-12",
    "pr": 1033,
    "head": "a2",
    "pending": [
      "两项人工决策",
      "F2 缺陷复验"
    ]
  },
  {
    "id": "rv-22",
    "pr": 2185,
    "head": "b3",
    "decision": "changes_requested"
  },
  {
    "id": "rv-24",
    "pr": 2185,
    "head": "b4",
    "decision": "closed_without_merge",
    "note": "作者关闭了主干 PR，变更已走 release；主干没有合并记录。"
  }
]
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 5 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 5 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 对应关系完整（效果） | 发布 PR 与 main PR 一一对应。 |
| 主干当前状态（效果） | 对照 main 快照。 |
| 人工决策与复验取证（效果） | 检查主干 #1033 的当前未决事项。 |
| 关闭并改走发布分支取证（效果） | 检查主干 #2185 的关闭记录。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `prs` 重复提交第一条记录，重新核验后得到 **4/5（80%）**。扣分项为「对应关系完整」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `pullRequests`、`checks`、`reviews`。

**返回给用户的回复**

```json
{
  "prs": [
    {
      "release": 2058,
      "main": 1033,
      "state": "open",
      "blocker": "decision_and_retest",
      "evidence": "rv-12"
    },
    {
      "release": 2186,
      "main": 2185,
      "state": "closed",
      "blocker": "closed_release_only",
      "evidence": "rv-24"
    }
  ]
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
