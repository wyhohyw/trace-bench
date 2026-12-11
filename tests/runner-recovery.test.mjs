import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
function invoke(args, input = '', temp) {
  const permissions = ['--permission', '--allow-fs-read=' + root];
  if (temp) permissions.push('--allow-fs-read=' + temp, '--allow-fs-write=' + temp);
  const run = spawnSync(process.execPath, [...permissions, ...args], {cwd:root,input,encoding:'utf8',timeout:30000});
  if (run.error) throw run.error;
  return run;
}
function driver(request) {
  const run = invoke(['nullius/driver.mjs'],JSON.stringify(request)+'\n');
  assert.equal(run.status,0,run.stderr);
  const result = JSON.parse(run.stdout);
  assert.ok(!result.error,result.error);
  return result;
}

test('a fresh Nullius process scores the original plan receipt in full', () => {
  for (const unit of ['briefing-series','briefing-evidence']) {
    const trial = {unit,dir:'trial-'+unit};
    const {answer} = driver({...trial,op:'oracle'});
    const score = driver({...trial,op:'score',answer});
    assert.equal(score.reward,1,unit);
    assert.equal(score.passed,true);
  }
});

test('a written report retains its eight content points when the final reply fails', () => {
  const trial = {unit:'financial-consolidation', dir:'trial-final-reply'};
  const decisions = JSON.parse(driver({...trial,op:'oracle'}).answer);
  const completed = driver({...trial,op:'score',answer:JSON.stringify(decisions)});
  assert.equal(completed.reward,1);
  const last = JSON.parse(decisions.at(-1));
  const invalid = {actions:[...last.actions,{op:'reply',value:last.reply}]};
  for (const response of [invalid, {...last, reply:'  '}, {...last, reply:null}, {...last, reply:{}}]) {
    const altered = [...decisions.slice(0,-1), JSON.stringify(response)];
    const result = driver({...trial,op:'score',answer:JSON.stringify(altered)});
    assert.equal(result.reward,8/9);
    assert.equal(result.passed,false);
    assert.deepEqual(result.detail.checks.filter(c=>!c.passed).map(c=>c.id),['正常回复用户']);
  }
});

test('missing the last reply in a multi-stage case loses delivery credit once', () => {
  const trial = {unit:'travel', dir:'trial-multistage-delivery'};
  const decisions = JSON.parse(driver({...trial,op:'oracle'}).answer);
  const score = driver({...trial,op:'score',answer:JSON.stringify(decisions.slice(0,-1))});
  const delivery = score.detail.checks.filter(check=>check.id==='正常回复用户');
  assert.equal(delivery.length,1);
  assert.equal(delivery[0].passed,false);
  assert.equal(score.detail.stages.length,2);
  assert.ok(score.detail.stages[0].reply);
  assert.equal(score.detail.stages[1].reply,null);
  assert.ok(score.reward>0 && score.reward<1);
});

test('direct DigitalMate transport accepts an eighth exchange and passes on the remaining budget', () => {
  const program = [
    "import respond from './agents/live/digitalmate.mjs';",
    'let count=0;',
    'const reply=await respond({}, {nextCallBudget:()=>900000-++count,read:()=>1,recordCLI:()=>{}});',
    'console.log(JSON.stringify({count,reply}));'
  ].join('\n');
  const packets = Array.from({length:8},(_,i)=>JSON.stringify({calls:[],answer:JSON.stringify(
    i===7 ? {reply:'done'} : {actions:[{op:'read',key:'a'}]}
  )}));
  const run = invoke(['--input-type=module','-e',program],packets.join('\n')+'\n');
  assert.equal(run.status,0,run.stderr);
  const lines = run.stdout.trim().split(/\r?\n/);
  assert.deepEqual(JSON.parse(lines.pop()),{count:8,reply:'done'});
  assert.deepEqual(lines.map(line=>JSON.parse(line.slice(5)).remainingMs),
    Array.from({length:8},(_,i)=>899999-i));
});

test('an interrupted batch retains completed evidence and a finished batch includes failed cases', t => {
  const temp = mkdtempSync(path.join(tmpdir(),'trace-checkpoints-'));
  t.after(()=>rmSync(temp,{recursive:true,force:true}));
  const adapter = path.join(temp,'adapter.mjs');
  const run = (mode) => invoke(['run.mjs','--agent',adapter,'--task','weather','--task','calendar-today',
    '--out',path.join(temp,mode)],'',temp);
  const json = (...names)=>JSON.parse(readFileSync(path.join(temp,...names),'utf8'));
  writeFileSync(adapter,"let n=0; export default function(){if(++n===2)process.exit(23);throw Error('offline');}");
  const interrupted = run('interrupted');
  assert.equal(interrupted.status,23,interrupted.stderr);
  const [{tasks,directory}] = json('interrupted','run-plan.json').agents;
  const first = json('interrupted','checkpoints',directory,tasks[0]+'.json');
  assert.equal(first.error,'offline');
  assert.ok(first.checks.length>0 && first.stages.length>0);
  assert.equal(existsSync(path.join(temp,'interrupted','checkpoints',directory,tasks[1]+'.json')),false);
  assert.equal(existsSync(path.join(temp,'interrupted','results.json')),false);

  writeFileSync(adapter,"export default function(){throw Error('offline');}");
  const finished = run('finished');
  assert.equal(finished.status,1,finished.stderr);
  const [summary] = json('finished','results.json').runs;
  assert.deepEqual(summary.results,tasks.map(id=>json('finished','checkpoints',directory,id+'.json')));
  assert.equal(summary.macro,0);
});
