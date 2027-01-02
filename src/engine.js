// 规则：角色由一串抽取结果推出来，nextStep 给出下一个转盘
const sum = a => a.reduce((x, y) => x + y, 0);
const CE = ['out', 'ctl', 'cap', 'eff'];
const BIG3 = ['gojo', 'zenin', 'kamo'];
const isArt = c => !!c.art;

// 三档难度。k 写在开始界面的大按钮上，h 是剧情里选的时候的说明
const LEVELS = [
  { n: '正常', k: '看得到对手的下一步，能倒回，随时能存档。', h: '有辅助：对手下一步画出来，能替你出招，一盘棋能倒回三次', t: 6 },
  { n: '困难', k: '只看得到手势，不能倒回，对手更耐打，队友会死。', h: '没有辅助：只看得见对手的手势，走错了不能倒回，队友倒下就是死了，对手也更耐打', t: 11 },
  { n: '地狱', off: '还没有做好', k: '比困难还要难，以后再开。', h: '还没有做好', t: 13 },
];
// 这一局是不是困难。新剧情记在剧情里，老剧情记在人身上
const isHard = c => !!(c.hard);

// 开局天赋：开始之前先选三个，成就拿得多了还能多选。luck 是能左右转盘的次数，up 是直接涨的属性
// 头六个谁都有，往下的拿成就换：f 是哪个成就，how 写怎么拿，lv 是只有哪个难度才给挑
const BOONS = [
  { id: 're', n: '后悔药', d: '转出来不满意就重转，一共3次', luck: { re: 3 } }, { id: 'trim', n: '鸿运当头', d: '前4次抽属性，不会抽到三级以下', luck: { trim: 4 } },
  { id: 'body', n: '铜皮铁骨', d: '体质和体术各涨2级', up: { body: 2, fight: 2 } }, { id: 'flow', n: '咒力如海', d: '咒强和咒总量各涨2级', up: { out: 2, cap: 2 } },
  { id: 'fine', n: '心细如发', d: '咒操和咒效各涨2级', up: { ctl: 2, eff: 2 } }, { id: 'tough', n: '命硬', d: '每打一场，有一次被打到断气也能咬着牙站住' },
  { id: 'bias', f: 'n_end', n: '天道偏心', d: '前4次抽属性，一级以上的格子大一倍', how: '正常难度，活着走出新宿决战', luck: { bias: 4 } }, { id: 'own', f: 'n_none', n: '我命由我', d: '转完能把指针挪到想要的那一格，只有1次', how: '正常难度，一次都没有倒回，也没有读过档，活着走出新宿决战', luck: { own: 1 } },
  { id: 'late', f: 'n_back', n: '大器晚成', d: '天赋往上跳3档，长本事的盘上开窍多两格', how: '正常难度，一场仗把三次倒回全部用光，最后打赢了', up: { gift: 3 } },
  { id: 'flash', f: 'spark2', n: '黑闪眷顾', d: '生下来就练成了黑闪，拳脚和咒具打出黑闪的概率翻倍', how: '自己打的一场仗里打出两次黑闪' }, { id: 'first', f: 'clean', n: '抢先一步', d: '每打一场，头一轮多2点行动点', how: '自己打赢大事里的一场仗，从头到尾没有受过伤' },
  { id: 'edge', f: 'last', n: '背水一战', d: '血剩30%以下的时候，伤害增加30%', how: '自己打的一场仗，血掉到10%以下还是打赢了' }, { id: 'multi', f: 'den1', n: '一心多用', d: '每轮能多同时放一个术式，没有术式的改成体术涨2级', how: '自己打的一场仗里展开过领域，最后打赢了' },
  { id: 'rct', f: 'rice', n: '天生反转', d: '生下来就会反转术式，学不了的改成体质涨2级', how: '2007年夏天进山接应灰原雄，他没有死在那次任务里' }, { id: 'rare', f: 'cage', n: '骨骼惊奇', d: '特级和相传术式的格子大两倍，没有术式的改成体质涨2级', how: '2007年夏天去村子里找夏油杰，他没有杀人，也没有离开高专' },
  { id: 'finer', f: 'worst', n: '不落俗套', d: '寻常术式的格子全换成强力术式，没有术式的改成体术涨2级', how: '2018年9月抢在真人前面拉住吉野顺平，他没有被改造' }, { id: 'bound', f: 'sisters', n: '天与咒缚', d: '生下来就有天与咒缚，咒力和身体只留一头。咒灵和咒骸改成体质涨2级', how: '闯进禅院家的咒灵坑，把真希和真依一起救了出来' },
  { id: 'charm', f: 'triple', n: '人见人爱', d: '认识的人多半愿意帮你，大事里常常多一个人来帮忙', how: '涩谷那一夜救下七海建人，他没有死在真人手里' }, { id: 'twin', f: 'early', n: '刻印松动', d: '开局更容易抽到多个术式', how: '新宿决战还没有开始，羂索就已经死了' },
  { id: 'heir', f: 'o_heir', n: '传家宝', d: '一开局手里就有一件一级咒具', how: '从古代开局，活到羂索带着契约来找你那一年' },
  { id: 'see', f: 'h_any', lv: 1, n: '看穿', d: '困难里也看得到对手下一步要干什么', how: '困难难度，活着走出新宿决战' }, { id: 'back', f: 'h_lose', lv: 1, n: '回头路', d: '困难里每打一场也能倒回一次', how: '困难难度，打输过三场，还是活着走出了新宿决战' },
  { id: 'past', f: 'h_old', n: '上辈子学过', d: '开局多会两个技巧', how: '困难难度，从古代开局，活着走出了新宿决战' }, { id: 'peak', f: 'h_suk', n: '破格', d: '抽属性的盘上多出强特、超特和超特之上三格', how: '困难难度，在新宿决战里亲手打赢两面宿傩' },
  // 行李：藏着的困难成就换来的，不算天赋，只能带一件
  { id: 'b_card', bag: 1, f: 'x_card', n: '空白名片', d: '羂索的名单上没有你，他不会来抢你的身体，也不会绑走你身边的人' }, { id: 'b_blade', bag: 1, f: 'x_blade', n: '释魂刀', d: '一开局手里就有这把特级咒具，不管对手多硬都砍得进去' },
  { id: 'b_photo', bag: 1, f: 'x_photo', n: '旧照片', d: '到了现代，五条悟和夏油杰只要还在，一见面就当你是挚友' }, { id: 'b_box', bag: 1, f: 'x_box', n: '旧木箱', d: '开局抽属性，每一项都等于抽两回，留高的那一回' },
  { id: 'b_coin', bag: 1, f: 'x_coin', n: '五百円硬币', d: '转盘定输赢的时候，没打过的那一格小30%' },
  // 这两个不再给人选，先前选过的那几局还留着
  { id: 'smith', gone: 1, n: '天生巧手', d: '生下来就会制作咒具，手艺从熟手起步，还带着一件二级咒具' }, { id: 'barrier', gone: 1, n: '天生结界', d: '生下来就会超级结界术，也更容易觉醒领域展开' },
  { id: 'cicada', f: 'dead1', n: '春秋必成', d: '死后回到从前的大事开始之前，属性也变回去。第一次必成，之后35%起，每次少5%', how: '随便哪一局，死过一次就算' },
];
// 拿到过哪些成就，记在浏览器里。成就都有哪些写在 feats.js 和 ln-feats.js，那一半是后下的
const FEAT_KEY = 'jujutsu-feats', featList = () => { try { return JSON.parse(localStorage.getItem(FEAT_KEY)) || {}; } catch { return {}; } };
// 眼下能挑哪些天赋：头六个，加上成就换来的。old 是新版以前就打通过的老玩家，原来那些都留给他
const OLD_BOON = new Set(['own', 'bias', 'late', 'rct', 'twin', 'rare', 'finer', 'flash', 'multi', 'charm', 'cicada']);
const boonOpen = (b, got, old) => !b.gone && (!b.f || !!got[b.f] || !!old && OLD_BOON.has(b.id)), offerOf = (hard, old, got = featList()) => BOONS.filter(b => !b.bag && boonOpen(b, got, old) && (b.lv === undefined || b.lv === hard));
// 开局能带几个：三个起，成就满二十五个多一个，满五十个再多一个
// 成就换来的底子，不占天赋的位置：哪一项练到过超特+5，往后开局那一项高一级；评级到过超特+1、+3、+5、+7，各多给一级，给谁由转盘定
const PLUS_ONE = { m_body: 'body', m_out: 'out', m_ctl: 'ctl', m_cap: 'cap', m_eff: 'eff', m_fight: 'fight' }, PLUS_ANY = ['g1', 'g3', 'g5', 'g7'];
const plusOf = (got = featList()) => { const s = {}, n = PLUS_ANY.filter(f => got[f]).length; for (const f in PLUS_ONE) if (got[f]) s[PLUS_ONE[f]] = 1; return n || Object.keys(s).length ? { s, n } : null; };
const FEAT_STEP = [25, 50], boonMax = (got = featList()) => 3 + FEAT_STEP.filter(n => Object.keys(got).length >= n).length;
// 先前安排过的开局：头两道刻印定死是无下限和十种影法术。现在不再给了，正走着的那一局照旧
// 开局前自己挑好的术式，只管出生时抽的那一回
const wished = c => c.wish && !c.st ? ['common', 'strong', 'clan', 'special', 'origin'].find(t => artsIn(t).some(a => a.id === c.wish)) : '', artsIn = t => (t === 'origin' ? Object.values(ARTS.origin) : ARTS[t]).filter(a => !RESTED.has(a.id));
const FATE_ART = ['infinity', 'shadow'], fated = c => !!c.boon?.includes('pair');
const blessed = (c, id) => !!c.boon?.includes(id), noRct = c => c.kind?.id === 'corpse' || !!c.heaven;
// 天赋给的本事用不上的时候，改成涨体质或者体术
const spareUp = (c, id) => id === 'body' ? 2 * [blessed(c, 'bound') && !flesh(c), blessed(c, 'rct') && noRct(c), blessed(c, 'barrier') && noCE(c), blessed(c, 'flash') && noCE(c), blessed(c, 'rare') && !c.art].filter(Boolean).length : id === 'fight' && !c.art ? 2 * ['multi', 'finer'].filter(b => blessed(c, b)).length : 0;
// 骨骼惊奇把稀有的档次撑大，不落俗套把寻常那一格并进强力里。多出来的刻印也照这个抽
// 本源在咒灵那里本来就占四成，不算稀有，不跟着变大
const RARE = ['special', 'clan'];
function tierW(c) {
  const W = { ...ART_W[artKey(c)] }; if (blessed(c, 'finer') && W.common) { W.strong = (W.strong || 0) + W.common; delete W.common; }
  if (blessed(c, 'rare')) for (const id of RARE) if (W[id]) W[id] *= 3; return W;
}
const noCE = c => c.heaven?.id === 'zero';
// 抽到的那一项再加上开局天赋的份
function bless(c, id) {
  // 身上多一道刻印，咒操就多两级
  const more = id === 'ctl' && c.arts?.length && !c.heaven ? c.arts.length * 2 : 0; if (id === 'ctl') c.arted = c.arts?.length || 0; if (more && c.stats.ctl > 0) { const a = c.stats.ctl, b = Math.min(TIER.length - 1, a + more); c.stats.ctl = b; c.shift = { t: (c.shift?.t || '') + `多出来的刻印让${nameOf(id)}从${lvn(id, a)}升到${lvn(id, b)}。`, ups: { ...c.shift?.ups, ctl: (c.shift?.ups.ctl || 0) + b - a } }; }
  const n = sum(BOONS.filter(b => blessed(c, b.id)).map(b => b.up?.[id] || 0)) + spareUp(c, id) + (c.plus?.s?.[id] || 0), a = c.stats[id];
  if (!n || !(a > 0) || c.heaven && id !== 'gift' && PACT[c.heaven.id].from.includes(id)) return;
  const b = Math.max(a, Math.min(id === 'gift' ? 12 : 14, a + n)); if (b === a) return; c.stats[id] = b;
  const t = `${n === c.plus?.s?.[id] ? '从前练出来的底子' : '开局天赋'}让${nameOf(id)}从${lvn(id, a)}升到${lvn(id, b)}。`; c.shift = { t: (c.shift?.t || '') + t, ups: { ...c.shift?.ups, [id]: (c.shift?.ups[id] || 0) + b - a } };
}

// 身处哪个大时段，1989年以后都算现代
const ageOf = c => AGE[c.era?.id] || 'now', oldAge = c => ageOf(c) !== 'now';
const asIn = (c, o) => { const x = oldAge(c) && BRANCH_OLD[c.kind?.id]?.[o.id]; if (!x) return o; const { nara, heian, sengoku, edo, meiji, ...y } = x; let { f, ...z } = x[ageOf(c)] || ageOf(c) === 'sengoku' && x.edo || y; if (f && c.sex === 'f') z = f; return { ...o, ...(z.n ? { s: undefined } : {}), ...z }; };
const kindList = c => KINDS.map(o => o.id === 'human' && SWARM[c.era?.id] ? { ...o, w: o.w * 1.6 } : o);
// 觉醒和受肉都是羂索在2018年弄出来的，别的年代没有这两种人
const branchList = c => BRANCH[c.kind.id].list.filter(o => o.id === 'awake' ? c.era.y > 2018.85 && c.era.y < 2020 : o.id === 'vessel' ? c.era.y > 2018.6 : true).map(o => asIn(c, { ...o, w: o.w * (SWARM[c.era.id]?.[o.id] || 1) }));
// 五条家是菅原道真的后代，奈良时代还没有这一家，也没有无下限
const absent = (c, id) => RESTED.has(id) || oldAge(c) && MODERN_ART.has(id) || ageOf(c) === 'nara' && id === 'infinity';

// 性别和年纪
const flesh = c => ['sorcerer', 'human'].includes(c.kind?.id), cn2 = n => n <= 10 ? CN[n] : n < 20 ? '十' + CN[n % 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
const sexList = c => { const p = flesh(c) ? 'person' : c.kind.id, d = SEX_D[c.kind.id + (oldAge(c) ? 'O' : '')]; return SEX[p].map(o => ({ ...o, d: o.d || d[o.id] })); };
const sexText = c => { const o = c.sex && c.kind && SEX[flesh(c) ? 'person' : c.kind.id].find(o => o.id === c.sex); return o ? o.c || o.n : null; };
const bandOf = a => BAND.find(b => a < b.to), rung = (L, y) => L.filter(o => o.y <= y + .01).pop();
const ageK = c => c.age === undefined || !c.kind ? null : c.kind.id === 'curse' ? rung(AGE_CURSE, c.age).k : c.kind.id === 'corpse' ? rung(AGE_CORPSE, c.age).k : c.age > 129 ? (AGE_SOUL.find(o => c.era && o.at < c.era.y - c.age + 9 && o.at > c.era.y - c.age - 9) || AGE_SOUL[0]).k : bandOf(c.age).k;
// 现在多大了：开局的年纪，加上从那以后过去的年数
const livedOf = c => !c.st || c.st.i < 0 ? 0 : Math.max(0, whenOf(c) - WHEN[c.st.path[0]]), ageNow = c => c.age === undefined ? undefined : c.still !== undefined && c.lab?.life > 1 ? c.still : c.age + livedOf(c);
const ageText = (c, n = ageNow(c)) => n === undefined || !c.kind ? null : flesh(c) ? (n < 130 ? Math.floor(n + 1e-6) + '岁' : longFor(n).replace('年', '岁')) : n < .3 ? (c.kind.id === 'curse' ? '刚诞生' : '刚做好') : n < 1 ? '几个月' : n < 10 ? '几年' : n < 20 ? '十几年' : n < 100 ? '几十年' : longFor(n);
function ageList(c) {
  const k = c.kind.id, b = c.branch.id, lived = livedOf(c);
  if (k === 'curse') return AGE_CURSE.filter(o => !oldAge(c) || o.y < 900).map(o => o.id === 'c5' && oldAge(c) ? { ...o, d: '你活得太久，连自己是哪一年生出来的都记不清了。' } : o);
  if (k === 'corpse') return AGE_CORPSE;
  if (b === 'vessel') return AGE_SOUL.map(o => ({ ...o, y: Math.floor(c.era.y) - o.at }));
  if (b === 'student' && !oldAge(c) && !lived) return [30, 28, 24, 13, 5].map((w, i) => yearsOld(c, 15 + i, w));
  // 别的身份分成十来段，每一段里具体是几岁看前面抽到了什么，所以每一局盘上的岁数都不一样
  const R = oldAge(c) && AGE_OLD[b] || AGE_AT[b] || [18, 60, 28], lo = Math.max(R[0], 14 + Math.ceil(lived)), hi = Math.max(lo + 8, Math.min(R[1], 96 - spanOf(c) + lived)), n = Math.min(10, hi - lo + 1), s = hash(c.log.map(l => l.o.id).join() + c.sex), top = Math.max(lo, R[2]);
  return Array.from({ length: n }, (_, i) => { const a = Math.floor(lo + (i + hash(s + '|' + i) % 997 / 997) * (hi - lo + 1) / n); return yearsOld(c, a, Math.max(.8, 10 * Math.exp(-(((a - top) / ((hi - lo) / 2.4)) ** 2)))); });
}
const yearsOld = (c, a, w) => { const b = bandOf(a); return { id: a, n: a + '岁', s: cn2(a) + '岁', y: a, w, t: b.t, d: b.d + (!oldAge(c) && AGE_SAY[a] || '') }; };
const sexStep = c => ({ key: 'sex', title: '抽取性别', ask: { curse: '咒灵从人的恐惧里长出来，多半没有性别。', corpse: '咒骸有没有性别，全看做它的人怎么想。' }[c.kind.id] || '男女对半开，极少数人从来不说。', list: sexList(c), put: o => { c.sex = o.id; if (c.branch) c.branch = asIn(c, byId(BRANCH[c.kind.id].list, c.branch)); } });
const ageStep = c => ({ key: 'age', title: c.kind.id === 'curse' ? '诞生了多久' : c.kind.id === 'corpse' ? '做好了多久' : '抽取年龄', ask: c.kind.id === 'curse' ? '活得越久咒力越厚，刚诞生的长得最快。' : c.kind.id === 'corpse' ? '用得越久越顺手，刚做好的学得最快。' : c.branch.id === 'vessel' ? '看看住在你身体里的那个人是哪一年死的。' : c.branch.id === 'student' && !oldAge(c) ? '高专的学生都在十五到十九岁之间。' : '年纪越轻长得越快，年纪越大手越稳，身子骨也越经不起折腾。', list: ageList(c), put: o => { c.age = Math.max(0, o.y - livedOf(c)); } });

function newChar() {
  return { boon: newChar.boon || [], ...(newChar.plus ? { plus: newChar.plus } : {}), ...(newChar.wish ? { wish: newChar.wish } : {}), raw: {}, pend: {}, shift: null, kind: null, branch: null, clan: undefined, tier: undefined, art: undefined, seals: undefined, xtier: null, lost: null, has: undefined, trait: undefined, heaven: undefined, stats: {}, want: undefined, skills: [], era: null, log: [] };
}

// 某项属性受到的倾向，以及是谁造成的
function lean(c, id) {
  const src = [[c.kind?.n, KIND_K[c.kind?.id]], [c.branch?.n, c.branch?.k], [c.clan?.n, c.clan?.k], [c.trait?.n, c.trait?.k], ['年纪', ageK(c)], ['你的手艺', c.maker]];
  let k = 0; const up = [], down = [];
  for (const [n, m] of src) {
    if (!m) continue;
    const v = (m[id] || 0) + (id === 'gift' ? 0 : m.all || 0);
    k += v;
    if (v >= .1) up.push(n); else if (v <= -.1) down.push(n);
  }
  // 前面几项抽得好，身体底子好，后面的战斗属性也会跟着偏高，反过来一样
  if (id !== 'gift') {
    const v = Math.max(-.4, Math.min(.4, .045 * sum(STATS.filter(s => s.id !== 'gift' && c.stats[s.id] !== undefined && fixed(c, s.id) === undefined).map(s => (c.raw[s.id] ?? c.stats[s.id]) - 5))));
    k += v;
    if (v >= .1) up.push('前面的底子'); else if (v <= -.1) down.push('前面的底子');
  }
  return { k, up, down };
}
// 天与咒缚拿走一头补另一头。每项照常抽，抽完自动转移：keep 是拿走之后还剩多少，rate 是一级能换几级
const PACT = {
  zero: { from: CE, keep: 0, rate: 1 / 3, to: { out: 'body', cap: 'body', ctl: 'body', eff: 'body' }, side: ['body'] },
  force: { from: ['body', 'fight'], keep: 1, rate: 1, to: { body: 'out', fight: 'ctl' }, side: ['out', 'cap', 'ctl', 'eff'] },
};
// 肉体那一头还留着咒力或者术式的，只有老存档里才有
const mixed = c => c.heaven?.id === 'half' || c.heaven?.id === 'zero' && !!c.st && (!!c.art || CE.some(id => c.stats[id] > 0));
// 从前还有一种留着一点咒力的肉体，零咒力的普通人也能在死灭回游里觉醒出咒力，现在都没有了。这些人把剩下的咒力全转进肉体，算成零咒力
function rebind(c) {
  if (!c.heaven || c.st?.end) return;
  if (mixed(c)) {
    c.heaven = HEAVEN[0]; for (const l of c.log || []) if (l.key === 'heaven') l.o = HEAVEN[0];
    for (const id of CE) if (c.stats[id] > 0) { c.frac = (c.frac || 0) + c.stats[id] * PACT.zero.rate; c.stats[id] = 0; const n = Math.floor(c.frac); c.frac -= n; pour(c, PACT.zero.to[id], n); }
    if (c.st) { c.art = null; c.arts = undefined; c.tier ??= 'none'; }
    c.skills = c.skills.filter(s => ['weapon', 'trace', 'hide', 'soul', 'smith'].includes(s.id) || TOOLS.some(t => t.id === s.id));
  }
}
const nameOf = id => STATS.find(s => s.id === id).n;
// 把 n 级加到收益的那一头。还没抽到的先记着，等抽到那一项时一起算
function pour(c, first, n) {
  const side = PACT[c.heaven.id].side, order = [first, ...side.slice(side.indexOf(first) + 1), ...side.slice(0, side.indexOf(first))], got = {};
  for (let k = 0; n > 0 && k < 40; k++) {
    // 咒力那一头有四项，一级一级轮着分；肉体那一头先补满对应的那项
    const l = order.filter(id => (c.stats[id] ?? 5) + (c.stats[id] === undefined ? c.pend[id] || 0 : 0) < 14); if (!l.length) break;
    const id = side.length > 2 ? l[k % l.length] : l[0]; n--;
    if (c.stats[id] === undefined) c.pend[id] = (c.pend[id] || 0) + 1; else c.stats[id]++;
    got[id] = (got[id] || 0) + 1;
  }
  return got;
}
function drawStat(c, id, v) {
  c.stats[id] = v; c.raw[id] = v;
  const m = c.heaven && PACT[c.heaven.id]; if (!m || id === 'gift') return;
  const say = [], ups = {};
  if (m.from.includes(id)) {
    const left = Math.min(v, m.keep), lose = v - left, before = { ...c.stats };
    c.stats[id] = left; c.frac = (c.frac || 0) + lose * m.rate; const n = Math.floor(c.frac + 1e-6); c.frac = Math.max(0, c.frac - n);
    ups[id] = left - v;
    const got = pour(c, m.to[id], n), now = [], later = [];
    for (const k in got) if (before[k] === undefined) later.push(nameOf(k)); else { now.push(`${nameOf(k)}从${TIER[before[k]]}升到${TIER[c.stats[k]]}`); ups[k] = got[k]; }
    say.push(!lose ? `天与咒缚没有从${nameOf(id)}里拿走什么。` : `天与咒缚把${nameOf(id)}收到只剩${TIER[left]}，` + (now.length ? now.join('，') : later.length ? `先记到${later.join('和')}头上` : n ? '另一头已经满了，多出来的散掉了' : '攒着等下一项一起转') + (now.length && later.length ? `，剩下的记到${later.join('和')}头上` : '') + '。');
  } else if (c.pend[id]) {
    const to = Math.min(14, Math.max(v, 0) + c.pend[id]); ups[id] = to - v; c.stats[id] = to; delete c.pend[id];
    if (to > v) say.push(`加上天与咒缚转过来的部分，${nameOf(id)}从${TIER[v]}升到${TIER[to]}。`);
  }
  if (say.length) c.shift = { t: say.join(''), ups };
}
// 六眼直接给满咒操，咒效也不会低
function fixed(c, id) {
  if (c.trait?.id === 'eyes' && id === 'ctl') return 15;
}
function range(c, id) {
  let lo = c.trait?.min?.[id] || 1;
  if (c.trait?.id === 'eyes' && id === 'eff') lo = 10;
  return blessed(c, 'peak') ? [lo, 12] : [Math.min(lo, 9), 10];
}

function artKey(c) {
  const b = c.branch.id, k = c.kind.id;
  // 从古代封到后世才放出来的，原来的出身已经换掉了，按种类来
  if (b === 'ancient') return { curse: 'dead', corpse: 'mutant', human: 'vessel' }[k] || 'base';
  if (k === 'sorcerer') return c.clan.id !== 'none' ? (b === 'support' && c.clan.id === 'minor' ? 'support' : c.clan.id) : b === 'support' ? 'support' : 'base';
  if (k === 'human') return ART_W[b] ? b : 'human';
  if (k === 'curse') return b === 'school' || b === 'dead' ? b : ['legend', 'insect'].includes(b) ? 'curse' : 'bigcurse';
  return b;
}
// 在古代抽到的术式，说明里不提后世的人和事
const thenD = (c, a) => a?.dOld && (a.id === 'seance' ? (c.st ? whenOf(c) : c.era.y) < 2007 : c.st ? NODES[c.st.path[c.st.i]]?.old : oldAge(c)) ? { ...a, d: a.dOld } : a, artList = c => artsFor(c).map(a => thenD(c, a));
function artsFor(c) {
  const clan = c.clan?.id;
  if (c.tier === 'origin') return ARTS.origin[c.branch.id] ? [ARTS.origin[c.branch.id]] : artsIn('strong');
  if (c.tier === 'clan') {
    const all = ARTS.clan.filter(a => !absent(c, a.id)), own = all.filter(a => a.clan === clan);
    return own.length ? own : all;
  }
  return ARTS[c.tier].filter(a => !absent(c, a.id)).map(a => {
    let w = a.w;
    if (a.clan) w *= a.clan === clan ? 3 : .5;
    if (c.kind.id === 'curse') w *= { ladder: 0, undying: .3, soul: 2 }[a.id] ?? 1;
    if (a.id === 'brain' && !flesh(c)) w = 0;
    if (c.branch.id === 'awake') w *= { court: 2.5, comic: 2.5, gamble: 1.5, brain: 0, undying: 0, shrine: .5 }[a.id] ?? 1;
    if (c.branch.id === 'vessel') w *= { amber: 2.5, ladder: 2.5, court: 0, comic: 0, gamble: 0 }[a.id] ?? 1;
    return { ...a, w };
  }).filter(a => a.w > 0);
}
// 多出来的刻印很少见。受肉体和突变咒骸的身体里本来就不止一个人，换脑和模仿靠的也是别人的术式
const sealRate = c => (blessed(c, 'twin') ? 6 : 1) * ({ vessel: 2, mutant: 3 }[c.branch.id] || 1) * (c.art.id === 'copy' ? 2 : 1);
function traitRate(c) {
  return TRAIT_RATE[c.clan?.id] || TRAIT_RATE[c.branch.id] || TRAIT_RATE[c.kind.id] || TRAIT_RATE.base;
}
function traitList(c) {
  const k = c.kind.id, clan = c.clan?.id, b = c.branch.id;
  const m = {};
  if (clan === 'gojo') m.eyes = 9;
  if (clan === 'zenin') { m.heaven = 1.7; m.twin = 1.5; }
  if (k === 'human') { m.eyes = .5; m.vessel = 1.6; }
  // 宿傩还活着的时候，世上没有他的手指
  if (['nara', 'heian'].includes(ageOf(c))) m.finger = 0;
  if (k === 'curse') { m.former = b === 'dead' ? 4 : 0; if (b === 'forest') m.fairy = 4; if (b === 'man') m.soulbody = 8; m.bound = b === 'dead' ? 2 : .7; }
  return TRAITS[k === 'curse' ? 'curse' : k === 'corpse' ? 'corpse' : 'person'].map(t => ({ ...t, w: t.w * (m[t.id] ?? 1) })).filter(t => t.w > 0);
}

function skillPool(c) {
  const has = id => c.skills.some(s => s.id === id);
  const { ctl = 0, fight = 0, gift = 0 } = c.stats, k = c.kind.id, b = c.branch.id, clan = c.clan?.id, h = c.heaven?.id;
  const up = (x, r, m) => Math.exp(r * (Math.min(x, 10) - m));
  const m = {
    veil: b === 'support' ? 3 : 1,
    weapon: clan === 'zenin' ? 2 : 1,
    simple: has('kage') ? 0 : 1,
    kage: fight >= 3 ? 1 : 0,
    petal: BIG3.includes(clan) ? 6 : 0,
    basket: b === 'vessel' || oldAge(c) ? 5 : 1,
    object: oldAge(c) ? 4 : 1,
    diverge: fight >= 4 && ctl <= 6 ? 1 : 0,
    flash: fight >= 4 && ctl >= 3 ? up(fight, .3, 6) : 0,
    amplify: ctl >= 6 ? up(ctl, .3, 7) : 0,
    rct: ctl >= 4 ? up(ctl, .45, 6) : 0,
    rctout: has('rct') ? 1 : 0,
    rev: isArt(c) && (has('rct') || c.art.id === 'infinity') ? 1 : 0,
    domain: isArt(c) && ctl >= (has('barrier') ? 3 : 5) ? up(ctl, .5, 7) * (has('barrier') ? 3 : has('veil') ? 1.3 : 1) : 0,
    open: has('domain') && ctl >= 8 ? 1 : 0, barrier: ctl >= 6 ? has('domain') ? 1 : .5 : 0,
    repair: has('rct') && has('domain') && ctl >= 8 ? 1 : 0,
    max: isArt(c) && c.art.id!=='infinity' && ctl >= 5 ? up(ctl, .3, 7) : 0,
    ext: isArt(c) ? up(gift, .15, 6) : 0,
    golem: c.art?.id === 'puppetry' ? 3 : 1,
    science: b === 'elder' ? 1.5 : 1,
    soul: c.trait?.id === 'soulsense' ? 0 : c.art?.id === 'soul' ? 6 : 1,
  };
  if (k === 'curse') Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0, petal: 0, kage: 0, basket: 0, golem: 0, object: 0, simple: .2, weapon: .3, smith: .15, science: .15, diverge: m.diverge * .5, trace: .6, shiki: .5, veil: .5 });
  if (h) Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0 });
  // 简易领域和新阴流是平安时代才有的
  if (ageOf(c) === 'nara') m.simple = m.kage = 0;
  if (k === 'corpse') Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0, petal: 0, basket: 0, object: 0 });
  let only = null;
  if (h === 'zero') { only = ['weapon', 'trace', 'hide', 'soul', 'smith']; m.weapon = 3; m.soul = 4; m.smith = .4; }
  else if ((k === 'human' && !['awake', 'vessel'].includes(b))) only = ['weapon', 'trace', 'vow', 'smith', 'science', 'hide', 'simple'];
  return SKILLS.filter(s => !has(s.id) && (!only || only.includes(s.id))).map(s => ({ ...s, ...(h === 'zero' && NO_CE[s.id]), w: s.w * (m[s.id] ?? 1) })).filter(s => s.w > 0);
}
function skillNW(c) {
  const b = c.branch.id, k = c.kind.id;
  const base = SKILL_N_W[['awake', 'vessel'].includes(b) ? 'sorcerer' : k];
  const r = .09 * ((c.stats.gift ?? 5) - 5) + ({ teacher: .25, elder: .15, curser: .08, support: -.15, vessel: .3, awake: -.2, mutant: .3 }[b] || 0);
  return base.map((w, n) => w * Math.exp(r * (n - 2)));
}
function eraList(c) {
  // 旧存档里先抽了身份的，觉醒和受肉的人去不了古代
  const from = { awake: 2018.86, vessel: 2018.6 }[c.branch?.id] || 0;
  return ERAS.filter(e => e.y >= from);
}
// 技巧名带上术式对应的原著招名
function skillName(c, s) {
  const x = { domain: c.art?.dom, max: c.art?.max, rev: c.art?.rev, ext: c.art?.ext }[s.id];
  return x ? (s.raw || s.n) + '·' + x : s.n;
}

// 旧木箱：抽两回留高的那一回，等于每一格按「两回里最高的是它」来算大小
const twoDraws = (c, L) => { if (!blessed(c, 'b_box')) return L; const all = sum(L.map(o => o.w)); let a = 0; return L.map(o => { const b = a + o.w / all, w = b * b - a * a; a = b; return { ...o, w: w * 100 }; }); };
function nextStep(c) {
  if (!c.era) { const list = eraList(c).filter(o => !fated(c) || AGE[o.id] !== 'nara'); return { key: 'era', title: '抽取时代', ask: '先看你睁开眼睛的时候是哪一年，能当什么人要跟着时代走。', list, pick: list, dense: 1, head: '选择时代', askPick: '你想从什么时候开始？能当什么人要跟着时代走，不想挑就交给转盘。', put: o => c.era = o }; }
  if (!c.kind) return { key: 'kind', title: '抽取身份', ask: `你来到了${c.era.date}，再看你是人、是咒灵，还是一具人偶。`, list: kindList(c).filter(o => !fated(c) || o.id !== 'human'), put: o => c.kind = o };
  if (c.sex === undefined) return sexStep(c);
  if (!c.branch) { const B = BRANCH[c.kind.id]; return { key: 'branch', title: B.title, ask: oldAge(c) && BRANCH_OLD[c.kind.id].ask || B.ask, list: branchList(c), put: o => c.branch = o }; }
  if (c.age === undefined) return ageStep(c);
  if (c.kind.id === 'sorcerer' && c.clan === undefined) {
    const elder = c.branch.id === 'elder', W = CLAN_W[elder ? 'elder' : 'other'];
    const old = oldAge(c), nara = ageOf(c) === 'nara', say = o => elder && o.dElder ? (old ? '没有世家背景，硬是一步步爬到了这个位子。' : o.dElder) : (old ? o.d.replace('与投射咒法', '') : o.d) + (o.id === 'zenin' && c.sex === 'f' ? '这一家的女人连上桌吃饭都要看脸色，你往后得靠拳头让他们闭嘴。' : '');
    return { key: 'clan', title: '抽取家族', ask: nara ? '菅原道真还没有出生，这个年代也就没有五条家。' : elder ? '高层的位子几乎全攥在御三家手里。' : '多数术师出身普通，抽中御三家的机会不大。', list: CLANS.filter(o => !(nara && o.id === 'gojo')).map(o => ({ ...o, w: W[o.id], d: say(o) })), put: o => c.clan = o };
  }
  if (c.tier === undefined) {
    const mineT = wished(c), W = mineT ? { [mineT]: 1 } : fated(c) ? { clan: 1 } : tierW(c);
    return {
      key: 'tier', title: '抽取生得术式', ask: mineT ? '你把眼睛点醒的时候，术式就已经定下来了。' : c.clan && ARTS.clan.some(a => a.clan === c.clan.id) ? c.clan.n + '的血脉让相传术式的格子变大了。' : blessed(c, 'rare') ? '你生来骨骼惊奇，特级和相传的格子都大了两倍。' : '术式是刻在身体里的，先看你有没有，再看是哪个档次。',
      list: Object.keys(W).map(id => ({ id, ...ART_TIERS[id], w: W[id] * (id === 'none' && blessed(c, 'twin') ? .4 : 1) })), put: o => { c.tier = o.id; if (o.id === 'none') c.art = null; },
    };
  }
  if (c.art === undefined) return {
    key: 'art', title: '抽取' + ART_TIERS[c.tier].n, ask: ART_TIERS[c.tier].d, list: wished(c) ? artsIn(c.tier).filter(a => a.id === c.wish).map(a => thenD(c, a)) : fated(c) ? ARTS.clan.filter(a => a.id === FATE_ART[0]) : artList(c),
    put: o => { c.art = o; if (o.built) c.skills.push({ ...SKILLS.find(s => s.id === 'domain'), free: 1 }); },
  };
  // 有术式的人接着看身上有几道刻印，多出来的每一道都再抽一个
  if (c.has === undefined && c.art) {
    const extra = c.arts?.length || 0, nth = '二三四'[extra];
    // 会换脑的人换过好几具身体，身上最少也有三道，小概率四道
    if (c.seals === undefined && hasArt(c, 'brain')) return { key: 'seals', title: '身上有几道刻印', ask: '你换过好几具身体，每一具身体的术式都留了下来，身上最少也刻着三道。', list: [{ ...SEALS[2], w: 88 }, { ...SEALS[3], w: 12 }], put: o => { c.seals = SEALS.findIndex(x => x.id === o.id); } };
    if (c.seals === undefined) return {
      key: 'seals', title: '身上有几道刻印', ask: `绝大多数${{ curse: '咒灵', corpse: '咒骸' }[c.kind.id] || '人'}身上只有一道刻印，多一道就多一个生得术式。`,
      list: SEALS.map((o, i) => ({ ...o, w: i ? o.w * sealRate(c) : o.w })).filter((o, i) => i || !fated(c)), put: o => { c.seals = SEALS.findIndex(x => x.id === o.id); },
    };
    if (extra < c.seals) {
      const W = tierW(c), due = fated(c) && !extra, pool = t => due ? ARTS.clan.filter(a => a.id === FATE_ART.find(x => x !== c.art.id && (c.wish || x !== FATE_ART[0]))) : artList({ ...c, tier: t }).filter(a => !hasArt(c, a.id));
      if (!c.xtier) return { key: 'xtier', title: `第${nth}道刻印是什么档次`, ask: '多出来的刻印也是先看档次，再抽具体是哪一个。', list: (due ? ['clan'] : Object.keys(W).filter(id => id !== 'none' && pool(id).length)).map(id => ({ id, ...ART_TIERS[id], w: W[id] || 1 })), put: o => { c.xtier = o.id; } };
      return { key: 'xart', title: `抽取第${nth}个生得术式`, ask: ART_TIERS[c.xtier].d, list: pool(c.xtier), put: o => { c.arts = [...(c.arts || []), o.id]; c.xtier = null; if (o.id === 'brain') c.seals = Math.max(c.seals, 2); } };
    }
  }
  if (c.has === undefined && blessed(c, 'bound') && flesh(c)) { c.has = true; c.trait = TRAITS.person.find(t => t.id === 'heaven'); }
  if (c.has === undefined) {
    const r = traitRate(c);
    return {
      key: 'has', title: '有没有特殊体质', ask: `特殊体质是天生的，绝大多数${{ curse: '咒灵', corpse: '咒骸' }[c.kind.id] || '人'}都没有。`, put: o => { c.has = o.id === 'yes'; if (!c.has) { c.trait = null; settle(c); } },
      list: [{ id: 'yes', n: '有', w: r, t: 9, d: '抽中了，接着看是哪一种。' }, { id: 'no', n: '没有', w: 100 - r, t: 3, d: '没有特殊体质，后面全靠属性和技巧。' }],
    };
  }
  if (c.trait === undefined) return { key: 'trait', title: '抽取特殊体质', ask: '抽中之后，后面的属性转盘多半会跟着改变。', list: traitList(c).filter(o => !(fated(c) || wished(c)) || o.id !== 'heaven'), put: o => { c.trait = o; if (o.id !== 'heaven') settle(c); } };
  if (c.trait?.id === 'heaven' && !c.heaven) return {
    key: 'heaven', title: '天与咒缚补给了哪一头', ask: '补肉体就拿走咒力，补咒力就拿走肉体。', list: HEAVEN,
    put: o => { c.heaven = o; if (o.id !== 'force') { if (c.art) c.lost = c.art; c.art = null; c.arts = undefined; c.skills = []; } settle(c); },
  };
  if (c.over) { const s = STATS.find(s => s.id === c.over); return { key: 'over', stat: s, title: `${s.n}，超特之上加几`, ask: '抽进这里的人，一只手就数得过来。', list: OVER.map((w, i) => ({ id: 13 + i, n: TIER[13 + i], w, t: 13 + i, d: OVER_D[s.id] })), put: o => { c.over = ''; drawStat(c, s.id, o.id); bless(c, s.id); } }; }
  for (const s of STATS) if (c.stats[s.id] === undefined) {
    const [lo, hi] = range(c, s.id), { k, up, down } = lean(c, s.id);
    const and = a => a.length > 1 ? a.slice(0, -1).join('、') + '和' + a[a.length - 1] : a[0];
    const hint = [up.length && and(up) + '会把它往上推', down.length && and(down) + '会拖后腿'].filter(Boolean).join('，');
    return {
      key: s.id, stat: s, title: '抽取' + s.n, ask: s.ask + (c.heaven && s.id !== 'gift' ? (PACT[c.heaven.id].from.includes(s.id) ? `抽到多少，天与咒缚就自动转走多少。` : c.pend[s.id] ? `已经有${c.pend[s.id]}级从另一头转过来等着。` : '') : hint ? hint + '。' : ''),
      list: twoDraws(c, [...STAT_W, ...(blessed(c, 'peak') ? STAT_PEAK : [])].map((w, i) => ({ id: i + 1, n: lvn(s.id, i + 1), w: w * Math.exp(k * ((i < 8 ? i : 7 + (i - 7) * .5) - 4)), t: i + 1, d: STAT_D[s.id][i] })).filter(o => o.id >= lo && o.id <= hi).concat(s.id === 'gift' || !blessed(c, 'peak') ? [] : { id: 'over', n: '超特之上', s: '超特+', w: OVER_W * Math.exp(k * 5), t: 13, d: '超特已经装不下，再转一次看往上加几。' })),
      put: o => { if (o.id === 'over') c.over = s.id; else { drawStat(c, s.id, o.id); bless(c, s.id); } },
    };
  }
  // 评级走到过高处的人，往后开局多给几级，一级一级转
  if ((c.plused || 0) < (c.plus?.n || 0)) {
    const L = STATS.filter(s => s.id !== 'gift' && fixed(c, s.id) === undefined && c.stats[s.id] > 0 && c.stats[s.id] < 14 && !(c.heaven && PACT[c.heaven.id].from.includes(s.id))), up = id => lvn(id, c.stats[id] + 1); if (!L.length) c.plused = c.plus.n;
    else return { key: 'plus', title: '多出来的一级给谁', ask: '你从前走得太远，这一回落地的时候，身上还留着一点底子。', list: L.map(s => ({ id: s.id, n: s.n, w: 1, t: c.stats[s.id] + 1, d: `${s.n}从${lvn(s.id, c.stats[s.id])}升到${up(s.id)}。` })), put: o => { c.stats[o.id]++; c.plused = (c.plused || 0) + 1; } };
  }
  if (c.want === undefined) {
    const W = skillNW(c), top = Math.min(6, skillPool(c).length);
    return { key: 'want', title: '能抽几个技巧', ask: '天赋越高，能抽到的技巧越多。', list: SKILL_N.map((o, n) => ({ ...o, id: n, w: W[n] })).filter(o => o.w > 0 && o.id <= top), put: o => c.want = o.id + (blessed(c, 'past') ? 2 : 0) };
  }
  const got = c.skills.filter(s => !s.free).length;
  if (got < c.want) {
    const pool = skillPool(c);
    if (pool.length) return { key: 'skill', title: `抽取第${'一二三四五六七八'[got]}个技巧`, ask: '咒操和体术越高，高级技巧的格子越大，有些要先学会前一个才会出现。', list: pool.map(s => ({ ...s, raw: s.n, n: skillName(c, s), s: s.s || s.n })), put: o => c.skills.push(o) };
  }
  return null;
}
// 体质定下来之后，把锁死的属性一次填好
function settle(c) {
  for (const s of STATS) { const v = fixed(c, s.id); if (v !== undefined) c.stats[s.id] = v; }
  if (blessed(c, 'rct') && !noRct(c)) { if (c.kind.id === 'curse') c.rx = Math.max(c.rx || 0, 10); else if (!c.skills.some(s => s.id === 'rct')) c.skills.push({ ...SKILLS.find(s => s.id === 'rct'), free: 1 }); }
  const born = id => { if (!c.skills.some(s => s.id === id)) c.skills.push({ ...SKILLS.find(s => s.id === id), free: 1 }); };
  if (blessed(c, 'barrier') && !noCE(c)) born('barrier');
  if (blessed(c, 'flash') && !noCE(c)) born('flash');
  if (blessed(c, 'smith')) { born('smith'); c.craft = Math.max(c.craft || 0, CRAFT_XP[1]); if (!c.gear) { const h = hash(c.log.map(l => l.o.id).join()), k = GEAR_TYPE[(h >>> 7) % GEAR_TYPE.length].id, L = QUIRK.filter(q => q.lo < 4 && !(q.only && !q.only.includes(k)) && !q.not?.includes(k)), g = { n: '', g: 3, k, m: 1, b: 1, s: 0, q: [L[h % L.length].id] }; g.n = gearName(c, g); c.gear = [g]; } }
}

function power(c) {
  const g = id => c.stats[id] ?? 0;
  const C = .34 * g('out') + .26 * g('ctl') + .22 * g('cap') + .18 * g('eff'), B = .5 * g('body') + .5 * g('fight');
  let p = .68 * Math.max(C, B) + .32 * Math.min(C, B);
  if (c.art) p += c.art.p ?? { common: .35, strong: .8 }[c.tier] ?? 1;
  p += .6 * (c.arts?.length || 0) + Math.min(2, sum(c.skills.map(s => s.p)));
  p += sum(COMBOS.filter(x => x.p && x.if(c)).map(x => typeof x.p === 'function' ? x.p(c) : x.p));
  return p;
}
//           四级 三级 准二 二级 准一 一级 顶尖 弱特 标特 强特 超特
const CUT = [2.6, 3.7, 4.7, 5.5, 6.2, 7.2, 8.3, 9.6, 10.7, 12.1, 15, 17.4, 18.6, 19.8, 21, 22.2, 23.4, 24.6, 25.8, 27];
function finish(c) {
  c.power = power(c);
  c.grade = 1 + CUT.filter(x => c.power >= x).length;
  c.combos = COMBOS.filter(x => x.if(c));
  return c;
}

/* ---------- 抽取时也要用到的几样。剧情和战斗的代码网页版是后下的，这几样得跟着抽取先到 ---------- */
// 锻造熟练度攒到多少升一档
const CRAFT_XP = [0, 2, 4, 7, 10, 13];
// 反转术式的等级。打仗时回血、平时精修都会涨熟练度，攒够一档等级就加一
const SKILLED = [4, 10, 18, 28, 40], rxUp = c => SKILLED.filter(n => (c.rx || 0) >= n).length;
const rctLv = c => !c.stats.ctl || c.kind.id !== 'curse' && !owns(c, 'rct') ? 0 : clamp(Math.round((c.stats.ctl + (c.stats.eff || 0)) / 2) + (owns(c, 'rctout') ? 1 : 0) + (owns(c, 'repair') ? 1 : 0) + rxUp(c), 1, MAX);
// 战场一边几格
const boardSize = 6;
// 每个术式放出来是什么颜色
const TINT = { infinity: '#6E7BFF', shrine: '#FF3B30', shadow: '#8E86B8', blood: '#E0142E', frame: '#7FE3C4', amber: '#5CEBFF', volcano: '#FF8A1E', flora: '#7ED957', tide: '#3AA8FF', ice: '#A9E8FF', soul: '#B69CFF', gamble: '#FF4FB0', court: '#E8C46E', copy: '#F2E3B0', mass: '#FFC83D', gravity: '#B07BFF', rot: '#B3478C', flame: '#FF7A1E', bomb: '#FF9A3C', ladder: '#FFF6C9', roach: '#8A9A4A', spirit: '#7C6BD6', speech: '#FFE27A', sky: '#9FD8FF', build: '#C9D6EA', blast: '#8FA5FF', brain: '#D88CFF', pox: '#A3B18A' };
