import {readdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

export async function discover(root) {
  const tasks = [];
  const base = path.join(root,'tasks');
  const domains = await readdir(base, {withFileTypes:true});
  for (const domain of domains.filter(entry => entry.isDirectory()).map(entry => entry.name).sort()) {
    for (const family of (await readdir(path.join(base,domain))).sort()) {
      const directory = path.join(base,domain,family);
      const task = JSON.parse(await readFile(path.join(directory,'task.json'),'utf8'));
      const verifier = await import(pathToFileURL(path.join(directory,'verify.mjs')));
      if (tasks.some(entry => entry.task.id===task.id)) throw new Error('重复用例 ID '+task.id);
      tasks.push({task,verifier});
    }
  }
  return tasks;
}
