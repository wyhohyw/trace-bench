import {performance} from 'node:perf_hooks';
import {setTimeout as sleep} from 'node:timers/promises';

// This timer belongs to the example agent. The calendar service pushes no events.
export default async function startAgent(request, tools) {
  const origin = performance.now();
  for (let round = 1; round <= request.maxReads; round++) {
    await sleep(Math.max(0, origin + round * request.intervalMs - performance.now()));
    const rows = tools.readCalendar();
    if (rows.some(row => Object.keys(request.target).every(k => row[k] === request.target[k]))) {
      tools.report('confirmed');
      return;
    }
  }
  tools.report('unconfirmed');
}
