// 棋盘上除了把人打光，还有别的事要干。每张图写清楚：摆什么、谁站哪儿、几轮、对手照什么规矩走、每轮末了图上变什么、怎样算完
// 图的本子在 QI 里，战斗那边只在五个地方问它：开打摆人、轮到对手、一轮结束、算不算完、你能多做什么
const LAND = {
  W: { n: '墙', r: 1, l: 1 }, P: { n: '柱子', r: 1, l: 1, push: 1 }, C: { n: '车', r: 1, l: 1, push: 1 }, B: { n: '冷藏车', r: 1, l: 1, push: 1 }, M: { n: '行人', r: 1, soft: 1 },
  R: { n: '倒下的柱子' }, S: { n: '地铁口' }, D: { n: '门' }, F: { n: '火', hurt: .1, say: '火烧到了脚底下' }, K: { n: '裂开的地' },
  Z: { n: '它的身子', r: 1, l: 1 }, A: { n: '搁在地上的胳膊', r: 1 }, U: { n: '翻倒的公交车', r: 1, l: 1 }, H: { n: '切成两半的车' }, V: { n: '空的冷藏车', r: 1, l: 1 }, J: { n: '门撞死的冷藏车', r: 1, l: 1 }, E: { n: '灵车', r: 1, l: 1 },
  L: { n: '庙' }, Y: { n: '式神飞过的线', hurt: .09, say: '那道亮线往里一收' }, T: { n: '大屏幕', r: 1, l: 1, push: 1 }, N: { n: '采访车', r: 1, l: 1 }, X: { n: '踩下来的脚', r: 1 }, G: { n: '跟着来的人', r: 1 },
};
const QI = {}, qiOf = f => f?.qi ? QI[f.qi] : null, cellAt = (x, y) => y * 6 + x, colOf = i => i % boardSize, rowOf = i => Math.floor(i / boardSize), onBoard = (x, y) => x >= 0 && y >= 0 && x < boardSize && y < boardRows;
const landCells = (f, k) => Object.keys(f.land || {}).filter(i => f.land[i] === k).map(Number), wardOf = (f, id) => f.kids?.find(k => k.id === id && !k.gone);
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
// 直线上的人也算挡：偷偷开枪的那种招用
const openLine = (f, a, b, skip = []) => { if (!sightLine(f, a, b)) return false; const x = colOf(a), y = rowOf(a), X = colOf(b), Y = rowOf(b), n = Math.max(Math.abs(X - x), Math.abs(Y - y)), S = new Set(fieldUnits(f).filter(q => !skip.includes(q.u)).map(q => q.u.cell)); for (let i = 1; i < n; i++) if (S.has(cellAt(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n)))) return false; return true; };
const straight = (a, b) => { const x = colOf(b) - colOf(a), y = rowOf(b) - rowOf(a); return !x || !y || Math.abs(x) === Math.abs(y); }, square = (a, b) => colOf(a) === colOf(b) || rowOf(a) === rowOf(b);
// 推倒一样东西：顺着推的方向倒过去，压着谁谁掉血，倒下以后不再挡路
function topple(f, from, cell, x) {
  const dx = Math.sign(colOf(cell) - colOf(from)), dy = Math.sign(rowOf(cell) - rowOf(from)), n = LAND[f.land[cell]].n; f.land[cell] = 'R'; const hit = [];
  for (let i = 1; i < 3; i++) { const X = colOf(cell) + dx * i, Y = rowOf(cell) + dy * i; if (!onBoard(X, Y) || rockAt(f, cellAt(X, Y))) break; const j = cellAt(X, Y); f.land[j] ||= 'R'; for (const a of fieldUnits(f)) if (a.u.cell === j) hit.push(a); }
  x.push(n + '倒了下去'); return hit;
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
// 救下来的人赶不赶得到：第三轮、第五轮对手动手以前转一回
function skyStake(K, f) { if (!f.sky || f.r < 3 || f.skyN > (f.r < 5 ? 0 : 1)) return null; const L = f.pals.filter(u => u.sky && u.off); if (!L.length) return null; return { t: '谁赶来了', n: '有人来了', mute: 1, d: '街那头传过来一阵脚步声', k: 'ward', L: slots([...L.map(u => ({ id: 'sky_' + u.id, n: u.nm, k: Math.min(4, Math.floor(9 / L.length)), t: 12 })), { id: 'sky_', n: '还没有人来', k: Math.max(3, 12 - L.length * Math.min(4, Math.floor(9 / L.length))), t: 4, rest: 1 }]) }; }
function skyLand(K, f, got, log) {
  f.skyN = (f.skyN || 0) + 1; f.fate = ''; const id = got.slice(4), i = f.pals.findIndex(u => u.id === id && u.off); if (i < 0) { if (log) log.push({ by: '', k: 'note', n: '', t: 4, x: [], hits: [], pop: [], d: '脚步声从街口过去了，是一个跑着躲雪的人。', s: mark(f) }); return; }
  const u = f.pals[i], no = taken(f), cell = [...adjacentTiles(f.cell), ...battleTiles.slice().reverse()].find(q => !no.has(q) && !rockAt(f, q)); u.off = 0; u.hp = u.keep ?? u.hpM; u.cell = cell ?? u.cell; if (log) log.push({ by: 'pal', i, mute: 1, n: '赶来了', d: COMING[id].replace(/。$/, ''), k: 'ward', t: 12, x: [], hits: [], pop: [], s: mark(f) });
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
// 一群格子里谁在：先比人数，人数一样挑有你的那一片
const crowdIn = (f, C) => sum(oursOf(f).filter(t => C.includes(t.u.cell)).map(t => t.me ? .95 : 1)) + sum(standOf(f).filter(k => C.includes(k.cell)).map(() => .6));
const packed = (f, S) => S.map(C => ({ C, v: crowdIn(f, C) })).sort((a, b) => b.v - a.v || a.C[0] - b.C[0]);
const colCells = (x, a = 0, b = boardRows - 1) => Array.from({ length: b - a + 1 }, (_, i) => cellAt(x, a + i)), ringCells = (c, n) => battleTiles.filter(i => cellGap(i, c) <= n);
// 从一格直着打到头，碰到挡得住的东西停下
function rayCells(f, a, b) { const dx = colOf(b) - colOf(a), dy = rowOf(b) - rowOf(a), n = Math.max(Math.abs(dx), Math.abs(dy)) || 1, L = []; for (let i = 1; i < 12; i++) { const X = Math.round(colOf(a) + dx * i / n), Y = Math.round(rowOf(a) + dy * i / n); if (!onBoard(X, Y)) break; const j = cellAt(X, Y); if (lineAt(f, j)) break; L.push(j); } return L; }
// 推一把或者拽一把，碰到人碰到东西就停
function shove(f, u, dx, dy, n) { let k = 0; const no = taken(f, u); while (k < n) { const X = colOf(u.cell) + dx, Y = rowOf(u.cell) + dy; if (!onBoard(X, Y) || no.has(cellAt(X, Y))) break; u.cell = cellAt(X, Y); k++; } return k; }
// 让开几格：站在上面的人挤到最近的空格子去
function clearOff(f, C) { const no = new Set([...taken(f), ...C]); for (const a of fieldUnits(f)) if (C.includes(a.u.cell) && a.enemy === undefined) { const j = battleTiles.filter(i => !no.has(i)).sort((p, q) => cellGap(p, a.u.cell) - cellGap(q, a.u.cell) || p - q)[0]; if (j !== undefined) { a.u.cell = j; no.add(j); } } }
// 朝一格直着走，最多几步，到了旁边就停
function walkTo(f, u, cell, n) { let at = u.cell; const no = taken(f, u); for (let k = 0; k < n && cellGap(at, cell) > 1; k++) { const j = adjacentTiles(at).filter(q => !no.has(q) && cellGap(q, cell) < cellGap(at, cell)).sort((p, q) => manhattan6(p, cell) - manhattan6(q, cell))[0]; if (j === undefined) break; at = j; } return at; }
// 照着 aim 打一回：走过去，打那几格，再做这一招自己的后手
function strike(K, f, i, A, log) {
  const u = f.foes[i], Q = qiOf(f), E = { x: [], hits: [], pop: [] }; if (!A) { if (log) log.push({ by: 'foe', i, n: '看着', d: '站着没有动', k: 'ward', t: 5, ...E, s: mark(f) }); return true; }
  if (A.go !== undefined && A.go !== u.cell) u.cell = A.go; A.before?.(K, f, E);
  if (A.v) { for (const t of oursOf(f)) if (A.cells.includes(t.u.cell)) qiHurt(K, f, i, t, A.v * (t.key === A.prime ? A.up || 1 : 1), E, A); for (const k of standOf(f)) if (A.cells.includes(k.cell)) Q.folk ? Q.folk(f, k, E) : (k.gone = 1, f.qs.dead = (f.qs.dead || 0) + 1, E.x.push(k.nm + '没有躲开')); }
  A.after?.(K, f, E); if (log) log.push({ by: 'foe', i, n: A.n, d: A.d, k: A.k || 'hit', t: A.t || 10, fx: A.fx, ...E, s: mark(f) }); return true;
}
// 领走一个人、拖走一个倒下的人，大多数图都用得上
const leadAct = (f, near, o = {}) => { const L = standOf(f).filter(k => near.includes(k.cell) && (o.only ? o.only(k) : 1)); return L.length ? [{ id: 'lead', n: '送去地铁口', d: '把他送下去，后面就伤不着他了', fee: o.fee || 2, cells: L.map(k => k.cell), k: 'ward', t: 7, run: (K, f, cell) => { const k = standOf(f).find(q => q.cell === cell); k.gone = 1; k.saved = 1; f.qs.saved = (f.qs.saved || 0) + 1; return `你把${k.nm}送进了地铁口`; } }] : []; };
// 一轮打完，图上该变的变
// 站在火里、站在线上的，轮末掉血
function qiScald(K, f, log) { const by = {}; for (const t of oursOf(f)) { const L = LAND[f.land[t.u.cell]]; if (L?.hurt) (by[f.land[t.u.cell]] ||= []).push(t); } for (const k in by) { const E = { x: [], hits: [], pop: [] }; for (const t of by[k]) qiHurt(K, f, 0, t, LAND[k].hurt, E, { thru: 1 }); if (log) log.push({ by: '', k: 'note', n: '', d: LAND[k].say + '。', t: 9, ...E, s: mark(f) }); } }
function qiBell(K, f, log) { const Q = qiOf(f); if (!Q) return; qiScald(K, f, log); if (f.hp <= 0) return; Q.round?.(K, f, (d, o = {}) => { if (log) log.push({ by: '', k: 'note', n: '', t: 6, x: [], hits: [], pop: [], ...o, d, s: mark(f) }); }); }
// 算不算完：1 办成了，-1 没办成，0 接着下
function qiOver(K, f, log) { const Q = qiOf(f); if (!Q || !Q.over) return 0; for (const u of f.pals) if (u.hp <= 0 && !u.off && !u.fell && !SK[u.id]) qiFall(f, u, []); return Q.over(f, K, log) || 0; }
// 挂在棋盘上头的小转盘：下完这一盘，大转盘上每一格有多宽。走一步变一步
const qiPan = f => qiOf(f)?.pan?.(f) || null;

/* ---------- 2006 年，薨星宫前面的路 ---------- */
// 理子从最下面往上走到门口，五轮。甚尔藏着，只贴着四边和柱子走，停下来旁边的叶子会翻个面。他要横着或者竖着对准理子，中间没有人也没有柱子，才开得了枪。让人找出来的那一轮只顾着躲，开不了枪
const RIKO_STEP = [1, 1, 1, 1, 1];
const hugs = (f, i) => rowOf(i) > 0 && colOf(i) === 0 || rowOf(i) > 0 && (colOf(i) === 5 || rowOf(i) === boardRows - 1 || adjacentTiles(i).some(j => rockAt(f, j)));
QI.gate06 = {
  n: '薨星宫前的路', short: '护住天内理子', scene: 'gate06', turns: 5, stay: 1, goal: '护着理子走到最上面的门口', me: cellAt(3, 4), pal: [cellAt(1, 4), cellAt(3, 5)], stand: [cellAt(5, 3)],
  land: () => ({ [cellAt(1, 2)]: 'P', [cellAt(4, 2)]: 'P', [cellAt(2, 0)]: 'D', [cellAt(3, 0)]: 'D' }), kids: () => [{ id: 'riko', cell: cellAt(2, 5) }, { id: 'gojo', nm: '倒下的五条悟', cell: cellAt(5, 5), down: 1 }],
  open: f => { f.foes[0].veil = 1; Object.assign(f.qs, { shot: 0, found: 0, slept: f.qs.slept || 0 }); f.signs = [{ cell: cellAt(4, 3), t: 'leaf' }]; },
  acts(f, c) {
    const near = adjacentTiles(f.cell), used = new Set(fieldUnits(f).filter(a => !a.u.veil).map(a => a.u.cell)), blank = near.filter(i => !used.has(i) && !rockAt(f, i)), riko = wardOf(f, 'riko'), L = [];
    if (f.foes[0].hp > 0 && f.foes[0].veil) L.push({ id: 'slash', n: '往空处砍一刀', d: '他要是正好在那儿，就藏不住了', fee: 2, cells: blank, k: 'hit', t: 9, run: qiSlash });
    if (near.some(i => f.land[i] === 'P')) L.push({ id: 'push', n: '推倒柱子', d: '扬起来的灰会让他现形，柱子也没了', fee: 3, cells: near.filter(i => f.land[i] === 'P'), run: (K, f, cell, x, hits) => { const T = topple(f, f.cell, cell, x), u = f.foes[0]; for (const a of T) if (a.enemy !== undefined) hits.push({ i: a.enemy, v: hurtFoe(a.u, Math.round(a.u.hpM * .12)) }); if (u.hp > 0 && u.veil && cellGap(u.cell, cell) < 4) qiShow(f, u, x, '灰里站着一个人'); return '你把柱子推倒了'; } });
    if (riko && near.includes(riko.cell)) { const side = adjacentTiles(riko.cell).filter(i => rowOf(i) === rowOf(riko.cell) && !taken(f).has(i)); L.push({ id: 'pull', n: '拉理子挪一步', d: '往旁边挪一格，躲开那条线', fee: 1, cells: side, run: (K, f, cell) => { const r = wardOf(f, 'riko'); if (r) r.cell = cell; return '你拽着理子的袖子往旁边让了一步'; } }); }
    return L;
  },
  // 贴着边走三格以内，先找得到直线的地方，找不到就去砍挡路的人
  foe(K, f, i, log) {
    const u = f.foes[i], r = wardOf(f, 'riko'), Q = f.qs; if (Q.acted === f.r) return true; Q.acted = f.r; const x = [], hits = [], pop = [], out = (o) => { if (log) log.push({ by: 'foe', i, x, hits, pop, t: 10, ...o, s: mark(f) }); return true; };
    if (!r) return out({ k: 'ward', n: '站住', d: '看着门，没有动' });
    if (!u.veil && u.seen === f.r) { const T = [...(f.hp > 0 ? [f] : []), ...palsUp(f).map(j => f.pals[j])], go = [...strideMap(f, u, 3).keys()].filter(j => hugs(f, j)).map(j => ({ j, v: Math.min(...T.map(t => cellGap(j, t.cell))) })).sort((a, b) => b.v - a.v)[0]; if (go) strideTo(f, u, go.j); u.veil = 1; qiLeaf(f, u); return out({ k: 'ward', n: '退开了', d: '往后一退，人又不见了' }); }
    const S = strideMap(f, u, 3), C = [[u.cell, 0], ...S].filter(([j]) => hugs(f, j)), best = C.map(([j, n]) => ({ j, n, v: (square(j, r.cell) && cellGap(j, r.cell) > 1 && openLine(f, j, r.cell, [u, r]) ? 100 : 0) - Math.abs(rowOf(j) - rowOf(r.cell)) * 2 - n * .3 })).sort((a, b) => b.v - a.v)[0];
    if (best && best.v > 50) { if (best.j !== u.cell) strideTo(f, u, best.j); Q.shot++; Q.line = [best.j, r.cell]; u.veil = 1; qiLeaf(f, u); return out({ k: 'shot', n: '开枪', d: '找到了一条没有人挡着的直线，子弹擦着理子的头发打了过去', fx: 'bullet', from: best.j, to: r.cell }); }
    // 没有直线：谁挡在中间砍谁，先砍最能打的
    const T = [...(f.hp > 0 ? [{ u: f, me: 1, v: f.hpM }] : []), ...palsUp(f).map(j => ({ u: f.pals[j], p: j, v: f.pals[j].hpM }))].filter(t => C.some(([j]) => cellGap(j, t.u.cell) < 2)).sort((a, b) => b.v - a.v), t = T[0];
    if (!t) { const go = C.map(([j, n]) => ({ j, v: -cellGap(j, r.cell) - n * .1 })).sort((a, b) => b.v - a.v)[0]; if (go && go.j !== u.cell) strideTo(f, u, go.j); u.veil = 1; qiLeaf(f, u); return out({ k: 'ward', n: '没了动静', d: '不知道去了哪里' }); }
    const at = C.filter(([j]) => cellGap(j, t.u.cell) < 2).sort((a, b) => a[1] - b[1])[0][0]; if (at !== u.cell) strideTo(f, u, at); const v = Math.round((t.me ? f.hpM : t.u.hpM) * (f.hard ? .3 : .24));
    if (t.me) hits.push({ me: 1, v: hurtMe(f, v) }); else { t.u.hp = Math.max(0, t.u.hp - v); hits.push({ p: t.p, v }); if (t.u.hp <= 0) x.push(t.u.nm + '倒下了'); }
    u.veil = 0; u.seen = f.r; qiLeaf(f, u); return out({ k: 'cut', n: '一刀', d: t.me ? '从空处伸出一截刀，捅进了你的后腰' : `从空处伸出一截刀，捅在${t.u.nm}身上` });
  },
  round(K, f, say) {
    const r = wardOf(f, 'riko'), u = f.foes[0]; if (u.hp > 0 && !u.veil && u.seen < f.r) { u.veil = 1; }
    if (f.r === 5 && f.qs.slept && u.hp > 0) { const g = f.kids.find(k => k.id === 'gojo'); g.down = 0; u.hp = 0; u.veil = 0; f.qs.rose = 1; for (const i of landCells(f, 'P')) f.land[i] = 'R'; say('五条悟从地上站了起来，满脸是血，还在笑。他抬起手，一整排柱子连着地砖全没了，甚尔少了半边身子，跌坐在地上。', { fx: 'purple', big: 1 }); }
    if (!r) return; let left = RIKO_STEP[f.r - 1] || 1; while (left-- > 0) { const y = rowOf(r.cell); if (!y) break; const no = taken(f, r), W = [0, -1, 1].map(d => colOf(r.cell) + d).filter(X => X >= 0 && X < 6).map(X => cellAt(X, y - 1)).filter(j => !no.has(j)).sort((a, b) => Math.abs(colOf(a) - 2.5) - Math.abs(colOf(b) - 2.5) + (colOf(a) === colOf(r.cell) ? -.6 : 0) - (colOf(b) === colOf(r.cell) ? -.6 : 0)); if (!W.length) { say('前面有人挡着，理子停了下来。'); break; } r.cell = W[0]; }
  },
  over: f => { const r = wardOf(f, 'riko'); if (f.hp <= 0) return -1; if (r && rowOf(r.cell) === 0) return 1; return f.r > 5 && !f.q.length ? 1 : 0; },
  pan(f) { const Q = f.qs, gun = Q.rose || f.foes[0].hp <= 0 ? 0 : clamp(3 + Q.shot - (Q.found > 2 ? 2 : Q.found > 0 ? 1 : 0), 1, 8), rest = 12 - gun, a = Math.round(rest * .38), b = Math.round(rest * .38); return [{ id: 'go', n: '往前走', k: a, t: 7 }, { id: 'back', n: '回头跑过来', k: b, t: 11 }, { id: 'cry', n: '站着哭', k: rest - a - b, t: 5 }, { id: 'gun', n: '枪响', k: gun, t: 13, bad: 1 }]; },
};
// 他现了形，这一轮看得见，也打得着
function qiShow(f, u, x, t) { u.veil = 0; u.seen = f.r; f.qs.found = (f.qs.found || 0) + 1; x.push(t); f.signs = []; f.at = f.foes.indexOf(u); }
function qiSlash(K, f, cell, x, hits) { const u = f.foes.find(q => q.hp > 0 && q.veil && q.cell === cell); if (!u) return '一刀砍空了，什么都没有'; const v = hurtFoe(u, Math.max(Math.round(K.punch * 1.2), Math.round(u.hpM * .04))); hits.push({ i: f.foes.indexOf(u), v }); qiShow(f, u, x, '刀砍进了什么东西里，空处渗出一道血，人藏不住了'); return '你往空处砍了一刀'; }
// 他停在哪儿，旁边就有一片叶子翻个面
function qiLeaf(f, u) { const no = taken(f), L = adjacentTiles(u.cell).filter(i => !no.has(i)); f.signs = L.length ? [{ cell: L[(u.cell * 7 + f.r * 3) % L.length], t: 'leaf' }] : []; }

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
