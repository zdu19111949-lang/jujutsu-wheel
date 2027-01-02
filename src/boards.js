// 各章的棋盘。写法见 docs/boards.md，一张一条，加新的只往后添
Object.assign(LAND, { I: { n: '铁钟', r: 1, push: 1 }, O: { n: '脚手架', r: 1, push: 1 } });

/* ---------- 752 年，大佛睁眼 ---------- */
// 和尚拿着笔站在架子底下，一轮添一笔，添满五笔大佛就睁开眼。长屋王来抢那支笔，谁挡在他跟和尚中间他就先收拾谁
QI.bigbuddha = {
  n: '大佛殿', short: '他盯着那支笔', scene: 'bigbuddha', turns: 5, stay: 1, goal: '护着和尚画完五笔', me: cellAt(2, 3), pal: [cellAt(1, 2), cellAt(4, 2), cellAt(3, 4)], stand: [cellAt(2, 5)],
  land: () => ({ [cellAt(1, 1)]: 'O', [cellAt(4, 1)]: 'O' }), kids: () => [{ id: 'monk', nm: '画眼睛的和尚', cell: cellAt(3, 0) }],
  open: f => { Object.assign(f.qs, { pen: 0, miss: 0 }); },
  aim(f) {
    const u = f.foes[0], m = wardOf(f, 'monk'), T = oursOf(f); if (!m) return null; const go = walkTo(f, u, m.cell, 2), near = cellGap(go, m.cell) < 2;
    if (near && f.r % 2 === 0) return { sign: 'open', n: '抢笔', d: '伸出一只烂掉的手去抓那支笔，袖子里往下淌黑水', go, cells: ringCells(go, 1).filter(q => q !== go), v: .16, k: 'claw', t: 12 };
    // 和尚身边能站人的四格都站满了，他就够不着那支笔
    if (f.r % 3 === 0) return { sign: 'pray', n: '一城的疱疮', d: '张开嘴往外吐了一口气，那口气是青的，沾着谁，谁身上就起一层水泡', go, cells: ringCells(go, 2).filter(q => q !== go && q !== m.cell), v: .13, k: 'dark', t: 12, after(K, f, E) { for (const t of oursOf(f)) if (cellGap(t.u.cell, go) < 3) t.u.pinUntil = f.r + 1; E.x.push('起了水泡的人下一轮走不动'); } };
    const t = T.sort((a, b) => cellGap(a.u.cell, go) - cellGap(b.u.cell, go))[0]; return { sign: 'fist', n: '那碗药', d: '把毒死他一家人的那碗药泼了过来，泼到哪儿，哪儿的地板就穿一个洞', go, cells: rayCells(f, go, t ? t.u.cell : m.cell).filter(q => q !== m.cell), v: .2, k: 'hit', t: 11 };
  },
  foe(K, f, i, log) { return strike(K, f, 0, QI.bigbuddha.aim(f), log); },
  // 笔让他抢了，这一轮白画，和尚从地上捡起来接着画
  folk: (f, k, E) => { f.qs.skip = 1; f.qs.miss++; E.x.push('和尚手一抖，那一笔画歪了，他拿袖子擦掉重来'); },
  acts(f) {
    const near = adjacentTiles(f.cell), m = wardOf(f, 'monk'), L = [];
    if (near.some(i => f.land[i] === 'O')) L.push({ id: 'pole', n: '推倒脚手架', d: '几丈高的架子砸下去，压着的掉两成血，还得爬半天', fee: 3, cells: near.filter(i => f.land[i] === 'O'), k: 'smash', t: 10, run(K, f, cell, x, hits) { for (const a of topple(f, f.cell, cell, x)) if (a.enemy !== undefined) { hits.push({ i: a.enemy, v: hurtFoe(a.u, Math.round(a.u.hpM * .2)) }); a.u.pinUntil = f.r + 1; } return '你把脚手架推倒了，木头跟下雨一样往下掉'; } });
    if (m && near.includes(m.cell) && f.qs.held !== f.r) L.push({ id: 'hold', n: '扶住他的手', d: '替他把手腕托稳，这一轮多画一笔', fee: 4, k: 'ward', t: 13, run(K, f) { f.qs.held = f.r; f.qs.pen++; return '你托住了和尚的手腕，他一口气多画了一笔，大佛的眼皮动了一下'; } });
    return L;
  },
  round(K, f, say) { if (f.qs.skip) { f.qs.skip = 0; say('这一轮的墨全糟蹋了，和尚重新蘸了一笔。', { t: 3 }); return; } f.qs.pen++; say(f.qs.pen > 4 ? '最后一笔添上去，大佛睁开了眼睛，满殿的灯一起亮了。' : `和尚添上了第${CN[f.qs.pen]}笔，殿里亮了一点。`, { t: 11 }); },
  over: f => f.hp <= 0 ? -1 : f.qs.pen > 4 || f.foes[0].hp <= 0 ? 1 : f.r > 5 ? (f.qs.pen > 2 ? 1 : -1) : 0,
  pan: f => slots([{ id: 'gone', n: '他散了', k: 1 + Math.min(5, f.qs.pen) + (f.foes[0].hp <= 0 ? 2 : 0), t: 12 }, { id: 'me', n: '缠上了你', k: 2, t: 9, rest: 1 }, { id: 'loose', n: '不见了', k: 1 + Math.min(3, f.qs.miss), t: 3, bad: 1 }]),
  mood: f => f.qs.pen || 0, lean: f => { const u = f.foes[0], m = wardOf(f, 'monk'); return m ? -.05 * cellGap(f.cell, m.cell) - .05 * cellGap(f.cell, u.cell) + .2 * f.qs.pen : 0; },
};

/* ---------- 江户，大雨里的破庙 ---------- */
// 鹿紫云一每打中一个人，那人身上就多一道电，攒满三道，轮末天上落雷，躲不开。铁钟搁在谁旁边，雷就先劈钟
QI.thunder = {
  n: '下着大雨的破庙', short: '他拎着棍子看你', scene: 'ruin', turns: 5, stay: 1, goal: '撑满五轮，或者把他的棍子打飞', me: cellAt(2, 4), pal: [cellAt(1, 4), cellAt(4, 4), cellAt(3, 5)], stand: [cellAt(2, 1)],
  land: () => ({ [cellAt(3, 3)]: 'I' }), open: f => { Object.assign(f.qs, { bolt: 0, rung: 0 }); },
  aim(f, i) {
    if (i) return null; const u = f.foes[0], T = oursOf(f), V = t => t.u.volt || 0, t = T.sort((a, b) => V(b) - V(a) || cellGap(a.u.cell, u.cell) - cellGap(b.u.cell, u.cell))[0]; if (!t) return null; const go = walkTo(f, u, t.u.cell, 3), nm = t.me ? '你' : t.u.nm, near = cellGap(go, t.u.cell) < 2, zap = (K, f, E) => { for (const q of oursOf(f)) if (E.hits.some(h => q.me ? h.me : h.p === q.p)) q.u.volt = Math.min(3, (q.u.volt || 0) + 1); };
    if (f.r % 3 === 2) return { sign: 'open', n: '放电', d: '张开五指，一道白光顺着地上的雨水窜了过去', go, cells: rayCells(f, go, t.u.cell), v: .13, to: nm, k: 'beam', t: 12, after: zap };
    if (f.r % 3 === 0) return { sign: 'fist', n: '抡圆了', d: '把铁棍抡圆了，一圈的雨都让他甩成了平的', go, cells: ringCells(go, 1).filter(q => q !== go), v: .17, k: 'hit', t: 11, after: zap };
    return { sign: 'two', n: '当头一棍', d: near ? '一棍劈头盖脸砸了下来，棍子上缠着一圈一圈的电' : '踩着水冲了过来，铁棍拖在地上，拖出一溜火星', go, cells: near ? [t.u.cell] : [], v: near ? .21 : 0, to: nm, k: 'hit', t: 12, after: zap };
  },
  foe(K, f, i, log) { return strike(K, f, 0, QI.thunder.aim(f, 0), log); },
  acts(f) {
    const near = adjacentTiles(f.cell), L = [], B = near.filter(i => f.land[i] === 'I');
    if (B.length) L.push({ id: 'bell', n: '推铁钟', d: '钟往前滚一格，撞着人算你的。雷认铁，钟搁在谁旁边就先劈钟', fee: 2, cells: B, k: 'hit', t: 9, run(K, f, cell, x, hits) { const X = colOf(cell) * 2 - colOf(f.cell), Y = rowOf(cell) * 2 - rowOf(f.cell), to = onBoard(X, Y) ? cellAt(X, Y) : -1, h = f.foes.findIndex(u => u.hp > 0 && u.cell === to); if (h >= 0) { f.qs.rung++; hits.push({ i: h, v: hurtFoe(f.foes[h], Math.round(f.foes[h].hpM * .14)) }); return '铁钟咣的一声撞在他身上，整座庙跟着嗡嗡地响'; } if (to < 0 || taken(f).has(to)) return '铁钟顶在那儿，推不动了'; delete f.land[cell]; f.land[to] = 'I'; return '你把铁钟往前推了一格，钟在石头地上磨出一道白印子'; } });
    if (f.volt) L.push({ id: 'mud', n: '在泥里打个滚', d: '滚一身泥，身上的电漏到地里去', fee: 2, k: 'ward', t: 8, run(K, f) { f.volt = 0; return '你在泥水里打了个滚，身上噼里啪啦响了一阵，头发不竖着了'; } });
    return L;
  },
  round(K, f, say) {
    const bells = landCells(f, 'I'), hot = oursOf(f).filter(t => (t.u.volt || 0) > 2); if (!hot.length) return say(['雨下得更大了，屋顶上的窟窿往下灌水。', '云里头滚过去一阵闷响，还没有落下来。', '你手背上的汗毛自己竖了起来。'][f.r % 3], { t: 6 });
    for (const t of hot) { t.u.volt = 0; const nm = t.me ? '你' : t.u.nm, b = bells.find(q => cellGap(q, t.u.cell) < 2 && f.land[q] === 'I'); if (b !== undefined) { f.land[b] = 'R'; f.qs.bolt++; say(`天上劈下来一道雷，冲着${nm}来的，半路拐了个弯，把旁边的铁钟劈成了两半。`, { t: 12 }); continue; } f.qs.bolt++; const v = Math.round(t.u.hpM * .34); if (t.me) hurtMe(f, v); else t.u.hp = Math.max(0, t.u.hp - v); say(`天上劈下来一道雷，正劈在${nm}头顶上，掉了${v}血，地上烧出一个黑圈。`, { t: 1 }); }
  },
  over: f => f.hp <= 0 ? -1 : f.foes[0].hp <= f.foes[0].hpM * .35 || f.r > 5 ? 1 : 0,
  pan: f => { const low = f.foes[0].hp <= f.foes[0].hpM * .35 ? 1 : 0; return slots([{ id: 'sign', n: '他在纸上签了名', k: 1, t: 6, rest: 1 }, { id: 'tear', n: '他把纸撕了', k: 2 + low * 3, t: 12 }, { id: 'back', n: '叫你练好了再来', k: 3, t: 9 }, { id: 'dead', n: '死在台阶上', k: low ? 2 : 1, t: 3 }]); },
  mood: f => f.qs.bolt || 0, lean: f => -.35 * (f.volt || 0) - (landCells(f, 'I').length ? .03 * cellGap(f.cell, landCells(f, 'I')[0]) : 0),
};
