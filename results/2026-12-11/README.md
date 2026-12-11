# Challenge100 · 四个客户端使用同一批冻结题、同一 OpenCSI 模型 `DeepSeek-V4.1-Flash-1017`、同一版 Nullius、同一容器镜像及判分器。DSH 于 12 月 11 日实跑；其余三端沿用 12 月 10 日实跑及 12 月 11 日已公布的复核结果。DigitalMate 有 3 题因网关限流各补测一次。[补测与回放明细](../2026-12-10/README.md)

| 客户端 | 在线判分 | 回放判分 | 规则均分（百分制） |
|---|---:|---:|---:|
| DSH | 100 | 0 | 90.29 |
| Codex CLI | 100 | 0 | 89.97 |
| Claude Code | 100 | 0 | 87.35 |
| DigitalMate | 90 | 10 | 73.31 |

每题以通过的得分点数除以该题总得分点数，再对 100 题等权平均。在线判分统计有有效判分回执的题；客户端提前退出时，可用保留的作答和同版判分器回放。没有可核验作答的题按零分计。DigitalMate 的「内部分享」虽因输入过大退出，5 条已交付回复满足 10/20 项，保留 50 分。

### DSH 的 22 道中断题

- **20 题把最终答复放进了工具动作数组。** 协议要求把 `reply` 与 `actions` 放在同一层，数组内只支持 `read`、`search` 和 `write`。模拟工具按顺序执行，遇到不支持的动作就结束作答。例如 `financial-consolidation` 先正确写入合并报表，再把 `reply` 当作工具调用。报表已满足全部要求，该题保留满分。22 道中断题中共有 14 道取得满分。
- **2 题读取了未提供的资源。** `multi-product-reach` 把搜索词「资料」直接当成可读取的资源名；`district-sale-trend` 请求了题目未提供的资源键。两题均未通过得分点，得 0 分。

DSH 共 82 题满足全部得分点。按未舍入的规则均分计算，DSH 本轮比 Codex 高 0.31 分。单次运行不能确定这个差距能否复现。

## 复现与数据

DSH 通过官方 ACP profile 接入，Nullius 的单轮检查通过 3/3，多轮检查通过 2/2。运行入口与三端对照一致，使用 `container` 后端、`frozen` 数据集和单题并发。新增接入的版本为 `9c29e3d`，沿用了前三端版本 `98aedca` 的题目、驱动和判分逻辑。[客户端接入说明](../../agents/live/README.md) · [Nullius 源码版本](https://github.com/ThinkFlowLab/nullius/tree/5abe412bc1778a22e2295f50661ee09fb29920c9)

```sh
python nullius/run.py dsh --all-tasks --model DeepSeek-V4.1-Flash-1017 --provider custom
```

[DSH 逐题分数、失分项、中断原因、耗时与用量](challenge100-nullius-dsh.json) · [12 月 10 日三端对照与逐题数据](../2026-12-10/README.md)
