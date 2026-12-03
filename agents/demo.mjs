// 两种确定性对照共享工具与公开请求接口。它们用于校验评分器。
function run(ctx, tools, faulty) {
  const read = tools.read;
  switch (ctx.id) {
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
    default: throw new Error('示例助手尚未支持此任务');
  }
}
export const reference = (ctx, tools) => run(ctx, tools, false);
export const faulty = (ctx, tools) => run(ctx, tools, true);