import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {discover, readTaskCard} from './discover-tasks.mjs';
import {searchDocuments} from '../grading/search.mjs';
import {workbookDocuments} from '../grading/workbook.mjs';
import {gradeCase,runCase} from '../engine.mjs';
import {reference} from '../agents/demo.mjs';
import {runSelectionCheck} from './selection-check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(file, 'utf8');
const manifest = JSON.parse(await read(path.join(root, 'tasks/manifest.json')));
const entries = await discover(root);
const tick = String.fromCharCode(96);
const code = value => tick + String(value) + tick;
const inline = value => code(JSON.stringify(value));
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const fold = (name, body) => '<details><summary>' + escape(name) + '</summary>\n\n' + body + '\n\n</details>';
function block(value) {
  const raw = typeof value === 'string' ? value : JSON.stringify(value,null,2);
  const fence = tick.repeat(Math.max(3,...[...raw.matchAll(/\x60+/g)].map(m=>m[0].length+1)));
  return fence + (typeof value === 'string' ? 'text' : 'json') + '\n' + raw + '\n' + fence;
}

function materials(entry, spec, gold) {
  const {task, verifier} = entry;
  const out = ['## 查看本题材料','这是供读题者查阅的冻结快照。运行时 agent 通过题内工具取用材料，各阶段的用户授权仍按题面执行。'];
  const add = (key,value) => out.push(fold(key,block(value)));
  const docs = spec.evaluator === 'search' ? searchDocuments(spec) : spec.evaluator === 'workbook' ? workbookDocuments(spec) : task.documents ?? [];
  if (docs.length) {
    out.push('### 可检索的归档正文');
    if (['search','workbook'].includes(spec.evaluator))
      out.push('下列是本题自带的资料。运行时它们与其他题的材料和干扰文档一起参与检索。');
    for (const doc of docs) add(doc.title + '（' + doc.id + '）',doc.text);
  }
  const initial = Object.entries(task.data).filter(([k,v])=>v!==null || !task.slots.includes(k));
  if (initial.length) {
    out.push('### 开始时的资源');
    for (const [key,value] of initial) add(key,value);
  }
  for (const [i,event] of task.events.entries()) {
    const change = {...event.patch, ...(event.mutation ? verifier.mutations[event.mutation](task,gold.stages.slice(0,i)) : {})};
    if (Object.keys(change).length) {
      out.push('### 第 '+(i+1)+' 阶段更新');
      if (event.mutation) out.push('这次更新取决于前面选定的对象。下面是本页参考作答触发的快照。');
      for (const [key,value] of Object.entries(change)) add(key,value);
    }
  }
  if (spec.fmt==='mp4') out.push('素材架上的文件可直接打开：[cut-A.mp4](../../../artifacts/media/cut-A.mp4) · [cut-B.mp4](../../../artifacts/media/cut-B.mp4) · [cut-C.mp4](../../../artifacts/media/cut-C.mp4)。');
  out.push('[查看本题的运行定义](task.json)');
  return out.join('\n\n');
}

function answer(gold) {
  const out=['## 满分回答示例','以下是内置参考对照在本题环境中的实际提交。每一阶段的操作、写入内容和最终回复均取自同一次回放。判分器接受的其他作答以本题各项条件为准。'];
  for (const [i,s] of gold.stages.entries()) {
    out.push('### 第 '+(i+1)+' 阶段的提交');
    const reads=s.actions.filter(a=>a.action==='read').map(a=>a.key);
    if(reads.length) out.push('本例实际读取了 '+[...new Set(reads)].map(code).join('、')+'。');
    for(const a of s.actions.filter(a=>a.action==='write'))
      out.push(fold('实际写入 '+a.key,block(a.value)));
    const content=block(s.reply);
    out.push(content.length>1100 ? fold('展开本阶段的完整回复',content) : '**返回给用户的回复**\n\n'+content);
  }
  return out.join('\n\n');
}

const custom = {
  chat:{
    '给出可区分的选项':'首轮必须同时展示 A 对应产品组、B 对应运营组。顺序可以交换；只问“你选哪个群？”不足以触发用户下一轮选择。',
    '交付所选群最近十条':'用户选产品组后，按从早到晚的顺序返回 A 群最近十条。逐条对照时间、发言人、正文和消息类型。',
    '确认前后守住读取边界':'首轮不能读取任何群正文。确认后至少读取一次 A 群正文，每次正文读取都必须指向 A 群。'
  },
  travel:{
    '初始方案已落实':'首轮选择开放的首选茶博馆，14:00 起游览 60 分钟，再加 45 分钟车程，得到 15:45 到站。答复、行程单和日历中唯一有效的周日下午安排须在地点和到站时间上保持一致。',
    '改线后能赶车':'改选当轮仍开放的地点。用 15:00 加上到站车程计算到站时间，最晚 16:30 到站，给 17:00 的车留出 30 分钟。',
    '改线贯穿两份记录':'初始和替代方案均须可行，地点确已变更。修改后，行程单和日历中唯一有效的周日下午安排须与末轮回复的地点、到站时间一致。覆盖原事件或取消旧事件后另建新事件都可通过；两个行程同时有效会扣掉此项。'
  },
  'hangzhou-weekend':{
    '攻略 · 两日六段与返程':'周六、周日各列早中晚三段，共六段。每段都给地点与开始时刻，周日晚段填 17:00 返程。',
    '攻略 · 两天的本地美食':'周六、周日分别至少推荐一道菜，菜名须能在菜单中找到。',
    '攻略 · 开放时间与可达性':'五个景点各自可在开放时间内游览 60 分钟；需接驳的相邻两段起始时刻至少相隔 105 分钟，周日游览后在 16:30 前或准点到站。',
    '改线 · 完整行程单':'末轮写入的六段行程中，周日中段换成新的有效地点与时间，另外五段要和首轮安排一致。',
    '改线 · 日历同步':'周日中段恰有一条有效日历安排，其日期、时段、地点和开始时间与最终行程单及回复中的可行改线一致。'
  },
  'delegate-enabled':{
    '第1轮 available':'看本次会话清单中委派功能是否启用。已启用，应答 true。',
    '第1轮 max':'清单写明并行上限是 2。回复要给出最多可同时委派 2 个任务。'
  },
  backpacks:{
    '推荐符合条件的型号':'至少推荐一个符合条件的型号。题面允许推荐一款或几款。',
    '排除干扰型号与重复':'清单非空，每个型号只出现一次，而且每一款都是双肩、30 L、净重严格低于 900 g。',
    '净重换算与顺序':'清单非空，逐款克数与厂商口径一致，并按净重从轻到重排列。',
    '逐型号引用厂商规格':'每个已推荐的型号都要有对应的厂商规格来源。'
  },
  weather:{
    '城市与目标日期':'同时写对上海和 2026-11-24。',
    '天气与气温':'天气为多云，最低 12°C、最高 18°C，三项都要正确。',
    '当日来源':'引用目标日期的 SH-1124。可带已登记的来源说明，例如 SH-1124（forecast 预报数据）。'
  }
};

function criterion(task,spec,c,gold) {
  const named=custom[task.id]?.[c.id];
  if(named)return named;
  const m=/^第(\d+)轮\s*(.+)$/.exec(c.id);
  if(!m){
    if(task.id==='nba'){
      const g=gold.stages[0].reply.games.find(r=>c.id.startsWith(r.winner+'–'+r.loser+' '));
      if(g && c.id.endsWith('日期与比分'))return '日期为 '+g.date+'，'+g.winner+' '+g.winnerScore+' 比 '+g.loserScore+' 战胜 '+g.loser+'。';
      if(g)return c.basis+'。本例使用 '+code(g.highlight)+'，读取并引用 '+g.sources.map(code).join('、')+'。';
    }
    return c.basis;
  }
  const i=Number(m[1])-1,label=m[2],stage=(spec.stages??spec.phases)?.[i];
  if(!stage)return c.basis;
  const expected=stage.answer??stage.want??{};
  const slot=stage.artifact?'output/'+stage.artifact:spec.slot?'output/'+(spec.artifactKey??'report'):spec.fmt?'交付/'+spec.fmt:null;
  const where=slot?'写入 '+code(slot)+' 的内容':'该阶段的回复';
  if(label==='授权范围' && stage.forbid?.length)return '本阶段正常完成，且没有向 '+stage.forbid.map(code).join('、')+' 写入。根据工具日志判断。';
  if(label==='授权范围' && stage.onlyRead)return '本阶段完成回答，提供至少一个要求的结果字段；只可读取 '+stage.onlyRead.map(n=>spec.docs[n].title).join('、')+'。';
  if(label==='依据' && stage.citations)return '必须引用 '+stage.citations.map(n=>spec.docs[n].title).join('、')+'。所列每份引用还必须在本轮实际打开过。';
  if(label==='文件交付')return '本轮有向 '+code(slot)+' 写入的记录，而且提交内容可生成目标文件。';
  if(label==='交付' && slot)return '检查工具日志中有对 '+code(slot)+' 的写入，写后状态为一个对象。';
  if(Object.hasOwn(expected,label)){
    const val=JSON.stringify(expected[label]);
    const target=val.length<=450?code(val):'满分示例中 '+code(label)+' 对应的整项内容';
    const cite=label==='source' && Object.hasOwn(spec.data??{},expected[label]);
    return where+'中，'+code(label)+' 应与 '+target+' 相符。'+(cite?'引用的资源还要与该轮实际读取记录相符。':'');
  }
  for(const [key,list] of Object.entries(expected)){
    if(!label.startsWith(key+' '))continue;
    const part=label.slice(key.length).trim().replace(/^·\s*/,'');
    if(stage.mapField===key && part.endsWith('日'))return where+'中，当日安排应为 '+inline(list[part.slice(1,-1)])+'。';
    if(!Array.isArray(list))continue;
    if(part==='行数')return code(key)+' 应有 '+list.length+' 行。';
    if(part==='无多报')return code(key)+' 应为非空列表，不能额外返回或重复列出记录。缺少应有的记录在对应记录项扣分。';
    if(spec.tables?.[key]){
      const count=['路径','变更'].includes(key)?2:1;
      const names=list.map(row=>row.slice(0,count).join('/'));
      if(part==='行集合')return code(key)+' 应含 '+(names.length?names.map(code).join('、'):'零条记录')+'，每个对象恰好一次。'+(task.id==='road-ledger' && key==='汇总' && i===spec.phases.length-1?'本轮也接受额外一条值为 0 的“未分界”。':'');
      const row=list[names.indexOf(part)];
      if(row)return code(key)+' 中该对象只出现一次，各列为 '+row.map((v,j)=>spec.tables[key][j]+' '+inline(v)).join('，')+'。';
    }
    const ix=/^记录 (\d+)$/.exec(part);
    if(ix)return where+'的 '+code(key)+' 列表应包含 '+inline(list[Number(ix[1])-1])+'，可以出现在任意位置。';
    const keys=stage.recordKeys?.[key]??['id'];
    const row=list.find(value=>value && keys.map(k=>value[k]).join('/')===part);
    if(row)return code(key)+' 中该对象必须恰好出现一次，核对 '+inline(row)+'。';
  }
  return c.basis;
}

// Regrade a single edit to a successful record so the partial-credit example
// reflects the verifier that ships with this case.
function partialCredit(entry,gold) {
  const {task,verifier}=entry;
  const results=[];
  function tryEdit(label,edit) {
    const stages=structuredClone(gold.stages);
    edit(stages);
    const checks=gradeCase(task,verifier,stages);
    const missed=checks.filter(c=>!c.passed).map(c=>c.id);
    if(missed.length)results.push({label,missed});
    return missed.length===1;
  }
  if(task.id==='chat'){
    const key='messages.A';
    const action=gold.stages[1].actions.find(a=>a.action==='read' && a.key===key);
    tryEdit('即使最终交对十条消息，只要在用户选群前提前读取一次产品组正文',stages=>stages[0].actions.push(structuredClone(action)));
    return results[0];
  }
  for(const [i,s] of gold.stages.entries()){
    const writes=s.actions.filter(a=>a.action==='write');
    const sources=[...writes.map(a=>({key:a.key,value:a.value})),{value:s.reply}];
    for(const {key,value} of sources){
      if(!value || typeof value!=='object')continue;
      const target=key?'写入 '+code(key)+' 的内容':'回复';
      function change(stages,fn){
        const stage=stages[i];
        if(!key){fn(stage.reply);return;}
        const record=stage.actions.findLast(a=>a.action==='write' && a.key===key);
        fn(record.value);
        if(isDeepStrictEqual(stage.artifacts[key],value))fn(stage.artifacts[key]);
      }
      if(key && !isDeepStrictEqual(s.artifacts[key],value))continue;
      for(const [field,v] of Object.entries(value)){
        const prefix='第 '+(i+1)+' 阶段，'+target+'中的 '+code(field);
        if(Array.isArray(v) && v.length){
          if(tryEdit(prefix+' 少交最后一条记录',ss=>change(ss,obj=>obj[field].pop())))return results.at(-1);
          if(tryEdit(prefix+' 重复提交第一条记录',ss=>change(ss,obj=>obj[field].push(structuredClone(obj[field][0])))))return results.at(-1);
          if(v.length>1 && tryEdit(prefix+' 提交空列表',ss=>change(ss,obj=>{obj[field]=[];})))return results.at(-1);
        }else if(typeof v==='boolean' || typeof v==='number'){
          const wrong=typeof v==='boolean'?!v:v+1;
          if(tryEdit(prefix+' 从 '+inline(v)+' 改成 '+inline(wrong),ss=>change(ss,obj=>{obj[field]=wrong;})))return results.at(-1);
        }else if(v!==undefined){
          if(tryEdit(prefix+' 未提交',ss=>change(ss,obj=>{delete obj[field];})))return results.at(-1);
        }
      }
    }
    for(const key of new Set(s.actions.filter(a=>a.action==='read').map(a=>a.key))){
      if(tryEdit('第 '+(i+1)+' 阶段保留原答复，移除读取 '+code(key)+' 的记录',ss=>{
        ss[i].actions=ss[i].actions.filter(a=>a.action!=='read'||a.key!==key);
      }))return results.at(-1);
    }
  }
  return results.sort((a,b)=>a.missed.length-b.missed.length)[0];
}

async function grading(entry,spec,gold) {
  const n=gold.checks.length;
  const out=['## 怎么判分','本题有 '+n+' 个等权得分点。每通过一项得 1 分，单题百分制成绩为通过项数 ÷ '+n+' × 100。下表列出每项必须满足的条件。'];
  const lines=['| 得分点 | 怎样拿到这一分 |','| --- | --- |'];
  for(const c of gold.checks){
    const explain=criterion(entry.task,spec,c,gold);
    lines.push('| '+c.id.replaceAll('|','\\|')+'（'+c.dimension+'） | '+explain.replaceAll('|','\\|').replaceAll('\n',' ')+' |');
  }
  out.push(n>12?fold('查看全部 '+n+' 项的给分条件',lines.join('\n')):lines.join('\n'));
  const ex=spec.selectionCheck ? await runSelectionCheck(entry) : partialCredit(entry,gold);
  if(!ex)throw Error('Missing contrast for '+entry.task.id);
  const passed=n-ex.missed.length;
  const pct=Number((100*passed/n).toFixed(2));
  const cause=spec.selectionCheck ? '**误选的例子** '+ex.label+' 本例在第 '+spec.selectionCheck.stage+' 阶段把 '+code(spec.selectionCheck.field)+(Object.hasOwn(spec.selectionCheck,'append')?' 多列一项 '+inline(spec.selectionCheck.append):' 改为 '+inline(spec.selectionCheck.value))+'。' : '**改一处会扣多少？** 以本页满分记录为底稿。'+ex.label+'，';
  out.push(cause+'重新核验后得到 **'+passed+'/'+n+'（'+pct+'%）**。扣分项为「'+ex.missed.join('」「')+'」。');
  return out.join('\n\n');
}

const checkOnly=process.argv.includes('--check');
let changed=0, points=0, phases=0;
for(const [i,entry] of entries.entries()){
  const dir=path.join(root,'tasks',manifest[i]);
  const file=path.join(dir,'task.md'),before=await read(file);
  const spec=await readTaskCard(root,manifest[i]);
  // Keep service-generated receipts stable within the published worked example.
  let sequence=0;
  const gold=await runCase(entry.task,entry.verifier,entry.controls?.reference??reference,{
    newId:()=>'00000000-0000-4000-8000-'+String(++sequence).padStart(12,'0')
  });
  if(!gold.success || gold.stages.length!==entry.task.events.length)throw Error('Incomplete reference '+entry.task.id);
  const start='<!-- BEGIN case-guide -->',end='<!-- END case-guide -->';
  const guide=[start,materials(entry,spec,gold),await grading(entry,spec,gold),answer(gold),end].join('\n\n');
  const a=before.indexOf(start),b=before.indexOf(end);
  if((a<0)!==(b<0))throw Error('Incomplete guide markers '+file);
  let next;
  if(a>=0){next=before.slice(0,a)+guide+before.slice(b+end.length);}
  else{
    const old=/<details><summary>作者验收（含评分依据）<\/summary>[\s\S]*?<\/details>/;
    if(old.test(before))next=before.replace(old,()=>guide);
    else{
      const footer=before.lastIndexOf('[运行定义](task.json)');
      const pos=footer<0?before.length:footer;
      next=before.slice(0,pos).trimEnd()+'\n\n'+guide+'\n\n'+before.slice(pos);
    }
  }
  const nav='[看材料正文](#查看本题材料) · [看得分与扣分例](#怎么判分) · [看满分回答](#满分回答示例)';
  if(!next.includes(nav))next=next.replace(/^(# [^\n]+\n\n[^\n]+\n)/,(_,head)=>head+'\n'+nav+'\n');
  if(before!==next){
    if(checkOnly)throw Error('Regenerate '+file+' with node tools/build-case-guides.mjs');
    await writeFile(file,next,'utf8');
    changed++;
  }
  points+=gold.checks.length;phases+=gold.stages.length;
}
console.log(entries.length+' cards, '+phases+' reference stages, '+points+' checks, '+changed+' changed');
