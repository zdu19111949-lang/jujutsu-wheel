// 邪去侮之梯自己动手的那几招：照住一整列的光柱、飞起来换个地方
ArtFx.add('op-ladder', K => {
  const { TAU, out, lerp, rng, seg, poly, ring, line, white, night, sin, cos, min, max, PI, def, mug, io, back, at, veil, oval, dust, sprite, put, cover, FACE } = K; let g, WHO; K.live(v => ({ g, WHO } = v));
  sprite('ladwing', [['M-46 20C-40-20-10-44 50-46C44-34 34-28 26-26C36-24 38-20 40-16C30-10 20-8 12-8C20-4 22 0 22 6C10 10 0 10-8 8C-4 14-4 18-6 24C-18 26-34 26-46 20Z', '#FFFDF4'], ['M-34 12C-24-12 0-28 26-34M-28 16C-16 2 4-8 24-14M-24 20C-16 12-4 6 8 4', 0, '#D8C98A', 3]]);
  const HOLY = '#FFE9A0', wings = (x, y, z, op, f, al = 1) => { if (op <= .02) return; for (const m of [-1, 1]) at(x + m * z * .2, y - z * .1, m * (-.15 + f), 1, () => put('ladwing', m * z * .62 * op, -z * .22 * op, z * 1.3 * op, { flip: m < 0, al, o: 2.8 })); };
  // 光柱从天上落到一整列上，横档一级一级往下走。tick 是每一轮挪过去的那一下
  def('opshaft', 1700, .46, (a, b, p, x, s) => {
    const R = x.R || x.P, d = R[0][3], X0 = min(...R.map(q => q[0])) - d * .5, X1 = max(...R.map(q => q[0])) + d * .5, cx = (X0 + X1) / 2, w = X1 - X0, Y1 = max(...R.map(q => q[1])) + d * .52, tick = x.o === 'tick', q = tick ? out(seg(p, .04, .3)) : seg(p, .3, .43) ** 1.5, f = seg(p, tick ? .6 : .84, 1), al = 1 - f, r = rng(s), me = x.P?.[0]; night((tick ? .34 : .74) * min(1, p * 5) * (1 - f));
    if (!tick && me) { const z = a[2] * 104; wings(me[0], me[1], z, back(seg(p, .02, .16)) * (1 - seg(p, .88, .98)), sin(p * 20) * .12); oval(me[0], me[1] - z * .74, z * .34, z * .1, '', '#000', 7); oval(me[0], me[1] - z * .74, z * .34, z * .1, '', HOLY, 3.6); }
    if (!tick && p > .08 && p < .5) { const t = out(seg(p, .08, .32)), y = max(26, Y1 - d * 6.6); veil(1 - seg(p, .42, .5), () => { for (let i = 0; i < 3; i++) oval(cx, y + i * 4, w * (.95 - i * .22) * t, w * (.2 - i * .045) * t, '', i % 2 ? '#fff' : HOLY, 5 - i); for (let i = 0; i < 16; i++) { const k = i / 16 * TAU + p * 3; line([[cx + cos(k) * w * .8 * t, y + sin(k) * w * .17 * t], [cx + cos(k) * w * 1.15 * t, y + sin(k) * w * .24 * t]], HOLY, 3); } }); }
    if (q > 0 && al > 0) veil(al, () => {
      const Y = lerp(-20, Y1, q), box = (m, c, o) => { g.save(); g.globalAlpha *= o; g.fillStyle = c; g.beginPath(); g.moveTo(cx - w * .5 * m, -20); g.lineTo(cx + w * .5 * m, -20); g.lineTo(cx + w * .5 * m, Y); g.quadraticCurveTo(cx, Y + d * .16 * m, cx - w * .5 * m, Y); g.closePath(); g.fill(); g.restore(); }; box(1.1, '#000', .5); box(1, HOLY, .66); box(.74, '#fff', .6); box(.4, '#fff', .9);
      for (const m of [-1, 1]) line([[cx + m * w * .38, -20], [cx + m * w * .38, Y]], '#C9A23A', 5); for (let i = 0; i < 9; i++) { const t = (p * (tick ? 1.8 : 1.5) + i / 9) % 1, y = lerp(-10, Y1, t); if (y < Y) { line([[cx - w * .38, y], [cx + w * .38, y]], '#8A661C', 8); line([[cx - w * .38, y], [cx + w * .38, y]], '#FFF6D0', 4.4); } }
    });
    white(!tick && p > .42 && p < .47 ? .6 : 0); const u = seg(p, tick ? .3 : .44, 1); if (u > 0 && u < 1) { oval(cx, Y1 - d * .05, w * (.5 + .7 * out(u)), d * (.14 + .2 * out(u)), '', HOLY, 7 * (1 - u)); dust(cx, Y1, w * .8, u, '#FFF6D8', s, 9);
      // 被光抹掉的东西碎成一格一格的白方块往上飘
      for (let i = 0; i < (tick ? 10 : 22); i++) { const X = X0 + r() * w, Y = lerp(Y1 - d * 5.6, Y1, r()), t = (u * 1.3 + r() * .5) % 1, z = d * (.06 + r() * .09) * (1 - t); if (z > 1) veil(al * (1 - t), () => poly([[X - z, Y - t * d - z], [X + z, Y - t * d - z], [X + z, Y - t * d + z], [X - z, Y - t * d + z]], i % 3 ? '#fff' : HOLY, '#000', 2.4)); } }
  });
  // 展翅：带着人画一道弧线飞过去
  def('opwing', 760, .72, (a, b, p, x, s) => {
    const A = x.P[0], B = x.P[1] || A, d = A[3], z = a[2] * 104, q = io(seg(p, .1, .7)), X = lerp(A[0], B[0], q), Y = lerp(A[1], B[1], q) - sin(q * PI) * d * 1.5, al = 1 - seg(p, .9, 1), r = rng(s); night(.24 * min(1, p * 8) * (1 - seg(p, .7, 1)));
    for (let i = 0; i < 12; i++) { const t = r() * q, FX = lerp(A[0], B[0], t) + (r() - .5) * d * .7, FY = lerp(A[1], B[1], t) - sin(t * PI) * d * 1.5 + (p - t * .6) * d * 1.1, k = seg(p, t * .6, t * .6 + .5); if (k > 0 && k < 1) veil(1 - k, () => at(FX, FY, sin(p * 9 + i) * .9, 1, () => { oval(0, 0, d * .15, d * .05, '#FFFDF4', '#000', 3); line([[-d * .13, 0], [d * .13, 0]], '#D8C98A', 2); })); }
    if (p < .72) { cover(a); oval(lerp(A[0], B[0], q), lerp(A[1], B[1], q) + z * .46, z * .34 * (1 - .4 * sin(q * PI)), z * .1, 'rgba(0,0,0,.4)'); wings(X, Y, z, back(seg(p, 0, .12)), sin(p * 34) * .34); mug(WHO, X, Y, FACE * a[2]); }
    const u = seg(p, .7, 1); if (u > 0) { wings(B[0], B[1], z, 1 - seg(p, .8, .96), .1, al); ring(B[0], B[1] + d * .2, d * .95 * out(u), 6 * (1 - u), HOLY, 1 - u); dust(B[0], B[1] + d * .42, d * .6, u, '#FFF6D8', s, 7); }
  });
});
