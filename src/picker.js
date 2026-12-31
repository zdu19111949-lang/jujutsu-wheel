// 挑咒灵、排动作这两块界面。规则在 jar.js 和 film.js 里，这里只管画出来让人点。用到 ui.js 的东西都从 Desk 拿
const Picker = (() => {
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)'), VIO = '#7C6BD6', PALE = '#D9CFFF', MINT = '#7FE3C4', TAU = Math.PI * 2;
  const CSS = `
#jar{padding-bottom:0}#jar p{margin:12px 0}#jar .top{position:relative;height:132px;margin:0 -16px;overflow:hidden;background:radial-gradient(ellipse at 50% 46%,#2A2060,#0F0B22 62%,#0B0B0F)}#jar .top canvas{position:absolute;inset:0;width:100%;height:100%}#jar .top strong{position:absolute;inset:0;display:grid;place-items:center;font:900 30px/1 var(--big);color:#fff;-webkit-text-stroke:7px #0A0614;paint-order:stroke}
#jar .quick{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#jar .quick button{flex:1 0 auto;height:40px;padding:0 12px;border:1px solid #5A4E94;border-radius:3px;font-size:14px;color:${PALE}}#jar .quick button:disabled{opacity:.4}
#jar ul{margin:0;padding:0;list-style:none}#jar li{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:2px 11px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}#jar li b{display:block;font:900 18px/25px var(--big);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#jar li small{display:block;font-size:13px;line-height:18px;color:var(--dim)}
#jar .mug{display:block;width:46px;height:46px}#jar .mug svg,#jar .mug img{display:block;width:100%;height:100%;margin:0}#jar .num{display:flex;align-items:center;gap:2px}#jar .num button{width:42px;height:42px;border:1px solid #4A4370;border-radius:3px;font-size:19px;color:${PALE}}#jar .num button:disabled{opacity:.3}#jar .num output{min-width:44px;text-align:center;font:900 19px/42px var(--big);font-variant-numeric:tabular-nums}
#jar li input{grid-column:2/-1;width:100%;height:30px;margin:0;accent-color:${VIO}}#jar li.none{color:var(--dim)}#jar li.none .mug{opacity:.45}#jar li .tick{min-width:74px;height:42px;padding:0 12px;border:1px solid #4A4370;border-radius:3px;font-size:14px;color:${PALE}}#jar li .tick[aria-pressed=true]{background:#4B3E96;border-color:#A99BFF;color:#fff}
#jar .foot{position:sticky;bottom:0;margin:0 -16px;padding:11px 16px calc(12px + env(safe-area-inset-bottom));background:#0B0B0F;border-top:1px solid #4A4370;z-index:1}#jar .foot p{margin:0 0 9px;font-size:14px;line-height:21px;min-height:42px}#jar .foot .ok{width:100%;height:50px;border-radius:3px;background:#5B4BC4;color:#fff;font:900 20px/1 var(--big)}#jar .foot .ok:disabled{background:#2A2740;color:#8D88A8}
#jar .out{width:100%;display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:10px 0;text-align:left;border-top:1px solid var(--line)}#jar .out:disabled{opacity:.45}#jar .out .mug{width:52px;height:52px}#jar .out b{font:900 19px/26px var(--big)}#jar .out small{display:block;font-size:13px;line-height:19px;color:var(--dim)}#jar .out em{font-style:normal;font-size:13px;line-height:19px;text-align:right;color:${PALE}}
#jar .book{display:grid;grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:14px 6px;padding:10px 0 28px}#jar .book button{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:13px;line-height:18px;text-align:center}#jar .book .mug{width:66px;height:66px}#jar .book i{font-style:normal;color:var(--dim)}#jar .book .no .mug{filter:brightness(0) drop-shadow(0 0 1px #6D668F) drop-shadow(0 0 1px #6D668F)}#jar .book .no .mug.pic{filter:brightness(.12)}#jar .book .tell{grid-column:1/-1;margin:0;padding:11px 13px;border-left:3px solid ${VIO};background:#15131F;font-size:14px;line-height:22px}#jar .book button[aria-expanded=true]{color:#fff}
.film{color:#E6FFF7;font-size:14px}#say:has(.film)>:not(#pick){display:none}#say:has(.film) #pick{margin-top:0}.film .top{display:flex;align-items:baseline;gap:8px;height:24px;font-size:13px;line-height:22px;color:#B7D9CE;font-variant-numeric:tabular-nums}.film .top strong{font:900 16px/22px var(--big);color:#F6F2E6}.film .top span:last-child{margin-left:auto}
.film .strip{position:relative;display:grid;grid-template-columns:repeat(24,minmax(0,1fr));height:54px;padding:10px 0;background:#07130F;outline:1px solid #29594C}.film .strip:before,.film .strip:after{content:"";position:absolute;left:0;right:0;height:5px;background:repeating-linear-gradient(90deg,transparent 0 1.1%,#CFEFE4 1.1% 3.05%,transparent 3.05% 4.1667%)}.film .strip:before{top:3px}.film .strip:after{bottom:3px}
.film .strip i{border-left:1px solid #1C4338;background:#0B1C17}.film .strip i.far{background:repeating-linear-gradient(135deg,#0B1C17 0 3px,#17302A 3px 6px)}#pick .film .strip button{display:grid;place-items:center;width:auto;min-width:0;height:auto;padding:0;border:2px solid #07130F;border-radius:0;background:${MINT};color:#04211A;font:900 16px/1 var(--big);white-space:nowrap;overflow:hidden}#pick .film .strip .go{background:#2F7663;color:#EFFFF9}#pick .film .strip .palm{background:#F6F2E6}#pick .film .strip .full{background:#FFD75E}
.film .row{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin-top:6px}#pick .film .row button{display:grid;place-content:center;min-height:42px;padding:2px 4px;border:1px solid #3B6458;border-radius:0;background:#0D1B17;color:#D5F2E8;font:600 14px/17px system-ui;text-align:center}#pick .film .row button small{font-size:12px;line-height:15px;color:inherit;opacity:.8}#pick .film .row button[aria-pressed=true]{background:#1D6B57;border-color:${MINT};color:#fff}#pick .film .row button:disabled{opacity:.42}
#pick .film .row .ok{grid-column:span 3;min-height:46px;background:${MINT};border-color:${MINT};color:#04211A;font:900 18px/22px var(--big)}#pick .film .row .ok:disabled{background:#1B332C;border-color:#1B332C;color:#8FB0A5;opacity:1}.film .say{margin:9px 0 14px;font-size:14px;line-height:21px;color:#D8E9E3}.film .say mark{background:none;color:#FFD75E;font:900 17px/21px var(--big)}.film .say.bad{color:#FFB0A3}
#stage .square.film-go{color:#CFFFF0;background:linear-gradient(135deg,#1D6B5759,#0B53427a);box-shadow:inset 0 0 0 1.5px ${MINT}b0}#stage .square.film-go b{font:800 clamp(12px,3cqw,16px)/1 system-ui}#stage .square.film-go b small{font-size:.75em;font-weight:600}#stage .square.film-hit{box-shadow:inset 0 0 0 3px #FFD75E}#stage .square.film-hit>i{position:absolute;z-index:8;top:2px;right:2px;padding:3px 6px;background:#FFD75E;color:#241A00;font:900 clamp(12px,3.2cqw,17px)/1 var(--big)}#stage .square.film-off{opacity:.9}
#stage .film-ink{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:visible}#stage .mapline.filming{color:#CFFFF0}`;
  let styled = 0; const style = () => { if (styled) return; styled = 1; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); };
  const esc = t => Desk.esc(t), gradeOfOne = id => TIER[foeGrade(id)], hue = id => Desk.ink(foeGrade(id));

  /* ---------- 肚子里的咒灵 ---------- */
  // 小像：选了用画好的头像、又有这张图，就用那张图，不然用自己画的小怪物
  const mug = (id, no) => { const s = Desk.face(id), t = s ? `<img src="${s}" alt="">` : ArtFx.imps?.[id] || ArtFx.imps?.any?.(id) || `<svg viewBox="-50 -50 100 100"><circle r="46" fill="#120C24" stroke="${hue(id)}" stroke-width="4"/><path d="M-34 0C-20-25 20-25 34 0C20 25-20 25-34 0Z" fill="#F6F2E6"/><circle r="15" fill="${hue(id)}"/><ellipse rx="4" ry="12"/></svg>`; return `<span class="mug${s ? ' pic' : ''}" aria-hidden="true">${t}</span>`; };
  const box = () => {
    style(); let d = $('jar'); if (d) return d; d = document.createElement('dialog'); d.id = 'jar'; d.setAttribute('aria-labelledby', 'jar-h');
    d.innerHTML = '<header><h2 id="jar-h"></h2><button class="tool" style="position:static" data-close>关闭</button></header><div id="jar-b"></div>'; document.body.append(d);
    d.onclick = e => { const b = d.getBoundingClientRect(); if (e.target.closest('[data-close]') || e.target === d && (e.clientX < b.left || e.clientX > b.right)) d.close(); }; return d;
  };
  const open = (t, html) => { const d = box(); $('jar-h').textContent = t; $('jar-b').innerHTML = html; Desk.hush(); if (!d.open) d.showModal(); d.scrollTop = 0; return $('jar-b'); };
  const kin = J => jarAll().filter(id => J[id] > 0).reverse();
  // 挑得越多，上头那个漩涡转得越大，挑中的一只只往里掉
  function swirl(cv, get) {
    const g = cv.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); let L = [], r = 0, was = performance.now();
    const tick = t => {
      if (!cv.isConnected || !$('jar').open) return; const W = cv.clientWidth, H = cv.clientHeight, dt = Math.min(.05, (t - was) / 1000), { n, all, ids } = get(); was = t; if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
      const want = n ? 17 + 38 * Math.sqrt(Math.min(1, n / Math.max(1, all))) : 0, still = calm.matches; r = still ? want : r + (want - r) * Math.min(1, dt * 7); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); const X = W / 2, Y = H / 2, S = still ? 0 : t / 1000;
      const many = Math.min(46, n); while (L.length < many) L.push({ a: Math.random() * TAU, q: still ? Math.random() * .9 : -Math.random() * .8, id: '', v: .75 + Math.random() * .5 }); L.length = Math.min(L.length, many);
      for (const o of L) { if (!o.id || o.q >= 1) { o.id = ids[Math.floor(Math.random() * ids.length)] || 'fly'; if (o.q >= 1) { o.q = 0; o.a = Math.random() * TAU; } } if (!still) { o.q += dt * o.v * .42; o.a += dt * (1.1 + 5 * Math.max(0, o.q) ** 2); } if (o.q < 0) continue; const R = r * .8 + (W * .46 - r) * (1 - o.q) ** 1.25, x = X + Math.cos(o.a) * R, y = Y + Math.sin(o.a) * R * .5, z = 8.5 * (1 - o.q * .55) * Math.min(1, o.q * 6 + .15); if (z < .6) continue;
        g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, z + 1.8, 0, TAU); g.fill(); g.fillStyle = '#F6F2E6'; g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill(); g.fillStyle = hue(o.id); g.beginPath(); g.arc(x, y, z * .56, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, z * .17, z * .44, 0, 0, TAU); g.fill(); }
      if (r > 1) { for (const [m, c] of [[3.5, '#000'], [0, VIO]]) { g.fillStyle = c; g.beginPath(); g.arc(X, Y, r + m, 0, TAU); g.fill(); } g.fillStyle = '#0A0614'; g.beginPath(); g.arc(X, Y, r * .87, 0, TAU); g.fill(); g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.beginPath(); for (let j = 0; j <= 12; j++) { const a = -S * 5 + i * TAU / 5 + j * .3, q = r * .85 * (1 - j / 14); g.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } g.strokeStyle = i % 2 ? VIO : PALE; g.lineWidth = r * .075; g.stroke(); } }
      if (!still) requestAnimationFrame(tick);
    };
    tick(performance.now()); return () => { if (calm.matches) tick(performance.now()); };
  }
  // 极之番·漩涡：每一种挑几只
  function vortex(card) {
    const c = Desk.now.c, f = c.st.fight, K = kit(c), J = jarFree(f), all = jarCount(J), L = kin(J), at = f.at, u = f.foes[at], b = K.mine.find(o => o.uzu), E = {}, top = Math.min(u.hp, topOf(u, b)), low = foeGrade('g2');
    const body = open('极之番·漩涡', `<div class="top"><canvas></canvas><strong></strong></div><p>挑中的全拧成一股轰出去，伤害是它们总血量的百分之一，用掉就没了。</p><div class="quick"><button data-q="all">全部</button><button data-q="low">二级以下</button><button data-q="kill">刚好打倒</button><button data-q="none">清空</button></div><ul>${L.map(id => `<li data-id="${id}">${mug(id)}<div><b style="color:${hue(id)}">${jarName(id)}</b><small>${J[id] > 1 ? `每只${jarHp(id)}血，有${J[id]}只` : `${jarHp(id)}血，只有一只`}</small></div>${J[id] > 1 ? `<div class="num"><button data-d="-1" aria-label="少放一只${jarName(id)}">−</button><output>0</output><button data-d="1" aria-label="多放一只${jarName(id)}">＋</button></div><input type="range" min="0" max="${J[id]}" value="0" aria-label="${jarName(id)}放几只">` : '<button class="tick" aria-pressed="false">放进去</button>'}</li>`).join('')}</ul><div class="foot"><p role="status"></p><button class="ok"></button></div>`);
    const kill = jarFor(f, top), go = body.querySelector('.ok'), say = body.querySelector('.foot p'), big = body.querySelector('.top strong'); if (!kill) body.querySelector('[data-q=kill]').disabled = true; let poke = () => {};
    const show = () => {
      for (const li of body.querySelectorAll('li')) { const id = li.dataset.id, n = E[id] || 0; li.classList.toggle('none', !n); const r = li.querySelector('input'), t = li.querySelector('.tick'); if (r) { r.value = n; li.querySelector('output').textContent = n; const [d, i] = li.querySelectorAll('.num button'); d.disabled = !n; i.disabled = n >= J[id]; } else { t.setAttribute('aria-pressed', !!n); t.textContent = n ? '放进去了' : '放进去'; } }
      const n = jarCount(E), key = 'uz:' + jarWrite(E), hit = n ? jarHit(E) : 0; let t = '还没有挑。'; big.textContent = hit || '';
      if (n) { const KK = { ...K, on: { ...K.on } }; jarOnK(KK, key, f); const o = KK.on[key], v = stuck(f, o, u) ? 0 : Math.min(topOf(u, o), power1(KK, f, o, u)), best = pullOf(E), more = card.count > 1 ? `范围里${card.count}个对手都会挨。` : ''; t = `${n}只，总血量${jarSum(E)}。${!v ? `${esc(u.nm)}外面那层你现在打不穿，打出去也白打。` : v >= u.hp ? `能把${esc(u.nm)}打倒。` : `${esc(u.nm)}现在${u.hp}血，打完剩${u.hp - v}。`}${more}${best ? `还能从${jarName(best)}身上抽出${pullMove(best).n}，这一场放一次。` : ''}`; }
      say.textContent = t; go.disabled = !n; go.textContent = n ? `轰出去，打${hit}` : '轰出去'; poke();
    };
    const set = (id, n) => { n = clamp(n, 0, J[id]); if (n) E[id] = n; else delete E[id]; };
    body.oninput = e => { const li = e.target.closest('li'); if (li) { set(li.dataset.id, +e.target.value); show(); } };
    body.onclick = e => {
      const q = e.target.closest('[data-q]')?.dataset.q, li = e.target.closest('li'), d = e.target.closest('[data-d]');
      if (q) { for (const id of L) delete E[id]; if (q === 'all') Object.assign(E, J); if (q === 'low') for (const id of L) if (foeGrade(id) <= low) E[id] = J[id]; if (q === 'kill') Object.assign(E, jarFor(f, top)); return show(); }
      if (d) { set(li.dataset.id, (E[li.dataset.id] || 0) + +d.dataset.d); return show(); } if (li && e.target.closest('.tick')) { set(li.dataset.id, E[li.dataset.id] ? 0 : 1); return show(); }
      if (e.target.closest('.ok') && jarCount(E)) { $('jar').close(); Desk.choose(`uz:${jarWrite(E)}@${at}`); }
    };
    poke = swirl(body.querySelector('canvas'), () => ({ n: jarCount(E), all, ids: Object.keys(E) })); show();
  }
  // 放出咒灵：点哪只放哪只，再在地图上点个落脚的地方
  function release() {
    const c = Desk.now.c, f = c.st.fight, K = kit(c), J = jarFree(f), on = jarOn(f).length, L = kin(J).map(id => { const key = 'js:' + id; jarOnK(K, key, f); const o = K.on[key], p = K.recruit('j_' + id), M = palMoves(c, p), off = block(K, f, o) || (price(f, o) > f.ce ? '咒力不够' : ''); return { id, o, p, off, hit: Math.max(0, ...M.map(m => m.base)), hurt: f.pals.find(q => q.jar === id && q.off === 1 && q.hp > 0) }; });
    open('放出咒灵', `<p>放出去的自己会打，每一轮都出手。被祓除了肚子里就少一只，看它快不行了就收回来。以你现在的咒操，场上最多同时放${CN[K.jar.max].replace('二', '两')}只${on ? `，已经放了${CN[on].replace('二', '两')}只` : ''}。</p><div>${L.map(x => `<button class="out" data-id="${x.id}"${x.off ? ' disabled' : ''}>${mug(x.id)}<span><b style="color:${hue(x.id)}">${jarName(x.id)}</b><small>${x.hurt ? `上次收回来的还剩${x.hurt.hp}血` : `${x.p.hpM}血`}，最重一下${x.hit}，有${J[x.id]}只</small></span><em>${x.off ? esc(x.off) : `${apInfo(K, f, x.o).cost}点<br>${price(f, x.o)}咒力`}</em></button>`).join('')}</div>`).onclick = e => { const b = e.target.closest('.out'); if (!b) return; $('jar').close(); Desk.chooseSpawn('js:' + b.dataset.id, jarName(b.dataset.id), 1); };
  }
  // 图鉴：见过的亮着，没见过的只看得到影子
  function book() {
    const c = Desk.now.c, J = c.st?.fight?.jar || c.jar || {}, all = jarAll(), n = jarCount(J), seen = all.filter(id => id in J).length; let on = '';
    const tell = id => { const M = FMOVE[id].map(x => x.slice(1).split('|')[0]), p = foeGrade(id) > 5 ? pullMove(id) : null; return id in J ? `<b style="color:${hue(id)}">${jarName(id)}</b>，${gradeOfOne(id)}，每只${jarHp(id)}血。会${M.join('、')}。${p ? `拧进漩涡能抽出${p.n}。` : ''}${J[id] ? `肚子里有${J[id]}只。` : '肚子里已经没有了。'}` : `还没见过，${gradeOfOne(id)}。${FOE[id].who ? '有名有姓的，涩谷以后才收得下来。' : id in JAR_W ? '平时到处都碰得到，低你两级就收得下来。' : JAR_AT[id] ? `听说在${JAR_AT[id]}。` : ''}`; };
    const b = open('肚子里的咒灵', `<p>${n ? `一共${n}只，总血量${jarSum(J)}，全拧成漩涡能打${jarHit(J)}。` : '肚子里是空的。'}认得${seen}种，还差${all.length - seen}种。${owns(c, 'max') ? '' : `攒到${JAR_WAKE}只，咒操够用的话，自己就会悟出漩涡。`}</p><div class="book">${all.map(id => `<button data-id="${id}" class="${id in J ? '' : 'no'}" aria-expanded="false">${mug(id)}<span${id in J ? ` style="color:${hue(id)}"` : ''}>${id in J ? jarName(id) : '没见过'}</span><i>${id in J ? J[id] + '只' : gradeOfOne(id)}</i></button>`).join('')}</div>`), g = b.querySelector('.book');
    b.onclick = e => { const x = e.target.closest('[data-id]'); if (!x) return; g.querySelector('.tell')?.remove(); g.querySelectorAll('[aria-expanded=true]').forEach(q => q.setAttribute('aria-expanded', false)); if (on === x.dataset.id) return on = ''; on = x.dataset.id; x.setAttribute('aria-expanded', true); const L = [...g.querySelectorAll('button')], i = L.indexOf(x), y = x.offsetTop; let j = i; while (L[j + 1] && L[j + 1].offsetTop === y) j++; L[j].insertAdjacentHTML('afterend', `<p class="tell">${tell(on)}</p>`); g.querySelector('.tell').scrollIntoView({ block: 'nearest' }); };
  }

  /* ---------- 预定二十四帧 ---------- */
  // P 是正在排的这一套：m 马上演还是等他出手，L 排好的动作，S 到时候谁站在哪一格，see 对手会怎么出手，aim 点对手是出拳还是拍掌
  let P = null; const NAME = { go: '走', hit: '拳', palm: '掌' };
  const scene = () => { const c = Desk.now.c, f = c.st.fight, K = kit(c); return { c, f, K, cap: Math.min(FILM.max, apLeft(f) * FILM.per) }; };
  function plan(m) {
    const { f, K } = scene(), see = m === 'w' ? P?.see || filmScout(K, f) : P?.see; P = { m, L: P?.L || [], aim: P?.aim || 'hit', see, S: m === 'w' ? see.S : filmSeats(f), f };
    while (P.L.length && filmWalk(P.L, P.S).why) P.L.pop(); Desk.deck.film = P; Desk.deck.placing = null; Desk.deck.fold = false; Desk.deck.mover = 'me';
  }
  function film() { P = null; style(); plan('n'); Desk.redeck(); $('stage').scrollIntoView({ block: 'start', behavior: 'instant' }); }
  function leave() { P = null; if (!Desk.deck.film) return; Desk.deck.film = null; Desk.form.cells = mark(Desk.now.c.st.fight).cells; const b = $('pick').querySelector('.film'); if (b) $('pick').textContent = ''; }
  const add = a => { P.L = [...P.L, a]; Desk.redeck(); };
  // 地图上：亮着的格子能走，黄框的对手够得着。等他出手的时候，画的是他走过来以后的样子
  function board(map) {
    const { f, K, cap } = scene(), sq = map.querySelector('.squares'), S = P.S, w = filmWalk(P.L, S), left = cap - filmLen(P.L), foe = {}, stay = pinnedHere(f, f), pt = i => [100 * (i % 6) + 50, 100 * Math.floor(i / 6) + 50]; S.foes.forEach((c, i) => { if (c >= 0) foe[c] = i; });
    Desk.form.cells = { ...mark(f).cells, foes: f.foes.map((u, i) => S.foes[i] >= 0 ? S.foes[i] : u.cell) };
    sq.innerHTML = battleTiles.map(i => {
      const j = foe[i], hot = P.m === 'w' && S.zone?.includes(i) ? ' hostile-zone' : '';
      if (j !== undefined) { const ok = cellGap(w.at, i) <= 1 && left >= FILM[P.aim], u = f.foes[j]; return `<button type="button" class="square hostile${hot}${ok ? ' film-hit' : ' film-off'}" ${ok ? `data-foe="${j}"` : 'disabled'} aria-label="${esc(u.nm)}${ok ? P.aim === 'palm' ? '，拍一掌' : '，打一拳' : cellGap(w.at, i) > 1 ? '，够不着' : '，帧数不够'}">${ok ? `<i>${P.aim === 'palm' ? '拍' : '打'}</i>` : ''}<span class="unit-tag">${esc(u.nm)}<s style="--life:${100 * u.hp / u.hpM}%"></s></span></button>`; }
      const ok = !stay && !S.busy.includes(i) && cellGap(w.at, i) === 1 && left >= FILM.go; return `<button type="button" class="square${hot}${ok ? ' film-go' : ''}" ${ok ? `data-go="${i}"` : 'disabled'} aria-label="${ok ? `走到${cellName(i)}，用两帧` : '空地'}">${ok ? '<b>2<small>帧</small></b>' : ''}</button>`;
    }).join('');
    // 走过的路、在哪儿打了几下、最后停在哪儿
    let ink = '', at = S.me, n = 0; const strikes = {}, line = (a, b, c, d = '') => `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="#06110E" stroke-width="13" stroke-linecap="round"/><path d="M${a.join(' ')}L${b.join(' ')}" stroke="${c}" stroke-width="6" stroke-linecap="round"${d}/>`;
    if (P.m === 'w') f.foes.forEach((u, i) => { if (S.foes[i] >= 0 && S.foes[i] !== u.cell) { const a = pt(u.cell), b = pt(S.foes[i]); ink += line(a, b, '#FF827E', ' stroke-dasharray="3 14"') + `<circle cx="${a[0]}" cy="${a[1]}" r="22" fill="none" stroke="#FF827E" stroke-width="4" stroke-dasharray="7 7"/>`; } });
    for (const a of P.L) { n += FILM[a.t]; if (a.t === 'go') { ink += line(pt(at), pt(a.c), MINT); at = a.c; const [x, y] = pt(at); ink += `<g transform="translate(${x} ${y}) rotate(${n % 4 ? 5 : -5})"><path d="M-27-20H27V20H-27Z" fill="#07130F" stroke="${MINT}" stroke-width="4"/><text y="9" text-anchor="middle" font-size="25" font-weight="900" fill="#EFFFF9">${n}</text></g>`; } else (strikes[at + '>' + S.foes[a.i]] ||= []).push(a.t); }
    for (const k in strikes) { const [a, b] = k.split('>').map(q => pt(+q)), x = a[0] * .42 + b[0] * .58, y = a[1] * .42 + b[1] * .58, h = strikes[k]; ink += `<g transform="translate(${x} ${y})"><path d="M0-34 9-15 30-25 20-5 36 6 15 12 17 33 0 19-17 33-15 12-36 6-20-5-30-25-9-15Z" fill="${h.includes('palm') ? '#fff' : '#FFD75E'}" stroke="#000" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/><text y="9" text-anchor="middle" font-size="25" font-weight="900">${h.length}</text></g>`; }
    if (at !== S.me) { const [x, y] = pt(at); ink += `<circle cx="${x}" cy="${y}" r="45" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="20 11"/>`; }
    sq.insertAdjacentHTML('beforeend', `<svg class="film-ink" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true" fill="none">${ink}</svg>`);
    const bar = map.querySelector('.mapline'); bar.classList.add('filming'); const id = `fr:${P.m}:${filmWrite(P.L)}`, t = P.L.some(a => a.t !== 'go') ? filmTry(K, f, id) : null; P.t = t; bar.innerHTML = `<span class="map-unit"><span>${P.m === 'w' ? '他出手那一刻' : '现在'}</span></span><strong>${!t ? P.m === 'w' ? '他会站到这儿' : '点格子走，点人打' : t.why ? esc(t.why) : `打${t.dealt}${t.froze ? '，定住他' : t.safe ? '，他打空' : P.m === 'w' && t.met ? '，还会挨打' : ''}`}</strong>`;
  }
  function tap(e) { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.go) return add({ t: 'go', c: +b.dataset.go }); if (b.dataset.foe) return add({ t: P.aim, i: +b.dataset.foe }); }
  // 底下那一条胶片和几个按钮
  function panel(host) {
    const { f, K, cap } = scene(), len = filmLen(P.L), id = `fr:${P.m}:${filmWrite(P.L)}`, hits = P.L.some(a => a.t !== 'go'), full = len === FILM.max, last = P.L.map(a => a.t !== 'go').lastIndexOf(true), t = hits ? P.t || filmTry(K, f, id) : null, who = P.see?.i !== undefined ? f.foes[P.see.i].nm : '', rest = P.m === 'w' && f.filmW !== undefined && f.r - f.filmW < FILM.rest;
    let say = '', bad = 0;
    if (rest) { say = '上一轮刚等过他出手，身体要缓一轮，这一轮只能马上演。'; bad = 1; }
    else if (!P.L.length) say = P.m === 'n' ? '点亮着的格子走过去，点对手就打他。排满二十四帧，最后一下重五成。' : !who ? '看样子这一轮没有人要打你。排好了没人动手，就在轮末自己演掉。' : P.see.kind === 'seek' ? `${who}会走到图上的位置，朝你放${P.see.n}。这一招追着人打，躲不掉，拍掌能把他定住。` : `${who}会走到图上的位置，朝你放${P.see.n}，红格是打得到的地方。他一抬手你就动，走出红格就打不中你。`;
    else if (!hits) say = '光走路演不了，至少要打一下。';
    else if (t.why) { say = `现在演不了，${t.why}。`; bad = 1; }
    else if (t.bad) { say = '他走到的地方和画的不一样，动作对不上，你会僵住一秒。'; bad = 1; }
    else { say = `能打出<mark>${t.dealt}</mark>${t.left.some((v, i) => v <= 0 && f.foes[i].hp > 0) ? '，够把人打倒' : ''}。`; if (P.m === 'w' && t.met) { say += t.froze ? `他的手会僵在半空，${P.see.n}放不出来。` : t.safe ? `${P.see.n}会打在空处。` : P.see.kind === 'seek' ? `${P.see.n}还是会追上你。` : `你停的格子还在红格里，${P.see.n}照样打得到你。`; } else if (t.froze) say += '还能把他定住，少出一招。'; if (P.m === 'w') say += '排好以后，这一轮就到此为止。'; }
    let n = 0; const cells = P.L.map((a, j) => { const w = FILM[a.t], g = n + 1; n += w; return `<button type="button" data-cut="${j}" class="${a.t}${full && j === last ? ' full' : ''}" style="grid-column:${g}/span ${w}" aria-label="${{ go: '走一格', hit: '出拳', palm: '拍掌' }[a.t]}，从这里往后删掉">${a.t === 'go' ? '›' : NAME[a.t] + (full && j === last ? '×1.5' : '')}</button>`; }).join('') + Array.from({ length: FILM.max - len }, (_, i) => `<i style="grid-column:${len + i + 1}"${len + i >= cap ? ' class="far"' : ''}></i>`).join('');
    const cold = f.cd[K.film.m1.id] > 0, o = t && !t.why, btn = (k, v, on, h) => `<button type="button" data-${k}="${v}" aria-pressed="${on}">${h}</button>`;
    host.className = 'moves'; host.innerHTML = `<section class="film" aria-label="预定二十四帧"><div class="top"><strong>预定</strong><span>排了${len}帧，一共24帧</span><span>剩${apLeft(f)}点</span></div><div class="strip">${cells}</div><div class="row">${btn('m', 'n', P.m === 'n', '马上演')}${btn('m', 'w', P.m === 'w', '等他出手再演')}</div><div class="row">${btn('aim', 'hit', P.aim === 'hit', `出拳<small>${FILM.hit}帧</small>`)}${btn('aim', 'palm', P.aim === 'palm', `拍掌<small>${cold ? '定不住' : FILM.palm + '帧'}</small>`)}<button type="button" data-undo${P.L.length ? '' : ' disabled'}>退一步</button><button type="button" data-auto${rest ? ' disabled' : ''}>帮我排</button></div><div class="row"><button type="button" class="ok" data-ok${o && !rest ? '' : ' disabled'}>${P.m === 'w' ? '等他出手' : '开演'}${o ? `，${t.ap}点${t.cost}咒力` : ''}</button><button type="button" data-no>取消</button></div><p class="say${bad ? ' bad' : ''}" role="status">${say}</p></section>`;
    host.querySelector('.film').onclick = e => {
      e.stopPropagation(); const b = e.target.closest('button'), d = b?.dataset; if (!b || b.disabled || Desk.phase !== 'pick') return;
      if (d.m) { plan(d.m); return Desk.redeck(); } if (d.aim) { P.aim = d.aim; return Desk.redeck(); } if ('undo' in d) { P.L = P.L.slice(0, -1); return Desk.redeck(); } if (d.cut) { P.L = P.L.slice(0, +d.cut); return Desk.redeck(); }
      if ('auto' in d) { const L = filmBest(K, f, P.m, P.S, cap, P.m === 'w' && P.see.i !== undefined ? P.see.i : f.at); if (L) P.L = L; Desk.redeck(); if (!L) host.querySelector('.say').textContent = '离得太远，这几帧走不到他跟前。'; return; }
      if ('no' in d) { leave(); return Desk.redeck(); } if ('ok' in d) { leave(); Desk.redeck(); Desk.choose(id + '@' + f.at); }
    };
  }
  // 把排好的一套演出来：第几下什么时候落，血就什么时候掉
  const spot = i => { const d = $('duo'), b = d.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), dx = (d.clientWidth - 9) / 6, dy = (d.clientHeight - 20) / 6, w = Math.max(18, Math.min(96, Math.floor(dx * .76), Math.floor(dy - 16))); return [b.left - s.left + 6 + (i % 6 + .5) * dx - 1.5, b.top - s.top + 23 + (Math.floor(i / 6) + .5) * dy - 9, w / 104]; };
  function run(e, k, later) {
    const f = Desk.now.c.st.fight, was = Desk.view, LEAD = 200, TAIL = 430, LONG = { go: 82, hit: 168, palm: 310 }, hp = was.foes.map(u => u.hp), B = []; let t = LEAD, at = e.from;
    const see = (me, how) => { Desk.view = { ...was, cells: { ...e.seats, me }, foes: was.foes.map((u, i) => ({ ...u, hp: hp[i] })) }; Desk.gauge(how); }, kindOf = q => q.c !== undefined ? 'go' : q.p ? 'palm' : 'hit'; see(at);
    for (const q of e.film) { const kind = kindOf(q), d = LONG[kind], from = at; if (kind === 'go') at = q.c; B.push({ k: kind, i: t, j: t + d, n: FILM[kind], from, to: at, q }); t += d; }
    const all = t + TAIL, S = i => { const id = 'e-f' + i, el = $(id); return { id: f.foes[i].id, c: el?.style.color || '', s: -1 }; };
    Desk.blow(e.n, e.t, 'me up'); Fx.play('reel', 'e-me', 'e-f' + (e.hits[0]?.i ?? e.at), '', 1, all * k, { a: { id: 'me', c: $('e-me').style.color || '', s: 1 }, b: S(e.hits[0]?.i ?? e.at), top: $('g-me').getBoundingClientRect().bottom - $('stage').getBoundingClientRect().top, beats: B.map(b => ({ k: b.k, i: b.i / all, j: b.j / all, n: b.n, p: spot(b.from), ...(b.k === 'go' ? { q: spot(b.to) } : { f: spot(e.seats.foes[b.q.i]), z: b.q.z, m: b.q.m }) })) });
    for (const b of B) if (b.k === 'go') later(() => see(b.to), b.i + 20); else later(() => { hp[b.q.i] = Math.max(0, hp[b.q.i] - b.q.v); see(b.to, 1); const el = $('e-f' + b.q.i); if (b.q.s) return Desk.pop('e-f' + b.q.i, '碰不到', ' shut'); el?.classList.remove('hit', 'cast', 'numb'); el?.getBoundingClientRect(); el?.classList.add(b.q.z ? 'numb' : 'hit'); if (b.q.m || b.q.z) Desk.quake(); }, b.i + (b.j - b.i) * .42);
    later(() => { Desk.view = e.s; Desk.gauge(1); Desk.realm(); (e.pop || []).forEach(([id, s], i) => setTimeout(() => Desk.pop(id, s, ' trait'), i * 160)); if (e.bad) Fx.play('still', 'e-me', 'e-me', '', 1, 1000 * k, { a: { id: 'me', s: 1 }, b: { id: 'me', c: $('e-me').style.color || '', s: 1 } }); }, t + 60);
    return (all + (e.bad ? 700 : 0)) * k;
  }
  // 点到要先挑东西的牌
  const ask = o => o.ask === 'uzu' ? vortex(o) : o.ask === 'out' ? release() : film();
  return { ask, book, board, panel, tap, leave, vortex, release, film, run, get plan() { return P; } };
})();
