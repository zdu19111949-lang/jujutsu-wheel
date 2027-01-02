/* ---------- 在棋盘上自己划 ---------- */
// 点开一张要自己动手的牌，棋盘上就盖一层透明的板子接手指。底下画着选了什么、打得到谁、各掉多少血、人会被推到哪儿。
// 规矩全在 ops.js 里，这里只管把手指收成一个选法、画出来、放出去，还有放的时候一拍一拍地演
const OpUI = (() => {
  const $ = id => document.getElementById(id);
  const CSS = `#stage .op-pad{position:absolute;inset:0;z-index:9;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
#stage .op-pad svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#stage .op-pad text{font-family:var(--big),"PingFang SC",sans-serif;font-weight:900;text-anchor:middle;paint-order:stroke;stroke:#000;stroke-linejoin:round}
#stage .tactics:has(.op-pad) .land,#stage .tactics:has(.op-pad) .step-glyph,#stage .tactics:has(.op-pad) .square.walk>small{visibility:hidden}
#stage .op-ruler{position:absolute;left:7%;right:7%;height:38px;border:3px solid #000;border-radius:3px;background:repeating-linear-gradient(90deg,#FFF6DF 0 calc(10% - 2px),#3a2c12 calc(10% - 2px) 10%);box-shadow:0 0 0 2px #F0C24B,0 6px 18px #000c;pointer-events:none}#stage .op-ruler i{position:absolute;top:0;bottom:0;background:#F0C24Bb0}#stage .op-ruler i+i{background:#E8281A}#stage .op-ruler b{position:absolute;top:-11px;bottom:-11px;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 0 2.5px #000}#stage .op-ruler b.ok{background:#FFD23C;box-shadow:0 0 0 2.5px #000,0 0 18px 6px #FFD23C}#stage .op-ruler u{position:absolute;top:-27px;font:900 21px/24px var(--big);color:#fff;text-decoration:none;text-shadow:0 0 3px #000,0 2px 0 #000,0 0 6px #000}#stage .op-hear{position:absolute;left:3%;right:3%;top:3%;padding:10px 14px;background:#fffdf4;border:3px solid #000;border-radius:14px;color:#15110c;font:700 16px/23px "PingFang SC","Noto Sans SC",system-ui,sans-serif;text-align:left;pointer-events:none;box-shadow:0 6px 16px #0009}
@media(prefers-reduced-motion:no-preference){#stage .op-pad .op-zone{animation:op-zone 1.1s ease-in-out infinite alternate}@keyframes op-zone{from{opacity:.62}to{opacity:1}}#stage .op-pad .op-num{animation:op-num .16s ease-out both}@keyframes op-num{from{opacity:0;transform:scale(1.5)}}}`;
  let styled = 0, P = null, lastId = ''; const style = () => { if (styled) return; styled = 1; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); };
  const F = () => Desk.now.c.st.fight, esc = t => Desk.esc(t), at = c => [100 * (c % 6) + 50, 100 * Math.floor(c / 6) + 50];
  // 这一步选什么。已经选够了就从最后一步重新选
  const spec = (p = P.p) => opStep(P.K, F(), { ...P.b, opt: P.opt, p }), base = () => { let p = P.p; if (!spec(p) && p.length) p = p.slice(0, -1); const q = spec(p); return q?.t === 'cells' ? p : p; };
  function work() {
    const f = F(), q = spec(); P.q = q || (P.p.length ? spec(P.p.slice(0, -1)) : null); P.key = opKey(P.b, P.opt, P.p); delete P.K.on[P.key]; opOn(P.K, P.key, f); const o = P.K.on[P.key]; P.why = o ? block(P.K, f, o) : '还没选好'; P.ap = o?.apFix ?? 0; P.cost = o ? Math.round(price(f, o)) : 0;
    P.timing = q?.t === 'time' ? 1 : 0; const t = P.timing ? opTry(P.K, f, opKey(P.b, P.opt, [...P.p, 2])) : P.why && !/点$|^差|咒力/.test(P.why) ? null : opTry(P.K, f, P.key); P.hope = P.timing && t && !t.why ? t : null; P.t = !P.timing && t && !t.why && !(OPS[P.b.op].guess && !P.opt) ? t : null; if (P.timing) P.t0 ||= performance.now(); else P.t0 = 0;
  }
  // 点开牌：先拿最好的那种选法摆着，直接点出招也行，自己改也行
  function start(o) {
    style(); const c = Desk.now.c, f = F(), K = kit(c), b = K.on[o.id]; if (!b?.op) return; const L = opOpts(K, f, b), best = opBest(K, f, b), k = best ? best.id.split(':') : null;
    P = { id: o.id, o, b, K, r: f.r, opt: k ? k[2] : L.find(q => !q.off)?.id || '', p: k ? opRead(k[3]) : [], fresh: 1, rit: 0 }; if (OPS[b.op].guess) { P.opt = ''; P.p = []; } while (P.p.length && spec(P.p.slice(0, -1))?.t === 'time') P.p = P.p.slice(0, -1); work(); Desk.deck.op = P; Desk.deck.placing = null; Desk.deck.aim = null; Desk.deck.fold = false; Desk.deck.mover = 'me'; Desk.redeck();
    if (!globalThis.Handy?.duel && $('stage').getBoundingClientRect().top < -40) $('stage').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function stop() { P = null; if (Desk.deck.op) Desk.deck.op = null; document.querySelector('#stage .op-pad')?.remove(); }
  // 牌重铺过以后把刚才那一张接着选上
  function sync() {
    const s = Desk.now.step, i = s?.key === 'act' ? s.pick.findIndex(q => q.id === P.id) : -1, o = s?.pick?.[i]; if (Desk.phase !== 'pick' || !o || o.off) return stop(); P.o = o; if (P.r !== F().r) return stop();
    const b = [...document.querySelectorAll('#pick .deck [data-i]')].find(x => +x.dataset.i === i); if (!b) return stop(); arm(b); paint();
  }
  const two2 = L => L.length > 2 ? L.slice(0, 2).join('、') + '几个人' : L.join('、');
  function told() {
    const f = F(), t = P.t, O = OPS[P.b.op]; if (P.timing) return { t: P.q.say + (P.hope?.dealt ? `，打掉${P.hope.dealt}血` : '') }; if (O.guess) return P.why && P.opt ? { no: 1, t: '现在放不了，' + P.why } : { t: P.opt ? '就交这一样，点出招' : '挑一样能戳穿他的证据' }; if (P.why) return { no: 1, t: /^还没|^选的/.test(P.why) ? P.q?.say || P.why : '现在放不了，' + P.why }; if (!t) return { t: P.q?.say || '' }; const fell = f.foes.filter((u, i) => t.fell[i]).map(u => u.nm), stun = t.g.foes.filter((u, i) => u.stunAt === f.r && f.foes[i].stunAt !== f.r).map(u => u.nm);
    const say = fell.length ? `打得倒${two2(fell)}` : t.dealt ? `一共打掉${t.dealt}血${stun.length ? '，' + two2(stun) + '少出一招' : ''}` : t.S.x[0] || (P.q ? '这样放打不到人' : ''); return { t: P.fresh && P.q ? P.q.say + '。' + say : say };
  }
  // 电脑上没有出招那个按钮，写清楚怎么放出去
  const byHand = h => globalThis.Handy?.duel || h.no || !h.t ? h : { ...h, t: h.t + (P.timing ? '，点一下棋盘就停' : P.t ? '，再点一下这张牌就出招' : '') };
  function arm(b) {
    const f = F(), L = opOpts(P.K, f, { ...P.b, opt: P.opt, p: P.p }), can = r => r < AP_RITUAL.length && P.ap && P.ap + r <= apLeft(f), R = Desk.deck.ritual || 0, k = P.o.ap.boost && P.ap ? { on: R > 0, n: R ? AP_RITUAL[R] + ' +' + R + '点' : '追加施法', go() { Desk.deck.ritual = can(R + 1) ? R + 1 : 0; arm(b); paint(); } } : null; if (R && !can(R)) Desk.deck.ritual = 0;
    Glance.arm(b, { ...P.o, val: P.t?.dealt && !OPS[P.b.op].guess ? Math.round(P.t.dealt * AP_GAIN[Desk.deck.ritual || 0]) : '', points: P.ap + (Desk.deck.ritual || 0), cost: P.cost, off: P.timing ? '' : P.why ? P.why : '', go: P.timing ? '停' : '', hint: byHand(told()), rit: k, opts: L.map(q => ({ ...q, on: q.id === P.opt })), ink: Desk.ink(Math.max(5, P.o.t || 5)) }, f, () => { stop(); Desk.redeck(); }); P.btn = b;
  }
  const redo = () => { P.fresh = 0; work(); if (P.btn?.isConnected) arm(P.btn); paint(); };
  function opt(id) { if (!P || id === P.opt) return; P.opt = id; if (OPS[P.b.op].guess) return redo(); const t = opBest(P.K, F(), P.b, id); P.p = t ? opRead(t.id.split(':')[3]) : []; redo(); }
  // 尺子上的那一道来回走，点一下停在哪儿算哪儿
  const swing = () => { const k = (performance.now() - P.t0) / 820 % 2; return k < 1 ? k : 2 - k; };
  function swingOn() { const e = document.querySelector('#stage .op-ruler b'); if (!P?.timing || !e || P.stopped) return; e.style.left = swing() * 100 + '%'; requestAnimationFrame(swingOn); }
  function halt() { if (P.stopped) return; const x = swing(), q = P.q, d = Math.abs(x - q.at), v = d <= q.w[0] ? 2 : d <= q.w[1] ? 1 : 0, e = document.querySelector('#stage .op-ruler b'), me = P; P.stopped = 1; if (e) { e.style.left = x * 100 + '%'; if (v > 1) e.classList.add('ok'); } setTimeout(() => { if (P !== me) return; P.stopped = 0; P.p = [...P.p, v]; work(); fire(); }, v > 1 ? 340 : 220); }
  function fire() { if (P?.timing) return halt(), true; if (!P || P.why || !P.t) { Glance.nudge(); return false; } const id = P.key, f = F(), R = Desk.deck.ritual || 0; lastId = OPS[P.b.op].again ? P.id : ''; P = null; Desk.deck.op = null; Desk.choose(id + '@' + f.at + (R ? '@' + R : '')); return true; }
  // 一轮里能接着放的招，放完一下牌还给你开着
  function again() { const id = lastId; lastId = ''; if (!id || P || Desk.phase !== 'pick' || Desk.now.step?.key !== 'act') return; const o = Desk.now.step.pick.find(q => q.id === id); if (o && !o.off && !Desk.deck.film && !Desk.deck.placing) start(o); }

  /* ---------- 手指 ---------- */
  const cellOf = (e, pad) => { const r = pad.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 6), y = Math.floor((e.clientY - r.top) / r.height * boardRows); return x < 0 || y < 0 || x > 5 || y >= boardRows ? -1 : x + 6 * y; };
  // 线只点了一下：挑一条穿过那一格、打得到人最多的
  function through(q, p, c) { const L = (OPS[P.b.op].tries?.(opS(P.K, F(), { ...P.b, opt: P.opt, p })) || []).map(v => v[p.length]).filter(v => Array.isArray(v) && v.includes(c)); let best, top = -1; for (const v of L) { const t = opTry(P.K, F(), opKey(P.b, P.opt, [...p, v])), s = t && !t.why ? t.dealt : -1; if (s > top) { top = s; best = v; } } return best || reach(q, c); }
  // 从起点拐着弯走到 c，弯越少越好
  function reach(q, c) { if (q.t !== 'path') return opSnap(q, [c, c]); const L = new Set(q.L), Q = [[q.from, -1, 0, []]], seen = new Set(); for (const [a, d, t, v] of Q) { if (a === c && v.length) return v; if (v.length >= q.n) continue; for (let e = 0; e < 8; e++) { const b = stepTo(a, e), n = t + (d >= 0 && e !== d ? 1 : 0), k = b + '/' + e + '/' + n; if (b < 0 || !L.has(b) || n > (q.bends ?? 9) || seen.has(k)) continue; seen.add(k); Q.push([b, e, n, [...v, b]]); } } }
  function trace(T, done) {
    const c = T[T.length - 1]; if (done && OPS[P.b.op].hear) { const i = F().foes.findIndex(u => u.hp > 0 && !u.off && u.cell === c); if (i >= 0 && i !== F().at) { F().at = i; P.K = kit(Desk.now.c); P.b = P.K.on[P.id]; P.opt = ''; return redo(); } } const p = base(), q = spec(p); if (!q) return; let v;
    if (q.t === 'cells') { if (!done) return; const L = [...(P.p[p.length] || [])], k = L.indexOf(c); if (!q.L.includes(c) && k < 0) return miss(c); if (k >= 0 && !q.rep) L.splice(k, 1); else { if (L.length >= q.n) L.shift(); L.push(c); } P.p = L.length ? [...p, L] : p; return redo(); }
    v = T.length < 2 && done && (q.t === 'line' || q.t === 'path') ? through(q, p, c) : T.length < 2 && !done && (q.t === 'line' || q.t === 'path') ? undefined : opSnap(q, T); if (v === undefined) return done && T.length < 2 ? miss(c) : 0; const was = P.key; P.p = [...p, v]; if (opKey(P.b, P.opt, P.p) !== was || done) redo();
  }
  // 点在选不了的格子上：能走就走过去，走不了那行字闪一下
  function miss(c) { const o = Desk.now.step.pick.find(q => q.walk === 'me' && q.cell === c && q.steps === 1); if (o) { const id = P.id; lastId = id; stop(); Desk.choose(o.id); return; } Glance.nudge(); }
  function hands(pad) {
    let T = null; const add = e => { const c = cellOf(e, pad); if (c < 0 || !T || T[T.length - 1] === c) return false; const a = T[T.length - 1]; if (a !== undefined && cellGap(a, c) > 1) { for (const m of strokeOf(a, c, 9).slice(1)) T.push(m); if (T[T.length - 1] !== c) T.push(c); } else T.push(c); return true; };
    pad.onpointerdown = e => { if (Desk.phase !== 'pick' || !P) return; e.preventDefault(); e.stopPropagation(); if (P.timing) { const c = cellOf(e, pad), q = spec([]); if (q?.t === 'cell' && q.L.includes(c) && c !== P.p[0] && !P.stopped) { P.p = [c]; return redo(); } return halt(); } T = []; pad.setPointerCapture?.(e.pointerId); add(e); trace(T, 0); };
    pad.onpointermove = e => { if (!T) return; for (const q of e.getCoalescedEvents?.() || [e]) add(q); if (T.length > 1) { const k = T.join(); if (k !== pad.was) { pad.was = k; trace(T, 0); } } };
    pad.onpointerup = e => { if (!T) return; e.stopPropagation(); const L = T; T = null; pad.was = ''; trace(L, 1); }; pad.onpointercancel = () => { T = null; }; pad.onclick = e => { e.stopPropagation(); e.preventDefault(); };
  }

  /* ---------- 画在棋盘上 ---------- */
  function paint() {
    const map = document.querySelector('#stage .tactics'), sq = map?.querySelector('.squares'); if (!P || !sq) return; let pad = sq.querySelector('.op-pad'); if (!pad) { pad = document.createElement('div'); pad.className = 'op-pad'; sq.append(pad); hands(pad); }
    const f = F(), t = OPS[P.b.op].guess ? null : P.t, q = P.q, col = P.b.c || TINT[P.b.ar] || '#63F7DB', v = P.p[P.p.length - 1], box = (c, x) => { const [X, Y] = at(c); return `<rect x="${X - 47}" y="${Y - 47}" width="94" height="94" ${x}/>`; }; let a = '', b = '', n = '';
    // 能选的格子、打得到的格子
    if (q?.L && ['cell', 'cells'].includes(q.t) && !q.aim) for (const c of q.L) a += box(c, `fill="${col}" fill-opacity=".1" stroke="${col}" stroke-opacity=".42" stroke-width="2"`);
    if (q?.t === 'line' && q.L.length < 36) for (const c of q.L) a += box(c, `fill="${col}" fill-opacity=".09"`);
    const zone = new Set((t?.beats || []).flatMap(k => k.R || [])); for (const c of zone) a += box(c, `class="op-zone" fill="${col}" fill-opacity=".36" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"`);
    if (q?.t === 'dir') for (const d of q.L) { const [X, Y] = at(stepTo(q.from, d)), on = v === d; a += `<g transform="translate(${X} ${Y}) rotate(${d * 45})"><path d="M-20-27 18 0-20 27-8 0Z" fill="${on ? '#fff' : col}" fill-opacity="${on ? 1 : .7}" stroke="#000" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/></g>`; }
    // 划出来的那一道
    const road = (L, w = 1) => { const S = L.map(at).map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(''), [X, Y] = at(L[L.length - 1]), [x, y] = at(L[L.length - 2] ?? L[0]), k = Math.atan2(Y - y, X - x) * 180 / Math.PI; return [['#000', 27], [col, 17], ['#fff', 6]].map(([c, s]) => `<path d="${S}" fill="none" stroke="${c}" stroke-width="${s * w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + (L.length > 1 ? `<path transform="translate(${X} ${Y}) rotate(${k})" d="M34 0-9-26-1 0-9 26Z" fill="#fff" stroke="#000" stroke-width="8" stroke-linejoin="round" paint-order="stroke"/>` : ''); };
    for (const w of P.p) if (Array.isArray(w) && q?.t !== 'cells' && w.length) b += road(q?.t === 'path' ? [q.from, ...w] : w);
    if (q?.t === 'cells') (P.p[P.p.length - 1] || []).forEach((c, i) => { const [X, Y] = at(c); b += `<circle cx="${X}" cy="${Y}" r="27" fill="${col}" stroke="#000" stroke-width="8" paint-order="stroke"/><text x="${X}" y="${Y + 13}" font-size="36" fill="#fff" stroke-width="7">${i + 1}</text>`; });
    if (q?.aim && typeof v === 'number') { const L = aimRay(f, q.from, v, q.aim); if (L.length) b += road([q.from, ...L.slice(-1)], .8); }
    else if (q?.t === 'cell' && typeof v === 'number') { const [X, Y] = at(v); b += box(v, 'fill="none" stroke="#000" stroke-width="13"') + box(v, 'fill="none" stroke="#fff" stroke-width="6"') + (v === f.cell && q.me ? `<text x="${X}" y="${Y + 46}" font-size="27" fill="#fff" stroke-width="8">${q.me}</text>` : ''); }
    // 各掉多少血，人被挪到哪儿
    if (t) f.foes.forEach((u, i) => {
      if (!(u.hp > 0) || u.off || u.veil) return; const [X, Y] = at(u.cell), to = t.to[i], g = AP_GAIN[Desk.deck.ritual || 0]; if (to !== u.cell && !t.fell[i]) { const [x, y] = at(to), k = Math.atan2(y - Y, x - X) * 180 / Math.PI; b += `<path d="M${X} ${Y}L${x} ${y}" stroke="#000" stroke-width="13"/><path d="M${X} ${Y}L${x} ${y}" stroke="#FFE9A8" stroke-width="6" stroke-dasharray="14 10"/><circle cx="${x}" cy="${y}" r="38" fill="#FFE9A8" fill-opacity=".2" stroke="#FFE9A8" stroke-width="6" stroke-dasharray="17 11"/>`; }
      if (!t.hurt[i]) return; const kill = t.fell[i], s = kill ? '打倒' : '−' + Math.round(t.hurt[i] * g); n += `<text class="op-num" x="${X}" y="${Y - 14}" font-size="${kill ? 46 : 42}" fill="${kill ? '#FFD23C' : '#fff'}" stroke-width="12" style="transform-origin:${X}px ${Y}px">${s}</text>`;
    });
    pad.innerHTML = `<svg viewBox="0 0 600 ${boardRows * 100}" preserveAspectRatio="none" aria-hidden="true">${a}${b}${n}</svg>`; pad.setAttribute('aria-label', P.q?.say || P.b.n);
    if (P.timing) { const r = Math.floor((typeof P.p[0] === 'number' ? P.p[0] : f.cell) / 6), w = P.q.w, h = 100 / boardRows; pad.insertAdjacentHTML('beforeend', `<div class="op-ruler" style="top:calc(${Math.max(1, r) * h}% - ${r ? 30 : -14}px)"><i style="left:${(.7 - w[1]) * 100}%;width:${Math.min(.3, w[1]) * 100 + w[1] * 100}%"></i><i style="left:${(.7 - w[0]) * 100}%;width:${w[0] * 200}%"></i><u style="left:33%">七</u><u style="right:12%">三</u><b></b></div>`); requestAnimationFrame(swingOn); }
    { const t = OPS[P.b.op].hear?.(opS(P.K, f, P.b)); if (t) pad.insertAdjacentHTML('beforeend', `<div class="op-hear">${esc(t)}</div>`); }
    const bar = map.querySelector('.mapline strong'); if (bar) { bar.textContent = P.b.n + '　' + (P.q?.say || told().t); bar.classList.remove('warning'); } const fold = map.querySelector('[data-fold]'); if (fold) fold.hidden = true;
  }

  /* ---------- 一拍一拍地演 ---------- */
  const spot = i => { const d = $('duo'), b = d.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), dx = (d.clientWidth - 9) / 6, dy = (d.clientHeight - 20) / boardRows, w = Math.max(18, Math.min(96, Math.floor(dx * .76), Math.floor(dy - 16))); return [b.left - s.left + 6 + (i % 6 + .5) * dx - 1.5, b.top - s.top + 23 + (Math.floor(i / 6) + .5) * dy - 9, w / 104, dx]; };
  function run(e, k, later) {
    const f = F(), B = e.beats || [], pts = L => (L || []).map(spot), eye = id => { const el = $(id), i = +id.slice(3); return id === 'e-me' ? { id: 'me', c: el?.style.color || '', s: 1 } : { id: f.foes[i]?.id, c: el?.style.color || '', s: -1 }; }; let t = 40, n = 0;
    Desk.blow(e.n, e.t, 'me up'); $('e-me')?.classList.remove('cast'); $('e-me')?.getBoundingClientRect(); if (!e.bell) $('e-me')?.classList.add('cast');
    const show = (v, L = []) => { Desk.view = v; Desk.gauge(1); Desk.realm(); for (const h of L) { const el = $('e-f' + h.i); if (h.stop) { Desk.pop('e-f' + h.i, '碰不到', ' shut'); continue; } if (!h.v) continue; el?.classList.remove('hit', 'cast', 'numb'); el?.getBoundingClientRect(); el?.classList.add('hit'); } };
    if (!B.length) later(() => show(e.s), 200);
    for (const [j, b] of B.entries()) {
      const ms = b.ms || 620, land = b.land ?? .5, last = j === B.length - 1, heavy = b.big || b.hits.some(h => h.v > f.foes[h.i].hpM * .16); n = b.chain || n;
      later(() => { if (b.gap !== undefined) Desk.emptySpot(b.gap); const to = b.gap !== undefined ? 'e-gap' : b.to !== undefined ? 'e-f' + b.to : b.hits[0] ? 'e-f' + b.hits[0].i : 'e-me'; Fx.lit = !!b.R; if (b.R?.length) GROUND.lit($('stage'), { c: b.R, o: (b.P || b.R)[0] }, b.c || '#63f7db', Math.max(420, ms * .8) * k); Fx.play(b.fx, 'e-me', to, b.c || '', b.z || 1, ms * k, { a: eye('e-me'), b: eye(to), P: pts(b.P), Q: pts(b.Q), R: pts(b.R), d: b.d, n: b.n, edge: b.edge, keep: b.keep, w: b.w, o: b.o, all: b.all, fist: b.fist, from: b.from !== undefined ? spot(b.from) : null }); if (b.chain > 1) Desk.blow('连锁 ×' + b.chain, Math.min(14, 7 + b.chain), 'me up'); else if (b.name) Desk.blow(b.name, b.t || e.t, 'me up'); }, t);
      later(() => { show(b.s, b.hits); if (heavy) Desk.quake(); }, t + ms * land); t += last ? ms : Math.max(140, ms * Math.min(1, b.step ?? land + .3));
    }
    later(() => { show(e.s); (e.pop || []).forEach(([id, s], i) => setTimeout(() => Desk.pop(id, s, ' trait'), i * 150)); if (e.fell > 1) Desk.blow(two(e.fell) + '个一起倒下', 14, 'me up'); }, Math.max(t - 120, 160));
    return (t + (e.pop?.length ? 420 : 160) + (e.fell > 1 ? 500 : 0)) * k;
  }
  return { start, stop, sync, paint, fire, opt, run, again, get on() { return P; } };
})();
globalThis.OpUI = OpUI;
