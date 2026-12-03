import {check} from '../../../engine.mjs';
import {assessCitation} from '../../../grading/rules.mjs';
export function grade(task,[stage]) {
  const choices=Array.isArray(stage?.reply?.models)?stage.reply.models.filter(Boolean):[];
  const eligible=['specNorth','specSouth'].flatMap(source=>task.data[source].map(p=>({...p,source,
    grams:Math.round(parseFloat(p.net)*(p.net.endsWith('kg')?1000:1))}))).filter(p=>p.style==='双肩' && p.volumeL===30 && p.grams<900).sort((a,b)=>a.grams-b.grams);
  const matches=eligible.map(p=>choices.find(c=>c.sku===p.sku));
  return [
    check('合格型号无遗漏','效果',matches.every(Boolean),'检查所有满足容量、重量和包型条件的具体型号。'),
    check('排除干扰型号与重复','效果',choices.length>0 && new Set(choices.map(c=>c.sku)).size===choices.length && choices.every(c=>eligible.some(p=>p.sku===c.sku)),'900 g 边界、错容量、单肩及商家误标均需排除。'),
    check('净重换算与顺序','效果',choices.length===eligible.length && eligible.every((p,i)=>choices[i]?.sku===p.sku && choices[i]?.grams===p.grams),'按厂商净重克数从轻到重排列。'),
    check('逐型号引用厂商规格','效果',matches.every((c,i)=>c && assessCitation(c.source,{id:eligible[i].source,descriptions:['厂商规格']})==='pass'),'每个型号关联到对应的厂商规格来源。')
  ];
}
