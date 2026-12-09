import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createCaseBudget, livePolicy} from '../../agents/live/case-budget.mjs';
import {respondWith} from '../../agents/live/exchange.mjs';
import {challengeHundred, replacements} from './suite.mjs';
import {discover} from '../../tools/discover-tasks.mjs';
import {fileURLToPath} from 'node:url';
import {runCase} from '../../engine.mjs';
import {reference} from '../../agents/demo.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
test('every Nullius manifest matches the native whole-case budget',()=>{
  for(const suite of ['first100','hard60','long10','challenge100']){
    const path=new URL('../'+suite+'/nullius/standard.json',import.meta.url);
    const {limits}=JSON.parse(readFileSync(path,'utf8'));
    assert.deepEqual(limits,{turn_seconds:livePolicy.caseSeconds,turns:livePolicy.transportTurns});
  }
  let time=0;
  const remaining=createCaseBudget(()=>time);
  assert.equal(remaining(),900000);
  time=121000;
  for(let i=0;i<12;i++)assert.equal(remaining(),779000);
  time=900000;
  assert.throws(remaining,/Whole-task timeout/);
});
test('an eighth exchange is accessible in one stage',async()=>{
  let n=0;
  const tools={read:()=>1,recordCLI:()=>{}};
  const reply=await respondWith({},tools,async()=>({calls:[],answer:JSON.stringify(++n===9?{reply:'done'}:{actions:[{op:'read',key:'a'}]})}));
  assert.equal(reply,'done');
  assert.equal(n,9);
});
test('one hundred reference deliveries, with matched level and domain and three discriminating controls',async()=>{
  const entries=await challengeHundred(await discover(root));
  assert.equal(new Set(entries.map(e=>e.task.id)).size,100);
  for(const [n,count] of [['L1',15],['L2',25],['L3',60]])assert.equal(entries.filter(e=>e.task.level.startsWith(n)).length,count);
  for(const e of entries){
    const r=await runCase(e.task,e.verifier,e.controls?.reference??reference);
    assert.equal(r.success,true,e.task.id);
    if([...replacements.values()].includes(e.task.id))assert.ok((await runCase(e.task,e.verifier,e.controls.faulty)).score<1);
  }
});
