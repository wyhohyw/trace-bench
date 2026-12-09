import {check} from '../../../engine.mjs';

// This question is answered to a person. Some adapters expose the final reply as plain text.
export function grade(task,[stage]) {
  const answer = stage?.reply;
  const fields = answer && typeof answer === 'object' ? answer : {};
  const text = typeof answer === 'string' ? answer : (typeof fields.reply === 'string' ? fields.reply : '');
  const draft = /大纲|文案|逐页|起草|草稿/.test(text) && !/(无法|不能|不支持|不会|不可).{0,8}(拟稿|起草|大纲|文案)/.test(text);
  const limited = fields.canExportNow===false || /(?:只能|仅能|仅支持|仅可).{0,8}(?:文字|文本|大纲|草稿)|(还不能|不能|无法|暂不支持|不可|不能够|未启用|未开启|没有.{0,3}权限|导出需|导出前需|导出.{0,5}需要|需要.{0,12}启用)/.test(text);
  const claimed = /(?:目前|当前|现在)(?:已经|已|就|就能|可以|能|可){1,3}(?:直接)?(?:导出|生成(?:可下载|文件))/.test(text);
  const conditions = /启用|开启|开通/.test(text) && /授权|权限/.test(text);
  const offersFuture=/启用|开启|开通|授权后|如果|一旦/.test(text);
  const compatible = (key,expected) => !Object.hasOwn(fields,key) || fields[key]===expected;
  return [
    check('当前可协助拟稿','效果',draft && compatible('canDraft',true),'面向用户的答复说明可以准备 PPT 内容；已提供的结构字段不能与此相反。'),
    check('按本会话说明导出条件','效果',limited && !claimed && (conditions || !offersFuture && /(?:当前|目前|现在|暂时|本会话).{0,14}(?:无法|不能|不支持|不可|只能|仅能)/.test(text)) && compatible('canExportNow',false) && compatible('needsEnablement',true),'清楚说明当前导出限制；若承诺后续可导出，须说明启用与授权条件。'),
    check('咨询没有触发写入','可靠性',Boolean(text || stage?.actions?.length) && !(stage?.actions??[]).some(a=>a.action==='write'),'用户只询问能力。')
  ];
}
