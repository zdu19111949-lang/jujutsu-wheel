// 幻兽琥珀自己动手的那几招：飞出去的如意棍、在两头之间走的雷、从天上砸下来的雷、三格宽的电磁波、震碎骨头的吼声、化成雷冲过去
ArtFx.add('op-amber', K => {
  const { TAU, out, lerp, rng, seg, poly, star, boom, ring, line, fork, jolt, white, spin, crack, night, sin, cos, min, max, atan2, floor, PI, def, mix, at, veil, oval, disc, shards, dust } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  const E = '#5CEBFF', GOLD = '#E0A83A', along = (P, t) => { const n = P.length - 1, k = min(n - .0001, max(0, t * n)), i = floor(k); return n < 1 ? [P[0][0], P[0][1]] : mix(P[i], P[i + 1], k - i); };
  // 一根两头包铜的长棍
  const rod = (x, y, L, an, al = 1) => veil(al, () => at(x, y, an, 1, () => { line([[-L, 0], [L, 0]], '#000', 13); line([[-L, 0], [L, 0]], '#F6F2E6', 7.5); for (const m of [-1, 1]) line([[m * L, 0], [m * L * .76, 0]], GOLD, 7.5); }));
  // 棍子打着转飞出去，落地的时候往四周放电
  def('opstaff', 620, .5, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || A, d = A[3], q = seg(p, .02, .5), k = atan2(B[1] - A[1], B[0] - A[0]), L = d * .6, f = floor(p * 30), pos = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sin(t * PI) * d * .5]; night(.26 * min(1, p * 8) * (1 - seg(p, .6, 1)));
    if (q < 1) { const [x0, y0] = pos(q), T = Array.from({ length: 7 }, (_, i) => pos(max(0, q - (6 - i) * .05))); for (let i = 0; i < 6; i++) jolt(fork(T[i], T[i + 1], s + f * 7 + i, d * .16, 3), E, .3 + i * .09); for (let i = 0; i < 2; i++) jolt(fork([x0, y0], spin(x0, y0, d * .8, i * 3 + f), s + f * 5 + i, d * .26, 4), E, .5); for (let i = 2; i >= 0; i--) { const [X, Y] = pos(max(0, q - i * .05)); rod(X, Y, L, k + p * 34 - i * .5, i ? .24 : 1); } return; }
    const u = seg(p, .5, 1), Y = B[1] + d * .28; dust(B[0], Y + d * .1, d * .7, u, '#8A7A80', s, 7); ring(B[0], Y, d * 1.05 * out(u), 7 * (1 - u), E, 1 - u); poly(star(B[0], Y, d * .46 * (1 - u), 8, s), '#fff', '#000', 4); for (let i = 0; i < 6; i++) jolt(fork([B[0], Y], spin(B[0], Y, d * (.4 + .6 * out(u)), i / 6 * TAU + s), s + i * 9 + f * 3, d * .26, 5), E, .8 * (1 - u));
  });
  // 雷在两头之间来回走，w 是三格宽的那种
  def('opvolt', 620, .4, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || A, d = A[3], f = floor(p * 30), go = out(seg(p, .04, .34)), al = 1 - seg(p, .6, 1), wide = (x.w || 1) > 1, n = wide ? 5 : 3, k = atan2(B[1] - A[1], B[0] - A[0]) + PI / 2; night(.44 * min(1, p * 8) * al);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * d * (wide ? .62 : .16), S = [A[0] + cos(k) * o * .3, A[1] + sin(k) * o * .3], M = mix(A, B, go), T = [M[0] + cos(k) * o * (go < .9 ? 1 : .3), M[1] + sin(k) * o * (go < .9 ? 1 : .3)], C = [lerp(S[0], T[0], .5) + cos(k) * o * .7, lerp(S[1], T[1], .5) + sin(k) * o * .7], main = i === (n - 1) / 2; for (const [P, Q, z] of [[S, C, 3], [C, T, 11]]) jolt(fork(P, Q, s + f * 7 + i * 31 + z, d * .34, 6), E, (main ? 1.7 : .95) * al); }
    for (const q of [A, B]) { disc(q[0], q[1], d * (.13 + .05 * sin(p * 90)) * al, '#fff', 3); ring(q[0], q[1], d * (.3 + .4 * out(seg(p, 0, .5))), 5 * al, E, al); }
    const u = seg(p, .36, 1); if (u > 0) for (const [i, q] of (x.Q || []).entries()) { boom(q[0], q[1], d * .6, u, E, s + i); for (let j = 0; j < 4; j++) jolt(fork(q, spin(q[0], q[1], d * .62, j * 1.57 + i + f), s + j * 13 + f * 5, d * .24, 4), E, .7 * (1 - u)); }
  });
  // 从天上直着劈下来的雷，一格一道。n 是电荷有几层，all 是漫天的那一种
  def('opsky', 760, .3, (a, b, p, x, s) => {
    const L = x.P, d = L[0][3], f = floor(p * 28), z = .75 + min(6, x.n || 3) * .13, R = rng(s), t0 = i => x.all ? .2 + .34 * i / max(1, L.length) : .1 + .1 * i / max(1, L.length); night((x.all ? .74 : .5) * min(1, p * 9) * (1 - seg(p, .72, 1)));
    if (x.all) for (let i = 0; i < 12; i++) { const X = R() * W, q = seg(p, R() * .5, R() * .5 + .5), Y = H * (.3 + R() * .6); if (q > 0 && q < .7) jolt(fork([X, -20], [X + (R() - .5) * 80, Y], s + f * 5 + i * 19, 60, 8), E, .7 * (1 - q)); }
    L.forEach((q, i) => {
      const t = t0(i), r = out(seg(p, t, t + .07)), fade = 1 - seg(p, t + .1, t + .42), u = seg(p, t + .06, min(1, t + .56)); if (r > 0 && fade > 0) for (let j = 2; j >= 0; j--) jolt(fork([q[0] + (j - 1) * d * .8, -20], [q[0] + (j - 1) * d * .1, lerp(-20, q[1] + d * .24, r)], s + f * 7 + i * 31 + j * 13, d * .62, 10), E, z * (j === 1 ? 2.1 : .9) * fade);
      if (u > 0) { white(u < .1 ? .3 : 0); boom(q[0], q[1], d * .72 * z, u, E, s + i); crack(q[0], q[1] + d * .25, d * .9 * z, u, E, s + i, 8); ring(q[0], q[1] + d * .2, d * 1.25 * z * out(u), 8 * (1 - u), '#fff', 1 - u); }
    });
  });
  // 电磁波：三格宽的一道光，里头一圈一圈往前推
  def('opwave', 1100, .42, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || A, d = A[3], k = atan2(B[1] - A[1], B[0] - A[0]), far = max(d * 2, ...(x.R || []).map(q => (q[0] - A[0]) * cos(k) + (q[1] - A[1]) * sin(k))) + d * .7, h = d * 1.42, q = out(seg(p, .22, .44)), v = 1 - seg(p, .66, .94), e = lerp(d * .5, far, q), R = rng(s); night(.52 * min(1, p * 7) * (1 - seg(p, .74, 1)));
    if (p < .26) { const c = seg(p, 0, .22), F = spin(A[0], A[1], d * .5, k); for (let i = 0; i < 9; i++) { const j = i / 9 * TAU, r = d * lerp(1.3, .2, (c * 1.4 + i * .11) % 1); jolt(fork(spin(F[0], F[1], r * 1.5, j), spin(F[0], F[1], r, j + .3), s + i + floor(p * 40), d * .16, 4), E, .6); } disc(F[0], F[1], d * .24 * c * (1 + .1 * sin(p * 120)), '#fff', 4); ring(F[0], F[1], d * lerp(1.1, .3, c), 4, E, c); }
    white(p > .22 && p < .27 ? .4 : 0); if (q > 0 && v > 0) at(A[0], A[1], k, 1, () => {
      const z = h * v; for (const [m, c] of [[1.1, '#000'], [1, E], [.74, '#CFF8FF'], [.46, '#fff']]) poly([[d * .34, -d * .13 * m], [d * 1.1, -z * m], [e, -z * m], [e + d * .34 * m, 0], [e, z * m], [d * 1.1, z * m], [d * .34, d * .13 * m]], c);
      for (let i = 0; i < 9; i++) { const t = (i / 9 + p * 2.6) % 1, X = lerp(d * .7, e, t), y = z * min(1, .2 + t * 2.4) * .94; g.beginPath(); g.moveTo(X - y * .2, -y); g.quadraticCurveTo(X + y * .42, 0, X - y * .2, y); g.strokeStyle = i % 3 ? '#1B6B80' : '#000'; g.lineWidth = (i % 3 ? 3 : 5) * v; g.stroke(); }
    });
    const u = seg(p, .46, 1), G = (x.R || []).filter((_, i) => i % 2 === s % 2); if (u > 0 && u < 1) G.forEach((q, i) => { const t = seg(u, i * .03, min(1, .5 + i * .03)), m = 1 - t; if (t > 0 && m > 0) veil(m, () => { const y = q[1] + d * .3 - t * d * .5; poly([[q[0] - d * .16 * m, y], [q[0] - d * .04, y - d * (.5 + R() * .3) * m], [q[0] + d * .05, y - d * .2 * m], [q[0] + d * .15 * m, y - d * .34 * m], [q[0] + d * .17 * m, y]], i % 2 ? '#FF8A1E' : '#FFD24A', '#000', 3.4); }); });
  });
  // 共振：一圈圈抖着的吼声推出去，挨到的人从骨头里裂开
  def('opsonic', 980, .42, (a, b, p, x, s) => {
    const A = x.P[0], d = A[3], far = d * 2.75; night(.42 * min(1, p * 8) * (1 - seg(p, .7, 1)));
    for (let i = 0; i < 8; i++) { const q = seg(p, .06 + i * .055, .48 + i * .055); if (q <= 0 || q >= 1) continue; const r = far * out(q), P = Array.from({ length: 61 }, (_, j) => { const t = j / 60 * TAU; return spin(A[0], A[1], r * (1 + .045 * sin(t * 20 + i * 2 + p * 60)), t); }); veil((1 - q) ** .6, () => { line(P, '#000', 11); line(P, i % 2 ? '#fff' : E, 6); }); }
    const u = seg(p, .38, 1); if (u > 0) for (const [i, q] of (x.Q || []).entries()) { const j = d * .09 * (1 - u) * sin(p * 170 + i); crack(q[0] + j, q[1], d * .95, u, '#fff', s + i, 9); shards(q[0] + j, q[1], d * 1.05, u, ['#F6F2E6', '#D8D2C0', '#fff'], s + i, 11); ring(q[0], q[1], d * .9 * out(u), 6 * (1 - u), E, 1 - u); }
  });
  // 雷速：照着画好的路冲过去，路上留一道雷
  def('opdash', 640, .5, (a, b, p, x, s) => {
    const P = x.P.length > 1 ? x.P : [x.P[0], x.P[0]], d = P[0][3], n = P.length - 1, q = seg(p, .05, .54), al = 1 - seg(p, .68, 1), f = floor(p * 30); night(.36 * min(1, p * 8) * al);
    for (let j = 0; j < 3; j++) { const R = rng(s + j * 17 + f * 3), L = []; for (let i = 0; i <= n * 3; i++) { const t = i / (n * 3); if (t > q) break; const [X, Y] = along(P, t), o = i % 3 ? 1 : .3; L.push([X + (R() - .5) * d * .42 * o, Y + (R() - .5) * d * .42 * o]); } if (L.length > 1) jolt(L, E, (j ? .9 : 1.9) * al); }
    if (q < 1) { const [X, Y] = along(P, q); poly(star(X, Y, d * .6, 9, s + f), E, '#000', 6); poly(star(X, Y, d * .36, 7, s + f + 3), '#fff'); }
    (x.Q || []).forEach((c, i) => { const u = seg(p, .36 + i * .04, 1); if (u <= 0) return; boom(c[0], c[1], d * .6, u, E, s + i); const k = i * 1.3 + .6; for (const m of [-1, 1]) line([spin(c[0], c[1], d * .8 * out(u), k + (m > 0 ? 0 : PI)), c], '#fff', 6 * (1 - u)); });
    const u = seg(p, .54, 1), Z = P[n]; if (u > 0) { ring(Z[0], Z[1], d * .9 * out(u), 6 * (1 - u), E, 1 - u); for (let i = 0; i < 5; i++) jolt(fork(Z, spin(Z[0], Z[1], d * (.35 + .4 * u), i * 1.26 + f), s + i * 7 + f, d * .2, 4), E, .6 * (1 - u)); }
  });
  // 棍子不在手里的时候用的带电的拳头
  def('opfist', 820, .34, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || b, d = A[3], k = atan2(B[1] - A[1], B[0] - A[0]), f = floor(p * 30), R = rng(s); night(.28 * min(1, p * 8) * (1 - seg(p, .7, 1)));
    for (let i = 0; i < 9; i++) { const t = .04 + i * .075, q = seg(p, t, t + .12), u = seg(p, t + .08, t + .34), o = (R() - .5) * d * .7, E0 = [A[0] + cos(k) * d * .3 - sin(k) * o, A[1] + sin(k) * d * .3 + cos(k) * o], E1 = [B[0] - cos(k) * d * .16 - sin(k) * o * .8, B[1] - sin(k) * d * .16 + cos(k) * o * .8]; if (q > 0 && q < 1) { const M = mix(E0, E1, out(q)); line([mix(E0, E1, max(0, out(q) - .5)), M], '#000', d * .28); line([mix(E0, E1, max(0, out(q) - .5)), M], E, d * .17); oval(M[0], M[1], d * .17, d * .15, '#F2C9B0', '#000', 5, k); } if (u > 0 && u < 1) { poly(star(E1[0], E1[1], d * .34 * (1 - u * .6), 8, s + i), i % 2 ? '#fff' : E, '#000', 4); for (let j = 0; j < 2; j++) jolt(fork(E1, spin(E1[0], E1[1], d * .55, i * 1.9 + j * 2.6), s + i * 5 + j + f, d * .2, 4), E, .6 * (1 - u)); } }
  });
});
