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

/* ---------- 1582 年，本能寺 ---------- */
// 信长站在正当中，影子站在他背后。砍影子砍不动，得站到信长跟前逗他笑，他一笑影子就矮一截。火从外圈往里烧，铁炮一轮打两列，下一轮打哪两列先举起枪来给你看
QI.bonno = {
  n: '本能寺', short: '影子抬起了胳膊', scene: 'honnoji', turns: 4, stay: 1, goal: '四轮之内把他的影子笑没', me: cellAt(2, 4), pal: [cellAt(1, 3), cellAt(4, 3), cellAt(3, 4)], stand: [cellAt(2, 1)],
  land: () => ({}), kids: () => [{ id: 'nobuO', nm: '织田信长', cell: cellAt(2, 2) }],
  open: f => { const u = f.foes[0]; u.root = 1; Object.assign(f.qs, { tall: 3, joke: 0 }); QI.bonno.shade(f); },
  shade: f => { f.foes[0].tough = { 3: .22, 2: .45, 1: .8, 0: 1.35 }[f.qs.tall]; f.foes[0].nm = ['影子只剩一张皮', '矮了两截的影子', '矮了一截的影子', '第六天魔王'][f.qs.tall]; },
  aim(f, i) {
    if (i) return null; const S = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) S.push([...colCells(a), ...colCells(b)]); const A = packed(f, S)[0];
    if (f.r % 2 === 0) { const T = oursOf(f), t = T.map(q => ({ q, v: cellGap(q.u.cell, f.foes[0].cell) })).sort((a, b) => a.v - b.v)[0]?.q, C = t ? ringCells(t.u.cell, 1) : []; return { sign: 'fist', n: '影子按下来', d: '影子的手有半间屋子那么大，从梁上按了下来，柱子一根一根地响', cells: C.filter(q => q !== cellAt(2, 2)), v: .13 + .04 * f.qs.tall, k: 'smash', t: 13 }; }
    return { sign: 'two', n: '三排铁炮', d: '院子里的兵分成三排轮着放，那两列的纸门全打成了筛子', cells: A.C.filter(q => q !== cellAt(2, 2)), v: .19, thru: 1, k: 'beam', t: 12 };
  },
  foe(K, f, i, log) { return strike(K, f, 0, QI.bonno.aim(f, 0), log); },
  folk: () => { },
  acts(f) {
    const near = adjacentTiles(f.cell), L = [], beside = near.includes(cellAt(2, 2));
    if (beside && f.qs.tall > 0) L.push({ id: 'joke', n: '逗他笑', d: '站在他跟前讲一句，他一笑，背后那个影子就矮一截', fee: 2, k: 'ward', t: 12, ask: '信长笑没笑', spin: f => slots([{ id: 'yes', n: '他笑出了声', k: 4 + (f.qs.sake ? 2 : 0) + f.qs.joke, t: 13 }, { id: 'nose', n: '鼻子里哼了一声', k: 3, t: 8 }, { id: 'no', n: '没有笑', k: 3, t: 3, rest: 1 }, { id: 'cut', n: '他拔了刀', k: 2, t: 1, bad: 1 }]),
      done(K, f, got, x, hits) {
        if (got === 'yes') { f.qs.tall--; f.qs.joke = 0; QI.bonno.shade(f); return ['信长笑得直不起腰，影子像纸一样卷了起来，掉在了地上', '信长笑得拿扇子打你，影子缩到了门槛那么高', '信长笑了，说你这个人留着有用，影子矮下去一大截'][f.qs.tall]; }
        if (got === 'nose') { f.qs.joke += 2; return '信长鼻子里哼了一声，说接着讲，影子晃了一晃'; } if (got === 'no') { f.qs.joke++; return '信长看着你，一点都没有笑，火苗在他眼睛里一跳一跳的'; }
        hits.push({ me: 1, v: hurtMe(f, Math.round(f.hpM * .12)) }); return '信长说不好笑，拔刀就在你肩膀上来了一下，来完自己笑了，说这个好笑';
      } });
    if (f.qs.tall < 1 && f.qs.called !== f.r) L.push({ id: 'call', n: '喊作兵卫上', d: '安田作兵卫端着长枪守在走廊上，影子没有了，正是他的时候', fee: 3, k: 'cut', t: 12, run(K, f, cell, x, hits) { f.qs.called = f.r; hits.push({ i: 0, v: hurtFoe(f.foes[0], Math.round(f.foes[0].hpM * .3)) }); return '安田作兵卫从走廊那头一路冲了过来，长枪扎穿了三扇纸门，扎在了影子肚子上'; } });
    return L;
  },
  round(K, f, say) {
    if (f.r % 2) return; const n = f.r > 3 ? 1 : 0, C = battleTiles.filter(i => Math.min(colOf(i), 5 - colOf(i), rowOf(i), 5 - rowOf(i)) <= n); for (const i of C) if (i !== cellAt(2, 2)) f.land[i] = 'F';
    say(n ? '火烧到了信长脚底下，房梁一根接一根往下掉。' : '最外头一圈的纸门全着了，热风往里灌，衣角自己卷了起来。', { t: 4 });
  },
  over: f => f.hp <= 0 ? -1 : f.foes[0].hp <= 0 || f.r > 4 ? 1 : 0,
  pan: f => { const d = 3 - f.qs.tall; return slots([{ id: 'sword', n: '只剩一把刀', k: 1 + d, t: 11, rest: 1 }, { id: 'ship', n: '从后门走了', k: f.qs.sake ? 3 : 1, t: 9 }, { id: 'burn', n: '跟着寺一起烧没了', k: 2, t: 6 }, { id: 'wild', n: '影子还站着', k: f.foes[0].hp <= 0 ? 0 : [6, 4, 2, 1][d], t: 1, bad: 1 }]); },
  mood: f => (f.r > 2 ? 1 : 0) + (f.qs.tall < 1 ? 2 : 0), lean: f => -.1 * cellGap(f.cell, cellAt(2, 2)) + .5 * (3 - f.qs.tall),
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
