/* ---------- 幻兽琥珀、邪去侮之梯、换脑 ---------- */

/* ---------- 幻兽琥珀 ---------- */
// 电荷记在对手身上的 volt，棍子是场上的一件东西 staff，变过身以后 f.amber 是 3，f.beast 是叠了几重，每一重加多少写在 fight.js
LINES.amber = [
  ['如意棍', ['雷每走一趟，挨到的人多留一层电荷。', '每一轮结束的时候，雷在你和棍子之间走两趟，原来是一趟。', '雷走过去的时候往两边散开，紧挨着那条线的人也会挨到。']],
  ['电荷', ['落雷每引爆一层电荷，伤害比原来再增加30%。', '落雷劈完以后，他身上还留着两层电荷。', '落雷会接着跳到两格之内的另一个人身上，给他留下三层电荷。']],
  ['幻兽', ['变身以后，每一轮多1点行动点。', '变身以后伤害再增加25%。', '变身以后头一次要倒下的时候，雷会把身体重新接起来，血回到30%。']]
];
const AMB = '#5CEBFF', staffOf = f => (f.things || []).find(t => t.k === 'staff'), beastOn = f => beastN(f) > 0, beastPow = S => beastOn(S.f) ? 1 + .15 * beastN(S.f) + (S.lv(2) > 1 ? .25 : 0) : 1;
// 雷从 a 走到 c 经过哪几格，wide 是往两边各散开一格
const boltRun = (a, c, wide) => { const L = a === c ? [] : lineCells(a, c); return wide ? [...new Set(L.flatMap(j => [j, ...adjacentTiles(j)]))].filter(j => j !== a) : L; };
const mainBase = (K, n, m) => Math.max(1, Math.round((K.mine.find(o => o.op === n)?.base || K.sp || 1) * m));
THING.staff = { n: '如意棍', r: 99, c: AMB, say: '每一轮结束，雷在你和棍子之间走一趟，站在这条线上的人都会挨到', worth: (f, t) => .03 + .07 * Math.min(2, foesUp(f).filter(i => boltRun(f.cell, t.c).includes(f.foes[i].cell)).length) };
// 打中这几个人，再给他们各留几层电荷。攒满五层，雷自己就劈下来
function shock(S, I, m, n, q) { const H = I.filter(i => { S.hit(i, (typeof m === 'function' ? m(i) : m) * beastPow(S), q); return S.sums[i] && !S.sums[i].stop; }); charge(S, H, n + (beastOn(S.f) ? 1 : 0)); return H; }
function charge(S, I, n, deep = 0) { const L = I.filter(i => S.f.foes[i].hp > 0); for (const i of L) { const u = S.f.foes[i]; u.volt = Math.min(VOLT, (u.volt || 0) + n); } const F = L.filter(i => S.f.foes[i].volt >= VOLT); if (F.length) skyBolt(S, F, deep); }
// 落雷：躲不掉，墙也挡不住，电荷越多越重
function skyBolt(S, I, deep = 0) {
  const { f } = S, V = I.map(i => f.foes[i].volt), b = mainBase(S.K, '落雷', 1), top = Math.max(...V), at = I.map(S.cell); S.beat('opsky', { P: at, R: at, n: top, ms: 760, land: .3, c: AMB, z: .9 + top * .08, big: top > 3 });
  I.forEach((i, k) => { f.foes[i].volt = 0; S.hit(i, 1, { base: Math.max(1, Math.round(b * (.25 + .21 * V[k] * (S.lv(1) ? 1.3 : 1)) * beastPow(S))), pierce: 1 }); });
  I.forEach((i, k) => { if (S.dead(i)) return; S.say(`${f.foes[i].nm}身上的${two(V[k])}层电荷引来一道雷`); if (V[k] >= VOLT) S.stun(i, '被电麻了'); if (S.lv(1) > 1) f.foes[i].volt = 2; });
  if (S.lv(1) > 2 && deep < 2) { const c = S.cell(I[0]), j = S.near(c, 2).find(j => !I.includes(j)); if (j !== undefined) { S.beat('opvolt', { P: [c, S.cell(j)], Q: [S.cell(j)], ms: 420, land: .4, c: AMB }); S.hit(j, 1, { base: Math.max(1, Math.round(b * .25)), pierce: 1 }); charge(S, [j], 3, deep + 1); } }
}
// 雷在你和棍子之间走一趟
function current(S, m) { const t = staffOf(S.f); if (!t || t.c === S.me) return; const w = S.lv(0) > 2, L = boltRun(S.me, t.c, w), I = S.on(L); S.beat('opvolt', { P: [S.me, t.c], Q: I.map(S.cell), R: L, w: w ? 3 : 1, ms: 620, land: .4, c: AMB }); shock(S, I, m, S.lv(0) ? 2 : 1, { base: mainBase(S.K, '插棍', m * beastPow(S)) }); }
// 点的那一格站着人，棍子就插到他背后
const landing = (S, c) => { if (!S.busy(c)) return c; const d = dirTo(S.me, c), b = d < 0 ? -1 : stepTo(c, d); return b >= 0 && !S.busy(b) ? b : adjacentTiles(c).filter(j => !S.busy(j)).sort((x, y) => cellGap(y, S.me) - cellGap(x, S.me))[0] ?? c; };
OPS.插棍 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: () => 2, pick: S => S.p.length ? null : { t: 'cell', L: battleTiles.filter(c => c !== S.me && !wallCells(S.f).includes(c)), say: staffOf(S.f) ? '点一格，棍子从原地飞过去。点棍子，它就飞回你手里' : '点一格，把棍子掷过去插下' },
  tries(S) { const t = staffOf(S.f), C = S.up.map(S.cell), n = c => { const L = new Set(boltRun(S.me, c, S.lv(0) > 2)), F = t ? new Set(boltRun(t.c, c)) : L; return C.filter(c => L.has(c)).length + .8 * C.filter(c => F.has(c)).length; }; return [...battleTiles.filter(c => c !== S.me && !S.busy(c)).map(c => [c, n(c)]).filter(q => q[1]).sort((a, b) => b[1] - a[1] || cellGap(a[0], S.me) - cellGap(b[0], S.me)).slice(0, 7).map(q => [q[0]]), ...(t ? [[t.c]] : [])]; },
  run(S) {
    const t = staffOf(S.f), c = S.p[0], back = !!t && t.c === c, from = t ? t.c : S.me, to = back ? S.me : landing(S, c), L = boltRun(from, to); S.beat('opstaff', { P: [from, to], R: L, ms: 620, land: .5, c: AMB }); shock(S, S.on(L), .7, 1);
    if (back) { S.drop(t); return S.say('棍子打着转飞回了你手里'); } if (t) S.swap(t, { c: to }); else S.put('staff', to, { due: 99 }); S.say('棍子插在了地上'); current(S, .6);
  },
  tip: S => ['把如意棍掷出去插在地上，路上的人全挨打，接着一道雷从你身上走到棍子那里，站在中间的人都会挨到，还会留下电荷', '', staffOf(S.f) ? '棍子插在场上。只要它还插着，每一轮结束雷都会再走一趟' : '棍子插着的时候，每一轮结束雷都会再走一趟']
};
OPS.带电的棍 = {
  x: { k: 'hit', t: 8, cd: 0 }, ap: () => 2, reach: S => staffOf(S.f) ? 1 : 2, close: 1, pick: S => S.p.length ? null : foePick(S, staffOf(S.f) ? 1 : 2, '点一个人'), tries: S => foeTries(S, staffOf(S.f) ? 1 : 2),
  run(S) { const i = S.who(S.p[0]), bare = !!staffOf(S.f); if (bare) { S.name = '带电的拳头'; S.tell = '棍子不在手里，你贴上去连打了十几拳，每一拳都带着电'; } S.beat(bare ? 'opfist' : 'jab', { P: [S.me, S.p[0]], to: i, ms: 820, land: .34, c: AMB, z: 1.1 }); shock(S, [i], 1.1, 2); },
  tip: S => [staffOf(S.f) ? '棍子插出去了，就用带电的拳头打身边的人，留下两层电荷' : '用长棍连戳三下，够得着两格远，留下两层电荷', '', '一个人身上攒满五层电荷，雷会自己劈下来，还会让他少出一招']
};
OPS.落雷 = {
  x: { k: 'sky', t: 10, cd: 0, pierce: 1 }, ap: () => 2, why: S => S.up.some(i => S.f.foes[i].volt) ? '' : '还没有人身上带着电荷', tries: () => [[]],
  run(S) { skyBolt(S, S.up.filter(i => S.f.foes[i].volt)); },
  tip: S => ['不等攒满，现在就把所有人身上的电荷一起引爆。电荷越多，这道雷的伤害越高，躲到哪里都会劈中', '', S.up.filter(i => S.f.foes[i].volt).map(i => `${S.f.foes[i].nm}身上有${two(S.f.foes[i].volt)}层`).join('，')]
};
// 一重好处写成字。人是五重一起来，咒灵一重一重往上叠
const beastTold = n => `伤害增加${15 * n}%，有${Math.min(50, 10 * n)}%的机会闪开对手的招，每一轮多${Math.min(3, n)}点行动点、多走${Math.min(3, n)}步`, AMBER_END = { die: '人的身体只撑得住这一场。不管打赢打输，打完你都会死', brain: '这具身体只撑得住这一场，打完你得换一具新的', spare: '这具身体只撑得住这一场，打完你得换上备用的那一具', grow: '打完以后身体会碎掉，不过你死不了，它自己会长回来' };
OPS.幻兽琥珀 = {
  x: { k: 'amber', t: 14, cd: 0, last: 0 }, ap: S => endless(S.K.c) ? 2 : 1, why: S => S.f.kill === 0 && amberOut(S.K.c) === 'die' ? '切磋用不着拼命' : '', tries: () => [[]], tag: S => ({ all: beastN(S.f) ? '再叠一重' : '叠一重', die: '用了会死', grow: '一场一次' })[amberOut(S.K.c)] || '要换身体', hear: S => AMBER_END[amberOut(S.K.c)] || '',
  run(S) {
    const { f } = S, all = endless(S.K.c), R = nearOf(S.me, 1), was = f.beast || 0; S.beat('amber', { P: [S.me], R, ms: 1500, land: .46, c: AMB, z: 1.15 + .1 * Math.min(4, was), big: 1 }); f.amber = 3; f.beast = all ? was + 1 : BEAST_ALL;
    if (!all) { const n = beastAp(S.K, f); f.ap = apLeft(f) + n; f.apMax = (f.apMax || 6) + n; f.spent = 1; }
    shock(S, S.near(S.me, 1), .7, 1); S.heal(all ? .15 : .5, '身体拆成了雷，又重新拼好，');
    S.say(all ? `幻兽琥珀叠到了${two(f.beast)}重，${was ? '' : '从下一轮起行动点也会变多，'}想再开随时都能开` : amberOut(S.K.c) === 'grow' ? '打完这一场你的身体会碎掉，再自己长回来' : amberOut(S.K.c) === 'die' ? '打完这一场，你的身体就会碎掉' : '打完这一场，你得换一具身体'); S.mark('e-me', all ? `幻兽${two(f.beast)}重` : '幻兽');
  },
  tip: S => { const n = beastN(S.f); return endless(S.K.c) ? [`把身体拆成雷，重新拼一遍，回15%的血。你的身体垮了还能再长，想开几次就开几次。每开一次叠一重，一重${beastTold(1)}`, '', `${n ? `现在叠了${two(n)}重。` : '变了以后多出四种雷法。'}闪开最多到50%，行动点和步数最多各加3`] : [`把身体拆成雷，重新拼成一头幻兽，血当场回50%。这一场里${beastTold(BEAST_ALL)}，还多出四种雷法`, '', AMBER_END[amberOut(S.K.c)]]; }
};
OPS.电磁波 = {
  x: { k: 'wave', t: 12, cd: 1 }, ap: () => 2, pick: S => S.p.length ? null : aimPick(S, 9, '点人或者点一个方向'), tries: aimTries,
  run(S) { const { f } = S, c = S.p[0], R = wideBand(S.me, c, 1); S.beat('opwave', { P: [S.me, c], R, w: 3, ms: 1100, land: .42, c: AMB, z: 1.2, big: 1 }); f.walls = (f.walls || []).filter(w => !R.includes(w.cell)); shock(S, S.on(R), 1.15, 1); },
  tip: () => ['张嘴放出一道电磁波，三格宽，一直照到场边，照到的人烧起来，挡路的墙当场化成了气', '', '']
};
OPS.共振 = {
  x: { k: 'sonic', t: 12, cd: 1, pierce: 1 }, ap: () => 2, reach: () => 2, tries: () => [[]],
  run(S) { const { f } = S, R = nearOf(S.me, 2), I = S.near(S.me, 2), V = I.map(i => f.foes[i].volt || 0); S.beat('opsonic', { P: [S.me], Q: I.map(S.cell), R, ms: 980, land: .42, c: AMB, z: 1.2, big: 1 }); f.walls = (f.walls || []).filter(w => !R.includes(w.cell)); for (const i of I) f.foes[i].hull = null; shock(S, I, i => .75 + .13 * V[I.indexOf(i)], 1); I.forEach((i, k) => { if (V[k] > 2) S.stun(i, '从骨头里被震散了架'); }); },
  tip: () => ['摸准每个人身上的频率吼一声，两格之内的人都会挨到，护盾和墙一起震碎', '', '身上电荷越多，伤害越高。带着三层以上的人会少出一招']
};
const dashWalk = (S, t) => { const W = new Set(wallCells(S.f)), v = []; let at = S.me; for (let g = 0; at !== t && g < 5; g++) { const b = adjacentTiles(at).filter(j => j !== S.me && !W.has(j) && !v.includes(j) && cellGap(j, t) < cellGap(at, t)).sort((x, y) => manhattan6(x, t) - manhattan6(y, t))[0]; if (b === undefined) return null; v.push(b); at = b; } return at === t ? v : null; };
OPS.雷速 = {
  x: { k: 'blink', t: 10, cd: 0 }, ap: () => 1, again: 1, pick: S => S.p.length ? null : { t: 'path', from: S.me, n: 6, L: battleTiles.filter(c => c !== S.me && !wallCells(S.f).includes(c)), say: '拉一条线，能从人身上穿过去，停在空格上' }, bad: S => S.busy(S.p[0][S.p[0].length - 1]) ? '停下的那一格得是空的' : '',
  tries(S) { const out = []; for (const i of S.up) { const v = dashWalk(S, S.cell(i)); if (!v) continue; for (const c of adjacentTiles(S.cell(i)).filter(c => !S.busy(c) && !v.includes(c)).sort((a, b) => cellGap(b, S.me) - cellGap(a, S.me)).slice(0, 2)) out.push([[...v, c]]); } return out; },
  run(S) { const V = S.p[0]; S.beat('opdash', { P: [S.me, ...V], Q: S.on(V).map(S.cell), R: V, ms: 480 + V.length * 40, land: .5, c: AMB }); const I = S.on(V); S.go(V[V.length - 1]); shock(S, I, .6, 1); if (!I.length) S.say('你化成一道雷换了个地方站'); },
  tip: () => ['把自己变成一道雷，照着你画的路冲过去，最多六格，路上穿过的人都会挨到', '', '']
};
OPS.万雷 = {
  x: { k: 'rain', t: 14, cd: 3, pierce: 1 }, ap: () => 4, pick: S => S.p.length ? null : { t: 'cells', n: 6, rep: 1, end: 0, L: battleTiles.filter(c => !wallCells(S.f).includes(c)), say: '点六下，每一下落一道雷，同一格能点好几次' },
  tries(S) { const C = S.up.map(S.cell); return [...C.map(c => [Array(6).fill(c)]), ...(C.length > 1 ? [[Array.from({ length: 6 }, (_, k) => C[k % C.length])]] : [])]; },
  run(S) { const T = S.p[0], n = {}; for (const c of T) n[c] = (n[c] || 0) + 1; const C = Object.keys(n).map(Number), R = [...new Set(C.flatMap(c => nearOf(c, 1)))], I = S.on(R), m = i => C.reduce((a, c) => a + (c === S.cell(i) ? .4 : cellGap(c, S.cell(i)) < 2 ? .14 : 0) * n[c], 0); S.beat('opsky', { P: C, R, n: 6, all: 1, ms: 1500, land: .44, c: AMB, z: 1.5, big: 1 }); const H = I.filter(i => { S.hit(i, m(i) * beastPow(S)); return !S.sums[i].stop; }); for (const k of [...new Set(H.map(i => n[S.cell(i)] || 1))].sort()) charge(S, H.filter(i => (n[S.cell(i)] || 1) === k), k); },
  tip: () => ['仰头吼一声，满天的雷跟着砸下来。一共六道，落在哪里由你点，六道全砸在一个人头上也行', '', '紧挨着落点的人也会被电到']
};
// 一轮结束：雷在你和棍子之间走一趟，攒满的电荷也在这时候引爆
OPBELL.amber = (K, f, rec) => {
  const t = staffOf(f), full = () => foesUp(f).filter(i => f.foes[i].volt >= VOLT), hit = t && foesUp(f).some(i => boltRun(f.cell, t.c, K.lines.amber[0] > 2).includes(f.foes[i].cell)); if (!f.burn && hit) opTick(K, f, rec, 'amber', { op: '插棍', n: '棍子引雷', d: '雷在你和插着的棍子之间又走了一趟', t: 9 }, S => { for (let k = 0; k < (S.lv(0) > 1 ? 2 : 1) && S.up.some(i => !S.dead(i)); k++) current(S, .5); });
  if (!f.burn && full().length) opTick(K, f, rec, 'amber', { op: '落雷', n: '落雷', d: '攒满的电荷自己把雷引了下来', t: 10 }, S => skyBolt(S, full()));
};
OPSLIP.amber = (K, f, i, o, v, hits, x, pop) => { if (K.lines.amber[2] < 3 || !beastOn(f) || f.op?.knit || v < f.hp) return false; f.op = { ...f.op, knit: 1 }; f.hp = Math.round(f.hpM * .3); hits.push({ me: 1, v: 0, stop: 1, miss: '雷接住了' }); x.push('你的身体被打散了，散开的雷又一根根接了回去，你重新站了起来'); pop.push(['e-me', '重新站起来']); return true; };
OPWORTH.amber = (K, f) => .02 * sum(foesUp(f).map(i => f.foes[i].volt || 0)) + (f.amber ? .3 + .2 * Math.min(3, f.beast || 1) + .04 * Math.max(0, (f.beast || 1) - 3) : 0);

/* ---------- 邪去侮之梯 ---------- */
LINES.ladder = [
  ['光柱', ['光柱在场上多留一轮。', '光柱变成两列宽，原来是一列。', '光柱每一轮结束时照到人的那一下伤害增加60%。']],
  ['抹消', ['抹掉一招的时候，把他的咒力也抹掉15%。', '一场能抹掉三招，原来是两招。', '被你抹掉过术式的人，往后受到光的伤害都增加30%。']],
  ['羽翼', ['展翅落地的时候，脚下洒开一圈光。', '站在自己洒的光里，每一轮结束回5%的血。', '每一轮头一次展翅不花行动点。']]
];
// 受肉的人：身体是别人的，光照上去格外疼。在他们自己的年代里身体还是原装的，不算
const HOLY = '#FFE9A0', RISEN = new Set(['sukuna', 'kashimo', 'yorozu', 'uro', 'ryu', 'uraume', 'dhruv', 'eso', 'kechizu', 'choso']), risen = (S, i) => { const id = S.f.foes[i].id; return !here(S.K.c).old && RISEN.has(FOE[id]?.who || id); };
const wipeTop = S => S.lv(1) > 1 ? 3 : 2, holy = (S, i, m) => S.hit(i, m * (risen(S, i) ? 1.5 : 1) * (S.n('wing') === S.f.r ? 1.2 : 1) * (S.lv(1) > 2 && S.f.foes[i].wiped ? 1.3 : 1)), beamCols = (x, w) => battleTiles.filter(c => c % 6 >= x && c % 6 < x + w), beamOf = f => (f.things || []).find(t => t.k === 'jacob');
// 光照着谁，谁身上的好状态、护盾、开着的领域都没了，到下一轮结束之前放不出术式
function blaze(S, i, m) { const { f } = S, u = f.foes[i]; holy(S, i, m); if (S.dead(i)) return; for (const id of Object.keys(u.bf || {})) if (AIL[id].good) delete u.bf[id]; u.hull = null; if (u.dom) { u.dom = 0; f.ward = 0; S.say(`${u.nm}的领域被光照散了`); } if (S.K.foes[i].zero) return; u.burn = Math.max(u.burn, 2); u.lit = f.r + 1; S.say(`${u.nm}的术式被光抹住了，到下一轮结束都放不出来`); S.mark('e-f' + i, '术式抹住'); }
THING.jacob = { n: '光柱', r: 3, c: HOLY, say: '站在里面的人放不出术式。每一轮结束，光柱照你定的方向挪一列，照到的人再挨一下', show: (t, v) => Math.max(1, t.due - v.r + 1), worth: (f, t) => .05 + .16 * foesUp(f).filter(i => beamCols(beamNext(t), t.w).includes(f.foes[i].cell)).length };
const beamNext = t => Math.max(0, Math.min(6 - t.w, t.x + t.d));
OPS.洒下的光 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: () => 2, pick: S => S.p.length ? null : { t: 'cell', L: nearOf(S.me, 5).filter(c => !wallCells(S.f).includes(c)), say: '点一格，光洒在它和周围一圈' },
  tries(S) { const q = OPS.洒下的光.pick(S).L, C = S.up.map(S.cell); return q.map(c => [c, C.filter(j => cellGap(c, j) < 2).length * 3 + (cellGap(c, S.me) < 2 ? 1 : 0) + (C.includes(c) ? .5 : 0)]).filter(r => r[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 7).map(r => [r[0]]); },
  run(S) { const c = S.p[0], R = nearOf(c, 1); S.beat('lightfall', { gap: c, R, ms: 1250, land: .46, c: HOLY, z: 1.1 }); for (const i of S.on(R)) holy(S, i, 1); S.turf('light', R, .3, 3); if (R.includes(S.me)) S.heal(.06, '光也照在你身上，'); },
  tip: () => ['光洒在九格里，照到的人都会挨打。光会在地上留三轮，站在里面的对手术式伤害减少35%', '', '你自己也站在里面的话，血回6%']
};
// 眼下对着的这个人有哪几招术式还没被抹掉。领域算一招
const wipeAt = S => { const L = S.near(S.me, 5).filter(S.seen); return L.includes(S.f.at) ? S.f.at : L[0] ?? -1; }, wipeList = S => { const i = wipeAt(S); if (i < 0 || S.n('wiped') >= wipeTop(S)) return []; const u = S.f.foes[i], seen = new Set(); return S.K.foes[i].his.filter(o => (o.tech || o.dom) && o.way !== 'body' && !(u.cd[o.id] > 50) && !seen.has(o.n) && seen.add(o.n)).sort((a, b) => (b.dom ? 99 : b.base || 0) - (a.dom ? 99 : a.base || 0)).slice(0, 5); };
OPS.抹消术式 = {
  x: { k: 'art', t: 12, cd: 0, once: 0, seal: 0, pierce: 1 }, ap: () => 2, reach: () => 5, opts: S => [...wipeList(S).map((o, k) => ({ id: 'abcde'[k], n: o.n, d: '这一场他再也放不出来' })), { id: 'z', n: '抹掉好状态', d: '不抹招，伤害高一些' }], tries: () => [[]], hear: S => { const i = wipeAt(S); return i < 0 ? '' : S.n('wiped') >= wipeTop(S) ? `这一场已经抹掉${two(S.n('wiped'))}招，不能再多了` : !wipeList(S).length ? `${S.f.foes[i].nm}身上没有能抹掉的术式` : `抹掉${S.f.foes[i].nm}的哪一招？这一场还能抹${two(wipeTop(S) - S.n('wiped'))}招`; },
  run(S) {
    const { f } = S, i = wipeAt(S); if (i < 0) return; const u = f.foes[i], o = wipeList(S)['abcde'.indexOf(S.opt)]; S.beat('erase', { to: i, P: [S.me], R: [S.cell(i)], ms: 1300, land: .5, c: HOLY }); holy(S, i, o ? .6 : 1.1); for (const id of Object.keys(u.bf || {})) if (AIL[id].good) delete u.bf[id]; u.hull = null; if (!o || S.dead(i)) return;
    u.cd = { ...u.cd, ...Object.fromEntries(S.K.foes[i].his.filter(q => q.n === o.n).map(q => [q.id, 99])) }; u.wiped = (u.wiped || 0) + 1; S.add('wiped', 1); if (o.dom && u.dom) { u.dom = 0; f.ward = 0; scorch(u, 2); } if (S.lv(1)) u.ce = Math.max(0, u.ce - Math.round(u.ceM * .15)); S.name = `抹消${o.n}`; S.say(`${u.nm}的${o.n}被抹掉了，这一场再也放不出来`); S.mark('e-f' + i, '抹掉一招');
  },
  tip: S => ['伸手一指，从他会的术式里挑一招抹掉，这一场他再也放不出来。领域也能抹', '', `一场最多抹掉${two(wipeTop(S))}招，已经抹掉${two(S.n('wiped')) || '零'}招`]
};
OPS.邪去侮之梯 = {
  x: { k: 'art', t: 14, cd: 3, pierce: 1 }, ap: () => 4, opts: () => [{ id: 'l', n: '往左移' }, { id: 'r', n: '往右移' }, { id: 's', n: '停着不动' }], pick: S => S.p.length ? null : { t: 'cell', L: battleTiles, say: '点一列，光从天上照下来' },
  tries(S) { const w = S.lv(0) > 1 ? 2 : 1; return [...new Set(S.up.flatMap(i => Array.from({ length: w }, (_, k) => S.cell(i) % 6 - k)))].filter(x => x >= 0 && x <= 6 - w).map(x => [x]); },
  run(S) {
    const { f } = S, w = S.lv(0) > 1 ? 2 : 1, x = Math.min(6 - w, S.p[0] % 6), R = beamCols(x, w), d = { l: -1, r: 1, s: 0 }[S.opt]; S.drop(t => t.k === 'jacob'); S.beat('opshaft', { P: [S.me], R, w, ms: 1700, land: .46, c: HOLY, z: 1.4, big: 1 });
    const was = (f.walls || []).length + (f.turf || []).length; f.walls = (f.walls || []).filter(q => !R.includes(q.cell)); f.turf = (f.turf || []).filter(t => t.by === 'me' || !R.includes(t.cell)); f.meteors = (f.meteors || []).filter(m => m.by !== 'foe'); if (was > f.walls.length + f.turf.length) S.say('这一列上的墙和他铺在地上的东西都没了');
    for (const i of S.on(R)) blaze(S, i, 1); S.put('jacob', R[0], { x, w, d, due: f.r + 2 + (S.lv(0) ? 1 : 0) }); S.say(d ? `光柱留在场上，每一轮往${d < 0 ? '左' : '右'}挪一列` : '光柱留在原地');
  },
  tip: S => [`让光柱从天上落下来，照住${S.lv(0) > 1 ? '两列' : '一列'}。照到的人放不出术式，墙、护盾、好状态和开着的领域全都散掉。光柱留${S.lv(0) ? '四' : '三'}轮，每一轮还会挪一列`, '', '受肉的人受到的伤害增加50%']
};
OPS.展翅 = {
  x: { k: 'rise', t: 8, cd: 0 }, ap: S => S.lv(2) > 2 && !opTimes(S.f, '展翅') ? 0 : 1, again: 1, hush: 1, pick: S => S.p.length ? null : { t: 'cell', L: battleTiles.filter(c => !S.busy(c)), say: '点一格空地，飞过去' }, tries: S => { const c = battleTiles.find(c => !S.busy(c)); return c === undefined ? [] : [[c]]; },
  run(S) { const c = S.p[0], from = S.me; S.beat('opwing', { P: [from, c], ms: 760, land: .72, c: HOLY }); S.go(c); S.set('wing', S.f.r); S.say('你落在了新的地方，这一轮你的光伤害都增加20%'); if (S.lv(2)) S.turf('light', nearOf(c, 1), .3, 3); },
  tip: () => ['展开翅膀，飞到场上任何一格空地，墙和地上的东西都拦不住你。飞过以后，这一轮你的光伤害都增加20%', '', '']
};
OPBELL.ladder = (K, f, rec) => {
  const t = beamOf(f); if (t) opTick(K, f, rec, 'ladder', { op: '邪去侮之梯', n: '光柱', d: t.d ? '光柱往旁边挪了一列' : '光柱还照着原来的地方', t: 12 }, S => { const x = beamNext(t), R = beamCols(x, t.w); S.beat('opshaft', { P: [R[0]], R, w: t.w, o: 'tick', ms: 760, land: .46, c: HOLY }); S.swap(t, { x, c: R[0] }); for (const i of S.on(R)) blaze(S, i, S.lv(0) > 2 ? .56 : .35); });
  if (K.lines.ladder[2] > 1 && f.hp > 0 && f.hp < f.hpM) { const q = turfAt(f, f.cell); if (q?.k === 'light' && q.by === 'me') f.hp = Math.min(f.hpM, f.hp + Math.round(f.hpM * .05)); }
};
OPWORTH.ladder = (K, f) => .1 * (f.op?.wiped || 0);

/* ---------- 换脑 ---------- */
LINES.brain = [
  ['换用', ['同一轮里每多用一种术式，伤害就增加20%，原来是12%。', '一轮里用到第三种术式的时候，回1点行动点。', '从前那具身体的招少花1点行动点。']],
  ['看穿', ['千年的眼力让他的下一招伤害减少60%，原来是40%。', '每看穿一层，他受到的术式伤害增加15%，原来是10%。', '开打的时候，每个对手都已经被你看穿了一层。']],
  ['换身', ['对手的血不到35%就能换脑，原来是25%。', '在场上换进新身体以后，血回40%，行动点回2点。', '从前那几具身体的招，每一场都能再用一遍。']]
];
const BRN = '#D88CFF', bareOf = u => u.bare || 0, handsOf = f => f.op?.hands?.r === f.r ? f.op.hands.L : [];
// 从前那几具身体会的招。k 是比这张牌本来的分量重多少
const PAST = { 穿血: ['blood', .95], 霜凪: ['ice', .8], 解: ['shrine', .62], 追踪弹: ['blast', .9], 拍手: ['boogie', 1], 重压: ['gravity', 1], 飞出去: ['speech', 1] };
OPSTART.brain = (c, f, L) => { const P = Object.keys(PAST).filter(n => !hasArt(c, PAST[n][0])).map((n, i) => [hash([c.st.seed, c.st.wins, c.st.loss, n, i].join('|')), n]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]); f.op = { ...f.op, past: P, spent: {} }; if (L[1] > 2) for (const u of f.foes) u.bare = Math.max(1, bareOf(u)); };
// 这两招原来的写法要先挑别的，这里单写一份简单的
const PAST_OWN = {
  重压: { ap: () => 2, pick: S => S.p.length ? null : { t: 'cell', L: nearOf(S.me, 4).filter(c => c !== S.me), say: '点一格，重力压在它和周围一圈' }, tries: S => S.near(S.me, 4).map(i => [S.cell(i)]), run(S) { const c = S.p[0], R = nearOf(c, 1); S.beat('press', { gap: c, R, ms: 1200, land: .42, c: '#B07BFF', z: 1.1 }); for (const i of S.on(R)) { S.hit(i, S.cell(i) === c ? 1 : .8); if (!S.dead(i)) S.pin(i); } } },
  飞出去: { ap: () => 2, reach: () => 4, pick: S => S.p.length ? null : foePick(S, 4, '点一个人，把他喝飞'), tries: S => foeTries(S, 4), run(S) { const i = S.who(S.p[0]); S.beat('opvoice', { P: [S.me], R: [S.p[0]], o: { t: '飞出去', w: 'a' }, ms: 860, land: .5, c: '#FF6FA5' }); S.hit(i, .7); if (S.dead(i)) return; const from = S.cell(i), r = S.push(i, dirTo(S.me, from), 3); S.beat('opslam', { P: [from, r.to], Q: r.met >= 0 ? [S.cell(r.met)] : [], d: r.d, edge: r.edge, ms: 480, land: .55, c: '#FF6FA5' }); S.crash(i, r, .6); } }
};
const pastName = S => (S.f.op?.past || [])['abc'.indexOf(S.opt)], pastLeft = (S, n) => (S.f.op?.spent?.[n] || 0) < (S.lv(2) > 2 ? 2 : 1), pastOf = S => { const n = pastName(S); return n ? PAST_OWN[n] || OPS[n] : null; };
// 借着这张牌去放那一招：那家的路你没有练过，分量照这张牌算
const asPast = S => { const k = PAST[pastName(S)]?.[1] || 1; return Object.create(S, { lv: { value: () => 0 }, opt: { value: '' }, hit: { value: (i, m = 1, q) => S.hit(i, m * k, q) } }); };
OPS.前一具身体的术式 = {
  x: { k: 'art', t: 11, cd: 0, once: 0 }, ap: S => { const O = pastOf(S); return Math.max(1, (O ? O.ap(asPast(S)) : 2) - (S.lv(0) > 2 ? 1 : 0)); }, opts: S => (S.f.op?.past || []).map((n, i) => ({ id: 'abc'[i], n, d: artById(PAST[n][0]).n, off: pastLeft(S, n) ? '' : '用过了' })),
  pick: S => pastOf(S)?.pick?.(asPast(S)) || null, bad: S => pastOf(S)?.bad?.(asPast(S)) || '', tries: S => pastOf(S)?.tries(asPast(S)) || [[]], why: S => { const O = pastOf(S); return S.opt && O ? O.why?.(asPast(S)) || farWhy(S, O.reach?.(asPast(S))) : (S.f.op?.past || []).some(n => pastLeft(S, n)) ? '' : '从前的几招都用过了'; },
  run(S) { const n = pastName(S), T = asPast(S); S.f.op = { ...S.f.op, spent: { ...S.f.op.spent, [n]: (S.f.op.spent?.[n] || 0) + 1 } }; S.name = n; S.tell = `想起了从前那具身体会的${artById(PAST[n][0]).n}，抬手就放了出来`; pastOf(S).run(T); },
  tip: S => ['你换过很多具身体，每一场都会想起其中三具会的招，挑一招放出来。用过的这一场就不能再用', '', `想起来的是${listOf(S.f.op?.past || [])}`]
};
OPS.千年的眼力 = {
  x: { k: 'art', t: 8, cd: 0, rise: 0 }, ap: () => 1, again: 1, pick: S => S.p.length ? null : foePick(S, 9, '点一个人，把他看穿'), tries: S => S.up.filter(i => S.seen(i) && bareOf(S.f.foes[i]) < 3).map(i => [S.cell(i)]),
  run(S) { const i = S.who(S.p[0]), u = S.f.foes[i]; S.beat('insight', { to: i, R: [S.p[0]], ms: 1050, land: .6, c: BRN }); u.bare = Math.min(3, bareOf(u) + 1); S.sums[i] ||= { i, v: 0 }; S.weak(i, S.lv(1) ? .4 : .6, '被你看穿了，'); S.say(`你把${u.nm}看穿了${two(u.bare)}层，他受到的术式伤害增加${u.bare * (S.lv(1) > 1 ? 15 : 10)}%`); },
  tip: S => ['活了一千年，什么样的术式都见过。看穿一个人以后，他的下一招伤害会减少，往后受到的术式伤害也会增加，最多看穿三层', '', S.up.filter(i => bareOf(S.f.foes[i])).map(i => `${S.f.foes[i].nm}被你看穿了${two(bareOf(S.f.foes[i]))}层`).join('，')]
};
const bodyBar = S => S.lv(2) ? .35 : .25, bodyNear = S => S.near(S.me, 1).filter(i => wearOk(S.K.c, S.f.foes[i].id)), bodyPick = S => bodyNear(S).filter(i => S.f.foes[i].hp <= S.f.foes[i].hpM * bodyBar(S));
OPS.换脑 = {
  x: { k: 'art', t: 13, cd: 0, pierce: 1 }, ap: () => 2, reach: () => 1, why: S => !S.near(S.me, 1).length ? '' : !bodyNear(S).length ? '换不进他的身体' : bodyPick(S).length ? '' : `要等他的血不到${Math.round(bodyBar(S) * 100)}%`, pick: S => S.p.length ? null : { t: 'cell', L: bodyPick(S).map(S.cell), say: '点一个人，换进他的身体' }, tries: S => bodyPick(S).map(i => [S.cell(i)]),
  run(S) { const i = S.who(S.p[0]), u = S.f.foes[i]; S.beat('opbrain', { P: [S.me, S.p[0]], to: i, R: [S.p[0]], ms: 1500, land: .6, c: BRN, z: 1.3, big: 1 }); S.hit(i, 1, { flat: u.hp, pierce: 1 }); S.f.op = { ...S.f.op, wear: u.id }; S.say(`你换进了${u.nm}的身体，打完以后他的术式就归你`); if (S.lv(2) > 1) { S.heal(.4, '这具身体还很结实，'); S.ap(2); } },
  tip: S => [`对手的血不到${Math.round(bodyBar(S) * 100)}%的时候，贴上去把自己的脑子换进他的身体，他当场就倒下。打赢以后，他的术式归你`, '', '咒灵和没有术式的人换不进去']
};
// 同一轮里换着术式用，越换越重；看穿过的人挨你的术式更疼
const OPHIT = {}; OPHIT.brain = (K, f, o, u) => o.ar ? (1 + (K.lines.brain[0] ? .2 : .12) * handsOf(f).filter(a => a !== o.ar).length) * (1 + (K.lines.brain[1] > 1 ? .15 : .1) * bareOf(u)) : 1;
const opHit = (K, f, o, u) => { let m = 1; for (const a in OPHIT) if (K.lines?.[a]) m *= OPHIT[a](K, f, o, u); return m; };
// 出手以后记一笔这一轮用过哪几种术式
function opHands(K, f, o, x) { if (!K.lines?.brain || !o.ar) return; const L = handsOf(f); if (L.includes(o.ar)) return; f.op = { ...f.op, hands: { r: f.r, L: [...L, o.ar] } }; if (L.length === 2 && K.lines.brain[0] > 1) { f.ap = Math.min(9, apLeft(f) + 1); x.push('一轮里用到了第三种术式，回了1点行动点'); } }
OPWORTH.brain = (K, f) => .05 * sum(foesUp(f).map(i => bareOf(f.foes[i]))) + (f.op?.wear ? .3 : 0);

/* ---------- 说明和小牌子 ---------- */
Object.assign(PLAY3, {
  amber: '把如意棍插在棋盘上，雷就在你和棍子之间来回走，走位的时候把对手夹在中间。打中人会留下电荷，攒满五层，雷自己就劈下来。', ladder: '挑一列，让光从天上照下来，站在光里的人放不出术式，光每一轮还会挪一列。他最厉害的那一招，你能点名抹掉。',
  brain: '身上一开始就有三种以上的术式，同一轮里换着用，伤害会越打越高。打赢了有术式的人，可以换进他的身体，把他的术式拿过来。'
});
Object.assign(OPCHIP, {
  amber: f => [[staffOf(f) ? '棍子插在场上' : '棍子在手里', AMB], f.amber > 0 && [f.burn ? '术式熔断，雷先退掉了' : `幻兽${two(f.beast || 1)}重，伤害增加${15 * (f.beast || 1)}%，闪开${Math.min(50, 10 * (f.beast || 1))}%`, '#FFD35C']],
  ladder: (f, L) => [[`还能抹掉${two((L[1] > 1 ? 3 : 2) - (f.op?.wiped || 0)) || '零'}招`, HOLY], beamOf(f) && [`光柱还留${two(Math.max(1, beamOf(f).due - f.r + 1))}轮`, '#FFF6D8'], f.op?.wing === f.r && ['这一轮光的伤害增加20%', '#FFF6D8']],
  brain: (f, L) => [[handsOf(f).length ? `这一轮用了${two(handsOf(f).length)}种术式，再换一种伤害增加${(L[0] ? 20 : 12) * handsOf(f).length}%` : '这一轮还没有用过术式', BRN]]
});
