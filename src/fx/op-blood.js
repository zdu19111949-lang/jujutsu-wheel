// 赤血操术自己动手的那几招：凝血珠、拐弯的穿血、一颗接一颗的超新星
ArtFx.add('op-blood', K => {
  const { TAU, out, lerp, rng, seg, poly, star, ring, white, spin, tape, splat, night, sin, min, max, PI, def, mix, disc } = K; let g; K.live(v => ({ g } = v));
  const C = '#E0142E';
  const bead = (x, y, r) => { if (r < .6) return; disc(x, y, r, C, 3); disc(x - r * .3, y - r * .35, r * .3, '#FFD0D5', 0); };
  def('opbead', 620, .7, (a, b, p, x, s) => {
    const d = (x.P[0] || [0, 0, 1, 60])[3], keep = x.keep || 0, L = x.P, me = L.length === 1 && Math.hypot(L[0][0] - a[0], L[0][1] - a[1]) < d * .3; splat(a[0], a[1], d * .8, seg(p, 0, .5), C, s, 9);
    if (!me) for (const [i, q] of L.entries()) { const t = seg(p, .08 + i * .06, .64 + i * .06), e = t * t * (3 - 2 * t), X = lerp(a[0], q[0], e), Y = lerp(a[1], q[1], e) - sin(e * PI) * d * .9; if (t <= 0) continue; if (t < 1) tape([[lerp(a[0], q[0], max(0, e - .2)), lerp(a[1], q[1], max(0, e - .2)) - sin(max(0, e - .2) * PI) * d * .9], [X, Y]], 1, d * .2, C, '#000', 1.5); bead(X, Y, d * .2 * (t < 1 ? 1 : 1 + .25 * sin(seg(p, .7, .95) * PI))); if (t >= 1) ring(q[0], q[1], d * .7 * out(seg(p, .7, 1)), 5 * (1 - p), '#FF8D98', 1 - p); }
    for (let i = 0; i < keep; i++) { const k = i / keep * TAU + p * 5, r = d * lerp(1.5, .78, out(seg(p, 0, .6))), [X, Y] = spin(a[0], a[1], r, k); tape(Array.from({ length: 6 }, (_, j) => spin(a[0], a[1], r, k - .5 * (1 - j / 5))), .5, d * .15, C, '#000', 1.2); bead(X, Y, d * .17 * out(seg(p, .05, .3))); }
  });
  // 穿血：压成细细一线，照着画好的路拐弯
  def('oppierce', 820, .45, (a, b, p, x, s) => {
    const P = x.P, d = P[0][3], n = P.length - 1, w = d * (.2 + .035 * (x.n || 0)), A = P[0], R = rng(s), k0 = Math.atan2(P[1][1] - A[1], P[1][0] - A[0]), F = spin(A[0], A[1], d * .46, k0), L = [F, ...P.slice(1)], E = spin(L[n][0], L[n][1], d * .4, Math.atan2(L[n][1] - L[n - 1][1], L[n][0] - L[n - 1][0])); L[n] = E; night(.42 * min(1, p * 7) * (1 - seg(p, .5, .85)));
    if (p < .4) { const q = p / .38, r = lerp(d * .3, d * .09, min(1, q) ** 2); for (let i = 0; i < 18; i++) { const t = seg(q, R() * .5, .55 + R() * .4), k = R() * TAU, D = (1.5 + R() * .6) * d * (1 - t * t); if (t < 1) tape([spin(...F, D + d * .2, k + t * 3 - .12), spin(...F, D, k + t * 3)], 1, (2 + R() * 4), C, '#000', 1); } disc(F[0], F[1], r * (1 + .1 * sin(p * 90)), C, 3); disc(F[0], F[1], r * .45, '#fff', 0); return; }
    const q = seg(p, .39, .48) * n, v = 1 - seg(p, .62, .84), Q = [L[0]]; for (let i = 1; i <= n; i++) { if (q >= i) Q.push(L[i]); else { Q.push(mix(L[i - 1], L[i], max(0, q - i + 1))); break; } } if (v > 0) { g.lineJoin = g.lineCap = 'round'; for (const [l, f] of [[w * 1.75, '#000'], [w, C], [w * .36, '#fff']]) { g.beginPath(); Q.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.strokeStyle = f; g.lineWidth = l * v; g.stroke(); } for (let i = 1; i < Q.length - 1; i++) { const u = seg(p, .44, .75); ring(Q[i][0], Q[i][1], d * .55 * out(u), 5 * (1 - u), '#FF8D98', 1 - u); } }
    white(p < .43 ? .5 : 0); const u = seg(p, .46, 1); splat(E[0], E[1], d * 1.1, u, C, s, 14); for (const i of P.keys()) if (i && i % 2) splat(P[i][0], P[i][1], d * .7, u, C, s + i, 7);
  });
  // 一颗血珠炸开，尖刺往四面八方扎
  def('opnova', 500, .35, (a, b, p, x, s) => {
    const [X, Y, , d] = x.P[0], sh = seg(p, .05, .3), u = seg(p, .3, 1); if (u <= 0) { bead(X, Y, d * .22 * (1 - .5 * sh) * (1 + .1 * sin(p * 60))); ring(X, Y, d * (.9 - .6 * sh), 3, '#FF8D98', sh); return; }
    white(u < .1 ? .16 : 0); for (let i = 0; i < 12; i++) { const k = i / 12 * TAU + s % 5, l = d * (i % 2 ? 1.1 : 1.62) * out(u * 1.7); tape([spin(X, Y, l * .28 + d * .5 * u, k), spin(X, Y, l, k)], d * .24 * (1 - u), .5, C, '#000', 2); } poly(star(X, Y, d * .5 * (1 - u), 9, s), '#fff', '#000', 4); ring(X, Y, d * 1.7 * out(u), 9 * (1 - u), '#FF5C6C', 1 - u); splat(X, Y, d * 1.5, u, C, s + 3, 13);
  });
});
