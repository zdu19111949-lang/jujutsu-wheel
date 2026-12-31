// 平安夜，新宿。六种对面，一种一张图，一种一个打法。每张图六列八行，场上连你最多四个人
// 一张图写这些：摆什么、谁站哪儿、对手眼下要干什么（aim）、你能多做什么（acts）、每轮末了变什么（round）、怎样算完（over）、下完转的盘（pan）
const xmHide = u => { if (!u.off) { u.keep = u.hp; u.hp = 0; u.off = 1; } }, xmShow = (u, cell) => { u.hp = u.keep ?? u.hpM; u.off = 0; u.cell = cell; };
const wipe = (f, k) => { for (const i of landCells(f, k)) delete f.land[i]; }, slots = L => { L = L.map(o => ({ ...o, k: Math.max(0, Math.round(o.k)) })); let n = sum(L.map(o => o.k)); const big = () => L.reduce((a, b) => b.k > a.k ? b : a); while (n > 12) { big().k--; n--; } const last = L.find(o => o.rest) || big(); if (n < 12) last.k += 12 - n; return L; };
const XM = { rows: 8, stay: 1, me: cellAt(2, 6), pal: [cellAt(1, 5), cellAt(4, 5), cellAt(3, 7)] };
// 从四周的空格子里找一个最近的
const roomBy = (f, cell, n = 1) => { const no = taken(f), L = battleTiles.filter(i => !no.has(i) && i !== cell).sort((a, b) => cellGap(a, cell) - cellGap(b, cell) || a - b); return n > 1 ? L.slice(0, n) : L[0]; };

/* ---------- 一亿人合成的咒灵：外头 ---------- */
// 它占着最上面两行。每轮砸下两条胳膊，专砸人最多的两处，一条占竖着三格，砸完在地上搁一轮，搁着的时候才砍得到
QI.xm1 = { ...XM, n: '新宿南口', short: '胳膊举着', scene: 'south1', turns: 4, goal: '四轮之内卸下它两条胳膊', stand: [cellAt(2, 1), cellAt(1, 3), cellAt(4, 3)],
  land: () => ({ ...Object.fromEntries([...battleTiles.slice(0, 12)].filter(i => i !== cellAt(2, 1)).map(i => [i, 'Z'])), [cellAt(0, 7)]: 'S' }),
  open(f) { const [b, l, r] = f.foes, arm = Math.round(b.hpM * .13); b.root = l.root = r.root = 1; b.hpM = b.hp = Math.round(b.hpM * 1.8); for (const [u, n] of [[l, '左胳膊'], [r, '右胳膊']]) { u.nm = n; u.hpM = u.hp = arm; xmHide(u); } f.qs.arms = 0; if (f.qs.less) { f.qs.arms = 1; r.cut = 1; } },
  aim(f, i) {
    if (i) return null; const S = []; for (let x = 0; x < 6; x++) for (let y = 2; y < 6; y++) S.push(colCells(x, y, y + 2)); const A = packed(f, S), L = [A[0]]; if (f.qs.arms < 1) L.push(A.find(q => colOf(q.C[0]) !== colOf(A[0].C[0])));
    return { sign: 'fist', n: '砸下来', d: (L.length > 1 ? '两条胳膊' : '剩下的那条胳膊') + '从天上砸了下来，柏油路被砸出一道道沟，胳膊上全是睡着的脸', v: .2, cells: L.flatMap(q => q.C), arms: L.map(q => q.C), k: 'smash', t: 12 };
  },
  foe(K, f, i, log) {
    if (i) return true; const up = [1, 2].map(j => f.foes[j]).filter(u => !u.cut); up.forEach(xmHide); wipe(f, 'A'); const A = QI.xm1.aim(f, 0);
    return strike(K, f, 0, { ...A, after: (K, f, E) => { clearOff(f, A.cells); A.arms.forEach((C, k) => { const u = up[k]; if (!u) return; xmShow(u, C[1]); f.land[C[0]] = f.land[C[2]] = 'A'; }); E.x.push('胳膊搁在地上还没有收回去'); } }, log);
  },
  acts(f) {
    const near = adjacentTiles(f.cell), arm = [1, 2].map(j => ({ j, u: f.foes[j] })).find(({ u }) => !u.off && u.hp > 0 && [u.cell - 6, u.cell, u.cell + 6].some(q => near.includes(q))), L = [];
    if (arm) L.push({ id: 'name', n: '喊一个名字', d: '冲着胳膊里头的人喊，有人应了就滚得出来', fee: 2, k: 'ward', t: 11, ask: '里头有没有人应', spin: f => slots([{ id: 'yes', n: '应了一声', k: 5 + (f.qs.fame || 0), t: 11 }, { id: 'no', n: '没有听见', k: 4, t: 3 }, { id: 'two', n: '别人抢着应', k: 2, t: 8 }, { id: 'you', n: '它喊你的名字', k: 1, t: 12, white: 1 }]),
      done(K, f, got, x, hits) {
        const { j, u } = arm; if (got === 'no') return '你喊了三声，里头的人翻了个身，没有醒'; if (got === 'you') { const to = roomBy(f, cellAt(2, 2)); f.cell = to; const v = Math.round(f.hpM * .1); hits.push({ me: 1, v: hurtMe(f, v) }); return '一亿张嘴一起张开，拿你自己的嗓子把你的名字喊了回来，你的腿自己往前走了好几步'; }
        hits.push({ i: j, v: hurtFoe(u, Math.round(u.hpM * (got === 'yes' ? .5 : .3))) }); xmSpill(f, u.cell, 1); return got === 'yes' ? '有人应了一声，胳膊上鼓起一个包，滚出来一个穿睡衣的人' : '应声的是另一个人，抢着从胳膊里挤了出来，说他也叫这个名字';
      } });
    return [...L, ...leadAct(f, near)];
  },
  folk: (f, k, E) => { k.gone = 1; f.qs.dead = (f.qs.dead || 0) + 1; E.x.push('躺在地上的人又让它按了回去'); },
  over(f, K, log) {
    if (f.hp <= 0) return -1;
    for (const j of [1, 2]) { const u = f.foes[j]; if (u.off || u.hp > 0 || u.cut) continue; u.cut = 1; u.off = 1; f.qs.arms++; for (const q of [u.cell - 6, u.cell + 6]) if (f.land[q] === 'A') delete f.land[q]; const n = xmSpill(f, u.cell, 2); if (log) log.push({ by: '', k: 'note', n: '', d: `${u.nm}齐根断了，落到地上散成一堆人，全穿着睡衣，还在打呼噜。`, t: 12, big: 1, x: [], hits: [], pop: [], s: mark(f) }); }
    return f.qs.arms > 1 || f.foes[0].hp <= 0 || f.r > 4 ? 1 : 0;
  },
  // 它弯下腰把你们吞进去的时候，落在梦里哪一段
  pan: f => slots([{ id: 'door', n: '落在小庙旁边', k: 1 + f.qs.arms * 3 + (f.qs.saved || 0), t: 11 }, { id: 'mid', n: '落在街当中', k: 6 - f.qs.arms, t: 6, rest: 1 }, { id: 'clock', n: '落在钟底下', k: 5 - f.qs.arms * 2 + (f.qs.dead || 0), t: 2, bad: 1 }]),
  mood: f => f.qs.arms, lean: f => { const u = f.foes.slice(1).filter(u => !u.off && u.hp > 0).map(u => cellGap(u.cell, f.cell)); return u.length ? -.06 * Math.min(...u) : 0; },
};
// 胳膊里滚出来的人，躺在旁边的空格子上
function xmSpill(f, cell, n) { const L = [roomBy(f, cell, n)].flat(); for (const j of L) f.kids.push({ id: 'folk', nm: '睡着的人', cell: j, down: 1, hp: 1, hpM: 1 }); return L.length; }

/* ---------- 一亿人合成的咒灵：里头 ---------- */
// 梦里那条街。满街穿睡衣的人往最下面的钟走，自己人也混在里头睡着。每轮末了没有人拉着的全往下带一格，掉进钟里就叫不回来了
QI.xm1b = { ...XM, n: '梦里的街', short: '满街的人往钟那边走', scene: 'dream', turns: 4, goal: '叫醒自己人，走到左上角的小庙', stand: [cellAt(2, 7)],
  land: () => ({ [cellAt(0, 0)]: 'L', [cellAt(3, 7)]: 'Z' }),
  open(f) {
    const at = { door: [2, 3], mid: [3, 5], clock: [4, 6] }[f.qs.at] || [3, 5]; f.cell = cellAt(...at); f.foes[0].nm = '钟'; f.foes[0].root = 1; f.kids = []; Object.assign(f.qs, { woke: 0, lost: 0 }); const no = new Set([f.cell, cellAt(0, 0), cellAt(2, 7), cellAt(3, 7)]);
    const put = (cell, o) => { while (no.has(cell)) cell = (cell + 7) % 42; no.add(cell); f.kids.push({ hp: 1, hpM: 1, ...o, cell }); };
    f.pals.forEach((p, j) => { p.off = 1; put([cellAt(4, 2), cellAt(1, 3), cellAt(3, 1)][j], { id: p.id, nm: p.nm, pal: j, asleep: 1 }); });
    (f.qs.ghosts || []).slice(0, 3).forEach((g, j) => put([cellAt(0, 4), cellAt(5, 2), cellAt(5, 5)][j], { ...g, ghost: 1 }));
    for (const c of [cellAt(2, 2), cellAt(5, 1), cellAt(1, 1), cellAt(2, 5), cellAt(5, 4)]) put(c, { id: 'folk', nm: '睡着的人', asleep: 1 });
  },
  aim(f) { const A = packed(f, [0, 1, 2, 3, 4, 5].map(x => colCells(x, 0, 6)))[0]; return { sign: 'open', n: '钟响了', d: '钟响了一声，那一列的人一起往下滑了两格', cells: A.C, k: 'ward', t: 11, col: colOf(A.C[0]) }; },
  foe(K, f, i, log) { const A = QI.xm1b.aim(f); return strike(K, f, 0, { ...A, after: (K, f, E) => { xmFlow(f, a => colOf(a.u.cell) === A.col, 2, E); } }, log); },
  round(K, f, say) { const E = { x: [], hits: [], pop: [] }; xmFlow(f, () => true, 1, E); say('街上的人往钟那边又走了一格。', { x: E.x, t: 6 }); f.qs.hand = 0; },
  acts(f) {
    const near = adjacentTiles(f.cell), sl = f.kids.filter(k => !k.gone && k.asleep && near.includes(k.cell)), gh = f.kids.filter(k => k.ghost && near.includes(k.cell)), L = [];
    if (sl.length) L.push({ id: 'wake', n: '推醒他', d: '自己人醒了就跟着你走，别人醒了站在原地不动，拉得住旁边的人', fee: 2, cells: sl.map(k => k.cell), k: 'ward', t: 11, run(K, f, cell) { const k = f.kids.find(q => !q.gone && q.asleep && q.cell === cell); k.asleep = 0; f.qs.woke++; if (k.pal === undefined) return '你把他摇醒了。他揉揉眼睛，问你这是哪儿'; k.gone = 1; const p = f.pals[k.pal]; p.off = 0; p.cell = cell; return `你在${k.nm}耳边喊了一声，他打了个哈欠，睁开了眼睛`; } });
    if (oursOf(f).length > 1 || f.kids.some(k => !k.gone && !k.asleep && !k.ghost && near.includes(k.cell))) L.push({ id: 'hand', n: '手拉手', d: '这一轮你和醒着的队友都不会让人流带走', fee: 1, k: 'ward', t: 8, run(K, f) { f.qs.hand = 1; return '你们手拉手站成了一排'; } });
    if (gh.length) L.push({ id: 'tale', n: '告诉他后来的事', d: '死去的人站在路边等着听，听完推你一把，下一轮多两点行动力', fee: 1, k: 'ward', t: 12, run(K, f) { const g = gh[0]; f.apCarry = (f.apCarry || 0) + 2; g.told = 1; f.qs.told = (f.qs.told || 0) + 1; return `${g.nm}问你后来呢。你讲给他听，他笑了笑，在你背上推了一把`; } });
    return L;
  },
  over: f => f.hp <= 0 ? -1 : cellGap(f.cell, cellAt(0, 0)) < 2 ? (f.qs.temple = 1) : f.r > 4 ? 1 : 0,
  pan: f => slots([{ id: 'stop', n: '他的手停住了', k: 1 + (f.qs.temple ? 3 : 0) + f.qs.woke + (f.qs.told || 0), t: 12 }, { id: 'miss', n: '刀落偏了', k: 4, t: 8 }, { id: 'fall', n: '刀落了下去', k: 7 - f.qs.woke + f.qs.lost, t: 1, bad: 1, rest: 1 }]),
  lean: f => -.09 * cellGap(f.cell, cellAt(0, 0)) - (f.qs.temple ? 0 : .02 * rowOf(f.cell)),
};
// 人流往下带。拉着手的、旁边站着死去的人的，不动
function xmFlow(f, who, n, E) {
  const gh = f.kids.filter(k => k.ghost && !k.gone).map(k => k.cell), up = f.kids.filter(k => !k.gone && !k.asleep && !k.ghost).map(k => k.cell);
  const A = fieldUnits(f).filter(a => a.enemy === undefined && !a.u.ghost && who(a)).sort((a, b) => rowOf(b.u.cell) - rowOf(a.u.cell));
  for (const a of A) { const u = a.u, kid = a.kid !== undefined; if (kid && !u.asleep) continue; if (gh.some(g => cellGap(g, u.cell) < 2) || !kid && (f.qs.hand || up.some(g => cellGap(g, u.cell) < 2)) || kid && up.some(g => cellGap(g, u.cell) < 2)) continue;
    const k = shove(f, u, 0, 1, n); if (kid && (rowOf(u.cell) === 7 || k < n && f.land[u.cell + 6] === 'Z' || k < n && u.cell + 6 === f.foes[0].cell)) { u.gone = 1; f.qs.lost++; E.x.push(u.pal === undefined ? '一个人走进了钟里' : u.nm + '走进了钟里'); } }
}

/* ---------- 宿傩 ---------- */
// 他给每个人算一个数，谁的数大就直着朝谁走，路上那条线上的人都挨一刀。五轮里在他身上留下三样：断一只手，封住领域，叫惠睁开一只眼
const XM_SEE = { yuji: 3, toji: 4, nobara: 2, tsumiki: 5, maki: 1 };
QI.xm2 = { ...XM, n: '新宿南口外', short: '他在挑人', scene: 'south2', turns: 5, goal: '在他身上留下三样伤', stand: [cellAt(2, 1)],
  land: () => ({ [cellAt(0, 3)]: 'U', [cellAt(1, 3)]: 'U', [cellAt(4, 3)]: 'U', [cellAt(5, 3)]: 'U', [cellAt(0, 6)]: 'S' }),
  open(f) { Object.assign(f.qs, { hand: 0, seal: 0, eye: 0, hp0: f.foes[0].hp, bled: '' }); },
  want(f) { const u = f.foes[0]; return oursOf(f).map(t => ({ ...t, v: (t.me ? f.mine : t.u.lv) - cellGap(u.cell, t.u.cell) - (sightLine(f, u.cell, t.u.cell) ? 0 : 3) + (f.qs.bled === t.key ? 3 : 0) + (f.qs.first && t.me ? 4 : 0) })).sort((a, b) => b.v - a.v)[0]; },
  aim(f) {
    const u = f.foes[0], Q = f.qs; if (Q.bus === f.r) return { sign: 'two', n: '切车', d: '回身一挥手，朝他撞过来的公交车从车头到车尾齐齐分成两半，擦着他两边的肩膀滑了过去', cells: [], k: 'cut', t: 13 };
    if (!Q.seal && f.r % 3 === 0) return { sign: 'pray', n: '伏魔御厨子', d: '合掌展开了伏魔御厨子，他脚边两格之内的东西全成了碎末', cells: ringCells(u.cell, 2).filter(i => i !== u.cell), v: .4, k: 'dom', t: 13, thru: 1, dom: 1 };
    const t = QI.xm2.want(f); if (!t) return null; const go = walkTo(f, u, t.u.cell, 3); if (cellGap(go, t.u.cell) < 2) return { sign: 'open', n: '捌', d: `走到${t.me ? '你' : t.u.nm}跟前，把手按了下去`, go, cells: [t.u.cell], v: .46, prime: t.key, to: t.me ? '你' : t.u.nm, near: t, k: 'cut', t: 13, thru: 1 };
    return { sign: 'two', n: '解', d: '抬起两根手指划了一下，那条线上的东西全断成了两截', go, cells: rayCells(f, go, t.u.cell), v: .34, to: t.me ? '你' : t.u.nm, k: 'cut', t: 12, thru: 1 };
  },
  // 走到谁跟前，就转那个人在他身上留下了什么
  stake(K, f) { const A = QI.xm2.aim(f), t = A?.near; if (!t || f.qs.hand) return null; const s = clamp(Math.round(((t.me ? f.mine : t.u.lv) - 8) / 2), 0, 3); return { t: `${t.me ? '你' : t.u.nm}给他留下了什么`, n: A.n, d: A.d, L: slots([{ id: 'hand', n: '断他一只手', k: 1 + s, t: 13 }, { id: 'cut', n: '划开一道口子', k: 4, t: 9 }, { id: 'none', n: '什么都没留下', k: 5 - s, t: 3, rest: 1 }, { id: 'held', n: '让他攥住了', k: 2, t: 1, bad: 1 }]) }; },
  foe(K, f, i, log) {
    const Q = f.qs, u = f.foes[0], A = QI.xm2.aim(f), got = f.fate; f.fate = ''; if (!Q.hand && Q.hp0 - u.hp >= u.hpM * (Q.busN === f.r ? .06 : .12)) xmMark(f, 'hand', log, '他低头看了一眼，右手齐腕没了。他把断口凑到嘴边舔了一下，笑出了声。');
    if (A?.dom) { const T = oursOf(f).filter(t => cellGap(t.u.cell, u.cell) < 2); if (T.length > 1 || T.some(t => t.u.id === 'higuruma')) { xmMark(f, 'seal', log, `他两只手刚合到一半，${T.slice(0, 2).map(t => t.me ? '你' : t.u.nm).join('和')}一左一右撞在他胳膊上，把他的手掰开了。他甩甩手腕，今晚再也结不成印。`); Q.hp0 = u.hp; return true; } }
    const E = A && { ...A, up: got === 'held' ? 1.6 : got === 'hand' ? .5 : 1, after(K, f, E) { if (got === 'cut') { E.hits.push({ i: 0, v: hurtFoe(u, Math.round(u.hpM * .05)) }); Q.bled = A.prime; E.x.push('他脸上多了一道口子，血流进了嘴里'); } if (Q.bus === f.r) for (const q of landCells(f, 'H')) delete f.land[q]; } };
    strike(K, f, 0, E, log); if (got === 'hand') xmMark(f, 'hand', log, '那一刀落下来的时候，他的手也跟着掉在了地上。'); Q.hp0 = u.hp; return true;
  },
  round(K, f, say) { const u = f.foes[0]; if (!f.qs.seal && fieldUnits(f).some(a => a.u.id === 'higuruma' && a.pal !== undefined && colOf(a.u.cell) === colOf(u.cell) && rowOf(a.u.cell) > rowOf(u.cell))) { f.qs.seal = 1; say('日车宽见在他正前方站满了一轮，木槌敲了下去，没收了他的领域。', { t: 13, big: 1 }); } },
  acts(f) {
    const near = adjacentTiles(f.cell), u = f.foes[0], L = [], bus = near.filter(i => f.land[i] === 'U');
    if (bus.length) L.push({ id: 'bus', n: '开公交车撞他', d: '他得停下来切车，这一轮谁都不挨打，他的手也收不回来，更容易砍断', fee: 3, k: 'hit', t: 12, run(K, f) { const s = colOf(bus[0]) < 2 ? [0, 1] : [4, 5]; for (const x of s) delete f.land[cellAt(x, 3)]; f.qs.bus = f.qs.busN = f.r; return '你爬进驾驶座，拧着了火，把油门踩到底，公交车拖着一路火星朝他冲了过去'; } });
    if (!f.qs.eye && near.includes(u.cell)) L.push({ id: 'call', n: '喊伏黑惠', d: '冲着他喊惠的名字，惠听见了会睁开一只眼', fee: 2, k: 'ward', t: 12, ask: '里头那个人听见没有', spin: f => { const w = Math.max(0, ...f.pals.filter(p => p.hp > 0 && cellGap(p.cell, u.cell) < 3).map(p => XM_SEE[p.id] || 0)); return slots([{ id: 'yes', n: '睁开了一只眼', k: 3 + w, t: 13 }, { id: 'no', n: '没有动静', k: 6 - w, t: 3, rest: 1 }, { id: 'laugh', n: '宿傩笑了一声', k: 3, t: 1, bad: 1 }]); }, done(K, f, got, x, hits, e, cell) { if (got === 'yes') { f.qs.eye = 1; hits.push({ i: 0, v: hurtFoe(u, Math.round(u.hpM * .06)) }); return '他举着手停在半空，左边那只眼睛眨了一下，流下来一行眼泪。那只眼睛是惠的'; } if (got === 'no') return '你喊得嗓子都哑了，那张脸一动不动'; hits.push({ me: 1, v: hurtMe(f, Math.round(f.hpM * .12)) }); return '宿傩学着惠的嗓子答应了一声，抬脚把你踢了出去'; } });
    return [...L, ...leadAct(f, near)];
  },
  over: f => f.hp <= 0 ? -1 : f.qs.hand + f.qs.seal + f.qs.eye > 2 || f.foes[0].hp <= 0 || f.r > 5 ? 1 : 0,
  pan: f => xmSukPan(f.qs), mood: f => f.r > 3 ? 1 : 0, lean: f => .5 * (f.qs.hand + f.qs.seal + f.qs.eye),
};
const xmSukPan = Q => slots([{ id: 'head', n: '人头落地', k: 1 + 2 * (Q.hand || 0) + 2 * (Q.seal || 0) + (Q.beside ? 2 : 0), t: 13 }, { id: 'push', n: '惠把他推了出来', k: Q.eye ? 4 : 0, t: 12 }, { id: 'hold', n: '刀让他攥住了', k: 4, t: 3 }, { id: 'again', n: '他说再来', k: 7 - 2 * ((Q.hand || 0) + (Q.seal || 0) + (Q.eye || 0)), t: 1, bad: 1, rest: 1 }]);
const xmMark = (f, k, log, d) => { f.qs[k] = 1; if (log) log.push({ by: '', k: 'note', n: '', d, t: 13, big: 1, x: [], hits: [], pop: [], s: mark(f) }); };

/* ---------- 宿傩变回原身：三轮 ---------- */
// 他站着不走，领域从脚底下往外开，一轮大一圈。三轮打完你得站在他旁边
QI.xm2b = { ...XM, n: '两面宿傩', short: '四只手都抬着', scene: 'shrine', turns: 3, goal: '三轮打完的时候站在他旁边', me: cellAt(2, 7), pal: [cellAt(0, 6), cellAt(5, 6), cellAt(4, 7)], stand: [cellAt(2, 2)],
  land: () => ({ [cellAt(0, 4)]: 'H', [cellAt(5, 5)]: 'H', [cellAt(0, 7)]: 'S' }), open: f => { f.qs.ring = 0; f.foes[0].root = 1; },
  ring: r => [1, 3, 9][r - 1] || 9,
  aim(f) {
    const u = f.foes[0], T = oursOf(f), by = T.filter(t => cellGap(t.u.cell, u.cell) < 2); if (by.length) return { sign: 'fist', n: '四臂连拳', d: '四条胳膊一起抡了起来，贴着他的人全挨了好几拳', cells: ringCells(u.cell, 1).filter(i => i !== u.cell), v: f.qs.hand ? .12 : .18, k: 'hit', t: 13 };
    const S = T.map(t => rayCells(f, u.cell, t.u.cell)), A = packed(f, S)[0]; return A ? { sign: 'two', n: '解', d: '两根手指一划，那一条线从街头断到街尾', cells: A.C, v: .19, k: 'cut', t: 13, thru: 1 } : null;
  },
  foe(K, f, i, log) { return strike(K, f, 0, QI.xm2b.aim(f), log); },
  round(K, f, say) { const u = f.foes[0], n = QI.xm2b.ring(f.r), C = ringCells(u.cell, n), E = { x: [], hits: [], pop: [] }; f.qs.ring = n; if (f.qs.seal) return say('他合起手掌，什么都没有开出来，低头看了看自己的手。', { t: 8 }); for (const t of oursOf(f)) if (C.includes(t.u.cell)) qiHurt(K, f, 0, t, .08, E, { thru: 1 }); for (const k of standOf(f)) if (C.includes(k.cell)) { k.gone = 1; } say(n > 8 ? '领域盖住了整条街，雪还没有落到地上就成了粉末。' : '领域从他脚底下往外开了一圈，圈里的柏油路自己碎成了渣。', { ...E, t: 13, big: 1, fx: 'shrine' }); },
  acts: f => leadAct(f, adjacentTiles(f.cell)),
  over(f) { if (f.hp <= 0) return -1; if (f.foes[0].hp <= 0) return 1; f.qs.beside = cellGap(f.cell, f.foes[0].cell) < 2 ? 1 : 0; return f.r > 3 ? 1 : 0; },
  pan: f => xmSukPan(f.qs), mood: f => f.qs.ring || 0, lean: f => f.r > 2 ? -.12 * cellGap(f.cell, f.foes[0].cell) : 0,
};

/* ---------- 羂索和六辆冷藏车 ---------- */
// 他身上那具打空了，脑子掉在地上自己爬，爬进最近的满车，换一具身子又是满血。车门撞死了他就进不去
QI.xm3 = { ...XM, n: '停满冷藏车的街', short: '他看着他的车', scene: 'trucks', turns: 5, goal: '让他没有身子可换，踩住他的脑子', stand: [cellAt(2, 1), cellAt(3, 1)],
  land(f) { const n = f.qs?.full ?? 4, C = [cellAt(0, 1), cellAt(5, 1), cellAt(0, 3), cellAt(5, 3), cellAt(0, 5), cellAt(5, 5)], L = {}; C.forEach((c, i) => L[c] = i < n ? 'B' : 'V'); return L; },
  open(f) { const [k, b] = f.foes; k.hpM = k.hp = Math.round(k.hpM * .42); b.nm = '羂索的脑子'; b.hpM = b.hp = Math.max(1, Math.round(k.hpM * .2)); xmHide(b); Object.assign(f.qs, { body: 1, touch: '', jam: 0 }); },
  aim(f, i) {
    const u = f.foes[i], Q = f.qs;
    if (i) { const full = landCells(f, 'B'), fell = f.kids.filter(k => k.mate && !k.gone).map(k => k.cell), to = (full.length ? full : fell).sort((a, b) => cellGap(a, u.cell) - cellGap(b, u.cell))[0]; if (to === undefined) return { sign: 'idle', n: '乱爬', d: '脑子在地上转了两圈，哪扇门都进不去', cells: [], k: 'ward', t: 6 }; const go = walkTo(f, u, to, 3); return { sign: 'idle', n: '爬', d: '脑子贴着地往前爬，拖出一道湿印子', go, cells: [], in: cellGap(go, to) < 2 ? to : undefined, k: 'ward', t: 9 }; }
    const T = oursOf(f), t = T.find(q => q.key === Q.touch) || T.map(q => ({ ...q, v: cellGap(q.u.cell, u.cell) })).sort((a, b) => a.v - b.v)[0]; if (!t) return null; const go = walkTo(f, u, t.u.cell, 2);
    if (f.r % 2) return { sign: 'open', n: '反重力机构', d: '张开五指往下一按，那一片地全陷了下去', go, cells: ringCells(t.u.cell, 1), v: .2, to: t.me ? '你' : t.u.nm, k: 'smash', t: 11, after(K, f, E) { for (const q of oursOf(f)) if (cellGap(q.u.cell, t.u.cell) < 2) q.u.pinUntil = f.r + 1; E.x.push('让重力压住的人下一轮走不动'); } };
    return { sign: 'fist', n: '咒灵群', d: '攥紧拳头往前一送，几十只咒灵顺着一条直线冲了出去', go, cells: rayCells(f, go, t.u.cell), v: .26, to: t.me ? '你' : t.u.nm, k: 'hit', t: 11 };
  },
  foe(K, f, i, log) {
    const [k, b] = f.foes, Q = f.qs, A = QI.xm3.aim(f, i); if (!i) { if (k.hp > 0) { strike(K, f, 0, A, log); Q.touch = ''; } return true; }
    if (b.off || b.hp <= 0) return true; if (A.in === undefined) return strike(K, f, 1, A, log);
    b.cell = A.go; const mate = f.kids.find(q => q.mate && !q.gone && q.cell === A.in); xmHide(b); Q.body++; k.hp = k.hpM; k.off = 0; k.cell = mate ? A.in : b.cell; if (mate) { mate.gone = 1; k.nm = '穿着' + mate.nm + '的羂索'; } else { f.land[A.in] = 'V'; k.nm = '羂索'; }
    if (log) log.push({ by: 'foe', i: 0, n: '换一具身子', d: mate ? `的脑子爬进了${mate.nm}的额头。${mate.nm}坐了起来，活动了两下手指，拿他的嗓子跟你说，这副身子还热着` : '的脑子钻进了冷藏车。车门从里头推开，下来一个没见过的人，一边走一边扣扣子', k: 'heal', t: 13, big: 1, x: ['血又是满的'], hits: [], pop: [], s: mark(f) }); return true;
  },
  acts(f) {
    const near = adjacentTiles(f.cell), L = [], B = near.filter(i => f.land[i] === 'B'), b = f.foes[1];
    if (!b.off && b.hp > 0 && near.includes(b.cell)) L.push({ id: 'step', n: '踩下去', d: '抬脚踩他的脑子', fee: 2, k: 'hit', t: 13, ask: '踩着没有', spin: f => slots([{ id: 'yes', n: '踩着了', k: 4 + f.qs.jam, t: 13 }, { id: 'slip', n: '滑出去两格', k: 5 - f.qs.jam, t: 4, rest: 1 }, { id: 'bite', n: '咬住了鞋', k: 2, t: 2, bad: 1 }, { id: 'pick', n: '有人把它捡起来', k: palsUp(f).length ? 1 : 0, t: 1, bad: 1, white: 1 }]), done(K, f, got, x, hits) { if (got === 'yes') { b.hp = 0; f.qs.done = 1; return '你一脚踩了下去，脚底下像踩烂了一个熟透的柿子'; } if (got === 'slip') { const far = battleTiles.filter(i => !taken(f).has(i) && cellGap(i, b.cell) === 2).sort((p, q) => cellGap(q, f.cell) - cellGap(p, f.cell))[0]; if (far !== undefined) b.cell = far; return '脑子从你脚底下滑了出去，溜出去两格'; } if (got === 'bite') { hits.push({ me: 1, v: hurtMe(f, Math.round(f.hpM * .1)) }); f.pinUntil = f.r + 1; return '脑子上那张嘴咬住了你的鞋，怎么甩都甩不掉'; } const j = palsUp(f).sort((p, q) => cellGap(f.pals[p].cell, b.cell) - cellGap(f.pals[q].cell, b.cell))[0], p = f.pals[j]; xmHide(b); p.off = 1; p.gone = 1; const k = f.foes[0]; k.off = 0; k.hp = k.hpM; k.cell = p.cell; k.nm = '穿着' + p.nm + '的羂索'; f.qs.body++; return `${p.nm}弯下腰，把它捡了起来，捧到自己额头上。他再抬起头的时候，额头上多了一道缝`; } });
    if (B.length) L.push({ id: 'jam', n: '把车门撞死', d: '这辆车他就进不去了，不过他会冲着你来', fee: f.qs.keys ? 1 : 3, cells: B, k: 'hit', t: 9, run(K, f, cell) { f.land[cell] = 'J'; f.qs.jam++; f.qs.touch = 'me'; return f.qs.keys ? '你拿那串钥匙把车门锁上了，钥匙断在了锁眼里' : '你把车门撞得陷了进去，里头有什么东西跟着响了一声'; } });
    return [...L, ...leadAct(f, near)];
  },
  over(f, K, log) {
    if (f.hp <= 0) return -1; const [k, b] = f.foes; if (f.qs.done) return 1;
    if (k.hp <= 0 && !k.off) { k.off = 1; xmShow(b, k.cell); b.hp = b.hpM; if (log) log.push({ by: '', k: 'note', n: '', d: '那具身子跪了下去，头盖骨自己掀开，一团粉红色的东西掉在雪地上，长着一张嘴。', t: 13, big: 1, x: [], hits: [], pop: [], s: mark(f) }); }
    if (b.hp <= 0 && !b.off) { f.qs.done = 1; return 1; } return f.r > 5 ? 1 : 0;
  },
  pan: f => slots([{ id: 'dead', n: '再也没有动', k: f.qs.done ? 9 : 1 + f.qs.jam, t: 13 }, { id: 'crawl', n: '少了一小块', k: 3, t: 6 }, { id: 'you', n: '他看上了你', k: f.qs.done ? 0 : 3 + f.qs.body - f.qs.jam, t: 1, bad: 1, rest: 1 }]),
  mood: f => f.foes[0].hp > 0 ? 0 : 1, lean: f => { const b = f.foes[1]; return b.hp > 0 && !b.off ? .5 - .12 * cellGap(b.cell, f.cell) : f.qs.done ? 1 : -.1 * f.qs.body; },
};

/* ---------- 全国人怕出来的咒灵 ---------- */
// 六十米高，图上只有一只脚，落脚的地方先黑下来。屏幕亮着它就接着长。讲自己丢人的事把满街的人逗笑，它就缩一截
QI.xm4 = { ...XM, n: '新宿东口', short: '脚抬着', scene: 'east', turns: 5, goal: '把满街的人逗笑，笑到它变小', stand: [cellAt(1, 1)],
  land: () => ({ [cellAt(0, 0)]: 'T', [cellAt(3, 0)]: 'T', [cellAt(5, 0)]: 'T', [cellAt(3, 4)]: 'N', [cellAt(0, 7)]: 'S' }),
  open(f) { const u = f.foes[0]; if (f.qs.face) u.nm = f.qs.face; Object.assign(f.qs, { size: 4, laugh: 0, grow: 0 }); u.tough = .3; u.root = 1; f.kids = [[1, 3], [4, 3], [0, 4], [5, 5], [2, 4], [4, 6], [1, 6], [5, 2]].map(([x, y], i) => ({ id: 'folk', nm: '路人', cell: cellAt(x, y), hp: 1, hpM: 1 })); xmFoot(f, u.cell); f.qs.next = xmStomp(f); f.kids = f.kids.filter(k => !xmPad(4, u.cell).includes(k.cell)); },
  aim(f) { return f.qs.next ? { sign: 'foot', n: '踩下来', d: '抬起脚踩了下来，整条街跳了一下，橱窗的玻璃一块接一块往下掉', cells: f.qs.next, v: clamp(.28 + .03 * f.qs.grow, .28, .5), k: 'smash', t: 13 } : null; },
  foe(K, f, i, log) { const A = QI.xm4.aim(f), u = f.foes[0]; wipe(f, 'X'); return strike(K, f, 0, A && { ...A, before() { }, after(K, f, E) { clearOff(f, A.cells); u.cell = A.cells[0]; xmFoot(f, u.cell); f.qs.next = null; if (f.land[cellAt(3, 4)] !== 'N' && f.qs.van !== 1) { f.qs.van = 1; E.x.push('采访车让它踩扁了'); } } }, log); },
  round(K, f, say) { const n = landCells(f, 'T').length; if (n) { f.qs.grow += n; say(`${n > 2 ? '三块' : n > 1 ? '两块' : '一块'}大屏幕还在放录像，满街的人抬头看着，它又高了一截。`, { t: 9 }); } f.qs.next = xmStomp(f); },
  acts(f) {
    const near = adjacentTiles(f.cell), u = f.foes[0], L = [], T = near.filter(i => f.land[i] === 'T');
    if (near.some(i => f.land[i] === 'N')) L.push({ id: 'joke', n: '讲一件丢人的事', d: '拿采访车的喇叭，讲你这一局自己转砸过的事，越丢人越好笑', fee: 2, k: 'ward', t: 12, ask: '满街的人笑没笑', spin: f => { const s = clamp((f.qs.shame || 2) - (f.qs.told || 0) + (f.qs.warm || 0), 0, 6); return slots([{ id: 'all', n: '笑成一片', k: 2 + s, t: 13 }, { id: 'one', n: '有人噗嗤一声', k: 4, t: 8 }, { id: 'none', n: '没人敢笑', k: 5 - s, t: 2, rest: 1 }, { id: 'kid', n: '小孩问真的吗', k: 1, t: 5, white: 1 }]); }, done(K, f, got, x, hits) { f.qs.told = (f.qs.told || 0) + 1; if (got === 'none') return '喇叭里全是你自己的回声。满街的人看着你，没有一个敢出声'; if (got === 'one') { f.qs.warm = (f.qs.warm || 0) + 2; return '人堆里有人噗嗤一声，赶紧捂住了嘴。旁边的人肩膀也在抖'; } if (got === 'kid') { f.qs.warm = (f.qs.warm || 0) + 3; return '一个小孩抬头问你，真的吗？你说真的。他想了想，自己先笑了'; } f.qs.laugh++; f.qs.warm = 0; const z = f.qs.size = { 4: 2, 2: 1, 1: 0 }[f.qs.size]; u.tough = { 2: .7, 1: 1.2 }[z] || 1; wipe(f, 'X'); if (z) xmFoot(f, u.cell); hits.push({ i: 0, v: hurtFoe({ ...u, tough: 0 }, 0) || Math.round(u.hpM * .2) }); u.hp = Math.max(z ? 1 : 0, u.hp - Math.round(u.hpM * .2)); if (f.qs.next) f.qs.next = f.qs.next.slice(0, z || 1); return '不知道谁先笑的，整条街笑成了一片，它矮下去一大截，脚缩得只剩原来的一半'; } });
    if (T.length) L.push({ id: 'dark', n: '推倒大屏幕', d: '屏幕黑了，它就不再接着长', fee: 3, cells: T, k: 'hit', t: 9, run(K, f, cell) { f.land[cell] = 'R'; return '你把大屏幕推了下来，录像停在五条悟抬手的那一帧，黑了'; } });
    return [...L, ...leadAct(f, near)];
  },
  folk: (f, k, E) => { k.gone = 1; f.qs.dead = (f.qs.dead || 0) + 1; E.x.push('有人没有跑开'); },
  over: f => f.hp <= 0 ? -1 : f.qs.size === 0 || f.foes[0].hp <= 0 || f.r > 5 ? 1 : 0,
  pan: f => slots([{ id: 'ash', n: '散成一街的灰', k: 1 + 2 * f.qs.laugh + (f.foes[0].hp <= 0 ? 5 : 0), t: 13 }, { id: 'small', n: '缩成小孩那么大', k: 2 + f.qs.laugh, t: 11 }, { id: 'name', n: '低头叫出你的名字', k: 8 - 3 * f.qs.laugh + (f.qs.dead || 0), t: 1, bad: 1, rest: 1 }]),
  mood: f => (f.qs.size ?? 4) + landCells(f, 'T').length * 10, lean: f => f.land[cellAt(3, 4)] === 'N' ? -.05 * cellGap(f.cell, cellAt(3, 4)) + .12 * Math.min(4, f.qs.warm || 0) : 0,
};
const xmPad = (z, c) => { const x = Math.min(colOf(c), z > 1 ? 4 : 5), y = Math.min(rowOf(c), z > 3 ? 6 : 7); return z > 3 ? [cellAt(x, y), cellAt(x + 1, y), cellAt(x, y + 1), cellAt(x + 1, y + 1)] : z > 1 ? [cellAt(x, y), cellAt(x + 1, y)] : [cellAt(x, y)]; };
function xmFoot(f, c) { const P = xmPad(f.qs.size, c); f.foes[0].cell = P[0]; for (const i of P.slice(1)) if (!f.land[i]) f.land[i] = 'X'; }
// 落脚的地方：哪儿人多往哪儿踩，提前一轮就黑下来
function xmStomp(f) { const z = f.qs.size; if (!z) return null; const S = []; for (const i of battleTiles) if (rowOf(i) > 1) { const P = xmPad(z, i); if (P[0] === i && !P.some(q => f.land[q] && f.land[q] !== 'X' && f.land[q] !== 'R')) S.push(P); } return packed(f, S)[0]?.C || null; }

/* ---------- 你当宿傩 ---------- */
// 你站在最上面正中间，就是别的局里宿傩站的地方。想找最强的人打的，一个接一个上来，每两轮来一个，不管前一个倒没倒。你一个人，一条血打到底
// 谁会来是个池子（XM_KING），这一局活到最后又有理由找你打的才来。加一个人就往池子里加一条：他眼下要干什么 aim，留到最后变成什么样 last
const XM_KING = {
  ryu: { say: '石流龙叼着烟站在街尾，说可算等到一道甜点了。', down: '石流龙仰面躺在路上，说这回总算吃饱了。',
    aim(f, u, L) { const x = colOf(f.cell), go = Math.abs(colOf(u.cell) - x) < 3 && !taken(f, u).has(cellAt(x, rowOf(u.cell))) ? cellAt(x, rowOf(u.cell)) : u.cell, on = colOf(go) === x, C = on ? (L ? [x - 1, x, x + 1].filter(q => q >= 0 && q < 6) : [x]).flatMap(q => colCells(q)) : []; return { sign: 'fist', n: on ? '咒力炮' : '往你那一列挪', d: on ? '从街尾一炮轰了过来，那一整列的柏油路翻了个面' : '拖着步子往旁边挪，头发里的炮口一直对着你', go, cells: C.filter(q => q !== go), v: on ? .22 : 0, k: on ? 'beam' : 'ward', t: 12 }; } },
  miyo: { say: '三代六十四光着膀子一路跑过来，问你是不是最强的那个，是就摔一跤。', down: '三代六十四坐在地上哈哈大笑，说这一跤值了。',
    aim(f, u, L) { const go = walkTo(f, u, f.cell, 3), near = cellGap(go, f.cell) < 2; return { sign: 'open', n: near ? '拉上土俵' : '跑过来', d: near ? '一把抱住你的腰，脚底下的柏油路变成了土俵，这上头谁都不许用术式' : '一边跑一边拍肚子', go, cells: near ? [f.cell] : [], v: near ? L ? .24 : .15 : 0, k: 'hit', t: 11, thru: 1, after(K, f) { if (near) { f.ring = f.r + (L ? 2 : 1); f.pinUntil = f.r + 1; } } }; } },
  daido: { say: '大道钢拎着刀走过来，说我就砍一刀，你看着办。', down: '大道钢看了看手里的刀，说断在你身上，不亏。', blind: 1,
    aim(f, u, L) { const go = walkTo(f, u, f.cell, 2), near = cellGap(go, f.cell) < 3; return { sign: 'idle', n: '提着刀', d: near ? '划了一刀。你什么都没有察觉到，低头才看见血' : '提着刀慢慢往前走', go, cells: near ? L ? ringCells(go, 2).filter(q => q !== go) : rayCells(f, go, f.cell).slice(0, 2) : [], v: near ? .3 : 0, k: 'cut', t: 12, thru: 1 }; } },
  dhruv: { say: '杜鲁夫坐在式神背上绕着街飞了一圈，说这座岛上只能有一个王。', down: '杜鲁夫的式神一只一只散了，他说下一回换我坐你那儿。',
    aim(f, u, L) { const a = rayCells(f, u.cell, f.cell), b = L ? battleTiles.filter(q => rowOf(q) === rowOf(f.cell)) : [], C = [...new Set([...a, ...b])]; return { sign: 'open', n: '轨迹', d: '两只式神一前一后飞了出去，飞过的地方留下一道亮线，慢慢往里收', cells: C, v: .1, k: 'hit', t: 11, after(K, f) { const old = landCells(f, 'Y'); for (const q of C) if (!f.land[q]) f.land[q] = 'Y'; if (old.length > 14) for (const q of old.slice(0, old.length - 14)) delete f.land[q]; } }; } },
  kashimo: { say: '鹿紫云一把铁棍往地上一杵，说我等这一天等了四百年。', down: '鹿紫云一身上的电灭了，他说原来最强的人长这个样子。',
    aim(f, u, L) { const go = walkTo(f, u, f.cell, 2), near = cellGap(go, f.cell) < 2, full = (f.qs.bolt || 0) > 1, C = full ? [f.cell] : near ? [f.cell] : rayCells(f, go, f.cell); return { sign: full ? 'pray' : 'fist', n: full ? '落雷' : '带电的铁棍', d: full ? '你身上的电满了，天上那道雷直直劈了下来' : '抡起铁棍捅了过来，你身上又多了一道电', go, cells: L ? [...new Set([...C, ...battleTiles.filter(q => rowOf(q) === rowOf(f.cell))])] : C, v: full ? .38 : .13, k: full ? 'bolt' : 'hit', t: 13, thru: 1, after(K, f, E) { f.qs.bolt = full ? 0 : (f.qs.bolt || 0) + (L ? 2 : 1); if (!full) E.x.push(`你身上有${CN[Math.min(3, f.qs.bolt)]}道电，满三道就落雷`); } }; } },
  naoya: { say: '禅院直哉整了整领子，说你站的那个地方，本来该是我的。', down: '禅院直哉趴在地上，眼睛还瞪着你脚底下那块地方。', twice: 1,
    aim(f, u, L) { const go = walkTo(f, u, f.cell, 5), near = cellGap(go, f.cell) < 2, run = f.movedRound === f.r; return { sign: 'open', n: '摸你一下', d: run ? '看准你刚才那一步，一眨眼绕到你前头，按了你两下' : '一眨眼到了你跟前，拿手掌按了你一下', go, cells: near ? [f.cell] : [], v: near ? (run ? .15 : .07) * (L ? 1.5 : 1) : 0, k: 'hit', t: 11, after(K, f, E) { if (near && run) E.x.push('你动一下，他就动两下'); } }; } },
  todo: { say: '东堂葵脱了上衣，问你喜欢什么样的女人，不等你答就拍了一下手。', down: '东堂葵倒下去的时候还在笑，说兄弟，你比谁都强。',
    aim(f, u, L) { const o = f.foes.filter(q => q !== u && !q.off && q.hp > 0 && !q.veil).sort((a, b) => cellGap(b.cell, f.cell) - cellGap(a.cell, f.cell))[0] || u; return { sign: 'pray', n: '不义游戏', d: `拍了一下手，你和${o === u ? '他' : o.nm}换了个位置，拳头跟着就到了`, cells: [], v: 0, k: 'hit', t: 12, before(K, f) { const c = f.cell; f.cell = o.cell; o.cell = c; }, after(K, f, E) { const g = walkTo(f, u, f.cell, 2); u.cell = g; if (cellGap(g, f.cell) < 2) qiHurt(K, f, f.foes.indexOf(u), { u: f, me: 1 }, L ? .2 : .12, E); } }; } },
  toji: { say: '街上多了一串脚印，没有人看见是谁踩的。', down: '伏黑甚尔从你背后栽了下来，手里的刀还攥着。', blind: 1, hide: 1,
    aim(f, u, L) { const go = walkTo(f, u, f.cell, 3), near = cellGap(go, f.cell) < 2; return { sign: 'idle', n: '不知道他在哪', d: near ? '从你背后的空处伸出一截刀，捅了进来' : '踩着雪往前走了几步', go, cells: near ? [f.cell] : [], v: near ? L ? .32 : .22 : 0, k: 'cut', t: 12, thru: 1, after(K, f) { u.veil = near ? 0 : 1; u.seen = f.r; if (!near) qiLeaf(f, u); else f.signs = []; } }; } },
};
QI.xm5 = { ...XM, n: '新宿大十字路口', short: '他在等你动手', scene: 'cross', turns: 14, alone: 1, goal: '一个人撑到他们全倒下', me: cellAt(2, 1), stand: [cellAt(2, 7), cellAt(5, 7), cellAt(0, 7), cellAt(4, 7), cellAt(1, 7)],
  land: () => ({}),
  open(f, c) {
    f.lost = { dom: 0, hand: 0, heal: 0 }; f.known = Object.entries(c.apPractice || {}).filter(([k]) => /^[mbw]?\w+$/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); Object.assign(f.qs, { beat: 0, bolt: 0, sat: 0, fooled: 0 });
    f.foes.forEach((u, i) => { u.hpM = Math.round(value(c, 'rush', 1) * (f.hard ? 18 : 13)); u.hp = u.hpM; u.F = Math.max(u.F, f.mine - 1); if (i) xmHide(u); });
  },
  left: f => f.foes.filter(u => !u.done).length,
  aim(f, i) { const u = f.foes[i], P = XM_KING[u.id]; return P ? P.aim(f, u, QI.xm5.left(f) < 2) : null; },
  foe(K, f, i, log) { const z = f.foes.find(u => u.fell && !u.done); if (z && f.fate) { const got = f.fate; f.fate = ''; xmTook(f, z, got, log); } const u = f.foes[i]; if (u.off || u.hp <= 0) return true; if (u.sit >= f.r) { if (log) log.push({ by: 'foe', i, n: '坐着', d: '还坐在路边看着你', k: 'ward', t: 4, x: [], hits: [], pop: [], s: mark(f) }); return true; } return strike(K, f, i, QI.xm5.aim(f, i), log); },
  // 倒下一个，看他从你身上带走什么，他那一份咒力归还站着的人
  stake(K, f, i) { const u = f.foes.find(u => u.fell && !u.done); return u && !f.fate ? { t: `${u.nm}从你身上带走了什么`, n: '最后一下', d: XM_KING[u.id].down, L: slots([{ id: 'hand', n: '一只手', k: f.lost.hand > 1 ? 0 : 3, t: 2, bad: 1 }, { id: 'dom', n: '你的领域', k: f.lost.dom ? 0 : 3, t: 1, bad: 1 }, { id: 'heal', n: '反转术式', k: f.lost.heal ? 0 : 3, t: 3, bad: 1 }, { id: 'none', n: '什么都没带走', k: 3, t: 12, rest: 1 }]) } : null; },
  come(f, log) { const u = f.foes.find(u => u.off && !u.done && !u.fell); if (!u) return; const j = f.foes.indexOf(u), no = taken(f); xmShow(u, QI.xm5.stand.concat(battleTiles.slice(-6)).find(q => !no.has(q))); u.here = f.r; if (XM_KING[u.id].hide) { u.veil = 1; qiLeaf(f, u); } if (XM_KING[u.id].twice) u.m = 2; if (log) log.push({ by: '', k: 'note', n: '', d: XM_KING[u.id].say, t: 13, big: 1, x: [], hits: [], pop: [], s: mark(f) }); if (f.foes[f.at].hp <= 0) f.at = j; },
  round(K, f, say) { for (const u of f.foes) if (XM_KING[u.id]?.hide && !u.off && u.hp > 0 && !u.veil && u.seen < f.r) { u.veil = 1; qiLeaf(f, u); } const up = f.foes.filter(u => !u.off && u.hp > 0).length, L = []; if (!up || f.r % 2 === 0) QI.xm5.come(f, L); if (f.hard && f.r % 4 === 3) QI.xm5.come(f, L); for (const e of L) say(e.d, { t: 13, big: 1 }); },
  acts(f) {
    const L = [], h = f.foes.find(q => !q.off && q.hp > 0 && q.veil), no = h && taken(f); if (h) L.push({ id: 'slash', n: '往空处砍一刀', d: '他要是正好在那儿，就藏不住了', fee: 2, cells: adjacentTiles(f.cell).filter(i => i === h.cell || !no.has(i)), k: 'hit', t: 9, run: qiSlash });
    const u = aimAt(f); if (u && !u.off && !u.veil && u.hp > 0 && !(u.sit >= f.r)) L.push({ id: 'dare', n: '问他配不配', d: `抱着胳膊站着不动，问${u.nm}一句你配吗。信了的坐下歇两轮，不信的更来劲`, fee: 3, k: 'ward', t: 9, ask: '他信不信', spin: f => { const w = clamp((f.qs.fame || 0) - f.qs.fooled * 2, 0, 4); return slots([{ id: 'yes', n: '他坐下了', k: 3 + w - f.qs.fooled, t: 12 }, { id: 'no', n: '更来劲了', k: 5 - w, t: 3, rest: 1 }, { id: 'see', n: '看穿了', k: 2 + f.qs.fooled * 2, t: 1, bad: 1 }]); }, done(K, f, got, x, hits) { f.qs.fooled++; if (got === 'yes') { u.sit = f.r + 1; return `${u.nm}打量了你半天，在马路牙子上坐了下来，说那我再等等`; } if (got === 'no') { u.F += .4; return `${u.nm}眼睛一下子亮了，说就等你这句话`; } hits.push({ me: 1, v: hurtMe(f, Math.round(f.hpM * .1)) }); return `${u.nm}笑了，说你腿在抖，抬手就是一下`; } });
    return L;
  },
  over(f, K, log) {
    if (f.hp <= 0) return -1;
    for (const u of f.foes) if (!u.off && u.hp <= 0 && !u.fell) { u.fell = 1; f.qs.beat++; if (f.last && K?.on?.[f.last]?.base && !f.known.includes(f.last)) f.known.push(f.last); const rest = f.foes.filter(q => !q.fell); for (const q of rest) { q.F += .7; const h = Math.round(q.hpM * .14); q.hpM += h; if (q.off) q.keep = (q.keep ?? q.hpM) + h; else q.hp += h; } if (log) log.push({ by: '', k: 'note', n: '', d: XM_KING[u.id].down + (rest.length ? '他身上那一份咒力飘了起来，钻进了还站着的人身上。' : ''), t: 13, big: 1, x: [], hits: [], pop: [], s: mark(f) }); if (!rest.length) u.done = 1; if (u.id === 'dhruv') wipe(f, 'Y'); }
    if (f.foes.every(u => u.fell)) return 1; if (f.foes.every(u => u.off || u.hp <= 0)) { for (const u of f.foes) if (u.fell && !u.done) xmTook(f, u, XM_TAKE[(f.r + f.qs.beat) % 4], log); QI.xm5.come(f, log); }
    return f.r > 14 ? -1 : 0;
  },
  pan: f => slots([{ id: 'stand', n: '你还站着', k: f.hp <= 0 ? 0 : 1 + 2 * f.qs.beat, t: 13 }, { id: 'sit', n: '坐在地上起不来', k: 3, t: 5 }, { id: 'fall', n: '他们又爬起来了', k: 8 - 2 * f.qs.beat, t: 1, bad: 1, rest: 1 }]),
  mood: f => f.qs.beat || 0, lean: f => .7 * f.qs.beat - .25 * (f.lost.dom + f.lost.hand + f.lost.heal) - .3 * sum(f.foes.filter(u => !u.off && u.hp > 0).map(u => u.hp / u.hpM)) - .05 * Math.min(6, ...f.foes.filter(u => !u.off && u.hp > 0).map(u => cellGap(u.cell, f.cell))),
};
const XM_TAKE = ['none', 'hand', 'heal', 'dom'];
function xmTook(f, u, got, log) { u.done = 1; if (got === 'hand') f.lost.hand++; else if (got !== 'none') f.lost[got] = 1; const d = { hand: `${u.nm}倒下以前那一下，把你一只手打断了，往后每轮少一点行动力。`, dom: `${u.nm}倒下以前那一下，把你结印的手指打折了，领域开不出来了。`, heal: `${u.nm}倒下以前那一下，打坏了你脑子里管反转术式的地方，伤口长不回来了。`, none: `${u.nm}倒下以前那一下，擦着你的脸过去了，什么都没带走。` }[got]; if (log) log.push({ by: '', k: 'note', n: '', d, t: got === 'none' ? 12 : 2, big: 1, x: [], hits: [], pop: [], s: mark(f) }); }

/* ---------- 五条悟 ---------- */
// 打不过，也走不近。五轮之内把一句话送到他跟前。苍会把一整列拽过去，弱的人正好借他的手
QI.xm6 = { ...XM, n: '下着雪的空街', short: '他要从这条街走过去', scene: 'snow', turns: 5, goal: '五轮之内走到他跟前，把那句话说出来', me: cellAt(2, 7), pal: [cellAt(1, 6), cellAt(4, 6), cellAt(3, 7)], stand: [cellAt(2, 2)],
  land: () => ({ [cellAt(0, 4)]: 'P', [cellAt(5, 4)]: 'P' }), open: f => { Object.assign(f.qs, { said: 0, hit: 0 }); f.foes[0].wall = 1; },
  // 两格以里自己走不进去，得一步一步往前挤。家入硝子不受拦
  deny: (f, u) => u.id === 'shoko' || f.qs.open === f.r || !(u === f || f.pals.includes(u)) ? [] : ringCells(f.foes[0].cell, 2).filter(i => i !== u.cell),
  palTurn(K, f, i, log) { const p = f.pals[i]; if (p.hp <= 0 || p.off) return true; p.movedRound = undefined; return true; },
  aim(f) {
    const u = f.foes[0], Q = f.qs; if (Q.guard === f.r) return { sign: 'idle', n: '看着你', d: '偏过头看着你，你那一下停在他身前一寸的地方，这一轮他没有顾上别人', cells: [], k: 'ward', t: 9 };
    if (f.r > 4) return { sign: 'pray', n: '无量空处', d: '合上了手掌，雪停在了半空', cells: battleTiles.slice(), k: 'dom', t: 13, end: 1 };
    const C = [0, 1, 2, 3, 4, 5].map(x => colCells(x, 2, 7)), A = packed(f, C)[0];
    if (f.r % 3 === 1) return { sign: 'open', n: '苍', d: '张开五指往回一收，那一整列的人连着地上的雪一起飞了过去', cells: A.C, v: .07, thru: 1, k: 'pull', t: 12, after(K, f, E) { for (const t of oursOf(f).filter(q => colOf(q.u.cell) === colOf(A.C[0])).sort((a, b) => rowOf(a.u.cell) - rowOf(b.u.cell))) { const n = shove(f, t.u, 0, -1, 3); if (n) E.x.push((t.me ? '你' : t.u.nm) + `被拽过去${'零一两三'[n]}格`); } } };
    if (f.r % 3 === 2) { const x = clamp(colOf(u.cell), 1, 4), W = [x - 1, x, x + 1].flatMap(q => colCells(q, rowOf(u.cell) + 1, 7)); return { sign: 'fist', n: '赫', d: '攥起拳头往前一送，面前三列的人全飞了出去', cells: W, v: .18, thru: 1, k: 'push', t: 12, after(K, f, E) { for (const t of oursOf(f).filter(q => W.includes(q.u.cell)).sort((a, b) => rowOf(b.u.cell) - rowOf(a.u.cell))) shove(f, t.u, 0, 1, 3); E.x.push('正面的人被推出去好几格'); } }; }
    return { sign: 'two', n: '茈', d: '竖起两根手指，那一列从街头到街尾什么都没有剩下', cells: A.C, v: .5, thru: 1, k: 'beam', fx: 'purple', t: 13, after(K, f) { for (const q of A.C) if (f.land[q] === 'P') delete f.land[q]; } };
  },
  foe(K, f, i, log) { const A = QI.xm6.aim(f); strike(K, f, 0, A, log); if (A?.end) f.qs.end = 1; return true; },
  acts(f) {
    const u = f.foes[0], g = cellGap(f.cell, u.cell), near = adjacentTiles(f.cell), L = [], sh = f.pals.find(p => p.id === 'shoko' && p.hp > 0 && cellGap(p.cell, u.cell) < 2), go = g > 1 && g < 4 ? near.filter(i => cellGap(i, u.cell) === g - 1 && !taken(f).has(i)) : [];
    if (g < 2 || sh) L.push({ id: 'say', n: '把那句话说出来', d: '夏油杰临死前跟你说的那句话，你一直没有机会告诉他', fee: 2, k: 'ward', t: 13, run(K, f) { f.qs.said = 1; const w = f.qs.word; return (sh && g > 1 ? w ? `家入硝子走到他面前，替你说，${w}。` : '家入硝子走到他面前，把那句话替你说了。' : w ? `你说，${w}。` : '你把那句话说了。') + '他抬起来的手停在半空，雪一片一片落在他手背上，没有再滑开'; } });
    if (go.length) L.push({ id: 'press', n: '往前挤一步', d: '越靠近他走得越慢', fee: g > 2 ? 2 : 4, cells: go, k: 'ward', t: 9, run(K, f, cell) { f.cell = cell; return g > 2 ? '你顶着看不见的东西往前挤了一步，鞋底在雪地上打滑' : '你把整个人都压了上去，一寸一寸往前蹭，鼻尖快要碰到他了'; } });
    if (rowOf(f.cell) < 6 && f.mine > 6) L.push({ id: 'draw', n: '朝他动手', d: '他得分心接你这一下，这一轮顾不上别人，不过他会更认真', fee: 3, k: 'hit', t: 11, run(K, f) { f.qs.guard = f.r; f.qs.hit++; return '你抬手朝他打了过去，那一下在他身前一寸停住了'; } });
    return [...L, ...leadAct(f, near)];
  },
  over: f => f.hp <= 0 || f.qs.end ? -1 : f.qs.said ? 1 : f.r > 5 ? -1 : 0,
  pan: f => slots([{ id: 'stop', n: '他把手放下了', k: 3 + (f.qs.kind || 0) + (f.qs.said ? 2 : 0), t: 13 }, { id: 'name', n: '叫了一声杰', k: 3, t: 11 }, { id: 'deaf', n: '当没听见', k: 3, t: 4, rest: 1 }, { id: 'hand', n: '朝你抬起手', k: 3 + f.qs.hit - (f.qs.said ? 1 : 0), t: 1, bad: 1 }]),
  lean: f => f.qs.said ? 1 : -.16 * Math.min(cellGap(f.cell, f.foes[0].cell), ...f.pals.filter(p => p.id === 'shoko' && p.hp > 0).map(p => cellGap(p.cell, f.foes[0].cell) + .5)),
};
