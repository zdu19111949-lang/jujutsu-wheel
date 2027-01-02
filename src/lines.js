// 三种早先就重做过的术式也有流派：投射咒法、十种影法术、咒灵操术。它们的玩法在 film.js、fight.js、jar.js 里，这里只写每一步改了哪个数
// 一条路写成 [名字, [第一步, 第二步, 第三步], 要先会什么]，字写给玩家看，照 docs/road.md 的「字怎么写」
const lineLv = (c, a, k) => noCE(c) ? 0 : c.lines3?.[a]?.[k] || 0;
LINES.frame = [
  ['抢帧', ['帧速加到两层就够快了，走、穿、拍、推都少用几帧。', '每一轮开头帧速自己加一层。', '帧速加到四层以后，出拳只用四帧，拍掌只用五帧。']],
  ['定格', ['拍掌的伤害翻倍。', '打在定住的人身上，伤害再增加50%。', '同一个人每一轮都能定住，不用再隔一轮。']],
  ['连跑', ['每跑一格，下一拳的伤害再增加6%。', '把定住的人推出去撞上东西，伤害翻倍。', '正好用完二十四帧，最后一下伤害翻倍。']]
];
LINES.shadow = [
  ['兽群', ['叫式神出来和养着它们花的咒力少30%。', '式神的血和伤害都增加25%。', '一起扑上去只花两点，放完不用等，下一招还能再放。']],
  ['影子', ['影子最多能铺五层。', '影子每一轮多铺一层。', '影子每铺一层，对手打空的机会再多3%。']],
  ['突袭', ['影子每铺一层，影中突袭伤害再增加20%。', '影中突袭打中了，当场回1点行动点。', '影中突袭放完以后，铺开的影子一层都不少。']]
];
LINES.spirit = [
  ['百鬼', ['放到场上的咒灵，血和伤害都增加25%。', '咒灵群伤害再增加40%。', '放咒灵出来少花1点行动点。']],
  ['护身', ['每一轮多放出来一只咒灵护着你。', '一开打身边就有六只咒灵护着。', '护着你的咒灵，每一只再多挡1.5%。']],
  ['漩涡', ['漩涡伤害再增加30%。', '漩涡少花2点行动点。', '拧进漩涡的咒灵，有30%会自己爬回你的肚子里。'], c => canUzu(c)]
];
Object.assign(PLAY3, {
  frame: '把一秒拆成二十四帧，在棋盘上把走、打、拍、推一个一个排好，再一口气做完。', shadow: '把式神叫到场上替你打，影子一轮一轮往外铺，铺得越开对手越难打中你。', spirit: '打到只剩一口气的咒灵能吞进肚子里。厉害的放到场上替你打，小的成群放出去咬人，也能全拧成一股漩涡轰出去，放出去咬人和拧进漩涡的都不会再回来。'
});
/* ---------- 咒灵群 ---------- */
// 放多少只由玩家挑。放得越多花的行动点越多，咬的地方越大，也越重。r 是咬到落点几格之内的人，99 是全场
const POUR = [{ id: 'a', k: 10, ap: 1, ce: .5, m: .6, r: 0 }, { id: 'b', k: 30, ap: 2, ce: 1, m: 1.1, r: 1 }, { id: 'c', k: 80, ap: 3, ce: 1.6, m: 1.85, r: 2 }, { id: 'd', k: 200, ap: 4, ce: 2.4, m: 3, r: 99 }], pourOf = S => POUR.find(q => q.id === S.opt) || POUR[0];
OPS.咒灵群 = {
  x: { k: 'art', t: 10, cd: 0 }, ap: S => pourOf(S).ap, ce: S => pourOf(S).ce, why: S => { const n = jarTiny(S.f); return n < 10 ? '小咒灵不到十只' : S.near(S.me, 5).length || n >= 200 ? '' : '隔得太远'; },
  opts: S => { const n = jarTiny(S.f); return POUR.map(q => ({ id: q.id, n: `放${q.k}只`, d: ['咬一个人', '咬一圈人', '咬两圈人', '扑满全场'][POUR.indexOf(q)], off: n < q.k ? `只剩${n}只` : '' })); },
  pick: S => S.p.length || pourOf(S).r > 9 ? null : pourOf(S).r ? { t: 'cell', L: nearOf(S.me, 5).filter(c => c !== S.me), say: '点一格，它们全往那里扑' } : foePick(S, 5, '点一个人，让它们扑上去'),
  tries(S) { const r = pourOf(S).r; if (r > 9) return [[]]; if (!r) return foeTries(S, 5); const C = S.up.map(S.cell); return nearOf(S.me, 5).filter(c => c !== S.me).map(c => [c, C.filter(j => cellGap(c, j) <= r).length + (C.includes(c) ? .5 : 0)]).filter(q => q[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 6).map(q => [q[0]]); },
  run(S) {
    const { f } = S, q = pourOf(S), all = q.r > 9, c = all ? S.cell(S.near(S.me, 99)[0]) : S.p[0], R = all ? battleTiles.filter(j => j !== S.me) : nearOf(c, q.r).filter(j => j !== S.me), I = S.on(R); S.beat('swarm', { P: [S.me, c], to: I.includes(S.who(c)) ? S.who(c) : I[0], Q: I.map(S.cell), R, n: q.k, ms: 1350 + q.k * 2, land: .5, c: '#7C6BD6', big: q.k > 50 }); jarPour(f, q.k);
    for (const i of I) S.hit(i, q.m * (S.lv(0) > 1 ? 1.4 : 1)); S.say(`放出去的${q.k}只一只都没有回来，肚子里还剩${jarCount(f.jar)}只`); for (const i of I) jarCatch(S.K, f, i, S.x);
  },
  tip: S => ['从肚子里放出一群小咒灵，扑到对手身上乱咬。只放三级以下的，从最弱的放起。放得越多伤害越高，地方也越大', '', `放出去的咬完就没有了。你肚子里的小咒灵还有${jarTiny(S.f)}只`]
};
OPWORTH.spirit = (K, f) => K.jar && f.jar ? .0008 * Math.min(500, jarTiny(f)) : 0;

// 攒层数的那几样
function lineCore(c, r) {
  if (!KEPT.has(r.id) || !c.lines3?.[r.id]) return r; const L = [0, 1, 2].map(k => lineLv(c, r.id, k));
  if (r.id === 'frame') return { ...r, round: L[0] > 1 ? 1 : 0 };
  if (r.id === 'shadow') return { ...r, max: L[1] ? 5 : r.max, round: L[1] > 1 ? 2 : 1, per: { dodge: L[1] > 2 ? .08 : .05 }, pop: { 影中突袭: L[2] ? .6 : .4 }, keep: L[2] > 2 ? 1 : 0, back: L[2] > 1 ? 1 : 0 };
  return { ...r, start: L[1] > 1 ? 6 : r.start, round: L[1] ? 2 : 1, per: { take: L[1] > 2 ? .04 : .025 } };
}
// 排胶片用的那几个数
const lineFilm = (c, F) => { const L = [0, 1, 2].map(k => lineLv(c, 'frame', k)); return { ...F, quick: L[0] ? 2 : FILM.quick, rush: L[0] > 2 ? 4 : 99, slap: L[1] ? FILM.slap * 2 : FILM.slap, crack: F.crack + (L[1] > 1 ? .5 : 0), run: F.run + (L[2] ? .06 : 0), bump: L[2] > 1 ? FILM.bump * 2 : FILM.bump, full: L[2] > 2 ? 1 : FILM.full, gap: L[1] > 2 ? 1 : 2 }; };
// 场上的式神和咒灵
const lineBeast = (c, p) => { if (!p || !(p.jar ? lineLv(c, 'spirit', 0) : SK[p.id] && lineLv(c, 'shadow', 0) > 1)) return p; const h = Math.round(p.hpM * 1.25); return { ...p, hpM: h, hp: h, p: p.p * 1.25 }; };
