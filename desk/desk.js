import { icons, channelMarks } from './icons.js';
import { agents, projects, modes, labels, initial, ask, approve, accepted, task, deliver } from './simulation.js';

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
const reminders = job => ['tone', 'code'].includes(job.id);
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
const preview = ['看预览','Preview'];
const undo = ['重新打开','Reopen'];
const demo = ['模拟体验','Simulation'];
let state = initial();
let detail = null;
let tab = 'sessions';
let filter = 'today';
let agent = 'agy';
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
    ${btn('search',`<span class="channel-icon">${icons.all}</span><span class="channel-name">Everything</span>`,'channel-row')}</div>
    <section class="channel-sec"><div class="channel-sec-bar"><span class="channel-sec-head">${t(['其他','Other'])}</span></div>
    <div class="channel-sec-body">${rows}</div></section></nav>`;
  $('sessionHeading').innerHTML = btn('projects', `<span class="channel-pill-icon">${channelMark(state.project)}</span><span class="channel-pill-name">#${t(projects[state.project])}</span>⌄`, 'channel-pill-btn') +
    `<span class="channel-pill-btn channel-model-btn">${glyph('agy')}</span>`;
  $('rightPanelBar').innerHTML = '<div class="duet-pill-tabs right-switch-group">' +
    Object.entries(tabs).map(([name,label]) => icon('tab',label,name,'duet-pill-tab right-switch-tab'+(name===tab?' active':''),name,`aria-pressed="${tab===name}"`)).join('') +
    '</div><div class="right-bar-actions">'+icon('close',closeLabel)+'</div>';
  $('composerMeta').innerHTML = `<span class="meta-chip static composer-readonly-model">${glyph('claude')} Claude</span>`;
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
    <span class="spine-status st-${job.state}"> · ${t(labels[job.state])}</span>`, 'turn-spine', job.id) : '';
  return `<article class="msg-assistant${side?' td-assistant':''}" data-row-gap="turn-after-sent">${link}
    <div class="prose reply-prose"><div class="bubble-row is-ai"><div class="bubble-ai-box"><p>${esc(entry.text)}</p></div></div></div></article>`;
}
function suggestions() {
  if (state.project !== 'leaf') return btn('open',t(['查看野餐清单','Review picnic list']),'suggested-chip','picnic');
  if (state.pending) return '';
  const code = find('code');
  if (!code) return btn('dispatch',t(['派给 Claude 和 Codex','Send to Claude and Codex'])) +
    btn('open',t(['先看植物卡片','See plant cards']),'suggested-chip','card');
  const steer = ['evening','rain','each'].filter(m => m !== state.mode).map(m => btn('steer',t(modes[m]),'suggested-chip',m)).join('');
  return btn('open',t(code.state==='running'?['看实现进度','Track implementation']:preview),'suggested-chip','code') +
    (state.tasks.filter(reminders).every(j=>j.state==='completed') ? btn('library',t(tabs.artifacts)) : steer);
}
function chat(bottom=false) {
  $('topbarAriBadge').dataset.working=state.tasks.some(j=>belongs(j)&&j.state==='running');
  const stage = $('stage');
  const nearEnd = stage.scrollHeight - stage.clientHeight - stage.scrollTop < 50;
  const oldTop = stage.scrollTop;
  $('messagesCol').innerHTML = `<time class="chat-date">${t(['今天','Today'])}</time>` +
    stack().map(row => message(row)).join('') + '<div class="suggested-reply-chips">'+suggestions()+'</div>';
  $('approval').innerHTML = state.project==='leaf' && state.pending ?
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
  const check = running ? '' : btn('accept',status+`<span class="task-tick-box">${icons.tick}</span>`,
    'task-tick-btn',id,`aria-label="${t(done?undo:review)} · ${esc(name)}"`);
  const meta = running ? job.plan[job.step] : done ? '' : job.result;
  const body = `${running?status:'<span class="task-status-spacer"></span>'}
    <span class="task-text"><span class="task-title-row"><span class="task-title">${esc(name)}</span>${job.unread?'<span class="task-unread-dot"></span>':''}</span>
    <span class="task-meta"><span class="st-word st-${s}">${t(labels[s])}</span>${meta?' · '+esc(meta):''}</span></span>
    <span class="task-side"><span class="task-time">${t(['今天','Today'])}</span>
    <span class="task-side-detail">${progress(job)}<span class="task-provider">${glyph(agent)}</span></span></span>`;
  return `<li class="task-list-item"><div class="task-item-inner">${check}
    ${btn('open',body,'task-row'+(running?' is-running-row':' has-leading-tick')+(job.unread?' is-unread':''),id)}</div></li>`;
}
function list() {
  const groups = {waiting:['需要你','Needs you'],running:['进行中','In progress'],completed:['已完成','Completed']};
  let items = '';
  for (const [s,label] of Object.entries(groups)) {
    if ((filter==='done' && s!=='completed') || (filter==='todo' && s==='completed')) continue;
    const jobs = state.tasks.filter(j=>belongs(j) && j.state===s);
    if (jobs.length) items += `<li class="tasks-layer-head"><span>${t(label)}</span><span class="tasks-layer-count">${jobs.length}</span></li>` + jobs.map(row).join('');
  }
  return items || `<li class="quiet">${t(['这里暂时没有任务','No tasks here yet'])}</li>`;
}
function editor(job) {
  const provider = job?.agent || agent;
  const hint = t(job?['添加回复…','Add a reply…']:['添加任务…','Add a task…']);
  const engine = glyph(provider) + ' '+agents[provider];
  return `<form id="quick" class="td-reply has-meta ${job?'':'tasks-quick-add'}">
    <div class="td-reply-editor"><textarea aria-label="${hint}" placeholder="${hint}" rows="${job?1:5}">${esc(job?.draft ?? state.drafts[state.project])}</textarea></div>
    <div class="td-reply-bar"><div class="quick-add-meta">
    ${job?'<span class="meta-chip static">'+engine+'</span>':btn('engine',engine+' ⌄','meta-chip td-model-chip quick-add-provider-chip')}
    <span class="meta-chip static">${t(demo)}</span></div>
    <button class="td-send is-subtle" aria-label="${t(['发送','Send'])}">${icons.enter}</button></div></form>`;
}
function records() {
  const library = tab==='artifacts';
  const header = `<header class="right-pane-subhead"><h2 class="right-pane-title">#${t(projects[state.project])} · ${t(tabs[tab])}</h2></header>`;
  const jobs=state.tasks.filter(belongs);
  if (library) {
    const files=jobs.filter(job=>job.result && job.state!=='running').map(job=>{
      const sample=['code','card'].includes(job.id);
      const body=`<span class="art-icon ${sample?'is-prototype':'is-document'}">${sample?icons.artifacts:icons.library}</span>
        <span class="art-main"><span class="art-title">${esc(job.name)}</span><span class="art-sub">${esc(job.result)}</span></span>${glyph(job.agent)}`;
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
  const key = [state.project,tab,detail,i18n.lang,agent].join('/');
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
    $('summary').innerHTML = `<span class="td-head-status st-${job.state}">${t(labels[job.state])} · ${agents[job.agent]}</span>`;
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

function output(job) {
  if (job.id !== 'code' && job.id !== 'card') return '';
  const plants = [['薄荷 · 窗台','Mint · Windowsill'],['龟背竹 · 阳台','Monstera · Balcony']];
  const code = job.id === 'code';
  if (code && state.mode==='rain') plants.pop();
  const changes = {
    rain: 'if (rainy && plant.balcony) return;\nnotify(plant, plant.nextAt);',
    evening: 'if (due.length) notify(due, "18:00");',
    each: 'due.forEach(plant => notify(plant, plant.nextAt));'
  };
  const diff = code ? `<details class="changes" ${job.diff?'open':''}><summary>${t(['查看模拟改动','View simulated changes'])}</summary>
    <code>reminder/schedule.ts</code><pre>+ ${esc(changes[state.mode])}</pre></details>` : '';
  return `<section class="sample"><strong>${t(code?modes[state.mode]:['今天要浇水','Water today'])}</strong>` +
    plants.map((plant,i) => `<div class="plant">${t(plant)}${code?btn('water',t(state.watered.has(i)?['已浇水 ✓','Watered ✓']:['浇水','Water']),'suggested-chip',i,`aria-pressed="${state.watered.has(i)}"`):'<small>'+t(i?['每周','Weekly']:['每天','Daily'])+'</small>'}</div>`).join('') + diff + '</section>';
}
function thread(job) {
  const running = job.state==='running';
  const steps = job.plan.map((label,i)=>{
    const cls = i<job.step?'is-done-muted':i===job.step?'is-active':'is-pending';
    return `<li class="duet-step-row ${cls}"><span class="duet-step-icon">${i<job.step?'✓':i===job.step?'◉':'○'}</span><span class="duet-step-text">${t(label)}</span></li>`;
  }).join('');
  const actions = running ? '' : btn('accept',t(job.state==='completed'?undo:review),'suggested-chip',job.id);
  const steer = reminders(job) ? Object.entries(modes).filter(([k])=>state.mode!==k).map(([k,m])=>btn('steer',t(m),'suggested-chip',k)).join('') : '';
  return `<time class="chat-date">${t(['今天','Today'])}</time>` +
    message({me:job.name},true) + job.replies.map(m=>message(m,true)).join('') +
    (steps?`<div class="duet-steps-wrap" data-row-gap="box"><div class="duet-steps-card"><ol class="duet-steps-list">${steps}</ol></div></div>`:'') +
    (running?'<div class="typing-bubble"><span></span><span></span><span></span></div>':message({text:job.result},true)+output(job))+
    `<div class="suggested-reply-chips">${actions}${steer}</div>`;
}
function refresh(bottom=false) {
  layout();
  nav();
  chat(bottom);
  renderPanel();
}
function advance(job) {
  if (++job.step >= job.plan.length) {
    deliver(job,state.mode);
    job.unread = job.id!==detail || !panel;
    state.chats[job.project].push({id:job.id,text:job.result});
    $('status').textContent = t(job.name)+' · '+t(labels.waiting);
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
  },job.id==='check'?5500:2400);
}
function reset() {
  state.tasks.forEach(j=>clearInterval(j.timer));
  shell.removeAttribute('style');
  state=initial();
  detail=null; tab='sessions'; filter='today'; agent='agy';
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
  stack().push({me:request},{text:['Claude 写提醒文案，Codex 做提醒预览。两边都沿用刚才的植物卡片。','Claude will write the copy and Codex will build the preview using the same plant cards.']});
  chat(true);
}
function start() {
  if (!state.pending) return;
  state.pending=false;
  const jobs = [task('tone','claude','running'),task('code','codex','running')];
  state.tasks.unshift(...jobs);
  stack().push({me:approve},{id:'tone',text:['我先写两盆植物各自的提醒。','I’ll draft one reminder for each plant.']},
    {id:'code',text:['已经开工。现在按每盆分别提醒，想换成傍晚一起发吗？','I’m starting with individual reminders. Want one evening summary instead?']});
  jobs.forEach(run);
  if (!mobile.matches) showPane();
  refresh(true);
}
function steer(mode, original=modes[mode]) {
  const note = ['文案和实现一起改。新规则是「'+modes[mode][0]+'」。','Updating copy and implementation together. '+modes[mode][1]+'.'];
  state.mode=mode;
  state.watered.clear();
  stack().push({me:original},{id:'code',text:note});
  for (const job of state.tasks.filter(reminders)) {
    job.replies.push({me:original},{text:note});
    job.state='running'; job.unread=false;
    job.step=Math.min(job.step,job.plan.length-2);
    run(job);
  }
  refresh(true);
  scrollThread();
}
function acceptJob(id) {
  const job=find(id);
  const done=job.state==='completed';
  job.state=done?'waiting':'completed';
  job.unread=false;
  stack().push({id,text:done?['重新放回「需要你」。','Returned to Needs you.']:accepted});
  refresh(true);
  scrollThread();
}
function scrollThread() {
  const body=pane.querySelector('.td-body');
  if (body) body.scrollTop=body.scrollHeight;
}
function add(text,provider) {
  const job=task('draft'+(++counter),provider,'running',state.project,text);
  state.tasks.unshift(job);
  stack().push({me:text},{id:job.id,text:['已放进 '+agents[provider]+' 的模拟任务列表。这里可以试着追问和验收，不会运行真实模型。','Added to '+agents[provider]+'’s simulated tasks. Try a follow-up or review it. No live model runs here.']});
  run(job);
  showPane();
  chat(true);
}
function submit(text,side) {
  const job=side && find(detail);
  const leaf=state.project==='leaf';
  if (leaf && (side ? job && reminders(job) : find('code'))) {
    const mode=/雨|rain/i.test(text)?'rain':/汇总|一起发|傍晚|digest|evening|together/i.test(text)?'evening':/分别|每盆|individual|per plant/i.test(text)?'each':null;
    if (mode) return steer(mode,text);
  }
  if (job) {
    job.replies.push({me:text},{text:['已把补充要求留在这条任务里。模拟体验不会自动改写交付内容。','Note added to this thread. The simulation does not rewrite the deliverable.']});
    renderPanel();
    scrollThread();
  } else if (!side && leaf && state.pending && /^(批准|同意|好|可以|approve|yes)/i.test(text)) {
    start();
  } else if (!side && leaf && !find('code') && !state.pending && /浇水|提醒|派活|water|remind/i.test(text)) {
    dispatch(text);
  } else {
    add(text,side?agent:'codex');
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
pane.oninput=e=>{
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
function popup(kind) {
  let title,body;
  if (kind==='search') {
    title=searchLabel;
    body=`<input id="query" type="search" autofocus aria-label="${t(title)}" placeholder="${t(['搜索所有频道的任务','Search tasks across channels'])}"><div id="results"></div>`;
  } else if (kind==='projects') {
    title=['频道','Channels'];
    body=Object.entries(projects).map(([k,v])=>btn('project',channelMark(k)+'#'+t(v),'choice',k)).join('');
  } else if (kind==='engine') {
    title=['选择引擎','Choose an agent'];
    body=Object.entries(agents).map(([k,v])=>btn('provider',glyph(k)+' '+v,'choice',k)).join('');
  } else {
    title=demo;
    body=`<p>${t(['项目、任务和回复均为虚构。可以改浇水提醒、添加任务、查看进度和验收。刷新后重置。','Fictional projects and scripted replies. Change the reminders, add tasks, track progress or review results. Reload to reset.'])}</p>`+
      btn('language',i18n.lang==='zh'?'English':'中文','choice')+btn('reset',t(['重新体验','Restart demo']),'choice')+'<a class="choice" href="../">← ari.haus</a>';
  }
  dialog.innerHTML=`<header><strong>${t(title)}</strong>${icon('dismiss',closeLabel,'close')}</header>${body}`;
  dialog.setAttribute('aria-label',t(title));
  dialog.showModal();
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
  dispatch:()=>dispatch(),approve:start,steer,accept:acceptJob,
  cancel:()=>{state.pending=false;stack().push({text:['好，先不派。','Okay, holding off.']});chat(true)},
  rail:()=>{rail=!rail;if(mobile.matches)panel=false;layout()},
  panel:()=>{panel=!panel;if(mobile.matches)rail=false;layout()},
  close:()=>{panel=false;layout()},
  dismiss:()=>{if(mobile.matches)panel=rail=false;layout()},
  menu:()=>popup('menu'),projects:()=>popup('projects'),search:()=>popup('search'),
  engine:()=>popup('engine'),provider:key=>{agent=key;renderPanel();pane.querySelector('textarea').focus()},
  project:select,jobs:key=>{select(key);showPane()},open:openJob,
  tickets:()=>showPane('tickets'),library:()=>showPane('artifacts'),tab:key=>showPane(key),
  back:()=>showPane(tab),filter:key=>{filter=key;renderPanel()},
  new:()=>{showPane();pane.querySelector('textarea').focus()},
  language:()=>i18n.set(i18n.lang==='zh'?'en':'zh'),reset,
  water:key=>{
    const i=Number(key);
    if(state.watered.has(i))state.watered.delete(i);else state.watered.add(i);
    renderPanel();
  }
};
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if (!button) return;
  if (dialog.open) dialog.close();
  actions[button.dataset.action](button.dataset.arg);
});
document.addEventListener('keydown',e=>{
  if (e.isComposing || dialog.open) return;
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
  select('leaf');
  if (!find('code')) { dispatch(); start(); }
  if (location.hash==='#harvest') {
    for (const job of state.tasks.filter(reminders)) {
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
