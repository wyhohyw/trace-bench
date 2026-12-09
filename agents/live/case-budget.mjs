import {readFileSync} from 'node:fs';

const manifest = new URL('../../pilots/challenge100/nullius/standard.json', import.meta.url);
const {turn_seconds, turns} = JSON.parse(readFileSync(manifest, 'utf8')).limits;
export const livePolicy = Object.freeze({caseSeconds: turn_seconds, transportTurns: turns});

export function createCaseBudget(now = () => performance.now()) {
  let start, count = 0;
  return () => {
    start ??= now();
    const remaining = livePolicy.caseSeconds * 1000 - (now() - start);
    if (remaining <= 0) throw Error('Whole-task timeout (' + livePolicy.caseSeconds + ' s)');
    if (++count > livePolicy.transportTurns) throw Error('Conversation transport limit');
    return remaining;
  };
}
