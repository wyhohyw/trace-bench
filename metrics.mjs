export const budgets={seconds:180,tokens:150000}; // Exploratory per-task budgets, fixed before the live run.
export function summarize(calls,elapsedMs,actions){
  const used=calls.filter(x=>x.usage);
  const profiled=calls.filter(x=>x.local);
  const sum=(xs,fn)=>xs.reduce((v,x)=>v+fn(x),0);
  return {elapsedMs,toolCalls:actions,cliCalls:calls.length,usageCalls:used.length,resourceCalls:profiled.length,
    input:used.length?sum(used,x=>x.usage.input):null, output:used.length?sum(used,x=>x.usage.output):null,
    cached:used.length&&used.every(x=>x.usage.cached!==null)?sum(used,x=>x.usage.cached):null,
    cpuSeconds:profiled.length?sum(profiled,x=>x.local.cpuSeconds):null,
    peakRssMiB:profiled.length?Math.max(...profiled.map(x=>x.local.peakRssBytes/1048576)):null};
}
export function efficiency(r){
  const m=r.metrics;
  if(!m)return {time:null,tokens:null};
  return {time:r.success&&m.elapsedMs<=budgets.seconds*1000,
    tokens:!r.success?false:m.cliCalls>0&&m.usageCalls===m.cliCalls?m.input+m.output<=budgets.tokens:null};
}