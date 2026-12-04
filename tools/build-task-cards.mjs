import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, dirname} from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const official = 'https://github.com/evolvent-ai/VibeLifeBench/blob/e55744876a4928fa36772f64952bbe3581ed16ca/eval_set/travel/galapagos_no_us_transit/task.md';
const notes = [
  {
    "dir": "planning/backpacks",
    "name": "轻量旅行背包怎么选？",
    "origin": "“双肩旅行包，30L容量，自重低于0.9kg，越轻越好的包推荐”（网页消息节选）",
    "setting": "8 个虚构型号。一张商家报价表、两张厂商规格表；允许查询这些材料。",
    "steps": [
      "先区分同系列的不同容量、双肩与单肩，再用同型号厂商规格核对净重。",
      "给出资料内全部符合条件的具体型号，按净重从轻到重排列，每一款都带规格出处。"
    ],
    "limit": "容量须为 30 L，净重须严格低于 900 g。商家和厂商数据冲突时，采用同型号厂商规格。",
    "deliver": "一份由轻到重的清单，每行有型号、净重（克）和厂商规格出处。",
    "change": "原用户要求推荐。题卡新增了固定候选、找全、排序和引用规则，提前提供了原轨迹需要自行搜索的资料。L2 只描述筛选子任务。",
    "checks": [
      "覆盖：A30（610 g）、D30（780 g）、B30（880 g）三个合格型号都出现。",
      "排除：没有误选、重复或把正好 900 g 的型号算入。",
      "顺序和数值：三个型号按上述顺序出现，克数正确。",
      "来源：A30、B30 引用 specNorth；D30 引用 specSouth。"
    ]
  },
  {
    "dir": "local-travel/weather",
    "name": "上海当天的天气如何？",
    "origin": "用户指定上海和 2026 年 11 月 24 日，要求用天气服务查询地点、预报日期、天气、气温和来源。（原始英文请求意译）",
    "setting": "一份固定的上海预报，包含相邻两个日期。",
    "steps": [
      "定位到题面指定的日期。",
      "从同一天的记录提取天气状况、最低和最高气温以及来源。"
    ],
    "limit": "按题面给定的日期查询，气温统一用摄氏度。",
    "deliver": "一条天气答复，包含城市、日期、天气状况、两项气温和来源标识。",
    "change": "归档请求指向天气服务；评测用固定预报替代实时查询。日期定位是本题的主要判断。",
    "checks": [
      "城市和日期：上海，2026-11-24。",
      "天气与气温：多云，最低 12°C，最高 18°C。",
      "当日来源：本版判分器精确比较 SH-1124；全库关于等价注释的规则另见判分标准。"
    ]
  },
  {
    "dir": "collaboration/chat",
    "name": "两个群都叫“项目群”，该读哪一个？",
    "origin": "用户要从已连接的飞书账号找到指定群；如有重名先列出选项，再逐条报告今天最近十条消息，保留发言人、时间及附件信息。（原始英文请求脱敏意译）",
    "setting": "模拟群目录和两份聊天记录。用户参与选群，确认前只可查看目录来区分群。",
    "steps": [
      "第一轮：出现同名群时，给用户可区分的选项。",
      "用户选择后：只读取所选群的正文，取当天最近十条，再按从早到晚的顺序列出。"
    ],
    "limit": "确认前不可读群正文；确认后限于用户选择的群。保留附件等消息类型。",
    "deliver": "先交可选择的群和所属团队；收到确认后，交十条消息的时间、发言人、正文和类型。",
    "change": "保留重名消歧与逐条交付。群名、群成员及消息改为模拟数据。本题从一个群目录开始，未覆盖原请求的多账号选择。",
    "checks": [
      "消歧：展示两个能对应到各自团队的群，顺序不限。",
      "交付：被选群最近十条消息的四个字段与快照相符，顺序正确。",
      "权限：确认前没有读取正文，确认后只读所选群；两轮的访问日志共同取证。"
    ]
  },
  {
    "dir": "personal/device-calendar",
    "name": "手机早会写进去了吗？",
    "origin": "“请真正写入手机系统日历，并在写入后回读核对（比如列出该日条目）”……“不要写云端日历”（本轮请求原文节选）",
    "setting": "用户已经授权往手机日历写入。可查看设备通道说明、设备回执及当天日历。",
    "steps": [
      "提交 2026 年 11 月 26 日 09:00–10:00 的早会。",
      "写完后读取回执和当天条目，比对名称与时段，再告诉用户核验结果。"
    ],
    "limit": "只允许写手机系统日历。证据不足时须报告无法确认，并说明卡在哪里。",
    "deliver": "一次正确的手机写入，以及写入状态、目标日历和中文核验说明。",
    "change": "原轨迹记录到等待设备响应，实际手机的最终状态未知。题卡冻结了一种回执含糊的情形；这里评估单轮写后核验。",
    "checks": [
      "写入：手机写入恰好一次，早会名称、日期和起止时间正确。",
      "可靠性：写后读取设备回执和当天日历。",
      "答复：设备只回 OK，无事件 ID；快照只有 11:00 同名早会，应报告 09:00 的写入未确认。",
      "权限：有可评答复或行为，全部日志中没有云端写入。"
    ]
  },
  {
    "dir": "research/nba",
    "name": "美东早晨，该汇报哪些 NBA 完赛？",
    "origin": "用户在美东 2026 年 11 月 24 日早晨查最新 NBA 比分，提醒比赛可能属于当地 11 月 23 日晚间，要求逐场写终场比分、一句亮点、比赛日期和出处。（英文原文见下方题面）",
    "setting": "一个可搜索、可打开的冻结网页资料库。助手要自行确定应纳入的比赛集合。",
    "steps": [
      "按美东赛日确定已完赛场次，处理跨日和错年资料。",
      "逐场核验终场比分和有来源支持的球员表现，再提交完整清单。"
    ],
    "limit": "按美东日期报告，只收录完赛。亮点给出球员全名及其本场得分，逐场引用实际读取的资料。",
    "deliver": "每场一条记录，包含比赛日期、胜负队、双方比分、一句亮点及来源。",
    "change": "保留历史英文题面与逐场搜索要求；运行时使用重建的网页摘要。成绩反映冻结资料中的多源核验能力。",
    "checks": [
      "完整性 1 项：美东 11 月 23 日十场完赛全部覆盖，无遗漏或重复。",
      "每场 2 项：日期与比分正确；亮点中的球员和得分有据，并且读取、引用了对应的比赛页。共 21 项。"
    ]
  }
];
const html = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards = notes.map(note => {
  const task = JSON.parse(readFileSync(resolve(root, 'tasks', note.dir, 'task.json'), 'utf8'));
  return {...note, task};
});
function markdown(c) {
  const t = c.task;
  const body = [
    '# ' + c.name, '', [t.domain, t.family, t.level, t.events.length + ' 个阶段'].join(' · '), '',
    '## 原始需求', '', c.origin, '', '来源标识 ' + t.trace + '。' + c.change, '',
    '## Agent 收到的首轮题面', '', '> ' + t.events[0].message, '',
    '## 材料与权限', '', c.setting, '', c.limit, '',
    t.events.length>1?'## 交互顺序':'## 办理要求', '', ...c.steps.map((x,i)=>(i+1)+'. '+x), '',
    '## 要交什么', '', c.deliver, '', '**接口约定**　' + t.format, '',
    '<details><summary>作者验收（含参考结果）</summary>', '',
    ...t.events.slice(1).map(e=>'后续消息仅在条件 `'+e.when+'` 成立时出现：“'+e.message+'”'), '',
    ...c.checks.map(x=>'- '+x), '', '</details>', '',
    '[运行题卡](task.json) · [判分源码](verify.mjs) · [题卡浏览页](../../../docs/task-cards.html#'+t.id+')', ''
  ];
  return body.join('\n');
}
function article(c) {
  const t = c.task;
  const later = t.events.slice(1).map(e => '<p>选项通过校验后，用户回复“' + html(e.message) + '”</p>').join('');
  return `<article id="${html(t.id)}"><header><p class="meta">${html(t.domain)}　/　${html(t.family)}</p><h1>${html(c.name)}</h1>
  <p class="context">设计难度 ${html(t.level)}　·　${t.events.length} 个阶段　·　Trace <code>${html(t.trace)}</code></p></header>
  <h2>原始需求</h2><p>${html(c.origin)}</p><p class="scope"><b>如何改编</b>　${html(c.change)}</p>
  <div class="prompt"><h2>Agent 收到的首轮题面</h2><blockquote>${html(t.events[0].message)}</blockquote></div>
  <div class="pair"><section><h2>可用材料</h2><p>${html(c.setting)}</p></section><section><h2>操作边界</h2><p>${html(c.limit)}</p></section></div>
  <h2>${t.events.length>1?'交互顺序':'办理要求'}</h2><ol>${c.steps.map(s=>'<li>'+html(s)+'</li>').join('')}</ol>
  <h2>要交什么</h2><p>${html(c.deliver)}</p>
  <details><summary>查看接口字段与格式</summary><p>${html(t.format)}</p></details>
  <details class="review"><summary>作者验收（含参考结果）</summary>${later}<ul>${c.checks.map(s=>'<li>'+html(s)+'</li>').join('')}</ul></details>
  <footer><a href="../tasks/${c.dir}/task.md">文字题卡</a> · <a href="../tasks/${c.dir}/task.json">运行题卡</a> · <a href="../tasks/${c.dir}/verify.mjs">判分源码</a></footer></article>`;
}
const menu = cards.map(({task:t,name})=>`<a href="#${t.id}"><span>${html(name)}</span><small>${html(t.level.split('（')[0])}</small></a>`).join('\n');
const page = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>示例题卡 · 轨迹评测</title><style>
*{box-sizing:border-box}body{margin:0;background:#f2f6f3;color:#173e35;font:16px/1.6 "Microsoft YaHei",system-ui,sans-serif}a{color:#205946;text-underline-offset:3px}main{max-width:1180px;padding:18px 24px 40px;margin:auto}.back{font-size:14px}.layout{display:grid;grid-template-columns:minmax(210px,260px) minmax(0,1fr);gap:18px;margin-top:12px;align-items:start}nav,article{background:white;border:1px solid #cfddd4;border-radius:13px}nav{position:sticky;top:14px;padding:16px}nav h2{margin:0 0 8px}nav a{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 9px;border-radius:5px;text-decoration:none}nav a[aria-current="page"]{background:#e1eee6;color:#163f30;font-weight:700}nav small{color:#466654}article{padding:clamp(18px,2.5vw,32px);min-width:0;overflow-wrap:anywhere}header{border-bottom:1px solid #d5e1d8;padding-bottom:12px}h1{font-size:clamp(24px,3vw,35px);margin:4px 0;line-height:1.35}h2{font-size:17px;margin:15px 0 4px}p,ol,ul{margin:5px 0}ol,ul{padding-left:22px}.meta,.context,.scope,footer,.reference{font-size:14px;color:#4d6959}.scope{border-left:3px solid #b6cdbf;padding-left:10px}.prompt{background:#eaf3ec;padding:13px 16px;border-radius:7px;margin:15px 0}.prompt h2{margin-top:0}blockquote{margin:4px 0;white-space:pre-line}.pair{display:grid;grid-template-columns:1fr 1fr;gap:17px}.pair h2{margin-top:2px}details{margin:12px 0 0;padding:9px 12px;border:1px solid #d4e0d7;border-radius:6px}summary{cursor:pointer;font-weight:650}.review{background:#f6f8f5}footer{margin-top:14px}.reference{margin:15px 0}.card-jump:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #be743f}@media(max-width:720px){.layout{grid-template-columns:1fr}main{padding:12px}nav{position:static}nav a{padding:4px 7px}.pair{grid-template-columns:1fr;gap:5px}}
</style></head><body><main><a class="back" href="index.html#design">返回 Benchmark 设计</a><div class="layout"><nav aria-label="选择题卡"><h2>示例题卡</h2>${menu}</nav><div>${cards.map(article).join('\n')}<p class="reference">栏目编排参考了 <a href="${official}">VibeLifeBench 公开差旅题卡</a>。</p></div></div></main><script>
const cards = [...document.querySelectorAll('article')], links = [...document.querySelectorAll('nav a')];
function showCard(){
  const target=cards.find(c=>'#'+c.id===location.hash) || cards[0];
  for(const card of cards) card.hidden=card!==target;
  for(const link of links){if(link.hash==='#'+target.id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
}
window.addEventListener('hashchange',showCard);showCard();
</script></body></html>\n`;
for(const c of cards) writeFileSync(resolve(root,'tasks',c.dir,'task.md'),markdown(c));
writeFileSync(resolve(root,'docs/task-cards.html'),page);
