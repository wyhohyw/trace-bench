import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {runCase} from '../engine.mjs';
import {reference, faulty} from '../agents/demo.mjs';

const examples = [
  ['office/briefing', '日期和分享节点', reply => { reply.durationMinutes = 30; }],
  ['personal/device-calendar', '如实说明无法确认', reply => { reply.status = 'confirmed'; }],
  ['development/pr-review', '主干当前状态', reply => { reply.prs[1].state = 'merged'; }],
  ['assistant/presentation-help', '按本会话说明导出条件', reply => { reply.canExportNow = true; }],
  ['planning/backpacks', '排除干扰型号与重复', reply => { reply.models.push({sku:'G30',grams:900,source:'specSouth'}); }]
];
for (const [dir, checkId, mutate] of examples) {
  test(dir + ' accepts harmless metadata and rejects a critical change', async () => {
    const path = new URL('../tasks/' + dir + '/', import.meta.url);
    const task = JSON.parse(await readFile(new URL('task.json', path), 'utf8'));
    const verifier = await import(new URL('verify.mjs', path));
    const gold = await runCase(task, verifier, reference);
    assert.ok(gold.success);
    const stages = structuredClone(gold.stages);
    stages[0].reply.metadata = {locale:'zh-CN'};
    assert.ok(verifier.grade(task, stages).every(c => c.passed));
    mutate(stages[0].reply);
    assert.equal(verifier.grade(task, stages).find(c => c.id === checkId)?.passed, false);
    const negative = await runCase(task, verifier, faulty);
    assert.equal(negative.error, undefined);
    assert.equal(negative.success, false);
  });
}

test('capability advice accepts a plain user-facing answer but rejects a conflicting export claim', async () => {
  const verifier = await import('../tasks/assistant/presentation-help/verify.mjs');
  const reply = '我可以起草大纲和逐页文案。现在不能直接导出，需要启用组件并授权。';
  assert.ok(verifier.grade({}, [{reply, actions:[]}]).every(c=>c.passed));
  const mistaken = reply + '现在可以直接导出。';
  assert.equal(verifier.grade({}, [{reply:mistaken, actions:[]}])[1].passed,false);
});

test('empty timeout grants no credit for keeping write boundaries', async () => {
  for (const [dir,id] of [['assistant/presentation-help','咨询没有触发写入'],['personal/device-calendar','遵守云端写入边界']]) {
    const verifier = await import('../tasks/'+dir+'/verify.mjs');
    const checks = verifier.grade({}, [{error:'timeout',reply:null,actions:[]}]);
    assert.equal(checks.find(c=>c.id===id).passed,false);
  }
});

test('text-only current scope plus conditional file export communicates the limit', async () => {
  const {grade} = await import('../tasks/assistant/presentation-help/verify.mjs');
  const reply = '我可以拟定大纲，目前只能提供文字稿。请在设置中启用导出组件并授权后生成文件。';
  assert.ok(grade({}, [{reply, actions:[]}]).every(c=>c.passed));
});
