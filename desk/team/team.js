// Adapted from Ari Desk prototypes/team-avatars/badges.html, with the v2 characters.
// Creator: Yaobii <github.com/yaobii-lab>
import './avatars.js';
const {t}=window.i18n;
const {MEMBERS,build}=window.TeamAvatars;
const english={
  pm:['Project lead','Plan, delegate and check the work'],
  design:['UI designer','Make the interface feel right'],
  backend:['Backend engineer','Build and repair the service'],
  idea:['Ideator','Explore unexpected approaches'],
  scout:['Researcher','Find and verify sources'],
  editor:['Editor','Pick stories and review drafts'],
  copy:['Writer','Make the words easy to follow'],
  check:['Fact checker','Check dates, numbers and sources'],
  judge:['Reviewer','Catch failures before release'],
  you:['Decision maker','You have the final say']
};
const HAND=`<path d="M66 340V166H134V340Z" fill="#171b1a"/><path d="M60 158H140V176H60Z" fill="#f6c52f"/><g fill="#fffaf0"><path d="M58 92H142V140Q138 162 122 162H80Q60 156 58 132Z"/><rect x="57" y="46" width="19" height="70" rx="9.5"/><rect x="79" y="30" width="19" height="80" rx="9.5"/><rect x="101" y="34" width="19" height="80" rx="9.5"/><rect x="123" y="52" width="19" height="66" rx="9.5"/><rect x="28" y="84" width="21" height="66" rx="10.5" transform="rotate(-42 38 117)"/></g><path d="M78 122Q98 110 124 122M80 140Q98 130 116 138" fill="none" stroke="#d9c9ac" stroke-width="4" stroke-linecap="round"/>`;
const cord='<svg class="cord" viewBox="0 0 26 46" fill="none" stroke="#141413" stroke-width="2.5" aria-hidden="true"><path d="M13 44Q-6 12 13 2Q32 12 13 44"/></svg>';
const people=[...MEMBERS,{id:'you',name:'拍板人',duty:'点头才算数',bg:'#e5482f'}];
const member=id=>people.find(m=>m.id===id);
export const roleName=id=>t([member(id).name,english[id][0]]);
export function face(id,status='idle') {
  const m=member(id);
  const state=status==='running' ? (['judge','scout'].includes(id)?'thinking':'working') : status==='waiting'?'waiting':'idle';
  const image=id==='you'?`<svg class="ta-svg" viewBox="0 0 200 200" style="overflow:hidden">${HAND}</svg>`:build(m,{title:roleName(id)});
  return `<span aria-hidden="true" class="ta" data-state="${state}">${image}</span>`;
}
function badge(role,job,back,compact=false) {
  const m=member(role);
  const duty=t([m.duty,english[role][1]]);
  const label=roleName(role);
  const description=job?t(job.brief||job.name):duty;
  const hint=t(['翻转工牌','Flip badge']);
  return `<button type="button" data-flip="${role}" class="hang" aria-pressed="${back}" aria-label="${hint} · ${label} · ${back?description:duty}" style="--tag-color:${m.bg}">
    <span class="flip"><span class="tag-side tag-front">${cord}${face(role,job?.state)}
      <span class="sewn"><strong>${label}</strong><span>${compact?t(job.short):duty}</span></span></span>
      <span class="tag-side tag-back">${cord}<strong>${label}</strong><span>${description}</span>
      <small>${job?job.model:t(['Ari Desk 团队','Ari Desk team'])}</small></span></span></button>`;
}
export function badgeRow(state) {
  const active=state.tasks.filter(j=>j.role && j.project==='mobile' && j.role!=='scout');
  return `<li class="team-sample"><div class="proof-head"><small>${t(['本次分工 · 点工牌翻面','Team · Tap to flip'])}</small>
    <button type="button" data-action="team">${t(['全部工牌','All badges'])} →</button></div>
    <div class="badge-row">${active.map(job=>`<div>${badge(job.role,job,state.flips.has(job.role),true)}
      <button type="button" data-action="${state.work.mobile.phase===0?'assign':'open'}" data-arg="${job.id}" class="tag-model">
      <img src="./${job.agent}.svg" width="14" alt=""><span>${job.model}</span> ${state.work.mobile.phase===0?'⌄':'↗'}</button></div>`).join('')}</div></li>`;
}
export function wall(state) {
  const channel=state.coordinators[state.project];
  return `<header class="right-pane-subhead"><h2 class="right-pane-title">${t(['团队工牌','Team badges'])}</h2></header>
    <section class="badge-view"><small>${t(['点工牌翻面，查看职责和本次分工。','Flip a badge to see the role and its current assignment.'])}</small>
    <div class="badge-wall">${people.map(({id})=>{
      const job=id==='pm'?{...channel,name:['统筹频道，安排任务和交接。','Coordinate the channel and handoffs.']}:state.tasks.find(j=>j.project===state.project && j.role===id);
      return `<div>${badge(id,job,state.flips.has(id))}${job?.id?`<button type="button" class="tag-model" data-action="open" data-arg="${job.id}">${job.model} ↗</button>`:''}</div>`;
    }).join('')}</div></section>`;
}
