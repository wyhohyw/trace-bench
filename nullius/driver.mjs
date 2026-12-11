import {createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {discover} from '../tools/discover-tasks.mjs';
import {runCase} from '../engine.mjs';
import {reference} from '../agents/demo.mjs';
import {respondWith} from '../agents/live/exchange.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entries = await discover(root);
const byId = new Map(entries.map(e => [e.task.id, e]));
// Rebuild private fixture state from ACP replies. The agent only receives the next public prompt.
// Use the same UUID-shaped receipt when setup, turn and score use different processes.
function runtime(req) {
  let index = 0;
  return {newId() {
    const key = JSON.stringify(['trace-bench.receipt.v1', req.dir, req.unit, index++]);
    const bytes = createHash('sha256').update(key).digest().subarray(0, 16);
    bytes[6] = (bytes[6] & 0x0f) | 0x80;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = bytes.toString('hex');
    return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
  }};
}
async function replay(entry, answers, final, services, observePrompt) {
  let position = 0;
  let next;
  const waiting = new Promise(resolve => { next = resolve; });
  const respond = (context, tools) => respondWith(context, tools, async prompt => {
    observePrompt?.(position, prompt);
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
  if (req.op === 'score_retained') {
    const {turns} = req;
    let matched = 0;
    const answers = turns.map(turn => turn.answer);
    const observe = (position, prompt) => {
      if (!position) return;
      if (prompt !== turns[position - 1].nextPrompt) throw Error('Replay prompt mismatch');
      matched = position;
    };
    let scored = await replay(e, answers, true, runtime(req), observe);
    if (matched === turns.length) return {score: scored.result.score, turns: matched};
    if (!matched) throw Error('No recorded turn could be verified');
    // Discard effects from the first unverified answer and everything after it.
    scored = await replay(e, answers.slice(0, matched), true, runtime(req));
    return {score: scored.result.score, turns: matched, warning: 'Remaining turns could not be verified'};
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
  const stages = r.stages.map(({message, actions, reply, error, services}) => ({
    message, actions, reply, error, ...(services && {services})
  }));
  return {reward:r.score, passed:r.success, detail:{checks:r.checks, stages, taskError:r.error??null}};
}
for await (const line of createInterface({input:process.stdin})) {
  try { console.log(JSON.stringify(await handle(JSON.parse(line)))); }
  catch (error) { console.log(JSON.stringify({error:String(error.message??error)})); }
}
