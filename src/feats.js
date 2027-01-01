// 成就。新成就往 FEATS 里加一条：{ id, n: '名字', d: '做了什么', lv: 0 正常才有、1 困难才有、不写就都能拿, now: 1 打完一场当场就给, rd: 1 一天一天走的局才有, st: 1 照时间节点走的局才有, ok(W, R, c, E) }
// 成就换什么天赋写在 engine.js 的 BOONS 里
// ok 说这一局算不算：W 是世界，R.past 是走过的大事和结果（'parade.free' 这样），R.big 是决战，R.ln 是各条线走到第几步，E 是结局
const FEATS = [];
// 打架时候的事，打完一场记一笔。w 是输赢
function didFight(c, f, w) {
  if (!f || f.kill === 0) return; if (!f.bet) c.st.hands9 = (c.st.hands9 || 0) + 1; else return; const D = c.st.did ||= {}, big = c.st.ev?.big && !c.st.sim; if ((f.sparkN || 0) > (D.spark || 0)) D.spark = f.sparkN; if (w <= 0) return;
  if (big && !f.bled) D.clean = 1; if (f.hp / f.hpM < .1) D.last = 1; if (f.opened) D.den = 1; if ((f.rew || 0) > 2) D.rew = 1;
  if (Math.max(...f.foes.map(u => FOE[u.id] ? foeGrade(u.id) : 0)) - c.grade > 1) D.up = 1;
}
// 照时间节点走的局没有一天一天那本账。把大事记、救下来的人、走过的地方换成同一套写法，下面那些 ok 就不用写两遍
const FIRST_KEY = {
  救下了天内理子: 'star.back', 救下了灰原雄: 'haibara.live', 拦住了夏油杰叛逃: 'village.hold', 让夏油杰活过了圣诞夜: 'body.save', '看着夏油杰下葬，没让任何人碰他的遗体': 'ken_morgue.ash', 救下了与幸吉: 'mecha.live', 救下了吉野顺平: 'kawasaki.boy',
  五条悟没有被封印: 'shibuya.kick', 和五条悟一起守住了涩谷的站台: 'shibuya.kick', 救下了夜蛾正道: 'yaga.save', 把真希和真依一起带出了禅院家: 'zenin.both', 从加茂宪伦的寺院里救出了九相图的母亲: 'me_door.out', 从宿傩手里抢回了自己的身体: 'xm_sukuna.mback',
  在平安时代正面击败了两面宿傩: 'he_hunt.win', 在安土城祓除了第六天魔王: 'nobu_castle.hold', 在本能寺祓除了第六天魔王: 'nobu_castle.hold',
  亲手终结了两面宿傩: 'xm_sukuna.head', 代替五条悟战胜了全盛的两面宿傩: 'xm_sukuna.head', 和五条悟联手打赢了全盛的两面宿傩: 'xm_sukuna.head', 在新宿正面打赢了全盛的两面宿傩: 'xm_sukuna.head', 在新宿接连打赢了五条悟和两面宿傩: 'xm_sukuna.head', 在最后关头从背后捅了宿傩一刀: 'xm_sukuna.head',
};
function firstBook(c) {
  const st = c.st, F = st.flags || [], went = (st.path || []).slice(0, st.i + 1), live = id => lifeOk(c, id), dead = {}, home = live('geto18') || live('getoD') || live('geto') && st.life?.geto18 !== 'no', end = '了结了活了一千年的羂索', late = st.ch?.find(h => h.flag === end)?.id === 'shinjuku';
  for (const L of LIVES) if (L.who && !L.plan && !STILL_HERE.has(L.id)) dead[L.who] = live(L.id) ? 0 : 1; if (home) dead.geto = 0;
  return { past: [...went, ...F, ...F.map(f => FIRST_KEY[f]).filter(Boolean), ...(late ? ['xm_ken.dead'] : [])], ln: {}, seen: {}, w: { first: 1, dead, far: F.length, there: went.includes('shinjuku') ? 1 : 0, done: st.end && went.includes('shinjuku') && !(st.end.dead && went.at(-1) === 'shinjuku') ? 1 : 0, shibuya: went.includes('train') || went.includes('culling') ? 'done' : '',
    nanami: live('nanami') ? 'live' : 'dead', nobara: live('nobara') ? 'live' : 'hurt', gojo: dead.gojo ? 'dead' : 'live', geto: live('geto') && home ? 'stay' : '', ken: F.includes(end) ? 'dead' : '', duel: live('heads') ? 'peace' : '', side: c.kind?.id === 'curse' ? 'curse' : c.branch?.id === 'curser' ? 'user' : c.kind?.id === 'human' ? 'folk' : '',
    old: OLD_OF[c.era?.id] ? 1 : 0, via: !OLD_OF[c.era?.id] ? '' : st.reborn ? 'pact' : went.includes('culling') ? 'live' : '' } };
}
// 又拿到了哪几个。end 是打完了，全数一遍；平时只数自己动手的和自己在场的，别处发生的等打完再说，免得提前漏了底
const featFits = (f, hard) => f.lv === undefined || f.lv === (hard ? 1 : 0);
function featNew(c, end) {
  if (c.mine || c.st.sim) return []; const got = featList(), rd = c.st.rd, R = rd || firstBook(c), k = c.st.lit, hard = isHard(c), out = [], E = c.st.end && (rd ? c.st.end : { ...c.st.end, t: 8 }); c.st.lit = '';
  for (const f of FEATS) if (!got[f.id] && featFits(f, hard) && (end || f.now || k && f.ok.keys?.includes(k)) && !(rd ? f.st : f.rd) && f.ok(R.w, R, c, E)) { got[f.id] = new Date().toISOString().slice(0, 10); out.push(f); }
  if (out.length) { (c.st.won9 ||= []).push(...out.map(f => f.id)); try { localStorage.setItem(FEAT_KEY, JSON.stringify(got)); } catch {} } return out;
}
// 能不能从新剧情开局：有内容，而且是 2018 年以前的现代，或者那个古代已经写好了
const roadReady = c => { mindInit(); if (!Object.values(PLOT).some(b => b.last && b.out.some(o => o.end))) return 0; const o = OLD_OF[c.era.id]; if (o) return EV[OLD[o].die] && Object.values(PLOT).some(p => p.old === o) ? 1 : 0; const y = WHEN[pathOf(c.era.id)[0]]; return y >= 1989 && y < 2018.9 ? 1 : 0; };
