// Only domain-bound equivalents. Missing values remain distinct from an explicit null.
export function cells(row,columns){
 if(Array.isArray(row))return row;
 if(!row||typeof row!=='object')return [];
 return columns.map(key=>{
   const short=key.replace(/或[空无]$/,'');
   if(short!==key&&Object.hasOwn(row,key)&&Object.hasOwn(row,short)&&row[key]!==row[short])return undefined;
   return Object.hasOwn(row,key)?row[key]:row[short];
 });
}
export function businessValue(task,table,column,value){
 if(task==='road-ledger'&&table==='汇总'&&column===0&&typeof value==='string')return value.replace(/^([甲乙丙])省$/,'$1');
 if(task==='show-watch'&&column===2&&typeof value==='string')return value.replace(/^2026-(\d\d-\d\d)$/,'$1');
 if(task==='cloud-procurement'&&table==='入选'&&column===1&&value===null)return '无';
 if(task==='handbook-ledger'&&table==='公司'&&column===1&&/^(?:FY)?20(24|25)$/i.test(String(value)))return 'FY'+String(value).slice(-2);
 return value;
}
