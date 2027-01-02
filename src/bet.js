// 一架也能不下棋，转盘定输赢。开打前问一句，自己打还是转盘；菜单里能改成一直自己打、一直转盘，c.way 记着：0 每次问，1 都自己打，2 都转盘
// 平常的架转一盘，大事里的架连着转几盘，谁占了上风、黑闪、领域，前一盘的结果挪后一盘的格子，最后一盘定输赢
/* ---------- 赢面 ---------- */
const betSide = L => L.length ? Math.log(sum(L.map(p => Math.exp(.9 * p)))) / .9 : -5;
// 系数是拿自动打完的三千八百多场架量出来的，估多少，真打下来差不多就赢多少。会下棋的人自己打，赢得比这个多
function betOdds(c) {
  const f = c.st.fight, U = f.foes.filter(u => !u.off), P = f.pals.filter(p => !p.off && p.hp > 0), m = sum(U.map(u => u.m)), n = U.length || 1, pw = id => FOE[id] ? fpow(FOE[id]) : 0;
  const x = 7.15 + .29 * (betSide([c.power, ...P.map(p => pw(p.id) * .9).filter(v => v > 0)]) - betSide(U.map(u => pw(u.id)))) - 1.48 * Math.log(Math.max(.05, sum(U.map(u => u.hp)) / f.hpM)) + 2.29 * Math.log(Math.max(.1, f.hp / f.hpM))
    - .5 * m - .34 * n - 1.86 * m / n + (c.st.ev?.qi ? 2 : 0) - (isHard(c) ? .3 : 0) - (f.big ? .53 : 0) - (f.kill === 0 ? .33 : 0) + (f.foes.some(u => u.regrow) ? 1.6 : 0) + (blessed(c, 'tough') ? .5 : 0) + (blessed(c, 'first') ? .3 : 0) + (blessed(c, 'edge') ? .2 : 0);
  return clamp(1 / (1 + Math.exp(-x)), .03, .97);
}
/* ---------- 一共转几盘，每一盘有哪几格 ---------- */
// 一格是 [编号, 写在盘上的字, 多大, 颜色, 往哪边推]。推是后面几盘的赢面跟着挪多少
function betPans(c, p) {
  const f = c.st.fight, K = kit(c), R = c.st.rd, mine = !!K.on.domain, his = K.foes.some((k, i) => f.foes[i].hp > 0 && !f.foes[i].off && k.domS), simple = ['simple', 'petal', 'basket', 'amplify'].some(id => owns(c, id)), lit = !noCE(c) && !!K.flash, dark = f.foes.some(u => BLACK.has(u.id)), W = { end: 1 };
  if (f.kill === 0 || c.st.ev?.qi || !f.big) return W;
  W.up = [['good', '你压着他打', .15 + .5 * p, 9, .9], ['even', '打得有来有回', .32, 6, 0], ['bad', '被他压着打', .15 + .5 * (1 - p), 3, -.9]];
  const top = f.two || R && PLOT[R.big]?.last || Math.max(...f.foes.map(u => FOE[u.id] ? foeGrade(u.id) : 0)) > 12;
  if (mine || his) W.den = [...(mine ? [['mine', '你的领域罩住他', his ? .36 : .5, 12, 1.2]] : []), ['even', mine && his ? '两个领域全碎了' : mine ? '他冲了出去' : '你打断了他', mine && his ? .34 : .5, 6, mine && !his ? 0 : .1], ...(his ? simple ? [['hold', '简易领域撑住了', mine ? .18 : .3, 8, -.1]] : [] : []), ...(his ? [['his', '他的领域罩住你', simple ? .12 : mine ? .3 : .5, 2, -1.2]] : [])];
  if (top || !W.den) W.spark = lit || dark ? [...(lit ? [['good', '你打出黑闪', blessed(c, 'flash') ? .4 : owns(c, 'flash') ? .28 : .16, 12, .9]] : []), ['even', '谁都没打出来', .6, 6, 0], ...(dark ? [['bad', '他打出黑闪', .16, 2, -.9]] : [])] : [['good', '打了个结实', .3 + .3 * p, 9, .7], ['even', '都躲开了', .34, 6, 0], ['bad', '挨了个结实', .3 + .3 * (1 - p), 3, -.7]];
  if (f.two) W.form = [['good', '趁他换手打中了', .3, 11, .8], ['even', '他换完了', .7, 4, -.25]];
  return W;
}
const BET_ORDER = ['up', 'spark', 'den', 'form', 'end'], BET_T = { up: '谁占上风', spark: '黑闪', den: '领域', form: '他换回了四只手', end: '最后一下' };
const betSeq = W => BET_ORDER.filter(k => W[k]), betAt = x => 1 / (1 + Math.exp(-x));
// 前面几盘怎么转都算上，平均下来还得是原来那个赢面。倒着找出起点该放在哪
function betBase(W, p) {
  const L = betSeq(W).filter(k => k !== 'end').map(k => { const s = sum(W[k].map(o => o[2])); return W[k].map(o => [o[2] / s, o[4]]); }); if (!L.length) return Math.log(p / (1 - p));
  const mean = x => { const go = (i, w, y) => i === L.length ? w * betAt(y) : sum(L[i].map(([q, v]) => go(i + 1, w * q, y + v))); return go(0, 1, x); }; let a = -9, b = 9; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (mean(m) < p) a = m; else b = m; } return (a + b) / 2;
}
// 最后一盘：赢面里再分干净赢、带伤赢、只剩一口气。越悬的架，赢下来身上越难看
const betEnd = p => { const a = p > .9 ? .85 : p > .75 ? .66 : p > .5 ? .44 : .38, z = p > .9 ? .01 : p > .75 ? .06 : p > .5 ? .18 : .25; return [['win', '打赢了', p * a, 9], ['bleed', '打赢了，带伤', p * (1 - a - z), 6], ['last', '剩一口气，赢了', p * z, 11], ['down', '没打过', 1 - p, 2]].filter(o => o[2] > .004); };

/* ---------- 走流程 ---------- */
const betAsks = c => !c.st.sim && (c.way === 0 || c.way === 2);
const betDice = (c, k) => (hash([c.st.seed, c.st.fight.id, k].join('|')) % 9973) / 9973, betPick = (c, k, L) => L[Math.floor(betDice(c, k) * L.length)];
// now：刚在上一页点了转盘，第一盘自己转起来
function betOn(c, now) { const f = c.st.fight, p = betOdds(c), W = betPans(c, p); f.bet = { p, x: betBase(W, p), W, i: 0, now }; c.st.ph = 'bet'; }
function betStep(c) {
  const st = c.st, f = st.fight, pct = p => Math.round(p * 100) + '%';
  if (st.ph === 'way') {
    const p = betOdds(c), n = betSeq(betPans(c, p)).length, U = f.foes.filter(u => !u.off), nm = u => u.nm + (FOE[u.id] ? `（${TIER[foeGrade(u.id)]}）` : '');
    const P = [{ id: 'hand', n: '自己打', s: '自己打', go: '自己打', h: '上棋盘，一步一步自己走', t: 9, w: 1 }, { id: 'spin', n: '转盘定输赢', s: '转盘', go: '转盘定输赢', h: `${n > 1 ? `连着转${CN[n]}盘` : '转一盘'}${isHard(c) ? '' : `，赢面${pct(p)}`}`, t: 6, w: 1 }];
    return { key: 'ev', must: 1, head: '这一架怎么打', title: '这一架怎么打', btn: '怎么打', ms: .7, ask: '', askPick: `对面是${listOf(U.map(nm))}，这一架怎么打？`, list: P, pick: P, put: o => o.id === 'hand' ? fightOn(c) : betOn(c, 1) };
  }
  const L = f.bet, k = betSeq(L.W)[L.i], now = k === 'end' ? betAt(L.x) : betMean(L), S = k === 'end' ? betEnd(now).map(o => o[0] === 'down' && blessed(c, 'b_coin') ? [o[0], o[1], o[2] * .7, o[3]] : o) : L.W[k], n = betSeq(L.W).length, it = f.foes.some(u => isFiend(u.id));
  return { key: 'rd', fix: 1, title: k === 'end' && n < 2 ? '这一架打得怎么样' : BET_T[k], btn: '转', ms: .95, ...(L.now && !L.i ? { chain: 420 } : {}), ask: isHard(c) ? '' : `现在的赢面${pct(now)}。`, list: S.map(([id, t, w, c1]) => ({ id, n: it ? t.replace(/他/g, '它') : t, s: it ? t.replace(/他/g, '它') : t, t: c1, w, k: w })), put: o => k === 'end' ? betDone(c, o.id) : betTurn(c, k, o.id) };
}
const betMean = L => { const Q = betSeq(L.W).slice(L.i).filter(k => k !== 'end').map(k => { const s = sum(L.W[k].map(o => o[2])); return L.W[k].map(o => [o[2] / s, o[4]]); }), go = (i, w, y) => i === Q.length ? w * betAt(y) : sum(Q[i].map(([q, v]) => go(i + 1, w * q, y + v))); return go(0, 1, L.x); };
// 转完一盘，说一说打成了什么样。句子用的是招式自己原来那些
function betTurn(c, k, id) {
  const f = c.st.fight, L = f.bet, K = kit(c), X = L.W[k].find(o => o[0] === id), up = f.foes.map((u, i) => i).filter(i => !f.foes[i].off), i = up[Math.floor(betDice(c, k + 'who') * up.length)], u = f.foes[i], F = u.nm, D = k === 'den' ? K.foes.findIndex((q, j) => q.domS && !f.foes[j].off) : -1, H = D >= 0 ? f.foes[D].nm : F;
  const used = L.used ||= [], one = (A, key) => { const B = A.filter(d => !used.includes(d)), q = (B.length ? B : A)[Math.floor(betDice(c, k + key) * (B.length || A.length))]; used.push(q); return q; };
  const mine = [...K.mine].filter(o => o.base && !o.dom && !o.once && o.id !== 'flash' && !block(K, f, o).replace(/^还差\d+格$/, '')).sort((a, b) => b.base - a.base).slice(0, 5).map(o => o.d).filter(Boolean), his = K.foes[i].his.filter(o => o.base && !o.dom && o.d).map(o => o.d), a = mine.length ? '你' + one(mine, 'a') : '你抢上去就是一拳', b = his.length ? F + one(his, 'b') : F + '扑了上来', w = one(TALK.win, 'w').replaceAll('{f}', F).replace('，这一轮归你', ''), l = one(TALK.lose, 'l');
  const T = {
    up: { good: [`${a}，${w}。`], even: [`${a}，${b}，两边都挨了一下，谁也没有退。`], bad: [`${b}，${l}。`] },
    spark: L.W.spark?.some(o => /黑闪/.test(o[1])) ? { good: [TALK.flash.replaceAll('{f}', F) + '。'], even: [`${b}，${a}，黑色的火花一次都没有亮起来。`], bad: [`黑色的火花在${f.foes.find(q => BLACK.has(q.id))?.nm || F}手上炸开，${l}。`] } : { good: [`${a}，${w}。`], even: [`${b}，你侧身让了过去，回手那一下也打空了。`], bad: [`${b}，${l}。`] },
    den: { mine: [`你结了印，张开领域，把${F}整个罩在了里面，每一下都落在了实处。`], even: [K.on.domain && D >= 0 ? `你和${H}同时张开了领域，两边的结界顶在一起，谁也没压过谁，最后一块儿碎了。` : K.on.domain ? `你张开了领域，${F}抢在结界合上以前冲了出去。` : `${H}刚要结印，就被你一脚踹断了。`], hold: [`${H}张开了领域。你蹲下去撑起自己那一小圈，等外面的东西散干净，衣服上全是口子。`], his: [`${H}张开了领域，里面的每一下都落在了你身上，${l}。`] },
    form: { good: [`${F}换回四只手的那一下，${a}。`], even: [`${F}换回了原来的样子，四只手，两张脸。`] },
  }[k][id];
  for (const t of T) note(c, t); L.x += X[4]; L.i++;
}
function betDone(c, id) {
  const f = c.st.fight, K = kit(c), w = id === 'down' ? -1 : 1, p = betAt(f.bet.x), hp = { win: .85, bleed: .45, last: .1, down: 0 }[id];
  f.hp = Math.round(f.hpM * hp * (w > 0 ? Math.min(1, .25 + f.hp / f.hpM) : 1)); if (w > 0) f.hp = Math.max(1, f.hp);
  // 收服咒灵的人，赢了照样能把对手收进肚子
  const x = []; if (w > 0) for (const [i, u] of f.foes.entries()) if (!u.off) { u.hp = 0; jarCatch(K, f, i, x); } for (const t of x) note(c, t + '。');
  // 队友也会倒下，越悬的架倒得越多。困难里倒下就是死了
  const fall = w < 0 ? .3 : p > .9 ? .05 : p > .75 ? .1 : p > .5 ? .17 : .28; f.pals.forEach((q, i) => { if (!q.off && q.hp > 0 && betDice(c, 'fall' + i) < fall) q.hp = 0; });
  if (id === 'bleed') note(c, '你身上也见了血，袖子湿了半边。'); if (id === 'last') note(c, '你也只剩下一口气，扶着膝盖站了很久。'); for (const a of lineArts(c)) lineXp(c, a, a === c.art?.id ? 8 : 3); settleFight(c, w);
}
