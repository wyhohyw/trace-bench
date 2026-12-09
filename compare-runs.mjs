import path from 'node:path';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {htmlReport} from './report.mjs';
import {budgets,efficiency} from './metrics.mjs';
import {parseArgs} from 'node:util';
const {positionals:[out,...args], values}=parseArgs({allowPositionals:true,options:{previous:{type:'string'},diagnostic:{type:'string'}}});
if(!out||args.length<2)throw new Error('node compare-runs.mjs NEW_DIR RUN_DIR RUN_DIR [--previous V1_RUN_DIR]');
async function load(dir){return JSON.parse(await readFile(path.join(dir,'results.json'),'utf8'));}

const previous=values.previous?await load(values.previous):null;
const docs=await Promise.all(args.map(load));
if(docs.some(d=>d.version!==2))throw new Error('需要第二版结果');
const labels={'codex.mjs':'Codex CLI · gpt-6.2-astra','claude-code.mjs':'Claude Code · DeepSeek-V4.1-Flash-1017'};
const runs=docs.flatMap(d=>d.runs).map(run=>({...run,agent:labels[run.agent]??run.agent}));
const cases=runs[0].results.map(r=>r.id).sort().join(',');
if(runs.some(run=>run.results.map(r=>r.id).sort().join(',')!==cases))throw new Error('参与者的题集不同');
const report={version:2,started:docs.map(d=>d.started).sort()[0],budgets,runs};
if(previous)report.previous=previous.runs.map(r=>({agent:r.agent,full:r.results.filter(x=>x.success).length+'/'+r.results.length,score:(r.macro*100).toFixed(1)+'%'}));
if(values.diagnostic){
  const extra=await load(values.diagnostic);
  report.diagnostics=extra.runs.map(run=>({...run,agent:(labels[run.agent]??run.agent)+' · 诊断复跑'}));
}
await mkdir(out);
await writeFile(path.join(out,'results.json'),JSON.stringify(report,null,2));
await writeFile(path.join(out,'report.html'),htmlReport(report));
const summary={version:2,started:report.started,budgets,previous:report.previous,runs:runs.map(({agent,macro,results})=>({agent,macro,cases:results.map(r=>({
  id:r.id,level:r.level,passed:r.passed,checks:r.checks.length,success:r.success,error:r.error??null,
  metrics:r.metrics,withinBudget:efficiency(r),failed:r.checks.filter(c=>!c.passed).map(c=>c.id)
}))}))};
if(report.diagnostics)summary.diagnostics=report.diagnostics.map(run=>({agent:run.agent,cases:run.results.map(r=>({id:r.id,passed:r.passed,checks:r.checks.length,error:r.error??null,metrics:r.metrics}))}));
await writeFile(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');