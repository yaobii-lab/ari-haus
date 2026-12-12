import { initMobile } from './mobile.js';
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
export const projects = {mobile:'Desk Mobile',mira:'Mira',desk:'Ari Desk'};
export const labels = {
  queued:['待开始','Queued'], running:['正在处理','In progress'], waiting:['待审阅','Review'], completed:['已完成','Completed']
};
export const scenes = {
  mira:{
    intro:['我想做个懂我的造型师。现在这页太像商城了。','I want a stylist who knows me. Right now the first screen feels like a shop.'],
    brief:['比如周六穿红毛衣去看展。只用我的衣橱。','I’m wearing my red sweater to a gallery on Saturday. Use what I own. No shopping.'],
    reply:['我做了三版。B 像造型师写的便签，A 可以自己换装。','Three ways to start with your red sweater. Read the stylist’s note, then try swapping a piece.'],
    names:[['自由搭配','Mix & match'],['造型便签','Stylist note'],['色彩灵感','Palette'],['可换装的便签','Interactive note']],
    mix:['保留第二版的便签，加上第一版的自由换装。','Keep the note from B and add the swaps from A.'],
    prompt:['把 A 的换装加到 B 里','Add swaps to the note'],
    follow:['我把这句话同时交给了设计和开发。试试只换鞋，上衣和下装会保留。','I sent your direction to design and development. Try changing just the shoes. The other pieces stay put.'],
    research:['为什么推荐页像商城？','Why does it feel like a shop?'],
    finding:['一屏十几件单品，还得自己想怎么搭。试试先给一整套，只换不喜欢的那件。','A grid of items leaves all the styling to you. Start with a full outfit and let people swap just the piece they dislike.'],
    evidence:[
      ['商品流','Shopping feed','每件都有价格和购买入口，没告诉我为什么适合今天。','Prices and buy buttons give no clues about what works today.'],
      ['搭配板','Outfit board','能保留喜欢的衣服，但从空白开始要做三个决定。','You can keep a favorite piece, but an empty board needs three decisions.'],
      ['造型师便签','Stylist note','先说清场合和搭配理由，再把改一件的权利还给用户。','Explain the occasion and the pairing, then let the wearer change one piece.']
    ],
    design:['试三种造型师开场','Explore three stylist openings'],
    build:['制作可交互的衣橱原型','Build the wardrobe prototype'],
    plans:[
      [['整理造型师语气','Refine the stylist’s voice'],['调整衣物和文字的位置','Balance the pieces and text']],
      [['接入九件衣物','Connect the nine pieces'],['检查换装时的选择','Check outfit selections'],['确认手机布局','Check the phone layout']]
    ],
    ready:['九件衣物已接入。切换三个方向，看看哪种最像你的造型师。','Nine pieces are ready. Try each direction to see which feels like your stylist.']
  },
  desk:{
    intro:['我出去两小时，回来有八条进展。到底哪几件事在等我？','I stepped out for two hours and came back to eight updates. What actually needs me?'],
    brief:['我想先看要我拍板的事，但也想知道每个项目做到了哪里。','Show me what needs a decision first. I still want to see how each project is going.'],
    reply:['用同一批进展做了三版。试着处理一件事，再切到另一个视图。','Here are three views of the same updates. Resolve a decision, then switch views.'],
    names:[['简报','Brief'],['待决定','Decisions'],['按项目','Projects'],['按项目决策','By project']],
    mix:['按项目分组，只显示需要我决定的事。','Group decisions by project and hide routine updates.'],
    prompt:['只看各项目待决定的事','Group just the decisions'],
    follow:['我把这条取舍交给了设计和开发。先处理一个项目，看看做完后它会不会自动收起。','Design and development have your feedback. Resolve a project’s last decision and watch its group disappear.'],
    research:['复盘离开后的八条进展','Sort eight updates after a break'],
    finding:['八条进展里，只有两条在等人选方向。其余六条是已完成或仍在跑的工作。','Only two of eight updates need a decision. Six are routine progress or finished work.'],
    evidence:[
      ['Mira','Mira','衣物图已备好、手机布局已核对、便签文案已写好。还要选一个首页。','Images, phone layout and copy are ready. Pick a home screen.'],
      ['Ari Desk','Ari Desk','搜索已修复、快捷键已验证、夜间测试进行中。还要选提醒频率。','Search and keyboard checks passed. Nightly checks are running. Choose when to notify.']
    ],
    design:['对比三种回来后的第一屏','Compare three ways to catch up'],
    build:['制作可操作的进展视图','Build a working catch-up view'],
    plans:[
      [['区分进展和决定','Separate updates from decisions'],['调整信息顺序','Order the information']],
      [['接入八条示例进展','Load eight sample updates'],['同步各视图的选择','Sync decisions across views'],['检查清空后的状态','Check the empty state']]
    ],
    ready:['三个视图共用同一组进展。做过的选择可以撤销。','The three views share the same updates. Decisions can be undone.']
  }
};
export function task(id, agent, state, project='mira', name, {model,effort}=defaultModel(agent)) {
  return {id,agent,model,effort,state,project,name,plan:[],step:0,replies:[],draft:'',unread:state==='waiting'};
}
export function initial() {
  const state={flips:new Set(),tasks:[],project:'mobile',drafts:{},chats:{},work:{},coordinators:{},quick:{}};
  initMobile(state,task,defaultModel);
  for (const [key,scene] of Object.entries(scenes)) {
    state.coordinators[key]=defaultModel('agy');
    state.quick[key]=defaultModel('agy');
    state.drafts[key]='';
    state.work[key]={variant:1,selected:null,revision:0};
    const study=task(key+'-study','agy','completed',key,scene.research);
    const design=task(key+'-design','claude','waiting',key,scene.design);
    const build=task(key+'-build','codex','completed',key,scene.build);
    study.role='scout';
    design.role='design';
    build.role='backend';
    study.result=scene.finding;
    design.result=scene.reply;
    build.result=scene.ready;
    state.tasks.push(design,build,study);
    state.chats[key]=[{me:scene.intro},{id:study.id,text:study.result},{me:scene.brief},{id:design.id,text:design.result}];
  }
  Object.assign(state.work.mira,{look:[1,0,0],outing:0,palette:0});
  state.work.desk.answers={};
  return state;
}
export function changeLook(work,slot) {
  work.look[slot]=(work.look[slot]+1)%3;
}
export function feedback(project,value) {
  if (!scenes[project]) return;
  const text=value.trim();
  if (/不要|先别|不想|不做|别用|不用|别改|别选|取消|don't|not |wait|hold off/i.test(text)) return;
  if (project==='mira' && /(便签|第二版|note|\bB\b)/i.test(text) &&
      /(换装|换一件|换鞋|swap|保留第一版的搭配|第一版的搭配方式)/i.test(text)) return 'mix';
  if (project==='desk' && /按项目|分组|by project|group/i.test(text) && /决定|决策|拍板|decision/i.test(text)) return 'mix';
  const choice=text.match(/^(?:就)?(?:选|用|保留|采用|选择)第?([一二三123])版[。！!]?$/);
  if (choice) return String('一二三123'.indexOf(choice[1])%3);
  const en=text.match(/^(?:use|choose|pick|keep) (?:option )?([abc])[.!]?$/i);
  if (en) return String('abc'.indexOf(en[1].toLowerCase()));
}
export function revise(state,key,request,project=state.project) {
  const scene=scenes[project], work=state.work[project];
  const mix=key==='mix' || key==='3';
  const index=mix?3:Number(key);
  const label=scene.names[index];
  work.variant=work.selected=index;
  if (mix) work.hasMix=true;
  work.revision++;
  const me=request || (mix?scene.mix:[`就用「${label[0]}」，做成可以试的版本。`,`Use “${label[1]}” for the working prototype.`]);
  state.chats[project].push({me},{text:mix?scene.follow:
    [`我会把「${label[0]}」同步给设计和开发，其他方案留着对比。`,`Design and development will use “${label[1]}”. The other options remain available.`]});
  return ['design','build'].map((role,i)=>{
    const job=state.tasks.find(j=>j.id===project+'-'+role);
    job.replies.push({me});
    job.plan=scene.plans[i];
    job.state='running';
    job.step=0;
    job.unread=false;
    job.result=null;
    job.delivery=i ? [`「${label[0]}」可以试了。打开原型验收。`,`“${label[1]}” is ready to try.`] :
      [`已按「${label[0]}」调整设计。原来的三版都保留了。`,`Design updated to “${label[1]}”. All three original options are saved.`];
    return job;
  });
}
export function deliver(job) {
  job.step=job.plan.length;
  job.result=job.delivery;
  job.state='waiting';
}
