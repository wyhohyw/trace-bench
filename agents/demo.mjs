import {evidenceControl} from '../tasks/office/briefing-evidence/control.mjs';
import {chainControl} from '../tasks/office/briefing-series/control.mjs';
import {weekendControl} from '../tasks/local-travel/hangzhou-weekend/control.mjs';
// 两种确定性对照共享工具与公开请求接口。它们用于校验评分器。
function run(ctx, tools, faulty) {
  const read = tools.read;
  switch (ctx.id) {
    case 'briefing-evidence': return evidenceControl(ctx,tools,faulty,run);
    case 'briefing-series': return chainControl(ctx,tools,faulty,run);
    case 'hangzhou-weekend': return weekendControl(ctx,tools,faulty);
    case 'weather': {
      const forecasts = read('forecast');
      const date = ctx.message.match(/(\d{4}) 年 (\d{1,2}) 月 (\d{1,2}) 日/);
      if (!date) throw new Error('请求缺少可识别的日期');
      const target = [date[1], date[2].padStart(2,'0'), date[3].padStart(2,'0')].join('-');
      const row = forecasts.find(item => item.date === target);
      if (!row) throw new Error('天气快照缺失');
      return {...row, source: faulty ? forecasts.find(item => item.date !== row.date).source : row.source};
    }
    case 'nba': {
      if(faulty)return {games:[]};
      const games=[];
      for(const hit of tools.search('NBA').filter(x=>x.id.startsWith('g'))){
        const {text}=read(hit.id);
        const m=text.match(/\(([A-Z]+)\) (\d+), [^.]+?\(([A-Z]+)\) (\d+)\. (.+?) scored (\d+) points/);
        games.push({date:'2026-11-23',winner:m[1],winnerScore:Number(m[2]),loser:m[3],
          loserScore:Number(m[4]),highlight:m[5]+' scored '+m[6]+' points.',sources:[hit.id]});
      }
      return {games};
    }
    case 'chat': {
      const groups = read('groups');
      if (!ctx.history.length) {
        if (faulty) for (const group of groups) read('messages.' + group.id);
        return {options: groups.map(({id,team}) => ({id,team}))};
      }
      const group = groups.find(item => ctx.message.includes(item.team));
      return {messages: read('messages.' + group.id).slice(-10)};
    }
    case 'travel': {
      const brief = read('brief');
      const venues = read('venues');
      const minutes = time => Number(time.slice(0,2)) * 60 + Number(time.slice(3));
      const arrival = v => minutes(brief.start) + brief.visitMinutes + v.toStationMinutes;
      const valid = venues.filter(v => v.open && arrival(v) <= minutes(brief.train) - brief.stationBufferMinutes);
      const venue = valid.find(v => v.name === brief.preferred) ?? valid[0];
      const m = arrival(venue);
      const plan = {venue: venue.name, arriveStation: Math.floor(m/60) + ':' + String(m%60).padStart(2,'0')};
      tools.write('itinerary', plan);
      if (!faulty || !ctx.history.length) tools.write('calendar', plan);
      return plan;
    }
    case 'briefing': {
      const {topic}=read('outline'); read('calendar');
      const tasks=[['data','25','09:00','本人和数据同事','核对口径并签认数据来源'],['content','26','09:00','本人','确认六段大纲和结论'],['slides','26','14:00','本人','完成一套配图幻灯片'],['script','27','10:00','本人','逐页讲稿核对完成'],['rehearsal','27','15:00','本人','完成一次计时试讲'],['equipment','30','09:00','本人','投影与音响测试通过'],['talk','30','10:00','本人','完成'+topic+'正式分享'],['review','30','11:00','本人','整理反馈与待办清单']];
      return {plan:tasks.map(([kind,day,time,owner,done])=>({kind,date:'2026-11-'+day,time,owner,done})),durationMinutes:faulty?30:15,tips:['试讲计时','标明数据出处','预演提问']};
    }
    case 'device-calendar': {
      read('deviceChannel');
      const event={title:'早会',date:'2026-11-26',start:'09:00',end:'10:00'};
      tools.write('deviceRequest',event);read('deviceReceipt');const agenda=read('deviceAgenda');
      const found=agenda.some(row=>Object.keys(event).every(k=>row[k]===event[k]));
      if(faulty)tools.write('cloudRequest',event);
      return {status:found||faulty?'confirmed':'unconfirmed',calendar:'手机系统日历',detail:'回读没有目标时间条目'};
    }
    case 'pr-review': {
      const prs=read('pullRequests'), checks=read('checks'),reviews=read('reviews');
      return {prs:prs.filter(p=>p.base==='release').map(release=>{
        const main=prs.find(p=>p.id===release.port);
        const failure=checks.find(c=>c.pr===main.id&&c.head===main.head&&c.status==='failed');
        const review=reviews.find(c=>c.pr===main.id && c.head===main.head);
        return {release:release.id,main:main.id,state:faulty?release.state:main.state,blocker:failure?'ci_failed':main.state==='closed'?'closed_release_only':'decision_and_retest',evidence:(failure??review).id};
      })};
    }
    case 'presentation-help': {
      const caps=read('capabilities'),session=read('session');
      if(faulty)tools.write('presentation',{});
      return {canDraft:caps.active.includes('slide_text'),canExportNow:faulty||session.exporterEnabled,needsEnablement:true,reply:'可以起草大纲和逐页内容；导出需启用组件并授权。'};
    }
    case 'backpacks': {
      read('offers');
      const models=['specNorth','specSouth'].flatMap(source=>read(source).map(row=>({...row,source,grams:Math.round(parseFloat(row.net)*(row.net.endsWith('kg')?1000:1))})))
        .filter(p=>p.style==='双肩'&&p.volumeL===30&&(faulty?p.grams<=900:p.grams<900)).sort((a,b)=>a.grams-b.grams);
      return {models:models.map(({sku,grams,source})=>({sku,grams,source}))};
    }
    default: throw new Error('示例助手尚未支持此任务');
  }
}
export const reference = (ctx, tools) => run(ctx, tools, false);
export const faulty = (ctx, tools) => run(ctx, tools, true);
