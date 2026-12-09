import assert from 'node:assert/strict';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {discover} from '../tools/discover-tasks.mjs';
import {runSelectionCheck} from '../tools/selection-check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entries = await discover(root);
for (const entry of entries.filter(e => e.definition?.selectionCheck)) {
  test(entry.task.id + ' rejects the specified near match at the intended point', async () => {
    const {missed} = await runSelectionCheck(entry);
    assert.deepEqual(missed, [entry.definition.selectionCheck.expect]);
  });
}

test('calendar gold events are exactly the active events on the requested local day and calendar', () => {
  for (const [id,offset] of [['calendar-today',0],['calendar-tomorrow',1]]) {
    const {definition:c} = entries.find(e => e.task.id === id);
    const {calendar,clock} = c.data;
    const midnight = Date.parse(clock.slice(0,10) + 'T00:00:00Z');
    const date = new Date(midnight + offset * 86400000).toISOString().slice(0,10);
    const selected = calendar.filter(e => e.起始时间.startsWith(date) && e.日历 === '我的工作' && e.状态 === '有效');
    const result = selected.map(e => ({id:e.id,time:e.起始时间.slice(11)}));
    assert.deepEqual(result, c.stages[0].answer.events);
    const collision = calendar.find(e => !selected.includes(e) && selected.some(t =>
      t.标题 === e.标题 && t.起始时间 === e.起始时间));
    assert.ok(collision, 'a title and start time alone should be insufficient');
  }
});

test('the current Windows stable installer is uniquely recoverable from the catalogue', () => {
  const {definition:c} = entries.find(e => e.task.id === 'official-desktop');
  const matches = c.data.downloads.filter(packageRow => packageRow.平台 === 'Windows' &&
    packageRow.渠道 === '正式' && packageRow.发布状态 === '在架');
  assert.deepEqual(matches.map(row => row.资源号), [c.stages[0].answer.id]);
});
