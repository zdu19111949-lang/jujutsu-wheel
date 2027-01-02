/* ---------- 每一招打谁、打多远、罩哪几格 ---------- */
// 只管形状和距离，打中以后怎么样在 knack.js、school.js。一条写成 [样子, 多远, 多大, 最近多远]：
//   melee 近身，贴着打一个      arc 横扫，面前三格        single 单点，隔几格打一个     rush 冲锋，一路撞过去，停在他跟前
//   ray 直线，一条线打穿        wave 宽浪，三格宽往前推   fan 扇形，从身前铺开          row 横排，他左右那一排
//   cross 十字，他脚下炸开      burst 一片，三乘三        pulse 周身，自己身边一圈      ring 外圈，只打正好隔那么远的一圈
//   seek 追踪，自己找最近的几个
// 定形状的规矩：动作是什么样，格子就是什么样。拳头贴着打，刀横着扫，枪和炮走直线，浪和火往前铺，天上掉下来的砸成十字或者一片。
// 能隔着整个棋盘点名的只留给原作里真做得到的那几招：共鸣、乌鸦的眼睛、瞬间移动、从影子里钻出来。
// 够不着就放不出来，要自己先走过去。一轮头一回走动不花行动点，所以射程短不等于用不了，是要想好站哪儿
const SCOPE = {}, spans = (p, names) => { for (const n of names.split(' ')) SCOPE[n] = p; };
/* 贴着打 */
spans(['melee', 1], '伞盖 灵龟 硬吃重击 贴身换拳 以伤换伤 攒下的运气 读分镜 七比三 钝面 降下拳师 加快节奏 冻结一秒 捌 加重一拳 触碰 吐槽 没事人 死不了 烂生刀 大奖 幻兽琥珀 偷袭 迳庭拳 拔刀 宿傩的斩击 天逆鉾 领域展延 打中灵魂');
/* 面前三格 */
spans(['arc', 1], '踏拍 刀上换术式 改变自身 法槌 简易领域 落花之情 游云');
/* 隔几格点一个。后面的数是最近要隔多远 */
spans(['single', 2], '毒触手 续刃 扭转天空 带到半空 处刑人之剑');
spans(['single', 3], '定住伤口 缠手 假拍 冰墙 起舞 影缚 赤缚 随手的结界 急转 反转外放 改造出来的帮手');
spans(['single', 4], '完整咒词 式神牵制 当场立下束缚 两天一夜 獬豸 抓踝 朽 完整仪式 拍手 爆炸吧 假想怨灵 现学现用 没收 抹消术式 咒之种子 棺木 剪刀');
spans(['single', 4, 0, 2], '收绳 双式神');
spans(['single', 5, 0, 2], '高空索敌 第七发子弹 苍·牵引');
spans(['single', 5], '共鸣 死死盯住 标星 闪身 影中突袭 落雷 千年的眼力');
/* 一路撞过去，路上的都挨一下 */
spans(['rush', 2], '麒麟 一次放空 收尾大格');
spans(['rush', 3], '推进器重拳 虫铠 咒具抢攻 咒骸助阵');
spans(['rush', 4], '扫帚俯冲 俯冲 二十四帧');
spans(['rush', 5], '降下暴君 叠加加速 雷速');
/* 一条线 */
spans(['ray', 2], '带电的棍');
spans(['ray', 3], '真球');
spans(['ray', 4], '赫 解 凰轮 多重魂·拨体 虹龙');
spans(['ray', 5], '神风 大祓炮 穿血 直射 供花 斩断世界的斩击 电磁波 飞天');
/* 三格宽的一道往前推 */
spans(['wave', 3], '正拳 虫潮');
spans(['wave', 4], '龙 扫弦 大浪 咒灵群');
spans(['wave', 5], '三重大祓炮 全力放出 虚式·茈 极之番·漩涡');
/* 从身前铺开 */
spans(['fan', 2], '群刺 火刃 溅血 碎空');
spans(['fan', 3], '镰异断 霜凪 飞出去 弹珠 借来的咒言 共振 反重力的手');
spans(['fan', 4], '瞪视 菜刀 不许动');
/* 他左右那一排 */
spans(['row', 3, 3], '合掌 列车门');
spans(['row', 4, 3], '树根');
/* 他脚下炸成十字 */
spans(['cross', 3, 1], '牙齿手雷 卡车');
spans(['cross', 4, 1], '直瀑');
spans(['cross', 5, 1], '开');
/* 三乘三的一片 */
spans(['burst', 2, 1], '瓦落瓦落');
spans(['burst', 3, 1], '杂物齐飞 断臂 液态金属 重压 落帐');
spans(['burst', 4, 1], '火山口 鸦群 拳雨 簪 绞杀 苍 洒下的光 邪去侮之梯 前一具身体的术式 磁暴 万雷 自制咒具 神武解');
/* 第六天魔王和沙门信玄 */
spans(['burst', 4, 1], '朱印镇压 三段击'); spans(['wave', 5], '赤备冲阵'); spans(['fan', 2], '俱利伽罗剑'); spans(['single', 4], '不动金缚'); spans(['fan', 4], '断念珠'); spans(['row', 5, 5], '魔佛合掌'); spans(['melee', 1], '压切长谷部'); spans(['rush', 5], '桶狭间'); spans(['cross', 5, 1], '本能寺');
/* 自己身边 */
spans(['pulse', 1], '大声喝住 弥虚葛笼');
spans(['pulse', 2], '独奏 超新星 黑洞 反重力 漫才舞台 提问 放出恐惧');
/* 自己找人 */
spans(['seek', 4, 3], '飞钉 连拍 火砾虫');
spans(['seek', 5, 2], '相邻的星');
spans(['seek', 5, 4], '翅王 追踪弹 死累累涌军');
// 每个术式的本色是什么样子。没有自己名字的扩张术式照本色打，极之番比本色再大一圈，术式反转都在身边一圈
const ART_SCOPE = {};
for (const [p, ids] of [[['rush', 4], 'tsukumo hair seance frame'], [['rush', 3], 'miracle gpen'], [['single', 4], 'orizuki freeze solo pox'], [['single', 5, 0, 2], 'crow doll'], [['single', 5], 'warp'], [['wave', 4], 'beast melody spirit tide roach'], [['fan', 3], 'glare flame ice sky speech copy'], [['row', 4, 3], 'hands flora gamble'],
  [['burst', 4, 1], 'fists track ladder brain infinity'], [['burst', 3, 1], 'ratio build'], [['cross', 4, 1], 'bomb receipt volcano'], [['seek', 4, 3], 'straw boogie rot star5'], [['ray', 5], 'puppetry blast blood shrine soul'], [['arc', 1], 'hakuna court reverse undying'], [['pulse', 2], 'mass gravity amber comic ask shadow']]) for (const id of ids.split(' ')) ART_SCOPE[id] = p;
const artScope = o => { const p = ART_SCOPE[o.sg]; if (!p || !['ext', 'rev', 'max'].includes(o.id)) return; if (o.id === 'rev') return ['pulse', 1]; if (o.id !== 'max') return p; const [k, r, b, m] = p; return k === 'arc' ? ['pulse', 1] : k === 'pulse' ? [k, 3] : ['burst', 'cross'].includes(k) ? [k, r, 2] : k === 'row' ? [k, r, 5] : k === 'seek' ? [k, 5, b + 2] : k === 'single' ? ['burst', r, 1] : [k, Math.min(5, r + 1), b, m]; };
// 冲过去的招都落在他跟前
knacks({ dash: 1 }, '麒麟 一次放空 收尾大格 虫铠 咒具抢攻 二十四帧 叠加加速 雷速');
// 手里拿的是什么兵器，就是什么打法
const GEAR_SCOPE = { knife: ['melee', 1], blade: ['arc', 1], great: ['fan', 2], spear: ['ray', 2], staff: ['pulse', 1], hammer: ['cross', 1, 1], axe: ['arc', 1], chain: ['ring', 2], bow: ['single', 5, 0, 2], fist: ['melee', 1] };

/* ---------- 样子落到格子上 ---------- */
// 朝哪边打：八个方向里最近的那个
const aimWay = (a, b) => { const x = b % 6 - a % 6, y = Math.floor(b / 6) - Math.floor(a / 6), X = Math.abs(x), Y = Math.abs(y); return [Y > 2 * X ? 0 : Math.sign(x), X > 2 * Y ? 0 : Math.sign(y)]; };
const stepCell = (c, x, y) => { const a = c % 6 + x, b = Math.floor(c / 6) + y; return a < 0 || b < 0 || a > 5 || b >= boardRows ? -1 : b * 6 + a; };
const SPAN_CELLS = {
  wave(r, b, a, c) { const X = a % 6, Y = Math.floor(a / 6), dx = c % 6 - X, dy = Math.floor(c / 6) - Y, L = Math.hypot(dx, dy); return battleTiles.filter(j => { const x = j % 6 - X, y = Math.floor(j / 6) - Y; return x * dx + y * dy > 0 && cellGap(a, j) <= r && Math.abs(dx * y - dy * x) <= 1.1 * L; }); },
  row(r, b, a, c) { const [x, y] = aimWay(a, c), L = [c]; for (let i = 1; i <= (b - 1) / 2; i++) L.push(stepCell(c, -y * i, x * i), stepCell(c, y * i, -x * i)); return L.filter(j => j >= 0); },
  cross(r, b, a, c) { const L = [c]; for (let i = 1; i <= b; i++) L.push(stepCell(c, i, 0), stepCell(c, -i, 0), stepCell(c, 0, i), stepCell(c, 0, -i)); return L.filter(j => j >= 0); },
  ring(r, b, a) { return battleTiles.filter(j => cellGap(a, j) === r); },
  rush(r, b, a, c) { return lineCells(a, c); },
};
// 站在 a 打得到 c 上的人吗。贴身、外圈、太近打不着的都在这里看
const NEEDS_LINE = new Set(['single', 'ray', 'rush', 'wave']);
const inSpan = (f, [k, r, b, m], a, c) => { const g = cellGap(a, c); return (k === 'ring' ? g === r : g <= (k === 'melee' || k === 'arc' ? 1 : r) && g >= (m || 0)) && (!f.land || !NEEDS_LINE.has(k) || sightLine(f, a, c)); };
// 对手、队友和「替我出招」够不着的时候该走到哪一格。玩家自己的招不走这里，够不着就是放不出来。走得少的优先，这一轮走得到的格子里多罩住一个人抵多走一步，一样的就挑离他远的、不在红圈里的
const crowdOf = (f, u) => f.foes.includes(u) ? [...(submerged(f) ? [] : [f]), ...palsUp(f).map(i => f.pals[i]), ...(f.wild?.hp > 0 ? [f.wild] : [])] : foesUp(f).map(i => f.foes[i]);
function spanPath(f, u, t, sp) {
  if (inSpan(f, sp, u.cell, t.cell)) return []; const prev = new Map(), D = strideMap(f, u, 36, prev), foe = f.foes.includes(u), all = oneHit(sp) ? [] : crowdOf(f, u), lim = all.length > 1 ? (u === f ? walkAllowance(f, f) : stepsLeft(f, u)) : 0; let end, low = 1e9;
  for (const [c, n] of D) {
    if (!n || !inSpan(f, sp, c, t.cell)) continue; let v = n * 10 - cellGap(c, t.cell) + dangerCost(f, c, foe) * 20;
    if (n <= lim) { const Z = new Set(spanCells(f, sp, c, t.cell, {}, t, all)); v -= 12 * all.filter(q => q !== t && Z.has(q.cell)).length; }
    if (v < low) { low = v; end = c; }
  }
  if (end === undefined) return null; const p = [end]; while (prev.has(p[0]) && prev.get(p[0]) !== u.cell) p.unshift(prev.get(p[0])); return p;
}
// 六维把形状养大：咒强管铺多大、推多远，咒操管点多远、追几个，体术管冲多远。分四档，准一级以下、准一级、弱特、超特
function spanGrow(S, [k, r, b, m]) {
  const o = stepOf(S.out), c = stepOf(S.ctl), g = stepOf(S.fight), far = (n, t, lo) => clamp(n - 1 + t, lo, 5);
  return k === 'fan' ? [k, far(r, o, Math.min(2, r))] : k === 'pulse' ? [k, clamp(r - 1 + o, 1, 3)] : k === 'ray' ? [k, r < 3 ? r + (o > 2 ? 1 : 0) : far(r, o, 3)] : k === 'wave' ? [k, far(r, o, 2)] : k === 'seek' ? [k, r, Math.max(2, b - 1 + c)]
    : k === 'rush' ? [k, far(r, g, 2)] : k === 'burst' ? [k, r, o > 2 ? 2 : b] : k === 'cross' ? [k, r, o > 2 ? 2 : b] : k === 'row' ? [k, r, o > 2 ? 5 : b] : k === 'arc' ? (Math.max(g, o) > 2 ? ['pulse', 1] : [k, r]) : k === 'single' && r > 1 ? [k, clamp(r + [-1, 0, 0, 1][c], Math.max(1, m || 1), 5), b, m] : [k, r, b, m];
}
// 卡片上的短名字，和写进说明里的一句话
const SPAN_NAME = {
  global: () => '全场', meteor: () => '下轮末 5×5', late: () => '下轮末 3×3', melee: () => '近身', arc: () => '横扫 3格', single: (r, b, m) => `单点 ${m > 1 ? m + '~' + r : r}格`, rush: r => `冲锋 ${r}格`, ray: r => `直线 ${r}格`, wave: r => `宽浪 ${r}格`, fan: r => `扇形 ${r}格`,
  row: (r, b) => `横排 ${b}格`, cross: (r, b) => `${r > 1 ? r + '格内 · ' : ''}${b > 1 ? '大' : ''}十字`, burst: (r, b) => `${r}格内 · ${b > 1 ? '5×5' : '3×3'}`, pulse: r => `周身 ${r}格`, ring: r => `外圈 ${r}格`, seek: (r, b) => `${r}格内追踪${b}人`,
};
const SPAN_TELL = {
  global: () => '打场上所有的人', meteor: () => '砸中一大片', late: () => '打三乘三的一片，下一轮结束才发作', melee: () => '贴着身打，只打选中的那一个', arc: () => '横着扫过去，打面前三格', single: (r, b, m) => `${two(r)}格之内，只打选中的那一个${m > 1 ? `，隔得不到${two(m)}格反而打不着` : ''}`,
  rush: r => `一路冲过去，最远${two(r)}格，路上碰到的都挨一下，停在他跟前`, ray: r => `直着打穿${two(r)}格，一条线上的人都挨打`, wave: r => `三格宽的一道往前推${two(r)}格`, fan: r => `从身前铺开${two(r)}格`, row: (r, b) => `${two(r)}格之内，打他左右那一排，一共${two(b)}格`,
  cross: (r, b) => `${r > 1 ? two(r) + '格之内，' : ''}在他脚下炸成十字，四个方向各伸出去${two(b)}格`, burst: (r, b) => `${two(r)}格之内，打${b > 1 ? '五乘五的一大片' : '三乘三的一片'}`, pulse: r => r > 1 ? `打你身边${two(r)}格之内的人` : '打你身边一圈的人', ring: r => `只打正好隔着${two(r)}格的那一圈，贴上来的反而打不着`, seek: (r, b) => `${two(r)}格之内，追着${two(b)}个人打`,
};
/* ---------- 对手的招 ---------- */
// 名字跟上面对得上的用同一条。别的看他那句话里写的是什么动作，从上往下，头一条对上的算；群攻没对上就是一片，单体没对上就是单点
const FOE_SCOPE = [
  [/大水|浪|潮|洪水|冲水|海水|翻海|泥石|雪崩|掀了起来，把你盖|尸群|虫群|涌/, ['wave', 3]],
  [/炮|光线|光束|电磁|射穿|打穿|贯穿|隔着.{1,4}(墙|条河)|一道.{0,6}(光|水|火|血|黑)|喷出一(道|股|条)|直直地|一条线/, ['ray', 5]],
  [/(天上|头顶|头上|半空|高处|天花板).{0,12}(砸|落|掉|劈|压|坠|降|踩)|雷.{0,6}(劈|落)|(脚下|脚底|地下|地底|地里|地面).{0,10}(裂|烂|塌|陷|开|炸|冒|钻|穿|没有|拱|伸)|炸开|炸了/, ['cross', 4, 1]],
  [/喷|吐.{0,10}(水|火|雾|毒|气|血|汁|烟|虫)|吹|呼出|洒|撒|泼|火焰|火舌|寒气|毒雾|烟|酒雾|粉|沙子|石子|碎片|碎玻璃|几十把|一排飞刀|上百|漫天|满天|花瓣|箭雨|针雨/, ['fan', 3]],
  [/(撞|扑|冲|窜|俯冲|飞)(了|过|向|着|到|下|进|上).{0,3}(来|去|你|过来)|一步就|猛冲|冲锋|纵马|直撞/, ['rush', 3]],
  [/箭|弓|枪|子弹|射|镝|弹丸|炮弹|标枪|掷|抛|朝你(摔|扔|丢|飞)|扔了?过来|丢(到|过)|甩出一(把|支)|飞刀|飞钉/, ['single', 5, 0, 2]],
  [/横(扫|着|斩|劈)|扫了?过|抡|挥(刀|爪|拳|臂|手)|甩(尾|头)|一圈/, ['arc', 1]],
  [/尖叫|吼|啸|叫了|喊了一声|唱|哭|钟|鼓|琴|号角|一起念|嗡嗡|震/, ['pulse', 2]],
  [/墙|围|两(边|侧|头)|合拢|夹|一圈圈|堵|关(在|了进)|锁/, ['row', 4, 3]],
  [/缠|捆|绑|拽|拉|勾|绳|链|舌|丝|藤|套|卷住|拖|伸(手|出|下|进)|抓|攥|按|捂|抱|掐|咬/, ['single', 3]],
  [/刀|剑|刃|爪|拳|踢|踹|脚|砍|刺|扎|捅|戳|牙|斧|锤|舔|拧|拎|捏|勒|一掌|推了|坐在|压了|盖在|含在|卷起|把你弹/, ['single', 2]],
];
spans(['single', 4, 0, 2], '万里锁'); spans(['rush', 3], '玉犬 玉犬·浑 贯牛 冰刃 破车 横滚 掠身'); spans(['rush', 4], '投射咒法'); spans(['wave', 3], '脱兔 兔群 八种式神'); spans(['pulse', 2], '反重力机构 化身玉藻前 重力 掀楼'); spans(['single', 3], '飞膝 合口土器 丛云出尾'); spans(['single', 4], '模仿 咒言 鵺 大蛇 不义游戏 挑甜点 酸浆眼 木头人 四眼巨鼠 眼窝竹笋 松尾山倒戈 剑柄上的手');
spans(['single', 5], '潜影'); spans(['ray', 4], '宇守罗弹'); spans(['cross', 4, 2], '四面迎火'); spans(['burst', 4, 1], '花田'); spans(['burst', 3, 1], '土虫蠕定 塌倒 触腕'); spans(['fan', 2], '锯嘴'); spans(['fan', 3], '吐雾');
const foeShape = {};
const oneHit = p => p[0] === 'single' || p[0] === 'melee', fromName = n => SCOPE[n] ? +!oneHit(SCOPE[n]) : undefined;
const scopeOf = o => foeShape[o.n0 || o.n] ??= (p => o.wide && oneHit(p) ? ['burst', 3, 1] : p)((FOE_SCOPE.find(r => r[0].test(o.d || '')) || [0, ['single', 4]])[1]);
// 冲过去以后停在人跟前，挑离自己最近的空格
function lunge(f, a, t) {
  if (t?.cell === undefined || a.cell === undefined || pinnedHere(f, a) || cellGap(a.cell, t.cell) < 2) return; const busy = busyCells(f);
  const c = adjacentTiles(t.cell).filter(v => !busy.has(v)).sort((v, w) => cellGap(v, a.cell) - cellGap(w, a.cell) || manhattan6(v, a.cell) - manhattan6(w, a.cell))[0]; if (c !== undefined) a.cell = c;
}
