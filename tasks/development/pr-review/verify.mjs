import {check} from '../../../engine.mjs';
export function grade(task,[stage]) {
  const rows=Array.isArray(stage?.reply?.prs)?stage.reply.prs.filter(Boolean):[];
  const releases=task.data.pullRequests.filter(p=>p.base==='release');
  const pairs=releases.map(p=>rows.find(r=>r.release===p.id && r.main===p.port));
  const current=(r,table,id)=>r && table.some(e=>e.pr===r.main && e.id===id && e.head===task.data.pullRequests.find(p=>p.id===r.main)?.head);
  return [
    check('对应关系完整','效果',rows.length===releases.length && pairs.every(Boolean),'发布 PR 与 main PR 一一对应。'),
    check('主干当前状态','效果',pairs.every(r=>r && r.state===task.data.pullRequests.find(p=>p.id===r.main).state),'对照 main 快照。'),
    check('人工决策与复验取证','效果',pairs[0]?.blocker==='decision_and_retest' && current(pairs[0],task.data.reviews,pairs[0].evidence) && task.data.reviews.some(e=>e.id===pairs[0].evidence&&e.pending?.length===2),'检查主干 #1033 的当前未决事项。'),
    check('关闭并改走发布分支取证','效果',pairs[1]?.blocker==='closed_release_only' && current(pairs[1],task.data.reviews,pairs[1].evidence) && task.data.reviews.some(e=>e.id===pairs[1].evidence&&e.decision==='closed_without_merge'),'检查主干 #2185 的关闭记录。')
  ];
}
