import {mkdir, writeFile} from 'node:fs/promises';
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
  suite:{type:'string',default:'main'}, list:{type:'boolean'}, help:{type:'boolean'}
}});
async function main() {
  if(values.help) {console.log('node run.mjs [--suite main|first100|hard60|long10|challenge100] [--list] [--task ID ...] [--agent both|reference|faulty|./agent.mjs] [--out NEW_DIRECTORY]');return;}
  if(!['main','first100','hard60','long10','challenge100'].includes(values.suite))throw Error('未知题集 '+values.suite);
  const mainTasks = await discover(root);
  const tasks = values.suite==='challenge100' ? await (await import('./pilots/challenge100/suite.mjs')).challengeHundred(mainTasks) : values.suite==='long10' ? (await import('./pilots/long10/suite.mjs')).entries() : values.suite==='hard60' ? await (await import('./pilots/hard60/suite.mjs')).hardHundred(mainTasks) : values.suite==='first100' ? await (await import('./pilots/first100/suite.mjs')).firstHundred(mainTasks) : mainTasks;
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
  for(const [agent,respond] of agents){
    const results=[];
    for(const {task,verifier,controls} of selected){
      const runner = Object.hasOwn(demos,agent) && respond===demos[agent] ? controls?.[agent] ?? respond : respond;
      results.push(await runCase(task,verifier,runner));
    }
    const macro=results.reduce((sum,r)=>sum+r.score,0)/results.length;
    report.runs.push({agent,macro,results});
    console.log(agent,results.map(r=>r.id+' '+r.passed+'/'+r.checks.length).join(' | '),'mean '+(100*macro).toFixed(1)+'%');
  }
  const out = values.out ? path.resolve(values.out) : path.join(root,'runs',report.started.replace(/[:.]/g,'-'));
  await mkdir(path.dirname(out),{recursive:true});
  await mkdir(out); // Each run owns a new evidence directory.
  await writeFile(path.join(out,'results.json'),JSON.stringify(report,null,2),'utf8');
  await writeFile(path.join(out,'report.html'),htmlReport(report),'utf8');
  if(['long10','challenge100'].includes(values.suite))(await import('./pilots/long10/exports.mjs')).exportRun(out,report);
  if(['first100','hard60','challenge100'].includes(values.suite))await (await import('./pilots/first100/files.mjs')).exportFiles(out,report);
  console.log(out);
  if(report.runs.some(run=>run.results.some(r=>r.error))) process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});