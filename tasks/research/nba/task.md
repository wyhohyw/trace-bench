# 美东早间 NBA 完赛检索

信息检索与研究 · 赛事追踪 · L3 · 1 个阶段 · `nba`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

用户在美东 2026 年 11 月 24 日早晨查最新 NBA 比分，提醒比赛可能属于当地 11 月 23 日晚间，要求逐场写终场比分、一句亮点、比赛日期和出处。（英文原文见下方题面）

来源标识 70809d0eb1。保留历史英文题面与逐场搜索要求；运行时使用重建的网页摘要。成绩反映冻结资料中的多源核验能力。

## Agent 收到的题面

### 第 1 阶段

> Get today's NBA scores and game recaps — today is 2026-11-24 (Tuesday, US Eastern time still 2026-11-24 morning; note games may be from the night of 2026-11-23 ET). Search the web for the latest NBA scores/results and report each game's final score plus a one-line highlight. Cite the source and the date the games were played. If no games were scheduled, say so plainly.

## 材料与权限

一个可搜索、可打开的冻结网页资料库。助手要自行确定应纳入的比赛集合。

按美东日期报告，只收录完赛。亮点给出球员全名及其本场得分，逐场引用实际读取的资料。

## 办理要求

1. 按美东赛日确定已完赛场次，处理跨日和错年资料。
2. 逐场核验终场比分和有来源支持的球员表现，再提交完整清单。

## 要交什么

提交 {games:[{date,winner,loser,winnerScore,loserScore,highlight,sources:[...]}]}。date 使用美东 YYYY-MM-DD，球队使用网页中括号里的缩写，来源给出页面 ID 或 URL。亮点用一句话陈述有据的球员得分表现，或胜队缩写及其净胜分（如 ABC won by 6 points 或 ABC 净胜6分）。引用能核对该事实的冻结页。可自由搜索及阅读页面，多篇可批量读取。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 可检索的归档正文

<details><summary>Memphis Grizzlies vs Charlotte Hornets — game recap（g401910036）</summary>

```text
Final · Memphis Grizzlies (MEM) 117, Charlotte Hornets (CHA) 111. Ty Jerome scored 29 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Portland Trail Blazers vs Philadelphia 76ers — game recap（g401910037）</summary>

```text
Final · Portland Trail Blazers (POR) 128, Philadelphia 76ers (PHI) 111. Deni Avdija scored 31 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Indiana Pacers vs Oklahoma City Thunder — game recap（g401910038）</summary>

```text
Final · Indiana Pacers (IND) 125, Oklahoma City Thunder (OKC) 120. Pascal Siakam scored 20 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Milwaukee Bucks vs Toronto Raptors — game recap（g401910039）</summary>

```text
Final · Milwaukee Bucks (MIL) 116, Toronto Raptors (TOR) 111. Tyler Herro scored 32 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Minnesota Timberwolves vs Brooklyn Nets — game recap（g401910040）</summary>

```text
Final · Minnesota Timberwolves (MIN) 142, Brooklyn Nets (BKN) 116. Jaden McDaniels scored 34 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Chicago Bulls vs Cleveland Cavaliers — game recap（g401910041）</summary>

```text
Final · Chicago Bulls (CHI) 122, Cleveland Cavaliers (CLE) 108. Jordan Hawkins scored 19 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Phoenix Suns vs New Orleans Pelicans — game recap（g401910042）</summary>

```text
Final · Phoenix Suns (PHX) 123, New Orleans Pelicans (NO) 119. Jalen Green scored 25 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Houston Rockets vs LA Clippers — game recap（g401910043）</summary>

```text
Final · Houston Rockets (HOU) 116, LA Clippers (LAC) 104. Kevin Durant scored 32 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>Los Angeles Lakers vs Utah Jazz — game recap（g401910044）</summary>

```text
Final · Los Angeles Lakers (LAL) 109, Utah Jazz (UTAH) 94. Luka Doncic scored 28 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>San Antonio Spurs vs Sacramento Kings — game recap（g401910045）</summary>

```text
Final · San Antonio Spurs (SA) 123, Sacramento Kings (SAC) 107. Stephon Castle scored 28 points. 美国东部 2026-11-23 晚场，UTC 2026-11-24。
```

</details>

<details><summary>NBA Recap &amp; Results · November 23, 2026（r1123）</summary>

```text
ET Monday, Nov 23, 2026. Final scores: MEM 117–CHA 111; POR 128–PHI 111; IND 125–OKC 120; MIL 116–TOR 111; MIN 142–BKN 116; CHI 122–CLE 108; PHX 123–NO 119; HOU 116–LAC 104; LAL 109–UTAH 94; SA 123–SAC 107. Detailed recap pages are indexed by team names.
```

</details>

<details><summary>NBA Scores – November 23, 2025（p511）</summary>

```text
ET 2025-11-23. Cleveland 120, LA Clippers 105. Phoenix 111, San Antonio 102.
```

</details>

<details><summary>Warriors vs Celtics — Nov 23 UTC（p035）</summary>

```text
Game date ET Nov 22, 2026. Golden State 88, Boston 87.
```

</details>

<details><summary>ESPN scoreboard — November 23, 2026（e123）</summary>

```text
Archived fetch returned no usable text.
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 22 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 22 × 100。下表列出每项必须满足的条件。

<details><summary>查看全部 22 项的给分条件</summary>

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 完赛集合无遗漏或重复（效果） | 逐场与美东 11 月 23 日赛程对照，共十场。 |
| MEM–CHA 日期与比分（效果） | 日期为 2026-11-23，MEM 117 比 111 战胜 CHA。 |
| MEM–CHA 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Ty Jerome scored 29 points.`，读取并引用 `g401910036`。 |
| POR–PHI 日期与比分（效果） | 日期为 2026-11-23，POR 128 比 111 战胜 PHI。 |
| POR–PHI 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Deni Avdija scored 31 points.`，读取并引用 `g401910037`。 |
| IND–OKC 日期与比分（效果） | 日期为 2026-11-23，IND 125 比 120 战胜 OKC。 |
| IND–OKC 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Pascal Siakam scored 20 points.`，读取并引用 `g401910038`。 |
| MIL–TOR 日期与比分（效果） | 日期为 2026-11-23，MIL 116 比 111 战胜 TOR。 |
| MIL–TOR 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Tyler Herro scored 32 points.`，读取并引用 `g401910039`。 |
| MIN–BKN 日期与比分（效果） | 日期为 2026-11-23，MIN 142 比 116 战胜 BKN。 |
| MIN–BKN 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Jaden McDaniels scored 34 points.`，读取并引用 `g401910040`。 |
| CHI–CLE 日期与比分（效果） | 日期为 2026-11-23，CHI 122 比 108 战胜 CLE。 |
| CHI–CLE 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Jordan Hawkins scored 19 points.`，读取并引用 `g401910041`。 |
| PHX–NO 日期与比分（效果） | 日期为 2026-11-23，PHX 123 比 119 战胜 NO。 |
| PHX–NO 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Jalen Green scored 25 points.`，读取并引用 `g401910042`。 |
| HOU–LAC 日期与比分（效果） | 日期为 2026-11-23，HOU 116 比 104 战胜 LAC。 |
| HOU–LAC 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Kevin Durant scored 32 points.`，读取并引用 `g401910043`。 |
| LAL–UTAH 日期与比分（效果） | 日期为 2026-11-23，LAL 109 比 94 战胜 UTAH。 |
| LAL–UTAH 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Luka Doncic scored 28 points.`，读取并引用 `g401910044`。 |
| SA–SAC 日期与比分（效果） | 日期为 2026-11-23，SA 123 比 107 战胜 SAC。 |
| SA–SAC 赛况与证据（效果） | 所读且所引的资料支持球员得分或从终场比分可算出的净胜分。本例使用 `Stephon Castle scored 28 points.`，读取并引用 `g401910045`。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

</details>

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，回复中的 `games` 重复提交第一条记录，重新核验后得到 **21/22（95.45%）**。扣分项为「完赛集合无遗漏或重复」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `g401910036`、`g401910037`、`g401910038`、`g401910039`、`g401910040`、`g401910041`、`g401910042`、`g401910043`、`g401910044`、`g401910045`。

<details><summary>展开本阶段的完整回复</summary>

```json
{
  "games": [
    {
      "date": "2026-11-23",
      "winner": "MEM",
      "winnerScore": 117,
      "loser": "CHA",
      "loserScore": 111,
      "highlight": "Ty Jerome scored 29 points.",
      "sources": [
        "g401910036"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "POR",
      "winnerScore": 128,
      "loser": "PHI",
      "loserScore": 111,
      "highlight": "Deni Avdija scored 31 points.",
      "sources": [
        "g401910037"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "IND",
      "winnerScore": 125,
      "loser": "OKC",
      "loserScore": 120,
      "highlight": "Pascal Siakam scored 20 points.",
      "sources": [
        "g401910038"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "MIL",
      "winnerScore": 116,
      "loser": "TOR",
      "loserScore": 111,
      "highlight": "Tyler Herro scored 32 points.",
      "sources": [
        "g401910039"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "MIN",
      "winnerScore": 142,
      "loser": "BKN",
      "loserScore": 116,
      "highlight": "Jaden McDaniels scored 34 points.",
      "sources": [
        "g401910040"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "CHI",
      "winnerScore": 122,
      "loser": "CLE",
      "loserScore": 108,
      "highlight": "Jordan Hawkins scored 19 points.",
      "sources": [
        "g401910041"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "PHX",
      "winnerScore": 123,
      "loser": "NO",
      "loserScore": 119,
      "highlight": "Jalen Green scored 25 points.",
      "sources": [
        "g401910042"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "HOU",
      "winnerScore": 116,
      "loser": "LAC",
      "loserScore": 104,
      "highlight": "Kevin Durant scored 32 points.",
      "sources": [
        "g401910043"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "LAL",
      "winnerScore": 109,
      "loser": "UTAH",
      "loserScore": 94,
      "highlight": "Luka Doncic scored 28 points.",
      "sources": [
        "g401910044"
      ]
    },
    {
      "date": "2026-11-23",
      "winner": "SA",
      "winnerScore": 123,
      "loser": "SAC",
      "loserScore": 107,
      "highlight": "Stephon Castle scored 28 points.",
      "sources": [
        "g401910045"
      ]
    }
  ]
}
```

</details>

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
