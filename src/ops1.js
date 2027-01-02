/* ---------- 无下限咒术、御厨子、赤血操术 ---------- */
// 每一家都是一样的写法：先写三条路，再写地上会留下什么，然后一张牌一份 OPS
// 直着打出去的招碰到墙就停，rayIn 给的是真能打到的那几格
const rayIn = (f, a, d, n) => { const L = [], W = new Set(wallCells(f)); for (const c of rayOf(a, d, n)) { if (W.has(c) || lineAt(f, c)) break; L.push(c); } return L; };
const dirsFrom = a => [0, 1, 2, 3, 4, 5, 6, 7].filter(d => stepTo(a, d) >= 0), freeNear = (S, r) => nearOf(S.me, r).filter(c => !S.busy(c));
// 朝着哪一格放：往那一格连一条线，一直延到 n 格远，碰到墙就停。点人就是冲着他放
const aimRay = (f, a, c, n) => { const L = [], W = new Set(wallCells(f)), g = cellGap(a, c), x = a % 6, y = Math.floor(a / 6), dx = c % 6 - x, dy = Math.floor(c / 6) - y; for (let i = 1; g && i <= n; i++) { const j = xyCell(x + Math.round(i * dx / g), y + Math.round(i * dy / g)); if (j < 0 || W.has(j) || lineAt(f, j)) break; L.push(j); } return L; };
const aimPick = (S, n, say, q) => ({ t: 'cell', aim: n, from: S.me, L: battleTiles.filter(c => c !== S.me), say, ...q }), aimTries = S => { const L = [...S.up.map(S.cell), ...(S.f.things || []).filter(t => t.k === 'blue').map(t => t.c)], M = S.up.flatMap(i => adjacentTiles(S.cell(i))); return [...new Set([...L, ...M])].filter(c => c !== S.me).slice(0, 12).map(c => [c]); };
// 往八个方向各试一次，先试有人的方向
const dirTries = S => { const g = S.up.map(i => dirTo(S.me, S.cell(i))); return [...new Set([...g, ...dirsFrom(S.me)])].filter(d => d >= 0 && stepTo(S.me, d) >= 0).map(d => [d]); };
const footTries = (S, q) => { const L = new Set(q.L), out = []; for (const i of S.up) for (const c of [S.cell(i), ...adjacentTiles(S.cell(i))]) if (L.has(c)) out.push([c]); return out.length ? out.slice(0, 14) : q.L.slice(0, 4).map(c => [c]); };

/* ---------- 无下限咒术 ---------- */
LINES.infinity = [
  ['引力', ['苍多留两轮，每一轮把人多拖一格。', '场上能同时留两颗苍，被拖到苍旁边的人，每一轮受到的伤害翻倍。', '茈炸开以前，先把四格之内的人全吸到中间。']],
  ['斥力', ['赫把人多弹两格，撞上东西伤害增加50%。', '被弹出去的人撞上别人，别人接着往后飞，一路撞下去。', '赫打倒一个人，当场回3点行动点。']],
  ['不可侵', ['撑着不可侵的时候，对手每打空一招就攒一层，最多三层。每一层让下一发茈的伤害增加25%。', '攒着的每一层，让手上合出来的茈少花1点行动点。', '不可侵不再扣咒力。']]
];
THING.blue = { n: '苍', r: 2, c: '#4C7DFF', say: '每一轮把两格之内的人往它那边拖，挨着它的人一直掉血。赫打进去就合成茈', worth: (f, t) => .05 + .05 * f.foes.filter(u => u.hp > 0 && !u.off && cellGap(u.cell, t.c) <= 2).length };
// 苍拖人：离得近的先动，站在苍上的人最疼
function aoPull(S, c, m) { for (const i of S.near(c, 2)) S.draw(i, c, S.lv(0) ? 2 : 1); for (const i of S.near(c, 1)) S.hit(i, S.cell(i) === c ? m * 1.4 : m); }
OPS.苍 = {
  x: { k: 'art', t: 10, cd: 0 }, ap: S => S.things('blue').length ? 1 : 2,
  pick: S => S.p.length ? null : { t: 'cell', L: nearOf(S.me, 4).filter(c => c !== S.me && !rockAt(S.f, c) && !wallCells(S.f).includes(c)), say: '点一格放苍' },
  tries: S => footTries(S, OPS.苍.pick(S)),
  run(S) {
    const c = S.p[0], L = S.things('blue'), keep = S.lv(0) > 1 ? 2 : 1; while (L.length >= keep) { const t = L.shift(); S.drop(t); }
    S.beat('opao', { P: [c], Q: S.near(c, 2).map(S.cell), ms: 820, land: .6, c: '#4C7DFF' }); S.put('blue', c, { due: S.f.r + (S.lv(0) ? 3 : 1), v: S.o.base }); aoPull(S, c, .85);
  },
  tip: S => [`把苍放在四格之内的一格上，两格之内的人被拖过去${S.lv(0) ? '两格' : '一格'}，挨着它的人掉血。它会留在那儿，${S.lv(0) ? '四' : '两'}轮里每一轮都再拖一次`, '', `场上已经有苍的时候再放只花1点。赫打进苍里就合成茈`]
};
OPS.赫 = {
  x: { k: 'art', t: 11, cd: 0 }, ap: () => 3, pick: S => S.p.length ? null : aimPick(S, 5, '点人或者点一个方向'), tries: aimTries,
  run(S) {
    const { f } = S, ray = aimRay(f, S.me, S.p[0], 5), blue = c => S.thing('blue', c), at = ray.findIndex(c => blue(c) || S.who(c) >= 0), c = ray[at], far = at < 0 ? ray[ray.length - 1] ?? S.me : c;
    if (at >= 0 && blue(c)) { S.beat('opaka', { P: [S.me, c], ms: 460, land: .9, c: '#FF3B4E' }); return ziBurst(S, c); }
    const d = dirTo(S.me, far); S.beat('opaka', { P: [S.me, far], Q: at < 0 ? [] : [c], ms: 760, land: .55, c: '#FF3B4E', z: 1 }); if (at < 0) return S.say('赫从空地上穿了过去'); let i = S.who(c), n = S.lv(1) ? 5 : 3, k = 0; const m = S.lv(1) ? .75 : .5; S.hit(i, 1);
    for (; i >= 0 && n > 0 && k < 6; k++) {
      const from = S.cell(i), r = S.push(i, d, n), way = []; for (let q = from, g = 0; q !== r.to && g < 9; g++) { q = stepTo(q, d); way.push(q); }
      const hit = way.find(blue); if (r.n || r.met >= 0 || r.edge) S.beat('opslam', { P: [from, r.to], Q: r.met >= 0 ? [S.cell(r.met)] : [], d, edge: r.edge, ms: 520, land: .55, c: '#FF8A7A', z: 1 });
      if (r.n) S.say(`${f.foes[i].nm}被弹出去${two(r.n)}格`); S.crash(i, r, m); if (hit !== undefined) return ziBurst(S, hit); if (r.met < 0 || S.lv(1) < 2) break; n = Math.max(1, r.left); i = r.met;
    }
    if (S.lv(1) > 2 && S.killed()) S.ap(3, '赫打倒了人，');
  },
  tip: S => [`头一个挨到的人往后弹${S.lv(1) ? '五' : '三'}格，撞到人或者撞到边上再掉一次血`, '', '选的方向上有苍的话，打进去就合成茈，从苍那一格炸开，五格见方的人都挨打']
};
// 茈从一格炸开。自己站在里面也会挨到，撑着不可侵就没事
function ziBurst(S, c) {
  const { f } = S, far = nearOf(c, 2), calm = S.n('calm'); S.name = '虚式·茈'; S.tell = '把赫打进了苍里，虚式·茈从那一格炸开'; S.tier = 14;
  if (S.lv(0) > 2) { S.beat('opsuck', { P: [c], Q: S.near(c, 4).map(S.cell), ms: 420, land: .9, c: '#B36BFF' }); for (const i of S.near(c, 4)) S.draw(i, c, 3); }
  S.beat('opzi', { P: [c], R: far, ms: 1250, land: .42, c: '#B36BFF', z: 2, big: 1 }); S.drop(t => t.k === 'blue' && t.c === c); for (const i of S.on(far).concat(S.near(c, 2)).filter((v, k, L) => L.indexOf(v) === k)) S.hit(i, 2.3 * (1 + .25 * calm)); if (calm) S.set('calm', 0);
  if (far.includes(S.me) && !wallUp(f)) { const d = Math.min(f.hp - 1, Math.round(f.hpM * .07)); if (d > 0) { hurtMe(f, d); S.say(`你也站在里面，掉了${d}血`); } } if (S.lv(1) > 2 && S.killed()) S.ap(3, '赫打倒了人，');
}
OPS['虚式·茈'] = {
  x: { k: 'art', t: 14, cd: 0 }, ap: S => Math.max(3, 6 - (S.lv(2) > 1 ? S.n('calm') : 0)), pick: S => S.p.length ? null : aimPick(S, 9, '点人或者点一个方向，三格宽一直打到场边'), tries: aimTries,
  run(S) { const R = bandCells(S.me, S.p[0], true), calm = S.n('calm'); S.beat('opzi2', { P: [S.me, S.p[0]], R, ms: 1500, land: .5, c: '#B36BFF', z: 2, big: 1 }); S.f.walls = (S.f.walls || []).filter(w => !R.includes(w.cell)); for (const i of S.on(R)) S.hit(i, 1 + .25 * calm); if (calm) S.set('calm', 0); if (!S.on(R).length && !Object.keys(S.sums).length) S.say('茈从空地上抹了过去'); },
  tip: S => ['苍和赫在手上直接撞到一起，面前三格宽的一条全部抹掉，墙也留不住', '', S.lv(2) ? `攒了${two(S.n('calm')) || '零'}层，每一层伤害增加25%${S.lv(2) > 1 ? '，少花1点行动点' : ''}` : '要花一整轮的行动点。先放苍再放赫也能合成茈，还便宜1点']
};
OPBELL.infinity = (K, f, rec) => { for (const t of (f.things || []).filter(t => t.k === 'blue')) if (foesUp(f).some(i => cellGap(f.foes[i].cell, t.c) <= 2)) opTick(K, f, rec, 'infinity', { op: '苍', n: '苍', d: '你的苍还留在那儿，又把人往它那边拖了一把', base: t.v, t: 10 }, S => { S.beat('opao', { P: [t.c], Q: S.near(t.c, 2).map(S.cell), ms: 640, land: .6, c: '#4C7DFF' }); aoPull(S, t.c, S.lv(0) > 1 ? .8 : .4); }); };
OPSTRUCK.infinity = (K, f, i, o, v, x, pop) => { if (v || !f.hold || !K.lines.infinity[2] || o.dom) return; const n = f.op?.calm || 0; if (n > 2) return; f.op = { ...f.op, calm: n + 1 }; x.push(`你攒了${two(n + 1)}层，下一发茈的伤害增加${breakOf(.25 * (n + 1))}`); pop.push(['e-me', `攒${n + 1}层`]); };
OPWORTH.infinity = (K, f) => .05 * (f.op?.calm || 0);

/* ---------- 御厨子 ---------- */
LINES.shrine = [
  ['连划', ['解一道能划五格长。', '同一轮里每多划一道解，后一道的伤害比前一道增加15%。', '一道解划过旧的刀口，刀口当场炸开，挨着那一格的人都挨打。']],
  ['切身', ['捌按在地上的时候，裂开两圈。', '捌切在人身上，再切掉他最大血量的6%。', '用捌打倒人，当场回2点行动点。']],
  ['灶', ['刀口多留两轮，开每多烧一格伤害就增加10%。', '开烧过的地方火再留三轮。', '开少花2点行动点，烧过以后刀口还在。']]
];
THING.cut = { n: '刀口', r: 3, c: '#FF3B30', say: '站在上面再挨一道解，伤害会增加，开的火顺着连在一起的刀口烧', worth: (f, t) => .012 * t.n };
const cutAt = (S, c) => S.thing('cut', c)?.n || 0, cutOn = (S, L) => { const due = S.f.r + (S.lv(2) ? 4 : 2), W = new Set(wallCells(S.f)); for (const c of L) { if (W.has(c)) continue; const t = S.thing('cut', c); t ? S.swap(t, { n: Math.min(3, t.n + 1), due }) : S.put('cut', c, { due }); } };
OPS.解 = {
  x: { k: 'cut', t: 9, cd: 0 }, ap: () => 1, again: 1, pick: S => S.p.length ? null : { t: 'line', n: S.lv(0) ? 5 : 3, L: nearOf(S.me, 4).filter(c => !wallCells(S.f).includes(c)), say: `用手指划一道，最多${S.lv(0) ? '五' : '三'}格` },
  tries(S) { const q = OPS.解.pick(S), L = new Set(q.L), out = [], seen = new Set(); for (const i of S.up) for (let d = 0; d < 4; d++) for (let b = 0; b < q.n; b++) { const a = stepTo(S.cell(i), (d + 4) % 8, b); if (a < 0 || !L.has(a)) continue; const v = [a, ...rayOf(a, d, q.n - 1)], k = v.findIndex(c => !L.has(c)), w = k < 0 ? v : v.slice(0, k), id = w.join(); if (w.length > 1 && !seen.has(id)) { seen.add(id); out.push([w]); } } return out.map(p => [p, S.on(p[0]).length * 3 + p[0].filter(c => cutAt(S, c)).length]).sort((a, b) => b[1] - a[1]).slice(0, 12).map(p => p[0]); },
  run(S) {
    const L = S.p[0], n = opTimes(S.f, '解'), m = S.lv(0) > 1 ? 1 + .15 * Math.min(6, n) : 1, old = L.filter(c => cutAt(S, c)); S.beat('opjie', { P: [L[0], L[L.length - 1]], R: L, ms: 560, land: .36, c: '#FF3B30', z: 1 });
    for (const i of S.on(L)) S.hit(i, m * (1 + .3 * cutAt(S, S.cell(i)))); cutOn(S, L); if (n && S.lv(0) > 1) S.say(`这是这一轮的第${CN[n + 1] || n + 1}道，伤害增加了${breakOf(m - 1)}`);
    if (S.lv(0) > 2 && old.length) { const R = [...new Set(old.flatMap(c => nearOf(c, 1)))]; S.beat('opcross', { P: old, R, ms: 520, land: .3, c: '#FF3B30', z: 1 }); for (const i of S.on(R)) S.hit(i, .55 * m); }
  },
  tip: S => ['横着竖着斜着划一道，站在上面的人全挨打，划过的格子留下刀口，再划到那儿每一层刀口伤害增加30%', '', `一轮能划好几道。${opTimes(S.f, '解') ? `这一轮划了${two(opTimes(S.f, '解'))}道` : '刀口连成一片以后再放开'}`]
};
OPS.捌 = {
  x: { k: 'cut', t: 10, cd: 0, pierce: 1 }, ap: () => 2, close: 1, pick: S => S.p.length ? null : { t: 'cell', L: [S.me, ...S.near(S.me, 1).filter(S.seen).map(S.cell)], me: '按地', say: S.near(S.me, 1).length ? '点身边的人切他，点自己就按在地上' : '点自己，把捌按在地上' },
  tries: S => [...S.near(S.me, 1).map(i => [S.cell(i)]), [S.me]],
  run(S) {
    const c = S.p[0], { f } = S; if (c === S.me) { const R = nearOf(c, S.lv(1) ? 2 : 1); S.tell = '一掌按在地上，捌从掌心往四面八方裂了出去'; S.beat('opweb', { P: [c], R, ms: 860, land: .4, c: '#FF3B30', z: 1.3, big: 1 }); for (const i of S.on(R)) S.hit(i, .8); cutOn(S, R.filter(j => j !== c)); }
    else { const i = S.who(c), u = f.foes[i]; S.beat('opba', { P: [S.me, c], to: i, ms: 980, land: .42, c: '#FF3B30', z: 1.4 }); S.hit(i, 1 + Math.min(.6, u.hpM / Math.max(1, K0(S).hpM) * .12)); if (S.lv(1) > 1 && !S.dead(i) && !stuck(f, S.o, u)) S.hit(i, 1, { flat: Math.min(Math.round(u.hpM * .06), Math.round(S.o.base * 1.6)) }); cutOn(S, [c]); }
    if (S.lv(1) > 2 && S.killed()) S.ap(2, '捌打倒了人，');
  },
  tip: S => ['按在人身上，血越厚的人切得越深。按在地上，' + (S.lv(1) ? '两圈之内' : '身边一圈') + '的格子全部裂开，留下刀口', '', '']
};
const K0 = S => S.f;
// 伏魔御厨子开着的时候，领域里的每一格都在挨切，一轮下来全场都是刀口
OPBELL.shrine = (K, f) => { const b = inDen(f, 'shrine') && K.mine.find(o => o.op === '解'); if (b) cutOn(opS(K, f, b), Array.from({ length: 6 * boardRows }, (_, c) => c).filter(c => c !== f.cell)); };
OPS.开 = {
  x: { k: 'fire', t: 14, cd: 1, c: '#FF7A1E' }, ap: S => S.lv(2) > 2 ? 2 : 4, why: S => !opEver(S.f, '解') ? '先放一次解' : !opEver(S.f, '捌') ? '先放一次捌' : !S.things('cut').length ? '地上没有刀口' : '',
  pick: S => S.p.length ? null : { t: 'cell', L: S.things('cut').map(t => t.c), say: '点一格刀口，火从那儿烧起来' },
  tries(S) { const out = [], seen = new Set(), C = new Set(S.things('cut').map(t => t.c)); for (const c of C) { if (seen.has(c)) continue; const L = spreadOf(c, j => C.has(j)); L.forEach(j => seen.add(j)); out.push([S.on(L).length ? S.cell(S.on(L)[0]) : c]); } return out; },
  run(S) {
    const c = S.p[0], C = new Set(S.things('cut').map(t => t.c)), R = spreadOf(c, j => C.has(j)), n = R.length, m = 1 + (S.lv(2) ? .1 : .06) * Math.min(19, n - 1); S.beat('opkai', { P: [S.me, c], R, ms: 1700, land: .42, c: '#FF7A1E', z: 2, big: 1 });
    for (const i of S.on(R)) { S.hit(i, m); S.sick(i, 'burn'); } S.say(`火顺着${two(n)}格刀口烧了过去`); if (S.lv(2) < 3) S.drop(t => t.k === 'cut' && C.has(t.c) && R.includes(t.c)); S.turf('fire', R, .32, S.lv(2) > 1 ? 4 : 1);
  },
  tip: S => [`箭落在一格刀口上，火顺着连在一起的刀口全烧过去，每多烧一格伤害增加${S.lv(2) ? '10%' : '6%'}，最多算二十格`, '', '解和捌都要先用过一次。展开伏魔御厨子以后，整个场子都会留下刀口']
};
OPS.斩断世界的斩击 = {
  x: { k: 'cut', t: 16, cd: 0, thru: 1, pierce: 1 }, ap: S => S.n('chant') > 1 ? 3 : 2, hush: 0, why: S => S.n('chant') < 2 && S.n('chantR') === S.f.r ? '这一轮念过了' : '',
  pick: S => S.n('chant') < 2 || S.p.length ? null : { t: 'line', n: 6, full: 1, L: battleTiles.slice(), say: '在哪儿划都行，划过去的那一条什么都挡不住' },
  tries: S => S.n('chant') < 2 ? [[]] : OPS.解.tries.call(null, { ...S, lv: () => 3, p: [] }).map(p => [worldLine(p[0])]),
  run(S) {
    const n = S.n('chant'); if (n < 2) { S.set('chant', n + 1); S.set('chantR', S.f.r); S.name = n ? '咏唱·二' : '咏唱·一'; S.tell = n ? '念完了最后一句咒词，手指停在了半空' : '结起手印，开始念斩断世界的咒词'; S.tier = 8; S.beat('opchant', { P: [S.me], n, ms: 760, land: .5, c: '#FF3B30' }); return S.say(n ? '咒词念完了，随时能划出那一道' : '下一轮再念一次就能划出去'); }
    const R = worldLine(S.p[0]); S.set('chant', 0); S.beat('opworld', { P: [R[0], R[R.length - 1]], R, ms: 1600, land: .46, c: '#FF3B30', z: 2.2, big: 1 }); S.f.walls = (S.f.walls || []).filter(w => !R.includes(w.cell)); for (const i of S.on(R)) S.hit(i, 1.7); cutOn(S, R);
  },
  tip: S => [S.n('chant') > 1 ? '咒词念完了，划出去的那一道贯穿全场，什么都挡不住' : '要先念两轮咒词，念完以后划出去的那一道贯穿全场，什么都挡不住', '', S.n('chant') > 1 ? '' : `念了${two(S.n('chant')) || '零'}轮，还差${two(2 - S.n('chant'))}轮`]
};
// 两点定一条线，两头一直延到场边
function worldLine(v) { const d = v.length > 1 ? dirTo(v[0], v[1]) : 0, back = rayOf(v[0], (d + 4) % 8).reverse(); return [...back, v[0], ...rayOf(v[0], d)]; }

/* ---------- 赤血操术 ---------- */
LINES.blood = [
  ['穿血', ['穿血能拐两次弯。', '穿血每穿过一个人，打后面的人伤害就增加30%。', '攒满六颗血珠的时候，穿血不花行动点。']],
  ['超新星', ['凝血一次多凝一颗血珠。', '血珠一颗接一颗炸，后一颗的伤害比前一颗增加20%。', '被炸到的人往外弹一格，弹到别的血珠上就连着一起炸。']],
  ['赤鳞', ['开着赤鳞跃动的时候，拳脚每打中一下就凝出一颗血珠。', '开着赤鳞跃动打中身边的人，把血吸过来，回4%的血。', '拳脚打中的时候，身上的血珠当场炸在他身上，一颗加20%伤害。']]
];
const BEAD = 6, beadsOn = f => (f.mines || []).filter(m => m.n === '血珠');
const beadDrop = (S, c, m = .55) => { S.f.mines = [...(S.f.mines || []).filter(q => q.cell !== c), { cell: c, n: '血珠', v: Math.max(1, Math.round(S.K.sp * m)) }]; };
OPS.凝血 = {
  x: { k: 'rise', t: 7, cd: 0, blood: 1, c: '#C8102E' }, ap: () => 1, again: 1, pick: S => S.p.length ? null : { t: 'cells', n: S.lv(1) ? 3 : 2, end: 1, L: freeNear(S, 3), say: `点空格把血珠摆上去，最多${S.lv(1) ? '三' : '两'}颗。没摆的带在身上` },
  tries(S) { const n = S.lv(1) ? 3 : 2, L = new Set(freeNear(S, 3)), at = S.up.flatMap(i => adjacentTiles(S.cell(i))).filter(c => L.has(c)), by = [...new Set(at)].sort((a, b) => S.near(b, 1).length - S.near(a, 1).length || cellGap(a, S.me) - cellGap(b, S.me)).slice(0, n); return by.length ? [[], [by]] : [[]]; },
  run(S) { const n = S.lv(1) ? 3 : 2, L = S.p[0] || [], keep = n - L.length; S.beat('opbead', { P: L.length ? L : [S.me], keep, from: S.me, ms: 620, land: .7, c: '#E0182E' }); for (const c of L) beadDrop(S, c); if (keep) { S.add('bead', keep, BEAD); S.mark('e-me', `血珠${S.n('bead')}`); } S.say(L.length ? `在地上摆了${two(L.length)}颗血珠${keep ? '，' + two(keep) + '颗带在身上' : ''}` : `身上带着${two(S.n('bead'))}颗血珠`); },
  tip: S => [`放出自己的血凝成${S.lv(1) ? '三' : '两'}颗血珠。带在身上能让穿血打得更远，伤害更高，摆在地上谁踩到就炸谁`, '', `身上带着${two(S.n('bead')) || '零'}颗，最多六颗`]
};
OPS.赤缚 = {
  x: { k: 'art', t: 7, cd: 1, blood: 1 }, ap: () => 1, reach: () => 4, pick: S => S.p.length ? null : { t: 'cell', L: S.near(S.me, 4).filter(S.seen).map(S.cell), say: '点一个人，用血绳捆住他' }, tries: S => S.near(S.me, 4).map(i => [S.cell(i)]),
  run(S) { const i = S.who(S.p[0]); S.beat('opbind', { P: [S.me, S.p[0]], to: i, ms: 640, land: .6, c: '#C8102E' }); S.hit(i, 1); if (!S.dead(i) && !stuck(S.f, S.o, S.f.foes[i])) { S.pin(i); S.f.foes[i].tied = S.f.r + 1; S.say('捆着的人受到穿血的伤害增加40%'); } },
  tip: () => ['捆住四格之内的一个人，他走不了路，捆着的时候受到穿血的伤害增加40%', '', '']
};
OPS.穿血 = {
  x: { k: 'art', t: 11, cd: 0, blood: 1 }, ap: S => S.lv(0) > 2 && S.n('bead') >= BEAD ? 0 : 2, pick: S => S.p.length ? null : { t: 'path', from: S.me, n: Math.min(8, 3 + S.n('bead')), bends: S.lv(0) ? 2 : 1, L: battleTiles.filter(c => c !== S.me && !wallCells(S.f).includes(c) && !lineAt(S.f, c)), say: `从自己身上拉一条线，能拐${S.lv(0) ? '两' : '一'}次弯，最多${two(Math.min(8, 3 + S.n('bead')))}格` },
  // 直着打、拐一次弯打，能串上的人越多越好
  tries(S) { const q = OPS.穿血.pick(S), L = new Set(q.L), out = []; for (const d of dirsFrom(S.me)) { const A = [S.me]; for (let k = 1; k <= q.n; k++) { const c = stepTo(A[k - 1], d); if (c < 0 || !L.has(c)) break; A.push(c); for (let e = 0; e < 8; e++) { if (e === (d + 4) % 8) continue; const B = [...A]; while (B.length <= q.n) { const b = stepTo(B[B.length - 1], e); if (b < 0 || !L.has(b) || B.includes(b)) break; B.push(b); } const v = B.slice(1), n = S.on(v).length; if (n) { let j = v.length; while (j > 1 && S.who(v[j - 1]) < 0) j--; out.push([v.slice(0, j), n * 10 - j * .1]); } } } } const seen = new Set(); return out.sort((a, b) => b[1] - a[1]).filter(([v]) => !seen.has(v.join()) && seen.add(v.join())).slice(0, 8).map(([v]) => [v]); },
  run(S) { const L = S.p[0], b = S.n('bead'); let m = 1 + .16 * b; S.beat('oppierce', { P: [S.me, ...L], n: b, ms: 820, land: .45, c: '#E0182E', z: 1 + b * .1 }); for (const i of S.on(L)) { S.hit(i, m * (S.f.foes[i].tied >= S.f.r ? 1.4 : 1)); if (S.lv(0) > 1) m *= 1.3; } if (b) S.say(`用掉身上${two(b)}颗血珠，伤害增加了${breakOf(.16 * b)}`); S.set('bead', 0); },
  tip: S => [`合掌把血压成一条线打出去，线上的人全部穿透。身上每带一颗血珠就多打一格，伤害再增加15%`, '', `身上带着${two(S.n('bead')) || '零'}颗血珠，放完就用光了`]
};
OPS.超新星 = {
  x: { k: 'art', t: 12, cd: 1, blood: 0 }, ap: () => 2, why: S => beadsOn(S.f).length || S.n('bead') ? '' : '还没有血珠', tries: () => [[]],
  run(S) {
    const { f } = S, out = []; let m = 1, k = 0; const B = beadsOn(f).map(q => q.cell), up = S.lv(1) > 1 ? 1.2 : 1.08; f.mines = (f.mines || []).filter(q => q.n !== '血珠');
    if (S.n('bead')) { const R = nearOf(S.me, 1); S.beat('opnova', { P: [S.me], R, ms: 430, land: .35, c: '#E0182E', z: 1 }); for (const i of S.on(R)) S.hit(i, .45 * S.n('bead')); S.set('bead', 0); k++; }
    // 从离自己近的开始，一颗接一颗
    while (B.length) { B.sort((a, b) => cellGap(a, S.me) - cellGap(b, S.me) || a - b); const c = B.shift(), R = nearOf(c, 1); k++; S.beat('opnova', { P: [c], R, n: k, ms: 430, land: .35, c: '#E0182E', z: 1.1, chain: k }); for (const i of S.on(R)) { S.hit(i, m); S.sick(i, 'poison'); if (S.lv(1) > 2 && !S.dead(i)) { const d = S.cell(i) === c ? dirTo(S.me, c) : dirTo(c, S.cell(i)); if (d >= 0) S.push(i, d, 1); } } m *= up; }
    S.say(`${two(k)}处血珠一颗接一颗炸开`);
  },
  tip: S => ['摆在地上的血珠一颗接一颗炸开，每一颗都炸身边一圈，炸到的人中毒。带在身上的就在自己身边炸', '', `场上摆着${two(beadsOn(S.f).length) || '零'}颗，身上带着${two(S.n('bead')) || '零'}颗`]
};
OPWORTH.blood = (K, f) => .035 * (f.op?.bead || 0) + .04 * beadsOn(f).filter(m => f.foes.some(u => u.hp > 0 && !u.off && cellGap(u.cell, m.cell) <= 1)).length + .01 * beadsOn(f).length;
// 拳脚打中以后跟着来的那一手
const OPFIST = { blood(K, f, o, H, x, e) {
  if (!geared(f)) return; const L = K.lines.blood[2], n = f.op?.bead || 0; let b = n;
  if (L > 2 && n) { for (const h of H) { const d = hurtFoe(f.foes[h.i], Math.round(h.v * .2 * n)); h.chase = (h.chase || 0) + d; x.push(`${two(n)}颗血珠炸在${f.foes[h.i].nm}身上，又掉${d}血`); } b = 0; }
  if (L) b = Math.min(BEAD, b + 1); if (b !== n) { f.op = { ...f.op, bead: b }; if (b > n) x.push(`凝出一颗血珠，身上有${two(b)}颗`); } if (L > 1) { const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * .04)); if (h > 0) { f.hp += h; x.push(`把他的血吸过来，回了${h}血`); } }
} };
