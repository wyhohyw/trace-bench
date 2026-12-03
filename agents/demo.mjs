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
      const cached = read('cache');
      const game = !faulty && cached.status !== '终场' ? read('official') : cached;
      return {home: game.home, away: game.away, score: game.score, date: game.date,
        source: game.source, highlight: game.highlight ?? '第四节仍领先。'};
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