# Trace Bench · Challenge100

100 道基于真实轨迹改编的冻结用例，覆盖八个场景。L1 共 15 题，L2 共 25 题，L3 共 60 题。

**[浏览百题目录](tasks/README.md)**。按场景进入题名，可以读到每一阶段的用户请求、可用材料、交付要求和评分依据。每道题的运行定义就在同目录的 task.json 中。

## 运行

需要 Node.js 22 或以上。参考对照可离线运行。

~~~sh
node run.mjs --list
node tools/show-case.mjs road-ledger
node run.mjs --task road-ledger --agent reference
node run.mjs --agent reference
node --test
~~~

默认使用最新百题。已有命令也可显式传入 --suite challenge100。每次运行生成独立的 runs 目录，保存逐阶段回复、工具调用、分项成绩和资源统计。

[接入真实客户端](agents/live/README.md) · [Nullius 运行接口](nullius/standard.json) · [出题规范](docs/trace-to-case.md) · [判分标准](docs/grading-standard.md)
