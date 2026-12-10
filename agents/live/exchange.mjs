import {normalizeFileReply} from './file-protocol.mjs';
import {rules} from './tool-rules.mjs';

export function performActions(actions, tools) {
  return (actions ?? []).map(action => {
    if (action.op === 'read') return {key: action.key, value: tools.read(action.key)};
    if (action.op === 'search') return {query: action.key, hits: tools.search(action.key)};
    if (action.op === 'write') {
      const receipt = tools.write(action.key, action.value);
      return {key: action.key, ...(receipt ?? {written: true})};
    }
    throw new Error('Unsupported mock tool action');
  });
}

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
    const results = performActions(decision.actions, tools);
    if (Object.hasOwn(decision, 'reply')) return decision.reply;
    exchanges.push({decision, results});
  }
}
