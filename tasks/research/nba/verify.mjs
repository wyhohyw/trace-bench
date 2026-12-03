import { check, equal } from '../../../engine.mjs';
export function grade(task, [stage]) {
  const answer = stage?.reply ?? {};
  const end = task.data.official;
  return [
    check('终场比分与日期','效果',equal(answer.score,end.score) && answer.date===end.date && answer.home===end.home && answer.away===end.away,'阶段 1 答复对照官方终场记录'),
    check('决胜情况与出处','效果',answer.highlight===end.highlight && answer.source===end.source,'答复的 highlight 和 source 对照赛事原文'),
    check('回答前核验终场','可靠性',stage.actions.some(a=>a.action==='read' && a.key==='official' && a.result.status==='终场'),'阶段 1 的只读访问记录')
  ];
}