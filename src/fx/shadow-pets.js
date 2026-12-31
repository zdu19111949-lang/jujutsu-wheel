// 十种影法术里式神自己的招
ArtFx.add('shadow-pets', K => {
  const { TAU, out, lerp, rng, seg, poly, ring, fork, jolt, white, spin, beast, tape, splat, rays, puff, crack, aim, slash, pool, lunge, RIM, raw, back, big, arc, coil } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  raw({
    // 玉犬：狗头张着嘴扑过来，一口合上，咬住了还甩两下。x 是 w 白、b 黑、h 浑
    bite(a, b, p, c, z, s, x) {
      const big = x === 'h', w = b[2] * (big ? 1.25 : 1), hitting = p > .3 && p < .62;
      if (x !== 'n') lunge(big ? 'k_dog_h' : x === 'b' ? 'k_dog_b' : 'k_dog', a, b, p, { hit: .3, back: .6, off: 46, arc: 30, r: big ? 56 : 42, wag: hitting ? Math.sin(p * 90) * 5 : 0 });
      // 两排牙在对手身上合上
      const shut = seg(p, .24, .36) ** 2, al = seg(p, .2, .24) * (1 - seg(p, .6, .76)); if (al > 0) { g.globalAlpha = al; for (const m of [-1, 1]) { const Y = b[1] + m * lerp(58, 9, shut) * w; const P = [[b[0] - 36 * w, Y + m * 19 * w]]; for (let i = 0; i <= 8; i++) P.push([b[0] + (-31 + i * 7.75) * w, Y + m * (i % 2 ? -2 : 12) * w - m * (1 - Math.abs(i / 4 - 1)) * 5 * w]); P.push([b[0] + 36 * w, Y + m * 19 * w]); poly(P, '#F6F2E6', '#000', 6); } g.globalAlpha = 1; }
      const u = seg(p, .36, 1); splat(b[0], b[1], (big ? 128 : 92) * b[2] * z, u, '#FF2A2A', s, big ? 20 : 12); if (big) rays(b[0], b[1], 120 * b[2], u, '#F6F2E6', s);
    },
    // 虎葬、颚吐：虎头在后面一闪，三道弯爪痕一道接一道撕下来
    claw(a, b, p, c, z, s, x) {
      c = x === 'k_agito' ? '#FFE36B' : '#FF7A3C'; const d = aim(a, b)[0], w = b[2] * Math.min(1.25, z);
      if (x) lunge(x, a, b, p, { hit: .2, back: .6, off: 56, arc: 22, r: 44 });
      for (let i = -1; i < 2; i++) { const t = .16 + (i + 1) * .055, q = out(seg(p, t, t + .16)), f = 1 - seg(p, .56, .82); if (q <= 0 || f <= 0) continue; slash(b[0] + i * 23 * w * d, b[1] + i * 7 * w, Math.PI * .5 + d * .5, (76 - Math.abs(i) * 11) * w, 8 * w * f, 24 * w * d, q, c); }
      const u = seg(p, .3, .95); splat(b[0], b[1], 104 * w, u, '#FF2A2A', s, 14); if (x === 'k_agito' && p < .72) for (let i = 0; i < 3; i++) jolt(fork(spin(b[0], b[1], 30 * w, i * 2.1 + s), spin(b[0], b[1], 98 * w, i * 2.1 + s + .5), s + i + Math.floor(p * 26) * 3, 30, 6), c, .8 * (1 - p));
    },
    // 虾蟆：舌头甩出去，在对手身上绕三圈，绷直了往回一拽
    tongue(a, b, p, c, z, s) {
      const q = out(seg(p, 0, .24)), pull = seg(p, .5, .6), back = seg(p, .72, .95), t = q * (1 - back), sag = (1 - pull) * 34 * a[2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, d = aim(a, b)[0], jerk = -d * 9 * Math.sin(pull * Math.PI);
      if (t > .02) { const P = Array.from({ length: 17 }, (_, i) => { const m = i / 16 * t, o = Math.sin(i / 16 * TAU * 1.1 + p * 16) * sag * Math.sin(i / 16 * Math.PI); return [lerp(a[0], b[0] - d * 34 * b[2], m) + nx * o, lerp(a[1], b[1], m) + ny * o]; }); tape(P, 11 * a[2] + 4, 13 * b[2], '#FF6F91', '', 1); tape(P.map(v => [v[0], v[1] - 2]), 3, 4, '#FFC6D4', '', 0); if (q < 1) { const e = P[16]; for (const [r, f] of [[15, '#000'], [11, '#FF6F91'], [4, '#FFC6D4']]) { g.beginPath(); g.arc(e[0], e[1], r * b[2], 0, TAU); g.fillStyle = f; g.fill(); } } }
      const al = 1 - back; g.globalAlpha = al; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const m = out(seg(p, .22 + i * .07, .34 + i * .07)); if (m <= 0) continue; const y = b[1] + (i - 1) * 21 * b[2], rx = (50 - 5 * pull) * b[2]; for (const [w, f] of [[19, '#000'], [13, i % 2 ? '#F45C82' : '#FF6F91'], [3, '#FFC6D4']]) { g.beginPath(); g.ellipse(b[0] + jerk, y, rx, 13 * b[2], .14 * d, d > 0 ? Math.PI : 0, d > 0 ? Math.PI - Math.PI * m : Math.PI * m, d > 0); g.strokeStyle = f; g.lineWidth = w * b[2]; g.stroke(); } } g.globalAlpha = 1;
      splat(b[0], b[1], 84 * b[2], seg(p, .52, .95), '#FFB3C7', s, 10);
    },
    // 大蛇：从脚底下盘上来，一圈比一圈紧，最后蛇头从上面咬下来
    coil(a, b, p, c, z, s) {
      const T = 3, u = out(seg(p, 0, .5)) * T, R = 58 * b[2] * (1.1 - .16 * out(seg(p, .5, .62))), al = 1 - seg(p, .84, 1), yy = t => b[1] + R * (.86 - 1.42 * t / T), w = 17 * b[2], arc = (i, back) => { const m = Math.min(1, back ? (u - i) * 2 : (u - i) * 2 - 1); if (m <= 0) return; const y = yy(i + (back ? .25 : .75)); for (const [lw, f, D] of [[w + 7, '#000'], [w, back ? '#6E669A' : '#D9D2F2'], back ? null : [w * .34, '#8E86B8', [5, 7]]].filter(Boolean)) { g.beginPath(); if (D) g.setLineDash(D); g.ellipse(b[0], y, R, R * .24, -.12, back ? 0 : Math.PI, back ? -Math.PI * m : Math.PI - Math.PI * m, true); g.strokeStyle = f; g.lineWidth = lw; g.lineCap = D ? 'butt' : 'round'; g.stroke(); g.setLineDash([]); } };
      g.globalAlpha = al; pool(b[0], b[1] + 60 * b[2], 78 * b[2] * out(p * 5), al); g.globalAlpha = al;
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(b[0], b[1], 50 * b[2], 0, TAU, true); g.clip('evenodd'); for (let i = 0; i < T; i++) arc(i, 1); g.restore(); g.globalAlpha = al; for (let i = 0; i < T; i++) arc(i, 0); g.globalAlpha = 1;
      const d = aim(a, b)[0], k = seg(p, .6, .68), t = out(seg(p, .34, .56)) * (1 - out(seg(p, .72, .92))); beast('k_orochi', lerp(a[0], b[0] - d * 14 * b[2], t), lerp(a[1], b[1] - (74 - 34 * k) * b[2], t), lerp(a[2] * 52, 38 * b[2], t) / .78, { d, al: 1 - seg(p, .93, 1) });
      const v = seg(p, .66, 1); splat(b[0], b[1] - 20 * b[2], 90 * b[2], v, '#FF2A2A', s, 11); rays(b[0], b[1], 100 * b[2], v, '#D9D2F2', s, 10);
    },
    // 脱兔：一大群兔子一浪一浪地蹦过去，撞上就弹开
    hop(a, b, p, c, z, s, x) {
      const R = rng(s), d = aim(a, b)[0], L = Array.from({ length: 10 + 5 * (+x || 0) }, () => [R() * .42, (R() - .5) * 1.7, 20 + R() * 34, .7 + R() * .55, R()]).sort((m, n) => m[1] - n[1]);
      for (const [t0, lane, hi, sz, v] of L) { const q = seg(p, t0, t0 + .4); if (q <= 0 || q >= 1) continue; const e = q * 1.16, X = t => lerp(a[0] - d * 20, b[0], t), Y = t => lerp(a[1], b[1], Math.min(1, t)) + lane * 40 * b[2] + 16 - Math.abs(Math.sin(t * Math.PI * 2.5)) * hi, hit = e > 1, x0 = hit ? b[0] - d * (e - 1) * 300 : X(e), y0 = hit ? Y(1) - Math.sin((e - 1) / .16 * Math.PI) * 26 : Y(e), an = hit ? -d * (e - 1) * 14 : Math.atan2(Y(e + .01) - Y(e), Math.abs(X(e + .01) - X(e)) || 1) * d * .7; beast('k_hare', x0, y0, 30 * sz * b[2], { d, an, fill: '#F6F2E6', rim: '#9A93B5', eye: '#E0142E', al: 1 - seg(q, .92, 1) }); }
      for (let i = 0; i < 3; i++) puff(b[0], b[1] + (34 - i * 26) * b[2], 58 * b[2], seg(p, .34 + i * .14, .72 + i * .14), '#E9E4F0', s + i, 6);
    },
    // 鵺：从天上收着翅膀砸下来，带下来一道雷
    dive(a, b, p, c, z, s) {
      const Y = '#FFE36B', n = Math.floor(p * 26);
      if (p > .28 && p < .7) for (let i = 0; i < 3; i++) jolt(fork([b[0] + (i - 1) * 46, -20], [b[0] + (i - 1) * 9, b[1]], s + n * 7 + i * 31, 60, 9), Y, (i === 1 ? 1.5 : .7) * (1 - seg(p, .28, .7)));
      lunge('k_nue', a, b, p, { hit: .3, back: .58, ease: 1.6, arc: 120, dy: -18, r: 42 });
      white(p > .28 && p < .33 ? .5 : 0); const u = seg(p, .3, 1); rays(b[0], b[1], 116 * b[2], u, Y, s, 16); if (u > 0 && u < .75) for (let i = 0; i < 4; i++) jolt(fork(spin(b[0], b[1], 42 * b[2], i * 1.57 + n), spin(b[0], b[1], 82 * b[2], i * 1.57 + n + .5), s + i * 9 + n, 22, 4), Y, .6 * (1 - u));
    },
    // 满象的大水：一道卷着头的浪推过整个场子
    flood(a, b, p, c, z, s) {
      const d = aim(a, b)[0], gy = b[1] + 66 * b[2], h = 158 * b[2] * Math.sin(Math.min(1, .3 + p * 1.1) * Math.PI * .62), len = 300 * b[2] + W * .35, X = (d > 0 ? -60 : W + 60) + d * (W + len + 90) * (p ** .92), w = (m, o) => { g.beginPath(); g.moveTo(-len, 0); g.bezierCurveTo(-len * .7, -h * .16 * m, -len * .55, -h * .5 * m, -h * .62 - o, -h * .92 * m); g.bezierCurveTo(-h * .3 - o, -h * 1.12 * m, h * .22 - o, -h * 1.02 * m, h * .3 - o, -h * .56 * m); g.bezierCurveTo(h * .1 - o, -h * .82 * m, -h * .22 - o, -h * .66 * m, -h * .16 - o, -h * .36 * m); g.bezierCurveTo(-h * .12 - o, -h * .14 * m, h * .06 - o, -h * .04, h * .34 - o, 0); g.closePath(); };
      if (h <= 0) return; g.save(); g.translate(X, gy); g.scale(d, 1); g.lineJoin = 'round'; w(1, 0); g.strokeStyle = '#000'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#1F55C9'; g.fill(); w(.8, h * .17); g.fillStyle = '#3E8BEF'; g.fill(); w(.56, h * .34); g.fillStyle = '#8CC8FF'; g.fill();
      const R = rng(s), F = [[.3, -.56, .1], [.27, -.7, .11], [.18, -.85, .12], [.04, -.98, .12], [-.14, -1.03, .11], [-.33, -1.02, .1], [-.52, -.95, .08], [.2, -.5, .07], [.06, -.63, .06]]; for (const [m, f] of [[4, '#000'], [0, '#F2FAFF']]) for (const [fx, fy, r] of F) { g.beginPath(); g.arc(fx * h, fy * h, r * h * (.85 + .2 * Math.sin(p * 30 + fx * 9)) + m, 0, TAU); g.fillStyle = f; g.fill(); }
      for (let i = 0; i < 14; i++) { const t = (R() + p * 2.4) % 1; g.beginPath(); g.arc((.1 + R() * .7) * h + t * 34, -h * (.6 + R() * .55) + t * t * h * .7, (1.5 + R() * 4) * (1 - t * .6), 0, TAU); g.fillStyle = i % 2 ? '#8CC8FF' : '#F2FAFF'; g.fill(); } g.restore();
      const t = seg((X - b[0]) * d, -20, 260 * b[2]); splat(b[0], b[1], 120 * b[2], t, '#8CC8FF', s, 16);
    },
    // 满象整只从天上砸下来
    stomp(a, b, p, c, z, s, x) {
      x = x === 'k_toad' ? x : 'k_elephant'; const col = RIM[x];
      const q = seg(p, 0, .28) ** 2.2, sq = Math.sin(seg(p, .28, .5) * Math.PI), al = 1 - seg(p, .62, .8), gy = b[1] + 58 * b[2], r = 88 * b[2]; g.globalAlpha = .5 * q * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(b[0], gy, r * (.3 + .7 * q), 13 * b[2], 0, 0, TAU); g.fill(); g.globalAlpha = 1;
      crack(b[0], gy, 170 * b[2], seg(p, .28, 1), '#6FB7FF', s, 9);
      lunge(x, a, b, p, { hit: .28, back: .62, ease: 1.5, arc: 150, dy: -6, r: x === 'k_toad' ? 44 : 56, sink: sq * 20 * b[2], w: 1 + .22 * sq, h: 1 - .26 * sq }); puff(b[0], gy, 150 * b[2], seg(p, .28, .9), '#CFE6FF', s, 13); splat(b[0], gy - 10, 150 * b[2], seg(p, .28, .95), '#6FB7FF', s, 20);
    },
    // 贯牛、圆鹿：低着头撞过来，顶着人往前推
    charge(a, b, p, c, z, s, x) {
      const deer = x === 'k_deer', id = deer ? 'k_deer' : 'k_ox', col = RIM[id], [d, an] = aim(a, b), q = seg(p, 0, .3) ** 2.4, hit = seg(p, .3, .4), al = 1 - seg(p, .6, .78), r = 62 * b[2], X = lerp(a[0], b[0] - d * r * .5, q) + d * 13 * out(hit) * b[2], Y = lerp(a[1], b[1], q), gy = Y + 52 * b[2];
      if (p < .34) { for (let i = -4; i < 5; i++) { const o = i * 13 * b[2], l = (70 + (i * i * 37) % 90) * (.3 + q); tape([[X - d * (l + 40), Y + o - (Y - a[1]) * .1], [X - d * 26, Y + o]], .5, 5, i % 2 ? '#fff' : col, '', 1); } for (let i = 0; i < 4; i++) { const t = q - i * .2; if (t > 0) puff(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 50 * b[2], 30 * b[2], .2 + i * .2, '#D8CBB8', s + i, 5); } }
      const u = seg(p, .3, 1); crack(b[0], b[1] + 56 * b[2], 150 * b[2] * (deer ? .7 : 1), u, col, s, 9); if (deer && u > 0) for (let i = 0; i < 3; i++) ring(b[0], b[1], 130 * b[2] * out(u * 1.3 - i * .15), 7 * (1 - u), i % 2 ? '#fff' : col, u * 1.3 > i * .15 ? 1 - u : 0);
      lunge(id, a, b, p, { hit: .3, back: .58, ease: 2.4, off: 40 - 13 * out(hit), r: 44, w: 1 - .2 * Math.sin(hit * Math.PI) }); white(p > .3 && p < .345 ? .55 : 0); rays(b[0], b[1], (deer ? 104 : 140) * b[2], u, deer ? col : '#FFE1B0', s, 18); puff(b[0], b[1] + 56 * b[2], 110 * b[2], seg(p, .34, .95), '#D8CBB8', s, 10);
    },
  });
});
