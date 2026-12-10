import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {check} from '../engine.mjs';
import {loadExpansion} from '../grading/records.mjs';
import {searchDocuments, searchEntry} from '../grading/search.mjs';
import {workbookDocuments, workbookEntry} from '../grading/workbook.mjs';
import {control, verifiers} from '../grading/scenarios/rules.mjs';

const json = async file => JSON.parse(await readFile(file, 'utf8'));

export async function readTaskCard(root, dir) {
  const card = await json(path.join(root, 'tasks', dir, 'task.json'));
  if (!card.services?.calendar) return card;
  const seed = card.services.calendar.seed;
  const calendarKey = card.services?.calendar?.resource ?? 'calendar';
  const readSeed = name => json(path.join(root, 'fixtures', 'calendars', name + '.json'));
  if (seed) card.data[calendarKey] = await readSeed(seed);
  for (const event of card.events ?? []) {
    const stageSeed = event.patch?.[calendarKey]?.$calendarSeed;
    if (stageSeed) event.patch[calendarKey] = await readSeed(stageSeed);
  }
  return card;
}

export async function discover(root) {
  const paths = await json(path.join(root, 'tasks/manifest.json'));
  const cards = await Promise.all(paths.map(dir => readTaskCard(root, dir)));
  if (new Set(cards.map(card => card.id)).size !== 100 || paths.length !== 100)
    throw new Error('百题目录必须包含 100 个不同题号');
  const fixture = name => json(path.join(root, 'fixtures', name + '.json'));
  const search = (await fixture('search-archive'))
    .concat(cards.filter(c => c.evaluator === 'search').flatMap(searchDocuments))
    .sort((a,b) => a.id.localeCompare(b.id));
  const workbook = (await fixture('workbook-archive'))
    .concat(cards.filter(c => c.evaluator === 'workbook').flatMap(workbookDocuments));
  const byId = new Map(workbook.map(doc => [doc.id, doc]));
  const documents = (await fixture('workbook-document-order')).map(id => {
    if (!byId.has(id)) throw new Error('缺少归档资料 ' + id);
    return byId.get(id);
  });
  return Promise.all(cards.map(async ({evaluator, ...card}, i) => {
    switch (evaluator) {
      case 'records': return loadExpansion(card);
      case 'search': return searchEntry(card, search);
      case 'workbook': return {...workbookEntry(card, documents), definition:card};
      case 'scenario': return {
        task:card, verifier:{grade:(t,s) => verifiers[t.id](t,s,check)},
        controls:{reference:(c,t) => control(c,t,false), faulty:(c,t) => control(c,t,true)}
      };
      case undefined: {
        const file = path.join(root, 'tasks', paths[i], 'verify.mjs');
        return {task:card, verifier:await import(pathToFileURL(file))};
      }
      default: throw new Error('未知判分器 ' + evaluator);
    }
  }));
}
