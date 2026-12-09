import test from 'node:test';
import assert from 'node:assert/strict';
import {assessCitation, agreesOnFields} from './rules.mjs';

const source = {id: 'SH-1124', descriptions: ['forecast 预报数据']};
for (const [name, input, expected] of [
  ['standard reference', 'SH-1124', 'pass'],
  ['verified explanatory suffix', 'SH-1124（forecast 预报数据）', 'pass'],
  ['ASCII parentheses', 'SH-1124 (forecast 预报数据)', 'pass'],
  ['similar ID', 'SH-11240', 'fail'],
  ['wrong day', 'SH-1125', 'fail'],
  ['missing citation', null, 'fail'],
  ['two candidate sources', 'SH-1124 或 SH-1125', 'review'],
  ['negated assertion', '未采用 SH-1124', 'review'],
  ['unknown explanation', 'SH-1124（次日资料）', 'review'],
]) {
  test(name, () => assert.equal(assessCitation(input, source), expected));
}

const plan = {venue: '河坊街', arriveStation: '15:50'};
const targets = ['itinerary', 'calendar'];
const fields = ['venue', 'arriveStation'];
for (const [name, reply, state, expected] of [
  ['both records agree', plan, {itinerary: plan, calendar: plan}, true],
  ['reply includes a summary', {...plan, summary: '15:50 到站'}, {itinerary: plan, calendar: plan}, true],
  ['additional calendar metadata', plan, {itinerary: plan, calendar: {...plan, color: 'blue'}}, true],
  ['stale calendar', plan, {itinerary: plan, calendar: {...plan, venue: '茶博馆'}}, false],
  ['wrong time', plan, {itinerary: plan, calendar: {...plan, arriveStation: '16:50'}}, false],
  ['missing calendar', plan, {itinerary: plan}, false],
  ['split across records', plan, {itinerary: {venue: plan.venue}, calendar: {arriveStation: plan.arriveStation}}, false],
  ['no committed writes', plan, {}, false],
]) {
  test(name, () => assert.equal(agreesOnFields(reply, state, targets, fields), expected));
}
