import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {discover} from '../tools/discover-tasks.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const base = path.join(root, 'tasks');
const read = file => readFile(file, 'utf8');

test('each published case has a matching directory, index link and exact stage prompts', async () => {
  const manifest = JSON.parse(await read(path.join(base, 'manifest.json')));
  const files = (await readdir(base, {recursive:true})).map(file => file.split(path.sep).join('/'));
  for (const name of ['task.json', 'task.md']) {
    const dirs = files.filter(file => file.endsWith('/' + name)).map(file => path.posix.dirname(file));
    assert.deepEqual(dirs.sort(), [...manifest].sort());
  }
  const index = await read(path.join(base, 'README.md'));
  const entries = await discover(root);
  for (const [i, {task}] of entries.entries()) {
    const dir = manifest[i];
    assert.equal(path.posix.basename(dir), task.id);
    assert.ok(index.includes('](' + dir + '/task.md)'), task.id);
    const card = await read(path.join(base, dir, 'task.md'));
    for (const event of task.events) {
      const quote = event.message.split('\n').map(line => '> ' + line).join('\n');
      assert.ok(card.includes(quote), task.id);
    }
  }
});
