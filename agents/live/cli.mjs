import {monitor,usage,usageReceipt} from './telemetry.mjs';
import {spawn} from 'node:child_process';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';

import {normalizeFileReply} from './file-protocol.mjs';
import {rules} from './tool-rules.mjs';
import {livePolicy} from './case-budget.mjs';
const cwd = await mkdtemp(path.join(tmpdir(),'trace-cli-work-'));
function invoke(command,args,prompt,env,client,record,remainingMs){
  return new Promise((resolve,reject)=>{
    const child=spawn(command,args,{cwd,env,windowsHide:true,stdio:['pipe','pipe','pipe']});
    const start=performance.now();
    const resource=monitor(child.pid);
    let out='', err='', timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;child.kill();},remainingMs);
    child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
    child.stdout.on('data',s=>{out+=s;});child.stderr.on('data',s=>{err+=s;});
    child.once('error',e=>{clearTimeout(timer);reject(new Error('CLI launch error '+e.code));});
    child.once('close',async code=>{
      clearTimeout(timer);
      const elapsedMs=performance.now()-start;
      const packets=out.trim().split(/\r?\n/).flatMap(line=>{try{return [JSON.parse(line)]}catch{return []}});
      let raw;
      if(client==='codex')raw=packets.findLast(r=>r.type==='turn.completed')?.usage;
      else {try{raw=JSON.parse(out).usage}catch{}}
      record({client,elapsedMs,timedOut,timeoutScope:'case',timeoutSeconds:livePolicy.caseSeconds,remainingMs,exitCode:code,usage:usage(client,raw),usageReceipt:usageReceipt(client,raw),local:await resource});
      if(timedOut)return reject(new Error('Whole-task timeout ('+livePolicy.caseSeconds+' s)'));
      if(code!==0){
        const diagnostics=(out+' '+err).toLowerCase();
        const known=['401','403','429','502','503','certificate','model not found','authentication','not logged in','invalid api key','usage limit','rate limit','stream disconnected','restart','unknown feature','permission denied','unrecognized','network','timeout','unsupported','error'];
        const matches=known.filter(label=>diagnostics.includes(label));
        return reject(new Error('CLI exit '+code+'; diagnostics: '+matches.join(', ')));
      }
      resolve(out);
    });
    child.stdin.on('error',()=>{});child.stdin.end(prompt);
  });
}
const deepseek = 'DeepSeek-V4.1-Flash-1017';
export function makeAgent(client, provider = client==='codex'?'openai':'opencsi'){
  const model = provider==='opencsi'?deepseek:'gpt-6.2-astra';
  const codexConfig = provider==='opencsi' ? [
    'model_provider="opencsi"',
    'model_providers.opencsi.name="OpenCSI"',
    'model_providers.opencsi.base_url='+JSON.stringify(process.env.TRACE_OPENCSI_BASE_URL),
    'model_providers.opencsi.env_key="TRACE_OPENCSI_API_KEY"',
    'model_providers.opencsi.wire_api="responses"'
  ] : ['model_reasoning_effort="low"'];
  return async (context,tools)=>{
    if(provider==='opencsi'&&!process.env.TRACE_OPENCSI_API_KEY)throw new Error('Missing dedicated OpenCSI key in process environment');
    if(provider==='opencsi' && !(client==='codex'?process.env.TRACE_OPENCSI_BASE_URL:process.env.TRACE_ANTHROPIC_BASE_URL))throw Error('Set the model gateway URL for the selected CLI');
    const recordCall = entry => tools.recordCLI({...entry,provider,requestedModel:model});
    const exchanges=[];
    while(true){
      const prompt=rules+'\n'+JSON.stringify({context,exchanges});
      let response;
      if(client==='codex'){
        const out=await invoke('codex',['exec','--ephemeral','--skip-git-repo-check','--ignore-user-config','--disable','shell_tool','--disable','apps','-s','read-only','-m',model,...codexConfig.flatMap(setting=>['-c',setting]),'--json','-'],prompt,process.env,client,recordCall,tools.nextCallBudget());
        const records=out.trim().split(/\r?\n/).flatMap(line=>{try{return [JSON.parse(line)]}catch{return []}});
        response=records.filter(r=>r.type==='item.completed'&&r.item?.type==='agent_message').at(-1)?.item.text;
      } else {
        const exe=process.env.TRACE_CLAUDE_EXE ?? path.join(process.env.APPDATA,'npm','node_modules','@anthropic-ai','claude-code','bin','claude.exe');
        const env={...process.env,CLAUDE_CONFIG_DIR:cwd,CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1',ANTHROPIC_BASE_URL:process.env.TRACE_ANTHROPIC_BASE_URL};
        env.ANTHROPIC_API_KEY = env.TRACE_OPENCSI_API_KEY;
        delete env.TRACE_OPENCSI_API_KEY;
        if(!env.ANTHROPIC_API_KEY) throw new Error('Missing dedicated OpenCSI key in process environment');
        delete env.ANTHROPIC_AUTH_TOKEN;
        const out=await invoke(exe,['-p','--bare','--no-session-persistence','--strict-mcp-config','--setting-sources','','--tools','','--model',model,'--output-format','json'],prompt,env,client,recordCall,tools.nextCallBudget());
        const record=JSON.parse(out);
        if(record.is_error) throw new Error('Claude Code returned '+record.subtype);
        response=record.result;
      }
      if(typeof response!=='string') throw new Error('CLI did not return a final message');
      const cleaned=response.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
      let decision;
      try{decision=JSON.parse(cleaned);}catch{exchanges.push({error:'期望单个 JSON 对象，请重新输出。'});continue;}
      decision=normalizeFileReply(context,decision);
      const results=[];
      for(const action of (decision.actions??[])){
        if(action.op==='search')results.push({query:action.key,hits:tools.search(action.key)});
        else if(action.op==='read') results.push({key:action.key,value:tools.read(action.key)});
        else if(action.op==='write'){tools.write(action.key,action.value);results.push({key:action.key,written:true});}
        else throw new Error('Unsupported mock tool action');
      }
      if(Object.hasOwn(decision,'reply'))return decision.reply;
      exchanges.push({decision,results});
    }
  };
}
