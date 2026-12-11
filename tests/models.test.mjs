import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initial, task, defaultModel, models, efforts } from '../desk/simulation.js';

test('the coordinator, quick task and other channels keep independent model settings', () => {
  const state = initial();
  assert.deepEqual(state.coordinators.mira, {agent:'agy', model:'Gemini 4 Neon', effort:'Medium'});
  state.coordinators.mira.effort = 'High';
  state.quick.mira.model = 'Gemini 4 Carbon';
  assert.deepEqual(state.coordinators.desk, defaultModel('agy'));
  assert.deepEqual(state.quick.mira, {...defaultModel('agy'), model:'Gemini 4 Carbon'});
  assert.deepEqual(initial().coordinators.mira, defaultModel('agy'));
});

test('a draft snapshots the chosen model without changing the provider or other jobs', () => {
  const selected = {...defaultModel('codex'), model:'GPT-5.4', effort:'Extra High'};
  const job = task('draft1', selected.agent, 'waiting', 'mira', 'Draft', selected);
  selected.effort = 'High';
  assert.equal(job.effort, 'Extra High');
  job.model = 'GPT-5.4 Codex';
  assert.equal(selected.model, 'GPT-5.4');
  assert.equal(task('mira-build','codex','running').effort, 'High');
  for (const item of [...initial().tasks, job]) {
    assert.ok(models[item.agent].includes(item.model));
    assert.ok(efforts[item.agent].includes(item.effort));
  }
});
