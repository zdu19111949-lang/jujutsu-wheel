// 成就。新成就往 FEATS 里加一条：{ id, n: '名字', d: '做了什么', lv: 0 正常才有、1 困难才有、不写就都能拿, now: 1 打完一场当场就给, ok(W, R, c, E) }
// 成就换什么天赋写在 engine.js 的 BOONS 里
// ok 说这一局算不算：W 是世界，R.past 是走过的大事和结果（'parade.free' 这样），R.big 是决战，R.ln 是各条线走到第几步，E 是结局
const FEATS = [];
// 打架时候的事，打完一场记一笔。w 是输赢
function didFight(c, f, w) {
  if (!f || f.kill === 0) return; if (!f.bet) c.st.hands9 = (c.st.hands9 || 0) + 1; else return; const D = c.st.did ||= {}, big = c.st.ev?.big && !c.st.sim; if ((f.sparkN || 0) > (D.spark || 0)) D.spark = f.sparkN; if (w <= 0) return;
  if (big && !f.bled) D.clean = 1; if (f.hp / f.hpM < .1) D.last = 1; if (f.opened) D.den = 1; if ((f.rew || 0) > 2) D.rew = 1;
  if (Math.max(...f.foes.map(u => FOE[u.id] ? foeGrade(u.id) : 0)) - c.grade > 1) D.up = 1;
}
// 又拿到了哪几个。end 是打完了，全数一遍；平时只数自己动手的和自己在场的，别处发生的等打完再说，免得提前漏了底
const NO_RD = { past: [], w: { dead: {} }, ln: {}, seen: {} }, featFits = (f, hard) => f.lv === undefined || f.lv === (hard ? 1 : 0);
function featNew(c, end) {
  if (c.mine || c.st.sim) return []; const got = featList(), R = c.st.rd || NO_RD, k = c.st.lit, hard = isHard(c), out = []; c.st.lit = '';
  for (const f of FEATS) if (!got[f.id] && featFits(f, hard) && (end || f.now || k && f.ok.keys?.includes(k)) && f.ok(R.w, R, c, c.st.end)) { got[f.id] = new Date().toISOString().slice(0, 10); out.push(f); }
  if (out.length) { (c.st.won9 ||= []).push(...out.map(f => f.id)); try { localStorage.setItem(FEAT_KEY, JSON.stringify(got)); } catch {} } return out;
}
// 能不能从新剧情开局：有内容，而且是 2018 年以前的现代，或者那个古代已经写好了
const roadReady = c => { mindInit(); if (!Object.values(PLOT).some(b => b.last && b.out.some(o => o.end))) return 0; const o = OLD_OF[c.era.id]; if (o) return EV[OLD[o].die] && Object.values(PLOT).some(p => p.old === o) ? 1 : 0; const y = WHEN[pathOf(c.era.id)[0]]; return y >= 1989 && y < 2018.9 ? 1 : 0; };
