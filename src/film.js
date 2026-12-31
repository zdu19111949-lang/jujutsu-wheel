// 投射咒法：预定。一秒拆成二十四帧，先把动作一格一格排好，再照着一口气演完，一轮演一次
// 走一格两帧，打一下六帧，拍一掌八帧，每八帧算一点行动点，正好排满二十四帧的话最后一下重五成
// 马上演是一套连打。等他出手再演，对手那一招已经收不住了，人却不在原地。对不上画好的位置，自己会僵住一秒
const FILM = { max: 24, per: 8, go: 2, hit: 6, palm: 8, k: .46, slap: .4, full: 1.5, rest: 2, stiff: 2 };
// 排好的动作写成一串：数字是走到哪一格，x 是打第几个对手，p 是拍他一掌
const filmRead = s => (s || '').split('.').filter(Boolean).map(t => /^\d+$/.test(t) ? { t: 'go', c: +t } : { t: t[0] === 'p' ? 'palm' : 'hit', i: +t.slice(1) }), filmWrite = L => L.map(a => a.t === 'go' ? a.c : (a.t === 'palm' ? 'p' : 'x') + a.i).join('.');
const filmLen = L => sum(L.map(a => FILM[a.t])), filmAp = L => Math.ceil(filmLen(L) / FILM.per);
// 谁站在哪一格。等他出手的时候要看的是他走过来以后的位置
const filmSeats = f => ({ me: f.cell, foes: f.foes.map(u => u.hp > 0 && !u.off ? u.cell : -1), busy: fieldUnits(f).filter(a => a.u !== f).map(a => a.u.cell) });
// 照着走一遍：停在哪一格，打得到几下，哪一步对不上
function filmWalk(L, S) {
  let at = S.me, hits = 0;
  for (const a of L) {
    if (a.t === 'go') { if (cellGap(at, a.c) !== 1) return { at, hits, why: '两格没有挨着' }; if (S.busy.includes(a.c)) return { at, hits, why: '那一格有人' }; at = a.c; continue; }
    const t = S.foes[a.i]; if (!(t >= 0)) return { at, hits, why: '他已经倒下了' }; if (cellGap(at, t) > 1) return { at, hits, why: '够不着他' }; hits++;
  }
  return { at, hits, why: '' };
}
const filmMoves = (c, base, put) => put('m' + (base + 5), '预定', '把接下来一秒要做的动作一帧一帧画好', 0, { film: 1, k: 'art', t: 10, cd: 0, cost: 0, apFix: 1 });
// 挑完动作才有的招：fr:n:动作 马上演，fr:w:动作 等他出手再演
function filmOn(K, id) {
  if (!id.startsWith('fr:')) return; const [, m, s] = id.split(':'), L = filmRead(s), b = K.mine.find(o => o.film), F = K.film; if (!b || !F || !L.length || m !== 'n' && m !== 'w' || filmLen(L) > FILM.max || !L.some(a => a.t !== 'go')) return;
  const n = t => L.filter(a => a.t === t).length; K.on[id] = { ...b, id, src: b.id, n: '二十四帧', acts: L, wait: m === 'w' ? 1 : 0, apFix: filmAp(L), cost: Math.round(F.m0.cost * .5 * n('hit') + F.m1.cost * .6 * n('palm')) };
}
function filmWhy(K, f, o) {
  if (f.burn) return '术式熔断'; if (f.filmR === f.r) return '这一轮演过了'; if (!o.acts) return ''; if (f.film) return '已经排好了';
  if (o.wait && f.filmW !== undefined && f.r - f.filmW < FILM.rest) return '身体要缓一轮'; if (pinnedHere(f, f) && o.acts.some(a => a.t === 'go')) return '被束缚';
  return o.wait ? '' : filmWalk(o.acts, filmSeats(f)).why;
}
// 出这一招：马上演就当场演完，等他出手就先记着，这一轮的行动到此为止
function filmAct(K, f, o, log, e) {
  f.filmR = f.r; if (!o.wait) return filmRun(K, f, o.acts, log);
  f.filmW = f.r; f.film = { L: o.acts }; f.apCarry = Math.min(1, apLeft(f)); f.ap = 0;
  if (log) log.push({ ...e, n: '预定', d: '把接下来一秒的动作画在了脑子里，等着对手先出手', k: 'ward', booked: o.acts.map(a => a.t), hits: [], s: mark(f) });
}
// 照着排好的演。i 是正在朝你出手的那个对手，没有就是 -1。返回有没有把他定住
function filmRun(K, f, L, log, i = -1) {
  const F = K.film, r = K.cores.find(r => r.id === 'frame'), x = [], pop = [], sums = {}, reel = [], from = f.cell, seats = mark(f).cells, last = L.map(a => a.t !== 'go').lastIndexOf(true), full = filmLen(L) === FILM.max; let bad = '', froze = -1, land = 0;
  for (const [j, a] of L.entries()) {
    if (a.t === 'go') {
      if (pinnedHere(f, f)) { bad = '你被束缚在原地'; break; } if (cellGap(f.cell, a.c) !== 1 || fieldUnits(f).some(q => q.u !== f && q.u.cell === a.c)) { bad = '画好的那一格已经有人了'; break; }
      f.cell = a.c; reel.push({ c: a.c }); continue;
    }
    const u = f.foes[a.i]; if (!u || u.hp <= 0 || u.off) continue; if (cellGap(f.cell, u.cell) > 1) { bad = `${u.nm}不在画好的位置上`; break; }
    const palm = a.t === 'palm', m = palm ? F.m1 : F.m0, o = { ...m, id: 'film', base: Math.round(m.base * (palm ? FILM.slap : FILM.k) * (full && j === last ? FILM.full : 1)) }, stop = stuck(f, o, u), v = stop ? 0 : hurtFoe(u, power1(K, f, o, u), o), q = { i: a.i, v, ...(palm ? { p: 1 } : 0), ...(stop ? { s: 1 } : 0), ...(full && j === last && !stop ? { m: 1 } : 0) };
    const h = sums[a.i] ||= { i: a.i, v: 0, stop: 1 }; h.v += v; reel.push(q); if (stop) continue; delete h.stop; land++; f.rise = 1; f.fguard = 1; if (r) stackUp(f, null, r, 1);
    // 快到两层以后拍中的那一掌，会把他定在画格里
    if (palm && u.hp > 0 && !(f.cd[m.id] > 0) && (!r || layers(f, null, r) >= 2)) {
      q.z = 1; h.numb = 1; f.cd[m.id] = m.cd || 3; if (a.i === i) froze = i; else { let k = -1; f.q.forEach((s, n) => { if (s.startsWith('f' + a.i)) k = n; }); if (k >= 0) f.q.splice(k, 1); else u.numb = 1; }
      x.push(`${u.nm}跟不上二十四帧，被定在了画格里${a.i === i ? '' : '，少出一招'}`); myBuff(K, f, { n: '冻结一秒', base: 1 }, [a.i], x, l => pop.push(l));
    }
  }
  for (const k in sums) { const u = f.foes[k], w = ringOf(u); if (w && sums[k].v && u.hp > 0) { learnt(w, 'film', '二十四帧'); x.push('法阵转了一格，这一招再用就没那么疼了'); } }
  if (Object.values(sums).some(h => h.stop)) x.push('碰到他面前就停住了，没有打进去'); if (land && r) x.push(`${r.n}叠到了${layers(f, null, r)}层`); if (land) myBuff(K, f, { n: '二十四帧', base: 1 }, [], x, l => pop.push(l));
  if (bad) { f.stiff = 1; x.push(`${bad}，动作对不上，你自己僵住了一秒`); pop.push(['e-me', '僵住了']); }
  f.last = 'film'; f.streak = 1; retarget(f);
  if (log) log.push({ by: 'me', id: 'film', ar: 'frame', at: f.at, n: full && land ? '满二十四帧' : '二十四帧', d: i >= 0 ? `抢在${f.foes[i].nm}这一招落下来之前动了起来` : '照着画好的二十四帧动了起来', k: 'art', t: land > 3 ? 12 : 10, c: TINT.frame, cost: 0, x, pop, hits: Object.values(sums), film: reel, from, seats, wait: i >= 0 ? 1 : 0, bad: bad ? 1 : 0, s: mark(f) });
  return { froze };
}
// 对手朝你出手的那一瞬间。范围在他抬手的时候就定死了，演完再看你还在不在里面
function filmCue(K, f, i, o, to, log) {
  const P = f.film; if (!P || !o.base || submerged(f) || isMeteor(o) || isVent(f.foes[i], o)) return null; const area = hostileArea(f, i, o, to); if (!area.hit.includes(f)) return null;
  if (P.see) { if (!P.see.S) Object.assign(P.see, { i, n: o.n, S: { ...filmSeats(f), zone: area.cells }, kind: area.kind, hurt: onMe(K, f, i, o) }); return null; }
  f.film = null; const from = f.cell, { froze } = filmRun(K, f, P.L, log, i); return { area, from, froze: froze === i };
}
// 一整轮都没有人朝你出手，就在轮末自己演掉
function filmEnd(K, f, log) { const P = f.film; f.film = null; if (P.see) { P.see.S ||= filmSeats(f); return; } filmRun(K, f, P.L, log); }
// 先推一遍他接下来怎么走、什么时候朝你出手，好照着那时候的位置排
function filmScout(K, f) {
  const g = JSON.parse(JSON.stringify({ ...f, log: [], s0: null })), see = {}; g.film = { see }; g.q = g.q.filter(s => s !== 'me'); flow({ ...K, spin: 0, dice: null, forecast: true, on: { ...K.on } }, g, []);
  see.S ||= filmSeats(f); return see;
}
// 排好的这一套演出来会怎么样，写在按钮下面给人看
function filmTry(K, f, id) {
  const g = JSON.parse(JSON.stringify({ ...f, log: [], s0: null })), k = { ...K, spin: 0, dice: null, forecast: true, on: { ...K.on } }, log = []; filmOn(k, id); const o = k.on[id]; if (!o) return { why: '还没有排动作' };
  const why = block(k, g, o); if (why) return { why }; take1(k, g, id, log); const n = log.findIndex(e => e.film), e = log[n], back = e?.wait && log.slice(n + 1).find(q => q.by === 'foe');
  return { why: '', cost: price(f, o), ap: o.apFix, dealt: e ? sum(e.hits.map(h => h.v || 0)) : 0, froze: !!e?.film.some(q => q.z), bad: e?.bad ? e.x.find(t => t.includes('动作对不上')) : '', met: !!e?.wait, foe: back ? back.n : '', safe: !!back && !back.hits.some(h => h.me && h.v), left: g.foes.map(u => u.hp) };
}
// 替你排一套：先凑能打几下，再看站到哪儿，等他出手的那种要站到他打不着的地方
function filmBest(K, f, m, S, cap, at = f.at) {
  const t = S.foes[at], lim = Math.min(FILM.max, cap), r = K.cores.find(r => r.id === 'frame'), have = r ? layers(f, null, r) : 2, cold = f.cd[K.film.m1.id] > 0; if (!(t >= 0) || lim < FILM.hit) return null;
  const walk = from => { const d = new Map([[from, []]]), q = [from]; for (const a of q) { const P = d.get(a); if ((P.length + 1) * FILM.go > lim - FILM.hit) continue; for (const b of adjacentTiles(a)) if (!d.has(b) && !S.busy.includes(b)) { d.set(b, [...P, b]); q.push(b); } } return d; };
  let best = null, top = -1e9; const stay = pinnedHere(f, f), one = c => new Map([[c, []]]);
  for (const [a, P] of stay ? one(S.me) : walk(S.me)) {
    if (cellGap(a, t) > 1) continue;
    for (const [b, Q] of stay ? one(a) : walk(a)) {
      const go = (P.length + Q.length) * FILM.go, room = lim - go; if (room < FILM.hit) continue; const h = Math.floor(room / FILM.hit);
      for (const p of cold ? [0] : [0, 1]) { if (p && (room < FILM.palm || have + Math.floor((room - FILM.palm) / FILM.hit) < 1)) continue; const n = p ? Math.floor((room - FILM.palm) / FILM.hit) : h, len = go + n * FILM.hit + p * FILM.palm;
        const v = n + p * (m === 'w' ? 1.5 : 1.3) + (len === FILM.max ? .55 : 0) - (m === 'w' && S.zone?.includes(b) ? p ? .3 : 2.2 : 0) - dangerCost(f, b) * .5 + .03 * cellGap(b, t) - .02 * (P.length + Q.length); if (v > top) { top = v; best = [...P.map(c => ({ t: 'go', c })), ...Array.from({ length: n }, () => ({ t: 'hit', i: at })), ...(p ? [{ t: 'palm', i: at }] : []), ...Q.map(c => ({ t: 'go', c }))]; } }
    }
  }
  return best;
}
// 替你出招：他这一轮要朝你下重手，又轮得到等他出手的时候，这一套就留到最后几点再排
function filmLater(K, f) {
  const b = K.film && K.mine.find(o => o.film); if (!b || filmWhy(K, f, b) || f.apCharge || f.film || apLeft(f) < 2 || f.filmW !== undefined && f.r - f.filmW < FILM.rest) return null;
  const s = filmScout(K, f); return s.i !== undefined && s.kind !== 'seek' && s.hurt >= f.hpM * .07 ? s : null;
}
function filmAdvise(K, f) {
  const left = apLeft(f), s = left > 4 ? null : filmLater(K, f); if (!s) return; const L = filmBest(K, f, 'w', s.S, left * FILM.per, s.i); if (!L) return; const id = 'fr:w:' + filmWrite(L), t = filmTry(K, f, id); return !t.why && !t.bad && t.met && (t.safe || t.froze || t.left[s.i] <= 0) ? id : undefined;
}
