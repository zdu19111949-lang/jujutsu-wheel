// 领域的样子：每个领域一幅自己的景，展开的时候从施术的那一侧炸开，铺满转盘背后。图案都是原创的抽象画
const Realm = (() => {
  const TAU = Math.PI * 2, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647, frac = x => x - Math.floor(x), ease = p => 1 - (1 - Math.min(1, Math.max(0, p))) ** 4;
  const wash = (g, W, H, ...c) => { const l = g.createLinearGradient(0, 0, 0, H); c.forEach(([p, x]) => l.addColorStop(p, x)); g.fillStyle = l; g.fillRect(0, 0, W, H); };
  const glow = (g, x, y, r, a, b) => { const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const poly = (g, pts, c) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (c) g.fillStyle = c; g.fill(); };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (c) g.fillStyle = c; g.fill(); };
  // 漫画网点，f 给出每个位置的点有多大
  const dots = (g, W, H, c, f) => { g.fillStyle = c; g.beginPath(); let row = 0; for (let y = 0; y < H + 6; y += 7, row++) for (let x = row % 2 * 4; x < W + 6; x += 8) { const r = f(x / W, y / H); if (r > .3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } g.fill(); };
  // 一排参差的山石
  const teeth = (g, W, y, h, n, rnd, c, down) => { const p = [[-20, y - (down ? 900 : -900)]]; for (let i = 0; i <= n; i++) { const x = (i / n) * (W + 40) - 20; p.push([x, y], [x + (rnd() * .5 + .2) * W / n, y + (down ? 1 : -1) * h * (.35 + rnd() * .65)]); } p.push([W + 60, y], [W + 60, y - (down ? 900 : -900)]); poly(g, p, c); };

  // 有名字的领域各在自己那家术式的文件里（src/fx/），这里只留一个兜底的壳
  const ART = {
    // 没有名字的领域：一层一层合上的壳
    shell: {
      bg(g, W, H, r, tone) { g.fillStyle = '#04050A'; g.fillRect(0, 0, W, H); glow(g, W / 2, H * .46, Math.hypot(W, H) * .55, tone, 'rgba(0,0,0,0)'); dots(g, W, H, 'rgba(0,0,0,.7)', (x, y) => 5.6 * Math.hypot(x - .5, y - .46)); },
      fx(g, W, H, t, q, base, tone) { const cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .56; for (let j = 0; j < 8; j++) { const r = R * ((j + 1) / 8) * (1 + .02 * Math.sin(t * 2.4 + j)), a = t * .16 * (j % 2 ? 1 : -1) + j * .4; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(cx + Math.cos(a + i / 8 * TAU) * r, cy + Math.sin(a + i / 8 * TAU) * r); g.lineWidth = j % 3 ? 1.4 : 5; g.strokeStyle = j % 2 ? '#fff' : tone; g.globalAlpha = .85; g.stroke(); if (j % 3 === 0) for (let i = 0; i < 32; i++) { const b = -a * 1.7 + i / 32 * TAU; g.lineWidth = 2; path(g, [[cx + Math.cos(b) * r * .93, cy + Math.sin(b) * r * .93], [cx + Math.cos(b) * r * (.93 - (i % 4 ? .025 : .06)), cy + Math.sin(b) * r * (.93 - (i % 4 ? .025 : .06))]]); } } g.globalAlpha = 1; },
    },
  };

  const OF = { 无量空处: 'void', 伏魔御厨子: 'cut', 盖棺铁围山: 'lava', 朵颐光海: 'bloom', 荡蕴平线: 'tide', 自闭圆顿裹: 'palm', 时胞月宫殿: 'moon', 嵌合暗翳庭: 'ink', 诛伏赐死: 'court', 坐杀博徒: 'slot', 真赝相爱: 'blades', 胎藏遍野: 'roots', 三重疾苦: 'orb', '幽明异境·逆越': 'flip', 无名领域: 'street', 白峰: 'mist', 未完成的领域: 'womb', 幻兽琥珀: 'bolt' };

  let W = 0, H = 0, k = 1, g = null, me = null, foe = null, pos = .5, raf = 0, t0 = 0, shards = null;
  // GPT 画得更好的几个领域铺他那一张（map/），会动的那一层照旧盖在上面
  const PAINTED = { 伏魔御厨子: 'z76', 荡蕴平线: 'z73' };
  const laid = (b, im) => { const s = $('stage').style, v = n => parseFloat(s.getPropertyValue(n)) || 0, S = v('--board-size'); if (S) MapArt.draw(im, b, W, H, v('--board-left') - 1.5, v('--board-top') + 21.5, S + 3, (v('--board-tall') || S) + 3, globalThis.Handy?.on ? 44 : 62, 0); return !!S; };
  const make = (o, side) => {
    const named = OF[o.name] || OF[o.art], who = o.who || o.id || o.name, own = !named && ArtFx.scene(who), key = named || (own ? who : 'shell'), art = own || ART[named] || ART.shell, base = document.createElement('canvas'); base.width = Math.round(W * k); base.height = Math.round(H * k);
    const b = base.getContext('2d'); b.scale(k, k); let s = 7; for (const ch of o.name || key) s = (s * 31 + ch.codePointAt(0)) % 2147483646 + 1; art.bg(b, W, H, rng(s), o.tone); const im = PAINTED[o.name] && typeof MapArt === 'object' && MapArt.get(PAINTED[o.name], fresh), map = !!im && laid(b, im);
    const T = Float32Array.from({ length: 997 }, (r => () => r())(rng(s + 5))), q = i => T[((i % 997) + 997) % 997];
    // 那一幅还没下下来就先用壳顶着，到了马上换
    if (art === ART.shell) Parts.den(named, who)?.then(ok => { if (ok) fresh(); });
    return { ...o, who, id: o.name + '|' + o.art, side, paint(g, t) { g.drawImage(base, 0, 0, W, H); g.save(); art.fx(g, W, H, t, q, base, o.tone, map); g.restore(); }, born: -9 };
  };
  const fresh = () => { if (me) me = Object.assign(make(me, 'me'), { born: me.born }); if (foe) foe = Object.assign(make(foe, 'foe'), { born: foe.born }); };
  // 两个领域中间那条裂缝
  const seam = (x, t) => Array.from({ length: 15 }, (_, i) => [x + (i / 14 - .5) * -W * .34 + Math.sin(i * 12.9 + Math.floor(t * 14)) * 9 + (i % 2 ? 8 : -8), H * i / 14]);
  let drawn = 0;
  function frame(now) {
    // 等你挑招的时候不用画那么勤
    if (!shards && now - drawn < (now / 1000 - Math.max(me?.born ?? 0, foe?.born ?? 0) < 1.6 ? 30 : $('stage').classList.contains('pick') ? 78 : 40)) { raf = requestAnimationFrame(frame); return; }
    drawn = now; const t = now / 1000; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    if (shards) {
      const p = (t - shards.t) / .75; if (p >= 1) { shards = null; if (!me && !foe) return stop(); }
      else { if (me || foe) (me || foe).paint(g, t - t0); g.globalAlpha = 1 - p * p; for (const s of shards.list) { g.save(); g.translate(s.x + s.vx * p, s.y + s.vy * p + p * p * H * .55); g.rotate(s.w * p); g.translate(-s.x, -s.y); g.beginPath(); s.p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.save(); g.clip(); g.drawImage(shards.shot, 0, 0, W, H); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.stroke(); g.restore(); } g.globalAlpha = 1; raf = requestAnimationFrame(frame); return; }
    }
    const blast = s => {
      const p = calm.matches ? 1 : (t - s.born) / .62; if (p >= 1) return s.paint(g, t - t0);
      const x = s.side === 'me' ? W * .16 : W * .84, y = H * .42, r = ease(p) * Math.hypot(W, H), rim = f => { g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, z = r * f * (1 + .035 * Math.sin(i * 7.3 + p * 9)); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } };
      g.save(); rim(1); g.clip(); s.paint(g, t - t0); g.restore(); g.lineJoin = 'round'; rim(1.02); g.strokeStyle = '#000'; g.lineWidth = 30 * (1 - p) + 6; g.stroke(); g.strokeStyle = '#F6F2E6'; g.lineWidth = 9 * (1 - p) + 1; g.stroke();
    };
    if (me && foe) {
      // 都开着的话，后开的先盖满，接着被对面推回中间，就这么互相推
      const later = me.born > foe.born ? me : foe, grown = calm.matches || t - later.born > .62, back = calm.matches ? 1 : ease((t - later.born - .8) / .7), x = (later === me ? 1.3 : -.3) * W * (1 - back) + W * (.5 + .05 * Math.sin(t * 2.3) + .025 * Math.sin(t * 7.1)) * back; (later === me ? foe : me).paint(g, t - t0);
      if (!grown) blast(later);
      else { const L = seam(x, calm.matches ? 0 : t), left = [[-9, -9], ...L, [-9, H + 9]]; foe.paint(g, t - t0); g.save(); g.beginPath(); left.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.clip(); me.paint(g, t - t0); g.restore(); g.lineJoin = 'miter'; g.strokeStyle = '#000'; g.lineWidth = 11; path(g, L); g.strokeStyle = '#fff'; g.lineWidth = 4.5; path(g, L); }
    } else if (me || foe) blast(me || foe);
    if (!calm.matches && (me || foe)) raf = requestAnimationFrame(frame); else raf = 0;
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; g?.setTransform(k, 0, 0, k, 0, 0); g?.clearRect(0, 0, W, H); $('realm').hidden = true; }
  function run() { $('realm').hidden = false; if (!raf) raf = requestAnimationFrame(frame); }
  function smash() {
    const shot = document.createElement('canvas'), cv = $('realm'); shot.width = cv.width; shot.height = cv.height; shot.getContext('2d').drawImage(cv, 0, 0);
    const r = rng(77), n = 5, m = 4, P = Array.from({ length: (n + 1) * (m + 1) }, (_, i) => { const x = i % (n + 1), y = Math.floor(i / (n + 1)); return [(x + (x && x < n ? (r() - .5) * .8 : 0)) * W / n, (y + (y && y < m ? (r() - .5) * .8 : 0)) * H / m]; }), list = [];
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x, q = [P[i], P[i + 1], P[i + n + 2], P[i + n + 1]]; for (const p of r() < .5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) { const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3; list.push({ p, x: cx, y: cy, vx: (cx - W / 2) * .9, vy: (cy - H / 2) * .7, w: (r() - .5) * 2.4 }); } }
    shards = { shot, list, t: performance.now() / 1000 };
  }
  function size() {
    const cv = $('realm'), s = $('stage'), w = s.clientWidth, h = s.clientHeight; if (w === W && h === H || !w) return; W = w; H = h; k = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g = cv.getContext('2d');
    const a = me, b = foe; if (a) me = make(a, 'me'); if (b) foe = make(b, 'foe'); if ((a || b) && !raf) run();
  }
  return {
    ART, OF, size,
    // 各家术式的文件把自己的领域挂上来
    add(id, fn) { ART[id] = fn({ TAU, rng, frac, ease, wash, glow, poly, path, disc, dots, teeth }); },
    // 现在该有谁的领域开着，差了就补上或者打碎。quiet 是读存档进来的时候，不放动画
    set(a, b, quiet) {
      if (!W) size(); if (!W) return; const had = me || foe, off = quiet || calm.matches, key = o => o && o.name + '|' + o.art;
      const gone = me && key(a) !== me.id || foe && key(b) !== foe.id; if (gone && !off && raf) smash();
      if (!me && !foe) t0 = performance.now() / 1000;
      const n = performance.now() / 1000; me = a ? me?.id === key(a) ? me : Object.assign(make(a, 'me'), off ? 0 : { born: n }) : null; foe = b ? foe?.id === key(b) ? foe : Object.assign(make(b, 'foe'), off ? 0 : { born: n }) : null;
      if (me || foe || shards) run(); else if (had || off) stop();
    },
  };
})();
