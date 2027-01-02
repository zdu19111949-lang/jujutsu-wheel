// 第六天魔王和沙门信玄：天下布武的朱印、赤备骑兵、缠着火龙的剑、捆人的绳子、风林火山四面旗、吞掉死对头
ArtFx.add('warlord', K => {
  const { TAU, out, lerp, rng, seg, poly, ring, line, white, spin, night, sin, cos, min, max, abs, PI, def, io, back, hump, big, cell, dirOf, angOf, mix, bz, mid, at, veil, oval, disc, cord, txt, rocks, sparks, zone, streak, dust, fissure, smack, sprite, put, blaze, comet, fireball, den, frac, sky, lamp, land, lanes, fall } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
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
    fireball(a[0], a[1], V * 1.3, seg(p, 0, .4), s); for (let i = 0; i < 8; i++) { const k = i / 8 * TAU + p * 5, r = U * lerp(3, 1, frac(p * 1.6 + i / 8)); if (p < .74) line([spin(b[0], b[1], r, k), spin(b[0], b[1], r * .72, k + .5)], 'rgba(255,210,120,.7)', 3); }
    veil(al, () => put('maw', b[0], b[1], U * 2.3 * open * (1 - shut * .5), { an: p * 1.5, sy: 1 - shut * .94 }));
    for (let i = 0; i < N; i++) { const t0 = .1 + R() * .3, q = seg(p, t0, t0 + .32) ** 1.5, k0 = R() * TAU, D = R() * V * .8, z = V * (.16 + R() * .2), c = ['#C8202A', '#FF7A1E', '#FFD23C', NAVY, GOLD][i % 5], kind = i % 3; if (q >= 1 || p < .05) continue; const A = spin(a[0], a[1], D * (1 + seg(p, .05, t0)), k0), M = mid(A, b, V * (R() - .3) * 3, (R() - .5) * .7), P = bz(A, M, b, q), m = z * (1 - q * .6); if (kind) poly([spin(P[0], P[1], m * 1.3, k0 + p * 9), spin(P[0], P[1], m, k0 + p * 9 + 1.7), spin(P[0], P[1], m * 1.2, k0 + p * 9 + 3.1), spin(P[0], P[1], m, k0 + p * 9 + 4.8)], c, '#000', 3); else comet(t => bz(A, M, b, t), q, .2, m * 1.6, [['#000', 1.3], [c, 1], ['#FFF6D8', .4]]); }
    const u = seg(p, .76, 1); if (u > 0) { for (let i = 0; i < 9; i++) { const k = i / 9 * TAU, P = spin(b[0], b[1], U * .8, k); blaze(P[0], P[1] + U * .3, U * .3, U * 1.5 * sin(min(1, u * 1.3) * PI), s + i * 7, p * 1.5, { n: 2 }); } smack(b[0], b[1], U, u, '#FF7A1E', s, 1.2); ring(b[0], b[1], U * 3 * out(u), 9 * (1 - u), '#FFD23C', 1 - u); }
  });

  // 沙门信玄的领域：青火围成一圈，正中间坐着一尊比山还高的不动明王，只看得见影子
  den('火生三昧', R => {
    sky([0, '#04060F'], [.34, '#0C1A44'], [.6, '#2F63C8'], [.66, '#BFE0FF'], [.67, '#08101F'], [1, '#03050B']); lamp(W / 2, H * .4, W * .7, '#7FB2FF', .5); const x = W / 2, y = H * .68, k = H * .0062;
    for (const [z, C] of [[1, [['#0E2260', 1], ['#173A9C', .72]]], [.74, [['#173A9C', 1], ['#2F63D8', .7], ['#7FB2FF', .4]]]]) for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1; blaze(x + t * W * .27 * z, y, W * .085, H * (.78 - .46 * t * t) * z, 11 + i * 7, i * .07, { n: 3, C, o: 2.4, lean: -t * .22 }); }
    const P = (L, c) => poly(L.map(([u, v]) => [x + u * k, y + v * k]), c, '#02030A', 4); P([[-46, 0], [-40, -12], [-18, -17], [18, -17], [40, -12], [46, 0]], '#070B18'); P([[-22, -14], [-27, -38], [-13, -50], [13, -50], [27, -38], [22, -14]], '#0A1024'); P([[-9, -48], [-12, -60], [-6, -70], [6, -70], [12, -60], [9, -48]], '#0A1024'); P([[-13, -64], [-19, -74], [-8, -72], [0, -82], [8, -72], [19, -74], [13, -64]], '#0A1024');
    P([[25, -36], [33, -30], [34, -70], [31, -78], [28, -70], [29, -32]], '#101A38'); P([[-25, -36], [-36, -24], [-32, -18], [-20, -26]], '#0A1024'); disc(x - 4 * k, y - 61 * k, 1.5 * k, '#FFE27A', 0); g.fillStyle = '#FFE27A'; g.fillRect(x + 2.4 * k, y - 61.4 * k, 3.4 * k, .9 * k); land(H * .68, '#0B1836', '#03050C'); lanes(H * .68, 'rgba(130,180,255,.24)');
  }, (t, q) => { for (let i = 0; i < 11; i++) blaze(W * (i / 10), H * (.69 + .02 * (i % 2)), W * .06, H * (.1 + .03 * sin(t * 3 + i * 2)), i * 5, t * .5, { n: 2, o: 2.2, C: BLUE }); for (const m of [0, 1]) for (let i = 0; i < 3; i++) blaze(m ? W * (1 - i * .1) : W * i * .1, H * (.86 + i * .07), W * .09, H * (.22 - i * .03 + .02 * sin(t * 2.4 + i + m)), 40 + i * 3 + m, t * .5, { n: 3, o: 2.6, C: BLUE }); });
});
