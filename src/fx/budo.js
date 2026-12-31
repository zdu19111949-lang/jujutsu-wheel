// 拳脚的四家：捔力踏腰、讲道馆山岚和巴投、躰道卍踢
ArtFx.add('budo', K => {
  const { TAU, out, lerp, rng, seg, ring, line, white, spin, night, sin, min, max, abs, hypot, PI, def, mug, io, back, hump, big, dirOf, angOf, mix, bz, veil, oval, arc, cord, txt, rocks, dust, fissure, smack, put, cover, FACE, lunge2, ridge, lay } = K; let W, H, WHO, TO; K.live(v => ({ W, H, WHO, TO } = v));
  // 一条腿带一只靴子：o 胯在哪，k 往哪边，l 多长，z 多粗
  const leg = (o, k, l, z, d, al = 1) => { if (al <= 0) return; const T = spin(o[0], o[1], l, k); veil(al, () => cord([o, spin(o[0], o[1], l * .8, k)], '#2A2F40', z * .26, 2.6)); put('boot', T[0], T[1], z, { an: k - PI / 2 * d, flip: d < 0, al }); return T; };
  // 卍踢：身子横着倒下去，脚从头顶后面兜过来
  def('manji', 1080, .45, (a, b, p, x, s) => {
    const U = big(b), V = big(a), an = angOf(a, b), d = dirOf(a, b), c = '#8FE0FF', [P, q] = lunge2(a, b, p, .03, .2, .78, .96, 1.28), tw = seg(p, .2, .46), dn = io(seg(p, .16, .34)) * (1 - io(seg(p, .64, .8))), al = 1 - seg(p, .66, .76), O = [P[0], P[1] + V * .22 * dn];
    night(.38 * min(1, p * 7) * (1 - seg(p, .76, 1))); for (let i = 0; i < 4; i++) { const k = i * TAU / 4 - d * p * 9, r = V * (1.15 + .5 * out(seg(p, .1, .4))), w = .9 * seg(p, .1, .3); veil(.7 * al, () => { arc(P[0], P[1], r, k, k + w, '#000', V * .24); arc(P[0], P[1], r, k, k + w, i % 2 ? '#fff' : c, V * .15); }); }
    const r = hypot(b[0] - O[0], b[1] - O[1]) - U * .12, kOf = t => an - d * lerp(3.5, .06, io(min(1, max(0, t)))); if (p > .16 && p < .72) for (let i = 4; i >= 0; i--) { const t = tw - i * .11; if (t > 0) leg(O, kOf(t), r * lerp(.72, 1, t), U * 1.02, d, i ? .2 * al * (1 - i * .16) : al); }
    if (tw > 0 && p < .62) veil(.85 * (1 - seg(p, .48, .62)), () => arc(O[0], O[1], r * 1.08, min(kOf(tw), kOf(tw - .5)), max(kOf(tw), kOf(tw - .5)), '#fff', U * .15));
    if (p > .02 && p < .97) { cover(a); if (q > 0 && q < 1) for (let i = 1; i < 4; i++) { const e = max(0, q - i * .13); mug(WHO, lerp(a[0], P[0], e), lerp(a[1], P[1], e), FACE * a[2], { al: .16 }); } mug(WHO, P[0] - d * V * .12 * dn, P[1] + V * .62 * dn, FACE * a[2], { an: -d * 1.5 * dn }); if (dn > .3) dust(P[0], P[1] + V, V * .9, seg(p, .3, .62), '#CDBFA6', s, 6); }
    if (p > .44 && p < .84) { cover(b); const w = seg(p, .45, .8); mug(TO, b[0] + d * U * .55 * sin(w * PI), b[1] + U * .16 * sin(w * PI), FACE * b[2], { an: d * .75 * sin(w * PI) }); } smack(b[0] - d * U * .18, b[1] - U * .34, U, seg(p, .45, .9), c, s, 1.25); white(p > .45 && p < .475 ? .3 : 0);
  });
  // 踏折腰：抬脚踏下去，人被踩弯
  def('backbreak', 1000, .42, (a, b, p, x, s) => {
    const U = big(b), V = big(a), d = dirOf(a, b), S = [b[0] - d * U * .7, b[1] - U * 1.5], q = io(seg(p, .04, .24)), bk = io(seg(p, .76, .95)), P = mix(mix(a, S, q), a, bk), dn = seg(p, .34, .42) ** 3, al = 1 - seg(p, .68, .78);
    night(.4 * min(1, p * 7) * (1 - seg(p, .75, 1))); if (p > .02 && p < .97) { cover(a); mug(WHO, P[0], P[1] - sin(q * PI) * U * .5 + dn * U * .25 * (1 - bk), FACE * a[2], { an: d * .2 * dn * (1 - bk) }); }
    const w = seg(p, .42, .48) * (1 - seg(p, .74, .92)); if (p > .4 && p < .95) { cover(b); mug(TO, b[0], b[1] + U * .2 * w, FACE * b[2], { w: 1 + .3 * w, h: 1 - .42 * w, an: sin(p * 110) * .05 * w }); }
    if (p > .14 && al > 0) { const O = [b[0] - d * U * .5, b[1] - U * lerp(2.1, 1.35, dn)], T = [b[0] + d * U * .05, b[1] - U * lerp(1.5, .42, dn)]; veil(al * seg(p, .14, .22), () => cord([O, T], '#2A2F40', U * .3, 2.8)); put('boot', T[0], T[1], U * 1.25, { an: -PI / 2 * d + (d < 0 ? PI : 0), flip: d < 0, al: al * seg(p, .14, .22) }); }
    const u = seg(p, .42, 1); if (u > 0) { white(u < .05 ? .35 : 0); fissure(b[0], b[1] + U * .5, U * 1.9, u, '#FFB45A', s, 8); rocks(b[0], b[1] + U * .4, U * 1.3, u, s, 9); ring(b[0], b[1] + U * .3, U * 1.7 * out(u), 6 * (1 - u), '#fff', 1 - u); txt('咔嚓', b[0] + d * U * 1.15, b[1] - U * 1.25, U * .8 * back(seg(u, 0, .16)), '#fff', { rim: '#B4823A', al: 1 - seg(u, .55, .9), an: d * .14 }); }
  });
  // 山岚：背后起了一道山影，风卷着松针，人在风里翻过去头朝下栽进地里
  def('yamaarashi', 1450, .66, (a, b, p, x, s) => {
    const U = big(b), V = big(a), d = dirOf(a, b), R = rng(s), n = min(1, p * 6) * (1 - seg(p, .82, 1)); night(.55 * n); veil(.75 * n, () => { ridge(H * .5, H * .3, 7, rng(s + 3), '#16303A'); ridge(H * .6, H * .22, 9, rng(s + 5), '#0E2028'); });
    for (let i = 0; i < 26; i++) { const t = (p * (1.5 + R() * 1.4) + R()) % 1, X = d > 0 ? lerp(-60, W + 60, t) : lerp(W + 60, -60, t), Y = b[1] - U * 2.6 + R() * U * 4 + sin(t * 9 + i) * 14, l = U * (.25 + R() * .4); veil(.8 * n * (1 - abs(t - .5)), () => line([[X, Y], [X - d * l, Y + sin(t * 9 + i) * 7]], i % 3 ? '#BFE8DC' : '#4F9A6A', 2.6)); }
    txt('嵐', b[0], b[1] - U * .4, U * 3.4 * back(seg(p, .06, .26)), '#0B1B20', { rim: '#8FD8C0', al: .75 * (1 - seg(p, .6, .72)), an: -.1 * d });
    const [P] = lunge2(a, b, p, .03, .2, .76, .95, .86), fly = seg(p, .3, .66), k = io(fly), h = sin(k * PI) * U * 2.5, X = lerp(b[0], b[0] - d * U * .1, k); if (p > .02 && p < .97) { cover(a); const bow = hump(p, .28, .72); mug(WHO, P[0], P[1] + V * .28 * bow, FACE * a[2], { an: d * .85 * bow }); }
    if (p > .26 && p < .98) { cover(b); const w = seg(p, .66, .84); if (fly > 0 && fly < 1) for (let i = 1; i < 5; i++) { const e = max(0, k - i * .07); mug(TO, b[0], b[1] - sin(e * PI) * U * 2.5, FACE * b[2], { al: .15, an: e * PI * 3 * d }); } mug(TO, X, b[1] - h + U * .2 * sin(w * PI), FACE * b[2], { an: (k * 3 - (p > .84 ? 3 * io(seg(p, .84, .97)) : 0)) * PI * d, w: 1 + .3 * sin(w * PI), h: 1 - .36 * sin(w * PI) }); }
    const u = seg(p, .66, 1); if (u > 0) { white(u < .06 ? .4 : 0); fissure(b[0], b[1] + U * .5, U * 2.3, u, '#8FD8C0', s, 9); rocks(b[0], b[1] + U * .4, U * 1.6, u, s, 12); dust(b[0], b[1] + U * .6, U * 1.7, u, '#A9C4B4', s, 9); for (let i = 0; i < 2; i++) ring(b[0], b[1] + U * .3, U * (1.5 + i * .8) * out(u), 7 * (1 - u), '#fff', 1 - u); }
  });
  // 巴投：往后一躺，脚抵着肚子把人从头顶蹬过去
  def('tomoe', 1300, .62, (a, b, p, x, s) => {
    const U = big(b), V = big(a), an = angOf(a, b), d = dirOf(a, b), c = '#FFD98A', [P] = lunge2(a, b, p, .03, .2, .78, .96, .9), lay = io(seg(p, .2, .34)) * (1 - io(seg(p, .7, .86))), fly = io(seg(p, .32, .62)), E = [P[0] - (b[0] - P[0]) * 1.15, P[1] - (b[1] - P[1]) * 1.15], M = [P[0], min(P[1], b[1]) - U * 3.4], Q = bz(b, M, E, fly), home = io(seg(p, .8, .97));
    night(.42 * min(1, p * 7) * (1 - seg(p, .78, 1))); veil(.7 * hump(p, .14, .72), () => { for (let i = 0; i < 2; i++) { const k = p * 7 * d + i * PI, r = U * 1.7, o = spin(P[0], P[1] - V * .2, r * .42, k); oval(o[0], o[1], r * .4, r * .4, i ? '#fff' : c); arc(P[0], P[1] - V * .2, r * .78, k + .3, k + 2.6, i ? '#fff' : c, r * .16); } });
    if (p > .02 && p < .98) { cover(a); mug(WHO, P[0] - d * V * .1 * lay, P[1] + V * .55 * lay, FACE * a[2], { an: -d * 1.45 * lay }); } if (p > .24 && p < .66) { const t = seg(p, .3, .5), T = mix([P[0] + d * U * .35, P[1]], [P[0], P[1] - U * 1.05], t); veil(1 - seg(p, .56, .66), () => cord([[P[0], P[1] + V * .4], T], '#2A2F40', U * .26, 2.6)); put('boot', T[0], T[1], U * .95, { an: -PI / 2 - d * (1 - t) * .9 + (d < 0 ? PI : 0), flip: d < 0, al: 1 - seg(p, .56, .66) }); }
    if (p > .24 && p < .99) { cover(b); const at0 = mix(Q, b, home), w = seg(p, .62, .78); if (fly > .05 && fly < .98) for (let i = 1; i < 5; i++) { const B = bz(b, M, E, max(0, fly - i * .06)); mug(TO, B[0], B[1], FACE * b[2], { al: .15, an: -d * fly * 5 }); } mug(TO, at0[0], at0[1] + U * .16 * sin(w * PI), FACE * b[2], { an: -d * (fly * TAU * (1 - home)), w: 1 + .26 * sin(w * PI), h: 1 - .32 * sin(w * PI) }); }
    const u = seg(p, .62, 1); if (u > 0) { white(u < .05 ? .3 : 0); dust(E[0], E[1] + U * .55, U * 1.4, u, '#CDBFA6', s, 8); rocks(E[0], E[1] + U * .4, U * 1.2, u, s, 8); ring(E[0], E[1] + U * .3, U * 1.7 * out(u), 6 * (1 - u), c, 1 - u); }
  });
});
