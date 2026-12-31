// 每张图背后画着什么。坐标按格子算，左上角那一格是 0,0，一格是 1，画得到格子外头
const PLACES = {};
// 打到后面样子会变的图，变一回重画一回
const sceneMood = f => { const Q = f?.qi && QI[f.qi]; return Q ? [f.qi, Q.mood?.(f) ?? 0, f.qs?.sky ?? 0].join() : ''; };
function paintScene(g, w, h, left, top, side, tall, id, mood) {
  let seed = 7919; const u = side / 6, R = () => (seed = seed * 16807 % 2147483647) / 2147483647, lx = -left / u, ty = -top / u, W = w / u, H = h / u, rows = Math.round(tall / u);
  const p = {
    g, R, lx, ty, W, H, rows, mood: +String(mood).split(',')[1] || 0, sky: String(mood).split(',')[2] || '',
    box: (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); },
    line: (P, c, n) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = n; g.stroke(); },
    poly: (P, c) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); },
    dot: (x, y, a, b, c, t = 0) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fillStyle = c; g.fill(); },
    ramp: (x, y, X, Y, ...C) => { const q = g.createLinearGradient(x, y, X, Y); C.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (C.length - 1), c)); return q; },
    glow: (x, y, a, b, c, mode = 'screen') => { g.save(); g.globalCompositeOperation = mode; g.translate(x, y); g.scale(a, b); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); },
    text: (t, x, y, n, c, f = '900') => { g.save(); g.font = `${f} ${n * 100}px "Songti SC","Noto Serif SC",serif`; g.scale(.01, .01); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x * 100, y * 100); g.restore(); },
  };
  g.save(); g.fillStyle = '#05070b'; g.fillRect(0, 0, w, h); g.translate(left, top); g.scale(u, u); PLACES[id](p); g.restore();
  const s = g.createLinearGradient(0, 0, 0, h); for (const [a, c] of [[0, '#03050cd9'], [.13, '#04070d55'], [.3, '#04070d00'], [.8, '#04070d00'], [1, '#03050cf2']]) s.addColorStop(a, c); g.fillStyle = s; g.fillRect(0, 0, w, h);
}
// 2006 年六月，薨星宫前面的路。树根盖住了天，尽头一扇门透着光
PLACES.gate06 = p => {
  const { box, line, poly, dot, ramp, glow, R, lx, ty, W, H, rows } = p;
  box(lx, ty, W, H, '#1c1a16'); box(lx, ty, W, -ty + .2, ramp(0, ty, 0, 0, '#0d0b09', '#2e241a'));
  for (let i = 0; i < 16; i++) { const x = lx + R() * W; line([[x, ty], [x + (R() - .5) * 2, ty * .55], [3 + (x - 3) * .5, -.1]], ['#3b2d20', '#2b2118', '#4b3a28'][i % 3], .12 + R() * .3); }
  box(1.9, -1.05, 2.2, 1.2, '#120d08'); box(2.02, -.95, 1.96, 1.05, ramp(0, -.95, 0, .1, '#ffe9b0', '#d8a24a')); line([[3, -.95], [3, .1]], '#8a5a22', .05); line([[1.9, -1.08], [4.1, -1.08]], '#7c4f24', .16);
  for (let y = 0; y < rows + 2; y++) for (let x = -2; x < 8; x++) { const k = R(); box(x + .02, y + .02, .96, .96, x < 0 || x > 5 ? ['#231f19', '#28231c'][y & 1] : ['#4b453b', '#544d42', '#474137', '#5a5347'][k * 4 | 0]); if (k > .8) line([[x + R(), y + R()], [x + R(), y + R()]], '#2c2720', .03); }
  for (const x of [-.32, 6.02]) { box(x, 0, .3, rows, '#6a6051'); for (let y = 0; y < rows; y++) line([[x, y], [x + .3, y]], '#3a342b', .03); }
  for (let i = 0; i < 90; i++) { const s = R() < .5; dot(s ? lx + R() * (-.4 - lx) : 6.4 + R() * (W + lx - 6.4), R() * rows, .05 + R() * .16, .03 + R() * .08, ['#3f4a28', '#53602f', '#2f381f', '#6c6b34'][R() * 4 | 0], R() * 3); }
  for (let i = 0; i < 46; i++) dot(R() * 6, R() * rows, .045, .025, ['#7f8a3c', '#a89a45', '#5d6a2d'][R() * 3 | 0], R() * 3);
  glow(3, .2, 3.4, 4.6, '#ffce7a88'); glow(3, -.4, 1.5, 1.7, '#fff0c0aa');
};

/* ---------- 不是人的对手和路上的人，头像自己画 ---------- */
const MUGS = (() => {
  const bg = c => `<circle r="46.5" fill="${c}"/>`, clip = x => `<g clip-path="url(#faceclip)">${x}</g>`, mug = (x, y, k, c = '#e9cfc0') => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="13" ry="16" fill="${c}" stroke="#5a3a38" stroke-width="2"/><path d="M-8-3q4 4 7 0M1-3q4 4 7 0" stroke="#3a2224" stroke-width="2.4" fill="none"/><ellipse cy="7" rx="4" ry="5" fill="#3a2224"/></g>`;
  const heap = [[-26, -22, 1], [2, -30, 1.1], [28, -20, 1], [-34, 6, 1], [-8, -4, 1.35], [22, 6, 1.15], [-22, 30, 1.1], [6, 30, 1.2], [34, 30, 1]];
  return {
    oku: clip(bg('#6b4648') + heap.map(([x, y, k], i) => mug(x, y, k, ['#e9cfc0', '#d8b5a4', '#f0dccf', '#c9a08f'][i % 4])).join('')),
    okuarm: clip(bg('#4a3034') + '<path d="M-26 50V-8c0-12 14-16 18-6 2-12 18-12 20-1 6-8 18-4 17 7 9-2 14 6 12 16L38 50Z" fill="#c79c8d" stroke="#3a2224" stroke-width="4"/>' + mug(-12, 14, .8) + mug(12, 6, .8) + mug(4, 34, .8)),
    okubell: clip(bg('#1c1a22') + '<circle r="38" fill="#efe3c6" stroke="#8a6a34" stroke-width="7"/>' + Array.from({ length: 12 }, (_, i) => `<path d="M0-33v6" stroke="#3a2c1a" stroke-width="4" transform="rotate(${i * 30})"/>`).join('') + '<path d="M0 0V-26M0 0L17 10" stroke="#241a10" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="#b3322a"/>'),
    brain: clip(bg('#2a1218') + '<path d="M-34 8c-8-18 4-34 20-32 8-12 30-10 34 2 16-2 24 16 14 28 4 14-10 22-22 18-10 8-26 6-30-4-8 0-14-4-16-12Z" fill="#f29aa8" stroke="#7a2c3e" stroke-width="4"/><path d="M-22-8c8-8 12 2 6 6M-2-18c8 2 4 12-2 12M12-12c10-2 10 10 2 10M22 6c-6 6-12 0-8-6" fill="none" stroke="#b9566a" stroke-width="4"/><path d="M-20 14c10 14 30 14 38 0-10-4-28-4-38 0Z" fill="#3a0c16"/><path d="M-16 14l5 6 5-6 5 6 5-6 5 6 5-6" fill="none" stroke="#fff" stroke-width="3.4"/>'),
    fear: clip(bg('#d9402e') + '<path d="M-30 52C-34 4-26-34 0-38c26 4 34 42 30 90Z" fill="#0d0a12"/><circle cx="-10" cy="-10" r="6.5" fill="#fff"/><circle cx="10" cy="-10" r="6.5" fill="#fff"/><circle cx="-10" cy="-9" r="2.4" fill="#d9402e"/><circle cx="10" cy="-9" r="2.4" fill="#d9402e"/><path d="M-14 12q14 14 28 0" fill="none" stroke="#fff" stroke-width="4"/>'),
    nobu: clip(bg('#7a1d1a') + '<path d="M-24-4c0-22 48-22 48 0v18c0 18-14 26-24 26S-24 32-24 14Z" fill="#edcfae"/><path d="M-26-2c-2-24 52-24 52 0-8-10-14-12-26-12S-18-12-26-2Z" fill="#14100f"/><path d="M-5-38h10v18H-5Z" fill="#14100f"/><path d="M-16 4h11M5 4h11" stroke="#14100f" stroke-width="4"/><path d="M-13 20q13-7 26 0" fill="none" stroke="#14100f" stroke-width="4"/><path d="M-5 28h10l-5 12Z" fill="#14100f"/>'),
    folk: clip(bg('#28405c') + '<circle cy="-8" r="19" fill="#f0d6bd"/><path d="M-20-10c0-26 40-26 40 0-10-8-30-8-40 0Z" fill="#33261f"/><circle cx="-7" cy="-5" r="2.6" fill="#1b1512"/><circle cx="7" cy="-5" r="2.6" fill="#1b1512"/><ellipse cy="5" rx="4" ry="5" fill="#5b2420"/><path d="M-30 50c0-34 60-34 60 0Z" fill="#c8553d"/><path d="M22-34h14v26H22Z" fill="#0f141b" stroke="#bfe6ff" stroke-width="3"/>'),
    sleeper: clip(bg('#243049') + '<circle cy="-6" r="20" fill="#f0d6bd"/><path d="M-21-8c0-28 42-28 42 0-10-9-32-9-42 0Z" fill="#33261f"/><path d="M-12-3q5 5 9 0M3-3q5 5 9 0" stroke="#1b1512" stroke-width="3" fill="none"/><path d="M-4 8q4 3 8 0" stroke="#7a3a34" stroke-width="3" fill="none"/><path d="M-31 50c0-34 62-34 62 0Z" fill="#8fb4d8"/><path d="M-18 26v24M-6 22v28M6 22v28M18 26v24" stroke="#dcebf7" stroke-width="3"/><path d="M22-36h12l-12 13h12" fill="none" stroke="#cfe6ff" stroke-width="4"/>'),
  };
})();

// 各章棋盘上新添的东西画在这里，字母跟 LAND 对上
const LAND_ART = {};
