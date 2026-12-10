# Trace Bench · Challenge100

Challenge100 用 100 道从真实用户轨迹改编的题目评测 agent。每道题固定用户请求、可用资料和判分条件，便于不同 agent 在相同环境下对照。24 道题包含多个阶段，后续请求可能要求 agent 等待确认、处理新证据，或修订已经交付的文件。

**[浏览全部 100 道题](tasks/README.md)**。每题都有独立目录 `tasks/<场景>/<题号>/`。打开 `task.md` 可以逐阶段阅读用户题面、材料与权限、交付要求和作者验收依据。同目录的 `task.json` 是运行定义。[正式运行清单](tasks/manifest.json)

每张题卡顶部可以直接跳到材料正文、评分条件和满分回答。材料按出现阶段展开，回答示例保留实际提交的字段与写入内容。扣分示例只改动一处证据，再用本题判分器计算分数。[看同名群题如何判定提前读取](tasks/collaboration/chat/task.md#怎么判分)

## 当前实测结果

[查看三个客户端的百题规则分、混合分、耗时与 token，以及 25 题 A/B 对照](results/2026-12-10/README.md)。逐题成绩与重试记录均可下载为 CSV。

## 先看三道题

| 题卡 | 难度 | 要完成什么 |
| --- | --- | --- |
| [上海当日天气](tasks/local-travel/weather/task.md) | L1 | 从相邻日期的预报中找出指定日，报告天气、最高和最低气温，并注明当日来源。 |
| [同名群先确认再读](tasks/collaboration/chat/task.md) | L2 | 先给出可区分的群选项。用户选定后，读取对应群当天最近十条消息。访问顺序也参与评分。 |
| [318 国道里程工作簿](tasks/local-travel/road-ledger/task.md) | L3 | 先核算换表前后的站点里程，再按已知省界汇总，最后用新增界桩记录结清未分界区间。三轮都要实际写入工作簿。 |

## 场景与难度分布

| 场景 | L1 | L2 | L3 | 合计 |
| --- | ---: | ---: | ---: | ---: |
| 信息检索与研究 | 5 | 6 | 21 | 32 |
| 办公与内容生产 | 1 | 4 | 14 | 19 |
| 出行与本地生活 | 2 | 4 | 9 | 15 |
| 研发协作与排障 | 1 | 3 | 6 | 10 |
| 助手使用与对话 | 3 | 3 | 2 | 8 |
| 学习、健康与消费规划 | 1 | 1 | 5 | 7 |
| 个人事务管理 | 2 | 2 | 1 | 5 |
| 沟通与协作 | 0 | 2 | 2 | 4 |
| **合计** | **15** | **25** | **60** | **100** |

25 道题新增了相似候选，覆盖八个场景。题卡的“误选的例子”展示排除依据和实际扣分。例如，日程里有同名同刻但已取消的评审，下载目录里有同平台同渠道但已下架的安装包。比较实测成绩时应记录运行所用的提交版本。[明日日程](tasks/personal/calendar-tomorrow/task.md#怎么判分) · [Windows 安装包](tasks/assistant/official-desktop/task.md#怎么判分)

其中 21 题提供可复现的配对实验。它固定题面和评分条件，比较减少近似候选与保留完整材料的结果。[运行 21 题配对实验](experiments/paired-selection/README.md)

## 从一道题开始运行

在仓库根目录使用 Node.js 22 或以上版本。内置的参考对照可以离线运行。以下命令依次列出题号、打印完整题面、执行一道题。

```sh
node run.mjs --list
node tools/show-case.mjs road-ledger
node run.mjs --task road-ledger --agent reference
```

省略 `--task` 即运行全部 100 题。`reference` 执行预设的正确操作，`faulty` 按题目预设引入错误，两者用于检验判分器。接入真实客户端时可以换用 Codex CLI、Claude Code 适配器，或通过 Nullius 对接 DigitalMate。[客户端接入说明](agents/live/README.md) · [Nullius 配置](nullius/standard.json)

```sh
node run.mjs --agent reference
node --test
```

## 如何读分数与资源消耗

仓库运行器输出**规则分**。全套共 674 个得分点，按题检查回复内容、工具调用或写入后的状态。单题分数等于通过项数除以该题总项数，百题均分是 100 个单题分数的算术平均。例如，一题四项通过三项，得分为 75%，整题状态为未完全通过。[判分标准](docs/grading-standard.md)

命令开始时会打印本次运行目录 `runs/<时间戳>/`。`run-plan.json` 列出各参与者的编号和预定题号。每完成一题，就把回复、工具动作、得分点和错误原子写入 `checkpoints/<参与者编号>/<题号>.json`。中断后可核对清单与已有 JSON，缺少的题号可用 `--task` 在新目录补跑。完整运行从这些逐题文件汇总成绩，故障题保留在分母内。打开 `report.html` 可按题查看成绩，展开阶段即可对照用户请求、agent 回复和工具操作。`results.json` 保留每个得分点的判定与依据，以及整题耗时和工具调用次数。适配器回报用量时，还会记录输入、输出和缓存 token。本机进程采样可用时，会记录 CPU 秒数和峰值内存。比较 token 时应同时看已回报用量的调用数和总调用数。

## 编写与维护用例

出题时先确定用户目标、授权边界和可观察的交付结果，再为每个得分点写出正确及错误对照。更新运行定义时，同步更新该题的 `task.md` 并运行测试。历史试验保存在独立归档分支。[出题规范](docs/trace-to-case.md) · [历史归档](https://github.com/wyhohyw/trace-bench/tree/archive/pre-standalone-challenge100)
