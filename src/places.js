// 平常打架的背景，手画的那几处。画法跟 scene.js 里一样：左上角那一格是 0,0，一格是 1。GPT 有了更好的图，照 naraPlaces 那样加一处，这里同名的就不用了
{
  const tiles = (p, C, gap = .02, w = 1, h = 1) => { for (let y = 0; y < p.rows + 2; y += h) for (let x = -2; x < 8; x += w) p.box(x + gap, y + gap, w - gap * 2, h - gap * 2, C[p.R() * C.length | 0]); };
  const back = (p, base, ...C) => { p.box(p.lx, p.ty, p.W, p.H, base); p.box(p.lx, p.ty, p.W, -p.ty + .05, p.ramp(0, p.ty, 0, 0, ...C)); };
  // 楼影：一排高高低低的楼，亮着几扇窗
  const skyline = (p, y, c, lit, n = 14) => { for (let i = 0; i < n; i++) { const w = .5 + p.R() * .7, x = p.lx + i * (p.W / n) - .1, h = .4 + p.R() * 1.1; p.box(x, y - h, w, h + .02, c); for (let k = 0; k < 9; k++) if (p.R() < .4) p.box(x + .08 + (k % 3) * .16, y - h + .1 + (k / 3 | 0) * .2, .07, .09, lit); } };
  Object.assign(PLACES, {
    /* 地铁站台：黄线外头是轨道 */
    platform: p => {
      const { box, line, glow, text, rows, R, lx, W } = p; back(p, '#15191d', '#0a0d10', '#262e33');
      for (let x = lx; x < 7; x += .34) for (let y = -1.5; y < -.05; y += .2) box(x, y, .32, .18, R() < .5 ? '#39454b' : '#323d43');
      box(1.5, -1.25, 3, .5, '#eef2ec'); box(1.5, -.86, 3, .11, '#2f8f5b'); text('涩谷', 3, -1.03, .27, '#16211c'); for (const x of [.5, 5.5]) { box(x - .13, -1.7, .26, 1.75, '#aab4b4'); box(x - .13, -1.7, .07, 1.75, '#d5dddb'); }
      tiles(p, ['#59646a', '#616c72', '#535d63', '#5d686d']); for (let y = 0; y < rows + 2; y++) for (let k = 0; k < 4; k++) { box(4.86, y + k * .25 + .02, .24, .21, '#d8b13a'); box(4.92, y + k * .25 + .06, .12, .13, '#f0d060'); }
      box(5.14, 0, 3, rows + 2, '#0b0d0f'); for (let y = 0; y < rows + 2; y += .4) box(5.24, y, 1.5, .16, '#33291f'); line([[5.45, 0], [5.45, rows + 2]], '#8d979c', .07); line([[6.2, 0], [6.2, rows + 2]], '#8d979c', .07); box(5.1, 0, .06, rows + 2, '#c9d0cf');
      for (let y = .2; y < rows; y += 2) glow(2.4, y, 2.6, .8, '#dff3ff33'); glow(5.8, -.3, 1.2, 2.4, '#ffe9a655');
    },
    /* 夜里的林子 */
    woods: p => {
      const { box, line, dot, glow, rows, R, lx, W, ty } = p; back(p, '#0c130f', '#04080a', '#12231d'); glow(4.6, ty * .7, 1.1, 1.1, '#e6f2ffaa'); p.dot(4.6, ty * .7, .24, .24, '#eef5ff');
      for (let i = 0; i < 22; i++) { const x = lx + R() * W, w = .06 + R() * .16; line([[x, .1], [x + (R() - .5) * .3, ty]], ['#0a0f0c', '#101a14', '#17241c'][i % 3], w); }
      for (let i = 0; i < 260; i++) dot(-1 + R() * 8, R() * (rows + 1), .12 + R() * .3, .06 + R() * .16, ['#1a2a1e', '#22351f', '#16231a', '#2b3d22', '#3b3a22'][R() * 5 | 0], R() * 3);
      for (let i = 0; i < 26; i++) { const x = R() * 6, y = R() * rows; line([[x, y], [x + .12, y - .22]], '#4b6a35', .03); line([[x, y], [x - .1, y - .18]], '#3f5b2e', .03); } for (const [x, y] of [[-.15, 1.2], [6.1, .6], [-.1, 4.2], [6.2, 3.9]]) { dot(x, y, .34, .3, '#241a12'); dot(x, y, .2, .17, '#4a3725'); dot(x, y, .09, .08, '#6a5136'); }
      glow(3, 2.6, 3.6, 3.2, '#cfe6ff2e');
    },
    /* 下水道：两边砖墙，当中一条水 */
    sewer: p => {
      const { box, line, dot, glow, rows, R, lx, W } = p; back(p, '#101612', '#060907', '#1d2a22'); for (let y = -1.6; y < 0; y += .22) for (let x = lx - (y * 10 | 0) % 2 * .2; x < 7; x += .46) box(x, y, .43, .19, R() < .5 ? '#2c3a31' : '#26332b'); dot(3, -.35, 1.05, .8, '#050806'); dot(3, -.3, .9, .66, '#0c1712'); glow(3, -.3, .8, .6, '#7fd6a044');
      tiles(p, ['#343f37', '#2f3a32', '#3a463d', '#2b352e'], .015, 1, .5); box(2, 0, 2, rows + 2, '#12362a'); for (let i = 0; i < 70; i++) { const x = 2.05 + R() * 1.7, y = R() * (rows + 1); line([[x, y], [x + .1 + R() * .3, y + .03]], ['#2f7a5c', '#1f5a44', '#57b088'][i % 3], .025); } box(1.93, 0, .09, rows + 2, '#55625a'); box(3.98, 0, .09, rows + 2, '#55625a');
      for (let i = 0; i < 40; i++) dot(R() * 6, R() * rows, .05 + R() * .1, .03 + R() * .05, '#1a241d'); glow(1, 1, 1.8, 1.5, '#ffd98a33'); glow(5, 4, 1.8, 1.5, '#ffd98a2b');
    },
    /* 教室：桌椅推到了四边 */
    school: p => {
      const { box, line, glow, text, rows, R, lx } = p; back(p, '#2a2118', '#1a1b20', '#3a3a36'); box(.7, -1.3, 4.6, 1, '#1f3d31'); box(.7, -1.3, 4.6, .06, '#b48a52'); box(.7, -.34, 4.6, .08, '#b48a52'); text('自习', 3, -.84, .34, '#dfe9df99', '400'); for (let i = 0; i < 6; i++) line([[1 + i * .7, -.5 - R() * .5], [1.3 + i * .7, -.5 - R() * .5]], '#cfdccf44', .02);
      for (let y = 0; y < rows + 2; y += .34) for (let x = -2 + (y * 3 | 0) % 2 * .7; x < 8; x += 1.6) box(x + .01, y + .01, 1.58, .32, ['#8a6440', '#7f5b39', '#946c46', '#775435'][R() * 4 | 0]);
      for (const [x, y] of [[-.35, .4], [-.4, 1.7], [-.32, 3.1], [-.4, 4.5], [6.05, .7], [6.1, 2.2], [6.02, 3.6], [6.1, 5]]) { box(x, y, .62, .44, '#c79a62'); box(x, y + .4, .62, .07, '#7c5a34'); line([[x + .06, y + .46], [x + .06, y + .8]], '#7d868c', .04); line([[x + .56, y + .46], [x + .56, y + .8]], '#7d868c', .04); }
      for (let i = 0; i < 3; i++) glow(1 + i * 2, 1 + i * 1.7, 1.5, 1, '#fff0c422'); glow(-.4, 2.6, 2.4, 3.4, '#ffb86a3a');
    },
    /* 山里的村子：田埂和草顶 */
    village: p => {
      const { box, line, dot, poly, glow, rows, R, lx, W, ty } = p; back(p, '#151a12', '#0a1220', '#2a3a4a'); poly([[lx, -.1], [.6, -1.3], [2, -.5], [3.4, -1.6], [5.2, -.45], [6.8, -1.2], [7, 0], [lx, 0]], '#16202a');
      for (const [x, k] of [[.5, 1], [4.3, 1.15]]) { poly([[x - .3 * k, -.45], [x + .55 * k, -1.25 * k], [x + 1.4 * k, -.45]], '#4d4128'); box(x, -.48, 1.1 * k, .5, '#2b2218'); box(x + .35 * k, -.36, .3 * k, .34, '#ffc66a'); glow(x + .5 * k, -.2, .9, .6, '#ffb85255'); }
      for (let y = 0; y < rows + 2; y++) for (const x of [-1, 4]) { box(x + .03, y + .03, 2.94, .94, y & 1 ? '#23382c' : '#1e3126'); for (let i = 0; i < 16; i++) { const a = x + .15 + (i % 8) * .36, b = y + .25 + (i / 8 | 0) * .4; line([[a, b], [a - .05, b - .16]], '#6f9a4a', .025); line([[a, b], [a + .05, b - .16]], '#86b058', .025); } }
      box(2, 0, 2, rows + 2, '#5a4a34'); for (let i = 0; i < 90; i++) dot(2.05 + R() * 1.9, R() * (rows + 1), .04 + R() * .12, .03 + R() * .05, ['#4d3f2c', '#6b593f', '#3f3424'][i % 3], R() * 3); line([[2, 0], [2, rows + 2]], '#3b3222', .06); line([[4, 0], [4, rows + 2]], '#3b3222', .06);
    },
    /* 医院：绿格子地，一排帘子 */
    ward: p => {
      const { box, line, glow, rows, R, lx, W } = p; back(p, '#1c2623', '#141b1a', '#3f504b'); for (let i = 0; i < 26; i++) { const x = lx + i * (W / 26); box(x, -1.35, W / 26 - .02, 1.3, i & 1 ? '#8fb0a6' : '#7da095'); } line([[lx, -1.38], [7, -1.38]], '#d9e3df', .05); box(2.5, -1.28, 1, 1.24, '#c9d6d1'); box(2.62, -1.16, .76, .5, '#5d7b83'); box(2.97, -1.28, .05, 1.24, '#8da09a');
      tiles(p, ['#a9bdb4', '#b3c6bd', '#9fb4ab', '#aec2b8'], .015, .5, .5); for (let i = 0; i < 9; i++) line([[R() * 6, R() * rows], [R() * 6, R() * rows]], '#7b8f8722', .05); box(-1, 0, .9, rows + 2, '#55686199'); box(6.1, 0, 1, rows + 2, '#55686199');
      for (let y = .6; y < rows; y += 2.2) { box(1.3, y, 3.4, .1, '#f4fffb66'); glow(3, y, 3, .9, '#eafff644'); } box(lx, 0, W, rows + 2, '#0b1a1a66');
    },
    /* 楼顶 */
    roof: p => {
      const { box, line, dot, glow, rows, R, lx, W, ty } = p; back(p, '#1b2026', '#070b18', '#1d2b45'); dot(1.1, ty * .72, .22, .22, '#f3ecd2'); glow(1.1, ty * .72, .9, .9, '#f3ecd266'); skyline(p, -.05, '#0d1422', '#ffd27a');
      tiles(p, ['#454c53', '#4c535a', '#3f464d', '#484f56'], .015, 2, 1); for (let i = 0; i < 50; i++) dot(R() * 6, R() * rows, .05 + R() * .3, .03 + R() * .08, '#2d333a66', R() * 3);
      box(lx, -.08, W, .14, '#7b858d'); for (let x = lx; x < 7; x += .28) line([[x, -.5], [x, -.05]], '#8f9aa3', .025); line([[lx, -.5], [7, -.5]], '#a9b4bd', .04); box(4.7, -1.25, 1, .72, '#5d666e'); box(4.7, -1.25, 1, .1, '#7d8790'); for (const x of [4.8, 5.6]) line([[x, -.55], [x, -.1]], '#4b535a', .07);
      box(-.55, 1, .5, 1.3, '#59626a'); for (let i = 0; i < 5; i++) line([[-.5, 1.15 + i * .22], [-.1, 1.15 + i * .22]], '#2f363c', .05); glow(5, .4, 2.6, 1.6, '#ff5a5a22');
    },
    /* 榻榻米和纸门 */
    shoji: p => {
      const { box, line, glow, rows, R, lx, W } = p; back(p, '#1a140d', '#120d08', '#3a2b1a'); for (let x = lx - .2; x < 7; x += 1.12) { box(x, -1.45, 1.06, 1.42, '#e9dcbb'); for (let i = 1; i < 4; i++) line([[x + i * .265, -1.45], [x + i * .265, -.03]], '#6b4a2a', .025); for (let i = 1; i < 4; i++) line([[x, -1.45 + i * .355], [x + 1.06, -1.45 + i * .355]], '#6b4a2a', .025); box(x - .03, -1.5, .06, 1.5, '#4a321c'); }
      box(lx, -1.62, W, .18, '#4a321c'); box(lx, -.05, W, .1, '#4a321c'); for (let y = 0; y < rows + 2; y += 1) for (let x = -2 + (y & 1); x < 8; x += 2) { box(x + .02, y + .02, 1.96, .96, ['#a9a261', '#b1aa69', '#a09958'][R() * 3 | 0]); for (let i = 0; i < 9; i++) line([[x + .05, y + .1 + i * .1], [x + 1.95, y + .1 + i * .1]], '#8c854a44', .012); box(x + .02, y + .02, 1.96, .07, '#2c3a2a'); box(x + .02, y + .91, 1.96, .07, '#2c3a2a'); }
      glow(3, -.5, 4.4, 2, '#ffdf9a55'); for (const x of [-.2, 6.2]) glow(x, 3, .9, 1.2, '#ffc46a55'); box(lx, 0, W, rows + 2, '#1a100833');
    },
    /* 下雪的新宿路口 */
    snow: p => {
      const { box, line, dot, glow, text, rows, R, lx, W, ty } = p; back(p, '#1a222c', '#080d18', '#26344a'); skyline(p, -.05, '#101826', '#ffe0a0', 12); box(.9, -1.5, .5, 1.25, '#c8324a'); text('歌', 1.15, -1.2, .3, '#ffe9ec'); text('舞', 1.15, -.86, .3, '#ffe9ec'); text('伎', 1.15, -.52, .3, '#ffe9ec'); glow(1.15, -.8, 1.2, 1.2, '#ff5a7a66'); box(3.9, -1.55, 1.5, .8, '#123a5a'); box(3.98, -1.48, 1.34, .66, '#5fc6ff'); text('圣诞快乐', 4.65, -1.14, .24, '#ffffff'); glow(4.65, -1.1, 1.5, 1, '#5fc6ff66');
      for (let y = 0; y < rows + 2; y++) for (let x = -2; x < 8; x++) box(x, y, 1.01, 1.01, ['#c9d6e2', '#d3dfe9', '#bfcdda', '#dbe5ee'][R() * 4 | 0]); for (let i = 0; i < 6; i++) box(.3 + i * .95, 1.6, .5, 2.8, '#eef4f9aa'); for (const x of [1.3, 4.4]) { line([[x, 0], [x + .15, rows + 2]], '#8b9caecc', .12); line([[x + .42, 0], [x + .57, rows + 2]], '#8b9caecc', .12); }
      for (let i = 0; i < 24; i++) dot(R() * 6, R() * rows, .1, .05, '#93a4b588', R() * 3); for (let i = 0; i < 130; i++) dot(lx + R() * W, ty + R() * (p.H), .02 + R() * .035, .02 + R() * .035, '#ffffffcc'); box(lx, 0, W, rows + 2, '#0c1a3466'); glow(1, .6, 2.2, 1.6, '#ff7a9a55'); glow(4.8, .6, 2.2, 1.6, '#6fc8ff55');
    },
    /* 夜里的电车：两排座位，吊环 */
    train: p => {
      const { box, line, dot, glow, rows, R, lx, W } = p; back(p, '#20262b', '#14191d', '#3b464d'); box(1.9, -1.4, 2.2, 1.4, '#6c7a82'); box(2.05, -1.25, .92, 1.25, '#8fa0a8'); box(3.03, -1.25, .92, 1.25, '#8fa0a8'); for (const x of [2.18, 3.16]) box(x, -1.1, .66, .55, '#0b1420'); for (let i = 0; i < 7; i++) { const x = lx + .1 + i * .95; line([[x, -1.7], [x, -1.35]], '#c9d2d6', .02); p.g.beginPath(); p.g.arc(x, -1.26, .1, 0, 7); p.g.strokeStyle = '#eef3f5'; p.g.lineWidth = .035; p.g.stroke(); }
      for (let y = 0; y < rows + 2; y++) for (let x = -2; x < 8; x++) { box(x, y, 1.01, 1.01, '#5b666c'); for (let i = 0; i < 5; i++) dot(x + R(), y + R(), .02, .02, '#7c888e'); } line([[2, 0], [2, rows + 2]], '#d9b23c', .05); line([[4, 0], [4, rows + 2]], '#d9b23c', .05);
      for (const s of [-1.05, 6.05]) { box(s, 0, 1, rows + 2, '#1f6b4a'); for (let y = 0; y < rows + 2; y += .8) { box(s + .05, y + .04, .9, .72, '#2a8560'); box(s + .05, y + .04, .9, .1, '#3ca078'); } } for (let y = 1; y < rows; y += 2) glow(3, y, 3.2, .9, '#f2fbff33');
    },
    /* 便利店和超市的货架 */
    shop: p => {
      const { box, line, glow, text, rows, R, lx, W } = p; back(p, '#d8ded8', '#e6ece7', '#c9d3cd'); box(lx, -1.62, W, .34, '#2f8f5b'); box(lx, -1.36, W, .1, '#e2572e'); text('24小时', 3, -1.47, .2, '#ffffff'); for (let k = 0; k < 3; k++) { const y = -1.12 + k * .36; box(lx, y + .28, W, .05, '#8d9992'); for (let x = lx; x < 7; x += .2) box(x, y + .02 + R() * .06, .17, .24, ['#d84a3a', '#e8b23a', '#3a7bd8', '#54a858', '#e9e4d6', '#a85ac0'][R() * 6 | 0]); }
      tiles(p, ['#c9d0ca', '#d2d9d3', '#c0c8c2', '#cdd4ce'], .01); for (const s of [-1.02, 6.04]) for (let y = 0; y < rows + 2; y += .9) { box(s, y, 1, .84, '#93a09a'); for (let i = 0; i < 4; i++) box(s + .06 + i * .23, y + .1, .19, .3, ['#d84a3a', '#e8b23a', '#3a7bd8', '#54a858', '#e27ab0'][R() * 5 | 0]); for (let i = 0; i < 4; i++) box(s + .06 + i * .23, y + .48, .19, .28, ['#e8b23a', '#54a858', '#a85ac0', '#e9e4d6'][R() * 4 | 0]); }
      for (let y = .5; y < rows; y += 1.8) { box(.8, y, 4.4, .12, '#ffffffaa'); glow(3, y, 3.4, .8, '#ffffff55'); } box(lx, p.ty, W, p.H, '#0a141444');
    },
    /* 舞台和一排排红座位 */
    stage: p => {
      const { box, line, dot, poly, glow, rows, R, lx, W, ty } = p; back(p, '#1a0c0e', '#0a0507', '#2a0f14'); for (let i = 0; i < 18; i++) { const x = lx + i * (W / 18); box(x, ty, W / 18 - .02, -ty - .15, i & 1 ? '#7a1722' : '#8f1f2b'); } box(lx, -.2, W, .24, '#5a3a22'); dot(3, -.45, .05, .05, '#c9ced4'); line([[3, -.42], [3, -.02]], '#8b9298', .03);
      for (let y = 0; y < 2; y++) for (let x = -2; x < 8; x += .5) box(x + .01, y + .01, .48, .98, ['#7c5533', '#87603b', '#70492b'][R() * 3 | 0]); for (let y = 2; y < rows + 2; y++) { box(lx, y, W, 1, '#1d1012'); for (let x = -1; x < 7; x += .5) { box(x + .05, y + .16, .4, .5, '#9c2331'); box(x + .05, y + .16, .4, .12, '#c03544'); box(x + .05, y + .62, .4, .2, '#6b1621'); } }
      for (const [x, c] of [[1.4, '#fff3c0'], [4.6, '#c0e4ff']]) { poly([[x, ty], [x - .9, 2], [x + .9, 2]], c + '22'); glow(x, 1.2, 1.2, .8, c + '66'); } line([[lx, 2], [7, 2]], '#d8a24a', .06);
    },
    /* 黑墙里头：没有人的街，墙顶到天上 */
    wall: p => {
      const { box, line, poly, dot, glow, rows, R, lx, W, ty } = p; back(p, '#191420', '#120a1e', '#4a2148'); box(lx, ty, W, -ty - .3, p.ramp(0, ty, 0, 0, '#050308', '#0d0716')); for (let i = 0; i < 40; i++) { const x = lx + R() * W; line([[x, ty], [x + (R() - .5) * .2, -.3]], ['#1c0f2c', '#2b1640', '#0a0512'][i % 3], .03 + R() * .08); } glow(3, -.35, 5, .5, '#b05ad066');
      for (let i = 0; i < 9; i++) { const x = lx + i * .8, h = .35 + R() * .6; poly([[x, 0], [x, -h], [x + .3, -h - R() * .2], [x + .5, -h + .15], [x + .7, -h], [x + .7, 0]], '#0b0810'); }
      tiles(p, ['#38333f', '#3e3946', '#322d39', '#443e4c'], .01, 1, 1); for (let i = 0; i < 16; i++) { let x = R() * 6, y = R() * rows; const P = [[x, y]]; for (let k = 0; k < 5; k++) P.push([x += (R() - .5) * .8, y += (R() - .5) * .8]); line(P, '#120e18', .035); } for (let i = 0; i < 40; i++) poly([[0, 0], [.12, .02], [.08, .11]].map(([a, b]) => [a + (i * 37 % 60) / 10, b + (i * 53 % (rows * 10)) / 10]), '#5a5266'); box(.5, 2.2, 5, .12, '#d6cfa844'); box(.5, 3.6, 5, .12, '#d6cfa844');
      box(-.7, 1.4, .6, 1.2, '#4d5f7a'); box(-.62, 1.5, .44, .3, '#1a2230'); dot(6.4, 4.2, .4, .2, '#2a2533'); glow(3, 3, 4, 3.4, '#a050c81f');
    },
    /* 澡堂：白瓷砖，热气，墙上画着山 */
    bath: p => {
      const { box, line, poly, dot, glow, rows, R, lx, W } = p; back(p, '#2a4a55', '#8fc4d6', '#bfe2ea'); poly([[.8, -.25], [3, -1.5], [5.2, -.25]], '#4a7bb0'); poly([[2.35, -1.13], [3, -1.5], [3.65, -1.13], [3.35, -1.02], [3, -1.16], [2.65, -1.02]], '#f4fbff'); box(lx, -.28, W, .3, '#e6f1f1'); for (let i = 0; i < 9; i++) line([[lx + i * .8, -.35], [lx + .4 + i * .8, -.4]], '#5f9a6a', .06);
      tiles(p, ['#d9e6e6', '#e2eded', '#cfdddd', '#dce9e9'], .012, .5, .5); box(-1.2, 0, 1.14, rows + 2, '#3fa0b8'); box(6.06, 0, 1.2, rows + 2, '#3fa0b8'); for (let i = 0; i < 24; i++) line([[-1 + R() * .8, R() * rows], [-.8 + R() * .7, R() * rows]], '#a8e4ee66', .03); for (const [x, y] of [[.6, .5], [5.2, 1.1], [.9, 4.6]]) { dot(x, y, .2, .15, '#e2b23a'); dot(x, y - .02, .15, .1, '#f4cf6a'); }
      for (let i = 0; i < 16; i++) glow(R() * 6, R() * rows, .8 + R(), .5 + R() * .6, '#ffffff33'); box(lx, p.ty, W, p.H, '#0a203033');
    },
    /* 石头路，两排灯笼，尽头一道鸟居 */
    shrine: p => {
      const { box, line, dot, glow, rows, R, lx, W, ty } = p; back(p, '#131a14', '#070b12', '#1b2a2a'); for (let i = 0; i < 12; i++) { const x = lx + R() * W; dot(x, -.5 - R() * .8, .5 + R() * .5, .5 + R() * .4, ['#0d1712', '#122019', '#16281f'][i % 3]); } box(1.75, -1.35, .2, 1.4, '#b8321f'); box(4.05, -1.35, .2, 1.4, '#b8321f'); box(1.35, -1.5, 3.3, .2, '#8e2415'); box(1.35, -1.52, 3.3, .07, '#1a1412'); box(1.6, -1.1, 2.8, .13, '#b8321f'); box(2.85, -1.3, .3, .24, '#3a2a14');
      for (let i = 0; i < 200; i++) dot(-1 + R() * 8, R() * (rows + 1), .05 + R() * .12, .04 + R() * .07, ['#4a5048', '#555b52', '#3f453e'][i % 3], R() * 3); for (let y = 0; y < rows + 2; y++) for (let x = 1; x < 5; x++) box(x + .03, y + .03, .94, .94, ['#7b8078', '#858a82', '#71766e'][R() * 3 | 0]);
      for (let y = .4; y < rows; y += 1.7) for (const x of [-.12, 6.1]) { box(x - .1, y + .3, .22, .5, '#6d736b'); box(x - .2, y - .05, .42, .36, '#ffd98a'); box(x - .26, y - .14, .54, .1, '#565c55'); glow(x, y + .1, 1.1, .9, '#ffb95a66'); }
    },
    /* 大坑：碎楼板，钢筋，还在冒烟 */
    crater: p => {
      const { box, line, poly, dot, glow, rows, R, lx, W } = p; back(p, '#17161a', '#0a0a10', '#3a2a2a'); skyline(p, -.02, '#120f14', '#ff9a4a', 10); glow(3, -.2, 4.5, .8, '#ff7a3a55'); for (let i = 0; i < 8; i++) glow(lx + R() * W, -.8 - R(), .7, 1, '#6a606a44');
      tiles(p, ['#3d3b3e', '#454346', '#363437', '#4a484a'], 0); for (let i = 0; i < 34; i++) { const x = -.6 + R() * 7, y = R() * (rows + 1), k = .16 + R() * .4; poly([[x, y], [x + k, y - k * .4], [x + k * 1.3, y + k * .3], [x + k * .4, y + k * .6]], ['#5f5b5d', '#6d696a', '#4f4b4d'][i % 3]); poly([[x, y], [x + k * .4, y + k * .6], [x + k * .36, y + k * .78], [x - .02, y + .12]], '#2a282b'); } for (let i = 0; i < 14; i++) { const x = R() * 6, y = R() * rows; line([[x, y], [x + .3 * (R() - .5), y - .3 - R() * .3]], '#8a5a3a', .03); }
      for (let i = 0; i < 12; i++) dot(R() * 6, R() * rows, .05, .04, '#ff8a3a'); glow(1.2, 4.6, 1.4, 1, '#ff7a2a44'); glow(5, 1.4, 1.3, 1, '#ff7a2a33');
    },
    /* 摩天轮、庙会、游乐园的空场 */
    fair: p => {
      const { box, line, dot, glow, rows, R, lx, W, g } = p; back(p, '#1c1a2a', '#0a0b1e', '#2c2450'); g.save(); g.translate(4.1, -.85); g.strokeStyle = '#ff7ab8'; g.lineWidth = .045; g.beginPath(); g.arc(0, 0, .82, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line([[0, 0], [Math.cos(a) * .82, Math.sin(a) * .82]], '#7ab8ff', .02); dot(Math.cos(a) * .82, Math.sin(a) * .82, .09, .09, ['#ffd25a', '#6ff0c0', '#ff7a7a'][i % 3]); } g.restore(); line([[4.1, -.85], [3.6, .05]], '#c8c8e0', .05); line([[4.1, -.85], [4.6, .05]], '#c8c8e0', .05); glow(4.1, -.85, 1.6, 1.4, '#ff7ab855');
      for (let i = 0; i < 9; i++) { const x = lx + i * .36; if (x > 2.9) break; box(x, -.75, .35, .22, i & 1 ? '#f2f2f2' : '#e0483e'); } box(lx, -.54, 3.1, .56, '#3a2c44'); glow(1.2, -.3, 1.8, .7, '#ffcf6a77');
      tiles(p, ['#4a4560', '#514b68', '#443f58', '#57516f'], .01, 1, 1); for (let i = 0; i < 40; i++) dot(R() * 6, R() * rows, .05, .035, ['#ffd25a', '#ff7ab8', '#7ab8ff', '#6ff0c0'][i % 4], R() * 3); for (let i = 0; i < 12; i++) { const x = lx + i * .62; dot(x, -1.6 + Math.sin(i) * .08, .05, .06, ['#ffd25a', '#ff7a7a', '#6ff0c0'][i % 3]); glow(x, -1.6, .3, .3, '#ffd25a66'); }
      glow(1.5, 1.4, 2.2, 1.6, '#ffb85a2e'); glow(4.8, 3.8, 2.2, 1.8, '#ff7ab826');
    },
  });
}
