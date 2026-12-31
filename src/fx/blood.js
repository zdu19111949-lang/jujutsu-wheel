// 赤血操术
ArtFx.add('blood', K => {
  const { TAU, out, lerp, rng, seg, poly, star, boom, ring, line, white, spin, tape, splat, night, aim, slash, lunge, sin, min, max, abs, PI, raw, back, at, veil, oval, cord, path, mo, den, sky, mesh, orb0, fall } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  raw({
    // 赤缚：几股血绳甩过去，交叉着勒住，越勒越紧
    bind(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2], al = 1 - seg(p, .84, 1), tight = seg(p, .5, .62), d = aim(a, b)[0];
      for (let j = 0; j < 4; j++) { const t = out(seg(p, j * .03, .26 + j * .03)), back = seg(p, .7, .88), m = j - 1.5; if (t <= 0 || back >= 1) continue; const P = Array.from({ length: 15 }, (_, i) => { const k = lerp(back, t, i / 14), o = Math.sin(k * Math.PI) * (m * 34 + Math.sin(k * 9 + p * 18 + j) * 8) * (1 - .8 * tight) * w; return [lerp(a[0], b[0] - d * 30 * w, k), lerp(a[1], b[1] + m * 12 * w, k) + o]; }); tape(P, 5 * w, 8 * w, K, '#000', 1.5); tape(P.map(v => [v[0], v[1] - 1.5]), 1, 2.4, '#FF8D98', '', 0); }
      const sq = 1 - .13 * tight + .02 * Math.sin(p * 70) * tight; for (let i = 0; i < 5; i++) { const t = out(seg(p, .22 + i * .045, .4 + i * .045)); if (t <= 0) continue; g.save(); g.globalAlpha = al; g.translate(b[0], b[1] + (i < 2 ? 0 : (i - 3) * 27 * w)); g.rotate(i < 2 ? (i ? -.72 : .72) : (i - 3) * .1); g.lineCap = 'round'; for (const [l, f] of [[14, '#000'], [8.5, i % 2 ? '#B00D22' : K], [2.2, '#FF8D98']]) { g.beginPath(); g.ellipse(0, 0, 59 * w * sq, 13 * w, 0, d > 0 ? Math.PI : 0, (d > 0 ? Math.PI : 0) + TAU * t); g.strokeStyle = f; g.lineWidth = l * w; g.stroke(); } g.restore(); }
      const u = seg(p, .56, 1); splat(b[0], b[1], 98 * w, u, K, s, 13); ring(b[0], b[1], (110 - 44 * out(u)) * w, 6 * (1 - u), '#FF5C6C', u > 0 ? 1 - u : 0);
    },
    // 穿血：血全压进两掌中间，细细一线穿过去，人还没反应过来背后已经溅开了
    pierce(a, b, p, c, z, s) {
      const K = '#E0142E', R = rng(s), w = b[2], d = aim(a, b)[0], F = [a[0] + d * 48 * a[2], a[1]], ux = b[0] - F[0], uy = b[1] - F[1], L = Math.hypot(ux, uy) || 1, X = ux / L, Y = uy / L, an = Math.atan2(uy, ux), far = [b[0] + X * 420, b[1] + Y * 420];
      night(.45 * Math.min(1, p * 6) * (1 - seg(p, .45, .8)));
      if (p < .42) { const q = p / .4, r = lerp(30, 8, Math.min(1, q) ** 2) * a[2]; for (let i = 0; i < 26; i++) { const t = seg(q, R() * .5, .55 + R() * .4), k = R() * TAU, D = (120 + R() * 60) * a[2] * (1 - t * t), P = spin(...F, D, k + t * 3), Q = spin(...F, D + 16 * a[2], k + t * 3 - .12); if (t < 1) tape([Q, P], 1, (3 + R() * 6) * a[2], K, '#000', 1); } for (const m of [-1, 1]) { g.save(); g.translate(...F); g.rotate(an); g.beginPath(); g.moveTo(-26 * a[2], m * (r + 20 * a[2])); g.quadraticCurveTo(6 * a[2], m * (r + 15 * a[2]), 25 * a[2], m * (r + 1)); for (const [l, f] of [[13, '#000'], [7, '#F6F2E6']]) { g.strokeStyle = f; g.lineWidth = l * a[2]; g.lineCap = 'round'; g.stroke(); } g.restore(); } for (const [m, f] of [[r + 4, '#000'], [r, K], [r * .5, '#FFB3BB']]) { g.beginPath(); g.arc(...F, m, 0, TAU); g.fillStyle = f; g.fill(); } }
      const q = seg(p, .4, .44), v = 1 - seg(p, .56, .74); if (q > 0 && v > 0) { const e = [lerp(F[0], far[0], q), lerp(F[1], far[1], q)]; for (const [l, f] of [[21, '#000'], [13, K], [4.5, '#fff']]) line([F, e], f, l * v * w); for (let i = 0; i < 4; i++) { const t = .2 + i * .2, u = seg(p, .42 + i * .02, .7), C = [lerp(F[0], b[0], t), lerp(F[1], b[1], t)]; if (u <= 0 || u >= 1) continue; g.save(); g.globalAlpha = 1 - u; g.translate(...C); g.rotate(an); for (const [l, f] of [[6, '#000'], [3, i % 2 ? '#fff' : '#FF8D98']]) { g.beginPath(); g.ellipse(0, 0, 7 * w, (12 + 36 * out(u)) * w, 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } g.restore(); } }
      white(p > .4 && p < .435 ? .6 : 0); const u = seg(p, .43, 1); if (u > 0) { splat(b[0] + X * 34 * w, b[1] + Y * 34 * w, 138 * w, u, K, s, 20); for (let i = 0; i < 9; i++) { const k = an + (R() - .5) * .8, l = (90 + R() * 120) * w * out(u * 1.4); tape([spin(b[0], b[1], l * .4, k), spin(b[0], b[1], l, k)], 9 * w * (1 - u), .5, K, '#000', 1.5); } const r = 12 * w * (1 - seg(u, .6, 1)); for (const [m, f] of [[r * 1.7, '#000'], [r * 1.3, '#FF5C6C'], [r, '#12000A']]) { g.beginPath(); g.arc(b[0], b[1], m, 0, TAU); g.fillStyle = f; g.fill(); } }
    },
    // 超新星：血珠一颗颗悬在四周，停一拍，同时炸开
    nova(a, b, p, c, z, s) {
      const K = '#E0142E', R = rng(s), w = b[2], N = 9, u = seg(p, .5, 1); night(.45 * Math.min(1, p * 5) * (1 - u));
      for (let i = 0; i < N; i++) { const k = i / N * TAU + (R() - .5) * .3, D = (84 + (i % 3) * 17) * w, X = Math.min(W - 16, Math.max(16, b[0] + Math.cos(k + p * .9) * D)), Y = b[1] + Math.sin(k + p * .9) * D * .92, t = out(seg(p, i * .02, .24 + i * .02)), sh = seg(p, .4, .5);
        if (u <= 0 && t > 0) { const x = lerp(a[0], X, t), y = lerp(a[1], Y, t) - Math.sin(t * Math.PI) * 50, r = (12 + R() * 4) * w * (1 - .55 * sh) * (1 + .08 * Math.sin(p * 40 + i)); for (const [m, f] of [[r + 4, '#000'], [r, K]]) { g.beginPath(); g.arc(x, y, m, 0, TAU); g.fillStyle = f; g.fill(); } g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .3, 0, TAU); g.fillStyle = '#FFD0D5'; g.fill(); if (sh > 0) ring(x, y, r + (1 - sh) * 26 * w, 3, '#FF8D98', sh); }
        if (u > 0) { const v = seg(u, i * .012, .8); if (v < 1) { for (let j = 0; j < 7; j++) { const an = j / 7 * TAU + i, l = (j % 2 ? 40 : 66) * w * out(v * 1.6); tape([spin(X, Y, l * .3 * v, an), spin(X, Y, l, an)], 10 * w * (1 - v), .5, K, '#000', 1.5); } poly(star(X, Y, 24 * w * (1 - v), 8, s + i), '#fff', '#000', 3); } } }
      white(u > 0 && u < .08 ? .6 : 0); boom(b[0], b[1], 100 * w * Math.max(.9, z), u, K, s); splat(b[0], b[1], 150 * w, u, K, s + 3, 22);
    },
    // 血箭：三支血箭各拐各的弯，一支接一支扎进去
    arrow(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2]; for (let i = 0; i < 4; i++) { const q = seg(p, i * .07, .38 + i * .07), m = [-1.3, 1.1, -.5, .5][i], at = t => [lerp(a[0], b[0], t) + Math.sin(t * Math.PI * 2) * 16 * m, lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * 92 * m * w]; if (q > 0 && q < 1) { const e = q ** 1.4, P = Array.from({ length: 9 }, (_, j) => at(Math.max(0, e - (8 - j) * .035))); tape(P, .5, 9 * w, K, '#000', 2); const A = P[8], B = P[6], k = Math.atan2(A[1] - B[1], A[0] - B[0]); poly([spin(...A, 22 * w, k), spin(...A, 12 * w, k + 2.3), spin(...A, 4 * w, k + Math.PI), spin(...A, 12 * w, k - 2.3)], '#FF4B5E', '#000', 5); } splat(b[0], b[1] + m * 14 * w, 78 * w, seg(p, .37 + i * .07, .8 + i * .05), K, s + i * 9, 8); }
    },
    // 苅祓：血拧成一把转着的圆刃，贴着地切过去
    sickle(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0], grow = out(seg(p, 0, .18)), q = seg(p, .18, .74), X = lerp(a[0] + d * 40 * a[2], b[0] + d * 170 * w, q ** 1.25), Y = lerp(a[1], b[1], Math.min(1, q * 1.7)) + Math.sin(q * Math.PI) * 14, r = 36 * w * grow, al = 1 - seg(p, .66, .76), hit = Math.abs(X - b[0]) < 60 * w;
      if (al > 0) { g.globalAlpha = al; tape([[X - d * 120 * w * q, Y], [X - d * 40 * w, Y], [X, Y]], 1, r * 1.1, 'rgba(224,20,46,.45)', '', 0); const B = []; for (let i = 0; i < 24; i++) { const k = i / 24 * TAU + p * 46 * d; B.push(spin(X, Y, r * (i % 4 === 0 ? 1.28 : i % 4 === 1 ? 1.02 : .92), k)); } poly(B, K, '#000', 8); for (const [m, f] of [[.68, '#7A0014'], [.5, '#FF6B7B'], [.32, '#12000A']]) { g.beginPath(); g.arc(X, Y, r * m, 0, TAU); g.fillStyle = f; g.fill(); } g.globalAlpha = 1; if (hit) splat(X, Y, 80 * w, .15 + (p * 9 % 1) * .6, '#FF4B5E', s + Math.floor(p * 9), 9); }
      const u = seg(p, .42, 1); if (u > 0) { slash(b[0], b[1], d * .06, 92 * w, 9 * w * (1 - u), 6, out(u * 4), K); splat(b[0], b[1], 116 * w, u, K, s, 16); }
    },
    // 血刃：贴上去两刀
    edge(a, b, p, c, z, s, x) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0]; lunge(x || 'me', a, b, p, { hit: .28, back: .6, off: 60, r: 42 });
      for (let i = 0; i < 2; i++) { const q = out(seg(p, .24 + i * .13, .38 + i * .13)), f = 1 - seg(p, .56 + i * .06, .8); if (q > 0 && f > 0) slash(b[0], b[1] + (i ? 8 : -8) * w, i ? d * .6 : -d * .7, 92 * w, 9 * w * f, 26 * w * d, q, K); } splat(b[0], b[1], 104 * w, seg(p, .32, .95), K, s, 15);
    },
    // 赤鳞跃动以后的一拳：脸上带着血纹撞上去，身上的鳞一片片炸开
    gore(a, b, p, c, z, s, x) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0], u = seg(p, .32, 1); lunge(x || 'me', a, b, p, { hit: .31, back: .58, off: 54, ease: 3, r: 46 });
      if (p < .4) for (let i = 0; i < 6; i++) { const q = seg(p, i * .02, .3 + i * .02) ** 2, o = (i - 2.5) * 13 * w; if (q <= 0) continue; const at = t => [lerp(a[0], b[0] - d * 60 * w, t), lerp(a[1], b[1], t) + o]; g.globalAlpha = 1 - seg(p, .3, .4); tape([at(Math.max(0, q - .5)), at(q)], .5, 7 * w, i % 3 ? K : '#FF8D98', '#000', 1.5); } g.globalAlpha = 1;
      if (u > 0) { white(u < .07 ? .4 : 0); boom(b[0], b[1], 92 * w * Math.max(.9, z), u, K, s); for (let i = 0; i < 14; i++) { const k = i / 14 * TAU + s % 3, [X, Y] = spin(b[0], b[1], (52 + 78 * out(u)) * w, k), m = 11 * (1 - u) * w; poly([spin(X, Y, m * 1.7, k), spin(X, Y, m, k + 1.57), spin(X, Y, m * 1.1, k + Math.PI), spin(X, Y, m, k - 1.57)], i % 2 ? K : '#FFB3BB', '#000', 4); } }
    },
  });
  mo('blood', (x, y, z, k, al, c) => veil(al, () => { for (const [m, f] of [[4, '#000'], [0, c]]) { g.beginPath(); g.moveTo(x, y - z * .48 - m * 1.6); g.bezierCurveTo(x + z * .14, y - z * .2, x + z * .34 + m, y - z * .02, x + z * .34 + m, y + z * .14); g.arc(x, y + z * .14, z * .34 + m, 0, PI); g.bezierCurveTo(x - z * .34 - m, y - z * .02, x - z * .14, y - z * .2, x, y - z * .48 - m * 1.6); g.fillStyle = f; g.fill(); } oval(x - z * .12, y + z * .12, z * .06, z * .11, 'rgba(255,255,255,.75)', '', 0, .4); }));
  // 血海上一轮血月，血珠一颗颗砸进海里
  den('blood', R => { sky([0, '#150205'], [.36, '#6E0A1A'], [.55, '#C81C34'], [.56, '#4A0512'], [1, '#0C0103']); orb0(W / 2, H * .3, W * .26, '#FF6B5E', '#FF3B4E'); mesh('rgba(90,0,14,.5)', (x, y) => 3.4 * max(0, .5 - abs(y - .3) * 2)); for (let i = 0; i < 26; i++) { const y = H * (.57 + R() ** 1.6 * .42); g.fillStyle = `rgba(255,${90 + R() * 60},90,${.12 + R() * .3})`; g.fillRect(R() * W - W * .1, y, W * (.08 + R() * .3), 1.5 + (y / H - .55) * 7); } }, (t, q) => { for (let i = 0; i < 4; i++) { const y = H * (.64 + i * .11); cord(path(e => [e * W * 1.1 - W * .05, y + sin(e * 9 + t * (1.2 - i * .15) + i * 2) * H * (.008 + i * .003)], 0, 1, 18), i % 2 ? '#8E1024' : '#B8182E', 5 + i * 3, 1.6); } fall(14, t, q, .55, (x, y, i, u, r) => { const Y = H * (.62 + r * .34); if (y < Y) { oval(x, y, 3.4, 9, '#000'); oval(x, y, 2.2, 7.6, '#FF3B4E'); } else { const v = min(1, (y - Y) / (H * .16)); oval(x, Y, W * .09 * v, W * .026 * v, '', '#FF9AA2', 3 * (1 - v)); } }); });
});
