import { markets, discounts, money, receipt, cases, extras } from './checkout.js';
import { icons, channelMarks } from './icons.js';
import { agents, models, efforts, defaultModel, projects, labels, initial, ask, approve, task, deliver } from './simulation.js';

const { t } = window.i18n;
const $ = id => document.getElementById(id);
const mobile = matchMedia('(max-width: 760px)');
const esc = value => String(t(value)).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const btn = (action, caption, cls = 'suggested-chip', arg = '', attr = '') =>
  `<button type="button" class="${cls}" data-action="${action}" data-arg="${arg}" ${attr}>${caption}</button>`;
const icon = (action, label, name = action, cls = 'icon-btn', arg = '', attr = '') =>
  btn(action, icons[name], cls, arg, `aria-label="${esc(label)}" title="${esc(label)}" ${attr}`);
const glyph = agent => `<img src="./${agent}.svg" class="agent-glyph" width="14" height="14" alt="${agents[agent]}">`;
const find = id => state.tasks.find(job => job.id === id);
const belongs = job => job.project === state.project;
const isWorker = job => ['tests', 'code'].includes(job.id);
const verified = () => ['code','tests'].every(id=>find(id)?.state==='completed');
const launchReady = () => verified() && ['copy','assets'].every(id=>find(id).state==='completed');
const canReview = job => job.state!=='running' && !job.draftOnly &&
  (job.id!=='release' || launchReady());
const statusText = job => job.draftOnly ? t(['草稿','Draft']) : job.id==='release' && !canReview(job) ?
  t(['等待确认','Pending']) : t(labels[job.state]);
const stack = () => state.chats[state.project];
const main = $('promptInput');
const shell = $('appShell');
const dialog = $('dialog');
const pane = $('tasksPanel');
const tabs = {sessions:['会话','Sessions'],tickets:['工单','Tickets'],artifacts:['资料库','Library']};
const filters = {today:['今天','Today'],todo:['待办','To do'],done:['已解决','Resolved']};
const closeLabel = ['关闭','Close'];
const newLabel = ['新建','New'];
const searchLabel = ['搜索','Search'];
const review = ['验收','Accept'];

const undo = ['重新打开','Reopen'];
const demo = ['模拟体验','Simulation'];
let state = initial();
let detail = null;
let tab = 'sessions';
let filter = 'today';
let counter = 0;
let rail = !mobile.matches;
let panel = !mobile.matches;

function layout() {
  shell.classList.toggle('sidebar-collapsed', !rail);
  shell.classList.toggle('tasks-open', panel);
  $('sidebar').inert = !rail;
  $('rightPanel').inert = !panel;
  document.querySelector('.main-area').inert=mobile.matches && (rail || panel);
  $('shade').hidden = !mobile.matches || !(rail || panel);
  $('tasksBtn').classList.toggle('on', panel);
  $('tasksBtn').setAttribute('aria-pressed', panel);
}
function channelMark(key) {
  return `<span class="channel-mark" data-project="${key}">${channelMarks[key]}</span>`;
}
const picker = $('modelPicker');
const caret = '<span class="chip-caret" aria-hidden="true"></span>';
const modelLabel = ['模型','Model'];
const effortLabel = ['思考强度','Reasoning effort'];
const providerLabel = ['执行引擎','Agent'];
const modelText = config => [agents[config.agent],config.model,config.effort].join(' · ');
const modelChip = config => `<span class="model-name">${config.model}</span><span class="chip-sub">${config.effort}</span>`;
const trigger = (kind,content,cls,label) => btn('pick',content,cls,kind,
  `popovertarget="modelPicker" aria-haspopup="dialog" aria-label="${label}" title="${label}"`);
function channelModel() {
  const config = state.coordinators[state.project];
  const label = t(['频道模型','Channel model'])+' · '+modelText(config);
  const content = glyph(config.agent)+`<span class="channel-model-name">${config.model}</span><span class="channel-pill-caret">⌄</span>`;
  $('composerMeta').innerHTML = `<span class="meta-chip static composer-readonly-model" title="${modelText(config)}">${glyph(config.agent)}${modelChip(config)}</span>`;
  return trigger('channel',content,'channel-pill-btn channel-model-btn',label);
}
function taskModels(job) {
  const config = job || state.quick[state.project];
  const {agent} = config;
  const provider = trigger('engine',glyph(agent)+`<span>${agents[agent]}</span>`+caret,
    'meta-chip td-model-chip quick-add-provider-chip',t(providerLabel)+' · '+agents[agent]);
  return (job?'':provider)+trigger(job?'task':'quick',(job?glyph(agent):'')+modelChip(config)+caret,
    'meta-chip td-model-chip task-model-chip',t(['任务模型','Task model'])+' · '+modelText(config));
}
const pickerAnchor = () => document.querySelector('[popovertarget="modelPicker"][data-arg="'+picker.dataset.kind+'"]');
function placePicker() {
  const anchor = pickerAnchor();
  if (!anchor) return picker.hidePopover();
  const box = anchor.getBoundingClientRect();
  const top = picker.dataset.kind==='channel' ? box.bottom+6 : box.top-picker.offsetHeight-6;
  picker.style.left = Math.max(8, Math.min(box.left, innerWidth-picker.offsetWidth-8))+'px';
  picker.style.top = Math.max(8, Math.min(top, innerHeight-picker.offsetHeight-8))+'px';
}
picker.ontoggle = () => {
  if (picker.matches(':popover-open')) {
    placePicker();
    picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
};
window.addEventListener('resize',()=>{ if (picker.matches(':popover-open')) placePicker() });
function pick(kind) {
  // Native popover triggers toggle the same surface even when the anchor changes.
  if (picker.matches(':popover-open') && picker.dataset.kind!==kind) picker.hidePopover();
  const job = kind==='task' ? find(detail) : null;
  const channel = kind==='channel';
  const config = channel ? state.coordinators[state.project] : job || state.quick[state.project];
  const title = t(channel ? ['频道模型','Channel model'] : kind==='engine' ? providerLabel : ['任务模型','Task model']);
  picker.dataset.kind = kind;
  picker.setAttribute('aria-label',title);
  const option = (agent,model='') => {
    const current = agent===config.agent && (!model || model===config.model);
    return `<button type="button" class="choice" data-agent="${agent}" data-model="${model}" aria-pressed="${current}">${glyph(agent)}${model||agents[agent]}<span aria-hidden="true">✓</span></button>`;
  };
  const choices = kind==='engine' ? Object.keys(agents).map(a=>option(a)) :
    (channel?Object.keys(models):[config.agent]).flatMap(a=>models[a].map(m=>option(a,m)));
  picker.innerHTML = `<header><small>${title}</small>${icon('closePicker',closeLabel,'close')}</header>${choices.join('')}`;
  if (kind!=='engine') {
    picker.innerHTML += `<section><small>${t(effortLabel)}</small><div class="efforts">`+
      efforts[config.agent].map(e=>`<button type="button" data-effort="${e}" aria-pressed="${e===config.effort}">${e}</button>`).join('')+'</div></section>';
  }
  picker.onclick = event => {
    const button = event.target.closest('button[data-agent], button[data-effort]');
    if (!button) return;
    const {agent, model, effort} = button.dataset;
    if (agent && agent!==config.agent) Object.assign(config,defaultModel(agent));
    if (model) config.model = model;
    if (effort) config.effort = effort;
    if (channel) pickerAnchor().outerHTML = channelModel();
    else pane.querySelector('.quick-add-meta').innerHTML = taskModels(job);
    if (kind==='engine' || effort) {
      picker.hidePopover();
      pickerAnchor().focus({preventScroll:true});
    } else {
      pick(kind);
      placePicker();
      picker.querySelector('.choice[aria-pressed=true]').focus({preventScroll:true});
    }
  };
}
function nav() {
  const navItems = {new:newLabel,search:searchLabel,tickets:tabs.tickets,library:tabs.artifacts};
  $('railTopNav').innerHTML = Object.entries(navItems).map(([name,label]) =>
    btn(name, `<span class="rail-top-nav-icon">${icons[name]}</span><span class="rail-top-nav-label">${t(label)}</span>`+
      (name === 'search' ? '<kbd class="rail-top-nav-kbd">⌘K</kbd>' : ''),
    'rail-top-nav-item' + (name === 'new' ? ' is-primary' : ''))).join('');
  const rows = Object.entries(projects).map(([key,label]) => {
    const active = key === state.project ? ' active' : '';
    const count = state.tasks.filter(job => job.project === key && job.state !== 'completed').length;
    return `<div class="channel-item${active}">
      ${btn('project',channelMark(key),'channel-icon-btn',key,`aria-label="${t(label)}"`)}
      ${btn('project',`<span class="channel-text"><span class="channel-name">${t(label)}</span></span>`,'channel-row'+active,key)}
      ${count ? `<div class="channel-tail">${btn('jobs',`<span class="capsule-count">${count}</span>`,'channel-capsule is-pending-count',key)}</div>` : ''}
    </div>`;
  }).join('');
  $('sessionList').innerHTML = `<nav class="channel-list"><div class="channel-item is-all">
    ${btn('everything',`<span class="channel-icon">${icons.all}</span><span class="channel-name">${t(['全部任务','Everything'])}</span>`,'channel-row')}</div>
    <section class="channel-sec"><div class="channel-sec-bar"><span class="channel-sec-head">${t(['项目','Projects'])}</span></div>
    <div class="channel-sec-body">${rows}</div></section></nav>`;
  $('sessionHeading').innerHTML = btn('projects', `<span class="channel-pill-icon">${channelMark(state.project)}</span><span class="channel-pill-name">#${t(projects[state.project])}</span>⌄`, 'channel-pill-btn') +
    channelModel();
  $('rightPanelBar').innerHTML = '<div class="duet-pill-tabs right-switch-group">' +
    Object.entries(tabs).map(([name,label]) => icon('tab',label,name,'duet-pill-tab right-switch-tab'+(name===tab?' active':''),name,`aria-pressed="${tab===name}"`)).join('') +
    '</div><div class="right-bar-actions">'+icon('close',closeLabel)+'</div>';
  main.dataset.placeholder = t(['向 #'+t(projects[state.project])+' 发送消息','Message #'+t(projects[state.project])]);
  main.setAttribute('aria-label',main.dataset.placeholder);
  const controls = [
    ['[data-action="language"]',i18n.lang==='zh'?'EN':'中',['切换语言','Change language']],
    ['.sidebar-foot-icon-btn[data-action="rail"]',icons.sidebar,['收起侧栏','Hide sidebar']],
    ['.expand-sidebar-btn',icons.sidebar,['展开侧栏','Show sidebar']],
    ['.attach-btn',icons.plus,['新建任务','New task']],
    ['#tasksBtn',icons.tasks,['任务','Tasks']],
    ['#sendBtn',icons.send,['发送','Send']],
    ['.rail-head-btn','•••',demo]
  ];
  for (const [sel,body,label] of controls) {
    const el = document.querySelector(sel);
    el.innerHTML = body;
    el.title = t(label);
    el.setAttribute('aria-label',t(label));
  }
}
function message(entry, side=false) {
  if (entry.me) return `<div class="msg-user-wrap" data-row-gap="sent"><div class="bubble-row is-user">
    <div class="bubble-user-wrap"><div class="msg-user">${esc(entry.me)}</div><span class="bubble-tail-user"></span></div></div></div>`;
  const job = find(entry.id);
  const link = job ? btn('open',`<span class="spine-ico">${icons.thread}</span><span class="spine-title">${esc(job.name)}</span>
    `, 'turn-spine', job.id) : '';
  return `<article class="msg-assistant${side?' td-assistant':''}" data-row-gap="turn-after-sent">${link}
    <div class="prose reply-prose"><div class="bubble-row is-ai"><div class="bubble-ai-box"><p>${esc(entry.text)}</p></div></div></div></article>`;
}
function extraButtons() {
  return Object.keys(extras).filter(key=>!state.scope.has(key))
    .map(key=>btn('steer',t(extras[key]),'suggested-chip',key)).join('');
}
function suggestions() {
  if (state.project==='support') return btn('open',t(['看回复草稿','Review email']),'suggested-chip','mail')+
    btn('project',t(['追踪 #412','Track #412']),'suggested-chip','shop');
  if (state.project==='launch') return btn('open',t(['查看上线清单','Launch checklist']),'suggested-chip','release')+
    btn('project',t(['查看结账进展','Check progress']),'suggested-chip','shop');
  if (state.pending) return '';
  if (!find('code')) return btn('dispatch',t(['派人修复并验证','Assign fix and tests']))+
    btn('open',t(['看原始订单','Inspect order']),'suggested-chip','repro');
  if (verified()) return btn('open',t(['看上线清单','Launch checklist']),'suggested-chip','release')+
    btn('library',t(tabs.artifacts));
  const links=['code','tests'].map(id=>{
    const job=find(id);
    const label=id==='code' ? (job.state==='running'?['看修复进度','Track fix']:['对比订单','Compare totals']) :
      (job.state==='running'?['看测试进度','Track tests']:['看测试报告','Test report']);
    return btn('open',t(label),'suggested-chip',id);
  });
  return links.join('')+extraButtons();
}
function chat(bottom=false) {
  $('topbarAriBadge').dataset.working=state.tasks.some(j=>belongs(j)&&j.state==='running');
  const stage = $('stage');
  const nearEnd = stage.scrollHeight - stage.clientHeight - stage.scrollTop < 50;
  const oldTop = stage.scrollTop;
  $('messagesCol').innerHTML = `<time class="chat-date">${t(['今天','Today'])}</time>` +
    stack().map(row => message(row)).join('') + '<div class="suggested-reply-chips">'+suggestions()+'</div>';
  $('approval').innerHTML = state.project==='shop' && state.pending ?
    `<div class="confirm"><span>${t(['派出两项任务？','Start both tasks?'])}</span>
    ${btn('cancel',t(['取消','Cancel']))}${btn('approve',t(approve),'suggested-chip primary')}</div>` : '';
  stage.style.paddingBottom = ($('composerWrap').offsetHeight+32)+'px';
  stage.scrollTop = bottom || nearEnd ? stage.scrollHeight : oldTop;
}
function progress(job) {
  if (job.state !== 'running') return '';
  return '<span class="task-step-prog">'+job.plan.map((_,i)=>
    `<span class="task-step-seg ${i<job.step?'is-done':i===job.step?'is-current':''}"><span class="task-step-fill"></span></span>`).join('')+'</span>';
}
function row(job) {
  const {state:s,id,agent,name} = job;
  const running = s==='running';
  const done = s==='completed';
  const status = `<span class="task-status st-${s}">${running?icons.working:done?icons.done:icons.waiting}</span>`;
  const check = !canReview(job) ? '' : btn('accept',status+`<span class="task-tick-box">${icons.tick}</span>`,
    'task-tick-btn',id,`aria-label="${t(done?undo:review)} · ${esc(name)}"`);
  const meta = running ? job.plan[job.step] : done ? '' : job.result;
  const body = `${!canReview(job)?status:'<span class="task-status-spacer"></span>'}
    <span class="task-text"><span class="task-title-row"><span class="task-title">${esc(name)}</span>${job.unread?'<span class="task-unread-dot"></span>':''}</span>
    <span class="task-meta"><span class="st-word st-${s}">${statusText(job)}</span>${meta?' · '+esc(meta):''}</span></span>
    <span class="task-side"><span class="task-time">${t(['今天','Today'])}</span>
    <span class="task-side-detail">${progress(job)}<span class="task-provider">${glyph(agent)}</span></span></span>`;
  return `<li class="task-list-item"><div class="task-item-inner">${check}
    ${btn('open',body,'task-row'+(canReview(job)?' has-leading-tick':' is-running-row')+(job.unread?' is-unread':''),id)}</div></li>`;
}
function list() {
  const groups = {waiting:['需要你','Needs you'],running:['进行中','In progress'],draft:['草稿','Drafts'],completed:['已完成','Completed']};
  let items = '';
  for (const [s,label] of Object.entries(groups)) {
    if ((filter==='done' && s!=='completed') || (filter==='todo' && s==='completed')) continue;
    const jobs = state.tasks.filter(j=>belongs(j) && (j.draftOnly?'draft':j.state)===s);
    if (jobs.length) items += `<li class="tasks-layer-head"><span>${t(label)}</span><span class="tasks-layer-count">${jobs.length}</span></li>` + jobs.map(row).join('');
  }
  return items || `<li class="quiet">${t(['这里暂时没有任务','No tasks here yet'])}</li>`;
}
function editor(job) {
  const hint = t(job?['添加回复…','Add a reply…']:['添加任务草稿…','Add a task draft…']);
  return `<form id="quick" class="td-reply has-meta ${job?'':'tasks-quick-add'}">
    <div class="td-reply-editor"><textarea aria-label="${hint}" placeholder="${hint}" rows="1">${esc(job?.draft ?? state.drafts[state.project])}</textarea></div>
    <div class="td-reply-bar"><div class="quick-add-meta">
    ${taskModels(job)}
    </div>
    <button class="td-send is-subtle" aria-label="${t(['发送','Send'])}">${icons.enter}</button></div></form>`;
}
const artifacts = {
  repro: ['订单 #1042 · 应收与实收', 'Order #1042 · Expected vs. actual'],
  code: ['结账对比与代码改动', 'Checkout comparison and diff'],
  tests: ['结账回归报告', 'Checkout regression report'],
  tracking: ['异常订单明细', 'Affected orders'],
  release: ['冬季上新检查清单', 'Winter launch checklist'],
  copy: ['首页文案 · 中英双语', 'Homepage copy · Chinese and English'],
  mail: ['订单 #1042 回复草稿', 'Order #1042 · Email draft'],
  faq: ['优惠码使用指南', 'Using a promo code']
};
function records() {
  const library = tab==='artifacts';
  const header = `<header class="right-pane-subhead"><h2 class="right-pane-title">#${t(projects[state.project])} · ${t(tabs[tab])}</h2></header>`;
  const jobs=state.tasks.filter(j=>belongs(j) && !j.draftOnly);
  if (library) {
    const files=jobs.filter(job=>artifacts[job.id] && job.state!=='running').map(job=>{
      const sample=['code','repro'].includes(job.id);
      const body=`<span class="art-icon ${sample?'is-prototype':'is-document'}">${sample?icons.artifacts:icons.library}</span>
        <span class="art-main"><span class="art-title">${t(artifacts[job.id])}</span><span class="art-sub">${esc(job.result)}</span></span>${glyph(job.agent)}`;
      return '<li>'+btn('open',body,'right-artifact-row',job.id)+'</li>';
    });
    return header+'<div class="right-artifacts-groups"><ul class="right-artifact-list">'+files.join('')+'</ul></div>';
  }
  const groups=['waiting','running','completed'].map(s=>{
    const rows=jobs.filter(job=>job.state===s).map(job=>btn('open',
      `<span class="tkn-status-col st-${s}">${s==='waiting'?icons.waiting:s==='running'?icons.working:icons.done}</span>
      <span class="tkn-main"><span class="tkn-ttl">${esc(job.name)}</span>
      <span class="tkn-sub">${esc(job.plan[job.step]||job.result)}</span></span>${glyph(job.agent)}`, 'tkn-row',job.id));
    return rows.length?`<section class="tkn-grp"><h3 class="right-artifact-group-title">${t(labels[s])} · ${rows.length}</h3>${rows.join('')}</section>`:'';
  });
  return header+'<div class="tkn-groups">'+groups.join('')+'</div>';
}
function renderPanel(reset=false) {
  const job = find(detail);
  const key = [state.project,tab,detail,i18n.lang].join('/');
  if (!job && tab!=='sessions') {
    delete pane.dataset.detailKey;
    const scrollTop = pane.lastElementChild?.scrollTop || 0;
    pane.innerHTML=records();
    if(pane.dataset.view===key) pane.lastElementChild.scrollTop=scrollTop;
    pane.dataset.view=key;
    return;
  }
  if (reset || pane.dataset.view!==key) {
    pane.dataset.view = key;
    if (job) {
      pane.dataset.detailKey = job.id;
      pane.innerHTML = `<header class="td-head"><div class="td-head-left">
        ${icon('back',t(['返回','Back']))}<div class="td-heading"><h2 class="td-title">${esc(job.name)}</h2><div id="summary" class="td-head-sub-row"></div></div>
        </div><div class="td-head-right">${icon('close',closeLabel)}</div></header>
        <div class="td-body"><div class="td-thread"></div></div><div class="td-footer-wrap">${editor(job)}</div>`;
    } else {
      delete pane.dataset.detailKey;
      const name = t(projects[state.project]);
      const heading = t(['#'+name+' 中的任务','Tasks in #'+name]);
      pane.innerHTML = `<header class="tasks-head"><h2 class="tasks-title">${heading}</h2></header>
        <div class="tasks-tabs"></div><ul class="tasks-list"></ul>${editor()}`;
    }
  }
  if (job) {
    $('summary').innerHTML = `<span class="td-head-status st-${job.state}">${statusText(job)} · ${agents[job.agent]}</span>`;
    const body = pane.querySelector('.td-body');
    const bottom = reset || body.scrollHeight - body.clientHeight - body.scrollTop < 60;
    pane.querySelector('.td-thread').innerHTML = thread(job);
    if (bottom) body.scrollTop = body.scrollHeight;
  } else {
    pane.querySelector('.tasks-tabs').innerHTML =
      Object.entries(filters).map(([key,label])=>btn('filter',t(label),'tasks-tab'+(filter===key?' active':''),key)).join('');
    pane.querySelector('.tasks-list').innerHTML = list();
  }
}

function couponName(code) {
  return code==='NONE' ? t(['不用券','No coupon']) : code;
}
function receiptView(job) {
  const {country,coupon}=state.selection;
  const bill=receipt(country,coupon);
  const fixed=job.id==='code';
  const market=markets[country];
  const options=(keys,selected,label)=>keys.map(k=>
    `<option value="${k}" ${k===selected?'selected':''}>${label(k)}</option>`).join('');
  const line=(name,old,value,cls='')=>`<tr class="${cls}"><th scope="row">${t(name)}</th><td>${old}</td><td>${value}</td></tr>`;
  const difference=bill.expected-bill.before;
  const diff=fixed ? `<details class="changes" ${job.diff?'open':''}><summary>${t(['查看代码改动','View changes'])}</summary>
    <code>checkout/total.ts</code><pre><del>− if (promo) return discounted;</del>
<ins>+ const net = promo ? discounted : subtotal;
+ return net + taxFor(net, region);</ins></pre></details>`:'';
  return `<section class="sample receipt">
    <div class="proof-head"><strong>${t(fixed?['结账对比','Checkout comparison']:['复现订单','Reproduce order'])}</strong><small>Mori · #1042</small></div>
    <div class="receipt-picks">
      <label>${t(['站点','Market'])}<select data-field="country">${options(Object.keys(markets),country,k=>t(markets[k].name))}</select></label>
      <label>${t(['优惠码','Coupon'])}<select data-field="coupon">${options(Object.keys(discounts),coupon,couponName)}</select></label>
    </div>
    <table><thead><tr><th>${t(['订单明细','Order'])}</th><th>${t(fixed?['修复前','Before']:['实际','Actual'])}</th><th>${t(fixed?['修复后','After']:['预期','Expected'])}</th></tr></thead>
    <tbody>
      ${line(['商品','Items'],money(10000),money(10000))}
      ${line(['优惠','Discount'],(bill.discount?'−':'')+money(bill.discount),(bill.discount?'−':'')+money(bill.discount))}
      ${line(['税费 '+market.rate+'%','Tax '+market.rate+'%'],money(bill.discount?0:bill.tax),money(bill.tax),difference?'changed':'')}
      ${line(['合计','Total'],money(bill.before),money(fixed?bill.after:bill.expected),'total')}
    </tbody></table>
    <p class="evidence" role="status">${difference ? t(fixed?
      ['已补回 '+money(difference)+' 税费','Recovered '+money(difference)+' in tax']:
      ['少收 '+money(difference),'Short by '+money(difference)]) : t(['未用券，金额一致。','No coupon. Totals match.'])}</p>
    ${diff}</section>`;
}
function testView() {
  const heading=['预期','Expected'];
  const rows=cases(state.scope).map(r=>{
    const pass=r.after===r.expected;
    return `<tr><th scope="row">${r.country} · ${couponName(r.coupon)}</th><td>${money(r.expected)}</td>
      <td>${money(r.after)} <span class="${pass?'st-completed':'st-waiting'}">${pass?'✓':'×'}</span></td></tr>`;
  }).join('');
  return `<section class="sample results"><div class="proof-head"><strong>${t(['结账回归测试','Checkout regression'])}</strong><small>test/412</small></div>
    <table><thead><tr><th>${t(['用例','Case'])}</th><th>${t(heading)}</th><th>${t(['实际','Actual'])}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}
function output(job) {
  if (job.id==='tracking') {
    const orders=[['1042','FR','EU10'],['1047','DE','EU20']];
    return `<section class="sample"><strong>${t(artifacts.tracking)}</strong>
      <table><thead><tr><th>${t(['订单','Order'])}</th><th>${t(['站点','Market'])}</th><th>${t(['少收','Short'])}</th></tr></thead>
      <tbody>${orders.map(([id,country,coupon])=>{
        const bill=receipt(country,coupon);
        return `<tr><th>#${id} · ${coupon}</th><td>${t(markets[country].name)}</td><td>${money(bill.expected-bill.before)}</td></tr>`;
      }).join('')}</tbody></table></section>`;
  }
  if (job.id==='copy') {
    return `<section class="sample"><strong>${t(artifacts.copy)}</strong>
      <div class="document" lang="zh-CN"><small>标题 / 按钮</small><p>冬日出走 · 看新款</p></div>
      <div class="document" lang="en"><small>Headline / CTA</small><p>Winter, outside · Shop the collection</p></div></section>`;
  }
  if (job.id==='mail' || job.id==='faq') {
    const copy=job.id==='mail' ?
      ['你好，我们已收到你关于 #1042 的反馈。这笔订单用了 EU10，结账页没有列出税费。我们正在核对金额，确认后会邮件回复。谢谢你提醒我们。','Thanks for flagging order #1042. We see that the tax line was missing when you applied EU10. We’re checking the amount and will follow up by email.'] :
      ['在结账页选好收货国家，输入 EU10 或 EU20，再点「应用」。每笔订单只能用一张券。请在付款前核对优惠、税费和总额。如果税费行异常，请保留订单号并联系帮助中心。','Choose your shipping country at checkout, enter EU10 or EU20 and select Apply. Use one coupon per order. Check the discount, tax and total before paying. If the tax line looks wrong, keep the order number and contact support.'];
    return `<section class="sample"><strong>${t(artifacts[job.id])}</strong><p class="document">${t(copy)}</p></section>`;
  }
  if (['code','repro'].includes(job.id)) return receiptView(job);
  if (job.id==='tests') return testView();
  if (job.id==='release') {
    return '<section class="sample"><strong>'+t(['上线检查','Launch checklist'])+'</strong>'+
      ['copy','assets','code','tests'].map(id=>{
        const item=find(id);
        const done=item?.state==='completed';
        const caption=item?esc(item.name):t(id==='code'?['修复 #412','Fix #412']:['验证 #412','Test #412']);
        return btn(item?'open':'project',`<span class="${done?'st-completed':'st-waiting'}">${done?'✓':'○'}</span> ${caption}`,'choice',item?id:'shop');
      }).join('')+'</section>';
  }
  return '';
}
function thread(job) {
  const running = job.state==='running';
  const steps = job.plan.map((label,i)=>{
    const cls = i<job.step?'is-done-muted':i===job.step?'is-active':'is-pending';
    return `<li class="duet-step-row ${cls}"><span class="duet-step-icon">${i<job.step?'✓':i===job.step?'◉':'○'}</span><span class="duet-step-text">${t(label)}</span></li>`;
  }).join('');
  const actions = canReview(job) ? btn('accept',t(job.state==='completed'?undo:review),'suggested-chip',job.id) : '';
  const steer = isWorker(job) ? extraButtons() : '';
  const next = job.id==='repro' && !find('code') && !state.pending ? btn('dispatch',t(['派人修复并验证','Assign fix and tests'])) :
    isWorker(job) && verified() ? btn('open',t(['看上线清单','Launch checklist']),'suggested-chip','release') :
    isWorker(job) && job.state==='completed' ? btn('open',t(job.id==='code'?['看测试报告','Test report']:['对比订单','Compare totals']),'suggested-chip',job.id==='code'?'tests':'code') : '';
  return `<time class="chat-date">${t(['今天','Today'])}</time>` +
    message({me:job.name},true) + job.replies.map(m=>message(m,true)).join('') +
    (steps?`<div class="duet-steps-wrap" data-row-gap="box"><div class="duet-steps-card"><ol class="duet-steps-list">${steps}</ol></div></div>`:'') +
    (running?'<div class="typing-bubble"><span></span><span></span><span></span></div>':message({text:job.result},true)+output(job))+
    `<div class="suggested-reply-chips">${actions}${next}${steer}</div>`;
}
function refresh(bottom=false) {
  layout();
  nav();
  chat(bottom);
  renderPanel();
}
function advance(job) {
  if (++job.step >= job.plan.length) {
    deliver(job,state.scope);
    job.unread = job.state==='waiting' && (job.id!==detail || !panel);
    state.chats[job.project].push({id:job.id,text:job.result});
    $('status').textContent = t(job.name)+' · '+statusText(job);
  }
  if (belongs(job)) {
    if (job.state!=='running') refresh();
    else if (!detail || job.id===detail) renderPanel();
  } else if (job.state!=='running') nav();
}
function run(job) {
  clearInterval(job.timer);
  job.timer = setInterval(()=>{
    advance(job);
    if (job.state!=='running') clearInterval(job.timer);
  },job.id==='check'?3000:job.id==='tests'?2550:2100);
}
function reset() {
  state.tasks.forEach(j=>clearInterval(j.timer));
  shell.removeAttribute('style');
  state=initial();
  detail=null; tab='sessions'; filter='today';
  rail=panel=!mobile.matches;
  main.textContent='';
  inputChanged();
  if(location.hash) history.replaceState(null,'',location.pathname+location.search);
  renderPanel(true);
  refresh(true);
  run(find('check'));
}
function select(project) {
  if (project!==state.project) {
    state.drafts['main-'+state.project]=main.innerText;
    state.project=project;
    main.textContent=state.drafts['main-'+project] || '';
    inputChanged();
  }
  detail=null;
  tab='sessions'; filter='today';
  if (mobile.matches) rail=panel=false;
  refresh(true);
}
function showPane(next='sessions', id=null) {
  detail=id; panel=true; tab=next; filter='today';
  if (mobile.matches) rail=false;
  if (id) find(id).unread=false;
  refresh();
}
function openJob(id) {
  const job=find(id);
  if (!belongs(job)) select(job.project);
  showPane(tab,id);
}
function dispatch(request=ask) {
  if (state.pending || find('code')) return;
  state.pending=true;
  stack().push({me:request},{text:['Codex 在单独分支修计税逻辑。Claude 独立核对法国和德国的订单，分别试 EU10 和 EU20。','Codex will fix the tax path on a separate branch. Claude will independently check EU10 and EU20 in France and Germany.']});
  chat(true);
}
function start() {
  if (!state.pending) return;
  state.pending=false;
  const jobs = [task('code','codex','running'),task('tests','claude','running')];
  state.tasks.unshift(...jobs);
  const repro=find('repro');
  repro.state='completed';
  repro.unread=false;
  stack().push({me:approve},{text:['两边都开工了。你可以进子会话看改动，或直接告诉我还要测什么。','Both agents are working. Open either thread or tell me what else to test.']});
  jobs.forEach(run);
  if (!mobile.matches) showPane();
  refresh(true);
}
function steer(keys, original=extras[keys]) {
  const job=find('tests');
  const added=[].concat(keys).filter(k=>!state.scope.has(k));
  const previous=cases(state.scope).length;
  added.forEach(k=>state.scope.add(k));
  const count=cases(state.scope).length;
  const note=added.length ? [
    `已从 ${previous} 项扩到 ${count} 项。Claude 会复跑测试，Codex 的修复保持不变。`,
    `Expanded from ${previous} to ${count} cases. Claude will rerun them against the same fix.`
  ] : ['这组用例已经在测试里了。','Those cases are already included.'];
  stack().push({me:original},{text:note});
  job.replies.push({me:original},{text:note});
  if (added.length) {
    job.state='running';
    job.unread=false;
    job.result=null;
    job.step=Math.min(job.step,job.plan.length-2);
    job.plan[job.plan.length-1]=[`用修复版本复跑 ${count} 项测试`,`Recheck ${count} cases against the fix`];
    run(job);
    syncRelease();
  }
  refresh(true);
  scrollThread();
}
function syncRelease() {
  const release=find('release');
  const message=launchReady() ? ['文案、修复和回归测试均已确认，可交给发布负责人。尚未上线。','Copy, fix and tests approved. Ready for handoff. Nothing has been published.'] :
    verified()?['结账问题已验收，上新素材还需要确认。','Checkout verified. Launch materials still need approval.']:
      ['结账问题 #412 还没验收完，先保留发布草稿。','Hold the launch until checkout issue #412 is verified.'];
  if (release.result[0]!==message[0]) {
    release.result=message;
    release.state='waiting';
    release.unread=true;
    state.chats.launch.push({id:'release',text:message});
  }
}
function acceptJob(id) {
  const job=find(id);
  const done=job.state==='completed';
  job.state=done?'waiting':'completed';
  job.unread=false;
  const change=[(done?'已重新打开':'已验收')+'「'+job.name[0]+'」。',job.name[1] + (done?' · Reopened':' · Accepted')];
  stack().push({text:change});
  if (isWorker(job) || id==='copy' || id==='assets') syncRelease();
  if (isWorker(job) && verified()) stack().push({text:['#412 的两项结果都验过了。冬季上新的检查清单已更新，还没有发布。','Both parts of #412 are verified. The winter launch checklist is updated. Nothing has been published.']});
  refresh(true);
  scrollThread();
}
function scrollThread() {
  const body=pane.querySelector('.td-body');
  if (body) body.scrollTop=body.scrollHeight;
}
function add(text,config,project=state.project) {
  if (project!==state.project) select(project);
  const job=task('draft'+(++counter),config.agent,'waiting',project,text,config);
  job.draftOnly=true;
  job.result=['已保存为本页草稿。可以继续补充要求，刷新后清空。','Saved as a draft in this tab. Add notes here. Reloading clears drafts.'];
  state.tasks.unshift(job);
  stack().push({me:text},{id:job.id,text:job.result});
  showPane('sessions',job.id);
  chat(true);
}
function submit(text,side) {
  const job=side && find(detail);
  const shop=state.project==='shop';
  if (shop && find('tests') && (!side || (job && isWorker(job)))) {
    const keys=[];
    if (/荷兰|netherlands|dutch|\bnl\b/i.test(text)) keys.push('nl');
    if (/不用券|无券|不使用优惠|没用券|不打折|无优惠|no (promo|coupon|discount)|without (a )?(promo|coupon|discount)/i.test(text)) keys.push('control');
    if (keys.length && !/别测|不要测|不用测|跳过|skip|exclude|don't test/i.test(text)) return steer(keys,text);
  }
  if (job) {
    job.replies.push({me:text},{text:['已记到这条任务的备注里。','Added to the notes for this task.']});
    renderPanel();
    scrollThread();
  } else if (!side && shop && state.pending && /^(批准|同意|好|可以|approve|yes)/i.test(text)) {
    start();
  } else if (!side && shop && !find('code') && !state.pending && /412|结账|优惠码|漏税|派活|checkout|promo|tax/i.test(text)) {
    dispatch(text);
  } else {
    add(text,side?state.quick[state.project]:state.coordinators[state.project]);
  }
}
function inputChanged() {
  const empty=!main.innerText.trim();
  main.toggleAttribute('data-empty',empty);
  $('sendBtn').disabled=empty;
}
main.addEventListener('input',inputChanged);
$('composer').onsubmit=e=>{
  e.preventDefault();
  const text=main.innerText.trim();
  if (!text) return;
  main.textContent=''; inputChanged();
  submit(text,false);
};
pane.addEventListener('toggle',e=>{
  if (detail==='code' && e.target.isConnected && e.target.matches('.changes')) {
    find(detail).diff=e.target.open;
    if (e.target.open) scrollThread();
  }
},true);
pane.onchange=e=>{
  const field=e.target.dataset.field;
  if (!field) return;
  state.selection[field]=e.target.value;
  renderPanel();
  pane.querySelector('select[data-field="'+field+'"]').focus({preventScroll:true});
};
pane.oninput=e=>{
  if (!e.target.matches('textarea')) return;
  if (detail) find(detail).draft=e.target.value;
  else state.drafts[state.project]=e.target.value;
};
pane.onsubmit=e=>{
  e.preventDefault();
  const input=e.target.querySelector('textarea');
  const text=input.value.trim();
  if (!text) return input.focus();
  input.value='';
  if (detail) find(detail).draft='';
  else state.drafts[state.project]='';
  submit(text,true);
};
function draftFields(form, config) {
  for (const [name, choices] of [['model',models],['effort',efforts]]) {
    const field = form.elements[name];
    field.replaceChildren(...choices[config.agent].map(value=>new Option(value,value)));
    field.value = config[name];
  }
}
function popup(kind) {
  let title,body;
  if (kind==='everything') {
    title=['全部任务','Everything'];
    body=Object.entries(projects).map(([key,label])=>
      '<h3 class="right-artifact-group-title">'+t(label)+'</h3>'+
      state.tasks.filter(job=>job.project===key).map(job=>btn('open',
        glyph(job.agent)+esc(job.name)+'<small>'+statusText(job)+'</small>','choice',job.id)).join('')).join('');
  } else if (kind==='new') {
    title=['新建任务草稿','New task draft'];
    const agent = state.quick[state.project].agent;
    body=`<form id="createDraft">
      <textarea autofocus required rows="3" placeholder="${t(['要做什么？','What needs doing?'])}" aria-label="${t(newLabel)}"></textarea>
      <div><select name="project" aria-label="${t(['频道','Channel'])}">${Object.keys(projects).map(k=>`<option value="${k}" ${state.project===k?'selected':''}>${t(projects[k])}</option>`).join('')}</select>
      <select name="provider" aria-label="Agent">${Object.entries(agents).map(([k,v])=>`<option value="${k}" ${agent===k?'selected':''}>${v}</option>`).join('')}</select>
      <select name="model" aria-label="${t(modelLabel)}"></select>
      <select name="effort" aria-label="${t(effortLabel)}"></select>
      <button class="suggested-chip">${t(['保存草稿','Save draft'])}</button></div></form>`;
  } else if (kind==='search') {
    title=searchLabel;
    body=`<input id="query" type="search" autofocus aria-label="${t(title)}" placeholder="${t(['搜索所有频道的任务','Search tasks across channels'])}"><div id="results"></div>`;
  } else if (kind==='projects') {
    title=['频道','Channels'];
    body=Object.entries(projects).map(([k,v])=>btn('project',channelMark(k)+'#'+t(v),'choice',k)).join('');
  } else {
    title=demo;
    body=`<p>${t(['在模拟商店中复现 #412、派活、补测试并验收。其他任务只保存为本页草稿。刷新后重置。','Reproduce #412, assign the fix, expand test coverage and check results in a simulated store. Other tasks stay as drafts until reload.'])}</p>`+
      btn('language',i18n.lang==='zh'?'English':'中文','choice')+btn('reset',t(['重新体验','Restart demo']),'choice')+'<a class="choice" href="../">← ari.haus</a>';
  }
  dialog.innerHTML=`<header><strong>${t(title)}</strong>${icon('dismiss',closeLabel,'close')}</header>${body}`;
  dialog.setAttribute('aria-label',t(title));
  dialog.showModal();
  if (kind==='new') {
    const form=$('createDraft');
    const {provider,project,model,effort}=form.elements;
    draftFields(form,state.quick[state.project]);
    provider.onchange=()=>draftFields(form,defaultModel(provider.value));
    form.onsubmit=e=>{
      e.preventDefault();
      const text=form.querySelector('textarea').value.trim();
      if (!text) return;
      dialog.close();
      add(text,{agent:provider.value,model:model.value,effort:effort.value},project.value);
    };
  }
  if (kind==='search') {
    const query=$('query');
    query.oninput=()=>{
      const matches=state.tasks.filter(j=>[projects[j.project],j.name,j.result].map(t).join(' ').toLowerCase().includes(query.value.trim().toLowerCase()));
      $('results').innerHTML=matches.map(j=>btn('open',glyph(j.agent)+esc(j.name)+`<small>#${t(projects[j.project])}</small>`,'choice',j.id)).join('')||t(['没有匹配的任务','No matching tasks']);
    };
    query.oninput();
  }
}
const actions={
  dispatch:()=>{if(mobile.matches)panel=false;layout();dispatch()},approve:start,steer,accept:acceptJob,
  everything:()=>popup('everything'),
  cancel:()=>{state.pending=false;stack().push({text:['好，先不派。','Okay, holding off.']});chat(true)},
  rail:()=>{rail=!rail;if(mobile.matches)panel=false;layout()},
  panel:()=>{panel=!panel;if(mobile.matches)rail=false;layout()},
  close:()=>{panel=false;layout()},
  dismiss:()=>{if(mobile.matches)panel=rail=false;layout()},
  menu:()=>popup('menu'),projects:()=>popup('projects'),search:()=>popup('search'),
  pick,closePicker:()=>picker.hidePopover(),
  project:select,jobs:key=>{select(key);showPane()},open:openJob,
  tickets:()=>showPane('tickets'),library:()=>showPane('artifacts'),tab:key=>showPane(key),
  back:()=>showPane(tab),filter:key=>{filter=key;renderPanel()},
  new:()=>popup('new'),
  language:()=>i18n.set(i18n.lang==='zh'?'en':'zh'),reset,
};
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if (!button) return;
  if (dialog.open) dialog.close();
  actions[button.dataset.action](button.dataset.arg);
});
document.addEventListener('keydown',e=>{
  if (e.isComposing || dialog.open || picker.matches(':popover-open')) return;
  if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k') {
    e.preventDefault();popup('search');
  } else if (e.key==='Escape') {
    if (detail && panel) showPane(tab);
    else if (mobile.matches && rail) actions.dismiss();
    else actions.close();
  } else if (e.key==='Enter' && !e.shiftKey && (e.target===main || e.target.matches('#quick textarea'))) {
    e.preventDefault();e.target.closest('form').requestSubmit();
  }
});
for (const id of ['railResize','paneResize']) {
  const handle=$(id);
  handle.onpointerdown=e=>{
    const startX=e.clientX;
    const startWidth=handle.parentElement.getBoundingClientRect().width;
    handle.setPointerCapture(e.pointerId);
    shell.classList.add('is-resizing');
    handle.onpointermove=move=>{
      const left=id==='railResize';
      const dx=move.clientX-startX;
      const width=left?Math.max(170,Math.min(360,startWidth+dx)):Math.max(252,startWidth-dx);
      shell.style.setProperty(left?'--messages-rail-w':'--messages-pane-w',width+'px');
    };
  };
  handle.onlostpointercapture=()=>{handle.onpointermove=null;shell.classList.remove('is-resizing')};
}
mobile.onchange=()=>{rail=panel=!mobile.matches;layout();chat(true)};
new ResizeObserver(()=>{
  $('stage').style.paddingBottom=($('composerWrap').offsetHeight+32)+'px';
}).observe($('composerWrap'));
function linkedScene() {
  if (!['#steer','#harvest'].includes(location.hash)) return;
  select('shop');
  if (!find('code')) { dispatch(); start(); }
  if (location.hash==='#harvest') {
    for (const job of state.tasks.filter(isWorker)) {
      clearInterval(job.timer);
      if(job.state==='running') {
        job.step=job.plan.length-1;
        advance(job);
      }
    }
    showPane();
  } else openJob('code');
}
i18n.onChange(()=>refresh(true));
window.addEventListener('hashchange',linkedScene);
linkedScene();
run(find('check'));
