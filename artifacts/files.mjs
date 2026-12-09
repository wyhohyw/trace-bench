import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {deflateRawSync} from 'node:zlib';
const xml=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const table=Array.from({length:256},(_,i)=>{let c=i;for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0);return c>>>0;});
export function zip(parts){
  const local=[],central=[];let offset=0;
  for(const [part,xmlText] of Object.entries(parts)){
    const name=Buffer.from(part),raw=Buffer.from(xmlText),data=deflateRawSync(raw);
    let crc=0xffffffff;for(const byte of raw)crc=(crc>>>8)^table[(crc^byte)&255];crc=(crc^0xffffffff)>>>0;
    const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt16LE(33,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(data.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(name.length,26);
    const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);h.copy(c,6,4,30);c.writeUInt32LE(offset,42);central.push(c,name);
    local.push(h,name,data);offset+=h.length+name.length+data.length;
  }
  const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(central.length/2,8);end.writeUInt16LE(central.length/2,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,directory,end]);
}
const ns='http://schemas.openxmlformats.org/';
let template;
async function slides(rows){
  template??=JSON.parse(await readFile(new URL('./slide-template.json',import.meta.url),'utf8'));
  const parts={...template},slide=parts['ppt/slides/slide1.xml'],rel=parts['ppt/slides/_rels/slide1.xml.rels'];
  const ids=[],links=[],types=[];
  rows.forEach((row,i)=>{
    const n=i+1;
    parts['ppt/slides/slide'+n+'.xml']=slide.replace(/TITLE_TOKEN|BODY_TOKEN|TIME_TOKEN/g,key=>xml({TITLE_TOKEN:row.title,BODY_TOKEN:row.text,TIME_TOKEN:String(row.minutes??'')+' 分钟'}[key]));
    parts['ppt/slides/_rels/slide'+n+'.xml.rels']=rel;
    ids.push('<p:sldId id="'+(255+n)+'" r:id="rBench'+n+'"/>');
    links.push('<Relationship Id="rBench'+n+'" Type="'+ns+'officeDocument/2006/relationships/slide" Target="slides/slide'+n+'.xml"/>');
    types.push('<Override PartName="/ppt/slides/slide'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>');
  });
  parts['ppt/presentation.xml']=parts['ppt/presentation.xml'].replace('SLIDE_IDS',ids.join(''));
  parts['ppt/_rels/presentation.xml.rels']=parts['ppt/_rels/presentation.xml.rels'].replace('SLIDE_RELS',links.join(''));
  parts['[Content_Types].xml']=parts['[Content_Types].xml'].replace('SLIDE_TYPES',types.join(''));
  return zip(parts);
}
function lines(obj,depth=0){
  if(obj===null||typeof obj!=='object')return [String(obj)];
  return Object.entries(obj).flatMap(([k,v])=>typeof v==='object'&&v!==null?
    [k,...lines(v,depth+1).map(s=>'  '+s)]:[k+'：'+String(v)]);
}
function document(title,payload){
  const paras=[title,...lines(payload)].map(t=>'<w:p><w:r><w:t xml:space="preserve">'+xml(t)+'</w:t></w:r></w:p>');
  return zip({'[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
   '_rels/.rels':'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="r1" Type="'+ns+'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
   'word/document.xml':'<w:document xmlns:w="'+ns+'wordprocessingml/2006/main"><w:body>'+paras.join('')+'<w:sectPr/></w:body></w:document>'});
}
const csvCell=v=>'"'+String(v??'').replace(/^[=+@\t\r]/,"'$&").replace(/^-(?!\d)/,"'-").replaceAll('"','""')+'"';
function temperatureChart(data){
  const points=data.points;
  if(!Array.isArray(points)||!points.length||!points.every(p=>p&&Number.isFinite(p.a)&&Number.isFinite(p.b)))return null;
  const temps=points.flatMap(p=>[p.a,p.b]),lo=Math.min(...temps)-1,hi=Math.max(...temps)+1;
  const x=i=>60+460*i/Math.max(1,points.length-1),y=n=>190-145*(n-lo)/(hi-lo);
  const series=(key,color)=>'<polyline fill="none" stroke="'+color+'" stroke-width="3" points="'+points.map((p,i)=>x(i)+','+y(p[key])).join(' ')+'"/>'+
    points.map((p,i)=>'<text x="'+x(i)+'" y="'+(y(p[key])+(key==='a'?-8:17))+'" fill="'+color+'" text-anchor="middle">'+p[key]+'</text>').join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 260"><rect width="100%" height="100%" fill="white"/><g font-family="sans-serif" font-size="14"><text x="18" y="22">每日最高气温（°C）</text><text x="310" y="22" fill="#176e51">甲台站</text><text x="405" y="22" fill="#a13e21">乙台站</text>'+series('a','#176e51')+series('b','#a13e21')+points.map((p,i)=>'<text x="'+x(i)+'" y="218" text-anchor="middle">'+xml(p.date)+'</text>').join('')+'<text x="18" y="246">缺报日期 '+xml(Array.isArray(data.missing)?data.missing.join('、'):'')+'</text></g></svg>';
}
export async function exportFiles(out,report){
  for(const [runIndex,run] of report.runs.entries()){
    for(const r of run.results){
      for(const [key,v] of Object.entries(r.stages.at(-1)?.artifacts??{})){
        if(!key.startsWith('output/')||!v||typeof v!=='object')continue;
        const kind=key.slice(7);
        if(!/^[a-z]+$/.test(kind))continue;
        const dir=path.join(out,'files',String(runIndex+1),r.id);await mkdir(dir,{recursive:true});
        let ext='json',body=JSON.stringify(v,null,2);
        if(kind==='subtitles'&&Array.isArray(v['字幕'])&&v['字幕'].length&&v['字幕'].every(
          cue=>cue&&Number.isSafeInteger(Number(cue.start))&&Number(cue.start)>=0&&Number.isSafeInteger(Number(cue.end))&&Number(cue.end)>Number(cue.start)&&typeof cue.text==='string')){
          const time=value=>{
            const ms=Number(value), pad=(n,width)=>String(n).padStart(width,'0');
            return pad(Math.floor(ms/3600000),2)+':'+pad(Math.floor(ms/60000)%60,2)+':'+pad(Math.floor(ms/1000)%60,2)+','+pad(ms%1000,3);
          };
          ext='srt';body=[...v['字幕']].sort((a,b)=>a.start-b.start)
            .map((cue,i)=>(i+1)+'\r\n'+time(cue.start)+' --> '+time(cue.end)+'\r\n'+cue.text).join('\r\n\r\n')+'\r\n';
        }else if(kind==='slides'&&Array.isArray(v.slides)&&v.slides.length&&v.slides.every(s=>s&&typeof s==='object')){
          ext='pptx';body=await slides([...v.slides].sort((a,b)=>a.page-b.page));
        }else if(kind==='csv'&&Array.isArray(v.rows)&&v.rows.length&&v.rows.every(x=>x&&typeof x==='object')){
          const cols=[...new Set(v.rows.flatMap(row=>Object.keys(row)))];
          ext='csv';body='\ufeff'+[cols,...v.rows.map(row=>cols.map(c=>row[c]))].map(row=>row.map(csvCell).join(',')).join('\r\n');
        }else if(kind==='budget'){
          ext='csv';body='\ufeff项目,金额\r\n'+Object.entries(v).map(([k,n])=>csvCell(k)+','+csvCell(n)).join('\r\n');
        }else if(kind==='chart'){
          const svg=temperatureChart(v);if(svg){ext='svg';body=svg;}
        }else if(['document','report','review','brief','card'].includes(kind)){
          ext='docx';body=document(r.title,v);
        }
        await writeFile(path.join(dir,kind+'.'+ext),body);
      }
    }
  }
}
