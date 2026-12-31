// 无下限咒术
ArtFx.add('infinity', K => {
  const { TAU, out, lerp, rng, seg, poly, star, boom, ring, line, fork, jolt, white, spin, tape, rays, crack, night, aim, lunge, raw, back, at, veil, disc, arc, orb, mo } = K; let g; K.live(v => ({ g } = v));
  raw({
    // 苍：周围的一切打着旋被吸进一个蓝球里，缩到最小再弹开
    suck(a, b, p, c, z, s) {
      const R = rng(s), w = b[2] * Math.min(1.2, z), on = Math.sin(seg(p, 0, .78) * Math.PI) ** .5, u = seg(p, .74, 1); night(.42 * on);
      if (p < .78) for (let i = 0; i < 30; i++) { const a0 = R() * TAU + p * 6, t = (p * 2 + R()) % 1, d = (178 * (1 - t) ** 1.4 + 26) * w, sw = .55 + R() * .4, P = Array.from({ length: 7 }, (_, j) => spin(b[0], b[1], d * (1 + .1 * (6 - j)), a0 - sw * (6 - j) / 6 + t * 2.4)); g.globalAlpha = on * Math.min(1, t * 4); tape(P, .5, (1.5 + R() * 5) * (.5 + t), i % 4 ? '#6E8CFF' : '#fff', '', 0); if (i % 6 === 0) poly(star(P[6][0], P[6][1], 7 * w, 3, s + i, .7), '#3A2A24', '#000', 3); } g.globalAlpha = 1;
      const r = 50 * w * on * (1 + .05 * Math.sin(p * 60)); if (r > 1 && p < .78) { const G = g.createRadialGradient(b[0] - r * .25, b[1] - r * .3, r * .05, b[0], b[1], r); G.addColorStop(0, '#fff'); G.addColorStop(.25, '#A9C2FF'); G.addColorStop(.62, '#2F4DF0'); G.addColorStop(1, '#0B1266'); g.beginPath(); g.arc(b[0], b[1], r + 5, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(b[0], b[1], r, 0, TAU); g.fillStyle = G; g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(b[0], b[1], r * (1.28 + i * .2), r * (.3 + i * .08), p * 4 + i * 1.05, .3, 4.4); g.strokeStyle = i % 2 ? '#fff' : '#8FB0FF'; g.lineWidth = 3 - i * .6; g.stroke(); } }
      white(p > .74 && p < .78 ? .5 : 0); if (u > 0) { ring(b[0], b[1], 150 * w * out(u), 12 * (1 - u), '#8FB0FF', 1 - u); rays(b[0], b[1], 140 * w, u, '#8FB0FF', s, 18); }
    },
    // 不可侵：一圈套一圈，越往里挤得越密，飞过来的东西越走越慢，全停在外面。x 是 off 就倒着散开
    hold(a, b, p, c, z, s, x) {
      const w = a[2], R = rng(s), off = x === 'off', q = off ? 1 - out(p) : out(seg(p, 0, .5)), al = off ? 1 - p : 1 - seg(p, .8, 1), r0 = 60 * w; night(.38 * al * Math.min(1, p * 6));
      const G = g.createRadialGradient(a[0], a[1], r0 * .8, a[0], a[1], r0 * 2); G.addColorStop(0, 'rgba(110,140,255,0)'); G.addColorStop(.35, 'rgba(90,120,255,.42)'); G.addColorStop(1, 'rgba(90,120,255,0)'); g.globalAlpha = al * q; g.fillStyle = G; g.beginPath(); g.arc(a[0], a[1], r0 * 2, 0, TAU); g.fill(); g.globalAlpha = 1;
      for (let i = 0; i < 7; i++) { const t = off ? 1 : out(seg(p, i * .05, .3 + i * .05)), r = r0 + 74 * w * .62 ** i * (off ? 1 + 1.6 * p : 1) + (1 - t) * 90 * w; g.globalAlpha = al * t; for (const [l, f] of [[6 - i * .5, '#000'], [3.4 - i * .35, i % 2 ? '#fff' : '#8FA5FF']]) { g.beginPath(); g.arc(a[0], a[1], r, p * (i % 2 ? 2 : -2) + i, p * (i % 2 ? 2 : -2) + i + TAU * (.55 + .06 * i)); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1;
      if (!off) for (let i = 0; i < 22; i++) { const an = R() * TAU, v = .5 + R(), d = r0 * 1.12 + 190 * w * Math.exp(-6 * v * p), P = spin(a[0], a[1], d, an), Q = spin(a[0], a[1], d + 46 * w * Math.exp(-7 * p), an); g.globalAlpha = al * Math.min(1, p * 8); line([Q, P], '#000', 6); line([Q, P], i % 3 ? '#C7D2FF' : '#fff', 2.6); } g.globalAlpha = 1;
    },
    // 打在无下限上：最后一寸永远走不完，只在面前荡开几层
    halt(a, b, p, c, z, s) {
      const an = Math.atan2(a[1] - b[1], a[0] - b[0]), w = b[2], al = 1 - p ** 3, X = spin(b[0], b[1], 66 * w, an);
      for (let i = 0; i < 5; i++) { const t = out(seg(p, i * .05, .35 + i * .05)), r = (62 + 40 * .6 ** i) * w; g.globalAlpha = al * t; for (const [l, f] of [[8 - i, '#000'], [4.4 - i * .6, i % 2 ? '#fff' : '#8FA5FF']]) { g.beginPath(); g.arc(b[0], b[1], r, an - .9 * t, an + .9 * t); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } }
      for (let i = 0; i < 4; i++) { const q = seg(p, i * .1, .6 + i * .1); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; g.save(); g.translate(...spin(b[0], b[1], 98 * w, an)); g.rotate(an); for (const [l, f] of [[7, '#000'], [3, '#C7D2FF']]) { g.beginPath(); g.ellipse(0, 0, 9 * w * out(q), 40 * w * out(q), 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } g.restore(); }
      g.globalAlpha = 1; const u = seg(p, .05, .6); poly(star(X[0], X[1], 24 * w * (1 - u), 8, s), '#fff', '#000', 4);
    },
    // 赫：指尖攒出一点红，射出去，把沿路和对手一起往外推
    red(a, b, p, c, z, s) {
      c = c || '#FF2B3D'; const R = rng(s), w = b[2] * Math.min(1.25, Math.max(.9, z)), d = aim(a, b)[0], an = Math.atan2(b[1] - a[1], b[0] - a[0]), F = [a[0] + d * 46 * a[2], a[1] - 8 * a[2]], orb = (x, y, r) => { if (r <= 0) return; const G = g.createRadialGradient(x, y, r * .05, x, y, r); G.addColorStop(0, '#fff'); G.addColorStop(.32, '#FFD0D0'); G.addColorStop(.6, c); G.addColorStop(1, '#4A000C'); g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); };
      night(.5 * Math.min(1, p * 6) * (1 - seg(p, .5, .9)));
      if (p < .36) { const q = p / .36; for (let i = 0; i < 16; i++) { const t = (q * 1.6 + R()) % 1, k = R() * TAU, r1 = (92 * (1 - t) + 14) * a[2]; g.globalAlpha = t * Math.min(1, q * 4); tape([spin(...F, r1 + 24 * a[2], k), spin(...F, r1, k + .2)], .5, 4, i % 3 ? c : '#fff', '', 0); } g.globalAlpha = 1; orb(...F, (6 + 13 * out(q) + Math.sin(p * 120) * 1.5) * a[2]); for (let i = 0; i < 2; i++) ring(...F, (60 - 38 * ((q * 2 + i * .5) % 1)) * a[2], 2.5, c, ((q * 2 + i * .5) % 1)); }
      else if (p < .47) { const q = (p - .36) / .11, H1 = [lerp(F[0], b[0], q), lerp(F[1], b[1], q)], L = Math.max(0, q - .8), T1 = [lerp(F[0], b[0], L), lerp(F[1], b[1], L)]; tape([T1, [(T1[0] + H1[0]) / 2, (T1[1] + H1[1]) / 2], H1], 4, 34 * w, c, '#000', 2); tape([T1, H1], 1, 13 * w, '#fff', '', 0); orb(...H1, 26 * w); }
      const u = seg(p, .45, 1); if (u <= 0) return; white(u < .09 ? .7 : 0);
      for (let i = 0; i < 14; i++) { const k = an + (i / 13 - .5) * 2.5 + (R() - .5) * .14, e = out(u * 1.25), l = (150 + R() * 130) * w, P = Array.from({ length: 6 }, (_, j) => spin(b[0], b[1], lerp(l * e * .35, l * e, j / 5), k + (j / 5) ** 2 * .5 * (i % 2 ? 1 : -1))); g.globalAlpha = 1 - u ** 2; tape(P, 15 * w * (1 - u), .5, i % 4 ? c : '#fff', '#000', 1.5); } g.globalAlpha = 1;
      boom(b[0], b[1], 112 * w, u, c, s); for (let i = 0; i < 3; i++) ring(b[0], b[1], (230 - i * 50) * w * out(u * 1.2 - i * .1), 14 * (1 - u), i % 2 ? '#fff' : c, u > i * .1 ? 1 - u : 0); crack(b[0], b[1] + 56 * w, 160 * w, u, c, s, 8);
    },
    // 虚式·茈：蓝的红的绕着手转，撞成一颗紫的，推过去的地方全没了
    purple(a, b, p, c, z, s) {
      const V = '#A23BFF', R = rng(s), w = b[2], d = aim(a, b)[0], F = [a[0] + d * 40 * a[2], a[1]], ux = b[0] - F[0], uy = b[1] - F[1], L = Math.hypot(ux, uy) || 1, E = [b[0] + ux / L * 340, b[1] + uy / L * 340], nx = -uy / L, ny = ux / L, fl = Math.floor(p * 40);
      const ball = (x, y, r, C) => { if (r <= 0) return; const G = g.createRadialGradient(x - r * .2, y - r * .25, r * .04, x, y, r); C.forEach((k, i) => G.addColorStop(i / (C.length - 1), k)); g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); };
      night(.74 * Math.min(1, p * 6) * (1 - seg(p, .8, 1)));
      if (p < .4) { const q = p / .4, r = lerp(92, 0, q ** 3) * a[2], k = q * q * 11, B = spin(...F, r, k), C = spin(...F, r, k + Math.PI); for (let i = 1; i < 9; i++) { const m = Math.max(0, q - i * .022), r2 = lerp(92, 0, m ** 3) * a[2]; g.globalAlpha = .1 * (9 - i) * .6; for (const [o, f] of [[0, '#4F78FF'], [Math.PI, '#FF2B3D']]) { g.beginPath(); g.arc(...spin(...F, r2, m * m * 11 + o), (20 - i) * a[2], 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1; ball(...B, 20 * a[2] * out(q * 4), ['#fff', '#8FB0FF', '#2F4DF0', '#0B1266']); ball(...C, 20 * a[2] * out(q * 4), ['#fff', '#FFB0B0', '#FF2B3D', '#5A0010']); if (q > .55) for (let i = 0; i < 3; i++) jolt(fork(B, C, s + fl * 7 + i * 13, 34, 6), V, .5 * q); return; }
      white(p < .44 ? .9 : p < .47 ? .4 : 0);
      const q = seg(p, .47, .72) ** 1.5, r = lerp(30 * a[2], 104 * w, Math.min(1, q * 1.6)) * out(seg(p, .4, .47)), X = lerp(F[0], E[0], q), Y = lerp(F[1], E[1], q), fade = 1 - seg(p, .78, 1), h = 78 * w;
      if (q > 0) { for (const [m, f] of [[1.16, '#000'], [1.04, V], [.95, '#fff'], [.86, '#08020F']]) { g.globalAlpha = fade; poly([[F[0] + nx * 16 * m, F[1] + ny * 16 * m], [X + nx * h * m, Y + ny * h * m], [X - nx * h * m, Y - ny * h * m], [F[0] - nx * 16 * m, F[1] - ny * 16 * m]], f); } for (let i = 0; i < 16; i++) { const t = R() * q, o = (R() - .5) * 1.4, y = lerp(16, h, t / (q || 1)), sx = lerp(F[0], E[0], t) + nx * y * o, sy = lerp(F[1], E[1], t) + ny * y * o; g.fillStyle = i % 3 ? V : '#E5C8FF'; g.beginPath(); g.arc(sx, sy, (1.5 + R() * 3.5) * fade, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (q < 1) { ball(X, Y, r, ['#fff', '#F0D9FF', '#B95CFF', '#6A12D6', '#1C0440']); for (let i = 0; i < 6; i++) { const k = i * 1.05 + fl; jolt(fork(spin(X, Y, r * .8, k), spin(X, Y, r * 1.5, k + .5), s + fl * 3 + i, 26, 5), i % 2 ? '#FF4B6A' : '#6E8CFF', .6); } for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X, Y, r * (1.2 + i * .16), r * (.34 + i * .1), p * 9 + i, .2, 4.8); g.strokeStyle = i % 2 ? '#fff' : '#D9A8FF'; g.lineWidth = 3; g.stroke(); } }
      const u = seg(p, .58, 1); rays(b[0], b[1], 170 * w, u, '#D9A8FF', s, 18); ring(b[0], b[1], 260 * w * out(u), 16 * (1 - u), V, u > 0 ? 1 - u : 0);
    },
    // 苍·附拳：两颗小小的苍绕着自己转，最后贴在两只拳头上
    wrap(a, b, p, c, z, s) {
      const w = a[2], R = rng(s), al = 1 - seg(p, .84, 1); night(.3 * al * Math.min(1, p * 6));
      for (let j = 0; j < 2; j++) { const at = t => { const e = out(t); return [a[0] + Math.cos(t * 8 + j * Math.PI) * lerp(120, 0, e) * w + (j ? -1 : 1) * 46 * w * e, a[1] + Math.sin(t * 8 + j * Math.PI) * lerp(70, 0, e) * w + 30 * w * e]; }, q = seg(p, 0, .6), P = Array.from({ length: 12 }, (_, i) => at(Math.max(0, q - (11 - i) * .022))), [x, y] = at(q), r = (13 + 9 * out(q) + Math.sin(p * 50) * 1.4) * w; g.globalAlpha = al; tape(P, 1, 15 * w, '#6E8CFF', '#000', 1.5); for (let i = 0; i < 10; i++) { const t = (p * 2.4 + R()) % 1, k = R() * TAU; tape([spin(x, y, (62 * (1 - t) + 20) * w, k), spin(x, y, (52 * (1 - t) + 14) * w, k + .4)], .5, 3.5 * t + 1, i % 3 ? '#8FB0FF' : '#fff', '', 0); } for (const [m, f] of [[r + 4, '#000'], [r, '#2F4DF0'], [r * .66, '#8FB0FF'], [r * .34, '#fff']]) { g.beginPath(); g.arc(x, y, m, 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1;
      const u = seg(p, .58, 1); if (u > 0) ring(a[0], a[1], 120 * w * out(u), 9 * (1 - u), '#8FB0FF', 1 - u);
    },
    // 裹着苍的拳头：先把人往这边扯，再一拳砸实
    blue(a, b, p, c, z, s, x) {
      const w = b[2] * Math.min(1.2, Math.max(.9, z)), d = aim(a, b)[0], R = rng(s), X = [b[0] - d * 34 * w, b[1]];
      if (p < .42) for (let i = 0; i < 18; i++) { const t = (p * 3 + R()) % 1, k = R() * TAU, r = (150 * (1 - t) + 18) * w; g.globalAlpha = t * Math.min(1, p * 9); tape([spin(...X, r * 1.25, k - .3), spin(...X, r * 1.1, k - .12), spin(...X, r, k)], .5, 5, i % 4 ? '#6E8CFF' : '#fff', '', 0); } g.globalAlpha = 1;
      lunge(x || 'me', a, b, p, { hit: .36, back: .62, off: 58, ease: 3, r: 44 });
      if (p > .2 && p < .66) { const r = (12 + 14 * seg(p, .2, .38)) * w; for (const [m, f] of [[r + 4, '#000'], [r, '#2F4DF0'], [r * .62, '#A9C2FF'], [r * .3, '#fff']]) { g.beginPath(); g.arc(...X, m * (1 - seg(p, .5, .66)), 0, TAU); g.fillStyle = f; g.fill(); } }
      const u = seg(p, .37, 1); white(u > 0 && u < .06 ? .35 : 0); boom(b[0], b[1], 88 * w, u, '#6E8CFF', s); rays(b[0], b[1], 134 * w, u, '#A9C2FF', s, 14); ring(b[0], b[1], 150 * w * out(u), 11 * (1 - u), '#8FB0FF', u > 0 ? 1 - u : 0);
    },
  });
  mo('infinity', (x, y, z, k, al, c) => veil(al, () => { disc(x, y, z * .34, c, 3); disc(x, y, z * .18, '#fff', 0); for (let i = 0; i < 3; i++) arc(x, y, z * .45, k * 2 + i * 2.1, k * 2 + i * 2.1 + 1, c, 3); }));
});
// 无穷无尽的信息往一个白点里灌
Realm.add('void', ({ TAU, frac, glow, disc }) => ({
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
}));
