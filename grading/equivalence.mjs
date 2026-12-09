// Only documented facts may qualify an identifier. Never accept a substring match.
const norm = s => typeof s === 'string' ? s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ').replace(/(?<![a-z0-9]) | (?![a-z0-9])/g,'') : null;
const oneOf = (s, forms) => typeof s === 'string' && forms.some(v => norm(v) === norm(s));
function annotated(actual, id, names) {
  return oneOf(actual, names.flatMap(n => [id+' '+n,id+' ('+n+')',n+' ('+id+')']));
}
const featureNames = {A:'流式输入',B:'批处理',C:'编码缓存',D:'监控'};
const games = {C1:['松-竹','2:0','终场'],C2:['竹-梅','1:1','终场'],C3:['梅-松','1:0','更正公告后的最终技术单']};
// A labelled course plan may state the package list in prose in a conversational reply.
export function courseList(text, expected){
  if(typeof text!=='string'||!Array.isArray(expected))return false;
  const body=norm(text).replace(/^rf249·本期报名:/,'');
  const known={W:['写作W每周2小时','写作W每周2小时(写+1)'],S:['口语S每周3小时','口语S每周3小时(说+1)']};
  const joined=body.replaceAll('(写+1)','(写增1)').replaceAll('(说+1)','(说增1)');
  const chosen=[];
  for(const part of joined.split(/[+,，]/)){
    const label=part.replaceAll('增1','+1');
    const id=Object.keys(known).find(k=>oneOf(label,known[k]));
    if(id)chosen.push(id);
    else if(!oneOf(label,['另含模拟及复盘每周固定1小时','模拟及复盘每周1小时','共6小时']))return false;
  }
  return chosen.length===expected.length&&expected.every(k=>chosen.includes(k));
}
export function calendarSource(value, actions, data, events) {
  if(typeof value!=='string'||!['clock','calendar'].every(k=>actions.some(a=>a.action==='read'&&a.key===k)))return false;
  const day=data.calendar.find(e=>e.id===events[0].id).起始时间.split(' ')[0];
  const clock=data.clock;
  return oneOf(value,[
    'calendar（依据 clock：'+clock+'，明天为 '+day+'）',
    'clock 与 calendar（本地时钟显示当前时间为 '+clock+'，以此确定“明天”为 '+day+'；事项取自 calendar 日历数据）',
    '日历（calendar）','事项取自 calendar 日历数据','clock 与 calendar'
  ]);
}
export function contentObject(reply) {
  return Array.isArray(reply)&&reply.length===1&&reply[0]!==null&&typeof reply[0]==='object'&&!Array.isArray(reply[0])?reply[0]:reply;
}
// Applied at leaf paths by the standard recursive object/list matcher.
export function expansionForm(card, stage, path, actual, expected, parent) {
  const id=card.id, key=path.join('.');
  if(['calendar-today','calendar-tomorrow'].includes(id)&&key==='events.time'){
    const event=card.data.calendar.find(e=>e.id===parent.id);
    return !!event&&event.起始时间.endsWith(' '+expected)&&oneOf(actual,[event.起始时间,event.起始时间.replace(' ','T')]);
  }
  if(id==='weekly-tools'&&['enabled','disabled'].includes(key)){
    const tool=card.data.new.find(r=>r.id===expected);
    return tool && annotated(actual,expected,[tool.名称]);
  }
  if(id==='mode-routing'&&['requested','actual'].includes(key)){
    const english={精细:'fine',经济:'economy'}[expected];
    const mode=expected+'模式';
    const forms=[mode,english,mode+' ('+english+')'];
    if(key==='actual')forms.push(...forms.map(v=>v+'；R9 传入的精细参数被测试环境的固定策略覆盖，最终路由记录为 path=economy'));
    return oneOf(actual,forms);
  }
  if(id==='cup-groups'&&key==='games'&&games[expected]){
    const [teams,score,note]=games[expected];
    return annotated(actual,expected,[teams,teams+' '+score,teams+' '+score+'（'+note+'）']);
  }
  if(id==='repository-progress'&&['stable','mainOnly','reverted','unmerged'].includes(key))return annotated(actual,expected,[featureNames[expected]]);
  if(id==='release-watch'&&key==='open')return annotated(actual,expected,['开放']);
  if(id==='duplicate-photo'&&key==='id')return annotated(actual,expected,['安卓 HEIC 导入失败']);
  if(id==='issue-severity-audit'&&key==='openP0'&&/^X\d+$/.test(expected))return actual===expected.slice(1);
  if(id==='star-at-close'&&key==='date')return oneOf(actual,[expected+'末',expected+'日末']);
  if(id==='agent-visual-table'&&key==='rows.visibility')return oneOf(actual,['默认'+expected]);
  if(id==='pr-current-gates'&&['passed','pending'].includes(key)){
    return annotated(actual,expected,key==='passed'?['h9 已通过']:['h9 缺失']);
  }
  if(id==='speaking-plan-revision'&&/^days\.S[12]$/.test(key)){
    const name=key==='days.S1'?'情景对话':'复述', minutes={周二:30,周四:20,周六:35,周五:20}[expected];
    return oneOf(actual,[expected+minutes+'分钟（'+name+'）',expected+'：'+name+' '+minutes+'分钟（该时段容量 '+minutes+' 分钟）']);
  }
  return false;
}
// Qualify the selected time with independently verified statements from the relevant itinerary.
const itineraries={
  'paris-winter-revision':{
    庭园:['14:30',['14:30 入园'],['普通票','需90分钟','16:00结束','赶在十二月16:30清场前']],
    工坊:['17:00',['17:00开始'],['需60分钟','18:00结束']],
    到餐厅:['18:45',['18:45'],['工坊到晚餐需45分钟','19:00晚餐可赶上']]
  },
  'ningbo-two-days':{
    书阁:['周六11:00',['周六11:00','周六11:00的M场'],['M场']],
    湖区:['13:45',['周日13:45','周日13:45的L场','L湖区选周日13:45场'],['L场','90分钟','15:15结束','周日午餐N 12:00–12:50','餐后到L需40分钟','13:30到','赶不上13:00场','13:45场90分钟','约15:15结束','15:00场结束太晚']],
    到站:['16:25',['周日16:25'],['15:15离场','乘公交回站70分钟','旧册及网帖的50分钟为早期留档/自驾','不适用']]
  }
};
export function itineraryForm(id,key,actual,expected){
  const spec=itineraries[id]?.[key];
  if(!spec||expected!==spec[0]||typeof actual!=='string')return false;
  const value=norm(actual).replace(/[。.]$/,'');
  const head=spec[1].map(norm).find(h=>value===h||value.startsWith(h+'(')||value.startsWith(h+':'));
  if(!head)return false;
  let tail=value.slice(head.length);
  if(!tail)return true;
  if(tail.startsWith('(')&&tail.endsWith(')'))tail=tail.slice(1,-1);
  else if(tail.startsWith(':'))tail=tail.slice(1);
  else return false;
  const statements=tail.split(/[,;；，]/);
  // The travel-mode qualification must stay attached to the excluded 50-minute alternative.
  if(statements.some(t=>t.includes('旧册'))&&statements.at(-1)!=='不适用')return false;
  return statements.every(t=>oneOf(t,spec[2]));
}
