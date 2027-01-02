// 投射咒法：一秒拆成二十四帧，把接下来一秒里要做的动作一个一个排在胶片上，排好以后一口气做完。整套术式就靠它来打，没有别的攻击招
// 动作有六样：走一格、从人身边穿过去、出拳、拍掌、推走，还有一个不占帧的记号「等」，记号后面的动作等对手朝你出手的时候再做
// 拍掌把人定住，他少出一招。接着打定住的人，这一拳重一倍，他也会醒过来，那一招还给他。定住的人能推出去，撞到别人两个人都掉血，撞到墙和边上他自己掉血，撞完就醒
// 出拳以前连着跑的格子越多，这一拳越重。帧速加到三层以后，走、穿、拍、推用的帧都变少
// 每八帧算一点行动点，一轮能排几次看还剩几点。正好用完二十四帧，最后一下重五成
// 路被挡住、打过去够不着人、挨了打、被推开，当场就停，后面的动作做不了，这一轮也不能再行动
// 这里写给玩家看的字，照 docs/road.md 的「字怎么写」来
const FILM = { max: 24, per: 8, k: .26, slap: .24, bump: .42, full: .5, runs: 8, quick: 3, land: 12, rush: 4, least: 4 };
// 这几样不再是单独的招，全化在胶片里了
const FILM_IN = new Set(['二十四帧', '冻结一秒', '叠加加速']);
// 每样动作占几帧，前一份是平常，第二份是帧速叠到三层以后，第三份是抢帧练到第三步、帧速又叠到四层以后
const FRAMES = [{ go: 2, cross: 4, hit: 6, palm: 8, push: 4, wait: 0 }, { go: 1, cross: 2, hit: 6, palm: 6, push: 3, wait: 0 }, { go: 1, cross: 2, hit: 4, palm: 5, push: 2, wait: 0 }];
// 排好的动作写成一串：数字是走到哪一格，x 拳，p 掌，s 推，t 穿，后面跟着第几个对手，w 是等他出手的记号
const FILM_T = { x: 'hit', p: 'palm', s: 'push', t: 'cross' }, FILM_K = { hit: 'x', palm: 'p', push: 's', cross: 't' };
const filmRead = s => (s || '').split('.').filter(Boolean).map(t => /^\d+$/.test(t) ? { t: 'go', c: +t } : t === 'w' ? { t: 'wait' } : { t: FILM_T[t[0]], i: +t.slice(1) }).filter(a => a.t), filmWrite = L => L.map(a => a.t === 'go' ? a.c : a.t === 'wait' ? 'w' : FILM_K[a.t] + a.i).join('.');
const filmLen = (L, q = 0) => sum(L.map(a => FRAMES[q][a.t])), filmAp = (L, q = 0) => Math.ceil(filmLen(L, q) / FILM.per), filmHit = a => a.t !== 'go' && a.t !== 'wait' && a.t !== 'cross';
// 帧速够不够快。排的时候和演的时候要是一样的，不然帧数对不上
const filmQuick = (K, f) => { const r = K.cores.find(r => r.id === 'frame'); const n = r ? layers(f, null, r) : 0, F = K.film; return n >= (F?.rush || 99) ? 2 : n >= (F?.quick || FILM.quick) ? 1 : 0; };
// 等他出手的话，他抬手以后第几帧落下来。一轮接一轮地等，他就看惯了，落得越来越快
const filmTurn = f => f.filmW === f.r - 1 ? (f.filmN || 0) + 1 : 0, filmLand = n => Math.max(FILM.least, FILM.land - FILM.rush * n);
// 从第 j 个动作数起，他的招落下来以前来得及做到第几个
const filmDue = (L, j = 0, q = 0, land = FILM.land) => { let t = 0; for (let n = j; n < L.length; n++) if ((t += FRAMES[q][L[n].t]) > land) return n; return L.length; };
// 眼下谁被定住了，谁刚被定过、这一轮定不住
const celOn = (f, u) => !!u?.cel && u.hp > 0 && f.r <= u.cel.til, celTough = (f, u) => u.celR !== undefined && f.r - u.celR < (f.celGap || 2);
// 谁站在哪一格。等他出手的时候要看的是他走过来以后的位置
const filmSeats = (f, K, run = 0) => ({ me: f.cell, run, far: K?.film?.far || 3, foes: f.foes.map(u => u.hp > 0 && !u.off ? u.cell : -1), cel: f.foes.map(u => celOn(f, u) ? 1 : 0), tough: f.foes.map(u => celTough(f, u) ? 1 : 0), busy: [...fieldUnits(f).filter(a => a.u !== f).map(a => a.u.cell), ...wallCells(f)] });
// 顺着一个方向的下一格，出了棋盘就是 -1
const filmNear = (c, dx, dy) => { const x = c % 6 + dx, y = Math.floor(c / 6) + dy; return x < 0 || y < 0 || x > 5 || y >= boardRows ? -1 : x + 6 * y; };
const filmWay = (a, b) => [Math.sign(b % 6 - a % 6), Math.sign(Math.floor(b / 6) - Math.floor(a / 6))];
// 照着做一个动作：你站到哪、谁被定住、谁被推到哪。排的时候和真演的时候用的是同一份
function filmStep(S, a) {
  if (a.t === 'wait') return { S }; const T = { ...S, foes: [...S.foes], cel: [...S.cel], tough: [...S.tough] };
  if (a.t === 'go') { if (cellGap(S.me, a.c) !== 1) return { why: '那一格离得太远' }; if (S.busy.includes(a.c)) return { why: '那一格有人' }; T.me = a.c; T.run++; return { S: T }; }
  const c = S.foes[a.i], i = a.i; if (!(c >= 0)) return { why: '他已经倒下了' }; if (cellGap(S.me, c) > 1) return { why: '够不着他' }; const [dx, dy] = filmWay(S.me, c);
  if (a.t === 'cross') { const to = filmNear(c, dx, dy); if (to < 0 || S.busy.includes(to)) return { why: '他身后没有落脚的地方' }; T.me = to; T.run += 2; return { S: T, to }; }
  if (a.t === 'hit') { T.cel[i] = 0; T.run = 0; return { S: T, crack: S.cel[i], run: S.run }; }
  if (a.t === 'palm') { const set = !S.tough[i] && !S.cel[i] ? 1 : 0; if (set) T.cel[i] = T.tough[i] = 1; return { S: T, set }; }
  if (!S.cel[i]) return { why: '他没有被定住，推不动' };
  let at = c, n = 0, bump; while (n < S.far) { const to = filmNear(at, dx, dy); if (to < 0 || S.busy.includes(to) || to === S.me) { bump = to < 0 ? -1 : S.foes.indexOf(to); break; } at = to; n++; }
  T.foes[i] = at; T.busy = S.busy.map(x => x === c ? at : x); if (bump !== undefined) T.cel[i] = 0; return { S: T, slide: n, to: at, ...(bump !== undefined ? { bump } : 0) };
}
// 从头走一遍：最后是什么局面，打得到几下，卡在第几个动作上。碰到「等」就换成他出手那一刻的局面接着走
function filmWalk(L, S, later) {
  let hits = 0; const trail = [];
  for (let j = 0; j < L.length; j++) {
    if (L[j].t === 'wait' && later) S = { ...later, run: S.run }; const r = filmStep(S, L[j]); if (r.why) return { at: S.me, S, hits, trail, why: r.why, bad: j }; S = r.S; trail.push(r); if (filmHit(L[j])) hits++;
  }
  return { at: S.me, S, hits, trail, why: '' };
}
const filmMoves = (c, base, put) => put('m' + (base + 5), '二十四帧', '把接下来一秒里要做的动作一个一个排好了', 0, { film: 1, n0: '排动作', k: 'art', t: 10, cd: 0, cost: 0, apFix: 1 });
// 能力值练上去，推得更远、打定住的人更重、跑起来那一拳更重
const FILM_UP = { far: ['out', [2, 3, 4, 5], v => '能把定住的人推出' + CN[v] + '格'], crack: ['ctl', [1.8, 2, 2.2, 2.5], v => '打定住的人伤害增加' + Math.round((v - 1) * 100) + '%'], run: ['fight', [.12, .15, .19, .24], v => '每跑一格下一拳伤害增加' + Math.round(v * 100) + '%'] };
const filmKit = (c, m) => { if (!m[0]) return null; const F = lineFilm(c, { m0: m[0], m1: m[1] || m[0], ...Object.fromEntries(Object.entries(FILM_UP).map(([k, [w, v]]) => [k, v[stepOf(c.stats[w])]])) }); c.st.fight.celGap = F.gap; return F; };
const filmNow = F => Object.entries(FILM_UP).map(([k, q]) => q[2](F[k])).join('，'), filmMore = st => Object.values(FILM_UP).map(([w, v, say]) => { const n = stepOf(st?.[w]); return n < 3 ? WHICH[w] + '到' + TIER[STEPS[n]] + say(v[n + 1]) : ''; }).filter(Boolean).join('，');
// 排好的一套写成招的名字：fr:帧速快不快:动作
const filmId = (L, q = 0) => 'fr:' + q + ':' + filmWrite(L);
function filmOn(K, id) {
  if (!id.startsWith('fr:')) return; const [, m, s] = id.split(':'), b = K.mine.find(o => o.film), F = K.film, q = +m || 0; let L = filmRead(s); if (m === 'w' && !L.some(a => a.t === 'wait')) L = [{ t: 'wait' }, ...L];
  const w = L.findIndex(a => a.t === 'wait'); if (!b || !F || !L.length || filmLen(L, q) > FILM.max || !L.some(filmHit) || w === L.length - 1 || L.filter(a => a.t === 'wait').length > 1) return;
  const n = t => L.filter(a => a.t === t).length; K.on[id] = { ...b, id, src: b.id, n: '二十四帧', acts: L, q, wait: w >= 0 ? 1 : 0, apFix: filmAp(L, q), cost: Math.round(F.m0.cost * .5 * n('hit') + F.m1.cost * (.55 * n('palm') + .2 * n('push'))) };
}
function filmWhy(K, f, o) {
  if (f.burn) return '术式熔断'; if (!o.acts) return ''; if (f.film) return '已经排好了'; if (o.q !== filmQuick(K, f)) return '帧速变了，要重新排一次'; if (pinnedHere(f, f) && o.acts.some(a => a.t === 'go' || a.t === 'cross')) return '被束缚';
  const w = o.acts.findIndex(a => a.t === 'wait'); return filmWalk(w < 0 ? o.acts : o.acts.slice(0, w), filmSeats(f, K)).why;
}
// 开演。没有记号就一口气演完；有记号就先演前面的，后面的记着，这一轮的行动到此为止
function filmAct(K, f, o, log, e) {
  const L = o.acts, w = L.findIndex(a => a.t === 'wait'), P = { L, q: o.q }; let run = 0;
  if (w) { const r = filmRun(K, f, { ...P, k: w < 0 ? L.length : w }, log); if (r.bad || w < 0 || !foesUp(f).length) return; run = r.run; }
  const n = filmTurn(f); f.filmN = n; f.filmW = f.r; f.film = { ...P, j: w + 1, run, land: filmLand(n) }; f.apCarry = Math.min(1, apLeft(f)); f.ap = 0;
  if (log) log.push({ ...e, n: '等他出手', d: w ? '停了下来，等着对手先出手' : '排好了接下来的动作，等着对手先出手', k: 'ward', booked: L.slice(w + 1).map(a => a.t), hits: [], s: mark(f) });
}
// 停下来：没演的作废，这一轮剩下的行动也没有了
function filmHalt(f) { f.film = null; f.ap = f.apCarry = 0; f.q = f.q.filter(s => s !== 'me'); }
// 定住：他少出一招。记着少的是哪一招，他醒了就还给他。正朝你出手的那个不用减，他那一招直接放不出来
function filmFreeze(f, i, now) { const u = f.foes[i]; let k = -1; u.celR = f.r; if (now) return u.cel = { r: f.r, til: f.r, k: -2 }; f.q.forEach((s, n) => { if (s.startsWith('f' + i)) k = n; }); if (k >= 0) f.q.splice(k, 1); else u.numb = Math.max(1, u.numb || 0); u.cel = { r: f.r, til: k >= 0 ? f.r : f.r + 1, k }; }
function filmWake(f, i) { const u = f.foes[i], C = u.cel; u.cel = null; if (!C || C.k === -2) return; if (C.k >= 0) { if (C.r === f.r) f.q.splice(Math.min(C.k, f.q.length), 0, 'f' + i); } else if (u.numb) u.numb--; }
// 照着排好的演，从第 P.j 个动作演到第 P.k 个。i 是正在朝你出手的那个对手，没有就是 -1
function filmRun(K, f, P, log, i = -1) {
  const L = P.L, q = P.q || 0, j0 = P.j || 0, k0 = P.k ?? L.length, F = K.film, r = K.cores.find(r => r.id === 'frame'), x = [], pop = [], sums = {}, reel = [], from = f.cell, seats = mark(f).cells, last = L.map(filmHit).lastIndexOf(true), full = filmLen(L, q) === FILM.max; let bad = '', land = 0, run = P.run || 0;
  const strike = (k, m, base, note) => { const u = f.foes[k], o = { ...m, id: 'film', n0: '排动作', base: Math.round(base) }, stop = stuck(f, o, u), v = stop ? 0 : hurtFoe(u, power1(K, f, o, u), o), h = sums[k] ||= { i: k, v: 0, stop: 1 }; h.v += v; if (!stop) { delete h.stop; land++; quirkHurt(K, f, u, f, v, null, x, pop, 1); } return { v, stop, ...note }; };
  for (let j = j0; j < k0; j++) {
    const a = L[j]; if (a.t === 'wait') continue; const u = f.foes[a.i], gone = a.t !== 'go' && (!u || u.hp <= 0 || u.off);
    if (gone) { if (a.t !== 'cross' || !u) continue; const to = filmNear(u.cell, ...filmWay(f.cell, u.cell)); if (cellGap(f.cell, u.cell) > 1 || to < 0 || filmSeats(f, K).busy.includes(to)) { bad = '前面那一格过不去'; break; } f.cell = to; run += 2; reel.push({ c: to }); continue; }
    if ((a.t === 'go' || a.t === 'cross') && pinnedHere(f, f)) { bad = '你被捆在原地走不了'; break; }
    const s = filmStep(filmSeats(f, K, run), a), peak = full && j === last ? F.full : 0;
    if (s.why) { bad = a.t === 'go' ? '那一格已经有人了' : a.t === 'cross' && !s.why.startsWith('够') ? `${u.nm}背后那一格过不去` : a.t === 'push' && !s.why.startsWith('够') ? `${u.nm}没有被定住，你推不动他` : `${u.nm}不在你排好的位置上`; break; }
    run = s.S.run; if (a.t === 'go' || a.t === 'cross') { f.cell = s.S.me; reel.push({ c: f.cell, ...(a.t === 'cross' ? { x: 1 } : 0) }); continue; }
    if (a.t === 'push') {
      const e = { i: a.i, to: s.to, u: 1, v: 0 }; reel.push(e); if (s.slide) moveTo(f, u, s.to, `你把${u.nm}推出去${CN[s.slide].replace('二', '两')}格`, x);
      if (s.bump === undefined) { if (!celOn(f, u)) x.push(`${u.nm}醒了过来`); continue; } const w = f.foes[s.bump], h = strike(a.i, F.m1, F.m1.base * F.bump * (1 + peak)); e.v = h.v; e.b = 1; if (peak) e.m = 1; filmWake(f, a.i);
      if (w?.hp > 0) { const g = strike(s.bump, F.m1, F.m1.base * F.bump * (1 + peak)); e.w = s.bump; e.wv = g.v; x.push(`${u.nm}撞在${w.nm}身上，两个人都掉了血`); } else x.push(`${u.nm}撞在了${filmNear(s.to, ...filmWay(f.cell, s.to)) < 0 ? '边上' : '前面的东西上'}，掉了血，也醒了过来`); if (r) stackUp(f, null, r, 1); continue;
    }
    const palm = a.t === 'palm', h = palm ? strike(a.i, F.m1, F.m1.base * F.slap * (1 + peak)) : strike(a.i, F.m0, F.m0.base * FILM.k * ((1 + F.run * Math.min(FILM.runs, s.run)) * (s.crack ? F.crack : 1) + peak)), e = { i: a.i, v: h.v, ...(palm ? { p: 1 } : 0), ...(h.stop ? { s: 1 } : 0), ...(peak && !h.stop ? { m: 1 } : 0), ...(s.run > 2 && !palm ? { r: s.run } : 0) }; reel.push(e);
    if (h.stop) { bad = `${u.nm}面前隔着一层打不穿的东西`; break; } f.rise = 1; f.fguard = 1; if (r) stackUp(f, null, r, 1);
    if (s.crack) { e.b = 1; filmWake(f, a.i); if (u.hp > 0) x.push(`这一拳打在定住的${u.nm}身上，伤害增加了${Math.round((F.crack - 1) * 100)}%，${u.nm}也醒了过来`); }
    if (palm && s.set && u.hp > 0) { e.z = 1; filmFreeze(f, a.i, a.i === i); sums[a.i].numb = 1; x.push(`${u.nm}跟不上二十四帧，被定在了原地`); }
  }
  for (const k in sums) { const u = f.foes[k], w = ringOf(u); if (w && sums[k].v && u.hp > 0 && !P.taught) { P.taught = 1; learnt(w, 'film', '二十四帧'); x.push('法阵转了一格，这一招再用伤害就会减少'); wheelMend(u, sums[k].v, x); } }
  for (const k in sums) if (sums[k].numb && celOn(f, f.foes[k]) && +k !== i) x.push(`${f.foes[k].nm}还定着，会少出一招`);
  if (land && r) x.push(`${r.n}叠到了${layers(f, null, r)}层`); if (land && !P.buffed) { P.buffed = 1; myBuff(K, f, { n: '二十四帧', base: 1 }, [], x, l => pop.push(l)); }
  if (bad) { filmHalt(f); x.push(`${bad}，你僵在原地，后面的动作做不了，这一轮也不能再行动`); pop.push(['e-me', '僵住了']); }
  f.last = 'film'; f.streak = 1; retarget(f);
  if (log) log.push({ by: 'me', id: 'film', ar: 'frame', at: f.at, n: full && land && last < k0 && last >= j0 ? '满二十四帧' : '二十四帧', d: i >= 0 ? `在${f.foes[i].nm}这一招打下来以前动了起来` : P.go ? P.held ? `趁${f.foes[P.i].nm}还定着，把剩下的动作做完了` : `在${f.foes[P.i].nm}那一招打空以后，把剩下的动作做完了` : '照着排好的二十四帧动了起来', k: 'art', t: land > 3 ? 12 : 10, c: TINT.frame, cost: 0, x, pop, hits: Object.values(sums), film: reel, q, from, seats, wait: i >= 0 ? 1 : 0, half: P.go ? 1 : 0, bad: bad ? 1 : 0, s: mark(f) });
  return { froze: i >= 0 && celOn(f, f.foes[i]) ? i : -1, bad, run };
}
// 对手朝你出手的那一瞬间。范围在他抬手的时候就定死了，先演来得及的那几个，招落下来的时候再看你还在不在里面、他还定没定着
function filmCue(K, f, i, o, to, log) {
  const P = f.film; if (!P || P.go || !o.base || submerged(f) || isMeteor(o) || isVent(f.foes[i], o)) return null; const area = hostileArea(f, i, o, to); if (!area.hit.includes(f)) return null;
  if (P.see) { if (!P.see.S) Object.assign(P.see, { i, n: o.n, S: { ...filmSeats(f, K), zone: area.cells, seek: area.kind === 'seek' }, kind: area.kind, hurt: onMe(K, f, i, o) }); return null; }
  const from = f.cell, k = filmDue(P.L, P.j, P.q, P.land), go = { ...P, k }; f.film = null; const { froze, bad, run } = filmRun(K, f, go, log, i); if (froze === i) f.foes[i].cel = null;
  if (!bad && k < P.L.length) { f.film = { ...go, go: 1, j: k, k: P.L.length, run, i, held: froze === i, at: f.cell, hp: f.hp }; if (froze === i) f.foes[i].cel = { r: f.r, til: f.r, k: -2 }; } return { area, from, froze: froze === i };
}
// 有人动过手以后：没碰到你，剩下的就接着演完。挨了打或者被推开，就断在这里
function filmAfter(K, f, was, log) {
  const P = f.film; if (!P || P.see) return; if (f.hp <= 0) { f.film = null; return; } const { at, hp } = P.go ? P : was, moved = f.cell !== at;
  if (!moved && f.hp >= hp) { if (P.go) { f.film = null; filmRun(K, f, P, log); } return; }
  const n = filmLen(P.L.slice(P.j || 0), P.q); filmHalt(f); if (log) log.push({ by: 'me', n: '停住了', d: moved ? '被推离了排好的位置，后面的动作接不上了' : '挨了这一下，后面的动作做不下去了', k: 'ward', t: 4, still: 1, x: [`剩下的${n}帧没有用上，这一轮也不能再行动`], pop: [], hits: [], s: mark(f) });
}
// 一整轮都没有人朝你出手，就在轮末自己演掉
function filmEnd(K, f, log) { const P = f.film; f.film = null; if (P.see) { P.see.S ||= filmSeats(f, K); return; } filmRun(K, f, P, log); }
const filmCopy = f => JSON.parse(JSON.stringify({ ...f, log: [], s0: null })), filmDry = K => ({ ...K, spin: 0, dice: null, forecast: true, on: { ...K.on } });
// 记号前面那几个动作先做完，局面会变成什么样
function filmFirst(K, f, L, q) { if (!L.length) return f; const g = filmCopy(f); filmRun(filmDry(K), g, { L, q }, []); return g; }
// 先推一遍他接下来怎么走、什么时候朝你出手，好照着那时候的位置排
function filmScout(K, f) {
  const g = filmCopy(f), see = {}; g.film = { see }; g.q = g.q.filter(s => s !== 'me'); flow(filmDry(K), g, []);
  see.S ||= filmSeats(f, K); return see;
}
// 排好的这一套演出来会怎么样，写在按钮下面给人看
function filmTry(K, f, id) {
  const g = filmCopy(f), k = filmDry(K), log = []; filmOn(k, id); const o = k.on[id]; if (!o) return { why: '还没有排动作' };
  const why = block(k, g, o); if (why) return { why }; take1(k, g, id, log); const E = log.filter(e => e.film), R = E.flatMap(e => e.film), e = E.find(e => e.wait), next = e ? log.slice(log.indexOf(e) + 1) : [], back = next.find(q => q.by === 'foe'), kept = new Set(); for (const q of R) { if (q.z) kept.add(q.i); if (q.b) kept.delete(q.i); }
  return { why: '', cost: price(f, o), ap: o.apFix, dealt: sum(E.flatMap(e => e.hits.map(h => h.v || 0))), kept: [...kept], froze: kept.size > 0, crack: R.filter(q => q.b).length, bump: R.some(q => q.w !== undefined), bad: E.find(e => e.bad)?.x.find(t => t.includes('你僵在原地')) || '', cut: next.some(q => q.still), met: !!e, held: !!back?.frozen, foe: back ? back.n : '', safe: !!back && !back.hits.some(h => h.me && h.v), left: g.foes.map(u => u.hp) };
}
// 替你排一套，m 是 'n' 就马上演，是 'w' 就整套等他出手再演：先看走到哪儿，再看打几下、拍不拍掌、推不推，最后看停在哪儿
function filmBest(K, f, m, S, cap, at = f.at) {
  const q = filmQuick(K, f), C = FRAMES[q], F = K.film, t = S.foes[at], lim = Math.min(FILM.max, cap), land = filmLand(filmTurn(f)); if (!(t >= 0) || lim < C.hit) return null;
  const walk = from => { const d = new Map([[from, []]]), Q = [from]; for (const a of Q) { const P = d.get(a); if ((P.length + 1) * C.go > lim - C.hit) continue; for (const b of adjacentTiles(a)) if (!d.has(b) && !S.busy.includes(b)) { d.set(b, [...P, b]); Q.push(b); } } return d; };
  const stay = pinnedHere(f, f), one = c => new Map([[c, []]]), go = P => P.map(c => ({ t: 'go', c })), beat = { t: 'hit', i: at }, slap = { t: 'palm', i: at }, shove = { t: 'push', i: at }; let best = null, top = -1e9;
  const worth = L => { let s = S, v = 0; const last = L.map(filmHit).lastIndexOf(true), full = filmLen(L, q) === FILM.max; for (let j = 0; j < L.length; j++) { const r = filmStep(s, L[j]); if (r.why) return null; const p = full && j === last ? F.full : 0; if (L[j].t === 'hit') v += (1 + F.run * Math.min(FILM.runs, r.run)) * (r.crack ? F.crack : 1) + p; if (L[j].t === 'palm') v += 1.1 * (1 + p); if (r.bump !== undefined) v += 1.9 * (1 + p) * (r.bump >= 0 ? 2 : 1); s = r.S; } return { v, S: s }; };
  for (const [a, P] of stay ? one(S.me) : walk(S.me)) {
    if (cellGap(a, t) > 1) continue; const A = go(P);
    for (const [b, Z] of stay ? one(a) : walk(a)) {
      const room = lim - (P.length + Z.length) * C.go; if (room < C.hit) continue; const B = go(Z);
      // 0 只出拳，1 打完再拍、让他定着，2 先拍再打，3 拍了推出去撞人
      for (const p of S.tough[at] || S.cel[at] ? [0] : [0, 1, 2, 3]) {
        const n = Math.floor((room - (p ? C.palm : 0) - (p > 2 ? C.push : 0)) / C.hit); if (n < 0 || !n && !p) continue; const H = Array(n).fill(beat), L = [...A, ...(p > 2 ? [...H, slap, shove] : p > 1 ? [slap, ...H] : p ? [...H, slap] : H), ...B], w = worth(L); if (!w) continue;
        const kept = w.S.cel[at] && !S.cel[at]; let v = w.v + (kept ? m === 'w' ? 1 : 1.5 : 0);
        if (m === 'w') { const k = filmDue(L, 0, q, land), g = filmWalk(L.slice(0, k), S), held = g.S.cel[at]; if (S.zone && !held && (S.seek || S.zone.includes(g.at))) v = g.hits - 2.8; else v += held ? .8 : .3; }
        v += -dangerCost(f, b) * .5 + .03 * cellGap(b, t) - .02 * (P.length + Z.length); if (v > top) { top = v; best = L; }
      }
    }
  }
  return best;
}
// 替你出招：他这一轮要朝你下重手，又轮得到等他出手的时候，这一套就留到最后几点再排
function filmLater(K, f) {
  const b = K.film && K.mine.find(o => o.film); if (!b || filmWhy(K, f, b) || f.apCharge || f.film || apLeft(f) < 2) return null;
  const s = filmScout(K, f); return s.i !== undefined && s.kind !== 'seek' && s.hurt >= f.hpM * .07 ? s : null;
}
function filmAdvise(K, f) {
  const left = apLeft(f), s = left > 4 ? null : filmLater(K, f); if (!s) return; const L = filmBest(K, f, 'w', s.S, left * FILM.per, s.i); if (!L) return; const id = filmId([{ t: 'wait' }, ...L], filmQuick(K, f)), t = filmTry(K, f, id); return !t.why && !t.bad && !t.cut && t.met && (t.safe || t.held || t.left[s.i] <= 0) ? id : undefined;
}
