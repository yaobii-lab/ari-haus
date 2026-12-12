// Re-enactment of the mobile journey and push work. Only the queue example runs here.
const specs = {
  scout:['agy',['梳理手机接手流程','Map the mobile handoff'],['从通知直达待决定的事。普通进展留在电脑上。','Link straight to the decision. Leave routine updates on desktop.']],
  design:['claude',['做出手机上能回复的第一屏','Build the mobile reply flow'],['按调研结果做小屏交互，交给审查官试用。','Turn research into a phone UI for the reviewer.']],
  backend:['codex',['接通提醒与原会话','Route alerts to the original thread'],['按任务编号去重，点开回到原会话。','Deduplicate by task and deep-link to its thread.']],
  judge:['agy',['独立验收，排查重复提醒','Review the flow and check duplicates'],['独立重放长队列，只把问题退给出错的一方。','Replay a long queue and route any issue back to its owner.']]
};
export function initMobile(state,task,defaultModel) {
  state.work.mobile={phase:0,private:false,screen:'locked',count:501};
  state.drafts.mobile='';
  state.quick.mobile=defaultModel('agy');
  state.coordinators.mobile=defaultModel('agy');
  for (const [role,[provider,title,brief]] of Object.entries(specs)) {
    const job=task('mobile-'+role,provider,role==='scout'?'completed':'queued','mobile',title);
    const short={scout:['流程调研','Research'],design:['手机交互','Mobile UI'],backend:['推送服务','Delivery'],judge:['独立验收','Review']}[role];
    Object.assign(job,{role,brief,short,result:brief});
    state.tasks.push(job);
  }
  state.chats.mobile=[
    {me:['我想把 Ari Desk 装进手机。出门后，几个项目照常跑，只有需要我拍板才叫我。点一下就能回原会话。','Put Ari Desk on my phone. Keep projects moving while I’m out. Only interrupt me for decisions and take me straight to the right thread.']},
    {id:'mobile-scout',text:['我对比了远程工作台。手机只需要走完三步，收到提醒、看清缘由、回一句。','I compared remote workspaces. The phone needs three steps. Get an alert, see the context and reply.']},
    {text:['我让前端和后端并行做，交给第三个人独立验收。先定一件事，锁屏上能露出项目名吗？','I’ll run the interface and delivery work in parallel, then hand both to an independent reviewer. Can the lock screen show the project name?']}
  ];
}
export function crew(state) {
  return Object.fromEntries(state.tasks.filter(j=>j.project==='mobile' && j.role).map(j=>[j.role,j]));
}
export function assign(state,job,config) {
  if (state.work.mobile.phase!==0 || job.state!=='queued') return false;
  Object.assign(job,config);
  return true;
}
// Compare a deliberately bounded history with keeping all still-pending IDs.
export function replay(count) {
  const queue=Array.from({length:count},(_,i)=>i);
  return [queue.slice(-500),queue].map(history=>{
    const seen=new Set(history);
    return queue.filter(id=>!seen.has(id)).length;
  });
}
function report(job,text,status='completed') {
  job.step=job.plan.length;
  job.result=text;
  job.state=status;
  job.unread=status==='waiting';
  job.replies.push({text});
}
function start(job,step) {
  job.state='running';
  job.plan=[step];
  job.step=0;
}
export function advanceMobile(state) {
  const w=state.work.mobile;
  const {design,backend,judge}=crew(state);
  const chat=state.chats.mobile;
  if (w.phase>=5) return;
  w.phase++;
  const notice=w.private?['隐藏项目名','Hide project names']:['显示项目名','Show project names'];
  switch(w.phase) {
    case 1:
      chat.push({me:[notice[0]+'，按这个分工开工。',notice[1]+'. Start with this team.']});
      start(design,['制作锁屏和回复页','Building the lock screen and reply']);
      start(backend,['把通知连到原会话','Linking the alert to its thread']);
      for (const job of [design,backend]) job.replies.push({me:notice});
      break;
    case 2:
      report(design,[notice[0]+'。点提醒后，先看到要决定的两种方案。',notice[1]+'. The alert opens two options.']);
      report(backend,['提醒携带任务编号，回复会回到同一条会话。','The alert carries a task ID so replies return to the right thread.']);
      start(judge,['重放 501 条待处理事项','Replaying 501 pending items']);
      judge.replies.push({text:[`收到 ${design.model} 的手机界面和 ${backend.model} 的通知逻辑，开始联测。`,`Testing the UI from ${design.model} with delivery from ${backend.model}.`]});
      chat.push({id:judge.id,text:judge.replies.at(-1).text});
      break;
    case 3: {
      const [extra]=replay(501);
      const problem=[`501 条旧事项重放，多发了 ${extra} 条。界面保留，我把复现步骤退给 ${backend.model} 修。`,`Replaying 501 old items raised ${extra} extra alert. The UI stands. I sent the reproduction to ${backend.model}.`];
      report(judge,problem,'queued');
      chat.push({id:judge.id,text:problem});
      backend.replies.push({text:problem});
      start(backend,['修复长队列里的重复提醒','Fixing repeated alerts in long queues']);
      break;
    }
    case 4:
      report(backend,['改成保留全部仍在等待的编号。只有事情结束了，才移除它的记录。','Keep every pending ID until its item is resolved.']);
      judge.replies.push({text:backend.result});
      start(judge,['重测旧事项和新决定','Retesting old items and a new decision']);
      break;
    case 5:
      report(judge,['复测通过。501 条旧事项没有重复提醒。现在试试一条新决定，看看能不能从手机接手。','Retest passed. No duplicates for 501 old items. Try responding to a new decision on the phone.'],'waiting');
      chat.push({id:judge.id,text:judge.result});
      break;
  }
}
