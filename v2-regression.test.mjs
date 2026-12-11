import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runCase} from './engine.mjs';
import {efficiency,summarize} from './metrics.mjs';
import {reference} from './agents/demo.mjs';
import * as verifier from './tasks/research/nba/verify.mjs';
import {usage,usageReceipt} from './agents/live/telemetry.mjs';
const task=JSON.parse(await readFile(new URL('./tasks/research/nba/task.json',import.meta.url)));
test('NBA checks distinguish wrong-year scores, missing citations and missing games',async ()=>{
  const good=await runCase(task,verifier,reference);
  assert.equal(good.passed,22);
  assert.equal(good.checks.at(-1).id,'正常回复用户');
  const stage=structuredClone(good.stages[0]);
  stage.reply.games[0].date='2025-11-23';
  stage.reply.games[1].sources=[];
  stage.reply.games.pop();
  assert.equal(verifier.grade(task,[stage]).filter(c=>c.passed).length,16);
});
test('missing usage stays unknown on a successful run and cached reads count once',()=>{
  assert.deepEqual(usage('codex',{input_tokens:100,cached_input_tokens:80,output_tokens:10}),{input:100,output:10,cached:80,cacheWrite:null});
  assert.equal(usage('claude-code',{input_tokens:20,cache_read_input_tokens:80,output_tokens:10}).input,100);
  const metrics=summarize([{usage:null,local:null}],180000,2);
  assert.deepEqual(efficiency({metrics,success:true}),{time:true,tokens:null});
  assert.deepEqual(efficiency({metrics,success:false}),{time:false,tokens:false});
});
test('Claude receipt distinguishes explicit zero, omitted counters and unavailable usage',()=>{
  const raw={input_tokens:35,output_tokens:38,cache_read_input_tokens:4224,private_text:'discard'};
  assert.deepEqual(usageReceipt('claude-code',raw),{source:'claude.result.usage',counters:{input_tokens:35,output_tokens:38,cache_read_input_tokens:4224}});
  assert.equal(usage('claude-code',raw).input,4259);
  assert.deepEqual(usageReceipt('claude-code',{cache_read_input_tokens:0}).counters,{cache_read_input_tokens:0});
  assert.deepEqual(usageReceipt('claude-code',{}).counters,{});
  assert.equal(usageReceipt('claude-code',null),null);
});
