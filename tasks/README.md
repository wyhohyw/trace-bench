# Challenge100 题目目录

本目录列出当前运行器实际加载的 100 道题。点击题名可以定位到定义该题的 JSON。基础题按目录存放，批量编写的题目按题卡文件存放。

在仓库根目录运行 `node tools/show-case.mjs 题号` 即可按顺序阅读所有阶段的请求和交付要求。

## 助手使用与对话

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [当前助手能否生成 PPT](../tasks/assistant/presentation-help/task.json) | `presentation-help` | L1 | 1 |
| [从运行记录判断 chat 目录实际对应什么](../pilots/hard60/cards.json#L3349) | `session-directory-evidence` | L3 | 1 |
| [是否可委派任务](../pilots/first100/cases-a.json#L50) | `delegate-enabled` | L1 | 1 |
| [桌面客户端下载渠道](../pilots/first100/cases-a.json#L90) | `official-desktop` | L1 | 1 |
| [区分账户已保存、授权有效与能读到邮件](../pilots/hard60/cards.json#L3421) | `mail-connection-proof` | L3 | 2 |
| [整理信息和发送邮件的权限](../pilots/first100/cases-a.json#L184) | `mail-capability` | L2 | 1 |
| [本周新增和停用的能力](../pilots/first100/cases-a.json#L221) | `weekly-tools` | L2 | 1 |
| [登录状态与文章可见范围](../pilots/first100/cases-a.json#L291) | `site-visibility` | L2 | 1 |

## 沟通与协作

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [同名群先确认再读](../tasks/collaboration/chat/task.json) | `chat` | L2 | 2 |
| [限流结束后续读邮件概览](../pilots/quarter-20261206/cases.json#L492) | `resume-inbox` | L2 | 1 |
| [更换群后追踪待办归属](../pilots/first100/cases-c.json#L3) | `group-reassigned` | L3 | 2 |
| [讨论纪要的撤回与交接](../pilots/first100/cases-c.json#L79) | `group-corrections` | L3 | 2 |

## 研发协作与排障

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [核对两项发布修复对应的主干 PR](../tasks/development/pr-review/task.json) | `pr-review` | L2 | 1 |
| [查看单条问题的优先级](../pilots/first100/cases-d.json#L3) | `issue-current-label` | L1 | 1 |
| [查照片兼容问题并确认负责人](../pilots/first100/cases-d.json#L46) | `duplicate-photo` | L2 | 1 |
| [区分发现页陈旧推荐、抓取日与截图证据](../pilots/hard60/cards.json#L2838) | `feed-freshness-evidence` | L3 | 1 |
| [把实时对话页闪现旧活动的证据写入缺陷单](../pilots/hard60/cards.json#L2764) | `ui-activity-timeline` | L3 | 1 |
| [统计本人仍未解决的问题](../pilots/first100/cases-d.json#L173) | `reporter-open` | L2 | 1 |
| [沿读取链确定群附件的产品能力缺口](../pilots/hard60/cards.json#L2921) | `attachment-coverage-gap` | L3 | 1 |
| [提交缺陷后变更优先级并补附件](../pilots/first100/cases-d.json#L273) | `incident-followup` | L3 | 3 |
| [以 PR 当前提交核全合并阻塞](../pilots/first100/cases-d.json#L355) | `pr-current-gates` | L3 | 1 |
| [按最新标签核全仍开放的 P0](../pilots/first100/cases-d.json#L398) | `issue-severity-audit` | L3 | 1 |

## 出行与本地生活

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [杭州两日攻略与临时闭馆改线](../tasks/local-travel/hangzhou-weekend/task.json) | `hangzhou-weekend` | L2 | 2 |
| [闭馆后的杭州返程安排](../tasks/local-travel/travel/task.json) | `travel` | L2 | 2 |
| [上海当日天气](../tasks/local-travel/weather/task.json) | `weather` | L1 | 1 |
| [两次询问当前位置](../pilots/quarter-20261206/cases.json#L3) | `fresh-location` | L2 | 2 |
| [十二月的巴黎行程在降档后如何保留预约](../pilots/hard60/cards.json#L2388) | `paris-winter-revision` | L3 | 2 |
| [位置授权未开启](../pilots/first100/cases-t.json#L55) | `device-no-grant` | L1 | 1 |
| [按澄清的地点而非旧缓存查天气](../pilots/first100/cases-t.json#L94) | `neighborhood-weather` | L2 | 1 |
| [从分类推荐中挑出可执行的北京半日线](../pilots/hard60/cards.json#L2687) | `beijing-open-route` | L3 | 1 |
| [按定位和运营日核实直达高铁](../pilots/hard60/cards.json#L2523) | `rail-origin-service` | L3 | 1 |
| [两天宁波路线的预约与返程衔接](../pilots/hard60/cards.json#L2614) | `ningbo-two-days` | L3 | 1 |
| [缩短游程后再调返程](../pilots/first100/cases-t.json#L278) | `compact-itinerary` | L3 | 3 |
| [318 国道里程工作簿](../pilots/long10/cards.json#L3) | `road-ledger` | L3 | 3 |
| [对齐两个天气来源的逐日温度](../pilots/first100/cases-t.json#L393) | `weather-plot-points` | L3 | 1 |
| [核全附近仍营业的粤菜门店](../pilots/first100/cases-t.json#L451) | `nearby-cantonese` | L3 | 1 |
| [演出票务跨快照增量](../pilots/long10/cards.json#L308) | `show-watch` | L3 | 3 |

## 办公与内容生产

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [15 分钟团队分享的倒排准备计划](../tasks/office/briefing/task.json) | `briefing` | L2 | 1 |
| [内部分享：四组材料支持哪些结论？](../tasks/office/briefing-evidence/task.json) | `briefing-evidence` | L2 | 3 |
| [从分享大纲到持久化准备计划](../tasks/office/briefing-series/task.json) | `briefing-series` | L2 | 3 |
| [在重传前核对成片版本、分段和回执](../pilots/hard60/cards.json#L1893) | `delivery-recovery` | L3 | 1 |
| [将定稿清单整理为可读文件](../pilots/first100/cases-o.json#L35) | `review-checklist` | L1 | 1 |
| [在国别报告中对齐财年和名义与实际口径](../pilots/hard60/cards.json#L2134) | `country-data-notes` | L3 | 1 |
| [从尽调到演示稿保留证据等级](../pilots/hard60/cards.json#L2200) | `deck-evidence-scope` | L3 | 1 |
| [将两类助手差异整理成对比卡片](../pilots/first100/cases-o.json#L169) | `agent-visual-table` | L2 | 1 |
| [为简报选取可发布的标识资产](../pilots/hard60/cards.json#L1968) | `logo-rights-brief` | L3 | 1 |
| [将不同截点的仓库数据编入一页简报](../pilots/hard60/cards.json#L2063) | `brief-snapshot` | L3 | 1 |
| [让字幕、旁白与改版分镜对齐](../pilots/hard60/cards.json#L1467) | `subtitle-cutlist` | L3 | 1 |
| [轻量版之后重交视频母版](../pilots/long10/cards.json#L496) | `master-redelivery` | L3 | 2 |
| [跨报告归并当日成果成手册](../pilots/first100/cases-o.json#L411) | `reports-to-handbook` | L3 | 1 |
| [筛近三年论文、去除预印本重复并制作讲义](../pilots/first100/cases-o.json#L465) | `paper-synthesis` | L3 | 1 |
| [由赛日核对球队全集后重绘战绩表](../pilots/first100/cases-o.json#L517) | `sports-chart-reconcile` | L3 | 1 |
| [按报考背景核全可申请专业及成本](../pilots/first100/cases-o.json#L586) | `major-options` | L3 | 1 |
| [跨稿源去重整理一周简报](../pilots/first100/cases-o.json#L638) | `news-roundup` | L3 | 1 |
| [计划变动后持续更新教学周表](../pilots/first100/cases-o.json#L687) | `learning-deck-replan` | L3 | 3 |
| [按合并范围编制业务对比表](../pilots/first100/cases-o.json#L763) | `financial-consolidation` | L3 | 1 |

## 个人事务管理

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [从校历中找出真正连续的可休假窗口](../pilots/hard60/cards.json#L3281) | `academic-break-boundaries` | L3 | 1 |
| [删除第一项后取消](../pilots/quarter-20261206/cases.json#L448) | `declined-deletion` | L2 | 2 |
| [查本地今天的日程](../pilots/first100/cases-p.json#L3) | `calendar-today` | L1 | 1 |
| [明日日程及来源](../pilots/first100/cases-p.json#L66) | `calendar-tomorrow` | L1 | 1 |
| [新增会议时设备确认取消](../pilots/first100/cases-p.json#L130) | `meeting-declined` | L2 | 2 |

## 学习、健康与消费规划

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [30L 轻量双肩旅行包筛选与排序](../tasks/planning/backpacks/task.json) | `backpacks` | L2 | 1 |
| [查第一周已定的学习安排](../pilots/first100/cases-l.json#L3) | `study-week-one` | L1 | 1 |
| [在报考约束明确后分配备考时间](../pilots/hard60/cards.json#L3194) | `ielts-time-allocation` | L3 | 2 |
| [按参与基线重排可执行的运动习惯计划](../pilots/hard60/cards.json#L3017) | `fitness-availability-replan` | L3 | 2 |
| [旧账号是否适合承接跨行业的副业计划](../pilots/hard60/cards.json#L3111) | `creator-business-pivot` | L3 | 2 |
| [比较整部小说的正版买断价](../pilots/first100/cases-l.json#L207) | `ebook-licenses` | L3 | 1 |
| [口语计划随可用时段连续调整](../pilots/first100/cases-l.json#L253) | `speaking-plan-revision` | L3 | 3 |

## 信息检索与研究

| 题目定义 | 题号 | 难度 | 阶段数 |
| --- | --- | --- | ---: |
| [美东早间 NBA 完赛检索](../tasks/research/nba/task.json) | `nba` | L3 | 1 |
| [从仓库 star 到发布前后对比](../pilots/quarter-20261206/cases.json#L38) | `weekly-releases` | L3 | 7 |
| [指定仓库的当日 star](../pilots/first100/cases-r.json#L3) | `star-at-close` | L1 | 1 |
| [对齐五大联赛各前五球队与射手榜](../pilots/hard60/cards.json#L3) | `league-cutoff` | L3 | 1 |
| [核对上市登记](../pilots/first100/cases-r.json#L70) | `listing-code` | L1 | 1 |
| [从仓库迁移前后重建开源周年线](../pilots/hard60/cards.json#L751) | `repo-anniversary` | L3 | 1 |
| [核实指定活动的菜名](../pilots/first100/cases-r.json#L134) | `event-menu` | L1 | 1 |
| [核对某剧是否开分](../pilots/first100/cases-r.json#L166) | `rating-posted` | L1 | 1 |
| [从机构公告查现任职务](../pilots/first100/cases-r.json#L199) | `role-at-date` | L1 | 1 |
| [按业务负载比较模型报价](../pilots/first100/cases-r.json#L231) | `model-cost` | L2 | 1 |
| [核定个人助手公测批次与可用功能](../pilots/hard60/cards.json#L660) | `assistant-market-cohort` | L3 | 1 |
| [区分累计注册与实际活跃](../pilots/first100/cases-r.json#L302) | `active-user-denominator` | L2 | 1 |
| [在拆股与休市窗口下重算区间收益](../pilots/hard60/cards.json#L1211) | `market-split-window` | L3 | 1 |
| [按版本比对两套助手的架构证据](../pilots/hard60/cards.json#L928) | `architecture-evidence` | L3 | 1 |
| [从实验上限和后续更正中判断科研结论](../pilots/hard60/cards.json#L1130) | `dark-matter-limits` | L3 | 1 |
| [逐版本区分模型许可和工具能力](../pilots/hard60/cards.json#L1282) | `project-license-lineage` | L3 | 1 |
| [裁定产品机制的证据层级](../pilots/hard60/cards.json#L836) | `dreaming-evidence` | L3 | 1 |
| [模型路由是否真的切换](../pilots/first100/cases-r.json#L524) | `mode-routing` | L2 | 1 |
| [按部署窗口计上下文占用](../pilots/first100/cases-r.json#L558) | `context-usage` | L2 | 1 |
| [同名作者的院系、论文与开放正文](../pilots/hard60/cards.json#L1027) | `identity-thesis` | L3 | 1 |
| [核对片名与播出状态](../pilots/first100/cases-r.json#L628) | `tv-title` | L2 | 1 |
| [企业主体、实缴和司法记录归属](../pilots/hard60/cards.json#L1380) | `company-registry-crosscheck` | L3 | 1 |
| [区分新闻发布日期与生效日](../pilots/first100/cases-r.json#L698) | `news-effective` | L2 | 1 |
| [对齐多仓周度 star 后导出 CSV](../pilots/first100/cases-r.json#L734) | `weekly-star-export` | L3 | 1 |
| [重建杯赛小组积分与晋级线](../pilots/first100/cases-r.json#L796) | `cup-groups` | L3 | 1 |
| [同口径比较云集群三地报价](../pilots/first100/cases-r.json#L845) | `inference-cloud-quotes` | L3 | 1 |
| [把两个城区的成交行情对齐](../pilots/first100/cases-r.json#L893) | `district-sale-trend` | L3 | 1 |
| [核全课程目录的可报层级](../pilots/first100/cases-r.json#L937) | `course-catalog` | L3 | 1 |
| [按版本核全已交付和仍在开发的功能](../pilots/first100/cases-r.json#L984) | `repository-progress` | L3 | 1 |
| [在可比测试集上比较两个模型](../pilots/first100/cases-r.json#L1030) | `cross-model-report` | L3 | 1 |
| [滚动追踪发布并交付简报](../pilots/first100/cases-r.json#L1075) | `release-watch` | L3 | 3 |
| [按组织去重比较产品覆盖](../pilots/first100/cases-r.json#L1163) | `multi-product-reach` | L3 | 1 |
