import { report } from './checkout.js';

// All project data, replies and progress live in this tab. No API or model calls.
export const agents = { claude: 'Claude', codex: 'Codex', agy: 'AGY' };
// Sample choices from Desk's providers/presets.ts, independent of installed clients.
export const models = {
  agy: ['Gemini 4 Neon', 'Gemini 4 Carbon'],
  claude: ['Sonnet 4.6', 'Opus 4.6'],
  codex: ['GPT-5.4 Codex', 'GPT-5.4']
};
const standard = ['Low', 'Medium', 'High'];
export const efforts = {agy:standard, claude:standard, codex:[...standard, 'Extra High']};
export function defaultModel(agent) {
  return {agent, model:models[agent][0], effort:agent==='agy'?'Medium':'High'};
}
export const projects = {
  shop: ['Mori 商店', 'Mori Store'],
  launch: ['冬季上新', 'Winter launch'],
  support: ['帮助中心', 'Help center']
};
const title = {
  code: ['修复优惠码漏算税费', 'Fix missing tax on discounted orders'],
  tests: ['验证各站点的结账金额', 'Check totals across storefronts'],
  check: ['核对未用券订单', 'Check orders without a coupon'],
  repro: ['复现 #412 · 法国站少收 €18', 'Reproduce #412 · €18 short in France'],
  address: ['修复地址表单回填', 'Restore saved addresses'],
  tracking: ['定位异常订单', 'Trace affected orders'],
  copy: ['审核冬季系列首页文案', 'Review the winter collection headline'],
  assets: ['导出移动端首图', 'Export the mobile hero image'],
  release: ['检查上线条件', 'Check launch readiness'],
  faq: ['更新优惠码说明', 'Update the coupon FAQ'],
  mail: ['回复订单金额咨询', 'Draft a reply about the order total']
};
const results = {
  repro: ['法国站，商品 €100。输入 EU10 后，税费一栏变成了 €0，结账只收了 €90。', 'France, €100 basket. Applying EU10 zeroed the tax line and left a €90 total.'],
  address: ['返回购物车再回来，国家和邮编都能保留了。', 'The country and postcode now survive a trip back to the cart.'],
  tracking: ['异常订单都用了优惠码，最早一笔是法国站的 #1042。', 'Every affected order used a promo code. The first was order #1042 in France.'],
  check: ['同一件商品不用券收 €120，税费正常。问题只出在用券那条路径。', 'The same basket costs €120 without a coupon. Only the discount path skips tax.'],
  code: ['优惠码分支提前返回了小计。我把它接回统一计税流程，法国站这笔订单从 €90 变成了 €108。', 'The promo path returned the subtotal early. It now goes through the shared tax step. The French order went from €90 to €108.'],
  copy: ['主标题用「冬日出走」，按钮用「看新款」。小屏上标题也能排在一行。', 'Use “Winter, outside” with “Shop the collection”. The headline fits on one line on mobile.'],
  assets: ['已按 4:5 裁出竖版，背包和肩带都留在画面里。', 'The 4:5 mobile crop keeps the backpack and straps in frame.'],
  release: ['首页和商品页已就绪。结账问题 #412 还需要修复和测试，先保留发布草稿。', 'The home and product pages are ready. Hold publication until checkout issue #412 is fixed and verified.'],
  faq: ['每笔订单可用一张优惠券。输入后，结账页会列出优惠金额、税费和应付总额。', 'One coupon per order. The checkout shows the discount, tax and final total separately.'],
  mail: ['已收到你反馈的金额差异。我们正在核对订单 #1042，确认后会再发邮件。', 'Thanks for flagging the discrepancy. We’re checking order #1042 and will follow up by email.']
};
const steps = {
  code: [
    ['在 fix/412-tax 复现订单 #1042', 'Reproduce order #1042 on fix/412-tax'],
    ['找到优惠码分支的提前返回', 'Trace the early return in the promo path'],
    ['让折后小计进入计税流程', 'Send the discounted subtotal to the tax step'],
    ['对照修复前后的订单', 'Compare both versions of the receipt']
  ],
  tests: [
    ['在 test/412 建立独立用例', 'Set up independent cases on test/412'],
    ['记录法国和德国站的预期金额', 'Record expected totals in France and Germany'],
    ['用 EU10 和 EU20 复现差异', 'Reproduce with EU10 and EU20'],
    ['用修复版本复跑全部用例', 'Recheck all cases against the fix']
  ],
  check: [['读取 #1042 的购物车', 'Read the basket for #1042'], ['去掉优惠码重新结账', 'Retry without the coupon']]
};
export const ask = ['修一下 #412，再派一个人单独验证。', 'Fix #412 and have someone independently verify it.'];
export const approve = ['批准派活', 'Approve tasks'];
export const labels = {
  running: ['正在处理', 'In progress'],
  waiting: ['待审阅', 'Review'],
  completed: ['已完成', 'Completed']
};
export function task(id, agent, state, project = 'shop', name = title[id], {model, effort} = defaultModel(agent)) {
  const plan = [...(steps[id] || [])];
  return {
    id, agent, model, effort, state, project, name, plan, result: results[id],
    step: state === 'running' ? 0 : plan.length,
    replies: [], draft: '', unread: state === 'waiting'
  };
}
export function initial() {
  const channelDefaults = () => Object.fromEntries(Object.keys(projects).map(key=>[key, defaultModel('agy')]));
  const tasks = [
    task('repro', 'agy', 'waiting'), task('check', 'agy', 'running'),
    task('tracking', 'claude', 'completed'), task('address', 'codex', 'completed'),
    task('release', 'agy', 'waiting', 'launch'), task('copy', 'claude', 'waiting', 'launch'),
    task('assets', 'agy', 'completed', 'launch'), task('mail', 'claude', 'waiting', 'support'),
    task('faq', 'codex', 'completed', 'support')
  ];
  return {
    tasks, project: 'shop', pending: false, scope: new Set(),
    coordinators:channelDefaults(), quick:channelDefaults(),
    selection: {country:'FR', coupon:'EU10'},
    chats: {
      shop: [
        { me: ['上次说的地址丢失修好了吗？', 'Did we fix the address reset?'] },
        { id:'address', text:results.address },
        { me: ['客服说法国站有一笔订单少收了钱。帮我查查，先别上线冬季系列。', 'Support flagged an undercharge in France. Check it before we launch the winter collection.'] },
        { id:'tracking', text:results.tracking },
        { me: ['拿这笔订单试一下。', 'Can you reproduce it with that order?'] },
        { id:'repro', text:results.repro },
        { text:['按这笔订单的设置，折后还有 €18 税费，应收 €108。我开了工单 #412。', 'This order should include €18 tax after the discount, for €108 total. I opened issue #412.'] }
      ],
      launch: [
        { me:['冬季系列周末上，先给我看看手机上的首屏。', 'The winter collection drops this weekend. How does it look on mobile?'] },
        { id:'assets', text:results.assets }, { id:'copy', text:results.copy },
        { me:['现在可以发了吗？', 'Are we ready to publish?'] },
        { id:'release', text:results.release }
      ],
      support: [
        { me:['有顾客问，用了优惠码为什么没显示税费？', 'A customer says the tax line disappeared after applying a coupon.'] },
        { id:'mail', text:results.mail },
        { me:['先留草稿。帮助中心也写清楚优惠码怎么用。', 'Keep that as a draft. Explain the coupon rules in the help center too.'] },
        { id:'faq', text:results.faq }
      ]
    },
    drafts:{shop:'',launch:'',support:''}
  };
}
export function deliver(job, scope) {
  if (job.id === 'tests') job.result = report(scope);
  job.state = job.id === 'check' ? 'completed' : 'waiting';
  job.unread = job.state === 'waiting';
}
