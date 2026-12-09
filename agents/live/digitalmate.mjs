import {createInterface} from 'node:readline';
import {rules} from './tool-rules.mjs';

// The Python supervisor sends only product replies and usage. The Node runner owns the tool state.
const replies = createInterface({input: process.stdin})[Symbol.asyncIterator]();

export default async function respond(context, tools) {
  const exchanges = [];
  for (let turn = 0; turn < 7; turn++) {
    const prompt = rules + '\n' + JSON.stringify({context, exchanges});
    console.log('TURN ' + JSON.stringify({prompt}));
    const line = await replies.next();
    if (line.done) throw new Error('DigitalMate transport closed');
    const response = JSON.parse(line.value);
    for (const call of response.calls) tools.recordCLI(call);
    if (response.error) throw new Error(response.error);

    let decision;
    try {
      const cleaned = response.answer.trim().replace(/^\x60\x60\x60(?:json)?\s*/i, '').replace(/\s*\x60\x60\x60$/, '');
      decision = JSON.parse(cleaned);
    } catch {
      exchanges.push({error: '期望单个 JSON 对象，请重新输出。'});
      continue;
    }
    const results = [];
    for (const action of decision.actions ?? []) {
      if (action.op === 'read') {
        results.push({key: action.key, value: tools.read(action.key)});
      } else if (action.op === 'search') {
        results.push({query: action.key, hits: tools.search(action.key)});
      } else if (action.op === 'write') {
        tools.write(action.key, action.value);
        results.push({key: action.key, written: true});
      } else {
        throw new Error('Unsupported mock tool action');
      }
    }
    if (Object.hasOwn(decision, 'reply')) return decision.reply;
    exchanges.push({decision, results});
  }
  throw new Error('Too many model turns in one stage');
}
