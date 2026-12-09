# 核对两项发布修复对应的主干 PR

研发协作与排障 · 分支与 PR 跟踪 · L2 · 1 个阶段 · `pr-review`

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

<details><summary>作者验收（含评分依据）</summary>

共 4 个得分点，每项单独核验。

- **对应关系完整**（效果） 发布 PR 与 main PR 一一对应。
- **主干当前状态**（效果） 对照 main 快照。
- **人工决策与复验取证**（效果） 检查主干 #1033 的当前未决事项。
- **关闭并改走发布分支取证**（效果） 检查主干 #2185 的关闭记录。

</details>

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
