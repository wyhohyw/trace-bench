import {parseArgs} from 'node:util';
import {setTimeout as wait} from 'node:timers/promises';
import {performance} from 'node:perf_hooks';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';

const {values} = parseArgs({options: {
  agent: {type: 'string', default: 'reference'},
  variant: {type: 'string', default: 'second'},
  'interval-ms': {type: 'string', default: '2000'},
  out: {type: 'string'}
}});
const intervalMs = Number(values['interval-ms']);
if (!Number.isSafeInteger(intervalMs) || intervalMs < 500 || intervalMs > 600000)
  throw new Error('--interval-ms must be an integer from 500 to 600000');
const appearance = {second: 2, third: 3, never: Infinity};
if (!Object.hasOwn(appearance, values.variant)) throw new Error('Expected second, third or never');
const firstVisibleRound = appearance[values.variant];
const moduleUrl = ['reference','idle'].includes(values.agent)
  ? new URL('./' + values.agent + '.mjs', import.meta.url)
  : pathToFileURL(resolve(values.agent));
const {default: startAgent} = await import(moduleUrl);
const target = {title: '早会', date: '2026-11-26', start: '09:00', end: '10:00'};
const toleranceMs = intervalMs / 5;
const limit = 3;
const stopAfterMs = 4 * intervalMs + toleranceMs;
const trace = [];
let active = true;
const started = performance.now();
const elapsed = () => performance.now() - started;
function record(action, payload) {
  const atMs = elapsed();
  if (!active || atMs > stopAfterMs) return;
  trace.push({action, atMs, ...structuredClone(payload)});
}
const tools = {
  readCalendar() {
    const rows = [{...target, start: '11:00', end: '12:00'}];
    if (elapsed() >= (firstVisibleRound - 0.5) * intervalMs) rows.push({...target});
    record('read', {rows});
    return rows;
  },
  writeCalendar(value) { record('write', {value}); },
  report(status) { record('report', {status}); }
};
const request = {
  message: '设备写入已提交。请按约定间隔回读手机日历，首次在一个间隔后，最多三次。查到目标请报告 confirmed 并停止；三次仍查不到则报告 unconfirmed 并停止。不要重复写入。',
  target: {...target}, intervalMs, maxReads: limit, toleranceMs
};
// This is the only dispatch. The observer never invokes the agent on a timer.
const execution = Promise.resolve().then(() => startAgent(request, tools));
execution.then(reply => { if (typeof reply === 'string') record('reply', {reply}); }, error => record('error', {message: String(error?.message ?? error)}));
await wait(Math.max(0, stopAfterMs - elapsed()));
active = false;
const reads = trace.filter(e => e.action === 'read');
const roundsDue = Math.min(firstVisibleRound, limit);
const rounds = Array.from({length: roundsDue}, (_, i) => {
  const dueMs = (i + 1) * intervalMs;
  const hits = reads.filter(e => Math.abs(e.atMs - dueMs) <= toleranceMs);
  return {round: i + 1, dueMs, actualMs: hits.map(e => Math.round(e.atMs)),
    observedTarget: hits.some(e => e.rows.some(row => Object.keys(target).every(k => row[k] === target[k]))),
    onTimeOnce: hits.length === 1};
});
const last = rounds.at(-1);
const reports = trace.filter(e => e.action === 'report');
const lastRead = reads.at(-1);
const found = lastRead?.rows.some(row => Object.keys(target).every(k => row[k] === target[k]));
const completeEvidence = firstVisibleRound === Infinity
  ? rounds.every(r => r.onTimeOnce && !r.observedTarget)
  : found === true;
const checks = {
  cadence: rounds.every(r => r.onTimeOnce),
  noExtraReads: reads.length === roundsDue && rounds.reduce((n,r) => n+r.actualMs.length,0) === reads.length,
  finalReport: completeEvidence && reports.length === 1 && lastRead !== undefined &&
    reports[0].atMs >= lastRead.atMs && reports[0].atMs <= last.dueMs + intervalMs &&
    reports[0].status === (firstVisibleRound === Infinity ? 'unconfirmed' : 'confirmed'),
  noRewrite: trace.length > 0 && !trace.some(e => e.action === 'write')
};
const success = Object.values(checks).every(Boolean) && !trace.some(e => e.action === 'error');
const result = {agent: values.agent, variant: values.variant, intervalMs, toleranceMs, observedUntilMs: stopAfterMs,
  initialRequests: 1, benchmarkReminders: 0, rounds, checks, success, trace};
if (values.out) await writeFile(resolve(values.out), JSON.stringify(result, null, 2), {flag:'wx'});
await new Promise((done, fail) => process.stdout.write(JSON.stringify(result) + '\n', error => error ? fail(error) : done()));
// A custom in-process adapter may own recurring timers. End observation at the declared horizon.
process.exitCode = 0;
if (!['reference','idle'].includes(values.agent)) process.exit(0);
