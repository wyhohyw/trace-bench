import {readFile} from 'node:fs/promises';
import {loadExpansion} from './expansion.mjs';
import {control,verifiers} from '../quarter-20261206/rules.mjs';
import {check} from '../../engine.mjs';

const read=async url=>JSON.parse(await readFile(new URL(url,import.meta.url),'utf8'));
export async function firstHundred(mainTasks){
  const catalog=await read('./catalog.json');
  const quarter=await read('../quarter-20261206/cases.json');
  const definitions=(await Promise.all('prtoalcd'.split('').map(d=>read('./cases-'+d+'.json')))).flat();
  const entries=new Map(mainTasks.map(e=>[e.task.id,e]));
  for(const task of quarter){
    entries.set(task.id,{task,verifier:{grade:(t,s)=>verifiers[t.id](t,s,check)},controls:{
      reference:(c,tools)=>control(c,tools,false),faulty:(c,tools)=>control(c,tools,true)}});
  }
  for(const card of definitions){
    if(entries.has(card.id))throw Error('重复用例 '+card.id);
    entries.set(card.id,loadExpansion(card));
  }
  const plan=await read('./plan.json');
  const actual=Object.fromEntries(Object.keys(plan.batch).map(k=>[k,[0,0,0]]));
  const result=catalog.map(c=>{
    const e=entries.get(c.id);
    if(!e||e.task.domain!==c.domain||!e.task.level.startsWith(c.level))throw Error('题卡与目录不一致 '+c.id);
    actual[c.domain][Number(c.level[1])-1]++;
    return e;
  });
  if(result.length!==100||new Set(catalog.map(c=>c.id)).size!==100||JSON.stringify(actual)!==JSON.stringify(plan.batch))throw Error('场景或难度配额不一致');
  return result;
}
