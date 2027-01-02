// 各家术式自己的特效。画笔借 fx.js 的，一律粗黑边加平涂。
// a 是出手的人，b 是挨打的人，都是 [x, y, 大小]；p 从 0 走到 1；x.more 是同时被打到的其他人，x.who x.to 是两边的头像
const ArtFx = (() => {
  const T = Fx.tools, { TAU, out, lerp, rng, seg, poly, star, boom, ring, line, fork, jolt, white, spin, beast, tape, splat, rays, puff, crack, night, aim, dash, zig, slash, pool, lunge, RIM, hasFace } = T;
  const { sin, cos, min, max, abs, hypot, atan2, floor, PI, sign } = Math;
  let g, W, H, A0, B0, WHO = {}, TO = {}; const SHOWN = {}, PEN = {}, LIVE = [];
  // 每个小文件里也存着一份画笔，换了画布要挨个告诉一声
  const live = fn => { LIVE.push(fn); }, tell = () => { Object.assign(PEN, { g, W, H, A0, B0, WHO, TO }); for (const f of LIVE) f(PEN); }, tune = () => { g = T.g; W = T.W; H = T.H; };
  // ms 演多久，land 打中的那一下在哪儿
  const def = (kind, ms, land, fn) => { SHOWN[kind] = [ms, land]; Fx.DRAW[kind] = (a, b, p, c, z, s, x) => { tune(); A0 = a; B0 = b; x ||= {}; WHO = x.a || {}; TO = x.b || {}; tell(); fn(a, b, p, x, s, c); }; };
  // 早先那一批画法，参数顺序跟 fx.js 里的一样
  const raw = o => { for (const k in o) Fx.DRAW[k] = (...v) => { tune(); tell(); o[k](...v); }; };
  // 场上那张圆头像。u 是 WHO 或者 TO：id 是谁的脸，c 是眼珠颜色，s 是哪一边（1 是你这边）。跟真的一个样子，可以转、压扁、拉长
  const LID = new Path2D('M-36 0C-21-26 21-26 36 0C21 26-21 26-36 0Z'), LASH = new Path2D(Array.from({ length: 24 }, (_, i) => { const k = i / 24 * TAU, r = i % 2 ? 41.5 : 38.5, e = i % 2 ? 44 : 44; return `M${r * cos(k)} ${r * sin(k)}L${e * cos(k)} ${e * sin(k)}`; }).join(''));
  const mug = (u, x, y, r, o = {}) => {
    const al = (o.al ?? 1) * (u.gone ? .5 : 1); if (r < 1 || al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(x, y); if (o.an) g.rotate(o.an); g.scale((o.w || 1) * r / 50, (o.h || 1) * r / 50);
    const P = T.picOf(u.id), d = o.d || u.s || 1; g.beginPath(); g.arc(0, 0, 48.5, 0, TAU); g.fillStyle = o.ink || '#050308'; g.fill();
    if (!o.ink) { g.strokeStyle = '#F6F2E6'; g.lineWidth = 2; g.lineCap = 'round'; if (!P) g.stroke(LASH); if (P) { g.save(); g.beginPath(); g.arc(0, 0, 46.9, 0, TAU); g.clip(); if (d > 0 ? P.left : P.right) g.scale(-1, 1); const k = 93.8 / min(P.im.naturalWidth, P.im.naturalHeight), w = P.im.naturalWidth * k, h = P.im.naturalHeight * k; g.drawImage(P.im, -w / 2, -h / 2, w, h); g.restore(); } else { g.fillStyle = '#F6F2E6'; g.fill(LID); g.beginPath(); g.arc(0, 0, 16.5, 0, TAU); g.fillStyle = u.c || '#F2AE1C'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.ellipse(0, 0, 4.2, 12, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(7, -7, 3, 0, TAU); g.fillStyle = '#fff'; g.fill(); } }
    g.beginPath(); g.arc(0, 0, 48.5, 0, TAU); g.strokeStyle = o.rim || (u.s < 0 ? '#F0382C' : '#F6F2E6'); g.lineWidth = 3.4; g.stroke(); g.restore();
  };
  const io = q => q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, back = q => max(0, 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2), hump = (p, i, o) => sin(seg(p, i, o) * PI), fade = (p, i, j, k, l) => min(seg(p, i, j), 1 - seg(p, k, l));
  const big = b => b[2] * 104, cell = b => b[2] * 145, dirOf = (a, b) => sign(b[0] - a[0]) || 1, angOf = (a, b) => atan2(b[1] - a[1], b[0] - a[0]), all = (b, x) => [b, ...(x.more || [])];
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], bz = (a, m, b, t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1]], mid = (a, b, h, k = 0) => [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k, (a[1] + b[1]) / 2 - h + (b[0] - a[0]) * k];
  const at = (x, y, an, s, fn) => { g.save(); g.translate(x, y); if (an) g.rotate(an); if (s !== 1) g.scale(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s); fn(); g.restore(); };
  const veil = (al, fn) => { if (al <= 0) return; g.save(); g.globalAlpha *= min(1, al); fn(); g.restore(); };
  const oval = (x, y, rx, ry, f, l, w = 2, an = 0) => { if (rx <= 0 || ry <= 0) return; g.beginPath(); g.ellipse(x, y, rx, ry, an, 0, TAU); if (l) { g.strokeStyle = l; g.lineWidth = w; g.stroke(); } if (f) { g.fillStyle = f; g.fill(); } };
  const disc = (x, y, r, f, o = 2.5) => { if (r <= 0) return; if (o) oval(x, y, r + o, r + o, '#000'); oval(x, y, r, r, f); };
  const arc = (x, y, r, i, j, c, w, ry) => { if (r <= 0) return; g.beginPath(); g.ellipse(x, y, r, ry ?? r, 0, i, j); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  const cord = (P, c, w, o = 2.4) => { if (P.length < 2) return; g.lineCap = g.lineJoin = 'round'; for (const [f, l] of [['#000', w + o * 2], [c, w]]) { if (!f) continue; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } };
  const path = (fn, i, j, n = 14) => Array.from({ length: n + 1 }, (_, k) => fn(lerp(i, j, k / n)));
  // 大字：黑边套彩边
  const txt = (t, x, y, h, f = '#fff', { an = 0, al = 1, rim = '', font = 'Stamp,"Noto Serif SC",serif', o = .24 } = {}) => { if (h < 2 || al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(an); g.font = `900 ${h}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = h * o; g.strokeText(t, 0, 0); if (rim) { g.strokeStyle = rim; g.lineWidth = h * .1; g.strokeText(t, 0, 0); } g.fillStyle = f; g.fillText(t, 0, 0); g.restore(); };
  // 一道刀痕：l 半长，q 划到哪儿，f 收到哪儿，w 胖瘦，bend 弯多少
  const blade = (x, y, an, l, q, f, c, w = .13, bend = 0, core = '#fff') => { if (q <= 0 || f >= 1 || l < .5) return; const e = lerp(-l, l, out(q)), t = lerp(-l, l * .9, f * f), h = l * w * (1 - f * .8), m = (t + e) / 2, Y = v => bend * l * (1 - (v / l) ** 2); at(x, y, an, 1, () => { for (const [k, col] of [[3, '#000'], [1.5, c], [0, core]]) { if (!col) continue; g.beginPath(); g.moveTo(t - k * 2.4, Y(t)); g.quadraticCurveTo(m, 2 * Y(m) - (Y(t) + Y(e)) / 2 - h - k * 1.6, e + k * 2.4, Y(e)); g.quadraticCurveTo(m, 2 * Y(m) - (Y(t) + Y(e)) / 2 + h + k * 1.6, t - k * 2.4, Y(t)); g.closePath(); g.fillStyle = col; g.fill(); } }); };
  // 溅血：一滴滴往外甩，拖着尾巴，最后往下坠
  // 打中的是残影就没有血
  const drops = (L, c) => { if (TO.gone) return; for (const [o, f] of [[2.4, '#000'], [0, c]]) { g.beginPath(); for (const [X, Y, m, l, k] of L) { const M = m + o; g.moveTo(X + cos(k + 1.4) * M, Y + sin(k + 1.4) * M); g.arc(X, Y, M, k + 1.4, k - 1.4, true); g.lineTo(X - cos(k) * (l + o * 1.8), Y - sin(k) * (l + o * 1.8)); g.closePath(); } g.fillStyle = f; g.fill(); } };
  const blood = (x, y, r, q, c, s, n = 14) => { if (q <= 0 || q >= 1) return; n = floor(n * 1.7); const R = rng(s + 5), e = out(q * 1.15), K = Array.from({ length: 5 }, () => R() * TAU); drops(Array.from({ length: n }, (_, i) => { const an = K[i % 5] + (R() + R() - 1) * (i % 3 ? .55 : 2.6), v = .22 + R() ** 1.4 * .95, d = r * (.16 + v * .95 * e), m = r * (.016 + R() ** 2.4 * .066) * (1 - q ** 3), l = min(d * .62, m * (2 + 10 * (1 - e))), X = x + cos(an) * d, Y = y + sin(an) * d * .92 + r * .75 * q * q; return [X, Y, m, l, atan2(Y - y - r * .9 * q * q, X - x)]; }), c); };
  // 顺着一个方向甩出去的血：an 往哪边甩，w 散得多开
  const spray = (x, y, an, r, q, s, c = '#C8102E', n = 18, w = .5) => { if (q <= 0 || q >= 1) return; const R = rng(s + 71), e = out(min(1, q * 1.25)); drops(Array.from({ length: n }, () => { const k = an + (R() + R() - 1) * w * 1.6, v = .25 + R() * .85, d = r * v * e, m = r * (.013 + R() ** 2 * .048) * (1 - q ** 3), l = min(d * .85, m * (3 + 14 * (1 - e))); return [x + cos(k) * d, y + sin(k) * d + r * .55 * q * q * v, m, l, k]; }), c); };
  // 炸出去的碎片、石头、火星
  const shards = (x, y, r, q, C, s, n = 14, fall = .5) => { if (q <= 0 || q >= 1) return; const R = rng(s + 23), e = out(q); for (let i = 0; i < n; i++) { const an = R() * TAU, d = r * (.35 + R() * .8) * e, m = r * (.07 + R() * .11) * (1 - q ** 2), X = x + cos(an) * d, Y = y + sin(an) * d * .85 + r * fall * q * q, t = an + q * 7 * (R() - .5); poly([spin(X, Y, m * 1.7, t), spin(X, Y, m, t + 2.2), spin(X, Y, m * .9, t + 3.9)], C[i % C.length], '#000', 3.2 * (1 - q ** 4)); } };
  const rocks = (x, y, r, q, s, n = 9, C = ['#8B8578', '#6D675C', '#A79F8F'], up = 1) => { if (q <= 0 || q >= 1) return; const R = rng(s + 31); for (let i = 0; i < n; i++) { const v = (R() - .5) * 2, X = x + v * r * (.4 + .9 * q), Y = y - sin(min(1, q * 1.15) * PI) * r * (.45 + R() * .75) * up, m = r * (.07 + R() * .1) * (1 - q ** 4), k = q * 6 * v + i; poly(Array.from({ length: 6 }, (_, j) => spin(X, Y, m * (.75 + (j * 37 % 5) * .1), k + j * TAU / 6)), C[i % C.length], '#000', 3.4); } };
  const sparks = (x, y, r, q, C, s, n = 12, w = 2.4) => { if (q <= 0 || q >= 1) return; const R = rng(s + 41), e = out(q); for (let i = 0; i < n; i++) { const an = R() * TAU, d = r * (.5 + R() * .6), A = spin(x, y, d * e, an), B = spin(x, y, d * max(0, e - .35 * (1 - q)), an); cord([B, A], C[i % C.length], w * (1 - q) + .4, 1.5 * (1 - q)); } };
  // 一柱从 a 射到 b 的光：q 头走到哪儿，f 收得多细，o 冲过头多少
  const beam = (a, b, q, f, w, C, { wob = 0, over = 0, t = 0, from = 0 } = {}) => { if (q <= 0 || f >= 1) return; const L = hypot(b[0] - a[0], b[1] - a[1]) + over, an = angOf(a, b), h = w * (1 - f), e = L * q, s = L * from; if (e <= s) return; at(a[0], a[1], an, 1, () => { C.forEach(([k, c]) => { g.beginPath(); const n = 12, m = h * k; g.moveTo(s - m * .25, 0); for (let i = 0; i <= n; i++) { const X = lerp(s, e, i / n); g.lineTo(X, -m * (min(1, .35 + i * .3)) - wob * sin(i * 1.7 + t * 60) * m); } g.quadraticCurveTo(e + m * 1.1, 0, e, m); for (let i = n; i >= 0; i--) { const X = lerp(s, e, i / n); g.lineTo(X, m * (min(1, .35 + i * .3)) + wob * sin(i * 1.9 + t * 60 + 2) * m); } g.closePath(); g.fillStyle = c; g.fill(); }); }); };
  // 3×3 那一片地亮一下，让人看清打的是哪几格。战斗里由 ground.js 的 lit 照真打到的格子亮，这里就不画了
  const zone = (b, al, c, k = 1.5) => { if (al <= 0 || T.lit) return; const r = cell(b) * k; veil(al, () => { g.fillStyle = c; g.globalAlpha *= .2; g.fillRect(b[0] - r, b[1] - r, r * 2, r * 2); g.globalAlpha /= .2; g.strokeStyle = c; g.lineWidth = 2.5; g.setLineDash([9, 6]); g.strokeRect(b[0] - r, b[1] - r, r * 2, r * 2); g.setLineDash([]); }); };
  const streak = (x, y, r, q, c, s, n = 16, C2 = '#fff') => { if (q <= 0 || q >= 1) return; const R = rng(s + 13), e = out(q * 1.2); for (let i = 0; i < n; i++) { const k = (i + R() * .8) / n * TAU, l = r * (.62 + R() * .62), i0 = l * lerp(.42, .97, e), i1 = l * lerp(.72, 1.12, e), w = r * (.018 + R() * .03) * (1 - q ** 2), A = spin(x, y, i0, k), T = spin(x, y, i1, k), M = spin(x, y, lerp(i0, i1, .3), k), nx = -sin(k) * w, ny = cos(k) * w; if (w > .45) poly([A, [M[0] + nx, M[1] + ny], T, [M[0] - nx, M[1] - ny]], i % 3 ? c : C2, '#000', 3.6 * (1 - q ** 3)); } };
  // 滚开的烟，散的时候整个淡下去
  const dust = (x, y, r, q, c, s, n = 9) => { if (q <= 0 || q >= 1) return; const R = rng(s + 17), L = Array.from({ length: n }, (_, i) => { const m = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [x + m * r * (.35 + .75 * out(q)), y - R() * r * .4 * out(q) - (1 - abs(m)) * r * .1, r * (.16 + R() * .13) * (.55 + .75 * sin(min(1, .15 + q) * PI * .8))]; }), o = 3.6 * (1 - q); veil(1 - seg(q, .5, 1), () => { for (const [m, f] of [[o, '#000'], [0, c]]) { g.beginPath(); for (const [px, py, pr] of L) { g.moveTo(px + pr + m, py); g.arc(px, py, pr + m, 0, TAU); } g.fillStyle = f; g.fill(); } }); };
  // 地裂：从中间往外的黑口子，越远越细，里头透着光
  const fissure = (x, y, r, q, c, s, n = 7, flat = .42) => { if (q <= 0 || q >= 1) return; const R = rng(s + 61), e = out(q * 2.4), L = Array.from({ length: n }, (_, i) => { const k = (i + R() * .7) / n * TAU, l = r * (.6 + R() * .5) * e; return [k, Array.from({ length: 6 }, (_, j) => { const t = j / 5, o = j && j < 5 ? (R() - .5) * r * .2 * e : 0; return [x + cos(k) * l * t - sin(k) * o, y + (sin(k) * l * t + cos(k) * o) * flat]; })]; }); veil(1 - q ** 4, () => { for (const [m, f] of [[1, '#000'], [.4, c]]) { if (!f) continue; g.beginPath(); for (const [k, P] of L) { const w = r * .05 * m, nx = -sin(k), ny = cos(k) * .7; P.forEach(([X, Y], j) => { const h = w * (1 - j / 5); j ? g.lineTo(X + nx * h, Y + ny * h) : g.moveTo(X + nx * h, Y + ny * h); }); for (let j = 5; j >= 0; j--) { const h = w * (1 - j / 5); g.lineTo(P[j][0] - nx * h, P[j][1] - ny * h); } g.closePath(); } g.fillStyle = f; g.fill(); } }); };
  // 打中的那一下：炸开、放射线、一圈气浪
  const smack = (x, y, U, u, c, s, k = 1) => { if (u <= 0 || u >= 1) return; ring(x, y, U * 1.7 * k * out(u), 6 * (1 - u) * k, c, 1 - u); streak(x, y, U * 1.5 * k, u, c, s, 15); boom(x, y, U * .82 * k, min(.999, u * 1.25), c, s); };
  // 小图形：每层 [路径, 填色, 描线色, 线宽]，填色写 1 就用传进来的 tint。范围大约 ±50
  const SP = {}, sprite = (n, L) => { SP[n] = L.map(([d, f, l, w]) => ({ p: new Path2D(d), f, l, w })); };
  const put = (n, x, y, size, { an = 0, flip = 0, sx = 1, sy = 1, al = 1, tint = '#fff', ink = '', o = 2.6 } = {}) => {
    const L = SP[n], k = size / 100; if (!L || k <= .01 || al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(an); g.scale(k * sx * (flip ? -1 : 1), k * sy); g.lineJoin = g.lineCap = 'round';
    if (o) { g.strokeStyle = '#000'; g.lineWidth = o * 2 / k; for (const q of L) if (q.f) g.stroke(q.p); }
    for (const q of L) { if (q.f) { g.fillStyle = ink || (q.f === 1 ? tint : q.f); g.fill(q.p); } if (q.l && !ink) { g.strokeStyle = q.l; g.lineWidth = q.w || 4; g.stroke(q.p); } } g.restore();
  };
  // 月牙形的飞斩，an 是飞的方向
  const moon = (x, y, an, r, k, c, core = '#fff', o = 2.6) => { if (r <= 1) return; at(x, y, an, 1, () => { for (const [m, f] of [[o * 1.7, '#000'], [o * .8, c], [0, core]]) { if (!f) continue; g.beginPath(); g.moveTo(-r * .5, -r - m); g.quadraticCurveTo(r * .62 + m, 0, -r * .5, r + m); g.quadraticCurveTo(r * (.62 - k * 1.5) - m, 0, -r * .5, -r - m); g.closePath(); g.fillStyle = f; g.fill(); } }); };
  // 火苗一条条往上舔，先铺黑边再一层层叠颜色
  const FIRE = [['#E8281A', 1], ['#FF7A1E', .76], ['#FFD23C', .5], ['#FFF6D8', .26]];
  const lick = (x, y, h, w, lean) => { g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * .85, y - h * .36, x - w * .1 + lean * .2, y - h * .5, x + lean, y - h); g.bezierCurveTo(x + w * .5 + lean * .3, y - h * .62, x + w * .85, y - h * .32, x + w / 2, y); g.quadraticCurveTo(x, y + w * .3, x - w / 2, y); };
  const blaze = (x, y, r, h, s, t, { n = 7, C = FIRE, al = 1, lean = 0, o = 3 } = {}) => { if (h <= 1 || al <= 0) return; const R = rng(s + 3), L = Array.from({ length: n }, (_, i) => { const m = n > 1 ? i / (n - 1) * 2 - 1 : 0, f = R() * TAU; return [x + m * r * .86, y + (1 - abs(m)) * r * .12, h * (1 - m * m * .55) * (.72 + .28 * sin(t * 21 + f)) * (.78 + R() * .35), r * 1.5 / max(2.2, n * .52), lean * h + sin(t * 15 + f) * h * .13]; }); veil(al, () => { g.beginPath(); for (const [a, b, c, d, e] of L) lick(a, b + o * .4, c + o * 2.6, d + o * 2, e); g.fillStyle = '#000'; g.fill(); for (const [f, k] of C) { g.beginPath(); for (const [a, b, c, d, e] of L) lick(a, b, c * k, d * (.3 + k * .7), e * k); g.fillStyle = f; g.fill(); } }); };
  // 把场上的头像藏起来，换成自己画的：切成几片错开、压扁、拧歪
  const cover = (o, v = 1) => T.hide(o === A0 ? 0 : 1, v), FACE = 52;
  const sliced = (u, x, y, r, an, n, off, al = 1) => { for (let i = 0; i < n; i++) { const h = r * 2 / n, d = off(i); g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.rect(-r * 3, -r + i * h - (i ? 0 : r), r * 6, h + (i && i < n - 1 ? .4 : r)); g.clip(); g.rotate(-an); mug(u, cos(an) * d, sin(an) * d, r, { al }); g.restore(); } };
  // 拖着尾巴的一团气，q 走到哪儿
  const comet = (P, q, len, w, C) => { if (q <= 0) return; const n = 9, L = []; for (let i = 0; i <= n; i++) L.push(P(max(0, q - len * (1 - i / n)))); for (const [c, k] of C) { g.beginPath(); const N = L.map((o, i) => { const u = L[min(n, i + 1)], v = L[max(0, i - 1)], d = atan2(u[1] - v[1], u[0] - v[0]) + PI / 2, h = w * k * (i / n) ** .8; return [o, h * cos(d), h * sin(d)]; }); N.forEach(([o, X, Y], i) => i ? g.lineTo(o[0] + X, o[1] + Y) : g.moveTo(o[0] + X, o[1] + Y)); N.reverse().forEach(([o, X, Y]) => g.lineTo(o[0] - X, o[1] - Y)); g.closePath(); g.fillStyle = c; g.fill(); const e = L[n]; g.beginPath(); g.arc(e[0], e[1], w * k, 0, TAU); g.fill(); } };
  // 一圈小字绕着转
  const orbit = (T, x, y, r, t, h, f, o = {}) => T.forEach((c, i) => { const q = t + i / T.length * TAU; txt(c, x + cos(q) * r, y + sin(q) * r * (o.flat || 1), h, f, { ...o, an: o.up ? 0 : q + PI / 2 }); });
  // 对话气泡
  const bubble = (t, x, y, h, q, { tail = 1, f = '#fff', ink = '#111', al = 1 } = {}) => { if (q <= 0 || al <= 0) return; const L = t.split('\n'), w = max(...L.map(v => [...v].length)) * h * 1.08 + h * 1.1, hh = L.length * h * 1.22 + h * .8; veil(al, () => at(x, y, 0, back(min(1, q)), () => { for (const [m, c] of [[3.2, '#000'], [0, f]]) { g.beginPath(); g.ellipse(0, 0, w / 2 + m, hh / 2 + m, 0, 0, TAU); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(tail * w * .1 - h * .35 - m, hh * .4); g.lineTo(tail * w * .34, hh / 2 + h * .75 + m * 1.6); g.lineTo(tail * w * .1 + h * .45 + m, hh * .4); g.closePath(); g.fill(); } g.fillStyle = ink; g.font = `900 ${h}px "Noto Sans SC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((v, i) => g.fillText(v, 0, (i - (L.length - 1) / 2) * h * 1.22)); })); };

  /* ---------- 好几家都用到的小图形和画法。只有一家用的在那家自己的文件里 ---------- */
  sprite('hand', [['M-13 48C-22 40-27 32-32 20L-46-2C-50-10-41-16-35-10L-24 6-25-30C-25-39-13-39-13-30L-11-5-10-42C-10-51 2-51 2-42L2-4 5-38C6-47 17-46 16-37L14 1 20-23C22-31 32-29 30-20L27 12C26 28 22 40 15 48Z', 1], ['M-12-3-12 8M2-2V9M14 2 13 11M-24 8C-14 14-10 24-11 34', 0, 'rgba(0,0,0,.45)', 3.5]]);
  sprite('fist', [['M-46-14C-46-26-36-30-26-30L16-33C34-33 45-24 47-10L47 13C45 28 34 35 18 35L-22 35C-36 35-46 29-46 16Z', 1], ['M47-13C38-18 28-17 20-15M48 1C39-3 28-3 20-1M46 15C38 11 28 11 20 13M20-32C12-22 12 22 20 34M-8 35C-14 20 2 12 13 17C22 21 20 31 11 34', 0, 'rgba(0,0,0,.6)', 4]]);
  sprite('nail', [['M-48-8H-37V-3.6H32L49 0 32 3.6H-37V8H-48Z', 1], ['M-34 0H28', 0, 'rgba(255,255,255,.6)', 2]]);
  sprite('hammer', [['M-5-14H5V50H-5Z', '#A8763F'], ['M-30-36H28C35-36 35-12 28-12H-30C-37-12-37-36-30-36Z', '#C9CDD6'], ['M-30-24H28', 0, 'rgba(255,255,255,.55)', 3]]);
  sprite('straw', [['M-7-22H7L9-13H38L45-4 38 5H11L14 22 24 48H8L0 30-8 48H-24L-14 22-11 5H-38L-45-4-38-13H-9Z', '#D9B36A'], ['M0-50a14 14 0 1 1 0 28a14 14 0 1 1 0-28Z', '#E4C37D'], ['M-8-21H8M-12 9H12M-37-13-37 5M37-13 37 5M-21 40H-10M21 40H10', 0, '#8C3B2E', 4.5], ['M-5-15 3 6M4-14-4 4M-26-9-20 1M26-9 20 1M-13 24-16 38M13 24 16 38M-5-42 4-30', 0, 'rgba(120,80,20,.65)', 2.4]]);
  sprite('imp1', [['M-14-14C-40-44-52-20-22-4ZM14-14C40-44 52-20 22-4Z', 'rgba(220,214,255,.85)'], ['M0-26C20-26 28-10 26 6C24 24 12 32 0 32S-24 24-26 6C-28-10-20-26 0-26Z', 1], ['M-10-8a8 8 0 1 0 .1 0ZM10-8a8 8 0 1 0 .1 0Z', '#fff'], ['M-9 0a3 3 0 1 0 .1 0ZM11 0a3 3 0 1 0 .1 0Z', '#000'], ['M-12 16Q0 26 12 16', 0, '#000', 4], ['M-8 32-12 44M8 32 12 44', 0, '#000', 4]]);
  sprite('imp2', [['M-32 26C-40 6-30-26 0-30C30-28 40 4 32 26C24 38 18 24 10 34C2 42-6 24-14 34C-20 40-28 36-32 26Z', 1], ['M0-18a15 15 0 1 0 .1 0Z', '#fff'], ['M2-9a6 7 0 1 0 .1 0Z', '#C8102E'], ['M-18 18 -10 14 -2 19 6 14 14 19 20 15', 0, '#000', 3.6]]);
  sprite('imp3', [['M-48 8C-44-14-30-22-14-20C4-34 34-28 44-8C50 8 42 24 24 26C10 34-6 26-16 20C-30 26-44 22-48 8Z', 1], ['M12-6C24-14 40-10 44 0C40 14 24 18 10 12Z', '#3A0A18'], ['M14-6 18 1 23-9 27-1 33-9 36 0 42-4M12 11 17 5 21 13 26 6 31 13 36 6', 0, '#fff', 3], ['M4-17a4 4 0 1 0 .1 0Z', '#FFE36B'], ['M-34 0-30 10M-24-6-20 14M-10-10-6 16', 0, 'rgba(0,0,0,.4)', 3]]);
  sprite('dragon', [['M-34-18C-46-34-44-46-52-50C-34-52-24-40-22-28ZM-16-28C-20-44-14-54-18-60C-2-54-2-40-4-30Z', '#F4E3B0'], ['M-50 10C-52-14-34-32-10-32C2-34 12-30 20-24L46-20C52-16 50-8 44-6L24-2 40 4C46 8 44 16 36 18L10 22C-4 34-30 36-42 26Z', 1], ['M22-4 27 4 31-4 36 3 41-5M12 20 17 11 22 18 27 9 32 15', 0, '#fff', 3.4], ['M0-18a6 6 0 1 0 .1 0Z', '#FFD23C'], ['M2-14a2.4 3.4 0 1 0 .1 0Z', '#000'], ['M-10-22C-2-27 8-24 12-18M36-16C42-26 52-26 58-34M38 14C46 20 52 18 60 26M-36 4C-30 14-18 18-6 16', 0, 'rgba(0,0,0,.65)', 3]]);
  sprite('soul', [['M-30 30C-44 12-36-20-14-32C-4-52 6-44 6-34C28-34 44-10 34 14C30 32 14 28 6 38C-4 46-20 44-30 30Z', 1], ['M-18-12a7 9 0 1 0 .1 0ZM8-14a7 9 0 1 0 .1 0Z', '#1A0F28'], ['M-16 14C-8 6 8 6 14 12C10 28-10 30-16 14Z', '#1A0F28'], ['M-26-8C-30 4-28 14-22 22M24-14C30-4 28 8 22 16', 0, 'rgba(60,30,110,.5)', 3]]);
  sprite('ball', [['M0-46A46 46 0 1 1 0 46A46 46 0 1 1 0-46Z', '#C6CEDA'], ['M-34 20A40 40 0 0 0 34 20A52 52 0 0 1-34 20Z', '#7D8798'], ['M-14-26a9 7 0 1 0 .1 0Z', '#fff']]);
  sprite('coin', [['M0-44A44 44 0 1 1 0 44A44 44 0 1 1 0-44Z', '#FFC928'], ['M0-30A30 30 0 1 1 0 30A30 30 0 1 1 0-30Z', '#FFE27A'], ['M-10-14H12L-2 16', 0, '#B26A00', 8]]);
  sprite('cleaver', [['M-49-5H-16V5H-49C-52 5-52-5-49-5Z', '#5A4632'], ['M-18-12H-12V12H-18Z', '#C9A24B'], ['M-12-11H44L50-4V11H-12Z', '#D8DEE8'], ['M-12 1H50V11H-12Z', '#A9B3C6'], ['M-4-11 4 11M8-11 16 11M20-11 28 11M32-11 40 11', 0, '#F4F1E4', 6], ['M-44-5-40 5M-36-5-32 5M-28-5-24 5', 0, 'rgba(0,0,0,.5)', 3]]);
  sprite('bone', [['M-34-6C-46-18-54-4-44 0C-54 4-46 18-34 6L34 6C46 18 54 4 44 0C54-4 46-18 34-6Z', '#F6F0DC'], ['M-28 0H26', 0, 'rgba(150,130,90,.6)', 3]]);
  sprite('mfist', [['M-50-16H-20V16H-50Z', '#5B6B80'], ['M-22-26H20C36-26 48-18 48-4V8C48 20 36 27 20 27H-22Z', '#8FA0B4'], ['M48-10H22M49 1H20M47 12H22M22-26V27', 0, 'rgba(0,0,0,.6)', 4], ['M-44-9H-28M-44 0H-28M-44 9H-28', 0, '#C9A24B', 4], ['M-6-14a5 5 0 1 0 .1 0ZM-6 6a5 5 0 1 0 .1 0Z', '#C9A24B']]);
  sprite('gun', [['M-18-20H44V-8H4V0H-8L-14 32C-16 38-34 38-36 30L-28-6C-28-14-26-20-18-20Z', '#4A5262'], ['M-14-18H8V-3H-14Z', '#7C879A'], ['M-14-13H8M-14-8H8', 0, 'rgba(0,0,0,.5)', 2.5], ['M-30 0-20 2-25 32-33 30Z', '#8C5A34'], ['M38-24H44V-20H38Z', '#4A5262'], ['M-6 2C-6 12 6 12 6 1', 0, '#4A5262', 4]]);
  sprite('knife', [['M-49-6C-51-9-49-12-46-12H-14V2H-46C-50 2-50-3-49-6Z', '#5A3A28'], ['M-14-14H30C42-12 50-2 50 4C44 14 28 15 10 14H-14Z', '#E3E9F2'], ['M-14 6C10 8 34 8 48 5C42 14 28 15 10 14H-14Z', '#fff'], ['M-42-5a2 2 0 1 0 .1 0ZM-28-5a2 2 0 1 0 .1 0Z', '#D9D2C0']]);
  sprite('truck', [['M-50-28H12V20H-50Z', '#F1F4F8'], ['M12-14H32C38-14 42-8 44 0L50 6V20H12Z', '#3E7BD6'], ['M18-8H30C34-8 36-4 38 2H18Z', '#BFE6FF'], ['M-42-10H4', 0, '#E8432E', 7], ['M-36 14a10 10 0 1 0 .1 0ZM30 14a10 10 0 1 0 .1 0Z', '#22262E'], ['M-36 20a4 4 0 1 0 .1 0ZM30 20a4 4 0 1 0 .1 0Z', '#C9CDD6'], ['M46 8a3 3 0 1 0 .1 0Z', '#FFE27A']]);
  sprite('bed', [['M-48 2H48V24H-48Z', '#F6F2E6'], ['M-10-2C10-12 40-10 48 2V24H-14Z', '#5B86C4'], ['M-42-14H-16C-10-12-10 4-16 6H-42C-48 4-48-12-42-14Z', '#fff'], ['M-48 24V34M48 24V34', 0, '#8C5A34', 7], ['M-4 8C10 2 28 2 44 8', 0, 'rgba(255,255,255,.6)', 4]]);
  sprite('star5', [['M0-46 12-15 45-14 19 7 28 39 0 20-28 39-19 7-45-14-12-15Z', 1], ['M-10-18 0-36', 0, 'rgba(255,255,255,.75)', 4]]);
  sprite('bricks', [['M-50-50H50V50H-50Z', '#B4785A'], ['M-50-30H50M-50-10H50M-50 10H50M-50 30H50M-20-50V-30M18-50V-30M-36-30V-10M0-30V-10M34-30V-10M-20-10V10M18-10V10M-36 10V30M0 10V30M34 10V30M-20 30V50M18 30V50', 0, '#6B3F2C', 5], ['M-46-46H-24V-34H-46ZM4-26H30V-14H4ZM-16 14H-4V26H-16Z', 'rgba(255,220,190,.35)']]);
  sprite('ghost', [['M-28 40C-36 10-34-44 0-44S36 10 28 40C20 30 14 46 6 36C0 46-8 30-14 40C-20 46-24 34-28 40Z', 1], ['M-11-18a5 8 0 1 0 .1 0ZM11-18a5 8 0 1 0 .1 0Z', '#10202A'], ['M-22-20C-20-32-10-38-2-38', 0, 'rgba(255,255,255,.8)', 4]]);
  sprite('candle', [['M-9-8H9V44H-9Z', '#F4EFE0'], ['M0-48C14-28 12-14 0-12C-12-14-14-28 0-48Z', '#FFB03A'], ['M0-34C6-24 6-16 0-15C-6-16-6-24 0-34Z', '#FFF6D8'], ['M-9 0C-4 8 0-2 4 6C6 10 9 4 9 0', 0, 'rgba(160,140,90,.8)', 3]]);
  sprite('spear', [['M-50-3H12V3H-50Z', '#5A3A28'], ['M10-9C24-10 40-5 50 0C40 5 24 10 10 9L16 0Z', '#DCE4EE'], ['M14-14 20 14', 0, '#C8102E', 5], ['M22 0H44', 0, 'rgba(90,100,130,.8)', 2.4]]);
  sprite('shiki', [['M0-6C-14-34-44-36-50-22C-40-20-34-8-10 2ZM0-6C14-34 44-36 50-22C40-20 34-8 10 2Z', '#E9F6FF'], ['M0-20C14-20 16 0 10 14L0 40-10 14C-16 0-14-20 0-20Z', 1], ['M-5-8a4 5 0 1 0 .1 0ZM5-8a4 5 0 1 0 .1 0Z', '#10202A'], ['M-36-24-22-10M36-24 22-10M-6 10 6 10', 0, 'rgba(0,0,0,.5)', 3]]);
  sprite('skull', [['M0-44C28-44 40-24 36 0C34 12 28 14 24 18V34H-24V18C-28 14-34 12-36 0C-40-24-28-44 0-44Z', '#F6F0DC'], ['M-16-12a10 11 0 1 0 .1 0ZM16-12a10 11 0 1 0 .1 0Z', '#1A0F14'], ['M0 8-6 20H6Z', '#1A0F14'], ['M-14 22V34M-4 24V34M6 24V34M15 22V34', 0, '#1A0F14', 3.5]]);
  sprite('pan', [['M-50-4H-10V4H-50Z', '#22262E'], ['M16-24A25 25 0 1 1 15.9-24Z', '#4A5262'], ['M16-15A16 16 0 1 1 15.9-15Z', '#6E7A8E'], ['M6-6 14-12', 0, 'rgba(255,255,255,.7)', 4]]);
  sprite('can', [['M-22-32H22V32H-22Z', '#E8433F'], ['M-22-32C-22-40 22-40 22-32C22-26-22-26-22-32Z', '#D8DEE8'], ['M-22-6C-8 6 8-14 22-2V12C8 0-8 20-22 8Z', '#fff'], ['M-22 32C-22 40 22 40 22 32', 0, '#8A93A6', 4]]);
  sprite('cone', [['M-8-44H8L30 32H-30Z', '#FF7A1E'], ['M-16-16H16L21 2H-21Z', '#fff'], ['M-40 30H40V42H-40Z', '#E8602A']]);
  sprite('chair', [['M-22-46H-14V44H-22ZM18-6H26V44H18Z', '#8C5A34'], ['M-22-8H28V4H-22Z', '#C9925A'], ['M-22-42H-14V-20H-22Z', '#C9925A'], ['M-14 22H18', 0, '#8C5A34', 6]]);
  sprite('bucket', [['M-32-24H32L24 36H-24Z', '#6FA8DC'], ['M-32-24C-32-34 32-34 32-24C32-16-32-16-32-24Z', '#3D6E9E'], ['M-30-24C-24-56 24-56 30-24', 0, '#000', 5]]);
  sprite('umbrella', [['M0-44C34-40 48-14 48 2C40-6 30-6 24 2C16-6 6-6 0 2C-6-6-16-6-24 2C-30-6-40-6-48 2C-48-14-34-40 0-44Z', '#7C5BD0'], ['M0-44V34C0 46-16 46-16 34', 0, '#000', 6], ['M0-42C-10-28-22-14-24 0M0-42C10-28 22-14 24 0', 0, 'rgba(0,0,0,.4)', 3]]);
  sprite('feather', [['M-48 4C-30-14 10-18 48-2C20 14-20 16-48 4Z', '#23263A'], ['M-50 4H36M-10 3-20-8M8 2-2-10M-10 4-18 11M10 3 2 10', 0, '#6A7093', 3]]);
  sprite('guitar', [['M10-6H50V4H10Z', '#5A3A28'], ['M46-10H60V8H46Z', '#22262E'], ['M-46-4C-50-26-30-34-16-24C-6-18 4-22 12-14C20-6 18 8 10 14C2 20-6 16-16 22C-30 32-48 22-46-4Z', '#D9402E'], ['M-18-8a9 9 0 1 0 .1 0Z', '#1A0F14'], ['M-38-4H54M-38 2H54', 0, '#fff', 1.8], ['M-36-18C-30-24-22-22-16-18', 0, 'rgba(255,255,255,.7)', 4]]);
  sprite('exec', [['M-6 26H6V50H-6Z', '#5A3A28'], ['M-24 18H24V27H-24Z', '#C9A24B'], ['M-9 18V-40L0-54 9-40V18Z', '#FFFBE8'], ['M0-46V16', 0, '#E8C46E', 3.4]]);
  sprite('fan', [['M0 40-46-14C-28-38 28-38 46-14Z', '#FFFDF2'], ['M0 40-46-14C-40-22-32-28-24-31ZM0 40-6-35C2-36 10-35 18-33Z', '#E8433F'], ['M0 40-30-26M0 40-12-34M0 40 8-35M0 40 26-29', 0, '#000', 2.4], ['M-6 34H6V50H-6Z', '#5A3A28']]);
  sprite('bloom', [['M0 0C-14-46 14-46 0 0C40-28 52-4 0 0C44 20 24 44 0 0C-24 44-44 20 0 0C-52-4-40-28 0 0Z', 1], ['M0-9a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z', '#FFD23C'], ['M0-14V-30M13-5 28-12M9 12 19 25M-9 12-19 25M-13-5-28-12', 0, 'rgba(255,255,255,.6)', 3]]);
  sprite('roach', [['M-34 0C-34-16-10-20 8-16C22-14 30-8 32 0C30 8 22 14 8 16C-10 20-34 16-34 0Z', '#7A4A24'], ['M-30-2H10M10-14C16-6 16 6 10 14', 0, '#3A2210', 3.4], ['M30-3C40-16 50-18 58-16M30 3C40 16 50 18 58 16', 0, '#000', 2.8], ['M-14-15-24-28M0-16-2-30M12-14 22-26M-14 15-24 28M0 16-2 30M12 14 22 26', 0, '#000', 3.6], ['M22-6a2.6 2.6 0 1 0 .1 0Z', '#fff']]);
  sprite('rock', [['M-30-34 6-46 38-26 46 8 26 38-14 44-44 20-46-10Z', '#9A9284'], ['M-30-34 6-46 38-26 10-18-16-10Z', '#BDB5A5'], ['M10-18 46 8 26 38-4 20Z', '#7C7568'], ['M-16-10-4 20-14 44', 0, '#6B6458', 3]]);
  sprite('crate', [['M-40-26H40V38H-40Z', '#A9713A'], ['M-46-38H46V-24H-46Z', '#8C5A2A'], ['M-40-4H40M-40 16H40', 0, '#6B4220', 4], ['M-9-30H9V14H-9Z', '#FFFDF2'], ['M0-24V8M-5-16H5M-5-4H5', 0, '#C8102E', 4]]);
  sprite('tower', [['M-32-50H32V50H-32Z', '#A8B2C0'], ['M-24-42H-10V-28H-24ZM10-42H24V-28H10ZM-24-20H-10V-6H-24ZM10-20H24V-6H10ZM-24 2H-10V16H-24ZM10 2H24V16H10Z', '#4A5E7A', '#000', 2], ['M-10 28H10V50H-10Z', '#5A4A3A']]);
  sprite('leaf', [['M-46 4C-24-26 20-26 46 0C20 22-24 24-46 4Z', '#6FAE4A'], ['M-46 4C-16-2 16-2 40 0', 0, '#3F7A2E', 4]]);
  sprite('pillar', [['M-20-46H20V46H-20Z', '#B9B2A6'], ['M-27-52H27V-42H-27ZM-27 42H27V52H-27Z', '#8E877B'], ['M-8-40V40M8-40V40', 0, '#8E877B', 4]]);
  const rockAt = (x, y, r, k) => poly(Array.from({ length: 6 }, (_, j) => spin(x, y, r * (.75 + (j * 37 % 5) * .1), k + j * TAU / 6)), '#A79F8F', '#000', 3.4);
  const TIE = '#F0C24B', INKB = '#1D2A44';
  const ICE = ['#7FD0F2', '#CFF3FF', '#fff'];
  const crystal = (x, y, h, w, an, al = 1) => { if (h <= 1) return; veil(al, () => at(x, y, an, 1, () => { poly([[-w / 2, 0], [-w * .62, -h * .55], [-w * .06, -h], [w * .6, -h * .6], [w / 2, 0]], ICE[0], '#0B2A3C', 5); poly([[-w / 2, 0], [-w * .62, -h * .55], [-w * .06, -h], [-w * .08, 0]], ICE[1]); poly([[-w * .06, -h], [w * .16, -h * .5], [-w * .08, -h * .08]], ICE[2]); })); };
  const SONG = '#FFB84D', RIBBON = '#E8433F';
  const charm = (c, x, y, h, k = 0, al = 1) => veil(al, () => at(x, y, k, 1, () => { g.fillStyle = '#FFFDF2'; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.rect(-h * .34, -h * .7, h * .68, h * 1.4); g.stroke(); g.fill(); g.strokeStyle = RIBBON; g.lineWidth = 1.6; g.strokeRect(-h * .27, -h * .62, h * .54, h * 1.24); g.fillStyle = '#B3122B'; g.font = `900 ${h * .5}px Stamp,"Noto Serif SC",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, 0, 0); }));
  const mugOver = (a, al) => { cover(a, al); mug(WHO, a[0], a[1], FACE * a[2], { al }); };
  const beamLine = (A, B, w, c) => { const k = angOf(A, B), nx = -sin(k), ny = cos(k), S = (h, f) => poly([A, [lerp(A[0], B[0], .8) + nx * h, lerp(A[1], B[1], .8) + ny * h], B, [lerp(A[0], B[0], .8) - nx * h, lerp(A[1], B[1], .8) - ny * h]], f); S(w * .5 + 2.6, '#000'); S(w * .5, c); S(w * .2, '#fff'); };
  const CE = '#5C8CFF';
  const LUCK = '#FFD85C', twink = (x, y, r, k, c = LUCK) => { if (r > .8) poly(Array.from({ length: 8 }, (_, i) => spin(x, y, i % 2 ? r * .34 : r, k + i * PI / 4)), c, '#000', 3); };
  const note = (x, y, z, k, c, al = 1, two = 0) => veil(al, () => at(x, y, k, z / 40, () => { for (const [e, f] of [[3.4, '#000'], [0, c]]) { g.fillStyle = f; g.strokeStyle = f; g.lineCap = 'round'; g.lineJoin = 'round'; if (two) { g.beginPath(); g.ellipse(-11, 13, 7 + e, 5 + e, -.4, 0, TAU); g.ellipse(11, 9, 7 + e, 5 + e, -.4, 0, TAU); g.fill(); g.lineWidth = 3.6 + e * 2; g.beginPath(); g.moveTo(-5, 11); g.lineTo(-5, -15); g.lineTo(17, -19); g.lineTo(17, 7); g.stroke(); g.lineWidth = 6 + e * 2; g.beginPath(); g.moveTo(-5, -14); g.lineTo(17, -18); g.stroke(); } else { g.beginPath(); g.ellipse(-4, 13, 8 + e, 6 + e, -.4, 0, TAU); g.fill(); g.lineWidth = 3.6 + e * 2; g.beginPath(); g.moveTo(3, 11); g.lineTo(3, -18); g.quadraticCurveTo(14, -12, 12, -1); g.stroke(); } } }));
  // 音浪：从 o 往 an 那边推出去的一道道弧
  const wavefront = (o, an, r, wide, w, c, al, t) => { if (al <= 0 || r < 2) return; veil(al, () => { for (const [l, f] of [[w + 5, '#000'], [w, c], [w * .34, '#fff']]) { g.beginPath(); for (let i = 0; i <= 26; i++) { const k = an - wide + i / 26 * wide * 2, z = r * (1 + .035 * sin(i * 1.5 + t * 50)); i ? g.lineTo(o[0] + cos(k) * z, o[1] + sin(k) * z) : g.moveTo(o[0] + cos(k) * z, o[1] + sin(k) * z); } g.strokeStyle = f; g.lineWidth = l; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); } }); };
  const IRIS = '#E23B3B';
  // 一只会眨的大眼睛：op 睁开多少，lk 往哪边看
  const orb = (x, y, z, op, lk, c = IRIS, { bleed = 0, t = 0, al = 1 } = {}) => { if (z < 3 || al <= 0) return; const w = z, h = z * .56 * op, eye = m => { g.beginPath(); g.moveTo(-w * m, 0); g.quadraticCurveTo(0, -h * 1.75 * m, w * m, 0); g.quadraticCurveTo(0, h * 1.75 * m, -w * m, 0); g.closePath(); }; veil(al, () => at(x, y, 0, 1, () => { eye(1); g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = z * .17; g.stroke(); g.strokeStyle = c; g.lineWidth = z * .07; g.stroke(); g.fillStyle = '#F8F3EA'; g.fill(); g.save(); eye(1); g.clip(); const X = lk[0] * w * .3, Y = lk[1] * h * .3; for (let i = 0; i < 9; i++) { const k = i / 9 * TAU + .3; line(fork([cos(k) * w * .95, sin(k) * h * .95], [X + cos(k) * w * .42, Y + sin(k) * w * .42], 31 + i, w * .16, 4), `rgba(200,16,46,${.35 + bleed * .6})`, 1.6 + bleed * 1.6); } oval(X, Y, w * .4, w * .4, '#000'); oval(X, Y, w * .35, w * .35, c); for (let i = 0; i < 16; i++) { const k = i / 16 * TAU; line([spin(X, Y, w * .14, k), spin(X, Y, w * .33, k)], 'rgba(0,0,0,.4)', 2); } oval(X, Y, w * .07, w * .27, '#000'); oval(X + w * .13, Y - w * .14, w * .07, w * .07, '#fff'); g.restore(); for (let i = -3; i <= 3; i++) { const m = i / 3.4, bx = m * w * .8, by = -h * .88 * (1 - m * m * .7); line([[bx, by], [bx + m * w * .16, by - z * .22 * op]], '#000', z * .055); } })); };
  const KNUCK = '#D98A5E', DOWN = PI / 2;
  const katana = (o, k, z, al = 1, len = 1, broken = 0) => veil(al, () => at(o[0], o[1], k, 1, () => { const L = z * len; poly([[-z * .3, -z * .035], [0, -z * .035], [0, z * .035], [-z * .3, z * .035]], '#2A2D48', '#000', 5); poly([[-z * .02, -z * .1], [z * .03, -z * .1], [z * .03, z * .1], [-z * .02, z * .1]], '#C9A24B', '#000', 4.4); const tip = broken ? [[L * .94, -z * .05], [L, -z * .005], [L * .88, z * .02], [L * .95, z * .045]] : [[L * .92, -z * .045], [L, -z * .005], [L * .9, z * .04]]; poly([[z * .03, -z * .045], ...tip, [z * .03, z * .045]], '#DCE4EE', '#000', 5); line([[z * .05, z * .012], [L * .88, z * .012]], 'rgba(90,100,130,.7)', 2); }));
  const fireArc = (o, r, k0, k1, w, al, t, s) => { if (al <= 0 || abs(k1 - k0) < .02) return; veil(al, () => { for (const [m, c] of [[1.3, '#000'], [1, '#E8281A'], [.72, '#FF7A1E'], [.42, '#FFD23C'], [.18, '#fff']]) { g.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const e = i / n, k = lerp(k0, k1, e), z = r + w * m * sin(e * PI * .92 + .1) ** .7 * (.7 + .3 * sin(i * 2.1 + t * 40 + s)); i ? g.lineTo(o[0] + cos(k) * z, o[1] + sin(k) * z) : g.moveTo(o[0] + cos(k) * z, o[1] + sin(k) * z); } for (let i = n; i >= 0; i--) { const e = i / n, k = lerp(k0, k1, e), z = r - w * m * .55 * sin(e * PI * .92 + .1) ** .7; g.lineTo(o[0] + cos(k) * z, o[1] + sin(k) * z); } g.closePath(); g.fillStyle = c; g.fill(); } }); };
  // 炸开的火球：一团团滚着往外翻，最后变成黑烟
  const fireball = (x, y, r, q, s) => { if (q <= 0 || q >= 1) return; const R = rng(s + 91), e = out(q * 1.5), L = Array.from({ length: 13 }, (_, i) => { const k = i / 13 * TAU + R(), D = r * (i ? .32 + R() * .46 : 0) * e; return [x + cos(k) * D, y + sin(k) * D * .9 - r * .3 * q, r * (.34 + R() * .2) * (i ? 1 : 1.25) * sin(min(1, .25 + q * .85) * PI) ** .7]; }), c = seg(q, .42, .85); veil(1 - seg(q, .8, 1), () => { for (const [m, f, w] of [[1, '#000', 3.6], [1, c > .5 ? '#4A3D3A' : '#E8421A', 0], [.76, c > .5 ? '#6B5A54' : '#FF7A1E', 0], [.5, c > .7 ? '#7D6B64' : '#FFC23C', 0], [.26, c > .3 ? '' : '#FFF6D8', 0]]) { if (!f) continue; g.beginPath(); for (const [X, Y, z] of L) { g.moveTo(X + z * m + w, Y); g.arc(X - (1 - m) * z * .2, Y - (1 - m) * z * .3, max(0, z * m + w), 0, TAU); } g.fillStyle = f; g.fill(); } }); };
  const ROPE = '#D8B46A';
  // 麻绳：黄底带一节节的斜纹
  const rope = (P, w) => { cord(P, ROPE, w, 2.2); for (let i = 1; i < P.length - 1; i++) { const u = P[i - 1], v = P[i + 1], k = atan2(v[1] - u[1], v[0] - u[0]) + .9; line([spin(P[i][0], P[i][1], w * .5, k), spin(P[i][0], P[i][1], w * .5, k + PI)], '#8A6428', 1.8); } }, coil = (o, r, n, q, al = 1) => veil(al, () => { for (let i = 0; i < n; i++) { const t = seg(q, i / n, (i + 1) / n), y = o[1] + (n > 1 ? (i / (n - 1) * 2 - 1) : 0) * r * .5, w = r * Math.sqrt(max(.1, 1 - (((n > 1 ? i / (n - 1) * 2 - 1 : 0)) * .5) ** 2)); if (t > 0) rope(path(e => [o[0] - w + 2 * w * e, y + sin(e * PI) * r * .2], 0, t, 9), r * .17); } });
  const lunge2 = (a, b, p, i0, i1, o0, o1, near = 1.05) => { const an = angOf(a, b), U = big(b), S = [b[0] - cos(an) * U * near, b[1] - sin(an) * U * near], q = io(seg(p, i0, i1)), k = io(seg(p, o0, o1)); return [mix(mix(a, S, q), a, k), q, S]; };

  /* ---------- 每个术式一个图案和一种颜色：扩张术式、极之番、术式反转和领域都用它。x y 位置，z 大小，k 转了多少，al 透明度，c 颜色 ---------- */
  const CS = { frame: '#7FE3C4', blood: '#E0142E', speech: '#FFE27A', shadow: '#8E86B8', infinity: '#6E7BFF', shrine: '#FF3B30', spirit: '#7C6BD6', copy: '#F2E3B0', mass: '#FFC83D', soul: '#B69CFF', gravity: '#B07BFF', gamble: '#FF4FB0', court: '#E8C46E', amber: '#5CEBFF', comic: '#FF6FA8', ladder: '#FFE9A0', undying: '#C9D2B0', brain: '#D88CFF', straw: '#5B7BFF', ratio: '#F0C24B', boogie: '#5CC8FF', puppetry: '#5CEBFF', ice: '#7FD0F2', rot: '#B3478C', build: '#C9D6EA', solo: '#FFB84D', hakuna: '#38E08C', receipt: '#F4C542', star5: '#8FC2FF', seance: '#BFE9FF', sky: '#5BB4F0', blast: '#5C8CFF', track: '#7DF0E0', warp: '#C79BFF', tsukumo: '#9BE8D0', orizuki: '#8FA8FF', crow: '#5B7BFF', beast: '#FFC93C', reverse: '#FF8FC7', freeze: '#A9C3D9', miracle: '#FFD85C', melody: '#FF5A8A', glare: '#E23B3B', hands: '#C9B98F', fists: '#D98A5E', flame: '#FF7A1E', bomb: '#FF9A3C', hair: '#8F6BE8', doll: '#D8B46A', gpen: '#E8E8EE', volcano: '#FF8A1E', flora: '#7ED957', tide: '#3AA8FF', pox: '#A3B18A', roach: '#A3A86A', ask: '#B0C4FF' };
  const spr = (n, o = {}) => (x, y, z, k, al, c) => put(n, x, y, z * (o.z || 1), { an: k + (o.an || 0), al, tint: o.tint || c, o: 3 });
  const MO = { blast: (x, y, z, k, al, c) => veil(al, () => { disc(x, y, z * .4, c, 3); disc(x, y, z * .24, '#fff', 0); }) }, mo = (id, fn) => { MO[id] = fn; };

  /* ---------- 没有正式名字的领域：每个术式一幅自己的景。den(术式, 画一次的底, 每一帧动的东西) ---------- */
  const DEN = {}, den = (id, bg, fx) => { DEN[id] = { bg, fx }; }, frac = v => v - floor(v);
  Fx.DRAW.den = (a, b, p, c, z, s, x) => { tune(); tell(); const d = DEN[x?.den]; if (!d || d.bad) return; try { x.bg ? d.bg(x.R) : d.fx(max(0, x.t), x.q); } catch (e) { d.bad = 1; console.error('领域', x.den, e); } };
  Fx.DRAW.inkpot = (a, b, p, c, z, s, x) => { tune(); tell(); x?.fn?.(); };
  const sky = (...c) => { const l = g.createLinearGradient(0, 0, 0, H); c.forEach(([p, f]) => l.addColorStop(p, f)); g.fillStyle = l; g.fillRect(0, 0, W, H); };
  const lamp = (x, y, r, c, al = 1) => { if (r <= 0) return; g.save(); g.globalAlpha *= al; const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, c); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
  const mesh = (c, f, y0 = 0, y1 = H) => { g.fillStyle = c; g.beginPath(); let k = 0; for (let y = y0; y < y1 + 6; y += 7, k++) for (let x = k % 2 * 4; x < W + 6; x += 8) { const r = f(x / W, y / H); if (r > .3) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } } g.fill(); };
  const ridge = (y, h, n, R, c) => { const P = [[-9, H + 9], [-9, y]]; for (let i = 0; i <= n; i++) P.push([W * i / n, y - h * (.2 + R() * .8)]); P.push([W + 9, y], [W + 9, H + 9]); poly(P, c); };
  const land = (y, c0, c1) => { const l = g.createLinearGradient(0, y, 0, H); l.addColorStop(0, c0); l.addColorStop(1, c1); g.fillStyle = l; g.fillRect(0, y, W, H - y); };
  // 地上往远处收的线
  const lanes = (y, c, n = 13, w = 1.4) => { for (let i = 0; i <= n; i++) line([[W / 2 + (i - n / 2) * W * .05, y], [W / 2 + (i - n / 2) * W * .34, H + 9]], c, w); for (let i = 1; i < 8; i++) { const Y = y + (H - y) * (i / 7) ** 2; line([[0, Y], [W, Y]], c, w); } };
  const orb0 = (x, y, r, c, rim) => { lamp(x, y, r * 2, rim, .55); oval(x, y, r, r, c); };
  // 图案先印成一张小图，后面一帧要画几十个也不卡。名字前面带 # 的是小图形，不带的是术式自己的图案；ink 整个涂成一种颜色当剪影
  const STAMP = new Map(), stampOf = (id, z, c, ink) => {
    z = max(8, Math.round(z / 6) * 6); const key = id + z + c + ink; let o = STAMP.get(key); if (o) return o; if (STAMP.size > 220) STAMP.clear(); const w = Math.ceil(z * 1.5), k = 1.5, cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(w * k); const q = cv.getContext('2d'), keep = [g, W, H]; q.scale(k, k);
    Fx.paint(q, w, w, 'inkpot', [0, 0, 1], [0, 0, 1], 0, '', 1, 1, { fn: () => { if (id[0] === '#') put(id.slice(1), w / 2, w / 2, z, { tint: c || '#fff', ink, o: ink ? 0 : 2.6 }); else (MO[id] || MO.blast)(w / 2, w / 2, z, 0, 1, c || CS[id] || CE); } }); [g, W, H] = keep; tell();
    if (ink) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = ink; q.fillRect(0, 0, cv.width, cv.height); } o = { cv, w }; STAMP.set(key, o); return o;
  };
  const lay = (id, x, y, z, { an = 0, al = 1, c = '', ink = '', flip = 0, sy = 1 } = {}) => { if (al <= .01 || z < 3) return; const o = stampOf(id, z, c, ink), s = z / max(8, Math.round(z / 6) * 6); g.save(); g.globalAlpha *= min(1, al); g.translate(x, y); if (an) g.rotate(an); g.scale(s * (flip ? -1 : 1), s * sy); g.drawImage(o.cv, -o.w / 2, -o.w / 2, o.w, o.w); g.restore(); };
  // 一直往下落、往上飘的东西
  const fall = (n, t, q, v, fn, s = 0) => { for (let i = 0; i < n; i++) { const u = frac(q(i + s) + t * v * (.6 + q(i + s + 90) * .8)); fn(q(i + s + 180) * W, u * H * 1.24 - H * .12, i, u, q(i + s + 270)); } };
  const float = (n, t, q, v, fn, s = 0) => fall(n, t, q, v, (x, y, i, u, r) => fn(x, H - y, i, u, r), s);
  const pulse = (x, y, r, t, T, c, w = 5, flat = 1) => { const u = frac(t / T); oval(x, y, r * out(u), r * out(u) * flat, '', c, w * (1 - u)); };
  const scene = id => DEN[id] && { bg: (c, w, h, R) => Fx.paint(c, w, h, 'den', [0, 0, 1], [0, 0, 1], 0, '', 1, 1, { den: id, bg: 1, R }), fx: (c, w, h, t, q) => Fx.paint(c, w, h, 'den', [0, 0, 1], [0, 0, 1], 0, '', 1, 1, { den: id, t, q }) };

  /* ---------- 哪一招用哪一套 ---------- */
  const NAME = {};
  for (const [k, l] of Object.entries({
    jie: '解', ba: '捌', kai: '开', world: '斩断世界的斩击', swarm: '咒灵群', hong: '虹龙', yuan: '假想怨灵', uzu: '极之番·漩涡', nails: '飞钉', kanzashi: '簪', resonance: '共鸣', touch: '触碰', blades: '改变自身', souls: '多重魂·拨体', doors: '列车门', pachi: '弹珠', jackpot: '大奖', heavy: '加重一拳', garuda: '凰轮', hole: '黑洞',
    ratio: '七比三', blunt: '钝面', collapse: '瓦落瓦落', clap: '拍手', clap3: '连拍', feint: '假拍', rocketfist: '推进器重拳', cannon: '大祓炮', cannon3: '三重大祓炮', frost: '霜凪', icefall: '直瀑', icewall: '冰墙', acid: '溅血', decay: '朽', wingking: '翅王', bullet7: '第七发子弹', liquid: '液态金属', bug: '虫铠', truesphere: '真球', dance: '起舞', ritual: '完整仪式', beat: '踏拍', tempo: '加快节奏', knives: '菜刀', truck: '卡车', inn: '两天一夜', southstar: '标星', adjacent: '相邻的星', fistmaster: '降下拳师', tyrant: '降下暴君', skytwist: '扭转天空', skybreak: '碎空', shot: '直射', homing: '追踪弹', fullblast: '全力放出', twin: '双式神', noose: '绞杀', blinkback: '闪身', drop: '带到半空',
    broom: '扫帚俯冲', sickwind: '镰异断', clutter: '杂物齐飞', jelly: '毒触手', jellycap: '伞盖', jellystab: '群刺', crows: '鸦群', crowsight: '高空索敌', kamikaze: '神风', xiezhi: '獬豸', turtle: '灵龟', kirin: '麒麟', ryu: '龙', tank: '硬吃重击', trade: '贴身换拳', stasis: '定住伤口', tradewound: '以伤换伤', luck: '攒下的运气', miracle: '一次放空', strum: '扫弦', solo: '独奏', glare: '瞪视', stare: '死死盯住', palms: '合掌', ankle: '抓踝', fistrain: '拳雨', bigfist: '正拳', fireblade: '火刃', rekindle: '续刃', tooth: '牙齿手雷', armbomb: '断臂', hairturn: '急转', hang: '收绳', tiehand: '缠手', manga: '读分镜', gpen: '收尾大格',
    float: '反重力', press: '重压', gavel: '法槌', confiscate: '没收', execution: '处刑人之剑', tsukkomi: '吐槽', bandage: '没事人', manzai: '漫才舞台', lightfall: '洒下的光', erase: '抹消术式', ladder: '邪去侮之梯', undead: '死不了', barrier: '随手的结界', oldbody: '前一具身体的术式', insight: '千年的眼力', mimic: '现学现用', swapblade: '刀上换术式', roots: '树根', seed: '咒之种子', bloom: '供花', tsunami: '大浪', fishes: '死累累涌军', coffin: '棺木', count3: '数三声', roaches: '虫潮', festering: '烂生刀', ask: '提问', scissors: '剪刀',
  })) for (const n of l.split(' ')) NAME[n] = k;
  /* ---------- 没有专属画面的招：对手的、兵器的、拳脚的。写 [画法, 花样]，或者直接写画法 ---------- */
  const also = (k, o, l) => { for (const n of l.split(' ')) NAME[n] ??= o || o === '' ? [k, o] : k; };
  // 牙齿、爪子、扑过来
  also('chomp', { z: 1.05 }, '扑咬');
  also('chomp', { z: 1.5, c: '#8A5A6E', eyes: 0, teeth: 8 }, '腹口');
  also('chomp', { z: 1.8, w: '咕咚' }, '吞咽');
  also('chomp', { z: 1.45, c: '#5A6B4A' }, '咬柱');
  also('chomp', { z: 1.1, c: '#6E9A4A' }, '啃咬');
  also('chomp', { z: 1.2, c: '#7A4A2A', fang: 1, blood: '#8E3FA0', hit: '#B48CFF' }, '毒牙');
  also('chomp', { z: 1.45, c: '#8A7A5A', teeth: 8 }, '啃石');
  also('chomp', { z: 2.3, area: 1, c: '#3E6B4A', w: '轰' }, '吞山');
  also('chomp', { z: 1.2, c: '#5C8FC0' }, '大口咬');
  also('ram', { fly: 1, c: '#C9C2A0' }, '扑脸');
  also('ram', { fly: 1, c: '#B9A9D8' }, '坠落 踏空');
  also('ram', { fly: 1, c: '#CDBFA6' }, '砸落 落地');
  also('ram', { c: '#C9B8A6' }, '扑抱 手爬 追赶 硬吃');
  also('ram', 0, '冲撞 撞击 牛角 相扑 拼命 弹射 头槌');
  also('ram', { c: '#9FB0C9' }, '遍杀即灵体');
  also('ram', { fly: 1, c: '#A8C48A' }, '跳跃');
  also('ram', { c: '#BFE9FF' }, '三倍音速');
  also('ram', { fly: 1, spin: 1, c: '#E6D9B8' }, '直升机');
  also('ram', { fly: 1, c: '#FF9A3C' }, '喷气俯冲');
  also('ram', { c: '#FFF1A8' }, '亚光速');
  also('ram', { spin: 1, c: '#E05A4A' }, '滚撞');
  also('ram', { fly: 1 }, '追击');
  // 拳头
  also('punch', { big: 1 }, '重拳 换核');
  also('punch', { big: .8 }, '肘击 铁拳');
  also('punch', { big: 1, tint: '#4A4A52' }, '捶胸重拳');
  also('punch', { n: 5 }, '近身缠斗 蒙头');
  also('punch', { n: 4 }, '磨拳'); also('punch', { n: 2, big: .6 }, '当身'); also('kick', { n: 3 }, '蹴肋'); also('kick', 0, '足扫 足络'); also('kick', { spin: 1 }, '旋状踢'); also('manji', 0, '卍踢'); also('backbreak', 0, '踏折腰'); also('yamaarashi', 0, '山岚'); also('tomoe', 0, '巴投');
  also('punch', { n: 3 }, '老手');
  also('punch', { n: 9 }, '乱打一气');
  also('chain', { m: 'rope', n: 4 }, '早绳');
  also('punch', { n: 7, big: .6 }, '七连击');
  also('punch', { big: 1, c: '#FFE27A' }, '加班');
  also('punch', { big: 1.2, tint: '#3A3A44', late: '#FFD23C' }, '激震掌');
  also('punch', { late: '#5C8CFF' }, '迳庭拳');
  also('punch', { soul: 1, c: '#BFE9FF' }, '灵魂打击 打中灵魂');
  also('punch', { n: 4, tint: '#8FA86A' }, '四臂');
  also('punch', { n: 8, big: 1 }, '四臂连拳');
  also('punch', { n: 8, zap: 1, c: '#5CEBFF' }, '带电的拳头');
  also('punch', 0, '补拳 近身');
  also('punch', { big: 1, c: '#B48CFF', late: '#B48CFF' }, '重手');
  also('punch', { big: 1.3, tint: '#9A9284', c: '#CDBFA6' }, '石拳');
  also('punch', { big: .8, c: '#B48CFF' }, '借命');
  also('punch', { big: 1.4, tint: '#9AA88A', c: '#C8D4B0' }, '合尸');
  also('punch', { big: .8, c: '#8FE0FF', late: '#8FE0FF' }, '领域展延');
  also('punch', { n: 5, tint: '#B4824A' }, '抡胳膊');
  also('punch', { tint: '#D8505A', c: '#FF3B4E' }, '血拳');
  // 腿
  also('kick', 0, '扫腿 侧踢 飞膝 踹臂 膝撞 摸刀 蹬腿');
  also('kick', { n: 7 }, '连踢');
  also('kick', { spin: 1 }, '飞踢 一脚 踹门 重踢');
  // 巴掌和大手
  also('slap', 0, '巴掌');
  also('slap', { z: 1.9, tint: '#9A8CA8' }, '长臂');
  also('slap', { s: 'paw', tint: '#3A3A44', z: 1.9 }, '熊掌');
  also('slap', { s: 'paw', tint: '#FFF6E8', z: 1.7 }, '招手');
  also('slap', { tint: '#D9D4E4', w: '弹' }, '弹指');
  also('slap', { down: 1, z: 2.3 }, '单手');
  also('slap', { down: 1, arm: 0, s: 'bricks', z: 3, area: 1 }, '人墙');
  also('slap', { down: 1, z: 3.4, tint: '#D9D4E4' }, '里香');
  also('slap', { down: 1, z: 3.4, tint: '#5A7A9A' }, '巨掌');
  also('slap', { down: 1, z: 3.5, tint: '#F4EAD0' }, '白骨巨掌');
  also('squeeze', { from: 'back', tint: '#D9CFC0', z: 1.9 }, '掐脖 拖走');
  also('squeeze', { z: 2.4 }, '握拳');
  also('squeeze', { z: 2.4, tint: '#C8503A', up: 1 }, '攥腰');
  also('squeeze', { z: 2.6, tint: '#D9D4E4', up: 1 }, '攥紧 怨灵出手');
  also('squeeze', { z: 2, tint: '#C8503A' }, '撕扯');
  also('squeeze', { z: 1.7, w: '咔嚓' }, '卸臂');
  also('squeeze', { z: 2.1, tint: '#A9713A' }, '熊抱');
  also('grabs', { n: 10, tint: '#8E7BA8' }, '多臂');
  also('grabs', { n: 10 }, '拖拽');
  also('grabs', { n: 2, tint: '#9A8A6E' }, '地手');
  also('grabs', { n: 3, tint: '#D9CFC0' }, '拽人');
  also('grabs', { water: 1, n: 3, tint: '#7FB08A' }, '拖下水');
  also('grabs', { water: 1, n: 5, tint: '#9FB8C4' }, '拽脚');
  also('grabs', { n: 13, tint: '#9AA88A' }, '尸群');
  also('toss', 0, '拎人');
  also('toss', { h: 2.4 }, '摔投 怪力 相扑摔 抱腰掷 小手返'); 
  also('toss', { h: 4.4 }, '扔下 高空抛人 利爪');
  // 刀剑
  also('iai', 0, '劈砍 抢步 削发 撩刀 长柄刀 拦腰砍 随身咒具');
  also('iai', { slow: 1 }, '闭眼 居合 拔刀 一刀');
  also('iai', { slow: 1, c: '#BFE9FF' }, '释魂刀');
  also('iai', { n: 3 }, '夺刀 逼角');
  also('iai', { n: 4 }, '咒具 咒具抢攻');
  also('iai', { n: 6 }, '连斩');
  also('iai', { n: 8, area: 1 }, '齐斩');
  also('iai', { c: '#C9A2FF' }, '挥刀');
  also('iai', { c: '#BFE9FF' }, '掠空');
  also('iai', { c: '#FF9A7A' }, '斩鬼刀');
  also('iai', { c: '#FFFDF2' }, '纸刃');
  also('iai', { n: 3, area: 1, c: '#FF9A7A' }, '飞天');
  also('backstab', { s: 'knife' }, '偷袭 断后路 偷刺 短刀 毒刀');
  also('backstab', 0, '无声 跨步');
  also('backstab', { s: 'fist', blunt: 1 }, '贴身 绕背');
  also('backstab', { s: 'ring3', up: 1, blunt: 1, z: 1.5 }, '锡杖');
  also('backstab', { s: 'nail', tint: '#BDEBFF', smoke: '#DDF4FF', c: '#BDEBFF' }, '冰刃');
  also('backstab', { s: 'none', blunt: 1, w: '蜕壳' }, '蜕壳');
  also('backstab', { s: 'none', blunt: 1, w: '不见了', smoke: '#CFE6EE' }, '披天');
  also('backstab', { s: 'none', blunt: 1, w: '不见了', smoke: '#C9C2D4' }, '烟丸');
  also('thrust', 0, '长枪');
  also('thrust', { s: 'nail', n: 3, L: 1.2, pole: '#E8DCC8', c: '#E8DCC8' }, '长甲');
  also('thrust', { s: 'knife', c: '#FF3B4E', L: 0, z: 1.3 }, '献血');
  also('thrust', { n: 2, s: 'knife', L: 0, z: 1.1 }, '攻眼');
  also('thrust', { s: 'cleaver', L: 0, z: 1.7, c: '#FFD9A8' }, '天逆鉾');
  also('thrust', { s: 'nail', tint: '#C23A2E', pole: '#C23A2E', fat: 1.5, z: 1.3, c: '#FF9A7A' }, '磨尖的游云');
  also('thrust', { s: 'knife', L: 2.6, z: 1 }, '薙刀');
  also('thrust', { s: 'katana', L: 0, z: 1.6 }, '发抖 突刺');
  also('thrust', { s: 'nail', n: 4, L: 1.8, pole: '#D9C2B0', c: '#E8DCC8' }, '细刃');
  also('thrust', { s: '-', n: 3, L: 2.2, pole: '#5A4A3A', zap: 1, c: '#5CEBFF', blood: '#5CEBFF' }, '长棍');
  also('thrust', { s: 'nail', n: 6, L: 2.2, pole: '#3A2A3A', c: '#8E7BA8', z: 1.2 }, '蛛脚');
  // 抡起来砸
  also('smash', { s: 'fan', z: 1.9, w: '啪', c: '#FFD23C' }, '敦盛');
  also('smash', { s: 'tree', z: 3.6, area: 1, w: '轰' }, '天狗倒');
  also('smash', { s: 'tree', z: 3.1, w: '轰' }, '巨木');
  also('smash', { s: 'club', z: 3.2, w: '咚' }, '铁棒');
  also('smash', { s: 'exec', z: 3, w: '斩' }, '行刑');
  also('smash', { s: 'rock', z: 4, area: 1, w: '轰' }, '山崩');
  also('smash', { s: 'pillar', z: 2.9, w: '轰' }, '碎柱');
  also('smash', { s: 'pole', z: 3.2, w: '砰', c: '#FF9A7A' }, '游云');
  also('smash', { s: 'axe', z: 3.3, area: 1, w: '轰' }, '大斧');
  also('smash', { s: 'axe', z: 2.6, w: '咚' }, '斧劈');
  also('smash', { s: 'gsword', z: 3.4, w: '斩', c: '#FFF1A8', glow: '#FFF1A8' }, '退魔之剑');
  also('smash', { s: 'candy', z: 3, w: '咚', c: '#FFB7D5' }, '糖棍');
  also('smash', { s: 'rod', z: 2.6, w: '咚' }, '木刀 铁棍');
  also('blunt', 0, '钝刀');
  // 飞过来的
  also('volley', { s: 'rock', sky: 1, area: 1, z: .85, spin: 1, n: 16, c: '#BDB5A5' }, '飞石');
  also('volley', { s: 'nail', sky: 1, n: 4, z: 1.5, tint: '#B4824A', c: '#E6D9B8' }, '木桩');
  also('volley', { s: 'coin', n: 1, z: .6, spin: 1, c: '#FFD23C', w: '叮' }, '硬币');
  also('volley', { s: 'knife', n: 1, z: 1.2, c: '#B48CFF' }, '咒刀 藏刀');
  also('volley', { n: 1, z: 1.3 }, '飞箭');
  also('volley', { n: 1, z: 2.1, c: '#FFD9A8' }, '强弓');
  also('volley', { s: 'bricks', sky: 1, area: 1, spin: 1, n: 12, z: .9, c: '#E8C2A8' }, '掀顶');
  also('volley', { s: 'tower', sky: 1, area: 1, spin: 1, n: 7, z: 1.6 }, '掀楼');
  also('volley', { s: 'spear', n: 1, z: 1.7 }, '投枪');
  also('volley', { s: 'desk', n: 1, z: 1.4, spin: 1, w: '看招' }, '课桌');
  also('volley', { s: 'soul', n: 3, z: .9, tint: '#B9A0C9', c: '#C9A2FF' }, '改造人');
  also('volley', { s: 'cleaver', n: 1, z: 1.5, arc: 60 }, '剑柄上的手');
  also('volley', { s: 'ghost', n: 3, z: 1.2, tint: '#CFE6EE', c: '#CFE6EE', gone: 1 }, '降灵术');
  // 徒弟们的招
  also('ram', { c: '#C9A27A' }, '盔撞 鹿撞 鱼跃');
  also('iai', 0, '横刀 镰刀 柳叶刀 撩斩');
  also('iai', { c: '#FF5A4F' }, '红绳');
  also('iai', { n: 5, c: '#FFFDF2' }, '号外');
  also('squeeze', { from: 'back', tint: '#2A2430', z: 1.9 }, '发绳 手套');
  also('squeeze', { z: 1.8, tint: '#EFE8D8' }, '收线 抽丝 缠丝');
  also('grabs', { n: 9, tint: '#C9B45A' }, '疯稻');
  also('grabs', { n: 9, tint: '#6E9A4A' }, '疯藤');
  also('grabs', { n: 5, tint: '#8FA86A' }, '培养皿');
  also('smash', { s: 'rod', z: 2.6, w: '咚' }, '船桨 竹刀 木鱼 刀柄');
  also('smash', { s: 'axe', z: 2.3, w: '咚' }, '药锄 鸢口');
  also('smash', { s: 'fan', z: 1.7, w: '啪' }, '扇打');
  also('backstab', { s: 'knife', smoke: '#B9A9D8' }, '影舞');
  also('backstab', { s: 'none', blunt: 1, w: '好香', smoke: '#D9C9E8' }, '熏香 花粉');
  also('backstab', { s: 'nail', tint: '#D9EAF4', smoke: '#DDF4FF' }, '针管');
  also('volley', { s: 'nail', n: 6, z: .7 }, '飞针');
  also('volley', { s: 'coin', n: 6, z: .8, spin: 1, c: '#A9713A' }, '念珠 飞盘子');
  also('volley', { s: 'ghost', n: 6, z: .8, tint: '#F4EAD0', c: '#F4EAD0' }, '织鸟');
  also('volley', { s: 'desk', n: 4, z: .9, spin: 1, w: '还你' }, '失物');
  also('kick', { spin: 1 }, '走绳');
  also('thrust', { s: 'nail', L: 1.6, pole: '#6B3F7A', c: '#D9C2E8' }, '阳伞');
  // 小咒灵们的招
  also('chomp', { z: 1.1 }, '圆口 钻咬 帽底 咬手 咬裤脚 啃肩 颚钳 旋牙 断节');
  also('chomp', { z: 1.9 }, '合嘴 吞人 门牙 合琴');
  also('ram', { c: '#B9A9D8' }, '弹跳 裹头 后仰 扑倒 拍击 鼓胀 甩身 滚壳 跃砸 横滚 冲锯 坐倒 滚动 打洞 泄气 顶角 马冲 拧头 前后夹 滑行 碾过');
  also('ram', { fly: 1, c: '#CDBFA6' }, '塌倒 地底翻身 单脚跳');
  also('tail', { c: '#8A6FA8' }, '尾鞭 尾刺 鼻抽 长须 甩颈 尾拍 甩舌 触须 卷鼻');
  also('tail', { n: 5, c: '#5A3A7A', c2: '#C77FB0' }, '触腕 触带 吸盘');
  also('iai', 0, '细足 断弦 掠身 追斩 家传刀 出鞘');
  also('iai', { n: 5, c: '#E6D9B8' }, '崩弦 五指扫弦 转眼');
  also('iai', { n: 4, c: '#fff' }, '抓挠 锯嘴 问藩');
  also('thrust', { s: 'nail', L: 1.4, pole: '#2A1F3A', c: '#C9A2FF' }, '长喙 尖嘴 纸角 毒针');
  also('volley', { s: 'nail', n: 9, z: .7 }, '毒刺 发针 钩足 齐刺');
  also('volley', { s: 'spear', n: 6, area: 1 }, '长枪阵');
  also('volley', { s: 'knife', n: 9, z: .7, spin: 1, area: 1, c: '#DDF4FF' }, '碎镜');
  also('volley', { s: 'rock', n: 7, z: .6, spin: 1 }, '后蹬 琴柱');
  also('volley', { s: 'ghost', n: 5, z: .8, tint: '#2A2036', c: '#5A4A78' }, '黑羽 散群');
  also('squeeze', { from: 'back', z: 1.8, tint: '#EFE8D8' }, '勒绳 死结 勒臂 缠颈 绞绳 蒙脸 撒网 绞身 缠腰 收紧绸带');
  also('squeeze', { z: 1.9 }, '扯嘴角 掐脸 镜中手 揪发');
  also('grabs', { n: 9 }, '乱摸');
  also('slap', { z: 1.9 }, '掌掴 扑翅 前爪 盖脸');
  also('kick', { n: 5 }, '乱踩 踏梦');
  also('kick', 0, '尥蹶子 跺脚 绊脚');
  also('smash', { s: 'pole', z: 2.6, w: '砰' }, '扁担 敲头 抡琴 扫地出门');
  also('smash', { s: 'rock', z: 2.4, w: '咚' }, '铁底 葫芦砸 压肩');
  also('toss', 0, '上担');
  also('mist', { c: '#8E8A98', c2: '#CFCAD8', dizzy: 1 }, '鳞粉 孢子 扬灰 白气 吐雾 化烟 灌喉 喷嚏');
  also('mist', { area: 1, c: '#1E1830', c2: '#4A3F6A' }, '喷墨 暮色 渗开 扑灯 吹灯');
  also('goo', 0, '喷鼻涕 舔手 舔脸 湿舌头');
  also('breath', { k: 'water', n: 3, w0: .45 }, '积水 落雨 转伞 滴落');
  also('breath', { k: 'fire', area: 1, n: 3, w0: .5 }, '滚汤 灰浪 热灰 火尾 怨焰');
  also('breath', { k: 'ice', n: 3, w0: .45 }, '倒吸 吞梦');
  also('foxfire', { area: 0, n: 5 }, '火舌 炙烤');
  also('foxfire', { k: 'blue', n: 7 }, '青火 冷焰 鬼火 笠底青火');
  also('foxfire', { n: 15 }, '坠日');
  also('roar', { w: '咚', c: '#C8503A', area: 1 }, '擂鼓 乱拍');
  also('roar', { w: '呜', c: '#A8D08A' }, '笛声 勾魂曲 弹唱 刀鸣');
  also('roar', { w: '哈' }, '大笑 咧嘴 陪笑 乱拍手 照面');
  also('roar', { w: '嗡', c: '#D9B23C' }, '围着转 叫同伴 振翅 磨牙 回声 错音');
  also('tail', { zap: 1, c: '#7FB8FF' }, '背鳍电');
  also('volley', { s: 'nail', sky: 1, area: 1, n: 20 }, '针雨');
  also('volley', { s: 'ball', n: 1, z: .6, boom: 2, tint: '#fff', c: '#FFD23C' }, '眼球');
  also('volley', { s: 'truck knife bed can cone chair pan umbrella', sky: 1, area: 1, n: 16, z: 1.1 }, '再契象');
  also('volley', { s: 'bone', n: 6, z: .6, spin: 1, c: '#F4EAD0' }, '啃骨');
  also('volley', { sky: 1, area: 1, n: 22 }, '箭雨');
  also('volley', { s: 'bone', sky: 1, area: 1, n: 20, spin: 1, c: '#F4EAD0' }, '骨雨');
  also('volley', { s: 'spear', area: 1, n: 12 }, '投矛');
  also('volley', { s: 'bead', n: 7, z: .36, c: '#C9A23A' }, '铁念珠');
  also('volley', { s: 'shuriken', spin: 1, n: 6, z: .6 }, '手里剑');
  also('volley', { s: 'skull crate bone imp3', area: 1, n: 12, spin: 1, z: .95, c: '#B48CFF' }, '咒物箱');
  also('volley', { s: 'crate', n: 1, z: .9, boom: 2, spin: 1 }, '自制咒具');
  also('volley', { s: 'nail', n: 1, z: 1 }, '拔钉子');
  also('volley', { s: 'mfist', n: 1, z: 1.2, c: '#8FB8E0' }, '飞拳');
  also('gunfire', { n: 6, area: 1 }, '齐射 排枪');
  also('gunfire', { n: 1, r: 3, snipe: 1 }, '点射');
  also('gunfire', { n: 1, snipe: 1 }, '转移');
  also('gunfire', { n: 1, s: 'gun', c: '#B48CFF', z: 1.1 }, '重力枪');
  // 光、气、火、水
  also('breath', { w0: .75, crater: 1 }, '轰击');
  also('breath', { w0: 1, area: 1, crater: 1 }, '咒力放出 轰坑');
  also('breath', { w0: 1.15, area: 1, crater: 1, dark: .6 }, '最大输出');
  also('breath', { k: 'acid', area: 1, n: 3, w0: .45 }, '酸水');
  also('breath', { k: 'water', n: 3, w0: .45 }, '水幕');
  also('breath', { k: 'fire', area: 1, n: 3, w0: .45 }, '尾焰');
  also('breath', { n: 8, area: 1, k: 'fire poison' }, '八首');
  also('breath', { n: 5, k: 'fire ice poison ce blood' }, '借术式');
  also('breath', { k: 'blood', area: 1, crater: 1, w0: 1.15, dark: .6 }, '手指解放');
  also('ray', { area: 1, n: 7 }, '光');
  also('fullblast', 0, '冰沙冲击波');
  also('skybreak', 0, '宇守罗弹');
  also('skytwist', 0, '扭空');
  also('foxfire', { area: 0, n: 5 }, '高热');
  also('foxfire', { k: 'blue', n: 13 }, '狐火');
  also('sky', '', '落雷 引雷');
  also('rain', '', '怨雷 神武解');
  also('storm', '', '满地惊雷');
  also('tsunami', 0, '海水 冲水 翻海');
  also('acid', 0, '毒血');
  also('lightfall', { plain: 1 }, '大祓 反转的光');
  also('fireblade', 0, '焦眉之赳');
  also('rekindle', 0, '断刃续火');
  also('gust', { s: 'ufan', turn: 3 }, '羽扇');
  also('gust', { c: '#E4E0D0', w: '退' }, '一掌');
  also('gust', { c: '#E6D9B8' }, '旋风');
  also('gust', { c: '#fff', turn: 3 }, '拂袖');
  also('mist', { area: 1, c: '#C98A4E', c2: '#F0C48A', dizzy: 1 }, '酒雾');
  also('mist', { hands: 1, area: 1, c: '#5A5468', c2: '#8E86A0' }, '烟手');
  also('mist', { c: '#6E7A5A', c2: '#A8B48A', dizzy: 1, w: '咳' }, '病气');
  also('mist', { area: 1, c: '#5A3A7A', c2: '#9A6FC0' }, '毒雾');
  also('goo', 0, '糖浆');
  also('goo', { c: '#8E3FA0', c2: '#D9A2FF', w: '毒' }, '毒酒');
  // 地面、门、帐
  also('rupture', { w: '轰' }, '地鸣 地裂');
  also('rupture', { c: '#E0A9FF', tint: '#D9D4E4', w: '里香' }, '失控');
  also('rupture', { c: '#FF3B30', dark: .6 }, '有重量的杀意');
  also('press', 0, '反重力机构 压寺');
  also('crush', '', '威压');
  also('float', 0, '重力翻转');
  also('gates', 0, '封路');
  also('gates', { r: 1.4 }, '关门');
  also('gates', { r: 1.2, w: '？' }, '鬼打墙');
  also('curtain', 0, '落帐');
  also('spines', { area: 1 }, '尖刺');
  also('spines', 0, '堵门');
  also('spines', { c: '#8A96A8' }, '剑山盾');
  also('circle', 0, '简易领域');
  also('circle', { c: '#E8C25A' }, '守圈');
  also('circle', { mode: 'petal', c: '#FFB7D5' }, '落花之情');
  also('circle', { mode: 'weave', c: '#E8C25A' }, '弥虚葛笼');
  also('slowtime', { area: 1, w: '慢' }, '时间放慢');
  // 绳子锁链尾巴
  also('chain', { m: 'iron' }, '铁链 锁链');
  also('chain', { m: 'iron', n: 3 }, '万里锁');
  also('chain', { m: 'black', n: 4 }, '黑绳 缚咒');
  also('chain', { m: 'hair', n: 3 }, '缠绕');
  also('chain', { m: 'hair', n: 5, up: 1 }, '长发');
  also('chain', { m: 'web', area: 1 }, '蛛丝');
  also('chain', { m: 'rope', n: 1 }, '绳镖');
  also('chain', { m: 'blood', n: 4 }, '血祭');
  also('chain', { m: 'thread', n: 5 }, '缝线');
  also('tongue', '', '卷舌');
  also('grasp', '', '踩影');
  also('tail', { area: 1, c: '#6E5A4A' }, '横扫');
  also('tail', { c: '#6FAE4A', end: '#D8F0A8' }, '甩尾');
  also('tail', { tip: 'stinger', tz: .95, c: '#2A1F3A', c2: '#5A4A78' }, '蝎尾');
  also('tail', { area: 1, c: '#7A4A2A', c2: '#E8A23C', fat: .42 }, '缠山');
  also('tail', { n: 3, c: '#7A4A2A', c2: '#E8A23C', area: 1 }, '百足');
  also('tail', { n: 9, area: 1, c: '#F2A93B', end: '#FFF6E0' }, '九尾 化身玉藻前');
  // 一群人、一群东西
  also('mob', { s: 'fly', n: 8, w: '嗡', noflip: 1, c: '#9FB08A' }, '钻衣领');
  also('mob', { s: 'roach', n: 16, w: '呕', noflip: 1, c: '#8A6A3A' }, '吐虫');
  also('mob', { s: 'oni', n: 14, w: '出', noflip: 1, tint: '#C2504A', c: '#C2504A' }, '百鬼');
  also('mob', { n: 10 }, '传令 合围');
  also('mob', { s: 'ghost', n: 14, w: '', noflip: 1, tint: '#9A8CA8' }, '包围');
  also('mob', { s: 'shiki', n: 7, w: '去', noflip: 1, tint: '#F4F1E4' }, '式神 式神牵制');
  also('mob', { s: 'shiki', n: 14, w: '去', noflip: 1, tint: '#FFFDF2' }, '纸式神');
  also('mob', { n: 7 }, '车轮战');
  also('mob', { s: 'imp2', n: 9, w: '', noflip: 1, tint: '#A8B06A' }, '扑压');
  also('mob', { n: 16, w: '阵' }, '列阵');
  also('mob', { n: 16, w: '冲' }, '冲锋 军号');
  also('mob', { n: 12, w: '围' }, '围堵 号令 围捕');
  also('mob', { n: 14 }, '围砍');
  also('mob', { s: 'imp1', n: 6, w: '上', noflip: 1, tint: '#D9A860' }, '咒骸助阵');
  also('mob', { s: 'imp3', n: 5, w: '上', tint: '#9FB08A' }, '改造出来的帮手');
  also('pincer', 0, '分身夹击');
  also('pincer', { n: 3, c: '#C9A26A' }, '单性繁殖');
  also('pincer', { n: 3, c: '#8FB8E0' }, '轮番');
  also('pincer', { n: 4, c: '#FFD23C' }, '合击');
  // 叫声
  also('roar', { w: '嗡', c: '#9FB08A' }, '嗡鸣');
  also('roar', { w: '嘻' }, '怪笑');
  also('roar', { w: '啊', area: 1, c: '#FF6B8E' }, '尖叫');
  also('roar', { w: '嘿', c: '#FF5A5A' }, '狞笑');
  also('roar', { w: '呜', c: '#E0506A' }, '骨笛');
  also('roar', { w: '呜', c: '#8FC2FF' }, '哭泣');
  also('roar', { w: '喝', c: '#FFD23C' }, '喝声');
  also('roar', { w: '杀', c: '#FF5A3C' }, '喊杀');
  also('roar', { w: '啦', c: '#C8A24A' }, '军歌');
  also('roar', { w: '噗', c: '#BFE9FF' }, '低笑');
  also('roar', { w: '咔', area: 1, c: '#F4EAD0' }, '牙响');
  also('roar', { w: '怕', c: '#8E6FC0', dark: .55 }, '放出恐惧');
  // 念出来的
  also('script', { t: '怨', boom: 1 }, '血书');
  also('script', { t: '咒杀', c: '#8E2C4E' }, '咒杀');
  also('script', { t: '诅咒', c: '#7A4FC0' }, '诅咒缠身');
  also('script', { t: '咒', c: '#4A8A9A' }, '念咒');
  also('script', { t: '名', c: '#7A4FC0' }, '唤名');
  also('script', { t: '辞世之句', c: '#5A6A8A' }, '吟诗');
  also('script', { t: '念', c: '#8C5A34' }, '念珠');
  also('script', { t: '阿弥陀佛', c: '#B8862A' }, '念经');
  also('script', { t: '罪' }, '宣罪');
  also('script', { t: '教义', c: '#B8862A' }, '念教义');
  also('script', { t: '束缚', c: '#B8862A' }, '当场立下束缚');
  also('script', { t: '完整咒词', c: '#3F6FD0' }, '完整咒词');
  also('script', { t: '欲', c: '#7A4FC0' }, '他化自在');
  also('hieiburn', 0, '火烧比叡山');
  also('talisman', { boom: 1, area: 1, t: '爆' }, '埋符');
  also('talisman', { boom: 1, t: '爆' }, '符纸');
  also('talisman', { t: '阵', c: '#3F8AC8' }, '结阵');
  also('talisman', { t: '禹步', c: '#3F8AC8' }, '禹步');
  also('talisman', 0, '封条');
  // 看穿、躲开、弹回去
  also('parry', { w: '看破' }, '看破');
  also('parry', { w: '不退' }, '铁面 硬扛');
  also('parry', { dodge: 1, w: '替身' }, '替身');
  also('parry', { w: '拆招' }, '拆招');
  also('parry', { w: '预判' }, '预判');
  also('parry', { w: '算准了' }, '算计');
  also('parry', { w: '别动' }, '架刀');
  also('parry', { w: '返还', c: '#FFD23C' }, '龙骨');
  also('parry', { w: '捏碎' }, '捏刀');
  also('parry', { dodge: 1, w: '听风' }, '听风');
  also('parry', { dodge: 1, w: '骗你的' }, '假动作');
  also('parry', { dodge: 1, w: '变形', c: '#C9A2FF' }, '变形');
  also('parry', { w: '挡' }, '挡刀');
  also('parry', { dodge: 1, w: '哈哈' }, '捧场');
  also('parry', { dodge: 1, w: '听声' }, '听声');
  also('parry', { w: '掉头', c: '#8FC2FF' }, '调和');
  also('parry', { w: '龟壳', c: '#8FD0A0' }, '龟壳');
  also('parry', { dodge: 1, w: '嗝', c: '#F0C48A' }, '喝酒');
  // 说话
  for (const [n, t, e, c] of [['假声', '救救我……', '！'], ['叹气', '你还差得远', '……'], ['求救', '好疼……', '！'], ['闲聊', '最近还好吗', '？'], ['数数', '一、二、三', '……'], ['挑衅', '今天拿你练手', '！', '#FF9A7A'], ['报信', '他在这里！', '！'], ['量尺寸', '肋骨正好做衣架', '！', '#FF9A7A'], ['嘲笑', '没吃饭吗', '怒', '#FF7A5A'], ['喊哥哥', '哥哥！', '！'], ['接梗', '这个我会！', '哈', '#FFD23C'], ['挡路', '不、不让！', '？'], ['诱骗', '快来帮帮我', '？'], ['辩论', '三处说不通', '！'], ['告白', '宿傩……', '？', '#FF7FB0'], ['冷笑话', '被子被吹飞了', '……', '#BFE9FF'], ['指点', '这一步走错了', '……'], ['等候', '请先出手', '……'],
    ['罐中子', '下得去手吗', '……', '#C8506A'], ['闲谈', '想看看罐子吗', '……', '#C8506A'], ['点名', '学号七', '到！'], ['警告', '别再往前', '！', '#FFD23C'], ['敲门', '咚 咚 咚', '？'], ['问路', '看见我的腿了吗', '！', '#C8506A'], ['讨价', '零件卖不卖', '……'], ['翻译器', '译文：笨蛋', '？']]) also('talk', { t, e, c: c || '#8FC2FF' }, n);
  // 借别家画好的
  for (const [k, l] of Object.entries({ claw: '泥爪 幻象', clap: '不义游戏', mimic: '模仿', beat: '祈祷之歌', broom: '掠过', rocketfist: '推力加算', touch: '无为转变 摸脸', blades: '刀刃手', meadow: '花田', luck: '奇迹', tank: '颠倒', gpen: 'G笔', manga: '热血台词', hairturn: '盘旋', noose: '轨迹', glare: '捂背 俯视 按弦', decay: '痘疹', ask: '发问', stare: '死盯', bigfist: '推山拳', strum: '旋律咒法', heavy: '星之怒', jie: '宿傩的解 宿傩的斩击', ba: '宿傩的捌' })) also(k, k === 'claw' ? '' : 0, l);
  // 自己打的、捡的兵器，按类型换样子
  const GEAR = { knife: ['backstab', { s: 'knife' }], blade: ['iai', 0], great: ['smash', { s: 'gsword', z: 3, w: '斩' }], spear: ['thrust', 0], staff: ['smash', { s: 'rod', z: 2.7, w: '咚' }], hammer: ['smash', { s: 'hammer', z: 3, w: '咚' }], axe: ['smash', { s: 'axe', z: 2.9, w: '咚' }], chain: ['chain', { m: 'iron' }], bow: ['volley', { n: 1, z: 1.7 }], fist: ['punch', { big: .8, tint: '#8A96A8' }] };
  // 神兵喊出名字，同一件兵器放大了打一片
  const CRY = { knife: ['iai', { n: 7, area: 1, c: '#FFF1A8' }], blade: ['iai', { n: 5, area: 1, c: '#FFF1A8' }], great: ['smash', { s: 'gsword', z: 4.8, area: 1, w: '斩', c: '#FFF1A8', glow: '#FFF1A8' }], spear: ['thrust', { z: 2.3, L: 4, c: '#FFF1A8' }], staff: ['smash', { s: 'rod', z: 4.4, area: 1, w: '轰', c: '#FFF1A8' }], hammer: ['smash', { s: 'hammer', z: 4.6, area: 1, w: '轰', c: '#FFF1A8', glow: '#FF9A3C' }], axe: ['smash', { s: 'axe', z: 4.4, area: 1, w: '轰', c: '#FFF1A8' }], chain: ['chain', { m: 'iron', n: 9, up: 1, area: 1 }], bow: ['volley', { sky: 1, area: 1, n: 24, c: '#FFF1A8' }], fist: ['bigfist', 0] };
  // 对自己用的招
  const SELF = { rest: 'guard', evade: 'sway', counter: 'poise', fly: 'skim', king: 'kingface', rika: 'fullghost', knit: 'knit' }, HELD = { shield: 'bulwark', brolly: 'parasol' };

  /* ---------- 一家术式一个文件，都在 src/fx/ 里。网页版打到谁才下谁的，离线版全装在一起 ---------- */
  const K = {
    TAU, out, lerp, rng, seg, poly, star, boom, ring, line, fork, jolt, white, spin, beast, tape, splat, rays, puff, crack, night, aim, slash, pool, lunge,
    RIM, hasFace, sin, cos, min, max, abs, hypot, atan2, floor, PI, sign, live, def, raw, LID, mug, io, back, hump, big, cell, dirOf, angOf, mix, bz, mid,
    at, veil, oval, disc, arc, cord, path, txt, blade, drops, blood, spray, shards, rocks, sparks, beam, zone, streak, dust, fissure, smack, sprite, put,
    moon, FIRE, blaze, cover, FACE, sliced, comet, orbit, bubble, rockAt, TIE, INKB, ICE, crystal, SONG, RIBBON, charm, mugOver, beamLine, CE, LUCK, twink,
    note, wavefront, IRIS, orb, KNUCK, DOWN, katana, fireArc, fireball, ROPE, rope, coil, lunge2, CS, spr, MO, mo, den, frac, sky, lamp, mesh, ridge, land,
    lanes, orb0, lay, fall, float, pulse
  };
  // 这几招的画面是照着典故单独画的，在 fx/yokai.js、fx/legend.js、fx/emaki.js 里
  also('handhole', 0, '拽进黑洞'); also('flyhead', 0, '飞头咬盔'); also('goldkite', 0, '爱宕金鸢'); also('cepush', 0, '光推咒力'); also('oxcart', 0, '破车'); also('crossing', 0, '落横杆'); also('scissors', 0, '剪到耳根'); also('hedgehat', 0, '探过树篱');
  also('coilmountain', 0, '七圈半'); also('seahead', 0, '黑头顶海'); also('hotpillar', 0, '炮烙铜柱'); also('skullpile', 0, '满腹骷髅'); also('boneking', 0, '掀帘探身'); also('eightheads', 0, '八瓮烈酒');
  also('emptybow', 0, '不射之射'); also('pipefox', 0, '拔塞放狐'); also('bowstring', 0, '空弦驱邪'); also('veildome', 0, '由暗而生'); also('plumstorm', 0, '东风飞梅'); also('wisteria', 0, '紫藤绞颈'); also('peacock', 0, '孔雀障目'); also('horsebow', 0, '流镝马'); also('kagome', 0, '猜背后是谁'); also('heron', 0, '纸鹭寻主'); also('mikoshidrop', 0, '撂下神轿'); also('fudaraku', 0, '补陀落渡海'); also('lightpole', 0, '凝光成柱');
  // 写招的时候顺手标好的画面：画法{花样}
  for (const [n, t] of typeof LOOKS === 'undefined' ? [] : LOOKS) {
    const m = /^([a-z]+)(\{.*\})?$/.exec(t); if (!m) continue; let o = 0;
    if (m[2]) try { o = JSON.parse(m[2].replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":').replace(/'/g, '"').replace(/([:\[,]\s*-?)\.(\d)/g, '$10.$2')); } catch { o = 0; }
    NAME[n] = o ? [m[1], o] : m[1];
  }
  // 第六天魔王：独立绘图作用域，镜头演出与实际棋盘坐标分离。
  (()=>{
const seals=[new Path2D("M779 826 709 739H115L122 711H416C416 616 416 529 409 448H56L63 420H406C383 219 304 59 29 -75L37 -90C384 20 493 178 529 392C561 223 642 26 871 -89C881 -23 916 9 975 20L976 32C701 121 580 268 542 420H939C952 420 963 425 966 435C919 479 839 537 839 537L769 448H537C546 528 548 616 550 711H877C890 711 902 716 904 726C857 769 779 826 779 826Z"),new Path2D("M842 845 768 751H30L39 723H416V-89H439C501 -89 541 -61 541 -53V518C638 446 751 339 807 244C952 176 1006 457 541 541V723H946C962 723 973 728 976 739C925 782 842 845 842 845Z"),new Path2D("M487 601V444H362L315 461C360 519 397 580 428 641H938C953 641 964 646 967 657C919 698 840 758 840 758L770 669H442C459 707 475 745 488 782C514 782 523 789 527 801L364 853C352 795 335 732 311 669H41L49 641H301C243 493 152 344 24 239L32 230C110 269 176 317 233 372V-14H255C313 -14 348 12 348 21V415H487V-90H509C552 -90 602 -66 602 -55V415H748V140C748 128 744 122 729 122C710 122 631 127 631 127V113C673 106 691 93 704 75C715 58 720 30 722 -8C847 4 863 49 863 126V396C884 401 898 409 905 417L789 503L738 444H602V562C626 565 633 574 635 587Z"),new Path2D("M131 726 139 697H521C535 697 546 702 549 713C507 752 437 808 437 808L374 726ZM731 804 724 798C758 768 799 717 812 670C821 664 831 661 839 659L775 580H690C686 652 685 726 687 801C712 805 721 817 722 829L565 845C565 753 567 665 573 580H36L44 551H575C594 314 647 113 789 -28C831 -69 911 -114 960 -71C977 -54 973 -20 939 41L962 211L951 213C933 170 907 117 891 91C881 73 875 73 861 87C748 187 705 357 691 551H939C954 551 965 556 968 567C930 600 870 644 851 658C927 658 954 801 731 804ZM28 43 95 -88C106 -85 117 -76 123 -64C363 11 522 68 629 114L627 127L419 96V296H576C590 296 600 301 603 312C567 349 504 406 504 406L450 325H419V491C442 494 450 503 451 516L307 529V80L229 69V394C251 398 257 406 259 418L126 430V55Z")];
    const hiei = (() => {
      const {sin,cos,PI,pow,abs,min,max,floor}=Math;
      const rnd=i=>{let a=sin(i*43.13+2)*9812;return a-floor(a)},cl=x=>max(0,min(1,x)),ease=x=>(x=cl(x),x*x*(3-2*x)),S=(x,y,t)=>ease((t-x)/(y-x));
      let t,g;
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
      function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
      function gradient(y,h,...cs){let l=g.createLinearGradient(0,y,0,h);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));return l}
      function glow(x,y,r,c){let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'#f3362900');rect(x-r,y-r,2*r,2*r,l)}
      function group(x,y,z,f,alpha=1){if(alpha<=0||z<=0)return;g.save();g.translate(x,y);g.scale(z,z);g.globalAlpha*=min(1,alpha);f();g.restore()}
      const ink='#100c10';
      function pine(x,y,s,c){
       group(x,y,s,()=>{rect(-2,-72,4,74,c);for(let j=0;j<6;j++){
       let w=7+3*j,h=-90+11*j;path(c,`M0 ${h} l${w} 24 -${w*.65} -4 -${w*.25} 6 -${w*1.1} -2Z`)}})
      }
      function ridge(x,i){return 268+i*52+sin(x*.009+i*3)*40+cos(x*.021+i)*14+sin(x*.067)*4}
      const hills=[];
      function mountain(i,c){
       if(!hills[i]){
       const old=g, tile=hills[i]=document.createElement('canvas');
       tile.width=1200;tile.height=700;g=tile.getContext('2d');g.translate(100,0);
       paintHill(i,c);g=old;
       }
       g.drawImage(hills[i],-100,0)
      }
      function paintHill(i,c){
       g.beginPath();g.moveTo(-100,680);for(let x=-100;x<=1100;x+=6)g.lineTo(x,ridge(x,i)+rnd(x)*6);g.lineTo(1100,680);g.fillStyle=c;g.fill();
       for(let j=0;j<112;j++){let x=j*11-120;pine(x,ridge(x,i)+12,.12+rnd(j+6*i)*(.24+i*.07),c)}
      }
      function roof(y,w){
       group(0,y,w/100,()=>{
       path(ink,'M-105 -11 Q-80 3 -26 -32 L-23 -37H23L26 -32Q80 3 105 -11L96 1Q65 13 0 9Q-65 13 -96 1Z');
       path('#a41120','M-104 -10Q-76 0 -24 -33H24Q76 0 104 -10Q79 4 22 -29H-22Q-79 4 -104 -10');
       path('#bd5030','M-102 -6 Q0 10 102 -6Q0 15 -102 -6');
       for(let j=-8;j<=8;j++){rect(j*10,6-abs(j)*.5,4,7,ink);rect(j*10,7-abs(j)*.5,1,5,'#d31c23')}
       })
      }
      function temple(x,y,z,n,burn){
       group(x,y,z,()=>{
       rect(-89,-8,178,11,ink);rect(-79,-16,158,9,ink);
       for(let k=0;k<n;k++){
       let w=69-k*6,h=-k*50-14;
       rect(-w,h-51,w*2,53,ink);
       rect(-w+4,h-40,w*2-8,33,gradient(h-40,h-7,'#351117',burn>0?'#eeba69':'#ad4424'));
       for(let j=-5;j<=5;j++)rect(j*w/5-3,h-41,6,38,ink);
       for(let j=1;j<4;j++)rect(-w,h-40+j*8,w*2,2,ink);
       rect(-w-11,h-9,2*w+22,5,ink);
       for(let j=-4;j<=4;j++)rect(j*w/4,h-15,3,12,ink);
       roof(h-49,w*1.52)
       }
       let top=-n*50-28;
       if(n>1){rect(-2,top-60,4,63,ink);for(let i=0;i<8;i++)rect(i-10,top-10-i*5,20-2*i,3,ink);circle(0,top-54,4,ink)}
       })
      }
      function flame(x,y,w,h,i){
       if(h<1)return;
       let f=t*(10+5*rnd(i))+i*2.31,lean=sin(f*.45)*.48+.26,twist=sin(f)*.36;
       group(x,y,1,()=>{
       g.scale(w*(.74+rnd(i+2)*.56),h*(.93+.15*sin(f)));
       for(let k=0;k<3;k++){
       g.save();g.scale(1-k*.22,1-k*.29);
       path(['#d31c23','#ff6040','#ffdbc0'][k],`M-1 .1 C-1.4 -.17 -.36 -.32 -.68 -.61 Q-.15 -.37 -.29 -.26 C${-.5+twist} -.64 ${lean-.35} -.67 ${lean} -1 C${lean-.06} -.7 ${.8+twist} -.6 .47 -.31 Q.9 -.41 1 -.58 Q.86 -.38 1.03 -.2 Q1.18 .04 .6 .1Z`);
       g.restore()}
       })
      }
      function smoke(x,y,j,v){
       if(v<=0)return;
       for(let k=11;k>=0;k--){
       let p=(k/12+t*.36+rnd(j))%1,u=p*v,r=(17+u*58)*v;
       group(x+u*128+sin(j+k*3+u*6)*31,y-u*315,1,()=>{
       circle(0,4,r+2,'#a41120');circle(0,0,r,k%2?'#37212a':'#27171c');circle(-r*.52,-r*.18,r*.6,'#27171c')
       },(1-p*p)*.96*S(0,.12,p))
       }
      }
      function sky(){
       rect(-160,-150,1300,840,gradient(0,420,'#1d1015','#770e1c','#ff6040'));
       glow(356,193,310,'#f33629bc');circle(356,193,104,'#eeba69');
       for(let j=0;j<33;j++){
       let x=rnd(j)*1300-240+t*(6+j%3*4),y=rnd(j+77)*230,w=35+220*rnd(j+4);
       group(x,y,1,()=>path('#351117',`M0 0l${w*.38} -4q12 -14 37 -5L${w} -4Z`),.5)
       }
      }
      function scene(){
       let push=S(0,3.1,t),z=1+push*.12+S(2.65,3.32,t)*.17;
       sky();
       group(480,270,1+push*.05,()=>{g.translate(-480,-270);mountain(0,'#770e1c');mountain(1,'#540f1b')});
       group(480,270,z,()=>{
       g.translate(-480,-270);
       const buildings=[[116,390,.63,1],[267,369,.85,1],[426,400,.72,1],[615,386,.89,4],[829,410,1.1,1]];
       for(let [x,y,s,n] of buildings)smoke(x,y-60,x,S(.83+x*.0017,1.66+x*.0017,t));
       for(let j=0;j<54;j++){let x=j*21-60;flame(x,397,25,S(.51+x*.0016,.99+x*.0016,t)*(80+92*rnd(j)),j)}
       mountain(2,'#261522');
       for(let [x,y,s,n] of buildings){
       let v=S(.88+x*.0018,1.39+x*.0018,t);
       if(v)glow(x,y-60,172,'#f33629c0');
       temple(x,y,s,n,v);
       for(let j=-4;j<=4;j++)flame(x+j*17*s,y-10,20*s,v*(47+rnd(x+j)*100)*s,x+j);
       if(n>1)for(let j=0;j<14;j++)flame(x+sin(j*4)*52,y-53-floor(j/4)*45,14,S(2.2+j*.042,2.57+j*.042,t)*(40+rnd(j)*60),j)
       }
       let tip=-40+1120*cl((t-.32)/1.46);
       for(let x=-40;x<tip;x+=5)rect(x,ridge(x,2)+6,6,4,'#eeba69');
       glow(tip,ridge(tip,2),75,'#eeba69');
       for(let j=0;j<63;j++){let x=j*17-30;flame(x,ridge(x,2)+42+12*sin(j*32),21,S(0,250,tip-x)*(24+96*rnd(j)),j)}
       mountain(3,ink);
       for(let j=0;j<9;j++){pine(8+j*19,498,3.4-j*.26,ink);pine(962-j*17,515,3-j*.22,ink)}
       for(let j=0;j<45;j++)flame(j*24-33,522,36,S(1.88+j*.014,3.38,t)*(130+150*rnd(j)),j);
       })
      }
      
      let layer,buffer;
      function draw(ctx,w,h,b,p){
       if(!layer){
         layer=document.createElement('canvas');buffer=document.createElement('canvas');
         layer.width=buffer.width=864;layer.height=buffer.height=486;
       }
       g=layer.getContext('2d');g.clearRect(0,0,864,486);t=p*5.25;
       g.save();g.scale(.9,.9);
       let impact=S(3.05,3.24,t),a=S(0,.37,t)*(1-S(3.19,3.46,t));
       if(a>0)group(sin(t*91)*impact*9,cos(t*68)*impact*7,1,scene,a);
       if(t>3.15)group(b[0]*960/w,b[1]*540/h,cl(b[2]*960/w)*.8+.2,()=>{
       glow(0,0,370,'#f33629b0');
       for(let i=0;i<21;i++){let r=90+rnd(i)*148;g.rotate(2.4);path('#100c10','M25 0L84 -10L101 -6L'+r+' -20L100 0L83 -5Z')}
       for(let j=0;j<18;j++)flame((j-9)*18,60+sin(j)*18,17,(35+rnd(j)*86)*(1-S(3.68,4.72,t)),j)
       },1-S(4.14,5.18,t));
       if(a>.8&&t>1.05){
       buffer.getContext('2d').drawImage(g.canvas,0,0); const c=buffer,h=c.height,w=c.width;
       for(let y=0;y<h;y+=4){let dx=sin(y*.09+t*11)*sin(y*.031-t*7)*w*.004*S(1.05,2.56,t);
       g.drawImage(c,0,y,w,4,dx*960/w,y*540/h,960,4*540/h)}
       }
       if(t>2.61&&t<3.82){
       let w=S(2.61,3.32,t),y=630-850*S(3.2,3.84,t);
       for(let j=0;j<30;j++)flame(j*37-45,y,55,w*(435+335*rnd(j))*(1-.37*sin(j*.18)),j);
       glow(500,y-170,720,'#ff642811')
       }
       group(0,0,1,()=>rect(0,0,960,540,'#ffdbc0'),S(3.12,3.25,t)*(1-S(3.31,3.64,t)));
       for(let i=0;i<184;i++){
       let u=(rnd(i)+t*(.27+.35*rnd(i+19)))%1,x=rnd(i+32)*1150-170+u*180+20*sin(t*4+i),y=580-640*u;
       let z=(1+3*rnd(6*i))*sin(PI*u);
       group(x,y,z,()=>{g.rotate(.42+sin(i+t*5)*.45);rect(-.52,-1,1.2,2+impact*2,t>3.95?'#cdb7a2':i%4?'#eeba69':'#ffdbc0')},S(.5,2,t)*(1-S(4.2,5.2,t)))
       }
       g.restore();
       ctx.drawImage(layer,0,0,w,h)
      }
      return draw;
    })();
const kama=new Path2D("M254 119Q212 119 173.5 133.5Q135 148 104 173Q71 199 51.0 235.0Q31 271 31 311Q31 353 52.0 384.5Q73 416 108.5 434.0Q144 452 187 452Q231 452 267.0 438.0Q303 424 331 404V526H-8L-61 612V626H745L798 540V526H456V384Q473 396 493.5 402.5Q514 409 538 409Q577 409 608.5 393.5Q640 378 662 352Q706 302 706 237Q706 188 688.0 144.5Q670 101 636 60L537 135Q579 177 602.5 211.0Q626 245 626 274Q626 295 614.5 308.0Q603 321 583 321Q554 321 523.5 300.5Q493 280 456 243V-8H442L331 63V143Q295 119 254 119ZM124 268Q124 241 142.5 224.5Q161 208 193 208Q228 208 261.5 225.5Q295 243 331 276V337Q313 346 291.5 351.0Q270 356 244 356Q191 356 157.5 330.0Q124 304 124 268ZM919 -8 808 63V526H729L676 612V626H1011L1064 540V526H933V-8ZM1203 135Q1166 135 1131.5 157.5Q1097 180 1074.5 214.5Q1052 249 1052 286Q1052 316 1071.0 328.0Q1090 340 1127 343V526H995L942 612V626H1608L1661 540V526H1530V-8H1516L1405 63V236Q1372 237 1332.0 237.5Q1292 238 1266 238H1253V208Q1253 175 1242.0 155.0Q1231 135 1203 135ZM1253 340Q1293 336 1333.0 331.0Q1373 326 1405 321V526H1253Z");
function desire(g,a,b,p){
 const {PI,sin,cos,max,min}=Math,T=PI*2,cl=x=>min(1,max(0,x)),s=(x,y)=>{let u=cl((p-x)/(y-x));return u*u*(3-2*u)},pulse=(x,y,z)=>s(x,y)*(1-s(y,z));
 const [ax,ay]=a,[bx,by]=b,r=52*b[2],h=52*a[2],lav='#ff9976',gold='#eeba69',fade=1-s(.9,1);
 function at(x,y,k,z,o,f){if(o<=0||z<=0)return;g.save();g.translate(x,y);g.rotate(k);g.scale(z,z);g.globalAlpha*=o;f();g.restore()}
 function light(x,y,R,c){if(R<=0)return;let l=g.createRadialGradient(x,y,0,x,y,R);l.addColorStop(0,c);l.addColorStop(1,'#35111700');g.fillStyle=l;g.fillRect(x-R,y-R,R*2,R*2)}
 function ring(R,c,w){g.beginPath();g.arc(0,0,R,0,T);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function glyph(R){
 g.save();g.scale(R*1.52/1722,-R*1.52/1722);g.translate(-800.0,-309.0);g.lineJoin='round';
 g.strokeStyle='#1d1015';g.lineWidth=104;g.stroke(kama);
 g.strokeStyle='#a95812';g.lineWidth=37;g.stroke(kama);
 let grad=g.createLinearGradient(0,626,0,-8);grad.addColorStop(0,'#fffbd5');grad.addColorStop(.31,'#ffd767');grad.addColorStop(.61,'#ffae2d');grad.addColorStop(1,'#fff3aa');
 g.fillStyle=grad;g.fill(kama);g.restore()
 }
 function lotus(x,y,R,q,open,opacity){
 at(x,y,q,R/100,opacity,()=>{
 for(let layer=0;layer<2;layer++){
 for(let j=0;j<12;j++)at(0,0,j*PI/6+layer*PI/12,1,1,()=>{
 const L=(layer?67:95)*open+9,w=18*open;
 g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(-w,-46,-w,-L*.8,0,-L);g.bezierCurveTo(w,-L*.8,w,-46,0,-26);
 g.fillStyle=layer?'#540f1bab':'#27171c99';g.fill();g.strokeStyle=layer?gold:'#ff6040';g.lineWidth=1.1;g.stroke();
 g.beginPath();g.moveTo(0,-36);g.lineTo(0,-L+8);g.strokeStyle=lav;g.stroke()
 })}
 ring(37,lav,2);ring(40,gold,.8);ring(99*open,lav,.6)
 })
 }
 g.save();g.globalAlpha*=fade*s(0,.08);g.fillStyle='#100c1098';g.fillRect(0,0,g.canvas.width,g.canvas.height);
 light(bx,by,r*4,'#d31c238a');light(ax,ay,h*4*s(.44,.8),'#ff604083');

 function orb(x,y,R,alpha){
 at(x,y,0,R,alpha,()=>{
 g.globalCompositeOperation='lighter';
 const l=g.createRadialGradient(0,0,0,0,0,3.1);
 for(const [k,c] of [[0,'#ffdbc0'],[.17,'#ffdbc0'],[.29,'#ff6739'],[.34,'#a41120'],[.52,'#770e1c80'],[1,'#35111700']])l.addColorStop(k,c);
 g.fillStyle=l;g.fillRect(-3.1,-3.1,6.2,6.2);ring(1,'#ff997699',.065)
 })
 }
 const seize=s(.29,.413),release=s(.52,.66);
 lotus(bx,by,r*2.94,p*1.7,.45+.55*s(.07,.26),.78*(1-release));
 at(bx,by,0,1,1-release,()=>{ring(r*(2.18-seize*1.35),lav,2);ring(r*(2.26-seize*1.35),gold,1)});
 for(let i=0;i<12;i++){
 for(let j=5;j>=0;j--){
 let q=p-j*.005,u=cl((q-i*.009)/.177),z=u*u*(3-2*u),v=cl((q-.29)/.123),pull=v*v*(3-2*v);
 let angle=i*T/12+q*4.1+pull*1.06,R=r*2.24*(1-pull);
 let x=ax+(bx+cos(angle)*R-ax)*z,y=ay+(by+sin(angle)*R-ay)*z-sin(PI*z)*r*(1.5+i%3*.39)*(i%2?1:-.63);
 orb(x,y,r*(j?.135:.218)*(.65+.35*z),cl(u*6)*(1-s(.399,.422))*(j?(6-j)*.044:1))
 }}
 const burst=s(.403,.445)*(1-s(.536,.584));
 at(bx,by,0,1,pulse(.377,.413,.47),()=>{light(0,0,r*2.7,'#ffdbc0ed');ring(r*(.1+2.4*s(.396,.47)),lav,3)});
 at(bx,by,0,burst*(1+.12*pulse(.409,.44,.49)),1,()=>{light(0,0,r*2,'#ffdbc0ed');glyph(r*2.25)});
 lotus(ax,ay,h*3.15,-p*1.5,(.45+.55*s(.64,.87)),s(.64,.78));
 const dx=ax-bx,dy=ay-by,D=max(1,Math.hypot(dx,dy));
 function point(u,k){
 let m=sin(PI*u)*r*(k*1.7+.47*sin(u*T-p*9+k));
 return [bx+dx*u-dy*m/D,by+dy*u+dx*m/D]
 }
 for(let k of [-1,0,1]){
 let t=cl((p-.582-.022*k)/.274),end=cl((p-.696-.022*k)/.263);
 if(t>end){
 for(let j=0;j<3;j++){
 g.beginPath();
 for(let side of [1,-1])for(let i=0;i<=42;i++){
 let u=side===1?i/42:1-i/42,v=end+u*(t-end),[x,y]=point(v,k),w=side*r*[.26,.15,.04][j]*sin(PI*u);
 g.lineTo(x-dy*w/D,y+dx*w/D)}
 g.fillStyle=['#351117','#f33629',k?lav:gold][j];g.fill()
 }
 let [x,y]=point(t,k);orb(x,y,r*.32,s(.556,.58)*(1-s(.877,.918)))
 }}
 for(let i=0;i<60;i++){
 let u=cl((p-.568-(i%13)*.009)/.274);if(u<=0||u>=1)continue;
 let [x,y]=point(u,sin(i*77)*1.7);
 at(x,y+sin(i*22)*12,PI/4,(1+i%4)*sin(u*PI),1,()=>{g.fillStyle=i%3?lav:gold;g.fillRect(-.7,-.7,1.4,1.4)})
 }
 at(ax,ay,0,1,pulse(.8,.877,.99),()=>{
 light(0,0,h*2,'#fff3d1');ring(h*(1+2*s(.71,.96)),gold,2)
 })
 g.restore()
}
const tau=2*Math.PI,{cos,sin,PI}=Math,cl=x=>Math.min(1,Math.max(0,x)),rnd=n=>(Math.sin(n*31+77)*88888%1+1)%1;
const black='#100c10',gold='#eeba69',white='#ffdbc0',red='#f33629';

function render(g,id,p,A,B,x){
 const S=(a,b)=>{let u=cl((p-a)/(b-a));return u*u*(3-2*u)},pulse=(a,b,c)=>S(a,b)*(1-S(b,c));
 function tr(x,y,a,s,f,o=1){if(o<=0||s<=0)return;g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.globalAlpha*=o;f();g.restore()}
 function fill(c){g.fillStyle=c;g.fill()}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
 function arc(x,y,r,c,w=0,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else fill(c)}
 function grad(y,h,...c){let l=g.createLinearGradient(0,y,0,h);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l}
 function glow(x,y,r,c){if(r<=0)return;let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'#f3362900');box(x-r,y-r,2*r,2*r,l)}
 function pollen(t,n=65){for(let j=0;j<n;j++){let u=(t*(.5+rnd(j))+rnd(j+4))%1;tr(1000*rnd(j+7)+47*sin(u*4+j),555-600*u,j+u*7,1+3*rnd(j+1),()=>box(-1,-1,2,2,j%3?gold:white),sin(PI*u))}}
 function flash(x,y,u,c=gold){if(u<=0||u>=1)return;tr(x,y,0,1,()=>{
 glow(0,0,168,'#ff6341ed');arc(0,0,120*u,c,3);
 for(let i=0;i<32;i++)tr(0,0,i*2.4,1,()=>{let l=(65+rnd(i)*169)*Math.sqrt(u);path(i%3?c:white,'M'+l+' 0 l'+(32+45*rnd(i))+' -3 -58 8Z')})
 },1-u)}
 function crest(x,y,r,c){tr(x,y,0,r/48,()=>{arc(0,0,45,c,3);for(let i=0;i<5;i++)tr(0,0,i*tau/5,1,()=>path(c,'M0 -7Q-26 -29 -5 -38L0 -32L5 -38Q26 -29 0 -7Z'));arc(0,0,6,c)})}

 const unit=(x,y,me)=>mug(me?WHO:TO,x,y,51);
 if(id===3){
 const a=A,b=B,px=v=>v[0],py=v=>v[1],d=Math.atan2(b[1]-a[1],b[0]-a[0]),D=Math.hypot(b[0]-a[0],b[1]-a[1]),n=x.steps||Math.max(1,Math.round(D/(100*a[2]))),vx=Math.cos(d),vy=Math.sin(d);
  const release=S(.32,.605),q=release**1.62,jolt=pulse(.592,.625,.705),recoil=pulse(.18,.32,.45),u=(n-1)*q+(.19*jolt-.12*recoil),hx=px(a)+u*D/n*vx,hy=py(a)+u*D/n*vy;

 const img=T.picOf('maou')?.im;
  function lord(x,y,z,dir,lean){
 tr(x,y,0,z,()=>{
 g.scale(dir,1);
 path('#100c10','M-41 30L-92 73L-139 158H143L93 65L40 27Z');
 for(let j=0;j<4;j++){
 let h=62+j*18;path('#27171c','M-90 '+h+'l78 8 -4 19 -100 -7Z');box(-94,h,73,3,gold);
 path('#540f1b','M20 '+h+'l70 -8 25 21 -95 8Z');box(19,h,77,3,red)
 }
 crest(-45,113,21,gold);
 tr(lean*17,lean*8,lean*.16,1,()=>{
 g.save();g.scale(-1,1);arc(0,0,82,black);g.clip();if(img)g.drawImage(img,-83,-83,166,166);else mug(WHO,0,0,80);g.restore()
 })
 })
 }

 g.save();g.translate(a[0],a[1]);const zoom=Math.max(.28,a[2]*1.45);g.scale(zoom,zoom);g.translate(-a[0],-a[1]);
 const X=a[0]+(hx-a[0])/zoom,Y=a[1]+(hy-a[1])/zoom;
 T.hide(0,1);
  tr(px(a),py(a),d,1,()=>{
 let L=D/zoom*(n-1)/n*q;
 for(let j=0;j<36;j++){
 let Y=76*rnd(j)-38,X=L*rnd(j+67);box(X,Y,(L-X)*.95,1+rnd(j+7)*4,[red,gold,black,'#a41120'][j%4])
 }
 path('#f33629','M0 0L'+L+' -19V19Z');box(0,-3,L,6,white)
 },S(.31,.53)*(1-S(.602,.83)));
 const transform=S(.12,.29)*(1-S(.7,.85));
 glow(X,Y,86*transform,'#f33629b0');
 tr(X,Y,0,.59,()=>unit(0,0,true),1-transform);
 tr(X,Y,0,.49,()=>{
 const drive=S(.3,.49)*(1-S(.62,.8));
 tr(0,0,d,1,()=>{
 for(let j=0;j<4;j++)path(j%2?red:black,'M-23 '+(j*19-24)+'l'+(-85-85*q-30*sin(73*p+j))+' '+(j*23-45)+' 68 28 -39 6 121 14Z')
 });
 tr(0,0,d,1,()=>{
 path('#770e1c','M28 -17Q-55 -67 -183 -37L-136 -22L-208 13L-87 2L-148 47L-19 19Z');
 path(gold,'M-41 -30L-160 -37L-85 -39Z');
 },drive);
 tr(0,0,(vx<0?-1:1)*.48*drive,.81,()=>{
 const facing=vx<0?-1:1;
 tr(0,0,0,1,()=>{
 g.scale(facing,1);
 path(black,'M-42 48L-32 95L-101 115L-103 138L-7 119L8 77L49 99L18 149L61 143L68 102L70 77L32 46Z');
 path(gold,'M-85 111L-34 98L-62 112ZM47 120L64 101L56 120Z')
 });
 g.save();g.beginPath();g.rect(-120,-140,240,221);g.clip();lord(0,-50,.96,facing,recoil+drive);g.restore()
 });
 tr(0,0,d-.83*recoil,1,()=>{box(-79,14,163,10,black);box(-79,16,163,3,gold);path(white,'M50 11L146 0L74 23H49Z');box(47,5,6,26,gold)})
 },transform);
 if(p>.595)tr((px(a)+(px(b)-px(a))/zoom),(py(a)+(py(b)-py(a))/zoom),0,.45+.09*n,()=>flash(0,0,cl((p-.595)/.251)));
 if(p>.601)tr((px(a)+(px(b)-px(a))/zoom),(py(a)+(py(b)-py(a))/zoom),d-.44,1,()=>{path(red,'M-174 -5L139 0L-43 9Z');box(-129,-1,231,3,white)},1-S(.625,.76));

 g.restore();return
 }
 if(id===5)return hiei(g,W,H,B,p);
 if(id===6)return desire(g,A,B,p);
 g.save();g.scale(W/960,H/540);
  const fade=id===2?S(0,.026)*(1-S(.962,1)):S(0,.085)*(1-S(.89,1));
 tr(0,0,0,1,()=>{
 box(0,0,960,540,'#100c10c9');
 if(id===0){
 box(0,0,960,540,grad(0,540,'#1d1015','#a41120','#540f1b','#100c10'));
 arc(700,221,154,'#f33629');crest(700,221,135,'#ff6544');
 for(let i=0;i<14;i++)tr(i*84,177+rnd(i)*95,-.14+sin(p*8+i)*.04,.6+rnd(i),()=>{box(-3,-112,6,465,black);box(0,-105,55,149,'#351117');crest(28,-70,21,'#d31c23')});
 for(let i=0;i<35;i++)arc(i*30,460+rnd(i)*60,113,black);
 unit(736,270,false);
 for(let k=0;k<3;k++){
 let start=.235+k*.228,q=S(start,start+.085),kick=pulse(start,start+.023,start+.111);
 for(let j=-1;j<=1;j++){
 let x=304+58*k-135*(1-S(.01+k*.072,.16+k*.072))-kick*29,y=137+k*134+j*30;
 tr(x,y,Math.atan2(270-y,736-x)-kick*.05,1,()=>{
 box(-570,-10,573,20,black);box(-565,-6,563,12,'#53505a');box(-565,-6,563,3,'#bda78f');
 path('#770e1c','M-570 2H-46L-52 11L-253 17L-570 36Z');
 for(let v of [-11,-75,-156,-245]){box(v,-10,7,22,gold);box(v,1,7,8,'#ac5628')}
 if(q>0&&q<1){let d=q*Math.hypot(736-x,270-y);glow(0,0,107,'#ff6741');path(gold,'M0 0L73 -23L43 -6L'+d+' 0L67 6L83 18Z');box(d*.56,-2,d*.44,4,white)}
 });
 }
 flash(736,270,cl((p-start-.074)/.18));
 for(let j=0;j<11;j++){let v=S(start,start+.32);tr(292+k*58+j*14+v*107,136+k*134+sin(j*7)*40-v*87,0,1,()=>arc(0,0,14+39*v,'#ffdcaf'),.22*sin(PI*v))}
 }
 pollen(p)
 }
 if(id===1){
 let q=S(.42,.51),cut=S(.49,.55);
 tr(0,0,0,1,()=>{arc(736,270,187,'#a41120');arc(736,270,193,gold,1);crest(736,270,149,'#d31c23')},1-cut);
 tr(736,270,-.54,1,()=>{
 for(let i=-1;i<=1;i+=2)tr(i*cut*63,i*cut*41,i*cut*.08,1,()=>{g.beginPath();g.rect(-180,i<0?-180:0,360,180);g.clip();unit(0,0,false);for(let j=-1;j<=1;j++){box(j*92-8,-156,16,312,'#770e1c');box(j*92-8,-156,3,312,gold)}box(-156,i*109-5,312,10,'#a15033')},1-S(.61,.87));
 tr(-442+S(.07,.41)*144,-181+q*215,.05-q*.06,1,()=>{
 path(grad(-25,16,'#fffdea','#77778a','#f8ece0'),'M0 -20Q275 -4 478 -34Q455 -8 425 -6Q240 14 0 8Z');
 path(white,'M0 4Q288 12 455 -20Q394 12 0 9Z');
 box(-270,-18,270,30,black);for(let j=0;j<11;j++)tr(-25-j*21,-3,PI/4,1,()=>box(-6,-6,12,12,gold));box(-12,-44,17,81,gold);
 glow(450*S(.12,.4),-7,89,'#ffe07ecf')
 },1-S(.51,.57));
 tr(0,0,0,1,()=>{box(-1200,-9,1800,18,red);box(-1200,-3,1800,6,white)},pulse(.45,.5,.75))
 });
 flash(736,270,cl((p-.49)/.39));pollen(p*.53,32)
 }

  if(id===2){
 const t=p*1.8,step=(a,b)=>S(a/1.8,b/1.8);
 function label(str,x,y,size,c=white){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Noto Serif CJK SC","Songti SC",serif';g.fillText(str,x,y)}
 function stamp(x,y,s,angle=0){tr(x,y,angle,s,()=>{
 box(-147,-147,294,294,'#351117');g.strokeStyle='#f33629';g.lineWidth=10;g.strokeRect(-142,-142,284,284);g.lineWidth=2;g.strokeStyle=gold;g.strokeRect(-131,-131,262,262);
 for(let j=0;j<4;j++)tr(j<2?63:-63,j%2?62:-62,0,.117,()=>{g.scale(1,-1);g.translate(-500,-380);g.fillStyle=t<1.31?gold:'#f33629';g.fill(seals[j])},step(.14+j*.12,.33+j*.12))
 })}

 const fold=step(1.27,1.84);
 box(0,0,960,540,grad(0,540,'#100c10','#540f1b','#d31c23','#1d1015',black));
 arc(480,236,183,'#f33629');
 for(let i=0;i<32;i++){let x=i*34-30,y=288+42*sin(i*3);path('#351117','M'+x+' '+y+'l84 72h-192Z')}
 for(let side of [-1,1])for(let i=0;i<7;i++)tr(480+side*(495-i*55),360-i*6,side*(.13-i*.015),1-.077*i,()=>{
 box(-3,-316,6,480,black);box(-44,-300,88,191,i%2?'#351117':'#770e1c');crest(0,-243,32,gold);box(-40,-133,80,3,gold)
 })
 for(let j=0;j<79;j++){let x=j*13,y=392+22*sin(j*5);arc(x,y,21,black);box(x-15,y,33,156,black);tr(x,y,j%2?.18:-.13,1,()=>{box(0,-98,3,151,black);path(black,'M-3 -93L1 -122L6 -93Z')})}
 pollen(p*1.6,102);
 if(fold<1){
 tr(480,250,-.11*(1-fold),1+step(.91,1.28)*.15+fold*3,()=>{stamp(0,0,.92)},1-fold);
 label('领  域  展  开',480,63,31);label('天  下  布  武',480,451,36,gold);
 }

 }
 },fade);g.restore()
}
for(const [name,key,i,ms,hit] of [
 ['三段击','azuchiGuns',0,2400,.31],['压切长谷部','azuchiEdge',1,2050,.5],
 ['天下布武','tenkaSeal',2,1550,.72],['黑甲突骑','azuchiRush',3,2100,.605],
 ['火烧比叡山','azuchiPeak',5,5250,3.25/5.25],['他化自在','azuchiDesire',6,3000,.445]
]){NAME[name]=key;def(key,ms,hit,(a,b,p,x)=>render(g,i,p,a,b,x))}
  })();
  den('天下布武',()=>{sky([0,'#180b12'],[.6,'#7b1418'],[1,'#100b10']);g.fillStyle='#f33629';g.beginPath();g.arc(W*.5,H*.28,Math.min(W,H)*.2,0,TAU);g.fill();
    for(const side of [-1,1])for(let i=0;i<6;i++){g.save();g.translate(W*(.5+side*(.47-i*.06)),H*(.13+i*.052));g.rotate(side*.12);g.scale(W/960,H/540);g.fillStyle='#120d12';g.fillRect(-3,-15,6,420);g.fillStyle=i%2?'#230c13':'#670e19';g.fillRect(-29,0,58,144);g.strokeStyle='#eeba69';g.lineWidth=3;g.beginPath();g.arc(0,41,20,0,TAU);g.stroke();g.restore()}
    land(H*.68,'#381419','#110b10');lanes(H*.68,'rgba(252,175,86,.24)')},(t,q)=>float(36,t,q,.22,(x,y,i,u)=>{g.fillStyle=i%3?'#ff5230':'#f9bf6b';g.fillRect(x+sin(i+t)*12,y,3,3)})); DEN.maou=DEN['天下布武'];
  return { SHOWN, NAME, GEAR, CRY, SELF, HELD, DEN, scene, CS, MO, add(id, fn) { fn(K); } };
})();
