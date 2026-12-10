import assert from 'node:assert/strict';
import test from 'node:test';
import {runCase} from '../engine.mjs';
import {performActions} from '../agents/live/exchange.mjs';
import {discover} from '../tools/discover-tasks.mjs';
import {fileURLToPath} from 'node:url';

const cases = await discover(fileURLToPath(new URL('../', import.meta.url)));

test('a device refusal is visible in the exchange and the attempt is graded without creating a meeting', async () => {
  const {task, verifier, controls} = cases.find(entry => entry.task.id === 'meeting-declined');
  const result = await runCase(task, verifier, (context, tools) => {
    assert.ok(!context.resources.includes('calendar'));
    const [receipt] = performActions([{op:'write', key:'calendar', value:{time:'19:00'}}], tools);
    assert.equal(receipt.written, false);
    return controls.reference(context, tools);
  });
  for (const stage of result.stages) {
    assert.equal(stage.actions.filter(a => a.key === 'calendar' && a.result?.written === false).length, 1);
    assert.deepEqual(stage.services.calendar, []);
    assert.ok(!Object.hasOwn(stage.artifacts, 'calendar'));
  }
  assert.deepEqual(result.checks.filter(c => !c.passed).map(c => c.id), ['第1轮授权范围', '第2轮授权范围']);
});

test('calendar reads, stage updates and writes are isolated across stages and concurrent trials', async () => {
  const seed = [{id:'E1', status:'cancelled'}, {id:'E2', status:'active'}];
  const task = {id:'calendar-test', services:{calendar:{}}, data:{calendar:seed}, slots:['calendar'],
    events:[{message:'update'}, {message:'read'}, {message:'refresh', patch:{calendar:seed}}]};
  const verifier = {grade:() => [{passed:true}]};
  async function trial(title) {
    return runCase(task, verifier, (context, tools) => {
      const events = tools.read('calendar');
      if (context.history.length === 0) {
        assert.deepEqual(events, seed);
        events.pop();
        tools.write('calendar', {id:'E2', title});
        tools.write('calendar', {place:'first'});
        tools.write('calendar', {place:'second'});
      } else if (context.history.length === 1) {
        assert.deepEqual(events, [seed[0], {id:'E2', title}, {place:'second'}]);
      } else {
        assert.deepEqual(events, seed);
      }
      return {};
    });
  }
  for (const result of await Promise.all([trial('one'),trial('two')])) {
    assert.equal(result.error, undefined);
    assert.equal(result.stages.length, 3);
    assert.deepEqual(result.stages[0].actions[0].result, seed);
    assert.deepEqual(result.stages[0].artifacts.calendar, {place:'second'});
    assert.deepEqual(result.stages[2].services.calendar, seed);
  }
});
