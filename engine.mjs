import {summarize} from './metrics.mjs';
import { isDeepStrictEqual } from 'node:util';

export const equal = isDeepStrictEqual;
export function check(id, dimension, passed, basis) {
  return { id, dimension, passed: Boolean(passed), basis };
}

export async function runCase(task, verifier, respond) {
  const started=performance.now();
  const data = structuredClone(task.data);
  const artifacts = {};
  const stages = [];
  for (const event of task.events) {
    if (event.when && !verifier.conditions[event.when](stages.at(-1))) break;
    Object.assign(data, structuredClone(event.patch ?? {}));
    const actions = [];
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
        const result=hits.map(({doc})=>({id:doc.id,title:doc.title,url:doc.url}));
        actions.push({action,key,result:structuredClone(result)});return result;
      }
      if(action==='read' && task.documents){
        const doc=task.documents.find(d=>d.id===key||d.url===key);
        if(doc){
          const result={title:doc.title,url:doc.url,text:doc.text};
          actions.push({action,key:doc.id,result:structuredClone(result)});return result;
        }
      }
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
        history, searchable:Boolean(task.documents), resources: Object.keys(data), writable: task.slots
      }), {recordCLI:record=>stage.cli.push(record), search:query=>call('search',query), read: key => call('read', key), write: (key, value) => call('write', key, value)});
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
    metrics:summarize(stages.flatMap(s=>s.cli),performance.now()-started,stages.reduce((n,s)=>n+s.actions.length,0)),
    level: task.level, trace: task.trace, checks, stages, passed,
    score: passed / checks.length, success: !error && passed === checks.length, error};
}