// 漏瑚的火山
ArtFx.add('volcano', K => {
  const { poly, at, veil, blaze, mo } = K;
  mo('volcano', (x, y, z, k, al) => veil(al, () => { at(x, y, 0, z / 100, () => { poly([[-48, 34], [-16, -22], [16, -22], [48, 34]], '#4A2F2A', '#000', 9); poly([[-16, -22], [16, -22], [10, -10], [-10, -10]], '#FF8A1E', '#000', 5); }); blaze(x, y - z * .18, z * .14, z * .42, 5, k * .1, { n: 3, o: 2.4 }); }));
});
// 火山的肚子
Realm.add('lava', ({ frac, wash, glow, path, dots, teeth }) => ({
  bg(g, W, H, r) {
    wash(g, W, H, [0, '#140300'], [.45, '#8A1D00'], [.8, '#FF7A14'], [1, '#FFD46B']); dots(g, W, H, 'rgba(40,6,0,.5)', (x, y) => 4.2 * (1 - y * 1.25));
    teeth(g, W, H * .06, H * .42, 6, r, '#2A0700', 1); teeth(g, W, -H * .02, H * .34, 9, r, '#090100', 1); teeth(g, W, H * .96, H * .3, 5, r, '#3B0B00'); teeth(g, W, H * 1.04, H * .28, 8, r, '#090100');
    g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { let x = W * r(), y = H; const p = [[x, y]]; while (y > H * (.74 + r() * .1)) { x += (r() - .5) * 30; y -= 8 + r() * 12; p.push([x, y]); } g.strokeStyle = '#FF9A2E'; g.lineWidth = 3; path(g, p); g.strokeStyle = '#FFF0B0'; g.lineWidth = 1; path(g, p); }
  },
  fx(g, W, H, t, q) {
    g.globalAlpha = .25 + .12 * Math.sin(t * 3); glow(g, W / 2, H, H * .8, '#FFB43C', 'rgba(255,120,20,0)');
    for (let i = 0; i < 70; i++) { const p = frac(q(i) + t * (.14 + q(i + 90) * .22)), x = W * q(i + 180) + Math.sin(t * 2 + i) * 14 * p, s = (1 - p) * (1.2 + q(i + 270) * 2.8); g.globalAlpha = 1 - p; g.fillStyle = i % 3 ? '#FFB347' : '#FFF3C0'; g.fillRect(x, H * (1.02 - p * 1.05), s, s); } g.globalAlpha = 1;
  },
}));
