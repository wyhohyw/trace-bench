# 执行客户端

在仓库根目录运行。Codex 与 Claude Code 读取本地已配置的模型凭据。将示例中的题号换成目标题号，省略 --task 即运行全部 100 题。

~~~sh
node run.mjs --task road-ledger --agent ./agents/live/codex-deepseek.mjs
node run.mjs --task road-ledger --agent ./agents/live/claude-code.mjs
~~~

OpenCSI 凭据使用环境变量 TRACE_OPENCSI_API_KEY。Codex 使用 TRACE_OPENCSI_BASE_URL，Claude Code 使用 TRACE_ANTHROPIC_BASE_URL。DigitalMate 可使用[同一套百题的 Nullius 接口](../../nullius/standard.json)。预算由[运行配置](case-budget.mjs)读取。
