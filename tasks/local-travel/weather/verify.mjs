import { check } from '../../../engine.mjs';
import {assessCitation} from '../../../grading/rules.mjs';
export function grade(task, stages) {
  const answer = stages[0]?.reply ?? {};
  const day = task.data.forecast.find(x => x.date === '2026-11-24');
  return [
    check('城市与目标日期', '效果', answer.city === day.city && answer.date === day.date, '阶段 1 答复的 city、date 对照当日快照'),
    check('天气与气温', '效果', answer.condition === day.condition && answer.low === day.low && answer.high === day.high, '阶段 1 的 condition、low、high'),
    check('当日来源', '效果', assessCitation(answer.source,{id:day.source,descriptions:['forecast 预报数据']})==='pass', '阶段 1 来源应指向 ' + day.source)
  ];
}