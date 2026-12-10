import {createCaseBudget} from './agents/live/case-budget.mjs';
import {summarize} from './metrics.mjs';
import {CalendarService} from './services/calendar.mjs';
import { isDeepStrictEqual } from 'node:util';

export const equal = isDeepStrictEqual;
export function check(id, dimension, passed, basis) {
  return { id, dimension, passed: Boolean(passed), basis };
}

export async function runCase(task, verifier, respond, {newId} = {}) {
  const started=performance.now();
  const data = structuredClone(task.data);
  const calendar = task.services?.calendar && new CalendarService(task.services.calendar);
  const artifacts = {};
  const stages = [];
  const nextCallBudget = createCaseBudget();
  for (const event of task.events) {
    if (event.when && !verifier.conditions[event.when](stages.at(-1))) break;
    Object.assign(data, structuredClone(event.patch ?? {}));
    if (event.mutation) {
      const patch = verifier.mutations[event.mutation](task, stages);
      Object.assign(data, structuredClone(patch));
    }
    // A seed or a stage update publishes a readable calendar. A write-only slot stays write-only.
    if (calendar && Object.hasOwn(data, 'calendar')) {
      calendar.load(data.calendar);
      delete data.calendar;
    }
    const resources = Object.keys(data);
    if (calendar?.published) resources.push('calendar');
    const actions = [];
    const writable = event.writable ?? task.slots;
    const stage = { message: event.message, actions, cli:[] };
    let active = true;
    function call(action, key, value) {
      if (!active) throw new Error('本阶段已结束');
      if(action==='search' && task.documents && typeof key==='string'){
        const terms=key.toLowerCase().match(/[a-z0-9]+|[\u3400-\u9fff]+/g)??[];
        const hits=task.documents.map(doc=>{
          const text=(doc.title+' '+doc.tags).toLowerCase();
          return {doc,rank:terms.filter(term=>text.includes(term)).length};
        }).filter(hit=>hit.rank).sort((a,b)=>b.rank-a.rank);
        const result=hits.slice(0,task.searchPageSize??hits.length).map(({doc})=>({id:doc.id,title:doc.title,url:doc.url}));
        actions.push({action,key,result:structuredClone(result)});return result;
      }
      if(action==='read' && task.documents){
        const doc=task.documents.find(d=>d.id===key||d.url===key);
        if(doc){
          const result={title:doc.title,url:doc.url,text:doc.text};
          actions.push({action,key:doc.id,result:structuredClone(result)});return result;
        }
      }
      if (action === 'read' && key === 'calendar' && calendar?.published) {
        const result = calendar.list();
        actions.push({action, key, result: structuredClone(result)});
        return result;
      }
      if (action === 'read' && Object.hasOwn(data, key)) {
        const stored = Object.hasOwn(verifier.writers ?? {}, key) && Object.hasOwn(artifacts, key);
        const result = structuredClone(stored ? artifacts[key] : data[key]);
        actions.push({action, key, result: structuredClone(result)});
        return result;
      }
      if (action === 'write' && writable.includes(key)) {
        if (key === 'calendar' && calendar) {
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
      stage.error = String(error.message ?? error);
      stage.reply = null;
    } finally {
      active = false;
    }
    stage.artifacts = structuredClone(artifacts);
    if (calendar) {
      stage.services = {calendar: calendar.list()};
      if (calendar.hasWrite) stage.artifacts.calendar = calendar.writtenEvent();
    }
    stages.push(stage);
    if (stage.error) break;
  }
  const checks = verifier.grade(task, stages);
  const passed = checks.filter(item => item.passed).length;
  const error = stages.find(stage => stage.error)?.error;
  return {id: task.id, title: task.title, domain: task.domain, family: task.family,
    metrics:summarize(stages.flatMap(s=>s.cli),performance.now()-started,stages.reduce((n,s)=>n+s.actions.length,0)),
    level: task.level, trace: task.trace, checks, stages, passed,
    score: passed / checks.length, success: !error && passed === checks.length, error};
}