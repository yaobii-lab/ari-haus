import {crew,replay} from './mobile.js';
import {face,roleName} from './team/team.js';
const {t}=window.i18n;
const button=(act,arg,label,selected)=>`<button type="button" class="suggested-chip" data-action="${act}" data-arg="${arg}" ${selected===undefined?'':'aria-pressed="'+selected+'"'}>${t(label)}</button>`;
const link=(id,label)=>button('open','mobile-'+id,label);
const step=(id,label)=>button('phone',id,label);
function phone(w) {
  const locked=w.screen==='locked';
  const heading=w.private?t(['有一件事等你决定','A decision needs you']):t(['Mira · 首页方案等你决定','Mira · Choose the home screen']);
  const content=locked?`<div class="clock-time">09:41</div>
    <button type="button" class="notification" data-action="phone" data-arg="reply"><small><img src="../assets/ariari-logo.svg" width="20" alt=""> Ari Desk</small>
    <strong>${heading}</strong><span>${t(['点开，回到这条会话','Tap to open the thread'])} →</span></button>`:
    `<strong># Mira</strong><p>${t(['第一屏先看造型师便签，还是直接换装？','Open with a stylist’s note or let people swap pieces first?'])}</p>
    ${w.screen==='reply'?step('note',['先看便签','Note first'])+step('swap',['直接换装','Swap first']):
      '<p>✓ '+t(w.screen==='note'?['已回复 · 先看便签','Replied · Note first']:['已回复 · 直接换装','Replied · Swap first'])+'</p>'+button('project','mira',['看 Mira 进展','Open Mira'])+step('locked',['再试一次','Try again'])}`;
  return `<div class="phone-preview">${content}</div>`;
}
function report(w) {
  const [before,after]=replay(w.count);
  return `<div class="replay"><strong>${t(['重放旧队列','Replay old items'])}</strong>
    <div>${[500,501,600].map(n=>button('size',n,String(n),w.count===n)).join('')}</div>
    <p>${t([`重复提醒 · 修复前 ${before} 条 → 修复后 ${after} 条`,`Duplicates · Before ${before} → After ${after}`])}</p>
    <small>${t(['用最近 500 条记录模拟旧逻辑，对比保留所有待办编号。','Compare a simulated 500-item history with keeping all pending IDs.'])}</small></div>`;
}
export function mobileCard(state) {
  const w=state.work.mobile;
  const team=crew(state);
  let body='';
  if (w.phase===0) {
    body=`<div class="roster">${[team.design,team.backend,team.judge].map(j=>
      `<button type="button" data-action="assign" data-arg="${j.id}">${face(j.role)}<span>${roleName(j.role)}<small>${t(j.short)}</small></span>
      <span class="roster-model"><img alt="" width="14" src="./${j.agent}.svg">${j.model} ⌄</span></button>`).join('')}</div>
      <div class="preview-policy">${button('privacy','name',['显示项目名','Show project'],!w.private)}${button('privacy','hidden',['隐藏项目名','Hide project'],w.private)}</div>
      <div class="alert-example"><img src="../assets/ariari-logo.svg" width="22" alt="">${t(w.private?['有一件事等你决定','A decision needs you']:['Mira · 首页方案等你决定','Mira · Choose the home screen'])}</div>`;
  } else if (w.phase<5) {
    body=Object.values(team).map(j=>`<button type="button" class="handoff" data-action="open" data-arg="${j.id}">${face(j.role,j.state)}
      <span><small>${j.model} · ${roleName(j.role)}</small>${t(j.plan[j.step]||j.result)}</span></button>`).join('');
  } else body=phone(w)+report(w);
  return `<section class="prototype mobile-card"><div class="proof-head"><strong>${t(w.phase===0?['建议分工','Suggested team']:w.phase<5?['协作进展','Team activity']:['手机验收','Phone preview'])}</strong>
    <small>${t(['真实项目 · 模拟演练','Real project · Simulation'])}</small></div>${body}</section>`;
}
export function mobileLinks(state) {
  const w=state.work.mobile;
  if (!w.phase) return button('launch','',['按这个分工开工','Start with this team'])+link('scout',['案例出处','Case sources'])+button('team','',['团队工牌','Badges']);
  if (w.phase<5) return button('team','',['团队工牌','Badges'])+link('judge',['看独立审查','See review']);
  return (crew(state).judge.state==='waiting'?button('accept','mobile-judge',['验收手机版','Accept mobile version']):button('project','mira',['去看 Mira','Explore Mira']))+link('scout',['案例出处','Case sources']);
}
export function mobileOutput(state,job) {
  const w=state.work.mobile;
  if(job.role==='scout') return `<section class="sample"><strong>${t(['Ari Desk · 项目记录','Ari Desk · Project record'])}</strong>
    <p class="document">${t(['Gemini 做了远程工作台调研，Claude 实现手机新建、派活和回复，Codex 接入主屏推送并修复了长队列的重复通知。','Gemini researched remote workspaces. Claude implemented mobile chats and delegation. Codex integrated home-screen push and fixed duplicate alerts.'])}</p>
    <p class="document">Gemini · ccf72e4<br>Claude · #483<br>Codex · c8c220c / #494</p>
    <p class="document">${t(['工牌分工、审查对话、锁屏选择与交接顺序为演示改编。501 条用例来自项目测试。','Assignments, dialogue, lock-screen options and sequence are illustrative. The 501-item case comes from the project tests.'])}</p></section>`;
  if (w.phase===0) return button('assign',job.id,['调整分配','Change assignment']);
  if (job.role==='design') return phone(w);
  if ((job.role==='backend' && w.phase>=4) || (job.role==='judge' && w.phase>=5)) return report(w);
  return '';
}
