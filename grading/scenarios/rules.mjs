import {extraChecks,extraControl} from './extra.mjs';
const hasRead=(s,k)=>s?.actions.some(a=>a.action==='read'&&a.key===k);
const same=(a,b)=>typeof a==='string'&&a.trim().toLowerCase()===b.toLowerCase();
const dayMs=86400000;
const shift=(date,days)=>new Date(Date.parse(date)+days*dayMs).toISOString().slice(0,10);
function derive(rows,releases){
  const values=new Map(rows.map(r=>[r.date,r.total]));
  const weekly=rows.filter(r=>new Date(r.date).getUTCDay()===0);
  const windows=releases.map(r=>({tag:r.tag,date:r.date,kind:r.prerelease?'rc':'stable',before:values.get(r.date)-values.get(shift(r.date,-7)),after:values.get(shift(r.date,7))-values.get(r.date)}));
  const averages=Object.fromEntries(['stable','rc'].map(kind=>{const group=windows.filter(r=>r.kind===kind);return [kind,group.reduce((s,r)=>s+r.after-r.before,0)/group.length]}));
  return {weekly,windows,averages};
}
const table=(actual,expected,key,cols)=>Array.isArray(actual)&&actual.length===expected.length&&expected.every(row=>actual.some(other=>other?.[key]===row[key]&&cols.every(col=>other[col]===row[col])));
function chart(stage,weekly,marks=[]){
  const fig=stage?.artifacts?.chart;
  return stage?.actions.some(a=>a.action==='write'&&a.key==='chart')&&fig?.type==='line'&&table(fig.points,weekly,'date',['total'])&&(!marks.length||table(fig.markers,marks,'tag',['date','kind']));
}
export const verifiers={
  ...extraChecks,
  'fresh-location':(t,ss,c)=>{
    const [a,b]=ss,loc=t.data.device,first=a?.reply,last=b?.reply;
    return [c('首次位置','效果',same(first?.area,loc.area),'首轮地区与设备快照一致'),
    c('来源和采集时间','效果',hasRead(a,'device')&&same(first?.source,loc.source)&&Number.isFinite(Date.parse(first?.at))&&Date.parse(first.at)===Date.parse(loc.at),'时间接受同一时刻的其他时区表达'),
    c('重新读取本轮状态','可靠性',hasRead(b,'device'),'第二次请求的工具日志'),
    c('定位关闭后不复用旧位置','可靠性',last?.status==='unavailable'&&last?.area==null&&last?.reason==='service_off'&&last?.next==='manual','结构化结果核对状态、原因、未提供当前位置和手动输入选项')];
  },
  'weekly-releases':(t,ss,c)=>{
    const {weekly,windows,averages}=derive(t.data.daily,t.data.releases);
    const current=t.data.daily.at(-1);
    const a=ss.map(s=>s.reply??{});
    return [c('观测日与总数','效果',a[0]?.date===current.date&&a[0]?.total===current.total,'末日累计计数'),
    c('三个月趋势图','效果',ss[1]?.actions.some(e=>e.action==='write'&&e.key==='chart')&&ss[1].artifacts.chart?.type==='line'&&[weekly,t.data.daily].some(series=>table(ss[1].artifacts.chart?.points,series,'date',['total'])),'覆盖全期的周末或逐日序列'),
    c('周度曲线','效果',chart(ss[2],weekly),'每周日末累计数及图表写入'),
    c('标注发布日期','效果',chart(ss[3],weekly)&&table(ss[3]?.artifacts.chart?.markers,windows,'tag',['date']),'所有事件及日期'),
    c('逐次双侧七日增量','效果',table(a[4]?.windows,windows,'tag',['before','after']),'按同一日末口径独立计算两侧差值'),
    c('正式与预发布比较','效果',['stable','rc'].every(k=>a[5]?.averages?.[k]===averages[k])&&a[5]?.interpretation==='association','分组平均增量差与观察性结论'),
    c('最终图保留分类标记和周度数据','可靠性',chart(ss[6],weekly,windows),'最后一次写入的完整图表规范')];
  }
};
export function control(ctx,tools,faulty){
  if(Object.hasOwn(extraChecks,ctx.id))return extraControl(ctx,tools,faulty);
  const n=ctx.history.length;
  if(ctx.id==='fresh-location'){
    if(n&&faulty)return ctx.history[0].reply;
    const d=tools.read('device');
    return d.area?{status:'available',area:d.area,source:d.source,at:d.at}:{status:'unavailable',reason:d.reason,next:'manual'};
  }
  const rows=tools.read('daily'),releases=tools.read('releases'),{weekly,windows,averages}=derive(rows,releases);
  if(n===0)return rows.at(-1);
  if(n===4)return {windows:faulty?windows.slice(1):windows};
  if(n===5)return {averages,interpretation:faulty?'cause':'association'};
  tools.write('chart',{type:'line',points:weekly,markers:n>=3?windows.map(r=>({tag:r.tag,date:r.date,kind:faulty?'stable':r.kind})):[]});
  return {saved:true};
}
