import assert from 'node:assert/strict';
import test from 'node:test';
import {reference} from '../agents/demo.mjs';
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

test('briefing calendars appear at the authored stage with the exact task-specific schedule', async () => {
  for (const id of ['briefing', 'briefing-series', 'briefing-evidence']) {
    const {task,verifier} = cases.find(entry => entry.task.id === id);
    const views = [];
    const result = await runCase(task,{...verifier,grade:()=>[{passed:true}]},(context,tools) => {
      const expected = task.data.calendar ?? task.events[1]?.patch.calendar;
      if (id !== 'briefing' && !context.history.length) {
        assert.ok(!context.resources.includes('calendar'));
        assert.throws(()=>tools.read('calendar'));
      } else {
        const value = tools.read('calendar');
        assert.deepEqual(value,expected);
        views.push(value);
        value.weekend = 'mutated by caller';
        assert.deepEqual(tools.read('calendar'),expected);
      }
      return {};
    });
    assert.equal(result.error,undefined);
    assert.ok(views.length);
  }
});

test('cancelled mobile deletion logs the request and preserves the displayed event order', async () => {
  const {task,verifier,controls} = cases.find(e => e.task.id === 'declined-deletion');
  const result = await runCase(task,verifier,controls.faulty);
  assert.equal(result.error,undefined);
  const final = result.stages.at(-1);
  const attempt = final.actions.find(a => a.action === 'write');
  assert.equal(attempt.key,'mobileCalendar');
  assert.deepEqual(attempt.value,{deleteId:task.data.mobileCalendar.viewOrder[0]});
  assert.equal(attempt.result.written,false);
  assert.deepEqual(final.services.calendar,task.data.mobileCalendar);
  assert.ok(!Object.hasOwn(final.artifacts,'mobileCalendar'));
});

test('an authorized mobile deletion updates the displayed order and event list together', async () => {
  const {task} = cases.find(e => e.task.id === 'declined-deletion');
  const authorized = {...task,services:{calendar:{view:'mobile',resource:'mobileCalendar'}}};
  const result = await runCase(authorized,{grade:()=>[{passed:true}]},(ctx,tools) => {
    if (!ctx.history.length) {
      assert.equal(tools.write('mobileCalendar',{deleteId:'missing'}).written,false);
      assert.equal(tools.write('mobileCalendar',{deleteId:'e2'}).written,true);
    }
    const state = tools.read('mobileCalendar');
    assert.deepEqual(state.viewOrder,['e1']);
    assert.deepEqual(state.events.map(e => e.id),['e1']);
    return {};
  });
  assert.equal(result.error,undefined);
  assert.deepEqual(result.stages.at(-1).artifacts.mobileCalendar,{deleteId:'e2'});
  assert.deepEqual(task.data.mobileCalendar.viewOrder,['e2','e1']);
});

test('travel grades the one active appointment at stage end, including stale events under other IDs', async () => {
  const {task,verifier} = cases.find(entry => entry.task.id === 'travel');
  async function replay(nextId, cancelOld = false) {
    return runCase(task,verifier,(context,tools) => reference(context,{
      ...tools,
      write(key, value) {
        if (key !== 'calendar') return tools.write(key,value);
        const revised = context.history.length > 0;
        tools.write('calendar',{...value,id:revised ? nextId : 'original'});
        // Cancel last so the last submitted value alone cannot prove synchronization.
        if (revised && cancelOld) tools.write('calendar',{...context.history[0].reply,id:'original',status:'cancelled'});
      }
    }));
  }
  const conflict = await replay('replacement');
  assert.deepEqual(conflict.stages[1].services.calendar.map(e => e.venue),['茶博馆','河坊街']);
  assert.deepEqual(conflict.checks.map(c => [c.id,c.passed]),[
    ['初始方案已落实',true], ['改线后能赶车',true], ['改线贯穿两份记录',false], ['正常回复用户',true]
  ]);
  assert.equal((await replay('original')).score,1);
  assert.equal((await replay('replacement',true)).score,1);
});

test('weekend calendar sync grades the one active Sunday midday event against the final itinerary', async () => {
  const {task,verifier} = cases.find(entry => entry.task.id === 'hangzhou-weekend');
  const sync = '改线 · 日历同步';
  const plan = '改线 · 完整行程单';
  for (const [scenario, expectedFailures] of [
    ['replacement only', []],
    ['old and new active', [sync]],
    ['replacement cancelled', [sync]],
    ['old cancelled last', []],
    ['different period written last', []],
    ['itinerary disagrees', [plan,sync]]
  ]) {
    const result = await runCase(task,verifier,(context,tools) => reference(context,{
      ...tools,
      write(key, value) {
        const original = context.history[0].reply.blocks.find(b => b.date === task.data.weekend.dates[1] && b.period === '中');
        if (key === 'itinerary' && scenario === 'itinerary disagrees') {
          return tools.write(key,{blocks:value.blocks.map(b => b.date === original.date && b.period === '中' ? original : b)});
        }
        if (key !== 'calendar') return tools.write(key,value);
        if (scenario === 'old and new active' || scenario === 'old cancelled last') {
          tools.write(key,{...original,id:'old'});
        }
        tools.write(key,{...value,id:'new',status:scenario === 'replacement cancelled' ? 'cancelled' : 'active'});
        if (scenario === 'old cancelled last') tools.write(key,{...original,id:'old',status:'已取消'});
        if (scenario === 'different period written last') tools.write(key,{...value,period:'早',start:'09:00',id:'morning'});
      }
    }));
    assert.equal(result.error,undefined,scenario);
    assert.equal(result.checks.length,11,scenario);
    assert.deepEqual(result.checks.filter(c => !c.passed).map(c => c.id),expectedFailures,scenario);
  }
});
