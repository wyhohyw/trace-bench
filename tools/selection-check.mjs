import {runCase} from '../engine.mjs';

// Exercise the public exchange and the persisted artifact slot through runCase.
export async function runSelectionCheck(entry) {
  const card = entry.definition;
  const probe = card.selectionCheck;
  const spec = card.stages[probe.stage - 1];
  const slot = spec.artifact ? 'output/' + spec.artifact : null;
  let changes = 0;
  function misselect(payload) {
    if (!Object.hasOwn(payload, probe.field))
      throw Error('Missing selection field in ' + card.id);
    const next = structuredClone(payload);
    if (Object.hasOwn(probe, 'append')) next[probe.field].push(structuredClone(probe.append));
    else next[probe.field] = structuredClone(probe.value);
    changes++;
    return next;
  }
  const result = await runCase(entry.task, entry.verifier, async (ctx, tools) => {
    if (ctx.history.length + 1 !== probe.stage) return entry.controls.reference(ctx, tools);
    const wrapped = {...tools, write(key, value) {
      return tools.write(key, key === slot ? misselect(value) : value);
    }};
    const reply = await entry.controls.reference(ctx, wrapped);
    return slot ? reply : misselect(reply);
  });
  const missed = result.checks.filter(c => !c.passed).map(c => c.id);
  if (changes !== 1 || result.error || missed.length !== 1 || missed[0] !== probe.expect)
    throw Error(card.id + ' selection check: ' + JSON.stringify({changes, missed, error:result.error, expected:probe.expect}));
  return {label:probe.reason, missed};
}
