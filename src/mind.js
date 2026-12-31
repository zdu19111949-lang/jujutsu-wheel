// 推线的人怎么想。WISH 他要什么，世界 W 里写着他手里有什么，W.lie 写着他信了什么假话。下一步干什么是拿这三样现找的，没有单子
// PLOT 是他们能干的事，WORDS 是写给这些事的字。写法见 docs/road.md
const WISH = {}, PLOT = {}, WORDS = {};
const dayNo = s => Math.round(Date.UTC(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5), dayStr = n => new Date(n * 864e5).toISOString().slice(0, 10), yearAt = n => 1970 + n / 365.2425;
const dayCN = (n, y) => { const [a, b, d] = dayStr(n).split('-').map(Number); return `${y ? a + ' 年 ' : ''}${b} 月 ${d} 日`; };
// 条件：值要一样，数组是哪个都行，'!x' 是只要不是它，{ min, max } 比大小，函数自己说
const meets = (V, q) => typeof q === 'function' ? !!q(V) : Object.entries(q || {}).every(([k, v]) => { const x = V[k]; return Array.isArray(v) ? v.includes(x) : typeof v === 'string' && v[0] === '!' ? x !== v.slice(1) : v && typeof v === 'object' ? (v.min === undefined || x >= v.min) && (v.max === undefined || x <= v.max) : x === v; });
// 改世界：'+3' '-1' 是加减，别的直接换成新的
const setOf_ = (V, set) => { const o = {}; for (const k in set || {}) { const v = set[k]; o[k] = typeof v === 'string' && /^[+-]\d+$/.test(v) ? (V[k] || 0) + +v : v; } return o; };
const viewOf = (W, who) => W.lie?.[who] ? { ...W, ...W.lie[who] } : W;
// 这件事最早哪天办得成
const plotDay = (p, now) => { if (p.on) { const d = dayNo(p.on); return d >= now ? d : null; } const [a, b] = p.win || ['2006-01-01', '2018-12-23'], d = Math.max(now + (p.lead ?? 5), dayNo(a)); return d <= dayNo(b) ? d : null; };
const outOf = (p, W, me) => { let b = null, m = -1; for (const o of p.out) { const k = (o.if && !o.if(W, me)) ? 0 : typeof o.k === 'function' ? o.k(W, me) : o.k ?? 1; if (k > m) { m = k; b = o; } } return b; };
// 为了他最看重的那样东西，找一串加起来最省力的事。头一样怎么都办不成，才去想第二样
function planOf(W, who, now, salt) {
  const M = WISH[who], V0 = viewOf(W, who); if (M.live && !M.live(V0)) return null;
  const A = Object.values(PLOT).filter(p => p.by === who && !W.done[p.id] && !W.tried[p.id]), want = typeof M.want === 'function' ? M.want(V0) : M.want;
  const cost = (p, V) => (typeof p.cost === 'function' ? p.cost(V) : p.cost ?? 1) * (salt ? 1 + .3 * (hash(salt + p.id) % 100) / 100 : 1);
  for (const g of want) {
    if (g.ok(V0)) continue; let best = null, n = 0;
    (function go(V, day, left, sum, path) {
      if (best && sum >= best.sum || ++n > 6000) return; if (g.ok(V)) { best = { sum, path: path.slice(), n: g.n }; return; } if (path.length > 7) return;
      for (const p of left) { const d = plotDay(p, day); if (d === null || !meets(V, p.need)) continue; path.push({ id: p.id, on: d }); go({ ...V, ...setOf_(V, p.aim || p.out[0].set) }, d, left.filter(q => q !== p), sum + cost(p, V), path); path.pop(); }
    })(V0, now, A, 0, []);
    if (best) return best;
  }
  return null;
}
// 眼下每个人打定的主意。主意没有变，日子也不变
function mindAll(W, now, old = {}) {
  const N = {}, keep = (k, id, on) => { N[k] = { id, on: old[k]?.id === id && old[k].on >= now ? old[k].on : on }; }, salt = W.far ? (W.seed || 1) + '|' : '';
  if (!W.era) for (const who in WISH) { const p = planOf(W, who, now, salt); if (p) { keep(who, p.path[0].id, p.path[0].on); N[who].path = p.path.map(x => x.id); } }
  for (const p of Object.values(PLOT)) if (p.by === 'sky' && !p.last && inEra(W, p) && !W.done[p.id] && !W.tried[p.id] && meets(W, p.need)) { const d = plotDay(p, now); if (d !== null || old['sky:' + p.id]?.on >= now) keep('sky:' + p.id, p.id, d ?? old['sky:' + p.id].on); }
  return N;
}
const mindNext = (N, end) => Object.entries(N).map(([k, x]) => ({ ...x, by: k })).filter(x => x.on < end && !PLOT[x.id].last).sort((a, b) => a.on - b.on || PLOT[a.id].at0 - PLOT[b.id].at0)[0] || null;
function worldSet(W, set, day) { const o = setOf_(W, set); for (const k in o) { if (W.fix?.[k] || k === 'loose' && W.suku !== 'finger') continue; if (o[k] === 'dead' && W[k] !== 'dead') W.dead[k] = Math.floor(yearAt(day)); W[k] = o[k]; } }
const worldLie = (W, lie) => { for (const w in lie || {}) W.lie[w] = { ...W.lie[w], ...lie[w] }; }, worldTell = (W, who) => { for (const w of [who].flat()) delete W.lie[w]; }, worldKnow = (W, know) => { for (const w in know || {}) for (const k of know[w]) if (W.lie[w]) delete W.lie[w][k]; };
// 一件事出了结果
function plotDone(W, p, id, day, me) {
  const o = p.out.find(x => x.id === id) || p.out[0]; W.done[p.id] = o.id; worldSet(W, o.set, day); worldLie(W, o.lie); worldKnow(W, o.know); o.f?.(W, me); if (o.id !== p.out[0].id || !p.book) W.far++;
  const of = p.of || WISH[p.by]?.of; return { o, of };
}
// 到了日子，条件其实对不上：他信的是假话。这件事办不成，他知道真的了
function plotMiss(W, p, day, me) { W.tried[p.id] = 1; const L = W.lie[p.by]; if (L) for (const k of Object.keys(typeof p.need === 'object' ? p.need : L)) delete L[k]; if (p.miss) { worldSet(W, p.miss.set, day); p.miss.f?.(W, me); } W.far++; }
// 单子里不用自己写 id。WORDS 里的字并进 PLOT，out 按 id 并，WORDS.x.far 就是头一条的 far
function mindInit() {
  if (mindInit.did) return; mindInit.did = 1; for (const X of [WISH, PLOT, EV]) for (const k in X) X[k].id = k; let n = 0; for (const k in PLOT) PLOT[k].at0 = n++;
  for (const k in WORDS) { const p = PLOT[k], w = WORDS[k]; if (!p) continue; for (const f in w) if (f === 'far') p.out[0].far ||= w.far; else if (f !== 'out') p[f] = w[f]; const O = Array.isArray(w.out) ? Object.fromEntries(w.out.map(o => [o.id, o])) : w.out || {}; for (const id in O) { const o = p.out.find(x => x.id === id); if (o) Object.assign(o, O[id]); else p.out.push({ id, ...O[id] }); } }
}
const newWorld = seed => ({ ...JSON.parse(JSON.stringify(W0)), fame: 0, far: 0, seed, dead: {}, done: {}, tried: {}, lie: JSON.parse(JSON.stringify(LIE0)) });
// 没有玩家，从 a 空跑到 b。古代和前面没赶上的年头都这么过
function worldRun(W, a, b, plan = {}, tell) {
  mindInit(); let day = a; for (let n = 0; n < 200; n++) { plan = mindAll(W, day, plan); const x = mindNext(plan, b); if (!x) break; day = x.on; const p = PLOT[x.id]; if (!meets(W, p.need)) { plotMiss(W, p, day, null); tell?.(day, p, null); continue; } const { o } = plotDone(W, p, outOf(p, W, null).id, day, null); tell?.(day, p, o); }
  return plan;
}
