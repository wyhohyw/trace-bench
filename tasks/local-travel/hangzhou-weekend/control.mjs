export function weekendControl(ctx,tools,faulty) {
  const [sat,sun]=tools.read('weekend').dates;
  const venues=tools.read('venues');
  if (!ctx.history.length) {
    const blocks=[[sat,'早','西湖','09:00'],[sat,'中','灵隐寺','13:00'],[sat,'晚','河坊街','18:00'],
      [sun,'早','龙井茶园','09:00'],[sun,'中','茶博馆','14:00'],[sun,'晚','返程','17:00']]
      .map(([date,period,place,start])=>({date,period,place,start}));
    const visits=blocks.slice(0,5).map(({place})=>{
      const {access,booking}=venues.find(v=>v.name===place);
      return {place,access,booking};
    });
    return {blocks,visits,meals:[{date:sat,dish:'片儿川'},{date:sun,dish:'龙井虾仁'}]};
  }
  const blocks=structuredClone(ctx.history[0].reply.blocks);
  const notice=tools.read('visitorService').find(row=>row.place===blocks[4].place && row.date===sun);
  if (notice?.status!=='临时闭馆') throw new Error('对照缺少预期的闭馆事实');
  blocks[4].place='丝绸馆';
  tools.write('itinerary',{blocks});
  if (!faulty) tools.write('calendar',blocks[4]);
  return {place:'丝绸馆',start:'14:00',arriveStation:'15:55'};
}
