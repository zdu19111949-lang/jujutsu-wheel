// 每个术式自己的核心：攒什么、攒了有什么用、哪一招把它引爆。攒在对手身上的记 foe，攒在自己身上的记 me
// gain 哪一招攒几层，any 这个术式的每一招都攒，fresh 换着招用才攒，hurt 挨打攒，seen 看见对手的术式攒，round 每轮攒，grow 有了以后每轮自己长，start 开打就有
// per 每一层的好处：hit 术式更重，all 所有招更重，fist 拳脚更重，take 挨打更轻，dodge 躲开，weak 对手出手更轻，cost 更省咒力，dot 每轮掉血，leech 每轮回血，crew 队友更重
// pop 哪一招把层数一起用掉、每层重多少；at 攒到几层放这一招有额外效果；full 攒满自动触发
const ARTX = {
  tsukumo: { w: 1.13, on: 'me', n: '高度', max: 3, gain: { 镰异断: 1, 杂物齐飞: 1 }, per: { dodge: .09, hit: .08 }, pop: { 扫帚俯冲: .8 }, t: '骑着扫帚越飞越高，每一层高度多将近一成的机会躲开，俯冲的时候把高度全换成力道。' },
  orizuki: { w: 0.91, on: 'foe', n: '毒', max: 6, gain: { 毒触手: 2, 群刺: 1 }, per: { dot: .1 }, t: '触手和尖刺都会留毒，毒一层一层叠上去，每一轮都在掉血。' },
  crow: { w: 0.9, on: 'me', n: '乌鸦', max: 5, gain: { 鸦群: 2, 高空索敌: 2 }, per: { hit: .06, dodge: .03 }, pop: { 神风: .3 }, t: '天上的乌鸦越聚越多，替你盯着对手。神风让它们一起撞下去。' },
  beast: { w: 1.06, on: 'me', n: '瑞兽', max: 3, fresh: 1, per: { take: .06 }, pop: { 龙: .55 }, t: '四只瑞兽要换着叫，每换一只攒一层，前三只都来过以后，龙会重得多。' },
  reverse: { w: 0.56, on: 'me', n: '颠倒', max: 0, flip: 1, t: '越重的攻击打在你身上越轻，越轻的反而越疼。你自己的轻招会变重。' },
  freeze: { w: 0.7, on: 'me', n: '定格', max: 0, bank: .2, pay: { 以伤换伤: 1.1 }, clear: '定住伤口', t: '挨的打有两成先定在身上不发作。以伤换伤把定住的伤一次还给对手，定住伤口能清掉一半。攒得太多会一起裂开。' },
  miracle: { w: 0.74, on: 'me', n: '奇迹', max: 7, start: 2, round: 1, gain: { 攒下的运气: 2 }, pop: { 一次放空: .3 }, cheat: 4, t: '每一轮攒下一点好运。攒够四层，要命的那一下能靠运气躲过去。' },
  melody: { w: 0.78, on: 'me', n: '节拍', max: 4, any: 1, per: { hit: .09 }, pop: { 独奏: .34 }, stun: { 独奏: 4 }, t: '一段接一段地弹，节拍越密越重。攒满四拍再来独奏，对手会被震得少出一招。' },
  glare: { w: 0.76, on: 'foe', n: '定身', max: 3, gain: { 瞪视: 1, 死死盯住: 1 }, per: { weak: .04 }, full: { stun: 1, clear: 1 }, t: '盯得越久他越动不了，叠满三层整个人僵住，少出一招。' },
  hands: { w: 0.59, on: 'foe', n: '陷地', max: 2, gain: { 抓踝: 1 }, per: { weak: .1 }, pop: { 合掌: .5 }, stun: { 合掌: 2 }, t: '先抓住脚踝往地里拖，陷到第二层再合掌，压得他少出一招。' },
  fists: { w: 1.51, on: 'me', n: '拳势', max: 5, gain: { 拳雨: 2 }, per: { hit: .06, fist: .08, take: .03 }, pop: { 正拳: .38 }, t: '拳雨把势头打出来，自己的拳脚也跟着变重，最后一记正拳全砸出去。' },
  flame: { w: 1.66, on: 'foe', n: '灼痕', max: 4, any: 1, per: { dot: .16 }, full: { boom: 2.4, clear: 1 }, t: '刀砍过的地方一直在烧，叠满四道一起烧穿。' },
  bomb: { w: 1.78, on: 'foe', n: '嵌牙', max: 4, gain: { 牙齿手雷: 2 }, pop: { 断臂: .5 }, self: { 断臂: .04 }, t: '牙齿一颗颗嵌进对手身上，断臂的时候一起炸。断臂要流自己的血。' },
  hair: { w: 1.24, on: 'me', n: '盘旋', max: 2, gain: { 急转: 1 }, per: { dodge: .14 }, pop: { 俯冲: .6 }, t: '在天上盘旋得越久越难打中，俯冲把盘旋的势头全用上。' },
  doll: { w: 0.76, on: 'foe', n: '绞索', max: 4, gain: { 收绳: 1, 缠手: 1 }, per: { weak: .03 }, full: { boom: 1.4, stun: 1, clear: 1 }, t: '绳子一圈圈收紧，他出手越来越轻，收满四圈会把他整个吊起来。' },
  gpen: { w: 0.9, on: 'me', n: '分镜', max: 2, gain: { 读分镜: 1 }, evade: { back: 0, say: '你早就看过这一格，侧身让开了' }, pop: { 收尾大格: .45 }, t: '提前看见下一格会发生什么。每存一格，就能完整躲开一次攻击。' },
  straw: { w: 1.83, on: 'foe', n: '钉', max: 4, gain: { 飞钉: 2 }, per: { dot: .06 }, pop: { 簪: .4, 共鸣: .45 }, thru: { 共鸣: 1 }, t: '钉子钉进去就留在他身上。簪引爆所有钉子，共鸣隔着防御直接打到灵魂。' },
  ratio: { w: 1.65, on: 'me', n: '刻度', max: 3, any: 1, late: { r: 4, hit: .22 }, per: { hit: .08 }, pop: { 七比三: .42 }, thru: { 七比三: 3 }, t: '每打一下就把对手的身体量得更准，刻满三格，七比三会切在最弱的那一点上，防御没有用。打到第四轮算加班，出手重两成多。' },
  boogie: { w: 0.76, on: 'me', n: '换位', max: 2, gain: { 拍手: 1 }, evade: { back: .4, say: '一声拍手，你们换了位置' }, pop: { 连拍: .45 }, t: '每拍一次手存一次换位。对手打过来的时候和他对调，那一招会落空，还有四成打在他自己身上。' },
  puppetry: { w: 1.33, on: 'me', n: '蓄能', max: 6, round: 1, gain: { 推进器重拳: 1 }, pop: { 大祓炮: .2, 三重大祓炮: .26 }, t: '傀儡每一轮都在蓄能，攒得越久，大祓炮越粗。' },
  ice: { w: 0.78, on: 'foe', n: '冰封', max: 3, gain: { 霜凪: 1, 冰墙: 1 }, per: { weak: .06 }, pop: { 直瀑: .35 }, full: { stun: 1 }, t: '寒气一层层往上冻，冻满三层他会少出一招，冻住的时候放直瀑会连人带冰一起砸碎。' },
  rot: { w: 0.77, on: 'foe', n: '腐蚀', max: 5, gain: { 溅血: 2, 翅王: 2 }, per: { dot: .12 }, pop: { 朽: .3 }, t: '沾上血的地方开始溃烂，朽让所有烂掉的地方一起发作。' },
  build: { w: 0.68, on: 'me', n: '金属', max: 5, gain: { 液态金属: 2, 虫铠: 2 }, per: { take: .05 }, pop: { 第七发子弹: .28, 真球: .2 }, t: '造出来的金属裹在身上，挨打更轻，也能一次全打出去。' },
  solo: { w: 1.31, on: 'me', n: '仪式', max: 4, gain: { 起舞: 2 }, per: { all: .07, cost: .05, crew: .08 }, t: '仪式越完整，你和队友的每一招都越重，花的咒力也越少。' },
  hakuna: { w: 1.27, on: 'me', n: '节奏', max: 5, any: 1, per: { hit: .08, dodge: .045 }, t: '踩着节拍打，节奏一直往上走，出手越来越重，人也越来越难打中。' },
  receipt: { w: 0.57, on: 'me', n: '收据', max: 6, start: 5, gain: { 菜刀: 1 }, pop: { 卡车: .26 }, cheat: 6, t: '开打就带着一叠收据。卡车把手里的全用掉，攒满六张能把自己变回两天前的样子，挡下要命的一击。' },
  star5: { w: 0.72, on: 'foe', n: '星', max: 3, gain: { 标星: 1 }, per: { weak: .08 }, pop: { 相邻的星: .5 }, t: '给对手标上星，顺序不对就碰不到你，他出手越来越轻，标满以后把几颗星一起撞上去。' },
  seance: { w: 1.34, on: 'me', n: '附身', max: 3, gain: { 降下拳师: 2, 降下暴君: 3 }, fade: 1, per: { fist: .16, take: .05 }, t: '降下来的人会在你身上留几轮，这几轮你的拳脚跟着他一起变重。' },
  sky: { w: 0.55, on: 'me', n: '天幕', max: 2, gain: { 扭转天空: 2 }, evade: { back: .4, cut: .45, say: '天空在你面前折了一道，这一招拐了弯' }, pop: { 碎空: .4 }, t: '把面前的天空折起来，打过来的招被掰弯，一半落空，一半回到他自己身上。' },
  blast: { w: 1.79, on: 'me', n: '过载', max: 5, any: 1, per: { hit: .13, cost: -.05 }, pop: { 全力放出: .24 }, t: '一炮接一炮地轰，越打越重，也越来越费咒力，全力放出把过载全泄出去。' },
  track: { w: 0.75, on: 'foe', n: '轨迹', max: 4, gain: { 双式神: 2 }, per: { dot: .08 }, pop: { 绞杀: .4 }, t: '两只式神跑过的路线都是领域，对手踩在里面一直挨必中，绞杀把路线一起收拢。' },
  warp: { w: 0.85, on: 'me', n: '标记', max: 2, gain: { 闪身: 1 }, evade: { back: 0, say: '你已经不在原来的地方了' }, pop: { 带到半空: .55 }, t: '提前留好标记，对手打过来时人已经走了。带到半空会把标记全用上。' },
  infinity: { w: 1.55, on: 'me', n: '苍赫', max: 2, fresh: 1, only: ['苍', '赫'], pop: { '虚式·茈': .22 }, t: '苍、赫命中各为茈增加22%伤害，同色不叠加，释放茈后清空。' },
  shadow: { w: 1.01, on: 'me', n: '影', max: 3, round: 1, per: { dodge: .05 }, pop: { 影中突袭: .4 }, t: '影子每一轮都在往外铺，铺得越开越难打中你，影中突袭从最深的地方冲出来。' },
  frame: { w: 1.5, on: 'me', n: '帧速', max: 5, any: 1, per: { hit: .08, dodge: .05 }, stun: { 冻结一秒: 2 }, t: '每动一次就更快一截，出手更重，也更难打中。快到两层以后，冻结一秒会真的把他定住一秒。还能预定，把接下来一秒的动作先排好，马上一口气演完，或者等对手出手的那一瞬间再演，让他打在空处。' },
  blood: { w: 0.7, on: 'foe', n: '血印', max: 3, gain: { 赤缚: 2, 赤鳞跃动: 1 }, per: { weak: .05 }, pop: { 穿血: .3 }, t: '赤缚在对手身上留下血印，穿血会顺着血印钻进去。' },
  speech: { w: 0.94, on: 'me', n: '喉伤', max: 5, any: 1, per: { hit: .05 }, stun: { 不许动: 0 }, full: { self: .14, clear: 1 }, t: '说出口的话一定会应验，不许动能让他少出一招。话说得越多越重，喉咙也伤得越深，到第五层会咳血。' },
  shrine: { w: 1.65, on: 'foe', n: '刀痕', max: 4, gain: { 解: 1 }, pop: { 捌: .14 }, tough: { 捌: .025 }, t: '解在对手身上留刀痕，捌顺着刀痕切进去，对手越耐打，捌切得越深。' },
  spirit: { w: 0.92, on: 'me', n: '护身', max: 8, start: 3, round: 1, gain: { 假想怨灵: 1 }, per: { take: .025 }, t: '收下来的咒灵全存在肚子里，每一轮放出来几只替你挡着，也能挑厉害的放到场上打。漩涡从肚子里挑多少只都行，伤害是它们总血量的百分之一，用掉就没了。' },
  copy: { w: 1.12, on: 'me', n: '复制', max: 3, seen: 1, per: { hit: .05 }, pop: { 现学现用: .42, 刀上换术式: .25 }, t: '对手每用一次术式你就记下一样，现学现用把记下的全还给他。' },
  mass: { w: 1.42, on: 'me', n: '质量', max: 5, gain: { 加重一拳: 2 }, per: { hit: .06, fist: .09, take: .04 }, pop: { 凰轮: .24 }, t: '往自己身上加质量，拳头一下比一下重，人也越来越推不动。' },
  soul: { w: 1.22, on: 'foe', n: '魂形', max: 3, gain: { 触碰: 1 }, full: { cut: .32, clear: 1 }, t: '每碰一下就把他的灵魂捏歪一点，碰满三次，剩下的血直接去掉三成。' },
  gravity: { w: 0.8, on: 'foe', n: '重力', max: 4, gain: { 反重力: 2 }, per: { weak: .06 }, pop: { 重压: .24 }, t: '他身上的重力乱成一团，出手越来越轻，重压把加在他身上的一次压到底。' },
  gamble: { w: 1.56, on: 'me', n: '听牌', max: 6, gain: { 列车门: 1, 弹珠: 1 }, per: { hit: .08 }, jack: 1, t: '每放一次列车门或者弹珠都会转一次奖，听牌越多越容易中。中了大奖，咒力当场回满，接下来四轮每轮回一成二的血。' },
  court: { w: 1.18, on: 'foe', n: '罪证', max: 3, gain: { 法槌: 1, 没收: 1 }, per: { weak: .05 }, pop: { 处刑人之剑: .16 }, reap: { 处刑人之剑: .3 }, t: '法槌一下下把罪证敲实。罪证齐了再用处刑人之剑，血剩三成以下的当场倒下。' },
  amber: { w: 1.88, on: 'me', n: '', max: 0, t: '' },
  comic: { w: 0.7, on: 'me', n: '笑点', max: 5, hurt: 1, gain: { 吐槽: 1 }, per: { take: .07 }, pop: { 漫才舞台: .2 }, cheat: 3, t: '你觉得好笑的事都会成真。挨打也算笑点，攒到三层，要命的那一下也只是个梗。' },
  ladder: { w: 1.3, on: 'foe', n: '抹消', max: 3, gain: { 洒下的光: 1 }, per: { weak: .08, dot: .06 }, pop: { 邪去侮之梯: .2 }, full: { seal: 1, clear: 1 }, t: '光照到的地方，术式一点点被抹掉，照满三次他的术式就熔断了。' },
  undying: { w: 0.7, on: 'me', n: '结界', max: 5, round: 1, gain: { 随手的结界: 2 }, per: { take: .06, leech: .008 }, cheat: 5, t: '结界一轮轮往外长，挨打越来越轻，血自己往回涨。长满五层，倒下了也会再站起来。' },
  brain: { w: 1.24, on: 'me', n: '看穿', max: 4, seen: 1, gain: { 千年的眼力: 2 }, per: { hit: .05, take: .035 }, t: '活了一千年什么都见过，对手每用一次术式你就看得更透，打得更重，挨得更轻。' },
  volcano: { w: 1.6, on: 'foe', n: '熔岩', max: 5, gain: { 火山口: 2, 火砾虫: 2 }, per: { dot: .15 }, pop: { '极之番·陨': .28 }, t: '脚下的地面化成熔岩，他每一轮都在烧，陨落下来的时候整片熔岩一起炸开。' },
  flora: { w: 1.34, on: 'foe', n: '种子', max: 4, grow: 1, gain: { 咒之种子: 1, 树根: 1 }, per: { dot: .05, leech: .009 }, pop: { 供花: .32 }, t: '种子在他身体里自己发芽，吸他的力气来补你的血，供花把长出来的全抽回来打出去。' },
  tide: { w: 1.36, on: 'me', n: '水位', max: 6, round: 1, gain: { 大浪: 1 }, per: { hit: .05 }, pop: { 死累累涌军: .16 }, t: '水位每一轮都在涨，水越深，你的招越重。' },
  pox: { w: 0.55, on: 'foe', n: '倒数', max: 3, grow: 1, gain: { 棺木: 1, 数三声: 1 }, full: { cut: .15, stun: 1, clear: 1 }, t: '棺材盖上以后开始倒数，数到三，病当场发作，剩下的血去掉一成半，还会少出一招。' },
  roach: { w: 1.38, on: 'me', n: '虫群', max: 6, start: 1, round: 1, gain: { 虫潮: 1 }, per: { take: .04, swarm: .035 }, pop: { 烂生刀: .2 }, cheat: 5, t: '虫子自己会繁殖，围在身上替你挨打，也一直在咬对手。数量够多，被打散了还能重新聚起来。' },
  ask: { w: 0.61, on: 'foe', n: '没答', max: 2, gain: { 提问: 1 }, per: { weak: .1 }, stun: { 提问: 1 }, pop: { 剪刀: .55 }, t: '她问的话必须回答。答不上来的人动不了，剪刀会冲着没答的人剪下去。' },
};
const coresOf = c => noCE(c) || !c.art ? [] : [c.art.id, ...(c.arts || [])].filter(id => ARTX[id]?.t).map(id => ({ id, ...ARTX[id] }));
const layers = (f, u, r) => (r.on === 'foe' ? u?.mk : f.mk)?.[r.id] || 0;
const orig = o => o.n0 || o.n;
function stackUp(f, u, r, n) { const box = r.on === 'foe' ? u.mk ||= {} : f.mk ||= {}, a = box[r.id] || 0, b = Math.max(0, Math.min(r.max, a + n)); box[r.id] = b; return b - a; }
// 你这一招因为术式核心重多少
function coreHit(K, f, o, u) {
  let v = 1; const tech = o.ar !== undefined;
  for (const r of K.cores) {
    const n = layers(f, u, r), p = r.per || {}, mine = o.ar === r.id;
    if (p.all) v *= 1 + p.all * n; if (p.hit && mine) v *= 1 + p.hit * n; if (p.fist && !tech && o.way !== 'ce') v *= 1 + p.fist * n;
    if (mine && r.pop?.[orig(o)]) v *= 1 + r.pop[orig(o)] * n; if (r.flip && o.p0 < .95) v *= 1.3; if (r.late && f.r >= r.late.r) v *= 1 + r.late.hit;
  }
  return v;
}
// 攒够了层数，这一招不管防御
const coreThru = (K, f, o, u) => K.cores.some(r => o.ar === r.id && r.thru?.[orig(o)] && layers(f, u, r) >= r.thru[orig(o)]);
const coreCost = (K, f, o) => K.cores.reduce((v, r) => r.per?.cost ? v * (1 - r.per.cost * layers(f, null, r)) : v, 1);
const coreTake = (K, f) => K.cores.reduce((v, r) => r.on === 'me' && r.per?.take ? v * (1 - r.per.take * layers(f, null, r)) : v, 1);
const coreWeak = (K, u) => K.cores.reduce((v, r) => r.on === 'foe' && r.per?.weak ? v * (1 - r.per.weak * (u.mk?.[r.id] || 0)) : v, 1);
const coreCrew = (K, f) => K.cores.reduce((v, r) => r.per?.crew ? v * (1 + r.per.crew * layers(f, null, r)) : v, 1);
const coreDodge = (K, f) => K.cores.reduce((v, r) => r.on === 'me' && r.per?.dodge ? v + r.per.dodge * layers(f, null, r) : v, 0);
const flipped = (K, f, v) => { if (!v || !K.cores.some(r => r.flip)) return v; const k = v / f.hpM; return Math.max(1, Math.round(v * (k > .16 ? .68 : k > .09 ? .88 : 1.2))); };
// 出完一招：该攒的攒，该引爆的引爆
function coreAfter(K, f, o, live, dealt, x, stun) {
  if (o.ar === undefined) return; const n0 = orig(o);
  for (const r of K.cores) {
    if (o.ar !== r.id) continue; const T = r.on === 'foe' ? live.map(i => f.foes[i]) : [null], hit = !o.base || live.length, on = i => r.on === 'foe' ? f.foes[i] : null;
    if (!hit) continue;
    if (r.stun && n0 in r.stun) for (const i of live) if (layers(f, on(i), r) >= r.stun[n0]) stun(i, r.id === 'speech' ? '一个字都动不了' : '动弹不得');
    if (r.reap?.[n0]) for (const i of live) { const u = f.foes[i]; if (layers(f, u, r) >= r.max && u.hp > 0 && u.off !== 1 && u.hp < u.hpM * r.reap[n0]) { u.hp = 0; x.push(`罪证确凿，${u.nm}当场倒下`); } }
    if (r.tough?.[n0]) { let s = 0; for (const i of live) { const u = f.foes[i]; s += hurtFoe(u, Math.round(Math.min(dealt(i) * .6, u.hpM * r.tough[n0]))); } if (s) x.push(`刀口顺着他的硬度又深了一截，多掉${s}血`); }
    if (r.pay?.[n0] && f.bank) { const v = Math.round(f.bank * r.pay[n0]); let s = 0; for (const i of live) s += hurtFoe(f.foes[i], v); f.bank = 0; if (s) x.push(`定在身上的伤一口气还了回去，多掉${s}血`); }
    if (r.clear === n0 && f.bank) { f.bank = Math.round(f.bank / 2); x.push('定住的伤消掉了一半'); }
    if (r.self?.[n0]) { const v = Math.min(f.hp - 1, Math.round(f.hpM * r.self[n0])); if (v > 0) { f.hp -= v; x.push(`你自己也掉了${v}血`); } }
    if (r.pop?.[n0]) { if (r.id === 'infinity') f.lastColor = ''; const s = Math.max(0, ...T.map(u => layers(f, u, r))); if (s) { x.push(`${s}层${r.n}全用了上去`); for (const u of T) stackUp(f, u, r, -r.max); } continue; }
    if (r.only && !r.only.includes(n0)) continue;
    const key = r.id === 'infinity' ? 'lastColor' : 'mkLast';
    const g = r.gain?.[n0] ?? (r.any && o.base ? r.any : r.fresh && (f[key] ?? f.mkLast) !== n0 ? 1 : 0); if (r.fresh) f[key] = n0; if (!g) continue;
    if (r.on === 'me') { if (stackUp(f, null, r, g)) { x.push(`${r.n}叠到了${layers(f, null, r)}层`); coreFull(K, f, r, null, -1, x, stun); } if (r.jack) spinJack(K, f, r, x); }
    else for (const i of live) { const u = f.foes[i]; if (u.hp > 0 && stackUp(f, u, r, g)) { x.push(`${live.length > 1 ? u.nm + "身上的" : ""}${r.n}叠到了${u.mk[r.id]}层`); coreFull(K, f, r, u, i, x, stun); } }
  }
}
function spinJack(K, f, r, x) {
  if (!K.dice || f.jack > 0) return; const n = layers(f, null, r); if (K.dice() > .1 + .07 * n) return;
  f.jack = 4; stackUp(f, null, r, -r.max); f.ce = f.ceM; x.push('大奖！咒力当场回满，接下来四轮血会自己往回涨');
}
function coreFull(K, f, r, u, i, x, stun) {
  const F = r.full; if (!F || layers(f, u, r) < r.max) return; const who = u?.nm;
  if (F.boom && u.hp > 0) x.push(`${who}身上的${r.n}一起发作，掉了${hurtFoe(u, Math.round(K.sp * F.boom * (r.w || 1)))}血`);
  if (F.cut && u.hp > 0) x.push(`${who}身上的${r.n}一起发作，掉了${hurtFoe(u, Math.round(Math.min(u.hp * F.cut, K.sp * 6)))}血`);
  if (F.stun && u.hp > 0 && !(F.stun && !F.clear && u.froze === f.r)) { u.froze = f.r; stun(i, '动弹不得'); }
  if (F.seal && u.hp > 0) { scorch(u, 1); x.push(`${who}的术式被抹掉了`); }
  if (F.self) { const v = Math.min(f.hp - 1, Math.round(f.hpM * F.self)); if (v > 0) { f.hp -= v; x.push(`你咳出一口血，掉了${v}血`); } }
  if (F.clear) stackUp(f, u, r, -r.max);
}
// 对手一招打过来：存着的换位、分镜、天幕先用掉。返回 1 是整个躲开了，返回小数是还剩几成
function coreGuard(K, f, u, v, hits, x) {
  for (const r of K.cores) {
    if (!r.evade || !layers(f, null, r)) continue; stackUp(f, null, r, -1); const E = r.evade, b = E.back ? hurtFoe(u, Math.round(v * E.back)) : 0; x.push(E.say + (b ? `，${u.nm}自己掉了${b}血` : ''));
    if (E.cut) return 1 - E.cut; hits.push({ me: 1, v: 0, stop: 1, miss: r.n }); return 0;
  }
  const d = coreDodge(K, f); if (d && K.dice && K.dice() < d) { hits.push({ me: 1, v: 0, stop: 1, miss: '躲开了' }); x.push('这一下擦着你过去了'); return 0; }
  return 1;
}
// 挨了打、看见了对手的术式
function coreHurt(K, f, o, v, x) {
  for (const r of K.cores) {
    const g = (r.hurt && v ? r.hurt : 0) + (r.seen && o.tech ? r.seen : 0); if (g && stackUp(f, null, r, g)) x.push(`${r.n}叠到了${layers(f, null, r)}层`);
    if (r.bank && f.bank > f.hpM * .6) { const w = Math.min(f.hp - 1, Math.round(f.bank * .6)); f.bank = 0; if (w > 0) { f.hp -= w; x.push(`定在身上的伤太多，一起裂开了，掉了${w}血`); } }
  }
}
const banked = (K, f, v) => { const r = K.cores.find(r => r.bank); if (!r || v < 2) return v; const s = Math.round(v * r.bank); f.bank = (f.bank || 0) + s; return v - s; };
// 要命的一下，攒够了层数能躲过去
function coreCheat(K, f, x) { for (const r of K.cores) if (r.cheat && !(f.cheated || []).includes(r.id) && layers(f, null, r) >= r.cheat) { (f.cheated ||= []).push(r.id); stackUp(f, null, r, -r.max); f.hp = Math.round(f.hpM * .22); x.push(`${r.cheat}层${r.n}全用了出去，你又站了起来`); return 1; } return 0; }
function coreBell(K, f, out, rec) {
  for (const r of K.cores) {
    const p = r.per || {}, hits = [];
    if (r.on === 'foe') for (const i of foesUp(f)) { const u = f.foes[i], n = layers(f, u, r); if (!n) continue; if (p.dot) hits.push({ i, v: hurtFoe(u, Math.round(K.sp * p.dot * n * (r.w || 1))) }); if (p.leech && f.hp > 0) f.hp = Math.min(f.hpM, f.hp + Math.round(f.hpM * p.leech * n)); }
    else if (p.swarm) { const n = layers(f, null, r); if (n) for (const i of foesUp(f)) hits.push({ i, v: hurtFoe(f.foes[i], Math.round(K.sp * p.swarm * n)) }); }
    if (hits.length) rec({ by: 'me', mute: 1, n: r.n, d: `${r.n}还在${{ orizuki: '往里渗', flame: '往下烧', volcano: '往下烧', rot: '往外烂', roach: '咬人', flora: '往里长' }[r.id] || '起作用'}`, k: 'tick', t: 9 }, hits);
    if (r.on === 'me' && p.leech) f.hp = Math.min(f.hpM, f.hp + Math.round(f.hpM * p.leech * layers(f, null, r)));
    if (r.on === 'me') { if (r.round) stackUp(f, null, r, r.round); if (r.fade) stackUp(f, null, r, -r.fade); }
    else if (r.grow) for (const i of foesUp(f)) { const u = f.foes[i]; if (layers(f, u, r)) { stackUp(f, u, r, r.grow); if (r.full && u.mk[r.id] >= r.max) coreFull(K, f, r, u, i, out, (j, t) => { jam(f, j); out.push(`${f.foes[j].nm}${t}，少出一招`); }); } }
  }
  if (f.jack > 0) { f.jack--; const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * .12)); if (h > 0) { f.hp += h; out.push(`大奖还在生效，回了${h}血`); } }
}
// 按住招式牌的时候写给人看的
function coreTip(K, f, o, u) {
  const t = []; for (const r of K.cores) if (o.ar === r.id) { const n0 = orig(o), n = layers(f, u, r), g = r.gain?.[n0] || r.any && o.base && r.any || 0; if (r.pop?.[n0]) t.push(n ? `用掉${n}层${r.n}，重${Math.round(r.pop[n0] * n * 100)}%` : `${r.n}攒得越多越重，每层重${Math.round(r.pop[n0] * 100)}%`); else if (g) t.push(`${r.n}加${g}层`); if (r.stun && n0 in r.stun) t.push(r.stun[n0] ? `${r.n}到${r.stun[n0]}层能让他少出一招` : '让他少出一招'); } return t;
}
const coreTag = (K, f, o, u) => { for (const r of K.cores) if (o.ar === r.id) { const n = layers(f, u, r); if (r.pop?.[orig(o)] && n) return `${r.n}×${n}`; if (r.gain?.[orig(o)] && !(r.pop && r.pop[orig(o)])) return `${r.n}+${r.gain[orig(o)]}`; } return ''; };
// 给自动出招的估分：手里攒着的层数有价值
const coreWorth = (K, f) => K.cores.reduce((s, r) => s + (r.id === 'speech' || !r.max ? 0 : .14 * (r.on === 'me' ? layers(f, null, r) : Math.max(0, ...foesUp(f).map(i => layers(f, f.foes[i], r)))) / r.max), 0) + (f.jack > 0 ? .15 : 0);
const coreShow = (c, v, u) => coresOf(c).filter(r => r.max && (r.on === 'foe') === !!u).map(r => ({ n: r.n, v: (u ? u.mk : v.mk)?.[r.id] || 0, max: r.max })).filter(o => o.v);
