import {fileURLToPath} from 'node:url';
import {discover} from './discover-tasks.mjs';
import {challengeHundred} from '../pilots/challenge100/suite.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entries = await challengeHundred(await discover(root));
const id = process.argv[2];
if (!id) {
  for (const {task} of entries) console.log(task.id, task.level, task.title);
} else {
  const entry = entries.find(e => e.task.id === id);
  if (!entry) throw Error('未知题号 ' + id);
  const {task} = entry;
  console.log(task.title, '\n' + task.id, '·', task.domain, '·', task.level);
  for (const [i, event] of task.events.entries()) {
    console.log('\n第 ' + (i + 1) + ' 阶段' + (event.when ? '（条件触发）' : '') + '\n' + event.message);
  }
  if (task.format) console.log('\n作答与交付要求\n' + task.format);
}
