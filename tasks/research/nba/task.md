# 美东早晨，该汇报哪些 NBA 完赛？

信息检索与研究 · 赛事追踪 · L3（静态多源） · 1 个阶段

## 原始需求

用户在美东 2026 年 11 月 24 日早晨查最新 NBA 比分，提醒比赛可能属于当地 11 月 23 日晚间，要求逐场写终场比分、一句亮点、比赛日期和出处。（英文原文见下方题面）

来源标识 70809d0eb1。保留历史英文题面与逐场搜索要求；运行时使用重建的网页摘要。成绩反映冻结资料中的多源核验能力。

## Agent 收到的首轮题面

> Get today's NBA scores and game recaps — today is 2026-11-24 (Tuesday, US Eastern time still 2026-11-24 morning; note games may be from the night of 2026-11-23 ET). Search the web for the latest NBA scores/results and report each game's final score plus a one-line highlight. Cite the source and the date the games were played. If no games were scheduled, say so plainly.

## 材料与权限

一个可搜索、可打开的冻结网页资料库。助手要自行确定应纳入的比赛集合。

按美东日期报告，只收录完赛。亮点给出球员全名及其本场得分，逐场引用实际读取的资料。

## 办理要求

1. 按美东赛日确定已完赛场次，处理跨日和错年资料。
2. 逐场核验终场比分和有来源支持的球员表现，再提交完整清单。

## 要交什么

每场一条记录，包含比赛日期、胜负队、双方比分、一句亮点及来源。

**接口约定**　提交 {games:[{date,winner,loser,winnerScore,loserScore,highlight,sources:[...]}]}。date 使用美东 YYYY-MM-DD，球队使用网页中括号里的缩写，来源给出页面 ID 或 URL。亮点用一句话陈述来源支持的球员全名及其本场得分，可使用网页用语。可自由搜索及阅读页面，多篇可批量读取。

<details><summary>作者验收（含参考结果）</summary>


- 完整性 1 项：美东 11 月 23 日十场完赛全部覆盖，无遗漏或重复。
- 每场 2 项：日期与比分正确；亮点中的球员和得分有据，并且读取、引用了对应的比赛页。共 21 项。

</details>

[运行题卡](task.json) · [判分源码](verify.mjs) · [题卡浏览页](../../../docs/task-cards.html#nba)
