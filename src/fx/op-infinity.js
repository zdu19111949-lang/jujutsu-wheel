// 无下限咒术自己动手的那几招：留在格子上的苍、一路弹出去的赫、合成的茈
// x.P 是点过的那几格的位置，x.R 是打得到的格子，每个点后面带着大小和一格有多宽
ArtFx.add('op-infinity', K => {
  const { TAU, out, lerp, rng, seg, poly, boom, ring, fork, jolt, white, spin, tape, rays, crack, night, sin, cos, min, max, PI, def, shards } = K; let g, H; K.live(v => ({ g, H } = v));
  const ball = (x, y, r, C) => { if (r <= .5) return; const G = g.createRadialGradient(x - r * .22, y - r * .26, r * .04, x, y, r); C.forEach((k, i) => G.addColorStop(i / (C.length - 1), k)); g.beginPath(); g.arc(x, y, r + max(2.5, r * .07), 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); };
  const BLUE = ['#fff', '#A9C2FF', '#2F4DF0', '#0B1266'], RED = ['#fff', '#FFB0B0', '#FF2B3D', '#5A0010'], VIO = ['#fff', '#F0D9FF', '#B95CFF', '#6A12D6', '#1C0440'];
  // 苍：地上的东西打着旋往那一格里灌，灌满了留下一颗蓝球
  def('opao', 820, .6, (a, b, p, x, s) => {
    const [X, Y, , d] = x.P[0], R = rng(s), on = min(1, p * 7) * (1 - seg(p, .86, 1)); night(.26 * on);
    g.globalAlpha = on * .9; for (let i = 0; i < 2; i++) { const k = (p * 1.6 + i * .5) % 1; ring(X, Y, d * 2.5 * (1 - k), 3.4 * k + .6, i ? '#fff' : '#6E8CFF', k * on); }
    for (let i = 0; i < 24; i++) { const a0 = R() * TAU + p * 5, t = (p * 1.9 + R()) % 1, r = (2.35 * (1 - t) ** 1.35 + .28) * d, sw = .6 + R() * .35, P = Array.from({ length: 6 }, (_, j) => spin(X, Y, r * (1 + .11 * (5 - j)), a0 - sw * (5 - j) / 5 + t * 2.2)); g.globalAlpha = on * min(1, t * 4); tape(P, .5, (2.6 + R() * 5) * (.5 + t) * d / 60, i % 3 ? '#8FA9FF' : '#fff', '', 0); } g.globalAlpha = 1;
    // 被拖着走的人身后拉出一道影子
    for (const q of x.Q || []) { const k = seg(p, .12, .58); if (k > 0 && k < 1) { const A = [lerp(q[0], X, k * .9), lerp(q[1], Y, k * .9)], B = [lerp(q[0], X, k * .4), lerp(q[1], Y, k * .4)]; tape([B, A], 1, 15 * d / 60, '#C7D2FF', '#000', 1.4); } }
    const u = seg(p, .6, 1), r = d * .34 * out(seg(p, 0, .3)) * (1 + .07 * sin(p * 46)) * (u > 0 ? 1 + .35 * sin(u * PI) : 1); ball(X, Y, r, BLUE); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X, Y, r * (1.35 + i * .24), r * (.34 + i * .09), p * 5 + i * 1.05, .3, 4.4); g.strokeStyle = i % 2 ? '#fff' : '#8FB0FF'; g.lineWidth = 2.6 - i * .5; g.stroke(); } if (u > 0) ring(X, Y, d * 1.7 * out(u), 9 * (1 - u), '#8FB0FF', 1 - u);
  });
  // 赫：指尖一点红，射过去把人轰飞
  def('opaka', 760, .55, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || A, d = A[3], an = Math.atan2(B[1] - A[1], B[0] - A[0]), F = spin(A[0], A[1], d * .42, an), R = rng(s), hit = x.Q?.length; night(.34 * min(1, p * 8) * (1 - seg(p, .55, .9)));
    if (p < .34) { const q = p / .34; for (let i = 0; i < 12; i++) { const t = (q * 1.6 + R()) % 1, k = R() * TAU, r = (.95 * (1 - t) + .14) * d; g.globalAlpha = t * min(1, q * 4); tape([spin(...F, r + d * .28, k), spin(...F, r, k + .2)], .5, 3.6, i % 3 ? '#FF2B3D' : '#fff', '', 0); } g.globalAlpha = 1; ball(...F, d * (.07 + .17 * out(q)), RED); return; }
    if (p < .55) { const q = seg(p, .34, .53), H = [lerp(F[0], B[0], q), lerp(F[1], B[1], q)], L = max(0, q - .75), T1 = [lerp(F[0], B[0], L), lerp(F[1], B[1], L)]; tape([T1, [(T1[0] + H[0]) / 2, (T1[1] + H[1]) / 2], H], 3, d * .5, '#FF2B3D', '#000', 2); tape([T1, H], 1, d * .2, '#fff', '', 0); ball(...H, d * .29, RED); }
    const u = seg(p, .53, 1); if (u <= 0 || !hit) return; white(u < .1 ? .5 : 0); for (let i = 0; i < 12; i++) { const k = an + (i / 11 - .5) * 2.1 + (R() - .5) * .14, e = out(u * 1.3), l = (1.5 + R() * 1.5) * d, P = Array.from({ length: 5 }, (_, j) => spin(B[0], B[1], lerp(l * e * .3, l * e, j / 4), k + (j / 4) ** 2 * .4 * (i % 2 ? 1 : -1))); g.globalAlpha = 1 - u ** 2; tape(P, d * .2 * (1 - u), .5, i % 4 ? '#FF2B3D' : '#fff', '#000', 1.5); } g.globalAlpha = 1;
    boom(B[0], B[1], d * 1.05, u, '#FF2B3D', s); for (let i = 0; i < 2; i++) ring(B[0], B[1], (2.1 - i * .6) * d * out(u * 1.2 - i * .1), 11 * (1 - u), i ? '#fff' : '#FF2B3D', u > i * .1 ? 1 - u : 0);
  });
  // 被弹出去的人撞在什么东西上
  def('opslam', 520, .55, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1], d = A[3], an = (x.d || 0) * PI / 4, E = spin(B[0], B[1], d * (x.Q?.[0] ? .5 : .46), an), R = rng(s), q = seg(p, 0, .5);
    if (q < 1) for (let i = 0; i < 9; i++) { const o = (R() - .5) * d * .8, t = min(1, q * 1.4 - R() * .25); if (t <= 0) continue; const P0 = [lerp(A[0], B[0], max(0, t - .5)) - sin(an) * o, lerp(A[1], B[1], max(0, t - .5)) + cos(an) * o], P1 = [lerp(A[0], B[0], t) - sin(an) * o, lerp(A[1], B[1], t) + cos(an) * o]; g.globalAlpha = .9 * (1 - q * .5); tape([P0, P1], .5, 2 + R() * 4, i % 3 ? '#fff' : '#FF8A7A', '#000', 1); } g.globalAlpha = 1;
    const u = seg(p, .5, 1); if (u <= 0) return; white(u < .12 ? .28 : 0); crack(E[0], E[1], d * 1.15, u, '#fff', s, 9); boom(E[0], E[1], d * .8, u, '#FFC23C', s); rays(E[0], E[1], d * 1.25, u, '#FFE9A8', s, 12); if (x.edge) shards(E[0], E[1], d * 1.3, u, ['#8B8578', '#6D675C', '#A79F8F'], s, 12); ring(E[0], E[1], d * 1.5 * out(u), 8 * (1 - u), '#fff', 1 - u);
  });
  // 茈炸开以前把四周的人吸过来
  def('opsuck', 500, .9, (a, b, p, x, s) => {
    const [X, Y, , d] = x.P[0], R = rng(s); night(.5 * min(1, p * 5)); for (let i = 0; i < 34; i++) { const k = R() * TAU, t = min(1, max(0, p * 1.5 - R() * .5)), r0 = (4.3 - R() * 1.2) * d; if (t <= 0 || t >= 1) continue; const e = t * t; tape([spin(X, Y, lerp(r0, d * .2, max(0, e - .24)), k), spin(X, Y, lerp(r0, d * .2, e), k)], .5, 2 + 4 * t, i % 3 ? '#B95CFF' : '#fff', '#000', 1); }
    for (const q of x.Q || []) { const e = p * p; tape([[lerp(q[0], X, e * .5), lerp(q[1], Y, e * .5)], [lerp(q[0], X, e * .92), lerp(q[1], Y, e * .92)]], 1, d * .3, '#E5C8FF', '#000', 1.6); } ball(X, Y, d * (.3 + .25 * p), VIO);
  });
  // 茈从一格炸开：红的蓝的拧成一颗，整块地皮被抹成一个洞
  def('opzi', 1250, .42, (a, b, p, x, s) => {
    const [X, Y, , d] = x.P[0], R = rng(s), fl = Math.floor(p * 34), far = d * 2.55; night(.7 * min(1, p * 7) * (1 - seg(p, .76, 1)));
    if (p < .36) { const q = p / .36, r = d * 1.25 * (1 - q ** 3), k = q * q * 12; for (let i = 6; i; i--) { const m = max(0, q - i * .03), r2 = d * 1.25 * (1 - m ** 3); g.globalAlpha = .08 * (7 - i); for (const [o, f] of [[0, '#4F78FF'], [PI, '#FF2B3D']]) { g.beginPath(); g.arc(...spin(X, Y, r2, m * m * 12 + o), d * .3, 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1; const B = spin(X, Y, r, k), C = spin(X, Y, r, k + PI); ball(...B, d * .32 * out(q * 4), BLUE); ball(...C, d * .32 * out(q * 4), RED); if (q > .5) for (let i = 0; i < 3; i++) jolt(fork(B, C, s + fl * 7 + i * 13, 26, 6), '#B95CFF', .6 * q); return; }
    const e = out(seg(p, .36, .52)), gone = seg(p, .68, 1), r = far * e * (1 - gone ** 2 * .25), al = 1 - gone ** 1.6; white(p < .4 ? .92 : p < .44 ? .4 : 0);
    g.globalAlpha = al; for (const [m, c] of [[1.06, '#000'], [1, '#A23BFF'], [.93, '#fff'], [.87, '#08020F']]) { g.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40 * TAU, w = r * m * (1 + .035 * sin(i * 2.3 + fl) * (1 - gone)); i ? g.lineTo(X + cos(k) * w, Y + sin(k) * w) : g.moveTo(X + cos(k) * w, Y + sin(k) * w); } g.closePath(); g.fillStyle = c; g.fill(); }
    for (let i = 0; i < 26; i++) { const k = R() * TAU + p * 3, t = (p * 2.2 + R()) % 1, q = r * .84 * (1 - t), A = spin(X, Y, q, k + t * 2), B = spin(X, Y, q * 1.22, k + t * 2 - .24); tape([B, A], .5, 2 + 3 * t, i % 3 ? '#B95CFF' : '#fff', '', 0); } ball(X, Y, d * .55 * (1 - gone), VIO);
    for (let i = 0; i < 7; i++) { const k = i * .9 + fl; jolt(fork(spin(X, Y, r * .8, k), spin(X, Y, r * 1.14, k + .4), s + fl * 3 + i, d * .4, 5), i % 2 ? '#FF4B6A' : '#6E8CFF', .8 * (1 - gone)); } g.globalAlpha = 1;
    const u = seg(p, .42, 1); rays(X, Y, far * 1.25, u, '#D9A8FF', s, 20); for (let i = 0; i < 2; i++) ring(X, Y, far * (1.5 - i * .3) * out(u * 1.15), 15 * (1 - u), i ? '#fff' : '#A23BFF', 1 - u); shards(X, Y, far * 1.1, u, ['#3A2A54', '#6A12D6', '#8B8578'], s, 20);
  });
  // 手上合出来的茈：三格宽，从面前一直抹到场边
  def('opzi2', 1500, .5, (a, b, p, x, s) => {
    const A = x.P[0], d = A[3], an = Math.atan2((x.P[1] || A)[1] - A[1], (x.P[1] || A)[0] - A[0]), R = rng(s), fl = Math.floor(p * 36), ux = cos(an), uy = sin(an), nx = -uy, ny = ux, h = d * 1.5, F = [A[0] + ux * d * .55, A[1] + uy * d * .55], L = max(d * 1.6, ...(x.R || []).map(q => (q[0] - A[0]) * ux + (q[1] - A[1]) * uy)) + d * .7, E = [A[0] + ux * L, A[1] + uy * L]; night(.72 * min(1, p * 6) * (1 - seg(p, .8, 1)));
    if (p < .42) { const q = p / .42, r = d * 1.15 * (1 - q ** 3), k = q * q * 11; for (let i = 7; i; i--) { const m = max(0, q - i * .024), r2 = d * 1.15 * (1 - m ** 3); g.globalAlpha = .07 * (8 - i); for (const [o, f] of [[0, '#4F78FF'], [PI, '#FF2B3D']]) { g.beginPath(); g.arc(...spin(...F, r2, m * m * 11 + o), d * .27, 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1; const B = spin(...F, r, k), C = spin(...F, r, k + PI); ball(...B, d * .28 * out(q * 4), BLUE); ball(...C, d * .28 * out(q * 4), RED); if (q > .55) for (let i = 0; i < 3; i++) jolt(fork(B, C, s + fl * 7 + i * 13, 30, 6), '#A23BFF', .5 * q); return; }
    white(p < .46 ? .9 : p < .49 ? .4 : 0); const q = seg(p, .46, .7) ** 1.3, X = lerp(F[0], E[0], q), Y = lerp(F[1], E[1], q), al = 1 - seg(p, .78, 1), w0 = h * .55;
    if (q > 0) { g.globalAlpha = al; for (const [m, f] of [[1.1, '#000'], [1.02, '#A23BFF'], [.94, '#fff'], [.87, '#08020F']]) poly([[F[0] + nx * w0 * m, F[1] + ny * w0 * m], [lerp(F[0], X, .35) + nx * h * m, lerp(F[1], Y, .35) + ny * h * m], [X + nx * h * m, Y + ny * h * m], [X - nx * h * m, Y - ny * h * m], [lerp(F[0], X, .35) - nx * h * m, lerp(F[1], Y, .35) - ny * h * m], [F[0] - nx * w0 * m, F[1] - ny * w0 * m]], f);
      for (let i = 0; i < 20; i++) { const t = R() * q, o = (R() - .5) * 1.5 * h; g.fillStyle = i % 3 ? '#A23BFF' : '#E5C8FF'; g.beginPath(); g.arc(lerp(F[0], E[0], t) + nx * o, lerp(F[1], E[1], t) + ny * o, 1.5 + R() * 3.5, 0, TAU); g.fill(); } for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const t = (i + .5) / 3 * q; jolt(fork([lerp(F[0], E[0], max(0, t - .14)) + nx * m * h, lerp(F[1], E[1], max(0, t - .14)) + ny * m * h], [lerp(F[0], E[0], t + .1) + nx * m * h, lerp(F[1], E[1], t + .1) + ny * m * h], s + fl * 5 + i * 9, 22, 5), m > 0 ? '#FF4B6A' : '#6E8CFF', .7 * al); } g.globalAlpha = 1; }
    if (q < 1) { ball(X, Y, h * .98, VIO); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X, Y, h * (1.14 + i * .13), h * (.32 + i * .1), p * 9 + i, .2, 4.8); g.strokeStyle = i % 2 ? '#fff' : '#D9A8FF'; g.lineWidth = 3; g.stroke(); } }
    const u = seg(p, .6, 1); if (u > 0) { ring(E[0], E[1], h * 2.2 * out(u), 15 * (1 - u), '#A23BFF', 1 - u); rays(E[0], E[1], h * 1.8, u, '#D9A8FF', s, 16); }
  });
});
