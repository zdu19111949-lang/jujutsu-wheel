// 制作咒骸：和开局抽角色走同一套盘。先看做成什么样子、装什么核，再抽术式、特性、七项属性和本事，最后取个名字。
// 做好了打仗的时候跟你一起上，被打倒以后转一次盘，看是彻底坏了还是能修
const DOLL_MAX = 3, DOLL_ON = 2, DOLL_KIND = KINDS.find(k => k.id === 'corpse');
// 样子。k 是天生偏哪几项，hit 是它自己的看家招，now 是现代才做得出来的
const SHAPES = [
  { id: 'bear', n: '布熊', w: 8, t: 4, k: { body: .22 }, d: '一只圆滚滚的布熊，棉花塞得特别足，撞上来比看着沉得多。', hit: ['熊抱', '张开胳膊抱住对手，勒得他骨头咯吱响'] },
  { id: 'ape', n: '大猩猩', w: 6, t: 9, k: { body: .16, fight: .26, ctl: -.1 }, d: '胳膊比腿还长，站起来有两米高，胸口拍得咚咚响。', hit: ['捶胸重拳', '拍了两下胸口，一拳把对手砸进了地里'] },
  { id: 'rabbit', n: '兔子', w: 8, t: 6, k: { fight: .22, eff: .1, body: -.1 }, d: '两只长耳朵竖着，一蹬腿能跳过三个人的头顶。', hit: ['蹬腿', '高高跳起来，两只脚一起踹在对手脸上'] },
  { id: 'frog', n: '青蛙', w: 7, t: 5, k: { cap: .24 }, d: '肚子鼓得圆圆的，咒力都存在里面。', hit: ['弹射', '缩起后腿弹了出去，一头撞在对手胸口'] },
  { id: 'fox', n: '狐狸', w: 6, t: 8, k: { ctl: .26, body: -.1 }, d: '眼睛眯成一条缝，走路不出声，比别的咒骸机灵。', hit: ['绕背', '绕到对手背后，照着膝盖窝咬了一口'] },
  { id: 'kappa', n: '河童', w: 6, t: 7, k: { cap: .14, body: .14 }, d: '头顶的盘子里盛着水，力气很大，还特别懂礼貌。', hit: ['相扑摔', '朝对手鞠了个躬，抓住他的腰带摔了出去'] },
  { id: 'straw', n: '稻草人', w: 7, t: 3, k: { out: .2, gift: .08, body: -.15 }, d: '用田里收来的稻草扎的，怨气渗得进去，身子骨不太结实。', hit: ['拔钉子', '从身上拔下一根钉子，扎进了对手的脚背'] },
  { id: 'samurai', n: '武士人偶', w: 5, t: 10, k: { fight: .32 }, d: '穿着一身纸甲，手里那把刀是真的。', hit: ['拔刀', '把刀拔了出来，一刀砍在对手的胳膊上'] },
  { id: 'ichi', n: '市松人偶', w: 6, t: 8, k: { ctl: .16, eff: .16, body: -.1 }, d: '齐刘海，红衣服，关节做得很细，手指都能一根一根动。', hit: ['长发', '头发一下子长了好几米，缠住对手的脖子往后扯'] },
  { id: 'daruma', n: '达摩', w: 7, t: 6, k: { body: .38, fight: -.18 }, d: '没有手也没有脚，推倒了自己会站起来。', hit: ['滚撞', '在地上滚了起来，把对手撞翻在地'] },
  { id: 'neko', n: '招财猫', w: 6, t: 7, k: { gift: .28, out: -.05 }, d: '抬着一只爪子，你缝完它的第二天，在路上捡到了钱。', hit: ['招手', '抬起爪子招了招，对手自己凑上来挨了一巴掌'] },
  { id: 'wood', n: '木头人', w: 7, t: 4, k: { body: .12, cap: .1 }, d: '关节是榫头接的，走起路来咔嗒咔嗒响。', hit: ['抡胳膊', '把两条木头胳膊抡成风车，打在对手身上'] },
  { id: 'tin', n: '铁皮机器人', s: '机器人', w: 6, t: 8, now: 1, k: { out: .24, body: .1, gift: -.1 }, d: '拿旧罐头和水管拼的，胸口有一盏灯，开打的时候会亮。', hit: ['飞拳', '把右手射了出去，打完又自己飞了回来'] },
  { id: 'dino', n: '恐龙布偶', w: 6, t: 7, now: 1, k: { body: .16, out: .16, ctl: -.1 }, d: '尾巴比身子还长，一转身就把桌上的东西扫到了地上。', hit: ['甩尾', '转过身，一尾巴把对手抽飞了出去'] },
  { id: 'shark', n: '鲨鱼抱枕', w: 6, t: 6, now: 1, k: { cap: .16, out: .14 }, d: '牙齿是你一颗一颗缝上去的，缝得有点歪，咬起来倒是很疼。', hit: ['大口咬', '张开嘴咬住对手的腿，怎么甩都不松口'] },
  { id: 'haniwa', n: '陶俑', w: 6, t: 5, k: { body: .28, fight: -.05 }, d: '照着古坟里的陶俑捏的，烧得很硬，敲一下嗡嗡响。', hit: ['头槌', '低下头，一个头槌撞在对手的鼻子上'] },
  { id: 'paper', n: '纸人', w: 6, t: 5, k: { eff: .3, body: -.2 }, d: '用厚纸折的，风大一点就会飘起来，咒力走在里面一点都不漏。', hit: ['纸刃', '把手臂绷得笔直，在对手身上划开了一道口子'] },
  { id: 'teru', n: '晴天娃娃', w: 6, t: 4, k: { eff: .14, ctl: .1 }, d: '一块白布裹着一团棉花，挂在哪里，哪里就不下雨。', hit: ['蒙头', '把白布一展，蒙住对手的脸，隔着布一顿打'] },
  { id: 'mix', n: '四不像', w: 5, t: 9, k: { all: .08 }, d: '熊的身子，鸡的爪子，脸上缝了三只眼睛，你自己也说不清做的是什么。', hit: ['乱打一气', '手脚和嘴一起上，打得对手不知道该防哪里'] },
];
const SHAPE = Object.fromEntries(SHAPES.map(s => [s.id, s]));
// 核。属性的偏向和开局抽咒骸的构造是同一份，这里换成你来做的说法
const CORES = [
  { id: 'plain', n: '普通咒骸', w: 40, t: 3, d: '里面只有一颗核，老老实实听你的话。' },
  { id: 'puppet', n: '操纵型傀儡', s: '操纵傀儡', w: 27, t: 5, d: '你用咒力牵着它，你越强，它就越强。' },
  { id: 'memory', n: '死者信息咒骸', s: '死者信息', w: 20, t: 7, d: '核里放着一个死去术师的灵魂信息，它还记得自己生前怎么打架，同一招连着用也不会变弱。' },
  { id: 'mutant', n: '突变咒骸', w: 13, t: 10, d: '你装了三颗核进去，它自己睁开了眼睛，会说话，也有自己的想法。一场里被打倒两次，都能换一颗核站起来。只有夜蛾正道把方法教给你才做得出来。' },
];
const CORE = { ...Object.fromEntries(CORES.map(o => [o.id, o])), kid: { id: 'kid', n: '半人半咒灵', t: 9, d: '在你的罐子里长大的孩子，流着你的血。' } };
// 特性。tg 是短说法，k 和 min 照样会推着后面的属性走
const TRICK = [
  { id: 'core', n: '咒物为核', w: 12, t: 8, k: { out: .18, cap: .3 }, d: '核里封着一件咒物，打得越久越兴奋，每一轮的伤害都比上一轮增加8%，最多增加40%。' },
  { id: 'spare', n: '备用身体', w: 12, t: 6, k: { body: .15 }, d: '你多缝了一具身体备着，头一回被打倒会换上它再站起来，血有一半。' },
  { id: 'full', n: '完整灵魂', w: 10, t: 8, k: { gift: .5 }, d: '学东西特别快，每打赢一场，长本事的机会是别的咒骸的三倍。' },
  { id: 'hug', n: '死不松手', w: 11, t: 5, d: '打中谁就抱住谁不放，对手下一招只能冲着它去，伤害还会减少25%。' },
  { id: 'boom', n: '倒下就炸', w: 9, t: 9, d: '被打倒的时候会当场炸开，炸到场上每一个对手。' },
  { id: 'ward', n: '护主', w: 9, t: 11, d: '你要被一招打倒的时候，它会扑过来替你挨，一场一次。' },
  { id: 'thick', n: '针脚细密', w: 13, t: 4, d: '你缝得特别细，它受到的伤害比别的咒骸少30%。' },
  { id: 'twin', n: '手脚麻利', w: 9, t: 10, d: '每隔一轮能多打一下。' },
  { id: 'thief', n: '偷咒力', w: 10, t: 7, d: '打中对手的时候会偷走他的咒力，拿回来给你。' },
];
const TRICKS = Object.fromEntries(TRICK.map(o => [o.id, o]));
// 咒骸学得会又用得上的本事
const DOLL_SKILL = new Set(['flash', 'hide', 'chant', 'weapon', 'kage', 'amplify', 'max', 'ext', 'soul', 'shiki']);
const DOLL_NAMES = ['团子', '阿福', '煤球', '麻薯', '铁柱', '年糕', '花卷', '芝麻', '海苔', '红豆', '栗子', '土豆', '钢镚', '萝卜', '布丁', '大牙', '小满', '二饼', '阿呆', '十五', '棉花', '咕噜', '米粒', '豆沙', '胖墩', '阿黄'];

/* ---------- 手艺 ---------- */
// 分六段，自己埋头做不长进，只有夜蛾正道肯教才会往上走，交情到哪一层就教到哪一段。抽到这门手艺的人从熟手起步
const sewXp = c => c.sew ?? (owns(c, 'golem') ? 2 : 0), sewLv = c => CRAFT_XP.filter(n => sewXp(c) >= n).length - 1;
function sewUp(c, n) {
  const a = sewLv(c); c.sew = sewXp(c) + n; if (sewLv(c) > a) note(c, `你做咒骸的手艺升到了${CRAFT[sewLv(c)]}。`, 'up');
  if (sewLv(c) > 1 && !owns(c, 'golem')) { learn(c, 'golem'); note(c, '你跟着夜蛾正道学会了制作咒骸。', 'up'); }
}
// 交情一层教到老手，两层教到大师，三层把极巅的本事也交给你
const YAGA_CAP = [0, 4, 10, 13], yagaHere = c => owns(c, 'golem') && good(c, 'yaga') && castOf(c).includes('yaga'), yagaCap = c => YAGA_CAP[c.st.rel.yaga?.lv || 0] || 0;
const YAGA_SAY = ['夜蛾正道把你做的那具拆开，一针一针指给你看哪里缝错了，拆完又让你自己缝回去。', '夜蛾正道让你坐在工作间里给三十颗核挨个封口，封坏一颗就从头再来。', '夜蛾正道把胖达叫过来坐好，给你讲三颗核怎么放才不会打架，胖达听到一半睡着了。', '夜蛾正道说缝咒骸的时候心里想着什么，做出来的就是什么，让你先想清楚再下针。'];
function askYaga(c) {
  const r = c.st.rel.yaga, cap = yagaCap(c); note(c, say1(c, YAGA_SAY)); if (sewXp(c) < cap) sewUp(c, Math.min(3, cap - sewXp(c))); else note(c, '再往下的东西他没有接着讲，说你们还没有熟到那一步。');
  if (r.lv < 3 && chanceOf(c, 'yaga', 50)) { deepen(r); note(c, '夜蛾正道临走多给了你一包棉花，你们的交情又深了一层。', 'rel'); } spent(c);
}
// 没有咒力的人缝得出玩偶，缝不出咒骸
const canSew = c => owns(c, 'golem') && !bodyOnly(c) && (c.stats.ctl || 0) >= 2 && !(c.kind.id === 'human' && !['awake', 'vessel', 'ancient'].includes(c.branch.id));
// 做它的人越强、手艺越好，抽出来的属性越往高处走
const sewAt = c => ({ all: clamp(.075 * (c.power - 8), -.36, .62) + .1 * sewLv(c) + (good(c, 'yaga') ? .1 : 0) + (hasArt(c, 'puppetry') ? .15 : 0) });
const wrecks = c => (c.dolls || []).filter(d => d.bad && !d.kid), dollById = (c, u) => (c.dolls || []).find(d => d.u === u);

/* ---------- 一样一样地转 ---------- */
function sewStart(c, core) {
  const st = c.st; c.sew = sewXp(c);
  st.doll = Object.assign(newChar(), { boon: [], era: here(c).old || c.era.y > 1900 ? c.era : ERAS.find(e => e.id === 'culling'), kind: DOLL_KIND, sex: 'o', age: 0, seals: 0, maker: sewAt(c) }); if (core) { const o = CORE[core]; st.doll.branch = { id: o.id, n: o.n, s: o.s, t: o.t, k: BRANCH.corpse.list.find(x => x.id === core).k }; } st.ph = 'sew';
}
// 做出了突变咒骸，消息传到总监部，就会有人上门来抢
const trioOut = c => c.st.side === 'A' && !here(c).old && chanceOf(c, 'trio', 45);
const SEW_SAY = {
  tier: { none: '它没有生得术式，打架靠拳头和自己的看家招。' }, body: '体质是', out: '咒强是', ctl: '咒操是', cap: '咒总量是', eff: '咒效是', fight: '体术是',
};
function sewStep(c) {
  const st = c.st, d = st.doll, old = here(c).old, one = (key, title, btn, list, put, more) => ({ key, title, btn, ms: .4, ask: '', chain: 650, list, put, ...more });
  if (!d.clan) return one('clan', '做成什么样子', '看做成了什么', SHAPES.filter(o => !(old && o.now)).map(o => ({ id: o.id, n: o.n, s: o.s, w: o.w, t: o.t })), o => { const x = SHAPE[o.id]; d.clan = { id: x.id, n: x.n, t: x.t, k: x.k }; murmur(c, `你把它做成了${x.n}。${x.d}`); }, { chain: 0 });
  if (!d.branch) { const l = sewLv(c); return one('branch', '装什么核', '看装了什么核', CORES.filter(o => o.id !== 'mutant').map(o => ({ ...o, w: o.w * (o.id === 'plain' ? 1 - .13 * l : 1 + .12 * l) })), o => { const b = BRANCH.corpse.list.find(x => x.id === o.id); d.branch = { id: o.id, n: o.n, s: o.s, t: o.t, k: b.k }; murmur(c, `${o.n}。${o.d}`); }); }
  if (d.tier === undefined || d.art === undefined) {
    const s = nextStep(d), first = s.key === 'tier', l = sewLv(c), list = first ? s.list.map(o => ({ ...o, w: o.w * (o.id === 'none' ? 1 - .1 * l : o.id === 'special' ? 1 + .3 * l : 1) })) : s.list.filter(o => !['brain', 'undying', 'amber', 'comic', 'court', 'gamble'].includes(o.id));
    return one(s.key, first ? '有没有术式' : s.title, first ? '看有没有术式' : '看是哪个术式', list, o => { s.put(o); murmur(c, first ? o.id === 'none' ? SEW_SAY.tier.none : `核里带着${o.n}。` : `它会用${o.n}。${o.d}`); });
  }
  if (d.has === undefined) return one('has', '有没有特性', '看有没有特性', [{ id: 'yes', n: '有', t: 9, w: 34 + 6 * sewLv(c) }, { id: 'no', n: '没有', t: 3, w: 66 - 6 * sewLv(c) }], o => { d.has = o.id === 'yes'; if (!d.has) { d.trait = null; murmur(c, '它没有什么特性。'); } });
  if (d.trait === undefined) return one('trait', '是哪种特性', '看是哪种特性', TRICK.map(o => ({ id: o.id, n: o.n, w: o.w, t: o.t })), o => { d.trait = TRICKS[o.id]; murmur(c, `${o.n}。${TRICKS[o.id].d}`); });
  const got = d.skills.length, s = nextStep(d);
  if (s && s.key === 'want') return one('want', '会几样本事', '看会几样本事', s.list.filter(o => o.id < 4), o => { s.put(o); murmur(c, o.id ? `它学得会${o.n}本事。` : '它没有学会别的本事。'); });
  if (s && s.key === 'skill') {
    const L = s.list.filter(o => DOLL_SKILL.has(o.id));
    if (L.length) return one('skill', `第${'一二三'[got]}样本事`, '看学会了什么', L, o => { s.put(o); murmur(c, `它学会了${o.n}。`); });
  } else if (s) return one(s.key, s.key === 'over' ? s.title : '抽' + s.stat.n, '抽' + s.stat.n, s.list, o => { s.put(o); if (o.id === 'over') murmur(c, `${s.stat.n}冲到了超特之上。`); else murmur(c, `${s.stat.n}是${lvn(s.stat.id, d.stats[s.stat.id])}。`); }, { stat: s.stat, ms: .34, chain: 420 });
  // 名字自己挑，也可以交给转盘
  const had = (c.dolls || []).map(x => x.n), L = some(c, DOLL_NAMES.filter(n => !had.includes(n)).map(n => ({ n, w: 1 })), 6).map((o, i) => ({ id: 'n' + o.n, n: o.n, go: o.n, t: 5 + i, w: 1, h: '' }));
  return { key: 'dname', head: '给它取个名字', title: '给它取个名字', btn: '取名字', ms: .5, ask: '', askPick: '它坐在工作台上看着你，叫它什么好？', dense: 1, list: L, pick: L, put: o => sewn(c, o.n) };
}
// 做好了。只留打仗和翻看用得着的那些
function sewn(c, n) {
  const st = c.st, d = finish(st.doll), art = d.art, t = d.trait, x = { u: c.sewn = (c.sewn || 0) + 1, n, shape: d.clan.id, core: d.branch.id, art: art?.id || '', trait: t?.id || '', stats: d.stats, skills: d.skills.map(s => s.id), power: d.power, grade: d.grade, bad: 0, stay: 0, won: 0 };
  (c.dolls ||= []).push(x); st.doll = null; st.newDoll = x.u;
  note(c, `你做好了一具${SHAPE[x.shape].n}模样的咒骸，给它取名叫${n}。评级${TIER[x.grade]}${art ? `，会用${art.n}` : ''}${t ? `，特性是${t.n}` : ''}，往后打仗它跟你一起上。`, 'up'); if (x.core === 'mutant') flag(c, `做出了会自己长大的咒骸${n}`);
  if (x.grade >= 9) flag(c, `亲手做出了${TIER[x.grade]}咒骸${n}`);
  if (c.dolls.length > DOLL_MAX) st.ph = 'dfull';
  else if (x.core === 'mutant' && trioOut(c)) pathJob(c, { id: 'trioA', n: '来抢' + n + '的人', foe: [near(c, 'G', .4)], d: `总监部听说你做出了会自己长大的咒骸，派人来要${n}和制作方法。${n}躲到了你身后。`, win: `你把来的人打了回去，跟他们说这具咒骸是捡来的。${n}从门后探出头，问你什么叫捡来的。` });
  else spent(c);
}
// 突变咒骸：三个合得来的灵魂，三颗核互相看着。知道方法也不是每次都成
const canTrio = c => !!c.trio && !(c.dolls || []).some(d => d.core === 'mutant'), trioRate = c => clamp(.2 + .12 * sewLv(c), .2, .8);
const trioStep = c => { const p = trioRate(c) * 100; return { key: 'trio', title: '它会不会自己睁开眼睛', btn: '等它醒', ms: 1.1, ask: '三颗核已经放进去了，摆成了互相看得见的位置。', list: [{ id: 'yes', n: '睁开眼睛了', t: 13, w: p }, { id: 'no', n: '没有动静', t: 3, w: 100 - p }], put: o => {
  if (o.id === 'no') { note(c, '你守了它七天，三颗核一颗接一颗暗了下去。你把它们取出来擦干净，放回了盒子里。'); return spent(c); }
  note(c, '第三天夜里，它自己坐了起来，伸手摸了摸你的脸，问你是谁。', 'up'); sewStart(c, 'mutant');
} }; };
const dollLine = d => [`评级${TIER[d.grade]}`, d.art && artById(d.art).n, d.trait && TRICKS[d.trait].n, d.bad && '坏了'].filter(Boolean).join('，');
const sewMenu = c => [{ id: 'new', n: '做一具新的', w: 60, t: 9, go: '做一具新的', h: `手艺是${CRAFT[sewLv(c)]}` }, ...(canTrio(c) ? [{ id: 'trio', n: '做突变咒骸', w: 30, t: 12, go: '做一具胖达那样的', h: `${Math.round(trioRate(c) * 100)}%能成，身边只能有一具，总监部知道了会来抢` }] : []), ...wrecks(c).map(d => ({ id: 'fix' + d.u, n: '修' + d.n, w: 40, t: 6, go: '修' + d.n, h: dollLine(d) + '，修好就能接着带' }))];
function mendDoll(c, d) { d.bad = 0; note(c, `你换了新棉花，把裂开的地方一针一针缝了回去，${d.n}又能动了。`, 'up'); spent(c); }
// 被打倒的那一具，核碎没碎要转一次盘。手艺越好碎得越少，三颗核的和有备用身体的更经得起摔
const smashRate = (c, d) => clamp(.36 - .035 * sewLv(c), .12, .4) * (d.core === 'mutant' ? .6 : 1) * (d.trait === 'spare' ? .5 : 1);
function wreckStep(c) {
  const st = c.st, d = dollById(c, st.wreck[0]); if (!d) { st.wreck.shift(); return null; } const p = smashRate(c, d);
  if (d.kid) return { key: 'wreck', title: `${d.n}救得回来吗`, btn: `看看${d.n}`, ms: .7, ask: '', list: [{ id: 'ok', n: '救回来了', t: 9, w: 72 }, { id: 'gone', n: '没有救回来', t: 1, w: 28 }], put: o => {
    st.wreck.shift(); if (o.id === 'ok') { d.bad = 1; note(c, `你背着${d.n}跑了一路，他在你背上睡着了，养几天就能好。`); return; }
    c.dolls = c.dolls.filter(x => x !== d); note(c, `${d.n}没有撑过去。你把他葬在了能看见河的地方。`, 'down');
  } };
  return { key: 'wreck', title: `${d.n}还修得好吗`, btn: `看看${d.n}`, ms: .7, ask: '', list: [{ id: 'ok', n: '还能修', t: 7, w: 100 - p * 100 }, { id: 'gone', n: '彻底坏了', t: 1, w: p * 100 }], put: o => {
    st.wreck.shift();
    if (o.id === 'ok') { d.bad = 1; note(c, `你把散了一地的零件捡了回来，${d.n}的核还亮着，找个空闲日子就能修好。`); return; }
    c.dolls = c.dolls.filter(x => x !== d); note(c, `${d.n}的核碎成了粉末，再也修不好了。你把剩下的零件装进箱子，带回了家。`, 'down');
  } };
}

/* ---------- 打起来 ---------- */
// 出门带哪几具：没坏的、没让它留在家里的，挑最强的两具
const dollsOut = c => (c.dolls || []).filter(d => !d.bad && !d.stay).sort((a, b) => b.power - a.power).slice(0, DOLL_ON);
const dollLv = (c, d) => Math.min(c.power + 3, d.power + (d.core === 'mutant' ? .8 : 0) + (d.kid ? .6 : .6 + .3 * sewLv(c)) + (d.core === 'puppet' ? Math.max(0, c.power - d.power) * .35 : 0));
const dollTier = d => !d.art ? 'none' : ARTS.common.some(a => a.id === d.art) ? 'common' : ARTS.strong.some(a => a.id === d.art) ? 'strong' : 'special', dollChar = d => ({ stats: d.stats, power: d.power, tier: dollTier(d), art: d.art ? artById(d.art) : null, arts: [], skills: d.skills.map(id => ({ id })), trait: null, heaven: null, kind: DOLL_KIND });
const newDoll = (c, d, H) => { const lv = dollLv(c, d), hpM = Math.round(worth(lv) * H * (.36 + .034 * d.stats.body) * THEIRS); return { id: 'doll' + d.u, doll: d.u, core: d.core, trait: d.trait, nm: d.n, lv, p: 1, hpM, hp: hpM, last: '', cd: {}, slit: 0, turns: 0 }; };
// 这几招要靠本人的身体或者好几步配合，咒骸用不出来
const NOT_DOLL = new Set(['不可侵', '赤鳞跃动', '幻兽琥珀', '开', '一起扑上去', '黑洞', '定住伤口', '死不了', '没事人', '两天一夜']);
function dollMoves(c, d) {
  const x = dollChar(d), lift = dollLv(c, d) - d.power, L = [], put = (n, say, p, k) => L.push({ id: 'm' + L.length, n, d: say, way: wayOf(n), base: Math.max(1, Math.round(p ** .72 * MIGHT * worth(level(x, k ? 'm0' : 'rush') + lift) * PAL * 1.8)), wide: WIDE.has(n) || n.startsWith('极之番') ? 1 : 0, cd: p >= 2.2 ? 2 : p >= 1.4 ? 1 : 0, t: hue(p), k: k || 'hit' });
  const [hn, hs] = SHAPE[d.shape].hit; put(hn, hs, 1.25);
  if (d.art) (MOVES[d.art] || []).forEach(([n, say, p, need]) => { if (NOT_DOLL.has(n) || need && !d.skills.includes(need) || !p) return; const [a, b] = here(c)?.old && OLD_MOVE[n] || [n, say]; put(a, b, p, 'art'); });
  for (const id of d.skills) { if (id === 'flash') put('黑闪', '打出一记黑闪，黑色的火花在它的拳头上炸开', 2.2); else if (SKILL_MOVE[id] && (!['max', 'ext'].includes(id) || x.art)) { const [n, say, p] = SKILL_MOVE[id]; put(n, say, p, ['weapon', 'kage', 'hide', 'diverge', 'amplify', 'soul'].includes(id) ? '' : 'art'); } }
  return L;
}
const isDoll = q => q.doll !== undefined;
// 倒了下去。带着“倒下就炸”的会炸到所有对手
function fallen(f, q, x) {
  if (quirkGone(f, q, x)) return;
  x.push(downOf(q)); if (q.jar && f.jar) f.jar = { ...f.jar, [q.jar]: Math.max(0, (f.jar[q.jar] || 0) - 1) };
  // 玉犬散了一只，力量归到另一只身上，变成浑
  const mate = q.dog && !q.hun && f.pals.find(p => p !== q && p.pair === q.pair && p.dog && p.hp > 0);
  if (mate) { f.hun = 1; Object.assign(mate, { hun: 1, nm: '玉犬·浑' + tailOf(mate), p: mate.p * 2.7, hpM: mate.hpM + q.hpM, cd: {} }); mate.hp = mate.hpM; x.push(`另一只接过它的力量，变成了玉犬·浑`); }
  if (q.trait !== 'boom' || q.burst) return; q.burst = 1;
  const v = Math.round(q.hpM * .55), L = foesUp(f), d = L.map(i => hurtFoe(f.foes[i], v)); if (L.length) x.push(`${q.nm}当场炸开，${L.length > 1 ? '每个对手都' : f.foes[L[0]].nm}掉了${Math.max(...d)}血`);
}
// 要命的那一下，护主的咒骸扑上来替你挨
const shieldDoll = f => f.pals.findIndex((q, i) => q.trait === 'ward' && !q.saved && palOk(f, i));
// 打完这一场：倒下的记着等转盘，赢了的话跟着上场的有机会长本事
function dollsBack(c, w, f) {
  const st = c.st, P = f.pals.filter(isDoll); if (!P.length) return;
  P.forEach((q, i) => {
    const d = dollById(c, q.doll); if (!d) return; if (q.hp <= 0) (st.wreck ||= []).push(d.u); if (w <= 0) return; d.won = (d.won || 0) + 1;
    const p = Math.min(.85, .06 * (d.stats.gift || 1) * (d.trait === 'full' ? 3 : 1) * (d.core === 'mutant' ? 1.4 : 1)), roll = dicer((st.seed ^ Math.imul(d.u * 7 + i + 1, 2654435761)) >>> 0); if (roll() > p) return;
    const ks = HEXES.filter(k => d.stats[k] < 14), k = ks[Math.floor(roll() * ks.length)]; if (!k) return; d.stats[k]++;
    const y = { ...dollChar(d), combos: [] }; y.skills = d.skills.map(id => SKILLS.find(s => s.id === id)).filter(Boolean); d.power = power({ ...y, branch: { id: d.core }, stats: d.stats, trait: d.trait ? TRICKS[d.trait] : null, arts: [] }); d.grade = gradeOf(d.power);
    note(c, `${d.n}跟着你打完这一仗，${nameOf(k)}升到了${TIER[d.stats[k]]}。`, 'up');
  });
}
const HEXES = ['out', 'ctl', 'cap', 'eff', 'fight', 'body'];
