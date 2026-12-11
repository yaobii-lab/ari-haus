// All project data, replies and progress live in this tab. No API or model calls.
export const agents = { claude: 'Claude', codex: 'Codex', agy: 'AGY' };
export const projects = {
  leaf: ['叶知', 'Leafnote'],
  menu: ['周末菜单', 'Weekend menu']
};
export const modes = {
  evening: ['每天傍晚汇总一次', 'One evening summary'],
  rain: ['雨天跳过阳台的植物', 'Skip balcony plants on rainy days'],
  each: ['按每盆的时间分别提醒', 'One reminder per plant']
};
export const title = {
  tone: ['写浇水提醒文案', 'Write watering reminders'],
  code: ['实现每日浇水提醒', 'Build daily watering reminders'],
  check: ['核对浇水周期', 'Check watering intervals'],
  card: ['调整植物卡片', 'Refine plant cards'],
  names: ['整理植物名称', 'Organize plant names'],
  photo: ['压缩上传的照片', 'Compress uploaded photos'],
  picnic: ['整理野餐清单', 'Pack for the picnic'],
  lunch: ['写两人份午餐菜单', 'Plan lunch for two']
};
const results = {
  check: ['薄荷每天一次，龟背竹每周一次。今天两盆都到期了。', 'Mint is due daily and monstera weekly. Both are due today.'],
  card: ['植物名放在第一行。下面只留位置和下次浇水时间。', 'Plant name first, then location and the next watering time.'],
  names: ['首页统一使用「薄荷」和「龟背竹」，学名收进详情。', 'Use mint and monstera on the home screen. Keep botanical names in details.'],
  photo: ['照片在后台压缩，上传时也能继续编辑植物名。', 'Photos compress in the background so names stay editable during upload.'],
  picnic: ['餐布、保温杯、两套餐具。沙拉酱单独装。', 'Pack a blanket, a flask and two sets of cutlery. Bring dressing separately.'],
  lunch: ['两份蘑菇三明治，一盒橙子，一壶冰茶。', 'Two mushroom sandwiches, oranges and iced tea.']
};
const steps = {
  tone: [
    ['读首页的植物卡片', 'Read plant cards'],
    ['把提醒写成一句话', 'Draft a one-line reminder'],
    ['核对植物名和数量', 'Check names and counts']
  ],
  code: [
    ['在独立分支准备改动', 'Prepare an isolated branch'],
    ['接入每盆的浇水周期', 'Read watering intervals'],
    ['生成提醒预览', 'Build a notification preview'],
    ['检查跨天和重复提醒', 'Check midnight and duplicates']
  ],
  check: [['读植物清单', 'Read plant list'], ['核对下次浇水时间', 'Check next watering dates']],
  custom: [['读任务要求', 'Read the brief'], ['整理验收要点', 'Prepare review notes']]
};
export const ask = ['给叶知加个浇水提醒，文案和实现分开做。', 'Add watering reminders. Split the writing and implementation.'];
export const approve = ['批准派活', 'Approve tasks'];
export const accepted = ['已验收', 'Accepted'];
export const labels = {
  running: ['正在处理', 'In progress'],
  waiting: ['待审阅', 'Review'],
  completed: ['已完成', 'Completed']
};
export function task(id, agent, state, project = 'leaf', name = title[id]) {
  const plan = steps[id] || (state === 'running' ? steps.custom : []);
  return {
    id, agent, state, project, name, plan, result: results[id],
    step: state === 'running' ? 0 : plan.length,
    replies: [], draft: '', unread: state === 'waiting'
  };
}
export function initial() {
  const tasks = [
    task('card', 'claude', 'waiting'), task('check', 'agy', 'running'),
    task('names', 'agy', 'completed'), task('photo', 'codex', 'completed'),
    task('picnic', 'claude', 'waiting', 'menu'), task('lunch', 'codex', 'completed', 'menu')
  ];
  return {
    tasks, project: 'leaf', mode: 'each', watered: new Set(), pending: false,
    chats: {
      leaf: [
        { me: ['照片上传的时候，能不能让我继续填植物名？', 'Can I type a plant name while a photo uploads?'] },
        { id: 'photo', text: results.photo },
        { me: ['好，首页别放太多字，常用名就够了。', 'Good. Keep the home screen short. Common names are enough.'] },
        { id: 'names', text: results.names },
        { me: ['看看今天要浇哪几盆。', 'Which plants need water today?'] },
        { id: 'check', text: ['我在核对上次浇水的记录，先看窗台和阳台。', 'I’m checking the last watering dates for the windowsill and balcony.'] },
        { me: ['首页那两张卡片呢？', 'And the two cards on the home screen?'] },
        { id: 'card', text: results.card },
        { me: ['我总忘了浇水，能不能到时间提醒我？', 'I keep forgetting to water them. Can I get a reminder?'] },
        { text: ['可以。让 Claude 写一句提醒，Codex 在独立分支做出来。你随时能进去改要求。', 'Yes. Claude can write the copy while Codex builds it on a separate branch. You can step in at any time.'] }
      ],
      menu: [
        { me: ['周六去公园野餐，两个人。', 'Picnic in the park this Saturday, for two.'] },
        { id: 'lunch', text: results.lunch }, { id: 'picnic', text: results.picnic }
      ]
    },
    drafts: { leaf: '', menu: '' }
  };
}
export function deliver(job, mode) {
  if (job.id === 'tone') {
    job.result = {
      evening: ['傍晚好，今天轮到薄荷和龟背竹喝水了。', 'Good evening. Time to water your mint and monstera.'],
      rain: ['今天下雨，阳台交给雨水。记得看看窗台的薄荷。', 'Rain has the balcony covered. Check the mint on the windowsill.'],
      each: ['薄荷该浇水了。浇好后点一下，今天就不再提醒。', 'Time to water your mint. Tap when done to silence today’s reminder.']
    }[mode];
  } else if (job.id === 'code') {
    job.result = {
      evening: ['改成每天 18:00 汇总一条。两盆都到期时只发一次。', 'One digest at 18:00, even when both plants are due.'],
      rain: ['雨天只提醒室内植物。今天的预览已跳过阳台那盆。', 'Only indoor plants on rainy days. The preview skips the balcony today.'],
      each: ['按每盆的时间提醒。同一盆浇过后，当天不会重复提醒。', 'Remind per plant. Watered plants stay quiet for the rest of the day.']
    }[mode];
  } else if (!job.result) {
    job.result = ['已整理成任务草稿。模拟体验只演示流转，你可以补充要求或验收这条草稿。', 'Task draft ready. This simulation only models the workflow. Add a note or accept the draft.'];
  }
  job.state = 'waiting';
  job.unread = true;
}
