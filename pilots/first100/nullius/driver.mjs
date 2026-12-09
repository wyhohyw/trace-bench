import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {discover} from '../../../tools/discover-tasks.mjs';
import {firstHundred} from '../suite.mjs';
import {runCase} from '../../../engine.mjs';
import {reference} from '../../../agents/demo.mjs';
import {respondWith} from '../../../agents/live/exchange.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const mainTasks = await discover(root);
const entries = process.argv[2] === 'challenge100' ? await (await import('../../challenge100/suite.mjs')).challengeHundred(mainTasks) : process.argv[2] === 'long10' ? (await import('../../long10/suite.mjs')).entries() : process.argv[2] === 'hard60'
  ? await (await import('../../hard60/suite.mjs')).hardHundred(mainTasks)
  : await firstHundred(mainTasks);
const byId = new Map(entries.map(e => [e.task.id, e]));
// Rebuild private fixture state from ACP replies. The agent only receives the next public prompt.
const idsByTrial = new Map();
// A generated service receipt must remain identical when the same ACP transcript is replayed.
function runtime(req) {
  const key = JSON.stringify([req.dir, req.unit]);
  if (!idsByTrial.has(key)) idsByTrial.set(key, []);
  const ids = idsByTrial.get(key);
  let index = 0;
  return {newId() {
    if (index === ids.length) ids.push(randomUUID());
    return ids[index++];
  }};
}
async function replay(entry, answers, final, services) {
  let position = 0;
  let next;
  const waiting = new Promise(resolve => { next = resolve; });
  const respond = (context, tools) => respondWith(context, tools, async prompt => {
    if (position < answers.length) return {answer: answers[position++], calls: []};
    if (final) throw new Error('会话结束，未收到所需答复');
    next({message: prompt});
    return new Promise(() => {});
  });
  const graded = runCase(entry.task, entry.verifier, respond, services)
    .then(result => ({done: true, result}));
  return Promise.race([waiting, graded]);
}
async function handle(req) {
  if (req.op === 'units') return {units: [...byId.keys()]};
  const e = byId.get(req.unit);
  if (!e) throw Error('Unknown unit');
  if (req.op === 'oracle') {
    const r = await runCase(e.task, e.verifier, e.controls?.reference ?? reference, runtime(req));
    if (!r.success) throw Error('Native reference failed ' + e.task.id);
    const decisions = r.stages.map(s => JSON.stringify({actions:s.actions.map(a => ({
      op:a.action, key:a.key, ...(a.action==='write' ? {value:a.value} : {})
    })), reply:s.reply}));
    return {answer:JSON.stringify(decisions)};
  }
  const answers = (req.transcript ?? []).filter(t => t.role === 'agent').map(t => t.text);
  if (req.op === 'score' && !(req.transcript ?? []).length && req.answer) {
    const decisions = JSON.parse(req.answer);
    if (!Array.isArray(decisions) || !decisions.every(x=>typeof x==='string')) throw Error('Malformed control transcript');
    answers.push(...decisions);
  }
  const result = await replay(e, answers, req.op === 'score', runtime(req));
  if (req.op === 'setup') return {prompt: result.message};
  if (req.op === 'turn') return result.done ? {done:true} : {message:result.message};
  if (req.op !== 'score') throw Error('Unknown driver op '+req.op);
  const r=result.result;
  return {reward:r.score, passed:r.success, detail:{checks:r.checks,stages:r.stages.map(({message,actions,reply,error})=>({message,actions,reply,error})),taskError:r.error??null}};
}
for await (const line of createInterface({input:process.stdin})) {
  try { console.log(JSON.stringify(await handle(JSON.parse(line)))); }
  catch (error) { console.log(JSON.stringify({error:String(error.message??error)})); }
}
