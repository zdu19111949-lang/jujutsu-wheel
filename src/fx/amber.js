// 幻兽琥珀
ArtFx.add('amber', K => {
  const { TAU, out, lerp, rng, poly, star, boom, ring, line, fork, jolt, white, spin, raw, at, veil, mo, sky } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  raw({
    // 落雷：从天上直着劈下来，电荷越多越粗
    sky(a, b, p, c, z, s) {
      const n = Math.floor(p * 24), k = Math.min(4, 1 + Math.round(z * 2)); if (p < .62) for (let i = k - 1; i >= 0; i--) jolt(fork([b[0] + (i % 2 ? 1 : -1) * i * 34, -20], [b[0], b[1] + 8], s + n * 7 + i * 31, 78 * z, 9), c, z * (i ? .7 : 1.6) * (1 - p * .6));
      white(p < .1 ? .55 * z : 0); boom(b[0], b[1], 84 * z * b[2], (p - .1) / .9, c, s); ring(b[0], b[1], 150 * z * b[2] * out(p * 1.2), 12 * (1 - p), c, 1 - p * 1.1);
    },
    // 长棍连戳三下
    jab(a, b, p, c, z, s) {
      const d = Math.sign(b[0] - a[0]);
      for (let i = 0; i < 3; i++) {
        const q = (p - .02 - i * .17) / .34; if (q <= 0 || q >= 1) continue; const h = out(q * 1.8), o = (i - 1) * 26 * a[2], A = [a[0] + d * 34 * a[2], a[1] + o * 1.4], B = [b[0], b[1] + o * .7], at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)], K = [at(Math.max(0, h - .8) + (q > .6 ? (q - .6) * .6 : 0)), at(h)];
        line(K, '#000', 17); line(K, '#F6F2E6', 9); if (h > .92) { for (let j = 0; j < 4; j++) jolt(fork(B, spin(B[0], B[1], (56 + j * 8) * b[2], j * 1.6 + i), s + j * 13 + Math.floor(p * 26) * 3, 40, 5), c, .55); poly(star(B[0], B[1], 38 * z * b[2] * (1 - q * .4), 9, s + i), c, '#000', 5); }
      }
    },
    // 电磁波：一道越来越宽的光，照到的地方烧起来
    wave(a, b, p, c, z, s) {
      const q = out(p / .34), k = p < .6 ? 1 : 1 - (p - .6) / .4, d = Math.sign(b[0] - a[0]), h = 58 * b[2] * k, x0 = a[0] + d * 22 * a[2], x = lerp(x0, b[0] + d * 130, q), y = lerp(a[1], b[1], q);
      if (k > 0) {
        for (const [m, f] of [[1.22, '#000'], [1, c], [.52, '#fff']]) poly([[x0, a[1] - 9 * m * k], [x, y - h * m * q], [x, y + h * m * q], [x0, a[1] + 9 * m * k]], f);
        for (let i = 0; i < 6; i++) { const t = (i / 6 + p * 2.4) % 1, xx = lerp(x0, x, t), yy = lerp(a[1], y, t), hh = lerp(9, h * q, t) * .92; g.beginPath(); g.moveTo(xx, yy - hh); g.quadraticCurveTo(xx + d * hh * .7, yy, xx, yy + hh); g.strokeStyle = '#000'; g.lineWidth = 3 * k; g.stroke(); }
      }
      boom(b[0], b[1], 80 * z * b[2], (p - .3) / .7, '#FF8A1E', s);
    },
    // 共振：一圈圈吼声推过去，对手从里面裂开
    sonic(a, b, p, c, z, s) {
      const an = b[0] > a[0] ? 0 : Math.PI, D = Math.hypot(b[0] - a[0], b[1] - a[1]) + 40;
      for (let i = 0; i < 7; i++) { const q = p * 1.75 - i * .12; if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q ** 3; for (const [w, f] of [[15, '#000'], [7, i % 2 ? '#fff' : c]]) { g.beginPath(); g.arc(a[0], a[1], lerp(24, D, q), an - .52, an + .52); g.strokeStyle = f; g.lineWidth = w; g.stroke(); } g.globalAlpha = 1; }
      const u = (p - .34) / .66, R = rng(s); if (u > 0) { g.globalAlpha = 1 - u ** 4; for (let i = 0; i < 10; i++) { const e = spin(b[0], b[1], (46 + R() * 54) * b[2] * out(u * 2.4), i / 10 * TAU + R() * .5), P = fork(b, e, s + i * 7, 30, 5); line(P, '#000', 10); line(P, '#fff', 4); } g.globalAlpha = 1; }
    },
    // 雷速：人变成一道雷，在对手身上来回穿
    blink(a, b, p, c, z, s) {
      const R = rng(s), N = 7; let from = [a[0], a[1]];
      for (let i = 0; i < N; i++) {
        const an = i * 2.4 + R() * .8, to = spin(b[0], b[1], (78 + R() * 30) * b[2], an), q = (p - i * .1) / .36;
        if (q > 0 && q < 1) { const h = Math.min(1, q * 3.2), t = Math.max(0, (q - .45) / .55), at = k => [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; jolt(fork(at(t), at(h), s + i * 17 + Math.floor(p * 28) * 5, 18, 5), c, 1.1 * (1 - t)); if (h === 1) { const [x, y] = spin(b[0], b[1], 26 * b[2], an + 1); poly(star(x, y, 24 * (1 - t) * b[2], 8, s + i), '#fff', '#000', 5); } }
        from = to;
      }
    },
    // 万雷：先在四处乱劈，再一起落到对手头上
    rain(a, b, p, c, z, s) {
      const R = rng(s), n = Math.floor(p * 26); g.globalAlpha = .62 * Math.min(1, p * 8) * (1 - p ** 4); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (let i = 0; i < 13; i++) { const x = R() * W, y = H * (.5 + R() * .4), q = (p - R() * .4) / .24; if (q > 0 && q < 1) jolt(fork([x, -20], [lerp(x, b[0], .3), y], s + n * 5 + i * 19, 70, 9), c, .9 * (1 - q)); }
      if (p > .36 && p < .9) for (let i = 0; i < 5; i++) jolt(fork([b[0] + (i - 2) * 58, -20], [b[0] + (i - 2) * 6, b[1]], s + n * 11 + i * 23, 80, 9), c, (i === 2 ? 2.2 : 1.1) * (1 - (p - .36) / .54));
      white(p > .36 && p < .46 ? .8 : 0); boom(b[0], b[1], 118 * z * b[2], (p - .38) / .62, c, s); ring(b[0], b[1], 240 * b[2] * out((p - .38) / .62), 16 * (1 - p), '#fff', p > .38 ? 1 - p : 0);
    },
    // 变身：天黑下来，一柱雷砸在自己身上
    amber(a, b, p, c, z, s) {
      const n = Math.floor(p * 24), w = 58 * a[2] * z * (1 - (p / .6) ** 3); g.globalAlpha = .6 * Math.min(1, p * 7) * (1 - p ** 5); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      if (p < .6) { for (const [m, f] of [[1.45, '#000'], [1.2, c], [.62, '#fff']]) poly([[a[0] - w * m * .55, -10], [a[0] + w * m * .55, -10], [a[0] + w * m, a[1] + 20], [a[0], a[1] + 20 + w * m * .7], [a[0] - w * m, a[1] + 20]], f); for (let i = 0; i < 5; i++) jolt(fork([a[0] + (i - 2) * 82, -20], [a[0] + (i - 2) * 30 * a[2], a[1] + 34], s + n * 7 + i * 29, 74, 8), c, 1 - p); }
      white(p < .08 ? .85 : 0); for (let i = 0; i < 3; i++) ring(a[0], a[1], 210 * a[2] * z * out(p * 1.3 - i * .16), 13 * (1 - p), i % 2 ? '#fff' : c, p * 1.3 > i * .16 ? 1 - p : 0);
      const u = (p - .3) / .7; if (u > 0) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + s, q = [spin(a[0], a[1], 50 * a[2], an), spin(a[0], a[1], (74 + 60 * out(u)) * a[2], an + .2)]; jolt(fork(...q, s + n * 3 + i * 11, 30, 5), c, .75 * (1 - u)); }
    },
  });
  mo('amber', (x, y, z, k, al, c) => veil(al, () => at(x, y, k * .2, z / 100, () => { poly([[8, -50], [-28, 8], [-4, 8], [-12, 50], [28, -14], [4, -14], [22, -50]], c, '#000', 9); })));
});
// 雷把天撕开
Realm.add('bolt', ({ TAU, frac, wash, path, dots, teeth }) => ({
  bg(g, W, H, r) { wash(g, W, H, [0, '#03051A'], [.6, '#1C2C9C'], [1, '#050720']); dots(g, W, H, 'rgba(120,220,255,.35)', (x, y) => 4 * Math.max(0, .75 - Math.abs(y - .6) * 1.6)); teeth(g, W, H * 1.02, H * .16, 11, r, '#01020B'); },
  fx(g, W, H, t, q) {
    const cx = W / 2, cy = H * .46; for (let i = 0; i < 7; i++) { const p = frac(t * .45 + i / 7), r = p * Math.max(W, H) * .8; g.globalAlpha = 1 - p; g.strokeStyle = i % 2 ? '#FFC83D' : '#5CEBFF'; g.lineWidth = 1 + 3 * (1 - p); g.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * TAU, z = r + Math.sin(k * 3) * 5 * (1 - p); g.lineTo(cx + Math.cos(a) * z, cy + Math.sin(a) * z); } g.stroke(); } g.globalAlpha = 1;
    const n = Math.floor(t * 11); g.lineJoin = 'bevel'; for (let b = 0; b < 4; b++) { const s = n * 13 + b * 101; if (q(s) < .35) continue; let x = W * (.1 + q(s + 1) * .8), y = -5; const p = [[x, y]]; let i = 0; while (y < H * 1.02 && i < 24) { x += (q(s + 2 + i) - .5) * W * .16; y += H * (.05 + q(s + 40 + i) * .07); p.push([x, y]); if (i === 4) { const f = [[x, y]]; let X = x, Y = y; for (let k = 0; k < 5; k++) { X += (q(s + 60 + k) - .35) * W * .14; Y += H * .06; f.push([X, Y]); } g.strokeStyle = '#8FF2FF'; g.lineWidth = 1.6; path(g, f); } i++; } g.strokeStyle = 'rgba(92,235,255,.55)'; g.lineWidth = 7; path(g, p); g.strokeStyle = '#fff'; g.lineWidth = 2.4; path(g, p); }
  },
}));
