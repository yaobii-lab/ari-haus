import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,defaultModel,feedback,revise} from '../desk/simulation.js';
import {advanceMobile, replay, assign, crew} from '../desk/mobile.js';

test('the 501 pending approvals produce no duplicate alerts after the fix',()=>{
  assert.deepEqual(replay(500),[0,0]);
  assert.deepEqual(replay(501),[1,0]);
  assert.deepEqual(replay(600),[100,0]);
});

test('preflight assignments follow the role through handoff, repair and review',()=>{
  const state=initial();
  const {design,backend,judge,scout}=crew(state);
  assert.equal(scout.state,'completed');
  assert.ok(assign(state,design,defaultModel('agy')));
  advanceMobile(state);
  assert.deepEqual([design.state,backend.state,judge.state],['running','running','queued']);
  assert.equal(assign(state,design,defaultModel('claude')),false);
  advanceMobile(state);
  assert.equal(judge.state,'running');
  assert.ok(judge.replies.some(row=>row.text[0].includes('Gemini 4 Neon')));
  advanceMobile(state);
  assert.equal(backend.state,'running');
  assert.equal(design.state,'completed');
  advanceMobile(state);
  assert.equal(judge.state,'running');
  advanceMobile(state);
  assert.equal(judge.state,'waiting');
  assert.equal(backend.state,'completed');
  assert.equal(backend.replies.length>1,true);
  assert.equal(initial().work.mobile.phase,0);
});

test('background handoffs never modify the project in view',()=>{
  const state=initial();
  state.project='mira';
  const before=structuredClone(state.chats.mira);
  for(let i=0;i<5;i++)advanceMobile(state);
  assert.deepEqual(state.chats.mira,before);
  assert.equal(state.project,'mira');
});

test('the phone routes only the explicit choice to Mira and keeps Mobile in view',()=>{
  const state=initial();
  assert.equal(feedback('mobile','选第二版'),undefined);
  revise(state,'1','From the phone','mira');
  assert.equal(state.project,'mobile');
  assert.equal(state.work.mira.selected,1);
  assert.equal(state.chats.mira.at(-2).me,'From the phone');
  assert.equal(state.work.desk.revision,0);
});
