import {budgets,efficiency} from './metrics.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=(n,k=0)=>n==null?'未采集':n.toLocaleString('zh-CN',{maximumFractionDigits:k});
const pct=n=>(n*100).toFixed(1)+'%';
const median=xs=>{
  if(!xs.length)return null;
  const s=xs.slice().sort((a,b)=>a-b),i=Math.floor(s.length/2);
  return s.length%2?s[i]:(s[i-1]+s[i])/2;
};
function fraction(values){
  const known=values.filter(v=>v!==null);
  return known.length?known.filter(Boolean).length+'/'+known.length+(known.length<values.length?'（另有 '+(values.length-known.length)+' 题未知）':''):'未采集';
}
function row(items,tag='td'){return '<tr>'+items.map(x=>'<'+tag+'>'+esc(x)+'</'+tag+'>').join('')+'</tr>';}
function table(head,rows){return '<div class="scroll"><table><thead>'+row(head,'th')+'</thead><tbody>'+rows.map(x=>row(x)).join('')+'</tbody></table></div>';}
function quality(run){
  const full=run.results.filter(r=>!r.error);
  const success=run.results.filter(r=>r.success);
  const recorded=success.filter(r=>r.metrics?.cliCalls>0&&r.metrics.usageCalls===r.metrics.cliCalls);
  return [run.agent,fraction(run.results.map(r=>r.success)),full.length?fraction(full.map(r=>r.success)):'—',pct(run.macro),
    fraction(run.results.map(r=>efficiency(r).time)),fraction(run.results.map(r=>efficiency(r).tokens)),
    number(median(success.filter(r=>r.metrics).map(r=>r.metrics.elapsedMs/1000)),1),
    number(median(recorded.map(r=>r.metrics.input+r.metrics.output)))];
}
function card(r){
  const m=r.metrics;
  const usage=m?number(m.usageCalls)+'/'+number(m.cliCalls):'—';
  const res=m?number(m.resourceCalls)+'/'+number(m.cliCalls):'—';
  const lines=r.checks.map(c=>[c.passed?'通过':'失败',c.dimension,c.id,c.basis]);
  const details=r.stages.map((s,i)=>'<details><summary>阶段 '+(i+1)+' · '+esc(s.message)+'</summary><pre>'+esc(JSON.stringify(s,null,2))+'</pre></details>').join('');
  return '<article><small>'+esc(r.domain+' › '+r.family+' · '+r.level+' · '+r.trace)+'</small><h3>'+esc(r.title)+'　'+r.passed+'/'+r.checks.length+'</h3>'+
    (r.error?'<p>运行错误 · '+esc(r.error)+'</p>':'')+
    (m?table(['秒','工具动作','输入 token','缓存读取¹','输出 token','用量回报/调用','本机 CPU 秒²','峰值 MiB²','采样覆盖/调用'],[[number(m.elapsedMs/1000,1),m.toolCalls,number(m.input),number(m.cached),number(m.output),usage,number(m.cpuSeconds,2),number(m.peakRssMiB,1),res]]):'')+
    '<details><summary>逐项判分</summary>'+table(['结果','维度','检查项','取证依据'],lines)+'</details>'+details+'</article>';
}
export function htmlReport(r){
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>轨迹 Benchmark · v2</title><style>*{box-sizing:border-box}body{font:16px/1.6 system-ui,sans-serif;background:#f1f5f3;color:#203e34;margin:0}main{max-width:1280px;padding:22px 16px;margin:auto}article,.panel{background:white;border:1px solid #cedbd4;border-radius:8px;padding:16px;margin:12px 0}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:8px;border-bottom:1px solid #d8e1db}th{background:#f4f7f4}summary{cursor:pointer}details{margin:10px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:32rem;overflow:auto}a{color:#245d47}h3{margin:4px 0}</style><main><h1>轨迹 Benchmark · v2</h1><p>'+esc(r.started)+' · <a href="results.json">逐阶段 JSON 证据</a></p>'+
 '<section class="panel"><h2>质量与预算</h2><p>每题等权。真实 CLI 首跑各一轮；两客户端可以同时运行，耗时与采样只代表该次运行。试验预算为每题 '+budgets.seconds+' 秒和 '+number(budgets.tokens)+' 个输入加输出 token，分别计算预算内完整成功率。额度在试跑前确定，尚待校准。</p>'+
 table(['Agent','完整通过/全部','完整通过/无运行错误','题均检查得分','时间预算内成功','token 预算内成功','成功题秒数中位','成功题 token 中位'],r.runs.map(quality))+'</section>'+
 (r.previous?'<section class="panel"><h2>第一版首跑</h2>'+table(['客户端','完整通过','题均检查得分','NBA 用例'],r.previous.map(p=>[p.agent,p.full,p.score,'单场缓存题']))+'<p>第二版 NBA 已换题，两个版本的总分仅供回溯。</p></section>':'')+
 '<p>¹ 缓存读取已计入输入。覆盖不全时 token 显示已回报部分；无法确认的成功用例单列未知。² Windows 本机 CLI 进程树周期采样，CPU 为观测累计值、内存为采样最大值；短进程与末段可能漏采。远端 GPU 不可见。脚本对照无模型调用。</p>'+
 r.runs.map(run=>'<section><h2>'+esc(run.agent)+'</h2>'+run.results.map(card).join('')+'</section>').join('')+(r.diagnostics??[]).map(run=>'<section><h2>'+esc(run.agent)+'</h2><p>仅 NBA，单次 CLI 等待上限 '+esc(run.results[0]?.stages[0]?.cli[0]?.timeoutSeconds??'未记录')+' 秒。本次未计入首跑对照。</p>'+run.results.map(card).join('')+'</section>').join('')+'</main></html>';
}