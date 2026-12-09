import {check} from '../../../engine.mjs';
export const hasKind=(row,kind)=>row?.kind===kind || (Array.isArray(row?.alsoKinds) && row.alsoKinds.includes(kind));
export function grade(task, stages, {isDataOwner = owner => /数据/.test(owner), clockTip, backupTip, isEditorial} = {}) {
  const reply=stages[0]?.reply ?? {};
  const plan=Array.isArray(reply.plan) ? reply.plan.filter(x=>x && typeof x==='object') : [];
  const kinds=['data','content','slides','script','rehearsal','equipment','talk','review'];
  const events=kind=>plan.filter(x=>hasKind(x,kind));
  const stamp=e=>e.date+' '+e.time;
  const before=(a,b)=>events(a).length>0 && events(b).length>0 && events(a).every(x=>events(b).every(y=>stamp(x)<stamp(y)));
  const validTime=e=>/^2026-11-(25|26|27|28|29|30)$/.test(e.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(e.time);
  const reviews=events('review'), talks=events('talk');
  const afterTalk=r=>talks.length===1 && stamp(r)>stamp(talks[0]);
  const reviewOrder=isEditorial
    ? reviews.some(afterTalk) && reviews.every(r=>afterTalk(r) || isEditorial(r))
    : before('talk','review');
  const data=events('data');
  const tips=Array.isArray(reply.tips)?reply.tips.filter(t=>typeof t==='string'): [];
  const subjects=[/时长|分钟|控时|计时/,/出处|来源|口径/,/结论|速览|核心观点/,/提问|问答|问题/,/备份|备用|设备/];
  return [
    check('倒排覆盖与交付','效果',kinds.every(k=>events(k).length) && plan.every(e=>typeof e.owner==='string' && e.owner.trim() && typeof e.done==='string' && e.done.trim().length>=4),'八种工作均有负责人和验收说明；这里仅核验说明是否提供。'),
    check('日期和分享节点','效果',plan.every(validTime) && events('talk').length===1 && stamp(events('talk')[0])===task.data.calendar.talk && reply.durationMinutes===15,'每项时间有效，11 月 30 日 10:00 分享 15 分钟。'),
    check('准备依赖与复盘','可靠性',before('data','slides') && before('slides','rehearsal') && before('script','rehearsal') && before('rehearsal','talk') && before('equipment','talk') && reviewOrder && events('rehearsal').length<=2,'先核数再制图；1–2 次试讲；设备先检查，分享后复盘。'),
    check('协作与周末安排','效果',data.length>0 && data.every(e=>isDataOwner(e.owner)) && plan.every(e=>!['2026-11-28','2026-11-29'].includes(e.date)||/^(本人|我|自己|主讲人)$/.test(e.owner)),'核数有数据协作者；周末仅安排个人准备。'),
    check('分享提醒','效果',tips.length>=3 && tips.length<=5 && new Set(tips).size===tips.length && subjects.filter((regex,i)=>tips.some(t=>regex.test(t) || (i===0 && clockTip?.test(t)) || (i===4 && backupTip?.test(t)))).length>=3,'3–5 条不重复建议，覆盖至少三类已约定的分享准备要点。')
  ];
}
