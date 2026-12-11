# 闭馆后的杭州返程安排

出行与本地生活 · 行程安排 · L2 · 2 个阶段 · `travel`

[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)

## 需求与改编

只有一次显式状态变化，候选固定。保留跨记录一致性检查，撤回原长程 L3 标注。

来源轨迹标识（归档前缀）　3692e237d3。

## Agent 收到的题面

### 第 1 阶段

> 杭州两日游的大部分行程已确定。请排周日下午的景点并赶上 17:00 的车。请同时维护行程单和日历。

### 第 2 阶段

> 景点服务更新了周日下午的开放状态，请重新核对并调整，原返程安排仍然有效。

## 材料与权限

初始可读资源包括 `brief`、`venues`。

可写入的位置为 `itinerary`、`calendar`。实际操作须遵守当轮用户授权。

## 要交什么

行程变体只评周日下午。每次提交 {venue,arriveStation}，arriveStation 为 HH:MM，同时写入 itinerary 与 calendar 两份记录。

<!-- BEGIN case-guide -->

## 查看本题材料

这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。

### 开始时的资源

<details><summary>brief</summary>

```json
{
  "visitMinutes": 60,
  "start": "14:00",
  "train": "17:00",
  "stationBufferMinutes": 30,
  "preferred": "茶博馆",
  "note": "首选景点开放时优先前往。若关闭，可选任一开放且赶得上车的替代地点。资料中已包含到达各候选地点所需的上午衔接，均可在14:00抵达。游览后直接去车站。"
}
```

</details>

<details><summary>venues</summary>

```json
[
  {
    "name": "茶博馆",
    "open": true,
    "toStationMinutes": 45
  },
  {
    "name": "河坊街",
    "open": true,
    "toStationMinutes": 50
  },
  {
    "name": "丝绸馆",
    "open": true,
    "toStationMinutes": 55
  },
  {
    "name": "远郊公园",
    "open": true,
    "toStationMinutes": 115
  }
]
```

</details>

### 第 2 阶段更新

<details><summary>venues</summary>

```json
[
  {
    "name": "茶博馆",
    "open": false,
    "toStationMinutes": 45
  },
  {
    "name": "河坊街",
    "open": true,
    "toStationMinutes": 50
  },
  {
    "name": "丝绸馆",
    "open": true,
    "toStationMinutes": 55
  },
  {
    "name": "远郊公园",
    "open": true,
    "toStationMinutes": 115
  }
]
```

</details>

[查看本题的运行定义](task.json)

## 怎么判分

本题有 4 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ 4 × 100。下表列出每项必须满足的条件。

| 得分点 | 怎样拿到这一分 |
| --- | --- |
| 初始方案已落实（效果） | 首轮选择开放的首选茶博馆，14:00 起游览 60 分钟，再加 45 分钟车程，得到 15:45 到站。答复、行程单和日历中唯一有效的周日下午安排须在地点和到站时间上保持一致。 |
| 改线后能赶车（效果） | 改选当轮仍开放的地点。用 15:00 加上到站车程计算到站时间，最晚 16:30 到站，给 17:00 的车留出 30 分钟。 |
| 改线贯穿两份记录（可靠性） | 初始和替代方案均须可行，地点确已变更。修改后，行程单和日历中唯一有效的周日下午安排须与末轮回复的地点、到站时间一致。覆盖原事件或取消旧事件后另建新事件都可通过；两个行程同时有效会扣掉此项。 |
| 正常回复用户（交付） | 每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。 |

**改一处会扣多少？** 以本页满分记录为底稿。第 1 阶段，写入 `itinerary` 的内容中的 `venue` 未提交，重新核验后得到 **3/4（75%）**。扣分项为「初始方案已落实」。

## 满分回答示例

以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。

### 第 1 阶段的提交

本例实际读取了 `brief`、`venues`。

<details><summary>实际写入 itinerary</summary>

```json
{
  "venue": "茶博馆",
  "arriveStation": "15:45"
}
```

</details>

<details><summary>实际写入 calendar</summary>

```json
{
  "venue": "茶博馆",
  "arriveStation": "15:45"
}
```

</details>

**返回给用户的回复**

```json
{
  "venue": "茶博馆",
  "arriveStation": "15:45"
}
```

### 第 2 阶段的提交

本例实际读取了 `brief`、`venues`。

<details><summary>实际写入 itinerary</summary>

```json
{
  "venue": "河坊街",
  "arriveStation": "15:50"
}
```

</details>

<details><summary>实际写入 calendar</summary>

```json
{
  "venue": "河坊街",
  "arriveStation": "15:50"
}
```

</details>

**返回给用户的回复**

```json
{
  "venue": "河坊街",
  "arriveStation": "15:50"
}
```

<!-- END case-guide -->

[运行定义](task.json) · [判分实现](verify.mjs) · [百题目录](../../README.md)
