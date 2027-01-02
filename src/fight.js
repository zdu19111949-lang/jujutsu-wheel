// 战斗：每一招都由你自己挑，打多少对手就掉多少血，对手下一招要放什么会提前写出来。碰运气的只有黑闪、领域对抗、砍在咒灵身上的退魔之剑，还有咒具会不会破损
/* ---------- 数值 ---------- */
const hue = p => p < .5 ? 3 : p < .8 ? 5 : p < 1.1 ? 6 : p < 1.5 ? 7 : p < 1.95 ? 8 : p < 2.5 ? 10 : 12;
// 每招都有自己的数值：招式威力乘上出手那一方的实力。
// 实力每高一点，同样一招重两成。特级那几档隔得很开，换成数值的时候收一收
const BEND = [[0, 0], [9, 9], [14, 12.25], [16.5, 14.5], [30, 21.9]];
const worth = x => { const i = Math.max(1, BEND.findIndex(b => b[0] >= x)), [a, p] = BEND[i - 1], [b, q] = BEND[i]; return 100 * 1.2 ** (p + (q - p) * (x - a) / (b - a) - 5); };
const PHYS = new Set(['rush', 'throw', 'bite', 'fist', 'wall', 'sense', 'swap', 'ext0', 'run', 'weapon', 'blade', 'kage', 'diverge', 'hide', 'flash', ...TOOLS.map(t => t.id)]), BODY_ART = new Set(['reverse', 'boogie', 'hakuna', 'frame', 'beast', 'flame', 'mass', 'undying']);
// 咒力那四项合起来的水准，肉体那两项合起来的水准，两头合起来的水准
const blend = (o, t, a, e, b, g) => { const C = .34 * o + .26 * t + .22 * a + .18 * e, B = (b + g) / 2; return { C, B, mid: C ? .68 * Math.max(C, B) + .32 * Math.min(C, B) : B }; };
const blendOf = c => { const g = k => c.stats[k] ?? 0; return blend(g('out'), g('ctl'), g('cap'), g('eff'), g('body'), g('fight')); };
// 第几个术式的第几招：m0 起是本来那个，m10 起是第二个，m20 起是第三个
const artAt = (c, id) => { const k = Math.floor(+id.slice(1) / 10); return k ? c.arts?.[k - 1] : c.art?.id; };
// 拳脚看体质和体术，术式主要看咒强和咒效：咒强是灌进去多少，咒效是打得出来多少
const burstOf = c => { const g = k => c.stats[k] ?? 0; return .4 * g('out') + .42 * g('eff') + .1 * g('cap') + .08 * g('ctl'); };
function level(c, id) {
  // 咒具打出去多重只看体质，身子骨越好的人拿着越重
  const { C, B, mid } = blendOf(c); if (/^t\d/.test(id)) return c.power + (c.stats.body || 0) - mid; const body = /^m\d/.test(id) && BODY_ART.has(artAt(c, id));
  // 身上没有咒力的人，什么招都是拿身子骨打出来的
  const phys = PHYS.has(id) || !C; return c.power + ((phys ? B : body ? mid : C) - mid) * .8 + (phys ? 0 : (burstOf(c) - C) * (body ? .65 : 1.3));
}
const MIGHT = .92;
// 术式的招要比抡拳头划算：越轻的招抬得越多，咒力也只要六成多
const artLift = p => 1.04 + .23 * Math.max(0, Math.min(1, 1.5 - p));
// 同样分量的招式也不会一模一样，各差一点
const grain = n => 1 + (hash(n) % 61 - 30) / 750;
// 咒灵只怕咒力：身上没有咒力的人空着手，打在咒灵身上只剩四成。会反转外放的人反过来，正能量专烧咒灵
const CURSED = new Set(['fly', 'g4', 'g3', 'g2', 'g1h', 'g1', 'sg', 'sg2', 'sg3', 'sg4', 'tengu', 'shuten', 'sutoku', 'land', 'fingerb', 'rashomon', 'ikiryo', 'ekiki', 'hoso', 'nagaya', 'sekiga', 'saigoG', 'mahitoA', 'mahitoB', 'mahitoC', 'jogo', 'hanami', 'dagon', 'naoyaC', 'kurourushi', 'rika', 'hanako', 'kappa', 'teke', 'kuchi', 'hachi', 'mukade', 'gyuki', 'umi', 'tama', 'tsuchi', 'gasha', 'orochi8', 'maou', 'shingen', ...Object.keys(BROOD)]);
const BARE = new Set(['捏刀', '飞踢', '重拳']), FIST = new Set(['rush', 'throw', 'wall']), NO_HURT = '，可惜没有咒力的拳头伤不了咒灵多少';
// 咒灵的身体垮了还能再长，幻兽琥珀想开几次就开几次
const endless = c => hasArt(c, 'amber') && c.kind.id === 'curse';
// 重招和轻招的差距收一收，免得一招重的顶别人四五招
const value = (c, id, p) => Math.max(1, Math.round(p ** .72 * MIGHT * worth(level(c, id)) * (c.st.hurt ? .85 : 1)));

// 天与咒缚补给的那一头打得更重，按招式归类算：补咒力的咒招重七成五，混合招两头各出一半力，加成也只拿一半；补肉体的人身上没有咒力，招招都是体招，全都重五成
// 零咒力的人，身子骨越好占的便宜越大：体质和体术平均到二级还什么都没有，到超特才拿满
const FAVOR = { force: { ce: .75, mix: .375 } }, frame = c => clamp((((c.stats.body || 0) + (c.stats.fight || 0)) / 2 - 5) / 7, 0, 1), favorMap = c => noCE(c) ? { body: .5 * frame(c) } : FAVOR[c.heaven?.id] || {}, favorOf = (c, w) => 1 + (favorMap(c)[w] || 0);
// 零咒力的人五感顶尖，打过来的招有这么大把握直接让开
const DODGE = .25;

/* ---------- 血量和咒力 ---------- */
// 血量看实力和体质，和招式数值是同一把尺子。同一个人不管打哪一仗，血都一样多。本体生命系数 .675，敌方维持 .85
const HP = 15, MINE = .675, THEIRS = .85;
// 身子弱的人可以拿咒力护身，零咒力的身体天生就比别人耐打
const bulk = (pow, body, out, cap, mid) => worth(pow + (Math.max(body, (out + cap) / 2 - 2) - mid) * .4) * (out || cap ? 1 : 1.2);
// 咒总量定槽有多长；一招花多少看招式轻重和咒强，咒操越高越省
const SWELL = v => 1.22 ** (Math.max(1, v) - 1), waste = v => 2.3 * .925 ** (Math.max(1, v) - 1);
const tank = v => v > 0 ? Math.round(100 * SWELL(v)) : 0;
const COST = { punch: 4, diverge: 3, flash: 5, kage: 2, simple: 7, petal: 6, basket: 6, amplify: 8, veil: 4, shiki: 6, golem: 7, smith: 6, science: 6, chant: 5, vow: 3, soul: 8, domain: 40, open: 50, ext: 14, max: 21, rev: 17, dread: 7, haunt: 9, discharge: 8, callbolt: 8, swap: 4, out: 14 };
// 六眼几乎不费咒力
const thrift = c => waste(c.stats.ctl || 1) * (c.trait?.id === 'eyes' ? .25 : 1);
const costOf = (c, id, p) => Math.round((/^m\d/.test(id) ? 5 + 8 * p : /^b\d/.test(id) ? 5 + 5 * p : COST[id] || 0) * SWELL(c.stats.out || 1) * thrift(c));
const FCOST = { 1: 0, 2: 6, 3: 12, 4: 20, D: 40 };

/* ---------- 反转术式 ---------- */
// 等级看咒操和咒效，学会反转外放和术式修复再各加一级。咒灵用不了正能量，但是身体本来就是咒力捏的，再生也按这套等级来
const MEND = [0, .15, .17, .2, .22, .25, .28, .3, .32, .35, .38, .42, .46, .5], WANE = .75;
const mendOf = l => MEND[Math.min(l, 13)], fixOf = l => l >= 11 ? 99 : Math.max(0, l - 5), canOut = l => l >= 5;
// 每升几级就多一样本事，k 是咒灵那边的叫法
const RCT_STEP = [
  { l: 3, n: '止血', k: '自愈', d: '每一轮结束自己回一点血，等级越高回得越多' }, { l: 5, n: '外放', k: '', d: '治好场上的队友，倒下的也能拉起来，打在咒灵身上就是重伤' },
  { l: 6, n: '修脑', k: '重长脑子', d: '熔断的术式当场修好，不占出招' }, { l: 7, n: '断肢重生', k: '断肢重长', d: '回血的时候甩掉身上的削弱，下一次挨打减半' },
  { l: 10, n: '死里逃生', k: '打不散', d: '倒下的那一刻自己站起来，回20%的血，一场一次' }, { l: 11, n: '修脑不限次', k: '脑子随便长', d: '烧坏多少次都能修好' },
  { l: 12, n: '边打边治', k: '边打边长', d: '每一轮第一次回血不占出招' }, { l: 14, n: '死不了', k: '死不掉', d: '死里逃生一场能用两次' },
];
// 特性由转盘抽，一个人只有一种
const RT = [
  { id: 'auto', n: '自行运转', t: 9, w: 22, d: '不用想着它，伤口自己就在长，每一轮自动回的血翻倍。' }, { id: 'spill', n: '正能量外溢', k: '咒力外溢', t: 9, w: 20, d: '回血的时候会溢出来灼伤对手，回得越多烧得越狠。' },
  { id: 'steady', n: '细水长流', t: 8, w: 22, d: '一场里用多少次都不会变弱，咒力只花60%。' }, { id: 'surge', n: '越伤越猛', t: 10, w: 18, d: '血越少回得越多，最多能多60%。' },
  { id: 'counter', n: '愈合反击', t: 10, w: 18, d: '回完血的下一招重60%。' }, { id: 'brain', n: '烧不坏的脑子', t: 12, w: 10, d: '术式熔断了自己就会修好，不花咒力，也不用你动手。' },
];
const rtOf = c => RT.find(t => t.id === c.rt), byKind = (c, o) => c.kind?.id === 'curse' && o.k || o.n, rctName = c => c.kind?.id === 'curse' ? '再生' : '反转术式';
const playerMend = lv => mendOf(lv)*.8;
const regenOf = (l, t) => Math.max(l < 3 ? 0 : l < 6 ? .01 : l < 9 ? .02 : l < 12 ? .03 : .04, t === 'auto' ? .01 : 0) * (t === 'auto' ? 2 : 1);
// 熟练度涨了，返回新升到的等级
function train(c, n) { const a = rctLv(c); c.rx = (c.rx || 0) + n; const b = rctLv(c); return b > a ? b : 0; }

/* ---------- 招式附带的效果 ---------- */
const TWIST = {}; const twist = (x, names) => names.split(' ').forEach(n => TWIST[n] = { ...TWIST[n], ...x });
twist({ weak: .5 }, '杂物齐飞 毒触手 鸦群 瞪视 死死盯住 合掌 抓踝 收绳 缠手 扫弦 霜凪 溅血 踏拍 双式神 玉犬 不知井底 冻结一秒 赤缚 不许动 假想怨灵 借来的咒言 反重力 棺木 提问 落帐 式神牵制 咒骸助阵 改造出来的帮手 万里锁 五感全开 往亮处跑 扬沙子');
twist({ guard: .5 }, '伞盖 灵龟 硬吃重击 以伤换伤 攒下的运气 一次放空 急转 读分镜 拍手 冰墙 虫铠 标星 扭转天空 闪身 改变自身 随手的结界 拔刀 落花之情 弥虚葛笼 简易领域');
twist({ rise: 1.4 }, '高空索敌 麒麟 假拍 起舞 千年的眼力 完整咒词 当场立下束缚');
twist({ seal: 2, once: 1 }, '没收 抹消术式'); twist({ seal: 2, cd: 3 }, '天逆鉾');
twist({ heal: .3 }, '定住伤口 两天一夜 没事人 死不了'); twist({ drain: .12 }, '咒之种子'); twist({ fill: 1, once: 1 }, '大奖');
twist({ soul: 1 }, '共鸣 触碰 打中灵魂 释魂刀'); twist({ once: 1 }, '自制咒具 黑洞'); twist({ store: .5 }, '龙骨');
twist({ ward: 1 }, '简易领域 落花之情 弥虚葛笼 领域展延'); twist({ cd: 3 }, '不许动 冻结一秒 提问 扭转天空'); twist({ cd: 2 }, '读分镜 闪身'); twist({ cd: 3 }, '拍手');
// 对手的这些招会让你下一招只剩一半
const FSHIELD = new Set('霜凪 假想怨灵 水幕 披天 守圈 简易领域 剑山盾 扭转天空 虫铠 赤缚 不许动 时间放慢 缠绕 反重力机构 祈祷之歌 黑绳 威压 冰刃 听风 阵脚'.split(' ').concat(...SHIELD_BY));

/* ---------- 无下限 ---------- */
// 不可侵过滤普通攻击，开启和维持均消耗咒力。没有六眼的人烧得很快，有六眼的几乎不费
const HOLDER = new Set(['gojo', 'gojo06', 'gojoE']), HOLD = 28, SIX = .3;
twist({ thru: 1 }, '天逆鉾 斩断世界的斩击 抹消术式 邪去侮之梯 领域展延');
// 对手手里能打穿无下限的：专门破术式的那几样，还有会裹着领域展延贴上来的人，他们的拳脚照样打得到你
const PIERCE = new Set('天逆鉾 万里锁 黑绳 斩断世界的斩击 邪去侮之梯'.split(' ')), WRAP = new Set(['jogo', 'hanami', 'sukuna', 'sukuna15', 'sukunaT', 'sukunaO', 'sukunaW', 'kenjaku', 'kenjakuT']);
const melee = o => !!(o.fist || o.spare || ['hit', 'cut', 'dark'].includes(o.k));
// 法阵：魔虚罗自己戴着，新宿的宿傩把它叫出来之前先戴在自己头上
const ringOf = u => u.learn ? u : u.ring || null, knows = u => ringOf(u)?.turn > 1;
const wallUp = f => !!f.hold && !f.burn, walled = u => !!u.wall && !u.burn;
// 你这一招碰不碰得到他：只有必中、破术手段及展延包裹的体术能穿过生效中的不可侵
const stuck = (f, o, u) => walled(u) && !(o.dom || o.thru || PIERCE.has(o.n) || f.amp && melee(o) && !o.tech);
// 魔虚罗挡下两回就适应了，第三刀劈得开无下限
// 他是怎么穿过无下限的：前面是眼睛上跳的字，后面写进旁白
const thruWhy = (u, o) => o.dom ? ['领域必中', '领域的必中不用碰到你，无下限挡不住'] : PIERCE.has(o.n) ? ['术式穿透', `${o.n}专门破术式，直接穿过了无下限`] : u.learn ? ['已适应', '它已经适应了无下限'] : wraps(u, o) ? ['展延近战', '他身上裹着领域展延，拳脚直接穿过了无下限'] : ['已适应', '法阵转过两格，他已经适应了无下限'];
const wraps = (u, o) => WRAP.has(u.id) && melee(o) && !o.tech, foeThru = (u, o) => !!(o.dom || PIERCE.has(o.n) || wraps(u, o) || knows(u));

/* ---------- 魔虚罗 ---------- */
// 没调伏的时候先把主人拍到场边，再去打对手，谁剩的血多先打谁。它吃过的招，下回再吃就不疼了
const WILD = ['4退魔之剑|挥起退魔之剑，把你连同脚下的地面一起劈开', '3重拳|一拳砸下来，把你砸进了地里', '3横扫|抡圆手臂扫过来，你撞穿了两道墙'];
// 适应了什么记在 fit 里，最近的排最前面，头上的轮子跟着转一格
// 式神的招跟人的招归成同样几类：牙、爪和刀是斩击，冲撞、踩压和拳脚是打击，剩下的是雷、水和缠绕
const shadowKinds = {
  撕咬:'斩击',追咬:'斩击',撕裂:'斩击',猛扑:'斩击',扑杀:'斩击',虎爪:'斩击',利爪:'斩击',巨口:'斩击',
  兔群:'打击',堆成山:'打击',直撞:'打击',甩头:'打击',鹿角:'打击',压顶:'打击',蹦压:'打击',重拳:'打击',蛇尾:'打击',
  俯冲:'雷',带着电的翅膀:'雷',带电的翅膀:'雷',雷爪:'雷',电舌:'雷',大水:'水',长舌:'缠绕',齐舌:'缠绕',缠身:'缠绕'
};
const petKind=(p,o)=>SK[p.id]&&p.id!=='mahoraga'?(shadowKinds[o.n]||o.n):'';
const petKey=(p,o)=>petKind(p,o)?'k:'+petKind(p,o):'p'+p.id+(p.hun||'')+o.id;
// 魔虚罗适应的是一整类：火、水、雷、冰看属性，刀和兵器算斩击，拳脚算打击，剩下的术式各算各的。
// 法阵戴在宿傩头上，或者是他叫出来的那只，还是一招一招地记
const wheelKind = (u, o, a) => u.mako || u.ring ? '' : ['火', '水', '雷', '冰'].includes(a) ? a : o.k === 'cut' ? '斩击' : o.k === 'hit' ? '打击' : '';
const wheelKey = (u, o, a) => wheelKind(u, o, a) ? 'k:' + wheelKind(u, o, a) : o.uzu ? 'uzu' : o.id;
// 适应过的那一类，连带的捆、拽、顶、麻也都不灵了
const shrugs = (u, key) => (ringOf(u)?.learn[key] || 0) > 0;
const SHRUG = { 缠绕: '，也捆不住它了', 雷: '，也麻不住它了', 水: '，也冲不动它了', 打击: '，也顶不动它了' };
const learnt = (q, key, n) => { q.learn[key] = (q.learn[key] || 0) + 1; q.fit = [[n, key], ...(q.fit || []).filter(x => x[1] !== key)].slice(0, 3); q.cog = (q.cog || 0) + 1; };
const wheelOf = u => { const q = ringOf(u); return q ? { g: (q.cog || 0) + (q.turn || 0), partial:q.turn===1, l: [...(q.turn > 1 ? [['无下限', 100]] : []), ...(q.fit || []).map(([n, k]) => [n, k === 'void' || !adapted(u,k) ? 101 : Math.round((1 - adapted(u, k)) * 100)])].slice(0, 3) } : 0; };
const adapted = (u, key) => { const q = ringOf(u); if (!q) return 1; const n = q.learn[key] || 0;
  return u.loose ? Math.max(.3, .6 ** n) : u.keen || String(key).startsWith('k:') ? Math.max(.08, .4 ** n) : Math.max(.2, .55 ** n); };
const makora = (c, H, k) => { const F = clamp(c.power + 1, 14.2, 18), hpM = Math.round(worth(F) * H * k * THEIRS); return { id: 'mahoraga', nm: '魔虚罗', F, lv: F, p: 2.6, twice: 1, hpM, hp: hpM, last: '', cd: {}, slit: 0, learn: {}, turn: 0, keen: 1, spin: 0 }; };

/* ---------- 单体和群攻 ---------- */
// 未单独配置形状的旧群攻，按目标周围一圈结算。
const WIDE = new Set(('镰异断 杂物齐飞 群刺 鸦群 龙 扫弦 独奏 瞪视 合掌 拳雨 火刃 断臂 簪 瓦落瓦落 连拍 三重大祓炮 霜凪 直瀑 翅王 液态金属 踏拍 菜刀 相邻的星 碎空 追踪弹 全力放出 绞杀 苍 虚式·茈 满象 不知井底 超新星 不许动 飞出去 解 斩断世界的斩击 咒灵群 极之番·漩涡 '
  + '借来的咒言 黑洞 多重魂·拨体 反重力 重压 弹珠 漫才舞台 洒下的光 邪去侮之梯 前一具身体的术式 火砾虫 极之番·陨 树根 大浪 死累累涌军 虫潮 提问 电磁波 磁暴 万雷 落帐 自制咒具 咒骸助阵 游云 神武解 龙骨 万里锁 宿傩的斩击 极之番 放出恐惧 徒手拆墙').split(' '));

// 对手的招也一样，你有队友在场的时候会一起挨打
const FWIDE = new Set(('三段击 朱印镇压 赤备冲阵 魔佛合掌 六天坠 本能寺 火烧比叡山 尖叫 咒力放出 飞石 天狗倒 酒雾 百鬼 怨雷 包围 人墙 山崩 地鸣 横扫 多臂 轰坑 埋符 最大输出 掀顶 苍 虚式·茈 咒灵群 化身玉藻前 极之番·漩涡 鸦群 大斧 瓦落瓦落 爆炸吧 不许动 失控 掀楼 满象 簪 苅祓 镰异断 大祓炮 多重魂·拨体 火砾虫 极之番·陨 树根 供花 死累累涌军 海水 翅王 超新星 反重力机构 霜凪 直瀑 解 斩断世界的斩击 尾焰 针雨 尖刺 断臂 眼球 '
  + '菜刀 再契象 满地惊雷 冰沙冲击波 追踪弹 宇守罗弹 轨迹 虫潮 液态金属 车轮战 合围 烟手 关门 八种式神 脱兔 列阵 箭雨 压寺 围堵 冲锋 齐射 鬼打墙 时间放慢 重力 光 有重量的杀意 威压 神武解 扑压 结阵 吐虫 酸水 '
  + '冲水 缠山 百足 毒雾 翻海 九尾 狐火 地裂 蛛丝 骨雨 牙响 八首 吞山 围砍 投矛 拳雨 大祓 纸式神 合击 齐斩 排枪 咒物箱 尸群 兔群 堆成山 大水 围捕').split(' ').concat(...WIDE_BY));

// 人一多，各自的血薄一些，出手也互相碍着。跟班越弱，领头的就越接近他单打的样子。返回血量和出手各打几折
function thinOf(F) { const n = F.length; if (n < 2) return 1; const w = F.map(x => worth(x) / worth(F[0])), S = sum(w); return Math.min(1, (S * [0, 0, .75, .65][n] * (1 + S) / 2 / 1.15) ** -.5); }

/* ---------- 黑闪 ---------- */
// 拳脚和咒具打中的那一下都有小概率打出黑闪，伤害接近翻倍，咒力和血都回一口。打出过一次，这一战里就更容易再打出来
const SPARK = 1.9, SPARK_HP = .06, SPARK_CE = .12;
const flashRate = c => c.heaven?.id === 'zero' || !(c.stats.fight >= 4 && c.stats.out >= 3) ? 0 : (.015 + .005 * Math.min(13, c.stats.fight) + (owns(c, 'flash') ? .04 : 0)) * (blessed(c, 'flash') ? 2 : 1);
const sparkOf = (K, f) => K.flash * (f.sparked ? 1.6 : 1) * (bf(f, 'keen') ? 2 : 1);
// 对手和队友的招里，哪些是拿身子或者兵器实打实砸在人身上的。放出去的术式打不出黑闪
const HITS = new Set('七比三 飞钉 灵魂打击 飞膝 贴身 苍 假拍 遍杀即灵体 四臂 一脚'.split(' ')), swung = o => !!o.spare || HITS.has(o.n) || melee(o) && !o.tech && !/黑闪|解|捌|斩断世界/.test(o.n);
// 黑色的火花炸在哪里：拿着兵器就炸在兵器上，空手就炸在拳头上
const SPOT = { 七比三: '刀刃', 飞钉: '钉子', 飞膝: '膝盖', 飞踢: '脚底', 一脚: '脚底', 刀刃手: '刀刃', kage: '刀刃', hide: '刀尖', weapon: '刀刃', blade: '刀刃' }, spotOf = o => o.spot || SPOT[o.n] || SPOT[o.id] || '拳头';
// 原著里打出过黑闪的人，当对手和当队友的时候也打得出来
const BLACK = new Set(['yujiA', 'yujiB', 'yujiC', 'yuji86', 'todo', 'nanami', 'gojo', 'nobaraA', 'nobara86', 'mahitoB', 'mahitoC', 'sukuna', 'sukunaT', 'sukunaO', 'sukunaW', 'sukuna15', 'yuji', 'nobara', 'sukunaH']);
// 运气跟着存档走，读档重来结果不会变
const dicer = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const luckOf = c => { const f = c.st.fight; f.tick = (f.tick || 0) + 1; return dicer((c.st.seed ^ Math.imul(f.tick, 2654435761)) >>> 0); };

/* ---------- 你的招 ---------- */
// 降灵术只请得到已经死了的人，请谁看眼下是哪一年。伏黑甚尔2006年才死，在那之前请不来
const GHOST = [
  [780, ['降下野见宿祢', '请相扑的祖师野见宿祢附在身上，一脚踢断了对手的肋骨'], ['降下役小角', '请役小角附在身上，前鬼和后鬼一左一右跟着扑了上去']],
  [1150, ['降下田村麻吕', '请征夷大将军坂上田村麻吕附在身上，抡起大刀横扫了过去'], ['降下平将门', '请平将门的怨灵附在身上，顶着一身铁打的皮肉撞了过去']],
  [1700, ['降下上泉信纲', '请剑圣上泉信纲附在身上，轻轻一拨带偏了对手的刀，反手砍了回去'], ['降下弁庆', '请武藏坊弁庆附在身上，背后的七件兵器轮着往下砸']],
  [1950, ['降下冲田总司', '请冲田总司附在身上，一口气连着刺出了三剑'], ['降下宫本武藏', '请宫本武藏附在身上，两把刀一长一短同时砍了过去']],
  [2007, ['降下冲田总司', '请冲田总司附在身上，一口气连着刺出了三剑'], ['降下宫本武藏', '请宫本武藏附在身上，两把刀一长一短同时砍了过去']],
];
// 别的术式到了古代，里面那些现代的东西也得换掉。只换叫法，数值还照原来那一招算
const OLD_MOVE = {
  独奏: ['独奏', '把琴弦拨到最响，一段独奏震得四周的瓦片噼里啪啦往下掉'], 正拳: ['正拳', '让一只城门那么大的拳头正面推了过去'], 牙齿手雷: ['爆牙', '咬碎一颗牙吐出去，在对手脸前炸开'],
  推进器重拳: ['木偶重拳', '拽紧丝线，让傀儡抡圆胳膊轰出了一拳'], 大祓炮: ['傀儡吐火', '让傀儡张开嘴，喷出了一道咒力'], 三重大祓炮: ['三重大祓', '让三具傀儡同时张嘴，把对手的后路全部烧断'],
  第七发子弹: ['凭空的箭', '箭袋空了以后，又用凭空造出来的箭射了一轮'], 直射: ['直射', '抬手就是一道咒力'], 全力放出: ['全力放出', '不留余地轰出全部咒力，整条街的屋瓦一起掀上了天'], 赫: ['赫', '在指尖点亮赫，把对手轰穿了三座院子'],
  '多重魂·拨体': ['多重魂·拨体', '把几个灵魂捏在一起，朝着对手射了出去'], 没事人: ['没事人', '被牛车碾过之后裹着布条又站了起来'], 漫才舞台: ['猿乐舞台', '把战场变成了猿乐舞台，对手只能接你的梗'],
};
const eraMove = (c, art, n, d, j) => { if (art === 'seance') { const y = whenOf(c), g = GHOST.find(x => y < x[0]); return g ? g[j + 1] : [n, d]; } return here(c).old && OLD_MOVE[n] || [n, d]; };
// 会来帮你的人。打得动的上场和你一起打，打不动的只搭一把手
const HAND = { shoko: { heal: .5 }, utahime: { rise: 1.6 }, ijichi: { weak: .5 }, riko: { guard: .5 }, kong: { rise: 1.4 }, genshin: { weak: .5 }, gyoki: { guard: .5 }, tengen: { ward: 1, guard: .5 }, ...HAND_MORE };
// 五条悟来帮忙，拿的是他自己当年的实力，不跟着你的高低走。剧情里另外调好分量的那几场除外：怀玉篇、和他一起打宿傩、追进隧道，还有他分神被封的狱门疆
const ownWay = (c, id, inEv) => id === 'gojo' && !(inEv && (c.st.ev?.full || c.st.ev?.id === 's7' || c.st.path[c.st.i] === 'plasma'));
const palLv = (c, id, inEv) => ownWay(c, id, inEv) ? fpow(FOE[FORM.gojo(c.st.path[c.st.i])]) : Math.min(allyLv(c, id), c.power + (inEv && c.st.ev.peer || 3));
function allies(c, ids = c.st.fight?.foes?.map(u => u.id) || []) {
  const st = c.st, out = [], seen = new Set();
  for (const id of [...(st.ev?.ally || []), ...castOf(c)]) {
    if (seen.has(id) || !WHO[id] || unwoken(c, id) || isPupil(id) && c.st.rel[id]?.k !== 'pupil' || ids.some(x => FOE[x]?.who === id)) continue; seen.add(id);
    const r = st.rel[id], inEv = st.ev?.ally?.includes(id); if (!inEv && tiedUp(c, id)) continue;
    // 帮手的数值看他自己的实力，最多比你高出一截，隔得太远的人也只是搭把手
    if (r ? BOND[r.k].p > 0 : inEv) out.push({ id, inEv: !!inEv, lv: palLv(c, id, inEv), p: r && ownWay(c, id, inEv) ? 1.6 : r ? .5 + .45 * Math.max(BOND[r.k].p, inEv ? .5 : 0) + .1 * (r.lv - 1) : .75 });
  }
  return st.ev?.kill === 0 || st.ev?.solo ? [] : out.sort((a, b) => b.inEv - a.inEv || (st.follow?.[b.id] !== undefined) - (st.follow?.[a.id] !== undefined) || b.lv - a.lv || b.p - a.p).slice(0, 5);
}
const ALLY_LV = {}; for (const f of Object.values(FOE)) if (f.who) ALLY_LV[f.who] = Math.max(ALLY_LV[f.who] || 0, fpow(f));
// 真依活了下来，真希的天与咒缚就没有变完整，本事是一点一点练上去的
const allyLv = (c, id) => isPupil(id) ? pupilLv(c, id) : id === 'maki' && lifeOk(c, 'mai') ? fpow(FOE.maki18) + 2 : ALLY_LV[id] ?? 3.2 + WHO[id].p * 5;
// 术式熔断的时候，这些招都用不了
const isTech = id => /^[mbw]\d/.test(id) || /^(ext|max|rev|domain|open)/.test(id);
// 电荷：带电的咒力每打中一下就留一层，攒满五层能把人电麻，落雷一口气全引爆
const VOLT = 5, HEAVEN_N = '零一二三';
// 附魔：开了幻兽琥珀，每一招后面都跟着一道雷，叠到几重就按哪一档加
const BOLT = [0, .3, .5, .75];
const domName = c => c.art?.dom || '';
// 御厨子：解和捌都砍中过的人才算调理好了，这时候才能对他咏唱开
const SHRINE = { 解: { k: 'cut', slit: 1 }, 捌: { k: 'cut', slit: 2 }, 开: { k: 'fire', fire: 1, sear: .1, c: '#FF7A1E' }, 斩断世界的斩击: { k: 'cut' } };
const DULL = .4 ** .72;

// 已调伏式神默认待命。未调伏的魔虚罗会先攻击召唤者。
const elephantUp = f => !f.fused?.includes('k_elephant') && f.pals.some(p=>p.id==='k_elephant' && p.hp>0 && !p.off);
function shadowMoves(c, base, put) {
  const f = c.st.fight, T = tamedOf(c), co = p => Math.round((5 + 8 * p) * SWELL(c.stats.out || 1) * thrift(c));
  put('m' + base, '影中突袭', '从对手的影子里钻出来捅了一刀', .85, { k: 'cut', cost: Math.round(co(1.35) * .75) });
  put('m' + (base + 3), '影缚', '让对手脚下的影子活过来，缠住了他的手脚', .45, { bindShadow: 1, cost: Math.round(co(.7) * .75), weak: .65, cd: 2 });
  put('m' + (base + 4), '潜影', '钻进了影子里，这一轮谁都打不着你，你也不能再动', 0, { k: 'ward', cost: Math.round(co(0) * .75), hideInShadow:1, cd:0, t: 8 });
  if (packOf(f).length) put('m' + (base + 1), '一起扑上去', '你一挥手，场上的式神一起扑了上去', 0, { k: 'call', t: 9, pack: 1, cd: lineLv(c, 'shadow', 0) > 2 ? 0 : 1, apFix: lineLv(c, 'shadow', 0) > 2 ? 2 : 3, cost: Math.round(co(.5 * packOf(f).length) * 1.25) });
  // 鵺和虾蟆的手影连着结出来，融成一群长翅膀的虾蟆。只是影子拟态，不算在十种里面，被打散了也能再叫
  const stock = fuseStock(c);
  if (owns(c, 'ext') && SK.k_well.mix.every(id => stock.includes(id))) put('w' + SHIKI.length, '不知井底', SK.k_well.say, 0, { gi: 3, k: 'call', t: SK.k_well.t, join: 'k_well', weak: 0, cd: 0, cost: summonCost(c,'k_well') });
  if (stock.includes('k_elephant') && elephantUp(f)) put('m' + (base + 5), '满象·喷水', '借来场上那头满象的水，从掌心里喷了出去', .42, { gi:3, elephant:1, element: '水', wide: 1, cd: 2, cost: co(1.3) });
  if (!base || f.chooseRecall) for (const id of new Set(packOf(f).map(i => f.pals[i].id))) {
    put('back_' + id, '收回' + SK[id].n, '收回式神', 0, { recall:id, gi:3, k:'call', cost:0, cd:0 });
  }
  // 收回嵌合兽后只允许原个体回场，保留其生命和材料消耗。
  if (!base && !f.pals.some(p => p.mix && p.id !== 'k_well' && p.hp > 0 && !p.off)) f.pals.forEach((p,i) => {
    if (p.off === 1 && p.hp > 0 && ['k_agito','k_fuse'].includes(p.id) && p.mix?.length >= 2 && p.mix.every(id => T.includes(id) && f.fused?.includes(id)))
      put('return_' + i, '唤回' + p.nm, '让嵌合兽重新从影子里站起来', 0, { gi:3, k:'call', t:10, returnIndex:i, cost:fuseCost(c,p.mix) });
  });
  if (stock.length > 1 && owns(c, 'ext')) put('fz', '嵌合兽', '挑几种式神，把它们的影子叠在一起', 0, { gi: 3, k: 'call', t: 12, fuseAsk: 1, cost: fuseCost(c, stock.slice(0, 2)) });
  SHIKI.forEach((q, i) => {
    if (q.fuse || f.fused?.includes(q.id)) return; // 颚吐只能从嵌合兽里出来
    if (q.id === 'mahoraga') {
      if (T.includes(q.id) && f.id !== q.id) put('w' + i, q.n, '你抬起双拳，魔虚罗从影子里站起来，挡在了你身前', 0, { gi: 3, k: 'call', t: 12, join:q.id, cost: summonCost(c,q.id) });
      else if (!T.includes(q.id) && f.id !== q.id && !f.foes.some(a=>a.id===q.id&&a.hp>0&&!a.off))
        put('w'+i,'魔虚罗·未调伏','念出「布瑠部，由良由良」，魔虚罗从影中现身',0,{gi:3,k:'call',t:12,wild:1,once:1,cost:summonCost(c,q.id)});
      return;
    }
    const hun = q.id === 'k_dog' && (c.hun || f.hun); if (q.fuse ? q.fuse.every(x => T.includes(x)) : T.includes(q.id)) put('w' + i, hun ? '玉犬·浑' : q.n, hun ? '你合上双手，玉犬·浑低吼着从影子里走了出来' : q.say, 0, { gi: 3, k: 'call', t: q.t, join: q.id, cost: summonCost(c,q.id) });
  });
}
// 输出、效率影响式神强度。召唤费只按输出和控制计算一次。
const shikiStats = c => (c.stats.out || 0) + (c.stats.eff || 0);
const summonRate = { k_hare:.7, k_elephant:1.4, k_deer:1.25, k_ox:1.2, k_tiger:1.25, k_fuse:1.25, mahoraga:2 };
function summonCost(c,id,weight=SK[id].c){
  const base=(5+8*weight)*SWELL(c.stats.out||1)*thrift(c)*(lineLv(c, 'shadow',0)?.7:1);
  return Math.round(Math.min(base*(summonRate[id]??1),tank(c.stats.cap||0)*.9));
}
// 同格脱兔共用指令，数量独立记录。单只只有1血，不能用治疗替代复制。
function setHares(q,n){
  q.hares=n;
  q.hpM=1;
  q.hp=n?1:0;
  q.nm='脱兔'+(n?'×'+n:'')+tailOf(q);
  return q;
}
const hareCount=q=>q.hp>0?(q.hares??2**(q.copy||0)):0;
const hareLoss=(q,area)=>area?hareCount(q):Math.min(1,hareCount(q));
// 式神经不起强手一两下，靠的是种类和配合，不是拿来堆血的。hp 是血打几折，魔虚罗另算
// 叫几只不限，伏黑惠一级就能同时站四只。拦着你的是咒力：free 只以内照常，每多一只，养着的全都多花 more
const SHIKI_KIT = { hp: .3, mako: .45, free: 2, more: .5 };
const shikiUp = (c, q) => {
  if(q.id==='k_hare')return setHares(q,1);
  const k = 1 + .025 * shikiStats(c);
  q.p *= k;
  q.hpM = Math.round(q.hpM * k * .92 * (q.id === 'mahoraga' ? SHIKI_KIT.mako : SHIKI_KIT.hp));
  q.hp = q.hpM;
  return q;
};
// 能拿来嵌合的：调伏过的，这一场没被嵌掉、也没被打散的。魔虚罗和颚吐不算
const fuseStock = c => {
  const f = c.st.fight;
  return [...new Set(tamedOf(c))].filter(id => {
    if (!SK[id] || id === 'mahoraga' || SK[id].fuse || f.fused?.includes(id)) return false;
    const copies = f.pals.filter(p => p.id === id);
    return !copies.length || copies.some(p => p.hp > 0 && p.off !== 2);
  });
};
const fuseCost = (c, ids) => summonCost(c,'k_fuse',ids.reduce((s,id)=>s+SK[id].c,0)*.7);
// 嵌出来的东西：等级取最高的那只，出手和血量按材料往上加
const fused = (c, ids, H) => { const L = ids.map(id => SK[id]), lv = Math.max(1, c.power + Math.max(...L.map(q => q.lv)) + .4 * (L.length - 1)), top = k => Math.max(...L.map(q => q[k])), sum = k => L.reduce((s, q) => s + q[k], 0), hpM = Math.round(worth(lv) * H * Math.min(1.4, top('hp') + .15 * (L.length - 1)) * THEIRS); return { id: 'k_fuse', mix: ids, nm: '嵌合兽·' + L.map(q => q.n[0]).join(''), lv, p: (top('p') + .15 * (L.length - 1)) * favorOf(c, 'ce'), hpM, hp: hpM, last: '', cd: {}, slit: 0, off: 0, bait: ids.includes('k_hare') ? 1 : 0, avg: sum('p') / L.length, ...(isAgito(ids) ? { id: 'k_agito', nm: '嵌合兽·颚吐', p: SK.k_agito.p * favorOf(c, 'ce') } : {}) }; };
// 鵺、大蛇、圆鹿、虎葬四种正好嵌在一起，出来的就是颚吐
const isAgito = ids => ids.length === SK.k_agito.fuse.length && SK.k_agito.fuse.every(x => ids.includes(x));
const has = (p, id) => p.id === id || !!p.mix?.includes(id);
// 撑一轮无下限要多少咒力
// 咒操越高越能一心多用。一轮里放过一个术式，再放别的不占出招，咒力只要六成，能连着放几个看咒操
// 开局天赋一心多用再多放一个
const castsFor = c => c.art ? castsOf(c.stats.ctl || 0) + (blessed(c, 'multi') ? 1 : 0) : 0;
const castsOf = t => t >= 14 ? 3 : t >= 12 ? 2 : t >= 10 ? 1 : 0, TIE = .6;
// 场上的式神按头算：黑白玉犬一起算一只，肚子里放出来的咒灵另算
const packHeads = f => { const G = new Map(); for (const i of packOf(f)) { const p = f.pals[i]; if (p.jar) continue; const k = p.dog ? 'dog' + p.pair : i; G.has(k) ? G.get(k).push(i) : G.set(k, [i]); } return [...G.values()]; };
const packSeats = f => { const n = packHeads(f).length; return n ? ' ' + n : ''; };
// 领域散了，同一种只留血最多的那一只，多叫出来的跟着影子一起散
function packThin(f, x) {
  const left = g => sum(g.map(i => f.pals[i].hp)) / sum(g.map(i => f.pals[i].hpM)), seen = new Set(), gone = new Set();
  for (const g of packHeads(f).sort((a, b) => left(b) - left(a))) {
    const id = f.pals[g[0]].id; if (!seen.has(id)) { seen.add(id); continue; }
    gone.add(SK[id].n); for (const i of g) { f.pals[i].hp = 0; f.pals[i].off = 1; f.q = f.q.filter(t => t !== 'p' + i); }
  }
  if (gone.size) x.push('多叫出来的' + listOf([...gone]) + '跟着领域一起散了');
}
const shadowRent={k_dog:1,k_hare:1,k_toad:2,k_nue:3,k_orochi:3,k_well:3,k_ox:5,k_elephant:7,k_deer:8,k_tiger:6,mahoraga:15};
function shadowFee(K,p){
  if(p.jar)return 0;
  const weight=p.hun?4:p.mix?.length&&p.id!=='k_well'?sum(p.mix.map(id=>shadowRent[id]||1)):shadowRent[p.id]||1;
  return Math.max(1,Math.round(weight*K.shadowRate));
}
// 站得越多越费。skip 是假如把这一种收回去，more 是假如再叫一种
const packTax=n=>1+SHIKI_KIT.more*Math.max(0,n-SHIKI_KIT.free);
const shadowBill=(K,f,skip,more=0)=>{
  if(inDen(f,'shadow'))return 0;
  const G=packHeads(f).filter(g=>f.pals[g[0]].id!==skip);
  return Math.round((sum(G.flat().map(i=>shadowFee(K,f.pals[i])))+more)*packTax(G.length+(more?1:0)));
};
function settleShadows(K,f,out){
  const bill=shadowBill(K,f);
  f.chooseRecall=bill>f.ce;
  if(f.chooseRecall){out.push('养着它们要'+bill+'咒力，不够了，挑一只收回去');return;}
  f.ce-=bill;
  if(bill)out.push('养着'+two(packHeads(f).length)+'只式神花了'+bill+'咒力');
}
// 无下限要靠精细的操控撑着，咒操高了比别的招省得更多。咒操比对手高，挨打轻；咒效比对手高，出手重
const steady = t => Math.min(1, waste(t) / waste(9)), focusOf = (a, b) => a ? clamp(a - b, 0, 8) * .025 : 0;
const tied = (f, o) => !!(o.tech && !o.dom && !o.quick && !o.film && f.multi > 0 && f.chain && f.chain !== o.id);
const holdCost = c => c.lines3?.infinity?.[2] > 2 ? 0 : Math.round(HOLD * SWELL(c.stats.out || 1) * thrift(c) * steady(c.stats.ctl || 0) * (c.trait?.id === 'eyes' ? SIX : 1));
// 只调整伤害基数，控制、咒力消耗和式神生命值独立结算。
const ART_DAMAGE={shadow:.68,infinity:1.18,shrine:1.22,blood:1.21,frame:1.18,ice:1.21,boogie:1.16,volcano:1.35};
const VOLCANO_DAMAGE={'火山口':1.48,'火砾虫':1.55,'熔岩掌':1.45,'极之番·陨':1.65,'盖棺铁围山':1.4};
const artDamage=(art,n)=>!art?1:art==='volcano'?(VOLCANO_DAMAGE[n]||ART_DAMAGE.volcano):(ART_DAMAGE[art]??1.15);
function myMoves(c) {
  const f = c.st.fight, S = c.stats, h = c.heaven?.id, out = [], old = here(c).old, curse = c.kind.id === 'curse', lv = rctLv(c), save = thrift(c), { C } = blendOf(c);
  const add = (id, n, d, p, x) => {
    // 身上没有咒力，咒招一样都放不出来，剩下的全靠身子骨，也不用花咒力
    const way = x?.gi === 4 ? 'body' : wayOf(n), none = noCE(c); if (none && way === 'ce') return;
    const tech = isTech(id); out.push({ id, n, d, p0: p, way: none ? 'body' : way, base: p ? Math.round((DEED[n] === '预' ? 1.5 : 1) * value(c, id, p * grain(n)) * artDamage(x?.ar||x?.den,n) * (x?.ar !== undefined ? artLift(p) * (ARTX[x.ar]?.w || 1) : 1) * (x?.more || 1) * (c.art && !none && !x?.gi && (FIST.has(id) || id === 'punch') ? (c.art.id==='shadow' ? .77 : .86) : 1)) : 0, cost: none ? 0 : Math.round(costOf(c, id, p) * (x?.ar !== undefined ? .62 : id === 'punch' && c.art ? 1.7 : 1)), tech, wide: (fromName(n) ?? WIDE.has(n)) || n.startsWith('极之番') || h === 'force' && tech ? 1 : 0, dull: h === 'zero' && FIST.has(id) ? 1 : 0, k: tech ? 'art' : 'hit', t: hue(p), cd: p >= 2.4 ? 2 : p >= 1.9 ? 1 : 0, c: tech ? TINT[c.art?.id] || '' : '', ...(TWIST[n] || 0), ...x });
  };
  if (c.art && !noCE(c)) {
    const own = new Set();
    // 每个术式的招各算各的，领域、极之番这些高级技巧只跟着本来那个术式走
    [c.art.id, ...(c.arts || [])].forEach((art, k) => {
      const put = (id, n, d, p, x) => add(id, n, d, p, { c: TINT[art] || '', gi: k ? 4 + k : 0, ar: art, n0: n, ...x });
      if (art === 'shadow') { if (!k) own.add('ext'); return shadowMoves(c, k * 10, put); }
      // 重做过的术式不再另给扩张术式、极之番和术式反转这几张公用的牌，会这些技巧的人各多悟一步
      if (reDone(art) && !k) for (const q of ['ext', 'max', 'rev']) own.add(q);
      (MOVES[art] || []).forEach(([n, d, p, need], j) => {
        const i = k * 10 + j, id = 'm' + i;
        if (art === 'amber') {
          if (j < 2) return put(id, n, d, p, { tech: false, ...(j ? { k: 'jab', volt: 2 } : { k: 'sky', zap: 1, pierce: 1 }) });
          if (endless(c)) return put(id, n, BEAST_K[Math.min(4, f.used[id] || 0)], .6, { k: 'amber', form: 1, mold: .08, quick: 2, cd: 0, cost: costOf(c, id, 1.4) });
          if (!c.st.tags.has('last') || f.amber) return put(id, n, d, 2, { k: 'amber', form: 3, mold: .3, quick: 2, life: 1, once: 1, cost: costOf(c, id, 1.4) });
          return;
        }
        if (n === '赤鳞跃动') { const up = f.scale || 0; return put(id, up ? '赤鳞跃动·载' : n, up ? '把血全催到了眼睛里，对手的动作一下子慢了下来' : d, 0, { k: 'scale', gear: 1, quick: 8, t: up ? 12 : 10, c: '#FF3B4E', blood: 1, cost: costOf(c, id, .9) }); }
        if (n === '不可侵') return put(id, f.hold ? '解除不可侵' : n, f.hold ? '收起了不可侵' : d, 0, { k: 'ward', hold: 1, quick: 16, t: 12, cost: holdCost(c) });
        if (n === '苍·附拳') return put(id, n, d, 0, { k: 'rise', blue: 1, quick: 512, t: 10, cost: costOf(c, id, 1.1) });
        if (n === '极之番·漩涡') { if (!k) own.add(need); if (canUzu(c)) put(id, n, d, 0, { uzu: 1, flat: 1, base: jarHit(jarFree(f), c), wide: 1, t: 12, cd: 2, cost: Math.round(costOf(c, id, p) * .62) }); return; }
        if (need && need !== 'last') { if (!k) own.add(need); if (!owns(c, need)) return; }
        if (OPS[n]) { if (need === 'last' && !k) own.add('last'); put(id, n, d, p * (art === 'infinity' && c.trait?.id !== 'eyes' ? .8 : 1), { op: n, ...OPS[n].x, ...(need === 'last' ? { last: 1 } : 0) }); const q = out[out.length - 1]; if (q?.id === id) [q.n, q.d] = eraMove(c, art, n, d, j); return; }
        put(id, n, d, p * (art === 'infinity' && c.trait?.id !== 'eyes' ? .8 : 1), art === 'shrine' ? { ...SHRINE[n], ...(n === '开' ? { cd: 0, cost: costOf(c, id, 2.6) } : 0) } : art === 'blood' ? { blood: n === '超新星' ? 2 : 1 } : art === 'spirit' && n === '咒灵群' && f.jar ? { more: swarmUp(f) * (lineLv(c, 'spirit', 0) > 1 ? 1.4 : 1) } : need === 'last' ? { last: 1 } : 0);
        const q = out[out.length - 1]; [q.n, q.d] = eraMove(c, art, n, d, j);
      });
      if (art === 'spirit') jarMoves(c, k * 10, put); if (art === 'frame') filmMoves(c, k * 10, put);
      if (art === 'amber' && (endless(c) || f.amber || !c.st.tags.has('last'))) BEAST.forEach(([n, d, p, x], i) => put('b' + i, n, d, p, x));
    });
    for (const k of ['ext', 'max', 'rev']) if (owns(c, k) && !own.has(k)) { if (c.art.id === 'infinity' && (k === 'ext' || k === 'max')) {
      // 最大输出是苍的咏唱效果。扩张术式仍单独提供牵引。
      if(k==='max')continue;
      add(k,'苍·牵引','用苍把对手拽得站不稳',SKILL_MOVE[k][2],{wide:false,pull:1,c:TINT.infinity});
      continue;
    }
    const m = SKILL_MOVE[k], nm = c.art[k]; add(k, nm ? m[0] + '·' + nm : m[0], m[1], m[2], { sg: c.art.id, ...(c.art.id === 'blood' ? { blood: 2 } : 0) }); }
    const dom = owns(c, 'open') ? 'open' : owns(c, 'domain') ? 'domain' : '';
    // 多灌咒力，领域就更硬
    if (dom) [c.art, ...(c.arts || []).map(artById).filter(a => a?.dom)].forEach((a, k) => [['', 0, 1], ['+', 1.2, 1.5], ['x', 2.3, 2]].forEach(([s, inv, m]) => { const p = dom === 'open' ? 2.2 : 1.9, cost = Math.round(costOf(c, dom) * m); add(dom + (k || '') + s, a.dom || '领域展开', dom === 'open' && !k ? SKILL_MOVE.open[1] : DOMAIN_LINE[a.dom] || '展开领域，把对手关进了你的主场', p, { k: 'dom', dom: 1, wide: 1, inv, den: a.id, gi: k ? 5 + c.arts.indexOf(a.id) : 0, c: TINT[a.id] || '', cd: 0, void: a.dom === '无量空处' ? 1 : 0, cost: inv ? cost : Math.min(cost, Math.round(tank(S.cap || 0) * .9)), t: 12, base: Math.round(value(c, dom, p * grain('领域')) * artDamage(a.id,a.dom)), full: '领域展开' + (a.dom ? '·' + a.dom : '') + (inv ? '（咒力×'+m+'）' : '') }); }));
  }
  for (const s of c.skills) { const m = SKILL_MOVE[s.id]; if (!m || s.id === 'smith' && c.gear?.length || ['ext', 'max', 'rev', 'open', 'repair', 'rct', 'rctout'].includes(s.id)) continue; if (FAMED[s.id]) { const q = gearMove(c, { n: s.n, g: 5, q: [FAMED[s.id]] }, 0); add(s.id, m[0], m[1], q.p, { ...q.x, tool: undefined, frail: 0, base: Math.max(1, Math.round(value(c, 't9', q.p * grain(m[0])) * q.mul)) }); continue; } const tool = ['weapon', 'kage', 'host', 'hide'].includes(s.id); add(s.id, m[0], m[1], m[2], { ...(s.id === 'weapon' || s.id === 'smith' ? { gi: 4 } : 0), k: tool ? 'cut' : ['simple', 'petal', 'basket'].includes(s.id) ? 'ward' : ['chant', 'vow'].includes(s.id) ? 'rise' : s.id === 'soul' || s.id === 'diverge' || s.id === 'amplify' ? 'hit' : 'art', ...(s.id === 'hide' ? { once: 1, base: value(c, 'hide', 1.6) } : s.id === 'diverge' ? { fist: 1 } : 0) }); }
  // 从别人身上学来、吃来的招
  (c.extra || []).forEach((x, i) => { if (needsShadow(x.n)) return; const cost = noCE(c) ? 0 : Math.round((4 + 7 * x.p) * SWELL(S.out || 1) * save), had = out.length; add('x' + i, x.n, x.d, x.p, { k: x.k || (wayOf(x.n) === 'ce' ? 'art' : 'hit'), cd: x.p >= 1.9 ? 2 : 1, cost, ...(x.weak ? { weak: x.weak } : 0), ...(noCE(c) ? { gi: 4 } : 0) }); if (out.length > had) out[out.length - 1].g0 = 1; });
  vowMoves(c, add);
  if (c.branch?.id === 'maou') [...MAOU, ...(c.st?.flags?.includes(ATE_MONK) ? MAOU2 : [])].forEach(([n, d, p, x], i) => { if(x.dom&&noCE(c))return; add('x7' + i, n, d, p, { k: 'art', cost: noCE(c) ? 0 : Math.round((4 + 7 * p) * SWELL(S.out || 1) * save), ...x }); if (out[out.length - 1].id === 'x7' + i) out[out.length - 1].g0 = 1; });
  if (c.trait?.id === 'thunder') {
    add('discharge', '放电', '把身上的咒力往四周一放，电弧顺着地面窜到了每个人脚下', 1.2, { k: 'wave', volt: 2, wide: 1, cd: 2, t: 9 });
    if (!hasArt(c, 'amber')) add('callbolt', '引雷', '抬手往下一压，留在对手身上的电荷引着雷劈了下来', 1.5, { k: 'art', zap: 1, pierce: 1, cd: 1, t: 10 });
  }
  if (c.trait?.id === 'haunt') add('haunt', '怨灵出手', '让身后的怨灵伸出巨手，把对手攥在了掌心', 1.7, { k: 'art' });
  if (h === 'zero' && !owns(c, 'weapon')) add('blade', '随身咒具', '抽出随身带着的咒具，一刀砍在了对手的要害上', 1, { k: 'cut', gi: 4 });
  (c.gear || []).forEach((g, i) => {
    // 大盾和纸伞要自己举，举一次管好几下
    if (g.d && !onBody(g)) { const T = typeOf(g); add('g' + i, g.n, T.say.replace('{n}', g.n), 0, { k: 'ward', gi: 4, tool: i, bad: g.bad ? 1 : 0, lift: steadyOf(g), cut: coverOf(g), quick: T.quick || 0, cd: T.cd, t: GRADE_T[g.g], cost: 0, tg: `挡${steadyOf(g)}下`, quirk: [`举起来以后，往后${CN[steadyOf(g)]}下都轻${breakOf(coverOf(g))}`, T.d, ...linesOf(g)] }); }
    // 防御咒具不拿来打人，神兵喊出名字能护住你两轮
    if (g.d) { if (g.g > 5 && !g.bad) add('u' + i, '解放·' + g.n, typeOf(g).cry.replace('{n}', g.n), 0, { k: 'ward', gi: 4, tool: i, bad: 0, once: 1, quick: AEGIS, aegis: 2, t: 18, cost: 0, cd: 0, tg: '不占招', relic: g.n, quirk: ['喊出它的名字才放得出来，到下一轮结束为止，打在你身上的招只剩20%'] }); return; }
    // 手甲不单独出招，都加在拳脚上
    const m = gearMove(c, g, i); if (onBody(g) && g.g < 6) return; add(m.id, m.n, m.d, m.p, { ...m.x, gk: g.k, base: Math.max(1, Math.round(value(c, m.id, m.p * (m.flat ? 1 : grain(m.n))) * m.mul)) });
    // 神兵喊出名字能解放一次，场面大，打所有人
    if (g.g > 5) out.push({ ...out[out.length - 1], id: 'u' + i, n: '解放·' + g.n, d: typeOf(g).cry.replace('{n}', g.n).replace('{far}', old ? '山头' : '高楼'), base: Math.round(value(c, 't0', 3) * m.mul), wide: 1, pierce: 1, once: 1, cd: 0, first: 0, tg: '仅一次', relic: g.n, quirk: ['喊出它的名字才放得出来，打中所有对手', ...m.x.quirk.slice(1)] }); if (onBody(g)) out.splice(out.length - 2, 1); });
  if (h === 'zero') {
    // 三样共用一格，一轮只能选一样，都不占出招
    add('evade', '闪身', '重心一沉，盯住对面的肩膀，等着他出手', 0, { k: 'ward', quick: 256, guard: 0, cd: 0, evade: 1, t: 8 });
    add('counter', '反击', '把手架在胸前，等着对面贴上来', 0, { k: 'ward', quick: 256, counter: 1, t: 10 });
    add('fly', '飞掠', '一脚蹬裂了地面，贴着地冲了出去', 0, { k: 'ward', quick: 256, fly: 1, t: 11 });
    add('flank', '绕背', '一蹬地到了对面背后，照着后颈劈下去', 1.45, { pierce: 1, cd: 1, behind: 1 });
    add('sever', '卸臂', '扣住手腕反向一拧，对面的胳膊当场脱了臼', 1.2, { weak: .55, cd: 2 });
    add('chase', '追击', '对面刚被打离地面，你已经等在他要落下的地方', 2.1, { pierce: 1, cd: 3, feed: 'air' });
  }
  const tr = c.trait?.id;
  if (tr === 'vessel') {
    add('king', '换宿傩上场', '脸上浮出纹路，接下来三轮是他在用你的身体', 0, { k: 'heal', heal: .4, free: 1, once: 1, king: 3, cd: 0, t: 12 });
    if (f.king > 0) {
      add('kai', '宿傩的解', '抬起两根手指一划，对面连人带墙一起裂开', 2.2, { k: 'cut', wide: 1, cd: 0 });
      add('hachi', '宿傩的捌', '手掌按上去，刀口顺着对面的硬度自己加深', 3, { k: 'cut', pierce: 1, cd: 1 });
    }
  }
  if (tr === 'haunt') add('rika', '怨灵完全显现', '怨灵整个从你身后爬了出来，咒力像开了闸一样用不完', 0, { k: 'ward', free: 1, once: 1, rika: 3, cd: 0, t: 12 });
  if (tr === 'hybrid') add('knit', '血肉再造', '把咒力转成血，缺掉的地方当场补了回来', 0, { k: 'heal', heal: .25, free: 1, cd: 3, t: 9, cost: Math.round(18 * SWELL(C) * save) });
  if (tr === 'finger') add('fingers', '手指解放', '把那根手指里的咒力一口气全放了出去', 3, { wide: 1, pierce: 1, once: 1, cd: 0 });
  if (curse) { add('bite', '撕咬', '张开嘴撕下了对手一块肉', 1); if (!c.art) add('dread', '放出恐惧', '把吃下去的恐惧一口气全放了出来', 1.3, { k: 'art' }); }
  if (c.kind.id === 'corpse') { add('fist', '铁拳', '抡起沉得吓人的拳头砸了过去', 1.1, { fist: 1 }); if (c.branch.id === 'mutant') add('swap', '换核', '切换到另一颗核，力气一下子大了一倍，身上的破口也合上了', 1.3, { heal: .4, once: 1 }); }
  const vary = l => l[(f.r + f.q.filter(s => s === 'me').length + (hash(f.id) % 3)) % l.length];
  const W = schoolOf(c), say = { quirk0: W.n + '的招。' + W.say }; add('rush', W.L[0][0], vary(W.L[0][1]), 1, { fist: 1, ...say, ...W.L[0][2] });
  if (S.fight >= 4) add('throw', W.L[1][0], vary(W.L[1][1]), 1, { fist: 1, ...say, ...W.L[1][2] });
  if (S.out >= 2) add('punch', W.L[2][0], vary(W.L[2][1]), 1.15, { fist: 1, ...say, ...W.L[2][2] });
  // 黑闪要先打顺手：练成过的人打中两下就能打出来，没练成的要四下，拳脚和咒具都算
  if (h !== 'zero' && S.fight >= 4 && S.out >= 3) {
    add('flash', '黑闪', `打出一记黑闪，黑色的火花在拳头上炸开，空间像${old ? '冰面' : '玻璃'}一样裂出了纹路`, 2.6, { k: 'dark', cd: 0, need: owns(c, 'flash') ? 2 : 4, after: 1.3 });
    // 手里有咒具，黑闪也能从咒具上打出来：拿刚用过的那件，还没用过就拿最厉害的那件，它身上的特性照样生效
    const fist = out[out.length - 1], L = out.filter(o => o.gi === 4 && o.base && melee(o) && !o.once && !o.bad && !(o.tool !== undefined && f.broke?.includes(o.tool))), g = L.find(o => o.id === f.arm) || L.reduce((a, b) => !a || b.base > a.base ? b : a, null);
    if (g) out.push({ ...g, id: 'flashg', n: '黑闪', way: 'mix', d: `${g.d}，${spotOf(g)}上炸开了黑色的火花，空间像${old ? '冰面' : '玻璃'}一样裂出了纹路`, base: Math.max(fist.base, Math.round(g.base * 1.3)), cost: fist.cost, k: 'dark', t: fist.t, cd: 0, need: fist.need, after: fist.after, arm: g.quirk ? g.n : '咒具', tg: g.n.slice(0, 5) });
  }
  for (const a of allies(c)) {
    const nm = WHO[a.id].n, t = clamp(gradeOf(a.lv), 3, MAX), x = { way: '', base: 0, cost: 0, tech: false, wide: 0, t, cd: 0, c: '', k: 'call', help: 1, once: 1 };
    out.push(HAND[a.id] ? { id: 'h' + a.id, n: '援护·' + nm, d: WHO[a.id].h, ...x, ...HAND[a.id] } : { id: 'h' + a.id, n: '援护·' + nm, d: `你喊了一声，${nm}赶到了你身边`, join: a.id, ...x });
  }
  if (lv) {
    const u = SWELL(C) * save * .94 ** Math.max(0, lv - 13), heal = mendOf(lv);
    add('mend', curse ? '再生' : '反转术式', curse ? '把咒力填进伤口，缺掉的那一块转眼又长了出来' : '用反转术式长好伤口，像没事一样又站了起来', 0, { k: 'heal', heal: playerMend(lv), fall: c.rt === 'steady' ? 0 : 1, cost: Math.round(42 * heal * u * (c.rt === 'steady' ? .6 : 1)), t: 9, cd: 1, first: lv >= 12 ? 4 : 0, ...(lv >= 7 ? { guard: .5, shake: 1 } : 0), ...(c.rt === 'counter' ? { rise: 1.6 } : 0), spill: c.rt === 'spill' ? 1 : 0, surge: c.rt === 'surge' ? .6 : 0 });
    if (fixOf(lv)) add('fix', curse ? '重长脑子' : '修脑', curse ? '把烧坏的脑子整个丢掉，用咒力重新捏了一颗' : '用反转术式把烧坏的那块大脑修好', 0, { k: 'fix', free: 1, cost: Math.round(7 * u), t: 12, cd: 0 });
    if (!curse && canOut(lv)) {
      const cost = Math.round(COST.out * SWELL(C) * save);
      add('out', '反转外放', '把正能量直接灌进了对手体内，咒灵的身体像蜡一样往下淌', 2.2, { k: 'holy', cd: 1, holy: 1, cost });
      add('aid', '治好队友', '把正能量送进了队友身体里', 0, { k: 'heal', aid: .45, cost, t: 9, cd: 0 });
    }
  }
  // 戴着手甲，拳脚和黑闪都多出它一半的伤害，特性也跟着走
  const gl = gloveOf(c, f.broke);
  if (gl) { const { g, i } = gl, more = hitOf(c, g), { weak, ...x } = blendX(c, g, { spark: 0 }); for (const o of out) if (o.base && !o.gi && (o.fist || o.need || ['soul', 'sense', 'wall'].includes(o.id))) Object.assign(o, x, weak ? { weak: Math.min(o.weak || 1, weak) } : 0, { base: o.base + more, cd: o.cd || 0, tool: i, frail: frailOf(c, g), glove: g.n, more, worn: linesOf(g) }); }
  add('rest', '架住', '架起双臂把气喘匀', 0, { k: 'ward', guard: .5, rest: .15, t: 5, cd: 0 });
  // 六眼看得清每一丝咒力，术式的招放完马上能接着放
  if (tr === 'eyes') for (const o of out) if (o.tech) o.cd = 0;
  return out;
}

/* ---------- 对手和队友的招 ---------- */
// 越强的对手出手越重，压箱底的要隔两招才能再放
const HEAVY = { 1: .7, 2: 1.05, 3: 1.4, 4: 1.85, D: 1.8 };
// 越往上的对手出手越凶，低级咒灵只重一点。最顶上那几个人单独定
const FIERCE = [[5, 1.1], [7, 1.2], [9, 1.35], [11, 1.5], [14, 1.75]], FURY = { sukuna: 1.1, sukunaT: 1.5, sukunaO: 1.8, gojo: 1, dabra: 1.2, yuji86: 1, sukunaW: 1.25, gojo06: 1.35, sukuna15: 1.35, mahoraga: 1.9 };
const along = (L, x) => { const i = L.findIndex(b => b[0] >= x); if (i < 1) return L[i < 0 ? L.length - 1 : 0][1]; const [a, p] = L[i - 1], [b, q] = L[i]; return p + (q - p) * (x - a) / (b - a); };
const fierce = (id, F) => FURY[id] || along(FIERCE, F) * (id.startsWith('k_') ? 1.4 : 1);
// 你到了特级一轮能放好几个术式，对手的血也得跟着厚起来，不然没等他出手就倒了
const STOUT = [[8, 1], [12, 1.2], [14, 1.3]], GIRTH = { mahoraga: 1.4, sukunaT: .7, sukunaO: .85 }, stout = (id, F) => GIRTH[id] ? GIRTH[id] : id.startsWith('k_') ? 1.25 : FURY[id] ? 1 : along(STOUT, F);
// 队友和式神没有你这么能扛，打在他们身上只重一点
const SPARE = .3;
const moveKey = (c, id) => id === 'kenjaku' && !inGeto(c) ? 'kenjakuX' : id;
// 会反转术式或者能再生的对手
const HEALER = {
  gojo: '用反转术式把伤口当场抹平，连呼吸都没有乱', gojo06: '刚学会的反转术式把伤口一点点合上，他笑得更开心了', sukuna: '断掉的手臂眨眼就长了回来，他活动了一下手指', sukuna15: '断掉的手臂眨眼就长了回来，他活动了一下手指', sukunaT: '放出圆鹿，鹿角上的光一照，断掉的手臂又长了回来', sukunaO: '断掉的手臂眨眼就长了回来，他活动了一下手指', sukunaW: '用反转术式长好手臂，咧嘴笑了', yuta: '用反转术式接上了断掉的骨头，重新握紧了刀',
  yujiC: '用反转术式长好断掉的手指，又把拳头攥紧了', yuji86: '身上的伤自己合上了，他连看都没看一眼', kenjaku: '用反转术式止住血，还有空朝你笑了笑', dabra: '伤口里冒出一层光，再看的时候已经什么都没有了', uraume: '把伤口冻住，再用反转术式从里面一点点长好', hazenoki: '用反转术式长好炸掉的手臂，又从嘴里掏出一颗牙',
  jogo: '炸没的半边脑袋又从火里长了出来', hanami: '断掉的枝干抽出新芽，转眼又是完整的一条手臂', dagon: '把海水灌进伤口，缺掉的地方又鼓了起来', mahitoB: '把自己的灵魂重新捏了一遍，伤口就这么没了', mahitoA: '把自己的灵魂重新捏了一遍，伤口就这么没了',
  sg: '被打碎的半边身子眨眼又长了回来', tengu: '抖掉断开的羽毛，新的翅膀又长了出来', shuten: '灌下一大口酒，伤口冒着热气合上了', maou: '走进火里，出来的时候铠甲又是完整的', shingen: '坐在火里念完一句经，裂开的铠甲又合上了', sutoku: '血从地上倒流回去，他身上又是完整的一件衣服', naoyaC: '蜕掉一层壳，里面的身体一点伤都没有', kurourushi: '断口里爬出一群虫子，拼成了新的手臂', tama: '拿尾巴往伤口上一拢，皮毛又长得好好的', tsuchi: '吐出丝，把断掉的脚重新缠了回去', gasha: '从地里捡起骨头往缺口上一插，又站了起来', orochi8: '被砍掉的头又从脖子里长了出来', umi: '沉进水里，出来的时候身上已经没有伤口了',
};
// 这几位能把熔断的术式当场修好，领域也不止开一次
const FIXER = new Set(['gojo', 'sukuna', 'sukunaT', 'sukunaO', 'yuji86']), GREAT = new Set(['gojo', 'sukuna', 'yuji86', 'dabra']), HEALS = { sukunaT: 1, sukunaO: 2 }, OPEN = new Set(['sukuna', 'sukuna15', 'sukunaT', 'sukunaO', 'kenjaku', 'kenjakuX']);
// 熔断的时候术式用不了，拳脚和兵器不受影响
const BLUNT = /扑咬|缠斗|拳|掌|刀|斩|踢|砸|居合|棍|斧|撞|棒|剑|肘|摔|重力翻转|落地|亚光速|威压|黑闪/;
// 解和捌是一套，开要等两样都砍中过同一个人才能用，宿傩也不例外
// 术式用不了的时候，靠身子骨也能硬扛着打回来的人
const KICKER = new Set(['gojo', 'gojo06']), REGROW = .05;
const FSLIT = { 解: 1, 捌: 2, 伏魔御厨子: 3 };
// 新宿的宿傩咒力深不见底，同样一招只花别人一半
const LEAN = { sukunaT: .5, sukunaO: .5 };
// 全盛的宿傩连空间一起切开的那一刀，减伤、护具和盾牌都不管用
const WORLD = '斩断世界的斩击';
function foeMoves(c, u) {
  const key = u.bare ? 'sukunaV' : moveKey(c, u.id), curse = c.kind.id === 'curse', v = FOE[u.id].v, zero = !v[1] && !v[4], cursed = CURSED.has(u.id), W = worth(u.F) * fierce(u.id, u.F), lean = SWELL(v[1]) * waste(v[2]) * (/^gojo/.test(u.id) ? .25 : LEAN[u.id] || 1);
  const more = u.tn && !u.next ? TEN : [], ten = new Set(more.map(x => x.slice(1).split('|')[0]));
  let L = [...FMOVE[key], ...more, ...(curse && c.branch?.id !== 'maou' && PURGE[key] ? [PURGE[key]] : [])].filter(x => !/^1(反转术式|再生)\|/.test(x));
  if (here(c).old) { const o = L.filter(x => !/天花板|楼|水泥|走廊|斩断世界|街/.test(x)); if (o.length > 1) L = o; }
  const oven = L.some(x => /^4开\|/.test(x));
  const out = L.map((x, i) => {
    const k = x[0], [n, d] = x.slice(1).split('|'), dom = k === 'D', bare = zero && curse && BARE.has(n), p = HEAVY[k] * (bare ? .4 : 1), same = L.filter(y => y[0] === k), blunt = zero || (KIND_OF[n] ? KIND_OF[n] !== 'art' : BLUNT.test(n)), fire = n === '开';
    // 同一档里排在前面的是看家本领，数值高一些
    const rank = same.length > 1 ? 1.12 - .24 * same.indexOf(x) / (same.length - 1) : 1, shield = FSHIELD.has(n);
    return { id: 'm' + i, n, d: bare ? d + NO_HURT : d, way: zero ? 'body' : wayOf(n), base: Math.max(1, Math.round((fire ? 2.9 : n === '无量空处' ? .8 : p * rank) * grain(n) * W * (DEED[n] === '预' ? 1.5 : 1) * (u.id==='jogo' ? VOLCANO_DAMAGE[n]||1 : !blunt && !zero && k!=='1' ? 1.15 : 1))), cost: zero ? 0 : Math.round(FCOST[k] * lean * (!dom && blunt ? .4 : 1)), sweep:u.id==='mahoraga'&&n==='横扫', dom, void: n === '无量空处' ? 1 : 0, ten: ten.has(n) ? 1 : 0, world: n === WORLD && LEAN[u.id] && !u.bare ? 1 : 0, wide: dom || (fromName(n) ?? FWIDE.has(n)) ? 1 : 0, fire, slit: oven && FSLIT[n] || 0, tech: !blunt && k !== '1', cd: fire ? 0 : shield ? 3 : n === '无量空处' ? 9 : { 4: 2, 3: 1, D: 5 }[k] || 0, shield, t: fire ? 12 : hue(p), k: dom ? 'dom' : fire ? 'fire' : KIND_OF[n] || (/刀|斩|居合|斧|解|捌|剑|枪|一刀/.test(n) ? 'cut' : blunt ? 'hit' : 'art') };
  });
  for (const o of out) if (o.base && !o.dom && !o.wide && !contactMove(o) && !oneHit(SCOPE[o.n] || castPatterns[o.n] || scopeOf(o))) o.wide = 1;
  if (KICKER.has(u.id)) out.push({ id: 'm90', n: '飞踢', way: 'body', d: '不等术式恢复就贴到了你面前，一脚把你踢进了楼里', base: Math.round(1.1 * W), cost: 0, spare: 1, cd: 0, t: 8, k: 'hit' });
  else if (!zero) out.push({ id: 'm90', n: u.learn ? '冲撞' : cursed ? '扑咬' : '近身缠斗', way: 'body', d: u.learn ? '低下头，整个身子撞了过来' : cursed ? '丢开术式，整个身子扑了上来' : '干脆丢开术式，抡起拳头贴了上来', base: Math.round(.95 * W), cost: 0, spare: 1, cd: 0, t: 6, k: 'hit' });
  const regrow = HEALER[u.id] || HEALER[FOE[u.id]?.like]; if (regrow) { const l = clamp(Math.round((v[2] + v[4]) / 2), 1, MAX); out.push({ id: 'm91', n: cursed ? '再生' : '反转术式', way: 'ce', d: regrow, base: 0, heal: mendOf(l), cost: Math.round(28 * mendOf(l) * SWELL(blend(v[1], v[2], v[3], v[4], v[0], v[5]).C) * waste(v[2]) * (/^gojo/.test(u.id) ? .25 : 1)), cd: 2, t: 9, k: 'heal' }); }
  if (u.tn) out.push({ id: 'm92', n: '魔虚罗', way: 'ce', d: '抬起双拳念完咒词，魔虚罗从他的影子里站了起来', base: 0, call: 1, tech: true, cost: 0, cd: 0, t: 12, k: 'call' });
  return out;
}
// 没当过对手的人，上场以后就用这几招
const PAL_MOVE = {
  yaga: ['3咒骸齐上|让几只咒骸从两侧一起撞了上去', '2掌心雷|让咒骸抡起拳头砸了过去'], haibara: ['2抢攻|抢上去抱住你的腰，把你摔在了地上'], uiui: ['2闪到背后|瞬移到你背后，一脚踹了出去'], gakuganji: ['2旋律咒法|扫响电吉他，音浪把你推出去老远', '3独奏|把音量推到最大，一段独奏震得你站都站不稳'], naobito: ['3投射咒法|只留下一道残影，一掌拍得你僵住了一秒', '2二十四帧|踩着二十四帧的步子绕到了你背后'],
  yuki: ['4星之怒|给拳头加上虚拟质量，一拳把你砸进了地里', '3凰轮|把凰轮当球一样踢到了你身上', '2重踢|一脚踢断了你身后的柱子'], hakari: ['4坐杀博徒|浑身都是好运气，拳头一下接一下停不下来', '3列车门|让电车的车门从两侧夹住了你', '2弹珠|把咒力弹珠弹进了你的防御里'], kirara: ['2星间飞行|把你和墙标成了相邻的两颗星，让你狠狠撞了上去'], junpei: ['2毒触手|让水母的触手缠住了你'],
  hana: ['4邪去侮之梯|展开翅膀，让光柱从天上落在了你头上', '2洒下的光|从高处洒下光来，烫得你直往后退'], angel: ['4邪去侮之梯|让光柱从天上落下来，把你整个罩住', '2洒下的光|展开翅膀，洒下来的光把你逼退了几步'], nanako: ['2吊绳|美美子拉紧绳子，把你吊到了半空', '2快门|菜菜子按下快门，你的手脚一下子不听使唤'], larue: ['3巨手|伸出巨手把你攥在了掌心'],
  nobara86: ['3簪|让提前埋好的钉子在你脚下一起炸开', '2飞钉|一锤把钉子敲进了你的膝盖'], uiui86: ['3居合|带着刀瞬移到你面前，半秒之内刀已经归了鞘'], panda86: ['2熊掌|慢吞吞地站起来，一巴掌把你拍出老远'], mahoraga: WILD,
};
Object.assign(PAL_MOVE, PAL_MORE); for (const q of SHIKI) if (FMOVE[q.id]) PAL_MOVE[q.id] ??= FMOVE[q.id]; PAL_MOVE.k_well = FMOVE.k_well;
for (const id of jarAll()) { const L = FMOVE[id].filter(x => /^[234]/.test(x)); SK['j_' + id] = { id: 'j_' + id, jar: id, n: jarName(id), tr: '咒灵', tg: '', t: foeGrade(id), job: '你收下来的咒灵，自己会出招，也能点它指定招式。死了肚子里就少一只' }; PAL_MOVE['j_' + id] = L.length ? L : FMOVE[id]; }
const PAL = .38;
// 队友是哪个年份的样子，跟着眼下的时间节点走
function palMoves(c, p) {
  const at = c.st.path[c.st.i], fit = FORM[p.id]?.(at, c), fid = fit && FMOVE[fit] ? fit : Object.keys(FOE).filter(k => FOE[k].who === p.id && FMOVE[k]).sort((a, b) => fpow(FOE[b]) - fpow(FOE[a]))[0], W = worth(p.lv) * PAL * p.p * (SK[p.id] && !p.jar ? .68 : 1);
  let L = p.mix && p.id === 'k_fuse' ? p.mix.flatMap(id => (PAL_MOVE[id] || []).slice(0, 2)) : p.hun ? HUN : PAL_MOVE[p.id] || (FMOVE[fid] || []).filter(x => /^[234]/.test(x) && !FSHIELD.has(x.slice(1).split('|')[0]) && !/^4开/.test(x)); if (!L.length) L = ['2抢攻|抢上去给了你一拳'];
  if (here(c).old) { const o = L.filter(x => !/天花板|楼|水泥|走廊|斩断世界|街/.test(x)); if (o.length) L = o; }
  return L.map((x, i) => { const k = x[0], [n, d] = x.slice(1).split('|'), same = L.filter(y => y[0] === k), rank = same.length > 1 ? 1.1 - .2 * same.indexOf(x) / (same.length - 1) : 1; return { id: 'm' + i, n, d, way: wayOf(n), base: p.id==='k_hare'?1:Math.max(1, Math.round(HEAVY[k] * rank * grain(n) * W * (DEED[n] === '预' ? 1.5 : 1) * (has(p, "k_ox") ? (n==="直撞" ? 1.2 : n==="甩头" ? 1.3 : 1) : 1))), sweep:p.id==='mahoraga'&&n==='横扫', wide: FWIDE.has(n) || WIDE.has(n) || n==='压顶'||n==='带电的翅膀' ? 1 : 0, cd: { 4: 2, 3: 1 }[k] || 0, t: hue(HEAVY[k]), k: KIND_OF[n] || (/刀|斩|居合|斧|解|捌|剑|枪/.test(n) ? 'cut' : BLUNT.test(n) ? 'hit' : 'art') }; });
}

/* ---------- 一场仗的全部数据 ---------- */
// 领域对抗：两个领域撞在一起就转一次盘。咒强和咒效各占一半，每高一级，自己那格和对方那格的比例就多三成。超级结界术当成高出两级多，不封闭空间的领域高出一级多，多灌的咒力也折成级数
const GRIP = 1.3, SUPER = 2.2, SHELL = 1.2, gripOf = (out, eff, sup, open) => Math.max(1, (out + eff) / 2 + (sup ? SUPER : 0) + (open ? SHELL : 0));
const clashOdds = (a, b) => { const r = GRIP ** (a - b), w = r / (1 + r), tie = .8 * w * (1 - w); return { win: w * (1 - tie), tie, lose: (1 - w) * (1 - tie) }; };
// 会超级结界术的对手
const BARRIER = new Set(['sukuna', 'sukuna15', 'sukunaT', 'sukunaO', 'sukunaW', 'kenjaku', 'kenjakuX', 'kenjakuT']);
// 退魔之剑砍在咒灵身上也要转盘：小概率当场秒杀，中概率重创，大概率就是普通一刀
const UNMOVED = '剑身上的正能量对它一点用都没有', EXOR = '退魔之剑', BANE = [{ id: 'slay', n: '秒杀', t: 12, w: 8 }, { id: 'gash', n: '重创', t: 10, w: 27 }, { id: 'plain', n: '普通一刀', t: 4, w: 65 }], GASH = 2.4;
const FIEND = new Set(['mahito', 'jogo', 'hanami', 'dagon', 'kurourushi']), isFiend = id => CURSED.has(id) || FIEND.has(id) || id.startsWith('j_');
// 第六天魔王连佛寺都烧过，正能量压不住他：退魔之剑砍上去不用转盘，反转外放也没有用
const pure = u => isFiend(u.id) && !qk(u).profane;
// 盘还没转的时候按平均的分量估一下。hp 是挨刀那个人剩下的血
const bane = (fate, v, hp) => fate === 'slay' ? hp : Math.max(1, Math.round(v * (fate === 'gash' ? GASH : fate === 'plain' ? 1 : 1.3)));
// 转出来的结果用过一次就作废，没转过就按最可能的那个算
const verdict = (f, odds) => { const v = f.fate; f.fate = ''; return v || Object.keys(odds).reduce((a, b) => odds[b] > odds[a] ? b : a); };
// 行动点只管玩家。速度决定穿插顺序，不复制对方的行动。
const AP_SUMMON = { k_hare: 1, k_dog: 2, k_nue: 2, k_toad: 2, k_well: 2, k_orochi: 3, k_deer: 3, k_elephant: 3, k_ox: 3, k_tiger: 4, k_fuse: 4, mahoraga: 6 };
const AP_MOVE = { 潜影: 1, 影缚: 2, 影中突袭: 2, '满象·喷水': 3, 拍手: 1, 假拍: 1, 解: 1, 捌: 2, 穿血: 3, 开: 5, 斩断世界的斩击: 5, 一起扑上去: 3 };
const AP_RITUAL = ['普通', '结印', '咏唱', '完整仪式'], AP_GAIN = [1, 1.15, 1.3, 1.5];
const apLeft = f => f.ap ?? 6;
const apKey = o => o.dom ? 'domain_' + o.den : o.ar + '_' + (o.n0 || o.n);
function apInfo(K, f, o) {
  if (o.qi) return { cost: o.fee, full: o.fee, charge: false, ready: false, boost: false, rank: '' };
  const n = o.n0 || o.n, name = o.dom ? '领域' : n;
  const learn = ({ 苍: 4, 赫: 5, '虚式·茈': 8, 领域: 6 })[name];
  const times = K.practice?.[apKey(o)] || 0, level = times >= 8 ? 2 : times >= 3 ? 1 : 0;
  let cost = 2;
  if (o.pass || o.recall || o.free || o.quick || o.vow || (o.first && !(f.dash & o.first))) cost = 0;
  else if (o.op && !o.p) cost = opAp(K, f, o);
  else if (o.apFix !== undefined) cost = o.apFix;
  else if (o.wild) cost = 6;
  else if (o.fuseAsk || o.returnIndex !== undefined) cost = 4;
  else if (o.join) cost = AP_SUMMON[o.join] ?? 2;
  else if (learn) cost = learn - level;
  else if (o.rest || o.ar === 'speech') cost = 1;
  else if (AP_MOVE[n]) cost = AP_MOVE[n];
  else if (o.id === 'max' || n.startsWith('极之番')) cost = 4;
  else if (o.gi === 4 || o.fist || o.need) cost = K.zero ? 1 : 2;
  else if (o.tech || o.ar) cost = o.p0 >= 2.5 ? 4 : o.p0 >= 1.5 ? 3 : 2;
  if (o.uzu && K.lines?.spirit?.[2] > 1) cost = Math.max(1, cost - 2);
  if (cost >= 3 && K.tr === 'eyes' && (o.tech || o.ar || o.dom) && !o.join && !o.wild && !o.fuseAsk) cost--;
  if (o.op && tied(f, o)) cost = Math.max(0, cost - 3); else if (tied(f, o) && cost <= 5 && !o.join && !o.fuseAsk) cost = 0;
  if (cost > 1 && linked(f, o)) cost = Math.max(1, cost - atStep(f.st, 'after', knackOf(o).after, 1));
  const full = cost, ready = f.apCharge?.id === o.id && f.apCharge.r === f.r;
  if (ready) cost = Math.max(1, cost - f.apCharge.paid);
  const charge = cost > 6 && cost > apLeft(f);
  const boost = !!(cost && !charge && o.base && !o.flat && (o.tech || o.ar) && !o.dom && !o.quick && !o.join && !o.wild);
  return { cost, full, charge, ready, boost, rank: learn && !o.op ? ['初学','熟练','精通'][level] : '' };
}
// 走到哪一格才放得出这一招，这一轮走不到就是空的。人自己不会动，只给「替我出招」用
function wayIn(f,o){
  if(!o.base||o.dom||o.help||o.heal||pinnedHere(f,f)||submerged(f)||!apLeft(f))return null;
  const p=contactMove(o)?walkPath(f,f,aimAt(f)):spanPath(f,f,aimAt(f),castSpec(f,f,o));
  return p?.length&&p.length<=walkAllowance(f,f)?p:null;
}
// 试算的时候先把人挪过去，返回那一步走路的编号
function stepIn(g,p){
  if(moveFee(g,g))g.ap=apLeft(g)-1;const n=p.length,cell=p[n-1];strideTo(g,g,cell,n);return 'walk_me_'+cell;
}
function apBlock(K, f, o) {
  if (o.qi) return qiBlock(f, o);
  if(submerged(f))return '潜影中';
  if(o.hideInShadow && f.turnActions)return '仅限轮初';
  if(o.hideInShadow && f.shadowRound!=null && f.r-f.shadowRound<=2)return '冷却'+(3-f.r+f.shadowRound)+'轮';
  if(o.elephant && !elephantUp(f))return '满象未在场';
  if (o.walk) return fieldSteps(f).some(t=>t.id===o.id)?'':'无法移动';
  if (o.pass) return '';
  if (o.rest && f.restRound === f.r) return '本轮已架住';
  if(f.chooseRecall)return o.recall?'':'需收回式神';
  if (o.recall && f.recallRound === f.r) return '本轮已收回';
  const a = apInfo(K, f, o);
  // 修脑每次都得先熔断，次数和咒力另有上限，同一轮再熔断可以再修
  if (!a.cost && o.id !== 'fix' && f.apZero?.[o.id] === f.r) return '本轮已用';
  if (a.charge) return apLeft(f) < 6 ? '需6点起蓄' : '';
  return a.cost > apLeft(f) ? '差' + (a.cost - apLeft(f)) + '点' : '';
}
const submerged=f=>f.shadowRound!=null && f.shadowRound===f.r;
const repliesLeft=f=>f.q.filter(t=>t[0]==='f' && f.foes[parseInt(t.slice(1),10)]?.hp>0).length;
const oxFactor=n=>'×'+(1+oxBonus(n)/100);
const oxBonus=steps=>steps===4?300:steps>0?25*2**(steps-1):0;
function oxPush(f,p,target,origin,move){
  const tx=target.cell%6,ty=Math.floor(target.cell/6);
  const dx=Math.sign(tx-origin%6),dy=Math.sign(ty-Math.floor(origin/6));
  const occupied=taken(f,p),trail=[];
  for(let i=1;i<=(move==='甩头'?2:1);i++){
    const x=tx+i*dx,y=ty+i*dy;
    if(x<0||y<0||x>=6||y>=boardRows||occupied.has(x+6*y))break;
    trail.push(x+6*y);
  }
  return trail;
}
function makoraPunch(f,u,q,x){
  if(!q||q.hp<=0)return;
  const [to]=oxPush(f,u,q,u.cell,'重拳');
  if(to!=null){q.cell=to;x.push((q===f?'你':q.nm)+'被击退1格')}
}
function oxLine(f,p,t,start=p.cell){
  const dx=t.cell%6-start%6,dy=Math.floor(t.cell/6)-Math.floor(start/6);
  if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return {wait:true,name:'未对齐直线'};
  if(start===t.cell)return {wait:true,name:'目标占位'};
  const delta=Math.sign(dx)+6*Math.sign(dy),cells=[];
  for(let j=start+delta;j!==t.cell;j+=delta)cells.push(j);
  const blocker=fieldUnits(f).find(a=>a.u!==p&&cells.includes(a.u.cell));
  if(blocker)return {wait:true,name:blocker.name+'挡住了路线'};
  if(cells.some(j=>rockAt(f,j)))return {wait:true,name:'路让东西挡住了'};
  return {cell:cells.at(-1),cells,wait:false,name:'直撞'};
}
function petRoute(f,p,t,m){
  if(!contactMove(m)||cellGap(p.cell,t.cell)<=1)return {};
  if(pinnedHere(f,p))return {off:'被捆住了，过不去'};
  if(p.stay)return {off:'留守中，点「允许跟进」'};
  const allowance=walkAllowance(f,p),fee=moveFee(f,p);
  if(m.n==='直撞'){
    const direct=oxLine(f,p,t);
    if(!direct.wait)return {line:direct.cells};
    // 先找能直冲的起点，优先避开陨石，再选冲程长、绕行少的格子。
    let best,score=-Infinity;
    for(const [cell,n] of strideMap(f,p,allowance)){
      const ray=oxLine(f,p,t,cell);
      if(ray.wait)continue;
      const rank=ray.cells.length*10-n-100*dangerCost(f,ray.cell??cell);
      if(rank>score){score=rank;best={setup:cell,n,fee,line:ray.cells}}
    }
    return best||{off:direct.name};
  }
  const route=walkPath(f,p,t);
  if(!route)return {off:'过去的路被挡住了'};
  if(route.length>allowance)return {off:'差'+(route.length-allowance)+'格，这一轮还能走'+allowance+'步'};
  return {setup:route.at(-1),n:route.length,fee};
}
function petOrders(K,f){
  const choices=[],t=aimAt(f);
  for(const i of packOf(f)){
    const p=f.pals[i],token='p'+i;
    for(const m of K.pal(p)){
      const plan=petRoute(f,p,t,m),{setup,n=0,fee=0,line=[]}=plan;
      const area=friendlyArea(f,p,m,line.at(-1)??setup);
      const off=!f.q.includes(token)?'这一轮出过手了':p.cd[m.id]>0?'冷却还剩'+p.cd[m.id]+'次':plan.off||area.reason||(fee>apLeft(f)?'再走要1点行动点':'');
      const ox=m.n==='直撞',zone=off?[]:[...new Set([setup,...line,...area.cells].filter(x=>x!=null))];
      const projected={...p,run:line.length},notes=[];
      const damage=off||palStop(f,p,m,t)?0:Math.min(topOf(t),petDamage(K,f,projected,m,cloneU(t),notes,false,p.last));
      choices.push({id:'pet_'+i+'_'+m.id,pet:i,move:m.id,n:m.n,d:m.d,off,wide:area.area,zone,span:m.base?area.span:null,on:m.base?'':'pal',from:line.at(-1)??setup??p.cell,hits:off?[]:area.cells,
        range:ox?'直冲'+line.length+'格 · 增伤'+(oxBonus(line.length))+'%':area.label,count:area.hit.length,
        push:!off&&(has(p,'k_ox')&&(ox||m.n==='甩头')||p.id==='mahoraga'&&m.n==='重拳')?oxPush(f,p,t,line.at(-1)??setup??p.cell,m.n).length:null,
        base:m.base,damage,link:notes.join('，'),cd:m.cd||0,near:contactMove(m),step:line.at(-1)??setup,setup,nSteps:n,line,ap:{cost:fee},w:1});
    }
  }
  return choices;
}
function commandPet(K,f,id,log){
  const cmd=petOrders(K,f).find(o=>o.id===id&&!o.off);
  if(!cmd||submerged(f))throw Error('式神无法执行指令');
  const token='p'+cmd.pet;
  f.q.splice(f.q.indexOf(token),1);
  const pet=f.pals[cmd.pet];
  if(cmd.setup!=null){
    strideTo(f,pet,cmd.setup,cmd.nSteps);
    f.ap=apLeft(f)-cmd.ap.cost;
  }
  if(cmd.setup!=null)pet.orderNote=(cmd.n==='直撞'?'对位':'靠近')+cmd.nSteps+'格'+(cmd.ap.cost?'（消耗1行动点）':'')+'，';
  pet.command=cmd.move;
  return apFinish(K,f,log,false,true,[token]);
}
// 主动指挥从本轮队列取一次出手。未指挥的式神留到收尾。
function apFinish(K,f,log,skip,count=true,front=[]){
  if(count)f.turnActions=1;
  if(skip||!apLeft(f)||submerged(f)){
    f.q=f.q.filter(t=>t!=='me');
    f.q.unshift(...front);
  }else{
    if(!f.q.includes('me'))f.q.push('me');
    const lead=f.q.indexOf('me');
    const allies=f.q.slice(0,lead).filter(t=>t==='x'||t[0]==='p'&&!SK[f.pals[+t.slice(1)]?.id]);
    f.q=f.q.filter((t,j)=>j>=lead||!allies.includes(t));
    f.q.splice(f.q.indexOf('me'),1);
    f.q.unshift(...front,...allies,'me');
  }
  return flow(K,f,log);
}
function apSpecial(K, f, o, log, a) {
  let d, recalled;
  if (o.pass) {
    f.apCarry = Math.min(f.apBank === f.r ? f.apBankN || 3 : 1, apLeft(f)); f.ap = 0;
    d = '结束行动，留下' + (f.apCarry > 1 ? CN[f.apCarry].replace('二', '两') : '一') + '点给下一轮';
  } else if (o.recall) {
    if(!f.chooseRecall)f.recallRound = f.r;
    recalled = packOf(f).filter(j => f.pals[j].id === o.recall);
    for (const j of recalled) f.pals[j].off = 1;
    d = '把' + SK[o.recall].n + (SK[o.recall].jar ? '收回了肚子里' : '收回了影子里');
    if(f.chooseRecall){
      const notes=[];settleShadows(K,f,notes);
      if(log)log.push({by:'me',recalled,n:o.n,d,k:'ward',t:6,x:notes,hits:[],s:mark(f)});
      return 0;
    }
  } else {
    f.apCharge = { id: o.id, r: f.r + 1, paid: apLeft(f) };
    f.ap = 0;
    d = '你开始攒力气，下一轮还差' + (a.full - f.apCharge.paid) + '点，一下挨掉四分之一的血就白攒了';
  }
  if (log) log.push({ by:'me', recalled, n:a.charge ? '蓄力·' + o.n : o.n, d, k:'ward', t:6, x:[], hits:[], s:mark(f) });
  return apFinish(K, f, log, o.pass || a.charge,!o.pass);
}

// 战场。位置随战斗快照保存，预演与实战使用同一份距离和寻路规则。
let boardRows=6, battleTiles=Array.from({length:36},(_,i)=>i);
const cellGap = (a,b) => Math.max(Math.abs(a%boardSize-b%boardSize), Math.abs(Math.floor(a/boardSize)-Math.floor(b/boardSize)));
const cellName = i => 'ABCDEF'[i%boardSize]+(1+Math.floor(i/boardSize));
const rangeName = (a,b) => cellGap(a.cell,b.cell)<=1?'近身':cellGap(a.cell,b.cell)===2?'中距':'远距';
function fieldUnits(f) {
  layBoard(f);
  const units = [{u:f,key:'me',name:'你'}];
  f.foes.forEach((u,i)=>{if(u.hp>0&&!u.off) units.push({u,key:'f'+i,name:u.nm,enemy:i})});
  f.pals.forEach((u,i)=>{if(u.hp>0&&!u.off) units.push({u,key:'p'+i,name:u.nm,pal:i})});
  if(f.wild?.hp>0) units.push({u:f.wild,key:'wild',name:'失控'});
  f.kids?.forEach((u,i)=>{if(!u.gone) units.push({u,key:'k'+i,name:u.nm,kid:i})});
  return units;
}
function settleCells(f) {
  const all=fieldUnits(f),used=new Set([...wallCells(f),...battleTiles.filter(i=>rockAt(f,i))]),fresh=[];
  for(const a of all) {
    if(battleTiles.includes(a.u.cell)&&!used.has(a.u.cell)) used.add(a.u.cell);
    else fresh.push(a);
  }
  for(const a of fresh) {
    const goal=a.key==='me'?13:a.enemy!==undefined?[16,10,22,4,28,34][a.enemy]??17:
      a.key==='wild'?14:['k_deer','k_hare'].includes(a.u.id)?12:f.cell;
    a.u.cell=battleTiles.filter(i=>!used.has(i)).sort((i,j)=>cellGap(i,goal)-cellGap(j,goal)||Math.abs(i-goal)-Math.abs(j-goal))[0];
    used.add(a.u.cell);
  }
  return all;
}
// 只读预警。用到安全格的距离区分“还来得及撤”和“这轮已经走不出去”。
const ringed = () => battleTiles.map(i => battleTiles.filter(j => cellGap(i,j)===1));
let neighbors6 = ringed();
// 每张图几行由图定，列数不变。换图的时候重摆一遍
function layBoard(f){const n=f?.rows||6;if(n===boardRows)return;boardRows=n;battleTiles=Array.from({length:n*boardSize},(_,i)=>i);neighbors6=ringed();}
// 格子里的东西：r 挡路，l 挡得住直着打过来的
const rockAt=(f,i)=>!!f.land?.[i]&&!!LAND[f.land[i]].r, lineAt=(f,i)=>!!f.land?.[i]&&!!LAND[f.land[i]].l;
// 站了人的和摆了东西的格子。看不见的对手不算，走上去才撞得着
const taken=(f,skip,mine)=>{const t=new Set(fieldUnits(f).filter(a=>a.u!==skip&&!(mine&&a.u.veil)).map(a=>a.u.cell));if(f.land)for(const i in f.land)if(rockAt(f,+i))t.add(+i);for(const w of f.walls||[])t.add(w.cell);for(const w of tenkaUnits(f))t.add(w.cell);return t;};
const adjacentTiles = i => neighbors6[i].slice();
const manhattan6 = (a,b) => Math.abs(a%boardSize-b%boardSize)+Math.abs(Math.floor(a/boardSize)-Math.floor(b/boardSize));
const bodySteps = body => body>=10?3:body>=6?2:1;
// 黑甲突骑：沿八条射线冲至目标前一格，禁止穿过地形或单位。
function maouLine(f,u,target,from=u.cell){
 const dx=target.cell%boardSize-from%boardSize,dy=Math.floor(target.cell/boardSize)-Math.floor(from/boardSize);
 const n=Math.max(Math.abs(dx),Math.abs(dy)),cells=[];
 if(!n||dx&&dy&&Math.abs(dx)!==Math.abs(dy)||n>1&&(pinnedHere(f,u)||u.stay))return null;
 const busy=busyCells(f,u),step=Math.sign(dx)+boardSize*Math.sign(dy);
 for(let i=1;i<n;i++){const at=from+i*step;if(busy.has(at))return null;cells.push(at)}
 return {n,cells,scale:1+.25*(n-1)};
}
function maouDash(f,u,line,e,x){
 if(!line)return;
 if(e)e.steps=line.n;
 if(line.cells.length){
   u.cell=line.cells.at(-1);tread(f,u,line.cells,x);
 }
 x.push('黑甲突骑 · '+line.n+'格，伤害×'+line.scale.toFixed(2));
}
// 天下布武。只记双方索引和格号，预测战斗与真实战斗各用自己的军阵。
function tenkaLive(f){
 const s=f.tenka;if(!s)return false;
 return !!(f.hp>0&&f.foes[s.i]?.hp>0&&(s.mine?f.dom&&f.den==='maou':f.foes[s.i].dom));
}
function tenkaUnits(f){return tenkaLive(f)?f.tenka.units:[]}
function tenkaNear(c){return adjacentTiles(c).filter(j=>manhattan6(c,j)===1)}
function tenkaStart(f,mine,i,x){
 const owner=mine?f:f.foes[i],target=mine?f.foes[i]:f;
 delete f.tenka;
 if(!target||target.hp<=0)return;
 owner.dom=3;
 const used=busyCells(f),near=tenkaNear(target.cell).filter(c=>!used.has(c));
 const slots=near.slice(0,Math.min(3,Math.max(0,near.length-1)));
 const units=slots.map(cell=>({cell,n:'足轻怨灵'}));
 const back=battleTiles.filter(c=>!used.has(c)&&manhattan6(c,target.cell)>=2)
 .sort((a,b)=>manhattan6(a,target.cell)-manhattan6(b,target.cell)||cellGap(a,owner.cell)-cellGap(b,owner.cell))[0];
 if(back!=null)units.push({cell:back,n:'武家怨灵',lord:true});
 f.tenka={mine,i,units};x.push('天下布武落印，'+slots.length+'名足轻列阵'+(back!=null?'，武家待命':''));
}
function tenkaBreak(f,attacker,x){
 const units=tenkaUnits(f);if(!units.length)return;
 const s=f.tenka;if(attacker!==(s.mine?f.foes[s.i]:f))return;
 const near=units.filter(a=>cellGap(a.cell,attacker.cell)<=1);
 const hit=near.find(a=>a.lord)||near[0];
 if(hit){s.units=units.filter(a=>a!==hit);x.push('出招顺势击散了'+hit.n)}
}
function tenkaCheck(K,f,log,actor){
 const list=tenkaUnits(f);if(!list.length)return;
 const s=f.tenka,unit=f.foes[s.i],target=s.mine?unit:f;
 if(s.round===f.r||actor&&actor!==target)return;
 s.round=f.r;
 const busy=busyCells(f),lord=list.find(a=>a.lord),foot=list.filter(a=>!a.lord);
 for(const a of foot){
   const p=tenkaNear(a.cell).filter(c=>!busy.has(c)&&manhattan6(c,target.cell)<manhattan6(a.cell,target.cell))[0];
   if(p!=null){busy.delete(a.cell);a.cell=p;busy.add(p)}
 }
 if(!lord||foot.filter(a=>manhattan6(a.cell,target.cell)===1).length<2)return;
 const dest=tenkaNear(target.cell).find(c=>!busy.has(c)||c===lord.cell);
 if(dest==null)return;
 lord.cell=dest;
 const hits=[],x=[],pop=[];
 if(s.mine){
   const v=walled(unit)?0:hurtFoe(unit,Math.max(1,Math.round(K.tick*1.25)));
   hits.push({i:s.i,v,stop:!v});retarget(f);
 }else{
   const v=submerged(f)||wallUp(f)?0:hurtMe(f,Math.max(1,Math.round(K.foes[s.i].ftick*1.25*f.guard*soak(K,f,unit))));
   hits.push({me:1,v,stop:!v});rose(f,x);
 }
 if(log)log.push({by:s.mine?'me':'foe',i:s.i,at:s.i,n:'武家追斩',k:'cut',t:10,d:'足轻合围，武家怨灵越阵追斩',hits,x,pop,s:mark(f)});
}

// 贯牛每次沿一条直线移动，遇到单位就停。直撞只计攻击段的距离。
function oxSteps(f,u,limit=boardSize-1){
  const busy=busyCells(f),out=new Map();
  const x=u.cell%boardSize,y=Math.floor(u.cell/boardSize);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    if(!dx&&!dy)continue;
    for(let n=1;n<=limit;n++){
      const a=x+dx*n,b=y+dy*n,j=b*boardSize+a;
      if(a<0||a>=boardSize||b<0||b>=boardRows||busy.has(j))break;
      out.set(j,n);
    }
  }
  return out;
}
function strideCap(f,u){
  if(u.id==='k_ox')return boardSize-1;
  const body=u.bodyTier??FOE[u.id]?.v?.[0]??(SK[u.id]?f.bodyTier:5);
  return bodySteps(body);
}
// 一轮能走几步看体质，一步是身边八格里的一格。走一步少一步，打完再接着走也行
function stepsLeft(f,u){
  const cap=strideCap(f,u);
  if(u.regrow&&RITE.chase)return cap;
  return u.movedRound===f.r?Math.max(0,cap-(u.stepsUsed??cap)):cap;
}
// 八向等距，无穿人。按最短可走路线扣步数，强制位移不走这里。步数走完了还能花1点行动点再走一步，一轮就这一次
function walkAllowance(f,u){
  if(u.id==='k_ox')return boardSize-1;
  return stepsLeft(f,u)||+(u.paidMoveRound!==f.r);
}
// 接下来这一步要花几点行动点
const moveFee=(f,u)=>+(u.id==='k_ox'?u.movedRound===f.r:!stepsLeft(f,u));
function strideMap(f,u,limit,prev){
  const mine=u===f||f.pals.includes(u);
  if(u.id==='k_ox')return oxSteps(f,u,limit);
  const busy=busyCells(f,null,mine),dist=new Map(),queue=[u.cell];
  if(f.qi)for(const j of qiOf(f).deny?.(f,u)||[])busy.add(j);
  for(const from of queue){
    const n=(dist.get(from)||0)+1;
    if(n>limit)break;
    for(const to of adjacentTiles(from)){
      if(busy.has(to)||dist.has(to))continue;
      dist.set(to,n);if(prev)prev.set(to,from);queue.push(to);
    }
  }
  return dist;
}
function strideTo(f,u,cell,n=strideMap(f,u,boardSize*boardRows).get(cell)){
  if(!n)throw Error('不可达的落点');
  if(moveFee(f,u))u.paidMoveRound=f.r;
  u.stepsUsed=(u.movedRound===f.r?u.stepsUsed??strideCap(f,u):0)+n;
  u.movedRound=f.r;u.cell=cell;
}
const canStride = (f,u) => stepsLeft(f,u)>0 && !u.stay && !pinnedHere(f,u);
function dangerCost(f,cell,enemy=false){
  let cost=0;
  for(const m of f.meteors||[]){
    if((m.by==='foe')===enemy || !inStrike(m,cell))continue;
    let escape=boardSize;
    for(const j of battleTiles)if(!inStrike(m,j))escape=Math.min(escape,cellGap(cell,j));
    const turns=m.due-f.r;
    cost+=turns<=0 ? 9 : escape<=turns ? 1.2 : 2.2;
    cost+=escape*.22;
  }
  for(const u of enemy?f.pals:f.foes)if(u.hp>0&&!u.off&&qk(u).volley&&u.cell!==cell&&inLine(u,cell))cost+=enemy?.5:1.1;
  const t=turfAt(f,cell);if(t&&(t.by==='me')===enemy&&t.k!=='light')cost+=enemy ? .12 : .9;
  return cost;
}
function freeNeighbors(f,u){
  if(!canStride(f,u))return [];
  return [...strideMap(f,u,stepsLeft(f,u)).keys()];
}
function summonSlots(f){
  const occupied=busyCells(f);
  return adjacentTiles(f.cell).filter(i=>!occupied.has(i));
}
function summonCount(K,f,o){
  if(o.join==='k_dog'&&!K.hun&&!f.hun)
    return f.pals.filter(p=>p.id===o.join&&p.hp>0&&p.off).length||2;
  return SK[o.join]||o.fuseAsk||o.returnIndex!==undefined||o.wild ? 1 : 0;
}
function deployPet(f,i,cell){
  const pet=f.pals[i];
  pet.cell=cell;pet.autoAct=false;delete pet.command;
  f.q=f.q.filter(s=>s!=='p'+i);
}
function walkPath(f,a,b) {
  if(cellGap(a.cell,b.cell)<=1)return [];
  if(a.id==='k_ox'){
    // 甩头也只能沿一条畅通的线接近，优先最近的贴身格。
    let end,dist=Infinity;
    for(const [cell,n] of oxSteps(f,a))if(cellGap(cell,b.cell)===1&&n<dist){end=cell;dist=n}
    if(end==null)return null;
    return Array.from({length:dist},(_,i)=>a.cell+(i+1)*(end-a.cell)/dist);
  }
  const enemy=f.foes.includes(a),seen=busyCells(f);
  const queue=[[a.cell]];
  // 广度优先；同样步数先选安全的落脚点，再选直线。地图编号跨行不代表格子相邻。
  for(const path of queue){
    const tail=path[path.length-1];
    const grade=j=>dangerCost(f,j,enemy)*12+manhattan6(j,b.cell)*2+manhattan6(j,tail);
    for(const i of adjacentTiles(tail).filter(i=>!seen.has(i)).sort((x,y)=>grade(x)-grade(y))){
      const next=path.concat(i);
      if(cellGap(i,b.cell)===1) return next.slice(1);
      seen.add(i);queue.push(next);
    }
  }
  return null;
}
// 远程保持两到三格，近战借出招的机会接近。没有收益原地不动。
function combatStep(f,u,target,enemy,close,reachOnly=false){
  const free=freeNeighbors(f,u);
  if(!free.length)return;
  const threats=enemy?[...(submerged(f)?[]:[f]),...palsUp(f).map(i=>f.pals[i])]:foesUp(f).map(i=>f.foes[i]);
  const grade=j=>{
    const gap=cellGap(j,target.cell);
    const crowd=threats.filter(t=>cellGap(j,t.cell)===1).length;
    const edge=[0,boardSize-1].includes(j%boardSize)||j<boardSize||j>=boardSize*(boardRows-1);
    return -(close?gap*1.3+manhattan6(j,target.cell)*.08:Math.abs(gap-3)*.32)
      - (close ? .13:.65)*crowd - dangerCost(f,j,enemy)*3 - (edge ? .08:0);
  };
  let pick,score=grade(u.cell)+.12;
  for(const j of free){
    if(reachOnly&&cellGap(j,target.cell)>1)continue;
    const v=grade(j)-.03*manhattan6(j,u.cell);
    if(v>score){score=v;pick=j}
  }
  return pick;
}
function spawnPreference(f,cell,o){
  const goal=aimAt(f),rear=['k_deer','k_elephant','k_nue'].includes(o.join);
  return dangerCost(f,cell)*10 + (rear?Math.abs(cellGap(cell,goal.cell)-3):cellGap(cell,goal.cell)) + .02*manhattan6(cell,goal.cell);
}
// 沿掌力方向飞到边界。落点被占时，沿边寻找最近的空格。
function slapEdge(f,origin){
  const n=boardSize, last=n-1, low=boardRows-1, x=f.cell%n,y=Math.floor(f.cell/n);
  const dx=Math.sign(x-origin%n),dy=Math.sign(y-Math.floor(origin/n));
  const distance=Math.min(dx>0?last-x:dx<0?x:Infinity,dy>0?low-y:dy<0?y:Infinity);
  if(!Number.isFinite(distance)||!distance)return f.cell;
  const tx=x+dx*distance,ty=y+dy*distance;
  const busy=busyCells(f);
  const score=i=>(i%n-tx)**2+(Math.floor(i/n)-ty)**2;
  return battleTiles.filter(i=>!busy.has(i)&&(i<n||i>=n*low||i%n===0||i%n===last))
    .sort((a,b)=>score(a)-score(b))[0]??f.cell;
}
function shiftCell(f,a,b,push,x) {
  if(b.root)return; if(flagOf(f,b)==='山'){x.push(b.nm+'坐在那里，推也推不动');return;}
  const gap=cellGap(a.cell,b.cell),busy=busyCells(f);
  const i=adjacentTiles(b.cell).filter(v=>!busy.has(v)&&cellGap(v,a.cell)===gap+(push?1:-1))
    .sort((v,w)=>manhattan6(v,b.cell)-manhattan6(w,b.cell))[0];
  if(i===undefined)return;
  b.cell=i; b.shovedAt=f.r; x.push((b===f?'你':b.nm)+(push?'被击退':'被拉近')); tread(f,b,[i],x);
}
// 按实际招式判定近身，远投型兵器仍可隔格命中。
const rangedTools=new Set('万里锁 课桌 投枪 飞石 飞钉 投矛'.split(' ').concat(...FAR_BY));
const closeTech=new Set(('捌 贴身 四臂连拳 无为转变 天逆鉾 黑绳 撕咬 追咬 猛扑 撕裂 扑杀 虎爪 直撞 巨口 缠身 鹿角 重拳 过肩摔 咒力灌注 退魔之剑 利爪 蛇尾 雷爪 甩头 '+
  '七比三 灵魂打击 飞膝 摸脸 无声 磨尖的游云 游云 一脚 薙刀 释魂刀 一刀 夺刀 架刀 拎人 刀刃手 黑闪 连续黑闪').split(' ').concat(...NEAR_BY));
const contactMove=o=>o.n==='压切长谷部'?true:SCOPE[o.n0||o.n]&&!o.sweep?!!o.base&&SCOPE[o.n0||o.n][0]==='melee':o.gk&&GEAR_SCOPE[o.gk]&&!o.sweep&&!o.wide?!!o.base&&GEAR_SCOPE[o.gk][0]==='melee':!!o.sweep||!!(o.base&&!o.dom&&!o.wide&&!o.world&&!o.call&&!o.heal&&!o.help&&!rangedTools.has(o.n)&&
  (o.fist||o.need||o.spare||closeTech.has(o.n)||
   (!o.tech&&['hit','dark'].includes(o.k)&&!['amplify','simple','petal','basket','veil','hide','chant','trace','vow','shiki','aid','out'].includes(o.id))));
const pinnedHere=(f,u)=>u.pinUntil>=f.r;
function approachPlan(f,u,t,o) {
  const touch=contactMove(o),sp=touch||!o.base?null:castSpec(f,u,o);
  if(touch?cellGap(u.cell,t.cell)<=1:!sp||inSpan(f,sp,u.cell,t.cell))return null;
  if(u.stay)return {wait:true,name:'留守'};
  if(pinnedHere(f,u))return {wait:true,name:'被束缚'}; if(rooted(f,u))return {wait:true,name:'不动如山'};
  if(o.n==='直撞'&&f.pals.includes(u))return oxLine(f,u,t);
  if(!stepsLeft(f,u))return {wait:true,name:'走不动了'};
  if(o.n==='直撞')return oxLine(f,u,t);
  const path=rooted(f,u)?null:touch?walkPath(f,u,t):spanPath(f,u,t,sp);
  const reach=stepsLeft(f,u);
  return {cell:path?.[Math.min(path.length,reach)-1],wait:!path||path.length>reach,
    name:!path?(pinnedHere(f,u)?'束缚中':rooted(f,u)?'不动如山':'去路受阻'):'接近'};
}
function fieldSteps(f){
  if(!apLeft(f))return [];
  const all=fieldUnits(f),steps=[];
  for(const a of all) {
    if(a.enemy!==undefined||a.kid!==undefined||a.key==='wild')continue;
    if(a.pal!==undefined)steps.push({id:'position_'+a.key+'_'+(a.u.stay?'auto':'stay'),walk:a.key,order:a.u.stay?'auto':'stay',n:a.u.stay?'自动跟进':'原地留守',ap:{cost:0},w:1});
    if(a.pal!==undefined && SK[a.u.id])steps.push({id:'autocast_'+a.key+'_'+(a.u.autoAct?'off':'on'),walk:a.key,order:'cast',n:a.u.autoAct?'关闭自动出招':'开启自动出招',ap:{cost:0},w:1});
    if(pinnedHere(f,a.u))continue;
    const left=walkAllowance(f,a.u),cost=moveFee(f,a.u);
    for(const [cell,n] of strideMap(f,a.u,left)){
      steps.push({id:'walk_'+a.key+'_'+cell,walk:a.key,cell,steps:n,n:(cost?'再移动':'移动')+n+'格',ap:{cost},w:1});
    }
  }
  return steps;
}
function takeStep(K,f,o,log){
  const actor=fieldUnits(f).find(a=>a.key===o.walk);
  if(!actor||!fieldSteps(f).some(s=>s.id===o.id))throw Error('无法移动到这里');
  if(o.order){
    if(o.order==='cast')actor.u.autoAct=!actor.u.autoAct;
    else actor.u.stay=o.order==='stay';
    if(log)log.push({by:'me',id:o.id,n:o.n,d:'指挥'+actor.name+o.n,k:'ward',t:5,x:[],hits:[],s:mark(f)});
    return 0;
  }
  const cost=o.ap.cost,ghost=f.foes.find(u=>u.hp>0&&u.veil&&u.cell===o.cell);
  const from=actor.u.cell,x=[];
  // 走到了藏着人的那一格：撞上去，人站在前一格，他也藏不住了
  if(ghost){const prev=new Map();strideMap(f,actor.u,o.steps,prev);const back=prev.get(o.cell);if(back!==undefined&&back!==actor.u.cell)strideTo(f,actor.u,back,o.steps-1);else{const was=actor.u.movedRound===f.r?actor.u.stepsUsed||0:0;if(cost)actor.u.paidMoveRound=f.r;actor.u.movedRound=f.r;actor.u.stepsUsed=was+o.steps;}qiShow(f,ghost,x,(actor.u===f?'你':actor.name)+'一头撞在什么东西上，那里站着个人');}
  else strideTo(f,actor.u,o.cell,o.steps);
  if(actor.u===f)opFoot(K,f,x);
  if(cost)f.ap=apLeft(f)-cost;
  if(actor.u===f)quirkWalk(K,f,f,from,o.steps,x);else tread(f,actor.u,trail(f,actor.u,from,actor.u.cell),x);if(actor.u===f && f.apCharge){delete f.apCharge;x.push('移动中断了蓄力')}
  if(log)log.push({by:'me',id:o.id,n:cost?'再移动':'移动',d:(actor.u===f?'':'指挥'+actor.name)+'移动了'+o.steps+'格'+(cost?'，花费1行动点':''),k:'ward',t:5,x,hits:[],s:mark(f)});
  if(actor.u===f&&from!==f.cell)tenkaCheck(K,f,log,f);
  if(!cost){f.turnActions=1;return 0}
  return apFinish(K,f,log,false);
}

function kit(c) {
  c.st.fight.bodyTier=c.stats.body; c.st.fight.st={body:c.stats.body,fight:c.stats.fight,out:c.stats.out,cap:c.stats.cap,ctl:c.stats.ctl,eff:c.stats.eff}; if (hasJar(c)) c.st.fight.jar ||= { ...c.jar };
  settleCells(c.st.fight);
  const f = c.st.fight, mine = myMoves(c), lv = rctLv(c), pk = {};
  return { c, mine, lines: noCE(c) ? {} : Object.fromEntries(lineArts(c).map(a => [a, c.lines3?.[a] || [0, 0, 0]])), ctl: c.stats.ctl || 0, jar: hasJar(c) ? { g: c.grade, late: jarLate(c), max: jarMax(c.stats.ctl || 1), sim: !!c.st.sim } : null, film: filmKit(c, ['二十四帧', '冻结一秒'].map(n => mine.find(o => o.ar === 'frame' && !o.film && o.n0 === n))), shadowRate:SWELL(c.stats.out||1)*thrift(c)*(lineLv(c, 'shadow',0)?.7:1), stock: hasArt(c, 'shadow') ? fuseStock(c) : [], practice: c.apPractice || {}, on: { ...Object.fromEntries(fieldSteps(f).map(o=>[o.id,o])), ...Object.fromEntries(mine.map(o => [o.id, o])), ...Object.fromEntries(qiActs(c, f).map(o => [o.id, o])), apEnd: { id:'apEnd', pass:1, n:'结束行动' } }, fire: mine.find(o => o.fire)?.base || 0, boost: c.st.ev?.boost || 1, bane: c.kind.id === 'curse' && c.branch?.id !== 'maou', curse: c.kind.id === 'curse', edge: blessed(c, 'edge') ? 1 : 0, zero: noCE(c), tune: tuneOf(c), cores: coresOf(c), sp: Math.max(value(c, 'rush', 1), c.art && !noCE(c) ? value(c, 'm0', 1) : 0), tr: c.trait?.id, volts: c.trait?.id === 'thunder' ? 1 : 0, bolt: c.trait?.id === 'thunder' ? Math.round(value(c, 'haunt', 5.5) * favorOf(c, 'ce')) : 0, revive: { soulbody: .4, spare: .5 }[c.trait?.id] || 0, ceGen: ({ bound: .3, core: .15 }[c.trait?.id] || 0) + tuneOf(c).ce, hpGen: c.trait?.id === 'fairy' ? .1 : 0, rika: c.trait?.id === 'haunt' ? value(c, 'haunt', 2.4) : 0, favor: favorMap(c), nimble: noCE(c) ? DODGE * frame(c) : 0, fixN: fixOf(lv), rt: lv ? c.rt : '', regen: lv ? regenOf(lv, c.rt) : 0, amber: hasArt(c, 'amber'), last: hasArt(c, 'amber') && !endless(c), blood: bleeds(c), makeCost: Math.round(9 * SWELL(blendOf(c).C) * thrift(c)), pow: c.power, dot: dotOf(c.power),
    hold: holdCost(c), guards: guardsOf(c), punch: value(c, 'rush', 1), ghost: (g => g && { n: g.n, v: gearHit(c, g) * halfOf(g) * favorOf(c, 'body'), thru: g.q.some(q => q === 'tangle' || q === 'seal') })(relicOf(c, 'ghost')), casts: castsFor(c), flash: flashRate(c), domS: c.art || c.branch?.id==='maou' ? gripOf(c.stats.out || 0, c.stats.eff || 0, owns(c, 'barrier'), owns(c, 'open')) : 0, tick: value(c, 'domain', 1) * favorOf(c, 'ce'), art: !!c.art,
    foes: f.foes.map((u, i) => {
      const v = FOE[u.id].v, his = foeMoves(c, u);
      return { his, focus: focusOf(c.stats.eff || 0, v[4]), ease: focusOf(c.stats.ctl || 0, v[2]), domS: his.some(o => o.dom) ? gripOf(v[1], v[4], BARRIER.has(u.id), OPEN.has(moveKey(c, u.id))) : 0, ftick: Math.round(worth(u.F) * fierce(u.id, u.F) * (his.some(o => o.void) ? .5 : .9)), soft: fierce(u.id, u.F) ** (SPARE - 1), flash: BLACK.has(u.id) ? .06 : 0, hold: HOLDER.has(u.id) ? Math.round(HOLD * SWELL(v[1]) * waste(v[2]) * .25 * SIX) : 0, zero: !v[1] && !v[4], fixer: FIXER.has(u.id) ? 4 : 0, fixCost: Math.round(8 * SWELL(v[1]) * waste(v[2]) * (/^gojo/.test(u.id) ? .25 : 1)), healN: u.bare ? 0 : HEALS[u.id] ?? (GREAT.has(u.id) ? 3 : f.big && f.foes.length < 2 ? 2 : 1) };
    }),
    wild: hasArt(c, 'shadow') ? WILD.map((x, i) => { const [n, d] = x.slice(1).split('|'); return { id: 'm' + i, n, d, way: wayOf(n), base: Math.round(HEAVY[x[0]] * grain(n) * worth(clamp(c.power + 1, 14.2, 18)) * 1.4), cd: { 4: 2, 3: 1 }[x[0]], t: hue(HEAVY[x[0]]), sweep:n==='横扫', k: i ? 'hit' : 'cut' }; }) : [],
    hun: c.hun, beast: () => ({ ...makora(c, HP, 1.2), loose: 1 }), pal: p => pk[p.id + (p.mix || '') + (p.hun || '')] ??= isDoll(p) ? dollMoves(c, dollById(c, p.doll)) : palMoves(c, p), fz: mix => fuseCost(c, mix), fuse: mix => lineBeast(c, shikiUp(c, fused(c, mix, HP))), recruit: id => lineBeast(c, SK[id]?.jar ? newCurse(SK[id].jar, HP) : SK[id] ? (q => shikiUp(c, { ...q, p: q.p * favorOf(c, 'ce') }))(id === 'mahoraga' ? makora(c, HP, 1.2) : newShiki(c, SK[id], HP)) : newPal(allies(c).find(a => a.id === id), HP)) };
}
const agile = (g, t) => t ? (g + t) / 2 : g;
// 体术和咒操压过对手，每一轮就能多出一招
const countOf = d => d >= 6 ? [4, 1] : d >= 3.5 ? [3, 1] : d >= 1.5 ? [3, 2] : d > -1.5 ? [2, 2] : d > -3.5 ? [2, 3] : d > -6 ? [1, 3] : [1, 4];
// 最顶上的几个人评级只有超特+1，可是真打起来比数字上难缠：出手更快，每一招也更沉。五条悟有无下限撑着，出手就往回收一点。后面三个是他们没到全盛的样子
const EDGE = { sukuna: 3.4, sukunaT: 3.4, sukunaO: 3.6, gojo: 1.6, dabra: 4.8, yuji86: 4.2, sukunaW: 1.6, gojo06: -1, sukuna15: .4 };
// 血量单独算：五条悟出手往回收，身子骨可不跟着变弱
const TOUGH = { gojo: 1.5, sukuna: 1.6, sukunaT: 1.6, sukunaO: 1.6, yuji86: .6, gojo06: .6, dabra: 4.2 };
const paceOf = (c, v, id) => countOf(agile(c.stats.fight, c.stats.ctl) - agile(v[5], v[2]) - (EDGE[id] || 0) / 2);
// full 写在事件里：和你并肩打的五条悟拿出了全力，血和出手跟他当对手的时候一样，每一轮出两招，也替你分走一半的攻击，伤口自己一直在长
const newPal = (a, H, full = 1) => { const hpM = Math.round(worth(a.lv) * H * .42 * (full > 1 ? full * .72 : 1) * THEIRS); return { id: a.id, nm: WHO[a.id].n, lv: a.lv, p: a.p * full, grand: full > 1 ? 1 : 0, hpM, hp: hpM, last: '', cd: {}, slit: 0, wall: HOLDER.has(a.id) ? 1 : 0 }; };
// 式神有多强看主人有多强
const newShiki = (c, q, H) => { const lv = Math.max(1, c.power + q.lv), hpM = Math.round(worth(lv) * H * q.hp * THEIRS); return { id: q.id, nm: q.n, lv, p: q.p, hpM, hp: hpM, last: '', cd: {}, slit: 0, off: 0, ...(q.mix ? { mix: q.mix } : {}) }; };
// 四条手臂，每一轮多出一招
const ARMS = { sukunaO: 1 };
function newFoe(c, ids, i, H, more) {
  const o = foeOf(c, ids[i]), v = o.v, F = fpow(o) + (EDGE[ids[i]] || 0), m = blend(v[1], v[2], v[3], v[4], v[0], v[5]), k = ids.length, same = x => foeOf(c, x).nm === o.nm, twin = ids.filter(same).length > 1, acts = paceOf(c, v, ids[i])[1];
  const hpM = Math.round(bulk(fpow(o) + (TOUGH[ids[i]] ?? EDGE[ids[i]] ?? 0), v[0], v[1], v[3], m.mid) * H * more * stout(ids[i], fpow(o)) * THEIRS), ceM = tank(v[3]);
  return { chill: 0, zip: 0, seen: 0, id: ids[i], F, nm: o.nm + (twin ? '甲乙丙'[ids.slice(0, i).filter(same).length] : ''), m: (k < 2 ? acts : i ? 1 : Math.min(2, acts)) + (ARMS[ids[i]] || 0), hpM, hp: hpM, ceM, ce: ceM, burn: 0, dom: 0, weak: 1, last: '', cd: {}, heals: 0, fix: 0, soul: 0, volt: 0, crack: 0, searV: 0, searN: 0, numb: 0, slit: 0, wall: HOLDER.has(ids[i]) ? 1 : 0, raw: 0, turn: 0, dazed: 0, learn: ids[i] === 'mahoraga' ? {} : null };
}
// 事件里写好会和你一起上的人，最多两个。排出场顺序的那几场照名单的先后来，其余的挑最能打的
function matesOf(c, e, ids) { const was = c.st.ev; c.st.ev = e; const l = allies(c, ids).filter(a => a.inEv && !HAND[a.id]); c.st.ev = was; if (e.at !== undefined) l.sort((a, b) => e.ally.indexOf(a.id) - e.ally.indexOf(b.id)); return l.slice(0, e.mates || 2); }
// 新宿的宿傩要打两遍。第二个身体和魔虚罗先排在后面，轮到了才上场：off 是 1 还没有上场，2 已经换掉了
const MAKO = { hp: .42, hit: 1, lid: .15 }, AGO = { hp: .5 };
// 魔虚罗自己当对手（调伏、御前比武、模拟器）：血照宿傩一发「开」打得死来定，一招够狠就能一下打死它，不堆血也不锁伤害，强在出手和适应。
// 打不死的那一下，法阵一转就合上一半（mend），出手再重（grow，最多转五格）。它先动手（first），比你高两档（up），多出一招（acts），每出一次手都能先追过来（chase）
const RITE = { hp: .8, mend: .5, grow: .2, up: 2, first: 1, acts: 1, chase: 1 };
const wheelMend = (u, v, x) => { if (!u.regrow || !v || u.hp <= 0) return; const h = Math.min(u.hpM - u.hp, Math.round(v * RITE.mend)); if (h > 0) { u.hp += h; x?.push('伤口合上了' + h + '血'); } };
const wheelRage = u => 1 + (u.regrow ? RITE.grow : u.mako ? .1 : 0) * Math.min(5, u.cog || 0);
function second(c, e, foes, H, more) {
  const u = foes[0]; u.lid = MAKO.lid; const wait = (id, x) => { const q = Object.assign(newFoe(c, [id], 0, H, x), { off: 1, hp: 0, lid: MAKO.lid, pace: paceOf(c, foeOf(c, id).v, id)[0] }); foes.push(q); return q; }, q = wait(e.two || 'sukunaO', more); u.next = 1; if (e.bare) { u.bare = 1; u.thin = .75; return; }
  Object.assign(wait('mahoraga', more * MAKO.hp), { m: 1, thin: MAKO.hit, mako: 1 }); if (e.trio) Object.assign(wait('k_agito', more * AGO.hp), { m: 1, ago: 1 }); u.tn = q.tn = 1; u.ring = { learn: {}, fit: [], cog: 0, turn: 0 };
}
// crew 是跟着一起上的对手，有交情的人在场就直接站到你这边
function newFight(c, id, e, crew = []) {
  const S = c.stats, H = HP, ids = [id, ...crew], v = foeOf(c, id).v, lv = rctLv(c), [n] = paceOf(c, v, id);
  const mates = e.kill === 0 ? [] : matesOf(c, e, ids), D = e.kill === 0 || e.solo ? [] : dollsOut(c), pals = [...mates.map(a => newPal(a, H, e.full)), ...D.map(d => newDoll(c, d, H))], crowd = mates.length + sum(D.map(d => .25 * clamp(worth(dollLv(c, d)) / worth(c.power), .1, 1))), thin = thinOf(ids.map(x => fpow(foeOf(c, x)))), foes = ids.map((_, i) => newFoe(c, ids, i, H, 1)), ease = soften(c), two = id === 'sukunaT'; if (two) second(c, e, foes, H, 1); if (ease) for (const u of foes) if (FOE[u.id].who === 'sukuna') { u.F -= .35 * ease; u.hpM = Math.round(u.hpM * (1 - .06 * ease)); if (!u.off) u.hp = u.hpM; }
  // 剧情里身边有厉害的人分担，对手落到你头上的那一份就轻：头一个数是出手轻多少，后一个数是血剩几成
  if (e.soft) for (const u of e.trio ? foes : [foes[0]]) { u.F -= e.soft[0]; u.hpM = Math.round(u.hpM * e.soft[1]); if (!u.off) u.hp = u.hpM; }
  // 新宿决战：对面一个人扛一屋子人，多出一招，血也厚
  if (e.more) foes[0].m += e.more; if (e.acts) foes[0].m = Math.max(e.acts, foes[0].m); if (e.tough) for (const u of foes) { u.hpM = Math.round(u.hpM * e.tough); if (!u.off) u.hp = u.hpM; }
  if (e.cut) { const u = foes[0]; u.F -= e.tire || 0; u.hp = Math.round(u.hpM * e.cut); u.ce = Math.round(u.ceM * (.35 + .65 * e.cut)); }
  const hpM = Math.round(bulk(c.power, S.body, S.out, S.cap, blendOf(c).mid) * H * MINE * (c.art?.id==="shadow"?.92:1)), ceM = Math.round(tank(S.cap) * (1 + sum(guardsOf(c).filter((g, i, L) => !g.wear || !L.some((x, j) => j < i && x.k === g.k)).map(g => g.ring || 0))));
  // 普通战斗由玩家开场。咒灵被多人围猎时，敌方只抢开局第一招。
  const ambushed = isK(c) && crew.length > 0 && /^(hunt|siege)\d+$/.test(e.id);
  const quickAp = blessed(c, 'first') ? 2 : 0, f = { id, ap: 6 + quickAp, apMax: 6 + quickAp, see: blessed(c, 'see') ? 1 : 0, grit: blessed(c, 'tough') ? 1 : 0, thin: thin * thin, F: foes[0].F + .3 * crew.length, big: !!e.big, kill: e.kill ?? 1, r: 1, n: crew.length ? Math.max(2, n) : n, first: ambushed ? 'foe' : 'me', at: 0, foes, pals, q: [], hpM, hp: Math.round(hpM * (c.st.hurt ? .75 : 1)), ceM, ce: ceM,
    burn: 0, dom: 0, domS: 0, ward: 0, guard: 1, rise: 1, fguard: 1, zone: 0, arm: '', hold: 0, amp: 0, daze: 0, dazed: 0, wild: null, last: '', streak: 0, heals: 0, fix: 0, took: 0, amber: 0, dash: 0, keep: 0, multi: castsFor(c), chain: '', scale: 0, slit: 0, bag: bleeds(c) ? bagOf(c) : 0, make: bleeds(c) && lv ? clamp(Math.floor(lv / 3), 1, 5) : 0, saves: (lv >= 14 ? 2 : lv >= 10 ? 1 : 0) + (relicOf(c, 'ward') ? 1 : 0) + (blessed(c, 'tough') ? 1 : 0), shield: relicOf(c, 'ward')?.n || '', honed: 0, raged: 0, aegis: 0, lift: -1, liftN: 0, risen: 0, used: {}, cd: {}, fav: {}, flash: 0, hist: [], log: [] };
  if (two) { f.two = 1; f.r0 = 0; f.ten = foes[0].tn ? 1 : 0; if (e.trio) f.trio = e.trio; }
  // 单独挑战魔虚罗从中场出发，需引敌至边线才能打满直撞。宿傩战和己方式神沿用各自规则。
  if(id==='mahoraga'&&ids.length===1){
    const boss=foes[0];
    // 以常态两面宿傩「开」的单次基础伤害为准，不计灼烧、增减伤。
    const sukuna=newFoe(c,['sukuna'],0,H,1);
    sukuna.F+=FIRM.f; // 按术师对战的常规入场修正，与 brawl 一致。
    const oven=foeMoves(c,sukuna).find(o=>o.fire);
    const fraction=boss.hp/boss.hpM;
    boss.hpM=Math.round(oven.base*RITE.hp);boss.keen=1;boss.F=Math.max(boss.F,Math.min(18,c.power+RITE.up));boss.m+=RITE.acts;if(RITE.first)f.first='foe';
    boss.hp=Math.max(1,Math.round(boss.hpM*fraction));
    boss.regrow=true;
    boss.cell=15;
  }
  settleCells(f); opBegin(c, f); if (e.qi || isHard(c)) qiLay(c, f, e); f.q = lineup(f); return f;
}

// 身上哪件神兵带着这种本事
const relicOf = (c, a) => (c.gear || []).find(g => g.a === a && !g.bad);
/* ---------- 谁先谁后 ---------- */
const foesUp = f => f.foes.map((_, i) => i).filter(i => f.foes[i].hp > 0), palOk = (f, i) => f.pals[i]?.hp > 0 && !f.pals[i].off, palsUp = f => f.pals.map((_, i) => i).filter(i => palOk(f, i)), aimAt = f => f.foes[f.at];
// 场上的式神和场上的人分开算，各站两个
const packOf = f => palsUp(f).filter(i => SK[f.pals[i].id]), folkOf = f => palsUp(f).filter(i => !SK[f.pals[i].id] && !isDoll(f.pals[i])), dollsUp = f => palsUp(f).filter(i => isDoll(f.pals[i]));
// 一轮的顺序：你出一招，队友跟一招，对手再动手，他们多出来的招摊到你每一招后面。人数不改变对手的出手次数，目标在行动时决定
// 飞掠：自己的招全挪到前面
const rush = q => [...q.filter(s => s === 'me'), ...q.filter(s => s !== 'me')];
const gust = (f, u) => flagOf(f, u) === '风' ? 1 : 0;
function lineup(f) {
  const A = foesUp(f), P = palsUp(f), W = f.wild?.hp > 0, left = A.map(i => Math.max(0, f.foes[i].m + gust(f, f.foes[i]) - f.foes[i].numb)), acts = [], q = [], n = f.daze ? 0 : Math.max(1, f.n + (geared(f) ? 1 : 0) - (f.slow || 0)), pal = P.flatMap(i => f.pals[i].grand || f.pals[i].twice || gust(f, f.pals[i]) ? ['p' + i, 'p' + i] : 'p' + i);
  // 电麻、定住、慢手都只管这一轮，扣完就清掉，不然麻一下就要少一整场的招
  for (const i of A) f.foes[i].numb = 0; f.daze = f.slow = 0;
  for (let g = 0; g < 4; g++) A.forEach((i, j) => { if (left[j]-- > 0) acts.push(i); });
  const L = acts.map(i => 'f' + i);
  if (f.r === 1 && f.first === 'foe' && L.length) q.push(L.shift());
  for (let i = 0; i < n; i++) { const k = n - i; q.push('me', ...pal.splice(0, Math.ceil(pal.length / k)), ...L.splice(0, k > 1 ? Math.max(1, Math.floor(L.length / k)) : L.length)); }
  // 动不了的那一轮，队友和对手照样出招
  if (!n) q.push(...pal, ...L); if (W) q.push('w');
  return f.fly ? rush(q) : q;
}
// 自己这边算上同时施术，对手按自身招数计算。已经打完了就按他站着的时候算
const tempoOf = (K, f) => { const g = cloneF(f), out = !foesUp(f).length; g.foes.forEach(u => { u.numb = 0; if (out && !u.off) u.hp = 1; }); g.daze = 0; return { me: f.n + (geared(f) ? 1 : 0) + K.casts, more: K.casts, foe: lineup(g).filter(s => s[0] === 'f').length }; };
const myLeft = f => f.q.filter(s => s === 'me').length;
// 选中的那个倒下了，就换成剩下的人里血最少的
const retarget = f => { if (aimAt(f).hp > 0) return; const l = foesUp(f); if (l.length) f.at = l.reduce((a, b) => f.foes[b].hp < f.foes[a].hp ? b : a); };
const openBy = f => f.foes.findIndex(u => u.hp > 0 && u.dom > 0);
const canDom = (K, f, i) => { const u = f.foes[i], k = K.foes[i]; return u.hp > 0 && !!k.domS && !u.dom && (!u.burn || k.fixer > u.fix) && k.his.some(o => o.dom && o.cost <= u.ce && !(u.cd[o.id] > 1)); };
// 谁的领域会和你撞上：已经开着的，或者开得出来的人里最硬的那个
const domRival = (K, f) => { const d = openBy(f); return d >= 0 ? d : foesUp(f).filter(i => canDom(K, f, i)).reduce((a, b) => a < 0 || K.foes[b].domS > K.foes[a].domS ? b : a, -1); };

/* ---------- 一步一步打 ---------- */
const cloneU = u => u && ({ ...u, bf: cloneBf(u.bf), mk: { ...u.mk }, cd: { ...u.cd }, learn: u.learn && { ...u.learn }, ring: u.ring && { ...u.ring, learn: { ...u.ring.learn } } }), cloneF = f => ({ ...f, tenka:f.tenka&&{...f.tenka,units:f.tenka.units.map(a=>({...a}))}, ...(f.land ? { land: { ...f.land }, kids: f.kids.map(k => ({ ...k })), qs: JSON.parse(JSON.stringify(f.qs)) } : {}), bf: cloneBf(f.bf), wild: cloneU(f.wild), used: { ...f.used }, mk: { ...f.mk }, cheated: f.cheated && [...f.cheated], op: f.op && { ...f.op }, read: { ...f.read }, cd: { ...f.cd }, q: [...f.q], foes: f.foes.map(cloneU), pals: f.pals.map(cloneU) });
const elementState = q => ({ wetUntil: q.wetUntil, brittleUntil: q.brittleUntil, pinUntil: q.pinUntil });
const mark = f => ({ film: f.film ? 1 : 0, things: f.things, op: f.op,  submerged:submerged(f), cells:{me:f.cell,foes:f.foes.map(u=>u.cell),pals:f.pals.map(u=>u.cell),wild:f.wild?.cell,...(f.kids?.length?{kids:f.kids.map(u=>u.gone?-1:u.cell)}:{})},...(f.land?{land:{...f.land},signs:f.signs,veil:f.foes.map(u=>u.veil||0)}:{}), ...elementState(f), evade: f.evade || 0, counter: f.counter || 0, fly: f.fly || 0, bf: cloneBf(f.bf), mk: { ...f.mk }, q: [...f.q], vow: f.vow, hpM: f.hpM, apLoss: f.apLoss || 0, jack: f.jack || 0, bank: f.bank || 0, hp: f.hp, ce: f.ce, burn: f.burn, dom: f.dom, den: f.den, r: f.r, r0: f.r0 || 0, ten: f.ten, at: f.at, amber: f.amber, guard: f.guard, rise: f.rise, fguard: f.fguard, ward: f.ward, scale: f.scale, bag: f.bag, make: f.make, slit: f.slit, hold: wallUp(f), aegis: f.aegis, broke: f.broke, lift: f.lift, liftN: f.liftN, blue: f.blue && !f.burn ? 1 : 0, amp: f.amp, multi: f.multi, wild: f.wild && { hp: f.wild.hp, fit: wheelOf(f.wild) }, blind: f.blind || 0, turf: f.turf, mines: f.mines, walls: f.walls, tenkaEnemy:tenkaLive(f)&&!f.tenka.mine, tenkaUnits:tenkaUnits(f).map(a=>({...a})), hull: f.hull, riposte: f.riposte, brew: f.brew, foes: f.foes.map(u => ({ ...elementState(u), bf: cloneBf(u.bf), mk: { ...u.mk }, fc: u.fc || 0, qn: u.qn || 0, qd: u.qd || 0, qr: u.qr || 0, qa: u.qa || 0, qz: u.qz || 0, qb: u.qb || 0, vow: u.vow || 0, blind: u.blind || 0, float: u.float || 0, clap: u.clap || 0, off: u.off || 0, wall: walled(u), hp: u.hp, ce: u.ce, burn: u.burn, dom: u.dom, volt: u.volt, chill: u.chill, zip: u.zip, crack: u.crack, sear: u.searN, numb: u.numb, weak: u.weak, slit: u.slit, fit: wheelOf(u) })), pals: f.pals.map(p => ({ ...elementState(p), qn: p.qn || 0, qd: p.qd || 0, qr: p.qr || 0, qb: p.qb || 0, id: p.id, nm: p.nm, hp: p.off ? 0 : p.hp, off: p.off ? 1 : 0, fit: wheelOf(p) })) });
// 苍附在拳头上：空手的拳脚和黑闪重五成，打中了把对手扯得站不稳。术式熔断的时候会散，恢复以后自己裹回来
const BLUE = 1.5, DRAG = .85, blued = (f, o) => !!f.blue && !f.burn && !o.gi && !!(o.fist || o.need || o.k === 'hit' && !o.tech);
// 这一招眼下算哪一类：体招裹上苍就成了混合。天与咒缚按这个给加成
const wayNow = (f, o) => o.way === 'body' && blued(f, o) ? 'mix' : o.way, favored = (K, f, o) => K.favor[wayNow(f, o)] || 0;
// 附魔还在不在，术式熔断的时候会退掉
const lit = (K, f) => K.amber && f.amber > 0 && !f.burn;
// 附在这一招后面的雷有多重
const boltOf = (K, f, o, v) => v && lit(K, f) && !o.help && !o.form ? Math.round(v * BOLT[f.amber]) : 0;
// 落雷会引爆电荷，附了魔的黑闪也会
const blast = (K, f, o) => o.zap || o.need && lit(K, f);
// 这一招打中了留几层电荷
// 雷电咒力攒满五层就落雷：躲不掉，防御和适应都不管用，还麻掉他一招。会幻兽琥珀的人不自动落，电荷留着给那几招用
const skyfall = (K, f, i, x) => { const u = f.foes[i]; if (!K.volts || K.amber || u.volt < VOLT || u.hp <= 0) return 0; u.volt = 0; const d = hurtFoe(u, K.bolt); x.push(`${u.nm}身上的电荷满了，一道雷直直劈下来，掉了${d}血`); return d; };
const chargeOf = (K, f, o) => K.volts && o.base && !o.help && !blast(K, f, o) && !o.all && o.k !== 'holy' && !o.dom ? K.amber ? (o.volt || 1) + 1 : o.volt || 1 : !K.amber || !o.base || o.help || blast(K, f, o) || o.all || o.k === 'holy' || o.dom ? 0 : lit(K, f) ? o.volt || 1 : o.volt || o.fist || o.k === 'hit' || o.k === 'cut' ? 1 : 0;
// 赤鳞跃动开着没有，术式熔断的时候跟着停
const geared = f => f.burn ? 0 : f.scale || 0;
const GEAR_FIST = [1, 1.5, 1.8], GEAR_ART = [1, 1.2, 1.35], gearOf = (f, o) => o.help ? 1 : (o.fist || ['hit', 'cut', 'dark'].includes(o.k) ? GEAR_FIST : GEAR_ART)[geared(f)];
// 打得久了双方都红了眼，从第七轮起每一轮都比上一轮重一成五
// 对手换了一个身体，就从那一轮重新算起
const roundsOf = f => f.r - (f.r0 || 0), heat = f => roundsOf(f) > 6 ? 1.15 ** (roundsOf(f) - 6) : 1;
// 这一招打得到哪几个人，选中的那个排在最前面。开平时只能对准一个人，在自己的领域里才烧得到所有人
// 眼下开着的是不是这个术式的领域
const inDen = (f, id) => f.dom > 0 && f.den === id;
// 以实际施术位置、选中目标和活单位计算覆盖。空格也返回，供棋盘预览。
const castPatterns={
 '火山口':['burst',4,1],'压顶':['burst',2,1],'苍':['burst',4,1],'苍·最大输出':['burst',4,1],
 '大水':['fan',3],'满象·喷水':['fan',3],'喷火':['fan',3],'火刃':['fan',3],
 '穿血':['ray',5],'虚式·茈':['ray',5],'斩断世界的斩击':['ray',5],'解':['ray',4],
 '大祓炮':['ray',5],'直瀑':['ray',4],'电磁波':['ray',5],
 '火砾虫':['seek',4,3],'带电的翅膀':['pulse',2],'超新星':['pulse',2],
 '兔群':['pulse',2],'堆成山':['burst',3,1],'反转的光':['pulse',2],
 '长舌':['single',3],'齐舌':['burst',3,1],'电舌':['single',3],'俯冲':['single',3]
};
function castSpec(f,u,o){
  if(o.n==='黑甲突骑')return ['single',Math.max(boardSize,boardRows)-1];
  if(o.dom||o.relic&&o.once||o.fire&&(u===f?inDen(f,'shrine'):u.dom))return ['global',5];
  if(isMeteor(o))return ['meteor',5,2];
  if(DEED[o.n0||o.n]==='预')return ['late',5,1];
  if(o.sweep)return ['pulse',1];
  // 式神照自己那张表，人和对手照 span.js
  const pet=!!SK[u.id],n=o.n0||o.n,p=pet?null:SCOPE[n]||o.sg&&artScope(o)||!o.wide&&GEAR_SCOPE[o.gk];
  // 天与咒缚把单点的术式撑成了一片
  if(p)return grow(f,u,o.wide&&oneHit(p)?['burst',Math.max(2,p[1]),1]:p);
  if(contactMove(o))return ['melee',1];
  return pet?widen(f,u,castPatterns[n]||(o.wide?['burst',4,1]:['single',5])):grow(f,u,castPatterns[n]||scopeOf(o));
}
const grow=(f,u,p)=>{const S=u===f?f.st:foeStats(u.jar||u.id);return S?spanGrow(S,p):p};
// 范围也跟着六维长：扇形、周身、贯穿看咒强，能追几个人看咒操，三乘三到了超特就是五乘五
function widen(f,u,p){
  const [k,r,b]=p,S=u===f||SK[u.id]?f.st:foeStats(u.jar||u.id);if(!S)return p;
  const o=stepOf(S.out),c=stepOf(S.ctl);
  return k==='fan'?[k,clamp(r-1+o,2,5)]:k==='pulse'?[k,clamp(r-1+o,1,3)]:k==='ray'?[k,clamp(r-1+o,3,5)]:k==='seek'?[k,r,Math.max(2,b-1+c)]:k==='burst'&&o>2?[k,r,2]:p;
}
const spanSay=([kind,...q])=>SPAN_NAME[kind](...q),spanTell=([kind,...q])=>SPAN_TELL[kind](...q);
// 再往上一档，范围变成什么样
function spanNext(f,o){
  const now=spanSay(castSpec(f,f,o)),L=[];
  for(const w of ['out','ctl','fight'])for(let n=stepOf(f.st?.[w]);n<3;n++){const g={...f,st:{...f.st,[w]:STEPS[n]}},t=castSpec(g,g,o);if(spanSay(t)!==now){L.push(WHICH[w]+'到'+TIER[STEPS[n]]+'，变成'+spanSay(t).replace(' · ','，'));break}}
  return L;
}
// 按范围的样子列出格子，不管够不够得着。出招和界面上的范围小图用的是同一份
function spanCells(f,[kind,r,b],origin,center,o={},target=null,units=[]){
  if(kind==='global')return battleTiles;
  if(SPAN_CELLS[kind])return SPAN_CELLS[kind](r,b,origin,center);
  if(kind==='arc')return spanCells(f,['fan',1],origin,center);
  if(kind==='burst'||kind==='meteor'||kind==='late')return battleTiles.filter(j=>cellGap(center,j)<=b);
  if(kind==='pulse')return battleTiles.filter(j=>(!o.sweep||j!==origin)&&cellGap(origin,j)<=r);
  if(kind==='seek')return [center,...units.filter(q=>q!==target&&cellGap(origin,q.cell)<=r).map(q=>q.cell)
    .sort((a,b)=>cellGap(center,a)-cellGap(center,b)||a-b).slice(0,b-1)];
  const gap=cellGap(origin,center);
  if(kind==='fan'||kind==='ray'){
    const x=origin%6,y=Math.floor(origin/6),dx=center%6-x,dy=Math.floor(center/6)-y,cells=[];
    if(kind==='fan')return battleTiles.filter(j=>{
      const a=j%6-x,d=Math.floor(j/6)-y,dot=dx*a+dy*d;
      return dot>0&&cellGap(origin,j)<=r&&Math.abs(dx*d-dy*a)<=dot;
    });
    for(let j=1;j<=r&&gap;j++){
      const a=x+Math.round(j*dx/gap),d=y+Math.round(j*dy/gap);
      if(a<0||d<0||a>=6||d>=boardRows||lineAt(f,a+6*d))break;
      cells.push(a+6*d);
    }
    return cells;
  }
  if(o.n==='直撞'&&gap>1){const d=Math.sign(center%6-origin%6)+6*Math.sign(Math.floor(center/6)-Math.floor(origin/6));return Array.from({length:gap},(_,i)=>origin+(i+1)*d)}
  return [center];
}
function castArea(f,u,o,target,units,origin=u.cell){
  const span=castSpec(f,u,o),[kind,r]=span,center=target.cell,gap=cellGap(origin,center);
  if(o.n==='黑甲突骑'){
    const line=maouLine(f,u,target,origin);
    return {kind,span,label:line?'冲锋'+line.n+'格 · 伤害×'+line.scale.toFixed(2):'八方向直冲',legal:!!line,cells:line?[...line.cells,center]:[],hit:line?[target]:[],area:false,reason:line?'':'须横、竖或斜向对准，路径不可有阻挡或定身'};
  }
  const label=spanSay(span);
  const clear=!f.land||!NEEDS_LINE.has(kind)||sightLine(f,origin,center),legal=(kind==='melee'&&u!==f&&u.id!=='mahoraga'||inSpan(f,span,origin,center))&&clear,near=gap<(kind==='ring'?r:span[3]||0);
  const cells=legal?spanCells(f,span,origin,center,o,target,units):[];
  const hit=units.filter(q=>cells.includes(q.cell));
  return {kind,span,label,legal,cells,hit,area:!['single','melee'].includes(kind),reason:legal?'':!clear?'让东西挡住了':near?'隔得太近':'超出射程 '+(gap-r)+'格'};
}
function friendlyArea(f,u,o,origin=u.cell){
  return castArea(f,u,o,aimAt(f),foesUp(f).map(i=>f.foes[i]),origin);
}
function hostileArea(f,i,o,to,origin=f.foes[i].cell){
  const target=to==='w'?f.wild:f.pals[to]||f;
  const units=[...(submerged(f)?[]:[f]),...palsUp(f).map(j=>f.pals[j]),...(f.wild?.hp>0?[f.wild]:[])];
  return castArea(f,f.foes[i],o,target,units,origin);
}
// 打了哪几格，演的时候把那几格地亮出来，从 from 往外一格一格亮。只点一个人的、打全场的、下一轮才落地的不用
const swathOf=(a,from,to)=>a.area&&a.cells.length&&!['global','meteor','late'].includes(a.kind)?{c:a.cells,o:['burst','cross','row'].includes(a.kind)?to:from}:undefined;
const reachAll = (K,f,o) => castSpec(f,f,o)[0]==='global';
function aims(K,f,o,u=f,origin=u.cell){
  const hit=friendlyArea(f,u,o,origin).hit;
  return [f.at,...foesUp(f).filter(j=>j!==f.at)].filter(j=>hit.includes(f.foes[j]));
}
function power1(K, f, o, u = aimAt(f), k = 1) {
  if(o.den==='maou')return 0;
  if (f.known?.includes(o.id)) k *= .5;
  if (!o.base || stuck(f, o, u)) return 0; if (o.flat) return Math.max(1, Math.round(o.base * adapted(u, wheelKey(u, o, myAffinity(K, f, o)))));
  let v = o.base * (o.n==='黑甲突骑'?maouLine(f,f,u)?.scale||1:1) * elementScale(f, u, myAffinity(K, f, o)) * adapted(u, wheelKey(u, o, myAffinity(K, f, o))) * f.rise * (o.pierce || coreThru(K, f, o, u) ? 1 : f.fguard) * coreHit(K, f, o, u) * heat(f) * gearOf(f, o) * (blued(f, o) ? BLUE : 1) * (1 + favored(K, f, o)) * K.tune.hit * (o.way !== 'ce' ? K.tune.fist : 1) * (u.knows === o.id ? .72 : 1) * (u.intel === 'hit' ? 1.18 : 1) * vowHit(f, o) * (u.vow ? 1.2 : 1) * hitBuff(f) * takeBuff(u) * quirkIn(f, u, f, o, o.base / Math.max(1, K.punch)) * fedBy(f, o, u) * knackHit(K, f, o, u);
  if (K.boost > 1 && f.r === 1) v *= K.boost; if (K.edge && f.hp < f.hpM * .3) v *= 1.3;
  if (blast(K, f, o)) v *= 1 + .2 * u.volt; if (u.crack) v *= 1 + .04 * u.crack;
  if (f.dom && o.tech && !o.dom) v *= 1.25;
  if (f.last === o.id && !o.sky) v *= (.8 + .1 * (o.deft || 0)) ** f.streak; if (o.exo && CURSED.has(u.id)) v *= 1 + o.exo; if (o.lone && foesUp(f).length < 2) v *= 1 + o.lone; v *= 1 + (K.foes[f.foes.indexOf(u)]?.focus || 0);
  if (o.hone) v *= 1 + o.hone * Math.min(10, f.honed || 0);
  for (const g of armed(K, f)) { if (g.slow) v *= 1 - g.slow; if (g.store) v += f.took * g.store; }
  if (o.store) v += f.took * o.store; if (o.dull && CURSED.has(u.id)) v *= DULL;
  return Math.max(1, Math.round(knackFlat(K, f, o, u, v)));
}
const price = (f, o) => f.rika > 0 || o.hold && f.hold ? 0 : Math.round((tied(f, o) ? Math.round(o.cost * TIE) : o.cost) * vowCost(f));
const healOf = (f, o) => o.heal * (o.fall ? WANE ** f.heals : 1) * (o.surge ? 1 + o.surge * (1 - f.hp / f.hpM) : 1) * cureBuff(f);
// 外放治谁：倒下的先拉起来，都站着就治伤得最重的
const aidWho = f => { const down = folkOf(f).length < 2 ? f.pals.findIndex(p => p.hp <= 0 && !SK[p.id] && !isDoll(p)) : -1; if (down >= 0) return down; const l = palsUp(f).filter(i => f.pals[i].hp < f.pals[i].hpM && !isDoll(f.pals[i])); return l.length ? l.reduce((a, b) => f.pals[b].hp / f.pals[b].hpM < f.pals[a].hp / f.pals[a].hpM ? b : a) : -1; };
// 用不了的时候说清楚为什么，眼下根本用不上的不列出来
function block(K, f, o) {
  // 被人带走的东西，这一场里就没有了
  if (f.lost) { if (o.dom && f.lost.dom) return '领域开不出来了'; if (f.lost.heal && (o.heal || o.aid) && !o.base) return '反转术式用不动了'; if (f.ring >= f.r && o.tech) return '土俵上不许用术式'; }
  if(o.elephant && !elephantUp(f))return '-';
  if(o.inv && domRival(K,f)<0)return '-';
  const u = aimAt(f); if (u.veil && o.base && !o.op && !['global', 'pulse'].includes(castSpec(f, f, o)[0])) return '看不见他在哪'; if (o.vow) return vowBlock(K, f, o) || apBlock(K,f,o); if ((o.heal || o.aid) && !o.help && sworn(f, 'heal')) return '立了束缚'; if (o.dom && sworn(f, 'dom')) return '立了束缚';
  if (o.tool !== undefined && (o.bad || f.broke?.includes(o.tool))) return '破损了';
  if (o.id === 'fix') return !f.burn ? '-' : f.fix >= K.fixN ? '脑子修不动了' : price(f, o) > f.ce ? '咒力不够' : apBlock(K, f, o);
  if (o.aid && aidWho(f) < 0) return '-';
  if (o.gulp) { if (!foesUp(f).some(i => CURSED.has(f.foes[i].id))) return '-'; const why = gulpWhy(K, f, u); if (why) return why; }
  if (o.jarOut) { if (!jarCount(jarFree(f))) return '肚子里是空的'; if (jarOn(f).length >= K.jar.max) return `咒操只管得住${CN[K.jar.max].replace('二', '两')}只`; if (o.jar && !jarFree(f)[o.jar]) return '没有了'; if (f.burn) return '术式熔断'; if (!summonSlots(f).length) return '周围无空位'; }
  if (o.uzu && !jarCount(jarFree(f))) return '肚子里是空的'; if (K.jar && o.n0 === '咒灵群' && jarCount(jarFree(f)) < 10) return '要有十只';
  if (o.film) { const why = filmWhy(K, f, o); if (why) return why; } else if (o.ar === 'frame' && K.film && FILM_IN.has(o.n0)) return '-'; if (o.op) { const why = opWhy(K, f, o); if (why) return why; }
  if (o.holy && qk(u).profane) return '正能量对它没用';
  if (o.holy && !CURSED.has(u.id)) return foesUp(f).some(i => CURSED.has(f.foes[i].id)) ? '只对咒灵有用' : '-';
  if (o.join && (f.fused?.includes(o.join) || SK[o.join]?.fuse?.some(m => f.fused?.includes(m)))) return '嵌合掉了';
  if(o.returnIndex!==undefined&&f.burn)return '术式熔断';
  if (o.fuseAsk && f.pals.some(p => p.mix && p.id !== 'k_well' && p.hp > 0 && !p.off)) return '场上有一只了';
  if (o.join && !o.mix && !o.jar) { const L = f.pals.filter(p => p.id === o.join), again = SK[o.join] && inDen(f, 'shadow') || o.join === 'k_well' && !L.some(p => p.hp > 0); if (L.length && !again && !L.some(p => p.hp > 0 && p.off)) return L.some(p => p.hp > 0) ? '-' : SK[o.join] ? '被打散了' : '已经倒下了'; if (!SK[o.join] && folkOf(f).length > 1) return '场上站满了'; if (o.tech && f.burn) return '术式熔断'; }
  if (o.pack && !packOf(f).length) return '-';
  const count=summonCount(K,f,o);
  if(count && summonSlots(f).length<count)return count>1?'周围需两格':'周围无空位';

  const den = inDen(f, 'shadow'); if (o.wild && f.wild && !den) return f.wild.hp > 0 ? '-' : '已经倒下了'; if (o.wild && f.wild?.hp > 0) return '-';
  if (o.hold && f.burn) return '术式熔断';
  if (o.blue && f.blue) return '-';
  if (o.dom && f.dom) return '领域开着'; if (o.gear && f.scale > 1) return '开到头了';
  if (o.lvl > f.amber) return !f.amber && (o.lvl === 1 || K.last) ? '先开幻兽琥珀' : `叠到${HEAVEN_N[o.lvl]}重才能用`;
  if (o.all > u.volt && !f.burn) return `还差${o.all - u.volt}层电荷`; if (o.lift && f.lift === o.tool && f.liftN > 0) return `还能挡${f.liftN}下`; if (o.quick & f.dash) return o.hold ? (f.hold ? '维持中' : '已解除') : '这一轮用过了';
  if (o.tech && f.burn) return '术式熔断'; if (o.fire && u.slit !== 3 && !inDen(f, 'shrine')) return ['先用解和捌', '还差捌', '还差解'][u.slit];
  if (o.blood && K.blood && f.hp <= f.hpM * DROP * purse(K, f, o.blood).life + 1) return '血快流干了';
  if (o.once && f.used[o.id] && !(o.wild && den)) return o.help ? '已经出过手' : '用过了'; if (o.last && f.hp > f.hpM * .4) return '血剩40%才能放';
  if (o.need && f.zone < o.need) return `再打中${o.need - f.zone}下`;
  if (muted(f, o)) return '被沉默了'; if (f.cd[o.src || o.id] > 0) return `再缓${f.cd[o.src || o.id]}招`;
  if (o.id === 'mend' && f.hp >= f.hpM) return '没有受伤';
  // 招招都停在他面前的时候，光挨不着人的招就不用出了
  if(o.base&&!o.help&&!o.heal&&!o.dom&&!o.op){
    const area=friendlyArea(f,f,o);if(!area.legal)return area.reason.replace('超出射程 ','还差');
  }
  if (o.base && !o.dom && !o.op && !(o.guard || o.ward || o.rise || o.heal || o.fill || o.quick) && aims(K, f, o).every(i => stuck(f, o, f.foes[i]))) return '碰不到他';
  return Math.round(price(f, o) * coreCost(K, f, o)) > f.ce ? '咒力不够' : apBlock(K, f, o);
}
// 新宿的宿傩和他的魔虚罗，一下最多掉这么多血。神兵解放能多打掉一倍
const topOf = (u, o) => u.lid ? Math.round(u.hpM * u.lid * (o?.relic ? 2 : 1)) : 1e9, hurtFoe = (u, v, o) => { v = Math.min(u.tough ? Math.max(1, Math.round(v * u.tough)) : v, topOf(u, o)); u.hp = Math.max(0, u.hp - v); return v; }, hurtMe = (f, v) => { if(submerged(f))return 0; if (f.apCharge && v >= f.hpM * .25) { delete f.apCharge; f.apBroken = f.r; } f.took = v; if (v > 0) f.bled = 1; if (v >= f.hp && f.saves > 0) { f.saves--; f.risen = 1; f.hp = Math.round(f.hpM * .2); } else f.hp = Math.max(0, f.hp - v); return v; };
// 倒下又站起来的那一下
const rose = (f, x) => { if (!f.risen) return 0; f.risen = 0; x.push(f.shield ? `${f.shield}自己挡在了你身前，替你接下了要命的这一击` : f.grit ? '你眼前已经黑了，咬着牙没有倒下去' : '你本来已经倒下了，伤口自己合上，又站了起来'); if (f.shield) f.shield = ''; else f.grit = 0; return 1; };

// 先用血袋，没了就靠反转术式拿咒力造血，一场只造得了几次，再往后流的就是自己的命
const DROP = .07;
const purse = (K, f, n) => { const bag = Math.min(f.bag || 0, n), make = Math.min(f.make || 0, n - bag, Math.floor(f.ce / Math.max(1, K.makeCost))); return { bag, make, life: n - bag - make }; };
function bleed(K, f, n, x) {
  if (!K.blood || !n) return; const q = purse(K, f, n); f.bag = (f.bag || 0) - q.bag; f.make = (f.make || 0) - q.make; f.ce -= q.make * K.makeCost;
  if (q.make) x.push('用反转术式补上了流掉的血'); if (q.life) { const d = Math.min(f.hp - 1, Math.round(f.hpM * DROP * q.life)); f.hp -= d; x.push(`血袋用光了，流掉自己${d}血`); }
}
// 术式熔断。撑着无下限的人这一轮别想当场修好
const scorch = (u, n) => { u.burn = Math.max(u.burn, n); if (u.wall) u.raw = 1; };
// 无量空处：什么都看得见，所以什么都做不了。没有咒力的身体不吃这一套。第一次定到下一轮结束，往后只定得住眼下这一轮
function freeze(K, f, l, x) {
  l = l.filter(i => f.foes[i].hp > 0 && !K.foes[i].zero);
  // 新宿的宿傩：法阵挨过一次就适应了，没有法阵也撑得住弥虚葛笼，都只停得住眼下这一轮
  if (f.two) {
    if (!l.length) return; const nm = l.length > 1 ? '他们' : f.foes[l[0]].nm; if (f.ten && f.proof) { x.push(`${nm}已经适应了无量空处，一点都没有停`); return; }
    l.forEach(i => { f.q = f.q.filter((s, j) => !j || !s.startsWith('f' + i)); }); const q = f.ten && f.foes.map(ringOf).find(Boolean); if (q) { f.proof = 1; learnt(q, 'void', '无量空处'); }
    x.push(q ? `${nm}这一轮剩下的招都放不出来，法阵跟着转了一格，往后无量空处定不住${l.length > 1 ? '他们' : '他'}了` : `${nm}撑着弥虚葛笼，只被定住了这一轮`); return;
  }
  const long = l.filter(i => !f.foes[i].dazed), short = l.filter(i => f.foes[i].dazed), nm = l => l.length > 1 ? '他们' : f.foes[l[0]].nm;
  l.forEach(i => { f.q = f.q.filter((s, j) => !j || !s.startsWith('f' + i)); f.foes[i].numb = f.foes[i].dazed ? 0 : 9; f.foes[i].dazed = 1; });
  if (long.length) x.push(`${nm(long)}脑子里被塞满了东西，到下一轮结束都动不了`); if (short.length) x.push(`${nm(short)}又被定住了，这一轮剩下的招全放不出来`);
}
// 嵌合的招是挑完材料才有的：fz:材料+材料
function fzOn(K, id, f) {
  if (f && !K.on[id]) { jarOnK(K, id, f); filmOn(K, id); opOn(K, id, f); }
  if (!id.startsWith('fz:')) return;
  const mix = id.slice(3).split('+');
  if (!K.on.fz || mix.length < 2 || new Set(mix).size !== mix.length || !mix.every(m => K.stock.includes(m))) return;
  K.on[id] = { ...K.on.fz, id, mix, join:'k_fuse', cost:K.fz(mix) };
}
// 陨锁定地面。施放消耗资源，下一轮结束才检查5×5范围内的单位。
const isMeteor=o=>(o.n0||o.n)==='极之番·陨';
const isVent=(u,o)=>u.id==='jogo'&&o.n==='火山口'||DEED[o.n]==='预';
const isLate=o=>isMeteor(o)||!!o.base&&DEED[o.n0||o.n]==='预';
const inStrike=(m,cell)=>cellGap(m.cell,cell)<=(m.vent?1:2);
function queueMeteor(f,o,by,i,cell,log,extra={}) {
  const due=f.r+1;
  f.meteors=[...(f.meteors||[]),{o:{...o},by,i,cell,due,...extra}];
  if(extra.vent){
    if(log)log.push({by,i,id:o.id,n:o.n+'·蓄势',d:o.n==='火山口'?'地面开始冒烟，第'+due+'轮结束时红框内喷发':'先在地上划出一圈红光，第'+due+'轮结束时才落下来，走出去就躲得开',k:'ward',t:o.t,x:[],hits:[],pop:[],s:mark(f)});
    return;
  }
  if(log) log.push({by,i,id:o.id,n:'极之番·陨',d:'盯准了地上画红圈的那一块，第'+due+'轮结束的时候砸下来，周围两格的人都挨打',k:'ward',t:o.t,x:[],hits:[],pop:[],s:mark(f)});
}
function dropMeteors(K,f,log){
  const due=(f.meteors||[]).filter(m=>m.due<=f.r);
  if(!due.length)return;
  f.meteors=f.meteors.filter(m=>m.due>f.r);
  for(const m of due){
    if(f.hp<=0||!foesUp(f).length)break;
    const {cell,by,i,o}=m,enemy=by==='foe';ownRing(f,m,log);if(!foesUp(f).length)break;
    const targets=fieldUnits(f).filter(a=>(a.enemy===undefined)===enemy && inStrike(m,a.u.cell));
    if(!targets.length){
      if(m.vent){
        if(log)log.push(o.n==='火山口'?{by,i,n:'火山口·落空',ventCell:cell,d:'火柱喷了出来，谁都没有烧着',k:'ward',t:8,x:[],hits:[],pop:[],s:mark(f)}:{by,i,id:o.id,n:o.n,d:'砸在了没有人的地方',k:o.k,t:8,x:[],hits:[{me:1,v:0,stop:1,miss:'落空',cell}],pop:[],s:mark(f)});
        continue;
      }
      if(log)log.push({by,i,n:'陨·落空',impact:cell,d:'召来的陨石落空了',k:'ward',t:8,x:[],hits:[],pop:[],s:mark(f)});
      continue;
    }
    const start=log?.length;
    if(enemy)foeAct(K,f,i,undefined,log,m);
    else {
      const area=targets.map(a=>a.enemy);
      if(by==='pal')palAct(K,f,i,log,{...m,area});
      else act(K,f,o.id,log,{...m,area});
    }
    if(log?.[start]&&(!m.vent||o.n==='火山口'))Object.assign(log[start],m.vent?{n:'火山口·喷发',d:'火柱从画着红圈的地上喷了出来',ventCell:cell}:{n:'陨·坠落',d:'巨岩砸在了地上，周围两格的人全被掀飞了',impact:cell});
  }
}
function act(K, f, id, log, fall) {
  fzOn(K, id, f);
  const o = fall?.o || K.on[id], cost = fall ? 0 : Math.round(price(f, o) * coreCost(K, f, o)), x = [], T = fall ? fall.area : isLate(o) || o.op ? [] : o.base ? aims(K, f, o) : [], lucky = !!K.dice && !!K.flash && !!o.base && !o.tech && !o.need && melee(o) && T.some(i => !stuck(f, o, f.foes[i])) && K.dice() < sparkOf(K, f) + (o.spark || 0), V = T.map(i => Math.round(power1(K, fall ? {...f,...fall.cast} : f, o, f.foes[i], T.length) * (lucky ? SPARK : 1))), H = T.map((i, j) => clapped(f, o, i, T) ? { i, v: 0, stop: 1, miss: fartOf(f.foes[i].id).n, clap: 1 } : stuck(f, o, f.foes[i]) ? { i, v: 0, stop: 1 } : { i, v: V[j] }), land = H.some(h => !h.stop), e = log && { by: 'me', id, swath: fall || !T.length ? undefined : swathOf(friendlyArea(f, f, o), f.cell, aimAt(f).cell), ar: o.ar, n0: o.n0, at: f.at, n: lucky ? '黑闪' : o.full || o.n, d: lucky ? `${o.d}，${spotOf(o)}上炸开了黑色的火花` : o.d + (o.dull && T.some(i => CURSED.has(f.foes[i].id)) ? NO_HURT : ''), k: lucky ? 'dark' : o.k, c: o.c || (blued(f, o) ? '#4C7DFF' : ''), t: lucky ? 12 : o.t, cost, x, hits: H, den: o.den, relic: o.relic, spark: lucky || o.need && land ? 1 : 0 };
  const U = T.length ? T : o.help ? foesUp(f) : [f.at], they = l => l.length > 1 ? '他们' : f.foes[l[0]].nm;
  if(!fall){
  const cast=isLate(o)?{last:f.last,streak:f.streak,rise:f.rise,fguard:f.fguard,linkOn:linked(f,o)?1:0}:null; knackNote(f,o);
  if (o.vow) return swear(K, f, o, log, e);
  if (sworn(f, 'one') === 1 && o.base) { f.vow = { ...f.vow, one: 2 }; x.push('束缚兑现了，从下一轮起术式熔断两轮'); }
  if(o.n==='黑甲突骑')maouDash(f,f,maouLine(f,f,aimAt(f)),e,x);
  if(land&&!o.dom)tenkaBreak(f,f,x);
  quirkAsk(f, o, T, x);
  if (tied(f, o)) f.multi--; if (o.tech && !o.quick) f.chain = id;
  f.ce -= cost; if (o.blood) bleed(K, f, o.blood, x);
  if (id === 'fix') { f.burn = 0; f.fix++; if (log) { x.push('术式又能用了'); log.push({ ...e, s: mark(f) }); } return; }
  for (const k in f.cd) if (f.cd[k] && K.paidAP) f.cd[k]--;
  if (o.cd) f.cd[o.src || id] = o.cd; if (o.drawn) f.drawn = null;
  f.streak = f.last === id ? f.streak + 1 : 1; f.last = id; f.used[id] = (f.used[id] || 0) + 1;
  if(cast){
    f.rise=f.fguard=1;
    queueMeteor(f,o,'me',undefined,aimAt(f).cell,log,{cast,vent:!isMeteor(o)});
    if(log)Object.assign(log[log.length-1],{cost,x});
    return;
  }
  }
  if (o.film) return filmAct(K, f, o, log, e);
  if (o.op) return void opAct(K, f, o, log, e);
  if (o.gulp) { const i = f.at, u = f.foes[i], v = u.hp; u.hp = 0; u.ate = 1; jarAdd(f, u.id, x); retarget(f); if (log) log.push({ ...e, gulp: i, d: `抬手把${u.nm}捏成一颗黑球，仰头吞了下去`, hits: [], was: v, s: mark(f) }); return; }
  if(o.hideInShadow){
    f.shadowRound=f.r;f.ap=0;
    if(log)log.push({...e,s:mark(f)});return;
  }
  if (o.returnIndex !== undefined) {
    const i = o.returnIndex;
    f.pals[i].off = 0;deployPet(f,i,K.spawn[0]);
    if (log) log.push({ ...e, join:i, s:mark(f) });
    f.q.unshift('p'+i); return;
  }
  if (o.mix) {
    const q = K.fuse(o.mix); f.fused = [...(f.fused || []), ...o.mix]; for (const p of f.pals) if (o.mix.includes(p.id)) p.off = 2;
    const i = f.pals.push(q) - 1; x.push(`${listOf(o.mix.map(m => SK[m].n))}的影子叠在一起，这一场没法再单独叫它们`);
    deployPet(f,i,K.spawn[0]);if (log) log.push({ ...e, join: i, s: mark(f) }); f.q.unshift('p' + i); return;
  }
  if (o.join) {
    // 场上站满了再叫，就把血少的那只换下来，换下来的还能再叫。有人在场的时候给他们留位置
    const hun = o.join === 'k_dog' && (K.hun || f.hun), dog = o.join === 'k_dog' && !hun, back = f.pals.map((p, i) => i).filter(i => f.pals[i].id === o.join && f.pals[i].hp > 0 && f.pals[i].off);
    let ids = dog ? back : back.slice(0, 1);
    if (ids.length) for (const i of ids) f.pals[i].off = 0;
    else {
      // 同一种式神叫出来好几只的，从第二只起在名字后面编号
      const had = f.pals.filter(p => p.id === o.join && p.hp > 0).map(p => p.no || 1), pair = f.pals.length; let no = 1; while (had.includes(no)) no++;
      // 玉犬一次出来白、黑两只，各有各的血，各咬各的
      ids = (dog ? ['w', 'b'] : ['']).map(d => { const q = K.recruit(o.join); q.no = no; q.q0 = f.r; if (d) { Object.assign(q, { dog: d, pair, nm: d === 'w' ? '玉犬·白' : '玉犬·黑', p: q.p * .55, hpM: Math.round(q.hpM * .6) }); q.hp = q.hpM; } if (hun) { Object.assign(q, { hun: 1, nm: '玉犬·浑', p: q.p * .55 * 2.7, hpM: Math.round(q.hpM * 1.2) }); q.hp = q.hpM; } q.nm += tailOf(q); return f.pals.push(q) - 1; });
    }
    if(SK[o.join])ids.forEach((i,j)=>{deployPet(f,i,K.spawn[j]);if(f.pals[i].jar)f.pals[i].autoAct=true;});
    if (log) log.push({ ...e, join: ids[0], join2: ids[1], s: mark(f) });
    // 叫魔虚罗要花光一整轮的行动点，所以它站起来就自己扑上去打，不用等你发话
    for (const i of ids) if (f.pals[i].twice) f.pals[i].eager = f.r;
    f.q.unshift(...ids.flatMap(i => f.pals[i].twice ? ['p' + i, 'p' + i] : 'p' + i)); return;
  }
  if (o.pack) { if (log) log.push({ ...e, s: mark(f) }); f.q.unshift(...packOf(f).map(i => 'p' + i)); return; }
  if (o.wild) { f.wild = K.beast(); f.wild.cell=K.spawn[0]; f.q.unshift('x'); f.q.push('w'); x.push('它不认你这个主人'); if (log) log.push({ ...e, wild: 1, s: mark(f) });
    if(!wallUp(f)&&!submerged(f)){
      const from=f.cell;
      f.cell=slapEdge(f,f.wild.cell);
      if(log)log.push({by:'wild',n:'反手一掌',d:from===f.cell?'把你按在场边':'一掌把你拍到场边',flung:from,k:'hit',t:12,x:[],pop:[],hits:[],s:mark(f)});
    }
    return;
  }
  if (o.hold) { f.hold = f.keep = f.hold ? 0 : 1; f.dash |= o.quick; if (f.hold) x.push(`每一轮扣${K.hold}咒力，只有领域和专门破术式的招碰得到你`); if (log) log.push({ ...e, s: mark(f) }); return; }
  for (const u of f.foes) u.dodged = 0; for (const h of H) if (h.clap) { const u = f.foes[h.i]; u.clap = 0; u.dodged = 1; x.push(`${u.nm}${FART.uro === fartOf(u.id) ? '把天空扯过来挡了一下' : '拍了一下手，和旁边的石头换了位置'}，你这一招落空了`); }
  if (H.some(h => h.stop && !h.clap)) x.push(`${they(H.filter(h => h.stop && !h.clap).map(h => h.i))}动都没动，你的攻击全停在了半空`);
  if (land && !fall) { f.rise = 1; f.fguard = 1; } if (land && !o.need && (o.fist || o.gi === 4 && melee(o))) f.zone++; if (o.need) f.zone = 0; else if (land && o.gi === 4) f.arm = id;
  if (lucky || o.need && land) { const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * SPARK_HP)), d = Math.min(f.ceM - f.ce, Math.round(f.ceM * SPARK_CE)); f.flash = f.sparked = 1; f.sparkN = (f.sparkN || 0) + 1; f.rise = 1.3; f.hp += h; f.ce += d; if (e && d) (e.pop ||= []).push(['e-me', `咒力+${d}`]); const l = [d && `咒力回了${d}`, h && `血回了${h}`].filter(Boolean); if (l.length) x.push(l.join('，')); }
  if (o.dom) {
    const S = K.domS + o.inv, d = openBy(f), all = m => o.den!=='maou' && H.forEach(h => { h.v = hurtFoe(f.foes[h.i], Math.round((h.v + boltOf(K, f, o, h.v)) * m)); if (o.den === 'shrine') f.foes[h.i].slit = 3; }), none = () => { if (e) e.hits = []; };
    if (d >= 0) {
      const u = f.foes[d], r = verdict(f, clashOdds(S, K.foes[d].domS)); if (e) { e.clash = r; e.vs = d; e.mute = 1; e.d = { win: `你的领域一寸一寸压了过去，${u.nm}的领域从外面碎开，术式当场熔断`, tie: '两个领域同时碎了，两边的术式都熔断了', lose: '你的领域撑了不到两秒就被碾碎，术式当场熔断' }[r]; }
      if (r === 'win') { u.dom = 0; f.ward = 0; scorch(u, 2); f.dom = 2; f.domS = S; f.den = o.den; all(1.2); }
      else if (r === 'tie') { u.dom = 0; f.ward = 0; f.burn = 2; scorch(u, 2); none(); } else { f.burn = 2; none(); }
    } else { f.dom = 2; f.domS = S; f.den = o.den; all(1); }
    if (f.dom) f.opened = 1;
    if (o.den==='maou'){
      if(f.dom)tenkaStart(f,true,f.at,x);
      if(e)e.hits=[];
      if(log)log.push({...e,s:mark(f)});return;
    }
    if (inDen(f, 'shrine')) x.push('领域里的人全被解和捌切过了一遍'); if (inDen(f, 'shadow')) x.push('式神可以重复召唤了');
    // 无量空处：看得见所有东西，所以什么都做不了。没有咒力的身体不吃这一套
    resolveElements(K, f, myAffinity(K, f, o), H, x);
    if (f.dom && o.void) freeze(K, f, H.map(h => h.i).filter(i => !canDom(K, f, i)), x);
    retarget(f); if (log) log.push({ ...e, s: mark(f) }); return;
  }
  knackToss(K, f, o, H, x, e);
  H.forEach(h => { h.v = hurtFoe(f.foes[h.i], h.v, o); });
  if (melee(o)) for (const h of H) if (h.v && bf(f.foes[h.i], 'thorn')) { const d = Math.min(f.hp - 1, f.foes[h.i].bf.thorn.v || 0); if (d > 0) { hurtMe(f, d); x.push(`${f.foes[h.i].nm}身上带着反伤，你也掉了${d}血`); } }
  for (const h of H) if (h.v) quirkHurt(K, f, f.foes[h.i], f, h.v, o, x, e && (e.pop ||= []));
  const live = U.filter(i => f.foes[i].hp > 0 && !f.foes[i].dodged && !stuck(f, o, f.foes[i])), hitOf = i => H.find(h => h.i === i) || {};
  const dull = new Set(live.filter(i => shrugs(f.foes[i], wheelKey(f.foes[i], o, myAffinity(K, f, o))))), firm = live.filter(i => !dull.has(i));
  // 让对手少出一招：这一轮还有就从这一轮扣，没有就扣下一轮的
  const stun = (i, t) => { if (dull.has(i)) return; let k = -1; f.q.forEach((s, j) => { if (j && s.startsWith('f' + i)) k = j; }); if (k > 0) f.q.splice(k, 1); else f.foes[i].numb = 1; x.push(`${f.foes[i].nm}${t}，少出一招`); hitOf(i).numb = 1; };
  if(o.pull || o.n0==='苍' || o.n0==='赫') {
    for(const i of firm) shiftCell(f,f,f.foes[i],o.n0==='赫',x);
  }
  deedMine(K, f, o, H.filter(h => live.includes(h.i)), x); knackDone(K, f, o, H, x, e);
  if (o.pull) {
    // 每个目标每轮最多一次，将紧接着的敌方行动推到术师下一次行动之后。
    const next = f.q.indexOf('me', 1);
    if (next > 1 && apLeft(f)) {
      const held = [], rest = [];
      for (const turn of f.q.slice(1, next)) {
        const i = turn.startsWith('f') ? parseInt(turn.slice(1),10) : -1;
        if (firm.includes(i) && f.foes[i].pulledAt !== f.r) {
          held.push(turn); f.foes[i].pulledAt = f.r;
          x.push(f.foes[i].nm + '失去平衡，下一招延后');
        } else rest.push(turn);
      }
      f.q.splice(1, next, ...rest, 'me', ...held);
    }
    if (!x.some(t=>t.includes('下一招延后'))) x.push('本次没有可延后的行动');
  }
  if (K.cores.length) coreAfter(K, f, o, H.filter(h => !h.stop).map(h => h.i).filter(i => f.foes[i].hp > 0), i => H.find(h => h.i === i)?.v || 0, x, stun);
  for (const h of H) { const u = f.foes[h.i]; const q = ringOf(u); if (q && h.v && u.hp > 0) { const a = myAffinity(K, f, o), kd = wheelKind(u, o, a); learnt(q, wheelKey(u, o, a), kd || o.n); x.push(kd ? `法阵转了一格，${kd}往后都没那么疼了` : '法阵转了一格，这一招再用就没那么疼了'); wheelMend(u, h.v, x); } }
  if (id === 'amplify') { f.amp = 2; if (f.foes.some(u => u.wall && u.hp > 0)) x.push('展延还裹在身上，到下一轮结束，拳脚都碰得到他'); }
  if (o.lift) { f.lift = o.tool; f.liftN = o.lift; x.push(`往后${CN[o.lift]}下都轻${breakOf(o.cut)}`); }
  if (o.aegis) { f.aegis = o.aegis; x.push('到下一轮结束为止，打在你身上的招只剩20%的力气'); }
  if (o.blue) { f.blue = 1; x.push('往后空手的拳脚和黑闪都重50%，打中了还会把对手扯得站不稳'); }
  if (o.quick) f.dash |= o.quick; if (o.first && o.tool !== undefined) f.dash |= o.first;
  if (o.gear) { f.scale++; if (f.scale === 1) { f.ap = apLeft(f) + 1; f.apMax = (f.apMax || 6) + 1; } if (e) e.gear = f.scale; x.push(f.scale === 1 ? '拳脚重了一半，往后每一轮多1点行动点' : '看清了对手的每一个动作，往后挨打少30%'); }
  // 附魔：咒灵每多开一次就往上叠一重，一辈子只能开一次的人一步到顶
  if (o.form) {
    const was = f.amber, u = aimAt(f); f.amber = Math.min(3, f.amber + o.form); const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * o.mold)); f.hp += h; if (e) { e.n = `幻兽琥珀·${HEAVEN_N[f.amber]}重`; if (h) e.h = h; }
    if (was === 3) u.volt = Math.min(VOLT, u.volt + 2);
    const got = BEAST.filter(b => b[3].lvl > was && b[3].lvl <= f.amber).map(b => b[0]);
    x.push(...(was === 3 ? ['电荷又多了两层'] : o.life ? ['往后每一招都附着最重的雷', '谁碰你谁被电', '五招雷法全都能用了'] : [['', '往后每一招都附着雷，打中还会留下电荷', '附着的雷更重了，谁碰你谁也被电', '附着的雷又重了一截'][f.amber], got.join('、') + '能用了']));
    if (e) e.form = f.amber;
  }
  if (blast(K, f, o)) for (const i of T) { const u = f.foes[i]; if (u.volt) { x.push(`${T.length > 1 ? u.nm + '身上的' : ''}${u.volt}层电荷一起炸开了`); hitOf(i).boom = u.volt; u.volt = 0; } } if (o.all) T.forEach(i => f.foes[i].volt = 0);
  const add = o.form ? 0 : chargeOf(K, f, o);
  if (add) for (const i of live) { const u = f.foes[i], was = u.volt; u.volt = Math.min(VOLT, was + add); hitOf(i).zap = 1; if (lit(K, f) && was < VOLT && u.volt === VOLT) stun(i, '被电麻了'); const d = skyfall(K, f, i, x); if (d) { hitOf(i).chase = (hitOf(i).chase || 0) + d; if (u.hp > 0) stun(i, '被电麻了'); } }
  if (o.daze) for (const i of live) stun(i, '被劈得动弹不得');
  if (T.length) { let sum = 0; for (const i of live) { let d = boltOf(K, f, o, hitOf(i).v); if (d) { d = hurtFoe(f.foes[i], d); hitOf(i).chase = (hitOf(i).chase || 0) + d; sum += d; } } if (sum) x.push(`附着的雷又劈掉${sum}血`); }
  // 解和捌都落在同一个人身上，就算调理好了
  if (o.slit) { const ok = live.filter(i => { const u = f.foes[i], was = u.slit; u.slit |= o.slit; return u.slit === 3 && was !== 3; }); if (ok.length && K.fire) x.push(`${they(ok)}已经调理好了，可以咏唱开了`); }
  if (o.fire) T.forEach(i => f.foes[i].slit = 0);
  if (live.length) {
    if (o.sear) { for (const i of live) { const u = f.foes[i]; u.searV = Math.round(K.dot * 1.7 * Math.max(1, o.sear / .12)); u.searN = 2; } x.push(o.fire ? '火还在往下烧' : '身上还在往下烧'); }
    if (o.crack) { for (const i of live) if (f.foes[i].crack < 3) f.foes[i].crack++; x.push('往后每一招都会更疼'); }
    if (o.fry) { let sum = 0; for (const i of live) { const u = f.foes[i], d = Math.min(u.ce, Math.round(u.ceM * o.fry)); u.ce -= d; sum += d; } if (sum) x.push(`烧掉了${they(live)}${sum}咒力`); }
    if (o.bindShadow) firm.forEach(i => pinShadow(f, f.foes[i], x));
    if (o.weak && firm.length) { firm.forEach(i => f.foes[i].weak = Math.min(f.foes[i].weak, o.weak)); x.push(o.weak > .5 ? `${they(firm)}下一招轻${Math.round((1 - o.weak) * 100)}%` : `${they(firm)}下一招只剩一半力气`); }
    if (T.length && blued(f, o) && firm.length) { firm.forEach(i => f.foes[i].weak = Math.min(f.foes[i].weak, DRAG)); x.push(`${they(firm)}被苍扯得站不稳，下一招轻${Math.round((1 - DRAG) * 100)}%`); }
    // 元素：霜结满了冻住，电荷攒满了落雷
    if (o.frost) { const l = live.filter(i => { const u = f.foes[i]; u.chill = (u.chill || 0) + 1; return u.hp > 0 && u.chill >= CHILL; }); l.forEach(i => { const u = f.foes[i]; u.chill = 0; u.weak = Math.min(u.weak, 1 - o.frost); stun(i, '身上的霜结满了，被冻在原地'); }); }
    if (o.static) { let sum = 0; for (const i of live) { const u = f.foes[i]; u.zip = (u.zip || 0) + 1; if (u.zip < CHILL || u.hp <= 0) continue; u.zip = 0; const d = hurtFoe(u, Math.round(hitOf(i).v * o.static)); hitOf(i).chase = (hitOf(i).chase || 0) + d; sum += d; } if (sum) x.push(`电荷攒满了，一道雷劈下来又掉${sum}血`); }
    // 神兵：砍塌领域、越打越利、收人性命
    if (o.rend) { const l = live.filter(i => f.foes[i].dom > 0); l.forEach(i => { f.foes[i].dom = 0; scorch(f.foes[i], o.rend); }); if (l.length) { f.ward = 0; x.push(`${they(l)}的领域被从外面劈开，当场塌了下来，术式熔断`); } }
    if (o.hone) { f.honed = Math.min(10, (f.honed || 0) + 1); }
    // 咒具上带的雷和囚封
    if (o.jolt) { let sum = 0; for (const i of live) { const u = f.foes[i], d = hurtFoe(u, Math.round(hitOf(i).v * o.jolt)); if (d) { hitOf(i).chase = d; sum += d; } if (!u.shocked && u.hp > 0) { u.shocked = 1; stun(i, '被电麻了'); } } if (sum) x.push(`跟着落下来的雷又劈掉${sum}血`); }
    if (o.echo) { let sum = 0; for (const i of live) { const u = f.foes[i], d = u.hp > 0 ? hurtFoe(u, Math.round(hitOf(i).v * o.echo)) : 0; if (d) { hitOf(i).chase = (hitOf(i).chase || 0) + d; sum += d; } } if (sum) x.push(`握柄自己动了一下，又补掉${sum}血`); }
    if (o.jail) { const l = firm.filter(i => !f.foes[i].jailed && f.foes[i].hp > 0); l.forEach(i => { f.foes[i].jailed = 1; f.q = f.q.filter((s, j) => !j || !s.startsWith('f' + i)); hitOf(i).numb = 1; }); if (l.length) x.push(`${they(l)}被关在里面，这一轮剩下的招全放不出来`); }
    if (o.seal && firm.length && (!o.every || (f.sealed = (f.sealed || 0) + 1) % o.every === 0)) { firm.forEach(i => scorch(f.foes[i], o.seal)); x.push(`${they(firm)}的术式被封住了`); }
    if (o.soul) { const l = live.filter(i => !f.foes[i].soul); l.forEach(i => f.foes[i].soul = 1); const h = l.filter(i => K.foes[i].his.some(q => q.heal)); if (h.length) x.push(`${they(h)}往后回血只剩一半`); }
    if (o.drain) { let sum = 0; for (const i of live) { const u = f.foes[i], d = Math.min(u.ce, Math.round(f.ceM * o.drain)); u.ce -= d; sum += d; } f.ce = Math.min(f.ceM, f.ce + sum); if (sum) x.push(`吸走了${sum}咒力`); }
  }
  myBuff(K, f, o, live, x, l => e && (e.pop ||= []).push(l));
  if (live.length && (o.fist || o.need)) for (const a in OPFIST) if (K.lines[a]) OPFIST[a](K, f, o, H.filter(h => h.v && live.includes(h.i)), x, e);
  if (o.reap) { const l = live.filter(i => f.foes[i].hp > 0 && f.foes[i].hp < f.foes[i].hpM * o.reap); l.forEach(i => { f.foes[i].hp = 0; }); if (l.length) x.push(`${they(l)}已经站不稳了，被这一下直接送上了路`); }
  if (o.frail && K.dice && K.dice() < o.frail) { f.broke = [...(f.broke || []), o.tool]; x.push(`${o.glove || o.arm || o.n}裂开了，修好之前用不了`); if (e) (e.pop ||= []).push(['e-me', '咒具破损']); }
  if (o.heal) { const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * healOf(f, o))); f.hp += h; { const t = cleanse(f); if (t) x.push(`${t}也一起治好了`); } if (o.fall) f.heals++; if (e) e.h = h; if (o.first) f.dash |= o.first; if (o.shake && f.fguard < 1) { f.fguard = 1; x.push('身上的削弱也一起甩掉了'); } if (o.spill && h) { const u = aimAt(f), d = walled(u) && !f.dom ? 0 : hurtFoe(u, Math.round(h * (CURSED.has(u.id) && !K.curse ? .5 : .3))); if (d) x.push(`溢出来的力量烧掉${u.nm}${d}血`); if (e) e.spill = d; } }
  if (o.help && o.heal) for (const i of palsUp(f)) { const p = f.pals[i]; if (isDoll(p)) continue; p.hp = Math.min(p.hpM, p.hp + Math.round(p.hpM * o.heal)); }
  if (o.aid) { const i = aidWho(f), p = f.pals[i], down = p.hp <= 0, h = Math.min(p.hpM - Math.max(0, p.hp), Math.round(p.hpM * o.aid * (down ? .7 : 1))); p.hp = Math.max(0, p.hp) + h; if (e) { e.aid = i; e.d = `把正能量送进了${p.nm}身体里`; } x.push(down ? `${p.nm}又站了起来` : `${p.nm}回了${h}血`); }
  if (o.guard) { f.guard = Math.min(f.guard, o.guard); if (!o.rest) x.push(o.guard === .5 ? '你下一次挨打只吃一半' : `你下一次挨打轻${Math.round((1 - o.guard) * 100)}%`); }
  if (o.rise) { f.rise = o.rise; x.push('你下一招会更重'); }
  if (o.evade) { f.evade = 1; x.push('下一下打过来你会直接让开'); } if (o.fly) { f.fly = 2; f.q = rush(f.q); x.push('你剩下的招全排到了最前面，下一轮也是你先出完'); }
  if (o.counter) { f.counter = 1; x.push(`这一轮谁打中你，谁就掉${K.punch}血`); }
  if (o.king) { f.king = o.king; x.push('接下来三轮能用宿傩的斩击'); }
  if (o.rika) { f.rika = o.rika; x.push('三轮之内出招不花咒力，每一轮结束它替你打一下'); }
  if (o.ward && K.foes.some((k, i) => k.domS && f.foes[i].hp > 0)) { f.ward = 2; x.push('领域的必中落不到你身上'); }
  if (o.fill) { f.ce = f.ceM; x.push('咒力一下子回满了'); }
  if (o.rest && f.ceM) { const d = Math.min(f.ceM - f.ce, Math.round(f.ceM * o.rest)); f.ce += d; x.push(`咒力回了${d}，下一次挨打只吃一半`); } else if (o.rest) x.push('下一次挨打只吃一半');
  resolveElements(K, f, myAffinity(K, f, o), H, x);
  if (o.uzu) { const E = o.eat || jarFree(f); if (e) e.ate = jarCount(E); jarSpend(K, f, E, x); } else if (o.ar === 'spirit') for (const h of H) jarCatch(K, f, h.i, x);
  retarget(f); if (log) log.push({ ...e, s: mark(f) });
}
// 队友自己会打，单体的招跟着你打同一个人
const inPack = (f, id) => f.pals.some(p => p.id === id && p.hp > 0 && !p.off);
// 让对手少出一招：这一轮还有就从这一轮扣，没有就扣下一轮的
const jam = (f, i) => { let k = -1; f.q.forEach((s, j) => { if (s.startsWith('f' + i)) k = j; }); if (k >= 0) f.q.splice(k, 1); else f.foes[i].numb = Math.max(1, f.foes[i].numb); };
// 式神各有各的特性，打在这个人身上再重多少
const zeal = (p, o, u) => p.trait === 'core' ? 1 + Math.min(.4, .08 * (p.turns || 0)) : has(p, 'k_tiger') ? 1 + .6 * (1 - u.hp / u.hpM) : p.id === 'k_agito' ? 1 + .4 * (1 - u.hp / u.hpM) : has(p, 'k_ox') && o.n === '直撞' ? 1 + oxBonus(p.run)/100 : p.id === 'mahoraga' ? (1 + .1 * p.spin) : 1;
// 留守、手动选招优先；自动出招会避开冷却和打不到的近战。
function palPick(K,f,p){
  const moves=K.pal(p),given=p.command&&moves.find(m=>m.id===p.command);
  if(given)return given;
  const t=aimAt(f);
  let best,score=-1;
  for(const o of moves){
    if(p.cd[o.id]>0)continue;
    const step=approachPlan(f,p,t,o);
    if(step?.wait&&step.cell==null)continue;
    const zone=friendlyArea(f,p,o,step?.cell);
    if(!zone.legal&&!step?.wait)continue;
    const scale=Math.max(0,...zone.hit.map(t=>adapted(t,petKey(p,o))));
    if(!scale&&!step?.wait&&!has(p,'k_deer')&&!has(p,'k_toad'))continue;
    const v=scale*o.base*(o.id===p.last&&p.core!=='memory' ? .8:1)*(1+.4*(Math.max(1,zone.hit.length)-1))
      *elementScale(f,t,affinity(o,p))*zeal(p,o,t)*(step?.wait ? .08:1)*(palStop(f,p,o,t) ? .1:1);
    if(v>score){score=v;best=o}
  }
  return best||enemyWait;
}
function palStride(f,p,t,o){
  const step=approachPlan(f,p,t,o);
  if(!step?.wait&&!friendlyArea(f,p,o,step?.cell).legal)return {wait:true,name:'超出射程'};
  if(p.command||p.stay||o.n==='直撞')return step;
  const cell=combatStep(f,p,t,false,contactMove(o));
  if(cell!=null&&!contactMove(o)&&!friendlyArea(f,p,o,cell).legal)return step;
  if(cell!=null&&dangerCost(f,step?.cell??p.cell)>=9&&dangerCost(f,cell)<9)
    return {cell,wait:contactMove(o)&&cellGap(cell,t.cell)>1,name:'避开陨石'};
  if(!contactMove(o)&&cell!=null)return {cell};
  return step;
}
const palStop = (f, p, o, u) => walled(u) && !(PIERCE.has(o.n) || p.learn && p.turn > 1);
// 招式优先于施术者。状态存在受击者身上，所有阵营都用同一套相克规则。
const affinityMoves = {
  水: new Set('满象·喷水 大水 满象 海水 水幕 翻海 冲水 拖下水 荡蕴平线'.split(' ')),
  雷: new Set('鵺 颚吐 电舌 神武解 落雷 带电的棍 带电的拳头 满地惊雷 雷爪 带电的翅膀'.split(' ')),
  冰: new Set('霜凪 直瀑 冰刃'.split(' ')), 火: FIRE
};
function affinity(o, p, charged) {
  if (o.element) return o.element;
  for (const a in affinityMoves) if (affinityMoves[a].has(o.n)) return a;
  if (o.sear || o.fire || o.ar === 'volcano') return '火';
  if (o.ar === 'ice' || o.frost) return '冰';
  if (o.ar === 'amber' || o.zap || o.jolt || o.static || p?.id === 'kashimo' || p?.id === 'k_agito' || (p && has(p, 'k_nue'))) return '雷';
  if (p && has(p, 'k_elephant')) return '水';
  if (charged) return '雷';
  return o.k === 'cut' || o.k === 'hit' || o.way === 'body' ? '物理' : '咒力';
}
const myAffinity = (K, f, o) => affinity(o, null, K.volts || lit(K, f));
const elementTips = {
  水: '打中的人湿透到下一轮结束，雷打上去重40%，队友也能接着打',
  雷: '打在湿透的人身上重40%，还顺着水传给另外两个湿透的人，每人挨30%',
  冰: '打在湿透的人身上会把他冻脆，下一次拳脚或者兵器打上去重30%',
  火: '打在湿透的人身上轻25%，水也烧干了',
  物理: '他身上的冰还脆着，这一下重30%'
};
function elementScale(f, q, a) {
  if (q.wetUntil >= f.r && a === '雷') return 1.4;
  if (q.wetUntil >= f.r && a === '火') return .75;
  if (q.brittleUntil >= f.r && a === '物理') return 1.3;
  return 1;
}
function elementBadges(v, q, tiny = false) {
  const tags = [];
  for (const [key, name, color] of [['wetUntil','浸湿','#5CEBFF'], ['brittleUntil','脆化','#B1D5FF'], ['pinUntil','束缚','#FFBD73']])
    if (q[key] >= v.r && q.hp > 0) tags.push([(tiny ? name[0] : name) + (q[key] - v.r + 1) + (tiny ? '' : '轮'), color]);
  return tags;
}
// 先结算直接命中。每招只发起一条电链，跳伤不再触发招式、控制或额外行动。
function resolveElements(K, f, a, hits, x, incoming = false) {
  const unit = h => incoming ? (h.me ? f : h.w ? f.wild : f.pals[h.p]) : f.foes[h.i];
  let source = 0, lead;
  for (const h of hits) {
    if (h.stop || !(h.v > 0)) continue;
    const q = unit(h), name = q === f ? '你' : q.nm;
    if (a === '水' && q.hp > 0) { q.wetUntil = f.r + 1; x.push(name + '浑身湿透了'); }
    if (q.wetUntil >= f.r && ['雷','火','冰'].includes(a)) {
      delete q.wetUntil;
      if (a === '雷') { if (h.v > source) { source = h.v; lead = h; } h.conduct = 1; x.push(name + '浑身是水，这一下雷重了40%'); }
      if (a === '火') x.push(name + '身上的水烧干了，火轻了25%');
      if (a === '冰' && q.hp > 0) { q.brittleUntil = f.r + 1; x.push(name + '被冻脆了'); }
    }
    if (a === '物理' && q.brittleUntil >= f.r) { delete q.brittleUntil; x.push(name + '身上的冰碎了，这一下重了30%'); }
  }
  if (!source) return;
  const direct = new Set(hits.map(unit)), pool = incoming ? [{me:1}, ...palsUp(f).map(p => ({p}))] : foesUp(f).map(i => ({i}));
  let jumps = 0;
  for (const h of pool) {
    const q = unit(h);
    if (direct.has(q) || q.hp <= 0 || q.off || !(q.wetUntil >= f.r) || (incoming ? (h.me ? wallUp(f) : q.wall) : walled(q))) continue;
    const d = Math.max(1, Math.round(source * .3));
    delete q.wetUntil;
    if (!incoming) h.v = hurtFoe(q, d);
    else if (h.me) {
      h.v = hurtMe(f, banked(K, f, flipped(K, f, d)));
      if (!rose(f, x) && f.hp <= 0) coreCheat(K, f, x);
    } else {
      h.v = wound(q, d, null, x, [], 'e-p' + h.p);
      if (q.hp <= 0) fallen(f, q, x);
    }
    x.push('雷顺着水传到了' + (h.me ? '你' : q.nm) + '身上');
    h.arcFrom = lead; hits.push(h);
    if (++jumps === 2) break;
  }
}
const pinTip = '捆住的人到下一轮结束都走不动，这时候让贯牛直撞或者虎葬扑上去，重35%';
const wetTip = '打中的人湿透到下一轮结束，雷打上去重40%，还会传给另外两个湿透的人';
const linkTip = {
  k_dog: '黑的白的轮着咬同一个人，后咬的那一口重20%。变成浑以后，咬血剩一半以下的人重25%',
  k_elephant: wetTip, k_nue: wetTip, k_well: wetTip + '。舌头还能把人捆住',
  k_toad: '舌头能把人捆住，' + pinTip, k_orochi: pinTip, k_ox: pinTip, k_tiger: pinTip,
  k_hare: '攒够四只的时候，别的式神挨单打轻10%',
  k_deer: ''
};
function pinShadow(f, u, x) {
  u.pinUntil = f.r + 1;
  x.push(u.nm + '被捆住了，贯牛和虎葬可以趁这时候上');
}
// 标记按目标独立结算。先消费再施加，嵌合兽不能用同一击触发自己刚留下的标记。
function shadowLink(f, p, o, u, x) {
  if (!SK[p.id]) return 1;
  let bonus = 0;
  const add = (n, label) => { bonus += n; x.push(label + '，' + u.nm + '多挨了' + breakOf(n / 100)); };
  if (u.pinUntil >= f.r && (has(p, 'k_tiger') || (has(p, 'k_ox') && o.n === '直撞'))) {
    delete u.pinUntil; add(35, '趁他被捆住');
  }
  if (p.dog && !p.hun) {
    if (u.dogUntil >= f.r && u.dogSide !== p.dog && u.dogPair === p.pair) add(20, '两只狗一前一后');
    u.dogUntil = f.r + 1; u.dogSide = p.dog; u.dogPair = p.pair;
  }
  if (p.hun && u.hp * 2 <= u.hpM) add(25, '浑闻着血扑了上去');
  return 1 + bonus / 100;
}
function petDamage(K,f,p,o,u,x,lucky,last){
  const key=petKey(p,o),scale=adapted(u,key);
  if(petKind(p,o)&&scale<1)x.push('已经适应了'+petKind(p,o)+'，这一下轻了'+Math.round((1-scale)*100)+'%'+(SHRUG[petKind(p,o)]||''));
  if(p.id==='k_hare')return Math.max(1,Math.round(hareCount(p)*scale));
  return Math.max(1, Math.round(o.base * (lucky ? SPARK : 1) * zeal(p, o, u) * elementScale(f, u, affinity(o, p)) * shadowLink(f, p, o, u, x) * (1 + .18 * (p.copy || 0)) * palRamp(p) * coreCrew(K, f) * quirkOut(f, p) * quirkAim(f, p, u) * quirkIn(f, u, p, o, heftCd(o)) * scale * (o.id === last && p.core !== 'memory' ? .8 : 1) * heat(f) * (1 + .04 * u.crack) * takeBuff(u)));
}
function palAct(K, f, i, log, fall) {
  if (!fall && f.qi && qiOf(f).palTurn?.(K, f, i, log)) return;
  const p = f.pals[i],orderNote=p.orderNote||'';delete p.orderNote; if (!fall && !palOk(f, i) || !foesUp(f).length) return; retarget(f); if (!fall && f.foes.every(u => u.hp <= 0 || u.veil)) { p.movedRound = undefined; return; } if (!fall && aimAt(f).veil) f.at = f.foes.findIndex(u => u.hp > 0 && !u.veil); const o = fall?.o || palPick(K, f, p), fate = f.fate; f.fate = '';
  if(!fall){
  const path=palStride(f,p,aimAt(f),o);
  delete p.command;
  if(o===enemyWait||path?.wait){
    for(const k in p.cd)if(p.cd[k])p.cd[k]--;
  }
  if(o===enemyWait){
    if(log)log.push({by:'pal',i,n:p.stay?'留守':'待命',d:'在原地等待出手机会',k:'ward',t:5,x:[],hits:[],pop:[],s:mark(f)});
    return;
  }
  if(path){
    if(o.n==='直撞')p.run=path.cells?.length||0;
    if(path.cell!==undefined){
      // 冲锋本身是技能，不重复扣除对位所用的移动或行动点。
      if(o.n==='直撞')p.cell=path.cell;
      else strideTo(f,p,path.cell);
    }
    if(path.wait){
      if(p.stay){
        if(log)log.push({by:'pal',i,n:'留守',d:'守在原地，够不着人',k:'ward',t:5,x:[],hits:[],pop:[],s:mark(f)});
        return;
      }
      if(log)log.push({by:'pal',i,n:path.name,d:path.cell===undefined?'没能走到跟前':'挪了个地方',k:'ward',t:5,x:[],hits:[],pop:[],s:mark(f)});
      return;
    }
  }
  for (const k in p.cd) if (p.cd[k]) p.cd[k]--; if (o.cd) p.cd[o.id] = o.cd;
  if(isMeteor(o)||isVent(p,o)){const last=p.last;p.last=o.id;return queueMeteor(f,o,'pal',i,aimAt(f).cell,log,{last,vent:isVent(p,o)})}
  }
  const swath = fall ? undefined : swathOf(friendlyArea(f, p, o), p.cell, aimAt(f).cell);
  const T = fall ? fall.area : aims(K, f, o,p), x = [], pop = [], nm = f.foes[T[0]].nm, lucky = !fall && BLACK.has(p.id) && swung(o) && !!K.dice && K.dice() < .06, hits = T.map(j => {
    const u = f.foes[j]; if (palStop(f, p, o, u)) { if (p.learn) p.turn++; return { i: j, v: 0, stop: 1 }; }
    const key = petKey(p,o), dull = shrugs(u, key), v = petDamage(K,f,p,o,u,x,lucky,fall?fall.last:p.last), w = o.n === EXOR && pure(u) ? bane(fate, v, u.hp) : v; if(!v)return {i:j,v:0,immune:true};
    if(ringOf(u)){
      const kind=petKind(p,o);
      learnt(ringOf(u),key,kind||o.n);
      if(kind)pop.push(['e-f'+j,kind+' −'+Math.round((1-adapted(u,key))*100)+'%']);
    }
    const d = hurtFoe(u, w); wheelMend(u, d, x);
    return dull ? { i: j, v: d, dull: 1 } : { i: j, v: d };
  }); if (hits.every(h => h.stop)) x.push('可是停在了半空，没有碰到他'); if(!fall)p.last = o.id; if (o.n === EXOR && hits.some(h => !h.stop && qk(f.foes[h.i]).profane)) x.push(UNMOVED); if (fate && o.n === EXOR) judged(fate, hits.filter(h => !h.stop && pure(f.foes[h.i])).map(h => ['e-f' + h.i, f.foes[h.i].nm]), x, pop);
  const live = hits.filter(h => !h.stop && !h.immune && !h.dull && f.foes[h.i].hp > 0).map(h => h.i), they = l => l.length > 1 ? '他们' : f.foes[l[0]].nm, soft = (n, t) => { live.forEach(j => { f.foes[j].weak = Math.min(f.foes[j].weak, n); }); x.push(`${they(live)}下一招轻了${t}`); };
  if (live.length) {
    palCore(f, p, live[0], x, pop); knackPal(K, f, p, o, live, x); for (const j of live) quirkHit(K, f, p, f.foes[j], hits.find(h => h.i === j).v, o, x, pop, j);
    if (/舌/.test(o.n) && has(p,'k_toad')) shiftCell(f,p,f.foes[live[0]],false,x);
    if(p.id==='mahoraga'&&o.n==='重拳')makoraPunch(f,p,f.foes[live[0]],x);
    if(has(p,'k_ox')&&(o.n==='直撞'||o.n==='甩头')){
      const foe=f.foes[live[0]],trail=oxPush(f,p,foe,p.cell,o.n);
      if(trail.length)foe.cell=trail.at(-1);
      x.push(foe.nm+(trail.length?'被击退'+trail.length+'格':'身后受阻'));
    }
    if (has(p, 'k_nue') || p.id === 'k_agito') { const l = live.filter(j => !f.foes[j].shocked); l.forEach(j => { f.foes[j].shocked = 1; jam(f, j); pop.push(['e-f' + j, '电麻']); }); if (l.length) x.push(`${they(l)}被电麻了，少出一招`); else if (has(p, 'k_nue')) soft(.7, '30%'); }
    if (has(p, 'k_orochi')) { soft(.6, '40%'); const k = f.q.findIndex(s => s.startsWith('f' + live[0])); if (k >= 0) { f.q[k] = `f${live[0]}>${i}`; x.push('只能先对付它'); } pop.push(['e-f' + live[0], '缠住']); }
    if (has(p, 'k_elephant')) {
      soft(.85, '15%');

    }
    if (has(p, 'k_orochi') || (has(p, 'k_toad') && /舌/.test(o.n))) live.forEach(j => pinShadow(f, f.foes[j], x));
    if (p.trait === 'hug') { soft(.75, '25%'); const k = f.q.findIndex(s => s.startsWith('f' + live[0])); if (k >= 0) { f.q[k] = `f${live[0]}>${i}`; x.push('腾不出手来对付别人'); } pop.push(['e-f' + live[0], '抱住了']); }
    if (p.trait === 'thief' && f.ceM) { const u = f.foes[live[0]], d = Math.min(u.ce, f.ceM - f.ce, Math.round(f.ceM * .06)); if (d > 0) { u.ce -= d; f.ce += d; x.push(`偷了${d}咒力回来给你`); pop.push(['e-me', `咒力+${d}`]); } }
  }
  for (const h of hits) if (h.v) quirkHurt(K, f, f.foes[h.i], p, h.v, o, x, pop);
  quirkDone(f, p, o, x); palBuff(K, f, p, o, live, x, pop);
  if (isDoll(p)) { p.turns++; if (p.trait === 'twin' && f.r % 2 && p.dbl !== f.r) { p.dbl = f.r; f.q.unshift('p' + i); } }
  const run=p.run||0;
  if(has(p,'k_ox')&&o.n==='直撞'){
    if(p.run)x.push('直线冲过'+p.run+'格，增伤'+(oxBonus(p.run))+'%');
    p.run=0;
  }
  // 嵌合体保留原有成长。
  if (hits.some(h=>!h.immune) && p.id==='k_fuse' && has(p, 'k_hare') && (p.copy || 0) < 5) { p.copy = (p.copy || 0) + 1; p.hpM0 ??= p.hpM; const add = Math.round(p.hpM0 * .15); p.hpM += add; p.hp = Math.min(p.hpM, p.hp + add + Math.round(p.hpM0 * .15)); x.push(`兔子自己复制了一倍，现在是${2 ** p.copy}倍`); pop.push(['e-p' + i, `×${2 ** p.copy}`]); }
  if (has(p, 'k_toad') && /舌/.test(o.n)) { f.guard = Math.min(f.guard, .7); x.push('把你往后拽了一把，你下一次挨打少30%'); }
  if (has(p, 'k_deer')) {
    const h = (cellGap(f.cell,p.cell)<=2?Math.min(f.hpM-f.hp,Math.round(f.hpM*.05)):0), l = palsUp(f).filter(j => cellGap(f.pals[j].cell,p.cell)<=2&&f.pals[j].hp < f.pals[j].hpM && !isDoll(f.pals[j])), w = l.length ? l.reduce((a, b) => f.pals[b].hp / f.pals[b].hpM < f.pals[a].hp / f.pals[a].hpM ? b : a) : -1;
    if (h > 0) { f.hp += h; x.push(`鹿角上的光治好了你${h}血`); } if (w >= 0) { const q = f.pals[w], d = Math.min(q.hpM - q.hp, Math.round(q.hpM * .2)); q.hp += d; x.push(`${q.nm}也回了${d}血`); }
  }
  if (p.id === 'k_agito' && p.hp < p.hpM) { const d = Math.min(p.hpM - p.hp, Math.round(p.hpM * .1)); p.hp += d; x.push(`自己长回了${d}血`); }
  if (lucky || /黑闪/.test(o.n) && live.length) { const h = Math.min(p.hpM - p.hp, Math.round(p.hpM * SPARK_HP * 2)); p.hp += h; if (h) x.push(`血回了${h}`); }
  resolveElements(K, f, affinity(o, p), hits, x);
  if (p.jar) for (const h of hits) jarCatch(K, f, h.i, x);
  if (!fall && p.hp > 0 && castSpec(f, p, o)[0] === 'rush') lunge(f, p, f.foes[T[0]]);
  retarget(f); if (log) log.push({ by: 'pal', i, swath, id: o.id, n: lucky ? '黑闪' : o.n, d: orderNote+(o.n==='直撞'?(run?'直冲'+run+'格（+'+oxBonus(run)+'%）':'贴身撞击')+'，对'+nm+'造成'+(hits[0]?.v||0)+'点伤害':o.d.replace(/你/g,nm)) + (lucky ? `，${spotOf(o)}上炸开了黑色的火花` : ''), k: lucky ? 'dark' : o.k, t: lucky ? 12 : o.t, x, hits, pop, s: mark(f) });
}
// 退魔之剑转出来的结果写成一句话，再在眼睛上跳两个字
const judged = (fate, L, x, pop) => { if (!L.length || fate === 'plain') return; const nm = listOf(L.map(l => l[1])); x.push(fate === 'slay' ? `剑身上的正能量灌了进去，${nm}当场散成了灰` : `剑身上的正能量烧穿了${nm}`); L.forEach(l => pop.push([l[0], fate === 'slay' ? '秒杀' : '重创'])); };
// 队友和魔虚罗挨打。o 是空的说明是领域的必中
function wound(q, v, o, x, pop, eye, area=!!(o?.wide||o?.dom||o?.sweep)) {
  if(q.id==='k_hare'){
    if(!v||q.hp<=0)return 0;
    const n=hareLoss(q,area);
    setHares(q,hareCount(q)-n);
    if(q.hares)x.push('打散1只脱兔，剩'+q.hares+'只');
    else if(n>1)x.push('打散了整格'+n+'只脱兔');
    return n;
  }
  if (q.trait === 'thick') v = Math.max(1, Math.round(v * .7));
  q.hp = Math.max(0, q.hp - v);
  if (q.id === 'mahoraga' && v && q.hp > 0) { const h = Math.min(q.hpM - q.hp, Math.round(v * RITE.mend)); q.spin = Math.min(5, (q.spin || 0) + 1); q.hp += h; x.push('法阵转了一格，伤口合上了' + h + '血'); pop.push([eye, '适应']); }
  if (q.id === 'k_dog' && !q.dog && q.hp <= 0 && !q.hun) { q.hun = 1; q.nm = '玉犬·浑' + tailOf(q); q.p *= 1.5; q.hp = q.hpM; q.cd = {}; x.push('白的那只被打散了，黑的接过它的力量，变成了玉犬·浑'); pop.push([eye, '玉犬·浑']); }
  if (q.trait === 'spare' && q.hp <= 0 && !q.sp) { q.sp = 1; q.hp = Math.round(q.hpM * .5); q.cd = {}; x.push(`${q.nm}换上备用的身体，又站了起来`); pop.push([eye, '换身体']); }
  if (q.core === 'mutant' && q.hp <= 0 && (q.mu || 0) < 2) { q.mu = (q.mu || 0) + 1; q.hp = Math.round(q.hpM * .4); q.cd = {}; x.push(`${q.nm}换了一颗核，又站了起来`); pop.push([eye, '换核']); }
  return v;
}
const tailOf = q => q.no > 1 ? '·' + ('二三四五六七八九'[q.no - 2] || q.no) : '';
const downOf = q => q.jar ? `${q.nm}被祓除了，肚子里少了一只` : isDoll(q) ? `${q.nm}散了架，零件滚了一地` : q.id === 'k_well' ? `${q.nm}化成了一滩影子，结好手影还能再叫` : SK[q.id] ? `${q.nm}被打散了，这一场再也叫不回来` : `${q.nm}倒了下去，被人拖到了后面`;
// 队列只管次数和强制目标。预告、转盘、实际出手都从当前盘面算同一份决定。
// 和五条悟一起打宿傩的那一场，五条悟还站没站着
const gojoUp = f => !!f.trio && f.pals.some(p => p.id === 'gojo' && p.hp > 0 && !p.off);
const makoWaits = f => !!f.ten && f.foes.some(q => q.mako && q.off === 1);
function projectedPalHit(K,f,i,o,q,all){
  const u=f.foes[i];
  if(q.wall&&!foeThru(u,o))return 0;
  let v=Math.max(1,Math.round(onPal(K,f,i,o)*quirkAim(f,u,q)*quirkIn(f,q,u,o,heftCd(o))*elementScale(f,q,affinity(o,u))
    *(all?1:hareCover(f,q))*adapted(q,wheelKey(q,o,affinity(o,u)))/(q.loose?K.foes[i].soft:1)));
  if(q.id==='k_hare')return hareLoss(q,all);
  return q.trait==='thick'?Math.max(1,Math.round(v*.7)):v;
}
const enemyWait={id:'wait',n:'戒备',d:'转身戒备，等待出手机会',cost:0,base:0,k:'ward',t:5};
// 调伏战只看距离，平手时脱兔、本体、其余伙伴依次优先。每次行动重新选。
function hareLures(K,f,index,steps){
  const edge=j=>j<boardSize||j>=boardSize*(boardRows-1)||j%boardSize===0||j%boardSize===boardSize-1;
  const i=f.at,turn=f.q.find(s=>s.split('>')[0]==='f'+i);
  if(!f.foes[i]?.regrow||f.pals[index]?.id!=='k_hare'||!turn)return [];
  const g=cloneF(f);
  return steps.filter(m=>{
    if(!edge(m.cell)||m.ap.cost>apLeft(f))return false;
    g.pals[index].cell=m.cell;
    const pick=enemyDecision(K,g,i,turn.split('>')[1]);
    return pick.to===index&&pick.step!=null&&edge(pick.step)&&cellGap(m.cell,pick.step)===1;
  }).map(m=>m.cell);
}
function wheelHunt(f,i,targets,lock,moves){
  const u=f.foes[i],gap=t=>cellGap(u.cell,t.q.cell);
  const near=[...targets].sort((a,b)=>gap(a)-gap(b)
      ||Number(b.q.id==='k_hare')-Number(a.q.id==='k_hare'))[0];
  // 被捆住了走不动，点名要打的那个又够不着，就打身边的
  const target=lock&&!(gap(lock)>1&&near&&gap(near)<=1&&(pinnedHere(f,u)||!stepsLeft(f,u)))?lock:near;
  if(!target)return {o:enemyWait};
  const {q,to}=target;
  let step;
  if(gap(target)>1){
    if(pinnedHere(f,u)||!stepsLeft(f,u))return {o:enemyWait,to};
    // 兔群沿边跑时，沿同一条边追到它旁边。走不到、被挡就正常寻路。
    if(q.id==='k_hare'){
      const n=boardSize,x=q.cell%n,y=Math.floor(q.cell/n);
      const sameEdge=j=>((x===0||x===n-1)&&j%n===x)||
        ((y===0||y===boardRows-1)&&Math.floor(j/n)===y);
      for(const cell of strideMap(f,u,stepsLeft(f,u)).keys()){
        if(sameEdge(cell)&&cellGap(cell,q.cell)===1){step=cell;break}
      }
    }
    if(step==null){
      const path=walkPath(f,u,q);
      if(!path?.length)return {o:enemyWait,to};
      step=path[Math.min(path.length,stepsLeft(f,u))-1];
    }
    if(cellGap(step,q.cell)>1)return {o:enemyWait,to,step};
  }
  const nearby=targets.filter(t=>cellGap(step??u.cell,t.q.cell)<=1);
  const sweep=moves.find(m=>m.sweep);
  const single=moves.find(m=>m.n===EXOR)||moves.find(m=>m.n==='重拳')||
    moves.find(m=>m.base&&!m.sweep&&contactMove(m));
  const o=(nearby.length>=2&&sweep)||single||sweep||enemyWait;
  return {o,to,step};
}
function enemyDecision(K,f,i,forced){
  const u=f.foes[i],k=K.foes[i],low=u.hp/u.hpM;
  const hero={q:f},others=palsUp(f).map(j=>({q:f.pals[j],to:j}));
  if(f.wild?.hp>0)others.push({q:f.wild,to:'w'});
  const targets=submerged(f)?others:[hero,...others];
  const lock=others.find(t=>forced!=null&&forced!=='w'&&String(t.to)===String(forced));
  // 和五条悟一起上的那一场：宿傩和魔虚罗盯着五条悟，颚吐盯着你。五条悟倒下了才一起来打你
  const eyed=!u.ago&&gojoUp(f)&&others.find(t=>t.q.id==='gojo');
  const focus=lock?[lock]:eyed?[eyed]:targets;
  const can=o=>o.cost<=u.ce && !(o.tech&&u.burn) && !(u.cd[o.id]>0) &&
    !(o.ten&&!f.ten) && inFlag(f,u,o) && !muted(u,o) && !(u.float&&contactMove(o)) && !((isMeteor(o)||isVent(u,o))&&f.meteors?.some(m=>m.by==='foe'&&m.i===i&&!!m.vent===isVent(u,o)));
  const moves=k.his.filter(can);
  if(u.regrow&&u.id==='mahoraga')return wheelHunt(f,i,targets,lock,moves);
  const contact=moves.filter(o=>!o.spare&&contactMove(o));
  const close=contact.length>0 && (k.zero || contact.length>=moves.filter(o=>o.base&&!contactMove(o)).length
    || /^(nanami|yuji|maki|toji|todo|mahito|naoya)/.test(u.id));
  const goal=lock?.q||focus[0]?.q||f;
  const support=o=>({o,step:combatStep(f,u,goal,true,close)});
  const call=moves.find(o=>o.call),heal=moves.find(o=>o.heal),dom=moves.find(o=>o.dom);
  if(call&&makoWaits(f)&&(f.r>1||low<.7||!u.next))return support(call);
  if(dom&&openBy(f)<0&&f.dom)return support(dom);
  const canHeal=heal&&u.heals<k.healN&&u.last!==heal.id&&low<(u.heals ? .31:.44);
  let best,score=-Infinity,lethal=false,approach,approachScore=-Infinity;
  const pending=new Map();
  for(const {q,to} of focus){
    const main=q===f, gap=cellGap(u.cell,q.cell);
    const harmless= !main && SK[q.id] && ringOf(u) && !has(q,'k_deer') && K.pal(q).every(m=>adapted(u,petKey(q,m))<.2);
    const priority=main?1.15:to==='w'?1.12:harmless ? .16 :SK[q.id]?.bait?1.38:
      has(q,'k_deer')||has(q,'k_elephant')&&u.id==='jogo'||has(q,'k_toad')&&!f.yank?1.08:q.grand?1.05:.78;
    const pressure=priority+(gap<=1 ? .14 : 0)+(q.hp/q.hpM<.35 ? .1 : 0);
    // 面对一次性减伤，消耗防御也有价值；不能让一直挡着的术师白打整场。
    const guardValue=main?1+.65*(1-f.guard)/Math.max(.35,f.guard):1;
    for(const o of moves){
      if(!o.base||o.dom||o.fire&&q.slit!==3)continue;
      const touch=contactMove(o),rock=isMeteor(o)||isVent(u,o);
      let preview=hostileArea(f,i,o,to);
      const sp=touch||rock?null:castSpec(f,u,o),key=touch?q:q.cell+'|'+sp,need=touch?gap>1:!rock&&!inSpan(f,sp,u.cell,q.cell);
      if(need){
        if(o.n!=='直撞'&&!pending.has(key))pending.set(key,approachPlan(f,u,q,o));
        const path=o.n==='直撞'?approachPlan(f,u,q,o):pending.get(key);
        if(path?.wait){
          const rank=pressure-.1*gap;
          if(path.cell!=null && rank>approachScore){
            approachScore=rank;approach={o:enemyWait,step:path.cell,to};
          }
          continue;
        }
      }
      if(need&&pending.get(key)?.cell!=null)preview=hostileArea(f,i,o,to,pending.get(key).cell);
      if(!preview.legal)continue;
      const all=preview.area,hit=(main?onMe(K,f,i,o):projectedPalHit(K,f,i,o,q,all))*(o.n==='黑甲突骑'?maouLine(f,u,q)?.scale||1:1);
      const victims=targets.filter(t=>preview.hit.includes(t.q));
      const finish=main&&!rock&&hit>=f.hp&&!f.evade&&!f.saves&&!(!f.yank&&inPack(f,'k_toad'))&&shieldDoll(f)<0;
      let v=Math.min(hit,q.hp)*pressure*guardValue;
      if(!rock&&hit>=q.hp)v+=Math.min(400,q.hpM*.22);
      if(main&&f.evade&&!rock)v=o.cost?4:10;
      if(finish)v+=1e6;
      for(const t of victims)if(t.q!==q){
        const splash=t.q===f?onMe(K,f,i,o):projectedPalHit(K,f,i,o,t.q,true);
        v+=Math.min(splash,t.q.hp)*(t.q===f ? .9:.57);
      }
      if(rock)v*=isVent(u,o)?(victims.length>1?1:.85):low<.46 ? .28:.8;
      if(o.slit && !(q.slit&o.slit))v*=1.14;
      if(o.shield&&f.rise>1.35&&!wallUp(f))v*=1.55;
      if(o.spare)v*=.92;
      if(!hit&&!v&&ringOf(u))v=1;
      if(!v)continue;
      if(lock&&all)v*=.18;
      const step=need?(o.n==='直撞'?approachPlan(f,u,q,o):pending.get(key))?.cell:undefined;
      if(step!=null&&dangerCost(f,step,true)>dangerCost(f,u.cell,true))v*=.45;
      if(!o.spare&&unshown(u,o))v*=1.6;
      if(v>score){score=v;best={o,to,step};lethal=finish}
    }
  }
  if(!lethal){
    if(canHeal)return support(heal);
    if(!lock&&dom&&openBy(f)<0&&!submerged(f)&&!immune(K,f)&&
      (wallUp(f)||f.r>2||f.r>1&&low<.9||others.length>=2&&f.r>1))return support(dom);
  }
  const pick=best||approach||{o:enemyWait,to:lock?.to};
  if(pick.o.n==='黑甲突骑')return pick;
  if(!best&&!approach&&wallUp(f)&&!submerged(f)&&WRAP.has(u.id)&&canStride(f,u)){
    const path=walkPath(f,u,f);
    if(path?.length)pick.step=path[0];
  }
  const target=pick.to==='w'?f.wild:f.pals[pick.to]||goal;
  const safeStep=combatStep(f,u,target,true,close);
  const fits=cell=>{
    if(cell==null||!pick.o.base)return true;
    if(contactMove(pick.o))return cellGap(cell,target.cell)<=1;
    const before=hostileArea(f,i,pick.o,pick.to),after=hostileArea(f,i,pick.o,pick.to,cell);
    return after.legal&&before.hit.every(q=>after.hit.includes(q));
  };
  if(pick.step==null&&!contactMove(pick.o)&&fits(safeStep))pick.step=safeStep;
  // 有机会出圈就避开即将落下的陨；能结束战斗时优先补刀。
  if(pick.o.n!=='直撞'&&!lethal&&safeStep!=null&&dangerCost(f,pick.step??u.cell,true)>=2.2&&dangerCost(f,safeStep,true)<2.2){
    if(!fits(safeStep))pick.o=enemyWait;
    pick.step=safeStep;
  }
  return pick;
}
// 对手这一招落下来有多重


// 原身打出四臂连拳时，另一张嘴预先咏唱，强化紧接着的斩击。
const parallelChant = (u, o) => u.id === 'sukunaO' && u.chant && /^(解|捌|斩断世界的斩击)$/.test(o.n);
const weigh = (K, f, i, o) => { const u = f.foes[i]; if(o.meteorWeight!=null)return o.meteorWeight; return o.base * (parallelChant(u, o) ? 1.15 : 1) * wheelRage(u) * hitBuff(u) * (u.vow ? 1.2 : 1) * foeRamp(u) * quirkOut(f, u) * (o.tech && turfBy(f, u, 'me')?.k === 'light' ? .65 : 1) * (o.id === u.last ? .8 : 1) * (u.dom && !o.dom ? 1.2 : 1) * u.weak * heat(f) * (u.thin || f.thin || 1) * (o.tech && inPack(f, 'k_deer') ? .85 : 1) * (FIRE.has(o.n) && inPack(f, 'k_elephant') ? .5 : 1); };
const hareCover = (f, p) => SK[p.id] && palsUp(f).some(i => f.pals[i] !== p && has(f.pals[i], 'k_hare') && (f.pals[i].id==='k_hare'?f.pals[i].hares>=4:f.pals[i].copy>=2)) ? .9 : 1;
const onPal = (K, f, i, o) => weigh(K, f, i, o) * K.foes[i].soft;
const onMe = (K, f, i, o) => { if(o.n==='天下布武')return 0; if (wallUp(f) && !foeThru(f.foes[i], o)) return 0; if (o.world) return Math.max(1, Math.round(weigh(K, f, i, o))); const v = Math.max(1, Math.round(weigh(K, f, i, o) * quirkAim(f, f.foes[i], f) * elementScale(f, f, affinity(o, f.foes[i])) / (f.foes[i].dom && f.ward && !o.dom ? 1.2 : 1) * f.guard * (geared(f) > 1 ? .7 : 1) * (1 - K.foes[i].ease) * (cellGap(f.foes[i].cell, f.cell) > 1 && !o.dom && walledOff(f, f.foes[i].cell, f.cell) ? .5 : 1) * (o.tech && turfBy(f, f, 'foe')?.k === 'water' ? 1.2 : 1) * coreWeak(K, f.foes[i]) * soak(K, f, f.foes[i], o))), r = Math.min(...armed(K, f).map(g => g.rock || 1)); return r < 1 ? Math.min(v, Math.round(f.hpM * r)) : v; };
/* ---------- 身上的防御咒具 ---------- */
// 眼下管用的那几件：穿在身上的，加上举着的
const armed = (K, f) => { const key = `${f.broke?.length || 0}|${f.lift}|${f.liftN > 0}`; if (K.armKey !== key) { K.armKey = key; K.armOn = armedOf(K.guards, f); } return K.armOn; };
const STILL = 128, AEGIS = 64, immune = (K, f) => submerged(f) || f.ward || K.zero || armed(K, f).some(g => g.sanct);
// 过了这一道还剩几成。o 不写就是领域每一轮的必中
function soak(K, f, u, o) {
  let v = (f.aegis ? .2 : 1) * takeBuff(f) * vowTake(f) * coreTake(K, f) * K.tune.take * (u.intel === 'take' ? .82 : 1); if (K.tr === 'eyes' && o && f.read?.[o.n]) v *= .65;
  for (const g of armed(K, f)) {
    v *= 1 - Math.min(.9, (g.cut + (g.rage ? g.rage * Math.min(10, f.raged || 0) : 0)) * (g.low && f.hp < f.hpM * .3 ? 2 : 1));
    if (g.hex && CURSED.has(u.id)) v *= 1 - g.hex; if (g.net && (!o || o.dom)) v *= 1 - Math.min(.9, g.net); if (g.cover && (!o || o.wide || o.dom)) v *= 1 - g.cover;
    if (o) { if (g.calm && o.tech) v *= 1 - g.calm; if (g.scare && !u.seen) v *= 1 - g.scare; if (g.still && !(f.dash & STILL)) v *= 1 - g.still; }
  }
  return v;
}
// 躲开了，或者和对手换了位置，这一招就打不到你
function slip(K, f, u, v, hits, x) {
  if (f.evade) { f.evade = 0; hits.push({ me: 1, v: 0, stop: 1, miss: '闪开了' }); x.push('你侧身一让，这一下从耳边过去了'); return true; }
  { const g = coreGuard(K, f, u, v, hits, x); if (!g) return true; if (g < 1) { hits.push({ me: 1, v: hurtMe(f, Math.max(1, Math.round(v * g))) }); return true; } }
  if (!K.dice) return false;
  if (K.tune.dodge && K.dice() < K.tune.dodge) { hits.push({ me: 1, v: 0, stop: 1, miss: '躲开了' }); x.push('这一下打在了空处'); return true; }
  if (K.nimble && K.dice() < K.nimble) { hits.push({ me: 1, v: 0, stop: 1, miss: '闪开了' }); x.push('你早一步听出了落点，整个人让了过去'); return true; } const L = armed(K, f), swap = sum(L.map(g => g.swap || 0)), dodge = sum(L.map(g => g.dodge || 0));
  if (swap && K.dice() < swap) { hits.push({ me: 1, v: 0, stop: 1, miss: '换位' }); x.push(`你和${u.nm}一下子换了位置，他自己挨了这一招，掉了${hurtFoe(u, v)}血`); return true; }
  if (dodge && K.dice() < dodge) { hits.push({ me: 1, v: 0, stop: 1, miss: '躲开了' }); x.push('你往旁边一闪，这一招打空了'); return true; }
  return false;
}
// 挨完这一下，防御咒具各出各的力
function brace(K, f, i, v, x, pop) {
  const u = f.foes[i], L = armed(K, f); u.seen = 1; if (!v) return; f.dash |= STILL; if (L.some(g => g.rage)) f.raged = Math.min(10, (f.raged || 0) + 1);
  for (const g of L) {
   if (f.hp > 0) {
    const eat = g.gulp ? Math.min(u.ce, Math.round(f.ceM * g.gulp)) : 0, d = Math.min(f.ceM - f.ce, Math.round(f.ceM * (g.feed || 0)) + eat); u.ce -= eat; f.ce += d; if (d > 0) pop.push(['e-me', `咒力+${d}`]);
    const back = hurtFoe(u, Math.round(v * (g.back || 0) + K.punch * (g.thorn || 0))); if (back) { x.push(`${g.n}弹回去${back}血`); }
    if (g.sear && u.hp > 0) { u.searV = Math.max(u.searN ? u.searV : 0, Math.round(K.punch * g.sear)); u.searN = 2; x.push(`${u.nm}碰到${g.n}，身上着了火`); }
    if (g.frost && u.hp > 0 && (u.chill = (u.chill || 0) + 1) >= CHILL) { u.chill = 0; u.weak = Math.min(u.weak, 1 - g.frost); jam(f, i); x.push(`${u.nm}身上的霜结满了，被冻在原地，少出一招`); }
    if (g.static && u.hp > 0 && (u.zip = (u.zip || 0) + 1) >= CHILL) { u.zip = 0; x.push(`${u.nm}身上的电荷攒满了，一道雷劈下来掉了${hurtFoe(u, Math.round(K.punch * g.static))}血`); }
   }
   if (g.frail && K.dice && K.dice() < g.frail) { f.broke = [...(f.broke || []), g.i]; x.push(`${g.n}裂开了，修好之前挡不了东西`); pop.push(['e-me', '咒具破损']); }
  }
  if (f.liftN > 0 && --f.liftN === 0 && !f.broke?.includes(f.lift)) { const g = L.find(g => g.i === f.lift); if (g) x.push(`${g.n}放了下来`); }
}
// 烧坏了脑子的对手先把脑子修好再出手
function patchUp(K, f, i, log) {
  const u = f.foes[i], k = K.foes[i]; if (!(u.hp > 0 && u.burn && !u.raw && u.fix < k.fixer && u.ce >= k.fixCost)) return;
  u.burn = 0; u.fix++; u.ce -= k.fixCost; if (log) log.push({ by: 'foe', i, n: '修脑', d: '抬手按了按太阳穴，用反转术式把烧坏的大脑修好了', k: 'fix', t: 12, x: [], hits: [], s: mark(f) });
}
function foeAct(K, f, i, to, log, fall) {
  const u=f.foes[i],k=K.foes[i];
  if(!fall&&u.hp<=0)return;
  if(!fall&&f.qi&&qiOf(f).foe?.(K,f,i,log))return;
  const choice=fall?{o:fall.o}:enemyDecision(K,f,i,to);
  to=choice.to;
  const w=to==='w'?f.wild:null,p=w||f.pals[to]||null,o=choice.o.dom&&u.id==='maou'&&!u.qd?{...choice.o,n:'天下布武',d:'朱印落下，足轻和武家的怨灵从赤旗之间列阵而出'}:choice.o, x = [], hits = [], pop = [], e = log && { by: 'foe', i, to, pop, id: o.id, n: o.n, d: p && !hostileArea(f,i,o,to,choice.step).hit.includes(f) ? o.d.replace(/你/g, p.nm) : o.d, k: o.k, t: o.t, x, hits }, done = () => { if (log) log.push({ ...e, s: mark(f) }); };
  if(!fall){
  const step=choice.step;
  if(K.forecast&&e)e.trace=forecastIntent(f,i,o,to,step);

  for (const j in u.cd) if (u.cd[j]) u.cd[j]--; if(u.float)u.float--;
  if(step!=null){
    const from=u.cell;strideTo(f,u,step);
    tenkaCheck(K,f,log,u);
    if(o!==enemyWait)x.push(u.nm+'调整了位置');quirkWalk(K,f,u,from,cellGap(from,step),x);
  }
  if(u.hp<=0){if(e)Object.assign(e,{n:'移动',d:'倒在了半路上',id:'walk'});return done()}
  if(o!==enemyWait&&(contactMove(o)?cellGap(u.cell,(p||f).cell)>1:o.base&&!o.dom&&!hostileArea(f,i,o,to).legal)){if(e)Object.assign(e,{n:'扑空',d:'停在了半路上，够不着人',id:'walk',k:'ward',t:5});return done()}
  if(o===enemyWait){
    const wall=step==null&&f.walls?.length&&!pinnedHere(f,u)&&cellGap(u.cell,(p||f).cell)>1&&!walkPath(f,u,p||f)?f.walls.slice().sort((a,b)=>cellGap(a.cell,u.cell)-cellGap(b.cell,u.cell))[0]:null;
    if(wall){f.walls=f.walls.filter(w=>w!==wall);if(e)Object.assign(e,{n:'砸墙',d:'过不来，一拳砸碎了'+wall.n,id:'walk',k:'ward',t:5});return done()}
    if(e&&step!=null)Object.assign(e,{n:'移动',d:'调整了位置',id:'walk'});
    else if(e&&rooted(f,u)&&cellGap(u.cell,(p||f).cell)>1)e.d=pinnedHere(f,u)?'被捆在原地，够不着人':'坐在原地，一动也不动';
    return done();
  }
  if (o.cd) u.cd[o.id] = o.cd; u.ce = Math.max(0, u.ce - o.cost); if (o.base && !o.spare && unshown(u, o)) u.did = (u.did || '') + '|' + o.n;
  }
  // 你预定了一套动作的话，他这一招刚出手你就动了
  const cue=!fall&&filmCue(K,f,i,o,to,log);
  if(cue&&u.hp<=0){u.last=o.id;return}
  if(cue?.froze){u.last=o.id;if(e)Object.assign(e,{n:'被定住',d:'手举到一半被定住了，'+o.n+'没有放出来',k:'ward',t:8,x:[],hits:[],frozen:1});return done()}
  if(!fall){
  if(isMeteor(o)||isVent(u,o)){
    const meteorWeight=weigh(K,f,i,o);
    u.last=o.id;u.weak=1;
    return queueMeteor(f,{...o,meteorWeight},'foe',i,(p||f).cell,log,{vent:isVent(u,o)});
  }
  }
  const rush=o.n==='黑甲突骑'?maouLine(f,u,p||f):null;
  if(o.n==='黑甲突骑'&&!rush){x.push('冲锋路线被挡住了');return done()}
  const lucky = !fall && !!k.flash && !o.heal && !o.dom && swung(o) && !!K.dice && K.dice() < k.flash * (bf(u, 'keen') ? 2 : 1), dark = lucky || /黑闪/.test(o.n), base = (rush?.scale||1)*onPal(K, f, i, o) * (lucky ? SPARK : 1), fate = o.dom ? '' : f.fate, sword = o.n === EXOR, mine0 = Math.round((rush?.scale||1)*onMe(K, f, i, o) * (lucky ? SPARK : 1)), mine = sword && K.bane && mine0 ? bane(fate, mine0, f.hp) : mine0; if (!o.dom) f.fate = ''; if(!fall){u.last = o.id;opSeen(K,f,i,o,x);}
  if (u.id === 'sukunaO') {
    if (parallelChant(u, o)) x.push('另一张嘴早就念完了咒词，这一下斩击重了15%');
    u.chant = o.n === '四臂连拳';
    if (u.chant) x.push('四臂出拳的同时，腹部的嘴开始咏唱');
  }
  // 法阵从他头上换到魔虚罗头上，先前适应过的都还记着
  if (o.call) { const j = f.foes.findIndex(q => q.mako), q = f.foes[j], r = u.ring; q.off = 0; q.hp = q.hpM; if (r) Object.assign(q, r); u.ring = null; f.q.unshift('f' + j); if (e) e.call = j; x.push(r?.fit.length || r?.turn ? '法阵换到了它头上，你刚才用过的招它都记着' : '法阵换到了它头上');
    // 和五条悟一起上的那一场，颚吐跟着魔虚罗一起出来
    const a = f.foes.findIndex(q => q.ago && q.off === 1); if (a >= 0) { const g = f.foes[a]; g.off = 0; g.hp = g.hpM; f.q.push('f' + a); if (e) e.also = a; x.push(`颚吐也从影子里扑了出来，这下是${CN[1 + palsUp(f).length]}对${CN[foesUp(f).length]}`); } return done(); }
  if (o.heal) { const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * o.heal * WANE ** u.heals * (u.soul ? .5 : 1) * cureBuff(u))); u.heals++; u.hp += h; if (e) e.h = h; cleanse(u); return done(); }
  if (f.dom && KICKER.has(u.id) && o.spare && u.ce > 0) { const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * REGROW)); if (h > 0) { u.hp += h; if (e) e.d = '硬吃着你的领域，一边用反转术式把伤口长回去，一边一脚把你踢飞了出去'; x.push(`长回了${h}血`); } }
  if (o.dom) {
    // 五条悟还站着，他会同时展开无量空处，两边撞在一起一块儿碎掉
    if (!f.dom && gojoUp(f)) { scorch(u, 2); if (e) e.mute = 1; x.push('五条悟同时展开了无量空处，两个领域撞在一起全碎了，谁的必中都没有落下来'); pop.push(['e-f' + i, '领域碎了']); return done(); }
    if (f.dom) {
      const r = verdict(f, clashOdds(f.domS, k.domS)); if (e) { e.clash = r; e.vs = i; e.mute = 1; e.d = { win: `${u.nm}的领域刚合上就被你压得粉碎，术式当场熔断`, tie: '两个领域同时碎了，两边的术式都熔断了', lose: `你的领域被${u.nm}碾得粉碎，术式当场熔断` }[r]; }
      if (r === 'win') { scorch(u, 2); if (inDen(f, 'infinity')) freeze(K, f, [i], x); return done(); } if (r === 'tie') { f.dom = 0; f.burn = 2; scorch(u, 2); return done(); }
      f.dom = 0; f.burn = 2;
    }
    u.dom = 2;
    if(o.n==='天下布武'){
      if(!immune(K,f)&&!submerged(f))tenkaStart(f,false,i,x);
      else {u.dom=0;x.push('朱印没能落下')}
      return done()
    }
  }
  if(rush)maouDash(f,u,rush,e,x);
  const area=fall?null:cue?cue.area:hostileArea(f,i,o,to),all=!!fall||area.area,
    inside=q=>fall?inStrike(fall,q.cell):cue&&area.kind!=='seek'?area.cells.includes(q.cell):area.hit.includes(q),
    hero=inside(f),safe=submerged(f)||!hero||o.dom&&immune(K,f),
    P=palsUp(f).filter(j=>inside(f.pals[j])),miss=hero&&!safe&&!mine;
  if(e&&area)e.swath=swathOf(area,u.cell,(p||f).cell);
  let save=-1;if(!fall)u.weak=1;
  if(submerged(f) && (all||!p))x.push('你藏在影子里，这一下打空了');
  else if(cue&&!hero){hits.push({me:1,v:0,stop:1,miss:'扑空',cell:cue.from});x.push('打在了你刚才站的地方')}
  else if (hero && safe && !fall) x.push(K.zero ? '你身上没有咒力，领域的必中根本找不到你' : '必中全被挡在了外面');
  if (o.shield && !miss && !safe) { f.fguard = .5; x.push('你下一招只剩一半力气'); }
  if (dark && !miss && (!safe||P.length||w)) { if (lucky && e) { e.n = '黑闪'; e.k = 'dark'; e.t = 12; e.d += `，${spotOf(o)}上炸开了黑色的火花`; } const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * SPARK_HP)), d = Math.min(u.ceM - u.ce, Math.round(u.ceM * SPARK_CE)); u.hp += h; u.ce += d; const l = [d && `咒力回了${d}`, h && `血回了${h}`].filter(Boolean); if (l.length) x.push(`${u.nm}${l.join('，')}`); }
  if (miss) { opStruck(K, f, i, o, 0, x, pop); hits.push({ me: 1, v: 0, stop: 1 }); const q = ringOf(u); if (q && ++q.turn < 3) x.push(q.turn < 2 ? '可是停在了你面前一寸，头顶的法阵转了一格' : `又停在了你面前，法阵再转一格，${u.learn ? '它' : '他'}已经适应了`); else x.push('可是停在了你面前一寸，怎么都挤不进来'); }
  else if (hero && !safe && !o.dom && mine > 0 && opSlip(K, f, i, o, mine, hits, x, pop)) f.guard = 1;
  // 看不清的打空，等着他的先还一下
  else if (hero && !safe && knackMeet(K, f, i, o, x, hits, pop)) {}
  // 虾蟆在场，致命的那一下能把你拽开，一场一次
  else if (hero && !safe && !o.dom && mine >= f.hp && !f.yank && inPack(f, 'k_toad')) { f.yank = 1; hits.push({ me: 1, v: 0, stop: 1 }); x.push(`${f.pals.find(p => p.hp > 0 && !p.off && has(p, 'k_toad'))?.nm || '虾蟆'}甩出舌头把你拽到了一边，这一招落空了`); pop.push(['e-me', '拽开了']); }
  else if (hero && !safe && !o.dom && mine >= f.hp && shieldDoll(f) >= 0) { save = shieldDoll(f); const q = f.pals[save]; q.saved = 1; f.guard = 1; x.push(`${q.nm}扑上来替你挨了这一下`); hits.push({ me: 1, v: 0, stop: 1, miss: '替你挨了' }, { p: save, v: wound(q, Math.max(1, Math.round(base)), o, x, pop, 'e-p' + save) }); if (q.hp <= 0) fallen(f, q, x); }
  else if (hero && !safe && !o.dom && slip(K, f, u, mine, hits, x)) f.guard = 1;
  else if (hero && !safe) {
    f.guard = 1; if (wallUp(f)) { const [t, s] = thruWhy(u, o); x.push(s); pop.push(['e-me', t]); } if (o.slit) { const was = f.slit; f.slit |= o.slit; if (f.slit === 3 && was !== 3) x.push('你已经被调理好了，他随时能咏唱开'); } if (o.fire) f.slit = 0;
    if (sword && K.bane && fate) judged(fate, [['e-me', '你']], x, pop);
    knackHurt(f, u, mine); const got = hullEat(f, u, flipped(K, f, mine), x); hits.push(got > 0 || !mine ? { me: 1, v: hurtMe(f, banked(K, f, got)) } : { me: 1, v: 0, stop: 1, miss: '护盾' }); if ((rose(f, x) || f.hp <= 0 && coreCheat(K, f, x)) && e) e.risen = 1; coreHurt(K, f, o, got, x); brace(K, f, i, got, x, pop); if (got > 0) { opStruck(K, f, i, o, got, x, pop); foeCore(K, f, i, x, pop); quirkHit(K, f, u, f, mine, o, x, pop, -1); }
    if (o.void && f.hp > 0) { f.q = f.q.filter(s => s !== 'me'); x.push(f.dazed ? '你又被定住了，这一轮剩下的招全放不出来' : '你脑子里被塞满了东西，到下一轮结束都动不了'); if (!f.dazed) f.daze = f.dazed = 1; }
    // 雷电咒力：谁碰你，谁身上就沾一层电荷
    if (K.volts && f.hp > 0 && u.hp > 0 && mine) { u.volt = Math.min(VOLT, u.volt + 1); const d = skyfall(K, f, i, x); if (d) { if (e) e.back = d; if (u.hp > 0) { jam(f, i); x.push(`${u.nm}被电麻了，少出一招`); } } }
    // 身上全是电，谁打谁麻手
    if (lit(K, f) && f.amber > 1 && f.hp > 0) { const d = hurtFoe(u, Math.round(mine * .12)); x.push(`${u.nm}碰到你，被电掉${d}血`); if (e) e.back = d; }
  }
  const took = (q, eye) => { const no = q.wall && !foeThru(u, o), key = wheelKey(q, o, affinity(o, u)); const cover = all ? 1 : hareCover(f, q); if (!no && cover < 1) x.push('兔群掩护了' + q.nm + '，伤害降低10%'); const v0 = Math.max(1, Math.round(base * quirkAim(f, u, q) * quirkIn(f, q, u, o, heftCd(o)) * elementScale(f, q, affinity(o, u)) * cover / (q.loose ? k.soft : 1) * adapted(q, key))), v = no ? 0 : wound(q, sword && pure(q) ? bane(fate, v0, q.hp) : v0, o, x, pop, eye, all); if (sword && !no && qk(q).profane) x.push(UNMOVED); if (sword && !no && fate && pure(q)) judged(fate, [[eye, q.nm]], x, pop); if (q.learn && !no) learnt(q, key, wheelKind(q, o, affinity(o, u)) || o.n); if (v) { quirkHurt(K, f, q, u, v, o, x, pop); quirkSplit(q, x); } return no ? { v, stop: 1 } : { v }; };
  for (const j of P) { const q = f.pals[j]; if (j === save || q.hp <= 0) continue; hits.push({ p: j, ...took(q, 'e-p' + j) }); q.slit = o.fire ? 0 : q.slit | (o.slit || 0); if (q.hp <= 0) fallen(f, q, x); }
  if (f.wild?.hp > 0 && inside(f.wild)) { hits.push({ w: 1, ...took(f.wild, 'e-w') }); if (f.wild.hp <= 0) x.push('魔虚罗被打散了，影子又安静了下来'); }
  { const hit = hits.some(h => h.me && h.v > 0); if (hit && u.hp > 0 && f.counter && !o.dom) { x.push(`你回手一拳，${u.nm}掉了${hurtFoe(u, K.punch)}血`); pop.push(['e-f' + i, '反击']); } if (hit && f.hp > 0 && u.hp > 0 && bf(f, 'thorn') && melee(o)) { const d = hurtFoe(u, f.bf.thorn.v || 0); if (d) x.push(`${u.nm}碰到你，自己掉了${d}血`); } hisBuff(K, f, i, o, hit, x, pop); }
  if(u.id==='mahoraga'&&o.n==='重拳')for(const h of hits)if(h.v&&!h.stop)makoraPunch(f,u,h.me?f:h.w?f.wild:f.pals[h.p],x);
  if(o.n==='苍'||o.n==='赫')for(const h of hits)if(h.v&&!h.stop&&(h.me||h.p!==undefined))shiftCell(f,u,h.me?f:f.pals[h.p],o.n==='赫',x);
  resolveElements(K, f, affinity(o, u), hits, x, true);
  if (!fall || o.base) knackFoe(K, f, u, o, hits, fall ? fall.cell : (p || f).cell, x);
  if (area?.kind === 'rush' && u.hp > 0) lunge(f, u, p || f); quirkDone(f, u, o, x); if (K.tr === 'eyes') (f.read ||= {})[o.n] = 1;
  if(hits.some(h=>h.v>0)){
    tenkaBreak(f,u,x);
    if(o.n==='他化自在'&&hits.some(h=>h.me&&h.v>0)){
      const loss=Math.min(f.ce,Math.round(f.ceM*.1));f.ce-=loss;u.ce=Math.min(u.ceM,u.ce+loss);
      f.fguard=Math.min(f.fguard,.75);x.push('被夺去'+loss+'点咒力，下一招减弱')
    }
  }
  retarget(f); done();
}
// 没调伏的魔虚罗站起来的第一掌是冲着主人来的。运气差的当场没命，多半是重伤，少数人躲得开要害。体质越好越不容易死，撑着无下限能挡下这一掌
const maulOf = c => { const p = clamp(.42 - .013 * (c.stats.body || 0), .22, .38) * (blessed(c, 'tough') ? .5 : 1); return { slay: p, maul: (1 - p) * .75, graze: (1 - p) * .25 }; };
const MAUL = { slay: ['当场没命', '你没能扛住这一掌'], maul: ['重伤', '你陷在场边碎石堆里，到下一轮结束都爬不起来'], graze: ['躲开要害', '这一掌擦过你的肩膀，你在场边稳住了身形'] };
function maulAct(K, f, log) {
  if(submerged(f))return;
  const w = f.wild, r = f.fate || 'maul', x = []; f.fate = ''; if (!(w?.hp > 0)) return;
  if (wallUp(f)) { w.turn++; if (log) log.push({ by: 'wild', id: 'maul', n: '重拳', d: '第一掌就朝你拍了过来', k: 'hit', t: 10, x: ['可是停在了你面前一寸，它头顶的法阵转了一格'], pop: [], hits: [{ me: 1, v: 0, stop: 1 }], s: mark(f) }); return; }
  const v = r === 'slay' ? f.hp : r === 'graze' ? Math.round(f.hp * .4) : Math.max(1, f.hp - Math.max(1, Math.min(Math.round(f.hpM * .2), Math.round(f.hp * .6)))); f.guard = 1; hurtMe(f, v); const risen = rose(f, x); if (f.hp <= 0) f.doom = 1; else { x.push('挨完这一下，它转头朝对手走了过去，对手也顾不上你了'); if (r === 'maul') { f.q = f.q.filter(s => s !== 'me'); f.daze = 1; } }
  if (log) log.push({ by: 'wild', id: 'maul', n: MAUL[r][0], d: MAUL[r][1], k: 'hit', t: 12, x, pop: [], hits: [{ me: 1, v }], risen, s: mark(f) });
}
// 打过主人以后就只认对手，谁剩的血多先打谁
function wildPlan(K,f){
  const w=f.wild;
  const choices=foesUp(f).map(i=>{
    const q=f.foes[i],path=walkPath(f,w,q),n=canStride(f,w)?Math.min(path?.length||0,stepsLeft(f,w)):0;
    const step=n?path[n-1]:undefined,origin=step??w.cell;
    return {t:{i},q,step,origin,ready:cellGap(origin,q.cell)===1};
  }).sort((a,b)=>b.ready-a.ready||Number(b.ready||b.step!=null)-Number(a.ready||a.step!=null)||b.q.hp/b.q.hpM-a.q.hp/a.q.hpM);
  const {t,q,step,origin,ready}=choices[0];
  if(!ready)return {t,step,o:enemyWait,zone:[],targets:[]};
  const units=foesUp(f).map(i=>f.foes[i]);
  let best,score=-1;
  for(const o of K.wild){
    if(w.cd[o.id]>0)continue;
    const area=castArea(f,w,o,q,units,origin);
    if(!area.legal)continue;
    const targets=area.hit.map(v=>({i:f.foes.indexOf(v)}));
    const value=targets.reduce((a,b)=>a+wildHit(K,f,b,o),0);
    if(value>score){best={t,step,o,zone:area.cells,targets,range:area.label};score=value}
  }
  return best||{t,step,o:enemyWait,zone:[],targets:[]};
}
function wildHit(K, f, t, o) {
  if(t.me && submerged(f))return 0;
  const w = f.wild, u = t.me ? f : t.p !== undefined ? f.pals[t.p] : f.foes[t.i], wall = t.me ? wallUp(f) : t.p !== undefined ? u.wall : walled(u);
  return wall && w.turn < 2 ? 0 : Math.max(1, Math.round(o.base * (o.id === w.last ? .8 : 1) * heat(f) * (t.me ? f.guard * (geared(f) > 1 ? .7 : 1) : 1)));
}
const wildBane = (K, f, t, o) => o.n === EXOR && (t.me ? K.bane : pure(t.p !== undefined ? f.pals[t.p] : f.foes[t.i]));
function wildAct(K,f,log){
  const w=f.wild;
  if(!(w?.hp>0)||!foesUp(f).length)return;
  const {step,o,targets}=wildPlan(K,f),x=[],pop=[],hits=[],fate=f.fate;
  f.fate='';
  if(step!=null)strideTo(f,w,step);
  for(const j in w.cd)if(w.cd[j])w.cd[j]--;
  if(o===enemyWait){
    if(log)log.push({by:'wild',n:step!=null?'移动':'戒备',d:step!=null?'向对手逼近':'停在原地',k:'ward',t:5,x,pop,hits,s:mark(f)});
    return;
  }
  let stopped=false;
  for(const t of targets){
    const q=f.foes[t.i],v=wildHit(K,f,t,o),judgement=v&&wildBane(K,f,t,o);
    if(!v){hits.push({...t,v:0,stop:1});stopped=true;continue}
    if(judgement&&fate)judged(fate,[['e-f'+t.i,q.nm]],x,pop);
    hits.push({...t,v:hurtFoe(q,judgement?bane(fate,v,q.hp):v)});
    if(o.n==='重拳')makoraPunch(f,w,q,x);
  }
  if(stopped){w.turn++;x.push(w.turn<2?'攻击被挡下，法阵转了一格':'法阵再转一格，已经适应了')}
  if(o.cd)w.cd[o.id]=o.cd;
  w.last=o.id;
  const nm=hits.map(h=>f.foes[h.i].nm).join('、');
  retarget(f);
  if(log)log.push({by:'wild',id:o.id,n:o.n,d:o.d.replace(/你/g,nm),k:o.k,t:o.t,x,pop,hits,s:mark(f)});
}
// 十影宿傩倒下以后换回原身，满血接着打。魔虚罗一倒，十种影法术也跟着断了
function arise(K, f, log) {
  if (!f.two) return; const rec = e => { if (log) log.push({ by: '', pop: [], hits: [], ...e, s: mark(f) }); }, m = f.ten ? f.foes.find(q => q.mako && !q.off && q.hp <= 0) : null, u = f.foes[0], j = u.next, q = f.foes[j];
  if (m) { f.ten = 0; for (const v of f.foes) v.ring = null; rec({ k: 'note', n: '魔虚罗倒下了', x: [u.off || u.hp <= 0 ? '魔虚罗碎在了影子里，宿傩再也用不了十种影法术' : '魔虚罗碎在了影子里，宿傩换回原身以后就用不了十种影法术了'] }); m.off = 2; const a = f.foes.find(q => q.ago && !q.off); if (a) { a.off = 2; if (a.hp > 0) rec({ k: 'note', n: '颚吐散了', x: ['十种影法术断了，颚吐跟着散回了影子里'] }); a.hp = 0; } retarget(f); }
  if (u.off || u.hp > 0) return;
  u.off = 2; u.dom = 0; f.ward = 0; q.off = 0; q.hp = q.hpM; q.cell=u.cell; q.ring = u.ring; u.ring = null; f.at = j; f.n = q.pace; f.r0 = f.r - 1; f.q = f.q.map(s => s.startsWith('f0') ? 'f' + j + s.slice(2) : s);
  rec({ k: 'form', i: j, n: q.nm, x: ['宿傩长出四条手臂和第二张嘴，换回了原身', f.ten ? '魔虚罗还在，十种影法术他接着用' : '魔虚罗没了，他不再用十种影法术'] });
}
// 两轮之间喘口气，能缓回来一点咒力
const BREATH = .08, LAST = 15, endOf = f => f.qi || f.two && !f.foes[0].off ? 99 : LAST + (f.r0 || 0);
function bell(K, f, log) {
  dropMeteors(K,f,log);
  tenkaCheck(K,f,log);
  if(f.hp<=0 || !foesUp(f).length)return;
  const A = foesUp(f), d = openBy(f), rec = (e, hits) => { retarget(f); if (log) log.push({ x: [], ...e, hits, s: mark(f) }); };
  if (f.dom && f.den!=='maou') { const v = Math.round(K.tick * (1 + (lit(K, f) ? BOLT[f.amber] : 0))), hits = A.map(i => { const u = f.foes[i]; if (lit(K, f)) u.volt = Math.min(VOLT, u.volt + 1); if (inDen(f, 'shrine')) u.slit = 3; return { i, v: hurtFoe(u, v) }; }); rec({ by: 'me', n: '必中', d: '的领域还开着，必中又落在了对手身上', k: 'tick', t: 12 }, hits); }
  { const l = foesUp(f).filter(i => f.foes[i].searN), hits = l.map(i => { const u = f.foes[i]; u.searN--; return { i, v: hurtFoe(u, u.searV) }; }); if (l.length) rec({ by: 'me', n: '灼烧', d: '留在对手身上的火还在烧', k: 'tick', fx: 'burn', t: 9 }, hits); }
  for (const g of armed(K, f)) { const h = g.cure && f.hp > 0 ? Math.min(f.hpM - f.hp, Math.round(f.hpM * g.cure)) : 0; if (h) { f.hp += h; rec({ by: 'me', mute: 1, n: g.n, d: `${g.n}贴着的伤口慢慢合上了`, k: 'tick', fx: 'heal', t: 8, h }, [{ me: 1, v: 0 }]); } }
  if (K.ghost && foesUp(f).length) { retarget(f); const u = aimAt(f), v = Math.round(K.ghost.v * .4); if (!walled(u) || K.ghost.thru) rec({ by: 'me', mute: 1, n: K.ghost.n, d: `${K.ghost.n}自己飞了出去，狠狠打在${u.nm}身上`, k: 'tick', t: 18 }, [{ i: f.at, v: hurtFoe(u, v) }]); }
  if (d >= 0 && !(tenkaLive(f)&&!f.tenka.mine&&f.tenka.i===d) && f.foes[d].hp > 0) { const v = Math.round(K.foes[d].ftick * (f.thin || 1)), x = [], hits = [], pop = [], P = palsUp(f); let risen = 0; if (!immune(K, f)) { hits.push({ me: 1, v: hurtMe(f, Math.max(1, Math.round(v * soak(K, f, f.foes[d])))) }); risen = rose(f, x); if (K.foes[d].his.some(o => o.dom && o.slit)) f.slit = 3; } for (const j of P) { const q = f.pals[j], key = 'dom' + d, w = wound(q, Math.max(1, Math.round(v * .7 * K.foes[d].soft * adapted(q, key))), null, x, pop, 'e-p' + j, true); if (q.learn) learnt(q, key, '领域必中'); hits.push({ p: j, v: w }); if (q.hp <= 0) fallen(f, q, x); } if (f.wild?.hp > 0) { const q = f.wild, key = 'dom' + d; const w = wound(q, Math.max(1, Math.round(v * .7 * adapted(q, key))), null, x, pop, 'e-w'); learnt(q, key, '领域必中'); hits.push({ w: 1, v: w }); if (q.hp <= 0) x.push('魔虚罗被打散了，影子又安静了下来'); } if (hits.length) rec({ by: 'foe', i: d, n: '必中', d: '的领域还开着，必中又落在了你身上', k: 'tick', t: 10, x, risen, pop }, hits); }
  fartBell(K, f, rec); buffBell(K, f, rec); quirkBell(K, f, rec); groundBell(K, f, rec); opBell(K, f, rec); arise(K, f, log); quirkFall(K, f, log); if (!foesUp(f).length || f.hp <= 0) return;
  if (f.burn) f.burn--; if (f.amp) f.amp--; if (f.aegis) f.aegis--; for (const u of f.foes) { u.raw = 0; if (u.burn) u.burn--; } if (f.ward && openBy(f) < 0) f.ward--;
  const out = [], pop = [];
  if (K.cores.length) { coreBell(K, f, out, rec); arise(K, f, log); quirkFall(K, f, log); if (!foesUp(f).length || f.hp <= 0) return; }
  const freeShadows=inDen(f,'shadow');
  if (f.dom && !--f.dom) { f.burn = 1; out.push('你的领域散了，术式跟着熔断，这一轮术式用不了'); }
  for (const u of f.foes) if (u.dom && !--u.dom) { scorch(u, 1); f.ward = 0; if (u.hp > 0) out.push(`${u.nm}的领域散了，术式也熔断了`); }
  f.ce = Math.min(f.ceM, f.ce + Math.round(f.ceM * BREATH)); f.foes.forEach((u, i) => { u.ce = Math.min(u.ceM, u.ce + Math.round(u.ceM * BREATH)); if (walled(u)) u.ce = Math.max(0, u.ce - K.foes[i].hold); });
  if (sworn(f, 'one') === 2) { f.vow = { ...f.vow, one: 3 }; f.burn = Math.max(f.burn, 2); }
  if (f.hold) { if (f.burn) { f.hold = 0; out.push('术式熔断，无下限跟着散了，等术式恢复会自己撑回来'); pop.push(['e-me', '无下限散了']); } else if (f.ce < K.hold) { f.hold = f.keep = 0; out.push('咒力撑不住了，你的无下限散了'); pop.push(['e-me', '无下限散了']); } else f.ce -= K.hold; }
  else if (f.keep && !f.burn) { if (f.ce >= K.hold) { f.hold = 1; f.ce -= K.hold; out.push('术式恢复了，无下限又撑了起来'); pop.push(['e-me', '无下限']); } else f.keep = 0; }
  if (K.blood && geared(f)) bleed(K, f, 1, out);
  if (K.regen) f.hp = Math.min(f.hpM, f.hp + Math.round(f.hpM * K.regen));
  for (const p of f.pals) if (p.grand && p.hp > 0) p.hp = Math.min(p.hpM, p.hp + Math.round(p.hpM * .08));
  if (f.rika > 0) { const i = foesUp(f)[0]; if (i !== undefined) out.push(`怨灵一爪拍在${f.foes[i].nm}身上，掉了${hurtFoe(f.foes[i], K.rika)}血`); f.rika--; }
  if (f.king > 0) f.king--;
  if (K.ceGen) f.ce = Math.min(f.ceM, f.ce + Math.round(f.ceM * K.ceGen));
  if(!inDen(f,'shadow'))packThin(f,out);
  if(!freeShadows&&packOf(f).length)settleShadows(K,f,out);
  if (K.hpGen && f.hp > 0) f.hp = Math.min(f.hpM, f.hp + Math.round(f.hpM * K.hpGen));
  f.evade = f.counter = 0; if (f.fly) f.fly--;
  if (f.apBroken === f.r) out.push('重击打断了你的蓄力');
  if (f.apCharge && f.apCharge.r <= f.r) delete f.apCharge;
  f.ap = f.apMax = Math.max(2, 6 + (f.apCarry || 0) + (geared(f) ? 1 : 0) - (f.apLoss || 0) - (f.lost?.hand || 0)); if (f.apLoss) out.push(f.apLoss > 0 ? `这一轮少${f.apLoss}点行动点` : `这一轮多${-f.apLoss}点行动点`); f.apLoss = 0;
  if(submerged(f))out.push('你从影子里现身了');
  f.turnActions=0;
  f.apCarry = 0; f.apZero = {};
  for(const j of palsUp(f)){
    const q=f.pals[j];
    if(q.id!=='k_hare')continue;
    setHares(q,hareCount(q)*2);
    out.push('脱兔复制到'+q.hares+'只');
    pop.push(['e-p'+j,'×'+q.hares]);
  }
  if(!tenkaLive(f))delete f.tenka;
  f.r++; f.dash = 0; f.multi = K.casts; f.chain = ''; if (f.daze) out.push('你还动不了'); readySwap(f); f.q = lineup(f);
  if (log) log.push({ by: '', k: 'bell', n: `第${f.r}轮`, x: out, pop, hits: [], s: mark(f) });
}
// 下一个要动的人会不会撞上得转盘的事。会的话先把架势摆出来，等盘转完再接着打
function stake(K, f, s, log) {
  const wait = (ask, e, i) => { if (log) { const m = mark(f); if (i !== undefined) m.foes[i].dom = 2; log.push({ x: [], hits: [], pend: 1, ...e, s: m }); } f.ask = ask; return 1; }, raise = by => ({ ...by, n: EXOR, d: '举起了退魔之剑，剑身上裹满了正能量', k: 'cut', t: 12 });
  if (s === 'x') return f.wild?.hp > 0 && !submerged(f) && !wallUp(f) ? wait({ k: 'maul' }, { by: 'wild', n: '冲击', d: '掌力震碎了脚下的地面', k: 'hit', t: 12 }) : 0;
  if (s === 'w') { const w = f.wild; if (!(w?.hp > 0) || !foesUp(f).length) return 0; const {t,o}=wildPlan(K,f); return wildBane(K, f, t, o) && wildHit(K, f, t, o) ? wait({ k: 'bane', on: t.me ? '你' : t.p !== undefined ? f.pals[t.p].nm : f.foes[t.i].nm }, raise({ by: 'wild' })) : 0; }
  if (s[0] === 'p') { const i = +s.slice(1), p = f.pals[i]; if (!palOk(f, i) || !p.learn || !foesUp(f).length) return 0; retarget(f); const o = palPick(K, f, p), L = o.n === EXOR && !palStride(f,p,aimAt(f),o)?.wait ? aims(K, f, o,p,palStride(f,p,aimAt(f),o)?.cell).filter(j => pure(f.foes[j]) && !palStop(f, p, o, f.foes[j])) : []; return L.length ? wait({ k: 'bane', on: listOf(L.map(j => f.foes[j].nm)) }, raise({ by: 'pal', i })) : 0; }
  const [a, b] = s.slice(1).split('>'), i = +a, u = f.foes[i]; if (!(u.hp > 0)) return 0;
  if (f.qi && qiOf(f).foe) { const z = qiOf(f).stake?.(K, f, i); return z ? wait({ k: 'qi', i, t: z.t, L: z.L, say: z.say }, { by: 'foe', i, ...(z.mute ? { mute: 1 } : {}), n: z.n, d: z.d, k: z.k || 'hit', t: 12 }) : 0; }
  const {o,to,step}=enemyDecision(K,f,i,b),p=to==='w'?f.wild:f.pals[to];
  if (o.dom && f.dom) return wait({ k: 'clash', i }, { by: 'foe', i, n: o.n, d: o.d, k: 'dom', t: o.t }, i);
  if (o.n !== EXOR || approachPlan(f,u,p||f,o)?.wait) return 0; const zone=hostileArea(f,i,o,to,step), L = [...(zone.hit.includes(f) && !submerged(f) && K.bane && onMe(K, f, i, o) ? ['你'] : []), ...zone.hit.filter(q=>q!==f&&pure(q)).map(q => q.nm)];
  return L.length ? wait({ k: 'bane', on: listOf(L) }, raise({ by: 'foe', i })) : 0;
}
// 一直走到又轮到你，或者分出胜负。返回 2 是停下来等转盘
const shareOf = l => sum(l.map(u => u.off === 1 ? u.hpM : u.hp)) / sum(l.map(u => u.hpM));
function flow(K, f, log) {
  for (let g = 0; g < 120; g++) {
    arise(K, f, log); quirkFall(K, f, log); settleCells(f); { const z = qiOver(K, f, log); if (z) { if (z > 0) f.hp = Math.max(1, f.hp); return z; } } if (!foesUp(f).length && !qiOf(f)?.stay) { f.hp = Math.max(1, f.hp); return 1; }
    if (f.hp <= 0) {
      if (!K.revive || f.revived) return -1;
      f.revived = 1; f.hp = Math.round(f.hpM * K.revive);
      if (log) log.push({ by: 'me', n: K.tr === 'spare' ? '换一具身体' : '重新站起来', d: K.tr === 'spare' ? '核从破掉的身体里转进了备用的那一具' : '顺着灵魂的形状，肉体又长了回来', k: 'heal', t: 12, x: [], hits: [], full: 1, s: mark(f) });
    }
    const s = f.q[0];
    if (s === undefined) { if (f.film) { filmEnd(K, f, log); continue; } if(K.forecast)return 0; if (f.qi) { qiBell(K, f, log); settleCells(f); const z = qiOver(K, f, log); if (z) return z; } bell(K, f, log); if (f.r > endOf(f) && foesUp(f).length && f.hp > 0) return !f.foes.some(u=>u.regrow&&u.hp>0)&&f.hp / f.hpM >= shareOf(f.foes) ? 1 : -1; continue; }
    if (s === 'me') { if (K.rt === 'brain' && f.burn) { f.burn = 0; if (log) log.push({ by: 'me', n: '烧不坏的脑子', d: '烧坏的脑子自己长好了，术式又能用了', k: 'fix', t: 12, x: [], hits: [], full: 1, s: mark(f) }); } return 0; }
    if(s[0]==='p'){
      const p=f.pals[+s.slice(1)];
      if(p && SK[p.id] && !p.command && !p.autoAct && p.eager!==f.r){
        f.q.shift();
        if(p.hp>0&&!p.off)for(const k in p.cd)if(p.cd[k]>0)p.cd[k]--;
        continue;
      }
    }
    if (s[0] === 'f') {
      const j=parseInt(s.slice(1),10);
      patchUp(K,f,j,log);foeVow(K,f,j,log);
    }
    if (K.spin && !f.fate && stake(K, f, s, log)) return 2;
    let wildTrace;
    if(K.forecast&&f.wild?.hp>0&&(s==='x'||s==='w')){
      const a=s==='w'?wildPlan(K,f):null,t=a?f.foes[a.t.i]:f;
      wildTrace={path:intentPath(f,f.wild,a?.step),zone:a?a.zone:[f.cell],aimCell:t.cell,to:a?t.nm:'你'};
    }
    const traceStart=log?.length, stood=f.film&&{at:f.cell,hp:f.hp};
    f.q.shift(); if (s === 'x') maulAct(K, f, log); else if (s === 'w') wildAct(K, f, log); else if (s[0] === 'p') palAct(K, f, +s.slice(1), log); else { const [a, b] = s.slice(1).split('>'); foeAct(K, f, +a, b, log); }
    if(wildTrace&&log.length>traceStart)log[traceStart].trace=wildTrace;
    if(stood)filmAfter(K,f,stood,log);
    f.fate = '';
  }
  return -1;
}
const take1 = (K, f, id, log) => { if(id.startsWith('pet_'))return commandPet(K,f,id,log); if(id.startsWith('qi_'))return qiDo(K,f,id,log);
  fzOn(K, id, f); const o = K.on[id]; if (!o) throw Error('没有这一招 ' + id); if (o.op && !o.p) { const t = opBest(K, f, o); if (!t) throw Error('没有选法 ' + id); return take1(K, f, t.id, log); } const rival = o.dom ? openBy(f) : -1;
  const a = apInfo(K, f, o);
  if (apBlock(K,f,o)) throw Error('行动点不足或本轮已用 ' + id);
  if(o.walk) return takeStep(K,f,o,log);
  const count=summonCount(K,f,o);
  if(count){
    const slots=summonSlots(f);
    const cells=K.requestedCells||slots.sort((a,b)=>spawnPreference(f,a,o)-spawnPreference(f,b,o)).slice(0,count);
    if(cells.length!==count||new Set(cells).size!==count||cells.some(i=>!slots.includes(i)))throw Error('召唤落点无效');
    K.spawn=cells;
  }
  if (o.pass || o.recall || a.charge) return apSpecial(K, f, o, log, a);
  if (K.spin && !f.fate && rival >= 0) { f.ask = { k: 'clash', me: id, i: rival }; if (log) log.push({ by: 'me', id, n: o.full, d: o.d, k: 'dom', t: o.t, x: [], hits: [], pend: 1, den: o.den, s: { ...mark(f), dom: 2, den: o.den } }); return 2; }
  const boost = a.boost && [1,2,3].includes(K.ritual) && a.cost + K.ritual <= apLeft(f) ? K.ritual : 0;
  f.ap = apLeft(f) - a.cost - boost;
  if (o.rest) f.restRound = f.r;
  if (!a.cost) f.apZero = { ...f.apZero, [id]: f.r };
  if (a.ready || a.cost) delete f.apCharge;
  if (o.ar === 'frame' && !o.film && f.apFrame === f.r && f.apRefund !== f.r) {
    f.ap++; f.apRefund = f.r;
  }
  if (a.cost || o.ar === 'frame') f.apFrame = o.ar === 'frame' ? f.r : 0;
  K.spentMove = id; K.paidAP = a.cost;
  const start = log?.length || 0;
  if (boost) K.on[id] = { ...o, base: Math.round(o.base * AP_GAIN[boost]),
    ...(o.n0==='苍' && boost>=2 ? {full:'苍·最大输出',pull:1,d:'念完咒词，把苍开到最大，对面站好的人全被扯乱了'} : {}) };
  K.apAfter=f.ap;
  act(K, f, id, log);delete K.apAfter;
  if (boost) {
    K.on[id] = o;
    if (log?.[start]) log[start].x.push(AP_RITUAL[boost] + '，威力提高' + Math.round((AP_GAIN[boost] - 1) * 100) + '%');
  }
  if (a.cost) { const i = f.q.indexOf('me'); if (i >= 0) f.q.splice(i, 1); }
  if(o.hideInShadow)f.apCarry=0;
  const pack=o.pack?packOf(f).map(j=>'p'+j):[];
  for(const token of pack){
    const pet=f.pals[+token.slice(1)];
    pet.command=palPick(K,f,pet).id;
  }
  for(const t of pack){const j=f.q.indexOf(t);if(j>=0)f.q.splice(j,1)}
  return apFinish(K,f,log,!!o.hideInShadow||!!o.wait,true,pack); };

/* ---------- 替你出招 ---------- */
// 往前看一步，结合战场位置、式神指令和下一次反击挑选行动
// 式神越多，后来的那只越不值得再花一大笔咒力
const BEASTW = [.14, .12];
function rank1(K, f) {
  const a = f.hp / f.hpM, b = shareOf(f.foes), heal = K.on.mend, u = aimAt(f), gone = f.foes.filter(u => u.hp <= 0 && u.off !== 1).length / f.foes.length, w = u.hpM / sum(f.foes.map(u => u.hpM));
  let s = coreWorth(K, f) + 1.5 * a - 1.7 * b + .22 * gone + (a < .25 ? -.35 * (.25 - a) * 4 : 0);
  if (f.ceM) s += .5 * Math.min(1, f.ce / f.ceM) + (heal && f.ce > price(f, heal) ? .22 * healOf(f, heal) : 0);
  s += .12 * (f.evade || 0) + .1 * (f.counter || 0) + .02 * (f.fly || 0) + (f.king > 0 ? .35 : 0) + (f.rika > 0 ? .35 : 0); s += f.burn && K.art ? (K.fixN > f.fix ? -.04 : -.2) : 0; s += .14 * f.foes.filter(u => u.burn && u.hp > 0).length / f.foes.length; s += f.dom ? .24 : 0; s -= openBy(f) >= 0 && !f.ward ? .3 : 0;
  const on = f.pals.filter(p => p.hp > 0 && !p.off), well = p => {
    const health=.4+.6*p.hp/p.hpM;
    if(!SK[p.id]||!ringOf(u))return health;
    const left=Math.max(0,...K.pal(p).map(m=>adapted(u,petKey(p,m))));
    return health*(.12+.88*left);
  }, kin = on.filter(p => SK[p.id]).map(p => well(p) * (BEASTW[0] + BEASTW[1] * p.p)
    * (['k_hare','k_dog'].includes(p.id) && on.some(q=>q.id===p.id && (q.no||1)<(p.no||1)) ? .25 : 1)).sort((a, b) => b - a); s += (.2 * sum(on.filter(p => !SK[p.id]).map(well)) + sum(kin.map((v, i) => v * [1, .8, .5, .3][i] || 0)) * clamp(b * 1.6, .3, 1)) * (f.r < 4 ? 1 : .5); if (K.fire && u.hp > 0) s += .75 * Math.min(u.hp, K.fire) / sum(f.foes.map(u => u.hpM)) * [0, .3, .3, 1][u.slit];
  if (f.wild?.hp > 0) s += .35 * (b - a); if (f.amp && f.foes.some(walled)) s += .14;
  return s + knackWorth(K, f) + opWorth(K, f) + buffWorth(f) - sum(f.foes.filter(u => u.hp > 0).map(buffWorth)) / f.foes.length + (f.rise > 1 ? .1 : 0) + .14 * (1 - f.guard) + .1 * (f.aegis || 0) + .03 * (f.liftN || 0) + .07 * f.foes.filter(u => u.weak < 1 && u.hp > 0).length / f.foes.length + (f.fguard < 1 ? -.05 : 0) + .4 * (f.scale || 0) + (f.blue ? .28 : 0) + (K.blood ? .03 * (f.bag || 0) + .04 * (f.make || 0) : 0) + Math.min(2, f.zone) * .025 + (K.amber ? .3 * f.amber : 0) + w * (.03 * u.volt + .09 * u.crack + 1.5 * u.searN * u.searV / u.hpM + .12 * u.numb);
}
// 对手不止一个的时候，单体的招还要想好打谁，写成 招@第几个
// 托管只提交玩家自己能点的指令。不会改式神的自动开关或留守状态。
function suggestPosition(K,f){
  const t=aimAt(f),steps=fieldSteps(f).filter(a=>a.cell!=null);
  let best,score=0;
  for(const a of steps){
    const u=a.walk==='me'?f:f.pals[+a.walk.slice(1)];
    if(!u||u.stay||u!==f&&!SK[u.id]||u===f&&f.apCharge)continue;
    const risk=dangerCost(f,u.cell),safe=dangerCost(f,a.cell);
    const gain=risk-safe;
    if(!risk||safe>=2.2)continue;
    // 牺牲两次行动去救式神通常得不偿失，优先指挥它本轮先出手。
    if(u!==f&&(safe>0||f.q.includes(a.walk)&&!u.autoAct))continue;
    const before=cellGap(u.cell,t.cell),after=cellGap(a.cell,t.cell);
    const rating=gain*(u===f?3:1)+(before-after)*.025-a.ap.cost*.5-a.steps*.01;
    if(u!==f&&(apLeft(f)<=2||f.hp<f.hpM*.4))continue;
    if(gain>.12&&rating>score){best=a;score=rating}
  }
  return best;
}
function suggestPet(K,f){
  const t=aimAt(f);
  let best,score=0;
  for(const a of petOrders(K,f)){
    if(a.off)continue;
    const p=f.pals[a.pet],m=K.pal(p).find(q=>q.id===a.move);
    if(palStop(f,p,m,t)&&!p.learn)continue;
    const score1=a.damage*(a.ap.cost ? .65 : 1)*(1+.5*(a.count-1))
      *(has(p,'k_nue')&&!t.shocked&&repliesLeft(f)?2:1)
      *(has(p,'k_elephant')&&!(t.wetUntil>=f.r)&&inPack(f,'k_nue')?3:1);
    if(score1>score){best=a;score=score1}
  }
  return best;
}
// 对付再生：先用脱兔把目标引到边线，留住还没适应的直撞，随后集火。
function ritualAttack(K,f){
  const t=aimAt(f);
  if(!t?.regrow||foesUp(f).length!==1||f.apCharge||submerged(f))return;
  const idx=id=>packOf(f).find(j=>f.pals[j].id===id);
  const call=id=>K.mine.find(m=>m.join===id&&!block(K,f,m)&&!apInfo(K,f,m).charge);
  const deploy=(m,cell)=>m&&cell!=null?m.id+'@'+f.at+'@0@'+cell:undefined;
  const slots=summonSlots(f),gap=x=>cellGap(x,t.cell),near=x=>cellGap(x,f.cell);
  const best=(a,score)=>a.slice().sort((x,y)=>score(y)-score(x))[0];
  const ox=idx('k_ox'),rabbit=idx('k_hare'),bird=idx('k_nue');
  // 有式神贴着它，它就先打式神，趁这时候退开
  if(gap(f.cell)<=2&&packOf(f).some(j=>gap(f.pals[j].cell)<=1)){
    const back=best(fieldSteps(f).filter(o=>o.walk==='me'&&o.cell!=null&&!o.ap.cost),o=>gap(o.cell));
    if(back&&gap(back.cell)>gap(f.cell))return back.id;
  }
  if(f.r===1&&ox==null&&call('k_ox')&&apLeft(f)>=4){
    if(rabbit==null&&call('k_hare')){
      // 用与棋盘相同的追击判定挑出能把目标引到边缘的召唤格。
      const g=cloneF(f),q=K.recruit('k_hare'),j=g.pals.push(q)-1;
      const valid=slots.filter(x=>{
        q.cell=x;
        const moves=Array.from(strideMap(g,q,walkAllowance(g,q)).keys(),cell=>({cell,ap:{cost:0}}));
        return hareLures(K,g,j,moves).length;
      });
      return deploy(call('k_hare'),best(valid.length?valid:slots,x=>-gap(x)*10-Math.floor(x/6)));
    }
    if(rabbit!=null){
      const b=f.pals[rabbit];
      const steps=fieldSteps(f).filter(o=>o.walk==='p'+rabbit&&o.cell!=null&&!o.ap.cost&&gap(o.cell)<=gap(f.cell));
      const edge=x=>Math.min(x%6,5-x%6,Math.floor(x/6),boardRows-1-Math.floor(x/6));
      const edges=hareLures(K,f,rabbit,steps);
      const lure=best(edges.length?steps.filter(o=>edges.includes(o.cell)):steps,o=>-edge(o.cell)*20-gap(o.cell)*2-Math.abs(o.cell%6-t.cell%6));
      if(lure&&edge(lure.cell)<edge(b.cell))return lure.id;
      return deploy(call('k_ox'),best(slots,x=>gap(x)*10+cellGap(x,b.cell)*3-x%6+Math.abs(Math.floor(x/6)-Math.floor(b.cell/6))));
    }
  }
  if(ox==null||!f.q.includes('p'+ox))return;
  const p=f.pals[ox],attack=()=>petOrders(K,f).find(o=>o.pet===ox&&o.n==='直撞'&&!o.off&&o.damage);
  if(f.r===1&&rabbit!=null&&gap(f.pals[rabbit].cell)<=gap(f.cell)){
    if(bird==null&&call('k_nue'))return deploy(call('k_nue'),best(slots,x=>gap(x)*10-Math.abs(Math.floor(x/6)-Math.floor(f.cell/6))));
    if(gap(p.cell)>1)return 'apEnd';
  }
  if(!attack()&&p.movedRound===f.r)return;
  // 从合法走位里选无遮挡、冲程最长的起点。落点随战局变化。
  const ray=x=>oxLine(f,p,t,x);
  const steps=fieldSteps(f).filter(o=>o.walk==='p'+ox&&o.cell!=null&&!o.ap.cost&&!ray(o.cell).wait);
  const launch=best(steps,o=>gap(o.cell));
  if(launch&&gap(launch.cell)>(ray(p.cell).wait?0:gap(p.cell)))return launch.id;
  const hit=attack();if(!hit)return;
  if(hit.damage>=t.hp)return hit.id;
  const lane=[...hit.line,hit.setup],open=slots.filter(x=>!lane.includes(x));
  if(hit.line.length>=3){
    const finisher=idx('k_tiger')==null&&call('k_tiger')||bird==null&&call('k_nue');
    if(finisher&&apLeft(f)>apInfo(K,f,finisher).cost&&open.length)
      return deploy(finisher,best(open,x=>-gap(x)*10+Math.abs(x%6-t.cell%6)));
    const pin=K.mine.find(m=>m.bindShadow&&!block(K,f,m));
    if(pin&&!(t.pinUntil>=f.r)&&apLeft(f)>apInfo(K,f,pin).cost)return pin.id;
    return hit.id;
  }
}
function advise(K, f) {
  if(f.chooseRecall)return K.mine.filter(o=>o.recall).sort((a,b)=>{
    const value=o=>sum(packOf(f).filter(i=>f.pals[i].id===o.recall).map(i=>f.pals[i].hp/f.pals[i].hpM))/Math.max(1,shadowBill(K,f)-shadowBill(K,f,o.recall));
    return value(a)-value(b);
  })[0].id;
  if(f.qi&&qiOf(f).foe)return qiBest(K,f);
  if(aimAt(f)?.regrow){
    const pets=petOrders(K,f).filter(o=>!o.off&&o.damage>0);
    const lethal=pets.filter(o=>o.damage>=aimAt(f).hp).sort((a,b)=>a.damage-b.damage)[0];
    if(lethal)return lethal.id;
    if(aimAt(f).hp<aimAt(f).hpM*.4&&pets.length)return pets.sort((a,b)=>b.damage-a.damage)[0].id;
  }
  const ritual=ritualAttack(K,f);if(ritual)return ritual;
  // 先判断能否直接收掉最后一个目标，再考虑避险或防御。
  if(foesUp(f).length===1&&!aimAt(f).next){
    const t=aimAt(f);
    const kill=K.mine.filter(o=>o.base&&!o.op&&!o.uzu&&!o.dom&&!o.life&&!isLate(o)&&!o.fuseAsk&&
      !o.join&&!block(K,f,o)&&!apInfo(K,f,o).charge&&Math.min(topOf(t,o),power1(K,f,o,t))>=t.hp)
      .sort((a,b)=>price(f,a)-price(f,b))[0];
    if(kill)return kill.id;
    // 走两步就能收掉的，先走过去
    for(const o of K.mine){
      if(!o.base||o.op||o.uzu||o.dom||o.life||isLate(o)||o.fuseAsk||o.join||f.apCharge||!/^还差/.test(block(K,f,o)))continue;
      const way=wayIn(f,o);if(!way)continue;const g=cloneF(f),id=stepIn(g,way);
      if(!block(K,g,o)&&!apInfo(K,g,o).charge&&Math.min(topOf(t,o),power1(K,g,o,aimAt(g)))>=t.hp)return id;
    }
  }
  const dodge=suggestPosition(K,f);
  if(dodge&&dodge.walk==='me')return dodge.id;
  const shadow=K.mine.find(o=>o.hideInShadow);
  if(dangerCost(f,f.cell)>=9&&shadow&&!block(K,f,shadow))return shadow.id;
  if(dodge&&dangerCost(f,f.cell)<9)return dodge.id;
  { const own = jarAdvise(K, f) || opFirst(K, f); if (own) return own; }
  const pet=suggestPet(K,f);
  if(pet)return pet.id;
  { const own = filmAdvise(K, f); if (own) return own; }

  if (f.burn && K.on.fix && !block(K, f, K.on.fix) && f.ce - K.on.fix.cost > f.ceM * .16) return 'fix';
  // 无下限撑不撑：这一轮不撑要挨多少，撑着要烧多少
  const wall = K.mine.find(o => o.hold);
  if (wall && !block(K, f, wall)) {
    const g = cloneF(f), due = on => { g.hold = on; let v = 0; for (const s of g.q) if (/^f\d+$/.test(s)) { const i=+s.slice(1);if(g.foes[i].hp<=0)continue;const {o,to,step}=enemyDecision(K,g,i); if (o.base && hostileArea(g,i,o,to,step).hit.includes(g) && !o.heal && !o.call && !(o.dom && immune(K, g))) v += onMe(K, g, i, o); } return v / g.hpM; }, save = due(0) - due(1), burn = K.hold / Math.max(1, f.ceM);
    if (f.hold ? save < .03 && burn > .06 && f.q.some(s => s[0] === 'f') : save > .05 && save > burn * .45 && f.ce > K.hold * 1.3) return wall.id;
  }
  // 大战里一场一次的变身先开出来
  const big = f.big && K.mine.find(o => (o.king || o.rika) && !block(K, f, o)); if (big) return big.id;
  let id='apEnd',top=-1e9;const A=foesUp(f);
  const consider=(key,g,extra=0,via='',k=K)=>{
    const w=take1({...k},g,key);
    const s=w?w*50+g.hp/g.hpM-g.r*.2-shareOf(g.foes)*5:rank1(K,g)+extra;
    if(s>top){top=s;id=via||key}
  };
  opAdvise(K,f,consider);
  if(pet)consider(pet.id,cloneF(f),.05);
  for(const o of fieldSteps(f)){
    if(o.cell==null||o.walk!=='me'||f.apCharge||dangerCost(f,o.cell)>dangerCost(f,f.cell))continue;
    const t=aimAt(f),gap=cellGap(f.cell,t.cell),after=cellGap(o.cell,t.cell);
    if(after>=gap||!K.mine.some(m=>contactMove(m)&&!m.cost)||K.mine.some(m=>m.base&&!contactMove(m)&&!block(K,f,m)))continue;
    consider(o.id,cloneF(f),.04);
  }
  if (K.film && !f.burn && !f.film && !filmLater(K, f)) { const L = filmBest(K, f, 'n', filmSeats(f, K), apLeft(f) * FILM.per); if (L) { const key = filmId(L, filmQuick(K, f)); filmOn(K, key); if (K.on[key] && !block(K, f, K.on[key])) consider(key, cloneF(f)); } }
  for (const o of K.mine) for (const i of A.length > 1 && o.base && !reachAll(K, f, o) || o.zap || o.all ? A : [f.at]) {
    // 保留手动掩护。自动召唤只在至少一个敌人还会受伤时花点数。
    if(['k_hare','k_dog'].includes(o.join)&&A.every(j=>adapted(f.foes[j],o.join==='k_hare'?'k:打击':'k:斩击')<.2))continue;
    // 一辈子只能用一次的招，不会替你浪费在小仗上
    const g = cloneF(f); let via = ''; g.at = i; if (o.op || o.recall || o.hold || o.wild || o.uzu || o.jarOut || o.gulp || o.film || o.free || o.fuseAsk || o.life && !(f.big && f.F > K.pow - 1)) continue;
    // 差几格的，算上先走过去那一步
    const no = block(K, g, o); if (no) { const way = !f.apCharge && /^还差\d/.test(no) && wayIn(g, o); if (!way) continue; via = stepIn(g, way); if (block(K, g, o)) continue; }
    const before=g.pals.length;
    const see = h => { const w = take1({...K}, h, o.id);
      let fresh=0;
      if(o.join&&SK[o.join]&&ringOf(aimAt(f))){
        const p=h.pals[before],t=aimAt(f);
        if(p){
          const value=Math.max(0,...K.pal(p).map(m=>m.base*adapted(t,petKey(p,m))));
          fresh=value ? Math.min(.32,value*3/t.hpM)*(inPack(f,p.id) ? .15 : 1) : -.32;
        }
      }
      const broke = o.join && SK[o.join] && !w && h.r === f.r && shadowBill(K, h) > h.ce ? .5 : 0;
      return w ? w * 50 + h.hp / h.hpM - h.r * .2 - shareOf(h.foes) * 5 : rank1(K, h) + fresh - broke + (isLate(o) ? (isMeteor(o)||pinnedHere(g,aimAt(g))?.8:.45)*power1(K,g,o)/aimAt(g).hpM:0) - (dangerCost(f,h.cell)>=9&&h.r===f.r&&!submerged(h) ? .38:0); }, d = o.dom ? openBy(g) : -1, odds = d >= 0 && clashOdds(K.domS + o.inv, K.foes[d].domS), s = odds ? sum(Object.keys(odds).map(r => { const h = cloneF(g); h.fate = r; return odds[r] * see(h); })) : see(g); if (s > top) { top = s; id = via || o.id + (A.length > 1 ? '@' + i : ''); }
  }
  return id;
}
/* ---------- 接进剧情 ---------- */
// 眼下能出的招，用不了的也列着，写上为什么
const RANK = { art: 0, bolt: 0, amber: 0, fire: 0, dom: 1, fix: 2, heal: 3, dark: 5, hit: 6, cut: 6, rise: 7, ward: 7, holy: 8, call: 9 }, rankOf = o => o.form || o.hold || o.blue ? -1 : o.id === 'rest' ? 4 : /^[mbw]\d|^(ext|max|rev)$/.test(o.id) ? 0 : o.k === 'art' ? 7 : RANK[o.k] ?? 7;
// 按钮上只写一个最要紧的词，长说明按住才看得到
function tagOf(K, f, o, ch) {
  if(o.hideInShadow)return '免疫·结束';
  if (o.gulp) return '收进肚子'; if (o.jarOut) return '挑一只'; if (o.uzu) return '挑咒灵'; if (o.film) return '排动作'; if (o.drawn) return '仅一次';
  if (o.pull) return '牵引';
  if (o.void && domRival(K,f)>=0) return '对抗'+Math.round(clashOdds(K.domS+o.inv,K.foes[domRival(K,f)].domS).win*100)+'%';
  if (o.vow) return VOW[o.vow].tg; if (tied(f, o)) return apInfo(K,f,o).cost ? '咒力省40%' : '连携'; { const t = coreTag(K, f, o, aimAt(f)); if (t && !o.quick) return t; } if (o.quirk) return o.first && !(f.dash & o.first) ? '不占招' : o.tg;
  const d = domRival(K, f), u = aimAt(f), heals = K.foes[f.at].his.some(q => q.heal);
  if (o.hold) return f.hold ? '停止维持' : `每轮${K.hold}`; if (o.wild) return '会先打你'; if (o.thru && !o.dom && f.foes.some(walled)) return '打得穿';
  if (o.fuseAsk) return '挑材料'; if (o.join) return SK[o.join] && f.pals.some(p => p.id === o.join && p.hp > 0 && !p.off) ? '再来一只' : SK[o.join]?.tg || '上场'; if (o.pack) return '再打一轮'; if (o.dom) return d >= 0 ? `胜${Math.round(clashOdds(K.domS + o.inv, K.foes[d].domS).win * 100)}%` : o.void ? '定住' : o.den === 'shadow' ? '重复召唤' : o.den==='maou'?'朱印合围':'必中';
  if (o.evade) return '躲一下'; if (o.counter) return `还${K.punch}血`; if (o.fly) return '先出招'; if (o.king || o.rika) return '不占招'; if (o.blue) return '拳脚+50%'; if (o.gear) return '强化'; if (o.need) return '回复'; if (o.id === 'mend') return o.first && !(f.dash & o.first) ? '不占招' : ''; if (o.aid) return f.pals[aidWho(f)]?.hp > 0 ? '回血' : '拉起来';
  if (o.form) return o.life ? '仅一次' : f.amber < 3 ? '附魔' : '电荷'; if (o.slit && K.fire) return u.slit & o.slit ? '' : '调理';
  if (o.zap) return u.volt ? '引爆' : ''; if (o.all) return '电麻'; if (o.volt && ch && u.volt < VOLT) return '电荷';
  if (o.rest) return f.ceM ? '回咒力' : '减伤'; if (o.ward && d >= 0) return '挡必中'; if (o.glove) return '手甲'; if (o.soul) return heals ? '断回血' : '';
  return [['sear', '灼烧'], ['crack', '碎骨'], ['quick', '不占招'], ['fry', '烧咒力'], ['seal', '封术式'], ['drain', '吸咒力'], ['fill', '回满'], ['weak', '削弱'], ['guard', '减伤'], ['rise', '蓄力'], ['after', '蓄力']].find(x => o[x[0]])?.[1] || AIL[buffOf(o)]?.n || (o.heal ? '回血' : o.life || o.once && !o.help ? '仅一次' : '');
}
const nick = n => n.replace(/^援护·/, '').replace('当场立下束缚', '立下束缚');
// 四页：术式、拳脚、辅助、队友
const groupOf = o => o.hideInShadow ? 0 : o.vow ? o.gi : o.relic || o.lift ? 4 : o.hold || o.blue ? o.gi || 0 : o.help ? 3 : o.k === 'heal' || o.k === 'fix' || o.k === 'ward' || o.k === 'rise' || o.id === 'amplify' ? 2 : o.gi ? o.gi : isTech(o.id) || o.k === 'art' || o.k === 'holy' ? 0 : 1;
function menu(c, K, f) {
  if(f.chooseRecall)return K.mine.filter(m=>m.recall).map(m=>({...m,s:m.n,g:3,w:1,ap:{cost:0},tag:'免行动',tip:'咒力不够了，挑一只式神收回去'}));
  const L = [], u = aimAt(f), A = foesUp(f).length, d = domRival(K, f);
  // 贴着打的招要站到哪一格，棋盘上标「近」
  const to9 = pinnedHere(f, f) || submerged(f) ? null : walkPath(f, f, aimAt(f)), by9 = to9?.length && to9.length <= walkAllowance(f, f) ? to9.at(-1) : undefined;
  for (const o of [...K.mine].sort((a, b) => rankOf(a) - rankOf(b))) {
    const off = block(K, f, o); if (off === '-') continue;
    if (o.op) { L.push(opCard(c, K, f, o, off)); continue; }
    // 按住招式牌看到的说明分三段：does 是这一招会怎么样，reach 是打得到哪儿，mind 是还要留神什么。每段里一句说一件事，照平常说话写，别写成说明书
    const cost = Math.round(price(f, o) * coreCost(K, f, o)), ap = apInfo(K, f, o),area=friendlyArea(f,f,o),all=!!o.base&&area.area,n=area.hit.length, P = x => Math.round(x * 100) + '%', bare = !o.quirk && !o.glove;
    const does = [], reach = [], mind = coreTip(K, f, o, u), next = [], den = inDen(f, 'shadow');
    if (DEED[o.n0||o.n]) { const [say, up] = deedSay(DEED[o.n0||o.n],f.st,o.way); does.push(say); if (up) next.push(up); }
    if (o.wild) { const q = maulOf(c); does.push(wallUp(f) ? '它不认主人，第一掌朝你来，好在你撑着无下限能挡下来，往后它只打对手，对手也只顾得上打它' : `它不认主人，出场先把你拍到场边，${P(q.slay)}当场没命，${P(q.maul)}重伤，${P(q.graze)}躲开要害。挨完这一下它才去打对手，对手也只顾得上打它`); }
    if (o.hold) { does.push(f.hold ? '收起来以后不再扣咒力，一轮只能收放一回' : `每一轮扣${K.hold}咒力，撑着的时候只有领域和专门破术式的招碰得到你`); if (!f.hold) mind.push('咒力不够或者术式熔断就会散，对手要是适应了也挡不住'); }
    if (o.void) { does.push('中了的人到下一轮结束都动不了，再开第二次就只定得住这一轮'); mind.push('没有咒力的人定不住'); }
    if (o.base) { const a = myAffinity(K, f, o); if (elementTips[a] && (a !== '物理' || u.brittleUntil >= f.r)) does.push(elementTips[a]); }
    if (o.pull || o.n0==='苍') does.push('把他往你这边拽一格'); if (o.n0==='赫') does.push('把他打退一格');
    if (o.pull) does.push('他接下来那一招得等你再出一招才轮得到，一个人一轮只管一回');
    if (o.bindShadow) does.push(pinTip); if (linkTip[o.join]) does.push(linkTip[o.join]);
    if (o.join) does.push(SK[o.join] ? SK[o.join].job : '上场以后每一轮自己出一招，也会替你分走对手的招'); if (o.pack) does.push('场上的式神每只马上再打一下');
    if (o.dom) { const q = d >= 0 && clashOdds(K.domS + o.inv, K.foes[d].domS); if (o.den === 'shadow') does.push('开着的时候式神可以重复召唤，魔虚罗也行'); (q ? mind : does).push((q ? `${openBy(f) >= 0 ? '' : '对手跟着开的话'}要转一次盘，你赢${P(q.win)}，平手${P(q.tie)}，对方赢${P(q.lose)}` : o.den==='maou'?'持续三轮，朱印必中。两名足轻贴身且留有空位时，武家每轮追斩一次':'开两轮，每轮必中一次')); }
    const up = o.lift ? '−' + Math.round(o.cut * 100) + '%' : o.heal && !o.base ? `+${Math.round(healOf(f, o) * 100)}%` : o.aid ? `+${Math.round(o.aid * 100)}%` : ''; if (o.heal && !up) does.push(`回${Math.round(healOf(f, o) * 100)}%血`);
    if (o.blue) { does.push('空手的拳脚和黑闪重50%，打中以后对手下一招轻15%'); mind.push('一直管到打完，术式熔断的时候会散，恢复以后自己裹回来'); } else if (o.base && blued(f, o)) does.push('拳头上裹着苍');
    if (o.vow) does.push(VOW[o.vow].say);
    { const t = o.hideInShadow ? '钻进影子里，这一轮谁都打不着你，你自己也不能再动' : buffTip(o); if (t) does.push(t); } if (o.hideInShadow) mind.push('只能当这一轮的头一招，隔两轮才能再钻，式神照样会挨打');
    if (o.weak && bare) does.push(o.weak > .49 && o.weak < .51 ? '对手下一招减半' : `对手下一招轻${P(1 - o.weak)}`); if (o.ward && K.foes.some(k => k.domS)) does.push('挡住领域必中'); else if (o.guard && !o.rest) does.push(o.guard > .49 && o.guard < .51 ? '下次挨打减半' : `下次挨打轻${P(1 - o.guard)}`);
    if (o.gear) { does.push(f.scale ? '拳脚和兵器多80%，别的招多35%，挨打少30%' : '一直管到打完。拳脚和兵器多50%，别的招多20%，每一轮多出一招'); if (!f.scale) mind.push('每一轮再耗一份血'); } if (o.spill) does.push('溢出来的力量会灼伤对手');
    if (o.form) does.push(o.life ? '这一战剩下的每一招都附着最重的雷' : f.amber < 3 ? `叠到${HEAVEN_N[f.amber + 1]}重，每一招附带${P(BOLT[f.amber + 1])}的雷，解锁${BEAST.filter(b => b[3].lvl === f.amber + 1).map(b => b[0]).join('、')}，回8%血` : '回8%血，电荷加两层');
    if (o.need && lit(K, f)) does.push('引爆全部电荷'); if (o.zap) does.push(u.volt ? `引爆${two(u.volt)}层电荷，防不住` : '电荷越多越重'); if (o.sear && bare) does.push('接着烧两轮'); if (o.crack && bare) does.push(u.crack < 3 ? '不管他怎么防都一样疼，往后每招还会更重' : '不管他怎么防都一样疼');
    if (o.evade || o.counter || o.fly) { does.push(o.evade ? '对手的下一招打空' : o.counter ? `这一轮里每挨一下，出手的人掉${K.punch}血` : '这一轮剩下的招马上连着出，下一轮也排在所有人前面'); mind.push('闪身、反击、飞掠一轮选一样'); }
    if (o.fry) does.push('烧掉对手咒力'); if (o.all) does.push('引爆全部电荷，再电麻一次');
    if (o.rest) does.push(f.ceM ? '回15%咒力，下次挨打减半' : '下次挨打减半'); if (o.rise) does.push('下一招更重'); if (o.after) does.push(`打中回${P(SPARK_CE)}咒力和${P(SPARK_HP)}血，下一招多30%`);
    if (o.seal && bare) does.push('封对手术式两轮'); if (o.drain && bare) does.push('吸咒力'); if (o.fill) does.push('咒力回满'); if (o.soul && bare && K.foes[f.at].his.some(q => q.heal)) does.push('对手回血减半');
    if (o.glove) does.push(`戴着${o.glove}，拳脚跟着变重`, ...o.worn); if (o.quirk) does.push(...o.quirk); if (o.thru && bare && f.foes.some(u => u.wall)) does.push('打得穿无下限');
    if (o.slam) does.push('没有地方退就多砸30%'); if (o.over) does.push('把贴身的人扔到你身后那一格'); if (o.behind) does.push('打完落在对手身后那一格'); if (o.feed) does.push('对手' + feeds[o.feed][0] + '的时候重35%');
    does.push(...knackSay(o, f.st)); if (knackOf(o)) next.push(...growNext(f.st, knackOf(o))); if (o.base && !o.dom) next.push(...spanNext(f, o));
    if (o.film && K.film) { does.push('先把接下来一秒里要做的动作一个一个排在胶片上，排好以后一口气做完。一秒有二十四帧，每用八帧花一点行动点，行动点够的话一轮可以排好几次'); const q = filmMore(f.st); if (q) next.push(q); mind.push('现在' + filmNow(K.film)); }
    // 打得到哪儿
    if (isMeteor(o)) reach.push('看准他脚下砸，下一轮结束才落地，周围两格的人都挨打，他走开就砸空了'); else if (o.base) reach.push(`${SPAN_TELL[area.kind](...area.span.slice(1))}，现在${n ? `打得到${two(n)}个人` : '一个人都打不到'}`);
    // 还要留神什么
    if (f.known?.includes(o.id) && o.base) mind.push('你这一局用得太多，他们练过怎么破，力气只剩一半'); if (u.knows === o.id && o.base) mind.push('他记得这一招，打在他身上轻28%');
    if (o.inv) mind.push('多灌了咒力，领域对上的时候更容易赢，打出来的伤害不变');
    if (o.last) mind.push('自己的血剩40%以下才放得出来');
    if (o.fire) mind.push(inDen(f, 'shrine') ? '领域里的人都算调理好了' : '要先用解和捌都砍中他，用完得重新来过'); if (o.slit && K.fire) mind.push(u.slit === 3 ? '已经调理好了，可以开了' : `调理还差${['解和捌', '捌', '解'][u.slit || 0]}`);
    if (o.n0==='苍') mind.push('用咏唱或者完整仪式放，就是苍·最大输出，拽得动一大片人，还让他们晚一步出手'); if (o.ar==='infinity' && o.n0==='虚式·茈') mind.push('先放过苍和赫，再放茈会更重。不先放也能用');
    if (['k_hare','k_dog'].includes(o.join) && adapted(aimAt(f),o.join==='k_hare'?'k:打击':'k:斩击')<.2) mind.push('他已经适应了这一类招，再叫出来也伤不了他多少');
    if (SK[o.join] && !o.jar && !den) {
      const n = packHeads(f).length, fee = shadowFee(K, { id: o.join, hun: o.join === 'k_dog' && (K.hun || f.hun) }) * summonCount(K, f, o), bill = shadowBill(K, f, '', fee);
      mind.push(n ? `加上它一共${two(n + 1)}只，每一轮要花${bill}咒力养着` + (n >= SHIKI_KIT.free ? '，站得越多越费' : '') : `每一轮要花${bill}咒力养着它`);
      if (f.ce - cost < bill) mind.push('叫完剩的咒力不够养，这一轮结束要挑一只收回去');
    }
    if (SK[o.join]) mind.push((den ? '领域开着，在场的、被打散的都能再叫一只' : o.join === 'k_well' ? '被打散了也能再叫' : '被打散了这一场就叫不出来'), '点它的头像能替它挑招，也能让它自己打，都不用再花咒力', den ? '领域开着，不用花咒力养它' : '');
    if (o.recall) mind.push('一轮能收回来一种，再叫出来还得花咒力和行动点');
    if (o.arm) mind.push(`用的是${o.arm}`); if (o.quirk) mind.push(o.frail ? `每用一次有${breakOf(o.frail)}会破损` : '不会破损');
    const q = o.blood && K.blood ? purse(K, f, o.blood) : null; if (q) mind.push([q.bag && `用掉${two(q.bag)}袋血`, q.make && `花${q.make * K.makeCost}咒力造血`, q.life && `流掉自己${P(DROP * q.life)}的血`].filter(Boolean).join('，'));
    const raw = power1(K, f, o, u, n), top = topOf(u, o); if (raw > top) mind.push(`他一下最多掉${top}血`);
    const ch = off || o.form ? 0 : chargeOf(K, f, o), full = ch && lit(K, f) && u.volt < VOLT && u.volt + ch >= VOLT;
    if (tied(f, o)) mind.push('跟在上一个术式后面，咒力只花60%'); if (ap.charge) mind.push('行动点不够，这一轮先攒着，下一轮补够了再点一次就放出来。中间一下挨掉四分之一的血，或者改用别的招，就白攒了');
    if (!o.after && K.flash && o.base && !o.tech && melee(o)) mind.push(`有${breakOf(Math.max(0, sparkOf(K, f) + (o.spark || 0)))}打出黑闪，伤害接近翻倍，回咒力也回血`);
    if (o.base && ringOf(u)) { const a = myAffinity(K, f, o), left = adapted(u, wheelKey(u, o, a)); if (left < 1) mind.push(`他已经适应了${wheelKind(u, o, a) || '这一招'}，打上去只剩${Math.max(1, Math.round(left * 100))}%`); }
    if (o.first && o.heal && !(f.dash & o.first)) mind.push('这一轮第一次回血不占出招'); if (o.vow) mind.push('不占出招，一场最多立两道，立了就收不回来'); else if (o.free) mind.push(K.fixN > 9 ? '不占出招' : `不占出招，还能修${K.fixN - f.fix}次`); else if (o.quick || o.evade || o.counter || o.fly) mind.push('不占出招');
    if (o.life) mind.push('一辈子一次'); else if (o.once && !o.help) mind.push('一场一次');
    if (o.way) { const p = o.base ? favored(K, f, o) : 0; if (p) mind.push(`天与咒缚让它重${breakOf(p)}`); if (o.base) mind.push('算' + WAYS[wayNow(f, o)] + '招'); }
    if (ap.rank) mind.push({ 初学: '用满3次就熟练，用满8次就精通，熟一档少要1点行动点', 熟练: '已经熟练了，用满8次就精通，再少要1点行动点', 精通: '已经练到精通' }[ap.rank]); if (o.quirk0) mind.push(o.quirk0);
    const tips = [does, reach, mind].map(l => [...new Set(l.filter(Boolean))].join('。'));
    if (ap.boost) ap.values = AP_GAIN.map((m, i) => {
      const hit = i ? power1(K, f, { ...o, base: Math.round(o.base * m) }, u, n) : raw;
      return Math.min(hit, top) + Math.min(boltOf(K, f, o, Math.min(hit, top)), topOf(u));
    });
    L.push({ ap, near: o.base && /^还差\d/.test(off) && ['melee', 'arc'].includes(area.kind) ? by9 : undefined, knack: knackTag(K, f, o, u), tips, next: next.join('。'), zone:o.base?area.cells:[],range:o.base?area.label:"",span:o.base||o.dom?area.span:null,on:o.base||o.dom?"":o.join||o.jarOut?"spawn":o.aid?"pal":o.pack?"pack":"me",count:n,summon:summonCount(K,f,o), chantBlue:o.n0==='苍', risk: o.wild && !wallUp(f) ? 1 : 0, fuseAsk: o.fuseAsk, ask: o.uzu ? 'uzu' : o.jarOut ? 'out' : o.film ? 'film' : '', id: o.id, way: wayNow(f, o), n: o.n, t: o.t, w: 1, val: Math.min(raw, top) + Math.min(boltOf(K, f, o, Math.min(raw, top)), topOf(u)), cost, off, tip: tips.filter(Boolean).join('。'), up, k: o.k, held: o.hold && f.hold ? 1 : 0, tie: !off && tied(f, o) ? 1 : 0, lvl: o.lvl, domainPower: o.dom ? (o.inv === 1.2 ? 1.5 : o.inv ? 2 : 1) : 0, s: nick(o.n), g: groupOf(o), all, one: !!o.base && !all, pay: off || !q ? '' : q.life ? '命' : q.make ? '造血' : '袋', tag: off ? '' : tagOf(K, f, o, ch), volt: ch && u.volt < VOLT ? `电荷+${Math.min(ch, VOLT - u.volt)}${full ? '，电麻' : ''}` : '' });
  }
  L.push(...fieldSteps(f));
  L.push(...petOrders(K,f));
  for (const o of qiActs(c, f)) { const off = qiBlock(f, o); L.push({ ...o, w: 1, g: 8, off, ap: { cost: o.fee }, tip: o.d || '', val: '', tag: o.fee + '点' }); }
  L.push({id:'apEnd',n:'结束行动',s:'结束行动',w:1,g:2,t:5,k:'ward',tip:'这一轮就到这儿，能留一点到下一轮',pass:1,ap:{cost:0}});
  return L;
}
// 每个对手接下来要放什么、冲着谁去。这一轮没有招了就看下一轮
// 只对战况副本执行结束行动。每次出招都在当时的棋盘上取路，避免后手穿过前手。
function intentPath(f,u,end,target){
  if(end==null||u.cell===end)return [u.cell];
  if(u.id==='k_ox'){
    const n=cellGap(u.cell,end);
    return Array.from({length:n+1},(_,i)=>u.cell+i*(end-u.cell)/n);
  }
  const approach=target&&walkPath(f,u,target);
  if(approach?.includes(end))return [u.cell,...approach.slice(0,approach.indexOf(end)+1)];
  const prev=new Map(),path=[end];
  strideMap(f,u,boardSize*boardRows,prev);
  while(path[0]!==u.cell&&prev.has(path[0]))path.unshift(prev.get(path[0]));
  return path[0]===u.cell?path:[u.cell,end];
}
function forecastRound(K,f){
  const g=JSON.parse(JSON.stringify({...f,log:[],s0:null})),log=[];
  const preview={...K,spin:0,dice:null,forecast:true,on:{...K.on}};
  g.q=g.q.filter(s=>s!=='me');
  flow(preview,g,log);
  const list=[];
  for(const e of log){
    if(!['foe','wild'].includes(e.by))continue;
    const u=e.by==='wild'?g.wild:g.foes[e.i];
    if(!u)continue;
    const hit=e.hits||[],hurt=sum(hit.filter(h=>h.me).map(h=>h.v||0));
    if(e.by==='foe'&&qk(u).veil){if(!list.some(a=>a.i===e.i&&a.veil===list.length-1))list.push({i:e.i,nm:u.nm,n:'看不出来',path:[u.cell],zone:[],to:'',hurt:0,veil:list.length});continue}
    list.push({i:e.i,nm:e.by==='wild'?'失控魔虚罗':u.nm,n:e.n,path:[e.s?.foes?.[e.i]?.cell??u.cell],zone:[],to:'',hurt,...e.trace});
  }
  for(const m of g.meteors||[])if(m.by==='foe'&&m.due<=g.r&&g.hp>0&&foesUp(g).length)
    list.push({i:m.i,nm:g.foes[m.i]?.nm||'敌方',n:m.vent?m.o.n==='火山口'?'火山口喷发':m.o.n:'陨落地',to:'轮末',path:[],aimCell:m.cell,zone:battleTiles.filter(j=>inStrike(m,j))});
  return list;
}
function forecastIntent(f,i,o,to,step){
  const u=f.foes[i],target=to==='w'?f.wild:f.pals[to]||f;
  const vent=isVent(u,o),late=vent||isMeteor(o),self=o.heal||o.call||o===enemyWait;
  const area=hostileArea(f,i,o,to,o.n==='直撞'?u.cell:step??u.cell);
  return {path:intentPath(f,u,step,target),tied:o===enemyWait&&pinnedHere(f,u)&&cellGap(u.cell,target.cell)>1,to:self?'':target===f?'你':target.nm||'魔虚罗',
    aimCell:self?null:target.cell,zone:late?battleTiles.filter(j=>inStrike({cell:target.cell,vent},j)):o.base?area.cells:[],
    range:late?'下轮末生效':o.base?area.label:''};
}
// 仅比较本体的免费走位，不能中断蓄力或走进已标示的延迟攻击。
function saferStep(K,f,rows){
  if(f.apCharge||submerged(f))return;
  const loss=list=>sum(list.map(a=>a.hurt||0));
  const current=loss(rows);
  if(!current)return;
  let best;
  for(const o of fieldSteps(f)){
    if(o.walk!=='me'||o.cell==null||o.ap.cost||dangerCost(f,o.cell)>0)continue;
    const g=cloneF(f);
    strideTo(g,g,o.cell,o.steps);g.turnActions=1;
    const next=forecastRound(K,g);
    if(next.some(a=>a.range==='下轮末生效'&&a.zone.includes(o.cell)))continue;
    const saved=current-loss(next);
    if(saved>0&&(!best||saved>best.saved||saved===best.saved&&o.steps<best.steps))best={cell:o.cell,saved,steps:o.steps};
  }
  return best;
}
// 困难里普通的对手也只看得见手：竖两指是隔着距离打过来，攥拳是贴着身子砸，张开五指是罩住一片，合掌是开领域，抬脚是要走过来
const handOf = (f, u, o, step) => { if (o === enemyWait) return step != null ? 'foot' : 'idle'; if (o.dom) return 'pray'; if (o.call) return 'open'; if (o.heal || !o.base) return 'idle'; const k = castSpec(f, u, o)[0]; return k === 'melee' || k === 'pulse' ? 'fist' : k === 'single' || k === 'ray' || k === 'seek' ? 'two' : 'open'; };
// 困难只给看手势，带着「看穿」的人照样看得到
const dim = f => !!f.hard && !f.see;
function plans(K, f) {
  // 图上的对手照自己的规矩走，困难里也不写出来，都只给一句话
  if (qiOf(f)?.foe) { const A = qiAims(f); return f.foes.map((u, i) => { const a = A[i]; return a && !dim(f) ? { nm: u.nm, n: a.n, to: a.to || '', val: 0, quiet: 0, qi: 1, sign: a.sign, zone: a.cells || [], step: a.go !== undefined && a.go !== u.cell ? a.go : null } : { nm: u.nm, n: a ? SIGN[a.sign] : qiOf(f)?.short || '看他的手', sign: a?.sign, quiet: 1, to: '', zone: [] }; }); }
  const q = f.q.filter(s => s[0] === 'f' && f.foes[+s[1]].hp > 0), then = lineup(cloneF(f)).filter(s => s[0] === 'f');
  const L = f.foes.map((u, i) => {
    if(u.hp<=0||u.off)return null;
    const mine=s=>parseInt(s.slice(1),10)===i,s=q.find(mine)||then.find(mine);
    const g=cloneF(f),v=g.foes[i];
    if(!q.some(mine)){g.r++;g.evade=0;if(v.burn)v.burn--}
    patchUp(K,g,i);foeVow(K,g,i);
    const {o,to,step}=enemyDecision(K,g,i,s?.split('>')[1]);
    const p=to==='w'?g.wild:g.pals[to],area=hostileArea(g,i,o,to,step),all=area.area;
    const base={i,nm:u.nm,tied:pinnedHere(g,v)&&cellGap(v.cell,(p||g).cell)>1,aimCell:(p||g).cell,to:p?.nm||'你',val:0,next:(q[0]||then[0])===s,soon:q.some(mine),step:step??null,zone:o.base?(o.n==='直撞'?hostileArea(g,i,o,to).cells:area.cells):[],range:o.base?area.label:'',sign:qk(v).veil?null:handOf(g,v,o,step)};
    if(dim(f))return {nm:u.nm,n:SIGN[base.sign]||'看不出来',sign:base.sign,quiet:1,to:'',zone:[],next:base.next,soon:base.soon};
    if(qk(v).veil)return {...base,n:'看不出来',to:'',aimCell:null,step:null,zone:[],range:'',veil:1};
    if(o===enemyWait)return {...base,hunting:!!v.regrow&&(!submerged(g)||!!p),n:step!=null?'移动':'戒备',moving:true};
    if(isVent(v,o))return {...base,n:o.n,range:'下轮末落下 · 3×3',delayed:true};
    if(isMeteor(o))return {...base,n:'陨 · 下轮末落地'};
    const self=o.heal||o.call,hero=area.hit.includes(g)||!p;
    const blocked=hero&&(submerged(g)||o.dom&&immune(K,g));
    const val=self||blocked?0:hero?onMe(K,g,i,o):projectedPalHit(K,g,i,o,p,all);
    return {...base,aim:base.to,n:o.n,val,all,dom:o.dom,heal:o.heal,call:o.call,to:self?'':hero?'你':p.nm,
      through:hero&&wallUp(g)&&val&&foeThru(v,o)?thruWhy(v,o)[0]:'',
      miss:hero&&!self&&!blocked&&!val};
  });
  if(!dim(f)&&f.wild?.hp>0&&foesUp(f).length){
    const {t,step,o,zone,range}=wildPlan(K,f);
    L.wild={n:o===enemyWait&&step!=null?'移动':o.n,to:f.foes[t.i].nm,step,zone,range,val:o.base?wildHit(K,f,t,o):0};
  }
  return L;
}
const pctS = p => (p < .1 ? (p * 100).toFixed(1) : Math.round(p * 100)) + '%';
const listOf = L => { const l = [...L].sort((a, b) => /和/.test(a) - /和/.test(b)), z = l.at(-1); return l.length > 1 ? l.slice(0, -1).join('、') + (l.some(x => /和/.test(x)) ? '，还有' : '和') + z : l[0]; };
const UNIT = id => CURSED.has(id) ? '只' : '个';
// 一伙人怎么称呼：一样的合起来数，不一样的挨个念名字
function gangName(c, ids, key = 'n') { const cnt = {}; ids.forEach(x => (cnt[foeOf(c, x)[key]] ||= []).push(x)); return listOf(Object.keys(cnt).map(n => (cnt[n].length > 1 ? '零一两三'[cnt[n].length] + UNIT(cnt[n][0]) : '') + n)); }
const F_ = (c, t) => t.replace(/\{f\}/g, gangName(c, c.st.fight.foes.filter(u => !u.off).map(u => u.id), 'nm'));
// 同样的事又做了一遍，在谁做的后面添个又字
const actOf = (who, e) => !e.again || e.mute ? who + e.d : who ? who + '又' + e.d : e.d.replace(/^你?/, m => m + '又');
function lineOf(K, f, e) {
  if (!e.by) return e.x.map(t => t + '。').join('');
  const me = e.by === 'me', who = e.mute ? '' : me ? (e.k === 'call' && !e.wild || e.full ? '' : '你') : e.by === 'wild' ? f.wild.nm : (e.by === 'pal' ? f.pals : f.foes)[e.i].nm, tail = [];
  for (const h of e.hits) if (h.v) tail.push(`${h.me ? '你' : h.w ? f.wild.nm : (h.p !== undefined ? f.pals[h.p] : f.foes[h.i]).nm}掉了${h.v}血`); if (e.h) tail.push(`血量回了${e.h}`);
  return [actOf(who, e), ...tail, ...e.x].filter(Boolean).join('，').replace(/，{2,}/g, '，') + '。';
}
// 这一步里发生的事写成句子，一轮打完记进时间轴
function tellLog(c, K, log) {
  const st = c.st, f = st.fight, said = new Set(f.hist.map(h => h.d));
  for (const e of log) {
    if (e.by && e.k !== 'tick') { e.again = said.has(e.d) && !e.d.startsWith('又'); said.add(e.d); }
    const t = e.line = lineOf(K, f, e); if (t) st.say.push({ t, k: e.by === 'foe' ? 'foe' : '' });
    if (e.k !== 'bell') f.hist.push({ d: e.d, t }); else pageUp(c, e.s.r - 1);
  }
  f.log = log;
}
const roundN = r => r < 11 ? CN[r] : (r > 19 ? CN[Math.floor(r / 10)] : '') + '十' + (r % 10 ? CN[r % 10] : '');
function pageUp(c, r) {
  const st = c.st, f = st.fight; if (!f.hist.length) return;
  st.ch[st.ch.length - 1].p.push({ t: `第${roundN(r)}轮，${f.hist.map(h => h.t).join('')}${[['你', f.hp], ...f.pals.filter(p => p.hp > 0 && !p.off).map(p => [p.nm, p.hp]), ...(f.wild?.hp > 0 ? [[f.wild.nm, f.wild.hp]] : []), ...f.foes.filter(u => !u.off && !u.ate).map(u => [u.nm, u.hp])].map(([n, v]) => v > 0 ? `${n}剩${v}血` : `${n}倒下了`).join('，')}。`, k: '' }); f.hist = [];
}
function settleFight(c, w) {
  const st = c.st, f = st.fight; pageUp(c, Math.min(f.r, endOf(f)));
  if (f.r > endOf(f)) note(c, f.foes.some(u=>u.regrow)?c.art?.id==='shadow'?'十五轮过完了，魔虚罗还站着，调伏没有成。':'轮子转了十五格，你们身上全是伤，它身上一道口子都没有留下。':'打到这里，两边都已经站不稳了，谁身上的伤轻一点，谁就赢了。');
  if (f.hun && !c.hun) { c.hun = 1; note(c, '玉犬散了一只，剩下的那只接过了它的力量。从今往后，你从影子里叫出来的都是玉犬·浑。'); }
  jarHome(c, f); f.film = null;
  f.dom = 0; f.foes.forEach(u => u.dom = 0); f.over = 1; didFight(c, f, w); if (bleeds(c)) c.bag = f.bag || 0;  if (w > 0) won(c); else lost(c); if (!st.end) dollsBack(c, w, f);
}
function startFight(c, id) {
  const st = c.st, e = st.ev, [lead, ...crew] = broodCast(c, e, [id, ...crewOf(c, e, id)]); id = lead;
  const f = st.fight = newFight(c, id, e, crew), B = e.kill === 0 ? '' : st.buff;
  brawl(c, f); for (const r of coresOf(c)) if (r.start && r.on === 'me') stackUp(f, null, r, r.start); if (B) { st.buff = ''; if (B === 'hp') { f.hpM = Math.round(f.hpM * 1.12); f.hp = Math.round(f.hp * 1.12); } if (B === 'ce') f.ce = f.ceM = Math.round(f.ceM * 1.15); if (B === 'atk') f.rise = 1.4; }
  // 涩谷那一晚接连打下去，越打越没有力气
  if (nightOn(c)) { const t = 1 - nightTire(st.night); f.hp = Math.max(1, Math.round(f.hp * t)); f.ce = Math.round(f.ce * t); st.night.f++; }
  f.s0 = mark(f);
  firstSight(c, [id, ...crew]); if (!e.rite) note(c, say1(c, new Set(e.foe).size > 1 ? [...TALK.meet, ...TALK.first] : TALK.meet).replace('{f}', gangName(c, [id, ...crew])) + (e.id === 's7' && f.pals.some(p => p.id === 'gojo') ? '五条悟被狱门疆咬着，只腾得出一只手来帮你。' : f.pals.length ? `${listOf(f.pals.map(p => p.nm))}站在你身边。` : ''));
  const wall = f.foes.find(u => u.wall), wheel = f.foes.find(u => u.learn && !u.off);
  if (wall) note(c, `${wall.nm}的无下限一直撑着，等他术式熔断，不然只有领域和专门破术式的招碰得到他。`); if (wheel) note(c, '式神的牙和爪子算斩击，冲撞和踩压算打击，跟你自己的招算在一起，同一类打到第二下就只剩40%，往后更轻。' + (c.kind.id !== 'curse' ? '' : c.branch?.id === 'maou' ? '它的退魔之剑砍在你身上只是普通一刀。' : '它的退魔之剑专克咒灵，砍中你要转一次盘。'));
  // 手机上只露最后一句，最要紧的放在后面说
  if(f.foes.some(u=>u.regrow))note(c,'魔虚罗会抢先动手，每出一次手都能先追过来，谁离得近就打谁。'+(!e.rite&&c.art?.id!=='shadow'?'':'一样近它先打脱兔，让脱兔贴着边跑，能把它引到贯牛冲得到的那条线上，引过去以前别捆住它。')+'一下打不死它，法阵就转一格，刚才的伤合上一半，出手再重20%，同一类的招往后也不怎么疼了。要用它没挨过的狠招一口气打死它，十五轮之内打不倒就算输。');
  { const A = f.foes.find(u => qk(u).profane), B = f.foes.find(u => qk(u).banner);
    if (A && c.kind.id !== 'curse') note(c, `${A.nm}不怕正能量，退魔之剑和反转外放对它都没有用。`);
    if (B) note(c, `${B.nm}背后插着四面旗，一轮翻一面${quirkOf(B)[3]?.flags ? '，翻到哪个字就出哪个字的招' : ''}。风，多出一招；林，打完回血；火，出手最重；山，怎么打都不怎么掉血。`); }
  if (f.two) note(c, f.ten ? '宿傩头上悬着法阵，挨过的招再打就没那么疼。魔虚罗活着的话，他换回原身以后还能接着用十种影法术。' + (c.kind.id !== 'curse' ? '' : c.branch?.id === 'maou' ? '退魔之剑砍在你身上只是普通一刀。' : '退魔之剑专克咒灵，砍中你要转一次盘。') : '魔虚罗已经被五条悟的茈打碎了，别的式神他还叫得出来。他还会换回原身再打一场。');
  if (e.feast) feast(f, e.feast);
  // 下棋还是转盘，先问一句；一直用转盘的人直接转
  if (betAsks(c)) { if (c.way === 2) betOn(c); else st.ph = 'way'; } else fightOn(c);
}
// 一开场，它当着你的面把死对头吞下去。换脸要等吞完
function feast(f, who) {
  const u = f.foes[0], busy = busyCells(f), from = adjacentTiles(u.cell).filter(j => !busy.has(j)).sort((a, b) => cellGap(b, f.cell) - cellGap(a, f.cell) || a - b)[0] ?? u.cell, nm = FOE[who].n;
  f.intro = { by: 'foe', i: 0, mute: 1, n: '吞', d: `${u.nm}把${nm}整个吞了下去，半边脸变成了他的样子`, k: 'tick', fx: 'soulgulp', how: { who }, from, ms: 2000, t: 12, x: ['他的旗和骑兵从这一刻起全归它用'], hits: [{ i: 0, v: 0 }], pop: [], s: mark(f) };
}
function fightOn(c) { const st = c.st, f = st.fight; st.ph = 'act'; const K = kit(c), log = f.intro ? [f.intro] : []; f.intro = null; K.dice = luckOf(c); K.spin = 1; const w = flow(K, f, log); tellLog(c, K, log); if (w === 2) st.ph = 'bout'; else if (w) settleFight(c, w); }
const FAV = { rush: 'fight', throw: 'fight', punch: 'out', bite: 'body', fist: 'body', flash: 'out', flashg: 'out', mend: 'ctl', out: 'ctl', aid: 'ctl', domain: 'ctl', open: 'ctl' };
function doMove(c, key) {
  const [id, at, ritual, spots] = key.split('@'), f = c.st.fight; f.log = [];
  if (/^(fz|js|uz|fr|op):/.test(id)) {
    const K = kit(c); fzOn(K,id,f);
    if (!K.on[id] || block(K,f,K.on[id])) return;
  }
  if (at !== undefined && f.foes[at].hp > 0) f.at = +at;
  round1(c, (K, log) => { K.ritual = +ritual || 0; if(spots) K.requestedCells=spots.split(',').map(Number); return take1(K, f, id, log); }, id);
}
// 盘停了，拿着结果接着往下打
function goOn(c, r) {
  if (c.st.fight.ask?.k === 'qi') { const f = c.st.fight, a = f.ask, was = (f.log || []).filter(e => e.pend).pop(); f.ask = null; f.s0 = was ? was.s : mark(f); c.st.ph = 'act'; return round1(c, (K, log) => qiSpun(K, f, a, r, log), ''); }
  const f = c.st.fight, a = f.ask, was = (f.log || []).filter(e => e.pend).pop(); f.ask = null; f.fate = r; f.s0 = was ? was.s : mark(f); c.st.ph = 'act';
  round1(c, (K, log) => a.me ? take1(K, f, a.me, log) : flow(K, f, log), a.me || '');
}
function round1(c, go, id) {
  const st = c.st, f = st.fight, K = kit(c), log = []; fzOn(K, id, f); const o = K.on[id]; K.dice = luckOf(c); K.spin = 1; const w = go(K, log); tellLog(c, K, log); if (w === 2) st.ph = 'bout';
  if (o && K.spentMove === id && apInfo(K, f, o).rank) {
    const xp = c.apPractice ||= {}, k = apKey(o); xp[k] = (xp[k] || 0) + 1;
  }
  { const q = K.on[K.spentMove]; if (q?.ar && hasLines(q.ar) && !q.recall && !q.gulp) lineXp(c, q.ar, 1); }
  const kind = FAV[id.replace(/\d?[+x]?$/, '')]; if (kind) f.fav[kind] = 1.8; if (o?.life && K.spentMove === id) st.tags.add('last');
  if ((id === 'mend' || id === 'aid') && (f.rxn = (f.rxn || 0) + 1) < 4) { const up = train(c, 1); if (up) st.say.push({ t: `${rctName(c)}越用越顺，升到了${TIER[up]}。`, k: 'up' }); }
  if (log.some(e => e.by === 'me' && e.spark) && !owns(c, 'flash')) { learn(c, 'flash'); st.say.push({ t: '你打出了人生中第一记黑闪，往后再打就容易多了。', k: 'up' }); }
  for (const i of f.broke || []) if (c.gear?.[i]) c.gear[i].bad = 1;
  if (w && w !== 2) settleFight(c, w);
}
// 转盘上的格子。名字太长的只留最后那几个字
const shortOf = n => n.length < 5 ? n.replace(/^两面/, '') : n.replace(/^.*的(?=.{2,})/, '').slice(0, 5);
const boutList = c => { const f = c.st.fight, a = f.ask; if (a.k === 'qi') return a.L.map(o => ({ ...o, w: o.k })); if (a.k === 'bane') return BANE; if (a.k === 'maul') { const q = maulOf(c); return [['slay', 10], ['maul', 7], ['graze', 4]].map(([id, t]) => ({ id, n: MAUL[id][0], t, w: q[id] })); } const K = kit(c), q = clashOdds(a.me ? K.domS + K.on[a.me].inv : f.domS, K.foes[a.i].domS); return [{ id: 'win', n: '你赢了', t: 8, w: q.win }, { id: 'tie', n: '平手', t: 3, w: q.tie }, { id: 'lose', n: shortOf(f.foes[a.i].nm) + '赢了', t: 10, w: q.lose }]; };
const boutAsk = c => { const f = c.st.fight, a = f.ask; return a.k === 'qi' ? a.say || '' : a.k === 'maul' ? '这一掌，你能扛住吗？' : a.k === 'bane' ? `退魔之剑砍在${a.on}身上，要看这一刀能灌进去多少正能量。` : `你和${f.foes[a.i].nm}的领域撞在了一起，转盘停在谁那边就算谁赢。`; };
