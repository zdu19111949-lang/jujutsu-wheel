/* ---------- 咒言、刍灵咒法、无为转变、不义游戏、构筑术式、冰凝咒法 ---------- */
const foePick = (S, r, say, q) => ({ t: 'cell', L: S.near(S.me, r).filter(S.seen).map(S.cell), say, ...q }), foeTries = (S, r) => S.near(S.me, r).filter(S.seen).map(i => [S.cell(i)]);
const three = (S, d) => [7, 0, 1].map(k => stepTo(S.me, (d + k) % 8)).filter(c => c >= 0), coneOf = (a, c, r) => { const x = a % 6, y = Math.floor(a / 6), dx = c % 6 - x, dy = Math.floor(c / 6) - y; return battleTiles.filter(j => { const p = j % 6 - x, q = Math.floor(j / 6) - y, dot = dx * p + dy * q; return dot > 0 && cellGap(a, j) <= r && Math.abs(dx * q - dy * p) <= dot; }); };
// 摆几堵墙：名字、站在哪几格、留几轮
const wallsUp = (S, L, n, r) => { const { f } = S; f.turf = (f.turf || []).filter(t => !L.includes(t.cell)); f.walls = [...(f.walls || []).filter(w => !L.includes(w.cell)), ...L.map(cell => ({ cell, n, due: f.r + r - 1 }))]; }, mineDown = (S, c, n, m) => { S.f.mines = [...(S.f.mines || []).filter(q => q.cell !== c), { cell: c, n, v: Math.max(1, Math.round(S.K.sp * m)) }]; };

/* ---------- 咒言 ---------- */
LINES.speech = [
  ['拦人', ['被你喊住的人，受到的伤害增加20%。', '不许动说给三格之内的人听，也能让他们都少出一招。', '不许动说给全场听，每个人都少出一招。']],
  ['狠话', ['嗓子每坏一分，说出来的话伤害增加6%，原来是3%。', '爆炸吧说给一个人听的时候，炸到他身边一圈。', '嗓子说哑的那一句伤害翻倍。']],
  ['接着说', ['同一轮里换一个字接着说，伤害增加25%。', '每一轮的头一句话不花行动点。', '喉药能喝四次，喝的时候不花行动点。']]
];
const MOUTH = 10, VOICE = [{ id: 'a', n: '一个人', d: '伤害最高' }, { id: 'b', n: '三格之内', d: '伤害减少30%' }, { id: 'c', n: '全场', d: '伤害减少50%' }], saidNow = S => S.n('saidR') === S.f.r, wordFee = (w, q) => q === 'a' ? w : q === 'b' ? w + 1 : w * 2 + 1;
// 说一句话：先算嗓子，再一个一个应验。嗓子坏到头就哑两轮
function speak(S, n, w, m0, look, each) {
  const { f, K } = S, L = S.opt === 'a' ? [S.who(S.p[0])] : S.opt === 'b' ? S.near(S.me, 3) : S.up.slice(), was = S.n('throat'), fee = wordFee(w, S.opt) + (L.some(i => f.foes[i]?.F > K.pow + .8) ? 1 : 0), now = Math.min(MOUTH, was + fee), last = now >= MOUTH, turn = S.lv(2) && saidNow(S) && S.n('word') !== n;
  const m = m0 * { a: 1, b: .7, c: .5 }[S.opt] * (1 + (S.lv(1) ? .06 : .03) * was) * (turn ? 1.25 : 1) * (last && S.lv(1) > 2 ? 2 : 1), R = S.opt === 'a' ? [S.p[0]] : S.opt === 'b' ? nearOf(S.me, 3) : battleTiles.slice();
  S.beat('opvoice', { P: [S.me], R, o: { t: n, w: S.opt }, ms: 860, land: .5, c: '#FF6FA5', z: 1 + was * .05, big: last }); for (const i of L) { S.hit(i, m); each(i, m); }
  if (turn) S.say('换了一个字接着说，伤害增加了25%'); S.set('throat', now); S.set('word', n); S.set('saidR', f.r); if (last) { S.set('hush', f.r + 2); S.say('嗓子说哑了，两轮之内说不出话'); S.mark('e-me', '哑了'); } else if (now > 5) S.say(`嗓子坏了${two(now)}分，到十分就哑`);
}
const wordOp = (w, run, tip) => ({
  x: { k: 'art', t: 9, cd: 0 }, ap: S => S.lv(2) > 1 && !saidNow(S) ? 0 : { a: 1, b: 2, c: 3 }[S.opt || 'a'], why: S => S.n('hush') > S.f.r - 1 && S.n('hush') ? '嗓子哑了' : '',
  opts: () => VOICE, pick: S => S.p.length || S.opt !== 'a' ? null : { t: 'cell', L: S.up.filter(S.seen).map(S.cell), say: '点一个人，说给他听' }, tries: S => S.opt === 'a' ? S.up.filter(S.seen).map(i => [S.cell(i)]) : S.opt === 'b' && !S.near(S.me, 3).length ? [] : [[]], run,
  tip: S => [tip, '', `说给越多的人听，嗓子坏得越快。现在坏了${two(S.n('throat')) || '零'}分，到十分就哑`], tag: S => `嗓子${S.n('throat')}/10`
});
OPS.不许动 = wordOp(1, S => speak(S, '不许动', 1, 1, 'stop', i => { if (S.dead(i)) return; if (S.opt === 'a' || S.lv(0) > (S.opt === 'b' ? 1 : 2)) S.stun(i, '停在了半步上'); S.pin(i); if (S.lv(0)) S.sick(i, 'crack'); }), '听见的人停在原地走不了路。说给一个人听，他还会少出一招');
OPS.飞出去 = wordOp(1, S => speak(S, '飞出去', 1, 1, 'fly', (i, m) => { if (S.dead(i)) return; const d = dirTo(S.me, S.cell(i)), r = S.push(i, d, { a: 3, b: 2, c: 2 }[S.opt]); if (r.met >= 0 || r.edge) { S.crash(i, r, m * .5); } }), '听见的人往后飞，撞到人或者撞到边上再掉一次血');
OPS.爆炸吧 = wordOp(2, S => speak(S, '爆炸吧', 2, 1, 'bomb', (i, m) => { if (S.opt === 'a' && S.lv(1) > 1) for (const j of S.near(S.cell(i), 1)) if (j !== i) S.hit(j, m * .6); }), '听见的人从里往外炸开，是伤害最高的一句');
OPS.压扁吧 = wordOp(2, S => speak(S, '压扁吧', 2, 1, 'press', i => { if (S.dead(i)) return; S.pin(i); S.sick(i, 'weak'); S.f.foes[i].hull = null; }), '听见的人被压得跪在地上，走不了路，打出来的招伤害也会减少');
OPS.喉药 = {
  x: { k: 'heal', t: 8, cd: 0, cost: 0 }, ap: S => S.lv(2) > 2 ? 0 : 1, why: S => S.n('cure') >= (S.lv(2) > 2 ? 4 : 2) ? '喝完了' : S.n('throat') < 3 ? '嗓子还好' : '', tries: () => [[]],
  run(S) { S.set('cure', S.n('cure') + 1); S.add('throat', -6); S.set('hush', 0); S.beat('opboon', { P: [S.me], ms: 620, land: .5, c: '#8CF0B0' }); S.say(`嗓子好多了，只剩${two(S.n('throat')) || '零'}分`); },
  tip: S => ['嗓子回六分，哑了的时候喝也能马上开口', '', `还能喝${two((S.lv(2) > 2 ? 4 : 2) - S.n('cure')) || '零'}次`]
};
OPBELL.speech = (K, f) => { const o = f.op || {}; if (o.hush && o.hush <= f.r) f.op = { ...o, hush: 0, throat: 5 }; else if (o.throat && !o.hush) f.op = { ...o, throat: Math.max(0, o.throat - 1) }; };
OPWORTH.speech = (K, f) => -.012 * (f.op?.throat || 0) - (f.op?.hush ? .3 : 0);

/* ---------- 刍灵咒法 ---------- */
LINES.straw = [
  ['布钉', ['飞钉一次能敲出四根。', '踩到钉子的人被钉在原地。', '簪把地上的钉子炸开以后，钉子顺着钉进去的方向再穿三格。']],
  ['簪', ['钉在人身上的钉子炸开的时候，连他身边一圈一起炸。', '钉子一根接一根炸，后一根的伤害比前一根增加15%。', '簪打倒人，当场回2点行动点。']],
  ['共鸣', ['掉下来的那一块自己飞到手里，不用走过去捡。', '他身上每多一根钉子，共鸣的伤害就再增加25%。', '共鸣打中的人少出一招。']]
];
const nailsOn = u => u.nail || 0, pegs = f => (f.mines || []).filter(m => m.n === '钉子');
THING.flesh = { n: '掉下来的一块', r: 4, c: '#FF8A7A', say: '走过去捡起来，就能隔着多远都放共鸣', worth: () => .03 };
// 一下打掉他一成二的血，地上就掉下他的一块
function fleshDrop(S) { const { f } = S; for (const h of Object.values(S.sums)) { const u = f.foes[h.i]; if (!(h.v >= u.hpM * .12) || u.hp <= 0 || u.held || S.things('flesh').some(t => t.i === h.i)) continue; if (S.lv(2)) { u.held = 1; S.say(`${u.nm}掉下来的一块飞到了你手里`); S.mark('e-me', '捡到一块'); continue; } const c = adjacentTiles(u.cell).filter(j => !S.busy(j)).sort((a, b) => cellGap(a, S.me) - cellGap(b, S.me))[0]; if (c === undefined) continue; S.put('flesh', c, { i: h.i }); S.say(`${u.nm}身上掉下来一块，落在了地上`); } }
OPFOOT.straw = (K, f, x) => { const t = (f.things || []).find(t => t.k === 'flesh' && t.c === f.cell); if (!t) return; f.things = f.things.filter(q => q !== t); const u = f.foes[t.i]; if (u?.hp > 0) { u.held = 1; x.push(`你捡起了${u.nm}掉下来的一块`); } };
OPGO.straw = (K, f) => (f.things || []).filter(t => t.k === 'flesh').map(t => t.c);
OPS.飞钉 = {
  x: { k: 'cut', t: 7, cd: 0 }, ap: () => 1, again: 1, pick: S => { const n = S.lv(0) ? 4 : 3; return S.p.length ? null : { t: 'cells', n, rep: 1, end: 0, L: nearOf(S.me, 4).filter(c => c !== S.me && (!S.busy(c) || S.who(c) >= 0)), say: `点${two(n)}个地方，同一个人能点好几次` }; },
  tries(S) { const n = S.lv(0) ? 4 : 3, L = S.near(S.me, 4).map(S.cell), free = S.near(S.me, 5).flatMap(i => adjacentTiles(S.cell(i))).filter(c => !S.busy(c) && cellGap(c, S.me) <= 4); const out = L.map(c => [Array(n).fill(c)]); if (L.length > 1) out.push([Array.from({ length: n }, (_, k) => L[k % L.length])]); if (!L.length && free.length) out.push([[...new Set(free)].sort((a, b) => cellGap(a, S.me) - cellGap(b, S.me)).slice(0, n)]); return out; },
  run(S) { const T = S.p[0]; S.beat('opnail', { P: T, from: S.me, ms: 620, land: .55, c: '#C9CDD6' }); for (const c of T) { const i = S.who(c); if (i < 0) { mineDown(S, c, '钉子', .45); continue; } const u = S.f.foes[i]; S.hit(i, 1); if (!stuck(S.f, S.o, u)) u.nail = Math.min(6, nailsOn(u) + 1); } for (const i of S.on(T)) if (nailsOn(S.f.foes[i])) S.say(`${S.f.foes[i].nm}身上扎着${two(nailsOn(S.f.foes[i]))}根钉子`); },
  after: fleshDrop, tip: S => ['钉在人身上，掉一点血，钉子留在他身上。钉在空地上，谁踩到扎谁', '', '钉子攒多了再用簪一起炸']
};
OPS.簪 = {
  x: { k: 'art', t: 11, cd: 0 }, ap: () => 2, why: S => S.up.some(i => nailsOn(S.f.foes[i])) || pegs(S.f).length ? '' : '还没有钉子', tries: () => [[]],
  run(S) {
    const { f } = S; let m = 1, k = 0; const up = S.lv(1) > 1 ? 1.15 : 1.05, T = S.up.filter(i => nailsOn(f.foes[i])).sort((a, b) => nailsOn(f.foes[a]) - nailsOn(f.foes[b]));
    for (const i of T) { const u = f.foes[i], n = nailsOn(u), c = u.cell; u.nail = 0; k++; S.beat('opburst', { P: [c], n, R: S.lv(1) ? nearOf(c, 1) : [c], ms: 520, land: .36, c: '#FFC23C', chain: k }); let q = 0; for (let j = 0; j < n; j++) { q += m; m *= up; } S.hit(i, q * .36); if (S.lv(1)) for (const j of S.near(c, 1)) if (j !== i) S.hit(j, q * .22); }
    const L = pegs(f); f.mines = (f.mines || []).filter(q => q.n !== '钉子'); for (const q of L) { const d = dirTo(S.me, q.cell), R = [...new Set([...nearOf(q.cell, 1), ...(S.lv(0) > 2 && d >= 0 ? rayIn(f, q.cell, d, 3) : [])])]; k++; S.beat('opburst', { P: [q.cell], n: 1, R, ms: 430, land: .36, c: '#FFC23C', chain: k }); for (const i of S.on(R)) S.hit(i, .5 * m); m *= up; }
    if (S.lv(1) > 2 && S.killed()) S.ap(2, '簪打倒了人，');
  },
  after: fleshDrop, tip: S => ['人身上的钉子和地上的钉子全部炸开，一根接一根', '', `人身上扎着${two(sum(S.up.map(i => nailsOn(S.f.foes[i])))) || '零'}根，地上还有${two(pegs(S.f).length) || '零'}根`]
};
OPS.共鸣 = {
  x: { k: 'art', t: 13, cd: 0, thru: 1, pierce: 1 }, ap: () => 3, why: S => S.up.some(i => S.f.foes[i].held) ? '' : '手里没有他的一块', pick: S => S.p.length ? null : { t: 'cell', L: S.up.filter(i => S.f.foes[i].held).map(S.cell), say: '点一个人，他躲在哪儿都会挨到' }, tries: S => S.up.filter(i => S.f.foes[i].held).map(i => [S.cell(i)]),
  run(S) { const i = S.who(S.p[0]), u = S.f.foes[i], n = nailsOn(u); u.held = 0; S.beat('resonance', { P: [S.p[0]], to: i, ms: 1400, land: .54, c: '#7FD8FF', z: 1.3, big: 1 }); S.hit(i, 1 + n * (S.lv(2) > 1 ? .25 : .12)); if (S.lv(2) > 2) S.stun(i, '疼得直不起腰'); if (n) S.say(`他身上的${two(n)}根钉子也一起扎了进去`); },
  tip: () => ['把他掉下来的那一块钉进稻草人，不管他躲在哪儿、挡着什么，都会疼到灵魂里', '', '一下打掉他12%的血，地上就会掉下他的一块，走过去捡起来']
};
OPWORTH.straw = (K, f) => sum(f.foes.map(u => u.hp > 0 ? .035 * nailsOn(u) + (u.held ? .12 : 0) : 0)) + .02 * pegs(f).length;

/* ---------- 无为转变 ---------- */
LINES.soul = [
  ['拆人', ['他身上每捏坏一处，再碰他伤害就增加20%。', '捏坏两处，灵魂就散架。', '灵魂散架的时候，当场掉35%的血。']],
  ['改自己', ['刀臂砍到身边一圈，翅膀多飞一格。', '硬壳厚一倍，碎的时候把毒扎回去。', '同一轮里刀臂、翅膀、硬壳都变过，当场回3点行动点。']],
  ['改造人', ['开打的时候多带三个改造人。', '吐出来的改造人每一轮打两下。', '拨体能把五个捏成一团，炸开三格见方。']]
];
const PART = [{ id: 'a', n: '胳膊', d: '伤害减半' }, { id: 'b', n: '腿', d: '走不了路' }, { id: 'c', n: '脑袋', d: '放不出大招' }, { id: 'd', n: '身子', d: '伤害最高' }], partBit = { a: 1, b: 2, c: 4 }, bentOf = u => [1, 2, 4].filter(b => (u.bent || 0) & b).length;
OPSTART.soul = (c, f, L) => { f.op = { ...f.op, men: 3 + (L[2] ? 3 : 0) }; };
OPS.触碰 = {
  x: { k: 'hit', t: 10, cd: 0 }, ap: () => 2, close: 1, reach: () => 1, opts: () => PART, pick: S => S.p.length ? null : foePick(S, 1, '点身边的一个人'), tries: S => foeTries(S, 1).filter(p => !(S.f.foes[S.who(p[0])].bent & partBit[S.opt])), bad: S => S.opt !== 'd' && S.f.foes[S.who(S.p[0])]?.bent & partBit[S.opt] ? '这一处已经捏坏了' : '',
  run(S) {
    const i = S.who(S.p[0]), u = S.f.foes[i], n = bentOf(u), m = S.lv(0) ? 1 + .2 * n : 1; S.beat('touch', { P: [S.p[0]], to: i, ms: 1000, land: .42, c: '#9FE0D0', z: 1.2 }); S.hit(i, (S.opt === 'd' ? 1.15 : .85) * m); if (S.dead(i) || stuck(S.f, S.o, u)) return;
    if (S.opt === 'a') S.weak(i, .5, '的胳膊拧成了麻花，'); if (S.opt === 'b') S.pin(i); if (S.opt === 'c') S.sick(i, 'mute'); if (S.opt === 'd' || u.bent > 7) return; u.bent = (u.bent || 0) | partBit[S.opt];
    if (bentOf(u) < (S.lv(0) > 1 ? 2 : 3)) return S.say(`捏坏了${two(bentOf(u))}处，再捏坏${two((S.lv(0) > 1 ? 2 : 3) - bentOf(u))}处灵魂就散架`); u.bent = 8; S.beat('touch', { P: [S.p[0]], to: i, name: '灵魂散架', t: 13, ms: 1000, land: .42, c: '#FF6FD8', z: 1.7, big: 1 }); S.hit(i, 1, { flat: Math.round(Math.min(u.hpM * (S.lv(0) > 2 ? .35 : .22), S.o.base * 3.4)) }); S.say(`${u.nm}的灵魂撑不住形状，整个人散了架`);
  },
  tip: S => ['碰到人以后挑一处捏。捏胳膊他下一招伤害减少50%，捏腿他走不了路，捏脑袋他放不出大招，捏身子伤害最高', '', `捏坏${S.lv(0) > 1 ? '两' : '三'}处，灵魂散架，当场掉一大截血`]
};
const SELF3 = [{ id: 'a', n: '刀臂', d: '砍面前三格' }, { id: 'b', n: '翅膀', d: '从人头上飞过去' }, { id: 'c', n: '硬壳', d: '替你挨打' }];
OPS.改变自身 = {
  x: { k: 'cut', t: 8, cd: 0 }, ap: () => 1, again: 1, opts: S => SELF3.map(q => S.n('shapeR') === S.f.r && S.n('shape') & { a: 1, b: 2, c: 4 }[q.id] ? { ...q, off: '这一轮变过了' } : q),
  pick: S => S.p.length || S.opt === 'c' || S.opt === 'a' && S.lv(1) ? null : S.opt === 'a' ? { t: 'dir', from: S.me, L: dirsFrom(S.me), say: '往哪边砍' } : { t: 'cell', L: freeNear(S, S.lv(1) ? 5 : 4), say: '点一格飞过去，落地砸一圈' },
  tries: S => S.opt === 'c' ? [[]] : S.opt === 'a' ? S.lv(1) ? [[]] : dirTries(S).slice(0, 4) : S.up.flatMap(i => adjacentTiles(S.cell(i))).filter(c => !S.busy(c) && cellGap(c, S.me) <= (S.lv(1) ? 5 : 4)).slice(0, 8).map(c => [c]),
  run(S) {
    const { f } = S, had = S.n('shapeR') === f.r ? S.n('shape') : 0, now = had | { a: 1, b: 2, c: 4 }[S.opt]; S.set('shape', now); S.set('shapeR', f.r); S.name = SELF3.find(q => q.id === S.opt).n;
    if (S.opt === 'a') { const R = S.lv(1) ? nearOf(S.me, 1) : three(S, S.p[0]); S.beat('opsweep', { P: [S.me], R, d: S.p[0] ?? 0, all: S.lv(1) ? 1 : 0, ms: 560, land: .42, c: '#9FE0D0' }); for (const i of S.on(R)) S.hit(i, .95); S.tell = '手臂拉长变成一排利刃，横着扫了过去'; }
    if (S.opt === 'b') { const from = S.me; S.tell = '背上长出翅膀，从人头顶飞了过去'; S.beat('opfly', { P: [from, S.p[0]], ms: 640, land: .7, c: '#9FE0D0' }); S.go(S.p[0]); for (const i of S.near(S.me, 1)) S.hit(i, .6); S.shut(); if (S.beats.length) S.beats[S.beats.length - 1].R = nearOf(S.p[0], 1); }
    if (S.opt === 'c') { const v = Math.round(f.hpM * (S.lv(1) > 1 ? .18 : .09)); f.hull = { ...f.hull, v: (f.hull?.v || 0) + v, ...(S.lv(1) > 1 ? { sting: 1 } : 0) }; S.tell = '皮肤一层一层翻起来，结成了硬壳'; S.beat('opboon', { P: [S.me], ms: 560, land: .5, c: '#9FE0D0' }); S.say(`硬壳能替你挡${v}血`); }
    if (now === 7 && S.lv(1) > 2) S.ap(3, '三样都变过一遍，');
  },
  tip: () => ['把自己的身体改成别的样子。刀臂砍面前三格，翅膀能从人头上飞过去，硬壳替你挨打', '', '一轮里每一样只能变一次']
};
OPS.吐出改造人 = {
  x: { k: 'call', t: 8, cd: 0 }, ap: () => 1, why: S => S.n('men') ? '' : '没有改造人了', pick: S => S.p.length ? null : { t: 'cells', n: Math.min(2, S.n('men')), end: 0, L: freeNear(S, 3), say: '点空格，吐一个到两个，能挡路' },
  tries(S) { const n = Math.min(2, S.n('men')), L = [...new Set(S.up.flatMap(i => adjacentTiles(S.cell(i))))].filter(c => !S.busy(c) && cellGap(c, S.me) <= 3).sort((a, b) => S.near(b, 1).length - S.near(a, 1).length).slice(0, n); return L.length ? [[L]] : [[freeNear(S, 2).slice(0, 1)]]; },
  run(S) { const L = S.p[0]; S.beat('oprise', { P: L, o: 'man', ms: 620, land: .5, c: '#9FE0D0' }); wallsUp(S, L, '改造人', 3); S.add('men', -L.length); S.say(`吐出${two(L.length)}个改造人，肚子里还有${two(S.n('men')) || '零'}个`); },
  tip: S => ['改造人一落地就变大，挡着路，每一轮自己打身边的人，留三轮', '', `还有${two(S.n('men')) || '零'}个`]
};
OPS['多重魂·拨体'] = {
  x: { k: 'art', t: 12, cd: 0 }, ap: S => ({ a: 1, b: 2, c: 3 })[S.opt || 'a'], why: S => S.n('men') ? '' : '没有改造人了', opts: S => [{ id: 'a', n: '捏一个', d: '1点' }, { id: 'b', n: '捏三个', d: '2点', off: S.n('men') < 3 ? '不够三个' : '' }, ...(S.lv(2) > 2 ? [{ id: 'c', n: '捏五个', d: '3点', off: S.n('men') < 5 ? '不够五个' : '' }] : [])], pick: S => S.p.length ? null : aimPick(S, 5, '点人或者点一个方向'), tries: aimTries,
  run(S) { const n = { a: 1, b: 3, c: 5 }[S.opt], ray = aimRay(S.f, S.me, S.p[0], 5), at = ray.findIndex(c => S.who(c) >= 0), c = at < 0 ? ray[ray.length - 1] ?? S.me : ray[at]; S.add('men', -n); const R = n > 1 ? nearOf(c, 1) : [c]; S.beat('souls', { P: [S.me, c], R, to: at < 0 ? undefined : S.who(c), gap: at < 0 ? c : undefined, ms: 1250, land: .5, c: '#9FE0D0', z: .9 + n * .12, big: n > 1 }); for (const i of S.on(R)) S.hit(i, S.cell(i) === c ? { 1: .75, 3: 1.75, 5: 2.9 }[n] : { 3: .9, 5: 2 }[n] || 0); },
  after: (S, L) => { const k = L.filter(i => S.dead(i)).length; if (k) { S.add('men', k); S.say('倒下的人也被改成了改造人'); } }, tip: S => ['把改造人捏成一团当炮弹射出去。捏得越多伤害越高，捏三个以上落地还会炸一圈', '', `还有${two(S.n('men')) || '零'}个`]
};
OPBELL.soul = (K, f, rec) => { const W = (f.walls || []).filter(w => w.n === '改造人' && w.due >= f.r), L = W.filter(w => foesUp(f).some(i => cellGap(f.foes[i].cell, w.cell) <= 1)); if (L.length) opTick(K, f, rec, 'soul', { op: '触碰', n: '改造人', d: '你吐出来的改造人扑在了身边的人身上' }, S => { for (const w of L.slice(0, 4)) { S.beat('opsweep', { P: [w.cell], R: nearOf(w.cell, 1), all: 1, ms: 460, land: .45, c: '#9FE0D0' }); for (const i of S.near(w.cell, 1)) S.hit(i, .26 * (S.lv(2) > 1 ? 2 : 1)); } }); };
OPWORTH.soul = (K, f) => .025 * (f.op?.men || 0) + sum(f.foes.map(u => u.hp > 0 && u.bent < 8 ? .09 * bentOf(u) : 0)) + .03 * (f.walls || []).filter(w => w.n === '改造人').length + .5 * (f.hull?.v || 0) / f.hpM;

/* ---------- 不义游戏 ---------- */
LINES.boogie = [
  ['换人', ['换过位置的人，受到的伤害增加20%。', '拍手把两个对手换到一起，当场撞在一起。', '每一轮的头一次拍手不花行动点。']],
  ['连拍', ['连拍能拍四下。', '连拍的后一下，伤害比前一下增加20%。', '连拍的最后一下伤害翻倍。']],
  ['假拍', ['被骗到的人站不稳，受到的伤害增加20%，下一招的伤害也会减少。', '等着拍的时候，他那一招打在别人身上伤害一点都不会少。', '等着拍一轮里能用两次。']]
];
const swapCells = (S, a, b) => { const { f } = S, A = a === f.cell ? f : f.foes.find(u => u.hp > 0 && !u.off && u.cell === a) || f.pals.find(u => u.hp > 0 && !u.off && u.cell === a), B = b === f.cell ? f : f.foes.find(u => u.hp > 0 && !u.off && u.cell === b) || f.pals.find(u => u.hp > 0 && !u.off && u.cell === b), wall = c => (f.walls || []).find(w => w.cell === c), wa = wall(a), wb = wall(b); if (A) A.cell = b; if (B) B.cell = a; f.walls = (f.walls || []).map(w => w === wa ? { ...w, cell: b } : w === wb ? { ...w, cell: a } : w); for (const [u, c] of [[A, b], [B, a]]) if (u && u !== f && u.hp > 0) { u.shovedAt = f.r; tread(f, u, [c], S.x); } if (A === f || B === f) opFoot(S.K, f, S.x); return [A, B]; };
const clapCells = S => [...new Set([S.me, ...S.up.filter(S.seen).map(S.cell), ...palsUp(S.f).map(i => S.f.pals[i].cell), ...wallCells(S.f)])];
OPS.拍手 = {
  x: { k: 'hit', t: 8, cd: 0 }, ap: S => S.lv(0) > 2 && !opTimes(S.f, '拍手') ? 0 : 1, again: 1, pick: S => S.p.length > 1 ? null : S.p.length ? { t: 'cell', L: [...clapCells(S), ...freeNear(S, 3)].filter(c => c !== S.p[0]), say: '再点一个。点空格就是跟扔过去的石头换' } : { t: 'cell', L: clapCells(S), say: '点头一个，自己、对手、墙都行' },
  tries(S) { const L = clapCells(S), out = []; for (const a of L) for (const b of L) if (a < b) out.push([a, b]); const t = S.up[0]; if (t !== undefined) for (const c of freeNear(S, 3).slice(0, 6)) out.push([S.cell(t), c]); return out.slice(0, 16); },
  run(S) {
    const [a, b] = S.p; S.beat('opclap', { P: [a, b], ms: 620, land: .45, c: '#B9A6FF' }); const T = swapCells(S, a, b), L = T.map(u => S.f.foes.indexOf(u)).filter(i => i >= 0); S.say(`${T.map(u => !u ? '石头' : u === S.f ? '你' : u.nm).join('和')}换了位置`);
    for (const i of L) { if (S.lv(0)) S.sick(i, 'crack'); S.weak(i, .85, '还没站稳，'); } if (S.lv(0) > 1) for (const i of L) { const N = S.near(S.cell(i), 1).filter(j => j !== i); if (!N.length || S.dead(i)) continue; S.beat('opslam', { P: [S.cell(i), S.cell(i)], Q: [S.cell(N[0])], d: dirTo(S.cell(i), S.cell(N[0])), ms: 480, land: .5, c: '#FFC23C' }); S.hit(i, .9); S.hit(N[0], .9); S.say(`${S.f.foes[i].nm}和${S.f.foes[N[0]].nm}撞在了一起`); break; }
  },
  tip: () => ['点两样东西让它们换位置，自己、对手、队友和墙都行，也能跟空地上的石头换', '', '把人换进火里、换到坑边、换到自己拳头底下都行']
};
OPS.连拍 = {
  x: { k: 'hit', t: 12, cd: 1 }, ap: () => 3, pick: S => { const n = S.lv(1) ? 4 : 3; return S.p.length ? null : { t: 'cells', n, rep: 1, end: 0, L: S.near(S.me, 5).filter(S.seen).map(S.cell), say: `按顺序点${two(n)}下，同一个人能点好几下` }; },
  tries(S) { const n = S.lv(1) ? 4 : 3, L = S.near(S.me, 5).filter(S.seen).map(S.cell); return [...L.map(c => [Array(n).fill(c)]), ...(L.length > 1 ? [[Array.from({ length: n }, (_, k) => L[k % L.length])]] : [])]; },
  run(S) { const T = S.p[0].map(c => S.who(c)), n = T.length; let m = 1; T.forEach((i, k) => { if (S.dead(i)) return; const a = S.me, b = S.cell(i), last = k === n - 1 && S.lv(1) > 2; S.beat('opclap', { P: [a, b], to: i, fist: 1, ms: 400, land: .55, c: '#B9A6FF', chain: k + 1, step: .9, big: last }); swapCells(S, a, b); S.hit(i, .5 * m * (last ? 2 : 1)); if (S.lv(1) > 1) m *= 1.2; }); },
  tip: S => [`连着拍${S.lv(1) ? '四' : '三'}下，每一下都跟一个人换位置，再从背后打一拳`, '', '打完以后你会站在最后那个人原来的地方']
};
OPS.假拍 = {
  x: { k: 'ward', t: 8, cd: 0 }, ap: () => 1, opts: S => [{ id: 'a', n: '骗他打空', d: '躲一招' }, { id: 'b', n: '等他出手再拍', d: '打在别人身上' }], why: S => S.n('feint') || S.n('waits') ? '已经准备好了' : '', pick: S => S.p.length || S.opt !== 'b' ? null : { t: 'cell', L: S.up.filter(S.seen).map(S.cell), say: '点一个人，到时候让他替你挨' }, tries: S => S.opt === 'b' ? S.up.map(i => [S.cell(i)]) : [[]],
  run(S) { S.beat('opboon', { P: [S.me], ms: 620, land: .5, c: '#B9A6FF' }); if (S.opt === 'a') { S.set('feint', 1); return S.say('他的下一招会打向空处'); } const i = S.who(S.p[0]); S.set('waits', S.lv(2) > 2 ? 2 : 1); S.set('waitFor', i); S.say(`他出手的那一刻，你会跟${S.f.foes[i].nm}换位置`); },
  tip: () => ['骗他打空，能躲开他的下一招。等他出手再拍，你会跟挑好的人换位置，让那个人替你挨', '', '场上只有一个人的话，他那一招会打在自己身上']
};
OPSLIP.boogie = (K, f, i, o, v, hits, x, pop) => {
  const u = f.foes[i], L = K.lines.boogie[2]; if (f.op?.feint) { f.op = { ...f.op, feint: 0 }; hits.push({ me: 1, v: 0, stop: 1, miss: '打空了' }); x.push(`${u.nm}以为你要换位，一招打向了空处`); if (L) { u.weak = Math.min(u.weak ?? 1, .7); setBuff(f, u, 'crack', K.dot); x.push(`${u.nm}自己晃了一下，没有站稳`); } return true; }
  if (!f.op?.waits) return false; const w = f.foes[f.op.waitFor], t = w?.hp > 0 && !w.off ? w : u, a = f.cell, b = t.cell; f.op = { ...f.op, waits: f.op.waits - 1 }; f.cell = b; t.cell = a; t.shovedAt = f.r; const d = hurtFoe(t, Math.max(1, Math.round(v * (L > 1 ? 1 : .7) * (t === u ? .7 : 1)))); hits.push({ me: 1, v: 0, stop: 1, miss: '换位' }); pop.push(['e-f' + f.foes.indexOf(t), '替你挨了']); x.push(t === u ? `你们换了位置，${u.nm}那一招打在了自己身上，掉了${d}血` : `你跟${t.nm}换了位置，那一招打在了${t.nm}身上，掉了${d}血`); pop.push(['e-me', '拍手']); opFoot(K, f, x); return true;
};
OPBELL.boogie = (K, f) => { if (f.op?.feint || f.op?.waits) f.op = { ...f.op, feint: 0, waits: 0 }; };
OPWORTH.boogie = (K, f) => (f.op?.feint ? .13 : 0) + (f.op?.waits ? .17 : 0);

/* ---------- 构筑术式 ---------- */
LINES.build = [
  ['左轮', ['打空四发，就能凭空造出那一发子弹。', '凭空造出来的那一发贯穿整条线，还把人打退两格。', '那一发打倒人，弹巢里马上又有一发。']],
  ['液态金属', ['手里多两格液态金属。', '地上的刺每一轮自己再扎一次。', '贴在身上的金属会扎回去，打你的人自己掉血。']],
  ['真球', ['真球滚到场边弹回来，再滚一遍。', '真球推着人一起滚，一直顶到场边。', '真球少花2点行动点。']]
];
const metalMax = L => L[1] ? 6 : 4, metalNow = S => S.f.op?.metal ?? metalMax(S.K.lines?.build || [0, 0, 0]), shotMax = S => S.lv(0) ? 4 : 6;
OPS.第七发子弹 = {
  x: { k: 'hit', t: 8, cd: 0 }, ap: () => 1, again: 1, pick: S => S.p.length ? null : aimPick(S, 5, '点人或者点一个方向'), tries: aimTries,
  run(S) {
    const { f } = S, n = S.n('shot'), big = n >= shotMax(S), ray = aimRay(f, S.me, S.p[0], 5), L = S.on(ray), T = big && S.lv(0) > 1 ? L : L.slice(0, 1), end = T.length && !(big && S.lv(0) > 1) ? S.cell(T[0]) : ray[ray.length - 1] ?? S.me; S.set('shot', big ? 0 : n + 1); S.name = big ? '第七发子弹' : '开枪'; if (big) S.tier = 13; S.tell = big ? '弹巢明明已经空了，凭空造出来的那一发又响了' : `扣下扳机，弹巢里还剩${two(shotMax(S) - n - 1) || '零'}发`;
    S.beat('opshot', { P: [S.me, end], n: big ? 2 : 1, ms: big ? 760 : 420, land: .4, c: big ? '#FFD23C' : '#F6F2E6', z: big ? 2 : 1, big }); for (const i of T) { S.hit(i, big ? 4.2 : 1); if (big && S.lv(0) > 1 && !S.dead(i)) { const r = S.push(i, dirTo(S.me, S.cell(i)), 2); S.crash(i, r, .8); } } if (big && S.lv(0) > 2 && S.killed()) { S.set('shot', shotMax(S)); S.say('弹巢里又多出一发'); } if (!big && n + 1 >= shotMax(S)) S.say('弹巢空了，下一发是凭空造出来的');
  },
  tag: S => S.n('shot') >= shotMax(S) ? '那一发' : `还差${shotMax(S) - S.n('shot')}发`, tip: S => [`一发一发打。打空${S.lv(0) ? '四' : '六'}发以后，再扣一次扳机就是凭空造出来的那一发，伤害是普通子弹的四倍`, '', S.n('shot') >= shotMax(S) ? '弹巢空了，下一发就是那一发' : `已经打了${two(S.n('shot')) || '零'}发`]
};
OPS.液态金属 = {
  x: { k: 'cut', t: 9, cd: 0 }, ap: () => 1, again: 1, why: S => metalNow(S) ? '' : '金属都用出去了', opts: () => [{ id: 'a', n: '刺', d: '扎人' }, { id: 'b', n: '墙', d: '挡路' }, { id: 'c', n: '铠甲', d: '全贴身上' }],
  pick: S => S.p.length || S.opt === 'c' ? null : { t: 'cells', n: metalNow(S), end: 0, L: nearOf(S.me, 3).filter(c => c !== S.me && (S.opt === 'b' ? !S.busy(c) : !wallCells(S.f).includes(c) && !rockAt(S.f, c))), say: `点格子，手里有${two(metalNow(S))}格金属` },
  tries(S) { const n = metalNow(S), q = OPS.液态金属.pick(S); if (!q) return [[]]; const L = new Set(q.L), by = S.near(S.me, 3); if (S.opt === 'b') { const p = S.up[0] === undefined ? null : S.near(S.me, 9)[0], W = p === null ? [] : adjacentTiles(S.me).filter(c => L.has(c)).sort((a, b) => cellGap(a, S.cell(p)) - cellGap(b, S.cell(p))).slice(0, 2); return W.length ? [[W]] : []; } const T = by.map(S.cell), M = [...new Set(by.flatMap(i => adjacentTiles(S.cell(i))))].filter(c => L.has(c) && !T.includes(c)).sort((a, b) => cellGap(a, S.me) - cellGap(b, S.me)); return T.length ? [[T.slice(0, n)], [[...T, ...M].slice(0, n)]] : M.length ? [[M.slice(0, n)]] : []; },
  run(S) {
    const L = S.p[0] || [], { f } = S, n = metalNow(S), left = S.opt === 'c' ? 0 : n - L.length; S.set('metal', left); S.name = '液态金属'; if (S.opt === 'c') { const v = Math.round(f.hpM * .024 * n); f.hull = { ...f.hull, v: (f.hull?.v || 0) + v }; S.tell = '液态金属顺着手臂爬满全身，结成了铠甲'; S.beat('opboon', { P: [S.me], ms: 560, land: .5, c: '#C6CEDA' }); S.say(`铠甲能替你挡${v}血`); if (S.lv(1) > 2) S.boon('thorn'); return; }
    S.beat('oprise', { P: L, R: L, o: S.opt === 'b' ? 'wall' : 'spike', ms: 620, land: .45, c: '#C6CEDA' }); if (S.opt === 'b') { S.tell = '液态金属立起来，凝成了一道墙'; wallsUp(S, L, '金属墙', 2); S.say(`立起${two(L.length)}格墙`); } else { for (const i of S.on(L)) S.hit(i, 1); S.turf('spike', L, .3, S.lv(1) > 1 ? 3 : 2, '尖刺'); }
  },
  tip: S => ['摆在地上是刺，站在上面的人马上挨扎，踩进来的人也挨扎。竖起来是墙，贴在身上是铠甲', '', `手里有${two(metalNow(S)) || '零'}格，下一轮会自己收回来`]
};
OPS.虫铠 = {
  x: { k: 'hit', t: 10, cd: 1 }, ap: () => 2, reach: () => 4, pick: S => S.p.length ? null : foePick(S, 4, '点一个人，顶着犄角撞过去'), tries: S => foeTries(S, 4),
  run(S) { const i = S.who(S.p[0]), from = S.me, c = S.p[0], to = cellGap(from, c) <= 1 ? from : adjacentTiles(c).filter(j => !S.busy(j)).sort((a, b) => cellGap(a, from) - cellGap(b, from) || manhattan6(a, c) - manhattan6(b, c))[0] ?? from, n = cellGap(from, to); S.beat('bug', { P: [from, c], to: i, ms: 1050, land: .5, c: '#8FD14F', z: 1.1 + n * .08 }); if (to !== from) S.go(to); S.hit(i, 1 + .15 * n); S.f.hull = { ...S.f.hull, v: (S.f.hull?.v || 0) + Math.round(S.f.hpM * .05) }; if (n) S.say(`冲了${two(n)}格，伤害增加了${breakOf(.15 * n)}`); if (!S.dead(i)) { const r = S.push(i, dirTo(S.me, S.cell(i)), 1); S.crash(i, r, .4); } },
  tip: () => ['扣上虫壳冲过去把人顶开，冲得越远伤害越高，撞完壳还能替你挡一点', '', '']
};
OPS.真球 = {
  x: { k: 'art', t: 14, cd: 1, thru: 1, pierce: 1 }, ap: S => S.lv(2) > 2 ? 2 : 4, pick: S => S.p.length ? null : aimPick(S, 9, '点人或者点一个方向，一直滚到场边'), tries: aimTries,
  run(S) { const { f } = S, W = f.walls; f.walls = []; const R = aimRay(f, S.me, S.p[0], 9); f.walls = (W || []).filter(w => !R.includes(w.cell)); if (!R.length) return; const go = (m, back) => { S.beat('opball', { P: back ? [R[R.length - 1], S.me] : [S.me, R[R.length - 1]], R, ms: 1100, land: .5, c: '#C6CEDA', z: 1.6, big: 1 }); for (const i of S.on(R)) { S.hit(i, m); if (!back && S.lv(2) > 1 && !S.dead(i)) { const r = S.push(i, dirTo(S.me, S.cell(i)), 5); S.crash(i, r, .5); } } }; go(1); if (S.lv(2)) go(.6, 1); },
  tip: S => ['搓出一颗真正的圆球推出去，一直滚到场边，碰到的人和墙全被压穿', '', '无下限和护盾都挡不住它']
};
OPBELL.build = (K, f, rec) => { const L = K.lines.build; if (f.op) f.op = { ...f.op, metal: metalMax(L) }; if (L[1] > 1) { const T = (f.turf || []).filter(t => t.by === 'me' && t.k === 'spike').map(t => t.cell), H = foesUp(f).filter(i => T.includes(f.foes[i].cell)); if (H.length) opTick(K, f, rec, 'build', { op: '液态金属', n: '尖刺', d: '地上的刺又往上扎了一次' }, S => { S.beat('oprise', { P: H.map(S.cell), R: H.map(S.cell), o: 'spike', ms: 560, land: .45, c: '#C6CEDA' }); for (const i of H) S.hit(i, .7); }); } };
OPWORTH.build = (K, f) => .022 * (f.op?.shot || 0) + .5 * (f.hull?.v || 0) / f.hpM;

/* ---------- 冰凝咒法 ---------- */
LINES.ice = [
  ['冰面', ['霜凪多冻一格远，地上的冰多留两轮。', '在冰上滑出去撞到东西，伤害翻倍。', '站在冰上的人每一轮自己多冻一层。']],
  ['碎冰', ['直瀑砸在冰上，连着的冰每多一格伤害就增加10%。', '被碎冰扎到的人流血。', '冰碎了以后地上马上重新结冰。']],
  ['冻住', ['冻两层就会冻住。', '冻住的人受到的伤害增加40%。', '直瀑砸碎冻住的人，再掉15%的血。']]
];
const iceAt = (f, c) => { const t = turfAt(f, c); return t?.by === 'me' && t.k === 'ice'; }, iceCells = f => (f.turf || []).filter(t => t.by === 'me' && t.k === 'ice').map(t => t.cell), frozen = (f, u) => u.iced >= f.r, iceUp = (S, i) => S.lv(2) > 1 && frozen(S.f, S.f.foes[i]) ? 1.4 : 1;
// 身上多冻一层，冻满了少出一招
function chillUp(S, i, n = 1) { const u = S.f.foes[i], top = S.lv(2) ? 2 : 3; if (!(u.hp > 0) || stuck(S.f, S.o, u) || frozen(S.f, u)) return; u.cold = (u.cold || 0) + n; if (u.cold < top) return S.mark('e-f' + i, `冻${u.cold}层`); if (S.stun(i, '从头到脚冻住了')) { u.cold = 0; u.iced = S.f.r + 1; S.pin(i); S.mark('e-f' + i, '冻住'); } else u.cold = top - 1; }
OPS.霜凪 = {
  x: { k: 'art', t: 9, cd: 0 }, ap: () => 2, pick: S => S.p.length ? null : aimPick(S, 3 + (S.lv(0) ? 1 : 0), '点一个方向，寒气往那边铺开'), tries: aimTries,
  run(S) {
    const { f } = S, r = S.lv(0) ? 4 : 3, W = new Set(wallCells(f)), R = coneOf(S.me, S.p[0], r).filter(c => !W.has(c)), slick = S.on(R).filter(i => iceAt(f, S.cell(i))); S.beat('opfrost', { P: [S.me, S.p[0]], R, ms: 980, land: .5, c: '#8FE0FF', z: 1.2 }); for (const i of S.on(R)) { S.hit(i, iceUp(S, i)); chillUp(S, i); } S.turf('ice', R, .3, S.lv(0) ? 5 : 3);
    for (const i of slick) { if (S.dead(i)) continue; const from = S.cell(i), p = S.push(i, dirTo(S.me, from), 2); if (!p.n && p.met < 0 && !p.edge) continue; S.beat('opslam', { P: [from, p.to], Q: p.met >= 0 ? [S.cell(p.met)] : [], d: p.d, edge: p.edge, ms: 480, land: .55, c: '#8FE0FF' }); if (p.n) S.say(`${f.foes[i].nm}在冰上滑出去${two(p.n)}格`); S.crash(i, p, S.lv(0) > 1 ? 1 : .5); }
  },
  tip: S => [`往一个方向喷寒气，${S.lv(0) ? '四' : '三'}格之内的扇形全部结冰。已经站在冰上的人会被吹得滑出去`, '', `冻${S.lv(2) ? '两' : '三'}层就会冻住，少出一招`]
};
OPS.直瀑 = {
  x: { k: 'art', t: 12, cd: 0 }, ap: () => 3, pick: S => S.p.length ? null : { t: 'cell', L: nearOf(S.me, 4).filter(c => c !== S.me), say: '点一格，冰柱砸下来。砸在冰上，连着的冰全部碎开' }, tries: S => { const q = OPS.直瀑.pick(S), L = new Set(q.L), I = iceCells(S.f).filter(c => L.has(c)); return [...new Set([...S.up.map(S.cell), ...I.slice(0, 3)])].filter(c => L.has(c)).map(c => [c]); },
  run(S) {
    const { f } = S, c = S.p[0], R = nearOf(c, 1), I = iceCells(f), big = I.includes(c) ? spreadOf(c, j => I.includes(j)) : []; S.beat('icefall', { P: [c], R, to: S.who(c) >= 0 ? S.who(c) : undefined, gap: S.who(c) < 0 ? c : undefined, ms: 1050, land: .5, c: '#8FE0FF', z: 1.3, big: 1 }); const shatter = i => { const u = f.foes[i]; if (!frozen(f, u)) return; if (S.lv(2) > 2 && !S.dead(i)) { S.hit(i, 1, { flat: Math.round(Math.min(u.hpM * .15, S.o.base * 2)) }); S.say(`${u.nm}连人带冰一起砸碎了`); } u.iced = 0; };
    for (const i of S.on(R)) { S.hit(i, (S.cell(i) === c ? 1 : .7) * iceUp(S, i)); shatter(i); chillUp(S, i); }
    if (big.length > 1) { const m = (.5 + (S.lv(1) ? .1 : .05) * big.length); S.beat('opbreak', { P: [c], R: big, ms: 860, land: .35, c: '#8FE0FF', z: 1.4, name: '碎冰', t: 12, big: 1 }); for (const i of S.on(big)) { S.hit(i, m * iceUp(S, i)); shatter(i); if (S.lv(1) > 1) S.sick(i, 'bleed'); } S.say(`连在一起的${two(big.length)}格冰全碎了`); f.turf = (f.turf || []).filter(t => !(t.k === 'ice' && big.includes(t.cell))); if (S.lv(1) > 2) S.turf('ice', big, .3, S.lv(0) ? 5 : 3); }
  },
  tip: S => ['冰柱砸在一格上，身边一圈也挨到。那一格要是结了冰，连在一起的冰整片碎开，站在上面的人全挨扎', '', `地上有${two(iceCells(S.f).length) || '零'}格冰`]
};
OPS.冰墙 = {
  x: { k: 'ward', t: 7, cd: 0 }, ap: () => 1, pick: S => S.p.length ? null : { t: 'line', n: 3, L: freeNear(S, 3), say: '划一道，最多三格，冰墙立在那儿' }, tries(S) { const q = OPS.冰墙.pick(S), L = new Set(q.L), t = S.near(S.me, 9)[0]; if (t === undefined) return []; const c = adjacentTiles(S.me).filter(j => L.has(j)).sort((a, b) => cellGap(a, S.cell(t)) - cellGap(b, S.cell(t)))[0]; if (c === undefined) return []; const d = (dirTo(S.me, S.cell(t)) + 2) % 8, v = [stepTo(c, (d + 4) % 8), c, stepTo(c, d)].filter(j => L.has(j)); return [[v.includes(c) ? v : [c]]]; },
  run(S) { const L = S.p[0]; S.beat('oprise', { P: L, o: 'ice', ms: 620, land: .5, c: '#8FE0FF' }); wallsUp(S, L, '冰墙', 2); for (const i of [...new Set(L.flatMap(c => S.near(c, 1)))]) chillUp(S, i); S.say(`立起${two(L.length)}格冰墙`); },
  tip: () => ['在地上划一道，冰墙就立在那儿，谁都走不过去，躲在后面受到远处的伤害减少50%。挨着墙的人多冻一层', '', '']
};
OPBELL.ice = (K, f, rec) => { if (K.lines.ice[0] < 3) return; const H = foesUp(f).filter(i => iceAt(f, f.foes[i].cell)); if (H.length) opTick(K, f, rec, 'ice', { op: '霜凪', n: '寒气', d: '冰面上的寒气顺着对手的腿往上爬' }, S => { for (const i of H) chillUp(S, i); }); };
OPWORTH.ice = (K, f) => sum(f.foes.map(u => u.hp > 0 ? .05 * (u.cold || 0) + (frozen(f, u) ? .1 : 0) : 0)) + .008 * Math.min(12, iceCells(f).length) + .04 * foesUp(f).filter(i => iceAt(f, f.foes[i].cell)).length;
