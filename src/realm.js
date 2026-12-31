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

  const ART = {
    // 无穷无尽的信息往一个白点里灌
    void: {
      bg(g, W, H, r) {
        g.fillStyle = '#02030A'; g.fillRect(0, 0, W, H); const R = Math.hypot(W, H) * .6; glow(g, W / 2, H * .48, R, '#3A55FF', 'rgba(8,12,60,0)');
        for (let i = 0; i < 260; i++) { g.globalAlpha = .25 + r() * .75; disc(g, r() * W, r() * H, .4 + r() ** 3 * 1.5, '#fff'); } g.globalAlpha = 1;
        g.strokeStyle = 'rgba(190,205,255,.35)'; for (let i = 1; i < 6; i++) { g.lineWidth = 1 + (i % 2); g.beginPath(); g.ellipse(W / 2, H * .48, R * .17 * i, R * .055 * i, -.32, 0, TAU); g.stroke(); }
      },
      fx(g, W, H, t, q) {
        const cx = W / 2, cy = H * .48, R = Math.hypot(W, H) * .62; g.lineCap = 'round';
        for (let i = 0; i < 120; i++) { const p = frac(q(i) + t * (.16 + q(i + 200) * .2)), d = R * (1 - p) ** 1.5 + 10, a = q(i + 400) * TAU + p * 1.1, l = 5 + 34 * (1 - p); g.globalAlpha = Math.min(1, p * 5) * .85; g.strokeStyle = i % 5 ? '#fff' : '#8FA5FF'; g.lineWidth = .7 + 1.7 * (1 - p); g.beginPath(); g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); g.lineTo(cx + Math.cos(a - .05) * (d + l), cy + Math.sin(a - .05) * (d + l)); g.stroke(); }
        g.globalAlpha = 1; glow(g, cx, cy, 58 + Math.sin(t * 5) * 5, '#fff', 'rgba(255,255,255,0)');
      },
    },
    // 看不见的刀把天地切成一条一条
    cut: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#190002'], [.35, '#74060A'], [.62, '#F0331F'], [.625, '#4A0306'], [1, '#080001']); disc(g, W / 2, H * .62, Math.min(W, H) * .4, '#230003'); g.fillStyle = '#4A0306'; g.fillRect(0, H * .625, W, H); wash2(g, W, H);
        dots(g, W, H * .62, 'rgba(20,0,2,.55)', (x, y) => 3.6 * (1 - y)); g.fillStyle = 'rgba(255,90,60,.5)'; for (let i = 0; i < 34; i++) { const y = H * (.635 + r() ** 1.7 * .36), w = W * (.05 + r() * .3); g.fillRect(r() * W - w / 2, y, w, 1 + (y / H - .6) * 7); }
      },
      fx(g, W, H, t, q) {
        const D = Math.hypot(W, H);
        for (let i = 0; i < 9; i++) {
          const T = .7 + q(i) * .7, u = t / T + q(i + 20), n = Math.floor(u), p = u - n, a = (q(i * 31 + n * 7) - .5) * 2.4 + (i % 2 ? .5 : -.4), x = W * q(i * 17 + n * 13), y = H * q(i * 11 + n * 5), l = D * (.5 + q(i * 3 + n) * .5), s = Math.min(1, p / .13), w = p < .13 ? 2.6 : 2.6 * (1 - (p - .13) / .5);
          if (w <= 0) continue; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l + l * s, -w * 1.8, -l + 2 * l * s, 0); g.quadraticCurveTo(-l + l * s, w * 1.8, -l, 0); g.lineWidth = 5; g.strokeStyle = 'rgba(255,42,26,.55)'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore();
        }
      },
    },
    // 火山的肚子
    lava: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#140300'], [.45, '#8A1D00'], [.8, '#FF7A14'], [1, '#FFD46B']); dots(g, W, H, 'rgba(40,6,0,.5)', (x, y) => 4.2 * (1 - y * 1.25));
        teeth(g, W, H * .06, H * .42, 6, r, '#2A0700', 1); teeth(g, W, -H * .02, H * .34, 9, r, '#090100', 1); teeth(g, W, H * .96, H * .3, 5, r, '#3B0B00'); teeth(g, W, H * 1.04, H * .28, 8, r, '#090100');
        g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { let x = W * r(), y = H; const p = [[x, y]]; while (y > H * (.74 + r() * .1)) { x += (r() - .5) * 30; y -= 8 + r() * 12; p.push([x, y]); } g.strokeStyle = '#FF9A2E'; g.lineWidth = 3; path(g, p); g.strokeStyle = '#FFF0B0'; g.lineWidth = 1; path(g, p); }
      },
      fx(g, W, H, t, q) {
        g.globalAlpha = .25 + .12 * Math.sin(t * 3); glow(g, W / 2, H, H * .8, '#FFB43C', 'rgba(255,120,20,0)');
        for (let i = 0; i < 70; i++) { const p = frac(q(i) + t * (.14 + q(i + 90) * .22)), x = W * q(i + 180) + Math.sin(t * 2 + i) * 14 * p, s = (1 - p) * (1.2 + q(i + 270) * 2.8); g.globalAlpha = 1 - p; g.fillStyle = i % 3 ? '#FFB347' : '#FFF3C0'; g.fillRect(x, H * (1.02 - p * 1.05), s, s); } g.globalAlpha = 1;
      },
    },
    // 会吃力气的花海
    bloom: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#FFF6CF'], [.42, '#FFC2DC'], [1, '#A64BE0']); g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 7; i++) { const x = W * (i / 6 * 1.3 - .15); poly(g, [[W * .5 + (x - W * .5) * .2, -10], [x, H * .8], [x + W * .07, H * .8]]); }
        for (let j = 0; j < 7; j++) { const y = H * (.5 + j * .085), s = 3 + j * 2.3, n = Math.ceil(W / (s * 2.3)); for (let i = 0; i <= n; i++) flower(g, i * W / n + (r() - .5) * s * 1.8, y + (r() - .5) * s * 1.4, s * (.8 + r() * .5), r() * TAU, ['#fff', '#FF7DB4', '#FFE27A', '#E94F9B'][Math.floor(r() * 4)], j); }
      },
      fx(g, W, H, t, q) { for (let i = 0; i < 46; i++) { const p = frac(q(i) + t * (.07 + q(i + 60) * .1)), x = W * (q(i + 120) * 1.3 - .2 + p * .3), y = H * (1.05 - p * 1.1), s = 3 + q(i + 180) * 4; g.save(); g.translate(x, y); g.rotate(t * (1 + q(i) * 2) + i); g.scale(1, .5 + .4 * Math.sin(t * 3 + i)); g.globalAlpha = Math.min(1, (1 - p) * 3); g.fillStyle = i % 3 ? '#fff' : '#FF5FA6'; g.beginPath(); g.ellipse(0, 0, s, s * .55, 0, 0, TAU); g.fill(); g.restore(); } },
    },
    // 没有尽头的海滩
    tide: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#0B49C8'], [.44, '#8FEBFF'], [.45, '#0A6FB8'], [1, '#032A5C']); disc(g, W * .5, H * .3, Math.min(W, H) * .2, '#fff'); dots(g, W, H * .44, 'rgba(255,255,255,.55)', (x, y) => 3.4 * y * (1 - Math.abs(x - .5)));
        g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 26; i++) { const y = H * (.455 + r() ** 2 * .3), w = 6 + r() * 60 * (y / H); g.fillRect(W * .5 + (r() - .5) * W * (y / H - .2) * 2 - w / 2, y, w, 1.4); }
      },
      fx(g, W, H, t, q) {
        for (let i = 0; i < 6; i++) { const T = 1.6 + q(i) * 1.2, u = t / T + q(i + 9), n = Math.floor(u), p = u - n, x0 = W * q(i * 7 + n * 3), dir = i % 2 ? 1 : -1, x = x0 + dir * (p - .5) * W * .4, y = H * (.72 - Math.sin(p * Math.PI) * .42), a = Math.atan2(-Math.cos(p * Math.PI) * 1.3, dir); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#021226'; const s = 10 + q(i + 30) * 12; g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(0, -s * .62, -s, 0); g.lineTo(-s * 1.6, -s * .5); g.lineTo(-s * 1.6, s * .5); g.lineTo(-s, 0); g.quadraticCurveTo(0, s * .62, s, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .55, -s * .1, s * .1, 0, TAU); g.fill(); g.restore(); }
        for (let j = 0; j < 4; j++) { const y = H * (.66 + j * .1), w = 38 + j * 16, off = (t * (14 + j * 9) * (j % 2 ? 1 : -1)) % w; g.beginPath(); g.moveTo(-w, H + 9); for (let x = -w * 2 + off; x < W + w * 2; x += w) { g.lineTo(x, y); g.quadraticCurveTo(x + w * .2, y - w * .42, x + w * .62, y - w * .2); g.quadraticCurveTo(x + w * .45, y + 2, x + w, y); } g.lineTo(W + w, H + 9); g.closePath(); g.fillStyle = ['#0F8AD0', '#0A6BB0', '#074F8C', '#04366A'][j]; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6 + j * .5; g.stroke(); }
      },
    },
    // 一圈一圈合拢的手指
    palm: {
      bg(g, W, H) { wash(g, W, H, [0, '#0B0713'], [1, '#2A1B45']); glow(g, W / 2, H * .46, Math.max(W, H) * .5, '#6E4FB0', 'rgba(20,10,40,0)'); },
      fx(g, W, H, t) {
        const cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .58, C = ['#3A2C5E', '#5A4788', '#8872B8', '#C3B2E6'];
        for (let j = 0; j < 4; j++) { const n = 13 - j, r = R * (1.02 - j * .19) * (1 - .035 * Math.sin(t * 1.6 + j)), l = R * .36, w = R * .125 * (1 - j * .1), rot = t * .05 * (j % 2 ? 1 : -1) + j * .3; for (let i = 0; i < n; i++) { g.save(); g.translate(cx, cy); g.rotate(rot + i / n * TAU); g.translate(r - l, 0); g.beginPath(); g.roundRect(0, -w / 2, l + 60, w, w / 2); g.fillStyle = C[j]; g.fill(); g.lineWidth = 2; g.strokeStyle = '#08040F'; g.stroke(); g.beginPath(); g.moveTo(l * .34, -w * .36); g.quadraticCurveTo(l * .39, 0, l * .34, w * .36); g.moveTo(l * .66, -w * .36); g.quadraticCurveTo(l * .71, 0, l * .66, w * .36); g.stroke(); g.restore(); } }
      },
    },
    // 每秒二十四格的月亮
    moon: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#010B0B'], [1, '#0E4A47']); const R = Math.min(W, H) * .44, cx = W / 2, cy = H * .46; glow(g, cx, cy, R * 2, '#4FD0B4', 'rgba(10,60,60,0)'); disc(g, cx, cy, R, '#E9FFF3'); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.strokeStyle = '#6FB7A2'; g.lineWidth = 1.4; const s = R * .17; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const X = cx + (x + (y & 1) * .5) * s * 1.73, Y = cy + y * s * 1.5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + TAU / 12, k = s * (.86 + r() * .1); g.lineTo(X + Math.cos(a) * k, Y + Math.sin(a) * k); } g.closePath(); if (r() < .16) { g.fillStyle = '#A9E3CE'; g.fill(); } g.stroke(); } g.restore();
        for (const x of [0, W - 26]) { g.fillStyle = '#000'; g.fillRect(x, 0, 26, H); g.fillStyle = '#E9FFF3'; for (let y = 5; y < H; y += 20) g.fillRect(x + 8, y, 10, 11); }
      },
      fx(g, W, H, t, q, base) { const n = Math.floor(t * 12); for (let i = 0; i < 4; i++) { const y = H * q(n * 5 + i), h = 6 + q(n * 3 + i + 40) * 26, d = (q(n * 7 + i + 80) - .5) * 40; if (n % 3) g.drawImage(base, 0, y * base.height / H, base.width, h * base.height / H, d, y, W, h); } g.fillStyle = 'rgba(233,255,243,.10)'; if (n % 6 === 0) g.fillRect(0, 0, W, H); },
    },
    // 影子涨成了海
    ink: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#CFC6E8'], [.5, '#7B70A3'], [1, '#2B2445']); dots(g, W, H, 'rgba(20,12,40,.45)', (x, y) => 4.6 * y); g.fillStyle = '#05030A';
        for (let i = 0; i < 11; i++) { const x = W * (i + r() * .7) / 10.5, w = 6 + r() * 22, h = H * (.1 + r() ** 2 * .5); g.beginPath(); g.moveTo(x - w * 1.6, -2); g.quadraticCurveTo(x - w / 2, 2, x - w / 2, h - w / 2); g.arc(x, h - w / 2, w / 2, Math.PI, 0, true); g.quadraticCurveTo(x + w / 2, 2, x + w * 1.6, -2); g.fill(); }
      },
      fx(g, W, H, t, q) {
        g.fillStyle = '#05030A'; g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 10; x += 9) { let y = H * .7 + Math.sin(x * .02 + t * 1.3) * 7 + Math.sin(x * .051 - t * 1.9) * 4; for (let i = 0; i < 5; i++) { const c = W * (i + .5) / 5 + Math.sin(i * 9) * 20, a = Math.max(0, Math.sin(t * (.7 + q(i) * .5) + i * 2)); y -= a * H * (.16 + q(i + 8) * .16) * Math.exp(-(((x - c) / 26) ** 2)); } g.lineTo(x, y); } g.lineTo(W + 9, H + 5); g.fill();
        for (let i = 0; i < 9; i++) { const u = t * .4 + q(i + 20), n = Math.floor(u), p = u - n, x = W * q(i * 5 + n * 3), y = H * (.77 + q(i * 3 + n) * .22), s = p * W * .2; g.globalAlpha = 1 - p; g.strokeStyle = '#B9A8E8'; g.lineWidth = 1.8 * (1 - p) + .4; g.beginPath(); g.ellipse(x, y, s, s * .2, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      },
    },
    // 两排铡刀夹着一条路
    court: {
      bg(g, W, H) {
        wash(g, W, H, [0, '#0A0806'], [.55, '#3A2E16'], [1, '#0A0806']); g.fillStyle = '#000'; for (let i = 0; i < 17; i++) { const x = W * i / 16; g.fillRect(x - W * .012, 0, W * .024, H * .62); } g.strokeStyle = 'rgba(232,196,110,.5)'; g.lineWidth = 1; for (let i = 0; i < 17; i++) path(g, [[W * i / 16 + W * .012, 0], [W * i / 16 + W * .012, H * .62]]);
        poly(g, [[W * .44, H * .6], [W * .56, H * .6], [W * 1.05, H], [-W * .05, H]], '#1D170C'); g.fillStyle = '#E8C46E'; g.fillRect(0, H * .612, W, 2);
      },
      fx(g, W, H, t) {
        for (let j = 0; j < 5; j++) for (const s of [-1, 1]) { const z = 1 / (5.4 - j), h = H * 1.75 * z, w = W * .42 * z, x = W / 2 + s * W * (.1 + z * .56), y = H * (.58 + z * .52), drop = Math.max(0, Math.sin(t * 2.2 - j * .9 + (s > 0 ? .5 : 0))) ** 6; g.fillStyle = '#E9DFC2'; g.fillRect(x - w / 2, y - h, w * .13, h); g.fillRect(x + w * .37, y - h, w * .13, h); g.fillRect(x - w * .62, y - h, w * 1.24, w * .13); g.fillRect(x - w * .62, y - w * .13, w * 1.24, w * .15); const b = y - h + w * .2 + drop * h * .55; poly(g, [[x - w * .36, b], [x + w * .36, b], [x + w * .36, b + w * .34], [x - w * .36, b + w * .6]], '#8FA0B8'); g.strokeStyle = '#fff'; g.lineWidth = 1.4; path(g, [[x + w * .36, b + w * .34], [x - w * .36, b + w * .6]]); }
        const a = Math.sin(t * .8) * W * .1; g.globalAlpha = .2; poly(g, [[W / 2 - 8, -5], [W / 2 + 8, -5], [W / 2 + W * .17 + a, H], [W / 2 - W * .17 + a, H]], '#FFE9B0'); g.globalAlpha = 1;
      },
    },
    // 头顶的数字转个不停
    slot: {
      bg(g, W, H) { const cx = W / 2, cy = H * .46, R = Math.hypot(W, H); g.fillStyle = '#FF2F92'; g.fillRect(0, 0, W, H); for (let i = 0; i < 32; i += 2) poly(g, [[cx, cy], [cx + Math.cos(i * TAU / 32) * R, cy + Math.sin(i * TAU / 32) * R], [cx + Math.cos((i + 1) * TAU / 32) * R, cy + Math.sin((i + 1) * TAU / 32) * R]], '#6A1BFF'); dots(g, W, H, 'rgba(255,240,90,.75)', (x, y) => 5 * Math.max(0, Math.hypot(x - .5, y - .46) - .36)); },
      fx(g, W, H, t, q) {
        const w = Math.min(W * .25, H * .34), h = w * 1.36, y0 = H * .46 - h / 2; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * w * 1.1, u = t * (5.5 + i * 1.7) + i * 3; g.save(); g.beginPath(); g.roundRect(x - w / 2, y0, w, h, 6); g.fillStyle = '#FFFDF2'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#12051F'; g.stroke(); g.clip(); g.font = `900 ${w * .92}px Stamp,serif`; for (let k = -1; k < 3; k++) { const n = Math.floor(u) + k, y = y0 + h * (.5 + (frac(u) - k) * .9), d = Math.floor(q(n * 3 + i) * 7) + 1; g.fillStyle = d === 7 ? '#FF1F3D' : '#12051F'; g.fillText(d, x, y); } g.restore(); }
        const n = Math.round((W + H) / 15); for (let i = 0; i < n; i++) { const p = i / n * 2 * (W + H), on = (i + Math.floor(t * 9)) % 3 === 0; let x = p, y = 5; if (p > W) { x = W - 5; y = p - W; } if (p > W + H) { x = W - (p - W - H); y = H - 5; } if (p > 2 * W + H) { x = 5; y = H - (p - 2 * W - H); } disc(g, x, y, on ? 4.6 : 2.8, on ? '#FFF36B' : '#fff'); }
      },
    },
    // 插满刀的荒地
    blades: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#FFF8E2'], [.5, '#E9D3A0'], [.56, '#5B4A34'], [1, '#17120D']); dots(g, W, H * .54, 'rgba(150,110,50,.45)', (x, y) => 3.6 * (1 - y)); g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#fff' : '#D8261C'; g.beginPath(); g.moveTo(-10, H * (.08 + i * .05)); g.bezierCurveTo(W * .3, H * (.5 - i * .05), W * .7, -H * (.1 - i * .06), W + 10, H * (.3 - i * .03)); g.stroke(); }
        for (let j = 0; j < 7; j++) { const n = 15 - j, s = H * (.09 + j * .052); for (let i = 0; i < n; i++) sword(g, W * (i + .2 + r() * .6) / n, H * (.56 + j * .075), s * (.8 + r() * .4), (r() - .5) * .5, ['#A58F62', '#8A7550', '#6C5A3E', '#4C3F2C', '#32291D', '#1C1711', '#0B0906'][j]); }
      },
      fx(g, W, H, t, q) { for (let i = 0; i < 12; i++) { const u = t * .9 + q(i), n = Math.floor(u), p = u - n, x = W * q(i * 7 + n * 5), y = H * (.3 + q(i * 5 + n * 3) * .5), s = Math.sin(p * Math.PI) * (6 + q(i) * 9); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); } },
    },
    // 从地底长到天上的根，压得人直不起腰
    roots: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#12061F'], [.5, '#6B2470'], [.8, '#F2805A'], [1, '#2A0B26']); g.strokeStyle = 'rgba(255,214,140,.55)'; for (let i = 1; i < 8; i++) { g.lineWidth = i % 3 ? 1 : 2.6; g.beginPath(); g.arc(W / 2, H * .46, H * .085 * i, 0, TAU); g.stroke(); }
        const grow = (x, y, a, l, w, d) => { if (d > 7 || w < .6) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = '#0B0312'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + (r() - .5) * l * .5, (y + Y) / 2, X, Y); g.stroke(); const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) grow(X, Y, a + (i - (n - 1) / 2) * (.55 + r() * .3) + (r() - .5) * .3, l * (.7 + r() * .16), w * .66, d + 1); };
        grow(W / 2, H * 1.02, -Math.PI / 2, H * .25, H * .1, 0); grow(-W * .02, H * 1.02, -1.15, H * .19, H * .055, 1); grow(W * 1.02, H * 1.02, -2, H * .19, H * .055, 1);
      },
      fx(g, W, H, t, q) { for (let i = 0; i < 54; i++) { const p = frac(q(i) + t * (.5 + q(i + 70) * .7)), y = p * p * H * 1.3 - H * .2, l = 14 + p * 60; g.globalAlpha = .2 + p * .5; g.fillStyle = i % 4 ? '#FFD9A0' : '#fff'; g.fillRect(W * q(i + 140), y, 1.4, l); } g.globalAlpha = 1; },
    },
    // 一颗挑不出毛病的球
    orb: {
      bg(g, W, H, r) { wash(g, W, H, [0, '#05070C'], [.6, '#4B586E'], [.62, '#0B0E15'], [1, '#28303E']); dots(g, W, H * .6, 'rgba(210,225,255,.3)', (x, y) => 3.4 * y); g.fillStyle = '#020306'; const cx = W / 2, cy = H * .45; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (r() - .5) * .12, l = Math.min(W, H) * (.42 + r() * .5), w = .02 + r() * .03; poly(g, [[cx + Math.cos(a - w * 2) * 20, cy + Math.sin(a - w * 2) * 20], [cx + Math.cos(a) * l, cy + Math.sin(a) * l], [cx + Math.cos(a + w * 2) * 20, cy + Math.sin(a + w * 2) * 20]]); } },
      fx(g, W, H, t) { const x = W / 2 + Math.sin(t * .7) * W * .03, y = H * .45, r = Math.min(W, H) * (.27 + .012 * Math.sin(t * 2.4)), l = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); l.addColorStop(0, '#fff'); l.addColorStop(.22, '#C9D6EA'); l.addColorStop(.62, '#4A5A76'); l.addColorStop(.9, '#0C111C'); l.addColorStop(1, '#93A7C8'); disc(g, x, y, r, l); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = 'rgba(5,8,14,.75)'; g.beginPath(); g.ellipse(x, y + r * .34, r * 1.05, r * .09, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = r * .05; g.beginPath(); g.arc(x, y, r * .82, 2.2 + Math.sin(t) * .3, 3.6 + Math.sin(t) * .3); g.stroke(); g.restore(); },
    },
    // 天和地换了位置
    flip: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#C98A1E'], [.36, '#FFE9A8'], [.5, '#fff'], [.64, '#8CB4FF'], [1, '#0B1E7A']); const s = r; teeth(g, W, H * .12, H * .27, 7, s, 'rgba(90,48,0,.55)', 1); teeth(g, W, H * .02, H * .27, 9, s, '#1E0F00', 1); teeth(g, W, H * .9, H * .25, 7, s, 'rgba(6,16,80,.55)'); teeth(g, W, H, H * .24, 9, s, '#02061F'); dots(g, W, H * .5, 'rgba(120,70,0,.4)', (x, y) => 3.4 * (.8 - y)); },
      fx(g, W, H, t, q) { for (let i = 0; i < 8; i++) { const p = frac(t * .3 + q(i)), x = W * q(i + 10 + Math.floor(t * .3 + q(i)) * 3), w = 2 + Math.sin(p * Math.PI) * 26; g.globalAlpha = Math.sin(p * Math.PI) * .75; g.fillStyle = '#fff'; g.fillRect(x - w / 2, 0, w, H); } g.globalAlpha = 1; for (let i = 0; i < 50; i++) { const p = frac(q(i + 40) + t * .12), up = i % 2; disc(g, W * q(i + 120), up ? H * (.5 - p * .5) : H * (.5 + p * .5), 1 + q(i + 200) * 2, up ? '#6B3A00' : '#fff'); } g.globalAlpha = .9; g.fillStyle = '#fff'; const h = 3 + Math.sin(t * 6) * 1.5; g.fillRect(0, H * .5 - h / 2, W, h); g.globalAlpha = 1; },
    },
    // 下着雪的旧街
    street: {
      bg(g, W, H, r) {
        wash(g, W, H, [0, '#16224F'], [.34, '#6A5C9C'], [.52, '#FFB27A'], [.53, '#39406B'], [1, '#C9D2EC']); const vx = W / 2, vy = H * .52, at = (x, y, z) => [vx + (x - vx) * z, vy + (y - vy) * z];
        poly(g, [at(W * .3, H * 1.3, .06), at(W * .7, H * 1.3, .06), [W * 1.05, H * 1.05], [-W * .05, H * 1.05]], '#E9EEFB'); g.strokeStyle = '#8A97C4'; g.lineWidth = 2; for (const x of [-.02, .2, .8, 1.02]) path(g, [[vx, vy], [W * x, H * 1.06]]);
        for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const z0 = 1.35 ** (j - 5), z1 = z0 * 1.24, x = z => vx + s * W * .56 * z, top = .52 + r() * .22, a = [x(z0), vy + H * .2 * z0], b = [x(z1), vy + H * .2 * z1], c = [x(z1), vy - H * top * z1], d = [x(z0), vy - H * top * z0]; poly(g, [a, b, c, d], ['#3A3560', '#332E57', '#2B274C', '#232041', '#1A1834', '#100F25'][j]); poly(g, [d, c, [c[0] + s * W * .1 * z1, c[1] - H * .1 * z1], [d[0] + s * W * .1 * z0, d[1] - H * .1 * z0]], '#E9EEFB'); if (r() < .75) { const m = z0 * 1.07, n = z0 * 1.17; poly(g, [[x(m), vy - H * .06 * m], [x(n), vy - H * .06 * n], [x(n), vy - H * .24 * n], [x(m), vy - H * .24 * m]], '#FFD98A'); } }
        g.strokeStyle = '#0A0A1C'; for (let j = 0; j < 5; j++) { const z = 1.5 ** (j - 4), x = vx - W * .4 * z, b = vy + H * .24 * z, c = vy - H * .74 * z; g.lineWidth = Math.max(1, 6 * z); path(g, [[x, b], [x, c]]); g.lineWidth = Math.max(.8, 3.4 * z); path(g, [[x - W * .07 * z, c + 8 * z], [x + W * .07 * z, c + 8 * z]]); } g.lineWidth = 1; for (const o of [-.07, 0, .07]) path(g, [[vx, vy], [vx - W * (.4 - o) * 1.6, vy - H * .74 * 1.6]]);
      },
      fx(g, W, H, t, q) { g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const p = frac(q(i) + t * (.08 + q(i + 100) * .12)), s = .8 + q(i + 200) * 2.4; disc(g, W * frac(q(i + 300) + Math.sin(t * .6 + i) * .02 - p * .08), H * p, s); } },
    },
    // 散不开的黑雾
    mist: {
      bg(g, W, H) { wash(g, W, H, [0, '#000'], [.6, '#1B2135'], [1, '#000']); glow(g, W / 2, H * .4, Math.max(W, H) * .5, '#46506F', 'rgba(20,24,40,0)'); },
      fx(g, W, H, t, q) { for (let j = 0; j < 6; j++) { const y = H * (.12 + j * .15); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 14) g.lineTo(x, y + Math.sin(x * .013 + t * (.4 + j * .13) + j * 2) * H * .06 + Math.sin(x * .031 - t * .7 + j) * H * .025); g.lineTo(W + 20, H + 10); g.fillStyle = j % 2 ? 'rgba(2,3,8,.5)' : 'rgba(92,104,140,.22)'; g.fill(); } for (let i = 0; i < 22; i++) { const a = Math.max(0, Math.sin(t * (.6 + q(i) * .8) + i * 1.7)); g.globalAlpha = a; const x = W * q(i + 30), y = H * q(i + 60), s = 1.6 + q(i + 90) * 2; disc(g, x, y, s, '#FF3B30'); disc(g, x + s * 4.4, y, s, '#FF3B30'); } g.globalAlpha = 1; },
    },
    // 还没长好的肚子
    womb: {
      bg(g, W, H) { wash(g, W, H, [0, '#2B0510'], [1, '#0D0206']); },
      fx(g, W, H, t) { const R = Math.hypot(W, H) * .62; for (let j = 0; j < 11; j++) { const r = R * (1 - j / 11) * (1 + .03 * Math.sin(t * 3 - j * .5)); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = 1 + .06 * Math.sin(a * 5 + j * 1.3 + t * .6) + .035 * Math.sin(a * 11 - t + j); g.lineTo(W / 2 + Math.cos(a) * r * k, H * .46 + Math.sin(a) * r * k * .8); } g.fillStyle = j % 2 ? '#8E1535' : '#4A0A1D'; g.fill(); g.strokeStyle = '#FF6F8A'; g.lineWidth = .8; g.stroke(); } },
    },
    // 雷把天撕开
    bolt: {
      bg(g, W, H, r) { wash(g, W, H, [0, '#03051A'], [.6, '#1C2C9C'], [1, '#050720']); dots(g, W, H, 'rgba(120,220,255,.35)', (x, y) => 4 * Math.max(0, .75 - Math.abs(y - .6) * 1.6)); teeth(g, W, H * 1.02, H * .16, 11, r, '#01020B'); },
      fx(g, W, H, t, q) {
        const cx = W / 2, cy = H * .46; for (let i = 0; i < 7; i++) { const p = frac(t * .45 + i / 7), r = p * Math.max(W, H) * .8; g.globalAlpha = 1 - p; g.strokeStyle = i % 2 ? '#FFC83D' : '#5CEBFF'; g.lineWidth = 1 + 3 * (1 - p); g.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, z = r + Math.sin(k * 3) * 5 * (1 - p); g.lineTo(cx + Math.cos(a) * z, cy + Math.sin(a) * z); } g.stroke(); } g.globalAlpha = 1;
        const n = Math.floor(t * 11); g.lineJoin = 'bevel'; for (let b = 0; b < 4; b++) { const s = n * 13 + b * 101; if (q(s) < .35) continue; let x = W * (.1 + q(s + 1) * .8), y = -5; const p = [[x, y]]; let i = 0; while (y < H * 1.02 && i < 24) { x += (q(s + 2 + i) - .5) * W * .16; y += H * (.05 + q(s + 40 + i) * .07); p.push([x, y]); if (i === 4) { const f = [[x, y]]; let X = x, Y = y; for (let k = 0; k < 5; k++) { X += (q(s + 60 + k) - .35) * W * .14; Y += H * .06; f.push([X, Y]); } g.strokeStyle = '#8FF2FF'; g.lineWidth = 1.6; path(g, f); } i++; } g.strokeStyle = 'rgba(92,235,255,.55)'; g.lineWidth = 7; path(g, p); g.strokeStyle = '#fff'; g.lineWidth = 2.4; path(g, p); }
      },
    },
    // 没有名字的领域：一层一层合上的壳
    shell: {
      bg(g, W, H, r, tone) { g.fillStyle = '#04050A'; g.fillRect(0, 0, W, H); glow(g, W / 2, H * .46, Math.hypot(W, H) * .55, tone, 'rgba(0,0,0,0)'); dots(g, W, H, 'rgba(0,0,0,.7)', (x, y) => 5.6 * Math.hypot(x - .5, y - .46)); },
      fx(g, W, H, t, q, base, tone) { const cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .56; for (let j = 0; j < 8; j++) { const r = R * ((j + 1) / 8) * (1 + .02 * Math.sin(t * 2.4 + j)), a = t * .16 * (j % 2 ? 1 : -1) + j * .4; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(cx + Math.cos(a + i / 8 * TAU) * r, cy + Math.sin(a + i / 8 * TAU) * r); g.lineWidth = j % 3 ? 1.4 : 5; g.strokeStyle = j % 2 ? '#fff' : tone; g.globalAlpha = .85; g.stroke(); if (j % 3 === 0) for (let i = 0; i < 32; i++) { const b = -a * 1.7 + i / 32 * TAU; g.lineWidth = 2; path(g, [[cx + Math.cos(b) * r * .93, cy + Math.sin(b) * r * .93], [cx + Math.cos(b) * r * (.93 - (i % 4 ? .025 : .06)), cy + Math.sin(b) * r * (.93 - (i % 4 ? .025 : .06))]]); } } g.globalAlpha = 1; },
    },
  };
  // 血水的下半截单独压暗，太阳才不会透过来
  function wash2(g, W, H) { const l = g.createLinearGradient(0, H * .625, 0, H); l.addColorStop(0, '#8E0F10'); l.addColorStop(1, '#0A0001'); g.fillStyle = l; g.fillRect(0, H * .625, W, H); }
  function flower(g, x, y, s, a, c, j) { g.save(); g.translate(x, y); g.strokeStyle = '#3B7A3A'; g.lineWidth = Math.max(1, s * .16); path(g, [[0, 0], [s * .2, s * 1.9]]); g.rotate(a); g.fillStyle = c; g.strokeStyle = 'rgba(90,20,70,.55)'; g.lineWidth = j > 3 ? 1.2 : .6; for (let i = 0; i < 5; i++) { g.rotate(TAU / 5); g.beginPath(); g.ellipse(s * .62, 0, s * .56, s * .36, 0, 0, TAU); g.fill(); g.stroke(); } disc(g, 0, 0, s * .26, '#FFB800'); g.restore(); }
  function sword(g, x, y, s, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-s * .028, 0); g.quadraticCurveTo(-s * .07, -s * .35, -s * .028, -s * .68); g.lineTo(s * .028, -s * .68); g.quadraticCurveTo(-s * .012, -s * .35, s * .028, 0); g.fill(); g.fillRect(-s * .1, -s * .71, s * .2, s * .035); g.fillRect(-s * .03, -s, s * .06, s * .3); g.restore(); }

  const OF = { 无量空处: 'void', 伏魔御厨子: 'cut', 盖棺铁围山: 'lava', 朵颐光海: 'bloom', 荡蕴平线: 'tide', 自闭圆顿裹: 'palm', 时胞月宫殿: 'moon', 嵌合暗翳庭: 'ink', 诛伏赐死: 'court', 坐杀博徒: 'slot', 真赝相爱: 'blades', 胎藏遍野: 'roots', 三重疾苦: 'orb', '幽明异境·逆越': 'flip', 无名领域: 'street', 白峰: 'mist', 未完成的领域: 'womb', 幻兽琥珀: 'bolt' };

  let W = 0, H = 0, k = 1, g = null, me = null, foe = null, pos = .5, raf = 0, t0 = 0, shards = null;
  const make = (o, side) => {
    const named = OF[o.name] || OF[o.art], own = !named && typeof ArtFx === 'object' && ArtFx.scene(o.id || o.name), key = named || o.id || 'shell', art = own || ART[named] || ART.shell, base = document.createElement('canvas'); base.width = Math.round(W * k); base.height = Math.round(H * k);
    const b = base.getContext('2d'); b.scale(k, k); let s = 7; for (const ch of o.name || key) s = (s * 31 + ch.codePointAt(0)) % 2147483646 + 1; art.bg(b, W, H, rng(s), o.tone);
    const T = Float32Array.from({ length: 997 }, (r => () => r())(rng(s + 5))), q = i => T[((i % 997) + 997) % 997];
    return { ...o, id: o.name + '|' + o.art, side, paint(g, t) { g.drawImage(base, 0, 0, W, H); g.save(); art.fx(g, W, H, t, q, base, o.tone); g.restore(); }, born: -9 };
  };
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
