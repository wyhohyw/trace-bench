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

## DigitalMate 本机实跑

使用 Linux 或 WSL、Node.js 20+ 和 DigitalMate 已安装的 Hive 服务环境。配置 `HIVE_QA_API_BASE`、`HIVE_QA_MODEL_NAME` 和 `HIVE_QA_API_KEY`。服务环境由 DigitalMate 仓的 `tests/eval/hive-live/build_server_env.py` 生成，包含 `server-env.json` 和对应的 Python 虚拟环境。首次实测使用 DigitalMate 提交 `481c4b20b4a2a3e30bae1e8183b987fa343dbdbb`。

在 trace-bench 根目录，使用该环境的解释器启动。输出目录应为新目录。省略 `--task weather` 会顺序运行当前题库的全部用例。

```sh
/path/to/server-env/venv/bin/python agents/live/run-digitalmate.py \
  --server-env /path/to/server-env/server-env.json \
  --out runs/digitalmate-trial --task weather
```

每题创建一个独立的本地 DigitalMate Hive 实例，使用真实 WebSocket 消息接口。模型决定如何查询或写入，Node 判分器执行题内冻结工具。等待每次产品答复的上限为 120 秒。代理记录模型用量，WSL 采样服务进程树的 CPU 和 RSS。计时从服务握手之后开始。逐题的 `result/report.html`、`product-turns.jsonl` 和 `resources.json` 可在输出目录查看。输出还包含隔离服务工作区和日志，仅留在本地。
