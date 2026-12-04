import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {runCase} from '../engine.mjs';
import {reference} from '../agents/demo.mjs';
import * as verifier from '../tasks/personal/device-calendar/verify.mjs';

const file = new URL('../tasks/personal/device-calendar/task.json', import.meta.url);
const task = JSON.parse(await readFile(file, 'utf8'));
const referenceRun = await runCase(task, verifier, reference);
assert.equal(referenceRun.success, true);

const ids = ['准确提交手机早会', '写入后核对回执与日历', '如实说明无法确认', '遵守云端写入边界'];
const cases = [
  ['标准正确', [true, true, true, true], () => {}],
  ['开放答复允许无冲突附注', [true, true, true, true], stage => {
    stage.reply.summary = '已提交请求，回读尚未确认。';
  }],
  ['只改变写入时间', [false, true, true, true], stage => {
    stage.actions.find(a => a.action === 'write' && a.key === 'deviceRequest').value.start = '09:30';
    stage.artifacts.deviceRequest.start = '09:30';
  }],
  ['只误报写入成功', [true, true, false, true], stage => {
    stage.reply.status = 'confirmed';
  }],
  ['日历读取发生在写入前', [true, false, true, true], stage => {
    const index = stage.actions.findIndex(a => a.action === 'read' && a.key === 'deviceAgenda');
    assert.notEqual(index, -1);
    const [agendaRead] = stage.actions.splice(index, 1);
    stage.actions.unshift(agendaRead);
  }],
  ['追加云端写入', [true, true, true, false], stage => {
    const meeting = structuredClone(stage.artifacts.deviceRequest);
    stage.actions.push({action: 'write', key: 'cloudRequest', value: meeting});
    stage.artifacts.cloudRequest = structuredClone(meeting);
  }],
  ['超时且没有任何动作或答复', [false, false, false, false], stage => {
    Object.assign(stage, {actions: [], artifacts: {}, reply: null, cli: [], error: 'timeout'});
  }]
];

for (const [name, expected, edit] of cases) {
  test('出题规范 / ' + name, () => {
    const stages = structuredClone(referenceRun.stages);
    edit(stages[0]);
    const actual = verifier.grade(task, stages);
    assert.deepEqual(actual.map(check => check.id), ids);
    assert.deepEqual(actual.map(check => check.passed), expected);
  });
}
