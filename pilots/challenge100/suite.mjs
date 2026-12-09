import {hardHundred} from '../hard60/suite.mjs';
import {entries} from '../long10/suite.mjs';

export const replacements = new Map([
  ['two-day-budget', 'road-ledger'],
  ['moving-weather', 'show-watch'],
  ['shoot-platform-splits', 'master-redelivery']
]);

export async function challengeHundred(mainTasks) {
  const base = await hardHundred(mainTasks);
  const pool = new Map(entries().map(e => [e.task.id, e]));
  return base.map(e => {
    const id = replacements.get(e.task.id);
    if (!id) return e;
    const selected = pool.get(id);
    if (selected.task.domain !== e.task.domain || !e.task.level.startsWith('L3'))
      throw Error('Replacement outside its quota: ' + id);
    return {...selected, task: {...selected.task, level: 'L3', protocol: 'file-workbench-v2'}};
  });
}
