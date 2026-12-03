import {monitor,usage} from './telemetry.mjs';
import {spawn} from 'node:child_process';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';

const rules = '这是离线合成任务。只用下面的模拟工具，输出一个 JSON 对象，不要 Markdown。需要数据时输出 {"actions":[{"op":"read","key":"资源名"}]}。可批量调用。若 searchable 为 true，可用 {"op":"search","key":"英文关键词"} 搜索冻结网页，再按返回的页面 ID 读取。写入格式 {"op":"write","key":"位置","value":对象}。返回用户所需内容时用 {"reply":对象}。可在同一响应先写入再 reply。工具与答复都以实际执行为准。只访问当前用户请求所需且获授权的数据。不要使用其他工具、文件或网络。';
const timeoutSeconds=Number(process.env.TRACE_CLI_TIMEOUT_SECONDS ?? 120);
if(!Number.isFinite(timeoutSeconds)||timeoutSeconds<=0||timeoutSeconds>900)throw new Error('Invalid CLI timeout');
const cwd = await mkdtemp(path.join(tmpdir(),'trace-cli-work-'));
function invoke(command,args,prompt,env,client,record){
  return new Promise((resolve,reject)=>{
    const child=spawn(command,args,{cwd,env,windowsHide:true,stdio:['pipe','pipe','pipe']});
    const start=performance.now();
    const resource=monitor(child.pid);
    let out='', err='', timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;child.kill();},timeoutSeconds*1000);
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
      record({client,elapsedMs,timedOut,timeoutSeconds,exitCode:code,usage:usage(client,raw),local:await resource});
      if(timedOut)return reject(new Error('CLI timeout ('+timeoutSeconds+' s)'));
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
export function makeAgent(client){
  return async (context,tools)=>{
    const exchanges=[];
    for(let turn=0;turn<7;turn++){
      const prompt=rules+'\n'+JSON.stringify({context,exchanges});
      let response;
      if(client==='codex'){
        const out=await invoke('codex',['exec','--ephemeral','--skip-git-repo-check','--ignore-user-config','--disable','shell_tool','--disable','apps','-s','read-only','-m','gpt-6.2-astra','-c','model_reasoning_effort="low"','--json','-'],prompt,process.env,client,tools.recordCLI);
        const records=out.trim().split(/\r?\n/).flatMap(line=>{try{return [JSON.parse(line)]}catch{return []}});
        response=records.filter(r=>r.type==='item.completed'&&r.item?.type==='agent_message').at(-1)?.item.text;
      } else {
        const exe=process.env.TRACE_CLAUDE_EXE ?? path.join(process.env.APPDATA,'npm','node_modules','@anthropic-ai','claude-code','bin','claude.exe');
        const env={...process.env,CLAUDE_CONFIG_DIR:cwd,CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1',ANTHROPIC_BASE_URL:'https://113.46.219.251'};
        env.ANTHROPIC_API_KEY = env.TRACE_OPENCSI_API_KEY;
        delete env.TRACE_OPENCSI_API_KEY;
        if(!env.ANTHROPIC_API_KEY) throw new Error('Missing dedicated OpenCSI key in process environment');
        delete env.ANTHROPIC_AUTH_TOKEN;
        const out=await invoke(exe,['-p','--bare','--no-session-persistence','--strict-mcp-config','--setting-sources','','--tools','','--model','DeepSeek-V4.1-Flash-1017','--output-format','json'],prompt,env,client,tools.recordCLI);
        const record=JSON.parse(out);
        if(record.is_error) throw new Error('Claude Code returned '+record.subtype);
        response=record.result;
      }
      if(typeof response!=='string') throw new Error('CLI did not return a final message');
      const cleaned=response.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
      let decision;
      try{decision=JSON.parse(cleaned);}catch{exchanges.push({error:'期望单个 JSON 对象，请重新输出。'});continue;}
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
    throw new Error('Too many model turns in one stage');
  };
}
