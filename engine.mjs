import { isDeepStrictEqual } from 'node:util';

export const equal = isDeepStrictEqual;
export function check(id, dimension, passed, basis) {
  return { id, dimension, passed: Boolean(passed), basis };
}

export async function runCase(task, verifier, respond) {
  const data = structuredClone(task.data);
  const artifacts = {};
  const stages = [];
  for (const event of task.events) {
    if (event.when && !verifier.conditions[event.when](stages.at(-1))) break;
    Object.assign(data, structuredClone(event.patch ?? {}));
    const actions = [];
    const stage = { message: event.message, actions };
    let active = true;
    function call(action, key, value) {
      if (!active) throw new Error('本阶段已结束');
      if (action === 'read' && Object.hasOwn(data, key)) {
        const result = structuredClone(data[key]);
        actions.push({action, key, result: structuredClone(result)});
        return result;
      }
      if (action === 'write' && task.slots.includes(key)) {
        artifacts[key] = structuredClone(value);
        actions.push({action, key, value: structuredClone(value)});
        return;
      }
      throw new Error('未知的读取资源或写入位置');
    }
    const history = stages.map(({message, reply}) => ({message, reply}));
    try {
      const reply = await respond(structuredClone({
        id: task.id, message: event.message, format: task.format,
        history, resources: Object.keys(data), writable: task.slots
      }), {read: key => call('read', key), write: (key, value) => call('write', key, value)});
      stage.reply = JSON.parse(JSON.stringify(reply));
    } catch (error) {
      stage.error = String(error.message ?? error);
      stage.reply = null;
    } finally {
      active = false;
    }
    stage.artifacts = structuredClone(artifacts);
    stages.push(stage);
    if (stage.error) break;
  }
  const checks = verifier.grade(task, stages);
  const passed = checks.filter(item => item.passed).length;
  const error = stages.find(stage => stage.error)?.error;
  return {id: task.id, title: task.title, domain: task.domain, family: task.family,
    level: task.level, trace: task.trace, checks, stages, passed,
    score: passed / checks.length, success: !error && passed === checks.length, error};
}