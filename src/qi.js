// 棋盘上除了把人打光，还有别的事要干。每张图写清楚：摆什么、谁站哪儿、几轮、对手照什么规矩走、每轮末了图上变什么、怎样算完
// 眼下剧情里没有用到这样的图，要加一张就往 QI 里放。困难难度只看得见手势，用的也是这里的 SIGN
// 图的本子在 QI 里，战斗那边只在五个地方问它：开打摆人、轮到对手、一轮结束、算不算完、你能多做什么
const LAND = {
  W: { n: '墙', r: 1, l: 1 }, P: { n: '柱子', r: 1, l: 1, push: 1 }, C: { n: '车', r: 1, l: 1, push: 1 }, B: { n: '冷藏车', r: 1, l: 1, push: 1 }, M: { n: '行人', r: 1, soft: 1 },
  R: { n: '倒下的柱子' }, S: { n: '地铁口' }, D: { n: '门' }, F: { n: '火', hurt: .1, say: '火烧到了脚底下' }, K: { n: '裂开的地' },
  Z: { n: '它的身子', r: 1, l: 1 }, A: { n: '搁在地上的胳膊', r: 1 }, U: { n: '翻倒的公交车', r: 1, l: 1 }, H: { n: '切成两半的车' }, V: { n: '空的冷藏车', r: 1, l: 1 }, J: { n: '门撞死的冷藏车', r: 1, l: 1 }, E: { n: '灵车', r: 1, l: 1 },
  L: { n: '庙' }, Y: { n: '式神飞过的线', hurt: .09, say: '那道亮线往里一收' }, T: { n: '大屏幕', r: 1, l: 1, push: 1 }, N: { n: '采访车', r: 1, l: 1 }, X: { n: '踩下来的脚', r: 1 }, G: { n: '跟着来的人', r: 1 },
};
// 一张盘分十二格，份数加起来不对就从最大的那一格里扣或者补
const slots = L => { L = L.map(o => ({ ...o, k: Math.max(0, Math.round(o.k)) })); let n = sum(L.map(o => o.k)); const big = () => L.reduce((a, b) => b.k > a.k ? b : a); while (n > 12) { big().k--; n--; } const last = L.find(o => o.rest) || big(); if (n < 12) last.k += 12 - n; return L; };
const QI = {}, qiOf = f => f?.qi ? QI[f.qi] : null, cellAt = (x, y) => y * 6 + x, colOf = i => i % boardSize, rowOf = i => Math.floor(i / boardSize), onBoard = (x, y) => x >= 0 && y >= 0 && x < boardSize && y < boardRows;

// 开打以前把图铺好。手数和血量还用原来那一套
function qiLay(c, f, e) {
  const Q = QI[e.qi]; if (!Q) { if (isHard(c)) { f.hard = 1; if (!e.lift) for (const u of f.foes) { u.hpM = Math.round(u.hpM * 1.3); u.hp = Math.round(u.hp * 1.3); u.F += .8; } } return f; } Object.assign(f, { qi: e.qi, rows: Q.rows || 6, qs: { ...(e.qs || {}) }, hard: isHard(c) ? 1 : 0 }); layBoard(f);
  f.land = { ...(typeof Q.land === 'function' ? Q.land(f, c) : Q.land) }; f.kids = (typeof Q.kids === 'function' ? Q.kids(f, c) : Q.kids || []).map(k => ({ hp: 1, hpM: 1, nm: WHO[k.id]?.n || k.nm, ...k }));
  f.mine = c.power; if (Q.foe) f.foes.forEach(u => u.m = 1); f.cell = Q.me; f.foes.forEach((u, i) => { u.cell = Q.stand?.[i] ?? u.cell; }); f.pals.forEach((u, i) => { u.cell = Q.pal?.[i] ?? u.cell; }); Q.open?.(f, c); f.sky = e.sky?.length ? 1 : 0; for (const u of f.pals) if (e.sky?.includes(u.id)) { u.sky = 1; u.keep = u.hp; u.hp = 0; u.off = 1; } settleCells(f); return f;
}
// 直线上有没有东西挡着
function sightLine(f, a, b) {
  if (!f.land) return true; let x = colOf(a), y = rowOf(a); const X = colOf(b), Y = rowOf(b), n = Math.max(Math.abs(X - x), Math.abs(Y - y));
  for (let i = 1; i < n; i++) if (lineAt(f, cellAt(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n)))) return false; return true;
}

// 你在这张图上能多做的事。fee 是花几点，cells 是要挑一个格子，挑好以后走 run
function qiActs(c, f) {
  const Q = qiOf(f); if (!Q?.acts || f.over) return []; return Q.acts(f, c).map(o => ({ qi: 1, base: 0, cost: 0, t: 8, k: 'ward', s: o.n.slice(0, 5), ...o, id: 'qi_' + o.id }));
}
const qiBlock = (f, o) => o.off || (o.cells && !o.cells.length ? '够不着' : o.fee > apLeft(f) ? '差' + (o.fee - apLeft(f)) + '点' : '');
function qiDo(K, f, id, log) {
  // 替你盘算的时候 f 是抄出来的一份，招要照这一份重新摆，不然动的是真的那一份
  const o = qiActs(K.c, f).find(q => q.id === id); if (!o || qiBlock(f, o)) throw Error('这会儿做不了 ' + id); const cell = K.requestedCells?.[0] ?? o.cells?.[0]; if (o.cells && !o.cells.includes(cell)) throw Error('够不着那里');
  f.ap = apLeft(f) - o.fee; K.spentMove = id; K.paidAP = o.fee; const x = [], hits = [], e = { by: 'me', id, n: o.n, d: '', k: o.k, t: o.t, x, hits, pop: [] };
  // 当场要转一回盘的：先把话说出来，停下来转，转完接着走 done
  if (o.spin && K.spin) { const L = o.spin(f).filter(q => q.k > 0); f.ask = { k: 'qi', id, cell, t: o.ask || o.n, L }; if (log) log.push({ ...e, d: o.d, pend: 1, s: mark(f) }); return 2; }
  if (o.spin) { const L = o.spin(f).filter(q => q.k > 0), b = L.reduce((a, q) => q.k > a.k ? q : a); const said = o.done(K, f, b.id, x, hits, e, cell); e.full = said ? 1 : 0; e.d = said || o.d; if (log) log.push({ ...e, s: mark(f) }); return apFinish(K, f, log, false); } { const said = o.run(K, f, cell, x, hits, e); e.full = said ? 1 : 0; e.d = said || o.d || ''; } if (log) log.push({ ...e, s: mark(f) }); return apFinish(K, f, log, false);
}
// 盘停了，照停下的那一格往下走
function qiSpun(K, f, a, got, log) {
  if (a.i !== undefined) { f.fate = got; return flow(K, f, log); }
  const o = qiOf(f).acts(f, K.c).find(q => 'qi_' + q.id === a.id), x = [], hits = [], e = { by: 'me', id: a.id, n: a.L.find(q => q.id === got).n, d: '', k: o.k || 'ward', t: a.L.find(q => q.id === got).t || o.t || 8, x, hits, pop: [] };
  // 结果那句话自己带着主语，前头不再添「你」
  f.fate = ''; const said = o.done(K, f, got, x, hits, e, a.cell); e.full = said ? 1 : 0; e.d = said || o.d; if (log) log.push({ ...e, s: mark(f) }); return apFinish(K, f, log, false);
}

/* ---------- 照规矩动手的对手 ---------- */
// aim 说他眼下这一步要干什么：手势、打哪几格、走到哪里。你每动一下就重算一遍，正常难度画在格子上，困难只看得见手势
const SIGN = { two: '竖起两根手指', fist: '攥着拳', open: '张开五指', pray: '合着掌', foot: '抬起了脚', idle: '垂着手' };
const qiAims = f => { const Q = qiOf(f); return Q?.aim && !f.over ? f.foes.map((u, i) => u.hp > 0 && !u.off ? Q.aim(f, i) : null) : []; };
const oursOf = f => [...(f.hp > 0 ? [{ u: f, me: 1, key: 'me' }] : []), ...palsUp(f).map(j => ({ u: f.pals[j], p: j, key: 'p' + j }))], standOf = f => (f.kids || []).filter(k => !k.gone && !k.safe);
// 他比你强多少，落到身上的就重多少，最轻六成，最重一倍半
const biteOf = (f, i) => clamp(1 + ((f.foes[i]?.F ?? f.mine) - f.mine) * .04, .7, 1.25);
function qiHurt(K, f, i, t, frac, E, o = {}) {
  if (t.me) { if (submerged(f)) return 0; if (wallUp(f) && !o.thru) { E.hits.push({ me: 1, v: 0, stop: 1 }); E.x.push('可是停在了你面前一寸'); return 0; } const v = Math.max(1, Math.round(f.hpM * frac * biteOf(f, i) * (f.guard || 1))); f.guard = 1; hurtMe(f, v); E.hits.push({ me: 1, v }); return v; }
  const v = Math.max(1, Math.round(t.u.hpM * frac * (f.hard ? 1.15 : 1))); t.u.hp = Math.max(0, t.u.hp - v); E.hits.push({ p: t.p, v }); if (t.u.hp <= 0) qiFall(f, t.u, E.x); return v;
}
// 自己人倒下了：人躺在原地，拖得走就不算没了
function qiFall(f, u, x) { if (u.fell) return; u.fell = 1; x.push(u.nm + '倒下了'); (f.kids ||= []).push({ id: u.id, nm: u.nm, cell: u.cell, down: 1, mate: 1, hp: 1, hpM: 1 }); }

// 站在火里、站在线上的，轮末掉血
function qiScald(K, f, log) { const by = {}; for (const t of oursOf(f)) { const L = LAND[f.land[t.u.cell]]; if (L?.hurt) (by[f.land[t.u.cell]] ||= []).push(t); } for (const k in by) { const E = { x: [], hits: [], pop: [] }; for (const t of by[k]) qiHurt(K, f, 0, t, LAND[k].hurt, E, { thru: 1 }); if (log) log.push({ by: '', k: 'note', n: '', d: LAND[k].say + '。', t: 9, ...E, s: mark(f) }); } }
function qiBell(K, f, log) { const Q = qiOf(f); if (!Q) return; qiScald(K, f, log); if (f.hp <= 0) return; Q.round?.(K, f, (d, o = {}) => { if (log) log.push({ by: '', k: 'note', n: '', t: 6, x: [], hits: [], pop: [], ...o, d, s: mark(f) }); }); }
// 算不算完：1 办成了，-1 没办成，0 接着下
function qiOver(K, f, log) { const Q = qiOf(f); if (!Q || !Q.over) return 0; for (const u of f.pals) if (u.hp <= 0 && !u.off && !u.fell && !SK[u.id]) qiFall(f, u, []); return Q.over(f, K, log) || 0; }
// 挂在棋盘上头的小转盘：下完这一盘，大转盘上每一格有多宽。走一步变一步
const qiPan = f => qiOf(f)?.pan?.(f) || null;

// 他现了形，这一轮看得见，也打得着
function qiShow(f, u, x, t) { u.veil = 0; u.seen = f.r; f.qs.found = (f.qs.found || 0) + 1; x.push(t); f.signs = []; f.at = f.foes.indexOf(u); }

/* ---------- 图上的替我出招 ---------- */
// 每一样能做的都试一遍：做完就收手，让对手走完这一轮，看局面好了还是坏了。大盘上好格子多了多少、自己还剩多少血，都算进去
function qiWorth(f, w, K) {
  const Q = qiOf(f), P = qiPan(f) || [], n = sum(P.map(o => o.k)) || 1, T = oursOf(f);
  return (w > 0 ? 3 : w < 0 ? -6 : 0) + 2.4 * sum(P.map(o => o.k * (o.bad ? -1 : o.t > 10 ? 1 : o.t > 7 ? .35 : 0))) / n + 1.6 * f.hp / f.hpM - (f.hp < f.hpM * .3 ? .8 : 0) + .3 * sum(T.filter(t => !t.me).map(t => .4 + .6 * t.u.hp / t.u.hpM)) - .9 * shareOf(f.foes) + (Q.lean?.(f) || 0) - f.r * .03;
}
function qiBest(K, f) {
  const now = f.r, try1 = (id, x = {}) => { const g = cloneF(f); let w = 0; try { w = take1({ ...K, spin: 0, ...x }, g, id); if (!w && g.r === now && g.q[0] === 'me' && apLeft(g)) w = take1({ ...K, spin: 0, requestedCells: null }, g, 'apEnd'); } catch (e) { return -99; } return w === 2 ? -99 : qiWorth(g, w, K); };
  let id = 'apEnd', top = try1('apEnd') + .02; const put = (k, v) => { if (v > top + 1e-6) { top = v; id = k; } };
  for (const o of qiActs(K.c, f)) { if (qiBlock(f, o)) continue; for (const j of (o.cells || [null]).slice(0, 8)) { let v; if (o.spin) { const L = o.spin(f).filter(q => q.k > 0), n = sum(L.map(q => q.k)); v = sum(L.map(q => { const g = cloneF(f), T = qiActs(K.c, g).find(z => z.id === o.id); try { g.ap = apLeft(g) - o.fee; const x = [], h = []; T.done(K, g, q.id, x, h, { x, hits: h, pop: [] }, j ?? undefined); let w = qiOver(K, g); if (!w) w = take1({ ...K, spin: 0, requestedCells: null }, g, 'apEnd'); return q.k / n * qiWorth(g, w, K); } catch (e) { return -9; } })); } else v = try1(o.id, { requestedCells: j === null ? null : [j] }); put(j === null ? o.id : `${o.id}@${f.at}@0@${j}`, v); } }
  for (const o of fieldSteps(f)) { if (o.cell == null || o.ap.cost && o.walk !== 'me') continue; put(o.id, try1(o.id) - (o.ap.cost ? .05 : .01)); }
  const A = foesUp(f).filter(i => !f.foes[i].veil && !f.foes[i].off);
  for (const o of K.mine) { if (o.recall || o.wild || o.free || o.fuseAsk || o.life || o.pass) continue; const no = block(K, f, o);
    // 差几格的，把先走过去那一步也算上
    if (no) { const way = !f.apCharge && /^还差\d/.test(no) && wayIn(f, o); if (!way) continue; const g = cloneF(f), go = stepIn(g, way); let w = 0, v = -99; if (!block(K, g, o)) try { w = take1({ ...K, spin: 0 }, g, o.id); if (!w && g.r === now && g.q[0] === 'me' && apLeft(g)) w = take1({ ...K, spin: 0, requestedCells: null }, g, 'apEnd'); if (w !== 2) v = qiWorth(g, w, K); } catch (e) {} put(go, v - .03); continue; } for (const i of o.base && A.length > 1 ? A : [f.at]) { const at = f.at; f.at = i; const v = try1(o.id); f.at = at; put(A.length > 1 && o.base ? `${o.id}@${i}` : o.id, v - .03 * (apInfo(K, f, o).cost ? 0 : 1)); } }
  return id;
}
