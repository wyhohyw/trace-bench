import {mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {discover} from './tools/discover-tasks.mjs';
import {runCase} from './engine.mjs';
import {reference, faulty} from './agents/demo.mjs';
import {htmlReport} from './report.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const {values} = parseArgs({options:{
  agent:{type:'string',default:'both'}, task:{type:'string',multiple:true}, out:{type:'string'},
  suite:{type:'string',default:'challenge100'}, list:{type:'boolean'}, help:{type:'boolean'}
}});
// The reader only sees a finished checkpoint. Each run owns a new output directory.
async function writeJSON(file, value) {
  const temp = file + '.tmp';
  await writeFile(temp, JSON.stringify(value, null, 2), 'utf8');
  await rename(temp, file);
}

async function main() {
  if(values.help) {console.log('node run.mjs [--suite challenge100] [--list] [--task ID ...] [--agent both|reference|faulty|./agent.mjs] [--out NEW_DIRECTORY]');return;}
  if(values.suite!=='challenge100')throw Error('未知题集 '+values.suite);
  const tasks = await discover(root);
  if(values.list) {for(const {task} of tasks) console.log(task.id,task.level,task.title);return;}
  const unknown=(values.task??[]).filter(id=>!tasks.some(({task})=>task.id===id));
  if(unknown.length) throw new Error('未知的用例 '+unknown.join(', '));
  const selected = tasks.filter(({task})=>!values.task || values.task.includes(task.id));
  if(!selected.length) throw new Error('未知的用例 '+values.task);
  const demos = {reference,faulty};
  let agents;
  if(values.agent === 'both') agents=Object.entries(demos);
  else if(Object.hasOwn(demos,values.agent)) agents=[[values.agent,demos[values.agent]]];
  else {
    const {default:respond}=await import(pathToFileURL(path.resolve(values.agent)));
    if(typeof respond!=='function') throw new Error('适配器必须默认导出函数');
    agents=[[path.basename(values.agent),respond]];
  }
  const report={version:2,livePolicy:(await import('./agents/live/case-budget.mjs')).livePolicy,suite:values.suite,started:new Date().toISOString(),runs:[]};
  const out = values.out ? path.resolve(values.out) : path.join(root,'runs',report.started.replace(/[:.]/g,'-'));
  await mkdir(path.dirname(out),{recursive:true});
  await mkdir(out);
  const checkpoints = path.join(out,'checkpoints');
  const plan = agents.map(([agent],index) => ({agent, directory:String(index+1), tasks:selected.map(e=>e.task.id)}));
  await writeJSON(path.join(out,'run-plan.json'),{version:report.version,suite:report.suite,started:report.started,agents:plan});
  console.log('Run directory:',out);
  for(const [index,[agent,respond]] of agents.entries()){
    const dir = path.join(checkpoints,plan[index].directory);
    await mkdir(dir,{recursive:true});
    for(const {task,verifier,controls} of selected){
      const runner = Object.hasOwn(demos,agent) && respond===demos[agent] ? controls?.[agent] ?? respond : respond;
      const result = await runCase(task,verifier,runner);
      await writeJSON(path.join(dir,task.id+'.json'),result);
    }
    const results=[];
    for(const id of plan[index].tasks){
      results.push(JSON.parse(await readFile(path.join(dir,id+'.json'),'utf8')));
    }
    const macro=results.reduce((sum,r)=>sum+r.score,0)/results.length;
    report.runs.push({agent,macro,results});
    console.log(agent,results.map(r=>r.id+' '+r.passed+'/'+r.checks.length).join(' | '),'mean '+(100*macro).toFixed(1)+'%');
  }
  await writeFile(path.join(out,'report.html'),htmlReport(report),'utf8');
  const workbooks = selected.filter(e=>e.task.protocol==='file-workbench-v2').map(e=>e.definition);
  (await import('./artifacts/exports.mjs')).exportRun(out,report,workbooks);
  await (await import('./artifacts/files.mjs')).exportFiles(out,report);
  await writeJSON(path.join(out,'results.json'),report);
  console.log(out);
  if(report.runs.some(run=>run.results.some(r=>r.error))) process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});