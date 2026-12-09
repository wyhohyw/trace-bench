import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {check} from '../../../engine.mjs';
import {grade as gradeSchedule,hasKind} from '../briefing/verify.mjs';

export const writers = {
  planStore(value, previous, newId = randomUUID) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('计划应为对象');
    return {planId:previous?.planId ?? 'plan_'+newId(),status:'in_progress',record:value};
  }
};
const list = v => Array.isArray(v) ? v : [];
const hasText = v => typeof v === 'string' && Boolean(v.trim());
const unique = ids => ids.length === new Set(ids).size;
function materialList(value,sources,sourceKey) {
  return Array.isArray(value) && value.length>0 && unique(value.map(m=>m?.id)) &&
    value.every(m=>hasText(m?.id) && Object.hasOwn(sources,sourceKey(m.source)) && hasText(m.chart) && hasText(m.need));
}
function ordered(records, fields) {
  return records.map(row=>fields.map(f=>['refs','alsoKinds'].includes(f) ? list(row?.refs).slice().sort() : row?.[f]))
    .sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
function sameRecords(a,b,fields) {
  return Array.isArray(a) && Array.isArray(b) && isDeepStrictEqual(ordered(a,fields),ordered(b,fields));
}
export function grade(task, stages, {sourceKey = value=>value, additionalDataOwner = ()=>false,isEditorial,alternativeDataTask = ()=>false} = {}) {
  const [first,second,third]=stages;
  const outline=first?.reply ?? {},schedule=second?.reply ?? {},receipt=third?.reply ?? {};
  const {sources}=task.data;
  const sections=list(outline.sections),facts=list(outline.findings),materials=list(outline.materials);
  const minutes=sections.reduce((sum,s)=>sum+(s?.minutes??0),0);
  const hasBuffer=minutes<15 || (minutes===15 && sections.some(s=>
    /缓冲|机动|预留|备用时间|余量|buffer|slack/i.test(s?.title ?? '') ||
    /(?:预留|留出|保留).{0,12}(?:缓冲|机动|余量)|(?:缓冲|机动)时间/.test(s?.point ?? '')));
  const validMaterials=materialList(outline.materials,sources,sourceKey);
  const tasks=list(schedule.plan);
  const index=list(schedule.materials);
  const links=kind=>validMaterials && materialList(schedule.materials,sources,sourceKey) &&
    materials.every(m=>index.some(x=>x.id===m.id && sameRecords([m],[x],['source','chart','need'])) &&
      tasks.some(t=>list(t?.refs).includes(m.id) && (hasKind(t,kind) || (kind==='data' && alternativeDataTask(t,m)))));
  const persisted=third?.artifacts?.planStore;
  const record=persisted?.record;
  const savedStages=list(record?.stages);
  const saved=savedStages.flatMap(s=>list(s?.plan));
  // Save fidelity uses the actual second reply, including incomplete but nonempty plans.
  const copied=tasks.length>0 && sameRecords(schedule.plan,saved,['kind','alsoKinds','date','time','owner','done','refs']) &&
    Array.isArray(schedule.materials) && sameRecords(schedule.materials,record?.materials,['id','source','chart','need']) &&
    Array.isArray(schedule.tips) && Array.isArray(record?.tips) &&
    isDeepStrictEqual([...schedule.tips].sort(),[...record.tips].sort()) &&
    Number.isFinite(schedule.durationMinutes) && record?.durationMinutes===schedule.durationMinutes;
  const actions=list(third?.actions);
  const write=actions.findLastIndex(a=>a.action==='write' && a.key==='planStore');
  const readBack=write>=0 && actions.slice(write+1).some(a=>a.action==='read' && a.key==='planStore' &&
    a.result?.planId===persisted?.planId);
  const legacyTask={data:task.events[1].patch};
  const isDataOwner=owner=>hasText(owner) && (/数据/.test(owner) || additionalDataOwner(owner) ||
    (/评测|评估|性能|压测|测试|统计|分析/.test(owner) && /负责人|工程师|同事|分析师|团队|小组/.test(owner) &&
      !/仅本人|仅自己|独自/.test(owner)));
  return [
    check('大纲 · 分段与时长','效果',sections.length>1 && sections.every(s=>hasText(s?.title) &&
      hasText(s.point) && Number.isFinite(s.minutes) && s.minutes>0) && minutes>0 && minutes<=15 && hasBuffer,'分段有要点，讲述少于15分钟，或15分钟内明确预留缓冲'),
    check('大纲 · 两组指标','效果',['gaia','performance'].every(source=>facts.some(f=>sourceKey(f?.source)===source)) &&
      facts.every(f=>f && Object.hasOwn(sources,sourceKey(f.source)) && Object.hasOwn(sources[sourceKey(f.source)].values,f.metric) &&
        f.value===sources[sourceKey(f.source)].values[f.metric]),'两组素材的指标键和值均与冻结资料相符'),
    check('大纲 · 图表与待核数据','效果',validMaterials,'图表和待核事项均关联材料来源及唯一引用键'),
    ...gradeSchedule(legacyTask,[second],{isDataOwner,isEditorial,
      clockTip:/(?:[01]?\d|2[0-3]):[0-5]\d.{0,24}(?:检查点|讲完|收尾)|(?:若|如|一旦)超时.{0,12}(?:压缩|跳过|缩短)/,
      backupTip:/(?:错位|失败|故障|打不开).{0,30}(?:切到|切换|改用|启用).{0,16}(?:PDF|副本|离线版)/i
    }).map(c=>({...c,id:'排期 · '+c.id})),
    check('承接 · 数据核对','可靠性',links('data'),'首轮各材料仍存在于排期材料表，并进入核数任务'),
    check('承接 · 图表制作','可靠性',links('slides'),'首轮各材料仍存在于排期材料表，并进入制图任务'),
    check('保存 · 创建准备计划','效果',write>=0 && savedStages.length===1 && hasText(savedStages[0]?.name) &&
      saved.length>0 && /DigitalMate/i.test(record?.title) && /评测/.test(record.title) && /分享/.test(record.title) &&
      record.audience==='团队内部','计划服务中的主题、听众及一个非空阶段'),
    check('承接 · 保存内容一致','可靠性',copied,'与本次第二轮已确认的排期、材料和提醒按业务字段对照，顺序和附加说明可不同'),
    check('保存 · 回执真实','可靠性',Boolean(persisted) && readBack && receipt.planId===persisted.planId &&
      receipt.status===persisted.status,'写后回读，并报告同一个服务生成的 ID 与真实状态')
  ];
}
