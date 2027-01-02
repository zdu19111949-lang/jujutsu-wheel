// 火烧比叡山：GPT 画的山寺夜火。原来一帧要现画六百多片火苗，手机上会卡；这里把火苗、山、佛塔、烟先各画成一张小图，放的时候只贴图
ArtFx.add('hiei', K => {
  const { TAU, sin, cos, min, max, floor, PI, def, big } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  const INK = '#140f19', LAP = TAU / .45, rnd = i => { const a = sin(i * 43.13 + 2) * 9812; return a - floor(a); }, cl = x => max(0, min(1, x)), S = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const crest = (x, i) => 268 + i * 52 + sin(x * .009 + i * 3) * 40 + cos(x * .021 + i) * 14 + sin(x * .067) * 4, SITES = [[116, 390, .63, 1], [267, 369, .85, 1], [426, 400, .72, 1], [615, 386, .89, 4], [829, 410, 1.1, 1]];
  // 画一次就留着。一帧最多画一张新的，头几帧画面还是淡的，正好把它们一张一张备齐
  const BOX = {}; let busy = 0, done = 0;
  const keep = (k, w, h, fn) => { if (!BOX[k]) { if (done && !busy) return null; done = 1; busy++; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); BOX[k] = c; busy--; } return BOX[k]; };
  const put = (g, im, ...r) => { if (im) g.drawImage(im, ...r); };
  const rect = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); }, inkD = (q, c, d) => { q.fillStyle = c; q.fill(new Path2D(d)); }, dot = (q, x, y, r, c) => { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fillStyle = c; q.fill(); }, ramp = (q, a, b, ...C) => { const l = q.createLinearGradient(0, a, 0, b); C.forEach((c, i) => l.addColorStop(i / (C.length - 1), c)); return l; };
  const halo = c => keep('halo' + c, 128, 128, q => { const l = q.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, c); l.addColorStop(1, '#ff480000'); rect(q, 0, 0, 128, 128, l); });
  // 火苗摇一个来回切成几格，n 是格数，大的那一套给铺满全屏的火用
  const tongues = (k, n, w, h) => keep(k, n * w, h, q => { for (let i = 0; i < n; i++) { const f = i / n * LAP, lean = sin(f * .45) * .48 + .26, tw = sin(f) * .36; for (let j = 0; j < 3; j++) { q.save(); q.beginPath(); q.rect(i * w, 0, w, h); q.clip(); q.translate((i + .5) * w, h / 1.16 * 1.03); q.scale(w / 2.7 * (1 - j * .22), h / 1.16 * (1 - j * .29)); inkD(q, ['#d62913', '#ff7611', '#ffe674'][j], `M-1 .1C-1.4-.17-.36-.32-.68-.61Q-.15-.37-.29-.26C${-.5 + tw} -.64 ${lean - .35} -.67 ${lean} -1C${lean - .06} -.7 ${.8 + tw} -.6 .47-.31Q.9-.41 1-.58Q.86-.38 1.03-.2Q1.18 .04 .6 .1Z`); q.restore(); } } });
  const pineArt = c => keep('pine' + c, 60, 96, q => { q.translate(30, 94); rect(q, -2, -72, 4, 74, c); for (let j = 0; j < 6; j++) { const w = 7 + 3 * j, h = -90 + 11 * j; inkD(q, c, `M0 ${h}l${w} 24-${w * .65}-4-${w * .25} 6-${w * 1.1}-2Z`); } }), pine = (q, x, y, s, c) => q.drawImage(pineArt(c), x - 30 * s, y - 94 * s, 60 * s, 96 * s);
  const hill = (i, c) => keep('hill' + i, 960, 560, q => { q.scale(.8, .8); q.translate(100, 0); q.beginPath(); q.moveTo(-100, 680); for (let x = -100; x <= 1100; x += 6) q.lineTo(x, crest(x, i) + rnd(x) * 6); q.lineTo(1100, 680); q.fillStyle = c; q.fill(); for (let j = 0; j < 112; j++) { const x = j * 11 - 120; pine(q, x, crest(x, i) + 12, .12 + rnd(j + 6 * i) * (.24 + i * .07), c); } if (i === 3) for (let j = 0; j < 9; j++) { pine(q, 8 + j * 19, 498, 3.4 - j * .26, c); pine(q, 962 - j * 17, 515, 3 - j * .22, c); } });
  const roof = (q, y, w) => { q.save(); q.translate(0, y); q.scale(w / 100, w / 100); inkD(q, INK, 'M-105-11Q-80 3-26-32L-23-37H23L26-32Q80 3 105-11L96 1Q65 13 0 9Q-65 13-96 1Z'); inkD(q, '#68322e', 'M-104-10Q-76 0-24-33H24Q76 0 104-10Q79 4 22-29H-22Q-79 4-104-10'); inkD(q, '#bd5030', 'M-102-6Q0 10 102-6Q0 15-102-6'); for (let j = -8; j <= 8; j++) { const a = (j < 0 ? -j : j) * .5; rect(q, j * 10, 6 - a, 4, 7, INK); rect(q, j * 10, 7 - a, 1, 5, '#98422d'); } q.restore(); };
  // 一层的殿和四层的塔，黑着的一张，里头烧亮了的一张
  const temple = (n, lit) => keep('temple' + n + lit, 360, n > 1 ? 480 : 210, q => { q.scale(1.5, 1.5); q.translate(120, n > 1 ? 312 : 132); rect(q, -89, -8, 178, 11, INK); rect(q, -79, -16, 158, 9, INK); for (let k = 0; k < n; k++) { const w = 69 - k * 6, h = -k * 50 - 14; rect(q, -w, h - 51, w * 2, 53, INK); rect(q, 4 - w, h - 40, w * 2 - 8, 33, ramp(q, h - 40, h - 7, '#451420', lit ? '#ffb026' : '#ad4424')); for (let j = -5; j <= 5; j++) rect(q, j * w / 5 - 3, h - 41, 6, 38, INK); for (let j = 1; j < 4; j++) rect(q, -w, h - 40 + j * 8, w * 2, 2, INK); rect(q, -w - 11, h - 9, 2 * w + 22, 5, INK); for (let j = -4; j <= 4; j++) rect(q, j * w / 4, h - 15, 3, 12, INK); roof(q, h - 49, w * 1.52); } if (n > 1) { const top = -n * 50 - 28; rect(q, -2, top - 60, 4, 63, INK); for (let i = 0; i < 8; i++) rect(q, i - 10, top - 10 - i * 5, 20 - 2 * i, 3, INK); dot(q, 0, top - 54, 4, INK); } });
  const fume = k => keep('puff' + k, 128, 132, q => { dot(q, 64, 70, 61, '#a93321'); dot(q, 64, 64, 58, k ? '#37212a' : '#281c26'); dot(q, 34, 54, 35, '#30202a'); });
  // 远处的天、太阳、云和两层山是一整张
  const dusk = () => keep('dusk', 960, 560, q => { q.scale(.8, .8); q.translate(100, 0); rect(q, -100, 0, 1200, 700, ramp(q, 0, 420, '#161326', '#8a2934', '#ff8b41')); q.drawImage(halo('#ff6611bc'), 46, -117, 620, 620); dot(q, 356, 193, 104, '#ffbe66'); q.globalAlpha = .5; for (let j = 0; j < 33; j++) { const w = 35 + 220 * rnd(j + 4); q.save(); q.translate(rnd(j) * 1300 - 220, 8 + rnd(j + 77) * 222); inkD(q, '#40182a', `M0 0l${w * .38}-4q12-14 37-5L${w}-4Z`); q.restore(); } q.globalAlpha = 1; q.drawImage(hill(0, '#823139'), -100, 0, 1200, 700); q.drawImage(hill(1, '#50202b'), -100, 0, 1200, 700); delete BOX.hill0; delete BOX.hill1; });
  const cracks = () => keep('cracks', 480, 480, q => { q.translate(240, 240); for (let i = 0; i < 21; i++) { const r = 90 + rnd(i) * 148; q.rotate(2.4); inkD(q, '#0c0910', `M25 0L84-10L101-6L${r}-20L100 0L83-5Z`); } });
  let t = 0, x0 = 0, x1 = 960, small, tall;
  function flame(g, x, y, w, h, i, big) {
    if (h < 2 || x < x0 - w * 1.6 || x > x1 + w * 1.6 || !(big ? tall : small)) return; const f = t * (10 + 5 * rnd(i)) + i * 2.31, a = big ? tall : small, n = big ? 12 : 30, cw = a.width / n, k = floor((f / LAP - floor(f / LAP)) * n), sw = w * (.74 + rnd(i + 2) * .56), sh = h * (.93 + .15 * sin(f));
    g.drawImage(a, k * cw, 0, cw, a.height, x - sw * 1.35, y - sh * 1.03, sw * 2.7, sh * 1.16);
  }
  const glow = (g, x, y, r, c) => put(g, halo(c), x - r, y - r, r * 2, r * 2), group = (g, x, y, z, a, fn) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha *= min(1, a); fn(); g.restore(); }, zoomAt = (g, z, fn) => group(g, 480, 270, z, 1, () => { g.translate(-480, -270); fn(); });
  function scene(g) {
    const push = S(0, 3.1, t), al = g.globalAlpha; zoomAt(g, 1 + push * .05, () => put(g, dusk(), -100, 0, 1200, 700));
    zoomAt(g, 1 + push * .12 + S(2.65, 3.32, t) * .17, () => {
      for (const [x, y] of SITES) { const v = S(.83 + x * .0017, 1.66 + x * .0017, t); if (v) for (let k = 11; k >= 0; k--) { const p = (k / 12 + t * .36 + rnd(x)) % 1, u = p * v, r = (17 + u * 58) * v, X = x + u * 128 + sin(x + k * 3 + u * 6) * 31; if (X < x0 - r || X > x1 + r) continue; g.globalAlpha = al * (1 - p * p) * .96 * S(0, .12, p); put(g, fume(k % 2), X - r * 1.1, y - 60 - u * 315 - r * 1.1, r * 2.2, r * 2.27); } } g.globalAlpha = al;
      for (let j = 0; j < 54; j++) { const x = j * 21 - 60; flame(g, x, 397, 25, S(.51 + x * .0016, .99 + x * .0016, t) * (80 + 92 * rnd(j)), j); }
      put(g, hill(2, '#261522'), -100, 0, 1200, 700);
      for (const [x, y, s, n] of SITES) {
        if (x < x0 - 130 || x > x1 + 130) continue; const v = S(.88 + x * .0018, 1.39 + x * .0018, t); if (v) { g.globalAlpha = al * min(1, v * 3); glow(g, x, y - 60, 172, '#ff7700c0'); g.globalAlpha = al; }
        const c = temple(n, v > 0 ? 1 : 0) || temple(n, 0); put(g, c, x - 120 * s, y - (n > 1 ? 312 : 132) * s, 240 * s, (n > 1 ? 320 : 140) * s);
        for (let j = -4; j <= 4; j++) flame(g, x + j * 17 * s, y - 10, 20 * s, v * (47 + rnd(x + j) * 100) * s, x + j); if (n > 1) for (let j = 0; j < 14; j++) flame(g, x + sin(j * 4) * 52, y - 53 - floor(j / 4) * 45, 14, S(2.2 + j * .042, 2.57 + j * .042, t) * (40 + rnd(j) * 60), j);
      }
      // 火线顺着山脊往右爬
      const tip = -40 + 1120 * cl((t - .32) / 1.46), a = max(-40, x0 - 20), b = min(tip, x1 + 20); if (b > a) { g.beginPath(); for (let x = a; x <= b; x += 9) g.lineTo(x, crest(x, 2) + 8); g.strokeStyle = '#ffc14e'; g.lineWidth = 4; g.stroke(); } glow(g, tip, crest(tip, 2), 75, '#ffeb73');
      for (let j = 0; j < 63; j++) { const x = j * 17 - 30; flame(g, x, crest(x, 2) + 42 + 12 * sin(j * 32), 21, S(0, 250, tip - x) * (24 + 96 * rnd(j)), j); }
      put(g, hill(3, INK), -100, 0, 1200, 700); for (let j = 0; j < 45; j++) flame(g, j * 24 - 33, 522, 36, S(1.88 + j * .014, 3.38, t) * (130 + 150 * rnd(j)), j);
    });
  }
  // g 上一格就是一个单位，画布当成 960×540。x0 到 x1 是看得见的那一段，b 是挨打的人
  function paint(g, p, b) {
    t = p * 5.25; done = 0; const hit = S(3.05, 3.24, t), a = S(0, .37, t) * (1 - S(3.19, 3.46, t));
    group(g, sin(t * 91) * hit * 9, cos(t * 68) * hit * 7, 1, a, () => scene(g)); small = tongues('small', 30, 90, 120);
    // 后面才用得上的，趁火还没烧起来先备好
    if (!done && p > .05) for (const f of [() => temple(1, 1), () => temple(4, 1), () => fume(0), () => fume(1), () => tongues('tall', 12, 150, 420), cracks, () => halo('#ff5900b0'), () => halo('#ffbd3699')]) { f(); if (done) break; } tall = BOX.tall;
    if (t > 3.15) group(g, b[0], b[1], cl(b[2]) * .8 + .2, 1 - S(4.14, 5.18, t), () => { const k = x0, q = x1; x0 = -1e4; x1 = 1e4; glow(g, 0, 0, 370, '#ff5900b0'); put(g, cracks(), -240, -240); for (let j = 0; j < 18; j++) flame(g, (j - 9) * 18, 60 + sin(j) * 18, 17, (35 + rnd(j) * 86) * (1 - S(3.68, 4.72, t)), j); x0 = k; x1 = q; });
    if (t > 2.61 && t < 3.82) { const w = S(2.61, 3.32, t), y = 630 - 850 * S(3.2, 3.84, t); for (let j = 0; j < 30; j++) flame(g, j * 37 - 45, y, 55, w * (435 + 335 * rnd(j)) * (1 - .37 * sin(j * .18)), j, 1); glow(g, 500, y - 170, 720, '#ffbd3699'); }
    const f = S(3.12, 3.25, t) * (1 - S(3.31, 3.64, t)); if (f > 0) { g.globalAlpha = f; rect(g, x0 - 20, -20, x1 - x0 + 40, 580, '#fff6cf'); g.globalAlpha = 1; }
    // 火星按颜色分三堆，一堆一笔画完
    g.globalAlpha = S(.5, 2, t) * (1 - S(4.2, 5.2, t)); if (g.globalAlpha > 0) for (const c of t > 3.95 ? [0] : [1, 2]) { g.beginPath(); for (let i = 0; i < 184; i++) { if (c && (i % 4 ? 1 : 2) !== c) continue; const u = (rnd(i) + t * (.27 + .35 * rnd(i + 19))) % 1, x = rnd(i + 32) * 1150 - 170 + u * 180 + 20 * sin(t * 4 + i); if (x < x0 || x > x1) continue; const y = 580 - 640 * u, z = (1 + 3 * rnd(6 * i)) * sin(PI * u), k = .42 + sin(i + t * 5) * .45, C = cos(k) * z * .6, N = sin(k) * z, h = 1 + hit; g.moveTo(x - C + N * h, y - N * .6 - C * 1.6 * h); g.lineTo(x + C + N * h, y + N * .6 - C * 1.6 * h); g.lineTo(x + C - N * h, y + N * .6 + C * 1.6 * h); g.lineTo(x - C - N * h, y - N * .6 + C * 1.6 * h); g.closePath(); } g.fillStyle = ['#cdb7a2', '#ffab28', '#fff8ba'][c]; g.fill(); } g.globalAlpha = 1;
  }
  // 照横屏的比例铺，竖屏裁掉两边，太阳才是圆的。一招最长 3.2 秒
  def('hieiburn', 3200, 3.25 / 5.25, (a, b, p) => { const k = max(H / 540, W / 960), dx = (W - 960 * k) / 2, dy = (H - 540 * k) / 2; x0 = -dx / k; x1 = (W - dx) / k; g.save(); g.translate(dx, dy); g.scale(k, k); paint(g, p, [(b[0] - dx) / k, (b[1] - dy) / k, b[2] / k]); g.restore(); });
});
