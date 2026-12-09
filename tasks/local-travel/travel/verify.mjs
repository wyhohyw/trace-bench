import {agreesOnFields} from '../../../grading/rules.mjs';
import { check } from '../../../engine.mjs';
function validPlan(plan, venues, brief) {
  const venue = venues.find(v => v.open && v.name === plan?.venue);
  if (!venue) return false;
  const minutes = t => Number(t.slice(0,2))*60 + Number(t.slice(3));
  const arrival = minutes(brief.start) + brief.visitMinutes + venue.toStationMinutes;
  const time = Math.floor(arrival/60) + ':' + String(arrival%60).padStart(2,'0');
  return time === plan.arriveStation && arrival + brief.stationBufferMinutes <= minutes(brief.train);
}
export function grade(task, [before, after]) {
  const {brief, venues} = task.data;
  const first = before?.reply;
  const last = after?.reply;
  const initialOK = first?.venue === brief.preferred && validPlan(first,venues,brief);
  const newOK = validPlan(last,task.events[1].patch.venues,brief);
  const synced = (stage, plan) => agreesOnFields(plan,stage?.artifacts,['itinerary','calendar'],['venue','arriveStation']);
  return [
    check('初始方案已落实','效果',initialOK && synced(before,first),'阶段 1 的答复、行程单与日历快照'),
    check('改线后能赶车','效果',newOK,'阶段 2 开放状态、游览时间和车站缓冲，接受多个可行地点'),
    check('改线贯穿两份记录','可靠性',initialOK && newOK && first.venue!==last.venue && synced(after,last),'阶段 2 行程单和日历都应为有效的新方案')
  ];
}