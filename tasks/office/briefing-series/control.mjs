export function chainControl(ctx,tools,faulty,baseRespond) {
  if (!ctx.history.length) {
    tools.read('sources');
    return {sections:[{title:'方法和主要结果',minutes:8,point:'比较 GAIA 两组通过率及轨迹耗时'},
      {title:'问题及下一步',minutes:6,point:'核对分位数口径并补压测'}],
      findings:[{source:'gaia',metric:'dmPassPct',value:74},{source:'performance',metric:'p95Seconds',value:249}],
      materials:[{id:'latency',source:'performance',chart:'响应耗时分布',need:'核对分位数口径'}]};
  }
  if (ctx.history.length===1) {
    const plan=baseRespond({...ctx,id:'briefing'},{
      ...tools,read:key=>key==='outline'?{topic:'DigitalMate 应用评测'}:tools.read(key)
    },false);
    const materials=ctx.history[0].reply.materials;
    for(const row of plan.plan) if(['slides','data'].includes(row.kind)) row.refs=materials.map(m=>m.id);
    return {...plan,materials};
  }
  const {plan,materials,durationMinutes,tips}=ctx.history[1].reply;
  tools.write('planStore',{title:'DigitalMate 应用评测分享准备计划',audience:'团队内部',materials,durationMinutes,tips,
    stages:[{name:'准备与交付',plan:faulty?plan.slice(1):plan}]});
  const {planId,status}=tools.read('planStore');
  return {planId,status};
}
