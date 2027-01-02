// 制作咒具：先定做攻击的还是防御的，再把成败、等级、类型、分量或防御、耐久、特性一样一样地转，还有每件咒具打起来是什么样
const GRADE = ['', '四级', '三级', '二级', '一级', '特级', '神兵'], GRADE_T = [1, 3, 5, 6, 8, 12, 18], GEAR_MAX = 8;
// 手艺分六段，做一次涨一点，做成了再多涨一点。到了极巅，转等级的盘上才有神兵
const CRAFT = ['生手', '熟手', '老手', '名匠', '大师', '极巅'];
const craftLv = c => CRAFT_XP.filter(n => (c.craft || 0) >= n).length - 1, peak = c => craftLv(c) > 4;
// 两段之间慢慢过渡，咒操和构筑术式也帮得上忙
const craftAt = c => { const x = c.craft || 0, l = craftLv(c), a = CRAFT_XP[l], b = CRAFT_XP[l + 1]; return clamp(l + (b ? (x - a) / (b - a) : 0) + ((c.stats.ctl || 0) - 8) * .12 + (hasArt(c, 'build') ? .8 : 0), 0, 5); };
// 每一段手艺：头一个数是一百次里做坏几次，后面是做成以后四级到特级各占多少
const SMITHY = [[58, 30, 22, 10, 3.5, .5], [50, 20, 26, 20, 8.5, 1.5], [43, 11, 23, 28, 18, 4], [37, 5, 14, 28, 33, 10], [32, 2, 7, 21, 42, 22], [27, 1, 3, 13, 44, 36]];
const between = (T, m) => { const i = Math.min(T.length - 2, Math.floor(m)), k = m - i; return T[i].map((x, j) => x + (T[i + 1][j] - x) * k); };
const smithRate = c => 1 - between(SMITHY, craftAt(c))[0] / 100;

/* ---------- 一样一样地转 ---------- */
const smithList = c => { const p = smithRate(c) * 100; return [{ id: 'yes', n: '做成了', t: 8, w: p }, { id: 'no', n: '做坏了', t: 2, w: 100 - p }]; };
const gradeList = c => { const L = between(SMITHY, craftAt(c)).slice(1).map((w, i) => ({ id: 'g' + (i + 1), g: i + 1, n: GRADE[i + 1], t: GRADE_T[i + 1], w })), p = divineRate(c); if (p) L.push({ id: 'g6', g: 6, n: '神兵', t: 18, w: sum(L.map(o => o.w)) * p / (1 - p) }); return L; };
// 炼出神兵的机会：手艺到了极巅从10%起，咒操高的人多一点。每做出一件别的，下一件的机会就涨5%，炼出来以后从头算
const divineRate = c => peak(c) ? clamp(.1 + .05 * (c.dry || 0) + .006 * ((c.stats.ctl || 0) - 8), .06, .6) : 0;
// 类型天生就带着自己的脾气。m 是伤害，b 是容易坏的程度，x 是打起来多出来的效果
const GEAR_TYPE = [
  { id: 'knife', n: '短刀', w: 13, t: 4, k: 'cut', spot: '刀刃', cry: '喊出了{n}的名字，整个人连着刀光从对手身上穿了过去，他身后的{far}被一起切成了两半', say: '反手握着{n}，贴上去一刀扎进了对手的肋下', m: .93, b: .9, d: '贴着身子打，黑闪概率多2%', x: { spark: .02 } },
  { id: 'blade', n: '长刀', w: 14, t: 6, k: 'cut', spot: '刀刃', cry: '喊出了{n}的名字，一道刀光冲上天空，把云从中间劈开，落下来的时候地面裂出了一条望不到头的沟', say: '提着{n}一刀切了过去，口子从肩膀一直开到了腰上', m: 1.06, b: 1, d: '没有短处，伤害比一般的兵器高一点', x: {} },
  { id: 'great', n: '大剑', w: 8, t: 8, k: 'cut', spot: '剑刃', cry: '喊出了{n}的名字，剑身涨到了几十丈长，带着风声压下来，大地从你脚下一直裂到了天边', say: '双手抡起{n}，从头顶劈了下来', m: 1.27, b: 1.1, d: '伤害最高，要多缓一招才能再用', x: { cd: 1 } },
  { id: 'spear', n: '长枪', w: 11, t: 6, k: 'cut', spot: '枪尖', cry: '喊出了{n}的名字，长枪脱手飞了出去，一路捅穿了三座{far}', say: '挺着{n}往前一送，枪尖从对手的防御缝里钻了进去', m: 1, b: 1, d: '绕得开对手的防御', x: { pierce: 1 } },
  { id: 'staff', n: '铁棍', w: 11, t: 5, k: 'hit', spot: '棍头', cry: '喊出了{n}的名字，一棍砸在地上，方圆几里的石头都跳到了半空，又像雨一样砸了下来', say: '抡起{n}，一棍砸在对手的肩膀上', m: 1, b: .55, d: '比别的兵器耐用，坏的概率少一半', x: {} },
  { id: 'hammer', n: '铁锤', w: 8, t: 7, k: 'hit', spot: '锤头', cry: '喊出了{n}的名字，一锤下去地动山摇，对手脚下塌出了一个看不见底的大坑', say: '抡圆了{n}砸下去，对手脚下的地面陷了一圈', m: .97, b: .85, d: '无视防御，敲碎骨头以后每一招的伤害都会增加', x: { crack: 1, pierce: 1 } },
  { id: 'axe', n: '大斧', w: 8, t: 8, k: 'cut', spot: '斧刃', cry: '喊出了{n}的名字，一斧子把天边的云劈成了两半，余波掀飞了整整一层地皮', say: '拖着{n}冲上去，一斧子劈了下来', m: 1.17, b: 1.5, d: '伤害很高，坏得也快', x: {} },
  { id: 'chain', n: '锁链', w: 9, t: 6, k: 'hit', spot: '锁链', cry: '喊出了{n}的名字，几百条锁链从地底下钻出来，把对手捆在半空狠狠勒紧', say: '甩开{n}缠住了对手，一把扯了过来', m: .95, b: .9, d: '缠得住人，对手下一招伤害减少8%', x: { weak: .92 } },
  { id: 'bow', n: '长弓', w: 8, t: 6, k: 'art', spot: '箭头', cry: '喊出了{n}的名字，一箭射上天空，落下来的时候变成了漫天的箭雨，把地面扎成了刺猬', say: '拉满{n}，一箭钉进了对手的膝盖', m: 1.1, b: .8, d: '隔着老远就能打，伤害比一般的高一点，不过打不出黑闪', x: {} },
  { id: 'fist', n: '手甲', w: 9, t: 6, k: 'hit', spot: '手甲', cry: '喊出了{n}的名字，一拳打出去，拳风把对手身后的{far}削平了半边', say: '戴着{n}一拳打在了对手的脸上', m: .85, b: .7, wear: 1, d: '戴在手上不用管它，拳脚自动多出它的伤害和特性，黑闪概率多2%', x: { spark: .02 } },
];
// 防御咒具分两种。贴身的（wear）穿在身上自动生效，数值只有一半，下面写的已经减过半了。拿在手里的要自己举起来，举一次能挡好几下。m 是防御，b 是容易坏的程度，x 是多出来的效果
const ARMOR_TYPE = [
  { id: 'shield', n: '大盾', w: 11, t: 8, m: 1.25, b: 1, cd: 2, say: '把{n}往身前一立，整个人躲在了后面', d: '拿在手里，要自己举起来。挡得最多，就是太沉，举着的时候你打出去的招伤害减少15%', x: { slow: .15 }, cry: '喊出了{n}的名字，盾面涨得比城墙还高，把你整个人护在了后面' },
  { id: 'brolly', n: '纸伞', w: 10, t: 7, m: .75, b: 1.2, cd: 4, quick: 256, say: '撑开{n}，把自己罩在了伞底下', d: '拿在手里，要自己撑开，不过撑开不占出招。受到群攻和领域的伤害再减少20%', x: { cover: .2 }, cry: '喊出了{n}的名字，伞面撑开盖住了半边天，底下一点风都漏不进来' },
  { id: 'armor', n: '铠甲', w: 13, t: 6, wear: 1, m: 1.12, b: 1, d: '贴身穿着自动生效。没有短处，防御增加12%', x: {}, cry: '喊出了{n}的名字，甲片一层一层铺开，脚下的地面都被压得往下沉' },
  { id: 'cloak', n: '斗篷', w: 11, t: 6, wear: 1, m: .8, b: 1.1, d: '披在身上自动生效。看不清人在哪里，躲开的概率多2.5%', x: { dodge: .025 }, cry: '喊出了{n}的名字，你整个人化成了一团雾，打过来的招都从身上穿了过去' },
  { id: 'charm', n: '护身符', w: 11, t: 5, wear: 1, m: .85, b: .8, d: '带在身上自动生效。血不到30%的时候，防御翻倍', x: { low: 1 }, cry: '喊出了{n}的名字，符纸烧成一圈金色的火，把打过来的东西都烧成了灰' },
  { id: 'mask', n: '鬼面', w: 10, t: 7, wear: 1, m: .88, b: .9, d: '戴在脸上自动生效。对手看着发怵，每个人的头一招伤害减少15%', x: { scare: .15 }, cry: '喊出了{n}的名字，一尊十几丈高的鬼神从你背后站了起来，伸手替你接住了打过来的招' },
  { id: 'beads', n: '念珠', w: 10, t: 6, wear: 1, m: .88, b: .8, d: '缠在手腕上自动生效。每挨一下回1.5%咒力', x: { feed: .015 }, cry: '喊出了{n}的名字，珠子一颗一颗飞起来绕着你转，咒力撞上去就碎' },
  { id: 'bracer', n: '护臂', w: 11, t: 7, wear: 1, m: .95, b: 1, d: '绑在胳膊上自动生效。挨打的时候顺手还一下，弹回去5%', x: { back: .05 }, cry: '喊出了{n}的名字，两条手臂涨到了房子那么粗，硬生生把打过来的招攥碎' },
];
const TYPE = Object.fromEntries([...GEAR_TYPE, ...ARMOR_TYPE].map(t => [t.id, t])), isDef = g => !!g.d;
// 贴身的咒具一直开着，数值自动减半
const onBody = g => !!typeOf(g).wear, halfOf = g => onBody(g) ? .5 : 1, N = v => String(+v.toFixed(1));
const typeList = c => (c.st.made.d ? ARMOR_TYPE : GEAR_TYPE).map(({ id, n, w, t }) => ({ id, n, w, t }));
// 手艺越好，指针越往好的那头偏。两行数是生手和大师各自的比例
const skew = (c, [a, b]) => a.map((x, i) => x + (b[i] - x) * craftAt(c) / 4);
// 最好的那一格，四级和三级转不到。神兵没有短处，差的那几格不会出现
const fine = (c, L) => L.filter(o => c.st.made.g > 5 ? o.t > 4 : o.t < 12 || c.st.made.g > 2);
const signed = (v, d = 0) => (v < 0 ? '−' : '+') + (Math.abs(v) * 100).toFixed(d) + '%';
// 分量：同一个等级里也分轻重。盘上只写轻重，中间那个数是藏着的倍数，打起来再去乘你的体质
const HEFT = [['很轻', .8, 2], ['偏轻', .9, 4], ['适中', 1, 5], ['偏重', 1.12, 8], ['很重', 1.26, 10], ['极重', 1.42, 12]], HEFT_W = [[24, 28, 26, 14, 6, 2], [5, 12, 26, 28, 20, 9]];
// 防御也分厚薄，盘上写的是打在你身上的招轻多少
const THICK = ['很薄', '偏薄', '适中', '偏厚', '很厚', '极厚'], lighter = v => '−' + breakOf(v);
const heftList = c => { const w = skew(c, HEFT_W), d = c.st.made.d; return HEFT.map(([n, m, t], i) => ({ id: 'h' + i, n: d ? THICK[i] : n, m, t, ...(d ? { mark: lighter(coverOf({ ...c.st.made, m })) } : 0), w: w[i] })).filter(o => c.st.made.g < 6 || o.t > 4); };
// 耐久：攻击咒具每用一次、防御咒具每挨一下，有多大概率破损
const LAST_ = [['很脆', 2, 2], ['有点脆', 1.4, 4], ['还算结实', 1, 5], ['很结实', .55, 8], ['砸不坏', 0, 12]], LAST_W = [[18, 28, 36, 15, 3], [4, 12, 34, 36, 14]];
const lastList = c => { const w = skew(c, LAST_W); return fine(c, LAST_.map(([n, b, t], i) => ({ id: 'l' + i, n, b, t, mark: breakOf(frailOf(c, { ...c.st.made, b })), w: w[i] }))); };
// 拿在手里的防御咒具举一次能挡几下。先前做的那几件转过这一样，照原来的算
const steadyOf = g => g.s >= 1 ? g.s : 4;
const heavyOf = g => HEFT.reduce((a, b) => Math.abs(b[1] - (g.m ?? 1)) < Math.abs(a[1] - (g.m ?? 1)) ? b : a)[0];
// 等级越高，带的特性越多，最多三个
const MARKS = [0, [62, 38, 0, 0], [34, 56, 10, 0], [8, 48, 38, 6], [0, 20, 50, 30], [0, 4, 38, 58], [0, 0, 0, 1]];
const marksList = c => MARKS[c.st.made.g].map((w, n) => ({ id: 'k' + n, k: n, n: n ? `${'零一两三'[n]}个特性` : '没有特性', s: n ? `${'零一两三'[n]}个` : '没有', t: [2, 5, 8, 12][n], w: w * (n > 1 ? 1 + .12 * craftAt(c) : 1) })).filter(o => o.w > 0);

// 特性都照着原著里的兵器和人来，n 是一句短介绍，from 是参考了谁，s 是给咒具起名字用的两个字，d 是它长什么样，e 是打起来的效果，x 是效果的数值。
// lo 是几级以上才转得到：弱的四级就有，强的要到一级，最强的只有特级。only 是哪几种兵器才带得上，not 是哪几种带不上。g 从1到5是四级到特级，h 是贴身的那一半，f 是老存档里没有类型的那些咒具长什么样
const SHARP = ['knife', 'blade', 'great', 'spear', 'axe', 'bow'], HEAVYS = ['great', 'axe', 'staff', 'hammer', 'chain', 'fist'], NIMBLE = ['knife', 'blade', 'spear', 'staff', 'chain', 'bow', 'fist'], GLOVE = ['fist'];
const QUIRK = [
  { id: 'edge', s: '锋利', n: '格外锋利', from: '真希的大刀', only: SHARP, lo: 1, w: 14, t: 3, d: '刃口磨得比纸还薄，砍什么都不会卡住', e: g => `伤害增加${4 + 2 * g}%`, x: g => ({ mul: 1.04 + .02 * g }) },
  { id: 'exo', s: '镇邪', n: '克制咒灵', from: '屠坐魔', f: '短刀', lo: 1, w: 14, t: 4, d: '专门拿来对付咒灵的，碰到咒灵就像烙铁碰到雪', e: (g, h) => `打在咒灵身上伤害增加${N((15 + 5 * g) * h)}%`, x: (g, c, h) => ({ exo: (.15 + .05 * g) * h }) },
  { id: 'light', s: '轻快', n: '挥动轻快', from: '三轮霞的刀', only: NIMBLE, lo: 1, w: 12, t: 3, d: '拿在手里几乎没有重量，打空了马上就能变招', e: (g, h) => `连着用不容易被看穿，每多用一次伤害只减少${h < 1 ? '15%' : '10%'}`, x: (g, c, h) => ({ deft: h }) },
  { id: 'blunt', s: '厚重', n: '震麻手臂', from: '七海的钝刀', only: HEAVYS, lo: 1, w: 14, t: 4, d: '靠自己的重量砸人，挨过的人半天抬不起手臂', e: (g, h) => `对手下一招伤害减少${N((5 + 2 * g) * h)}%`, x: (g, c, h) => ({ weak: 1 - (.05 + .02 * g) * h }) },
  { id: 'flow', s: '灌咒', n: '灌注咒力', from: '乙骨的刀', lo: 1, w: 12, t: 4, d: '灌进去多少咒力它都吃得下', e: g => `咒强每高一级，伤害增加${(.4 + .15 * g).toFixed(2).replace(/0$/, '')}%`, x: (g, c) => ({ mul: 1 + (.004 + .0015 * g) * (c.stats.out || 0) }) },
  { id: 'brawn', s: '巨力', n: '放大力气', from: '游云', f: '铁棍', lo: 2, w: 11, t: 5, d: '上面没有术式，你的力气有多大它就有多重', e: g => `体术每高一级，伤害增加${(1 + .4 * g).toFixed(1)}%`, x: (g, c) => ({ mul: 1 + (.01 + .004 * g) * (c.stats.fight || 0) }) },
  { id: 'store', s: '蓄劲', n: '储存冲击', from: '龙骨', f: '骨刀', lo: 3, w: 10, t: 6, d: '挨过的冲击会存在里面，下一次打人的时候一起还回去', e: (g, h) => `加上你上一次受到的伤害的${N((25 + 5 * g) * h)}%`, x: (g, c, h) => ({ store: (.25 + .05 * g) * h }) },
  { id: 'reach', s: '千里', n: '无限延长', from: '万里锁', f: '锁链', not: GLOVE, lo: 3, w: 10, t: 6, d: '只要末端没人看见，想伸多长就伸多长', e: () => '一次打中所有对手，对手只有一个的时候伤害增加10%', x: () => ({ wide: 1, lone: .1 }) },
  { id: 'sky', s: '凌空', n: '隔空攻击', from: '飞天', f: '长戟', not: GLOVE, lo: 3, w: 9, t: 7, d: '隔着空间就能打到人，对手防不到它从哪边来', e: () => '连着用也不会被看穿', x: () => ({ sky: 1 }) },
  { id: 'alive', s: '活柄', n: '自行出手', from: '重面春太的剑', not: GLOVE, lo: 3, w: 9, t: 7, d: '握柄自己会动，你打完以后它还会再补一下', e: g => `补的那一下伤害增加${8 + 3 * g}%`, x: g => ({ echo: .08 + .03 * g }) },
  { id: 'bolt', s: '鸣雷', n: '释放咒术', from: '神武解', f: '雷杵', lo: 4, w: 8, t: 9, d: '里面封着一道术式，挥一下就放出落雷', e: (g, h) => `落雷再掉${N((15 + 4 * g) * h)}%，头一回打中谁，谁就被电麻，少出一招`, x: (g, c, h) => ({ jolt: (.15 + .04 * g) * h }) },
  { id: 'tangle', s: '乱术', n: '扰乱咒术', from: '黑绳', f: '长鞭', not: GLOVE, lo: 4, w: 7, t: 9, d: '碰到的术式都会乱掉，不过每碰一次自己也磨损一截', e: g => `打得穿无下限，对手下一招伤害减少${20 + 6 * g}%，容易破损`, x: g => ({ thru: 1, weak: .8 - .06 * g, wear: 1.8 }) },
  { id: 'soul', s: '斩魂', n: '攻击灵魂', from: '释魂刀', f: '长刀', lo: 4, w: 7, t: 10, d: '不管对方的身体有多硬，都直接打在灵魂上', e: g => `无视防御，伤害增加${4 * g}%，对手往后回血减半`, x: g => ({ soul: 1, pierce: 1, mul: 1 + .04 * g }) },
  { id: 'elem', s: '元素', n: '附着元素', from: '冰、火、雷', lo: 4, w: 16, t: 11, d: '', e: () => '', x: () => ({}) },
  { id: 'seal', s: '破术', n: '无效咒术', from: '天逆鉾', f: '短戟', lo: 5, w: 6, t: 12, d: '碰到谁就强制解除谁的术式', e: (g, h) => `打得穿无下限，${h < 1 ? '每打中三下封住对手的术式一轮' : '封住对手的术式两轮，隔三招才能再用'}`, x: (g, c, h) => h < 1 ? { seal: 1, thru: 1, every: 3 } : { seal: 2, thru: 1, cd: 3 } },
  { id: 'jail', s: '囚狱', n: '封印对手', from: '狱门疆', f: '铁匣', not: GLOVE, lo: 5, w: 5, t: 12, d: '头一回打中谁就把谁关进去', e: () => '被关的人这一轮剩下的招都放不出来，每个对手只关得住一次', x: () => ({ jail: 1 }) },
];
// 防御咒具的特性，规矩和上面一样。ok 是什么人才用得上
const QUIRK_D = [
  { id: 'hard', s: '坚实', n: '格外结实', from: '花御的外皮', lo: 1, w: 14, t: 3, d: '和花御的外皮一样硬，寻常的刀砍上去只留一道白印', e: (g, h) => `防御再增加${N(h < 1 ? (.8 + .6 * g) * h : 3 + 2 * g)}%`, x: (g, c, h) => ({ plus: h < 1 ? (.008 + .006 * g) * h : .03 + .02 * g }) },
  { id: 'bless', s: '辟邪', n: '隔绝咒灵', from: '帐', lo: 1, w: 13, t: 4, d: '外面罩着一层薄薄的帐，咒灵的手伸不进来', e: (g, h) => `受到咒灵的伤害再减少${N((6 + 3 * g) * h)}%`, x: (g, c, h) => ({ hex: (.06 + .03 * g) * h }) },
  { id: 'sight', s: '看破', n: '看清咒力', from: '真希的眼镜', lo: 1, w: 13, t: 4, d: '戴上以后，对手的咒力往哪里流都看得一清二楚', e: (g, h) => `每个对手打你的头一招伤害减少${N((15 + 5 * g) * h)}%`, x: (g, c, h) => ({ scare: (.15 + .05 * g) * h }) },
  { id: 'ring', s: '蓄咒', n: '储存咒力', from: '乙骨的戒指', lo: 1, w: 12, t: 4, ok: c => c.stats.cap > 0, d: '平时把用不完的咒力存进去，开打的时候拿出来用', e: (g, h) => `咒力上限多${N((5 + 3 * g) * h)}%`, x: (g, c, h) => ({ ring: (.05 + .03 * g) * h }) },
  { id: 'calm', s: '中和', n: '中和术式', from: '简易领域', lo: 2, w: 12, t: 5, d: '身边围着一圈小小的简易领域，术式碰到就会散掉一部分', e: (g, h) => `对手的术式打在你身上伤害再减少${N((6 + 3 * g) * h)}%`, x: (g, c, h) => ({ calm: (.06 + .03 * g) * h }) },
  { id: 'spring', s: '借力', n: '借力打力', from: '龙骨', lo: 3, w: 10, t: 6, d: '挨过的冲击会存在里面，等你出手的时候一起放出去', e: (g, h) => `你打出去的每一招，都加上你上一次受到的伤害的${N((6 + 2 * g) * h)}%`, x: (g, c, h) => ({ store: (.06 + .02 * g) * h }) },
  { id: 'net', s: '破域', n: '挡住必中', from: '弥虚葛笼', lo: 3, w: 10, t: 6, d: '照着弥虚葛笼编的，专门对付领域的必中', e: (g, h) => `领域打在你身上伤害再减少${N((25 + 7 * g) * h)}%`, x: (g, c, h) => ({ net: (.25 + .07 * g) * h }) },
  { id: 'cure', s: '回春', n: '慢慢愈合', from: '反转术式', lo: 3, w: 10, t: 7, ok: c => c.kind.id !== 'curse', d: '里面封着一点正能量，贴着伤口慢慢渗进去', e: (g, h) => `每一轮打完回${N((1.5 + .5 * g) * h)}%血`, x: (g, c, h) => ({ cure: (.015 + .005 * g) * h }) },
  { id: 'thorn', s: '反击', n: '自动反击', from: '落花之情', lo: 4, w: 9, t: 9, d: '和落花之情一个道理，谁碰到你它就自己弹出去还手', e: (g, h) => `谁打中你就还他一下，伤害是你一拳的${N((30 + 8 * g) * h)}%`, x: (g, c, h) => ({ thorn: (.3 + .08 * g) * h }) },
  { id: 'still', s: '无隙', n: '停在半空', from: '无下限', lo: 5, w: 6, t: 12, d: '打过来的东西越靠近你就越慢', e: (g, h) => `每一轮头一次受到的伤害减少${N(50 * h)}%`, x: (g, c, h) => ({ still: .5 * h }) },
  { id: 'swap', s: '换位', n: '互换位置', from: '不义游戏', lo: 5, w: 6, t: 12, d: '碰到危险会自己拍一下手，把你和对手换个位置', e: (g, h) => `对手打你的时候有${N(15 * h)}%概率换位，让他自己挨这一招`, x: (g, c, h) => ({ swap: .15 * h }) },
];
// 元素：从一级开始才附得上，一件只附一种。ed 和 xd 是附在防御咒具上的说法和效果
const CHILL = 3, ELEM = [
  { id: 'ice', s: '寒冰', n: '附着寒冰', from: '里梅的冰', lo: 4, t: 17, d: '周围的空气都是冷的，碰到人就会结霜', e: (g, h) => `每打中一下结一层霜，结满三层就把对手冻住，少出一招，下一招伤害也减少${N((20 + 3 * g) * h)}%`, x: (g, c, h) => ({ frost: (.2 + .03 * g) * h, c: '#A3EEFF' }), ed: (g, h) => `谁打中你谁身上就结一层霜，结满三层就把他冻住，少出一招，下一招伤害也减少${N((20 + 3 * g) * h)}%`, xd: (g, c, h) => ({ frost: (.2 + .03 * g) * h }) },
  { id: 'fire', s: '烈火', n: '附着烈火', from: '漏瑚的火', lo: 4, t: 11, d: '一动起来就带着火，沾到身上就扑不灭', e: (g, h) => `打中以后接着烧两轮，每一轮再掉这一下的${N((10 + 3 * g) * h)}%`, x: (g, c, h) => ({ sear: (.1 + .03 * g) * h, c: '#FF8526' }), ed: (g, h) => `谁打中你谁身上就着火，接着烧两轮，每一轮掉你一拳的${N((25 + 5 * g) * h)}%`, xd: (g, c, h) => ({ sear: (.25 + .05 * g) * h }) },
  { id: 'volt', s: '惊雷', n: '附着雷电', from: '鹿紫云的电', lo: 4, t: 13, d: '拿在手里噼啪作响，碰到谁就在谁身上留下电荷', e: (g, h) => `电荷攒满三层自己落下一道雷，再掉这一下的${N((40 + 8 * g) * h)}%，防不住`, x: (g, c, h) => ({ static: (.4 + .08 * g) * h, c: '#FEDF80' }), ed: (g, h) => `谁打中你就在谁身上留一层电荷，攒满三层自己落下一道雷，掉你一拳的${N((80 + 15 * g) * h)}%`, xd: (g, c, h) => ({ static: (.8 + .15 * g) * h }) },
];
// 神兵独有的本事，别的等级转不到。贴身的神兵本事也减半，拿在手里的神兵不用举起来也有
const RELIC = [
  { id: 'ward', n: '替主挡死', d: '你倒下的那一刻，它会自己挡上来接住要命的那一击', e: () => '一场一次，血留到20%', x: () => ({}) },
  { id: 'ghost', n: '自己杀敌', d: '里面住着一个灵，不用你动手也会自己飞出去', e: h => `每一轮打完再打对手一下，伤害是它自己的${h < 1 ? 20 : 40}%`, x: () => ({}) },
  { id: 'hone', n: '越战越利', d: '沾的血越多越锋利，打完这一场才会消下去', e: h => `每打中一下伤害就增加${N(5 * h)}%，最多叠到${N(50 * h)}%`, x: h => ({ hone: .05 * h }) },
  { id: 'rend', n: '斩碎领域', d: '再硬的结界也挡不住它', e: h => `对手开着领域的时候打中他，领域当场塌掉，术式熔断${h < 1 ? '一' : '两'}轮`, x: h => ({ rend: h < 1 ? 1 : 2 }) },
  { id: 'eat', n: '吞食咒力', d: '靠吃咒力活着，打中谁就吃谁的', e: h => `把对手的咒力吸过来喂给你，一次最多${N(10 * h)}%`, x: h => ({ drain: .1 * h }) },
  { id: 'free', n: '随心而动', not: GLOVE, d: '不用手握着也会动，你想到哪里它就打到哪里', e: () => '每一轮头一次用它不占出招', x: () => ({ first: 32 }) },
  { id: 'reap', n: '斩断性命', d: '专挑快要站不住的人下手', e: h => `打中以后对手的血剩不到${N(15 * h)}%，就直接送他上路`, x: h => ({ reap: .15 * h }) },
];
const RELIC_D = [
  RELIC[0],
  { id: 'regen', n: '生生不息', d: '只要你还剩一口气，伤口就会自己长回去', e: h => `每一轮打完回${N(7 * h)}%血`, x: h => ({ cure: .07 * h }) },
  { id: 'mirror', n: '以牙还牙', d: '打在它身上的力气会原路弹回去', e: h => `受到的伤害有${N(30 * h)}%还给对手`, x: h => ({ back: .3 * h }) },
  { id: 'sanct', n: '诸法不侵', d: '领域合上的时候，你站的那一小块地方不归它管', e: h => h < 1 ? '领域打在你身上伤害减少50%' : '领域的必中碰不到你', x: h => h < 1 ? { net: .5 } : { sanct: 1 } },
  { id: 'rock', n: '岿然不动', d: '再猛的招也掀不翻你', e: h => `单独一招最多打掉你${h < 1 ? 40 : 20}%的血`, x: h => ({ rock: .2 / h }) },
  { id: 'gulp', n: '饮尽咒力', d: '对手的咒力打在它身上，就被它喝了进去', e: h => `每挨一下，把对手的咒力吸过来喂给你，一次最多${N(10 * h)}%`, x: h => ({ gulp: .1 * h }) },
  { id: 'rage', n: '越挨越硬', d: '挨的打越多，它就长得越厚', e: h => `每挨一下防御增加${N(2 * h)}%，最多叠到${N(20 * h)}%`, x: h => ({ rage: .02 * h }) },
];
// 原著里那几件特级咒具，各带各的特性，不会破损
const FAMED = { yuun: 'brawn', spear: 'seal', splitsoul: 'soul', chain: 'reach', dragonbone: 'store', kamutoke: 'bolt', hiten: 'sky' };
const QK = Object.fromEntries([...QUIRK, ...QUIRK_D, ...ELEM].map(q => [q.id, q])), RK = Object.fromEntries([...RELIC, ...RELIC_D].map(r => [r.id, r])), isElem = id => ELEM.some(e => e.id === id);
const labelOf = q => `${q.n}（${q.from}）`;
// 神兵身上的特性和特级一样强，厉害在别的地方
const strong = g => Math.min(5, g), doesOf = (q, G) => (G.d && q.ed || q.e)(strong(G.g), halfOf(G)), aboutOf = (q, G) => `${q.d}，${doesOf(q, G)}`, effOf = (q, G, c) => (G.d && q.xd || q.x)(strong(G.g), c, halfOf(G)), giftOf = G => `${RK[G.a].d}，${RK[G.a].e(halfOf(G))}`;
// 等级越高，越难转到低级货色才有的特性
const quirkList = c => { const m = c.st.made; return (m.d ? [...QUIRK_D, QUIRK.find(q => q.id === 'elem')] : QUIRK).filter(q => q.lo <= m.g && !m.q.includes(q.id) && !(q.ok && !q.ok(c)) && !(q.id === 'elem' && m.q.some(isElem)) && !(q.only && !q.only.includes(m.k)) && !q.not?.includes(m.k)).map(q => ({ id: q.id, n: q.n, t: q.t, w: q.w * .62 ** (m.g - q.lo), d: '' })); };
const elemList = () => ELEM.map(e => ({ id: e.id, n: e.n, t: e.t, w: 1 }));
const relicList = c => (c.st.made.d ? RELIC_D : RELIC).filter(r => !r.not?.includes(c.st.made.k)).map((r, i) => ({ id: r.id, n: r.n, t: i % 2 ? 18 : 15, w: 1 }));
const mainOf = q => q.reduce((a, b) => !a || QK[b].lo > QK[a].lo ? b : a, '');
// 神兵的名字，多半是传说里真有的兵器
const NAMES = {
  knife: ['骨喰', '药研', '守宫', '蛇牙', '夜啼'], blade: ['童子切', '雷切', '鬼切', '数珠丸', '三日月'], great: ['天丛云', '十拳', '布都御魂', '断山', '石切'], spear: ['蜻蛉切', '日本号', '御手杵', '岩融', '穿云'], staff: ['定海', '打神', '伏虎', '山伏', '降魔'],
  hammer: ['雷公', '震岳', '万宝槌', '地藏', '开山'], axe: ['开天', '断流', '鬼首', '金时', '劈岳'], chain: ['缚龙', '不动索', '捆仙', '锁魂', '八岐'], bow: ['天鹿儿', '破魔', '落日', '鸣弦', '射月'], fist: ['罗生门', '茨木', '龙爪', '铁山', '阿修罗'],
  shield: ['八咫镜', '天岩户', '玄武', '不动', '石墙'], armor: ['源太产衣', '楯无', '避来矢', '八龙', '薄金'], cloak: ['天羽衣', '火鼠裘', '隐蓑', '乌羽', '夜行'], charm: ['晴明', '牛王', '九字', '五芒', '百度'],
  mask: ['般若', '罗刹', '修罗', '大天狗', '翁'], beads: ['百八', '菩提', '舍利', '如意珠', '金刚'], bracer: ['千手', '不破', '铁壁', '鬼腕', '金时'], brolly: ['唐伞', '时雨', '八重垣', '天盖', '雨月'],
};
const nameList = c => { const had = (c.gear || []).map(g => g.n); return NAMES[c.st.made.k].filter(n => !had.includes(n)).map((n, i) => ({ id: 'n' + n, n, go: n, t: i % 2 ? 18 : 15, w: 1, h: '' })); };

// 名字跟着最厉害的那个特性走，重名的往后排
function gearName(c, g) { const a = QK[mainOf(g.q)], n = (a ? a.s : '普通') + typeOf(g).n, L = (c.gear || []).map(g => g.n); for (let i = 0; ; i++) { const x = i ? `${n}·${'二三四五六七八九'[i - 1]}` : n; if (!L.includes(x)) return x; } }
const FORGE_BAD = ['刀身刚浸进水里就裂成了两截，材料全废了。', '你把咒力往里灌，灌到一半它在炉子上炸了，把你的眉毛烧掉了一条。', '你敲了三天，做出来的东西连纸都划不开，只好回炉。', '咒力怎么都封不进去，忙了几天只剩下一块废铁。'];
const FORGE_BAD_D = ['刚淬完火就从中间裂开了，材料全废了。', '你把咒力往里灌，灌到一半它在炉子上炸了，把你的眉毛烧掉了一条。', '你敲了三天，做出来的东西一根手指就能戳穿，只好回炉。', '咒力怎么都封不进去，忙了几天只剩下一块废铁。'];
const FORGE_FLAT = ['你坐在炉子边上想了半天，没想出什么来。', '你把刚才的手感回味了好几遍，还是没抓住要领。', '火都烧完了，你也没琢磨出新的门道。'];
const FORGE_OK_D = { 1: '做工粗了点，不过确实带着咒力，挡得住低级咒灵。', 4: '你抡起锤子使劲砸了它一下，锤头飞了出去，它连个印子都没有。' };
const FORGE_OK = ['', '做工粗了点，不过确实带着咒力，对付低级咒灵够用了。', '咒力封得还算稳，拿出去能换不少钱。', '摸上去是凉的，咒力在里面转得很顺。', '你拿它往石头上试了一下，石头整整齐齐断成了两半。', '最后一锤落下去，屋里的灯火一起灭了，连你自己都往后退了一步。', '炉火冲开屋顶烧到了半空，方圆几十里的咒灵都趴在地上不敢动。天还没亮，各家的术师就赶到了门口，想看看是什么东西出了炉。'];
const craftUp = (c, n) => { const a = craftLv(c); c.craft = (c.craft || 0) + n; if (craftLv(c) > a) note(c, `你做咒具的手艺升到了${CRAFT[craftLv(c)]}。${peak(c) ? '从今往后，你的炉子里炼得出神兵了。' : ''}`, 'up'); };
// 转到一半的话只在盘底下说一句，整件做完了再记进时间轴
const murmur = (c, t) => c.st.say.push({ t, k: '' });
// 一个空闲日子两轮。头一轮做新的或者修坏的，修东西要把两轮都花掉。第二轮看头一炉成没成：成了可以再开一炉或者坐下来感悟心得，做坏了就只能再开一炉或者收工
const oddsOf = c => peak(c) ? `${Math.round(divineRate(c) * 100)}%炼出神兵` : `${Math.round(smithRate(c) * 100)}%能做成`;
const forgeMenu = c => { const B = brokenOf(c); return [{ id: 'atk', n: '攻击咒具', w: 40, t: 10, go: '做攻击咒具', h: `拿来打人，${oddsOf(c)}` }, { id: 'def', n: '防御咒具', w: 40, t: 5, go: '做防御咒具', h: `拿来挡招，${oddsOf(c)}` }, ...B.map(g => ({ id: 'fix' + c.gear.indexOf(g), n: '修' + g.n, s: g.n.slice(0, 6), w: 20 / B.length, t: GRADE_T[g.g], go: '修' + g.n, h: `${Math.round(fixRate(c, g) * 100)}%能修好，修它要花掉一整天，做不了新的` }))]; };
const againMenu = c => [{ id: 'atk', n: '第二炉攻击', w: 30, t: 10, go: '开第二炉，做攻击咒具', h: oddsOf(c) }, { id: 'def', n: '第二炉防御', w: 30, t: 5, go: '开第二炉，做防御咒具', h: oddsOf(c) }, c.st.good ? { id: 'muse', n: '感悟心得', w: 40, t: 8, go: '感悟心得', h: `${Math.round(museRate(c) * 100)}%能悟到，悟到了一项属性涨一级` } : { id: 'rest', n: '收工', w: 40, t: 4, go: '收工', h: '头一炉做坏了，没什么可感悟的' }];
function fire(c, o) { const st = c.st; if (o.id.startsWith('fix')) { st.mend = +o.id.slice(3); st.ph = 'patch'; } else { st.making = o.id; st.ph = 'smith'; } }
// 属性都定完了，接着转有几个特性。神兵必定三个，不用转
function unfeeling(c) { const m = c.st.made; if (m.g > 5) { m.n = 3; c.st.ph = 'mark'; } else c.st.ph = 'marks'; }
// 又定下来一个特性。够数了就收工，神兵还要再转它独有的本事
function marked(c) { const m = c.st.made; if (m.q.length < m.n && quirkList(c).length) c.st.ph = 'mark'; else if (m.g > 5) c.st.ph = 'fgift'; else stow(c); }
// 做完了收进包里，装不下就挑一件留在家里
function stow(c) {
  const { n: _, name, ...m } = c.st.made, g = { n: name || '', ...m }; c.st.made = null; c.gear ||= []; g.n ||= gearName(c, g); c.gear.push(g); c.st.forged = g; if (g.g > 4) (c.st.did ||= {}).smith = 1;
  note(c, `你${g.g > 5 ? '炼出了神兵' : `做出了${GRADE[g.g]}咒具`}${g.n}，${worthOf(c, g)}${g.q.length ? `，特性是${listOf(g.q.map(x => QK[x].n))}` : '，没有带上特性'}${g.a ? `，还会${RK[g.a].n}` : ''}。`, 'up');
  if (g.g > 5) flag(c, `亲手炼出神兵${g.n}`);
  shelve(c, g);
}
// 手甲、铠甲这些穿戴的，每种只能带一件，撞上了就挑一件留下。包里装不下也一样
const sameAs = (c, g) => onBody(g) ? c.gear.filter(x => x.k === g.k) : [];
function shelve(c, g) { const st = c.st; if (sameAs(c, g).length > 1) { st.kind2 = g.k; st.ph = 'dupe'; } else if (c.gear.length > GEAR_MAX) st.ph = 'full'; else { sortGear(c); stored(c); } }
// 捡来的收好就接着往下走，自己做的还要看第二轮
const stored = c => { if (c.st.found) { c.st.found = 0; meetEnd(c); } else cooled(c, 1); };
const dupeList = c => c.gear.map((g, i) => ({ g, i })).filter(({ g }) => g.k === c.st.kind2).map(({ g, i }) => ({ id: 'd' + i, i, n: g.n, s: g.n.slice(0, 6), go: '带' + g.n, t: GRADE_T[g.g], h: `${GRADE[g.g]}，${worthOf(c, g)}${g.q.length ? '，' + g.q.map(q => QK[q].n).join('、') : '，没有特性'}${g.bad ? '，破损' : ''}`, w: (g.bad ? .3 : 1) * 4 ** g.g }));
// 一炉做完。头一炉做完还有第二轮，第二炉做完这个空闲日子就过去了
function cooled(c, ok) { const st = c.st; if (!st.batch) { st.batch = 1; st.good = ok ? 1 : 0; st.ph = 'again'; } else wrap(c); }
function wrap(c) { const st = c.st; st.fav = null; st.batch = 0; spent(c); }
// 感悟心得多半什么都悟不出来，悟出来也只涨一项，涨一级。天赋高的人机会大一些，六项都练高了以后更难。刚做完攻击的多半涨咒强和体术，刚做完防御的多半涨体质和咒总量
const FORGE_FAV = { atk: { out: 1.8, fight: 1.6, ctl: 1.5, eff: 1.3 }, def: { body: 2, cap: 1.7, ctl: 1.4, eff: 1.2 } };
const museRate = c => Object.keys(c.stats).some(k => canUp(c, k)) ? clamp(.07 + .026 * (c.stats.gift || 0), .07, .4) * (.5 + .5 * hardOf(c)) : 0;
const forgeGrow = c => { const p = museRate(c) * 100; return [{ id: 'none', n: '没有悟到', t: 2, w: 100 - p }, p && { id: 'one', n: '提升一项', t: 7, w: p }].filter(Boolean); };
const sortGear = c => c.gear.sort((a, b) => b.g - a.g || b.q.length - a.q.length);
const fullList = c => c.gear.map((g, i) => ({ id: 'o' + i, i, n: g.n, s: g.n.slice(0, 6), go: g.n, t: GRADE_T[g.g], h: `${GRADE[g.g]}，${worthOf(c, g)}${g.q.length ? '，' + g.q.map(q => QK[q].n).join('、') : '，没有特性'}${g.bad ? '，破损' : ''}`, w: (g.bad ? 6 : 1) * [0, 60, 25, 8, 2, .5, .05][g.g] }));
const brokenOf = c => (c.gear || []).filter(g => g.bad);
const fixRate = (c, g) => clamp(.5 + .1 * craftAt(c) - .06 * (g.g - 1), .25, .95);

/* ---------- 打起来 ---------- */
// 等级越高打得越重。每用一次都有概率破损，擅长用兵器的人少一些
const GEAR_P = [0, 1.05, 1.15, 1.3, 1.5, 1.8, 2.1], FRAIL = [0, .14, .1, .07, .045, .025, 0];
const FRAIL_D = [0, .05, .036, .025, .016, .009, 0], frailOf = (c, g) => (g.d ? FRAIL_D : FRAIL)[g.g] * (g.b ?? 1) * typeOf(g).b * g.q.reduce((a, q) => a * (effOf(QK[q], g, c).wear || 1), 1) * (owns(c, 'weapon') ? .6 : 1) * halfOf(g);
const breakOf = v => (v * 100).toFixed(1).replace('.0', '') + '%';
// 老存档里的咒具没有类型，样子跟着头一个特性走
const OLD_FORM = Object.fromEntries([['短刀', 'cut', '刀刃', '反手握着{n}，贴上去一刀扎进了对手的肋下'], ['铁棍', 'hit', '棍头', '抡起{n}，一棍砸在对手的肩膀上'], ['骨刀', 'cut', '刀刃', '拖着{n}冲上去，一刀劈了下来'], ['锁链', 'hit', '锁链', '甩开{n}横扫过去，锁链越拉越长'], ['长戟', 'cut', '戟尖', '远远挥了一下{n}，对手身上多出一道口子'], ['雷杵', 'hit', '杵头', '举起{n}往下一砸，一道雷跟着落了下来'], ['长鞭', 'hit', '鞭梢', '甩出{n}缠住了对手的手腕'], ['长刀', 'cut', '刀刃', '提着{n}一刀切了过去，对手的防御没起到半点作用'], ['短戟', 'cut', '戟尖', '用{n}刺了进去，对手的术式一下子断了'], ['铁匣', 'hit', '铁匣', '把{n}扣在对手身上，盖子自己合了起来']].map(([n, k, spot, say]) => [n, { n, k, spot, say, m: 1, b: 1, d: '', x: {} }]));
const typeOf = g => TYPE[g.k] || OLD_FORM[QK[g.q[0]]?.f || '短刀'];
const gearMul = (c, g) => (g.m ?? 1) * typeOf(g).m * (owns(c, 'weapon') ? 1.1 : 1) * (1 + sum(g.q.map(q => (effOf(QK[q], g, c).mul || 1) - 1)));
// 打一下掉多少血：等级、类型、分量和特性合成一个藏着的倍数，乘上你的体质。平时不写出来，打起来牌上才看得到
const gearHit = (c, g) => Math.max(1, Math.round(value(c, 't0', GEAR_P[g.g] * (g.k ? 1 : grain(g.n))) * gearMul(c, g)));
// 手甲不单独出招，每一下拳脚都多出它一半的伤害
const hitOf = (c, g) => Math.max(1, Math.round(gearHit(c, g) * halfOf(g)));
// 一句话说清楚这件有多大用
const worthOf = (c, g) => g.d ? (onBody(g) ? `带在身上，受到的伤害自动减少${breakOf(coverOf(g))}` : `举起来以后，往后${CN[steadyOf(g)]}下受到的伤害都减少${breakOf(coverOf(g))}`) : `分量${heavyOf(g)}`;
// 类型、特性、神兵本事的数值合在一起
function blendX(c, g, x) {
  for (const { mul, wear, cd = 0, weak, spark = 0, ...y } of [typeOf(g).x, ...g.q.map(id => effOf(QK[id], g, c)), ...(g.a ? [RK[g.a].x(halfOf(g))] : [])]) { if (cd) x.cd = Math.max(x.cd || 0, cd); if (weak) x.weak = Math.min(x.weak || 1, weak); x.spark = (x.spark || 0) + spark; Object.assign(x, y); }
  return x;
}
const linesOf = g => [...g.q.map(q => doesOf(QK[q], g)), g.a && RK[g.a].e(halfOf(g))].filter(Boolean);
// 眼下戴着的手甲：最厉害的、没坏的那一副
const gloveOf = (c, broke) => (c.gear || []).map((g, i) => ({ g, i })).filter(({ g, i }) => !g.d && onBody(g) && !g.bad && !broke?.includes(i)).reduce((a, b) => !a || gearHit(c, b.g) > gearHit(c, a.g) ? b : a, null);
function gearMove(c, g, i) {
  const T = typeOf(g), x = blendX(c, g, { wide: 0, k: T.k, gi: 4, tool: i, bad: g.bad ? 1 : 0, tech: false, cost: 0, t: GRADE_T[g.g], frail: frailOf(c, g), spot: T.spot, spark: 0 });
  const a = QK[mainOf(g.q)]; x.tg = g.g > 5 ? '神兵' : a ? a.s + (g.q.length > 1 ? `+${g.q.length - 1}` : '') : ''; x.quirk = [T.d, ...linesOf(g)].filter(Boolean);
  // 特级和神兵分量重，隔一招才能再用
  x.cd = Math.max(x.cd || 0, (T.x.cd || 0) + (g.g > 4 ? 1 : 0));
  return { id: 't' + i, n: g.n, d: T.say.replace('{n}', g.n), p: GEAR_P[g.g], mul: gearMul(c, g), flat: g.k ? 1 : 0, x };
}

/* ---------- 防御咒具 ---------- */
// 贴身的自动挡，数值减半，每种只穿一件。拿在手里的举起来才挡，挡得多，举一次管好几下
const DEF_P = [0, .045, .06, .078, .1, .128, .16], HOLD_P = [0, .27, .31, .36, .42, .48, .55];
const coverOf = g => { const T = typeOf(g), plus = sum(g.q.map(q => effOf(QK[q], g, { stats: {} }).plus || 0)); return T.wear ? Math.min(.3, DEF_P[g.g] * (g.m ?? 1) * T.m / 2 + plus) : Math.min(.85, HOLD_P[g.g] * (g.m ?? 1) * T.m + plus); };
// 类型、特性、神兵的本事合在一起
const pile = (s, x) => { for (const k in x) s[k] = k === 'scare' ? 1 - (1 - (s[k] || 0)) * (1 - x[k]) : k === 'rock' ? Math.min(s[k] || 1, x[k]) : (s[k] || 0) + x[k]; return s; };
function guardOf(c, g, i) {
  const T = typeOf(g), s = { i, n: g.n, g: g.g, k: T.n, wear: T.wear || 0, cut: coverOf(g), dodge: 0, hits: T.wear ? 0 : steadyOf(g), frail: frailOf(c, g) }, r = g.a && RK[g.a].x(halfOf(g));
  for (const x of [T.x, ...g.q.map(q => effOf(QK[q], g, c))]) pile(s, x);
  if (r) T.wear ? pile(s, r) : s.boon = { i, n: g.n, k: T.n, cut: 0, ...r };
  return s;
}
const guardsOf = c => (c.gear || []).map((g, i) => [g, i]).filter(([g]) => g.d && !g.bad).map(([g, i]) => guardOf(c, g, i)).sort((a, b) => b.g - a.g || b.cut - a.cut);
// 眼下管用的：穿着的每种一件，加上举着的那件。拿在手里的神兵没举起来也有自己的本事
function armedOf(L, f) {
  const out = [], had = new Set();
  for (const g of L) { if (f.broke?.includes(g.i)) continue; if (g.wear) { if (!had.has(g.k)) { had.add(g.k); out.push(g); } } else { if (f.lift === g.i && f.liftN > 0) out.push(g); if (g.boon) out.push(g.boon); } }
  return out;
}
