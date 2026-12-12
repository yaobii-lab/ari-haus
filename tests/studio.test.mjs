import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,revise,deliver,feedback,changeLook} from '../desk/simulation.js';

test('combining directions sends one decision to design and implementation, never the other project',()=>{
  const s=initial();
  s.project="mira";
  const untouched=structuredClone(s.work.desk);
  const jobs=revise(s,'mix');
  assert.deepEqual(jobs.map(j=>j.agent),['claude','codex']);
  assert.equal(s.work.mira.variant,3);
  assert.ok(jobs.every(j=>j.state==='running' && j.replies.length===1));
  assert.deepEqual(s.work.desk,untouched);
  jobs.forEach(deliver);
  assert.ok(jobs.every(j=>j.state==='waiting' && j.result));
  jobs[0].state='completed';
  jobs[1].effort='Low';
  const next=revise(s,'0');
  assert.equal(next[1].effort,'Low');
  assert.equal(next[0].state,'running');
  assert.equal(next[0].replies.length,2);
  assert.equal(s.work.mira.revision,2);
  assert.equal(initial().work.mira.revision,0);
});
test('changing one piece leaves the other two untouched and cycles through the wardrobe',()=>{
  const work=initial().work.mira;
  const original=[...work.look];
  changeLook(work,2);
  assert.deepEqual(work.look.slice(0,2),original.slice(0,2));
  assert.notEqual(work.look[2],original[2]);
  changeLook(work,2);changeLook(work,2);
  assert.deepEqual(work.look,original);
});
test('only explicit project feedback triggers revisions',()=>{
  assert.equal(feedback('mira','第二版的感觉对了，但我想保留第一版的搭配方式'),'mix');
  assert.equal(feedback('mira','Keep the note and let me swap pieces'),'mix');
  assert.equal(feedback('desk','按项目分组，只看要我决定的'),'mix');
  assert.equal(feedback('mira','不要用第二版，先等等'),undefined);
  assert.equal(feedback('mira','给第一个测试用户写信'),undefined);
});
