import '../assets/i18n.js';
import { advanceMobile, assign } from './mobile.js';
import { mobileCard, mobileLinks, mobileOutput } from './mobile-view.js';
import { badgeRow, wall, roleName } from './team/team.js';
import { icons, channelMarks } from './icons.js';
import { agents, models, efforts, defaultModel, projects, labels, initial, task, deliver, scenes, feedback, revise } from './simulation.js';
import { preview, interact, research } from './prototypes.js';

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
const work = () => state.work[state.project];
const current = role => find(state.project+'-'+role);
const isMobileCase = job => job.project==='mobile' && !job.draftOnly;
const canReview = job => isMobileCase(job) ? job.role==='judge' && state.work.mobile.phase===5 : job.state!=='running' && !job.draftOnly;
function statusText(job) {
  if (job.draftOnly) return t(['草稿','Draft']);
  if (isMobileCase(job) && job.role==='judge' && job.state==='queued') {
    return state.work.mobile.phase===3?t(['等后端修复','Awaiting fix']):t(['等前后端交付','Awaiting both outputs']);
  }
  return t(labels[job.state]);
}
const stack = () => state.chats[state.project];
const main = $('promptInput');
const shell = $('appShell');
const dialog = $('dialog');
const pane = $('tasksPanel');
const tabs = {sessions:['会话','Sessions'],tickets:['工单','Tickets'],artifacts:['资料库','Library'],team:['团队工牌','Team badges']};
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
  if (job && isMobileCase(job)) {
    const content=glyph(agent)+modelChip(config);
    return job.state==='queued' && !work().phase ? btn('assign',content+caret,'meta-chip td-model-chip task-model-chip',job.id) :
      `<span class="meta-chip static task-model-chip" title="${modelText(job)}">${content}</span>`;
  }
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
  const navItems = {new:newLabel,search:searchLabel,tickets:tabs.tickets,library:tabs.artifacts,team:tabs.team};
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
  const source=job && isMobileCase(job) ? roleName(job.role)+' · '+job.model : job?esc(job.name):'';
  const link = job ? btn('open',`<span class="spine-ico">${icons.thread}</span><span class="spine-title">${source}</span>
    `, 'turn-spine', job.id) : '';
  return `<article class="msg-assistant${side?' td-assistant':''}" data-row-gap="turn-after-sent">${link}
    <div class="prose reply-prose"><div class="bubble-row is-ai"><div class="bubble-ai-box"><p>${esc(entry.text)}</p></div></div></div></article>`;
}
function suggestions() {
  if (state.project==='mobile') return mobileLinks(state);
  const {variant,selected,revision}=work();
  const build=current('build');
  const scene=scenes[state.project];
  const links=[];
  if (selected!==3 && variant!==3) links.push(btn('revise',t(scene.prompt),'suggested-chip','mix'));
  if (variant!==selected) {
    const name=t(scene.names[variant]);
    links.push(btn('revise',t(['选「'+name+'」','Use '+name]),'suggested-chip',variant));
  }
  if (revision && selected===variant && build.state==='waiting' && current('design').state==='waiting') {
    links.push(btn('finish',t(['就用这版','Keep this version'])));
  }
  if (revision) {
    links.push(btn('open',t(build.state==='running'?['看制作进度','See progress']:['看交互原型','Open prototype']),'suggested-chip',build.id));
  }
  if (build.state==='completed' && revision) links.push(btn('project',state.project==='mira'?'Ari Desk →':'Mira →','suggested-chip',state.project==='mira'?'desk':'mira'));
  return links.join('');
}
function chat(bottom=false) {
  $('topbarAriBadge').dataset.working=state.tasks.some(j=>belongs(j)&&j.state==='running');
  const stage = $('stage');
  const nearEnd = stage.scrollHeight - stage.clientHeight - stage.scrollTop < 50;
  const oldTop = stage.scrollTop;
  $('messagesCol').innerHTML = `<time class="chat-date">${t(['今天','Today'])}</time>` +
    stack().map(row => message(row)).join('') + (state.project==='mobile'?mobileCard(state):preview(state.project,work())) +
    '<div class="suggested-reply-chips">'+suggestions()+'</div>';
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
  const groups = {queued:['已分配','Assigned'],waiting:['需要你','Needs you'],running:['进行中','In progress'],draft:['草稿','Drafts'],completed:['已完成','Completed']};
  let items = state.project==='mobile' && filter==='today'?badgeRow(state):'';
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
const isStudy = job => job.id.endsWith('-study');
function artifactTitle(job) {
  if (isMobileCase(job)) return t(job.name);
  if (isStudy(job)) return t(job.name);
  if (job.id.endsWith('-design')) return t(['设计方向对比','Design comparison']);
  const scene=scenes[job.project];
  return t(['交互原型','Working prototype'])+' · '+(work().selected===null?t(['初稿','Draft']):t(scene.names[work().selected]));
}
function records() {
  if (tab==='team') return wall(state);
  const library = tab==='artifacts';
  const header = `<header class="right-pane-subhead"><h2 class="right-pane-title">#${t(projects[state.project])} · ${t(tabs[tab])}</h2></header>`;
  const jobs=state.tasks.filter(j=>belongs(j) && !j.draftOnly);
  if (library) {
    const files=jobs.filter(job=>!['running','queued'].includes(job.state)).map(job=>{
      const sample=!isStudy(job);
      const body=`<span class="art-icon ${sample?'is-prototype':'is-document'}">${sample?icons.artifacts:icons.library}</span>
        <span class="art-main"><span class="art-title">${artifactTitle(job)}</span><span class="art-sub">${esc(job.result)}</span></span>${glyph(job.agent)}`;
      return '<li>'+btn('open',body,'right-artifact-row',job.id)+'</li>';
    });
    return header+'<div class="right-artifacts-groups"><ul class="right-artifact-list">'+files.join('')+'</ul></div>';
  }
  const groups=['waiting','running','queued','completed'].map(s=>{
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
    $('summary').innerHTML = `<span class="td-head-status st-${job.state}">${statusText(job)} · ${job.role?roleName(job.role)+' · ':''}${agents[job.agent]}</span>`;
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
  if (job.draftOnly) return '';
  if (isMobileCase(job)) return mobileOutput(state,job);
  if (isStudy(job)) return research(job.project);
  return preview(job.project, work(), job===current('build') && work().selected!==null);
}
function thread(job) {
  const running = job.state==='running';
  const steps = job.plan.map((label,i)=>{
    const cls = i<job.step?'is-done-muted':i===job.step?'is-active':'is-pending';
    return `<li class="duet-step-row ${cls}"><span class="duet-step-icon">${i<job.step?'✓':i===job.step?'◉':'○'}</span><span class="duet-step-text">${t(label)}</span></li>`;
  }).join('');
  const actions = canReview(job) ? btn('accept',t(job.state==='completed'?undo:review),'suggested-chip',job.id) : '';
  const next = isMobileCase(job)?'': job===current('design') && !running ? suggestions() :
    isStudy(job) ? btn('open',t(['看三版原型','Compare prototypes']),'suggested-chip',current('design').id) : '';
  const replies=job.replies.at(-1)?.text===job.result?job.replies.slice(0,-1):job.replies;
  return `<time class="chat-date">${t(['今天','Today'])}</time>` +
    message({me:job.name},true) + replies.map(m=>message(m,true)).join('') +
    (steps?`<div class="duet-steps-wrap" data-row-gap="box"><div class="duet-steps-card"><ol class="duet-steps-list">${steps}</ol></div></div>`:'') +
    (running?'<div class="typing-bubble"><span></span><span></span><span></span></div>':message({text:job.result},true)+output(job))+
    `<div class="suggested-reply-chips">${next}${actions}</div>`;
}
function refresh(bottom=false) {
  layout();
  nav();
  chat(bottom);
  renderPanel();
}
function advance(job) {
  if (++job.step >= job.plan.length) {
    deliver(job);
    job.unread = job.state==='waiting' && (job.id!==detail || !panel);
    if (job.id.endsWith('-build')) state.chats[job.project].push({id:job.id,text:job.result});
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
  },1300);
}
function reset() {
  clearTimeout(state.work.mobile.timer);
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
function applyDirection(key,text) {
  const jobs=revise(state,key,text);
  jobs.forEach(run);
  panel=!mobile.matches;
  detail=null; tab='sessions'; filter='today';
  refresh(true);
}
function finish() {
  for (const role of ['design','build']) {
    const job=current(role);
    job.state='completed';
    job.unread=false;
  }
  stack().push({me:['就用这版。','Keep this version.']},{text:['设计和交互都确认了。我把定稿放进了资料库，这次体验里随时能再打开。','Design and interaction approved. Reopen the final prototype in the library during this demo.']});
  refresh(true);
}
function acceptJob(id) {
  const job=find(id);
  const done=job.state==='completed';
  job.state=done?'waiting':'completed';
  job.unread=false;
  const change=[(done?'已重新打开':'已验收')+'「'+job.name[0]+'」。',job.name[1] + (done?' · Reopened':' · Accepted')];
  stack().push({text:change});
  if (!done && !isMobileCase(job) && !isStudy(job) && work().revision && ['build','design'].every(role=>current(role).state==='completed')) {
    stack().push({text:['设计和交互都验收了。定稿在资料库里，可以随时回来继续改。','Both design and interaction are approved. Revisit the prototype in the library anytime in this tab.']});
  }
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
  if (!side && state.project==='mobile' && !work().phase && /^(开工|开始|按这个分工开工|start|go)[！!。.]?$/i.test(text)) return launchMobile();
  const key=feedback(state.project,text);
  if (key && (!side || (job && !job.draftOnly && !isStudy(job)))) return applyDirection(key,text);
  if (job) {
    job.replies.push({me:text},{text:['已记到这条任务的备注里。','Added to the notes for this task.']});
    renderPanel();
    scrollThread();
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
function launchMobile() {
  const w=state.work.mobile;
  if (w.phase) return;
  if (mobile.matches) panel=rail=false;
  detail=null; tab='sessions'; filter='today';
  function advanceCase() {
    advanceMobile(state);
    if (state.project==='mobile') {
      if (detail && isMobileCase(find(detail))) pane.querySelector('.quick-add-meta').innerHTML=taskModels(find(detail));
      refresh(true);
    }
    else nav();
    if (w.phase<5) w.timer=setTimeout(advanceCase,2200);
  }
  advanceCase();
}
function popup(kind,job) {
  let title,body;
  if (kind==='assign') {
    title=roleName(job.role)+' · '+t(job.name);
    body=`<p>${t(job.brief)}</p><form id="assignment">
      <label>${t(providerLabel)}<select name="provider">${Object.entries(agents).map(([k,v])=>`<option value="${k}" ${job.agent===k?'selected':''}>${v}</option>`).join('')}</select></label>
      <label>${t(modelLabel)}<select name="model"></select></label>
      <label>${t(effortLabel)}<select name="effort"></select></label>
      <button class="suggested-chip">${t(['确认分配','Assign'])}</button></form>`;
  } else if (kind==='everything') {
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
    body=`<p>${t(['在 Desk Mobile 试分工、联测和手机接手。这里不会发真实推送。在 Mira 试穿搭，在 Ari Desk 试进展视图。点选方案或输入「选第二版」，看设计与开发一起更新。其他任务仅存为本页草稿，刷新后清空。','Rehearse a mobile release without sending real alerts. Try Mira’s outfits or Ari Desk’s catch-up views. Pick a direction or type “Use B” to update design and development. Other tasks stay as drafts until reload.'])}</p>`+
      btn('language',i18n.lang==='zh'?'English':'中文','choice')+btn('reset',t(['重新体验','Restart demo']),'choice')+'<a class="choice" href="../">← ari.haus</a>';
  }
  dialog.innerHTML=`<header><strong>${t(title)}</strong>${icon('dismiss',closeLabel,'close')}</header>${body}`;
  dialog.setAttribute('aria-label',t(title));
  dialog.showModal();
  if (kind==='assign') {
    const form=$('assignment');
    const {provider,model,effort}=form.elements;
    draftFields(form,job);
    provider.onchange=()=>draftFields(form,defaultModel(provider.value));
    form.onsubmit=e=>{
      e.preventDefault();
      assign(state,job,{agent:provider.value,model:model.value,effort:effort.value});
      dialog.close();
      if (detail) pane.querySelector('.quick-add-meta').innerHTML=taskModels(find(detail));
      refresh();
    };
  }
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
  team:()=>showPane('team'), assign:id=>popup('assign',find(id)),
  privacy:key=>{work().private=key==='hidden';chat(true)},
  launch:launchMobile,
  phone:key=>{
    work().screen=key;
    if (key==='note' || key==='swap') {
      const note=key==='note';
      const reply=note ? ['手机回复 · 首页先看造型便签。','From mobile · Open with the stylist’s note.'] :
        ['手机回复 · 首页直接换装。','From mobile · Start with outfit swaps.'];
      revise(state,note?'1':'0',reply,'mira').forEach(run);
    }
    refresh();
  },
  size:key=>{work().count=Number(key);refresh()},
  finish,revise:key=>applyDirection(key),accept:acceptJob,
  everything:()=>popup('everything'),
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
  const tag=e.target.closest('[data-flip]');
  if (tag) {
    const id=tag.dataset.flip;
    const back=!state.flips.has(id);
    if (back) state.flips.add(id); else state.flips.delete(id);
    tag.setAttribute('aria-pressed',back);
    tag.setAttribute('aria-label',t(['翻转工牌','Flip badge'])+' · '+tag.querySelector(back?'.tag-back':'.sewn').innerText);
    return;
  }
  const control=e.target.closest('[data-proto]');
  if (control) {
    const {proto,key}=control.dataset;
    const area=pane.contains(control)?pane:$('messagesCol');
    interact(state.project,work(),proto,key);
    chat();
    if (detail) renderPanel();
    const next=area.querySelector(`[data-proto="${proto}"][data-key="${key}"]`);
    next?.focus({preventScroll:true});
    return;
  }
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
  const key=location.hash.slice(1);
  if (key==='team') return showPane('team');
  if (Object.hasOwn(projects,key)) return select(key);
  if (!['steer','harvest'].includes(key)) return;
  select('mira');
  if (!work().revision) applyDirection('mix');
  if (key==='harvest') {
    for (const job of [current('design'),current('build')]) {
      if(job.state==='running') {
        clearInterval(job.timer);
        job.step=job.plan.length-1;
        advance(job);
      }
    }
  }
  openJob('mira-build');
}
i18n.onChange(()=>refresh(true));
window.addEventListener('hashchange',linkedScene);
linkedScene();
