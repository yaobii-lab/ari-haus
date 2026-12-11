import {scenes, changeLook} from './simulation.js';

const {t}=window.i18n;
const pieces=[
  [['米白夹克','Ivory jacket'],['红毛衣','Red sweater'],['条纹衬衫','Striped shirt']],
  [['深蓝牛仔裤','Indigo jeans'],['百褶裙','Pleated skirt'],['卡其长裤','Sand trousers']],
  [['玛丽珍鞋','Mary Janes'],['运动鞋','Trainers'],['皮靴','Ankle boots']]
];
const outfits=[[1,0,0],[1,1,1],[1,2,2]];
const palettes=[[1,1,2],[2,0,1],[0,2,0]];
const outings=[['周六看展','Gallery visit'],['逛旧书市','Book market'],['傍晚约会','Dinner date']];
const colors=[['暖栗','Chestnut'],['海盐','Sea salt'],['燕麦','Oat']];
const notes=[
  ['展厅里有点凉，带上你那件红毛衣。','Take your red sweater for the cool gallery.'],
  ['书市要逛很久，鞋子选好走的那双。','Wear your most comfortable shoes for the book stalls.'],
  ['傍晚的灯光很暖，大地色刚好。','Earth tones suit the warm evening light.']
];
const control=(action,arg,html,attr='')=>`<button type="button" data-proto="${action}" data-key="${arg}" ${attr}>${html}</button>`;
function wardrobe(work,variant) {
  const swap=variant===0 || variant===3;
  const note=variant===1 || variant===3;
  const look=swap ? work.look : note?outfits[work.outing]:palettes[work.palette];
  const name=note?outings[work.outing]:swap?['我的衣橱','My wardrobe']:colors[work.palette];
  const items=look.map((column,row)=>{
    const label=t(pieces[row][column]);
    const image=`<span class="piece row-${row} col-${column}" role="img" aria-label="${label}"></span>`;
    return swap ? control('swap',row,image+`<span>${label} ↻</span>`,`aria-label="${t(['换掉','Swap'])} ${label}"`) : image;
  }).join('');
  const tips=[
    ['裤脚卷一折，露出鞋面。','Cuff the hems to show the shoes.'],
    ['上衣只塞前面一点，留出裙子的褶。','Tuck in just the front to show the pleats.'],
    ['把腰线露出来，宽裤腿会更利落。','Show the waistband to balance the wide legs.']
  ];
  const styling=[
    [['夹克敞开穿','Leave the jacket open'],['毛衣袖子轻轻挽起','Push the sweater sleeves up'],['衬衫领口松一颗扣','Open the top shirt button']],
    [['露出玛丽珍鞋的搭扣。','show the Mary Jane straps.'],['用运动鞋收尾，走一下午也轻松。','finish with trainers for a long walk.'],['让皮靴露出一点靴筒。','let the boot shafts peek through.']]
  ];
  const line=swap ? t(styling[0][look[0]])+t(['，',', '])+t(styling[1][look[2]])+' '+t(tips[look[1]]) :
    t(notes[work.outing])+' '+t(tips[look[1]]);
  const footer=swap ? t(['点一件替换，另外两件保留','Tap a piece to swap it and keep the rest']) :
    note ? control('outing','',t(['换个场合','Next occasion'])+' →') :
    colors.map((label,i)=>control('palette',i,`<i class="tone tone-${i}"></i>${t(label)}`,`aria-pressed="${i===work.palette}"`)).join('');
  return `<div class="wardrobe mode-${variant}">
    <div class="look-heading"><em>Mira</em><span>${t(name)}</span></div>
    <div class="look">${items}</div>${note?`<p>${line}</p>`:''}
    <div class="look-controls">${footer}</div></div>`;
}
const decisions=[
  {title:'Mira',ask:['首页先给人看什么？','What opens first?'],options:[['整套搭配','An outfit'],['造型便签','A note']],
    update:['衣物图、手机版和便签文案已就绪。','Images, mobile layout and copy ready.']},
  {title:'Ari Desk',ask:['什么时候提醒我？','When should I be notified?'],options:[['需要拍板时','At decisions'],['每天一次','Once a day']],
    update:['搜索和快捷键已修复，夜间测试中。','Search and shortcuts fixed. Nightly checks running.']}
];
function catchUp(work,variant) {
  const answers=work.answers;
  const remaining=decisions.length-Object.keys(answers).length;
  const grouped=variant>=2;
  const focus=variant%2===1;
  const rows=decisions.map(({title,ask,options,update},i)=>{
    const answer=answers[i];
    if (focus && answer!==undefined) return '';
    const buttons=options.map((name,j)=>control('answer',i+'-'+j,t(name))).join('');
    const done=answer!==undefined;
    return `<div class="digest-row">
      ${grouped?`<strong>${title}</strong>`:''}
      ${!focus?`<p>${t(update)}</p>`:''}
      <div>${grouped?'':title+' · '}${t(ask)}</div>
      ${done?'✓ '+t(options[answer]):buttons}</div>`;
  }).join('');
  return `<div class="digest grouped-${grouped}">
    <div class="proof-head"><strong>${t([remaining+' 件事等你决定',remaining+' to decide'])}</strong>
    ${remaining<2?control('undo','',t(['重置选择','Reset choices'])):`<small>${t(['过去 2 小时','Last 2 hours'])}</small>`}</div>
    ${rows||`<p>✓ ${t(['都决定好了。其余六条进展在简报里。','All set. See the brief for six routine updates.'])}</p>`}</div>`;
}
export function preview(project,work,final=false) {
  const scene=scenes[project];
  const index=final?work.selected:work.variant;
  const count=work.hasMix?4:3;
  const tabs=scene.names.slice(0,count).map((name,i)=>control('variant',i,
    (i===3?'✦ ':String.fromCharCode(65+i)+' ')+t(name),`aria-pressed="${index===i}"`)).join('');
  const head=final?`<strong>${t(scene.names[index])} · v${work.revision+1}</strong>`:`<div class="directions">${tabs}</div>`;
  return `<section class="prototype" aria-label="${t(['交互原型','Interactive prototype'])}">
    ${head}${project==='mira'?wardrobe(work,index):catchUp(work,index)}</section>`;
}
export function interact(project,work,action,key) {
  switch(action) {
    case 'variant': work.variant=Number(key);break;
    case 'swap': changeLook(work,Number(key));break;
    case 'outing':
      work.outing=(work.outing+1)%outfits.length;
      if (!work.hasMix) work.look=[...outfits[work.outing]];
      break;
    case 'palette': work.palette=Number(key);break;
    case 'answer': {
      const [item,value]=key.split('-');
      work.answers[item]=Number(value);
      break;
    }
    case 'undo': work.answers={};break;
  }
}
export function research(project) {
  return `<section class="sample"><small>${t(['模拟研究笔记','Sample research notes'])}</small>`+
    scenes[project].evidence.map(([zh,en,desc,detail])=>`<div class="document"><strong>${t([zh,en])}</strong><p>${t([desc,detail])}</p></div>`).join('')+'</section>';
}
