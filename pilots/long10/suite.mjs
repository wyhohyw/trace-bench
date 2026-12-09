import {cells,businessValue} from './fields.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {check} from '../../engine.mjs';
import {render, asset} from './render.mjs';
export const cards=JSON.parse(fs.readFileSync(new URL('./cards.json',import.meta.url)));
const source=JSON.parse(fs.readFileSync(new URL('./sources.json',import.meta.url)));
const norm=x=>typeof x==='string'?x.normalize('NFKC').trim().toLowerCase():x;
function same(value,target){
  if(target===null)return value===null||value==='';
  if(typeof target==='number')return (typeof value==='number'||typeof value==='string'&&/^-?\d+(\.\d+)?$/.test(value.trim()))&&Math.abs(Number(value)-target)<0.00001;
  if(typeof target==='boolean')return (target?[true,'是','true']:[false,'否','false']).includes(norm(value));
  return norm(value)===norm(target);
}
const slots=c=>'交付/'+c.fmt;
function rows(payload,key,columns){
  const v=payload?.[key];
  if(!Array.isArray(v))return null;
  return v.map(r=>cells(r,columns));
}
function docsOf(c){
  return Object.entries(c.phases[0].files).map(([name,text])=>({
    id:createHash('sha256').update(c.id+'/'+name).digest('hex').slice(0,12),title:c.title+' / '+name,
    tags:c.id+' '+c.title+' '+name,text,url:'archive://'+c.id+'/'+name
  }));
}
const docs=cards.flatMap(docsOf);
export function entry(c){
  const slot=slots(c), primary=c.refs.map(k=>source[k].id);
  const task={protocol:process.env.TRACE_LONG10_PROTOCOL==='v1'?undefined:'file-workbench-v2',id:c.id,title:c.title,level:'挑战试题（待校准）',domain:c.domain,family:c.fmt,trace:primary[0],sourceTraces:primary,
    data:{[slot]:null,收件箱:'尚无增补。'},slots:[slot],documents:docs,
    format:'文件工作台。搜索项目编号 '+c.id+' 查看归档，read 打开正文；后续增补在收件箱。write 向 '+slot+' 提交整份文件的数据（覆盖此前版本，可 read 取回）。键为本阶段所需的表名，值为数据行数组，每行按所列列序，或使用列名键值。无需填写表头。空表写 []，空值写 null。工作台由同一份数据导出实际文件。编号使用源记录中的标识，数值以列名单位填写。',
    events:c.phases.map((p,i)=>({message:p.request+'\n交付结构 '+Object.keys(p.want).map(k=>k+'('+c.tables[k].join('，')+')').join('；')+'。',...(i?{patch:{收件箱:p.files}}:{})}))};
  function grade(task,stages){
    const checks=[];
    for(const [i,phase] of c.phases.entries()){
      const s=stages[i],wrote=s?.actions.some(a=>a.action==='write'&&a.key===slot);
      const payload=wrote?s.artifacts[slot]:null;
      const prefix='第'+(i+1)+'轮 ';
      let material=null;
      try{material=render(c,payload)}catch{}
      checks.push(check(prefix+'文件交付','可靠性',wrote&&material?.bytes.length>0,'本轮有实际写入，交付内容可生成目标文件。'));
      for(const [k,expected] of Object.entries(phase.want)){
        const cols=c.tables[k],actual=rows(payload,k,cols);
        const keys=['路径','变更'].includes(k)?2:1;
        const settled=c.id==='road-ledger'&&k==='汇总'&&i===c.phases.length-1;
        const zeros=settled&&actual?actual.filter(r=>r[0]==='未分界'&&same(r[1],0)):[];
        const count=(actual?.length??0)-(zeros.length===1?1:0);
        const eq=(a,b,j)=>same(businessValue(c.id,k,j,a),b);
        const identifies=(a,b)=>b.slice(0,keys).every((v,j)=>eq(a[j],v,j));
        checks.push(check(prefix+k+' 行集合','效果',!!actual&&count===expected.length&&expected.every(t=>actual.filter(r=>identifies(r,t)).length===1),'核对所需实体、不多报、不重复，允许行次序变化。'));
        for(const target of expected){
          const found=actual?.filter(r=>identifies(r,target))??[];
          checks.push(check(prefix+k+' '+target.slice(0,keys).join('/'),'效果',found.length===1&&target.every((v,j)=>eq(found[0][j],v,j)),'按实体核对归档值、单位、版本和交付字段。'));
        }
      }
      if(c.fmt==='mp4')checks.push(check(prefix+'实际交付字节','可靠性',material?.bytes.equals(asset(phase.want.出库[0][1]))&&material.name===phase.want.出库[0][0],'核对收件文件名及素材原始二进制。'));
    }
    return checks;
  }
  const controls={};
  for(const kind of ['reference','faulty'])controls[kind]=(ctx,t)=>{
    const i=ctx.history.length;
    if(i){t.read('收件箱');t.read(slot)}else for(const h of t.search(c.id))t.read(h.id);
    const value=structuredClone(c.phases[i].want);
    if(kind==='faulty'&&i===c.phases.length-1){const table=Object.values(value)[0];if(table.length)table.pop();else table.push(['stale']);}
    t.write(slot,value);return {已交付:true};
  };
  return {task,verifier:{grade,writers:{[slot]:v=>v}},controls};
}
export const entries=()=>cards.map(entry);
