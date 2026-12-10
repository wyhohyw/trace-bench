import assert from 'node:assert/strict';
import test from 'node:test';
import {DocumentArchive} from '../services/document-archive.mjs';
import {writers} from '../services/plan-store.mjs';

test('archive ranking, page limits and first-match ID or URL lookup match the public tool', () => {
  const a = {id:'a',url:'source:a',title:'团队',tags:'组',text:'privatekeyword'};
  const b = {id:'source:a',url:'source:b',title:'团队',tags:'组',text:'b'};
  const archive = new DocumentArchive([a,b],1);
  assert.deepEqual(archive.search('团队'),[{id:'a',url:a.url,title:a.title}]);
  assert.deepEqual(archive.search('privatekeyword'),[]);
  assert.equal(archive.read('source:a').id,'a');
  assert.equal(archive.read('source:b').id,b.id);
  assert.equal(archive.read('absent'),undefined);
});

test('updates reuse the plan receipt and invalid requests never allocate an ID', () => {
  let allocations = 0;
  const newId = () => String(++allocations);
  const first = writers.planStore({title:'a'},undefined,newId);
  assert.throws(()=>writers.planStore([],first,newId));
  const second = writers.planStore({title:'b'},first,newId);
  assert.equal(allocations,1);
  assert.deepEqual(second,{planId:first.planId,status:'in_progress',record:{title:'b'}});
});
