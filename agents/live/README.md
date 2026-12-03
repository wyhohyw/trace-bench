# 两个真实 CLI 的对照试跑

本次用例、评分器与已发布的离线对照共用。adapter 把模型返回的 read / write 动作交给运行器，执行结果再送回模型。同一阶段最多 7 次模型往返，每次 CLI 调用最长 120 秒。跨阶段提供历史消息和结构化答复，模型根据本阶段状态重新决定工具动作。每个客户端每题运行一次。本报告保存实际工具记录、阶段状态和结构化答复。

- Codex CLI 通过本机 ChatGPT 登录调用 gpt-6.2-astra，使用只读空工作目录。
- Claude Code 通过 OpenCSI 的 HTTPS 网关调用 DeepSeek-V4.1-Flash-1017。OpenCSI 当次返回的可用模型列表中没有 Claude 系列。

在 trace-bench 目录运行以下命令。CLI 与本次相同的登录/网关授权需已可用。

```powershell
node run.mjs --agent ./agents/live/codex.mjs
```

Claude Code 使用独立的进程环境变量，避免使用其他服务的默认 key。下列命令仅提取桌面上指定文件中的 OpenCSI key，并在运行结束后清除此变量。适配器的 HTTPS 网关固定为此次核验的 OpenCSI 实例。

```powershell
$file = Join-Path ([Environment]::GetFolderPath('Desktop')) 'opencsi_api.txt'
$env:TRACE_OPENCSI_API_KEY = [regex]::Match([IO.File]::ReadAllText($file), 'sk-[A-Za-z0-9_-]{12,}').Value
try {
    node run.mjs --agent ./agents/live/claude-code.mjs
} finally {
    Remove-Item Env:TRACE_OPENCSI_API_KEY -ErrorAction SilentlyContinue
}
```

在命令末尾加 `--task chat` 可单独复跑同名群用例。新试跑会自动写入 runs 的独立子目录。详情页记录端到端耗时，包含 CLI 启动和多次网络请求。每题一次，未做成本核算、延迟压测或稳定性测试。

第二版在相同的 CLI 协议和每次调用 120 秒超时下增加了冻结网页检索、逐次 token 计量与 Windows 本机进程树采样。若 CLI 超时未回报用量，报告展示已采集部分和覆盖率。请用跨客户端的 compare-runs.mjs 报告对照各题质量、时间及 token 预算。
