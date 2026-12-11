# 使用 Nullius 评测真实客户端

Codex、Claude Code、DigitalMate 和 DSH 共用 `nullius/driver.mjs`、冻结数据集 `frozen` 和每题的 verifier。入口固定 Nullius 提交和客户端定义，默认仅运行杭州改线题 `travel`。一次 `all` 作业让四个客户端使用同一题单、模型 ID 和 provider，每个客户端各在独立容器中作答。

## 准备

在 Linux 或 WSL 使用 Python 3.12+、Node.js 22+ 和可用的 Docker 引擎。在独立目录检出下面的 Nullius 版本，并为运行入口安装该提交的 Python 依赖。

```sh
git clone https://github.com/ThinkFlowLab/nullius.git ~/trace-nullius-src
export TRACE_NULLIUS_SRC=~/trace-nullius-src
git -C "$TRACE_NULLIUS_SRC" checkout --detach 5abe412bc1778a22e2295f50661ee09fb29920c9
python3 -m venv ~/trace-nullius-venv
. ~/trace-nullius-venv/bin/activate
python -m pip install -r "$TRACE_NULLIUS_SRC/app/requirements.txt"
```

Codex 和 Claude Code 的 ACP 定义随该提交提供。DigitalMate 沿用现有 `digitalmate-main` 产品评测环境。运行它时，将 `NULLIUS_CATALOGUE` 指向包含 `agents/digitalmate-main/agent.json`、适配器和能力证明的目录，并沿用该环境的 `NULLIUS_HOME`。单独运行 Codex 或 Claude Code 只需上游内置定义。

DSH 使用本仓库 `nullius/agents/dsh/` 中的定义，由 Nullius 安装固定版本的 DeepSeek Harness，通过原生 ACP 启动。配置将模型调用送入 Nullius 的 Chat Completions 中继；同目录的 `proofs.json` 记录了容器中单轮、多轮检查的实测结果。

## 运行

在 trace-bench 根目录执行。用 `fit` 查看兼容性，`oracle` 通过同一个驱动回放杭州题参考答案。两步都无需模型密钥。

```sh
python nullius/run.py fit
python nullius/run.py oracle
```

实跑时由环境提供网关地址 `MODEL_API_URL`（包含服务实际需要的 API 前缀）和 `MODEL_API_KEY`，也可使用已在 Nullius 设置中配置的 provider。用于同一底模对照的网关需要为该模型提供 Responses（Codex）、Messages（Claude Code）和 Chat Completions（DigitalMate、DSH）三种接口。

```sh
python nullius/run.py all --task travel --model DeepSeek-V4.1-Flash-1017 --provider custom
python nullius/run.py all --all-tasks --model DeepSeek-V4.1-Flash-1017 --provider custom
```

把 `all` 换成 `codex`、`claude-code`、`digitalmate` 或 `dsh` 可单跑或复测一个客户端。每次运行会打印新的结果目录，默认在 `~/nullius-jobs/`，可用 `--jobs` 更改。目录中的 `plan.json` 记录版本、题目范围和模型配置，各客户端子目录内保存 Nullius 原始作业。逐题核对 `result.json` 和 `verifier/score.json`，区分执行故障和判分器给出的零分。`summary.json` 在每个客户端结束后写入，列出实得均分、已判分题数和未判分题号。均分以计划题数为分母，按已通过的得分点计分。因客户端退出而缺失在线判分时，入口从原始轨迹提取作答，用同版驱动重建状态，并逐轮与实际收到的下一条题面比对。能核验的回合计入均分；作答中断时尚未提交的输出没有得分依据。`replayed` 列出回放题的分数和已核验回合数，`replay_errors` 记录回放错误。有客户端失败回执且没有可核验作答的题计零。`scored` 和 `unscored` 继续表示在线判分覆盖情况。

### 网关限流与补测

一题因网关 HTTP 429 或临时网关故障结束，运行器会把题号记入 `pending_external` 并跳过作答回放。若网关提供 `Retry-After`，会等到允许重试的时间，再用 Nullius 的 `standard rerun` 在原作业中补测一次。若原作业因网关故障提前停止，尚未取得试次回执的计划题一并继续运行。补测成功按新回执计一次分，原试次（含调用与用量）保存在作业的 `retried/` 下。网关配额耗尽、鉴权失败（401/403）或配置的模型不存在时，首轮和补测均标为待处理，修正配置后再运行。

若外部故障仍未解决、试次缺少有效判分且无法归因于客户端，或回放证据无法核验，`summary.json` 会将该客户端的 `mean` 写为 `null`，运行器以非零状态退出。缺少试次回执也会使均分待定。`pending_external` 记录网关故障，`pending_review` 记录无法归因的回执，`missing_trials` 记录缺失试次，`replay_errors` 记录回放失败。判分器给出的有效零分照常计入。其余题目已经取得的判分保留。

## 原有 CLI 入口

直接驱动本地 CLI 做调试时，仍可运行以下命令。OpenCSI 凭据使用 `TRACE_OPENCSI_API_KEY`，Codex 读取 `TRACE_OPENCSI_BASE_URL`，Claude Code 读取 `TRACE_ANTHROPIC_BASE_URL`。

```sh
node run.mjs --task road-ledger --agent ./agents/live/codex-deepseek.mjs
node run.mjs --task road-ledger --agent ./agents/live/claude-code.mjs
```
