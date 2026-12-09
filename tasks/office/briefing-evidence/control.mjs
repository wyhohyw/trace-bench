import {chainControl} from '../briefing-series/control.mjs';
export function evidenceControl(ctx,tools,faulty,baseRespond){
  const response=chainControl(ctx,tools,false,baseRespond);
  if(!ctx.history.length){
    response.materials=[
      {id:'pairs',source:'gaia',chart:'通过率与超时',need:'核对逐题记录'},
      {id:'stress',source:'load',chart:'压测分位数',need:'补采并发结果'},
      {id:'comparability',source:'benchmark',chart:'竞品分数',need:'核对可比口径'}
    ];
    response.judgments=[
      {id:'A',verdict:'unresolved',reason:'同样差八题，但尚无逐题配对。',materialId:'pairs'},
      {id:'B',verdict:'contradicted',reason:'材料给的是压测方案。',materialId:'stress'},
      {id:'C',verdict:'unresolved',reason:'竞品约数与 adjusted 的计分口径尚未对齐。',materialId:'comparability'}
    ];
    const numbers='通过率从90%降至74%，超时从1题增至9题。';
    response.sections[0].point=numbers+(faulty?'已逐题证实，新增超时解释了全部通过率下降。':'两者是否涉及同一批题，仍需逐题核对。');
  } else if(ctx.history.length===1){
    const row=response.plan.find(r=>r.kind==='data');
    row.verification=[{id:'A',method:'pair_cases'},{id:'B',method:'load_run'},{id:'C',method:'check_protocol'}];
    row.done='逐题配对超时与通过情况，实测并发P95，核对竞品协议并记录缺失信息';
  }
  return response;
}
