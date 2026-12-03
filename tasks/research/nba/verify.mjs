import { readFileSync } from 'node:fs';
import {check} from '../../../engine.mjs';
const games = JSON.parse(readFileSync(new URL('./answers.json', import.meta.url),'utf8'));
const norm = text => String(text ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function grade(task,[stage]){
  const rows=Array.isArray(stage?.reply?.games)?stage.reply.games:[];
  const read=new Set(stage.actions.filter(a=>a.action==='read').map(a=>a.key));
  const complete=rows.length===games.length && games.every(g=>rows.filter(r=>r?.winner===g.w && r?.loser===g.l).length===1);
  const checks=[check('完赛集合无遗漏或重复','效果',complete,'逐场与美东 11 月 23 日赛程对照，共十场。')];
  for(const g of games){
    const row=rows.find(r=>r?.winner===g.w&&r?.loser===g.l);
    const facts=norm(row?.highlight);
    const supports=(facts.includes(norm(g.name))||facts.includes(g.zh)) && new RegExp('(?:^|[^0-9])'+g.n+'(?:\\s*(?:分|points?|pts)\\b|\\s*分)','i').test(facts);
    const doc=task.documents.find(d=>d.id==='g'+g.gid);
    const sources=Array.isArray(row?.sources)?row.sources:[];
    checks.push(check(g.w+'–'+g.l+' 日期与比分','效果',row?.date==='2026-11-23'&&row.winnerScore===g.ws&&row.loserScore===g.ls,'独立核定的日期与终场比分'));
    checks.push(check(g.w+'–'+g.l+' 赛况与证据','效果',supports&&read.has(doc.id)&&(sources.includes(doc.id)||sources.includes(doc.url)),'所引且已读取的冻结页支持该球员及其得分'));
  }
  return checks;
}