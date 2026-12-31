// 新剧情怎么一章一章往下走：开场，挑三件事做，下一盘棋，转这一章的大盘，夜里睡一觉。写法见 docs/road.md
// 往里加东西只往这几张单子里放：TIME 一章是什么时候，LNS 一条线是谁在推，EV 小事，BIG 大事（一盘棋加一张大盘）
const TIME = [], LNS = {}, EV = {}, BIG = {}, rdOf = c => c.st?.rd, wOf = c => c.st.rd.w, nowT = c => { if (!rdNames.did) { rdNames.did = 1; rdNames(); } return TIME.find(t => t.id === rdOf(c).ch); };
// 眼下在哪一年哪一处。还没选难度的时候哪儿都不在
const NOWHERE = { date: '', n: '', ev: [], cast: { A: [], B: [], C: [] } }, rdHere = c => { const C = nowT(c); return !C || c.st.i < 0 ? NOWHERE : C.here ||= { ...NODES[C.node], date: C.when, n: C.n, ev: [], old: C.old || 0, ...(C.cast ? { cast: C.cast } : {}) }; };
const txt = (t, c) => typeof t === 'function' ? t(wOf(c), c) : t, rdSay = (c, t, k) => [txt(t, c)].flat().filter(Boolean).forEach(x => note(c, x, k));
const tick = (c, ...k) => hash([c.st.seed, rdOf(c).ch, ...k].join('|')) % 1000 / 1000;
// 六张平常盘，加一张小架盘。次序、大小、颜色从头到尾不变，谁动过手脚才看得出来。m 是玩家自己的本事挪动的格子，边上会写原因
const PANS = {
  train: { t: '练得怎么样', L: [['up', '长进', 5, 8], ['flat', '没长进', 4, 3], ['hurt', '练伤', 2, 2], ['new', '悟出一招', 1, 12]] },
  road: { t: '路上怎么样', L: [['calm', '平安', 5, 6], ['beast', '碰见咒灵', 3, 4], ['man', '碰见人', 3, 8], ['lost', '走岔', 1, 11]] },
  hunt: { t: '打得怎么样', L: [['clean', '干净利落', 4, 9], ['cut', '挂彩', 4, 4], ['flee', '让它跑了', 3, 3], ['more', '还有一只', 1, 12]] },
  ask: { t: '打听到什么', L: [['news', '有用的', 4, 9], ['none', '没用的', 5, 3], ['pay', '要钱', 2, 5], ['spy', '有人在打听你', 1, 12]] },
  see: { t: '他在不在家', L: [['meal', '留你吃饭', 5, 8], ['away', '不在家', 3, 3], ['row', '吵了一架', 2, 5], ['beg', '有事求你', 2, 10]] },
  sleep: { t: '这一夜睡得怎么样', L: [['well', '伤好些', 6, 7], ['wake', '睡不着', 3, 4], ['dream', '做了个梦', 2, 10], ['knock', '有人敲门', 1, 12]] },
  brawl: { t: '打赢没有', L: [['win', '打赢了', 5, 9], ['bleed', '打赢了，带伤', 3, 6], ['gone', '打不动，走了', 3, 3], ['down', '被打倒', 1, 2]] },
};
const PAN_ID = Object.keys(PANS);
// 玩家自己挪动的格子
const PAN_MOD = {
  train: (W, c) => [W.master && ['up', 2, '有师傅带'], c.st.hurt && ['hurt', 2, '带着伤']], road: W => [(W.car || W.horse) && ['calm', 2, W.car ? '有车' : '有马'], W.fame > 5 && ['man', 2, '名气大']],
  hunt: (W, c) => [c.power > 8 && ['clean', 1, '本事比它高'], c.st.hurt && ['cut', 2, '带着伤']], ask: W => [W.friend && ['news', 2, '有熟人'], W.fame > 5 && ['spy', 2, '名气大']], see: () => [], sleep: (W, c) => [c.st.hurt && ['wake', 2, '伤口疼']],
  brawl: (W, c) => [c.power > 8 && ['win', 1, '本事比他高'], c.st.hurt && ['down', 1, '带着伤']],
};
// 把盘摆好：平常盘加上这件事自己的说法，再让玩家的本事、走在前头的几条线各过一遍手。加出来的格子从最大的那几格里拿
function panOf(c, p) {
  const W = wOf(c), R = rdOf(c), base = typeof p.pan === 'string' ? PANS[p.pan] : null, src = base ? base.L.map(([id, n, k, t]) => ({ id, n, k, t, ...(p.on?.[id] || {}) })) : p.L.filter(o => !o.if || o.if(W, c)).map(o => ({ ...o, k: typeof o.k === 'function' ? o.k(W, c) : o.k ?? 1 })); let L = src.filter(o => o.k > 0);
  const push = (id, n, why, x) => { let o = L.find(q => q.id === id); if (!o) { if (!x) return; o = { id, k: 0, t: 7, ...x }; L.push(o); } const was = o.k; for (; n > 0; n--) { const from = L.filter(q => q !== o && q.k > 1).sort((a, b) => b.k - a.k)[0]; if (!from) return; from.k--; o.k++; } for (; n < 0 && o.k > 0; n++) { const to = L.filter(q => q !== o).sort((a, b) => b.k - a.k)[0]; o.k--; to.k++; } if (why && o.k !== was) o.note = `${why}，${o.n}${o.k > was ? '多' : '少'}${CN[Math.abs(o.k - was)] === '二' ? '两' : CN[Math.abs(o.k - was)]}格`; };
  if (base) for (const m of PAN_MOD[p.pan](W, c)) if (m) push(...m); for (const m of p.mod?.(W, c) || []) if (m) push(...m);
  if (base) for (const id of rdFront(c)) { const f = LNS[id].mark?.[p.pan]; if (f) for (const m of f(W, c, R.ln[id]) || []) if (m) push(m[0], m[1], '', m[2]); }
  if (base && R.ken?.plan && rdFront(c).includes('ken')) L = kenDial(R.ken, p.pan, L); return { t: txt(p.t, c) || base.t, L: L.filter(o => o.k > 0) };
}

/* ---------- 一条条线 ---------- */
// 每条线从零走到五步。走得最远的两条在平常盘上留痕迹；到最后走得最远的那条定决战对面是谁，第二远的打到一半撞进来
const rdFront = (c, n = 2) => Object.keys(LNS).filter(id => rdOf(c).ln[id] > 0).sort((a, b) => rdOf(c).ln[b] - rdOf(c).ln[a] || LNS[b].w - LNS[a].w || (a < b ? -1 : 1)).slice(0, n);
function lnMove(c, id, n) { const R = rdOf(c); if (!LNS[id] || !n) return; if (R.ln[id] === undefined) R.ln[id] = 0; R.ln[id] = clamp(R.ln[id] + n, 0, 5); }
// 这一章发到手里的事：走得最远的两条线各一件，再随便冒头一条，剩下是平常事
function rdDeal(c) {
  const R = rdOf(c), W = wOf(c), T = R.ch, fit = e => !R.seen[e.id] && (!e.wake || R.past?.some(x => e.wake.split(' ').includes(x))) && (!e.at || e.at.split(' ').includes(T)) && (!e.if || e.if(W, c)) && (!e.of || !LNS[e.of]?.off?.(W, c)), all = Object.values(EV).filter(fit), out = [], put = e => e && !out.includes(e.id) && out.push(e.id), best = L => L.sort((a, b) => (b.w || 1) * (.4 + tick(c, b.id)) - (a.w || 1) * (.4 + tick(c, a.id)))[0];
  // 上一件大事的余波排在最前面
  const back = all.filter(e => e.wake && R.last && e.wake.split(' ').includes(R.last)); put(best(back));
  const front = rdFront(c); for (const id of front) if (!out.some(q => EV[q].of === id)) put(best(all.filter(e => e.of === id && !e.wake || e.of === id && back.includes(e))));
  const rest = all.filter(e => e.of && !front.includes(e.of)); for (let i = out.length; i < 3; i++) put(best(rest.filter(e => !out.includes(e.id) && !out.some(q => EV[q].of === e.of)).map(e => ({ ...e, w: (e.w || 1) * LNS[e.of].w })))); put(best(all.filter(e => !e.of))); R.deal = out; R.left = 3; for (const id of out) if (EV[id].of) R.up[id] = 1;
}
// 平常事总摆着两件，轮着来；身上有伤就多一件睡觉
const DAILY6 = [['~hunt', '接一单祓除咒灵的活'], ['~train', '找个地方练功'], ['~ask', '找人打听'], ['~road', '出门走一趟'], ['~see', '去看一个熟人']];
const rdRoot = (c, id) => id === 'big' ? BIG[rdOf(c).big].big : id === 'mid' ? BIG[rdOf(c).big].mid : id[0] === '~' ? RD_ANY[id.slice(1)] || { pan: id.slice(1) } : EV[id] || {};
const RD_ANY = {}, KEN_EV = {};
const kids = (c, n) => n.pick ? n.pick : typeof n.pan === 'string' ? [...PANS[n.pan].L.map(([id]) => ({ id, ...(n.on?.[id] || {}) })), ...Object.entries(n.on || {}).filter(([id]) => !PANS[n.pan].L.some(x => x[0] === id)).map(([id, o]) => ({ id, ...o }))] : n.pan?.L || [];
// 顺着存下来的那一串找回眼下这一枝
function rdNode(c) { let n = rdRoot(c, rdOf(c).at[0]); for (const id of rdOf(c).at.slice(1)) n = kids(c, n).find(o => o.id === id) || {}; return n; }

/* ---------- 走 ---------- */
// 单子里不用自己写 id，名字就是
const rdNames = () => { for (const X of [LNS, EV, BIG]) for (const k in X) X[k].id = k; };
function roadStart(c) { const st = c.st; st.path = []; st.i = -1; st.rd = { v: 2, w: { fame: 0, dead: {}, done: {} }, ln: {}, ch: '', ph: 'hard', at: [], deal: [], seen: {}, up: {}, left: 0, day: 0, log: [] }; st.ph = 'road'; }
// 走上某一枝：说场面，记后果，再看接着干什么
function rdStep(c, n) {
  const R = rdOf(c), W = wOf(c), top = rdRoot(c, R.at[0]); rdSay(c, n.d); if (n.set) Object.assign(W, n.set); n.f?.(W, c); if (n.ln) { if (typeof n.ln === 'number') lnMove(c, top.of || BIG[R.big]?.of, n.ln); else for (const k in n.ln) lnMove(c, k, n.ln[k]); } if (n.up) rdGain(c, n.up); if (n.hurt) c.st.hurt = 1; if (n.heal) c.st.hurt = 0;
  if (n.end) return rdEnd(c, n.end);
  if (n.fight) { R.ph = 'back'; const e = txt(n.fight, c); return doEvent(c, { id: 'rd_' + R.at.join('_'), n: e.n || '', kill: 1, road: 1, d: '', ...e }); }
  R.ph = n.pan ? 'pan' : n.pick ? 'ask' : 'next';
}
// 本事怎么涨：没人知道的事涨一级，有人说出去的涨两到三级，名气跟着涨
function rdGain(c, [stats, n, loud]) { const W = wOf(c), L = (stats === '*' ? ['body', 'out', 'ctl', 'cap', 'eff', 'fight'] : stats.split(' ')).filter(k => canUp(c, k)); if (L.length) apply(c, { [L[Math.floor(tick(c, 'up', R0(c)) * L.length)]]: n }); if (loud) { W.fame += loud; note(c, loud > 1 ? '这件事很多人都在传，你的名气大了不少。' : '这件事传了出去，你的名气大了一点。', 'up'); } }
const R0 = c => rdOf(c).at.join() + c.st.ch[c.st.ch.length - 1].p.length;
function roadEnter(c) {
  const st = c.st, R = rdOf(c), W = wOf(c), C = nowT(c); st.path.push(C.node); st.i++; st.ch.push({ id: C.node, date: C.when, n: C.n, p: [] }); Object.assign(R, { ph: 'pick', at: [], big: '', stage: 0, pan: null, win: 0, up: {} }); st.fresh = 1; st.ph = 'road'; st.fight = null; st.ev = null;
  if (!st.i) firstLine(c, C.node, NODES[C.node]); C.start?.(W, c); rdSay(c, C.open);
  if (C.last) { const F = rdFront(c, 9).filter(id => LNS[id].end), a = F[0] || C.none?.(W, c) || Object.keys(LNS).find(id => LNS[id].end); R.big = LNS[a].end; R.hit = F[1] || ''; R.left = 0; R.deal = []; rdSay(c, BIG[R.big].open); return; }
  if (R.ken) { kenHear(R.ken, { y: C.y, ...(W.fame > 1 ? { pow: c.power } : {}), fame: clamp(W.fame / 10, 0, 1), hurt: st.hurt ? 1 : 0 }); kenTurn(R.ken, st.seed + st.i); }
  rdDeal(c);
}
// 这一章的大事是哪一件：条件够的里头，挑走得最远的那条线的
function rdPickBig(c) { const R = rdOf(c), W = wOf(c), L = Object.values(BIG).filter(b => !b.last && b.at.split(' ').includes(R.ch) && !W.done[b.id] && (!b.if || b.if(W, c)) && (!b.of || !LNS[b.of]?.off?.(W, c))).map(b => ({ b, v: (b.w || 1) + 1.6 * (R.ln[b.of] || 0) + 1.5 * tick(c, 'big', b.id) })).sort((a, b) => b.v - a.v); return L[0]?.b.id || ''; }
// 没去管的那几条线，自己掷一回暗骰
function rdDrift(c) { const R = rdOf(c); for (const id in R.up) if (R.up[id] && EV[id]?.of && tick(c, 'drift', id) < .55) lnMove(c, EV[id].of, 1); }
function roadOn(c) {
  const R = rdOf(c), W = wOf(c); rdDrift(c); let j = TIME.findIndex(t => t.id === R.ch) + 1; for (; j < TIME.length; j++) { const T = TIME[j]; if (!T.if || T.if(W, c)) { R.ch = T.id; c.st.ph = 'turn'; return; } const s = txt(T.skip, c); if (s) note(c, s); }
  return rdEnd(c, {});
}
// 收场：名字、说法、颜色，都由决战那张大盘的格子给
function rdEnd(c, E) { const R = rdOf(c); R.ended = 1; c.st.ph = 'road'; finale(c, txt(E.n, c) || '天亮了', txt(E.d, c) || '', E.t ?? 8, E.dead ? 1 : 0); }
const RD_HARD = [{ id: 'n', n: '正常', go: '正常', h: '有辅助：对手下一步画出来，能替你出招，一盘棋能倒回三次', t: 6, w: 1 }, { id: 'h', n: '困难', go: '困难', h: '没有辅助：只看得见对手的手势，走错了不能倒回，队友倒下就是死了', t: 11, w: 1 }, { id: 'x', n: '地狱', go: '地狱', h: '还没有做好', off: '还没有做好', t: 13, w: 0 }];
function roadNext(c) {
  const st = c.st, R = rdOf(c), W = wOf(c), C = nowT(c), B = BIG[R.big];
  const spin = (p, go, x = {}) => { const { t, L } = panOf(c, p); return { key: 'rd', fix: 1, title: t, btn: x.btn || '转', ms: .95, ask: L.map(o => o.note).filter(Boolean).join('，') + (L.some(o => o.note) ? '。' : ''), ...(x.chain ? { chain: 420 } : {}), list: L.map(o => ({ id: o.id, n: o.n, s: o.s || o.n, t: o.t ?? 7, w: o.k, k: o.k, white: o.white || o.odd || 0, bad: o.bad || 0 })), put: o => go(o.id, L) }; };
  switch (R.ph) {
    case 'hard': return { key: 'ev', must: 1, head: '难度', title: '选难度', btn: '选难度', ms: .7, ask: '', askPick: '难度差在打架上。选哪一档？', list: RD_HARD.filter(o => !o.off), pick: RD_HARD, put: o => { st.hard = o.id === 'h' ? 1 : 0; R.ken = kenNew(null, st.hard); const y = WHEN[pathOf(c.era.id)[0]] ?? 2006, k = Math.max(0, TIME.findIndex(t => t.y >= y - .6)); R.ch = TIME[k].id; for (const id in LNS) if (LNS[id].from?.(W, c)) R.ln[id] = 1; st.ph = 'turn'; } };
    case 'pick': {
      if (R.left < 1) { R.ph = C.last ? 'chess' : 'big0'; return roadNext(c); }
      const L = R.deal.filter(id => !R.seen[id]).map(id => EV[id]), D = st.hurt ? [['~sleep', '躺下来养伤'], DAILY6[(st.i + R.day) % 5]] : [DAILY6[(st.i + R.day) % 5], DAILY6[(st.i + R.day + 2) % 5]], P = [...L.map(e => ({ id: e.id, n: e.n, s: e.n, go: txt(e.go, c), h: txt(e.h, c) || '' })), ...D.map(([id, go]) => ({ id, n: PANS[id.slice(1)].n || { hunt: '祓咒灵', train: '练功', ask: '打听', road: '出门', see: '看人', sleep: '养伤' }[id.slice(1)], go, h: '' }))].slice(0, 5).map((o, i) => ({ ...o, s: o.n, t: [6, 11, 8, 5, 9][i], w: 1 }));
      return { key: 'ev', head: C.when, title: '先干什么', btn: '先干什么', ms: .8, ask: '', askPick: (txt(C.q, c) || '这阵子你想干什么？') + (R.left > 1 ? `还能做${CN[R.left] === '二' ? '两' : CN[R.left]}件。` : '只够再做一件。'), list: P, pick: P, put: o => { R.left--; R.at = [o.id]; if (EV[o.id]) { R.seen[o.id] = 1; R.up[o.id] = 0; } else R.day++; rdStep(c, rdRoot(c, o.id)); } };
    }
    case 'pan': { const n = rdNode(c), p = typeof n.pan === 'string' ? n : { ...n.pan, mod: n.mod || n.pan.mod }; return spin(p, id => { R.at.push(id); rdStep(c, rdNode(c)); if (R.ph === 'next' && typeof n.pan === 'string') rdUsual(c, n.pan, id, n); }, { chain: !st.say.length }); }
    case 'ask': { const n = rdNode(c), L = n.pick.filter(o => !o.if || o.if(W, c)).map((o, i) => ({ ...o, n: o.n || txt(o.go, c).slice(0, 7), s: o.n || txt(o.go, c).slice(0, 7), go: txt(o.go, c), h: txt(o.h, c) || '', t: o.t || [6, 11, 8, 5, 9][i % 5], w: 1 })); return { key: 'ev', head: '', title: '怎么办', btn: '怎么办', ms: .7, ask: '', askPick: txt(n.q, c) || '你怎么办？', list: L, pick: L, put: o => { if (R.ken && o.way) kenHabit(R.ken, o.way); R.at.push(o.id); rdStep(c, rdNode(c)); } }; }
    case 'next': case 'back': R.ph = R.at[0] === 'big' ? 'after' : R.at[0] === 'mid' ? 'chess' : R.at[0] === '~wake' ? 'night' : R.at[0] === '~sleep' && R.bed ? 'on' : 'pick'; return roadNext(c);
    case 'big0': R.big = rdPickBig(c); R.ph = R.big ? 'chess' : 'night'; if (R.big) rdSay(c, BIG[R.big].open); return roadNext(c);
    // 一件大事能有好几盘棋，中间能插一张盘。chess(W, c, 第几盘) 给不出来了就去转大盘
    case 'chess': { const e = B.chess?.(W, c, R.stage); if (!e) { R.ph = 'big'; return roadNext(c); } rdSay(c, e.say); R.ph = 'fought'; doEvent(c, { id: 'rd_' + R.big + R.stage, n: B.n || C.n, kill: 1, big: 1, road: 1, mates: 3, d: '', ...e }); if (st.fight && R.hp) st.fight.hp = Math.max(1, Math.round(st.fight.hpM * Math.min(1, R.hp + .25))); return storyNext(c); }
    case 'fought': R.stage++; if (B.mid && R.stage === 1 && R.pan) { R.at = ['mid']; const L = R.pan; R.ph = 'mid'; return roadNext(c); } R.ph = 'chess'; return roadNext(c);
    case 'mid': return spin({ t: B.mid.t, L: rdSize(c, B.mid.L) }, id => { R.at.push(id); R.mid = id; rdStep(c, B.mid.L.find(o => o.id === id)); });
    case 'big': { if (!B.big) { R.ph = 'after'; return roadNext(c); } R.at = ['big']; return spin({ t: B.big.pan.t, L: rdSize(c, B.big.pan.L) }, id => { W.done[B.id] = id; R.last = B.id + '.' + id; (R.past ||= []).push(R.last); R.at.push(id); rdStep(c, B.big.pan.L.find(o => o.id === id)); }, { btn: '转大盘' }); }
    case 'after': W.done[B.id] ||= 'ok'; if (st.end) return null; if (R.win && B.boss && !R.woke) { R.woke = 1; B.boss.f?.(W, c); rdSay(c, B.boss.d, 'up'); R.at = ['~wake']; R.ph = 'pan'; return roadNext(c); } R.ph = 'night'; return roadNext(c);
    case 'night': R.woke = 0; R.hp = 0; if (C.last) return roadOn(c), storyNext(c); R.at = ['~sleep']; R.bed = 1; R.ph = 'pan'; return roadNext(c);
    case 'on': R.bed = 0; roadOn(c); return storyNext(c);
  }
  return null;
}
// 大盘每一格多宽：棋盘上有这一格的照棋盘最后的样子，没有的照这一格自己写的
const rdSize = (c, L) => { const R = rdOf(c), W = wOf(c), K = R.pan && Object.fromEntries(R.pan.map(o => [o.id, o.k])); let O = L.filter(o => !o.if || o.if(W, c)).map(o => ({ ...o, k: K && o.id in K ? K[o.id] : typeof o.k === 'function' ? o.k(W, c) : o.k ?? 1 })); return slots(O); };
// 平常盘转完，这件事自己没写后果的，照平常来
function rdUsual(c, pan, id, n) {
  const st = c.st, W = wOf(c), own = n.on?.[id]; if (own?.d || own?.f || own?.up || own?.pick || own?.pan) return; const say = t => note(c, t), X = RD_USUAL[pan + '.' + id]; if (X) { rdSay(c, X); return; }
  if (pan === 'train') { if (id === 'up') rdGain(c, ['*', 1]); else if (id === 'flat') say('你练了一整天，什么都没有长进。'); else if (id === 'hurt') { st.hurt = 1; say('你练得太狠，伤着了筋骨。'); } else { const q = highList(c)[0]; if (q) { learn(c, q.id); note(c, `你自己悟出了一招，学会了${q.n}。`, 'up'); } else rdGain(c, ['ctl fight', 2]); } }
  if (pan === 'hunt') { if (id === 'clean') { say('你干干净净地把它祓除了，拿到了赏钱。'); W.gold = (W.gold || 0) + 1; rdGain(c, ['fight out body', 1]); } else if (id === 'cut') { st.hurt = 1; W.gold = (W.gold || 0) + 1; say('你祓除了它，自己也挨了一下，见了血。'); } else if (id === 'flee') say('它钻进下水道跑了，你追了两条街没有追上。'); else { say('后面还藏着一只更大的，你一起收拾了，赏钱翻倍。'); W.gold = (W.gold || 0) + 2; rdGain(c, ['fight out body', 2, 1]); } }
  if (pan === 'road') { if (id === 'calm') say('一路上什么事都没有，你到得比约好的早。'); else if (id === 'beast') { say('半路上窜出来一只咒灵，你顺手把它打散了。'); rdGain(c, ['fight body', 1]); } else if (id === 'man') say('你在路上碰见一个问路的老人，陪他走了一段。'); else say('你走岔了路，天黑了才绕回来。'); }
  if (pan === 'see') { if (id === 'meal') say('他留你吃了一顿饭，两个人聊到很晚。'); else if (id === 'away') say('他不在家，门缝里塞着一张纸条，说出门几天。'); else if (id === 'row') say('你们为了一点小事吵了起来，他把门摔上了。'); else say('他有件事想求你，说到一半又说算了。'); }
  if (pan === 'ask') { if (id === 'none') say('问了一圈，全是些没用的闲话。'); else if (id === 'pay') say('那人伸出手，说先给钱再说话。你掏了钱。'); else if (id === 'spy') say('他反过来问你，最近怎么有个人到处在打听你。'); else say('你打听到了一点有用的。'); }
}
// 下完一盘棋回来：把棋盘最后的样子记给大盘
function roadFought(c, w) {
  const st = c.st, R = rdOf(c), f = st.fight, e = st.ev; f.over = 1; const P = qiPan(f); if (P) R.pan = P.map(o => ({ id: o.id, k: o.k })); R.win = w > 0 ? 1 : 0; R.hp = f.hp / f.hpM; R.qs = f.qs || {}; st.wins += w > 0 ? 1 : 0; st.loss += w > 0 ? 0 : 1; st.won = w > 0 ? 1 : 0;
  rdSay(c, w > 0 ? e.win : e.lose); if (w < 0) st.hurt = 1; e.done?.(wOf(c), c, w, f.qs || {}); st.ev = null; st.ph = 'road';
}
// 几条线往平常盘上添的格子，转到了说什么。写法 RD_USUAL['hunt.wet'] = 字
const RD_USUAL = {};
