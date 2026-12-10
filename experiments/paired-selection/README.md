# 近似候选配对实验 · 21 题

这个目录复现 25 道候选筛选题中后续扩展的 21 道。三个客户端各对两组材料运行三轮，共 378 个计分位置。运行器使用 Git 提交 `d17352fd2dddd21f9df07f702991ad4717164610` 的题面、工具、基础判分器和模型配置。需要 Git、Python 3.10+ 和 Node.js 22+。

## 准备两组材料

在仓库根目录执行以下命令。将 `/work/paired21` 替换为一个尚未创建的本机路径。Windows 与 WSL 混合运行时，两边应能访问同一份文件。

```sh
python experiments/paired-selection/prepare.py /work/paired21
```

B 使用冻结提交中的完整材料。A 仅替换 `reduced-materials.json` 指定的资源和阶段补丁。准备脚本按题核对双方的请求、得分点、参考回答和实际交付物。42 次参考运行应全部满分。每轮题号文件保存在工作目录。

## 运行三个客户端

Codex CLI 与 Claude Code 使用仓库已有的 [适配器和环境变量](../../agents/live/README.md)。客户端需能调用 `DeepSeek-V4.1-Flash-1017`。每题共用 900 秒预算，CLI 按题号、客户端和轮次交替运行 A/B；每客户端默认同时运行三题。再次运行同一命令会使用已保存的回执。

```sh
python experiments/paired-selection/run_cli.py /work/paired21
```

DigitalMate 使用安装了 `digitalmate-main` 的 Nullius 环境和容器后台。配置该环境要求的网关、模型凭据及 `NULLIUS_AGENTS`（已有 catalogue 的 agents 目录）。以下命令在 Linux 或 WSL 下执行，两组使用不同的 catalogue 和任务实例。保留工作目录中的回执供汇总。

```sh
for rep in 1 2 3; do
  bash experiments/paired-selection/run-nullius.sh /work/paired21 a "$rep" & a=$!
  bash experiments/paired-selection/run-nullius.sh /work/paired21 b "$rep" & b=$!
  wait "$a" && wait "$b" || exit 1
done
```

## 判分、重试与阅读报告

```sh
python experiments/paired-selection/summarize.py /work/paired21
```

报告默认写入工作目录的 `report/`。HTML 展示各组的规则均分、目标阶段交付数、目标字段可读数、预设干扰值命中数、耗时和 token。CSV 每次计分运行一行，JSON 保留得分点、各次尝试与回执相对路径。可用 `--runs DIR` 读取已有回执，用 `--out DIR` 指定报告位置。

- 对照单位是同一题、客户端、轮次的 A/B 两次运行。每个位置采用首个可计分试次。程序检测到缺失或仅有外部故障回执时输出 `missing.json`，待补齐后再汇总。
- CLI 对已知限流和连接故障最多尝试三次。DigitalMate 遇到外部故障时，在 `retry.txt` 填入同组、同轮待重试的题号，每行一个。例如，B 组第二轮的第二次尝试可执行 `bash experiments/paired-selection/run-nullius.sh /work/paired21 b 2 retry.txt 2`。已记录的产品失败与整题超时按实际执行的步骤评分。未知错误需核对回执。
- 判分以冻结得分点为基础，沿用“设备未授权”和“当前职务”的已声明等价表述。文件交付按该阶段对指定位置的写入取证。CLI 回执提供写后快照，冻结版 Nullius 回执提供写操作；这 21 题使用原值落盘的记录型工具。两种回执应给出相同结果。
- 每题在题卡 `selectionCheck` 里指定一个字段和典型误答。多报项检查具体记录，替换项检查偏离标准答案的值。字段不可读时留空。数字或布尔值与误答吻合仅说明输出一致，不能据此推断推理过程。
- 耗时单位为秒。token 为有回执的输入与输出之和，另列用量是否完整。每次尝试的开销均可在 JSON 查看。原始生产轨迹与登录配置由操作方在本机管理。
