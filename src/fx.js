// 打斗的时候舞台上那些拳头、刀光和雷。画在两只眼睛之间，打在谁身上就在谁那边炸开
const Fx = (() => {
  const TAU = Math.PI * 2, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const out = p => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3, lerp = (a, b, p) => a + (b - a) * p, rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  let W = 0, H = 0, k = 1, g = null, live = [], raf = 0, seed = 7, cur = null, dim = new Map();
  const at = id => { const e = ($(id) || $('e-me')).getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return [e.left - s.left + e.width / 2, e.top - s.top + e.height / 2, e.width / 104]; };
  const poly = (P, fill, line, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } if (fill) { g.fillStyle = fill; g.fill(); } };
  const star = (x, y, r, n, s, inner = .45) => { const R = rng(s); return Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU, z = r * (i % 2 ? inner * (.8 + R() * .4) : .72 + R() * .5); return [x + Math.cos(a) * z, y + Math.sin(a) * z]; }); };
  const boom = (x, y, r, q, c, s) => { if (q <= 0 || q >= 1) return; const z = r * (.5 + .7 * out(q)); g.globalAlpha = 1 - q ** 3; poly(star(x, y, z * 1.15, 13, s), '#000'); poly(star(x, y, z, 13, s), c); poly(star(x, y, z * .55, 11, s + 3), '#fff'); g.globalAlpha = 1; };
  const ring = (x, y, r, w, c, a) => { g.globalAlpha = Math.max(0, a); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.globalAlpha = 1; };
  // 从一头刺到另一头的一束线
  const dash = (a, b, q, c, s, n = 11) => { const R = rng(s), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; for (let i = 0; i < n; i++) { const o = (R() - .5) * 74 * a[2], p = q * 1.5 - R() * .5, h = Math.min(1, Math.max(0, p)), t = Math.max(0, h - .3 - R() * .25), w = 1.2 + R() * 3.4; if (h <= 0) continue; const x1 = a[0] + dx * t - uy * o, y1 = a[1] + dy * t + ux * o, x2 = a[0] + dx * h - uy * o * .5, y2 = a[1] + dy * h + ux * o * .5; poly([[x1, y1], [x2 - uy * w, y2 + ux * w], [x2 + ux * 9, y2 + uy * 9], [x2 + uy * w, y2 - ux * w]], c); } };
  const zig = (a, b, s, j, n = 9) => { const R = rng(s); return Array.from({ length: n + 1 }, (_, i) => { const p = i / n, z = i && i < n ? (R() - .5) * j : 0; return [lerp(a[0], b[0], p) + z * .4, lerp(a[1], b[1], p) + z]; }); };
  const line = (P, c, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.stroke(); };
  // 往任意方向劈的一道雷，左右抖动总是横着来的方向
  const fork = (a, b, s, j, n = 8) => { const R = rng(s), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return Array.from({ length: n + 1 }, (_, i) => { const p = i / n, z = i && i < n ? (R() - .5) * j : 0; return [lerp(a[0], b[0], p) - dy / L * z, lerp(a[1], b[1], p) + dx / L * z]; }); };
  const jolt = (P, c, z) => { if (z <= .05) return; line(P, '#000', 12 * z); line(P, c, 7 * z); line(P, '#fff', 2.6 * z); };
  const white = v => { if (v <= 0) return; g.globalAlpha = v; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }, spin = (x, y, r, an) => [x + Math.cos(an) * r, y + Math.sin(an) * r];
  /* ---------- 扑出去打人的是它自己那张头像，跟场上的眼珠子一个样子 ---------- */
  const wingP = new Path2D('M-20 4C-30-22-52-34-74-26L-64-20-76-10-62-8-68 4-54 2-50 12-38 6-28 14Z'), almond = new Path2D('M-36 0C-21-26 21-26 36 0C21 26-21 26-36 0Z');
  let face = () => null, side = '#A9BBFF'; const PIC = {};
  const picOf = id => { const f = face(id); if (!f) return null; const im = PIC[f.src] ||= Object.assign(new Image(), { src: f.src }); return im.complete && im.naturalWidth ? { im, ...f } : null; };
  // o：d 朝向，an 转多少，w h 压扁拉长，al 透明度，wing 长翅膀
  const beast = (id, x, y, r, o = {}) => {
    const al = o.al ?? 1, R = r * .78; if (R <= 1 || al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(o.an || 0); g.scale(o.w || 1, o.h || 1); g.lineJoin = 'round';
    if (o.wing) for (const m of [1, -1]) { g.save(); g.scale(m * r / 50, r / 50); g.rotate((o.flap || 0) * .5); g.strokeStyle = '#000'; g.lineWidth = 9; g.stroke(wingP); g.strokeStyle = o.rim || '#FFE36B'; g.lineWidth = 4; g.stroke(wingP); g.fillStyle = '#0B0714'; g.fill(wingP); g.restore(); }
    const disc = (rr, c) => { g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fillStyle = c; g.fill(); }, P = picOf(id); disc(R + 3.5, '#000'); disc(R, '#0B0714');
    g.save(); g.beginPath(); g.arc(0, 0, R * .96, 0, TAU); g.clip();
    if (P) { if ((o.d || 1) > 0 ? P.left : P.right) g.scale(-1, 1); const k = R * 1.93 / Math.min(P.im.naturalWidth, P.im.naturalHeight), w = P.im.naturalWidth * k, h = P.im.naturalHeight * k; g.drawImage(P.im, -w / 2, -h / 2, w, h); }
    else { g.scale(R / 48.5, R / 48.5); g.fillStyle = '#F6F2E6'; g.fill(almond); disc(15, o.iris || '#FFC22E'); g.beginPath(); g.ellipse(0, 0, 4.5, 14, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(246,242,230,.85)'; g.lineWidth = Math.max(1, R * .035); g.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, c = Math.cos(an), n = Math.sin(an), l = i % 6 ? .9 : .84; g.moveTo(c * R * l, n * R * l); g.lineTo(c * R * .96, n * R * .96); } g.stroke();
    g.strokeStyle = o.ring || side; g.lineWidth = Math.max(2, R * .075); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    g.restore();
  };
  // 一条从粗到细的带子
  const tape = (P, w0, w1, c, rim, rw = 3) => {
    if (P.length < 2) return; const L = [], M = [], n = P.length - 1;
    P.forEach((q, i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / n) / 2; L.push([q[0] - dy / l * w, q[1] + dx / l * w]); M.unshift([q[0] + dy / l * w, q[1] - dx / l * w]); });
    const Q = [...L, ...M]; poly(Q, '', '#000', rw * 2 + 4); if (rim) poly(Q, '', rim, rw * 2); poly(Q, c);
  };
  // 弯弯的一刀，h 是划到哪儿了
  const slash = (x, y, an, l, w, bend, h, c) => { g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l + l * h, -bend - w, -l + 2 * l * h, 0); g.quadraticCurveTo(-l + l * h, -bend + w, -l, 0); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#000'; g.stroke(); g.lineWidth = 5; g.strokeStyle = c; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); };
  // 飞溅、炸开的线、烟尘、地上的裂纹。q 都是从 0 走到 1
  const splat = (x, y, r, q, c, s, n = 13) => { if (q <= 0 || q >= 1) return; const R = rng(s + 5), L = Array.from({ length: n }, () => { const an = R() * TAU, v = .5 + R() * .75, d = r * (.24 + v * .8 * out(q * 1.3)), m = (3 + R() * 6.5) * (1 - q ** 1.6), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d + 50 * q * q, l = m * (1.2 + 3.4 * (1 - q)); return [X, Y, m, X - Math.cos(an) * l, Y - Math.sin(an) * l - 26 * q * m * .12, an]; }); for (const [e, f] of [[2.6, '#000'], [0, c]]) for (const [X, Y, m, tx, ty, an] of L) { g.beginPath(); g.arc(X, Y, m + e, an - 1.5, an + 1.5); g.lineTo(tx - Math.cos(an) * e * 1.6, ty - Math.sin(an) * e * 1.6); g.closePath(); g.fillStyle = f; g.fill(); } };
  const rays = (x, y, r, q, c, s, n = 14) => { if (q <= 0 || q >= 1) return; const R = rng(s + 11), e = out(q * 1.3); for (let i = 0; i < n; i++) { const an = (i + R() * .7) / n * TAU, l = r * (.7 + R() * .6), A = spin(x, y, l * lerp(.3, .86, e), an), B = spin(x, y, l * lerp(.5, 1.12, e), an), w = 7 * (1 - q), nx = -Math.sin(an) * w, ny = Math.cos(an) * w; const P = [A, [(A[0] + B[0]) / 2 + nx, (A[1] + B[1]) / 2 + ny], B, [(A[0] + B[0]) / 2 - nx, (A[1] + B[1]) / 2 - ny]]; poly(P, '', '#000', 5); poly(P, i % 3 ? c : '#fff'); } };
  const puff = (x, y, r, q, c, s, n = 9) => { if (q <= 0 || q >= 1) return; const R = rng(s + 17), L = Array.from({ length: n }, (_, i) => { const m = i / (n - 1) * 2 - 1; return [x + m * r * (.35 + .75 * out(q)), y - R() * r * .34 * out(q) - (1 - Math.abs(m)) * 6, r * (.15 + R() * .12) * Math.sin(Math.min(1, .25 + q) * Math.PI * .8 + .3) * (1 - q ** 3)]; }).filter(o => o[2] > .5); for (const [m, f] of [[4, '#000'], [0, c]]) for (const [px, py, pr] of L) { g.beginPath(); g.arc(px, py, pr + m, 0, TAU); g.fillStyle = f; g.fill(); } };
  const crack = (x, y, r, q, c, s, n = 7) => { if (q <= 0 || q >= 1) return; g.globalAlpha = 1 - q ** 4; for (let i = 0; i < n; i++) { const an = Math.PI * (i + .5) / n * 2, e = out(q * 2.2), P = fork([x, y], [x + Math.cos(an) * r * e, y + Math.sin(an) * r * .3 * e], s + i * 7, 18, 5); line(P, '#000', 7); line(P, c, 2.4); } g.globalAlpha = 1; };
  const pool = (x, y, rx, al = 1) => { if (rx <= 0) return; g.globalAlpha = al; for (const [m, c] of [[1.08, '#000'], [1, '#5B4FA8'], [.93, '#05030A']]) { g.beginPath(); g.ellipse(x, y, rx * m, rx * .23 * m, 0, 0, TAU); g.fillStyle = c; g.fill(); } g.globalAlpha = 1; };
  const night = v => { if (v <= 0) return; g.globalAlpha = Math.min(1, v); g.fillStyle = '#07040F'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }, seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const RIM = { k_dog: '#F6F2E6', k_nue: '#FFE36B', k_toad: '#FF8FB0', k_orochi: '#C9BFF5', k_hare: '#F6F2E6', k_elephant: '#6FB7FF', k_deer: '#8CF0B0', k_ox: '#FF9F45', k_tiger: '#FF7A3C' };
  const aim = (a, b) => { const d = Math.sign(b[0] - a[0]) || 1; return [d, Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) || 1) * d]; };
  // T：hit 什么时候打中，back 什么时候往回走，r 打中时多大，off 停在对手前面多远，arc 跳多高
  const lunge = (id, a, b, p, T) => {
    const d = aim(a, b)[0], q = seg(p, 0, T.hit) ** (T.ease || 2), ret = out(seg(p, T.back, .92)), R0 = a[2] * 52, R1 = T.r * b[2], hx = b[0] - d * (T.off || 0) * b[2], hy = b[1] + (T.dy || 0) * b[2], al = 1 - seg(p, .93, 1);
    const at = t => [lerp(a[0], hx, t), lerp(a[1], hy, t) - Math.sin(t * Math.PI) * (T.arc || 0) * b[2]], rad = t => lerp(R0, R1, t) / .78, t = q * (1 - ret), [x, y] = at(t);
    if (q < 1) for (let i = 3; i; i--) { const m = Math.max(0, q - i * .12); beast(id, ...at(m), rad(m), { d, al: .13 * (4 - i) }); }
    beast(id, x + (T.wag || 0), y + (T.sink || 0), rad(t), { d, al, an: T.an || 0, w: T.w, h: T.h });
    return [x, y];
  };
  // 谁都用得到的留在这里，一家术式自己的在 src/fx/ 里
  const DRAW = {
    conduct(a,b,p,c,z,s) {
      const t=out(seg(p,0,.45)), tip=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
      const seed=s+31*Math.floor(p*13), path=fork(a,tip,seed,25,12);
      g.globalAlpha=1-seg(p,.52,1); g.shadowColor='#55CFFF'; g.shadowBlur=10;
      jolt(path,'#44CFFF',z*(1-p*.6));
      for(let i=2;i<11;i+=3) jolt(fork(path[i],[path[i][0]+14,path[i][1]+(i%2?24:-24)],seed+i,10,5),'#B2F5FF',.38*z);
      if(p>.32) { const r=(6+39*out(seg(p,.32,1)))*b[2]; g.strokeStyle='#B9F9FF'; g.lineWidth=2.5; g.beginPath(); g.ellipse(b[0],b[1],r,r*.66,0,0,TAU); g.stroke(); }
    },
    hit(a, b, p, c, z, s) { if (p < .42) dash(a, b, p / .42, c || '#F6F2E6', s); boom(b[0], b[1], 66 * z * b[2], (p - .3) / .7, c || '#FF3B30', s); },
    cut(a, b, p, c, z, s) { const R = rng(s); for (let i = 0; i < 4; i++) { const t0 = .1 + i * .11, q = (p - t0) / .42; if (q <= 0 || q >= 1) continue; const an = -.75 + (R() - .5) * 1.3 + (i % 2) * 1.5, l = 128 * z * b[2], w = 8 * z * (1 - q) + 1, h = out(q * 3), x = b[0] + (R() - .5) * 40, y = b[1] + (R() - .5) * 34; g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w * 2, -l + 2 * l * h, 0); g.quadraticCurveTo(0, w * 2, -l, 0); g.lineWidth = 7; g.strokeStyle = '#000'; g.stroke(); g.lineWidth = 3; g.strokeStyle = c || '#FF3B30'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); } },
    art(a, b, p, c, z, s) {
      c = c || '#5F86FF'; const q = p / .42; if (q < 1) { const e = q * q, x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(e * Math.PI) * 26, r = (9 + 13 * out(q * 2)) * z * b[2]; for (let i = 5; i; i--) { const f = Math.max(0, e - i * .055); g.globalAlpha = .16 * (6 - i); g.fillStyle = c; g.beginPath(); g.arc(lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * 26, r * (1.1 - i * .13), 0, TAU); g.fill(); } g.globalAlpha = 1; poly(star(x, y, r * 1.5, 9, s + Math.floor(p * 40), .62), c, '#000', 4); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .55, 0, TAU); g.fill(); }
      const u = (p - .4) / .6; if (u > 0) { boom(b[0], b[1], 74 * z * b[2], u, c, s); ring(b[0], b[1], 120 * z * b[2] * out(u), 9 * (1 - u), c, 1 - u); g.fillStyle = c; for (let i = 0; i < 26; i++) { const an = i / 26 * TAU, d = (42 + (i % 3) * 24 + 78 * out(u)) * z * b[2]; g.beginPath(); g.arc(b[0] + Math.cos(an) * d, b[1] + Math.sin(an) * d, Math.max(0, 7 * (1 - u) - (i % 3)), 0, TAU); g.fill(); } }
    },
    bolt(a, b, p, c, z, s) { c = c || '#5CEBFF'; if (p < .66) { const n = Math.floor(p * 22); for (let i = 0; i < 3; i++) { const P = zig(a, b, s + n * 7 + i * 31, 74 * z); line(P, '#000', 12 * z); line(P, c, 7 * z); line(P, '#fff', 2.6 * z); } } boom(b[0], b[1], 70 * z * b[2], (p - .18) / .82, c, s); },
    dark(a, b, p, c, z, s) { if (p < .8) { const n = Math.floor(p * 20), R = rng(s + n); for (let i = 0; i < 7; i++) { const an = R() * TAU, l = (90 + R() * 150) * z, P = zig(b, [b[0] + Math.cos(an) * l, b[1] + Math.sin(an) * l], s + n * 5 + i * 17, 60, 6); line(P, '#FF2A1A', 9 * z); line(P, '#000', 5 * z); } } const q = (p - .05) / .95; if (q > 0 && q < 1) { const r = 78 * z * b[2] * (.6 + .6 * out(q)); g.globalAlpha = 1 - q ** 3; poly(star(b[0], b[1], r, 15, s), '#000', '#FF2A1A', 5); poly(star(b[0], b[1], r * .4, 9, s + 5), '#FF2A1A'); g.globalAlpha = 1; } },
    holy(a, b, p, c, z, s) { DRAW.art(a, b, p, '#FFE9A8', z, s); const u = (p - .4) / .6; if (u > 0) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + u, d = 90 * out(u) * b[2], x = b[0] + Math.cos(an) * d, y = b[1] + Math.sin(an) * d, r = 14 * (1 - u); poly([[x, y - r], [x + r * .2, y - r * .2], [x + r, y], [x + r * .2, y + r * .2], [x, y + r], [x - r * .2, y + r * .2], [x - r, y], [x - r * .2, y - r * .2]], '#fff'); } },
    call(a, b, p, c, z, s) { const f = [W / 2, H + 10, a[2]]; DRAW.hit(f, b, p, c || '#F6F2E6', z, s); },
    heal(a, b, p, c, z, s) { const R = rng(s); ring(a[0], a[1], 78 * a[2] * out(p), 8 * (1 - p), '#8CF0B0', 1 - p); for (let i = 0; i < 16; i++) { const d = R() * .35, q = (p - d) / (1 - d); if (q <= 0) continue; const x = a[0] + (R() - .5) * 116 * a[2], y = a[1] + 50 * a[2] - q * (60 + R() * 70) * a[2], r = (5 + R() * 7) * (1 - q * .5) * a[2]; g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? '#8CF0B0' : '#fff'; g.fillRect(x - r, y - r * .32, r * 2, r * .64); g.fillRect(x - r * .32, y - r, r * .64, r * 2); } g.globalAlpha = 1; },
    fix(a, b, p, c, z, s) { for (let i = 0; i < 4; i++) { const q = Math.min(1, Math.max(0, p * 1.7 - i * .2)); g.globalAlpha = 1 - p ** 3; g.strokeStyle = i % 2 ? '#fff' : '#8CF0B0'; g.lineWidth = 6 - i; g.beginPath(); g.arc(a[0], a[1], (92 - i * 13) * a[2], -Math.PI / 2 + i, -Math.PI / 2 + i + TAU * q); g.stroke(); } g.globalAlpha = 1; },
    ward(a, b, p) { const q = out(p * 1.6); g.globalAlpha = 1 - p ** 2; for (const [r, w, c] of [[86, 9, '#000'], [86, 4, '#A9BBFF'], [70, 2, '#fff']]) { g.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + Math.PI / 6; g.lineTo(a[0] + Math.cos(an) * r * q * a[2], a[1] + Math.sin(an) * r * q * a[2]); } g.closePath(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.globalAlpha = .16 * (1 - p); g.fillStyle = '#A9BBFF'; g.fill(); g.globalAlpha = 1; },
    rise(a, b, p) { for (let i = 0; i < 4; i++) { const q = p * 1.5 - i * .14; if (q <= 0 || q >= 1) continue; const y = a[1] + (52 - q * 108) * a[2], w = 40 * a[2]; g.globalAlpha = Math.sin(q * Math.PI); const P = [[a[0] - w, y + 17], [a[0], y], [a[0] + w, y + 17]]; line(P, '#000', 11); line(P, i % 2 ? '#fff' : '#FFC83D', 6); } g.globalAlpha = 1; },
    // 打中以后留在身上的那点电
    spark(a, b, p, c, z, s) { const n = Math.floor(p * 14); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + n * 1.7 + s % 7; jolt(fork(spin(b[0], b[1], 40 * b[2], an), spin(b[0], b[1], (62 + (i * n % 3) * 8) * b[2], an + .7), s + n * 5 + i * 7, 26, 4), c, .62 * (1 - p)); } },
    // 电麻：满身的电从一头窜到另一头
    shock(a, b, p, c, z, s) { const n = Math.floor(p * 16), R = rng(s + n * 13); for (let i = 0; i < 6; i++) { const an = R() * TAU, l = 66 * b[2]; jolt(fork(spin(b[0], b[1], l, an), spin(b[0], b[1], l, an + 2.4 + R() * 1.4), s + n * 7 + i * 5, 54, 7), i % 2 ? '#fff' : c, 1.05 * (1 - p ** 3)); } ring(b[0], b[1], 72 * b[2], 5, n % 2 ? '#fff' : c, 1 - p); },
    // 追雷：斜着从天上补的一道
    chase(a, b, p, c, z, s) { const n = Math.floor(p * 22), x = b[0] - Math.sign(b[0] - a[0]) * 90; if (p < .7) jolt(fork([x, -20], [b[0], b[1]], s + n * 7, 60, 8), c, 1.2 * (1 - p)); boom(b[0], b[1], 48 * b[2], (p - .1) / .9, '#fff', s); },
    burn(a, b, p, c, z, s) { const R = rng(s); for (let i = 0; i < 18; i++) { const d = R() * .4, x = b[0] + (R() - .5) * 104 * b[2], h = (24 + R() * 40) * b[2], q = (p - d) / (1 - d); if (q <= 0) continue; const y = b[1] + 46 * b[2] - q * (50 + h), w = (9 + h * .16) * (1 - q), t = Math.sin(q * 9 + i) * 7; poly([[x - w, y], [x + t, y - h * (1 - q * .4)], [x + w, y], [x, y + w]], i % 3 ? c || '#FF8A1E' : '#fff', '#000', 5 * (1 - q)); } },
    tick(a, b, p, c, z, s) { const R = rng(s); if (p < .5) for (let i = 0; i < 22; i++) { const an = R() * TAU, q = Math.min(1, p / .5 + R() * .2), d1 = Math.hypot(W, H) * .6 * (1 - q), d2 = d1 + 60 + R() * 70, w = 1.5 + R() * 3; poly([[b[0] + Math.cos(an) * d1, b[1] + Math.sin(an) * d1], [b[0] + Math.cos(an + w * .006) * d2, b[1] + Math.sin(an + w * .006) * d2], [b[0] + Math.cos(an - w * .006) * d2, b[1] + Math.sin(an - w * .006) * d2]], '#fff'); } boom(b[0], b[1], 60 * z * b[2], (p - .4) / .6, c || '#F6F2E6', s); },
  };
  function frame(now) {
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); live = live.filter(o => now - o.t0 < o.ms); const was = dim; dim = new Map();
    for (const o of live) { cur = o; g.save(); side = o.a[0] > W * .6 ? '#FF3B30' : '#A9BBFF'; try { DRAW[o.kind](o.a, o.b, Math.max(0, (now - o.t0) / o.ms), o.c, o.z, o.s, o.x); } catch (err) { o.ms = 0; console.error(o.kind, err); } g.restore(); } // 某一招画坏了只丢掉那一招，别把后面的一起卡住
    cur = null; for (const id of was.keys()) if (!dim.has(id) && $(id)) $(id).style.opacity = ''; for (const [id, v] of dim) if ($(id)) $(id).style.opacity = 1 - v;
    raf = live.length ? requestAnimationFrame(frame) : 0; if (!raf) $('fx').hidden = true;
  }
  return {
    size() { const s = $('stage'), cv = $('fx'), w = s.clientWidth, h = s.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; k = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g = cv.getContext('2d'); },
    // kind 是打法，from 和 to 是哪只眼睛打哪只眼睛，c 是颜色，z 是轻重
    play(kind, from, to, c, z = 1, ms = 620, x) { if (calm.matches || !this.has(kind) && !DRAW[kind = kind === 'shadowGate' ? 'rise' : from === to ? 'ward' : 'hit']) return; this.size(); if (!W) return; const a = at(from), b = at(to); $('fx').hidden = false; live.push({ kind, from, to, a, b, c, z, x, lit: this.lit, s: seed = seed * 16807 % 2147483647, t0: performance.now(), ms }); if (!raf) raf = requestAnimationFrame(frame); },
    // 这个画法下下来没有。没有就现在去下，这一下先拿通用的顶着
    has(kind) { if (DRAW[kind]) return true; Parts.look(kind); return false; },
    stop() { live = []; },
    // 头像从界面那边拿，warm 是提前把图读进来
    set face(fn) { face = fn; }, warm(id) { picOf(id); },
    DRAW,
    // 各家术式的特效写在 src/fx/ 里，用的是同一套画笔。hide 是画的时候先把场上那张头像藏起来，0 是出手的 1 是挨打的
    tools: { TAU, out, lerp, rng, seg, poly, star, boom, ring, dash, zig, line, fork, jolt, white, spin, beast, tape, slash, splat, rays, puff, crack, pool, night, aim, lunge, RIM, picOf, hasFace: id => !!face(id), hide(i, v = 1) { if (!cur || v <= 0) return; if (cur.hide) return cur.hide(i, v); const id = i ? cur.to : cur.from; dim.set(id, Math.min(1, Math.max(v, dim.get(id) || 0))); }, get g() { return g; }, get lit() { return !!cur?.lit; }, get W() { return W; }, get H() { return H; } },
    // 把某一帧画到别的画布上，做预览图用
    paint(ctx, w, h, kind, a, b, p, c, z, s, x, hide = () => {}) { const old = [g, W, H, side, cur]; g = ctx; W = w; H = h; cur = { hide }; g.save(); try { DRAW[kind](a, b, p, c, z, s, x); } finally { g.restore(); [g, W, H, side, cur] = old; } },
  };
})();
