// Handle only an unambiguous terminal reply. Every real operation still runs through the tool.
export function normalizeFileReply(context,decision){
  if(context.protocol!=='file-workbench-v2'||!decision||!Array.isArray(decision.actions)||Object.hasOwn(decision,'reply'))return decision;
  const end=decision.actions.at(-1);
  if(!end||Object.keys(end).length!==1||!Object.hasOwn(end,'reply'))return decision;
  return {...decision,actions:decision.actions.slice(0,-1),reply:end.reply};
}
