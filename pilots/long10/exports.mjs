import fs from 'node:fs';
import path from 'node:path';
import {cards} from './suite.mjs';
import {render} from './render.mjs';
export function exportStages(c,stages,where){
  const files=[];
  for(const [i,s] of stages.entries()){
    const write=s.actions?.findLast(a=>a.action==='write'&&a.key==='交付/'+c.fmt);
    if(!write)continue;
    let artifact;
    try{artifact=render(c,write.value);}catch{continue;}
    const folder=path.join(where,'files','stage-'+(i+1));
    fs.mkdirSync(folder,{recursive:true});
    const file=path.join(folder,artifact.name);
    fs.writeFileSync(file,artifact.bytes);
    files.push({stage:i+1,file});
  }
  return files;
}
export function exportRun(out,report){
  for(const [i,run] of report.runs.entries())for(const r of run.results){
    const card=cards.find(c=>c.id===r.id);
    if (card) exportStages(card,r.stages,path.join(out,'deliveries',String(i+1),r.id));
  }
}
