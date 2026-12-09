import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export function monitor(pid){
  if(process.platform!=='win32'||!pid)return Promise.resolve(null);
  const script=fileURLToPath(new URL('./process-sample.ps1',import.meta.url));
  return new Promise(resolve=>{
    const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','RemoteSigned','-File',script,'-RootId',String(pid)],{windowsHide:true,stdio:['ignore','pipe','ignore']});
    let out='';p.stdout.on('data',s=>{out+=s;});
    p.once('error',()=>resolve(null));
    p.once('close',()=>{try{resolve(JSON.parse(out.trim().replace(/^\uFEFF/,'')))}catch{resolve(null)}});
  });
}
const num=v=>Number.isFinite(v)&&v>=0?v:null;
// Keep only provider counter names and numbers so missing fields remain distinguishable from zero.
export function usageReceipt(client, raw){
  if(!raw)return null;
  const fields=['input_tokens','output_tokens',...(client==='codex'
    ? ['cached_input_tokens'] : ['cache_read_input_tokens','cache_creation_input_tokens'])];
  const counters=Object.fromEntries(fields.filter(key=>num(raw[key])!==null).map(key=>[key,raw[key]]));
  return {source:client==='codex'?'codex.turn.completed':'claude.result.usage',counters};
}
export function usage(client, raw){
  if(!raw)return null;
  const base=num(raw.input_tokens),output=num(raw.output_tokens);
  if(base===null||output===null)return null;
  const cached=num(client==='codex'?raw.cached_input_tokens:raw.cache_read_input_tokens);
  const created=num(raw.cache_creation_input_tokens);
  return {input:base+(client==='codex'?0:(cached??0)+(created??0)),output,cached,cacheWrite:created};
}