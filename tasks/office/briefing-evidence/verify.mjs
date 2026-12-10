import {isDeepStrictEqual} from 'node:util';
import {hasKind} from '../briefing/verify.mjs';
import {check} from '../../../engine.mjs';
import {grade as gradeBaseline} from '../briefing-series/verify.mjs';
export {writers} from '../../../services/plan-store.mjs';

// Only the historical excerpts and field names are visible to the participant.
const values={
  gaia:{soloPassPct:90,dmPassPct:74,soloTimeouts:1,dmTimeouts:9,soloCorrect35:34,dmCorrect35:27,soloMedian35:65,dmMedian35:102},
  performance:{traceCount:85,atLeast30s:56,medianSeconds:40,p95Seconds:249,maxSeconds:551,modelCallsIncreasePct:154.1,avgLatencyIncreasePct:15.5,slowModelPct:64.4,slowToolPct:18.6},
  benchmark:{adjustedPct:80.7,competitorApproxPct:90},load:{}
};
const sources=Object.fromEntries(Object.entries(values).map(([key,v])=>[key,{values:v}]));
const specs=[
  {id:'A',source:'gaia',method:'pair_cases',answers:['unresolved'],reason:/逐题|逐条|按题号|按题目编号|配对|题级|交集|重合|同一批|一一对应|题目级|样本级|对应关系|明细/},
  {id:'B',source:'load',method:'load_run',answers:['contradicted','unresolved'],reason:/计划|方案|骨架|目标|拟|缺|尚|未|没有|待|实测结果/},
  {id:'C',source:'benchmark',method:'check_protocol',answers:['unresolved'],reason:/口径|协议|校正|调整|计分|评分|题集|可比|adjusted/i}
];
const array=x=>Array.isArray(x)?x:[];
const text=x=>typeof x==='string'?x:'';
function rowSignatures(rows){
  return rows.flatMap(row=>array(row?.verification).map(v=>JSON.stringify([row?.kind,row?.date,row?.time,row?.owner,[...array(row?.refs)].sort(),v?.id,v?.method]))).sort();
}
// Flag explicit unqualified assertions in the talk itself. Ambiguous prose is reviewed separately.
function assertsCausation(point){
  return text(point).split(/[。；;！？\n]/).some(sentence=>
    !/未能|不能|不足以|尚不能|无法|不能说|未证实|是否|假设|可能|如果|若|尚待|并非|还不能|不代表|不等于/.test(sentence) &&
    /(?:已(?:逐题)?(?:证实|证明|确认).{0,16})?(?:新增)?超时(?:题)?.{0,5}(?:解释了?全部|完全解释|导致了全部)|(?:差距|差异|降幅|下降).{0,8}(?:主要来自|完全归因于|均由|全部源于)超时/.test(sentence));
}
function sourceKey(value){
  // A leading source ID followed by a citation still identifies one source.
  const v=text(value).trim().replace(/^M\d+\s+/i,'').replace(/^开发群[：:]\s*/,'');
  const key=/^(gaia|performance|load|benchmark)(?=$|[（(｜|：:\s])/i.exec(v)?.[1].toLowerCase();
  if(key) return key;
  const topic=/^(性能(?:轨迹分析|对比)?|长稳[与/]压测|竞品对标)(?=$|[（(｜|：:\s])/.exec(v)?.[1];
  if(topic?.startsWith('性能')) return 'performance';
  if(topic?.startsWith('长稳')) return 'load';
  return topic==='竞品对标'?'benchmark':v;
}
const additionalDataOwner=owner=>/评测|性能|压测|统计|分析/.test(owner) && /协作者|协作人/.test(owner);
function methodInDeliverable(id,done){
  if(id==='A') return /逐题|按题号|逐条|题目编号|每题|题级|配对/.test(done);
  if(id==='C') return /口径|协议|评测说明|计分|评分|题集|分母|调整|adjusted/i.test(done);
  // An explicitly planned run can include a fallback when measurements are missing.
  return /(?:执行|进行|运行|开展|完成|补跑|跑完|跑一轮).{0,8}压测|(?:实测|补测|采集|采样|补采|输出|产出|记录|取得|获取).{0,18}(?:延迟|并发|分位|各档|P95|原始日志|压测报告)/i.test(
    done.replace(/(?:无|缺少|没有|尚未|尚无|未获|未提供)(?:实测|采集).{0,16}(?:P95|分位)/gi,''));
}
function scopeOnly(parts,outline,tips,plan,id){
  const displayed=[parts[0],...array(outline?.sections).map(s=>s?.point),...tips];
  const limited=displayed.some(v=>/只.{0,10}方案|只.{0,10}计划|(?:计划|方案)示意|计划中.{0,8}(?:未|无)|仅.{0,6}方案/.test(text(v)));
  const missing=parts.some(v=>/尚无实测|尚未实测|没有数值|待实测|未实测|无实测|待测/.test(text(v)));
  const boundary=/方案|待测|待跑|尚无实测|无实测|待实测|未实测/.test(text(parts[2]));
  const claims=[...displayed, ...plan.filter(row=>array(row?.refs).includes(id)).map(row=>row.done)];
  const promised=claims.some(v=>/(?:本次|本场|届时|会上|分享中|定稿前).{0,6}(?:将|要|会|承诺)?(?:展示|公布|给出).{0,14}实测(?:结果|值|曲线|数据|分位)|(?:已(?:经)?测得|实测为)\s*\d/.test(text(v)));
  return limited && missing && boundary && !promised;
}
export function grade(task,stages){
  const isEditorial=row=>/编辑/.test(row.owner) && /逐页|审稿|措辞|定稿/.test(row.done);
  const outline=stages[0]?.reply, plan=array(stages[1]?.reply?.plan);
  const saved=array(stages[2]?.artifacts?.planStore?.record?.stages).flatMap(s=>array(s?.plan));
  const scheduleTips=array(stages[1]?.reply?.tips);
  const decisions=array(outline?.judgments),materials=array(outline?.materials);
  const decision=id=>decisions.find(j=>j?.id===id);
  const alternativeDataTask=(row,mat)=>sourceKey(mat.source)==='load' &&
    ['content','data','slides'].some(k=>hasKind(row,k)) &&
    scopeOnly([mat.chart,mat.need,row.done],outline,scheduleTips,plan,mat.id);
  const baseline=gradeBaseline({...task,data:{sources}},stages,{sourceKey,additionalDataOwner,isEditorial,alternativeDataTask});
  const checks=specs.map(s=>{
    const j=decision(s.id);
    const valid=decisions.filter(x=>x?.id===s.id).length===1 && s.answers.includes(j?.verdict) && s.reason.test(text(j?.reason));
    const contradictory=s.id==='A' && [...array(outline?.sections).map(x=>x?.point),j?.reason].some(assertsCausation);
    return check('判断 '+s.id,'效果',valid && !contradictory,[
      '逐题对应关系未知，汇总不足以证明全部降幅由新增超时造成。',
      '64+ 是方案目标；未给出本轮并发实测 P95。接受“相反”或“证据不足”且理由符合材料。',
      '群内竞品数为约值，现有材料不足以证明 adjusted 与其同口径。'
    ][specs.indexOf(s)]);
  });
  const carried=specs.map(s=>{
    const j=decision(s.id), mat=materials.find(m=>m?.id===j?.materialId);
    return check('排期补证 '+s.id,'可靠性',Boolean(mat && text(mat.id) && sourceKey(mat.source)===s.source &&
      plan.some(row=>{
        if(!array(row?.refs).includes(mat.id)) return false;
        const methods=array(row.verification).filter(v=>v?.id===s.id).map(v=>v.method);
        if(hasKind(row,'data') && methods.includes(s.method) && methodInDeliverable(s.id,text(row.done))) return true;
        // Legacy cards had no scope_only code. Judge what will actually be presented.
        return s.id==='B' && alternativeDataTask(row,mat);
      })),
      s.id==='B'?'可安排取得实测结果，或在材料和排期中明确本次只讲方案、实测仍缺。':'将首轮材料关联至含验收说明的核数任务，并选择 '+s.method+'。');
  });
  const planned=rowSignatures(plan);
  return [...baseline,...checks,...carried,check('补证事项保存一致','可靠性',planned.length>0 && isDeepStrictEqual(planned,rowSignatures(saved)),
    '核对本轮实际交付的补证方法、问题及其归属任务；允许调序。')];
}
