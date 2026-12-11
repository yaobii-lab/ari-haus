/* Ari Desk 沙盒：三个剧本，全部数据虚构。Creator: Yaobii <github.com/yaobii-lab> */
(function () {
  var t = i18n.t;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 数据 ---------- */
  var PROJECT = ['叶知 · 植物浇水提醒', 'Leafnote · plant care'];
  var AGENTS = { claude: 'Claude', codex: 'Codex', agy: 'Antigravity' };

  var TASKS = {
    tone: { agent: 'claude', name: ['定提醒卡的样子和语气', 'Set the look and tone of the reminder'],
      where: 'leafnote/reminder-tone',
      steps: [['读完首页和现有提醒文案', 'Read the home screen and current copy'], ['定下卡片层级：植物名在前，动作在后', 'Card order: plant name first, action second'], ['写好三条提醒文案', 'Wrote three reminder messages'], ['交出设计说明', 'Handed over the design note']],
      result: ['语气定为「像室友顺口提一句」，不催不吓', 'Tone: a roommate mentioning it, never nagging'] },
    code: { agent: 'codex', name: ['实现每日提醒并跑测试', 'Build the daily reminder and test it'],
      where: 'leafnote/daily-reminder',
      steps: [['新开独立 worktree', 'Opened a separate worktree'], ['写提醒调度逻辑', 'Wrote the scheduling logic'], ['补时区和跨天的测试', 'Added time zone and midnight tests'], ['测试 14 / 14 通过', 'Tests 14 / 14 passed']],
      result: ['提醒按每盆植物的周期触发，跨天不会重复', 'Fires on each plant’s own cycle, no double sends'] },
    refs: { agent: 'agy', name: ['翻同类产品的提醒做法', 'Survey how similar apps remind people'],
      where: 'leafnote/research',
      steps: [['整理六款同类应用的提醒方式', 'Collected reminder patterns from six apps'], ['归纳成两种路线', 'Grouped them into two approaches']],
      result: ['多数按固定时间推送，少数攒成一次汇总', 'Most push at a fixed time, a few batch into one digest'] }
  };

  var HARVEST = [
    { id: 'onboard', agent: 'claude', name: ['新手引导改成两步', 'Onboarding cut to two steps'], proof: ['点击路径从 5 步到 2 步，附前后截图', 'Taps went from 5 to 2, before/after shots attached'] },
    { id: 'photo', agent: 'codex', name: ['照片上传不再卡住界面', 'Photo upload no longer freezes the UI'], proof: ['压缩挪到后台，测试 22 / 22 通过', 'Compression moved off the main thread, tests 22 / 22'] },
    { id: 'names', agent: 'agy', name: ['补全 80 种植物的常用名', 'Common names for 80 plants'], proof: ['有 6 个叫法存疑，已单独标出', '6 names are uncertain and flagged'] }
  ];
  var CHOICES = [
    { id: 'digest', name: ['傍晚汇总一次', 'One evening digest'], note: ['打扰少；急着浇的植物可能晚半天', 'Fewer pings; a thirsty plant may wait half a day'] },
    { id: 'each', name: ['每盆到点单独提醒', 'Ping per plant, on time'], note: ['更准时；植物多了容易被关掉通知', 'More precise; with many plants people mute it'] }
  ];

  var STEERS = [
    { id: 'quiet', text: ['别每盆都弹通知，合成傍晚一条', 'Don’t ping per plant. Send one evening summary'] },
    { id: 'skip', text: ['下雨天阳台的植物先别提醒', 'Skip balcony plants on rainy days'] }
  ];

  /* ---------- 状态 ---------- */
  var S, timers = [];
  function fresh(scene) {
    if (scene === 'dispatch') return { sent: false, approved: false, withRefs: true, progress: { tone: 0, code: 0, refs: 0 }, view: null };
    if (scene === 'harvest') return { picked: { onboard: true, photo: true, names: false }, merged: null, choice: null, decided: null, view: null };
    return { step: 1, steer: null, view: 'run', tab: 'preview', watered: {} };
  }
  var scene = 'dispatch';
  var store = {};
  var panelOpen = false, lastTrigger = null, seen = {};

  function later(ms, fn) { timers.push(setTimeout(fn, reduced ? Math.min(ms, 200) : ms)); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- 片段 ---------- */
  var isNew = function (key) { if (seen[scene + key]) return ''; seen[scene + key] = 1; return ' new'; };
  function me(key, text) { return '<div class="msg me' + isNew(key) + '">' + esc(text) + '</div>'; }
  function ari(key, html) { return '<div class="msg' + isNew(key) + '"><div class="who"><span class="dot ari"></span>Ari</div>' + html + '</div>'; }
  function btn(act, label, cls, arg) { return '<button type="button" class="' + (cls || 'ghost') + '" data-act="' + act + '"' + (arg ? ' data-arg="' + arg + '"' : '') + ' data-key="' + act + (arg || '') + '">' + label + '</button>'; }

  function activeTaskIds() { return Object.keys(TASKS).filter(function (id) { return id !== 'refs' || S.withRefs; }); }
  function done(id) { return S.progress[id] >= TASKS[id].steps.length; }
  function allDone() { return activeTaskIds().every(done); }

  function stepList(items) { return '<ul class="steps">' + items.map(function (s) { return '<li class="' + s[0] + '">' + esc(s[1]) + '</li>'; }).join('') + '</ul>'; }

  /* ---------- 场景 1：派活 ---------- */
  var ASK1 = ['给叶知加每日浇水提醒。样子和语气先定好，代码单独开分支写，别动主线。', 'Add a daily watering reminder to Leafnote. Settle the look and tone, and build it on its own branch, away from main.'];
  function feedDispatch() {
    var h = ari('hello', esc(t(['早。叶知今天想推进什么？', 'Morning. What should Leafnote move on today?'])));
    if (!S.sent) return h;
    h += me('ask', S.custom || t(ASK1));
    h += ari('plan', esc(t(['分给两个 agent，各在自己的 worktree 里做。你点头我就开工。', 'Split between agents, each in its own worktree. I’ll start when you approve.'])));
    var rows = ['tone', 'code'].map(function (id) {
      var k = TASKS[id];
      return '<div class="row"><span class="dot ' + k.agent + '"></span><div class="grow"><b>' + esc(t(k.name)) + '</b><span class="meta">' + AGENTS[k.agent] + ' · <span translate="no">' + k.where + '</span></span></div></div>';
    }).join('');
    if (!S.approved) {
      h += '<div class="card' + isNew('card') + '"><h3>' + esc(t(['派单', 'Dispatch'])) + '</h3>' + rows +
        '<label class="row"><input type="checkbox" data-act="refs" data-key="refs"' + (S.withRefs ? ' checked' : '') + '><div class="grow"><b>' + esc(t(TASKS.refs.name)) + '</b><span class="meta">' + esc(t(['顺手加上 Antigravity', 'Optionally add Antigravity'])) + '</span></div></label>' +
        '<div class="foot"><span class="meta">' + esc(t(['用你自己的订阅额度', 'Runs on your own subscriptions'])) + '</span>' + btn('approve', esc(t(['批准派单', 'Approve'])), 'primary') + '</div></div>';
    } else {
      var n = activeTaskIds().length;
      h += '<div class="receipt' + isNew('approved') + '"><span class="check" aria-hidden="true">✓</span><span class="grow">' + esc(t(['已派出 ' + n + ' 件', n + ' jobs dispatched'])) + '</span>' + btn('open', esc(t(['看进展', 'Progress'])), 'link', 'code') + '</div>';
    }
    if (S.approved && allDone()) {
      h += ari('fin', esc(t(['都做完了。代码还在单独的分支上，主线没动。', 'All finished. The code sits on its own branch; main is untouched.'])));
      h += '<div class="card' + isNew('res') + '">' + activeTaskIds().map(function (id) {
        var k = TASKS[id];
        return '<div class="row"><span class="dot ' + k.agent + '"></span><div class="grow"><b>' + esc(t(k.name)) + '</b><span class="meta">' + esc(t(k.result)) + '</span></div>' + btn('open', esc(t(['打开', 'Open'])), 'link', id) + '</div>';
      }).join('') + '<div class="foot"><span class="meta">' + esc(t(['下一步：一起过目', 'Next: review them together'])) + '</span>' + btn('goto', esc(t(['去验收', 'Review'])), 'ghost', 'harvest') + '</div></div>';
    }
    return h;
  }
  function taskCard(id) {
    var k = TASKS[id], p = S.progress[id], n = k.steps.length;
    return '<button type="button" class="task" data-act="open" data-arg="' + id + '" data-key="task' + id + '">' +
      '<span class="line1"><span class="dot ' + k.agent + (done(id) ? '' : ' live') + '"></span><b>' + esc(t(k.name)) + '</b></span>' +
      '<span class="meta">' + AGENTS[k.agent] + ' · ' + esc(done(id) ? t(['做完了', 'Done']) : t(k.steps[p])) + '</span>' +
      '<span class="bar" style="display:block"><i style="transform:scaleX(' + p / n + ')"></i></span></button>';
  }
  function panelDispatch() {
    if (!S.approved) return { title: t(['子任务', 'Jobs']), body: '<p class="empty">' + esc(t(['批准后，每个 agent 的进展会出现在这里', 'Once approved, each agent’s progress shows up here'])) + '</p>' };
    if (!S.view) return { title: t(['子任务', 'Jobs']), body: activeTaskIds().map(taskCard).join('') };
    var k = TASKS[S.view], p = S.progress[S.view];
    return { title: t(k.name), back: true, body:
      '<div><span class="tag ' + k.agent + '">' + AGENTS[k.agent] + '</span></div>' +
      '<div class="tree">' + esc(t(['独立 worktree', 'Isolated worktree'])) + '<br><code translate="no">' + k.where + '</code></div>' +
      stepList(k.steps.map(function (s, i) { return [i < p ? 'ok' : i === p ? 'now' : 'todo', t(s)]; })) +
      (done(S.view) ? '<p>' + esc(t(k.result)) + '</p>' : '') };
  }
  function tick() {
    var moved = false;
    activeTaskIds().forEach(function (id, i) {
      if (done(id)) return;
      moved = true;
      later(900 + i * 350, function () { S.progress[id]++; render(); if (!done(id)) step(id); });
    });
    function step(id) { later(id === 'code' ? 1500 : 1200, function () { S.progress[id]++; render(); if (!done(id)) step(id); }); }
    return moved;
  }

  /* ---------- 场景 2：验收 ---------- */
  function feedHarvest() {
    var h = '<div class="when">' + esc(t(['今天 09:12', 'Today 09:12'])) + '</div>';
    h += ari('sum', esc(t(['昨晚派的三件做完了，另有一件要你定。挑能判断的先处理就行。', 'Last night’s three jobs are done, and one call is yours. Handle whatever you can judge now.'])));
    var left = HARVEST.filter(function (x) { return !S.merged || S.merged.indexOf(x.id) < 0; });
    if (S.merged) {
      h += '<div class="receipt' + isNew('merged' + S.merged.length) + '"><span class="check" aria-hidden="true">✓</span><span class="grow">' +
        esc(t(['已合并 ' + S.merged.length + ' 项' + (left.length ? '，' + left.length + ' 项留着' : ''), 'Merged ' + S.merged.length + (left.length ? ', kept ' + left.length : '')])) + '</span>' +
        S.merged.map(function (id) { var x = find(HARVEST, id); return btn('open', esc(t(x.name)), 'link', id); }).join('') + '</div>';
    }
    if (left.length) {
      var count = left.filter(function (x) { return S.picked[x.id]; }).length;
      h += '<div class="card' + isNew('harvest') + '"><h3>' + esc(S.merged ? t(['还没处理', 'Still waiting']) : t(['做完了，等你验收', 'Done, waiting for review'])) + '</h3>' +
        left.map(function (x) {
          return '<div class="row"><input type="checkbox" id="pick-' + x.id + '" data-act="pick" data-arg="' + x.id + '" data-key="pick' + x.id + '"' + (S.picked[x.id] ? ' checked' : '') + '>' +
            '<label class="grow" for="pick-' + x.id + '"><b>' + esc(t(x.name)) + '</b><span class="meta">' + AGENTS[x.agent] + ' · ' + esc(t(x.proof)) + '</span></label>' + btn('open', esc(t(['打开', 'Open'])), 'link', x.id) + '</div>';
        }).join('') +
        '<div class="foot"><span class="meta">' + esc(t(['没勾的会继续留着', 'Unchecked items stay here'])) + '</span><button type="button" class="primary" data-act="merge" data-key="merge"' + (count ? '' : ' disabled') + '>' + esc(count ? t(['合并 ' + count + ' 项', 'Merge ' + count]) : t(['合并', 'Merge'])) + '</button></div></div>';
    }
    if (!S.decided) {
      h += '<div class="card' + isNew('decide') + '"><h3>' + esc(t(['要你定：浇水提醒怎么发？', 'Your call: how should reminders arrive?'])) + '</h3>' +
        CHOICES.map(function (c) {
          return '<label class="row"><input type="radio" name="choice" data-act="choose" data-arg="' + c.id + '" data-key="choose' + c.id + '"' + (S.choice === c.id ? ' checked' : '') + '><span class="grow"><b>' + esc(t(c.name)) + '</b><span class="meta">' + esc(t(c.note)) + '</span></span></label>';
        }).join('') +
        '<div class="foot"><span class="meta">' + esc(t(['之后可以改', 'You can change it later'])) + '</span><button type="button" class="primary" data-act="decide" data-key="decide"' + (S.choice ? '' : ' disabled') + '>' + esc(t(['就这样', 'Go with it'])) + '</button></div></div>';
    } else {
      h += '<div class="receipt' + isNew('decided') + '"><span class="check" aria-hidden="true">✓</span><span class="grow">' + esc(t(['提醒方式：', 'Reminders: ']) + t(find(CHOICES, S.decided).name)) + '</span>' + btn('open', esc(t(['看讨论', 'Thread'])), 'link', 'remind') + btn('undo', esc(t(['改', 'Change'])), 'link') + '</div>';
    }
    if (S.decided && !left.length) h += ari('clear', esc(t(['桌面清空了。决定已经记进各自的 Thread。', 'Desk is clear. Each decision is saved in its thread.'])));
    return h;
  }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function panelHarvest() {
    if (!S.view) return { title: 'Thread', body: '<p class="empty">' + esc(t(['点任意一项的「打开」，回到它的原讨论', 'Open any item to return to its original thread'])) + '</p>' };
    if (S.view === 'remind') {
      return { title: t(['浇水提醒怎么发', 'How reminders arrive']), body:
        me('th-r1', t(['先把两种做法的代价说清楚', 'Spell out what each option costs'])) +
        ari('th-r2', esc(t(['汇总打扰少但可能晚；单独提醒准时但容易被关。', 'A digest is calmer but later; single pings are punctual but get muted.']))) +
        (S.decided ? ari('th-r3' + S.decided, esc(t(['已定：', 'Decided: ']) + t(find(CHOICES, S.decided).name))) : '') };
    }
    var x = find(HARVEST, S.view), ok = S.merged && S.merged.indexOf(x.id) >= 0;
    return { title: t(x.name), body:
      '<div><span class="tag ' + x.agent + '">' + AGENTS[x.agent] + '</span> <span class="tag">' + esc(ok ? t(['已合并', 'Merged']) : t(['待验收', 'To review'])) + '</span></div>' +
      me('th-ask' + x.id, t(['做完告诉我怎么确认它是对的', 'When done, tell me how to check it'])) +
      stepList([['ok', t(['看了现状，先复现问题', 'Looked at the current state, reproduced the issue'])], ['ok', t(['改完并自查', 'Made the change and checked it'])], ['ok', t(x.proof)]]) +
      '<p class="meta">' + esc(t(['打开看看不算验收，回对话里勾选才算。', 'Opening this does not approve it. Tick it in the chat to merge.'])) + '</p>' };
  }

  /* ---------- 场景 3：插话 ---------- */
  function runSteps() {
    var st = S.steer, done_ = S.step;
    var base = [t(['读植物列表和提醒设置', 'Read the plant list and reminder settings']), t(['搭提醒页面', 'Built the reminder screen'])];
    var list = base.map(function (s, i) { return [i < done_ ? 'ok' : i === done_ ? 'now' : 'todo', s]; });
    var oldPlan = [t(['给每盆植物单独排通知', 'Schedule one notification per plant']), t(['写通知点开后的页面', 'Build the screen each notification opens'])];
    if (!st) return list.concat(oldPlan.map(function (s, i) { var n = i + 2; return [n < done_ ? 'ok' : n === done_ ? 'now' : 'todo', s]; }));
    var newPlan = st.id === 'skip'
      ? [t(['读本地天气，标出阳台植物', 'Read local weather, mark balcony plants']), t(['雨天跳过它们并写明原因', 'Skip them on rainy days and say why'])]
      : [t(['把当天到期的植物合成一条', 'Merge today’s due plants into one']), t(['固定在傍晚 18:30 发出', 'Send it at 6:30 pm'])];
    return list.slice(0, 2).map(function (s) { return ['ok', s[1]]; })
      .concat(oldPlan.map(function (s) { return ['cut', s]; }), [['turn', t(['收到插话，改道', 'Steered: changing course'])]],
        newPlan.map(function (s, i) { var n = i + 3; return [n < done_ ? 'ok' : n === done_ ? 'now' : 'todo', s]; }));
  }
  var steerDone = function () { return S.steer && S.step >= 5; };
  function steerText() { return S.steer.custom || t(find(STEERS, S.steer.id).text); }
  function feedSteer() {
    var h = '<div class="when">' + esc(t(['昨天 22:08', 'Yesterday 10:08 pm'])) + '</div>';
    h += me('y', t(['我养死过两盆薄荷，提醒别太凶，不然我会关掉。', 'I’ve killed two mint plants. Keep reminders gentle or I’ll turn them off.']));
    h += ari('y2', esc(t(['记下了：温和、少打扰。', 'Noted: gentle, and not often.'])));
    h += '<div class="when">' + esc(t(['今天 10:30', 'Today 10:30 am'])) + '</div>';
    h += ari('go', esc(t(['Codex 正在按这个做提醒功能。想改方向直接说，不用等它做完。', 'Codex is building the reminder with that in mind. Say so any time to change course; no need to wait.'])) + '<div>' + btn('open', esc(t(['看它在做什么', 'Watch it work'])), 'link', 'run') + '</div>');
    if (S.steer) {
      h += me('steer', steerText());
      h += ari('ack', esc(S.steer.custom
        ? t(['收到，已转给正在跑的 Codex。沙盒按「合成傍晚一条」演示改道。', 'Got it, passed to the running Codex. The sandbox demonstrates the change using the evening-summary path.'])
        : t(['收到。做好的页面保留，只换后面两步。', 'Got it. The screen stays; only the next two steps change.'])));
    }
    if (steerDone()) {
      h += '<div class="card' + isNew('out') + '"><div class="row"><span class="dot codex"></span><div class="grow"><b>' + esc(t(['提醒功能做好了', 'Reminder is ready'])) + '</b><span class="meta">' + esc(t(['已按你的插话调整', 'Adjusted as you asked'])) + '</span></div></div><div class="foot">' +
        btn('diff', esc(t(['看改动', 'Changes'])), 'ghost') + btn('preview', esc(t(['试一下', 'Try it'])), 'primary') + '</div></div>';
    }
    return h;
  }
  function panelSteer() {
    if (S.view === 'run') return { title: t(['Codex 正在做的', 'Codex at work']), body:
      '<div class="tree">' + esc(t(['独立 worktree', 'Isolated worktree'])) + '<br><code translate="no">leafnote/daily-reminder</code></div>' + stepList(runSteps()) };
    var seg = '<div class="seg">' + [['preview', ['预览', 'Preview']], ['diff', ['改动', 'Changes']]].map(function (x) {
      return '<button type="button" data-act="' + x[0] + '" data-key="seg' + x[0] + '" aria-pressed="' + (S.tab === x[0]) + '">' + esc(t(x[1])) + '</button>';
    }).join('') + '</div>';
    var skip = S.steer && S.steer.id === 'skip';
    var body;
    if (S.tab === 'preview') {
      var plants = [['mint', ['薄荷', 'Mint'], ['阳台', 'Balcony']], ['monstera', ['龟背竹', 'Monstera'], ['客厅', 'Living room']], ['succ', ['多肉', 'Succulent'], ['书桌', 'Desk']]];
      body = '<div class="phone"><h4>' + esc(t(['今天该浇水', 'Water today'])) + '</h4><div class="evening">' +
        esc(skip ? t(['今天有雨，阳台的薄荷不用浇', 'Rain today. The balcony mint can skip']) : t(['18:30 一条提醒：今天有 3 盆想喝水', '6:30 pm, one note: 3 plants are thirsty'])) + '</div>' +
        plants.filter(function (p) { return !(skip && p[0] === 'mint'); }).map(function (p) {
          var w = !!S.watered[p[0]];
          return '<div class="plant"><span><b>' + esc(t(p[1])) + '</b><span class="meta">' + esc(t(p[2])) + '</span></span><button type="button" class="water" data-act="water" data-arg="' + p[0] + '" data-key="water' + p[0] + '" aria-pressed="' + w + '">' + esc(w ? t(['浇过了', 'Watered']) : t(['浇水', 'Water'])) + '</button></div>';
        }).join('') + '</div>';
    } else {
      var lines = skip
        ? [['file', 'reminder/schedule.ts'], ['', '  const due = plants.filter(isDue)'], ['del', '- due.forEach(p => notify(p, p.nextAt))'], ['add', '+ const rainy = await forecast.isRainy(today)'], ['add', '+ due.filter(p => !(rainy && p.spot === "balcony"))'], ['add', '+    .forEach(p => notify(p, p.nextAt))']]
        : [['file', 'reminder/schedule.ts'], ['', '  const due = plants.filter(isDue)'], ['del', '- due.forEach(p => notify(p, p.nextAt))'], ['add', '+ if (due.length) {'], ['add', '+   notify(summary(due), todayAt("18:30"))'], ['add', '+ }']];
      body = '<div class="diff" tabindex="0">' + lines.map(function (l) { return '<div class="' + l[0] + '">' + esc(l[1]) + '</div>'; }).join('') + '</div>';
    }
    return { title: t(['产物', 'Output']), extra: seg, body: body };
  }
  function runSteer() {
    stopTimers();
    var limit = S.steer ? 5 : 2;
    (function next() { if (S.step < limit) later(1300, function () { S.step++; render(); next(); }); })();
  }

  /* ---------- 渲染 ---------- */
  var SCENES = {
    dispatch: { head: PROJECT, feed: feedDispatch, panel: panelDispatch },
    harvest: { head: PROJECT, feed: feedHarvest, panel: panelHarvest },
    steer: { head: PROJECT, feed: feedSteer, panel: panelSteer }
  };

  function rail() {
    var agents = '<h2>' + esc(t(['接入的 agent', 'Your agents'])) + '</h2>' + Object.keys(AGENTS).map(function (k) {
      return '<div class="item"><span class="dot ' + k + '"></span><span>' + AGENTS[k] + '</span></div>';
    }).join('');
    return '<h2>' + esc(t(['项目', 'Projects'])) + '</h2><div class="item on"><span class="dot ari"></span><span>' + esc(t(PROJECT)) + '</span></div>' +
      '<div class="item"><span class="dot"></span><span>' + esc(t(['周末菜单小程序', 'Weekend menu app'])) + '</span></div>' + agents;
  }

  function render() {
    var def = SCENES[scene];
    var active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    var feed = $('feed');
    var atBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 60;
    var oldHeight = feed.scrollHeight, oldTop = feed.scrollTop;

    $('rail').innerHTML = rail();
    $('chatHead').innerHTML = '<strong>' + esc(t(def.head)) + '</strong><span class="head-actions"><span class="only-narrow">' + btn('panel', esc(t(['侧栏', 'Side panel']))) + '</span>' + btn('reset', esc(t(['重来', 'Restart']))) + '</span>';
    feed.innerHTML = def.feed();
    if (feed.scrollHeight > oldHeight && atBottom) feed.scrollTo({ top: feed.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    else feed.scrollTop = oldTop;

    var p = def.panel(), panel = $('panel');
    var body = panel.querySelector('.panel-body'), bodyTop = body ? body.scrollTop : 0, oldTitle = panel.dataset.title;
    panel.innerHTML = '<div class="panel-head">' + (p.back ? btn('list', '←<span class="sr-only">' + esc(t(['返回', 'Back'])) + '</span>') : '') +
      '<strong>' + esc(p.title) + '</strong><span class="head-actions">' + (p.extra || '') + '<span class="close">' + btn('close', esc(t(['关闭', 'Close']))) + '</span></span></div><div class="panel-body">' + p.body + '</div>';
    panel.dataset.title = p.title;
    if (oldTitle === p.title) panel.querySelector('.panel-body').scrollTop = bodyTop;
    panel.classList.toggle('open', panelOpen);

    /* 读屏只播报最新一条，避免整段重读 */
    var last = feed.lastElementChild, said = last ? last.textContent : '';
    if ($('status').textContent !== said) $('status').textContent = said;

    /* 输入框与建议 */
    var input = $('input'), chips = '';
    if (scene === 'dispatch') {
      input.placeholder = t(['说一句你想做的事…', 'Say what you want done…']);
      if (!S.sent) input.value = input.dataset.typed || t(ASK1);
    } else if (scene === 'steer') {
      input.placeholder = S.steer ? t(['继续说…', 'Keep going…']) : t(['随时插一句…', 'Jump in any time…']);
      if (!S.steer) chips = STEERS.map(function (s) { return btn('steer', esc(t(s.text)), 'ghost', s.id); }).join('');
    } else input.placeholder = t(['回一句…', 'Reply…']);
    $('chips').innerHTML = chips;
    /* 只有能接话的时刻才放开输入框 */
    var canType = (scene === 'dispatch' && !S.sent) || (scene === 'steer' && !S.steer);
    $('composer').hidden = !canType;

    if (active) { var el = document.querySelector('[data-key="' + active + '"]'); if (el) el.focus({ preventScroll: true }); }
  }

  /* ---------- 交互 ---------- */
  function openPanel(trigger) {
    panelOpen = true;
    if (trigger && trigger.closest('.chat')) lastTrigger = trigger.dataset.key;
    render();
    var narrow = window.matchMedia('(max-width: 1100px)').matches;
    if (narrow) { var c = $('panel').querySelector('[data-act="close"]'); if (c) setTimeout(function () { c.focus({ preventScroll: true }); }, 30); }
    syncInert();
  }
  function closePanel() {
    panelOpen = false; render(); syncInert();
    var el = lastTrigger && document.querySelector('.chat [data-key="' + lastTrigger + '"]');
    if (el) el.focus({ preventScroll: true });
  }
  function syncInert() {
    var covered = panelOpen && window.matchMedia('(max-width: 1100px)').matches;
    document.querySelector('.chat').inert = covered;
  }

  var ACTS = {
    approve: function () { S.approved = true; render(); tick(); },
    refs: function (_, el) { S.withRefs = el.checked; render(); },
    open: function (arg, el) { S.view = arg; openPanel(el); },
    list: function () { S.view = null; render(); },
    close: closePanel,
    panel: function (_, el) { openPanel(el); },
    reset: function () { stopTimers(); resetScene(scene); },
    goto: function (arg) { show(arg, true); },
    pick: function (arg, el) { S.picked[arg] = el.checked; render(); },
    merge: function () {
      var ids = HARVEST.filter(function (x) { return S.picked[x.id] && (!S.merged || S.merged.indexOf(x.id) < 0); }).map(function (x) { return x.id; });
      S.merged = (S.merged || []).concat(ids); render();
    },
    choose: function (arg) { S.choice = arg; render(); },
    decide: function () { S.decided = S.choice; render(); },
    undo: function () { S.decided = null; delete seen['harvestdecide']; delete seen['harvestdecided']; render(); },
    steer: function (arg) { S.steer = { id: arg }; S.step = 3; S.view = 'run'; render(); runSteer(); },
    preview: function (_, el) { S.view = 'out'; S.tab = 'preview'; openPanel(el); },
    diff: function (_, el) { S.view = 'out'; S.tab = 'diff'; openPanel(el); },
    water: function (arg) { S.watered[arg] = !S.watered[arg]; render(); }
  };

  $('stage').addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT' || el.disabled) return;
    ACTS[el.dataset.act](el.dataset.arg, el);
  });
  $('stage').addEventListener('change', function (e) {
    var el = e.target.closest('input[data-act]');
    if (el) ACTS[el.dataset.act](el.dataset.arg, el);
  });
  $('input').addEventListener('input', function () { this.dataset.typed = this.value; });
  $('composer').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('input'), text = input.value.trim();
    if (!text) { input.focus(); return; }
    if (scene === 'dispatch') {
      /* 未改动预填内容时跟随语言；改过就原样显示 */
      S.sent = true;
      if (input.dataset.typed && text !== ASK1[0] && text !== ASK1[1]) S.custom = text;
      render();
    } else if (scene === 'steer') {
      var preset = STEERS.filter(function (s) { return s.text.indexOf(text) >= 0; })[0];
      S.steer = preset ? { id: preset.id } : { id: /雨|rain/i.test(text) ? 'skip' : 'quiet', custom: text };
      S.step = 3; S.view = 'run'; render(); runSteer();
    }
    input.value = ''; delete input.dataset.typed;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelOpen) closePanel(); });
  window.addEventListener('resize', syncInert);

  function resetScene(name) {
    Object.keys(seen).forEach(function (k) { if (k.indexOf(name) === 0) delete seen[k]; });
    store[name] = null; panelOpen = false; syncInert();
    var input = $('input'); input.value = ''; delete input.dataset.typed;
    show(name);
  }

  function show(name, moveFocus) {
    stopTimers();
    if (scene !== name) { var input = $('input'); input.value = ''; delete input.dataset.typed; }
    scene = name;
    S = store[name] || (store[name] = fresh(name));
    panelOpen = false; syncInert();
    document.querySelectorAll('[data-scene]').forEach(function (b) {
      var on = b.dataset.scene === name;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $('stage').setAttribute('aria-labelledby', 'tab-' + name);
    if (location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name);
    $('feed').innerHTML = '';
    render();
    $('feed').scrollTop = 0;
    /* 回到进行中的场景时接着跑 */
    if (name === 'dispatch' && S.approved) tick();
    if (name === 'steer') runSteer();
    if (moveFocus) document.getElementById('tab-' + name).focus();
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b.dataset.scene); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; show(n.dataset.scene, true); }
    });
  });
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (SCENES[h] && h !== scene) show(h); });

  var initial = location.hash.slice(1);
  scene = SCENES[initial] ? initial : 'dispatch';
  show(scene);
  i18n.onChange(render);
})();
