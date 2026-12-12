// Ari Desk 团队头像 · 第 2 版
// 沿用第 1 版的「动物 + 帽子出框」和剪纸色块、侧眼。这一版统一了头像盒，
// 并把每位拆成可单独动的层：底圆 / 身体 / 头 / 眼睑与瞳孔 / 帽子 / 汗滴。
// 浏览器里挂到 window.TeamAvatars；导出脚本 export.mjs 也读这份。
// Creator: Yaobii <github.com/yaobii-lab>
(function (root) {
  const K = '#1d1a1f';

  // 统一头像盒：200×200。底圆 cx100 cy116 r80（占 80%）；
  // 帽子顶统一落在 y 8–18，左右不超出 x 18–182；身体只在底圆里显示。
  const BOX = { size: 200, disc: { cx: 100, cy: 116, r: 80 }, hatTop: [8, 18], side: [18, 182] };

  let uid = 0;
  const nid = p => `${p}${(uid++).toString(36)}`;

  // 眼睛：白眼 + 瞳孔 + 一块和脸同色的眼睑。默认就是闲置样子（半垂眼睑、往右瞟），
  // 状态动效只在这个基础上平移眼睑和瞳孔，所以导出的静态图不带样式也是对的。
  // tilt 正值 = 内眼角往下（严肃），负值 = 外眼角往下（温和）。side: -1 左眼，1 右眼。
  function eye(cx, cy, s, { lid, ink = K, tilt = 0, side = 1, look = [5, 4] }) {
    const id = nid('e');
    const r = -tilt * side;
    const x = side < 0 ? 'M-9 -8L7 0L-9 8' : 'M9 -8L-7 0L9 8';
    return `<g transform="translate(${cx} ${cy}) scale(${s})">` +
      `<clipPath id="${id}"><ellipse rx="14" ry="13"/></clipPath>` +
      `<g class="eye-n"><g clip-path="url(#${id})"><ellipse rx="14" ry="13" fill="#fff"/>` +
      `<circle class="pupil" cx="${look[0]}" cy="${look[1]}" r="6.6" fill="#111"/>` +
      `<g transform="rotate(${r})"><rect class="lid" x="-26" y="-44" width="52" height="42" fill="${lid}"/></g></g>` +
      `<g transform="rotate(${r})"><path class="lidl" d="M-17 -2H17" stroke="${ink}" stroke-width="6.5" stroke-linecap="round"/></g></g>` +
      `<path class="eye-x" d="${x}" fill="none" stroke="${ink}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>` +
      `</g>`;
  }
  const eyes = (pts, s, o) => pts.map(([x, y], i) => eye(x, y, s, { ...o, side: i ? 1 : -1, lid: Array.isArray(o.lid) ? o.lid[i] : o.lid })).join('');
  const shoulders = (f, y = 168) => `<path d="M-10 260V214Q6 ${y + 12} 70 ${y}H130Q194 ${y + 12} 210 214V260Z" fill="${f}"/>`;
  const sweat = (x, y) => `<path class="fx-sweat" opacity="0" d="M${x} ${y - 14}C${x - 3} ${y - 6} ${x - 9} ${y} ${x - 9} ${y + 5}A9 9 0 0 0 ${x + 9} ${y + 5}C${x + 9} ${y} ${x + 3} ${y - 6} ${x} ${y - 14}Z" fill="#5aaee8" stroke="#fff" stroke-width="3"/>`;

  // 九位成员。bg/face 是 YY 12/04 选的色盘基础上为了互相区分做的调整，改动写在 notes 里。
  const MEMBERS = [
    {
      id: 'pm', name: '项目经理', duty: '拆活、交出去、收回来验', animal: '猫', palette: '茄紫',
      bg: '#86629b', hatOrigin: [100, 74], sweat: [156, 90],
      notes: ['大檐帽换成窄高礼帽，夹在两只耳朵中间，不再压邻居', '帽子从米白改成灰蓝 + 米白帽带，白底不再隐身', '橘猫脸 + 白口鼻 + 脸颊炸毛，和审查官拉开', '去掉细胡须，小图不发脏'],
      head() {
        const f = '#ea9550', sh = '#c8733a', lt = '#fbeedd';
        return `<path d="M38 104L44 40L90 74Z" fill="${f}"/><path d="M162 104L156 40L110 74Z" fill="${f}"/>` +
          `<path d="M50 88L52 58L76 76Z" fill="#f6c3a2"/><path d="M150 88L148 58L124 76Z" fill="#f6c3a2"/>` +
          `<path d="M36 122C36 88 64 70 100 70C136 70 164 88 164 122L176 134L162 139L170 152C152 170 128 179 100 179C72 179 48 170 30 152L38 139L24 134Z" fill="${f}"/>` +
          `<path d="M24 134L44 128L40 140Z M176 134L156 128L160 140Z" fill="${sh}"/>` +
          `<path d="M100 140C84 140 74 148 76 158C78 168 92 170 100 164C108 170 122 168 124 158C126 148 116 140 100 140Z" fill="${lt}"/>` +
          `<path d="M93 140H107L100 148Z" fill="#7a3340" stroke="#7a3340" stroke-width="3" stroke-linejoin="round"/>` +
          eyes([[76, 116], [124, 116]], 1, { lid: f });
      },
      body() {
        return shoulders('#2b2434') + `<path d="M74 168H126L100 206Z" fill="#fff"/><path d="M95 174H105L109 202L100 210L91 202Z" fill="#d8453a"/>` +
          `<path d="M66 168L82 168L98 206H72Z M134 168L118 168L102 206H128Z" fill="#3d3449"/>`;
      },
      hat() {
        return `<g transform="rotate(-7 100 74)">` +
          `<path d="M68 72L72 14Q100 8 128 14L132 72Z" fill="#4c66a6"/>` +
          `<path d="M72 14Q100 21 128 14Q100 8 72 14Z" fill="#33497e"/>` +
          `<path d="M69 54L131 54L132 68L68 68Z" fill="#f1e5cd"/>` +
          `<path d="M46 74Q100 60 154 74Q152 86 100 86Q48 86 46 74Z" fill="#33497e"/></g>`;
      },
    },
    {
      id: 'design', name: '前端设计师', duty: '把页面做得好看又好用', animal: '贵宾犬', palette: '莓红',
      bg: '#c63f6c', hatOrigin: [100, 78], sweat: [158, 94],
      notes: ['绿脸改回奶油色卷毛，一眼是贵宾，不再和青蛙撞', '黄贝雷改成蓝贝雷，帽口扣紧头顶卷毛刘海、微倾不悬空', '垂耳做成三颗卷毛团，和脸分出深浅', '围巾换成原来帽子的黄，配色仍是莓红那一盘'],
      head() {
        const f = '#f8ecdc', sh = '#e5c8ad';
        return `<g fill="${sh}"><circle cx="50" cy="112" r="19"/><circle cx="46" cy="136" r="19"/><circle cx="54" cy="158" r="15"/>` +
          `<circle cx="150" cy="112" r="19"/><circle cx="154" cy="136" r="19"/><circle cx="146" cy="158" r="15"/></g>` +
          `<g fill="${f}"><circle cx="100" cy="124" r="48"/><circle cx="67" cy="92" r="18"/><circle cx="88" cy="84" r="19"/><circle cx="112" cy="84" r="19"/><circle cx="133" cy="92" r="18"/></g>` +
          `<ellipse cx="100" cy="152" rx="21" ry="22" fill="#f1dcc6"/>` +
          `<ellipse cx="100" cy="143" rx="10" ry="7.5" fill="${K}"/><path d="M93 162Q100 167 107 162" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>` +
          `<ellipse cx="68" cy="140" rx="8" ry="5" fill="#f19bb0"/><ellipse cx="132" cy="140" rx="8" ry="5" fill="#f19bb0"/>` +
          eyes([[82, 118], [118, 118]], .9, { lid: f, tilt: -4 });
      },
      body() {
        return shoulders('#5b1f4a') + `<path d="M54 166Q100 186 146 166L154 186Q100 206 46 186Z" fill="#f5c93a"/><path d="M116 188L146 216H118L102 192Z" fill="#e0ad1f"/>`;
      },
      hat() {
        return `<g transform="rotate(-7 100 78)">` +
          `<path d="M98 25Q96 15 103 13" fill="none" stroke="#1f3a80" stroke-width="8" stroke-linecap="round"/>` +
          `<path d="M40 72C26 42 54 22 100 22C146 22 172 42 158 72C144 82 54 82 40 72Z" fill="#3c64c8"/>` +
          `<path d="M44 68Q100 54 154 68C144 79 54 79 44 68Z" fill="#2c4fa8"/>` +
          `<path d="M52 72Q100 60 148 72L145 84Q100 73 55 84Z" fill="#1f3a80"/></g>`;
      },
    },
    {
      id: 'backend', name: '后端大师', duty: '写后台、提速、修 bug', animal: '熊猫', palette: '工地黄',
      bg: '#5b7d9c', hatOrigin: [100, 76], sweat: [160, 96],
      notes: ['安全帽加深色帽檐和橙色下沿，白底也有边', '耳朵从帽檐两侧露出一半，帽子扣在头上不再浮着', '补了小嘴，眼圈角度收一点更精神'],
      head() {
        const f = '#f7f6f1', b = '#1b1b1e';
        return `<circle cx="50" cy="80" r="21" fill="${b}"/><circle cx="150" cy="80" r="21" fill="${b}"/>` +
          `<ellipse cx="100" cy="126" rx="63" ry="53" fill="${f}"/>` +
          `<ellipse cx="78" cy="122" rx="17" ry="23" transform="rotate(30 78 122)" fill="${b}"/><ellipse cx="122" cy="122" rx="17" ry="23" transform="rotate(-30 122 122)" fill="${b}"/>` +
          `<ellipse cx="100" cy="148" rx="11" ry="7.5" fill="${b}"/><path d="M90 158Q100 166 110 158" fill="none" stroke="${b}" stroke-width="4.5" stroke-linecap="round"/>` +
          eyes([[80, 120], [120, 120]], .92, { lid: b, ink: '#f2f1ec' });
      },
      body() {
        return shoulders('#f3ead6') + `<path d="M46 172L66 166L76 210H50ZM154 172L134 166L124 210H150Z" fill="#24384a"/><path d="M50 192H150V214H50Z" fill="#24384a"/>`;
      },
      hat() {
        return `<g transform="rotate(-6 100 76)">` +
          `<path d="M42 78C40 34 68 14 100 14C132 14 160 34 158 78Z" fill="#f7c52c"/>` +
          `<path d="M128 20C150 30 160 50 158 78H136C138 52 136 34 128 20Z" fill="#df9f14"/>` +
          `<path d="M88 15Q100 10 112 15L114 76H86Z" fill="#fff1c2"/>` +
          `<rect x="61" y="27" width="24" height="18" rx="5" fill="#24384a"/><path d="M69 31L65 36L69 41M77 31L81 36L77 41" fill="none" stroke="#f7c52c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M26 78Q100 62 174 78L172 90Q100 76 28 90Z" fill="#c9860f"/>` +
          `<path d="M28 90Q100 76 172 90L171 94Q100 82 29 94Z" fill="#8f5a06"/></g>`;
      },
    },
    {
      id: 'idea', name: '点子王', duty: '提不一样的做法', animal: '青蛙', palette: '莓红',
      bg: '#e2668a', hatOrigin: [100, 84], sweat: [168, 96],
      notes: ['底色调成亮一档的莓粉，和设计师的深莓红并排也分得开', '眼睛长在头顶两颗凸起上，皇冠缩小夹在中间，不再挡眼', '皇冠中间那根尖顶一颗小亮星：点子的意思', '领口换成蓝色斗篷 + 白毛领'],
      head() {
        const f = '#84c25e', sh = '#5f9b3f';
        return `<circle cx="62" cy="98" r="27" fill="${f}"/><circle cx="138" cy="98" r="27" fill="${f}"/>` +
          `<ellipse cx="100" cy="134" rx="75" ry="46" fill="${f}"/>` +
          `<ellipse cx="100" cy="164" rx="46" ry="16" fill="#cfe9a4"/>` +
          `<path d="M54 142Q100 172 146 142" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/>` +
          `<circle cx="92" cy="122" r="3.4" fill="${sh}"/><circle cx="108" cy="122" r="3.4" fill="${sh}"/>` +
          `<ellipse cx="46" cy="144" rx="9" ry="5.5" fill="#f19bb0"/><ellipse cx="154" cy="144" rx="9" ry="5.5" fill="#f19bb0"/>` +
          eyes([[62, 98], [138, 98]], 1, { lid: f });
      },
      body() {
        return shoulders('#3a5fc4', 172) + `<path d="M44 176Q100 196 156 176Q160 190 150 196Q100 210 50 196Q40 190 44 176Z" fill="#fbf7ee"/>`;
      },
      hat() {
        return `<g transform="rotate(-6 100 84)">` +
          `<path d="M80 86L76 50L91 64L100 38L109 64L124 50L120 86Q100 80 80 86Z" fill="#f5c33a"/>` +
          `<path d="M80 86Q100 80 120 86L120 96Q100 90 80 96Z" fill="#c4870f"/>` +
          `<circle cx="100" cy="76" r="6.5" fill="#3f7fd0"/>` +
          `<path class="spark" d="M100 14L104 25L115 29L104 33L100 44L96 33L85 29L96 25Z" fill="#fff3a6" stroke="#c4870f" stroke-width="3" stroke-linejoin="round"/></g>`;
      },
    },
    {
      id: 'scout', name: '调研员', duty: '查资料，给有出处的结论', animal: '狐狸', palette: '冰蓝',
      bg: '#b6d4e1', hatOrigin: [100, 78], sweat: [164, 96],
      notes: ['冰蓝挪到底色，狐狸回到橘红毛 + 白脸颊 + 黑耳尖，物种一眼看出', '两只大耳朵从侦探帽两侧露出来，不再被裁掉', '眼睑内斜一点，像在打量', '风衣领代替红领片，和白底、冰蓝底都有边'],
      head() {
        const f = '#e8742f', w = '#fbf3e6', d = '#2b1d18';
        return `<path d="M30 110L36 36L88 78Z" fill="${f}"/><path d="M170 110L164 36L112 78Z" fill="${f}"/>` +
          `<path d="M33 66L36 36L58 54Z" fill="${d}"/><path d="M167 66L164 36L142 54Z" fill="${d}"/>` +
          `<path d="M28 96Q100 66 172 96L166 128L178 133L152 154Q126 172 100 184Q74 172 48 154L22 133L34 128Z" fill="${f}"/>` +
          `<path d="M36 120Q66 134 84 128Q96 140 100 160Q104 140 116 128Q134 134 164 120L164 132L150 152Q124 170 100 184Q76 170 50 152L36 132Z" fill="${w}"/>` +
          `<ellipse cx="100" cy="176" rx="9.5" ry="6.5" fill="${d}"/>` +
          eyes([[76, 112], [124, 112]], 1, { lid: f, tilt: 8 });
      },
      body() {
        return shoulders('#c99a5a') + `<path d="M76 168H124L100 196Z" fill="#f3ead6"/>` +
          `<path d="M60 166L90 170L96 210L58 196Z M140 166L110 170L104 210L142 196Z" fill="#a77b3f"/>`;
      },
      hat() {
        return `<g transform="rotate(-5 100 78)">` +
          `<path d="M50 80C48 34 72 18 100 18C128 18 152 34 150 80Q100 70 50 80Z" fill="#2f8f66"/>` +
          `<path d="M100 20V72M74 26Q66 50 68 76M126 26Q134 50 132 76M52 52Q100 42 148 52" fill="none" stroke="#d24a3c" stroke-width="5"/>` +
          `<path d="M58 78Q100 66 142 78Q124 96 100 96Q76 96 58 78Z" fill="#1c6044"/>` +
          `<path d="M100 22L81 12L83 32ZM100 22L119 12L117 32Z" fill="#d24a3c"/></g>`;
      },
    },
    {
      id: 'editor', name: '主编', duty: '定选题、审稿', animal: '企鹅', palette: '冰蓝',
      bg: '#f0a56b', hatOrigin: [100, 82], sweat: [160, 96],
      notes: ['帽子从完全没出框改成「绿遮光帽檐 + 别在帽带上的红铅笔」，铅笔尖出框，和大家同一高度', '白脸改成心形面罩，眼睛整颗落在白区里', '橙嘴加下颌暗面，小图不糊', '领口改黑白燕尾 + 红领结'],
      head() {
        const b = '#1f262d', w = '#fbfaf6';
        return `<ellipse cx="100" cy="124" rx="62" ry="58" fill="${b}"/>` +
          `<path d="M100 96C84 76 52 82 52 114C52 148 80 172 100 174C120 172 148 148 148 114C148 82 116 76 100 96Z" fill="${w}"/>` +
          `<path d="M84 132H116L100 154Z" fill="#f5a524"/><path d="M89 142H111L100 154Z" fill="#d27f10"/>` +
          `<ellipse cx="66" cy="142" rx="8" ry="5" fill="#f4a3b3"/><ellipse cx="134" cy="142" rx="8" ry="5" fill="#f4a3b3"/>` +
          eyes([[79, 116], [121, 116]], .95, { lid: w });
      },
      body() {
        return shoulders('#1f262d') + `<path d="M74 168H126L100 210Z" fill="#fbfaf6"/><path d="M86 176L100 182L114 176V192L100 186L86 192Z" fill="#d8453a"/>`;
      },
      hat() {
        return `<g transform="rotate(-6 100 82)">` +
          `<g transform="translate(138 72) rotate(30)"><rect x="-6" y="-48" width="12" height="62" rx="2" fill="#d9453a"/><path d="M-6 -48H6L0 -64Z" fill="#f3d9ae"/><path d="M-2.4 -56.8H2.4L0 -64Z" fill="${K}"/><rect x="-6" y="8" width="12" height="7" fill="#b5332a"/></g>` +
          `<path d="M42 82Q100 62 158 82L156 92Q100 74 44 92Z" fill="#f1e5cd"/>` +
          `<path d="M46 88Q100 70 154 88L170 108Q100 86 30 108Z" fill="#3a9a70"/>` +
          `<path d="M30 108Q100 86 170 108L168 113Q100 92 32 113Z" fill="#1c6044"/></g>`;
      },
    },
    {
      id: 'copy', name: '文案高手', duty: '写人人看得懂的字', animal: '猫头鹰', palette: '冰蓝',
      bg: '#efb24a', hatOrigin: [100, 76], sweat: [162, 96],
      notes: ['底色从橙换成金黄，不再和主编、调研员三位挤一个橙', '绿帽改成锈红小帽，往中间收，两撮耳羽完整露出来', '羽毛笔加长出框，成为认人的记号', '删掉胸口细波浪线，小图不发脏'],
      head() {
        const f = '#a9c4d4', sh = '#7f9fb4', lt = '#e4eef4';
        return `<path d="M42 96L28 38L78 70Z" fill="${sh}"/><path d="M158 96L172 38L122 70Z" fill="${sh}"/>` +
          `<path d="M38 114C38 74 66 62 100 62C134 62 162 74 162 114C162 154 136 180 100 180C64 180 38 154 38 114Z" fill="${f}"/>` +
          `<circle cx="78" cy="114" r="25" fill="${lt}"/><circle cx="122" cy="114" r="25" fill="${lt}"/>` +
          `<path d="M92 130H108L100 148Z" fill="#f5a524"/>` +
          eyes([[78, 114], [122, 114]], 1.1, { lid: lt, tilt: -5 });
      },
      body() {
        return shoulders('#27404e') + `<path d="M56 166L100 182L144 166L154 188L100 198L46 188Z" fill="#f5efe2"/>`;
      },
      hat() {
        return `<g transform="rotate(-6 100 76)">` +
          `<path d="M118 62C128 36 148 22 170 18C168 40 152 56 126 66Z" fill="#f7eedb"/>` +
          `<path d="M124 62C138 46 150 32 166 23C164 42 150 56 126 66Z" fill="#b89a6c"/>` +
          `<path d="M124 62C138 46 150 32 166 23" fill="none" stroke="#8a6b3c" stroke-width="4" stroke-linecap="round"/>` +
          `<path d="M62 76C62 46 80 32 102 32C124 32 140 46 140 72Z" fill="#b4462f"/>` +
          `<path d="M50 78Q100 60 152 72L146 86Q100 74 54 90Z" fill="#7e2e1d"/></g>`;
      },
    },
    {
      id: 'check', name: '核查员', duty: '核对数字、日期和出处', animal: '狗', palette: '雾蓝',
      bg: '#c3d0ea', hatOrigin: [100, 74], sweat: [164, 96],
      notes: ['棕脸改成白脸 + 巧克力垂耳 + 一只眼圈斑，和狐狸、猫的暖色脸分开', '警帽冠改亮一档的藏蓝，金帽带和对勾徽章在深底也看得见', '帽檐压到眉毛上方，帽子和头咬合'],
      head() {
        const f = '#f6eee2', br = '#8b5634', pt = '#c98d5c';
        return `<ellipse cx="44" cy="118" rx="19" ry="40" transform="rotate(16 44 118)" fill="${br}"/><ellipse cx="156" cy="118" rx="19" ry="40" transform="rotate(-16 156 118)" fill="${br}"/>` +
          `<ellipse cx="100" cy="122" rx="56" ry="55" fill="${f}"/>` +
          `<ellipse cx="122" cy="114" rx="21" ry="19" fill="${pt}"/>` +
          `<ellipse cx="100" cy="152" rx="26" ry="19" fill="#ecdcc6"/>` +
          `<ellipse cx="100" cy="142" rx="11" ry="8" fill="${K}"/><path d="M100 150V156M90 157Q100 164 110 157" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>` +
          eyes([[80, 116], [122, 116]], .95, { lid: [f, pt] });
      },
      body() {
        return shoulders('#2b3f7a') + `<path d="M74 168L100 186L126 168L120 210H80Z" fill="#f5efe2"/><path d="M94 182H106L110 210H90Z" fill="#f0b93a"/>`;
      },
      hat() {
        return `<g transform="rotate(-4 100 74)">` +
          `<path d="M32 50C38 20 70 13 100 13C130 13 162 20 168 50L150 70H50Z" fill="#3c5cad"/>` +
          `<path d="M50 60Q100 50 150 60V72Q100 62 50 72Z" fill="#f0b93a"/>` +
          `<path d="M48 72Q100 58 152 72Q136 92 100 92Q64 92 48 72Z" fill="#16224a"/>` +
          `<path d="M86 32L97 43L118 22" fill="none" stroke="#f0b93a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      },
    },
    {
      id: 'judge', name: '审查官', duty: '上线前拦住大问题', animal: '猫头鹰', palette: '茄紫',
      bg: '#4d335e', hatOrigin: [100, 70], sweat: [168, 96],
      notes: ['底色压深一档，和项目经理的浅茄紫分开；脸改灰褐羽毛', '耳羽从假发顶两侧穿出来，看得出还是猫头鹰', '假发卷加暖灰分层，白底上有边', '眼睑内斜，一脸严肃'],
      head() {
        const f = '#9a8170', lt = '#ddcbb8';
        return `<path d="M50 92L34 34L84 66Z" fill="#6f5747"/><path d="M150 92L166 34L116 66Z" fill="#6f5747"/>` +
          `<path d="M38 114C38 74 66 62 100 62C134 62 162 74 162 114C162 154 136 180 100 180C64 180 38 154 38 114Z" fill="${f}"/>` +
          `<circle cx="78" cy="116" r="24" fill="${lt}"/><circle cx="122" cy="116" r="24" fill="${lt}"/>` +
          `<path d="M92 132H108L100 150Z" fill="#f0a830"/>` +
          eyes([[78, 116], [122, 116]], 1.05, { lid: lt, tilt: 12 });
      },
      body() {
        return shoulders('#1d1a22') + `<path d="M86 172H98L94 210H76ZM102 172H114L124 210H106Z" fill="#fff"/>`;
      },
      hat() {
        const w = '#ebe1cf', s = '#8f7b60';
        return `<g transform="rotate(-3 100 70)"><g fill="${w}">` +
          `<path d="M52 86C46 30 70 16 100 16C130 16 154 30 148 86Q130 64 100 64Q70 64 52 86Z"/>` +
          [86, 110, 134].map(y => `<ellipse cx="44" cy="${y}" rx="16" ry="12"/><ellipse cx="156" cy="${y}" rx="16" ry="12"/>`).join('') +
          `</g><path d="M100 18V62M76 24Q70 42 72 66M124 24Q130 42 128 66M30 98H58M30 122H58M142 98H170M142 122H170" fill="none" stroke="${s}" stroke-width="6" stroke-linecap="round"/></g>`;
      },
    },
  ];
  MEMBERS.forEach(m => { m.pool = ['editor', 'copy', 'check', 'judge'].includes(m.id); });

  // 一张头像。state 只写进 data-state，动效全部由 states.css 接管。
  function build(m, { title } = {}) {
    const { cx, cy, r } = BOX.disc, clip = nid('d'), top = nid('t');
    const [hx, hy] = m.hatOrigin;
    return `<svg class="ta-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${title || m.name}">` +
      `<defs><clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` +
      // 头：上半部分允许耳朵、耳羽探出底圆，下半部分收进圆里，底边永远是干净的圆。
      `<clipPath id="${top}"><circle cx="${cx}" cy="${cy}" r="${r}"/><rect x="0" y="0" width="200" height="${cy}"/></clipPath></defs>` +
      `<circle class="disc" cx="${cx}" cy="${cy}" r="${r}" fill="${m.bg}"/>` +
      `<g class="body" clip-path="url(#${clip})">${m.body()}</g>` +
      `<g clip-path="url(#${top})"><g class="head">${m.head()}</g></g>` +
      `<g class="hatw"><g class="hat" style="transform-origin:${hx}px ${hy}px">${m.hat()}</g></g>` +
      `<g class="fx">${sweat(...m.sweat)}</g>` +
      `</svg>`;
  }

  const STATES = [
    { id: 'idle', name: '闲置' },
    { id: 'working', name: '干活中' },
    { id: 'thinking', name: '想事 · 调研中' },
    { id: 'waiting', name: '等你拍板' },
    { id: 'stuck', name: '卡住了' },
  ];

  root.TeamAvatars = { MEMBERS, STATES, BOX, build };
})(typeof window !== 'undefined' ? window : globalThis);
