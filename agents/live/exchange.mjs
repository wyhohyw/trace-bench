import {normalizeFileReply} from './file-protocol.mjs';
import {rules} from './tool-rules.mjs';

export async function respondWith(context, tools, request) {
  const exchanges = [];
  while (true) {
    const prompt = rules + '\n' + JSON.stringify({context, exchanges});
    const response = await request(prompt);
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
    decision=normalizeFileReply(context,decision);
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
}
