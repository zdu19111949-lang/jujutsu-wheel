/* ---------- 黑鸟操术、傀儡操术、坐杀博徒、星之怒、咒力放出、模仿、诛伏赐死、十划咒法 ---------- */

/* ---------- 黑鸟操术 ---------- */
LINES.crow = [
  ['鸦眼', ['对手身边每多一只乌鸦，受到的伤害就增加25%，原来是15%。', '乌鸦每一轮多啄一下。', '对手出手的时候，他身边的一只乌鸦扑上去替你挡掉这一招，一轮一次。']],
  ['神风', ['神风撞上人以后炸开，身边一圈的人也挨到。', '神风一次放出两只，第二只接着撞。', '神风打倒人，那只乌鸦还能活着飞回来。']],
  ['鸦群', ['开打的时候多带三只乌鸦。', '被鸦群糊住脸的人少出一招。', '鸦群扑过一个人以后，接着扑他身边的人。']]
];
THING.crow = { n: '乌鸦', r: 99, c: '#8FA0FF', say: '站在它旁边的对手受到的伤害会增加，每一轮还会被啄一下', worth: (f, t) => .012 + .03 * Math.min(1, f.foes.filter(u => u.hp > 0 && !u.off && cellGap(u.cell, t.c) <= 1).length) };
OPSTART.crow = (c, f, L) => { f.op = { ...f.op, bird: 6 + (L[2] ? 3 : 0) }; };
const crowBy = (f, c) => (f.things || []).filter(t => t.k === 'crow' && cellGap(t.c, c) <= 1), crowEye = (S, i) => 1 + Math.min(4, crowBy(S.f, S.cell(i)).length) * (S.lv(0) ? .25 : .15);
OPS.放乌鸦 = {
  x: { k: 'call', t: 7, cd: 0 }, ap: () => 1, why: S => S.n('bird') ? '' : '乌鸦都放出去了', pick: S => S.p.length ? null : { t: 'cells', n: Math.min(3, S.n('bird')), end: 0, L: battleTiles.filter(c => !S.thing('crow', c) && !wallCells(S.f).includes(c)), say: `点格子，一次最多放${two(Math.min(3, S.n('bird')))}只` },
  tries(S) { const n = Math.min(3, S.n('bird')), out = []; for (const i of S.up) { const L = [S.cell(i), ...adjacentTiles(S.cell(i))].filter(c => !S.thing('crow', c) && !wallCells(S.f).includes(c)); if (L.length) out.push([L.slice(0, n)]); } return out.length ? out : [[[S.me]]]; },
  run(S) { const L = S.p[0]; S.beat('opflock', { P: L, from: S.me, ms: 720, land: .6, c: '#5468C8' }); for (const c of L) S.put('crow', c, { due: 99 }); S.add('bird', -L.length); S.say(`放出${two(L.length)}只乌鸦，身边还有${two(S.n('bird')) || '零'}只`); },
  tip: S => ['乌鸦落在格子上替你盯人。对手旁边每有一只乌鸦，受到你的伤害就会增加，每一轮结束还会被啄一下', '', `身边还有${two(S.n('bird')) || '零'}只，场上有${two(S.things('crow').length) || '零'}只`]
};
OPS.鸦群 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: () => 2, why: S => S.things('crow').length + S.n('bird') > 1 ? '' : '乌鸦不够了', pick: S => S.p.length ? null : { t: 'cell', L: S.up.filter(S.seen).map(S.cell), say: '点一个人，所有的乌鸦一起扑过去' }, tries: S => S.up.filter(S.seen).map(i => [S.cell(i)]),
  run(S) {
    const go = (i, k) => { const C = S.things('crow'), n = Math.min(6, C.length + Math.min(2, S.n('bird'))), c = S.cell(i); S.beat('crows', { P: [c], to: i, ms: k ? 760 : 1050, land: .46, c: '#5468C8', z: 1.1 + n * .05 }); S.hit(i, (.34 + .17 * n) * crowEye(S, i) * (k ? .6 : 1)); if (!S.dead(i)) { S.weak(i, .65, '眼睛被糊住了，'); if (S.lv(2) > 1) S.stun(i, '看不见路'); } const near = [c, ...adjacentTiles(c)], free = near.filter(j => !S.thing('crow', j) && !wallCells(S.f).includes(j)); for (const t of C) if (cellGap(t.c, c) > 1 && free.length) S.swap(t, { c: free.shift() }); };
    const i = S.who(S.p[0]), c = S.cell(i); go(i, 0); if (S.lv(2) > 2) { const j = S.near(c, 2).find(j => j !== i); if (j !== undefined) go(j, 1); }
  },
  tip: () => ['场上的乌鸦全扑到一个人脸上，乌鸦越多伤害越高，他下一招的伤害也会减少。扑完以后乌鸦就落在他身边', '', '']
};
OPS.神风 = {
  x: { k: 'art', t: 13, cd: 0 }, ap: () => 2, why: S => S.things('crow').length ? '' : '场上没有乌鸦', pick: S => S.p.length ? null : { t: 'path', first: S.things('crow').map(t => t.c), n: 8, L: battleTiles.filter(c => !wallCells(S.f).includes(c)), say: '从一只乌鸦开始划，划到人身上' },
  tries(S) { const out = [], W = new Set(wallCells(S.f)); for (const i of S.up) { const C = S.things('crow').map(t => t.c).sort((a, b) => cellGap(b, S.cell(i)) - cellGap(a, S.cell(i))); for (const c of C.slice(0, 2)) { const v = [c]; let g = 0; while (v[v.length - 1] !== S.cell(i) && g++ < 7) { const a = v[v.length - 1], b = adjacentTiles(a).filter(j => !W.has(j) && cellGap(j, S.cell(i)) < cellGap(a, S.cell(i))).sort((x, y) => manhattan6(x, S.cell(i)) - manhattan6(y, S.cell(i)))[0]; if (b === undefined) break; v.push(b); } if (v[v.length - 1] === S.cell(i)) out.push([v]); } } return out; },
  run(S) {
    const V = S.p[0], k = V.findIndex(c => S.who(c) >= 0), T = k < 0 ? V : V.slice(0, k + 1), end = T[T.length - 1], i = S.who(end), far = T.length - 1; const dive = (from, path, m, n) => { const t = S.thing('crow', from); if (t) S.drop(t); S.beat('opdive', { P: path, R: S.lv(1) ? nearOf(end, 1) : undefined, ms: 780, land: .6, c: '#5468C8', z: 1.3, chain: n, big: n < 2 }); if (i >= 0) S.hit(i, m * crowEye(S, i)); if (S.lv(1)) for (const j of S.near(end, 1)) if (j !== i) S.hit(j, m * .55); };
    dive(V[0], T, 1 + .08 * far, 1); if (S.lv(1) > 1) { const q = S.things('crow').sort((a, b) => cellGap(a.c, end) - cellGap(b.c, end))[0]; if (q && (i < 0 || !S.dead(i))) dive(q.c, [q.c, end], .8, 2); } if (S.lv(1) > 2 && S.killed()) { S.add('bird', 1); S.say('撞上去的乌鸦抖了抖翅膀，又飞了回来'); } else S.say('撞上去的乌鸦没有回来'); if (i < 0) S.say('这一下撞在了空地上');
  },
  tip: () => ['逼一只乌鸦赴死，带着全部咒力撞上去，飞得越远伤害越高，撞完它就没了', '', '从乌鸦身上开始划，想怎么绕都行，碰到的头一个人挨撞']
};
OPBELL.crow = (K, f, rec) => { if (f.op) f.op = { ...f.op, shut: 0 }; const L = (f.things || []).filter(t => t.k === 'crow' && foesUp(f).some(i => cellGap(f.foes[i].cell, t.c) <= 1)); if (L.length) opTick(K, f, rec, 'crow', { op: '鸦群', n: '乌鸦啄人', d: '盯着人的乌鸦扑下去啄了几口', base: value(K.c, 'm0', .5) * 1.15 }, S => { const n = S.lv(0) > 1 ? 2 : 1; for (const i of S.up) { const k = crowBy(f, S.cell(i)).length; if (k) { S.beat('opflock', { P: [S.cell(i)], from: crowBy(f, S.cell(i))[0].c, ms: 520, land: .55, c: '#5468C8' }); S.hit(i, .2 * Math.min(4, k) * n); } } }); };
OPSLIP.crow = (K, f, i, o, v, hits, x, pop) => { if (K.lines.crow[0] < 3 || f.op?.shut) return false; const t = crowBy(f, f.foes[i].cell)[0]; if (!t) return false; f.op = { ...f.op, shut: 1 }; f.things = f.things.filter(q => q !== t); hits.push({ me: 1, v: 0, stop: 1, miss: '乌鸦挡了' }); x.push('一只乌鸦扑到他脸上，替你挡掉了这一招'); return true; };
OPWORTH.crow = (K, f) => .01 * (f.op?.bird || 0);

/* ---------- 傀儡操术 ---------- */
LINES.puppetry = [
  ['蓄能', ['开打的时候多存四年的咒力。', '每一轮结束多存一年。', '灌五年的那一炮少花2点行动点。']],
  ['铁拳', ['重拳每冲一格伤害增加25%，原来是15%。', '重拳顶着人一路往前推，推到撞上东西才停。', '同一轮里先打重拳再开炮，炮的伤害增加35%。']],
  ['机体', ['备用机体多带一台。', '换机体的时候旧的那一台当场炸开，身边一圈的人全挨打。', '快要倒下的时候，自己换上备用机体。']]
];
OPSTART.puppetry = (c, f, L) => { f.op = { ...f.op, year: 9 + (L[0] ? 4 : 0), spare: L[2] ? 2 : 1 }; };
OPS.推进器重拳 = {
  x: { k: 'hit', t: 9, cd: 0 }, ap: () => 2, pick: S => S.p.length ? null : aimPick(S, 5, '点人或者点一个方向，一路冲过去'), tries: aimTries,
  run(S) {
    const { f } = S, ray = aimRay(f, S.me, S.p[0], 5), at = ray.findIndex(c => S.busy(c)), i = at < 0 ? -1 : S.who(ray[at]), to = at < 0 ? ray[ray.length - 1] : at ? ray[at - 1] : S.me, n = to === undefined ? 0 : cellGap(S.me, to), from = S.me; S.beat('rocketfist', { P: [from, ray[at] ?? to ?? from], to: i >= 0 ? i : undefined, gap: i < 0 ? to ?? from : undefined, ms: 860, land: .42, c: '#FFB45C', z: 1 + n * .12 }); S.set('punchR', f.r); if (to !== undefined && to !== from) S.go(to); if (i < 0) return S.say('铁拳冲出去，没有碰到人');
    S.hit(i, 1 + n * (S.lv(1) ? .25 : .15)); if (n) S.say(`冲了${two(n)}格，伤害增加了${breakOf(n * (S.lv(1) ? .25 : .15))}`); if (S.dead(i)) return; const d = dirTo(S.me, S.cell(i)), was = S.cell(i), r = S.push(i, d, S.lv(1) > 1 ? 6 : 1); if (r.n || r.edge || r.met >= 0) { S.beat('opslam', { P: [was, r.to], Q: r.met >= 0 ? [S.cell(r.met)] : [], d, edge: r.edge, ms: 460, land: .5, c: '#FFB45C' }); S.crash(i, r, S.lv(1) > 1 ? .7 : .35); }
  },
  tip: () => ['肘部的推进器喷着火把你顶出去，撞上头一个人就砸他，冲得越远伤害越高，砸完把他打退', '', '']
};
const YEARS3 = [{ id: 'a', n: '一年', d: '一条线' }, { id: 'b', n: '三年', d: '三格宽' }, { id: 'c', n: '五年', d: '五格宽' }], yearN = { a: 1, b: 3, c: 5 };
OPS.大祓炮 = {
  x: { k: 'art', t: 12, cd: 0 }, ap: S => ({ a: 2, b: 3, c: S.lv(0) > 2 ? 2 : 4 })[S.opt || 'a'], why: S => S.n('year') ? '' : '存的咒力用光了', opts: S => YEARS3.map(q => S.n('year') < yearN[q.id] ? { ...q, off: '存的年份不够' } : q), pick: S => S.p.length ? null : aimPick(S, 9, '点人或者点一个方向'), tries: aimTries,
  run(S) { const { f } = S, n = yearN[S.opt], h = (n - 1) / 2, c = S.p[0], R = n > 1 ? wideBand(S.me, c, h) : aimRay(f, S.me, c, 9), m = { a: 1, b: 1.65, c: 2.5 }[S.opt] * (S.lv(1) > 2 && S.n('punchR') === f.r ? 1.35 : 1); S.add('year', -n); S.name = n > 4 ? '五年份的大祓炮' : n > 1 ? '三年份的大祓炮' : '大祓炮'; S.tier = 9 + n; S.beat('opbeam', { P: [S.me, c], R, w: n, o: 'mech', ms: 1000 + n * 90, land: .42, c: '#FFB45C', z: 1 + n * .15, big: n > 1 }); if (n > 1) f.walls = (f.walls || []).filter(w => !R.includes(w.cell)); for (const i of S.on(R)) S.hit(i, m); S.say(`灌进去${two(n)}年的咒力，还存着${two(S.n('year')) || '零'}年`); },
  tip: S => ['开炮以前先定灌进去几年的咒力。一年打一条线，三年打三格宽，五年打五格宽', '', `还存着${two(S.n('year')) || '零'}年，用掉就没有了`]
};
OPS.换机体 = {
  x: { k: 'heal', t: 9, cd: 0 }, ap: () => 2, why: S => S.n('spare') ? S.f.hp > S.f.hpM * .75 ? '这一台还好好的' : '' : '没有备用的了', tries: () => [[]], run(S) { swapBody(S); },
  tip: S => ['从坏掉的机体里脱出来，换上备用的一台，血回40%', '', `还有${two(S.n('spare')) || '零'}台备用的`]
};
function swapBody(S) { S.add('spare', -1); S.beat('opboon', { P: [S.me], ms: 760, land: .5, c: '#FFB45C', big: 1 }); S.heal(.4, '换上了备用机体，'); cleanse(S.f); if (S.lv(2) > 1) { const R = nearOf(S.me, 1), b = S.o.base; S.o = { ...S.o, base: value(S.K.c, 'm1', 1) * 1.3 }; S.beat('opburst', { P: [S.me], n: 6, R, ms: 620, land: .36, c: '#FFB45C', big: 1 }); for (const i of S.near(S.me, 1)) S.hit(i, 1.1, { base: Math.round(S.o.base) }); S.o = { ...S.o, base: b }; } }
OPBELL.puppetry = (K, f) => { if (f.op) f.op = { ...f.op, year: Math.min(17, (f.op.year || 0) + (K.lines.puppetry[0] > 1 ? 1 : 0)) }; };
OPSLIP.puppetry = (K, f, i, o, v, hits, x, pop) => { if (K.lines.puppetry[2] < 3 || !(f.op?.spare > 0) || v < f.hp) return false; f.op = { ...f.op, spare: f.op.spare - 1 }; f.hp = Math.round(f.hpM * .4); hits.push({ me: 1, v: 0, stop: 1, miss: '换了一台' }); x.push('这一台机体当场报废，你从里面脱出来，换上了备用的那一台'); pop.push(['e-me', '换机体']); return true; };
OPWORTH.puppetry = (K, f) => .018 * (f.op?.year || 0) + .1 * (f.op?.spare || 0);
// 从 a 朝 c 那边推出去，左右各宽 h 格，一直到场边
const wideBand = (a, c, h) => { const x = a % 6, y = Math.floor(a / 6), dx = c % 6 - x, dy = Math.floor(c / 6) - y, l = Math.hypot(dx, dy) || 1; return battleTiles.filter(j => { const p = j % 6 - x, q = Math.floor(j / 6) - y; return p * dx + q * dy > 0 && Math.abs(dx * q - dy * p) / l <= h + .35; }); };

/* ---------- 坐杀博徒 ---------- */
LINES.gamble = [
  ['弹珠', ['弹珠多弹三下。', '弹珠每弹到一个人伤害就增加20%。', '一次打出两颗弹珠。']],
  ['听牌', ['前两个数字更容易转成一样的。', '每没中一次，下一次就多15%的机会，原来是8%。', '中过一次大奖以后，下一次转盘必定听牌。']],
  ['大奖', ['大奖多撑一轮。', '大奖还在的时候，每一轮多3点行动点。', '大奖还在的时候倒下，会自己站起来。']]
];
OPS.列车门 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: () => 2, opts: () => [{ id: 'a', n: '横着关' }, { id: 'b', n: '竖着关' }], pick: S => S.p.length ? null : { t: 'cell', L: nearOf(S.me, 4).filter(c => c !== S.me), say: '点一格，两扇门从两头往这一格关' }, tries: S => S.near(S.me, 4).map(i => [S.cell(i)]),
  run(S) {
    const c = S.p[0], d = S.opt === 'a' ? 0 : 2, A = rayOf(c, d, 2), B = rayOf(c, d + 4, 2), R = [c, ...A, ...B]; S.beat('opdoors', { P: [c], R, d, ms: 760, land: .46, c: '#4FC3F7', z: 1.2 }); const L = S.on(R).sort((a, b) => cellGap(S.cell(a), c) - cellGap(S.cell(b), c)); for (const i of L) { const g = cellGap(S.cell(i), c); if (g) S.draw(i, c, g); S.hit(i, 1); } const M = L.filter(i => !S.dead(i)); if (M.length > 1) { for (const i of M) S.hit(i, .55); S.say('夹在门里的人撞在了一起'); } if (L.length) { S.add('ball', 1, 4); S.say(`多攒了一颗保留珠，手里有${two(S.n('ball'))}颗`); }
  },
  tip: S => ['两扇车门从两头往中间关，五格之内的人全被夹到中间，夹住的人撞在一起，再掉一次血', '', `打中就攒一颗保留珠，手里有${two(S.n('ball')) || '零'}颗，最多四颗`]
};
// 弹珠碰到场边和人都会弹开
function pinball(S, a, c, n) { const { f } = S, W = new Set(wallCells(f)); let x = a % 6, y = Math.floor(a / 6), d = dirTo(a, c), [dx, dy] = DIR8[d < 0 ? 0 : d]; const P = [a], H = []; for (let k = 0; k < n && P.length < 26; ) { let X = x + dx, Y = y + dy, hit = 0; if (X < 0 || X > 5) { dx = -dx; hit = 1; } if (Y < 0 || Y >= boardRows) { dy = -dy; hit = 1; } if (hit) { k++; X = x + dx; Y = y + dy; } const j = xyCell(X, Y); if (j < 0) break; if (W.has(j)) { dx = -dx; dy = -dy; k++; continue; } x = X; y = Y; P.push(j); const i = S.who(j); if (i >= 0) { H.push([i, P.length - 1]); k++; const t = (P.length * 3 + k) % 3; if (t === 0) dx = -dx || 1; else if (t === 1) dy = -dy || 1; else { dx = -dx; dy = -dy; } if (!dx && !dy) dx = 1; } } return { P, H }; }
OPS.弹珠 = {
  x: { k: 'art', t: 8, cd: 0 }, ap: () => 1, again: 1, pick: S => S.p.length ? null : aimPick(S, 9, '点一个方向弹出去，碰到人和场边都会弹开'), tries: S => dirsFrom(S.me).map(d => [stepTo(S.me, d)]),
  run(S) { const n = S.lv(0) ? 7 : 4, go = c => { const { P, H } = pinball(S, S.me, c, n); let m = 1; S.beat('opball', { P, o: 'coin', ms: 380 + P.length * 34, land: .8, c: '#FFD85C' }); for (const [i] of H) { S.hit(i, m); if (S.lv(0) > 1) m *= 1.2; } const k = H.length; if (k) S.add('ball', 1, 4); return k; }; const a = go(S.p[0]), b = S.lv(0) > 2 ? go(stepTo(S.me, (dirTo(S.me, S.p[0]) + 1) % 8) >= 0 ? stepTo(S.me, (dirTo(S.me, S.p[0]) + 1) % 8) : S.p[0]) : 0; S.say(a + b ? `弹珠一共弹到人${two(a + b)}次，保留珠有${two(S.n('ball'))}颗` : '弹珠弹了一圈，没有碰到人'); },
  tip: S => [`把咒力弹珠弹出去，碰到人和场边都会弹开，最多弹${S.lv(0) ? '七' : '四'}下`, '', `打中就攒一颗保留珠，手里有${two(S.n('ball')) || '零'}颗`]
};
// 一次能中的机会：没中过几次就多几分，听牌的时候翻倍还多
const spinOdds = S => Math.min(.9, .12 + (S.lv(1) > 1 ? .15 : .08) * S.n('dry') + (S.n('near') ? .3 : 0)), nearOdds = S => S.lv(1) > 2 && S.n('won') && !S.n('near') ? 1 : S.lv(1) ? .55 : .35;
OPS.转盘 = {
  x: { k: 'rise', t: 10, cd: 0 }, ap: () => 1, again: 1, hush: 1, why: S => S.f.jack > 0 ? '大奖还没过去' : S.n('ball') || S.n('near') ? '' : '没有保留珠', tries: () => [[]],
  run(S) {
    const { K, f } = S, free = S.n('near'), roll = () => K.dice ? K.dice() : .99, win = roll() < spinOdds(S), near = !win && !free && roll() < nearOdds(S); if (!free) S.add('ball', -1); const a = 1 + Math.floor(roll() * 9) % 9, T = win ? [a, a, a] : near ? [a, a, a % 9 + 1] : [a, a % 9 + 1, (a + 3) % 9 + 1]; S.beat('opslot', { P: [S.me], o: T.join(''), n: win ? 2 : near ? 1 : 0, ms: win ? 1900 : near ? 1300 : 950, land: .76, c: '#FFD85C', big: win });
    if (win) { const n = 4 + (S.lv(2) ? 1 : 0); f.jack = n; f.ce = f.ceM; S.set('dry', a % 2 ? 2 : 0); S.set('near', 0); S.set('won', 1); S.name = '大奖'; S.tier = 15; S.tell = `三个${CN[a]}停成了一排，中了大奖`; S.say(`${two(n)}轮之内咒力用不完，伤口自己长好${a % 2 ? '。中的是单数，下一次更容易中' : ''}`); S.mark('e-me', '大奖'); }
    else if (near) { S.set('near', 1); S.set('dry', S.n('dry') + 1); S.name = '听牌'; S.say('前两个数字一样，听牌了，再转一次不花保留珠，机会大得多'); } else { S.set('near', 0); S.set('dry', S.n('dry') + 1); S.say(`没有中，下一次的机会涨到${Math.round(spinOdds(S) * 100)}%`); }
  },
  tag: S => `${Math.round(spinOdds(S) * 100)}%中`, tip: S => ['花一颗保留珠转一次。三个数字一样就中大奖，四轮之内咒力用不完，伤口自己长好', '', `这一次有${Math.round(spinOdds(S) * 100)}%能中。前两个数字一样叫听牌，能白转一次，机会多30%`]
};
OPS.大奖 = {
  x: { k: 'hit', t: 14, cd: 0, pierce: 1 }, ap: () => 2, close: 1, reach: () => 1, why: S => S.f.jack > 0 ? '' : '要先中大奖', pick: S => S.p.length ? null : foePick(S, 1, '点身边的一个人'), tries: S => foeTries(S, 1),
  run(S) { const i = S.who(S.p[0]); S.beat('jackpot', { P: [S.p[0]], to: i, ms: 1300, land: .6, c: '#FFD85C', z: 1.5, big: 1 }); S.hit(i, 1); if (!S.dead(i)) { const r = S.push(i, dirTo(S.me, S.cell(i)), 2); S.crash(i, r, .35); } }, tip: S => ['趁着大奖还没过去，裹着满身咒力砸下去，把人打退两格', '', S.f.jack > 0 ? `大奖还剩${two(S.f.jack)}轮` : '转盘中了大奖才能用']
};
OPBELL.gamble = (K, f, rec) => { if (!(f.jack > 0)) return; f.jack--; f.ce = f.ceM; const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * .15)); f.hp += h; if (K.lines.gamble[2] > 1 && f.jack > 0) f.apLoss = (f.apLoss || 0) - 3; rec({ by: 'me', mute: 1, n: '大奖', d: `大奖还在，伤口自己长好，咒力又满了${f.jack ? '' : '。这一次的大奖到头了'}`, k: 'tick', fx: 'heal', t: 10, h }, [{ me: 1, v: 0 }]); };
OPSLIP.gamble = (K, f, i, o, v, hits, x, pop) => { if (K.lines.gamble[2] < 3 || !(f.jack > 0) || v < f.hp || f.op?.back) return false; f.op = { ...f.op, back: 1 }; f.hp = Math.round(f.hpM * .5); hits.push({ me: 1, v: 0, stop: 1, miss: '站起来了' }); x.push('你倒下去的那一瞬间，大奖把伤口全长好了，你又站了起来'); return true; };
OPWORTH.gamble = (K, f) => .03 * (f.op?.ball || 0) + .2 * Math.min(4, f.jack || 0) + (f.op?.near ? .08 : 0);
OPFIRST.gamble = (K, f) => { const o = K.mine.find(o => o.op === '转盘'); if (o && !block(K, f, o) && (f.op?.near || f.op?.ball > 1 || apLeft(f) < 3)) return opKey(o, '', []); };

/* ---------- 星之怒 ---------- */
LINES.mass = [
  ['重拳', ['加重一拳把人砸退，加几层质量就退几格。', '砸在场边和墙上的人，伤害翻倍。', '加三层质量的一拳震开身边一圈的人。']],
  ['凰轮', ['凰轮多弹两次。', '凰轮每弹一次伤害就增加25%。', '凰轮撞到人也会弹开，接着去找下一个人。']],
  ['黑洞', ['血剩60%的时候就能放黑洞。', '黑洞多留两轮。', '黑洞不再吸你自己的血。']]
];
const LAYER = [{ id: 'a', n: '一层', d: '1点' }, { id: 'b', n: '两层', d: '2点' }, { id: 'c', n: '三层', d: '3点' }], layerN = { a: 1, b: 2, c: 3 };
THING.hole = { n: '黑洞', r: 3, c: '#B07CFF', say: '每一轮把全场的人往这边拖两格，拖到身边就碾碎', worth: (f, t) => .1 + .06 * f.foes.filter(u => u.hp > 0 && !u.off).length };
OPS.加重一拳 = {
  x: { k: 'hit', t: 11, cd: 0, fist3: 1 }, ap: S => layerN[S.opt || 'a'], close: 1, reach: () => 1, opts: () => LAYER, pick: S => S.p.length ? null : foePick(S, 1, '点身边的一个人'), tries: S => foeTries(S, 1),
  run(S) { const n = layerN[S.opt], i = S.who(S.p[0]), was = S.cell(i), ring = S.lv(0) > 2 && n > 2; S.beat('heavy', { P: [was], to: i, R: ring ? nearOf(was, 1) : undefined, ms: 960, land: .44, c: '#B07CFF', z: 1 + n * .25, big: n > 1 }); S.hit(i, { 1: .5, 2: 1.12, 3: 1.85 }[n]); if (ring) for (const j of S.near(was, 1)) if (j !== i) S.hit(j, .8); if (S.dead(i) || !S.lv(0)) return; const d = dirTo(S.me, was), r = S.push(i, d, n); S.beat('opslam', { P: [was, r.to], Q: r.met >= 0 ? [S.cell(r.met)] : [], d, edge: r.edge, ms: 460, land: .55, c: '#B07CFF' }); S.crash(i, r, .3 * n * (S.lv(0) > 1 ? 2 : 1)); },
  tip: () => ['给拳头加上虚拟质量再打，加得越多伤害越高，行动点也花得越多', '', '']
};
OPS.凰轮 = {
  x: { k: 'art', t: 11, cd: 0 }, ap: S => layerN[S.opt || 'a'], opts: () => LAYER, pick: S => S.p.length ? null : aimPick(S, 9, '点一个方向，把凰轮踢出去，碰到场边会弹回来'), tries: S => [...new Set([...S.up.map(i => S.cell(i)), ...dirsFrom(S.me).map(d => stepTo(S.me, d))])].slice(0, 10).map(c => [c]),
  run(S) {
    const n = layerN[S.opt], top = S.lv(1) ? 5 : 3, { f } = S, W = new Set(wallCells(f)), P = [S.me], H = []; let x = S.me % 6, y = Math.floor(S.me / 6), [dx, dy] = DIR8[Math.max(0, dirTo(S.me, S.p[0]))], k = 0; const hit = new Map();
    while (k < top && P.length < 28) { let X = x + dx, Y = y + dy, b = 0; if (X < 0 || X > 5) { dx = -dx; b = 1; } if (Y < 0 || Y >= boardRows) { dy = -dy; b = 1; } if (b) { k++; continue; } const j = xyCell(X, Y); if (W.has(j)) { f.walls = f.walls.filter(w => w.cell !== j); W.delete(j); } x = X; y = Y; P.push(j); const i = S.who(j); if (i >= 0 && (hit.get(i) || 0) < 4) { H.push([i, k]); hit.set(i, (hit.get(i) || 0) + 1); if (S.lv(1) > 2) { k++; const t = S.up.filter(q => q !== i && !S.dead(q)).sort((a, b) => cellGap(S.cell(a), j) - cellGap(S.cell(b), j))[0], d = t === undefined ? (dirTo(S.me, j) + 3) % 8 : dirTo(j, S.cell(t)); [dx, dy] = DIR8[d < 0 ? 0 : d]; } } }
    S.beat('opball', { P, o: 'garuda', ms: 420 + P.length * 38, land: .82, c: '#C9A0FF', z: 1 + n * .2 }); for (const [i, k] of H) S.hit(i, { 1: .36, 2: .8, 3: 1.3 }[n] * (S.lv(1) > 1 ? 1.25 ** k : 1)); S.say(H.length ? `凰轮一路撞到人${two(H.length)}次` : '凰轮弹了一圈，没有碰到人');
  },
  tip: S => [`把凰轮当球踢出去，碰到场边弹回来，最多弹${S.lv(1) ? '五' : '三'}次，路上的人和墙全撞一遍`, '', '踢之前能加几层质量，加得越多伤害越高']
};
OPS.黑洞 = {
  x: { k: 'art', t: 16, cd: 0, thru: 1, pierce: 1 }, ap: () => 4, why: S => S.f.hp > S.f.hpM * (S.lv(2) ? .6 : .4) ? `血剩${S.lv(2) ? 60 : 40}%才能放` : S.things('hole').length ? '黑洞还开着' : '', tries: () => [[]],
  run(S) { S.beat('hole', { P: [S.me], ms: 1700, land: .5, c: '#B07CFF', z: 1.8, big: 1 }); S.put('hole', S.me, { due: S.f.r + (S.lv(2) > 1 ? 4 : 2), v: S.o.base }); holePull(S, S.me, 1); }, tip: S => ['质量加到尽头，脚下张开一个黑洞，全场的人每一轮被拖近两格，拖到身边就碾碎', '', `开着的时候每一轮流掉你一点血${S.lv(2) > 2 ? '，你已经不怕了' : ''}`]
};
function holePull(S, c, m) { for (const i of S.near(c, 9)) S.draw(i, c, 2); for (const i of S.near(c, 1)) S.hit(i, m); }
OPBELL.mass = (K, f, rec) => { for (const t of (f.things || []).filter(t => t.k === 'hole')) { opTick(K, f, rec, 'mass', { op: '黑洞', n: '黑洞', d: '黑洞还在往里吸', base: t.v, t: 15 }, S => { S.beat('opsuck2', { P: [t.c], Q: S.up.map(S.cell), ms: 760, land: .6, c: '#B07CFF', big: 1 }); holePull(S, t.c, .6); }); if (K.lines.mass[2] < 3) f.hp = Math.max(1, f.hp - Math.round(f.hpM * .05)); } };

/* ---------- 咒力放出 ---------- */
LINES.blast = [
  ['直射', ['蓄到50%的那一炮少花1点行动点。', '被直射轰到的人往后退两格，撞到东西再掉一次血。', '同一轮里接着开炮，后一炮的伤害比前一炮增加30%。']],
  ['追踪弹', ['追踪弹能多拐三格。', '追踪弹每穿过一个人伤害就增加30%。', '追踪弹打到最后一格炸开一圈。']],
  ['放空', ['全力放出以后还能留下30%的咒力。', '剩的咒力越少，全力放出伤害越高。', '全力放出打倒人，咒力当场回满一半。']]
];
const CHARGE3 = [{ id: 'a', n: '不蓄', d: '一格宽' }, { id: 'b', n: '蓄50%', d: '三格宽' }, { id: 'c', n: '蓄满', d: '五格宽' }];
OPS.直射 = {
  x: { k: 'art', t: 11, cd: 0 }, ap: S => ({ a: 1, b: S.lv(0) ? 2 : 3, c: 5 })[S.opt || 'a'], again: 1, opts: () => CHARGE3, pick: S => S.p.length ? null : aimPick(S, 9, '点人或者点一个方向，一直打到场边'), tries: aimTries,
  run(S) { const { f } = S, h = { a: 0, b: 1, c: 2 }[S.opt], c = S.p[0], R = h ? wideBand(S.me, c, h) : aimRay(f, S.me, c, 9), n = opTimes(f, '直射'), m = { a: .52, b: 1.35, c: 2.6 }[S.opt] * (S.lv(0) > 2 ? 1 + .3 * Math.min(3, n) : 1); S.beat('opbeam', { P: [S.me, c], R, w: h * 2 + 1, o: 'ce', ms: 760 + h * 300, land: .4, c: '#5C8CFF', z: 1 + h * .3, big: h > 0 }); if (h) f.walls = (f.walls || []).filter(w => !R.includes(w.cell)); const L = S.on(R).sort((a, b) => cellGap(S.cell(b), S.me) - cellGap(S.cell(a), S.me)); for (const i of L) { S.hit(i, m); if (S.lv(0) > 1 && !S.dead(i)) { const r = S.push(i, dirTo(S.me, S.cell(i)), 2); S.crash(i, r, m * .3); } } },
  tip: () => ['先定蓄多少咒力再开炮。不蓄打一格宽，蓄50%打三格宽，蓄满打五格宽，都是从面前一直打到场边', '', '蓄到50%以上，挡路的墙也一起轰掉']
};
OPS.追踪弹 = {
  x: { k: 'art', t: 10, cd: 0 }, ap: () => 2, pick: S => S.p.length ? null : { t: 'path', from: S.me, n: S.lv(1) ? 10 : 7, L: battleTiles.filter(c => c !== S.me), say: `从自己身上拉一条线，想怎么拐都行，最多${S.lv(1) ? '十' : '七'}格` },
  tries(S) { const n = S.lv(1) ? 10 : 7, out = [], walk = T => { const v = []; let at = S.me; for (const t of T) for (let g = 0; at !== t && g < 9 && v.length < n; g++) { const b = adjacentTiles(at).filter(j => j !== S.me && !v.includes(j)).sort((a, b) => cellGap(a, t) - cellGap(b, t) || manhattan6(a, t) - manhattan6(b, t))[0]; if (b === undefined) break; v.push(b); at = b; } return v; }; const C = S.near(S.me, 9).map(S.cell); for (const c of C) out.push([walk([c])]); if (C.length > 1) out.push([walk(C)], [walk([...C].reverse())]); return out.filter(([v]) => v.length); },
  run(S) { const V = S.p[0], end = V[V.length - 1]; let m = 1; S.beat('opball', { P: [S.me, ...V], o: 'shell', ms: 460 + V.length * 60, land: .78, c: '#5C8CFF', z: 1.2 }); for (const i of S.on(V)) { S.hit(i, m); if (S.lv(1) > 1) m *= 1.3; } if (S.lv(1) > 2) { S.beat('opburst', { P: [end], n: 3, R: nearOf(end, 1), ms: 480, land: .36, c: '#5C8CFF' }); for (const i of S.near(end, 1)) S.hit(i, .7); } },
  tip: () => ['咒力弹照着你画的路拐弯追过去，路上的人全部穿透，隔着墙也打得到', '', '']
};
OPS.全力放出 = {
  x: { k: 'art', t: 15, cd: 1 }, ap: () => 4, why: S => S.f.ce < S.f.ceM * .2 ? '咒力不到20%' : '', pick: S => S.p.length ? null : aimPick(S, 9, '点一个方向，那半边场子全轰掉'), tries: aimTries,
  run(S) { const { f } = S, R = coneOf(S.me, S.p[0], 9), k = f.ce / f.ceM, m = (.9 + 1.9 * k) * (S.lv(2) > 1 ? 1 + .6 * (1 - k) : 1); f.ce = S.lv(2) ? Math.min(f.ce, Math.round(f.ceM * .3)) : 0; S.beat('opcone', { P: [S.me, S.p[0]], R, ms: 1500, land: .44, c: '#5C8CFF', z: 2, big: 1 }); f.walls = (f.walls || []).filter(w => !R.includes(w.cell)); for (const i of S.on(R)) S.hit(i, m); S.say('身上的咒力一口气全轰了出去'); if (S.lv(2) > 2 && S.killed()) { f.ce = Math.max(f.ce, Math.round(f.ceM * .5)); S.say('打倒了人，咒力又回来一半'); } },
  tip: S => ['把剩下的咒力一口气全轰出去，面前的半边场子都挨打，咒力越多伤害越高', '', `现在有${Math.round(S.f.ce / Math.max(1, S.f.ceM) * 100)}%的咒力`]
};

/* ---------- 模仿 ---------- */
LINES.copy = [
  ['抄招', ['场上最多能插四把刀，原来是三把。', '抄来的招伤害增加25%。', '拔刀不花行动点，一轮一次。']],
  ['里香', ['里香多留两轮。', '里香每一轮把离你最远的那把刀递到你手里。', '里香每一轮打两下。']],
  ['借来的咒言', ['借来的咒言能说给三格之内的所有人听。', '听见的人受到的伤害增加20%。', '每一轮的头一句不花行动点。']]
];
THING.sword = { n: '插着的刀', r: 5, c: '#E8D8FF', say: '走过去拔出来，就能用对手刚才用过的那一招', worth: () => .035 };
const blades = f => f.op?.hand ? f.op.hand.split('|') : [];
OPSEEN.copy = (K, f, i, o, x) => { const u = f.foes[i], n = o.n0 || o.n; if (!o.base || o.fist || o.dom || o.spare || o.heal || !(wayOf(n) === 'ce' || o.k === 'art' || o.k === 'cut') || blades(f).includes(n)) return; const L = (f.things || []).filter(t => t.k === 'sword'), top = K.lines.copy[0] ? 4 : 3; if (L.some(t => t.nm === n)) return; const c = [...adjacentTiles(u.cell)].filter(j => !busyCells(f).has(j)).sort((a, b) => cellGap(a, f.cell) - cellGap(b, f.cell))[0]; if (c === undefined) return; f.things = [...(f.things || []).filter(t => !(L.length >= top && t === L[0])), { k: 'sword', c, n: 1, nm: n, due: f.r + 4 }]; x.push(`${n}被你抄进了一把刀里，刀插在了地上`); };
OPFOOT.copy = (K, f, x) => { const t = (f.things || []).find(t => t.k === 'sword' && t.c === f.cell); if (t) bladeTake(f, t, x); };
function bladeTake(f, t, x) { f.things = f.things.filter(q => q !== t); const L = blades(f); f.op = { ...f.op, hand: [...L, t.nm].slice(-3).join('|') }; x.push(`你拔出了那把刀，里面装着${t.nm}`); }
OPGO.copy = (K, f) => (f.things || []).filter(t => t.k === 'sword').map(t => t.c);
OPS.拔刀 = {
  x: { k: 'cut', t: 12, cd: 0 }, ap: S => S.lv(0) > 2 && !opTimes(S.f, '拔刀') ? 0 : 2, why: S => blades(S.f).length ? '' : '手里没有刀', opts: S => blades(S.f).map((n, i) => ({ id: 'abc'[i], n })), pick: S => S.p.length ? null : aimPick(S, 5, '点人或者点一格'), tries: aimTries,
  run(S) { const { f } = S, L = blades(f), k = 'abc'.indexOf(S.opt), n = L[k], c = S.p[0], look = castSpec(f, { ...f, id: 'x' }, { n, n0: n, base: 1 }), kind = look[0], R = kind === 'ray' ? aimRay(f, S.me, c, 5) : kind === 'wave' ? wideBand(S.me, c, 1) : kind === 'fan' ? coneOf(S.me, c, 3) : kind === 'pulse' || kind === 'ring' ? nearOf(S.me, 2) : ['burst', 'cross', 'meteor', 'late'].includes(kind) ? nearOf(c, 1) : [c]; S.name = n; S.tell = `挥下装着${n}的那把刀，把这一招原样还了回去`; f.op = { ...f.op, hand: L.filter((_, i) => i !== k).join('|') }; S.beat('opblade', { P: [S.me, c], R, ms: 1000, land: .5, c: '#F247A8', z: 1.3, big: 1 }); for (const i of S.on(R)) S.hit(i, (R.length > 3 ? 1 : 1.35) * (S.lv(0) > 1 ? 1.25 : 1)); S.say('用完的刀断成了两截'); },
  tip: S => ['用刀里装着的那一招，打得到哪儿照着那一招来，用完刀就断', '', blades(S.f).length ? `手里有${blades(S.f).join('、')}` : '对手用过的招会变成刀插在地上，走过去就能拔出来']
};
OPS.借来的咒言 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: S => S.lv(2) > 2 && !opTimes(S.f, '借来的咒言') ? 0 : 2, reach: S => S.lv(2) ? 3 : 0, pick: S => S.p.length || S.lv(2) ? null : { t: 'cell', L: S.up.filter(S.seen).map(S.cell), say: '点一个人，说给他听' }, tries: S => S.lv(2) ? [[]] : S.up.filter(S.seen).map(i => [S.cell(i)]),
  run(S) { const L = S.lv(2) ? S.near(S.me, 3) : [S.who(S.p[0])], R = S.lv(2) ? nearOf(S.me, 3) : [S.p[0]]; S.beat('opvoice', { P: [S.me], R, o: { t: '停下', w: S.lv(2) ? 'b' : 'a' }, ms: 860, land: .5, c: '#F247A8' }); for (const i of L) { S.hit(i, S.lv(2) ? .8 : 1); if (S.dead(i)) continue; S.pin(i); if (L.length < 2 || S.lv(2) > 1) S.stun(i, '停在了半步上'); if (S.lv(2) > 1) S.sick(i, 'crack'); } }, tip: () => ['用复制来的咒言喊一声，听见的人走不了路，只说给一个人听他还会少出一招', '', '']
};
THING.rika = { n: '里香', r: 3, c: '#E8D8FF', say: '每一轮自己去打离你最近的人', worth: () => .18 };
OPS.里香 = {
  x: { k: 'call', t: 13, cd: 0, once: 1 }, ap: () => 2, why: S => S.things('rika').length ? '里香已经出来了' : '', tries: () => [[]], run(S) { S.beat('opboon', { P: [S.me], ms: 900, land: .5, c: '#E8D8FF', big: 1 }); S.put('rika', S.me, { due: S.f.r + 2 + (S.lv(1) ? 2 : 0), v: S.o.base }); S.f.ce = S.f.ceM; S.say('里香从你身后爬了出来，咒力一下子满了'); }, tip: () => ['把里香叫出来，咒力当场补满，往后几轮她每一轮自己去打离你最近的人', '', '一场只能叫一次']
};
OPBELL.copy = (K, f, rec) => { const t = (f.things || []).find(t => t.k === 'rika'); if (!t) return; const L = K.lines.copy[1]; opTick(K, f, rec, 'copy', { op: '拔刀', n: '里香', d: '里香扑了过去，巨大的爪子按住了人', t: 13 }, S => { for (let k = 0; k < (L > 2 ? 2 : 1); k++) { const i = S.near(f.cell, 9).find(i => !S.dead(i)); if (i === undefined) break; S.beat('opsweep', { P: [S.cell(i)], R: nearOf(S.cell(i), 1), all: 1, ms: 620, land: .45, c: '#E8D8FF', z: 1.4, big: 1 }); for (const j of S.near(S.cell(i), 1)) S.hit(j, j === i ? .9 : .4); } if (L > 1) { const q = S.things('sword').sort((a, b) => cellGap(b.c, f.cell) - cellGap(a.c, f.cell))[0]; if (q) { bladeTake(f, q, S.x); S.say('里香把刀递到了你手里'); } } }); };
OPWORTH.copy = (K, f) => .07 * blades(f).length;

/* ---------- 诛伏赐死 ---------- */
LINES.court = [
  ['法槌', ['变大的法槌砸四格见方，原来是三格。', '法槌每砸中一次，罪证就多一份，下一次开庭多给一条线索。', '法槌砸中被判过刑的人，伤害增加60%。']],
  ['开庭', ['开庭少花1点行动点。', '判轻了也会没收他两轮的术式，原来是一轮。', '判错了还能再审一次。']],
  ['行刑', ['处刑人之剑多留两轮。', '处刑人之剑能砍到三格远。', '他的血剩45%以下，处刑人之剑碰到就倒，原来是30%。']]
];
OPS.法槌 = {
  x: { k: 'hit', t: 10, cd: 0 }, ap: S => S.opt === 'b' ? 2 : 1, opts: () => [{ id: 'a', n: '小槌', d: '敲身边一个人' }, { id: 'b', n: '大槌', d: '砸一大片' }], why: () => '', pick: S => S.p.length ? null : S.opt === 'b' ? { t: 'cell', L: nearOf(S.me, 2).filter(c => c !== S.me), say: '点一格，把大槌抡下去' } : foePick(S, 1, '点身边的一个人'), tries: S => S.opt === 'b' ? [...new Set(S.near(S.me, 3).flatMap(i => [S.cell(i), ...adjacentTiles(S.cell(i))]))].filter(c => c !== S.me && cellGap(c, S.me) <= 2).slice(0, 8).map(c => [c]) : foeTries(S, 1),
  run(S) { const c = S.p[0], big = S.opt === 'b', x = c % 6, y = Math.floor(c / 6), R = big ? S.lv(0) ? battleTiles.filter(j => { const a = j % 6 - x, b = Math.floor(j / 6) - y; return a >= -1 && a <= 2 && b >= -1 && b <= 2; }) : nearOf(c, 1) : [c]; S.beat('gavel', { P: [c], R: big ? R : undefined, to: S.who(c) >= 0 ? S.who(c) : undefined, gap: S.who(c) < 0 ? c : undefined, ms: big ? 1050 : 760, land: .46, c: '#E8C46E', z: big ? 2 : 1, big }); for (const i of S.on(R)) S.hit(i, (big ? 1.05 : .72) * (S.lv(0) > 2 && S.f.foes[i].judged ? 1.6 : 1)); if (S.on(R).length) S.add('proof', 1, 3); },
  tip: () => ['法槌能变大能变小。小槌敲身边的一个人，大槌往两格之内抡下去，砸一大片', '', '']
};
// 一桩案子：他说的话、三样证据，头一样能戳穿他，第二样只能定轻罪，第三样对不上
const CASES = [
  ['那天晚上我一直待在家里，没有出过门。', ['车站的监控拍到他半夜下车', '他那晚没有接电话', '邻居说他平时很少说话'], '他说没出过门，可是有人拍到他在外面'],
  ['这把刀我从来没有见过。', ['刀柄上全是他的指纹', '他家里少了一把刀', '他最近换了一份工作'], '没见过的东西，上面不会有他的指纹'],
  ['我跟那个人根本不认识。', ['他手机里有跟那个人的合照', '他们住在同一条街上', '那个人欠了别人很多钱'], '不认识的两个人不会有合照'],
  ['我的术式用来做这种事，根本做不到。', ['有人看见他用过同样的手法', '他的术式没有登记', '他那天穿了一件黑衣服'], '他说做不到，可是有人见他做过'],
  ['我到的时候，人已经倒在地上了。', ['打急救电话的时间比他到的时间还早', '他到了以后没有报警', '现场下过一场雨'], '人是他到了以后才倒下的，电话的时间对不上'],
  ['那笔钱是我自己攒下来的。', ['他的账上从来没有超过一千块', '他前一天买了很多东西', '他有两张银行卡'], '从来没有攒过的人，拿不出那笔钱'],
  ['我的手早就受了伤，握不住东西。', ['当天下午他刚搬完一车箱子', '他去过一趟药店', '他是左撇子'], '握不住东西的手，搬不动箱子'],
  ['那天我喝醉了，什么都不记得。', ['他把那天的每一件事写进了日记', '酒馆老板说他来过', '他第二天没有上班'], '什么都不记得的人，写不出那样的日记'],
  ['我听见声音才跑过去看的。', ['隔壁的人说那晚一点声音都没有', '他家离那里很远', '他养了一条狗'], '根本没有声音，他却说听见了'],
  ['咒具是路边捡来的，我不知道是什么。', ['他在上面刻了自己的名字', '他没有把咒具交上去', '那条路晚上没有灯'], '捡来的东西，不会刻着他的名字']
];
const CASES2 = [
  ['我一直待在山里，没有进过城。', ['商场的监控拍到了它', '山里的动物都怕它', '它比去年大了一圈'], '它说没进过城，可是商场里有人拍到了它'],
  ['那条隧道里的事跟我没有关系。', ['隧道的墙上全是它的残秽', '隧道晚上没有灯', '隧道去年就封了'], '残秽骗不了人，它就在那里待过'],
  ['那些人是自己走丢的。', ['他们的手机都在它的巢里', '他们都是一个人出门', '那几天一直在下雨'], '自己走丢的人，手机不会全在它那里'],
  ['我从来没有碰过术师。', ['它身上扎着半截断刀，是高专的', '它见到术师就躲', '附近没有术师住'], '没有碰过术师，身上不会有高专的刀'],
  ['我只吓人，从来不动手。', ['医院收了二十几个被它打伤的人', '它长得很吓人', '它白天不出来'], '只吓人的话，不会有人被打伤'],
  ['我是昨天才生出来的。', ['三年前的报案里就有它的画像', '它的领域还没有成形', '它不认得路'], '昨天才生出来的，三年前不会有人画过它']
];
const caseOf = (f, i) => { const u = f.foes[i] || {}, k = (hash((u.id || '') + (f.op?.trial || 0) + f.hpM) >>> 0), B = CURSED.has(u.id) ? CASES2 : CASES, C = B[k % B.length], T = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]][(k >>> 5) % 6]; return { say: C[0], L: T.map(j => C[1][j]), good: T.indexOf(0), soft: T.indexOf(1), why: C[2] }; };
OPS.没收 = {
  x: { k: 'art', t: 12, cd: 2, n0: '没收' }, ap: S => S.lv(1) ? 2 : 3, hush: 0, tall: 1, why: S => S.near(S.me, 5).length ? '' : '没有人可以审', opts(S) { const q = caseOf(S.f, S.f.at), soft = S.lv(0) > 1 && S.n('proof') > 0; return q.L.map((n, j) => ({ id: 'abc'[j], n, d: soft && j !== q.good && j !== q.soft ? '跟案子没关系' : '' })); }, hear: S => `${S.f.foes[S.f.at].nm}说：「${caseOf(S.f, S.f.at).say}」`,
  tries: () => [[]], guess: 1,
  run(S) {
    const { f } = S, i = f.at, u = f.foes[i], q = caseOf(f, i), k = 'abc'.indexOf(S.opt), r = k === q.good ? 2 : k === q.soft ? 1 : 0; S.set('trial', S.n('trial') + 1); S.set('proof', 0); S.name = r > 1 ? '死刑' : r ? '没收' : '无罪'; S.tier = r > 1 ? 15 : r ? 12 : 6; S.tell = r > 1 ? '把证据交了上去，式神当庭宣判死刑' : r ? '把证据交了上去，式神宣判有罪，没收了他的术式' : '把证据交了上去，式神摇了摇头，宣判无罪'; S.beat('confiscate', { P: [S.cell(i)], to: i, ms: 1500, land: .56, c: '#E8C46E', z: r > 1 ? 1.6 : 1.1, big: r > 1 });
    if (r) { S.hit(i, r > 1 ? 1 : .8); u.judged = 1; scorch(u, r > 1 ? 2 : S.lv(1) > 1 ? 2 : 1); S.mark('e-f' + i, '术式没收'); S.say(`${u.nm}的术式被没收了${r > 1 || S.lv(1) > 1 ? '两' : '一'}轮`); } if (r > 1) { S.set('exec', f.r + 2 + (S.lv(2) ? 2 : 0)); S.say('处刑人之剑落到了你手里'); S.mark('e-me', '处刑人之剑'); } S.say(r ? q.why : `证据对不上。${q.why}`); if (!r && S.lv(1) > 2 && !S.n('again')) { S.set('again', 1); f.cd = { ...f.cd, [S.o.src || S.o.id]: 0 }; S.ap(2, '案子还能再审一次，'); }
  },
  tip: S => ['开庭审他。他会说一句话，从三样证据里挑一样能戳穿他的交上去', '', '戳穿了判死刑，处刑人之剑归你，他的术式也没收。对不上就判他无罪']
};
OPS.处刑人之剑 = {
  x: { k: 'cut', t: 16, cd: 0, pierce: 1, thru: 1 }, ap: () => 2, reach: S => S.lv(2) > 1 ? 3 : 2, why: S => S.n('exec') >= S.f.r && S.n('exec') ? '' : '要先判他死刑', pick: S => S.p.length ? null : foePick(S, S.lv(2) > 1 ? 3 : 2, '点一个人，一剑刺过去'), tries: S => foeTries(S, S.lv(2) > 1 ? 3 : 2),
  run(S) { const i = S.who(S.p[0]), u = S.f.foes[i]; S.beat('execution', { P: [S.p[0]], to: i, ms: 1400, land: .54, c: '#FFFBE8', z: 1.7, big: 1 }); S.hit(i, 1); if (!S.dead(i) && u.hp < u.hpM * (S.lv(2) > 2 ? .45 : .3) && !u.lid && !u.regrow) { S.hit(i, 1, { flat: u.hp }); S.say(`处刑人之剑碰到了${u.nm}，判决当场执行`); } }, tip: S => [`判了死刑才拿得到的剑。血剩${S.lv(2) > 2 ? '45%' : '30%'}以下的人碰到就倒`, '', S.n('exec') >= S.f.r ? `还能用${two(S.n('exec') - S.f.r + 1)}轮` : '']
};
OPWORTH.court = (K, f) => f.op?.exec >= f.r ? .16 : 0;

/* ---------- 十划咒法 ---------- */
LINES.ratio = [
  ['七比三', ['七比三的那一段变宽，更容易停准。', '停准的那一刀砍完，当场回1点行动点。', '连着停准，后一刀的伤害比前一刀增加30%。']],
  ['瓦落瓦落', ['瓦落瓦落塌下来的范围再大一圈。', '被碎石埋住的人少出一招。', '站在碎石上的人挨七比三，伤害增加40%。']],
  ['加班', ['打到第三轮就开始加班，原来是第五轮。', '加班的时候每一轮多1点行动点。', '加班的时候，每过一轮伤害再增加10%。']]
];
const overTime = (K, f) => roundsOf(f) >= (K.lines.ratio[2] ? 3 : 5) ? 1.25 + (K.lines.ratio[2] > 2 ? .1 * (roundsOf(f) - (K.lines.ratio[2] ? 3 : 5)) : 0) : 1, GRADE7 = ['偏了', '差一点', '正好七比三'], timePick = S => ({ t: 'time', L: [0, 1, 2], at: .7, w: S.lv(0) ? [.085, .2] : [.052, .15], say: '停在红的地方' });
OPS.七比三 = {
  x: { k: 'cut', t: 11, cd: 0 }, ap: () => 2, close: 1, again: 1, reach: () => 1, pick: S => !S.p.length ? foePick(S, 1, '点身边的一个人') : S.p.length < 2 ? timePick(S) : null, tries: S => foeTries(S, 1).map(p => [...p, 1]),
  run(S) { const i = S.who(S.p[0]), q = S.p[1] ?? 1, u = S.f.foes[i], sit = turfAt(S.f, S.cell(i))?.k === 'rubble' && S.lv(1) > 2 ? 1.4 : 1, hot = S.lv(0) > 2 ? 1 + .3 * Math.min(4, S.n('hot')) : 1; S.name = q > 1 ? '七比三' : q ? '差一点' : '砍偏了'; if (q < 2) S.tell = q ? '一刀砍下去，离七比三的位置差了一点' : '一刀砍偏了，落在了最硬的地方'; S.tier = q > 1 ? 14 : 9; S.beat(q > 1 ? 'ratio' : 'blunt', { P: [S.p[0]], to: i, ms: q > 1 ? 1050 : 760, land: .44, c: '#F0C24B', z: 1 + q * .3, big: q > 1 }); S.hit(i, [.6, 1.05, 1.9][q] * sit * (q > 1 ? hot : 1) * overTime(S.K, S.f), q > 1 ? { pierce: 1, thru: 1 } : 0); S.mark('e-f' + i, GRADE7[q]); if (q > 1) { S.set('hot', S.n('hot') + 1); if (S.lv(0) > 1) S.ap(1, '这一刀正好，'); } else S.set('hot', 0); },
  tip: S => ['砍之前身上会出现一把尺子，量到七比三的那一下点住，砍在弱点上，什么都挡不住。偏了就是普通一刀', '', overTime(S.K, S.f) > 1 ? `已经在加班了，伤害增加${breakOf(overTime(S.K, S.f) - 1)}` : '']
};
OPS.钝面 = {
  x: { k: 'hit', t: 7, cd: 0 }, ap: () => 1, close: 1, reach: () => 1, pick: S => S.p.length ? null : foePick(S, 1, '点身边的一个人'), tries: S => foeTries(S, 1), run(S) { const i = S.who(S.p[0]); S.beat('blunt', { P: [S.p[0]], to: i, ms: 760, land: .42, c: '#F0C24B' }); S.hit(i, overTime(S.K, S.f)); if (!S.dead(i)) S.weak(i, .6, '的胳膊断了，'); }, tip: () => ['用刀背砸断他的胳膊，他下一招伤害减少40%', '', '']
};
OPS.瓦落瓦落 = {
  x: { k: 'art', t: 13, cd: 1 }, ap: () => 3, pick: S => !S.p.length ? { t: 'cell', L: nearOf(S.me, 3).filter(c => c !== S.me), say: '点一格，墙往那一片塌' } : S.p.length < 2 ? timePick(S) : null, tries: S => footTries(S, { L: nearOf(S.me, 3).filter(c => c !== S.me) }).slice(0, 8).map(p => [...p, 1]),
  run(S) { const c = S.p[0], q = S.p[1] ?? 1, R = nearOf(c, S.lv(1) ? 2 : 1); S.beat('collapse', { P: [c], R, to: S.who(c) >= 0 ? S.who(c) : undefined, gap: S.who(c) < 0 ? c : undefined, ms: 1250, land: .48, c: '#F0C24B', z: 1.3 + q * .2, big: 1 }); for (const i of S.on(R)) { S.hit(i, [.65, 1, 1.6][q] * overTime(S.K, S.f)); if (S.lv(1) > 1 && !S.dead(i)) S.stun(i, '被碎石埋住了'); } S.turf('rubble', R, .3); S.say(q > 1 ? '墙正好从七比三的地方断开' : q ? '墙塌的位置差了一点' : '墙塌偏了'); }, tip: () => ['把整面墙敲碎，碎石裹着咒力塌在选好的那一片上，地上全是碎石，踩上去会绊住脚', '', '敲之前也要停尺子，停得越准伤害越高']
};
OPBELL.ratio = (K, f) => { if (K.lines.ratio[2] > 1 && roundsOf(f) + 1 >= 3) f.apLoss = (f.apLoss || 0) - 1; };
