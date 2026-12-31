// 御厨子：解、捌、开、斩断世界的斩击
ArtFx.add('shrine', K => {
  const { TAU, out, lerp, rng, seg, poly, star, boom, ring, line, white, spin, night, sin, cos, min, max, abs, hypot, PI, def, raw, mug, back, big, cell, dirOf, angOf, mix, at, veil, oval, cord, txt, blade, blood, shards, dust, put, moon, blaze, cover, FACE, sliced, comet, mo } = K; let g, W, H, TO; K.live(v => ({ g, W, H, TO } = v));
  // 解：七八道看不见的斩击接连飞出去，路过的地面全是口子，最后横七竖八地切在对手身上
  def('jie', 920, .34, (a, b, p, x, s) => {
    const R = rng(s), U = big(b), an = angOf(a, b), L = hypot(b[0] - a[0], b[1] - a[1]), N = 8, RED = '#FF3B30'; night(.34 * min(1, p * 8) * (1 - seg(p, .55, .95)));
    blood(b[0], b[1], U * 1.2, seg(p, .27, .85), '#C8102E', s, 13);
    for (let i = 0; i < 9; i++) { const k = R(), o = (R() - .5) * U * 1.5, e = an + (R() - .5) * 2.4, l = U * (.3 + R() * .5), q = seg(p, .05 + k * .26, .14 + k * .26), X = a[0] + cos(an) * L * (.18 + k * .95) - sin(an) * o, Y = a[1] + sin(an) * L * (.18 + k * .95) + cos(an) * o; if (q > 0) veil(1 - seg(p, .68, .95), () => { blade(X, Y, e, l, q, 0, '', .1, 0, '#000'); blade(X, Y, e, l * .8, q, 0, '', .05, 0, RED); }); }
    for (let i = 0; i < N; i++) { const t0 = .02 + i * .042, q = seg(p, t0, t0 + .19), o = (R() - .5) * U * .9, tilt = (R() - .5) * 1.1, r = U * (.42 + R() * .34); if (q > 0 && q < 1) { const e = q ** 1.25, X = lerp(a[0], b[0] + cos(an) * U * .3, e) - sin(an) * o * e, Y = lerp(a[1], b[1] + sin(an) * U * .3, e) + cos(an) * o * e; for (let j = 2; j; j--) veil(.3 / j, () => moon(X - cos(an) * U * .34 * j, Y - sin(an) * U * .34 * j, an + tilt, r * .9, .34, '', RED)); moon(X, Y, an + tilt, r, .36, RED); }
      const c = seg(p, t0 + .15, t0 + .22), f = seg(p, t0 + .3, t0 + .56); blade(b[0] + (R() - .5) * U * .5, b[1] + (R() - .5) * U * .5, an + PI / 2 + tilt * 1.4, U * (.8 + R() * .45), c, f, RED, .085); }
    blood(b[0], b[1], U * 1.25, seg(p, .5, 1), '#C8102E', s + 9, 9);
  });
  // 捌：手按上去，照着他的硬度下刀，整个人被切成一条条错开
  def('ba', 1000, .4, (a, b, p, x, s) => {
    const U = big(b), d = dirOf(a, b), an = angOf(a, b), RED = '#FF3B30', q = out(seg(p, 0, .2)), n = 4, cut = seg(p, .3, .46), gap = back(seg(p, .42, .54)) * (1 - seg(p, .8, .92)), G = U * .78; night(.5 * min(1, p * 7) * (1 - seg(p, .7, 1)));
    blood(b[0], b[1], U * 1.5, seg(p, .42, 1), '#C8102E', s, 20); if (gap > 0) { cover(b); sliced(TO, b[0], b[1], FACE * b[2], an - .5, 5, i => (i % 2 ? 1 : -1) * U * .2 * gap); }
    if (p < .46) { const X = lerp(a[0], b[0] - cos(an) * U * .22, q), Y = lerp(a[1], b[1] - sin(an) * U * .22, q); if (q < 1) cord([[a[0], a[1]], [X, Y]], '#3A0F14', U * .16, 2); put('hand', X, Y, U * .95, { an: an + PI / 2, tint: '#F2C9B0', al: 1 - seg(p, .38, .46) }); ring(b[0], b[1], U * lerp(1.3, .5, seg(p, .18, .32)), 2.5, RED, seg(p, .18, .22) * (1 - seg(p, .3, .36))); for (let i = 0; i < 4; i++) { const k = i * PI / 2 + p * 5, r = U * lerp(1.1, .62, seg(p, .18, .32)); if (p > .18) cord([spin(b[0], b[1], r, k), spin(b[0], b[1], r + U * .2, k)], RED, 3, 2); } }
    for (let i = -n; i <= n; i++) for (const v of [0, 1]) { const t0 = .28 + (i + n) * .012 + v * .03, c = seg(p, t0, t0 + .07), f = seg(p, .43 + (i + n) * .008, .56 + (i + n) * .008), k = i / n, l = G * 1.35 * sqrt1(k), e = an - .5 + v * PI / 2; if (c > 0) blade(b[0] - sin(e) * k * G * 1.05, b[1] + cos(e) * k * G * 1.05, e, max(U * .3, l), c, f, RED, .035, k * .32); }
    white(p > .44 && p < .48 ? .35 : 0); ring(b[0], b[1], U * 1.9 * out(seg(p, .44, .8)), 5 * (1 - seg(p, .44, .8)), RED, 1 - seg(p, .5, .8));
  });
  const sqrt1 = k => Math.sqrt(max(0, 1.12 - k * k));
  // 开：火从四面八方卷回手里拉成一支箭，射出去烧成一整座火山
  def('kai', 1500, .5, (a, b, p, x, s) => {
    const U = big(b), V = big(a), an = angOf(a, b), d = dirOf(a, b), u = seg(p, .5, 1), dr = out(seg(p, .12, .36)); night(.62 * min(1, p * 7) * (1 - seg(p, .6, .95)));
    if (p < .44) { const R = rng(s), al = 1 - seg(p, .4, .44); for (let i = 0; i < 26; i++) { const t = (p * 2.6 + R()) % 1, k = R() * TAU, r = V * (2.6 * (1 - t) ** 1.4 + .3), A = spin(a[0], a[1], r, k + t * 2.4), B = spin(a[0], a[1], r + V * .34 * (1 - t), k + t * 2.4 - .22); veil(min(1, t * 4) * al * seg(p, 0, .08), () => cord([B, A], i % 3 ? '#FF7A1E' : '#FFD23C', V * .07 * (1.3 - t), 1.6)); }
      veil(seg(p, .1, .2) * al, () => at(a[0], a[1], an, 1, () => { const D = V * .55 * dr, bow = V * 1.15; for (const [c, w] of [['#000', V * .27], ['#E8281A', V * .19], ['#FF9A1E', V * .11], ['#FFF0B0', V * .04]]) { g.beginPath(); g.moveTo(-V * .1, -bow); g.quadraticCurveTo(V * .95, -bow * .45, V * .62, 0); g.quadraticCurveTo(V * .95, bow * .45, -V * .1, bow); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } for (const [c, w] of [['#000', 5], ['#FFD23C', 2]]) { g.beginPath(); g.moveTo(-V * .1, -bow); g.lineTo(-V * .1 - D, 0); g.lineTo(-V * .1, bow); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }));
      if (p > .1) veil(al, () => at(a[0], a[1], an + PI / 2, 1, () => blaze(0, V * (.2 + .5 * dr), V * .2, V * (1.1 + dr * .7), s, p * 2, { n: 3 })));
      txt('开', a[0] - d * V * .1, a[1] - V * 1.75, V * 1.25 * back(seg(p, .06, .2)), '#fff', { rim: '#FF5A1E', al, an: -.06 * d }); }
    const f = seg(p, .42, .5); if (f > 0 && f < 1) { const q = f ** .8, X = lerp(a[0], b[0], q), Y = lerp(a[1], b[1], q); at(X, Y, an - PI / 2, 1, () => blaze(0, 0, U * .34, -1, s, p)); comet(t => mix(a, b, t), q, .75, U * .34, [['#000', 1.2], ['#E8281A', 1], ['#FF7A1E', .74], ['#FFD23C', .46], ['#fff', .2]]); }
    white(u > 0 && u < .08 ? .8 : 0);
    if (u > 0) { const k = out(u * 2.2), gone = seg(u, .55, 1), gy = b[1] + U * .55, C = cell(b);
      for (let i = 0; i < 5; i++) { const e = [-.5, .5, -1.1, 1.2, .05][i], l = C * 1.5; for (let j = -3; j <= 3; j++) { const X = b[0] + cos(e) * l * j / 3, Y = b[1] + sin(e) * l * j / 3 * .8 + C * .2; if (abs(j) / 3 < u * 3) blaze(X, Y, U * .16, U * .42 * (1 - gone), s + i * 9 + j, u + i, { n: 2, o: 2 }); } }
      blaze(b[0], gy, U * 1.75 * k, U * 4.4 * k * (1 - gone * .8), s, u * 1.5, { n: 9, al: 1 - seg(u, .72, 1), o: 4 });
      blaze(b[0], gy + 5, U * 1.2 * k, U * 2.6 * k * (1 - gone * .8), s + 5, u * 1.7 + 1, { n: 6, al: 1 - seg(u, .72, 1), o: 3, C: [['#FF7A1E', 1], ['#FFD23C', .7], ['#FFF6D8', .4]] });
      for (let i = 0; i < 2; i++) ring(b[0], b[1], U * (3.4 - i) * out(seg(u, i * .06, .7)), 9 * (1 - u), i ? '#FFD23C' : '#FF5A1E', 1 - seg(u, .1, .75)); shards(b[0], b[1], U * 2.6, seg(u, .06, .85), ['#FFB03A', '#FF5A1E', '#3A2A24'], s, 16); dust(b[0], b[1] - U * 1.2, U * 1.7, seg(u, .5, 1), '#4A3D3A', s, 9); }
  });
  // 斩断世界的斩击：整个画面从中间裂开一条缝，缝里是黑的
  def('world', 1450, .46, (a, b, p, x, s) => {
    const U = big(b), an = angOf(a, b), nx = -sin(an), ny = cos(an), ux = cos(an), uy = sin(an), F = W + H, RED = '#FF3B30', q = seg(p, .2, .3), op = back(seg(p, .42, .54)) * (1 - seg(p, .76, .95) ** 2), R = rng(s); night(.66 * min(1, p * 6) * (1 - seg(p, .8, 1)));
    if (p < .24) { const k = seg(p, 0, .2); for (let i = 0; i < 3; i++) ring(a[0], a[1], big(a) * lerp(2.4 - i * .4, .55, k), 3, i % 2 ? '#fff' : RED, k * (1 - seg(p, .18, .24))); }
    const A = [a[0] - ux * U * .2, a[1] - uy * U * .2], E = [A[0] + ux * F * out(q), A[1] + uy * F * out(q)];
    if (q > 0 && op <= 0 && p < .5) { line([A, E], '#000', 6); line([A, E], '#fff', 2.2); }
    if (op > 0) { const n = 13, h = U * .62 * op, P = [], Q = []; for (let i = 0; i <= n; i++) { const t = i / n * F, k = min(1, t / (U * 1.4)), j = (R() - .5) * h * .3; P.push([A[0] + ux * t + nx * (h * k + j), A[1] + uy * t + ny * (h * k + j)]); Q.unshift([A[0] + ux * t - nx * (h * k - j), A[1] + uy * t - ny * (h * k - j)]); } const Z = P.concat(Q); poly(Z, '#000', RED, 11); poly(Z, '#05020C', '#fff', 3.4);
      g.save(); g.beginPath(); Z.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.clip(); for (let i = 0; i < 46; i++) { const t = R() * F * .75, o = (R() - .5) * 2 * h; oval(A[0] + ux * t + nx * o, A[1] + uy * t + ny * o, 1 + R() * 1.6, 1 + R() * 1.6, i % 4 ? '#fff' : '#FF9AA8'); } for (let i = 0; i < 5; i++) { const t = R() * F * .6, o = (R() - .5) * h; line([[A[0] + ux * t, A[1] + uy * t + o], [A[0] + ux * (t + U * 1.6), A[1] + uy * (t + U * 1.6) + o]], 'rgba(150,40,90,.7)', 3); } g.restore(); }
    blood(b[0], b[1], U * 1.7, seg(p, .46, 1), '#C8102E', s, 18); if (op > 0) { for (const m of [-1, 1]) { g.save(); g.translate(b[0] + nx * m * U * .34 * op, b[1] + ny * m * U * .34 * op); g.rotate(an); g.beginPath(); g.rect(-U * 2, m > 0 ? 0 : -U * 2, U * 4, U * 2); g.clip(); g.rotate(-an); mug(TO, ux * m * U * .16 * op, uy * m * U * .16 * op, FACE * b[2]); g.restore(); } }
    white(p > .42 && p < .455 ? .85 : 0); const v = seg(p, .44, 1); if (v > 0) for (let i = 0; i < 16; i++) { const t = R() * F * .6, m = R() < .5 ? -1 : 1, D = U * (.6 + R() * 1.3) * out(v), X = A[0] + ux * t + nx * m * D, Y = A[1] + uy * t + ny * m * D, k = R() * 6 + v * 3, r = U * (.05 + R() * .09) * (1 - v ** 3); poly([spin(X, Y, r * 2, k), spin(X, Y, r, k + 2), spin(X, Y, r * 1.3, k + 4)], i % 2 ? '#fff' : '#2A1230', '#000', 3); }
  });
  raw({
    // 开：先拉弓，一支火箭飞过去，落地以后烧成一片
    fire(a, b, p, c, z, s) {
      const d = Math.sign(b[0] - a[0]) || 1, dx = b[0] - a[0], dy = b[1] - a[1], an = Math.atan2(dy, dx), w = b[2];
      if (p < .34) {
        const q = out(p / .3), k = a[2] * 1.15, x = a[0] + d * 30 * k, y = a[1]; g.save(); g.translate(x, y); g.rotate(an);
        for (const [l, f] of [[15, '#000'], [8, '#FF7A1E'], [3, '#FFE9A8']]) { g.beginPath(); g.arc(-12 * k, 0, 52 * k, -1.15, 1.15); g.strokeStyle = f; g.lineWidth = l; g.stroke(); }
        for (const [l, f] of [[7, '#000'], [2.4, '#FFE9A8']]) line([[10 * k, -47 * k], [(6 - 46 * q) * k, 0], [10 * k, 47 * k]], f, l);
        for (const [l, f] of [[17, '#000'], [10, '#FF7A1E'], [4, '#fff']]) line([[(6 - 46 * q) * k, 0], [58 * k, 0]], f, l); poly(star(58 * k, 0, (16 + 12 * q) * k, 9, s + Math.floor(p * 40)), '#FF7A1E', '#000', 5); g.restore();
      } else if (p < .48) {
        const q = (p - .34) / .14, h = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], t = [lerp(a[0], b[0], Math.max(0, q - .5)), lerp(a[1], b[1], Math.max(0, q - .5))]; line([t, h], '#000', 30 * w); line([t, h], '#FF7A1E', 20 * w); line([t, h], '#fff', 7 * w); poly(star(h[0], h[1], 34 * w, 9, s + Math.floor(p * 60)), '#FFB03A', '#000', 5);
      }
      const u = (p - .47) / .53; if (u <= 0) return;
      g.globalAlpha = .5 * (1 - u); g.fillStyle = '#FF4A12'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; boom(b[0], b[1], 128 * z * w, u, '#FF7A1E', s); ring(b[0], b[1], 210 * w * out(u), 15 * (1 - u), '#FFD27A', 1 - u);
      const R = rng(s + 9); for (let i = 0; i < 30; i++) { const o = R() * .45, q = (u - o) / (1 - o), x = b[0] + (R() - .5) * 230 * w, h = (46 + R() * 86) * w; if (q <= 0) continue; const y = b[1] + 62 * w - q * h * .7, m = (12 + h * .17) * (1 - q), t = Math.sin(q * 9 + i) * 9; poly([[x - m, y], [x + t, y - h * (1 - q * .35)], [x + m, y], [x, y + m]], i % 3 ? (i % 2 ? '#FF7A1E' : '#FF3B12') : '#FFE9A8', '#000', 5 * (1 - q)); }
    },
  });
  mo('shrine', (x, y, z, k, al, c) => veil(al, () => { for (const e of [-.7, .7]) blade(x, y, k + e, z * .62, 1, 0, c, .16); }));
});
// 看不见的刀把天地切成一条一条
Realm.add('cut', ({ wash, disc, dots }) => {
  function wash2(g, W, H) { const l = g.createLinearGradient(0, H * .625, 0, H); l.addColorStop(0, '#8E0F10'); l.addColorStop(1, '#0A0001'); g.fillStyle = l; g.fillRect(0, H * .625, W, H); }
  return {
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
};
});
