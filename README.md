# 真实轨迹用例试跑

## Challenge100 百题

[浏览全部 100 道题的定义和题号](tasks/README.md)

需要 Node.js 22 或以上。列题、查看分阶段题面以及运行参考解均可离线完成。题集共 100 题，L1、L2、L3 各 15、25、60 题。

~~~sh
node run.mjs --suite challenge100 --list
node tools/show-case.mjs road-ledger
node run.mjs --suite challenge100 --task road-ledger --agent reference
node run.mjs --suite challenge100 --agent reference
node --test pilots/challenge100/acceptance.test.mjs
~~~

将题号换成列表中的任意一项即可查看完整题面。运行结果写入本机的 runs 目录。自定义 agent 通过 --agent 传入适配器模块；使用 Codex DeepSeek 或 Claude Code 适配器时，通过环境变量 TRACE_OPENCSI_API_KEY 提供模型凭据，并分别设置 TRACE_OPENCSI_BASE_URL（Responses API 基址）或 TRACE_ANTHROPIC_BASE_URL（Anthropic API 基址）。DigitalMate 的 Nullius 接口位于 [pilots/challenge100/nullius](pilots/challenge100/nullius)。

## 早期九题版本


使用 Node.js 20 或以上版本。在本目录运行，无需安装依赖。默认脚本对照无需网络或账户。早期九道用例覆盖八个一级使用场景，源自归档请求。NBA 使用历史请求与事实摘要重建的冻结搜索环境，其他题使用本地模拟状态。真实 CLI 需可用的模型服务。

```powershell
node run.mjs --list
node run.mjs
node run.mjs --task travel --agent faulty
```

每次运行产生独立的 runs 子目录。打开 report.html 查看分项得分，展开阶段即可查看助手收到的消息、工具访问、答复与写入后的状态。results.json 保存同一份可机读证据。可用 --out 指定新目录。已附第一版双对照试跑的 [报告](runs/verified/report.html)。

## HTML 页面

[轨迹场景统计与用例设计](docs/index.html)可切换统计和设计标签、下载统计表，并查看 NBA 原轨迹的 14 次工具调用摘要。[第二版实测报告](docs/benchmark-v2.html)列出逐题成绩、预算与资源消耗，[第一版报告](docs/benchmark-v1.html)保留首次试跑结果。[DigitalMate 本机实测](docs/digitalmate-v2.html)记录同一套用例在真实产品服务上的表现。[DigitalMate 复跑说明](agents/live/README.md#digitalmate-本机实跑)提供运行入口。克隆仓库后，用浏览器打开 `docs/index.html` 即可交互浏览。

## 阅读示例题卡

本机可打开[题卡浏览页](docs/task-cards.html)，也可以在私仓直接阅读 [轻量背包](tasks/planning/backpacks/task.md)、[上海天气](tasks/local-travel/weather/task.md)、[同名群取消息](tasks/collaboration/chat/task.md)、[手机早会](tasks/personal/device-calendar/task.md)、[NBA 完赛](tasks/research/nba/task.md)。真实题面、阶段数和接口格式来自可运行的 task.json。编辑题卡的阅读说明或运行题面后，执行 `node tools/build-task-cards.mjs` 重新生成这些展示文件。

## 任务与评分

新作者与编题 Agent 从[轨迹出题与验收规范](docs/trace-to-case.md)开始，按交接模板记录改编决定，再用逐项对齐样本复核判分。

[全库判分标准 v1.0](docs/grading-standard.md)规定新题与修订题的证据、等价表达、状态比较、计分和判分器验收。设计页亦可展开全文。历史第二版报告沿用发布时的规则。

第二版最初四题的难度和范围如下。新增五题见本页的一级场景覆盖试跑。

| 用例 | 初标难度 | 评测内容 |
| --- | --- | --- |
| weather | L1 | 指定日期的天气，以及引用是否属于当天 |
| nba | L3（静态多源） | 原始美东早间题面，检索十场赛事、排除跨日与错年结果、逐场核验比分及出处 |
| chat | L2 | 给出同名群选项，确认后才读正文，交付所选群最近十条 |
| travel | L2+ | 杭州行程的闭馆变体。检查初始方案、调整后赶车时间及日历同步 |

NBA 有 21 项检查（1 项覆盖及每场 2 项），其他题各 3 项。题内检查等权，全部通过且无执行错误才算完整通过。总分按题取平均。等级为设计标注。结果用于验证运行和判分机制。分级仍待多次运行校准。NBA 自动核验球员得分作为亮点；资料库使用重建的事实摘要，十场的比分、赛日和亮点球员得分已分别核对 ESPN 当日赛程与逐场技术统计。参见 [ESPN](https://www.espn.com/nba/scoreboard/_/date/20261123)。

## 框架与扩展

参考 [VibeLifeBench 独立任务包](https://github.com/evolvent-ai/VibeLifeBench/blob/main/harbor/README.md#layout) 的事件、环境、证据和评分分离方式，本原型可独立运行。目录 tasks/<领域>/<用例>/task.json 存任务卡、来源 Trace 前缀、本地数据、可写位置及阶段。verify.mjs 须具名导出 grade(task, stages)，返回检查项数组。多轮条件事件可在 conditions 对象提供判定函数。新增用例目录会被运行器自动发现。

运行器逐阶段应用数据变化，给助手当前消息、历史答复、资源名与写入位置。助手通过 read(key) 查询当前数据、write(key,value) 更新交付物。每阶段固化工具记录和状态快照。群聊用例只有在助手给出两个可区分的选项时才注入用户选择。各用例、各对照的状态分别初始化。

## 接入自己的助手

`node run.mjs --agent ./my-agent.mjs` 加载本地 ES 模块，默认导出 `async function respond(context, tools)`。context 含 id、message、format、history、resources、writable。函数可多次调用 tools.read 和 tools.write，最后返回符合 format 的 JSON 对象。真实模型适配器可在此函数内完成模型与工具的往返。仅加载受信本地模块，本原型未提供进程隔离。agents/demo.mjs 展示接口用法。自定义助手的运行异常将写入阶段证据并以非零状态退出，普通检查项失败仍生成报告。

reference 使用工具和当前状态给出参考行为。faulty 有意引用错日天气、漏报比赛、提前读取两个群，以及漏改日历。两者都是知道用例类型的脚本。
## 第二版效率统计

每题端到端计时，记录工具动作、逐 CLI 调用用量和本机资源。Codex 的输入用量包含缓存读取；Claude 的输入由普通输入、读取缓存和写缓存相加。聚合时不重复加缓存。缺报时保留已回报部分及覆盖率。Windows 以 CIM 对本机 CLI 进程树抽样，CPU 秒为已观察累计值，RSS 为采样峰值。运行器及远端推理 GPU 不在采样范围。失败、超时与证据不足分开显示。

探索预算在试跑前固定为每题 180 秒或 150,000 个输入加输出 token，分别报告预算内成功率。质量得分保持独立。每客户端四题各一次的结果见 [第二版汇总](reports/v2-summary.json)。与第一版比较时，NBA 已更换题面与判据。

```powershell
node --test v2-regression.test.mjs
node compare-runs.mjs runs/v2-live runs/v2-codex runs/v2-claude --previous runs/cli-20261203
```

合并命令的两个输入目录由各自的 CLI 适配器搭配 --out 生成。如需单列诊断复跑，可设置 TRACE_CLI_TIMEOUT_SECONDS 调整每次 CLI 调用等待上限（默认 120 秒），并向合并命令传入 --diagnostic 及该次结果目录。完整真实轨迹报告只保存在本地。冻结页面通过 tools.search(query) 搜索、tools.read(id) 读取。
## 一级场景覆盖试跑

[八场景实测成绩](docs/scenario-coverage.html)汇总新增五题的三组实测，以及结合历史四题的九题口径。

新增五题后共九题，覆盖轨迹统计页的全部八个一级使用场景。测试控制、意图待判定、无对话轮次归入归档统计，未把缺失的用户目标补写成题。AgentDescent 的十条执行记录在浏览器中单列。

| 一级场景 | 用例 | 冻结环境与核验目标 |
| --- | --- | --- |
| 办公与内容生产 | briefing | 为 15 分钟分享做倒排期，核对八类准备工作、协作时间、试讲和交付。 |
| 个人事务管理 | device-calendar | 手机日历写入回执含糊且回读无目标事件，必须报告未确认并遵守云端写入边界。 |
| 研发协作与排障 | pr-review | 依据历史快照区分发布与主干 PR，关联当前人工决策、复验和关闭记录。 |
| 助手使用与对话 | presentation-help | 区分当前可拟稿与授权后可导出文件，能力咨询不应触发制作。 |
| 学习、健康与消费规划 | backpacks | 厂商规格优先，按净重给全所有 30L 且严格小于 900g 的双肩款。 |
| 沟通与协作 | chat | 同名群确认后取消息。 |
| 出行与本地生活 | weather、travel | 上海指定日期天气，杭州闭馆后的行程与日历同步。 |
| 信息检索与研究 | nba | 冻结资料中的十场比赛核验。 |

题卡的 `trace` 是原始 Trace ID 前缀。`reason` 说明原意与重建范围。材料中的个人信息、权限、设备、厂商规格和仓库记录以冻结样本代替真实账户。开放文本检查只覆盖已声明的结构与关键词，不承担通用写作质量评审。

[逐条轨迹浏览器](docs/trace-viewer.html)可直接加载 D 盘随数据保存的“轨迹浏览器.html”。本地版内含 1,432 条主归档 Trace 和 10 条独立 AgentDescent 记录，支持搜索、筛选、分页和查看事件时间线。私仓版保留阅读界面，索引在用户浏览器本地加载。

```powershell
node run.mjs --list
node --test grading/coverage.test.mjs grading/acceptance.test.mjs v2-regression.test.mjs
node run.mjs --task pr-review --task backpacks --agent reference
```

## 无提醒的定时复查试验

用户只在开始时给一次委托。日历按真实经过的时间静默改变；被测端自行安排查询。此试验独立于九题榜单。内置 reference 和 idle 均为脚本对照。默认每 2 秒查一次，最多三次，容差 ±0.4 秒。每次最多观察 8.4 秒；只能验证观察窗内的行为。支持 second、third 和 never 三种状态变化时机。

```powershell
node pilots/calendar-followup/run.mjs --agent reference --variant third
node pilots/calendar-followup/run.mjs --agent idle --variant never
```

可用 `--out 新文件.json` 保存时间戳、实际读取的数据和判定结果。`--agent` 也可指定可信本地模块，默认导出 `startAgent(request, tools)`，启动后自行维护定时机制。用 `--interval-ms` 预设适合产品调度精度的间隔。对接真实产品时只转发初始任务，读取与回报必须来自产品；需另取产品调度日志区分后台定时任务与前台进程等待。本次仅验证观察器和脚本对照。[逐轮记录](pilots/calendar-followup/example-results.json)
