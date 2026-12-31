/* ---------- 招式的机关 ---------- */
// 每一招除了掉血，都要有一样能改变打法的东西：看站位、看先后、看他要出什么，或者在格子上留点什么。
// 规则只写在这个文件里。KNACK[招名] 按原来的招名查，换个年代换个叫法也认得。对手的招名对得上，也照着用其中几样。
const KNACK = {}, knacks = (x, names) => { for (const n of names.split(' ')) KNACK[n] = { ...KNACK[n], ...x }; }, knackOf = o => KNACK[o.n0 || o.n] || 0;

/* ---------- 地上的东西 ---------- */
// 铺在格子上，只管用对面的人。新铺的盖掉旧的，所以能拿自己的水浇掉他的火。r 是管几轮，当前这一轮算一轮
const TURF = {
  fire: { n: '火地', s: '火', r: 2, c: '#FF7A2E', d: '走进去和轮末站在上面都掉固定的血' },
  ice: { n: '冰面', s: '冰', r: 2, c: '#9FE4FF', d: '走上去就滑倒，这一轮走不动，下一招轻三成' },
  miasma: { n: '毒雾', s: '毒', r: 3, c: '#A6D94A', d: '轮末还站在里面就掉血中毒' },
  bloom: { n: '花田', s: '花', r: 3, c: '#FF9FC8', d: '轮末还站在上面就被吸血，吸来的补给种花的人' },
  water: { n: '水洼', s: '水', r: 3, c: '#5CB8E0', d: '站在水里，挨术式多疼两成' },
  spike: { n: '尖刺', s: '刺', r: 3, c: '#D8DEE8', d: '每走进一格就掉固定的血，还会流血' },
  rubble: { n: '碎石', s: '石', r: 2, c: '#C9B48C', d: '走进去就得停下，这一轮不能再走' },
  light: { n: '光圈', s: '光', r: 2, c: '#FFE79A', d: '站在里面，术式招轻三成半' },
  shade: { n: '影沼', s: '影', r: 3, c: '#A58CFF', d: '踩进去就被钉住一轮，踩过就没了' },
  web: { n: '蛛网', s: '网', r: 3, c: '#E8E4F4', d: '踩进去就被缠在原地一轮，踩过就没了' },
  track: { n: '轨迹', s: '轨', r: 2, c: '#C9B6FF', d: '走进去和轮末站在上面都要挨一次必中' },
};
const turfAt = (f, cell) => (f.turf || []).find(t => t.cell === cell), turfBy = (f, u, by) => { const t = turfAt(f, u.cell); return t?.by === by ? t : null; };
const wallCells = f => (f.walls || []).map(w => w.cell), busyCells = f => new Set([...fieldUnits(f).map(a => a.u.cell), ...wallCells(f)]);
const plusCells = c => [c, ...adjacentTiles(c).filter(i => manhattan6(i, c) === 1)];
const lineCells = (a, b) => { const n = cellGap(a, b), x = a % 6, y = Math.floor(a / 6), dx = b % 6 - x, dy = Math.floor(b / 6) - y; return Array.from({ length: n }, (_, i) => Math.round(y + dy * (i + 1) / n) * 6 + Math.round(x + dx * (i + 1) / n)); };
// 铺多大：脚下一格、十字五格、三乘三、从你到他一条线
const turfCells = (shape, from, at) => shape === 'foot' ? [at] : shape === 'wide' ? [at, ...adjacentTiles(at)] : shape === 'line' ? lineCells(from, at) : plusCells(at);
function layTurf(f, by, k, cells, v, x, n) {
  const wall = new Set(wallCells(f)); cells = [...new Set(cells)].filter(c => c >= 0 && c < 36 && !wall.has(c)); if (!cells.length) return;
  f.turf = [...(f.turf || []).filter(t => !cells.includes(t.cell)), ...cells.map(cell => ({ cell, k, by, v: Math.max(1, Math.round(v)), due: f.r + TURF[k].r - 1 }))]; const told = (f.told || '').includes(k); if (!told) f.told = (f.told || '') + k; x.push(`地上留下${cells.length}格${n || TURF[k].n}${told ? '' : '，' + TURF[k].d}`);
}
// 背后有没有地方退：贴着场边，或者挨着墙
const cornered = (f, u) => { const c = u.cell % 6, r = Math.floor(u.cell / 6); return c === 0 || c === 5 || r === 0 || r === 5 || adjacentTiles(u.cell).some(i => wallCells(f).includes(i)); };
const walledOff = (f, a, b) => !!f.walls?.length && lineCells(a, b).slice(0, -1).some(c => wallCells(f).includes(c));
// 从哪儿走到哪儿，中间踩过哪几格
function trail(f, u, from, to) {
  if (from === to) return []; const prev = new Map(), was = u.cell; u.cell = from; strideMap(f, u, 36, prev); u.cell = was;
  const p = [to]; while (p[0] !== from && prev.has(p[0])) p.unshift(prev.get(p[0])); return p[0] === from ? p.slice(1) : [to];
}
// 踩上去会怎么样。返回 1 就是停在了半路
function tread(f, u, path, x) {
  const foe = f.foes.includes(u); if (!(u.hp > 0) || !foe && u !== f && !f.pals.includes(u)) return 0; const by = foe ? 'me' : 'foe', nm = u === f ? '你' : u.nm;
  const hurt = v => { v = Math.min(u.hp - (u === f ? 1 : 0), Math.max(1, Math.round(v))); return v > 0 ? u === f ? hurtMe(f, v) : hurtFoe(u, v) : 0; };
  for (const c of path) {
    if (u.hp <= 0) break; const m = foe && (f.mines || []).find(q => q.cell === c);
    if (m) { f.mines = f.mines.filter(q => q !== m); const v = hurt(m.v); x.push(`${nm}踩响了${m.n}，掉了${v}血`); }
    const t = turfAt(f, c), T = t?.by === by && TURF[t.k]; if (!T || u.hp <= 0) continue;
    if (t.k === 'fire' || t.k === 'track') x.push(`${nm}踩进${T.n}，掉了${hurt(t.v)}血`);
    if (t.k === 'spike') { x.push(`${nm}踩到${T.n}，掉了${hurt(t.v * .7)}血`); if (u.hp > 0) setBuff(f, u, 'bleed', t.v * .6); }
    if (t.k === 'shade' || t.k === 'web') { f.turf = f.turf.filter(q => q !== t); pinDown(f, u, x); }
    if (t.k === 'ice' || t.k === 'rubble') { u.movedRound = f.r; u.paidMoveRound = f.r; u.stepsUsed = 9; if (t.k === 'ice') { if (foe) u.weak = Math.min(u.weak ?? 1, .7); else if (u === f) f.fguard = Math.min(f.fguard, .7); } x.push(t.k === 'ice' ? `${nm}在冰上滑倒了` : `${nm}被碎石绊住了脚`); if (foe && c !== path[path.length - 1]) { u.cell = c; return 1; } break; }
  }
  return 0;
}
// 立墙：谁都走不过去，躲在墙后面，远处打过来的只剩一半
function raiseWall(f, n, name, near, face, x) {
  const busy = busyCells(f), L = adjacentTiles(near).filter(c => !busy.has(c)).sort((a, b) => cellGap(a, face) - cellGap(b, face) || manhattan6(a, face) - manhattan6(b, face)).slice(0, n); if (!L.length) return;
  f.turf = (f.turf || []).filter(t => !L.includes(t.cell)); f.walls = [...(f.walls || []), ...L.map(cell => ({ cell, n: name, due: f.r + 1 }))]; x.push(`${name}立了起来，占住${L.length}格`);
}

/* ---------- 看情况加成 ---------- */
// [现在能多打多少，卡片上怎么说，满足的时候写在牌角的几个字]
const leftAP = (K, f, o) => K.apAfter ?? apLeft(f) - apInfo(K, f, o).cost, linked = (f, o) => { const q = knackOf(o).after; return !!q && f.combo?.r === f.r && q[0].split(' ').includes(f.combo.n); };
const illOf = (f, u) => Object.keys(u.bf || {}).filter(id => !AIL[id].good).length + (u.pinUntil >= f.r ? 1 : 0) + (u.searN ? 1 : 0);
const SWING = {
  far: [(K, f, o, u, v) => v * Math.min(4, Math.max(0, cellGap(f.cell, u.cell) - 1)), v => `隔得越远越重，每多一格多打${breakOf(v)}`, '离得远', '越远越重'],
  near: [(K, f, o, u, v) => cellGap(f.cell, u.cell) < 2 ? v : 0, v => `贴着他放多打${breakOf(v)}`, '贴身', '贴身更重'],
  after: [(K, f, o, u, v) => linked(f, o) || f.linkOn ? v[1] : 0, v => `紧接在「${v[0].split(' ').join('」或「')}」后面放，多打${breakOf(v[1])}，省1点行动点`, '接上了', '接招更重'],
  first: [(K, f, o, u, v) => f.hitR !== f.r ? v : 0, v => `这一轮头一招就放它，多打${breakOf(v)}`, '起手', '起手更重'],
  lastap: [(K, f, o, u, v) => leftAP(K, f, o) <= 0 ? v : 0, v => `用它花掉这一轮最后的行动点，多打${breakOf(v)}`, '最后一下', '最后一下更重'],
  allin: [(K, f, o, u, v) => v * Math.max(0, leftAP(K, f, o)), v => `剩下的行动点全搭进去，每多1点多打${breakOf(v)}，放完这一轮就结束`, '全压上', '全压上'],
  low: [(K, f, o, u, v) => u.hp < u.hpM * .4 ? v : 0, v => `他血剩四成以下，多打${breakOf(v)}`, '残血', '残血更重'],
  desper: [(K, f, o, u, v) => v * (1 - f.hp / f.hpM), v => `自己血越少打得越重，最多多打${breakOf(v)}`, '背水', '背水'],
  revenge: [(K, f, o, u, v) => u.hitAt != null && f.r - u.hitAt < 2 ? v : 0, v => `他从上一轮到现在打中过你，多打${breakOf(v)}`, '还手', '还手更重'],
  gang: [(K, f, o, u, v) => palsUp(f).some(i => cellGap(f.pals[i].cell, u.cell) < 2) ? v : 0, v => `有你的人正贴着他，多打${breakOf(v)}`, '夹击', '夹击更重'],
  alone: [(K, f, o, u, v) => foesUp(f).every(i => f.foes[i] === u || cellGap(f.foes[i].cell, u.cell) > 2) ? v : 0, v => `他两格之内没有同伴，多打${breakOf(v)}`, '落单', '落单更重'],
  ill: [(K, f, o, u, v) => v * Math.min(4, illOf(f, u)), v => `他身上每有一种坏状态，多打${breakOf(v)}`, '趁病', '趁病更重'],
  still: [(K, f, o, u, v) => f.movedRound !== f.r ? v : 0, v => `这一轮还没有挪过地方，多打${breakOf(v)}`, '站稳了', '站稳更重'],
  run: [(K, f, o, u, v) => v * Math.min(4, (f.movedRound === f.r ? f.stepsUsed || 0 : 0) + (contactMove(o) ? Math.max(0, cellGap(f.cell, u.cell) - 1) : 0)), v => `这一轮走过的每一格都让它多打${breakOf(v)}`, '助跑', '助跑更重'],
  edge: [(K, f, o, u, v) => cornered(f, u) ? v : 0, v => `他贴着场边或者墙，多打${breakOf(v)}`, '没退路', '靠边更重'],
  onturf: [(K, f, o, u, v) => turfBy(f, u, 'me')?.k === v[0] ? v[1] : 0, v => `他站在你留下的${TURF[v[0]].n}上，多打${breakOf(v[1])}`, '踩中了', ''],
  alt: [(K, f, o, u, v) => f.combo?.r === f.r && f.combo.w !== o.way ? v : 0, v => `跟这一轮上一招换着路数来，咒、体、混合不重样，多打${breakOf(v)}`, '换路数', '换路数更重'],
  seven: [(K, f, o, u, v) => u.hp >= u.hpM * .7 || u.hp <= u.hpM * .3 ? v : 0, v => `他的血在七成以上或者三成以下，正好是分割点，多打${breakOf(v)}`, '分割点', '分割点更重'],
  floaty: [(K, f, o, u, v) => u.float ? v : 0, v => `他正浮在半空，多打${breakOf(v)}`, '浮空', '浮空更重'],
  rest: [(K, f, o, u, v) => v * clamp(f.r - (f.stock?.[o.n0 || o.n] || 0) - 1, 0, 3), v => `每憋一轮不用多打${breakOf(v)}，最多憋三轮`, '憋足了', '越憋越重'],
};
// 不看情况的那些：卡片上怎么说，牌角写什么
const KNACK_SAY = {
  pay: [v => `放的时候自己掉${breakOf(v)}血`, '拿血换'], snap: [() => '打断，他下一招要是得冷却的重招就往后推两招，划好的红圈也跟着散，一轮只能断一回', '打断重招'], stall: [() => '他要冷却的招全都再慢一招', '拖慢重招'],
  rob: [() => '抢走他身上一个好状态，没有就偷1点行动点，下一轮用', '抢好状态'], purge: [() => '抹掉他身上的好状态、他划的红圈和他铺在地上的东西', '抹掉他的布置'], tossbad: [() => '把自己身上的坏状态全甩给他', '坏状态甩给他'],
  settle: [v => `他身上流血、灼烧、中毒剩下的份当场一起发作，算${breakOf(v)}`, '引爆流血中毒'], stretch: [() => '他身上的坏状态全部多管一轮', '拖长坏状态'], echo: [v => `这一轮结束的时候再来一下，有这一次的${breakOf(v)}`, '轮末再来一下'],
  bounce: [v => `打完弹到他两格之内的另一个人身上，有${breakOf(v)}，没有别人就弹回来轻轻再打他一下`, '弹到别人身上'], collide: [v => `把他撞在两格之内的同伴、场边或者墙上，多掉${breakOf(v)}`, '撞人撞墙'],
  hop: [() => '放完顺势退开一格', '打完退一格'], dash: [() => '放完落在他跟前', '冲到他跟前'], behind: [() => '放完落在他身后', '绕到他身后'], swap: [() => '跟他换位置，把他换到红圈里或者你铺的东西上', '跟他换位置'],
  flee: [v => `把他震退${v}格`, '震退两格'], gather: [() => '把他两格之内的同伴都扯到他身边', '聚到一堆'], float: [() => '他浮在半空，下一招用不出近身的，同一个人隔三轮才能再来', '浮空禁近身'], blind: [() => '他看不清，下一回隔着两格以上打你会落空，同一个人隔三轮才能再来', '蒙他的眼'],
  hull: [v => `身上多一层护盾，挡掉最大生命的${breakOf(v)}，管到下一轮结束`, '护盾'], sting: [() => '打在护盾上的人会中毒', ''], riposte: [v => `到下一轮结束，头一个打你的人先挨一下`, '谁打先挨一下'], brew: [() => '下一回挨的打有多重，你再下一招就多打它的六成', '存下这一下'],
  cdback: [() => '自己别的招冷却都少一招', '别的招快一招'], bank: [() => '这一轮收手的时候，没用完的行动点最多能留3点到下一轮', '攒行动点'], feast: [() => '场上的队友马上各多出一招，没有队友就下一轮多1点行动点', '队友再出一招'], kill: [v => `用它打倒人，当场回${v}点行动点`, ''],
  turf: [v => `在地上留下${{ foot: '一格', wide: '三乘三的', line: '一条' }[v[1]] || '五格'}${TURF[v[0]].n}，${TURF[v[0]].d}`, '留下痕迹'], mine: [v => `在他往你这边来的路上埋${CN[v[0]].replace('二', '两')}个${v[1]}，踩上去就炸`, '埋雷'],
  detonate: [() => '埋下去的东西全部引爆，一格之内的人都挨炸', '引爆埋的东西'], wall: [v => `立起${CN[v[0]].replace('二', '两')}格${v[1]}，谁都走不过去，躲在后面挨远处的打只有一半`, '立墙'],
  coin: [() => '赌一把，一半机会翻倍，一半机会只剩一半', '赌翻倍'], mimic: [v => `他上一次打你有多重，这一招至少有它的${breakOf(v)}`, '照搬他上一招'],
};
// 埋在地上的一炸有多重，铺在地上的一下有多重
const mineV = K => K.sp * .55, turfV = K => K.sp * .3;
function knackHit(K, f, o, u) {
  const q = knackOf(o); let m = 1; for (const k in q) { const r = SWING[k], b = r ? r[0](K, f, o, u, q[k]) : 0; if (b) m *= 1 + b; } if (q.coin) m *= 1.25;
  if (o.tech || o.ar !== undefined) { if (turfBy(f, u, 'me')?.k === 'water') m *= 1.2; if (turfBy(f, f, 'foe')?.k === 'light') m *= .65; } if (f.blind >= f.r && cellGap(f.cell, u.cell) > 1 && !o.dom) m *= .5; return m;
}
const knackFlat = (K, f, o, u, v) => { const q = knackOf(o); if (q.mimic) v = Math.max(v, (u.lastHit || 0) * q.mimic); return v + (f.brew?.v || 0); };
// 赌的那一下：预告里写的是平均数，真打出去才掷
function knackToss(K, f, o, H, x, e) { if (!knackOf(o).coin || !K.dice || !H.some(h => h.v)) return; const up = K.dice() < .5; for (const h of H) h.v = Math.max(1, Math.round(h.v / 1.25 * (up ? 2 : .5))); x.push(up ? '赌赢了，这一下翻了倍' : '赌输了，这一下只剩一半'); if (e) (e.pop ||= []).push(['e-me', up ? '翻倍' : '减半']); }

/* ---------- 打断、换位、聚拢这些动作 ---------- */
const nextOf = (K, f, i) => { const o = enemyDecision(K, f, i)?.o; return o?.base && o.cd && !o.dom ? o : null; };
const snapAble = (K, f, i) => { const u = f.foes[i]; return u?.hp > 0 && u.snapAt !== f.r && ((f.meteors || []).some(m => m.by === 'foe' && m.i === i) || !!nextOf(K, f, i)); };
function snapMove(K, f, i, x, pop) {
  const u = f.foes[i]; if (!(u.hp > 0) || u.snapAt === f.r) return; const m = (f.meteors || []).find(m => m.by === 'foe' && m.i === i), o = m ? m.o : nextOf(K, f, i); if (!o) return; u.snapAt = f.r; pop?.push(['e-f' + i, '打断']);
  if (m) { f.meteors = f.meteors.filter(q => q !== m); x.push(`${u.nm}的「${o.n}」被打断，地上的红圈散了`); } else { u.cd = { ...u.cd, [o.id]: (u.cd[o.id] || 0) + 2 }; x.push(`${u.nm}的「${o.n}」被打断，往后推了两招`); }
}
const moveTo = (f, u, c, say, x) => { if (c === undefined || c === u.cell) return; u.cell = c; x.push(say); tread(f, u, [c], x); };
const stepOff = (f, u, x, a = f) => { if (pinnedHere(f, a)) return; const g = cellGap(a.cell, u.cell), busy = busyCells(f), foe = a !== f; moveTo(f, a, adjacentTiles(a.cell).filter(v => !busy.has(v) && cellGap(v, u.cell) > g).sort((v, w) => dangerCost(f, v, foe) - dangerCost(f, w, foe) || manhattan6(w, u.cell) - manhattan6(v, u.cell))[0], `${foe ? a.nm : '你'}顺势退开了一格`, x); };
const rushTo = (f, u, x) => { if (pinnedHere(f, f) || cellGap(f.cell, u.cell) < 2) return; const busy = busyCells(f); moveTo(f, f, adjacentTiles(u.cell).filter(v => !busy.has(v)).sort((a, b) => dangerCost(f, a) - dangerCost(f, b) || manhattan6(a, f.cell) - manhattan6(b, f.cell))[0], `你冲到了${u.nm}跟前`, x); };
function landBehind(f, u, x) {
  if (pinnedHere(f, f)) return; const X = u.cell % 6, Y = Math.floor(u.cell / 6), dx = Math.sign(X - f.cell % 6), dy = Math.sign(Y - Math.floor(f.cell / 6)), a = X + dx, b = Y + dy, busy = busyCells(f), ok = a >= 0 && a < 6 && b >= 0 && b < 6 && !busy.has(b * 6 + a);
  moveTo(f, f, ok ? b * 6 + a : adjacentTiles(u.cell).filter(v => !busy.has(v)).sort((v, w) => manhattan6(w, f.cell) - manhattan6(v, f.cell))[0], `你落在了${u.nm}身后`, x);
}
function swapCell(f, u, x) { const a = f.cell; f.cell = u.cell; u.cell = a; u.shovedAt = f.r; x.push(`你跟${u.nm}换了位置`); tread(f, u, [u.cell], x); tread(f, f, [f.cell], x); }
const goodOf = u => Object.keys(u.bf || {}).find(id => AIL[id].good), badOf = u => Object.keys(u.bf || {}).filter(id => !AIL[id].good);

/* ---------- 你的招打出去以后 ---------- */
function knackDone(K, f, o, H, x, e) {
  const q = knackOf(o), pop = e ? e.pop ||= [] : null, L = H.filter(h => h.v > 0 && !h.stop && h.i !== undefined), main = L.find(h => h.i === f.at) || L[0], u = main && f.foes[main.i], aim = u || aimAt(f), up = L.filter(h => f.foes[h.i].hp > 0), add = (h, v) => { v = hurtFoe(f.foes[h.i], Math.max(1, Math.round(v))); h.chase = (h.chase || 0) + v; return v; };
  if (o.base) f.brew = f.brew?.v ? null : f.brew; if (!q) return;
  if (q.pay) { const d = Math.min(f.hp - 1, Math.round(f.hpM * q.pay)); if (d > 0) { f.hp -= d; x.push(`你自己也掉了${d}血`); } }
  if (u) {
    if (q.snap) for (const h of up) snapMove(K, f, h.i, x, pop);
    if (q.stall) for (const h of up) { const w = f.foes[h.i], S = K.foes[h.i].his.filter(m => m.cd && !m.dom); if (S.length && w.stallAt !== f.r) { w.stallAt = f.r; w.cd = { ...w.cd }; for (const m of S) w.cd[m.id] = (w.cd[m.id] || 0) + 1; x.push(`${w.nm}的重招全慢了一招`); } }
    if (q.settle) for (const h of up) { const w = f.foes[h.i], v = sum(hurts.map(id => bf(w, id) ? (w.bf[id].v || 0) * w.bf[id].k * w.bf[id].n : 0)) + (w.searN || 0) * (w.searV || 0); if (v) { w.bf = { ...w.bf }; hurts.forEach(id => delete w.bf[id]); w.searN = 0; x.push(`${w.nm}身上的伤一起发作，又掉了${add(h, v * q.settle)}血`); } }
    if (q.stretch) for (const h of up) { const w = f.foes[h.i], B = badOf(w); if (B.length) { for (const id of B) w.bf[id] = { ...w.bf[id], n: Math.min(5, w.bf[id].n + 1) }; x.push(`${w.nm}身上的${listOf(B.map(id => AIL[id].n))}多管一轮`); } }
    if (q.rob) { const id = goodOf(u); if (id) { (f.bf ||= {})[id] = { ...u.bf[id], n: AIL[id].r }; delete u.bf[id]; x.push(`把${u.nm}身上的${AIL[id].n}抢了过来`); } else if (f.robR !== f.r) { f.robR = f.r; lessAP(f, -1); x.push('偷来1点行动点，下一轮用'); } }
    if (q.purge) { const B = Object.keys(u.bf || {}).filter(id => AIL[id].good), n = (f.meteors || []).length + (f.turf || []).length; for (const id of B) delete u.bf[id]; f.meteors = (f.meteors || []).filter(m => m.by !== 'foe'); f.turf = (f.turf || []).filter(t => t.by !== 'foe'); if (B.length) x.push(`${u.nm}身上的${listOf(B.map(id => AIL[id].n))}没了`); if (n > f.meteors.length + f.turf.length) x.push('他留在地上的东西全被抹掉了'); }
    if (q.tossbad && f.hp > 0) { const B = badOf(f); if (B.length && u.hp > 0) { (u.bf ||= {}); for (const id of B) { u.bf[id] = { ...f.bf[id] }; delete f.bf[id]; } x.push(`${listOf(B.map(id => AIL[id].n))}全甩到了${u.nm}身上`); } }
    if (q.echo) f.echo = [...(f.echo || []), ...up.map(h => ({ i: h.i, v: Math.max(1, Math.round(h.v * q.echo)), due: f.r, n: o.n }))];
    if (q.bounce) { const w = foesUp(f).filter(i => i !== main.i && cellGap(f.foes[i].cell, u.cell) <= 2).sort((a, b) => cellGap(f.foes[a].cell, u.cell) - cellGap(f.foes[b].cell, u.cell))[0]; if (w !== undefined) { const v = hurtFoe(f.foes[w], Math.max(1, Math.round(main.v * q.bounce))), h = H.find(h => h.i === w); if (h) h.chase = (h.chase || 0) + v; else H.push({ i: w, v }); x.push(`弹到${f.foes[w].nm}身上，掉了${v}血`); } else if (u.hp > 0) x.push(`弹回来又打掉${u.nm}${add(main, main.v * q.bounce * .4)}血`); }
    if (q.gather) for (const i of foesUp(f)) { const w = f.foes[i]; if (w === u || cellGap(w.cell, u.cell) > 2) continue; const t = [], was = w.cell; for (let n = 0; n < 2 && cellGap(w.cell, u.cell) > 1; n++) shiftCell(f, u, w, false, t); if (w.cell !== was) x.push(`${w.nm}被扯到了${u.nm}身边`, ...t.filter(s => !/拉近/.test(s))); }
    if (q.flee && u.hp > 0) { const t = [], was = u.cell; for (let n = 0; n < q.flee; n++) shiftCell(f, f, u, true, t); if (u.cell !== was) x.push(`${u.nm}被震退到了${cellGap(f.cell, u.cell)}格外`, ...t.filter(s => !/击退/.test(s))); }
    if (q.collide && u.hp > 0) { const w = foesUp(f).map(i => f.foes[i]).filter(w => w !== u && cellGap(w.cell, u.cell) <= 2).sort((a, b) => cellGap(a.cell, u.cell) - cellGap(b.cell, u.cell))[0]; if (w) x.push(`${u.nm}撞在${w.nm}身上，掉了${add(main, main.v * q.collide)}血，${w.nm}掉了${hurtFoe(w, Math.max(1, Math.round(main.v * q.collide)))}血`); else if (cornered(f, u)) x.push(`${u.nm}撞在硬处，又掉了${add(main, main.v * q.collide)}血`); }
    if (q.float && u.hp > 0 && !(u.floatAt > f.r - 3)) { u.float = 1; u.floatAt = f.r; pop?.push(['e-f' + main.i, '浮空']); x.push(`${u.nm}浮在半空，下一招用不出近身的`); }
    if (q.blind) for (const h of up) { const w = f.foes[h.i]; if (!(w.blindAt > f.r - 3)) { w.blind = f.r + 1; w.blindAt = f.r; pop?.push(['e-f' + h.i, '蒙眼']); x.push(`${w.nm}看不清了，下一回离远了打不中你`); } }
    if (q.swap && u.hp > 0) swapCell(f, u, x); if (q.dash && f.hp > 0) rushTo(f, u, x); if (q.behind && f.hp > 0) landBehind(f, u, x);
    if (q.kill && L.some(h => f.foes[h.i].hp <= 0)) { f.ap = Math.min(f.apMax || 6, apLeft(f) + q.kill); x.push(`打倒一个，当场回了${q.kill}点行动点`); }
  }
  if (q.turf) layTurf(f, 'me', q.turf[0], turfCells(q.turf[1], f.cell, aim.cell), turfV(K), x, q.turf[2]);
  if (q.detonate && f.mines?.length) { const M = f.mines, y = []; f.mines = []; for (const i of foesUp(f)) { const w = f.foes[i], n = M.filter(m => cellGap(m.cell, w.cell) < 2).length, h = H.find(h => h.i === i); if (!n) continue; const v = hurtFoe(w, Math.round(mineV(K) * Math.min(3, n))); if (h) h.chase = (h.chase || 0) + v; else H.push({ i, v }); y.push(`${w.nm}掉了${v}血`); } x.push(`埋着的${M[0].n}一起炸开${y.length ? '，' + y.join('，') : '，没有炸到人'}`); }
  if (q.mine) { const busy = busyCells(f), had = new Set((f.mines || []).map(m => m.cell)), C = adjacentTiles(aim.cell).filter(c => !busy.has(c) && !had.has(c)).sort((a, b) => cellGap(a, f.cell) - cellGap(b, f.cell) || manhattan6(a, f.cell) - manhattan6(b, f.cell)).slice(0, q.mine[0]); if (C.length) { f.mines = [...(f.mines || []), ...C.map(cell => ({ cell, v: Math.round(mineV(K)), n: q.mine[1], due: f.r + 2 }))]; x.push(`他身前${CN[C.length].replace('二', '两')}格埋下了${q.mine[1]}`); } }
  if (q.wall) q.wall[2] === 'back' ? raiseWall(f, q.wall[0], q.wall[1], aim.cell, clampCell(2 * (aim.cell % 6) - f.cell % 6, 2 * Math.floor(aim.cell / 6) - Math.floor(f.cell / 6)), x) : raiseWall(f, q.wall[0], q.wall[1], f.cell, aim.cell, x);
  if (q.hop && f.hp > 0) stepOff(f, aim, x);
  if (q.hull) { f.hull = { v: Math.max(f.hull?.v || 0, Math.round(f.hpM * q.hull)), due: f.r + 1, sting: q.sting ? 1 : 0 }; x.push(`身上多了一层能挡${f.hull.v}血的护盾`); } if (q.riposte) { f.riposte = { v: Math.round(K.sp * q.riposte), due: f.r + 1 }; x.push('往后头一个打你的人先挨一下'); } if (q.brew) { f.brew = { v: 0 }; x.push('等着他打过来'); }
  if (q.cdback) { let n = 0; f.cd = { ...f.cd }; for (const k in f.cd) if (f.cd[k] > 0 && k !== (o.src || o.id)) { f.cd[k]--; n++; } if (n) x.push('别的招都快了一招'); }
  if (q.bank) { f.apBank = f.r; x.push('这一轮剩下的行动点最多能留3点'); }
  if (q.feast) { const P = palsUp(f).filter(i => !SK[f.pals[i].id]); if (P.length) { f.q.unshift(...P.map(i => 'p' + i)); x.push('队友马上又各出一招'); } else if (f.robR !== f.r) { f.robR = f.r; lessAP(f, -1); x.push('下一轮多1点行动点'); } }
  if (q.allin && apLeft(f) > 0) { x.push(`搭进去${apLeft(f)}点行动点`); f.ap = 0; }
}
const clampCell = (x, y) => clamp(y, 0, 5) * 6 + clamp(x, 0, 5);
// 记下这一轮刚放过什么，连招和换路数要看它
const knackNote = (f, o) => { if (!o.base && !KNACK[o.n0 || o.n]) return; const n = o.n0 || o.n; f.combo = { n, w: o.way, r: f.r }; if (o.base) { f.hitR = f.r; f.blind = 0; } f.stock = { ...f.stock, [n]: f.r }; };

/* ---------- 对手打过来的时候 ---------- */
// 出手之前：看不清的打空，等着他的先还一下。返回 1 就是这一下没有打着
function knackMeet(K, f, i, o, x, hits, pop) {
  const u = f.foes[i]; if (o.dom) return 0;
  if (u.blind >= f.r && cellGap(u.cell, f.cell) > 1) { u.blind = 0; hits.push({ me: 1, v: 0, stop: 1, miss: '看不清' }); x.push(`${u.nm}看不清你在哪儿，打空了`); return 1; }
  if (f.riposte) { const v = hurtFoe(u, f.riposte.v); f.riposte = null; x.push(`${u.nm}刚动手就先挨了一下，掉了${v}血`); pop.push(['e-f' + i, '先挨一下']); } return 0;
}
// 护盾挡掉多少，返回还剩多少要自己挨
function hullEat(f, u, v, x) { const h = f.hull; if (!(h?.v > 0) || v < 1) return v; const a = Math.min(v, h.v); f.hull = h.v > a ? { ...h, v: h.v - a } : null; x.push(`护盾挡掉了${a}血${f.hull ? '' : '，碎了'}`); if (h.sting && u.hp > 0 && setBuff(f, u, 'poison', h.v * .25)) x.push(`${u.nm}沾上了毒`); return v - a; }
const knackHurt = (f, u, v) => { u.hitAt = f.r; u.lastHit = v; if (f.brew && !f.brew.v && v) f.brew = { v: Math.round(v * .6) }; };
// 对手的招也会在地上留东西、抢状态、引爆
function knackFoe(K, f, u, o, hits, at, x) {
  const q = KNACK[o.n]; if (!q || u.hp <= 0) return; const got = hits.some(h => h.me && h.v > 0 && !h.stop);
  if (q.turf) layTurf(f, 'foe', q.turf[0], turfCells(q.turf[1], u.cell, at), dotOf(u.F) * 1.15, x, q.turf[2]);
  if (got && f.hp > 0) {
    if (q.settle) { const v = Math.min(f.hp - 1, Math.round(sum(hurts.map(id => bf(f, id) ? (f.bf[id].v || 0) * f.bf[id].k * f.bf[id].n : 0)) * q.settle)); if (v > 0) { f.bf = { ...f.bf }; hurts.forEach(id => delete f.bf[id]); hurtMe(f, v); x.push(`你身上的伤一起发作，又掉了${v}血`); } }
    if (q.rob) { const id = goodOf(f); if (id) { (u.bf ||= {})[id] = { ...f.bf[id] }; delete f.bf[id]; x.push(`${u.nm}把你身上的${AIL[id].n}抢走了`); } }
    if (q.echo) f.echo = [...(f.echo || []), { me: 1, i: f.foes.indexOf(u), v: Math.round((hits.find(h => h.me)?.v || 0) * q.echo * .8), due: f.r, n: o.n }];
    if (q.blind && !(f.blindAt > f.r - 3)) { f.blind = f.r + 1; f.blindAt = f.r; x.push('你眼前一片黑，下一招隔着两格以上打只剩一半'); }
    if (q.tossbad) { const B = badOf(u); if (B.length) { for (const id of B) { (f.bf ||= {})[id] = { ...u.bf[id] }; delete u.bf[id]; } x.push(`${u.nm}把${listOf(B.map(id => AIL[id].n))}全过到了你身上`); } }
  }
  if (q.hop && u.hp > 0) stepOff(f, f, x, u);
}
// 你放出来的也一样会在地上留东西
function knackPal(K, f, p, o, live, x) { const q = KNACK[o.n]; if (!q || !live.length) return; const u = f.foes[live[0]]; if (q.turf) layTurf(f, 'me', q.turf[0], turfCells(q.turf[1], p.cell, u.cell), dotOf(p.lv || 1) * 1.1, x, q.turf[2]); if (q.blind && !(u.blindAt > f.r - 3)) { u.blind = f.r + 1; u.blindAt = f.r; x.push(`${u.nm}看不清了，下一回离远了打不中你`); } if (q.hop) stepOff(f, u, x, p); }
// 敌情里怎么写
const FOE_SAY = { turf: v => `在脚下留下${{ foot: '一格', wide: '三乘三的', line: '一条' }[v[1]] || '五格'}${v[2] || TURF[v[0]].n}，${TURF[v[0]].d}`, blind: () => '蒙住你的眼，你下一招隔着两格以上打只剩一半', tossbad: () => '把他身上的坏状态全过给你', hop: () => '打完退开一格', echo: v => `这一轮结束再疼一回，有这一次的${breakOf(v * .8)}`, settle: () => '你身上的流血、灼烧、中毒当场一起发作', rob: () => '抢走你身上一个好状态' };
const knackTell = o => { const q = KNACK[o.n], t = []; for (const k in q || {}) if (FOE_SAY[k]) t.push(FOE_SAY[k](q[k])); return t.join('，'); };

/* ---------- 一轮结束 ---------- */
function groundBell(K, f, rec) {
  const E = (f.echo || []).filter(e => e.due <= f.r); f.echo = (f.echo || []).filter(e => e.due > f.r);
  for (const e of E) { if (e.me) { if (f.hp > 1 && f.foes[e.i]?.hp > 0) rec({ by: 'foe', i: e.i, mute: 1, n: e.n, d: `${e.n}的后劲现在才到`, k: 'tick', t: 9 }, [{ me: 1, v: hurtMe(f, Math.min(f.hp - 1, e.v)) }]); continue; } const u = f.foes[e.i]; if (u?.hp > 0 && !u.off) rec({ by: 'me', mute: 1, n: e.n, d: `${e.n}的后劲现在才到`, k: 'tick', t: 9 }, [{ i: e.i, v: hurtFoe(u, e.v) }]); }
  for (const k of ['fire', 'track', 'miasma', 'bloom', 'light']) {
    const T = TURF[k], L = foesUp(f).filter(i => turfBy(f, f.foes[i], 'me')?.k === k && (k !== 'light' || CURSED.has(f.foes[i].id))), x = [];
    if (L.length) { const hits = L.map(i => { const u = f.foes[i], v = hurtFoe(u, turfAt(f, u.cell).v * (k === 'miasma' ? .7 : 1)); if (k === 'miasma' && u.hp > 0) setBuff(f, u, 'poison', turfAt(f, u.cell).v * .5); return { i, v }; }); if (k === 'bloom') { const h = Math.min(f.hpM - f.hp, Math.round(sum(hits.map(h => h.v)) * cureBuff(f))); if (h > 0 && f.hp > 0) { f.hp += h; x.push(`你补回来${h}血`); } } rec({ by: 'me', mute: 1, n: T.n, d: `${listOf(L.map(i => f.foes[i].nm))}还站在${T.n}上`, k: 'tick', t: 9, x }, hits); }
    const t = turfBy(f, f, 'foe'); if (t?.k === k && k !== 'light' && f.hp > 1 && !wallUp(f)) { const v = hurtMe(f, Math.min(f.hp - 1, Math.round(t.v * (k === 'miasma' ? .7 : 1)))), i = foesUp(f)[0] ?? 0; if (k === 'miasma') setBuff(f, f, 'poison', t.v * .5); rec({ by: 'foe', i, mute: 1, n: T.n, d: `你还站在${T.n}上`, k: 'tick', t: 9 }, [{ me: 1, v }]); }
    for (const j of palsUp(f)) { const p = f.pals[j], t = turfBy(f, p, 'foe'); if (t?.k !== k || k === 'light') continue; const y = [], v = wound(p, t.v, null, y, [], 'e-p' + j, true); if (p.hp <= 0) fallen(f, p, y); rec({ by: 'foe', i: foesUp(f)[0] ?? 0, mute: 1, n: T.n, d: `${p.nm}还站在${T.n}上`, k: 'tick', t: 9, x: y }, [{ p: j, v }]); }
  }
  f.turf = (f.turf || []).filter(t => t.due > f.r); f.walls = (f.walls || []).filter(w => w.due > f.r); f.mines = (f.mines || []).filter(m => m.due > f.r); if (f.hull && f.hull.due <= f.r) f.hull = null; if (f.riposte && f.riposte.due <= f.r) f.riposte = null;
}
// 他自己划的红圈不认人：这一轮被你推进去、拉进去、换进去的，也照样挨
function ownRing(f, m, log) {
  if (m.by !== 'foe') return; const L = foesUp(f).filter(i => f.foes[i].shovedAt === f.r && inStrike(m, f.foes[i].cell)); if (!L.length) return;
  const hits = L.map(i => ({ i, v: hurtFoe(f.foes[i], Math.max(1, Math.round(m.o.base * (f.foes[i].F ? .9 : 1)))) })); if (log) log.push({ by: 'me', mute: 1, n: m.o.n, d: `${listOf(L.map(i => f.foes[i].nm))}被你弄进了红圈，自己人也没有躲过去`, k: 'tick', t: 12, x: [], hits, s: mark(f) });
}

/* ---------- 写在卡片上的话，还有给自动出招估的分 ---------- */
const knackSay = o => { const q = knackOf(o), t = []; for (const k in q) { const r = SWING[k], s = KNACK_SAY[k]; if (r) t.push(r[1](q[k])); else if (s) t.push(s[0](q[k])); } return t; };
// 牌角上的几个字。满足条件的写亮的，不满足就写它是干什么的
function knackTag(K, f, o, u) {
  const q = knackOf(o); if (!q) return null; const on = Object.keys(q).filter(k => SWING[k]).map(k => [k, SWING[k][0](K, f, o, u, q[k])]).filter(r => r[1] > .005).sort((a, b) => b[1] - a[1])[0];
  if (on) return { t: `${SWING[on[0]][2]} +${Math.round(on[1] * 100)}%`, on: 1 }; if (q.snap && snapAble(K, f, f.foes.indexOf(u))) return { t: '现在能打断', on: 1 };
  const L = Object.keys(q).map(k => k === 'turf' ? '留' + (q.turf[2] || TURF[q.turf[0]].n) : k === 'onturf' ? `踩${TURF[q.onturf[0]].n}更重` : k === 'wall' ? '立' + q.wall[1] : k === 'mine' ? '埋' + q.mine[1] : k === 'after' ? `接${q.after[0].split(' ')[0]}更重` : SWING[k]?.[3] || KNACK_SAY[k]?.[1]).filter(Boolean); let t = L[0] || ''; if (L[1] && (t + L[1]).length < 9) t += '，' + L[1]; return t ? { t, on: 0 } : null;
}
const knackWorth = (K, f) => {
  let s = 0; const M = foesUp(f).map(i => f.foes[i]); if (!M.length) return 0;
  for (const t of f.turf || []) { const mine = t.by === 'me'; s += (mine ? 1 : -1) * .004; } for (const u of M) { const t = turfBy(f, u, 'me'); if (t) s += (u.pinUntil >= f.r ? .06 : .035) + (t.k === 'water' ? .02 : 0); if (u.blind >= f.r) s += .06; if (u.float) s += .07; } if (turfBy(f, f, 'foe')) s -= .06;
  if (f.blind >= f.r) s -= .04; if (f.apBank === f.r) s += .012;
  s += .012 * (f.mines || []).length + .012 * (f.walls || []).length + (f.hull ? .9 * f.hull.v / f.hpM : 0) + (f.riposte ? .05 : 0) + (f.brew ? .04 + (f.brew.v ? .05 : 0) : 0); for (const e of f.echo || []) { const u = f.foes[e.i]; if (!e.me && u?.hp > 0) s += 1.5 * Math.min(u.hp, e.v) / sum(f.foes.map(w => w.hpM)); } return s;
};
// 你身上和对手身上的小字
const knackShow = (f, u) => { const L = []; if (!u) { if (f.hull) L.push([`盾${f.hull.v}`, '#BFD8FF']); if (f.riposte) L.push(['等他来', '#FFC83D']); if (f.brew) L.push([f.brew.v ? `存${f.brew.v}` : '存着', '#FFD9A0']); if (f.blind >= f.r) L.push(['眼前发黑', '#C9D4FF']); } else if (u.hp > 0) { if (u.blind >= f.r) L.push(['蒙眼', '#C9D4FF']); if (u.float) L.push(['浮空', '#C9D4FF']); } return L; };

/* ---------- 每一招配哪一样 ---------- */
// 一种术式两三招，互相接得上：先铺再引，先退再冲，先钉再砸
knacks({ far: .1, hop: 1 }, '镰异断'); knacks({ turf: ['rubble', 'plus', '杂物'] }, '杂物齐飞'); knacks({ far: .16, dash: 1 }, '扫帚俯冲');
knacks({ hull: .1, sting: 1 }, '伞盖'); knacks({ ill: .1 }, '群刺'); knacks({ stretch: 1 }, '毒触手');
knacks({ blind: 1 }, '鸦群'); knacks({ first: .35 }, '高空索敌'); knacks({ far: .12, kill: 2 }, '神风');
knacks({ revenge: .35 }, '獬豸'); knacks({ hop: 1 }, '灵龟'); knacks({ desper: .5 }, '麒麟'); knacks({ allin: .16 }, '龙');
knacks({ brew: 1 }, '硬吃重击'); knacks({ near: .35 }, '贴身换拳'); knacks({ tossbad: 1 }, '定住伤口'); knacks({ desper: .6 }, '以伤换伤');
knacks({ bank: 1 }, '攒下的运气'); knacks({ desper: .8 }, '一次放空'); knacks({ collide: .4 }, '扫弦'); knacks({ allin: .16 }, '独奏');
knacks({ stall: 1 }, '瞪视'); knacks({ snap: 1, pay: .05 }, '死死盯住'); knacks({ gather: 1, after: ['抓踝', .3] }, '合掌'); knacks({ wall: [1, '石手', 'back'] }, '抓踝');
knacks({ turf: ['rubble', 'wide'] }, '拳雨'); knacks({ edge: .35 }, '正拳'); knacks({ turf: ['fire', 'plus'] }, '火刃'); knacks({ after: ['火刃', .35] }, '续刃');
knacks({ mine: [2, '牙齿'] }, '牙齿手雷'); knacks({ detonate: 1 }, '断臂'); knacks({ far: .15, dash: 1 }, '俯冲'); knacks({ behind: 1 }, '急转');
knacks({ after: ['缠手', .35] }, '收绳'); knacks({ snap: 1 }, '缠手'); knacks({ first: .3 }, '读分镜'); knacks({ lastap: .45 }, '收尾大格');
knacks({ mine: [2, '钉子'] }, '飞钉'); knacks({ detonate: 1 }, '簪'); knacks({ echo: .4 }, '共鸣');
knacks({ seven: .3 }, '七比三'); knacks({ snap: 1 }, '钝面'); knacks({ edge: .35, turf: ['rubble', 'wide'] }, '瓦落瓦落');
knacks({ swap: 1 }, '拍手'); knacks({ behind: 1, alt: .3 }, '连拍'); knacks({ blind: 1 }, '假拍');
knacks({ far: .12, dash: 1 }, '推进器重拳'); knacks({ still: .3 }, '大祓炮'); knacks({ still: .3, hop: 1 }, '三重大祓炮');
knacks({ turf: ['ice', 'plus'] }, '霜凪'); knacks({ onturf: ['ice', .35] }, '直瀑'); knacks({ wall: [3, '冰墙'] }, '冰墙');
knacks({ turf: ['miasma', 'plus', '毒血'] }, '溅血'); knacks({ settle: .8 }, '朽'); knacks({ stretch: 1 }, '翅王');
knacks({ lastap: .45 }, '第七发子弹'); knacks({ turf: ['spike', 'plus'] }, '液态金属'); knacks({ hull: .13 }, '虫铠'); knacks({ low: .4 }, '真球');
knacks({ bank: 1 }, '起舞'); knacks({ feast: 1, rest: .15 }, '完整仪式'); knacks({ run: .12 }, '踏拍'); knacks({ alt: .3 }, '加快节奏');
knacks({ bounce: .5 }, '菜刀'); knacks({ wall: [1, '卡车', 'back'] }, '卡车'); knacks({ bank: 1 }, '两天一夜'); knacks({ alone: .3 }, '标星'); knacks({ collide: .5 }, '相邻的星');
knacks({ near: .3 }, '降下拳师'); knacks({ dash: 1, desper: .5 }, '降下暴君'); knacks({ riposte: .7 }, '扭转天空'); knacks({ edge: .35 }, '碎空');
knacks({ far: .1 }, '直射'); knacks({ ill: .1 }, '追踪弹'); knacks({ allin: .17, hop: 1 }, '全力放出'); knacks({ turf: ['track', 'line'] }, '双式神'); knacks({ onturf: ['track', .4] }, '绞杀');
knacks({ behind: 1 }, '闪身'); knacks({ flee: 2, edge: .3 }, '带到半空'); knacks({ gather: 1 }, '苍'); knacks({ edge: .3 }, '赫'); knacks({ behind: 1, gang: .3 }, '影中突袭');
knacks({ run: .1 }, '二十四帧'); knacks({ after: ['二十四帧', .25] }, '冻结一秒'); knacks({ cdback: 1 }, '叠加加速'); knacks({ far: .1 }, '穿血'); knacks({ ill: .1 }, '超新星');
knacks({ settle: .8 }, '爆炸吧'); knacks({ flee: 2, collide: .35 }, '飞出去'); knacks({ edge: .3 }, '虹龙'); knacks({ riposte: .8 }, '假想怨灵'); knacks({ turf: ['miasma', 'wide', '残秽'] }, '咒灵群');
knacks({ snap: 1 }, '借来的咒言'); knacks({ mimic: .9 }, '现学现用'); knacks({ alt: .35 }, '刀上换术式'); knacks({ edge: .3 }, '加重一拳'); knacks({ bounce: .6 }, '凰轮'); knacks({ gather: 1, pay: .1 }, '黑洞');
knacks({ low: .3 }, '触碰'); knacks({ riposte: .6 }, '改变自身'); knacks({ bounce: .5 }, '多重魂·拨体'); knacks({ float: 1 }, '反重力'); knacks({ floaty: .4 }, '重压');
knacks({ collide: .4 }, '列车门'); knacks({ coin: 1 }, '弹珠'); knacks({ revenge: .35 }, '法槌'); knacks({ rob: 1 }, '没收'); knacks({ near: .25 }, '带电的棍');
knacks({ coin: 1 }, '吐槽'); knacks({ hull: .1, tossbad: 1 }, '没事人'); knacks({ stall: 1 }, '漫才舞台'); knacks({ turf: ['light', 'wide'] }, '洒下的光'); knacks({ purge: 1 }, '抹消术式'); knacks({ onturf: ['light', .35] }, '邪去侮之梯');
knacks({ riposte: .6 }, '死不了'); knacks({ wall: [2, '结界'] }, '随手的结界'); knacks({ mimic: .8 }, '前一具身体的术式'); knacks({ snap: 1 }, '千年的眼力');
knacks({ turf: ['fire', 'plus', '熔岩'] }, '火山口'); knacks({ after: ['火山口', .3] }, '火砾虫'); knacks({ wall: [1, '树根', 'back'] }, '树根'); knacks({ turf: ['bloom', 'plus'] }, '咒之种子'); knacks({ onturf: ['bloom', .35] }, '供花');
knacks({ turf: ['water', 'wide'] }, '大浪'); knacks({ onturf: ['water', .3] }, '死累累涌军'); knacks({ alone: .3 }, '棺木'); knacks({ after: ['棺木', .3] }, '数三声'); knacks({ stretch: 1 }, '虫潮'); knacks({ echo: .4 }, '烂生刀');
knacks({ riposte: .8 }, '提问'); knacks({ after: ['提问', .35] }, '剪刀');
// 学来的技巧和特级咒具
knacks({ echo: .5 }, '迳庭拳'); knacks({ first: .35, behind: 1 }, '偷袭'); knacks({ alt: .3 }, '咒具抢攻'); knacks({ revenge: .35 }, '拔刀'); knacks({ riposte: .5 }, '简易领域'); knacks({ riposte: .7 }, '落花之情'); knacks({ gang: .3 }, '咒骸助阵'); knacks({ hull: .08 }, '改造出来的帮手');
knacks({ detonate: 1, mine: [1, '咒具'] }, '自制咒具'); knacks({ low: .5 }, '宿傩的斩击'); knacks({ run: .12 }, '游云'); knacks({ onturf: ['water', .4] }, '神武解'); knacks({ far: .12 }, '飞天'); knacks({ purge: 1 }, '天逆鉾'); knacks({ first: .3 }, '扩张术式'); knacks({ allin: .12 }, '极之番'); knacks({ alt: .3 }, '术式反转');
// 对手的招：在你脚下留东西，蒙你的眼，把自己的病过给你。放出来的咒灵用同一套
knacks({ turf: ['fire', 'plus'] }, '割草引火 四面迎火 燃尽矿石 九尾燎原 八瓮烈酒 腹中百家 火尾 坠日 怨焰 断刃续火 火烧比叡山 尾焰 热灰'); knacks({ turf: ['fire', 'foot', '熔岩'] }, '熔岩掌');
knacks({ turf: ['miasma', 'plus'] }, '拱出毒石 吐雾 骨灰下海 挤脓疱 吐酸水 土虫蠕定'); knacks({ turf: ['miasma', 'foot', '毒血'] }, '毒血'); knacks({ turf: ['ice', 'plus'] }, '冰刃 沸水成冰');
knacks({ turf: ['water', 'wide'] }, '黑头顶海 讨勺灌船 断缆 海水 积水 满象'); knacks({ turf: ['water', 'foot'] }, '泼顶水'); knacks({ turf: ['bloom', 'plus'] }, '花田 紫藤绞颈');
knacks({ turf: ['spike', 'plus', '铁菱'], hop: 1 }, '撒铁菱'); knacks({ turf: ['spike', 'foot', '毒刺'] }, '毒刺 尾刺'); knacks({ turf: ['rubble', 'plus'] }, '摔磨盘 塌倒 光推咒力 无心巨人 掀帘探身 白象踏坑 灰浪 有重量的杀意 失控 再契象 跃砸');
knacks({ turf: ['web', 'plus'] }, '千丝缠柱 撒网'); knacks({ turf: ['shade', 'foot', '血坑'] }, '血坑招魂'); knacks({ turf: ['track', 'line'] }, '翼龙圈地'); knacks({ turf: ['light', 'plus'] }, '殿上生光');
knacks({ blind: 1 }, '由暗而生 孔雀障目 月蚀合围 吹灯 白云球'); knacks({ tossbad: 1 }, '过热病 抚物代身'); knacks({ hop: 1 }, '流镝马'); knacks({ echo: .4 }, '朱笔都状 沉井人形 倒刻姓名'); knacks({ rob: 1 }, '道旁装死');
