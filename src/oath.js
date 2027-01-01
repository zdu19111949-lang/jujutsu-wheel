// 羂索的契约。古代的人在自己那个年代走完的时候签，现代的人在涩谷之前签，只要没有被杀，他一定会来
// st.oath 1 签了，2 没有签，3 签了以后他的计划没有成，约也就作废了。st.gifts 定金还有几样没有拿
// 咒灵用不着他来封，死在半路上的人他也等不到，羂索自己先死了的那几局也不会有
{
  const N = { date: '2018年10月下旬', n: '羂索的契约', sky: ['#0E1430', '#3A4A86', '#AEBBE8'], pact: 1, now: 1, town: 'y08', in: {}, ev: [] };
  NODES.oath = { ...N, cast: NODES.bridge.cast }; NODES.oath2 = { ...N, date: '2018年11月初', cast: NODES.culling.cast };
}
const nowPact = c => !!here(c)?.now, bound = c => c.st?.oath === 1 && !c.st.reborn && !noBrain(c);
// 把他来的那一天排进后面的节点里。涩谷以后才开局的，排在死灭回游前面
function oathIn(c, L) {
  if (c.web || c.road || c.st?.reborn || c.st?.oath || c.kind?.id === 'curse' || ['vessel', 'ancient'].includes(c.branch?.id) && !(c.st && c.st.i >= 0)) return L;
  const early = L.includes('bridge'), i = L.indexOf(early ? 'shibuya' : 'culling'); return i < 0 ? L : [...L.slice(0, i), early ? 'oath' : 'oath2', ...L.slice(i)];
}

/* ---------- 他怎么开口 ---------- */
const TERMS = '纸上写着三条：他叫你的那天，你必须到场；从今天起你不能对他出手，他也不会对你出手；作为交换，他会让你比现在强得多。';
// 坏过他的事的人，他也照样来
const foiled = c => ['geto_h', 'geto_h2', 'geto_u', 'riko_h', 'you_h', 'mecha'].some(k => lifeOk(c, k)) || flagged(c, 'getobody');
function oathSays(c) {
  const st = c.st, late = st.path[st.i] === 'oath2', B = st.side === 'B', eye = st.seen.ken_eye, old = st.path.indexOf('pact') >= 0 && st.path.indexOf('pact') < st.i;
  const who = old ? '羂索又换了一张脸，你还是一眼就认了出来。他说从前那句话到现在还算数。'
    : B ? '羂索约你在一家快要打烊的餐厅见面。' : foiled(c) ? '羂索自己找上了门。你坏过他的事，他却一点也没有生气。'
      : late ? '一个额头上有缝合线的人来找你，他就是涩谷那一晚的主谋，名字叫羂索。' : '你半夜回到家，门口的台阶上坐着一个人。他把帽檐压得很低，只露出额头上的一道缝合线，说他叫羂索。';
  const why = late ? '他说死灭回游马上就要开始，全日本的术师都要进结界里互相打，他想在那之前先和你谈一笔。' : '他说下个月他要办一件大事，正在到处找能打的人。';
  return who + (eye && !old ? '从你小时候起，他就一直在等你长大。' : '') + why + '说完，他把一张写好的纸推到了你面前。';
}

/* ---------- 签不签 ---------- */
// 谁能替你把话带给五条悟：高专的人自己就能说，普通人要认识高专的人才行
const canWarn = c => c.st.path[c.st.i] === 'oath' && c.st.side !== 'B' && !buried(c, 'gojo') && !lmGone(c, 'gojo') && (c.st.side === 'A' || ['gojo', 'ijichi', 'yuji', 'megumi', 'nanami', 'shoko', 'yaga', 'geto', 'kusakabe', 'maki', 'nobara', 'junpei'].some(q => good(c, q)));
const OATH_YES = '你在纸上按了手印。他把纸折好收进袖子里，说到了那一天他会来叫你，今天先付一份定金。', OATH_DEAL = '你说定金要拿双份。他笑着答应了，说会谈价钱的人往往活得比较久。你在纸上按了手印。';
function oathNo(c) {
  const st = c.st; if (canWarn(c)) { st.seen.warned = 1; st.clue = (st.clue || 0) + 1; return '你把那张纸推了回去。他也不勉强，站起来就走了。第二天你把这件事告诉了五条悟，他听完以后没有再开玩笑，说他会留心额头上有缝合线的人。'; }
  return st.side === 'B' ? '你说你不替别人卖命。他也不生气，把那张纸折好收了起来，说那就到时候见。' : '你把那张纸推了回去。他也不勉强，站起来就走了，说那就到时候见。';
}
function signOath(c, n, t) { const st = c.st; st.oath = 1; st.gifts = n; note(c, t); if (st.side === 'B') meet(c, { kenjaku: 1 }); st.ph = 'gift'; }
function oathStep(c) {
  const st = c.st, hit = c.power >= 10 && !st.hurt, B = st.side === 'B';
  const L = [
    { id: 'sign', n: '签下契约', t: 8, w: 50, go: '签下契约', h: '现在拿一份定金，死灭回游开始那天再涨一截，以后不能对羂索出手' },
    tongue(c) > 1 && !st.sour && { id: 'deal', n: '讨价还价', t: 10, w: 20, go: '和他讨价还价', h: '谈成了定金拿双份，谈崩了就只有原来那一份' },
    { id: 'no', n: '拒绝', t: 5, w: 24, go: '拒绝', h: canWarn(c) ? '什么都拿不到，你会把这件事告诉五条悟，涩谷那晚更容易救下他' : B ? '什么都拿不到，以后还能对他出手' : '什么都拿不到，以后照样能对他出手' },
    hit && { id: 'hit', n: '对他动手', t: 12, w: 8, go: '当场对他动手', h: '和羂索打一场，赢了就没有死灭回游' },
  ].filter(Boolean);
  return { key: 'ev', head: '羂索的契约', title: '羂索的契约', btn: '怎么选', ms: .85, ask: '', askPick: TERMS + '你签不签？', list: L, pick: L, put: o => {
    if (o.id === 'sign') return signOath(c, 1, OATH_YES);
    if (o.id === 'deal') { st.ph = 'odeal'; return; }
    st.oath = 2; if (o.id === 'no') { note(c, oathNo(c)); return turn(c); }
    // 打完还有一天空闲，再往下走
    st.days = 2; st.next = 'turn'; doEvent(c, { ...trackEv(c), id: 'K6', d: '你没有去接那张纸，抬手就打了过去。羂索往后退了两步，说他本来还挺喜欢你的。' });
  } };
}
const oathDeal = c => ({ key: 'ev', title: '讨价还价', btn: '谈得怎么样', ms: .85, ask: '你说定金要拿双份，他正在考虑。', list: [{ id: 'yes', n: '谈成了', t: 10, w: 52 }, { id: 'mid', n: '只给一份', t: 6, w: 28 }, { id: 'sour', n: '谈崩了', t: 2, w: 20 }], put: o => {
  if (o.id === 'yes') return signOath(c, 2, OATH_DEAL); if (o.id === 'mid') return signOath(c, 1, '他摇了摇头，说定金只能给一份。你想了想，还是在纸上按了手印。他把纸折好收进袖子里，说到了那一天他会来叫你。'); c.st.sour = 1; c.st.ph = 'pact'; note(c, '他听完以后摇了摇头，说只有原来的那一份，签不签都随你。');
} });

/* ---------- 定金 ---------- */
const GIFTS = [
  { id: 'cap', n: '咒力', s: '咒力', t: 9, w: 24, up: { cap: 1 }, d: '他把手按在你的肩膀上，往你身体里灌进来一大股咒力，到第二天早上也没有散掉。' },
  { id: 'ctl', n: '指点', s: '指点', t: 9, w: 24, up: { ctl: 1 }, d: '他看你放了一次咒力，指出来两处毛病。你照着改了以后，同样的一招比从前省力得多。' },
  { id: 'body', n: '身体', s: '身体', t: 8, w: 20, up: { body: 1 }, d: '他替你把身上的旧伤全治好了。第二天你一口气跑完了平时要歇三次的路。' },
  { id: 'fight', n: '招式', s: '招式', t: 8, w: 14, up: { fight: 1 }, d: '他活了一千年，见过的流派比书上写的还多。他陪你拆了半个晚上的招，教会了你两手没有人用过的。' },
  { id: 'gear', n: '一级咒具', s: '咒具', t: 11, w: 22, d: '他从袖子里抽出来一件咒具，说放在他那里也是落灰。' },
];
// 咒具要先收进包里，收好了再接着往下走
const giftStep = c => ({ key: 'ev', title: '他给了什么定金', btn: '看看定金', ms: .8, ask: '', list: GIFTS.filter(g => g.id !== c.st.gift0 && (!g.up || canUp(c, Object.keys(g.up)[0]))), put: o => {
  const st = c.st, more = --st.gifts > 0; note(c, o.d); st.gift0 = more ? o.id : '';
  if (!o.up) { st.resume = more ? 'gift' : 'gifted'; return found(c, 4); }
  apply(c, o.up); if (!more) turn(c);
} });

/* ---------- 到了那一天 ---------- */
function oathDue(c, id) {
  const st = c.st; if (webOn(c) || st.reborn) return;
  if (id === 'shibuya' && st.seen.warned && !noBrain(c) && lifeOf(c, 'gojo')) note(c, '五条悟还记得你说过的那道缝合线。他进站以前告诉你，今晚要是看见那个人，他会先动手，再问话。', 'web');
  if (st.oath !== 1) return;
  if (id === 'shibuya' && !noBrain(c)) note(c, '今晚羂索也在涩谷。你和他立过约，不能对他出手。');
  if (id === 'november') { st.oath = 3; note(c, '死灭回游没有开始，羂索也就没有来叫你。那张纸上的字一个接一个褪掉了，你和他的约到此为止。', 'web'); }
  if (id !== 'culling') return;
  note(c, '羂索来叫你了。你在纸上按过手印的那根手指烫得厉害，接着整个身体都像被人重新拧紧了一遍，他答应过的事没有骗你。', 'web');
  if (noCE(c)) apply(c, { body: 1, fight: 1 });
  else if (!c.art) { if (c.kind.id === 'human') special(c, 'awaken'); else { c.tier = undefined; c.art = undefined; apply(c, { out: 1 }); } }
  else apply(c, { out: 1, ctl: 1 });
  if (st.side === 'A') note(c, '薨星宫那一边要和羂索正面打，你和他立过约，去了也帮不上忙。');
}
// 五条悟这个时候还在不在
const lifeOf = (c, q) => !buried(c, q) && !lmGone(c, q);
// 签过约的人，碰上要和羂索动手的事只能看着
const vsKen = e => !!e.foe?.some(f => FOE[f]?.who === 'kenjaku'), OATH_OFF = '你和羂索立过约，不能对他出手';

/* ---------- 老死之前再来一次 ---------- */
// 走完新宿以后他多半已经死在乙骨忧太手里，除非你保住了他的脑袋，或者他早早就收手不干了
function kenLeft(c) {
  const st = c.st; if (st.brain === 'dead' || st.seen.won_x4) return false; if (here(c).old || here(c).pact && !here(c).now) return true;
  return st.path.slice(0, st.i + 1).includes('shinjuku') && (st.brain === 'out' || lifeOk(c, 'kenjaku24'));
}
const lastDue = c => flesh(c) && !foreverOf(c) && !c.st.reborn && !c.st.slept && !c.st.seen.lastcall && !here(c).ship && !webOn(c) && !c.st.rd && kenLeft(c) && whenOf(c) + restLeft(c) < (whenOf(c) < 1950 ? 2018 : 2086);
function lastCall(c) {
  const st = c.st, old = !WHEN[st.path[st.i]] || WHEN[st.path[st.i]] < 1900, a = Math.round(trueAge(c)); st.seen.lastcall = 1; st.ph = 'last';
  note(c, `${a}岁这一年，你病得下不了床。` + (old ? '羂索推开门走了进来，又换了一张你没有见过的脸。他在床边坐下，说上次的话还算数，现在签也还来得及，下次睁开眼睛就是一个热闹得多的年代。' : '一个额头上有缝合线的人推开病房的门，他是羂索。' + (lifeOk(c, 'kenjaku24') ? '他说当年在剧场里是你保住了他的脑袋，这份人情他一直记着。' : st.oath === 3 ? '他说上次那张约没有用上，你的名字他还留着。' : '他说2018年那一次没有办成，他又准备了几十年。') + '他可以先把你做成咒物，等到再热闹起来的时候叫醒你。'));
}
function lastStep(c) {
  const st = c.st, old = !WHEN[st.path[st.i]] || WHEN[st.path[st.i]] < 1900, L = [
    { id: 'sign', n: '签下契约', t: 11, w: 50, go: '签下契约', h: old ? '在死灭回游里受肉醒来，接着往下走' : '一觉睡到2086年，接着往下走' },
    { id: 'no', n: '不签', t: 4, w: 50, go: '不签', h: '这辈子就过到这里' }];
  return { key: 'ev', head: '羂索又来了', title: '羂索又来了', btn: '怎么选', ms: .85, ask: '', askPick: '这是最后一次机会，你签不签？', list: L, pick: L, put: o => {
    if (o.id === 'no') { note(c, '你摇了摇头。他没有再劝，在床边陪你坐到了天亮，替你把窗户打开以后才走。'); const E = st.end0; if (E) return finale(c, E.n, E.d, E.t); st.ph = 'after'; return; }
    delete st.end0; if (old) { st.slept = -restOf(c); delete st.rest; return pact(c, { id: 'sign', d: sealOf(c).d }); }
    const y = WHEN.modulo1 - whenOf(c); note(c, '你点了头。他把手按在你的额头上，你最后听见的是窗外的雨声。'); st.slept = (st.slept || 0) + y; st.to = 'modulo'; st.gapY = Math.round(y); jumpEra(c); st.hurt = 0;
    c.branch = { id: 'ancient', n: `睡了${longFor(Math.max(10, y))}的术师`, t: 10 }; st.woken = 1;
  } };
}
// 在2086年睁开眼睛
function wakeNow(c) { const st = c.st; if (!st.woken) return; st.woken = 0; note(c, '你睁开眼睛，墙上的日历写着2086年。这具身体不是原来那一具，叫醒你的人也没有留下来。'); }
