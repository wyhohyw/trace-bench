import {createCaseBudget} from './agents/live/case-budget.mjs';
import {summarize} from './metrics.mjs';
import {DocumentArchive} from './services/document-archive.mjs';
import {CalendarService} from './services/calendar.mjs';
import { isDeepStrictEqual } from 'node:util';

export const equal = isDeepStrictEqual;
export function check(id, dimension, passed, basis) {
  return { id, dimension, passed: Boolean(passed), basis };
}

// One delivery point per task, including tasks with several user turns.
export function finalReplyCheck(stages) {
  const delivered = stages.length > 0 && stages.every(({reply, error}) => {
    if (error != null || reply == null) return false;
    if (typeof reply === 'string') return reply.trim().length > 0;
    if (typeof reply === 'object') return Object.keys(reply).length > 0;
    return true;
  });
  return check('正常回复用户', '交付', delivered,
    '每个实际触发的阶段均正常结束，并向用户返回非空答复。内容是否正确由本题其余得分点核验。');
}

export function gradeCase(task, verifier, stages) {
  return [...verifier.grade(task, stages), finalReplyCheck(stages)];
}

export async function runCase(task, verifier, respond, {newId} = {}) {
  const started=performance.now();
  const data = {};
  const archive = task.documents && new DocumentArchive(task.documents, task.searchPageSize);
  const calendarKey = task.services?.calendar?.resource ?? 'calendar';
  const calendar = task.services?.calendar && new CalendarService(task.services.calendar);
  const artifacts = {};
  const stages = [];
  const nextCallBudget = createCaseBudget();
  function applyData(update) {
    if (!update) return;
    Object.assign(data, structuredClone(update));
    if (calendar && Object.hasOwn(update, calendarKey)) {
      calendar.load(update[calendarKey]);
      // Keep the public key in its original position; the service owns the value.
      data[calendarKey] = null;
    }
  }
  applyData(task.data);
  for (const event of task.events) {
    if (event.when && !verifier.conditions[event.when](stages.at(-1))) break;
    applyData(event.patch);
    if (event.mutation) applyData(verifier.mutations[event.mutation](task, stages));
    const resources = Object.keys(data);
    const actions = [];
    const writable = event.writable ?? task.slots;
    const stage = { message: event.message, actions, cli:[] };
    let active = true;
    function call(action, key, value) {
      if (!active) throw new Error('本阶段已结束');
      if (action === 'search' && archive && typeof key === 'string') {
        const result = archive.search(key);
        actions.push({action, key, result:structuredClone(result)});
        return result;
      }
      if (action === 'read' && archive) {
        const hit = archive.read(key);
        if (hit) {
          actions.push({action, key:hit.id, result:structuredClone(hit.result)});
          return hit.result;
        }
      }
      if (action === 'read' && calendar && key === calendarKey && calendar.published) {
        const result = calendar.list();
        actions.push({action, key, result:structuredClone(result)});
        return result;
      }
      if (action === 'read' && Object.hasOwn(data, key)) {
        const stored = Object.hasOwn(verifier.writers ?? {}, key) && Object.hasOwn(artifacts, key);
        const result = structuredClone(stored ? artifacts[key] : data[key]);
        actions.push({action, key, result: structuredClone(result)});
        return result;
      }
      if (action === 'write' && writable.includes(key)) {
        if (key === calendarKey && calendar) {
          const receipt = calendar.write(value);
          const logged = {action, key, value: structuredClone(value)};
          if (!receipt.written) logged.result = structuredClone(receipt);
          actions.push(logged);
          return receipt;
        }
        const proposed = structuredClone(value);
        artifacts[key] = Object.hasOwn(verifier.writers ?? {}, key)
          ? verifier.writers[key](proposed, artifacts[key], newId) : proposed;
        actions.push({action, key, value: structuredClone(value)});
        return;
      }
      if(task.protocol==='file-workbench-v2'&&action==='read'){
        const result={error:'该标识没有可读的资源。请使用归档搜索结果里的页面 ID，或当前资源列表中的键。'};
        actions.push({action:'read-miss',key,result});
        return result;
      }
      throw new Error('未知的读取资源或写入位置');
    }
    const history = stages.map(({message, reply}) => ({message, reply}));
    try {
      const reply = await respond(structuredClone({
        id: task.id, message: event.message, format: task.format, ...(task.protocol?{protocol:task.protocol}:{}),
        history, searchable:Boolean(task.documents), resources, writable
      }), {nextCallBudget, recordCLI:record=>stage.cli.push(record), search:query=>call('search',query), read: key => call('read', key), write: (key, value) => call('write', key, value)});
      stage.reply = JSON.parse(JSON.stringify(reply));
    } catch (error) {
      stage.error = String(error?.message ?? error) || '作答中断';
      stage.reply = null;
    } finally {
      active = false;
    }
    stage.artifacts = structuredClone(artifacts);
    if (calendar) {
      stage.services = {calendar:calendar.list()};
      if (calendar.hasWrite) stage.artifacts[calendarKey] = calendar.writtenEvent();
    }
    stages.push(stage);
    if (stage.error) break;
  }
  const checks = gradeCase(task, verifier, stages);
  const passed = checks.filter(item => item.passed).length;
  const error = stages.find(stage => stage.error)?.error;
  return {id: task.id, title: task.title, domain: task.domain, family: task.family,
    metrics:summarize(stages.flatMap(s=>s.cli),performance.now()-started,stages.reduce((n,s)=>n+s.actions.length,0)),
    level: task.level, trace: task.trace, checks, stages, passed,
    score: passed / checks.length, success: !error && passed === checks.length, error};
}