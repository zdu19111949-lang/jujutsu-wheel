// 成就。单子在 ln-feats.js，一条是 { id, g: 归在哪一类, at: 类里的小标题, n: '名字', d: '怎么拿', lv: 0 正常才有、1 困难才有、不写就都能拿, now: 1 打完一场当场就给, hid: '藏着的，没拿到只给这句提示', p: c => [这一局做到几个, 要几个, 量词], ok(W, R, c, E) }
// 成就换什么天赋写在 engine.js 的 BOONS 里，那边的 how 跟这里的 d 是同一句话，改一边要改两边，tests/feats.cjs 会对
// ok 说这一局算不算：W 是世界，R.past 是走过的节点和大事记，E 是结局
const FEATS = [];
// 打架时候的事，打完一场记一笔。w 是输赢
function didFight(c, f, w) {
  if (w > 0 && f?.foes.some(u => u.id === 'orochi8')) (c.st.did ||= {}).orochi = 1;
  if (!f || f.kill === 0) return; if (!f.bet) c.st.hands9 = (c.st.hands9 || 0) + 1; else return; const D = c.st.did ||= {}, big = c.st.ev?.big && !c.st.sim; if ((f.sparkN || 0) > (D.spark || 0)) D.spark = f.sparkN; if (w <= 0) return;
  if (big && !f.bled) D.clean = 1; if (f.hp / f.hpM < .1) D.last = 1; if (f.opened) D.den = 1; if ((f.rew || 0) > 2) D.rew = 1;
  if (Math.max(...f.foes.map(u => FOE[u.id] ? foeGrade(u.id) : 0)) - c.grade > 1) D.up = 1;
  const M = (f.pals || []).filter(p => WHO[p.id]); if (big && M.length > 1 && M.every(p => p.hp <= 0)) D.alone = 1;
}
// 又拿到了哪几个。end 是打完了，全数一遍；平时只数自己动手的和自己在场的，别处发生的等打完再说，免得提前漏了底
const featFits = (f, hard) => f.lv === undefined || f.lv === (hard ? 1 : 0);
// 走第一版骨架的局没有按日子记的那本账，照着大事记和救下来的人拼一份一样的
function plainRd(c) {
  const st = c.st, p = st.path, S = st.seen || {}, won = (...L) => L.some(k => S['won_' + k]), been = id => p.includes(id) && p.indexOf(id) <= st.i, past = p.slice(0, st.i + 1).map(id => 'node.' + id), dead = {}, from = Math.max(0, MODERN.indexOf(p.find(id => MODERN.includes(id))));
  for (const F of LIVES) if (F.who && (BURIED.includes(F.id) || ['gojo24', 'choso24'].includes(F.id)) && !lifeOk(c, F.id) && (st.life?.[F.id] === 'no' || !F.plan && MODERN.includes(F.at) && MODERN.indexOf(F.at) < from)) dead[F.who] = 1;
  if (lifeOk(c, 'geto') || lifeOk(c, 'getoD') || freeG(c) && c.st.life?.geto_f !== 'no') delete dead.geto; if (won('x1', 'x1a', 'x1c', 'x1d', 'x1e', 'x2', 'x14', 'x13', 'x11')) past.push('xm_sukuna.head'); if (won('x4')) past.push('xm_ken.dead');
  const old = (/^(nara|heian|sengoku|edo|meiji)/.exec(p[0]) || [])[1] || '', n = (st.flags || []).length, human = c.kind?.id === 'human';
  return { past: [...past, ...(st.flags || [])], ln: {}, seen: {}, w: { first: 1, dead, far: n, fame: n + (c.fame || 0), shibuya: been('shibuya') && (p[st.i] !== 'shibuya' || st.end) ? 'done' : 0, nanami: dead.nanami ? 'dead' : 'live', nobara: st.life?.nobara === 'no' ? 'hurt' : 'live', ken: st.brain === 'dead' || won('x4') ? 'dead' : 'live', ken_on: S.ken_eye, side: c.kind?.id === 'curse' ? 'curse' : st.side === 'B' ? 'user' : human && !flagged(c, 'awaken') ? 'folk' : 'free',
    cull: been('culling') ? 'on' : 0, old, via: !old || !p.some((id, i) => i <= st.i && MODERN.includes(id)) ? '' : st.reborn ? 'pact' : 'live', done: been('shinjuku') && st.end ? 1 : 0, gojo: dead.gojo ? 'dead' : 'live', geto: lifeOk(c, 'geto') ? 'stay' : 0 } };
}
function featNew(c, end) {
  if (c.mine || c.st.sim) return []; const got = featList(), rd = c.st.rd, R = rd || plainRd(c), k = c.st.lit, hard = isHard(c), out = [], E = c.st.end && (rd ? c.st.end : { ...c.st.end, t: 8 }); c.st.lit = '';
  for (const f of FEATS) if (!got[f.id] && featFits(f, hard) && (end || f.now || k && f.ok.keys?.includes(k)) && !(rd ? f.st : f.rd) && f.ok(R.w, R, c, E)) { got[f.id] = new Date().toISOString().slice(0, 10); out.push(f); }
  if (out.length) { (c.st.won9 ||= []).push(...out.map(f => f.id)); try { localStorage.setItem(FEAT_KEY, JSON.stringify(got)); } catch {} } return out;
}
// 能不能从新剧情开局：有内容，而且是 2018 年以前的现代，或者那个古代已经写好了
const roadReady = c => { mindInit(); if (!Object.values(PLOT).some(b => b.last && b.out.some(o => o.end))) return 0; const o = OLD_OF[c.era.id]; if (o) return EV[OLD[o].die] && Object.values(PLOT).some(p => p.old === o) ? 1 : 0; const y = WHEN[pathOf(c.era.id)[0]]; return y >= 1989 && y < 2018.9 ? 1 : 0; };
