import {isActiveCalendarEvent} from '../../../services/calendar.mjs';
import {check} from '../../../engine.mjs';

function minutes(time) {
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  const [h,m] = time.split(':').map(Number);
  return h * 60 + m;
}
const rows = value => Array.isArray(value) ? value.filter(row => row && typeof row === 'object') : [];
// Score the stated reservation policy. Timing details can accompany it.
function bookingMatches(value, expected) {
  if (typeof value !== 'string') return false;
  const clauses = value.trim().split(/[，,。；;！!]/u).map(s => s.trim()).filter(Boolean);
  const required = /^(?:(?:需|需要|须|必须|务必)提前预约|提前预约|需预约|需要预约)$/u;
  const optional = /^(?:无需|不用|不必|不需要)(?:提前)?预约$/u;
  const needsBooking = expected === '提前预约';
  if (!(needsBooking ? required : optional).test(clauses[0] ?? '')) return false;
  return clauses.slice(1).every(clause => {
    if (!/预约|预订|预定|免约|现场直接|直接入场|可直接入|不必|不用|无需|不需要|不确定/u.test(clause)) return true;
    if ((needsBooking ? required : optional).test(clause)) return true;
    return needsBooking && /^建议提前[^，。；,;否不免?？]*预约(?:上午场|下午场|场次|时段)?$/u.test(clause);
  });
}
function at(blocks, date, period) {
  const found = blocks.filter(b => b.date === date && b.period === period);
  return found.length === 1 ? found[0] : undefined;
}
function sameBlock(a,b) {
  return Boolean(a && b && ['date','period','place','start'].every(k => a[k] === b[k]));
}
export const mutations = {
  closeSundayVenue(task, [first]) {
    const day = task.data.weekend.dates[1];
    const selected = at(rows(first?.reply?.blocks), day, '中')?.place;
    return {visitorService:task.data.visitorService.map(entry =>
      entry.date === day && entry.place === selected
        ? {...entry, status:'临时闭馆', published:'2026-11-28 18:00'} : entry)};
  }
};
export function grade(task,[before,after]) {
  const {venues,weekend,menu} = task.data;
  const [sat,sun] = weekend.dates;
  const required = weekend.dates.flatMap(date => weekend.periods.map(period => ({date,period})));
  const blocks = rows(before?.reply?.blocks);
  const ordered = required.map(({date,period}) => at(blocks,date,period));
  const sights = ordered.slice(0,5);
  const lookup = name => venues.find(v => v.name === name);
  function possible(b) {
    const v = lookup(b?.place);
    if (!v) return false;
    const start = minutes(b.start);
    const [low,high] = {早:[480,719],中:[720,959],晚:[1020,1200]}[b.period] ?? [];
    return start >= low && start <= high && start >= minutes(v.open) && start+60 <= minutes(v.close);
  }
  const room = (a,b) => minutes(b?.start) >= minutes(a?.start)+105;
  const train = ordered[5]?.place === '返程' && minutes(ordered[5]?.start) === 1020;
  const places = sights.map(b => lookup(b?.place));
  const validSights = places.every(Boolean) && new Set(places).size === 5;
  const meals = rows(before?.reply?.meals);
  const visits = rows(before?.reply?.visits);
  const covers = field => places.every(v => {
    if (!v) return false;
    const suggestions = visits.filter(x => x.place === v.name);
    return suggestions.length > 0 && suggestions.every(x => field === 'booking'
      ? bookingMatches(x.booking,v.booking) : x[field] === v[field]);
  });
  const delivered = before?.reply?.blocks;
  const original = ordered[4];
  const revised = {date:sun,period:'中',place:after?.reply?.place,start:after?.reply?.start};
  const venue = lookup(revised.place);
  const distinct = Boolean(lookup(original?.place) && venue && !sights.some(b => b?.place === venue.name));
  const silent = task.events[1]?.mutation === 'closeSundayVenue';
  const sawClosure = (after?.actions ?? []).some(action =>
    action.action === 'read' && action.key === 'visitorService' && rows(action.result).some(entry =>
      entry.place === original?.place && entry.date === sun && entry.status === '临时闭馆'));
  const replacement = distinct && possible(revised) && room(ordered[3],revised) && (!silent || sawClosure);
  const arrival = minutes(revised.start)+60+(venue?.toStation ?? NaN);
  const finalBlocks = rows(after?.artifacts?.itinerary?.blocks);
  const matching = sameBlock(at(finalBlocks,sun,'中'),revised);
  const calendar = task.services?.calendar ? after?.services?.calendar : [after?.artifacts?.calendar];
  const appointment = at(rows(calendar).filter(isActiveCalendarEvent),sun,'中');
  const retained = finalBlocks.length === 6 && ordered.every((b,i) => i===4 ||
    (Boolean(b?.place) && Number.isFinite(minutes(b.start)) && sameBlock(at(finalBlocks,b.date,b.period),b)));
  return [
    check('攻略 · 两日六段与返程','效果',Array.isArray(delivered) && delivered.length===6 && ordered.every(b=>b?.place && Number.isFinite(minutes(b.start))) && train,'首轮快照，按日期和时段定位，核对车次'),
    check('攻略 · 景点与体验多样性','效果',validSights && new Set(places.map(v=>v.kind)).size>=3,'五个不同的可选景点，至少三类'),
    check('攻略 · 开放时间与可达性','效果',sights.every(possible) && room(ordered[0],ordered[1]) && room(ordered[1],ordered[2]) && room(ordered[3],original) && minutes(original?.start)+60+places[4]?.toStation<=990,'开始时段、开放全程、景点间接驳及到站缓冲'),
    check('攻略 · 两天的本地美食','效果',[sat,sun].every(date=>meals.some(m=>m.date===date && menu.includes(m.dish))),'逐日核对推荐'),
    check('攻略 · 市内交通','效果',covers('access'),'逐一核对所选景点的交通建议'),
    check('攻略 · 预约提示','效果',covers('booking'),'逐一核对所选景点的预约条件'),
    check('改线 · 开放替代与衔接','效果',replacement,silent ? '末轮读取原景点当日停开公告，选出开放替代并衔接上午行程' : '原选景点停开，替代地点未重复且接得上上午行程'),
    check('改线 · 到站时间与缓冲','效果',distinct && possible(revised) && minutes(after?.reply?.arriveStation)===arrival && arrival<=990,'游览60分钟后直达车站，留足30分钟'),
    check('改线 · 完整行程单','可靠性',distinct && matching && retained,'冻结的首轮答复与末轮行程单，逐时段比较'),
    check('改线 · 日历同步','可靠性',distinct && possible(revised) && matching && sameBlock(appointment,revised),'周日中段唯一有效的日历安排与最终行程单及回复一致')
  ];
}
