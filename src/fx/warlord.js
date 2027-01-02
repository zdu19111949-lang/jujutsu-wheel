// 第六天魔王和沙门信玄：天下布武的朱印、赤备骑兵、缠着火龙的剑、捆人的绳子、风林火山四面旗、吞掉死对头
ArtFx.add('warlord', K => {
  const { TAU, out, lerp, rng, seg, poly, ring, line, fork, jolt, white, spin, splat, puff, night, slash, sin, cos, min, max, abs, PI, def, mug, io, back, hump, big, cell, dirOf, angOf, mix, bz, mid, at, veil, oval, disc, arc, cord, path, txt, spray, rocks, sparks, zone, streak, dust, fissure, smack, sprite, put, blaze, cover, FACE, comet, katana, fireball, den, frac, sky, lamp, land, lanes, lay, fall } = K; let g, W, H, TO; K.live(v => ({ g, W, H, TO } = v));
  const GOLD = '#E9C66B', RED = '#C8202A', NAVY = '#1B2A4E', BLUE = [['#1E3FA8', 1], ['#3F7BE8', .76], ['#9CC8FF', .5], ['#F2FAFF', .26]];
  // 红甲骑兵，朝右跑。两张，一张腿伸开，一张腿收拢
  const HORSE = legs => [
    ['M-12-22V-84H-9V-22Z', '#2A1810'], ['M-12-84H-38C-34-78-40-72-35-66-41-60-34-54-38-48H-12Z', RED], ['M-32-76H-18V-56H-32Z', '#F3E6C4'],
    ['M-36-4C-52-10-62 2-60 18-54 8-46 8-36 8Z', '#1A1416'], ...legs,
    ['M-40 4C-40-12-16-16 4-13 16-12 24-20 32-32L40-50 46-45 49-51 52-43C62-38 72-26 78-15 79-9 72-6 67-9L54-16C50-6 40 2 28 7 14 16-22 16-34 11Z', '#7A4630'], ['M6-13C18-12 26-22 33-33L40-49 30-46C18-38 12-24 0-15Z', '#1A1214'], ['M50-40C60-36 68-26 73-17L67-13C60-20 52-26 46-30Z', '#C8202A'], ['M54-33a2.8 2.8 0 1 0 .1 0Z', '#FFD23C'], ['M70-15C60-10 40-14 22-22', 0, '#F2C23E', 2.6],
    ['M-14-12H12L16 2-4 8-18 2Z', '#8E1220'], ['M-14-14C-16-32-8-42 4-42S18-30 14-12Z', RED], ['M-13-26H15M-14-19H15', 0, '#5A0A14', 3], ['M6-34C18-34 26-30 32-27L30-21C22-24 14-24 6-24Z', '#A3182A'],
    ['M-8-42C-8-56 16-56 16-42L21-38H-13Z', '#22161A'], ['M3-54C-5-62-10-70-7-78-2-69 2-66 4-63 6-66 10-69 15-78 18-70 13-62 5-54Z', '#F2C23E'],
    ['M-30-12 72-37 73-33-29-8Z', '#D8B46A'], ['M70-39 92-40 73-31Z', '#EAF0F8'],
  ];
  sprite('redrider1', HORSE([['M18 4 40 18 52 15 55 21 42 27 12 14ZM10 8 28 27 38 30 35 36 24 33 2 14Z', '#2C1A18'], ['M-26 6-46 22-58 19-60 26-45 31-18 14ZM-18 10-34 30-44 34-41 39-29 36-8 14Z', '#2C1A18']]));
  sprite('redrider2', HORSE([['M20 6 26 24 16 33 20 38 34 26 28 2ZM8 10 10 27 1 34 5 39 18 30 18 8Z', '#2C1A18'], ['M-26 8-14 24-22 34-17 38-5 26-12 8ZM-32 6-28 25-38 32-34 37-20 28-20 8Z', '#2C1A18']]));
  // 军配扇
  sprite('gunbai', [['M-4 6H4V52H-4Z', '#3A2418'], ['M-5 48H5V56H-5Z', GOLD], ['M0-50C34-52 46-30 38-10 34 2 18 10 0 10S-34 2-38-10C-46-30-34-52 0-50Z', '#16203C'], ['M0-43C27-45 38-28 31-11 28-1 15 4 0 4S-28-1-31-11C-38-28-27-45 0-43Z', 0, GOLD, 4], ['M0-35a14 14 0 1 0 .1 0Z', '#D8202C'], ['M-2-50H2V12H-2Z', GOLD]]);
  // 不动明王的剑，尖朝右；三钴的柄
  sprite('vajrasword', [['M-22-9H78L98 0 78 9H-22Z', '#DDE6F2'], ['M-22-1.6H84V1.6H-22Z', '#8FA2BC'], ['M-26-20H-18V20H-26Z', GOLD], ['M-54-5H-24V5H-54Z', '#B5862E'], ['M-54-5-64-15-74-9-66-4-80 0-66 4-74 9-64 15-54 5Z', GOLD]]);
  // 龙头，朝右，上颌和下颌分开，好张嘴
  sprite('ryutop', [['M-46-10C-70-22-84-16-92-28-72-36-52-34-36-28-44-44-60-50-70-52-50-64-26-50-14-32 10-34 30-26 46-14L50-4C38-6 34-2 28 0-8 4-34 4-46 2Z', 1], ['M-40-26C-30-40-14-44-2-40-12-34-18-30-22-26Z', '#F6E7B8'], ['M0-20a7 7 0 1 0 .1 0Z', '#FFF6D8'], ['M3-16a3.4 3.4 0 1 0 .1 0Z', '#B3122B'], ['M-8-25 14-20 10-15Z', '#1A1010'], ['M40-12a3 3 0 1 0 .1 0Z', '#1A1010'], ['M44-4 41 10 36-2ZM32-1 29 10 24 1ZM18 1 15 9 11 2Z', '#FFFDF2'], ['M46-10C62-16 70-8 78-14', 0, '#F6E7B8', 4]]);
  sprite('ryujaw', [['M-46-4C-34 8-8 14 20 10 34 8 42 4 46-2 48 10 36 20 16 22-14 24-40 16-52 2Z', 1], ['M-38-2C-20 6 10 6 30 0 24 8-16 12-38-2Z', '#8E1420'], ['M36 0 34-11 30 2ZM22 4 20-6 15 5Z', '#FFFDF2'], ['M-46 4-62 16-44 12-52 26-32 16Z', '#F6E7B8']]);
  const ryu = (x, y, z, an, open, flip, tint, al = 1) => at(x, y, an, [flip ? -1 : 1, 1], () => { put('ryujaw', -2, z * .05, z, { an: open * .5, tint, al }); put('ryutop', 0, 0, z, { an: -open * .32, tint, al }); });

  // 天下布武：一方大朱印从天上砸下来，抬起来以后地上是四个字
  const PRINT = (x, y, r, al, hot) => veil(al, () => at(x, y, 0, 1, () => {
    g.fillStyle = '#000'; g.fillRect(-r - 3, -r - 3, r * 2 + 6, r * 2 + 6); g.fillStyle = '#B5161F'; g.fillRect(-r, -r, r * 2, r * 2); g.strokeStyle = hot > 0 ? '#FFE9A0' : '#F6D9B0'; g.lineWidth = r * .07; g.strokeRect(-r * .88, -r * .88, r * 1.76, r * 1.76);
    [...'天下布武'].forEach((c, i) => txt(c, (i < 2 ? .42 : -.42) * r, (i % 2 ? .42 : -.42) * r, r * .78, hot > 0 ? '#FFF6D8' : '#FBE7C6', { o: .1 }));
  }));
  def('redseal', 1500, .4, (a, b, p, x, s) => {
    const U = big(b), C = cell(b), fall = seg(p, .1, .4) ** 2.4, up = io(seg(p, .6, .78)), r = C * 1.35, X = b[0], Y = b[1] + U * .1, hit = seg(p, .4, .8), jig = p > .4 && p < .56 ? sin(p * 260) * 6 * (1 - seg(p, .4, .56)) : 0;
    night(.42 * min(1, p * 8) * (1 - seg(p, .84, 1))); zone(b, hump(p, .04, .5), RED);
    if (p < .42) veil(.55 * seg(p, .04, .38), () => oval(X, Y, r * lerp(.5, 1.05, seg(p, .04, .4)), r * lerp(.5, 1.05, seg(p, .04, .4)) * .9, '#000'));
    if (p >= .6) PRINT(X, Y, r * .98, 1 - seg(p, .88, 1), 1 - seg(p, .6, .76));
    if (hit > 0) { fissure(X, Y + r * .9, C * 2, hit, '#FF5A3C', s, 9); dust(X, Y + r * .9, C * 1.9, hit, '#C9A48A', s, 12); }
    if (p > .08 && p < .8) at(X + jig, lerp(-H * .5, Y, fall) - H * 1.1 * up, 0, 1, () => {
      const t = r * .62, hh = r * 1.1; poly([[-r * .34, -r - t], [r * .34, -r - t], [r * .22, -r - t * .5], [-r * .22, -r - t * .5]], '#7A5A1E', '#000', 7); disc(0, -r - t * 1.25, r * .3, '#A67C2C', 4); disc(-r * .1, -r - t * 1.36, r * .09, '#F4D98A', 0);
      poly([[-r * .8, -r - t * .52], [r * .8, -r - t * .52], [r, -r], [-r, -r]], '#8C671F', '#000', 7); poly([[-r, -r], [r, -r], [r, hh - r * .1], [-r, hh - r * .1]], '#C2922F', '#000', 8); g.fillStyle = '#E8C368'; g.fillRect(-r * .94, -r * .94, r * .16, r * 1.86); g.fillStyle = '#8C671F'; g.fillRect(r * .74, -r * .96, r * .22, r * 1.9); g.fillStyle = '#B5161F'; g.fillRect(-r, r * .78, r * 2, r * .22); g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(-r, r * .78, r * 2, r * .22);
      g.strokeStyle = '#6E4F14'; g.lineWidth = r * .05; g.strokeRect(-r * .66, -r * .74, r * 1.3, r * 1.3); [...'天下布武'].forEach((c, i) => txt(c, (i < 2 ? .31 : -.33) * r, (i % 2 ? .23 : -.4) * r, r * .56, '#5E4210', { o: .04 }));
      for (let i = 0; i < 5; i++) blaze(lerp(-r, r, i / 4), -r * .96, r * .3, r * (.55 + .2 * sin(i * 2)), s + i * 7, p * 1.5, { n: 3, al: 1 - up });
    });
    if (p > .4 && p < .46) white(.5 * (1 - seg(p, .4, .46))); rocks(X, Y + r * .7, C * 1.9, seg(p, .4, .84), s, 12, ['#8B6A5A', '#5E463C', '#C79A80']); if (p > .62) for (let i = 0; i < 6; i++) blaze(X + lerp(-r, r, i / 5), Y + r, r * .2, r * .5 * hump(p, .62, 1), s + i * 5, p, { n: 2 });
  });

  // 赤备冲阵：军配一指，一队红甲骑兵踏着影子从身后冲过去
  def('redcav', 1500, .44, (a, b, p, x, s) => {
    const U = big(b), V = big(a), C = cell(b), an = angOf(a, b), d = dirOf(a, b), tilt = d > 0 ? an : an - PI, nx = -sin(an), ny = cos(an), L = Math.hypot(b[0] - a[0], b[1] - a[1]), R = rng(s), N = 7, pt = seg(p, 0, .12);
    night(.34 * min(1, p * 8) * (1 - seg(p, .86, 1))); veil(hump(p, .02, .34), () => put('gunbai', a[0] + cos(an) * V * .6, a[1] + sin(an) * V * .6 - V * .3, V * 1.5, { an: lerp(-1.5 * d, tilt + d * 1.35, back(pt)) }));
    veil(.7 * hump(p, .06, .9), () => { const q = seg(p, .06, .3), E = [lerp(a[0], b[0] + cos(an) * C * 1.5, q), lerp(a[1], b[1] + sin(an) * C * 1.5, q)], w = C * .95; poly([[a[0] + nx * w * .5, a[1] + ny * w * .5], [E[0] + nx * w, E[1] + ny * w], [E[0] - nx * w, E[1] - ny * w], [a[0] - nx * w * .5, a[1] - ny * w * .5]], '#0A0408'); });
    const T = Array.from({ length: N }, (_, i) => { const t0 = .1 + i * .062, q = seg(p, t0, t0 + .44), lane = ((i * 2) % 3 - 1) * C * .62 + (R() - .5) * C * .2, D = lerp(-V * 1.3, L + C * 3.2, q), run = p * 30 + i * 2.1; return { i, q, x: a[0] + cos(an) * D + nx * lane, y: a[1] + sin(an) * D + ny * lane - abs(sin(run)) * V * .16, f: sin(run) > 0, k: sin(run + .6) * .07 }; }).filter(o => o.q > 0 && o.q < 1).sort((m, n) => m.y - n.y);
    for (const o of T) { veil(.5, () => oval(o.x, o.y + V * .62, V * .8, V * .16, '#000')); for (let j = 1; j < 4; j++) dust(o.x - cos(an) * V * .5 * j, o.y + V * .6, V * .5, frac(p * 4 + j * .3 + o.i * .2), '#8C5A4A', s + o.i * 9 + j, 4); put(o.f ? 'redrider1' : 'redrider2', o.x, o.y, V * 2.15, { an: tilt * .55 + o.k * d, flip: d < 0, al: min(1, o.q * 8, (1 - o.q) * 8) }); }
    for (let i = 0; i < 4; i++) { const u = seg(p, .4 + i * .085, .58 + i * .085); smack(b[0] + (R() - .5) * U * .5, b[1] + (R() - .5) * U * .5, U * .8, u, i % 2 ? '#FFD23C' : '#FF5A3C', s + i * 3, .8); } sparks(b[0], b[1] + U * .5, U * 1.6, seg(p, .44, .8), ['#FFD23C', '#FF7A1E'], s, 12);
  });

  // 俱利伽罗剑：直剑竖起来，火龙绕着剑身盘上去，剑一落龙头就咬到脸上
  def('kurikara', 1550, .5, (a, b, p, x, s) => {
    const U = big(b), V = big(a), d = dirOf(a, b), an = angOf(a, b), up = back(seg(p, .02, .16)), cut = seg(p, .4, .5) ** 2, far = seg(p, .76, .92), L = V * 2.3, k = lerp(-PI / 2 - d * .5, (d < 0 && an > 0 ? an - TAU : an) + d * .1, cut), o = [a[0] + d * V * .25, a[1] - V * .2], tip = spin(o[0], o[1], L * .95, k), al = 1 - far;
    night(.55 * min(1, p * 6) * (1 - seg(p, .84, 1))); veil(al, () => { for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, P = spin(o[0], o[1], L * t * up, k); blaze(P[0], P[1] + V * .1, V * .34, V * (.6 + .3 * sin(i * 1.7)) * up, s + i * 11, p * 1.4, { n: 2, o: 2.4 }); } put('vajrasword', ...spin(o[0], o[1], L * .36 * up, k), L * 1.05 * up, { an: k }); });
    // 盘在剑上的身子：一半在前一半在后
    const grow = io(seg(p, .1, .36)), n = 54, body = Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * grow, P = spin(o[0], o[1], L * (.08 + .8 * t), k), w = sin(t * 15 + p * 9) * V * .36; return [P[0] - sin(k) * w, P[1] + cos(k) * w]; });
    veil(al, () => { cord(body, '#2E7A4A', V * .24, 3); for (let i = 3; i < n - 1; i += 3) { const A = body[i], B = body[i + 1], q = Math.atan2(B[1] - A[1], B[0] - A[0]); poly([spin(A[0], A[1], V * .12, q - 1.5), spin(A[0], A[1], V * .28, q - 1.9), spin(A[0], A[1], V * .12, q - 2.3)], GOLD); } cord(body, '#8FE0A0', V * .07, 0); });
    const bite = io(seg(p, .46, .56)), head = bite > 0 ? mix(tip, [b[0] - d * U * .2, b[1] - U * .1], bite) : body[n - 1], hk = bite > 0 ? (d > 0 ? an : PI - an) * (d > 0 ? 1 : -1) * .6 : 0, open = bite > 0 ? 1.15 * (1 - io(seg(p, .56, .61))) : .35 + .2 * sin(p * 30); if (bite > 0) { const M = mid(tip, head, V * .5); veil(al, () => { const P = Array.from({ length: 16 }, (_, i) => bz(tip, M, head, i / 15)); cord(P, '#2E7A4A', V * .3, 3); cord(P, '#8FE0A0', V * .08, 0); }); }
    if (grow > .3) ryu(head[0], head[1], lerp(V * 1.1, U * 2.3, bite), hk, open, d < 0, '#3C9A5C', al);
    smack(b[0], b[1], U, seg(p, .58, .82), '#FF7A1E', s, 1.05); fireball(b[0], b[1], U * 1.4, seg(p, .58, .92), s); sparks(b[0], b[1], U * 1.8, seg(p, .58, .9), ['#FFD23C', '#FF7A1E', '#8FE0A0'], s, 14);
  });

  // 不动金缚：五色绳甩过来，在身上绕紧，绳头的独钴钉进地里
  const FIVE = ['#2F6FD8', '#F2C23E', '#D8283A', '#F6F2E6', '#1C1A22'], five = (P, w) => { cord(P, '#1C1A22', w, 3); for (let i = 0; i < P.length - 1; i++) { const c = FIVE[i % 4]; line([P[i], P[i + 1]], c, w * .86); const q = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); line([spin(P[i][0], P[i][1], w * .48, q + .9), spin(P[i][0], P[i][1], w * .48, q + .9 + PI)], 'rgba(0,0,0,.45)', 1.8); } };
  def('kongobind', 1400, .46, (a, b, p, x, s) => {
    const U = big(b), V = big(a), q = io(seg(p, .06, .34)), wrap = seg(p, .34, .56), pull = seg(p, .56, .62), al = 1 - seg(p, .86, 1), M = mid(a, b, U * 1.7), n = 26; night(.4 * min(1, p * 7) * (1 - seg(p, .84, 1)));
    veil(al, () => {
      five(Array.from({ length: n + 1 }, (_, i) => { const t = i / n * q, P = bz(a, pull > 0 ? mid(a, b, U * 1.7 * (1 - pull * .9)) : M, b, t); return [P[0], P[1] + sin(t * 22 - p * 40) * V * .13 * (1 - wrap)]; }), V * .17);
      const rounds = 5; for (let i = 0; i < rounds; i++) { const t = seg(wrap, i / rounds, (i + 1) / rounds); if (t <= 0) continue; const y = b[1] + (i / (rounds - 1) - .5) * U * 1.15, r = U * (.74 - .1 * pull + .04 * sin(i * 3)) * (1 - .12 * abs(i - 2)); five(Array.from({ length: 19 }, (_, j) => { const w = PI * 1.04 * (j / 18) * t - .06; return [b[0] - cos(w) * r, y + sin(w) * r * .3 + (i % 2 ? 1 : -1) * (j / 18 - .5) * U * .16]; }), U * .15); }
      if (q < 1 || wrap > 0) { const P = q < 1 ? bz(a, M, b, q) : wrap < 1 ? spin(b[0], b[1], U * 1.05, wrap * TAU * 2.5) : [b[0] + U * .2, b[1] + U * 1.05]; at(P[0], P[1], q < 1 ? angOf(a, b) : wrap < 1 ? wrap * 16 : PI / 2, U / 90, () => { for (const [c, w] of [['#000', 15], [GOLD, 9]]) line([[-26, 0], [26, 0]], c, w); for (const m of [-1, 1]) poly([[m * 24, -9], [m * 48, 0], [m * 24, 9]], GOLD, '#000', 3); disc(0, 0, 8, '#FFF1B8', 3); }); }
    });
    const u = seg(p, .56, .82); ring(b[0], b[1], U * lerp(1.7, .8, out(u)), 5 * (1 - u), GOLD, u > 0 ? 1 - u : 0); streak(b[0], b[1], U * 1.5, u, GOLD, s, 14); if (p > .56) for (let i = 0; i < 4; i++) blaze(b[0] + (i - 1.5) * U * .5, b[1] + U * 1.15, U * .22, U * .7 * hump(p, .56, 1), s + i * 5, p, { n: 2, C: BLUE });
  });

  // 风林火山：四面旗在背后竖起来，轮到的那一面最亮
  const HUE = { 风: '#8FE6C8', 林: '#9BD36A', 火: '#FF8A1E', 山: '#D8C08A' };
  def('fourflags', 1000, .4, (a, b, p, x, s) => {
    const V = big(a), on = (x.o || {}).k || '风', al = 1 - seg(p, .84, 1), R = rng(s), X = a[0], Y = a[1], c = HUE[on];
    night(.36 * min(1, p * 8) * (1 - seg(p, .8, 1))); veil(al * hump(p, .2, 1.3), () => {
      if (on === '风') for (let i = 0; i < 9; i++) { const t = frac(p * 1.8 + R()), y = Y + (R() - .5) * V * 2.6, w = V * (1 + R()); cord(Array.from({ length: 9 }, (_, j) => [X - V * 2.6 + t * V * 5 + j / 8 * w, y + sin(j * .9 + i) * V * .14]), c, 3 * sin(t * PI), 2); }
      if (on === '林') for (let i = 0; i < 7; i++) { const u = X + (i - 3) * V * .62, h = V * (1.5 + R()) * out(seg(p, .16, .5)), y = Y + V * 1.05; for (let j = 0; j < 3; j++) poly([[u - V * (.42 - j * .1), y - h * .3 * j], [u, y - h * (.5 + .28 * j)], [u + V * (.42 - j * .1), y - h * .3 * j]], j % 2 ? '#3F8A3C' : '#2C6A34', '#000', 4); }
      if (on === '火') for (let i = 0; i < 8; i++) blaze(X + (i - 3.5) * V * .5, Y + V * 1.15, V * .42, V * (1.5 + .5 * sin(i * 2.4)) * out(seg(p, .14, .46)), s + i * 9, p * 1.3, { n: 3 });
      if (on === '山') { const q = out(seg(p, .14, .46)), y = Y + V * 1.2; for (const [m, f, w] of [[-.95, '#4E4A56', 1.15], [1, '#5B5662', 1.05], [0, '#726C78', 1.5]]) { const h = V * w * 1.25 * q, u = X + m * V; poly([[u - V * w, y], [u - V * .2, y - h], [u + V * .16, y - h * .86], [u + V * w, y]], f, '#000', 6); poly([[u - V * .2, y - h], [u + V * .16, y - h * .86], [u + V * .2, y - h * .66], [u - V * .04, y - h * .74], [u - V * .34, y - h * .62]], '#F2F0F4'); } }
    });
    const AT = { [on]: 0 }; ['风', '林', '火', '山'].filter(t => t !== on).forEach((t, i) => { AT[t] = [-1.15, 1.15, 2][i] * (i > 1 && X > W * .5 ? -1 : 1); });
    veil(al, () => ['风', '林', '火', '山'].filter(t => t !== on).concat(on).forEach((t, i) => { const me = t === on, q = back(seg(p, .02 + i * .04, .2 + i * .04)), w = V * (me ? .86 : .5), h = V * (me ? 2.5 : 1.5) * q, u = X + AT[t] * V, y = max(h + min(72, H * .16), Y - V * (me ? .25 : .2)); if (q <= 0) return; line([[u - w * .56, Y + V * .9], [u - w * .56, y - h]], '#000', 8); line([[u - w * .56, Y + V * .9], [u - w * .56, y - h]], '#8C6A3A', 4); const sway = sin(p * 16 + i) * w * .1; poly([[u - w * .5, y - h], [u + w * .5, y - h], [u + w * .5 + sway, y - h * .08], [u - w * .5 + sway * .4, y - h * .08]], me ? NAVY : '#10182C', '#000', 6); if (me) { g.strokeStyle = c; g.lineWidth = 3.4; g.strokeRect(u - w * .43, y - h * .97, w * .86, h * .85); } txt(t, u + sway * .4, y - h * .55, w * (me ? 1 : .74), me ? '#FFE9A0' : '#8A7A4E', { o: .12 }); }));
    ring(X, Y, V * 2 * out(seg(p, .2, .6)), 5 * (1 - seg(p, .2, .6)), c, 1 - seg(p, .2, .6));
  });

  // 吞：倒下的那只散成甲片和火，打着旋被吸进另一只嘴里
  sprite('maw', [['M0-50C34-50 50-26 50 0S34 50 0 50-50 26-50 0-34-50 0-50Z', '#1A060C'], ['M0-36C24-36 36-18 36 0S24 36 0 36-36 18-36 0-24-36 0-36Z', '#7A1020'], ['M-44-18-30-8-36-26ZM-24-40-16-22-10-45ZM8-46 12-24 24-41ZM32-30 28-10 44-18ZM-46 14-28 10-38 28ZM-26 40-14 22-8 46ZM6 46 14 22 26 40ZM34 28 28 8 46 14Z', '#FFF6DC']]);
  def('soulgulp', 1500, .7, (a, b, p, x, s) => {
    const V = big(a), U = big(b), R = rng(s), open = back(seg(p, .08, .3)), shut = seg(p, .7, .78), al = 1 - seg(p, .9, 1), N = 26; night(.6 * min(1, p * 6) * (1 - seg(p, .86, 1)));
    const who = (x.o || {}).who; if (who && p < .2) mug({ id: who, s: -1, c: '#F2B52C' }, a[0] + sin(p * 190) * V * .05, a[1], V * .5 * (1 - .15 * seg(p, .1, .2))); if (who) at(a[0], a[1], 0, 1, () => { for (let i = 0; i < 5; i++) blaze((i - 2) * V * .22, V * .5, V * .2, V * 1.1 * hump(p, 0, .3), s + i * 5, p * 2, { n: 2, C: BLUE }); });
    if (!who) fireball(a[0], a[1], V * 1.3, seg(p, 0, .4), s); for (let i = 0; i < 8; i++) { const k = i / 8 * TAU + p * 5, r = U * lerp(3, 1, frac(p * 1.6 + i / 8)); if (p < .74) line([spin(b[0], b[1], r, k), spin(b[0], b[1], r * .72, k + .5)], 'rgba(255,210,120,.7)', 3); }
    veil(al, () => put('maw', b[0], b[1], U * 2.3 * open * (1 - shut * .5), { an: p * 1.5, sy: 1 - shut * .94 }));
    for (let i = 0; i < N; i++) { const t0 = (who ? .2 : .1) + R() * .24, q = seg(p, t0, t0 + .32) ** 1.5, k0 = R() * TAU, D = R() * V * .8, z = V * (.16 + R() * .2), c = (who ? ['#3F7BE8', '#F4F3EE', GOLD, NAVY, '#D8852A'] : ['#C8202A', '#FF7A1E', '#FFD23C', NAVY, GOLD])[i % 5], kind = i % 3; if (q >= 1 || p < (who ? .17 : .05)) continue; const A = spin(a[0], a[1], D * (1 + seg(p, .05, t0)), k0), M = mid(A, b, V * (R() - .3) * 3, (R() - .5) * .7), P = bz(A, M, b, q), m = z * (1 - q * .6); if (kind) poly([spin(P[0], P[1], m * 1.3, k0 + p * 9), spin(P[0], P[1], m, k0 + p * 9 + 1.7), spin(P[0], P[1], m * 1.2, k0 + p * 9 + 3.1), spin(P[0], P[1], m, k0 + p * 9 + 4.8)], c, '#000', 3); else comet(t => bz(A, M, b, t), q, .2, m * 1.6, [['#000', 1.3], [c, 1], ['#FFF6D8', .4]]); }
    const u = seg(p, .76, 1); if (u > 0) { for (let i = 0; i < 10; i++) { const m = i / 9 * 2 - 1; blaze(b[0] + m * U * 1.1, b[1] + U * .8, U * .34, U * (2.4 - abs(m)) * sin(min(1, u * 1.3) * PI), s + i * 7, p * 1.5, { n: 2, ...(m > 0 ? { C: BLUE } : {}) }); } white(u < .12 ? .4 : 0); ring(b[0], b[1], U * 3 * out(u), 9 * (1 - u), '#FFD23C', 1 - u); streak(b[0], b[1], U * 2, u, '#FFE9A0', s, 16); }
  });

  // 魔佛合掌：左边一只红手，右边一只青手，从两头合过来
  const HAND = nail => [['M-34 2H16C20 16 18 32 11 42L9 62H-22L-24 44C-36 32-38 14-34 2Z', 1], ['M-34-32C-34-46-20-46-20-32L-18 10H-36Z', 1], ['M-22-44C-22-58-7-58-7-44L-5 8H-24Z', 1], ['M-9-41C-9-55 6-55 6-41L8 8H-11Z', 1], ['M4-28C4-41 17-41 17-28L18 10H2Z', 1], ['M10 16C20 4 27-10 34-7 41-3 33 16 22 29L11 38Z', 1], ...nail, ['M-26 12C-12 20 2 20 12 14M-24 26C-14 32-2 32 8 28', 0, 'rgba(0,0,0,.4)', 3.4]];
  sprite('redhand', [...HAND([['M-33-36C-32-50-28-58-26-62-23-56-21-48-21-36ZM-21-48C-20-62-16-70-14-74-11-68-8-60-8-48ZM-8-45C-7-59-3-67-1-71 2-65 5-57 5-45ZM5-31C6-44 10-52 12-56 15-50 16-42 16-31ZM30-8C34-16 40-20 44-22 43-16 41-10 37-4Z', '#F3E0B0']]), ['M-34 48H20L26 74H-40Z', '#1C1014'], ['M-34 48H20L22 56H-36Z', '#E0A02E'], ['M-37 64H24', 0, '#C8202A', 5]]);
  sprite('bluehand', [...HAND([['M-32-37C-32-44-22-44-22-37ZM-20-49C-20-56-9-56-9-49ZM-7-46C-7-53 4-53 4-46ZM6-33C6-40 15-40 15-33Z', '#9CC8FF']]), ['M-34 50H20L26 74H-40Z', '#D8852A'], ['M-30 52-24 74M-12 52-10 74M6 52 10 74', 0, '#7A3E12', 4], ['M-32 50a7 7 0 1 0 .1 0ZM-20 54a7 7 0 1 0 .1 0ZM-7 55a7 7 0 1 0 .1 0ZM6 54a7 7 0 1 0 .1 0ZM18 50a7 7 0 1 0 .1 0Z', '#7A3F22']]);
  def('handclap', 1550, .46, (a, b, p, x, s) => {
    const U = big(b), C = cell(b), come = seg(p, .16, .46) ** 3, rise = back(seg(p, .03, .17)), shut = seg(p, .46, .9), al = 1 - seg(p, .84, .97), Z = C * 2.5, far = C * 2.5, gap = Z * .2, tremble = p > .46 && p < .7 ? sin(p * 240) * 5 * (1 - seg(p, .46, .7)) : 0;
    night(.5 * min(1, p * 7) * (1 - seg(p, .86, 1))); veil(hump(p, .04, .5), () => { for (const m of [-1, 1]) { g.fillStyle = m < 0 ? 'rgba(224,48,26,.3)' : 'rgba(63,123,232,.3)'; g.fillRect(m < 0 ? b[0] - C * 2.4 : b[0], b[1] - C * .5, C * 2.4, C); } });
    for (const m of [-1, 1]) { const X = b[0] + m * lerp(far, gap, come) + tremble, Y = b[1] + lerp(C * 1.6, 0, rise) - C * .1; veil(al, () => { for (let i = 0; i < 5; i++) blaze(X + m * Z * .12 + (i - 2) * Z * .13, Y + Z * .5, Z * .12, Z * (.7 + .2 * sin(i * 2)) * rise * (1 - shut * .6), s + i * 9 + m, p * 1.4, { n: 2, ...(m > 0 ? { C: BLUE } : {}) }); put(m < 0 ? 'redhand' : 'bluehand', X, Y, Z * rise, { flip: m > 0, an: -m * lerp(.16, 0, come), tint: m < 0 ? '#9A1A22' : '#3A5AA6', o: 4 }); }); if (come > .2 && come < 1) for (let i = 0; i < 4; i++) { const y = Y + (i - 1.5) * Z * .2; line([[X + m * Z * .3, y], [X + m * Z * (.55 + .2 * (i % 2)), y]], m < 0 ? '#FF8A5A' : '#9CC8FF', 4); } }
    if (shut > 0) { white(.55 * (1 - seg(p, .46, .52))); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const q = seg(p, .46 + i * .05, .74 + i * .05); if (q > 0 && q < 1) veil(1 - q, () => arc(b[0] + m * C * .2, b[1], C * (.6 + 2.3 * out(q)), m < 0 ? PI * .72 : -PI * .28, m < 0 ? PI * 1.28 : PI * .28, m < 0 ? '#FF5A3C' : '#7FB2FF', 11 * (1 - q) + 1)); } smack(b[0], b[1], U, seg(p, .46, .76), '#FFD23C', s, 1.5); sparks(b[0], b[1], C * 2, seg(p, .46, .86), ['#FF7A1E', '#7FB2FF', '#FFE9A0'], s, 22, 3); rocks(b[0], b[1] + U * .7, C * 1.5, seg(p, .46, .86), s, 9); }
  });

  // 六天坠：六层天一层压着一层往下掉，最后一层最大
  const TIERS = [['#F7E3A8', '#C99A3C'], ['#F5CF7A', '#B97F26'], ['#F0A83C', '#A85F18'], ['#E8742A', '#8E3A12'], ['#D23A22', '#7A1A10'], ['#8E1220', '#3A060E']];
  def('sixheavens', 1900, .74, (a, b, p, x, s) => {
    const U = big(b), C = cell(b), Y0 = b[1] + U * .75, H0 = C * .34, R = rng(s); night(.5 * min(1, p * 8) * (1 - seg(p, .9, 1))); zone(b, hump(p, .02, .8), '#FF7A1E'); const jolt = i => seg(p, .17 + i * .114, .17 + i * .114 + .07), shake = TIERS.reduce((v, _, i) => { const q = jolt(i); return v + (q > 0 && q < 1 ? sin(p * 300) * (i > 4 ? 12 : 5) * (1 - q) : 0); }, 0), al = 1 - seg(p, .92, 1);
    veil(.5 * seg(p, .02, .6) * al, () => oval(b[0], Y0, C * 1.7, C * .5, '#000')); const sink = seg(p, .74, .8) * H0 * .5;
    veil(al, () => TIERS.forEach(([c, d], i) => {
      const t1 = .17 + i * .114, q = seg(p, t1 - .12, t1) ** 2.2; if (q <= 0) return; const last = i > 4, rx = C * (last ? 1.9 : 1.15 + i * .07), ry = rx * .3, y = lerp(-C * 1.5, Y0 - H0 * (i + .5), q) + sink, X = b[0] + shake, h = H0 * (last ? 1.5 : .92);
      for (let j = 0; j < 9; j++) { const k = j / 9 * TAU + i; disc(X + cos(k) * rx * .96, y + sin(k) * ry * .9 + h * .5, rx * .17, i % 2 ? '#FFF6E0' : '#F6E6C8', 3); }
      oval(X, y + h, rx, ry, d, '#000', 6); g.fillStyle = d; g.fillRect(X - rx, y, rx * 2, h); line([[X - rx, y], [X - rx, y + h]], '#000', 5); line([[X + rx, y], [X + rx, y + h]], '#000', 5); oval(X, y, rx, ry, c, '#000', 5); oval(X, y, rx * .74, ry * .7, null, 'rgba(0,0,0,.35)', 3); at(X, y, 0, [1, .62], () => txt('一二三四五六'[i], 0, 0, ry * 2.1, last ? '#FFD23C' : i > 2 ? '#FFF6D8' : '#7A2A10', { o: .16 }));
      const w = seg(p, t1, t1 + .1); if (w > 0 && w < 1) { ring(X, y + h, rx * (1 + .6 * out(w)), 7 * (1 - w), '#FFE9A0', 1 - w); dust(X, Y0 + H0 * .5, rx * 1.1, w, '#D8B48A', s + i, 4); }
    }));
    const u = seg(p, .74, 1); if (u > 0) { white(u < .1 ? .6 : 0); fissure(b[0], Y0 + H0 * .4, C * 2.6, u, '#FF5A3C', s, 11); rocks(b[0], Y0, C * 2.2, u, s, 15, ['#8B6A5A', '#5E463C', '#E8A050']); for (let i = 0; i < 9; i++) blaze(b[0] + (i - 4) * C * .42, Y0 + H0 * .7, C * .26, C * (1.3 + .5 * R()) * hump(p, .74, 1.02), s + i * 7, p * 1.4, { n: 2 }); smack(b[0], Y0 - H0, U, seg(p, .74, .94), '#FFD23C', s, 1.5); }
  });

  // 桶狭间：天黑下来下起暴雨，它在闪电里一晃就到了你背后
  def('okehazama', 1500, .58, (a, b, p, x, s) => {
    const U = big(b), V = big(a), d = dirOf(a, b), R = rng(s), dark = min(1, p * 9) * (1 - seg(p, .86, 1)), B = [min(W - V * .55, max(V * .55, b[0] + d * U * 1.25)), b[1] - U * .1]; night(.66 * dark);
    veil(dark, () => { for (let i = 0; i < 70; i++) { const t = frac(p * 3.4 + R()), X = R() * (W + 120) - 60, L = 26 + R() * 30, Y = t * (H + 90) - 60; line([[X - t * 46, Y], [X - t * 46 - L * .34, Y + L]], i % 3 ? 'rgba(150,180,230,.55)' : 'rgba(225,238,255,.85)', i % 3 ? 2 : 2.8); } });
    for (const [t, X] of [[.2, a[0]], [.5, B[0]]]) { const q = seg(p, t, t + .1); if (q > 0 && q < 1) { white(.55 * (1 - q)); const P = fork([X + 30, -10], [X, t < .3 ? a[1] : B[1]], s + t * 100, 46, 9); veil(1 - q * .6, () => { line(P, '#000', 12); line(P, '#FFE36B', 7); line(P, '#fff', 3); }); } }
    const gone = seg(p, .2, .26), here = seg(p, .5, .54); cover(a, 1 - gone); if (p < .26) for (let i = 1; i < 4; i++) mug(x.a || { id: 'maou_f', s: -1 }, a[0] + (i % 2 ? 1 : -1) * i * V * .16, a[1], V * .48, { al: (1 - gone) * .35 }); if (here > 0 && p < .9) { mug(x.a || { id: 'maou_f', s: -1 }, B[0], B[1], V * .52 * back(here), { al: 1 - seg(p, .8, .9) }); }
    const cut = seg(p, .56, .66), f = seg(p, .66, .86); if (cut > 0 && f < 1) slash(b[0], b[1], d > 0 ? -2.3 : -.84, U * 1.9 * out(cut), 15 * (1 - f) + .5, U * .5, .5, '#C9D6F2'); spray(b[0], b[1], d > 0 ? PI : 0, U * 2, seg(p, .58, .92), s, '#C8102E', 20); smack(b[0], b[1], U, seg(p, .58, .78), '#DDE8FF', s, .9); for (let i = 0; i < 9; i++) { const q = frac(p * 4 + i * .23), X = R() * W, Y = H * (.3 + R() * .65); veil((1 - q) * dark, () => arc(X, Y, 4 + 12 * q, 0, TAU, 'rgba(190,212,250,.8)', 1.8, 2 + 4 * q)); }
  });

  // 本能寺：烧着的大殿整个拽过来扣在头上，房梁跟着往下砸
  def('honnoji', 1700, .5, (a, b, p, x, s) => {
    const U = big(b), C = cell(b), R = rng(s), q = seg(p, .1, .5) ** 2.1, X = b[0], Y = lerp(-C * 2, b[1] + U * .35, q), tilt = (1 - q) * -.26, brk = seg(p, .5, .9), al = 1 - seg(p, .88, .98), w = C * 1.75; night(.46 * min(1, p * 7) * (1 - seg(p, .88, 1))); zone(b, hump(p, .03, .6), '#FF7A1E'); veil(.55 * seg(p, .05, .48) * al, () => oval(X, b[1] + U * .8, w * .9, w * .24, '#000'));
    const roof = (y, r, h, c) => poly([[-r * 1.12, y + h * .06], [-r * .8, y - h * .3], [-r * .42, y - h * .78], [-r * .34, y - h], [r * .34, y - h], [r * .42, y - h * .78], [r * .8, y - h * .3], [r * 1.12, y + h * .06]], c, '#000', 7);
    if (brk < .5) veil(1 - brk * 2, () => at(X, Y, tilt, 1, () => { for (let i = 0; i < 7; i++) blaze((i - 3) * w * .3, -C * 1.05, w * .22, C * (1.1 + .4 * sin(i * 2.3)), s + i * 7, p * 1.5, { n: 3 }); g.fillStyle = '#000'; g.fillRect(-w * .8, -C * .62, w * 1.6, C * .98); g.fillStyle = '#3A140C'; g.fillRect(-w * .77, -C * .6, w * 1.54, C * .92); for (let i = 0; i < 5; i++) { g.fillStyle = '#FFB03C'; g.fillRect(-w * .7 + i * w * .29, -C * .5, w * .21, C * .78); g.fillStyle = '#5A1C10'; for (let j = 1; j < 4; j++) g.fillRect(-w * .7 + i * w * .29, -C * .5 + j * C * .19, w * .21, 3); g.fillRect(-w * .6 + i * w * .29, -C * .5, 3, C * .78); } roof(-C * .58, w * .98, C * .66, '#4A1C12'); roof(-C * 1.06, w * .62, C * .5, '#5E2416'); txt('本能寺', 0, -C * .84, C * .26, '#FFD98A', { o: .2 }); for (let i = 0; i < 6; i++) blaze((i - 2.5) * w * .32, C * .36, w * .16, C * .7, s + i * 11, p * 1.5, { n: 2 }); }));
    for (let i = 0; i < 9; i++) { const t0 = .46 + i * .036, u = seg(p, t0, t0 + .11) ** 2, bx = X + (R() - .5) * w * 2, by = b[1] + (R() - .3) * U * 1.5, k = (R() - .5) * 2.4, L = C * (.5 + R() * .35); if (u <= 0) continue; const y = lerp(by - C * 2.2, by, u); veil(al, () => at(bx, y, k * u, 1, () => { poly([[-L, -7], [L, -7], [L, 7], [-L, 7]], '#3A1A10', '#000', 5); line([[-L * .9, -2], [L * .9, -2]], '#FF7A1E', 3); for (let j = 0; j < 3; j++) blaze((j - 1) * L * .6, -5, L * .24, C * .34, s + i * 5 + j, p * 1.6, { n: 2, o: 2 }); })); dust(bx, by + 8, C * .5, seg(p, t0 + .11, t0 + .3), '#8C6A5A', s + i, 4); }
    if (p > .5 && p < .55) white(.45); smack(X, b[1], U, seg(p, .5, .72), '#FFD23C', s, 1.3); fireball(X, b[1], C * 1.25, seg(p, .5, .9), s); for (let i = 0; i < 8; i++) blaze(X + (i - 3.5) * w * .28, b[1] + U * .95, w * .17, C * .85 * hump(p, .5, 1), s + i * 9, p * 1.4, { n: 2 });
  });

  // 火烧比叡山：脚下拱起一整座山，把你顶到了山尖上，火从山脚一路烧上来
  const PINE = (c, t) => [['M-4 28H4V50H-4Z', t], ['M0-52 16-24H8L22 2H12L28 32H-28L-12 2H-22L-8-24H-16Z', c]], TILE = '#31445A';
  sprite('cedar', PINE('#3E7350', '#3A2418')); sprite('cedarburnt', PINE('#3A140C', '#120806'));
  sprite('pagoda', [['M-3-56H3V-36H-3Z', GOLD], ['M-16-20H16V-6H-16ZM-20 6H20V22H-20ZM-25 34H25V50H-25Z', '#C8402E'], ['M-6 37H6V50H-6ZM-4 10H4V22H-4Z', '#2A0E0A'], ['M0-40 25-23 31-17H-31L-25-23Z', TILE], ['M-19-8H19L33 5 38 10H-38L-33 5Z', TILE], ['M-23 20H23L39 33 45 38H-45L-39 33Z', TILE]]);
  def('hieizan', 2100, .64, (a, b, p, x, s) => {
    const U = big(b), C = cell(b), R = rng(s), k = back(seg(p, .05, .24)) * (1 - seg(p, .86, .97) ** 2), Y0 = b[1] + C * 1.5, w = C * 2.4, h = max(C, min(C * 2.9, Y0 - U * 1.7)) * k, fire = seg(p, .28, .64), X = b[0] + (p > .05 && p < .24 || p > .64 && p < .78 ? sin(p * 320) * 4 : 0), al = 1 - seg(p, .93, 1), rel = t => max(0, 1 - abs(t)) ** 1.12, top = t => h * rel(t) * (1 + .05 * sin(t * 17 + 1)), pt = (t, v = 1) => [X + t * w, Y0 - top(t) * v], L = [X - dirOf(a, b) * w * .9, Y0];
    night(.55 * min(1, p * 7) * (1 - seg(p, .9, 1))); zone(b, hump(p, .02, .4), '#FF7A1E', 2.5); cover(b, k > .02 ? 1 : 0);
    if (k > .02) veil(al, () => {
      const S = path(t => pt(t), -1, 1, 28), body = () => { g.beginPath(); S.forEach((P, i) => i ? g.lineTo(P[0], P[1]) : g.moveTo(P[0], P[1])); g.closePath(); };
      if (fire > 0) for (let i = 0; i < 9; i++) { const t = (i / 8 * 2 - 1) * .9; if (rel(t) <= fire) { const P = pt(t); blaze(P[0], P[1] + C * .2, C * .3, C * (1.5 + .4 * sin(i * 2.7 + p * 8)), s + i * 13, p * 1.4, { n: 2, C: [['#7A1E0C', 1], ['#C8401A', .7]] }); } }
      body(); g.fillStyle = '#24402F'; g.fill(); g.save(); g.clip(); poly([pt(0), [X - w, Y0], [X - w * .2, Y0]], '#33573F'); g.fillStyle = '#5E160A'; g.fillRect(X - w * 1.1, Y0 - h * 1.1 * fire, w * 2.2, h * 1.1 * fire + 9); g.globalAlpha *= fire; poly([pt(0), [X - w * .5, Y0], [X + w * .3, Y0]], '#A8300F'); g.restore(); body(); g.strokeStyle = '#000'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke();
      Array.from({ length: 24 }, (_, i) => { const t = (R() - .5) * 1.64, v = .06 + R() * .7; return [pt(t, v), fire * 1.06 > v * rel(t), i]; }).sort((m, n) => m[0][1] - n[0][1]).forEach(([P, on, i]) => { put(on ? 'cedarburnt' : 'cedar', P[0], P[1] - C * .14, C * .44); if (on && i % 2) blaze(P[0], P[1] + C * .04, C * .11, C * .5, s + i * 7, p * 1.5, { n: 2, o: 2 }); });
      for (const [t, v, z] of [[-.5, .66, .78], [.46, .72, .9], [.04, .4, .72]]) { const P = pt(t, v), r = v * rel(t), on = seg(fire, r, r + .15), f = seg(p, .67 + abs(t) * .12, .85) ** 1.6; at(P[0], P[1] + C * .1, (t < 0 ? -1 : 1) * f * 1.4, 1, () => { put('pagoda', 0, -C * .44 * z, C * .98 * z); if (on > 0) for (let j = 0; j < 3; j++) blaze((j - 1) * C * .17, C * .02 - j % 2 * C * .34, C * .15, C * (.66 + .2 * j) * on, s + j * 7 + t * 50, p * 1.6, { n: 2, o: 2.4 }); }); }
      if (fire > 0) { const T = 1 - fire ** .89; for (let i = 0; i < 7; i++) { const t = (i / 6 * 2 - 1) * T; blaze(X + t * w, Y0 - h * fire * .95 + C * .06, max(C * .17, T * w * .2), C * (1.05 + .34 * sin(i * 2.4 + p * 9)), s + i * 7, p * 1.6, { n: 2 }); } for (const m of [-1, 1]) for (let i = 0; i < 6; i++) { const P = pt(lerp(1, T, i / 5) * m); blaze(P[0], P[1] + 5, C * .23, C * (.95 + .3 * sin(i * 3 + p * 7)), s + i * 11 + m, p * 1.5, { n: 2, lean: -m * .2 }); } }
      for (let i = 0; i < 18; i++) { const q = frac(p * 1.5 + R()), u = R(); if (fire > .1) veil((1 - q) * fire, () => disc(X + (u - .5) * w * 2 + sin(q * 9 + i) * 8, Y0 - q * (h + C), 2 + 2.6 * R(), i % 3 ? '#FFB03C' : '#FF6A2A', 1.4)); else R(); }
      const y = min(b[1], Y0 - top(0) - U * .4), e = hump(p, .6, .95); for (let i = 0; i < 5; i++) blaze(X + (i - 2) * U * .5, y + U * .62, U * .42, C * (2.1 - abs(i - 2) * .4) * e, s + i * 17, p * 1.7, { n: 3 }); mug(TO, X, y, FACE * b[2]); smack(X, y, U, seg(p, .64, .84), '#FFD23C', s, 1.3); puff(X, y - U * .6, C * 1.3, seg(p, .66, .96), '#3A2A2A', s, 9);
    });
    const q = seg(p, .17, .29); if (q > 0 && q < 1) comet(t => bz(a, mid(a, L, C * 1.1), L, t), q, .34, C * .17, [['#000', 1.3], ['#FF7A1E', 1], ['#FFE9A0', .45]]); dust(b[0], Y0, w, seg(p, .05, .34), '#8C7A5A', s, 9); dust(b[0], Y0, w, seg(p, .86, 1), '#5A4A44', s, 9); if (p > .64 && p < .68) white(.45);
  });

  // 压切长谷部：你钻进架子底下，刀刃搁在架顶上一点一点往下压，最后连架子带人一起切开
  def('heshikiri', 1800, .66, (a, b, p, x, s) => {
    const U = big(b), d = dirOf(a, b), w = U * 1.1, h = U * 1.16, X = b[0], Y = b[1], on = back(seg(p, .03, .15)), lay = io(seg(p, .14, .3)), press = seg(p, .32, .62), cut = seg(p, .62, .67), open = seg(p, .67, .88), al = 1 - seg(p, .87, .97), k = .32, D = [d * cos(k), sin(k)], N = [d * sin(k), -cos(k)], tr = press > 0 && cut <= 0 ? sin(p * 330) * 3 * press : 0, FAR = U * 6;
    night(.5 * min(1, p * 7) * (1 - seg(p, .87, 1)));
    const box = (x0, y0, x1, y1, c) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, '#000', 5), plank = (y, r) => { box(-w * r, y - U * .08, w * r, y + U * .08, '#A86C3C'); line([[-w * r * .9, y - U * .02], [w * r * .6, y - U * .02]], 'rgba(255,226,172,.55)', 3); };
    const shelf = () => { for (const m of [-1, 1]) box(m * w * .88 - U * .08, -h, m * w * .88 + U * .08, h, '#74482A'); for (const [u, v, c] of [[-.5, -.34, RED], [.02, -.34, '#2A2D48'], [.5, -.34, RED], [-.32, .36, '#2A2D48'], [.3, .36, RED]]) { g.beginPath(); g.arc(u * w, v * h - U * .25, U * .2, 0, PI); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 4; g.stroke(); } plank(-h, 1.08); plank(-h * .34, .94); plank(h * .36, .94); plank(h, 1.08); if (press > .2) for (let i = 0; i < 4; i++) { const u = (i - 1.5) * w * .42, l = h * (.3 + .5 * ((i * 37 % 10) / 10)) * press; line([[u, -h - U * .05], [u + U * .09, -h + l * .4], [u - U * .05, -h + l * .7], [u + U * .05, -h + l]], '#1A0E08', 3.4); } };
    veil(al, () => { if (cut <= 0) at(X + tr * .5, Y + lerp(-U * 1.4, 0, on) + press * U * .06, 0, [1, 1 - press * .05], shelf); else for (const m of [1, -1]) { const f = open ** 1.7; g.save(); g.translate(X + (m > 0 ? d * U * 1.5 * f : -d * U * .12 * open), Y + (m > 0 ? U * 1.1 * f : 0)); g.rotate(m > 0 ? d * .62 * f : -d * .05 * open); g.beginPath(); for (const [i, u, v] of [[0, -1, 0], [1, 1, 0], [1, 1, 1], [1, -1, 1]]) g[i ? 'lineTo' : 'moveTo'](D[0] * FAR * u + N[0] * FAR * v * m, D[1] * FAR * u + N[1] * FAR * v * m); g.closePath(); g.clip(); shelf(); g.restore(); } });
    const off = cut > 0 ? lerp(h * .86, -h * 1.5, out(cut)) : lerp(lerp(h * 2.5, h * 1.22, lay), h * .86, press ** 2), B = [X + N[0] * off + tr, Y + N[1] * off]; katana([B[0] - D[0] * U * 1.9, B[1] - D[1] * U * 1.9], d > 0 ? k : PI - k, U * 3.9, seg(p, .1, .2) * (1 - seg(p, .74, .84)));
    sparks(B[0], B[1], U * 1.1, seg(p, .29, .42), ['#FFE9A0', '#fff'], s, 10); for (const [c, i, o, X1, Y1, z] of [['压', .34, .64, -.15, -2.35, .95 + .4 * press], ['切', .64, .9, 1.55, -1.1, 1.5]]) txt(c, min(W - U * .6, max(U * .6, X + d * X1 * U)) + tr, max(U * .8, Y + Y1 * U), U * z, c === '压' ? '#FFE9A0' : '#fff', { al: hump(p, i, o) ** .5, an: d * .12 });
    const u = seg(p, .64, .8); if (u > 0 && u < 1) { const q = 1 - u; veil(q, () => { for (const [c, l] of [['#000', 26], [GOLD, 16], ['#fff', 7]]) line([[X - D[0] * W, Y - D[1] * W], [X + D[0] * W, Y + D[1] * W]], c, l * q ** 1.5); }); } if (p > .64 && p < .68) white(.5);
    rocks(X, Y, U * 1.5, seg(p, .65, .95), s, 12, ['#A86C3C', '#74482A', '#D8B46A']); spray(X, Y, d > 0 ? k : PI - k, U * 2.1, seg(p, .67, .95), s, '#C8102E', 22); smack(X, Y, U, seg(p, .66, .84), '#FFD98A', s, 1.1);
  });

  // 断念珠：一大串念珠绕着身子越转越快，绳子一断，一百零八颗全砸了过来
  sprite('mamadama', [['M-11-54H11V-38H-11ZM-11 38H11V54H-11Z', GOLD], ['M0-42a42 42 0 1 0 .1 0Z', RED], ['M-24-20C-16-32-4-34 6-32', 0, 'rgba(255,255,255,.75)', 9], ['M-10 20C0 26 14 22 20 10', 0, 'rgba(60,0,8,.5)', 7]]);
  def('juzu', 1800, .74, (a, b, p, x, s) => {
    const V = big(a), U = big(b), N = 36, R = rng(s), r0 = V * 1.4 * back(seg(p, .03, .17)), turn = p < .28 ? (p * 3.4) ** 2 : .906 + (p - .28) * 1.4, snap = out(seg(p, .28, .38)), hurt = p > .44 && p < .84 ? 1 : 0;
    night(.42 * min(1, p * 7) * (1 - seg(p, .86, 1))); if (hurt) { cover(b); mug(TO, b[0] + sin(p * 290) * U * .07, b[1] + cos(p * 230) * U * .06, FACE * b[2]); }
    if (p < .28) { arc(a[0], a[1], r0, 0, TAU, '#000', V * .09); arc(a[0], a[1], r0, 0, TAU, RED, V * .045); } else { const q = seg(p, .28, .42); if (q < 1) { veil(1 - q, () => { for (let i = 0; i < 5; i++) { const k = i / 5 * TAU + turn, r = r0 * (1 + .8 * out(q)); cord(path(t => spin(a[0], a[1], r + sin(t * 9 + i) * V * .2 * q, k + t), 0, .9, 10), RED, V * .045, 2.4); } }); ring(a[0], a[1], r0 * (1 + out(q)), 7 * (1 - q), '#FFE9A0', 1 - q); } }
    const late = []; for (let i = 0; i < N; i++) {
      const e1 = R(), e2 = R(), e3 = R(), last = i === N - 1, t0 = last ? .65 : .34 + i / N * .31, q = seg(p, t0, t0 + .09), S = spin(a[0], a[1], r0 * (1 + snap * (.25 + .3 * e3)), i / N * TAU + turn), E = last ? [b[0], b[1]] : [b[0] + (e1 - .5) * U * .95, b[1] + (e2 - .5) * U * .95], z = V * (last ? .5 : i % 9 === 4 ? .3 : .215), n = last ? 'mamadama' : 'bead';
      if (q < 1) { const P = q > 0 ? mix(S, E, q ** 1.5) : S; if (q > 0) comet(t => mix(S, E, t ** 1.5), q, .4, z * .46, [['#000', 1.3], [last ? '#FF5A3C' : '#D8A05A', 1], ['#FFF0C0', .4]]); if (p > .03) put(n, P[0], P[1], z * min(1, r0 / V), { an: i * 2 + p * 12, o: 3 }); }
      else { const u = seg(p, t0 + .09, t0 + .3); if (u < 1) late.push(() => { veil(1 - seg(u, .6, 1), () => put(n, E[0] + (e1 - .5) * U * 4.4 * out(u), E[1] - (1 + e3) * U * .9 * sin(u * PI) + U * 1.2 * u * u, z, { an: i + u * 14, o: 3 })); ring(E[0], E[1], U * .62 * out(min(1, u * 3.4)), 5 * (1 - min(1, u * 3.4)), '#FFE9A0', 1 - min(1, u * 3.4)); }); }
    }
    late.forEach(f => f()); txt('一百零八', min(W - U * 1.7, max(U * 1.7, b[0])), max(U * .7, b[1] - U * 1.55), U * .74 * lerp(1.7, 1, out(seg(p, .74, .8))), '#FFD98A', { al: seg(p, .74, .77) * (1 - seg(p, .9, .98)), o: .22 }); if (p > .74 && p < .78) white(.35); smack(b[0], b[1], U, seg(p, .74, .92), '#FFD23C', s, 1.3); spray(b[0], b[1], angOf(a, b), U * 1.9, seg(p, .74, .98), s, '#C8102E', 18);
  });

  // 敦盛：金扇子展开，踩着唱词一步一步走过来，扇子一合敲在头顶
  const fan = (x, y, r, open, an, al = 1) => veil(al, () => at(x, y, an, 1, () => { const w = 1.15 * open, n = 9; poly([[0, 0], ...Array.from({ length: n + 1 }, (_, i) => spin(0, 0, r, -PI / 2 - w + 2 * w * i / n))], '#F2C23E', '#000', 6); poly([[0, 0], ...Array.from({ length: n + 1 }, (_, i) => spin(0, 0, r * .52, -PI / 2 - w + 2 * w * i / n))], '#FBE7C6', '#000', 3); if (open > .5) disc(0, -r * .76, r * .17, '#D8202C', 3); for (let i = 0; i <= n; i++) line([[0, 0], spin(0, 0, r, -PI / 2 - w + 2 * w * i / n)], 'rgba(60,20,10,.75)', 2.4); disc(0, 0, r * .07, '#1A1416', 2); }));
  def('atsumori', 1700, .66, (a, b, p, x, s) => {
    const U = big(b), V = big(a), d = dirOf(a, b), R = rng(s), go = io(seg(p, .14, .58)), T = [b[0] - d * U * .95, b[1] - U * .95], P = bz(a, mid(a, T, V * 1.4), T, go), open = back(seg(p, .03, .16)) * (1 - seg(p, .56, .62)), hit = seg(p, .6, .66) ** 2, al = 1 - seg(p, .86, .97); night(.5 * min(1, p * 7) * (1 - seg(p, .86, 1)));
    [...'人间五十年'].forEach((c, i) => { const q = seg(p, .12 + i * .09, .18 + i * .09), h = min(40, H * .11); if (q > 0) txt(c, (d > 0 ? .86 : .14) * W, H * .2 + i * h * 1.16, h * lerp(1.5, 1, out(q)), '#FFE9A0', { al: q * (1 - seg(p, .74, .84)), o: .2 }); });
    for (let i = 0; i < 20; i++) { const t = frac(p * .9 + R()), X0 = R() * W, k = R() * 6 + p * 7; at(X0 + sin(t * 7 + i) * 16, t * H * 1.1 - 12, k, 1, () => oval(0, 0, 6.5, 3.4, '#FFC2D2', '#000', 1.6)); }
    fan(P[0] + d * U * .5 * hit, P[1] + U * .5 * hit, V * lerp(1, .95, go), max(.06, open), d * lerp(-.5 + sin(p * 22) * .35, 1.9, hit), al); const u = seg(p, .66, .86); smack(b[0], b[1] - U * .35, U, u, '#FFD23C', s, .95); txt('啪', b[0] - d * U * .55, max(U * .7, b[1] - U * 1.75), U * .95, '#fff', { al: hump(p, .65, .88), an: d * .2 });
  });

  // 金漆头骨：贴金的头骨当酒杯，端到头顶往下倒
  sprite('goldskull', [['M-46-12H46C48 14 34 34 22 38L20 54H-20L-22 38C-34 34-48 14-46-12Z', '#F2C23E'], ['M-46-12C-46-22 46-22 46-12C46-3-46-3-46-12Z', '#3A0A12'], ['M-40-12C-38-17 38-17 40-12C36-7-36-7-40-12Z', '#B3202C'], ['M-24 10a10 11 0 1 0 .1 0ZM24 10a10 11 0 1 0 .1 0Z', '#1A1014'], ['M0 20 6 33H-6Z', '#1A1014'], ['M-14 40V53M-5 41V54M5 41V54M14 40V53', 0, '#7A4E10', 3.4], ['M-38-2C-36 10-32 20-26 26', 0, '#FFF0B8', 5]]);
  def('skullcup', 1450, .56, (a, b, p, x, s) => {
    const U = big(b), d = dirOf(a, b), go = back(seg(p, .04, .28)), tip = io(seg(p, .36, .5)), al = 1 - seg(p, .84, .96), X = lerp(a[0], b[0] - d * U * .55, go), Y = lerp(a[1], b[1] - U * 1.7, go), Z = U * 1.7; night(.42 * min(1, p * 7) * (1 - seg(p, .84, 1))); const q = seg(p, .44, .58), f = seg(p, .7, .8);
    if (q > 0 && f < 1) { const A = [X + d * Z * .4, Y + Z * .1], E = [b[0], b[1] - U * .1], n = 10, L = Array.from({ length: n + 1 }, (_, i) => { const t = lerp(f, q, i / n); return [lerp(A[0], E[0], t) + sin(t * 9 + p * 40) * 3, lerp(A[1], E[1], t * t)]; }); cord(L, '#8E1220', U * .3, 4); cord(L, '#E0485A', U * .1, 0); }
    veil(al, () => put('goldskull', X, Y, Z, { an: d * tip * 1.25, flip: d < 0 })); const u = seg(p, .56, .92); splat(b[0], b[1] - U * .1, U * 1.5, u, '#B3202C', s, 16); smack(b[0], b[1], U, seg(p, .56, .76), '#E0485A', s, .8); puff(b[0], b[1] + U * .7, U * 1.2, u, '#7A2A48', s, 7);
  });

  // 两张脸一起睁眼：身子从正中间裂开一道光，左边红火右边青火，头顶两只大眼睛
  def('twoface', 1500, .42, (a, b, p, x, s) => {
    const V = big(a), X = a[0], Y = a[1], up = out(seg(p, .1, .42)), al = 1 - seg(p, .84, 1), e = back(seg(p, .3, .44)) * (1 - seg(p, .8, .88)), yE = max(V * 1.05 + 40, Y - V * 1.9); night(.62 * min(1, p * 6) * (1 - seg(p, .84, 1)));
    veil(al, () => { for (const m of [-1, 1]) for (let i = 0; i < 6; i++) blaze(X + m * V * (.25 + i * .3), Y + V * 1.05, V * .34, V * (4.8 - i * .5) * up, s + i * 9 + m, p * 1.5, { n: 2, ...(m > 0 ? { C: BLUE } : {}) }); });
    const Z = Array.from({ length: 9 }, (_, i) => [X + (i % 2 ? 1 : -1) * V * .09 * (i && i < 8 ? 1 : .2), lerp(Y + V * .7, Y - V * .7, i / 8 * seg(p, .04, .2))]); veil(al, () => { cord(Z, '#FF7A1E', V * .16, 4); cord(Z, '#FFF6D8', V * .07, 0); });
    if (e > .02) for (const m of [-1, 1]) { const x0 = X + m * V * .95, r = V * .8; g.save(); g.translate(x0, yE); g.rotate(m * .2); g.scale(1, max(.04, e)); const lid = k => { g.beginPath(); g.moveTo(-r * k, 0); g.quadraticCurveTo(0, -r * .86 * k, r * k, 0); g.quadraticCurveTo(0, r * .7 * k, -r * k, 0); g.closePath(); }; lid(1.12); g.fillStyle = '#000'; g.fill(); lid(1); g.fillStyle = m < 0 ? '#2A0608' : '#F8F1DA'; g.fill(); g.clip(); if (m < 0) { oval(0, 0, r * .3, r * .46, '#FF3A1E'); oval(0, 0, r * .08, r * .42, '#FFE9A0'); } else { oval(0, 0, r * .42, r * .42, '#F2B52C', '#000', 4); oval(0, 0, r * .15, r * .15, '#000'); } g.restore(); }
    const u = seg(p, .42, .8); ring(X, Y, V * 4 * out(u), 10 * (1 - u), '#FF7A1E', 1 - u); ring(X, Y, V * 3.2 * out(u), 8 * (1 - u), '#7FB2FF', 1 - u); if (p > .42 && p < .47) white(.45);
  });

  // 他化自在天：天从正中间裂成两半，左边烧红，右边烧青，中间坐着一尊两张脸的像
  den('他化自在天', R => {
    const x = W / 2, y = H * .68, k = H * .0064, half = (m, fn) => { g.save(); g.beginPath(); g.rect(m < 0 ? 0 : x, 0, x, H); g.clip(); fn(); g.restore(); };
    half(-1, () => { sky([0, '#12030A'], [.36, '#7A120E'], [.6, '#F0641E'], [.67, '#FFD27A'], [.68, '#1E0806'], [1, '#080203']); lamp(x, H * .42, W * .6, '#FF9A3C', .5); }); half(1, () => { sky([0, '#04060F'], [.36, '#0C1A4A'], [.6, '#2F63C8'], [.67, '#BFE0FF'], [.68, '#08101F'], [1, '#03050B']); lamp(x, H * .42, W * .6, '#7FB2FF', .5); });
    for (const [z, A, B] of [[1, [['#3A080A', 1], ['#9A1A12', .72]], [['#0E2260', 1], ['#173A9C', .72]]], [.74, [['#9A1A12', 1], ['#F0501E', .7], ['#FFC24A', .4]], [['#173A9C', 1], ['#2F63D8', .7], ['#7FB2FF', .4]]]]) for (let i = 0; i < 10; i++) { const t = (i + .5) / 10 * 2 - 1; blaze(x + t * W * .29 * z, y, W * .085, H * (.8 - .46 * t * t) * z, 11 + i * 7, i * .07, { n: 3, C: t < 0 ? A : B, o: 2.4, lean: -t * .22 }); }
    const body = (L, r, b) => { half(-1, () => poly(L.map(([u, v]) => [x + u * k, y + v * k]), r, '#020203', 4)); half(1, () => poly(L.map(([u, v]) => [x + u * k, y + v * k]), b, '#020203', 4)); };
    body([[-50, 0], [-43, -12], [-19, -17], [19, -17], [43, -12], [50, 0]], '#1A0608', '#070B18'); body([[-23, -14], [-29, -38], [-14, -51], [14, -51], [29, -38], [23, -14]], '#240A0C', '#0A1024'); body([[-10, -48], [-13, -60], [-7, -71], [7, -71], [13, -60], [10, -48]], '#1C0809', '#0A1024'); body([[-17, -64], [-13, -72], [-5, -79], [5, -79], [13, -72], [17, -64]], '#2A0C0E', '#101A38');
    for (const m of [-1, 1]) poly([[8, -70], [20, -76], [25, -92], [16, -84], [6, -76]].map(([u, v]) => [x + m * u * k, y + v * k]), m < 0 ? '#3A1210' : '#16244A', '#020203', 4);
    poly([[28, -36], [37, -30], [38, -72], [35, -80], [32, -72], [33, -32]].map(([u, v]) => [x + u * k, y + v * k]), '#16244A', '#020203', 4); poly([[-27, -38], [-44, -44], [-58, -40], [-58, -62], [-38, -66], [-38, -50], [-24, -46]].map(([u, v]) => [x + u * k, y + v * k]), '#3A1210', '#020203', 4);
    g.fillStyle = '#FF3A1E'; g.fillRect(x - 8 * k, y - 62 * k, 5 * k, 1.3 * k); disc(x + 5 * k, y - 61 * k, 1.7 * k, '#FFE27A', 0); land(H * .68, '#150A10', '#050306'); lanes(H * .68, 'rgba(255,190,120,.2)'); line(Array.from({ length: 13 }, (_, i) => [x + (i % 2 ? 1 : -1) * W * .012, H * i / 12]), 'rgba(0,0,0,.85)', 9); line(Array.from({ length: 13 }, (_, i) => [x + (i % 2 ? 1 : -1) * W * .012, H * i / 12]), '#FFB45A', 3.4);
  }, (t, q) => { for (let i = 0; i < 12; i++) { const m = i < 6; blaze(W * ((i + .5) / 12), H * (.69 + .02 * (i % 2)), W * .055, H * (.1 + .03 * sin(t * 3 + i * 2)), i * 5, t * .5, { n: 2, o: 2.2, ...(m ? {} : { C: BLUE }) }); } for (const m of [0, 1]) for (let i = 0; i < 3; i++) blaze(m ? W * (1 - i * .1) : W * i * .1, H * (.86 + i * .07), W * .09, H * (.22 - i * .03 + .02 * sin(t * 2.4 + i + m)), 40 + i * 3 + m, t * .5, { n: 3, o: 2.6, ...(m ? { C: BLUE } : {}) }); });

  // 沙门信玄的领域：青火围成一圈，正中间坐着一尊比山还高的不动明王，只看得见影子
  den('火生三昧', R => {
    sky([0, '#04060F'], [.34, '#0C1A44'], [.6, '#2F63C8'], [.66, '#BFE0FF'], [.67, '#08101F'], [1, '#03050B']); lamp(W / 2, H * .4, W * .7, '#7FB2FF', .5); const x = W / 2, y = H * .68, k = H * .0062;
    for (const [z, C] of [[1, [['#0E2260', 1], ['#173A9C', .72]]], [.74, [['#173A9C', 1], ['#2F63D8', .7], ['#7FB2FF', .4]]]]) for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; blaze(x + t * W * .27 * z, y, W * .085, H * (.78 - .46 * t * t) * z, 11 + i * 7, i * .07, { n: 3, C, o: 2.4, lean: -t * .22 }); }
    const P = (L, c) => poly(L.map(([u, v]) => [x + u * k, y + v * k]), c, '#02030A', 4); P([[-46, 0], [-40, -12], [-18, -17], [18, -17], [40, -12], [46, 0]], '#070B18'); P([[-22, -14], [-27, -38], [-13, -50], [13, -50], [27, -38], [22, -14]], '#0A1024'); P([[-9, -48], [-12, -60], [-6, -70], [6, -70], [12, -60], [9, -48]], '#0A1024'); P([[-13, -64], [-19, -74], [-8, -72], [0, -82], [8, -72], [19, -74], [13, -64]], '#0A1024');
    P([[25, -36], [33, -30], [34, -70], [31, -78], [28, -70], [29, -32]], '#101A38'); P([[-25, -36], [-36, -24], [-32, -18], [-20, -26]], '#0A1024'); disc(x - 4 * k, y - 61 * k, 1.5 * k, '#FFE27A', 0); g.fillStyle = '#FFE27A'; g.fillRect(x + 2.4 * k, y - 61.4 * k, 3.4 * k, .9 * k); land(H * .68, '#0B1836', '#03050C'); lanes(H * .68, 'rgba(130,180,255,.24)');
  }, (t, q) => { for (let i = 0; i < 11; i++) blaze(W * (i / 10), H * (.69 + .02 * (i % 2)), W * .06, H * (.1 + .03 * sin(t * 3 + i * 2)), i * 5, t * .5, { n: 2, o: 2.2, C: BLUE }); for (const m of [0, 1]) for (let i = 0; i < 3; i++) blaze(m ? W * (1 - i * .1) : W * i * .1, H * (.86 + i * .07), W * .09, H * (.22 - i * .03 + .02 * sin(t * 2.4 + i + m)), 40 + i * 3 + m, t * .5, { n: 3, o: 2.6, C: BLUE }); });
});
