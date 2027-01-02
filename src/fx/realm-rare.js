// 只有个别对手会开的领域
ArtFx.add('realm-rare', K => {
  const { lerp, poly, sin, max, floor, at, blaze, den, frac, sky, lamp, land, lanes, float } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  // 对手的：本能寺，整座寺院烧着往里塌
  den('本能寺', R => { sky([0, '#14040A'], [.4, '#8E1C0E'], [.66, '#FF8A2E'], [.67, '#2A0A06'], [1, '#090203']); lamp(W / 2, H * .5, W * .8, '#FFD23C', .55); const roof = (y, w, h, c) => poly([[W / 2 - w, y], [W / 2 - w * .78, y - h * .34], [W / 2 - w * .4, y - h * .8], [W / 2 - w * .3, y - h], [W / 2 + w * .3, y - h], [W / 2 + w * .4, y - h * .8], [W / 2 + w * .78, y - h * .34], [W / 2 + w, y]], c, '#000', 5); g.fillStyle = '#1C0A08'; g.fillRect(W * .2, H * .3, W * .6, H * .38); // 日轮与黑漆屋脊
    const radius = Math.min(W*.19,H*.18);
    g.fillStyle='#FFCE65'; g.beginPath(); g.arc(W/2,H*.21,radius,0,Math.PI*2); g.fill();
    roof(H * .22, W * .34, H * .1, '#2A100C'); roof(H * .36, W * .46, H * .13, '#1E0B08'); for (let i = 0; i < 6; i++) { const x = W * (.23 + i * .108); g.fillStyle = '#FFB03C'; g.fillRect(x - W * .036, H * .4, W * .072, H * .26); g.fillStyle = '#3A140C'; g.fillRect(x - W * .056, H * .36, W * .03, H * .32); for (let j = 1; j < 5; j++) g.fillRect(x - W * .036, H * (.4 + j * .052), W * .072, 2.4); g.fillRect(x - 1.2, H * .4, 2.4, H * .26); } land(H * .67, '#3A120A', '#0A0303'); lanes(H * .67, 'rgba(255,150,60,.22)'); }, (t, q) => { // 四周的火线周期性合拢，中间留出棋子位置
    const close = .5 - .5*Math.cos(t*1.65);
    for (let j=0;j<2;j++) {
      for(let i=0;i<9;i++){
        const x=W*(i+.5)/9, flicker=sin(t*4+i*2+j);
        const y=j ? H*(1-.13*close) : H*(.06+.18*close);
        blaze(x,y,W*.047,H*(.07+.07*close+.025*flicker),80+i+j*9,t*.64,{n:2,o:2,al:.78});
      }
    }
    for (let i = 0; i < 7; i++) blaze(W * (.14 + i * .12), H * (i % 2 ? .24 : .35), W * .045, H * (.08 + .025 * sin(t * 3 + i * 2)), i * 5, t * .55, { n: 2, o: 2.2 }); for (const m of [0, 1]) for (let i = 0; i < 3; i++) blaze(W * (m ? 1 - i*.09 - close*.1 : i*.09 + close*.1), H * (.8 + i * .07), W * .08, H * (.24 - i * .04 + .02 * sin(t * 2.6 + i + m)), 30 + i * 3 + m, t * .5, { n: 3, o: 2.6 }); for (let i = 0; i < 4; i++) { const u = frac(t * .3 + q(i)), x = W * (.2 + q(i + floor(t * .3 + q(i)) * 7) * .6), y = lerp(H * .2, H * .78, u ** 1.8); at(x, y, u * 5 + i, 1, () => { g.fillStyle = '#000'; g.fillRect(-22, -6, 44, 12); g.fillStyle = '#5A2A16'; g.fillRect(-19, -3.4, 38, 6.8); }); blaze(x, y, 9, 26, i, t * .6, { n: 2, o: 1.8, al: 1 - max(0, u - .85) / .15 }); } float(30, t, q, .28, (x, y, i, u, r) => { const z = 1.6 + r * 2.8; g.globalAlpha = 1 - u; g.fillStyle = i % 3 ? '#FFB03C' : '#FFF0C0'; g.fillRect(x + sin(t * 3 + i) * 18, y, z, z); g.globalAlpha = 1; }); });
});
// 天和地换了位置
Realm.add('flip', ({ frac, wash, disc, dots, teeth }) => ({
  bg(g, W, H, r) {
    wash(g, W, H, [0, '#C98A1E'], [.36, '#FFE9A8'], [.5, '#fff'], [.64, '#8CB4FF'], [1, '#0B1E7A']); const s = r; teeth(g, W, H * .12, H * .27, 7, s, 'rgba(90,48,0,.55)', 1); teeth(g, W, H * .02, H * .27, 9, s, '#1E0F00', 1); teeth(g, W, H * .9, H * .25, 7, s, 'rgba(6,16,80,.55)'); teeth(g, W, H, H * .24, 9, s, '#02061F'); dots(g, W, H * .5, 'rgba(120,70,0,.4)', (x, y) => 3.4 * (.8 - y)); },
  fx(g, W, H, t, q) { for (let i = 0; i < 8; i++) { const p = frac(t * .3 + q(i)), x = W * q(i + 10 + Math.floor(t * .3 + q(i)) * 3), w = 2 + Math.sin(p * Math.PI) * 26; g.globalAlpha = Math.sin(p * Math.PI) * .75; g.fillStyle = '#fff'; g.fillRect(x - w / 2, 0, w, H); } g.globalAlpha = 1; for (let i = 0; i < 50; i++) { const p = frac(q(i + 40) + t * .12), up = i % 2; disc(g, W * q(i + 120), up ? H * (.5 - p * .5) : H * (.5 + p * .5), 1 + q(i + 200) * 2, up ? '#6B3A00' : '#fff'); } g.globalAlpha = .9; g.fillStyle = '#fff'; const h = 3 + Math.sin(t * 6) * 1.5; g.fillRect(0, H * .5 - h / 2, W, h); g.globalAlpha = 1; },
}));
// 下着雪的旧街
Realm.add('street', ({ frac, wash, poly, path, disc }) => ({
  bg(g, W, H, r) {
    wash(g, W, H, [0, '#16224F'], [.34, '#6A5C9C'], [.52, '#FFB27A'], [.53, '#39406B'], [1, '#C9D2EC']); const vx = W / 2, vy = H * .52, at = (x, y, z) => [vx + (x - vx) * z, vy + (y - vy) * z];
    poly(g, [at(W * .3, H * 1.3, .06), at(W * .7, H * 1.3, .06), [W * 1.05, H * 1.05], [-W * .05, H * 1.05]], '#E9EEFB'); g.strokeStyle = '#8A97C4'; g.lineWidth = 2; for (const x of [-.02, .2, .8, 1.02]) path(g, [[vx, vy], [W * x, H * 1.06]]);
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const z0 = 1.35 ** (j - 5), z1 = z0 * 1.24, x = z => vx + s * W * .56 * z, top = .52 + r() * .22, a = [x(z0), vy + H * .2 * z0], b = [x(z1), vy + H * .2 * z1], c = [x(z1), vy - H * top * z1], d = [x(z0), vy - H * top * z0]; poly(g, [a, b, c, d], ['#3A3560', '#332E57', '#2B274C', '#232041', '#1A1834', '#100F25'][j]); poly(g, [d, c, [c[0] + s * W * .1 * z1, c[1] - H * .1 * z1], [d[0] + s * W * .1 * z0, d[1] - H * .1 * z0]], '#E9EEFB'); if (r() < .75) { const m = z0 * 1.07, n = z0 * 1.17; poly(g, [[x(m), vy - H * .06 * m], [x(n), vy - H * .06 * n], [x(n), vy - H * .24 * n], [x(m), vy - H * .24 * m]], '#FFD98A'); } }
    g.strokeStyle = '#0A0A1C'; for (let j = 0; j < 5; j++) { const z = 1.5 ** (j - 4), x = vx - W * .4 * z, b = vy + H * .24 * z, c = vy - H * .74 * z; g.lineWidth = Math.max(1, 6 * z); path(g, [[x, b], [x, c]]); g.lineWidth = Math.max(.8, 3.4 * z); path(g, [[x - W * .07 * z, c + 8 * z], [x + W * .07 * z, c + 8 * z]]); } g.lineWidth = 1; for (const o of [-.07, 0, .07]) path(g, [[vx, vy], [vx - W * (.4 - o) * 1.6, vy - H * .74 * 1.6]]);
  },
  fx(g, W, H, t, q) { g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const p = frac(q(i) + t * (.08 + q(i + 100) * .12)), s = .8 + q(i + 200) * 2.4; disc(g, W * frac(q(i + 300) + Math.sin(t * .6 + i) * .02 - p * .08), H * p, s); } },
}));
// 散不开的黑雾
Realm.add('mist', ({ wash, glow, disc }) => ({
  bg(g, W, H) { wash(g, W, H, [0, '#000'], [.6, '#1B2135'], [1, '#000']); glow(g, W / 2, H * .4, Math.max(W, H) * .5, '#46506F', 'rgba(20,24,40,0)'); },
  fx(g, W, H, t, q) { for (let j = 0; j < 6; j++) { const y = H * (.12 + j * .15); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 14) g.lineTo(x, y + Math.sin(x * .013 + t * (.4 + j * .13) + j * 2) * H * .06 + Math.sin(x * .031 - t * .7 + j) * H * .025); g.lineTo(W + 20, H + 10); g.fillStyle = j % 2 ? 'rgba(2,3,8,.5)' : 'rgba(92,104,140,.22)'; g.fill(); } for (let i = 0; i < 22; i++) { const a = Math.max(0, Math.sin(t * (.6 + q(i) * .8) + i * 1.7)); g.globalAlpha = a; const x = W * q(i + 30), y = H * q(i + 60), s = 1.6 + q(i + 90) * 2; disc(g, x, y, s, '#FF3B30'); disc(g, x + s * 4.4, y, s, '#FF3B30'); } g.globalAlpha = 1; },
}));
// 还没长好的肚子
Realm.add('womb', ({ TAU, wash }) => ({
  bg(g, W, H) { wash(g, W, H, [0, '#2B0510'], [1, '#0D0206']); },
  fx(g, W, H, t) { const R = Math.hypot(W, H) * .62; for (let j = 0; j < 11; j++) { const r = R * (1 - j / 11) * (1 + .03 * Math.sin(t * 3 - j * .5)); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = 1 + .06 * Math.sin(a * 5 + j * 1.3 + t * .6) + .035 * Math.sin(a * 11 - t + j); g.lineTo(W / 2 + Math.cos(a) * r * k, H * .46 + Math.sin(a) * r * k * .8); } g.fillStyle = j % 2 ? '#8E1535' : '#4A0A1D'; g.fill(); g.strokeStyle = '#FF6F8A'; g.lineWidth = .8; g.stroke(); } },
}));
