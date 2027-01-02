/* ---------- 自己动手的招 ---------- */
// 重做过的术式，点开一张牌以后要在棋盘上自己划、自己点、自己选。一招写成一份 OPS：
//   x 固定的属性   ap(S) 花几点   opts(S) 先挑的几个按钮   pick(S) 还要在棋盘上选什么，选够了返回 null
//   why(S) 眼下用不了的原因   run(S) 照着选的做   tries(S) 替玩家想几种选法，最好的那种当默认，「替我出招」也从里头挑
// S 是出这一招那一刻的样子，常用的动作都在 opS 里。留在地上的东西放 f.things，攒着的数目放 f.op，改的时候一律换新的，别动旧的
const OPS = {}, THING = {}, LINES = {}, OPSTART = {}, OPBELL = {}, OPSTRUCK = {}, OPWORTH = {}, OPSLIP = {}, OPFOOT = {}, OPGO = {}, OPSEEN = {}, OPFIRST = {};
// 前三种的玩法是早先重做的，招还是老写法，只多了流派
const KEPT = new Set(['frame', 'shadow', 'spirit']), hasLines = art => !!LINES[art], reDone = art => hasLines(art) && !KEPT.has(art);
const DIR8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], DIRN = ['右边', '右下', '下面', '左下', '左边', '左上', '上面', '右上'];
const xyCell = (x, y) => x < 0 || y < 0 || x > 5 || y >= boardRows ? -1 : x + 6 * y, stepTo = (c, d, n = 1) => xyCell(c % 6 + DIR8[d][0] * n, Math.floor(c / 6) + DIR8[d][1] * n);
const dirTo = (a, b) => { const x = b % 6 - a % 6, y = Math.floor(b / 6) - Math.floor(a / 6); return x || y ? (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8 : -1; };
const rayOf = (a, d, n = 9) => { const L = []; for (let i = 1; i <= n; i++) { const c = stepTo(a, d, i); if (c < 0) break; L.push(c); } return L; };
// 从 a 朝 d 那边一直推到场边，左右各宽 h 格
const broadOf = (a, d, h, n = 9) => { const [x, y] = DIR8[d], k = x && y ? 2 : 1; return battleTiles.filter(c => { const X = c % 6 - a % 6, Y = Math.floor(c / 6) - Math.floor(a / 6), go = X * x + Y * y; return go > 0 && Math.abs(X * y - Y * x) <= h * (k > 1 ? 1.01 : 1) && go / k <= n; }); };
const nearOf = (c, r) => battleTiles.filter(j => cellGap(c, j) <= r);
// 横竖斜着的一道，从 a 划到 b，最多 n 格
const strokeOf = (a, b, n) => { const d = dirTo(a, b); return d < 0 ? [a] : [a, ...rayOf(a, d, Math.min(n - 1, cellGap(a, b)))]; };
// 东西连成一片：从 c 出发，挨着的都算，按先后排
const spreadOf = (c, has) => { const L = has(c) ? [c] : [], seen = new Set(L); for (const a of L) for (const b of adjacentTiles(a)) if (!seen.has(b) && has(b)) { seen.add(b); L.push(b); } return L; };

/* ---------- 一招怎么写成字，怎么读回来 ---------- */
// op:哪张牌:挑的按钮:选的东西。一格写数字，几格用横线连起来
const opRead = s => (s || '').split('.').filter(Boolean).map(t => t.includes('-') ? t.split('-').filter(Boolean).map(Number) : +t), opWrite = p => p.map(v => Array.isArray(v) ? v.length > 1 ? v.join('-') : v[0] + '-' : v).join('.');
const opKey = (o, opt, p) => `op:${o.src || o.id}:${opt || ''}:${opWrite(p)}`;
function opOn(K, id, f) {
  if (!id.startsWith('op:') || K.on[id]) return; const [, src, opt, p] = id.split(':'), b = K.on[src]; if (!b?.op) return;
  const o = { ...b, id, src, opt, p: opRead(p) }; K.on[id] = o; const S = opS(K, f, o), O = OPS[o.op]; o.apFix = O.ap ? O.ap(S) : 2; if (O.ce) o.cost = Math.round(b.cost * O.ce(S));
}
const opOpts = (K, f, o) => OPS[o.op].opts?.(opS(K, f, o)) || [], opAp = (K, f, o) => { const O = OPS[o.op], L = opOpts(K, f, o).filter(q => !q.off); return O.ap ? Math.min(...(L.length ? L : [{ id: '' }]).map(q => O.ap(opS(K, f, { ...o, opt: q.id, p: [] })))) : 2; };
// 选到第几步了，选的合不合规矩
function opStep(K, f, o) { return OPS[o.op].pick?.(opS(K, f, o)) || null; }
function opFits(q, v) {
  if (!q) return false; const L = new Set(q.L || []);
  if (q.t === 'cell' || q.t === 'dir' || q.t === 'time') return L.has(v); if (!Array.isArray(v) || !v.length || v.length > q.n) return false;
  if (q.t === 'cells') return v.every(c => L.has(c)) && (q.rep || new Set(v).size === v.length);
  if (q.t === 'line') { const d = v.length > 1 ? dirTo(v[0], v[1]) : 0; return v.every((c, i) => L.has(c) && (!i || stepTo(v[i - 1], d) === c)); }
  if (q.t === 'path') { let at = q.from, was = -1, turn = 0; if (q.first && !q.first.includes(v[0])) return false; for (const c of v) { if (!L.has(c) || at !== undefined && cellGap(at, c) !== 1) return false; const d = at === undefined ? -1 : dirTo(at, c); if (was >= 0 && d !== was) turn++; was = d; at = c; } return turn <= (q.bends ?? 99); }
  return false;
}
// 只打得到几格之内的人：够不着的时候说还差几格，棋盘上就会把走过去能打到的格子圈出来
const farWhy = (S, r) => { if (!r || S.near(S.me, r).length) return ''; const g = Math.min(99, ...S.up.filter(S.seen).map(i => cellGap(S.me, S.cell(i)))); return g < 99 ? `还差${g - r}格` : '看不见他在哪'; };
function opWhy(K, f, o) {
  const O = OPS[o.op], S = opS(K, f, o), why = O.why?.(S) || farWhy(S, O.reach?.(S)); if (why) return why; if (!o.p) return '';
  const opt = opOpts(K, f, o); if (opt.length) { const q = opt.find(q => q.id === o.opt); if (!q) return '还没挑好'; if (q.off) return q.off; }
  for (let k = 0; k < o.p.length; k++) if (!opFits(O.pick?.(opS(K, f, { ...o, p: o.p.slice(0, k) })), o.p[k])) return '选的地方不对';
  const q = O.pick?.(S); return q && !q.end ? '还没选好' : O.bad?.(S) || '';
}
// 手指点过的几格，照这一步的规矩收成一个选法。线可以划歪一点，收成最近的那条直线
function opSnap(q, T) {
  const L = new Set(q.L || []), a = T[0], b = T[T.length - 1]; if (q.t === 'cell') return L.has(b) ? b : undefined; if (q.t === 'dir') { const d = dirTo(q.from, b); return L.has(d) ? d : undefined; }
  if (q.t === 'line') { const P = strokeOf(a, b, q.n), v = []; for (const c of P) { if (!L.has(c)) break; v.push(c); } return v.length ? v : undefined; }
  if (q.t === 'path') {
    // 从头到尾跟着手指走，跳过的格子自己补上，弯拐多了就停在那儿
    const v = []; let at = q.from; for (const c of T) { if (c === at) continue; const k = v.indexOf(c); if (k >= 0) { v.length = k + 1; at = c; continue; } for (let g = 0; at !== c && g < 9; g++) { const d = at === undefined ? -1 : dirTo(at, c), n = at === undefined ? c : stepTo(at, d); if (n < 0 || v.includes(n) || !opFits(q, [...v, n])) return v.length ? v : undefined; v.push(n); at = n; } } return v.length ? v : undefined;
  }
}

/* ---------- 出这一招的时候能做的事 ---------- */
function opS(K, f, o, log) {
  const x = [], pop = [], beats = [], sums = {}, lines = K.lines?.[o.ar] || [];
  const S = {
    K, f, o, x, pop, beats, sums, p: o.p || [], opt: o.opt || '', log, lv: i => lines[i] || 0, get me() { return f.cell; },
    say: t => { if (!x.includes(t)) x.push(t); }, mark: (id, t) => pop.push([id, t]),
    up: foesUp(f), cell: i => f.foes[i].cell, who: c => f.foes.findIndex(u => u.hp > 0 && !u.off && u.cell === c),
    on: L => [...new Set(L.map(c => S.who(c)).filter(i => i >= 0))],
    near: (c, r) => foesUp(f).filter(i => cellGap(f.foes[i].cell, c) <= r).sort((a, b) => cellGap(f.foes[a].cell, c) - cellGap(f.foes[b].cell, c)),
    busy: c => c < 0 || busyCells(f).has(c), seen: i => !f.foes[i].veil,
    n: k => f.op?.[k] || 0, set: (k, v) => { f.op = { ...f.op, [k]: v }; }, add: (k, v, top = 99) => { const was = S.n(k), now = Math.max(0, Math.min(top, was + v)); S.set(k, now); return now - was; },
    things: k => (f.things || []).filter(t => t.k === k), thing: (k, c) => (f.things || []).find(t => t.k === k && t.c === c),
    put: (k, c, q = {}) => { const t = { k, c, n: 1, due: f.r + (THING[k].r || 3) - 1, ...q }; f.things = [...(f.things || []), t]; return t; },
    swap: (t, q) => { const u = { ...t, ...q }; f.things = f.things.map(v => v === t ? u : v); return u; }, drop: fn => { f.things = (f.things || []).filter(t => typeof fn === 'function' ? !fn(t) : t !== fn); },
    // 演的时候分成一拍一拍的，一拍是一下画面加上它打中的人
    beat(fx, q = {}) { S.shut(); if (log) S.now = { fx, hits: [], at: f.cell, ...q }; },
    shut() { if (S.now) { S.now.s = mark(f); beats.push(S.now); S.now = null; } },
    hit(i, m = 1, q = {}) {
      const u = f.foes[i]; if (!u || u.hp <= 0 || u.off) return 0; const w = { ...o, sky: 1, base: Math.max(1, Math.round(o.base * m)), ...q };
      const stop = stuck(f, w, u), v = stop ? 0 : hurtFoe(u, q.flat ?? power1(K, f, w, u), w), h = sums[i] ||= { i, v: 0, stop: 1 }; h.v += v; if (!stop) { delete h.stop; if (v) quirkHurt(K, f, u, f, v, w, x, pop, 1); }
      if (S.now) { const b = S.now.hits.find(h => h.i === i); if (b && !stop) { b.v += v; b.k++; delete b.stop; } else if (!b) S.now.hits.push({ i, v, k: 1, ...(stop ? { stop: 1 } : 0) }); } return v;
    },
    firm: i => { const u = f.foes[i]; return !!u.root || flagOf(f, u) === '山'; },
    // 朝 d 那边推 n 格，路上踩着什么算什么，撞上人或者墙就停下
    push(i, d, n) {
      const u = f.foes[i], way = []; let to = u.cell, met = -1, edge = 0; if (!(u.hp > 0) || d < 0) return { n: 0, met, edge, to }; if (S.firm(i)) { S.say(`${u.nm}坐得稳，推也推不动`); return { n: 0, met, edge, to, firm: 1 }; }
      const busy = busyCells(f); for (let k = 0; k < n && k < 9; k++) { const c = stepTo(to, d); if (c < 0) { edge = 1; break; } if (busy.has(c)) { met = S.who(c); edge = met < 0 ? 1 : 0; break; } to = c; way.push(c); const t = turfAt(f, c); if (t?.k === 'ice') n++; }
      if (way.length) { u.cell = to; u.shovedAt = f.r; tread(f, u, way, x); } return { n: way.length, met, edge, to: u.cell, d, left: Math.max(0, n - way.length) };
    },
    // 往 c 那边拖 n 格，没有空地方就停
    draw(i, c, n) {
      const u = f.foes[i]; let k = 0; if (S.firm(i)) return 0;
      for (; k < n && u.hp > 0 && u.cell !== c; k++) { const busy = busyCells(f), g = cellGap(u.cell, c), to = adjacentTiles(u.cell).filter(v => !busy.has(v) && cellGap(v, c) < g).sort((a, b) => manhattan6(a, c) - manhattan6(b, c))[0]; if (to === undefined) break; u.cell = to; u.shovedAt = f.r; tread(f, u, [to], x); } return k;
    },
    // 撞在一起，两边都掉血
    crash(i, r, m, q) { if (r.met >= 0) { S.hit(i, m, q); S.hit(r.met, m, q); S.say(`${f.foes[i].nm}撞在${f.foes[r.met].nm}身上，两个人都掉了血`); } else if (r.edge) { S.hit(i, m, q); S.say(`${f.foes[i].nm}撞在了${stepTo(r.to, r.d) < 0 ? '场边' : '前面的东西上'}，又掉了一截血`); } return r.met >= 0 || r.edge; },
    go(c, say) { moveTo(f, f, c, say || '', x); if (!say) x.pop(); opFoot(K, f, x); },
    // 让他少出一招。同一个人隔一轮才能再来一次，不然谁都不用打了
    stun(i, t) { const u = f.foes[i]; if (!(u.hp > 0) || (u.stunAt ?? -9) > f.r - 2) return false; u.stunAt = f.r; let k = -1; f.q.forEach((s, j) => { if (j && s.startsWith('f' + i)) k = j; }); if (k > 0) f.q.splice(k, 1); else u.numb = Math.max(1, u.numb || 0); S.say(`${u.nm}${t}，少出一招`); pop.push(['e-f' + i, '少一招']); return true; },
    pin(i) { return pinDown(f, f.foes[i], x, 2); }, weak(i, m, t) { const u = f.foes[i]; u.weak = Math.min(u.weak ?? 1, m); S.say(`${u.nm}${t || ''}下一招伤害减少${breakOf(1 - m)}`); },
    sick(i, id, t) { const u = f.foes[i], n = u.hp > 0 && setBuff(f, u, id, K.dot); if (n) { S.say(`${u.nm}${n}`); pop.push(['e-f' + i, AIL[id].n]); } }, boon(id) { const n = setBuff(f, f, id, K.dot); if (n) { S.say(`你进入${n}`); pop.push(['e-me', AIL[id].n]); } },
    turf(k, L, m = .3, r, n) { layTurf(f, 'me', k, L, K.sp * m, x, n, r); }, heal(m, t) { const h = Math.min(f.hpM - f.hp, Math.round(f.hpM * m)); if (h > 0) { f.hp += h; S.say(`${t || ''}回了${h}血`); } return h; },
    ap(n, t) { f.ap = Math.min(Math.max(9, f.apMax || 6), apLeft(f) + n); S.say(`${t || ''}回了${n}点行动点`); pop.push(['e-me', `行动点+${n}`]); },
    dead: i => f.foes[i].hp <= 0, killed: () => Object.values(sums).filter(h => !h.stop && f.foes[h.i].hp <= 0).length
  };
  return S;
}
// 出完一招收尾：法阵转一格，招自带的状态挂上去，记进战报
function opAct(K, f, o, log, e) {
  const S = opS(K, f, o, log), O = OPS[o.op], up = foesUp(f).length; O.run(S); S.shut();
  const H = Object.values(S.sums), L = H.filter(h => !h.stop).map(h => h.i); if (L.length) { f.rise = 1; f.fguard = 1; }
  for (const h of H) { const u = f.foes[h.i], w = ringOf(u); if (!w || !h.v || u.hp <= 0) continue; const a = myAffinity(K, f, o), k = wheelKind(u, o, a); learnt(w, k ? 'k:' + k : 'op' + o.op, k || o.n0 || o.n); S.x.push(k ? `法阵转了一格，${k}往后伤害都会减少` : '法阵转了一格，这一招再用伤害就会减少'); wheelMend(u, h.v, S.x); }
  if (o.base && L.length) myBuff(K, f, o, L.filter(i => f.foes[i].hp > 0), S.x, l => S.pop.push(l)); O.after?.(S, L);
  f.opn = { ...f.opn, [o.op]: (f.opn?.r === f.r ? f.opn[o.op] || 0 : 0) + 1, r: f.r, all: { ...f.opn?.all, [o.op]: (f.opn?.all?.[o.op] || 0) + 1 } };
  retarget(f); if (log) log.push({ ...e, n: S.name || e.n, d: S.tell || e.d, t: S.tier || e.t, op: 1, beats: S.beats, hits: H, x: S.x, pop: S.pop, swath: undefined, fell: up - foesUp(f).length, s: mark(f) }); return S;
}
// 这一轮、这一场放过几次
const opTimes = (f, n) => f.opn?.r === f.r ? f.opn[n] || 0 : 0, opEver = (f, n) => f.opn?.all?.[n] || 0;

/* ---------- 先在心里试一遍 ---------- */
// 把这一招放在复制出来的战场上走一遍，看打掉多少血、人被推到了哪儿。棋盘上的预览和默认的选法都从这儿来
function opTry(K, f, id) {
  const g = cloneF(f), k = { ...K, spin: 0, dice: null, on: { ...K.on } }; opOn(k, id, g); const o = k.on[id]; if (!o) return null; const why = opWhy(k, g, o); if (why) return { why }; const log = [], S = opAct(k, g, o, log, { by: 'me', id, n: o.n, d: '', t: 0 });
  const hurt = f.foes.map((u, i) => Math.max(0, u.hp - g.foes[i].hp)); return { id, o, g, S, hurt, dealt: sum(hurt), fell: f.foes.map((u, i) => u.hp > 0 && g.foes[i].hp <= 0), to: g.foes.map(u => u.cell), beats: log[0].beats };
}
const opScore = (K, f, t) => { const all = sum(f.foes.map(u => u.hpM)); return t.dealt / all * 3 + .3 * t.fell.filter(Boolean).length + opWorth(K, t.g) - opWorth(K, f) + (t.g.hp - f.hp) / f.hpM * 1.5 + .05 * sum(t.g.foes.map((u, i) => (u.stunAt === f.r && f.foes[i].stunAt !== f.r ? 2 : 0) + (u.weak < (f.foes[i].weak ?? 1) ? 1 : 0))) + .02 * ((t.g.ap ?? 6) - (f.ap ?? 6)); };
// 几种选法里挑最好的。同一步里反复要用，记在 K 上
function opIdeas(K, f, o) { const O = OPS[o.op], out = []; for (const q of opOpts(K, f, o).filter(q => !q.off).map(q => q.id).concat(OPS[o.op].opts ? [] : '')) { const S = opS(K, f, { ...o, opt: q, p: [] }); for (const p of O.tries ? O.tries(S) : [[]]) out.push(opKey(o, q, p)); } return [...new Set(out)]; }
function opBest(K, f, o, opt) {
  const k = o.id + '/' + (opt ?? ''), box = K.opBox ||= new Map(); if (box.has(k)) return box.get(k); let best = null, top = -1e9;
  for (const id of opIdeas(K, f, o)) { if (opt !== undefined && id.split(':')[2] !== opt) continue; const t = opTry(K, f, id); if (!t || t.why) continue; const v = opScore(K, f, t) - .004 * (t.o.apFix || 0); if (v > top) { top = v; best = t; } } box.set(k, best); return best;
}
// 「替我出招」：每张牌的每种选法都比一比。够不着的贴身招，先算上走过去那一步
function opAdvise(K, f, consider) {
  { const G = new Set(Object.keys(OPGO).filter(a => K.lines?.[a]).flatMap(a => OPGO[a](K, f))); if (G.size && !f.apCharge) for (const o of fieldSteps(f)) if (o.walk === 'me' && o.cell != null && G.has(o.cell) && !o.ap.cost) consider(o.id, cloneF(f), .15); }
  for (const o of K.mine) { if (!o.op || OPS[o.op].hush || o.fatal || o.life && !(f.big && f.F > K.pow - 1)) continue; if (!block(K, f, o)) for (const id of opIdeas(K, f, o)) { opOn(K, id, f); if (!block(K, f, K.on[id])) consider(id, cloneF(f)); } if (!OPS[o.op].close || S_near(f)) continue; const to = pinnedHere(f, f) || submerged(f) ? null : walkPath(f, f, aimAt(f)); if (!to?.length || to.length > walkAllowance(f, f)) continue; const g = cloneF(f), via = stepIn(g, to), k = { ...K, on: { ...K.on }, opBox: null }; if (block(k, g, o)) continue; const t = opBest(k, g, o); if (t) { opOn(k, t.id, g); if (!block(k, g, k.on[t.id])) consider(t.id, g, 0, via, k); } }
}
const S_near = f => foesUp(f).some(i => cellGap(f.cell, f.foes[i].cell) <= 1);
const opWorth = (K, f) => sum((f.things || []).map(t => THING[t.k]?.worth?.(f, t) || 0)) + sum(Object.keys(K.lines || {}).map(a => OPWORTH[a]?.(K, f) || 0));

/* ---------- 每一轮结束 ---------- */
function opBell(K, f, rec) {
  for (const a in OPBELL) if (K.lines?.[a]) OPBELL[a](K, f, rec); if (f.things?.some(t => t.due <= f.r)) f.things = f.things.filter(t => t.due > f.r);
}
// 一轮结束的时候地上的东西自己打一下，写法跟出招一样
function opTick(K, f, rec, art, q, fn) { const b = K.mine.find(o => o.ar === art && o.op === q.op) || K.mine.find(o => o.ar === art && o.base); if (!b) return; const S = opS(K, f, { ...b, n: q.n, n0: q.n, base: q.base ?? b.base }, 1); fn(S); S.shut(); const H = Object.values(S.sums); if (H.length || S.x.length || S.beats.length) rec({ by: 'me', ar: art, n: q.n, d: q.d, full: 1, k: 'art', t: q.t || 9, op: 1, bell: 1, beats: S.beats, x: S.x, pop: S.pop }, H); }
// 对手这一下打在你身上，或者停在了你面前
const opStruck = (K, f, i, o, v, x, pop) => { for (const a in OPSTRUCK) if (K.lines?.[a]) OPSTRUCK[a](K, f, i, o, v, x, pop); };
// 他这一下本来打得到你，被你骗过去了；你走到了一格上，脚边有东西
const opSlip = (K, f, i, o, v, hits, x, pop) => Object.keys(OPSLIP).some(a => K.lines?.[a] && OPSLIP[a](K, f, i, o, v, hits, x, pop)), opFoot = (K, f, x) => { for (const a in OPFOOT) if (K.lines?.[a]) OPFOOT[a](K, f, x); };
const opSeen = (K, f, i, o, x) => { for (const a in OPSEEN) if (K.lines?.[a]) OPSEEN[a](K, f, i, o, x); }, opFirst = (K, f) => { for (const a in OPFIRST) if (K.lines?.[a]) { const id = OPFIRST[a](K, f); if (id) return id; } };
const opBegin = (c, f) => { const L = [c.art?.id, ...(c.arts || [])].filter(a => a && reDone(a)); for (const a of L) OPSTART[a]?.(c, f, linesOf3(c)[a] || [0, 0, 0]); };

/* ---------- 流派 ---------- */
// 每种术式有三条路，每条路三步。术式用得多了就悟出一步，走哪条自己挑。会扩张术式和极之番的人各多悟一步
const LINE_AT = [0, 5, 12, 20, 30, 42, 56, 72, 90], linesOf3 = c => c.lines3 || {};
const lineGot = (c, a) => sum(c.lines3?.[a] || []), lineDue = (c, a) => { const n = c.xp3?.[a] || 0, own = a === c.art?.id ? ['ext', 'max'].filter(k => owns(c, k)).length : 0; return Math.min(9, LINE_AT.filter(v => n >= v).length + own) - lineGot(c, a); };
const lineArts = c => [c.art?.id, ...(c.arts || [])].filter(a => a && hasLines(a)), lineNext = c => noCE(c) ? undefined : lineArts(c).find(a => lineDue(c, a) > 0 && lineCards(c, a).length);
const lineAdd = (c, a, k) => { const L = [...(c.lines3?.[a] || [0, 0, 0])]; L[k] = Math.min(3, L[k] + 1); c.lines3 = { ...c.lines3, [a]: L }; }, lineXp = (c, a, n) => { if (hasLines(a)) c.xp3 = { ...c.xp3, [a]: (c.xp3?.[a] || 0) + n }; };
const lineOpen = (c, a, k) => !LINES[a][k][2] || !!LINES[a][k][2](c);
// 人家替自己练好的：差几步就轮着补几步，给模拟器和队友用
const lineFill = (c, n) => { for (const a of lineArts(c)) for (let k = 0; lineGot(c, a) < Math.min(9, n) && k < 27; k++) { const L = c.lines3?.[a] || [0, 0, 0], i = (hash(c.name || a) + k) % 3; if (L[i] < 3 && lineOpen(c, a, i) && (L[i] <= Math.min(...L) || k % 2)) lineAdd(c, a, i); } };
const lineCards = (c, a) => LINES[a].map(([n, L], k) => { const v = c.lines3?.[a]?.[k] || 0; return v < 3 && lineOpen(c, a, k) ? { k, n, v: v + 1, d: L[v] } : null; }).filter(Boolean);

/* ---------- 牌面 ---------- */
const OP_TAG = { cell: '点一格', dir: '选方向', line: '划一道', path: '拉一条线', cells: '点几格' };
function opCard(c, K, f, o, off) {
  const O = OPS[o.op], S = opS(K, f, o), ap = apInfo(K, f, o), best = off ? null : opBest(K, f, o), val = best ? best.dealt : 0, q = O.pick?.(S), L = opOpts(K, f, o), tips = (O.tip?.(S) || [o.d, '', '']).map(t => t || ''), cost = Math.round(price(f, o) * coreCost(K, f, o));
  const pay = o.blood && K.blood ? purse(K, f, o.blood) : null, more = [pay && [pay.bag && `用掉${two(pay.bag)}袋血`, pay.make && `花${pay.make * K.makeCost}咒力造血`, pay.life && `流掉自己${Math.round(DROP * pay.life * 100)}%的血`].filter(Boolean).join('，'), tied(f, o) && '跟在上一个术式后面，咒力只花60%', o.cd && `放完要再出${two(o.cd)}招才能再放`].filter(Boolean); if (more.length) tips[2] = [tips[2], ...more].filter(Boolean).join('。');
  if (ap.boost) ap.values = AP_GAIN.map(m => Math.round(val * m)); const ways = (K.lines?.[o.ar] || []).map((v, i) => v ? LINES[o.ar][i][0] + CN[v] : '').filter(Boolean);
  return { ap, knack: '', tips, next: ways.length ? '练到了' + ways.join('、') : '', zone: [], range: O.reach ? O.reach(S) < 2 ? '近身' : `${O.reach(S)}格之内` : '', span: O.reach ? O.reach(S) < 2 ? ['melee', 1] : ['single', O.reach(S)] : null, on: 'me', count: best ? best.hurt.filter(Boolean).length : 0, summon: 0, risk: 0, ask: '', op: o.op, again: O.again ? 1 : 0, id: o.id, way: o.way, n: o.n, t: o.t, w: 1, val: val || '', cost, off, tip: tips.filter(Boolean).join('。'), up: '', k: o.k, held: 0, tie: !off && tied(f, o) ? 1 : 0, domainPower: 0, s: nick(o.n), g: groupOf({ ...o, k: 'art' }), all: best ? best.hurt.filter(Boolean).length > 1 : false, one: false, pay: off || !pay ? '' : pay.life ? '命' : pay.make ? '造血' : pay.bag ? '袋' : '', tag: off ? '' : O.tag?.(S) || OP_TAG[L.length ? '' : q?.t] || (L.length ? '先挑一样' : '直接放'), volt: '' };
}

/* ---------- 悟出一步 ---------- */
// 一句话说清这家怎么打，挑术式和看人物的时候用
const PLAY3 = {
  infinity: '把苍放在格子上拖人，用赫把人弹飞，赫打进还留着的苍里就合成茈。', shrine: '手指在棋盘上划一道就是一记解，划过的地方留着刀口，刀口连成一片以后放开，火顺着刀口烧。', blood: '放血凝成血珠，带在身上能让穿血拐着弯打得更远，摆在地上能用超新星一颗接一颗炸。',
  speech: '先挑说给谁听，再把话说出口。话说得越狠，嗓子坏得越快，坏到头就哑。', straw: '把钉子敲在人身上和地上，攒够了一起炸。打掉他一大截血会掉下一块，捡起来就能隔着多远放共鸣。', soul: '碰到人以后一处一处地捏，捏坏几处灵魂就散架。自己的身体也能改，还能吐出改造人。',
  boogie: '点两样东西让它们换位置，自己、对手、队友和墙都行，还能等他出手的时候把别人换到他的招底下。', build: '左轮打空以后凭空再造一发，液态金属能当刺、当墙、当铠甲，领域练成以后还能推出一颗真球。', ice: '寒气把地面冻成冰，冰上的人一推就滑出去，冰柱砸在冰上，连着的冰整片碎开。',
  crow: '把乌鸦放到场上盯人，被盯的人受到的伤害会增加。给一只乌鸦画一条线，它就带着全部咒力撞过去。', puppetry: '开炮以前先定灌进去几年的咒力，灌得越多打得越宽，用掉就没有了。机体打坏了能换一台。', gamble: '打中人攒保留珠，花珠子转三个数字，中了大奖以后几轮之内咒力用不完，伤口自己长好。',
  mass: '出拳和踢凰轮以前先加几层质量，加得越多伤害越高。血快见底的时候能在脚下张开黑洞。', blast: '先定蓄多少咒力再开炮，蓄得越满打得越宽。追踪弹照着你画的路拐弯。', copy: '对手用过的招会变成刀插在地上，走过去拔出来就能原样还给他。',
  court: '开庭审人，从三样证据里挑一样能戳穿他的，判了死刑就能拿到处刑人之剑。', ratio: '砍之前身上会出现一把尺子，量到七比三的那一下点住，砍在弱点上什么都挡不住。'
};
const lineTold = (c, a) => (c?.lines3?.[a] || []).map((v, i) => v ? LINES[a]?.[i][0] + CN[v] : '').filter(Boolean).join('、');
function lineStep(c) {
  const st = c.st, a = st.sim || st.i < 0 || !['turn', 'daily', 'who', 'ev', 'month'].includes(st.ph) ? '' : lineNext(c); if (!a) return null; const A = artById(a), got = lineGot(c, a);
  const L = lineCards(c, a).map(q => ({ id: 'l' + q.k, n: q.n + CN[q.v], w: 33, t: 5 + q.v * 2, go: `${q.n}，第${CN[q.v]}步`, h: q.d, k: q.k, v: q.v, line: q.n }));
  return { key: 'hone', head: '悟出一步', title: A.n, btn: '悟出一步', ms: .6, ask: '', askPick: got ? `${A.n}越用越顺手，你又悟出了一步。这一步往哪条路走？` : `${A.n}有三条路可以练，每条路有三步，打得越多悟得越多。先往哪条路走一步？`, list: L, pick: L, put: o => { lineAdd(c, a, o.k); note(c, `你在${A.n}上悟出了一步，${o.line}练到了第${CN[o.v]}步。${o.h}`, 'up'); } };
}

/* ---------- 手里有多少 ---------- */
// 战斗里行动点底下那一排小牌子：血珠几颗、嗓子坏到几分、存着几年咒力
const OPCHIP = {
  infinity: f => [[f.burn ? '熔断中' : wallUp(f) ? '不可侵开着' : '不可侵没开', '#9FC9FF'], ...(f.things || []).filter(t => t.k === 'blue').map(t => [`苍还留${two(Math.max(1, t.due - f.r + 1))}轮`, '#83BDFF']), f.op?.calm && [`攒了${two(f.op.calm)}层，茈的伤害增加${breakOf(.25 * f.op.calm)}`, '#D3ACFF'], f.blue && !f.burn && ['拳头裹着苍', '#99CFFF']],
  shrine: f => { const n = (f.things || []).filter(t => t.k === 'cut').length; return [[n ? `刀口${n}格` : '地上没有刀口', '#FF9A92'], f.op?.chant && [`咒词念了${two(f.op.chant)}轮`, '#FFD0A0']]; },
  blood: f => [[`身上血珠${f.op?.bead || 0}颗`, '#FF8D98'], beadsOn(f).length && [`地上${beadsOn(f).length}颗`, '#FF8D98']], speech: f => [f.op?.hush >= f.r ? ['嗓子哑了', '#FF6F6F'] : [`嗓子坏了${f.op?.throat || 0}分，十分就哑`, (f.op?.throat || 0) > 6 ? '#FF9A92' : '#FFB3CF']],
  straw: f => [[`人身上钉子${sum(f.foes.map(u => u.hp > 0 ? nailsOn(u) : 0))}根`, '#FFD98A'], pegs(f).length && [`地上${pegs(f).length}根`, '#FFD98A'], ...f.foes.filter(u => u.hp > 0 && u.held).map(u => [`手里有${u.nm}的一块`, '#FF9A7A'])], soul: f => [[`改造人${f.op?.men || 0}个`, '#9FE0D0'], f.hull?.v && [`硬壳还能挡${f.hull.v}血`, '#9FE0D0']],
  boogie: f => [f.op?.feint ? ['他的下一招会打空', '#B9A6FF'] : f.op?.waits ? [`等着跟${f.foes[f.op.waitFor]?.nm}换位置`, '#B9A6FF'] : ['还没有准备', '#8d8797']], build: (f, L) => [[(f.op?.shot || 0) >= (L[0] ? 4 : 6) ? '下一发凭空造出来' : `再打${two((L[0] ? 4 : 6) - (f.op?.shot || 0))}发就有那一发`, '#FFD98A'], [`液态金属${f.op?.metal ?? metalMax(L)}格`, '#C6CEDA'], f.hull?.v && [`铠甲还能挡${f.hull.v}血`, '#C6CEDA']],
  ice: f => [[`地上结冰${iceCells(f).length}格`, '#8FE0FF'], ...f.foes.filter(u => u.hp > 0 && u.cold && !frozen(f, u)).map(u => [`${u.nm}冻了${two(u.cold)}层`, '#8FE0FF'])], crow: f => [[`身边乌鸦${f.op?.bird || 0}只`, '#A9B4FF'], [`场上${(f.things || []).filter(t => t.k === 'crow').length}只`, '#A9B4FF']], puppetry: f => [[`存着${f.op?.year || 0}年咒力`, '#FFB45C'], [`备用机体${f.op?.spare || 0}台`, '#FFB45C']],
  gamble: f => [f.jack > 0 ? [`大奖还剩${two(f.jack)}轮`, '#FFD85C'] : [`保留珠${f.op?.ball || 0}颗`, '#FFD85C'], f.op?.near && !(f.jack > 0) && ['听牌了', '#FF9A7A']], mass: f => (f.things || []).filter(t => t.k === 'hole').map(t => [`黑洞还开${two(Math.max(1, t.due - f.r + 1))}轮`, '#C9A0FF']), copy: f => [[blades(f).length ? `手里有${blades(f).join('、')}` : '手里没有刀', '#F7A6CF'], (f.things || []).some(t => t.k === 'rika') && ['里香在你身后', '#E8D8FF']],
  court: f => [[`罪证${f.op?.proof || 0}份`, '#E8C46E'], f.op?.exec >= f.r && [`处刑人之剑还能用${two(f.op.exec - f.r + 1)}轮`, '#FFFBE8']], ratio: (f, L) => [[roundsOf(f) >= (L[2] ? 3 : 5) ? '加班中，伤害增加' : `第${CN[L[2] ? 3 : 5]}轮开始加班`, '#F0C24B'], f.op?.hot > 1 && [`连着停准${two(f.op.hot)}次`, '#FFD98A']]
};
const opChips = (c, f) => noCE(c) ? [] : lineArts(c).flatMap(a => (OPCHIP[a]?.(f, c.lines3?.[a] || [0, 0, 0]) || []).filter(Boolean));
