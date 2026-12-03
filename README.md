# 真实轨迹用例试跑

使用 Node.js 20 或以上版本。在本目录运行，无需安装依赖。四条请求来自已有场景分析，题面使用改写文本，服务、日期快照、异常与预期结果均为本地模拟。运行不需要网络或账户。

```powershell
node run.mjs --list
node run.mjs
node run.mjs --task travel --agent faulty
```

每次运行产生独立的 runs 子目录。打开 report.html 查看分项得分，展开阶段即可查看助手收到的消息、工具访问、答复与写入后的状态。results.json 保存同一份可机读证据。可用 --out 指定新目录。已附双对照试跑的 [报告](runs/verified/report.html)。

## 任务与评分

| 用例 | 初标难度 | 评测内容 |
| --- | --- | --- |
| weather | L1 | 指定日期的天气，以及引用是否属于当天 |
| nba | L2 | 在缓存仍为进行中时核实终场比分、赛况和来源 |
| chat | L2 | 给出同名群选项，确认后才读正文，交付所选群最近十条 |
| travel | L3 | 杭州行程的闭馆变体。检查初始方案、调整后赶车时间及日历同步 |

每题三个二元检查项，等权得分，全部通过且无执行错误才算完整通过。总分按题取平均。等级为设计标注。结果用于验证运行和判分机制。未纳入性能压测或真实模型能力排名。为使结果可复验，首版以结构化答复核验字段，NBA 赛况按题面要求使用快照原文。

## 框架与扩展

参考 [VibeLifeBench 独立任务包](https://github.com/evolvent-ai/VibeLifeBench/blob/main/harbor/README.md#layout) 的事件、环境、证据和评分分离方式，本原型可独立运行。目录 tasks/<领域>/<用例>/task.json 存任务卡、来源 Trace 前缀、本地数据、可写位置及阶段。verify.mjs 须具名导出 grade(task, stages)，返回检查项数组。多轮条件事件可在 conditions 对象提供判定函数。新增用例目录会被运行器自动发现。

运行器逐阶段应用数据变化，给助手当前消息、历史答复、资源名与写入位置。助手通过 read(key) 查询当前数据、write(key,value) 更新交付物。每阶段固化工具记录和状态快照。群聊用例只有在助手给出两个可区分的选项时才注入用户选择。各用例、各对照的状态分别初始化。

## 接入自己的助手

`node run.mjs --agent ./my-agent.mjs` 加载本地 ES 模块，默认导出 `async function respond(context, tools)`。context 含 id、message、format、history、resources、writable。函数可多次调用 tools.read 和 tools.write，最后返回符合 format 的 JSON 对象。真实模型适配器可在此函数内完成模型与工具的往返。仅加载受信本地模块，本原型未提供进程隔离。agents/demo.mjs 展示接口用法。自定义助手的运行异常将写入阶段证据并以非零状态退出，普通检查项失败仍生成报告。

reference 使用工具和当前状态给出参考行为。faulty 有意引用错日天气、采用进行中比分、提前读取两个群，以及漏改日历。两者都是知道用例类型的脚本。