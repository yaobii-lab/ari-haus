import { test } from 'node:test';
import assert from 'node:assert/strict';
import { receipt, cases, money } from '../desk/checkout.js';
import { initial, task, deliver } from '../desk/simulation.js';

test('order #1042 reproduces the missing tax and shows the corrected total', () => {
  const bill = receipt('FR', 'EU10');
  assert.equal(money(bill.before), '€90.00');
  assert.equal(money(bill.tax), '€18.00');
  assert.equal(money(bill.after), '€108.00');
});

test('both scope additions stack and do not change the original calculations', () => {
  for (const [keys, count] of [[[],4], [['nl'],6], [['control'],6], [['control','nl'],9]]) {
    const rows = cases(new Set(keys));
    assert.equal(rows.length, count);
    assert.equal(new Set(rows.map(r => r.country + r.coupon)).size, count);
    for (const r of rows) {
      assert.equal(r.after, r.expected);
      assert.equal(r.before === r.after, r.coupon === 'NONE');
    }
  }
  assert.equal(money(receipt('DE','EU20').after), '€95.20');
  assert.equal(money(receipt('NL','EU10').after), '€108.90');
});

test('the report uses the current scope and stays open for review', () => {
  const job = task('tests','claude','running');
  const state = initial();
  state.scope.add('control');
  deliver(job,state.scope);
  assert.equal(job.state,'waiting');
  assert.ok(job.result.every(text => text.includes('6/6')));
  assert.match(job.result[0], /4 项漏算/);
});

test('reset discards added cases, altered plans, notes and drafts', () => {
  const first = initial();
  const review = task('tests','claude','running');
  first.scope.add('nl');
  first.drafts.shop = 'draft';
  review.plan[3] = ['加测','Extra cases'];
  first.tasks[0].replies.push({me:'note'});
  const next = initial();
  assert.equal(next.scope.size,0);
  assert.equal(next.drafts.shop,'');
  assert.deepEqual(next.tasks[0].replies,[]);
  assert.notDeepEqual(task('tests','claude','running').plan,review.plan);
});
