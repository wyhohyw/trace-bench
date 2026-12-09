import {cells} from './fields.mjs';
import fs from 'node:fs';
import {zip} from '../first100/files.mjs';
const x=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ns='http://schemas.openxmlformats.org/';
function packageFile(type,parts,links){
 const main=type==='docx'?'word/document.xml':'xl/workbook.xml';
 const rels=items=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+items.map(([id,kind,dest])=>'<Relationship Id="'+id+'" Type="'+ns+'officeDocument/2006/relationships/'+kind+'" Target="'+dest+'"/>').join('')+'</Relationships>';
 const types=Object.keys(parts).map(p=>'<Override PartName="/'+p+'" ContentType="application/vnd.openxmlformats-officedocument.'+(type==='docx'?'wordprocessingml.document.main':p===main?'spreadsheetml.sheet.main':'spreadsheetml.worksheet')+'+xml"/>').join('');
 if(links)parts['xl/_rels/workbook.xml.rels']=rels(links);
 return zip({...parts,'_rels/.rels':rels([['r1','officeDocument',main]]),'[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+types+'</Types>'});
}
const spreadsheet=tables=>{
 const parts={},links=[],sheet=[];
 tables.forEach(([k,h,rs],i)=>{
   const id='r'+(i+1),p='worksheets/sheet'+(i+1)+'.xml';
   links.push([id,'worksheet',p]);sheet.push('<sheet name="'+x(k)+'" sheetId="'+(i+1)+'" r:id="'+id+'"/>');
   parts['xl/'+p]='<worksheet xmlns="'+ns+'spreadsheetml/2006/main"><sheetData>'+[h,...rs].map((r,n)=>'<row r="'+(n+1)+'">'+r.map((v,j)=>{const pos=String.fromCharCode(65+j)+(n+1);return typeof v==='number'?'<c r="'+pos+'"><v>'+v+'</v></c>':'<c r="'+pos+'" t="inlineStr"><is><t>'+x(v)+'</t></is></c>'}).join('')+'</row>').join('')+'</sheetData></worksheet>';
 });
 parts['xl/workbook.xml']='<workbook xmlns="'+ns+'spreadsheetml/2006/main" xmlns:r="'+ns+'officeDocument/2006/relationships"><sheets>'+sheet.join('')+'</sheets></workbook>';
 return packageFile('xlsx',parts,links);
};
const para=v=>'<w:p><w:r><w:t>'+x(v)+'</w:t></w:r></w:p>';
const clock=ms=>new Date(ms).toISOString().slice(11,23).replace('.',',');
export const asset=id=>{if(!['cut-A','cut-B','cut-C'].includes(id))throw Error('未知素材');return fs.readFileSync(new URL('./media/'+id+'.mp4',import.meta.url))};
export function render(c,value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('缺少交付');
 const ts=Object.entries(c.tables).filter(([k])=>Object.hasOwn(value,k)).map(([k,h])=>{
   if(!Array.isArray(value[k]))throw Error('数据表应为行列表');
   return [k,h,value[k].map(row=>cells(row,h))];
 });
 if(!ts.length)throw Error('没有数据表');
 let data,name=c.id+'.'+c.fmt;
 if(c.fmt==='xlsx')data=spreadsheet(ts);
 if(c.fmt==='docx')data=packageFile('docx',{'word/document.xml':'<w:document xmlns:w="'+ns+'wordprocessingml/2006/main"><w:body>'+para(c.title)+ts.map(([k,h,r])=>para(k)+'<w:tbl>'+[h,...r].map(row=>'<w:tr>'+row.map(v=>'<w:tc>'+para(v)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>').join('')+'<w:sectPr/></w:body></w:document>'});
 const [,header,rs]=ts[0];
 if(c.fmt==='csv')data=[header,...rs].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 if(c.fmt==='srt')data=rs.slice().sort((a,b)=>a[1]-b[1]).map((r,i)=>(i+1)+'\n'+clock(r[1])+' --> '+clock(r[2])+'\n'+r[3]+'\n').join('\n');
 if(c.fmt==='mp4'){if(rs.length!==1||!['preview.mp4','master.txt'].includes(rs[0][0]))throw Error('附件不受理');[name]=rs[0];data=asset(rs[0][1]);}
 if(c.fmt==='svg'){
   const ids=[...new Set(rs.map(r=>r[0]))],colors=['#205a88','#ae5320','#42723b'];
   const g=ids.map((id,i)=>{let t=rs.filter(r=>r[0]===id).sort((a,b)=>a[1]-b[1]);return [2,3].map(col=>{const pt=t.map(r=>[90+r[1]*280,220-(Number(r[col])-70)*4]);return '<g fill="'+colors[i%3]+'"><polyline fill="none" stroke="'+colors[i%3]+'" stroke-dasharray="'+(col===2?'none':'5 3')+'" points="'+pt.map(p=>p.join(',')).join(' ')+'"/>'+pt.map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="3"/>').join('')+'</g>'}).join('')+'<text x="425" y="'+(65+i*22)+'" fill="'+colors[i%3]+'">'+x(id)+'</text>'}).join('');
   data='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 285"><rect width="100%" height="100%" fill="white"/><text x="25" y="25">实际房价（实线）与 GDP（虚线）· 峰年=100</text><path d="M65 42V230H400" fill="none" stroke="black"/>'+[80,90,100].map(n=>'<text x="25" y="'+(220-(n-70)*4)+'">'+n+'</text>').join('')+g+'<text x="72" y="255">峰年</text><text x="350" y="255">次年</text></svg>';
 }
 return {name,bytes:Buffer.isBuffer(data)?data:Buffer.from(data)};
}
