/* ---------- GPT 画的战斗地图 ---------- */
// 图放在 map/，一处一张，走到那里才下。竖的，宽 600 高 780，格子从 (30,162) 开始，一格 90，六格见方
// 名字和一句话写在 MAP_NAMES。哪件事在哪儿打写在 MAP_EV；没写的照场面里的字认（MAP_SPOT）；字里认不出来再看对手是谁（MAP_FOE）；都没有就用那个节点平常的地方（MAP_HOME）
const MAP_NAMES = {
  z39: ['山神祠', '山里的土地神　七海建人和灰原雄接的是二级任务，祠里坐着的却是一级的土地神。'],
  z40: ['山间旧村', '旧村落　木笼还扔在路边，村里的灯一盏都没有亮。'],
  z41: ['城市巷口', '巷口　卷帘门拉到了底，头顶的电线嗡嗡地响。'],
  z42: ['盘星教库房', '盘星教的库房　信徒把咒物一箱一箱抬了进来，谁出的价钱高就卖给谁。'],
  z43: ['旧校舍', '旧校舍　黑板上还留着上一节音乐课的谱子，最里面那间厕所有人在问话。'],
  z44: ['商店街', '商店街　铺子都还亮着灯，外面又落下来一层帐。'],
  z45: ['高专训练场', '训练场　草皮刚补过，两把木刀就扔在脚边。'],
  z46: ['高专校区', '夜里的高专　人都下山去了，廊下的灯还亮着。'],
  z47: ['平安夜新宿', '新宿的街口　霓虹灯一块接一块熄灭，一千只咒灵从天桥上往下涌。'],
  z48: ['京都雪庭', '京都的石阶　京都这边也来了一千只，鸟居底下的雪里全是脚印。'],
  z49: ['新宿楼顶', '黑绳　米格尔拿黑绳缠住了五条悟，两个人从街头打到了楼顶。'],
  z50: ['杉泽高校四楼', '杉泽第三高校　窗户碎了一扇，封手指的符纸掉在走廊中间。'],
  z51: ['少年院', '少年院　咒胎把整栋楼都变成了自己的生得领域，走廊走不到头。'],
  z51b: ['少年院 · 破墙', '少年院　那只特级一拳打穿了墙，洞外头什么都看不见。'],
  z52: ['六本木废楼', '六本木的废楼　橱窗里的假人还站着，楼上有个小孩在喊救命。'],
  z53: ['公寓室内', '半夜的公寓　钢琴盖开着，衣柜里有人轻轻咳嗽了一声。'],
  z54: ['下水道', '下水道　七海建人追着残秽走到铁栅栏前面，真人在里头等他。'],
  z55: ['川崎电影院', '川崎的电影院　散场以后座位上还坐着三个人，头都变了形。'],
  z56: ['里樱高中', '里樱高校　礼堂倒了一地学生，真人从楼梯上走了下来。'],
  z57: ['交流会森林', '姐妹校交流会　花御踩着倒下的大树走过来，草木跟着一圈一圈枯掉。'],
  z58: ['高专棒球场', '棒球赛　第二天改成了打棒球，比分牌上东京领先两分。'],
  z59: ['八十八桥河滩', '八十八桥　太阳快落山了，桥底下的河滩上一个人都没有。'],
  z60: ['桥下结界', '八十八桥底下　半夜从桥下走过去，就走进了咒灵的结界里。'],
  z61: ['影子里的水面', '嵌合暗翳庭　脚底下全是水一样的影子，式神从里面往外爬。'],
  z62: ['山间公路', '坏相和血涂　护栏上沾着血，路边开着血做的玫瑰。'],
  z63: ['廉直女子学院', '廉直女子学院　悬赏挂出去不到一天，诅咒师就找到了天内理子上学的地方。'],
  z64: ['冲绳海滩', '冲绳　白天满沙滩都是人，这会儿只剩下两把阳伞。'],
  z65: ['冲绳水族馆', '冲绳的水族馆　鲸鲨从头顶慢慢游过去，天内理子在玻璃前面站了很久。'],
  z66: ['薨星宫', '薨星宫　大树的根铺满了半个大厅，天元就在最里面。'],
  z67: ['水坝蓄水池', '水坝　与幸吉开着究极机械丸，一个人对上了真人和羂索。'],
  z68: ['涩谷十字路口', '涩谷　10月31日晚上七点，帐把整个涩谷都罩了进去。'],
  z69: ['涩谷站检票口', '涩谷站　检票口挤满了出不去的人，地上全是踩掉的票。'],
  z70: ['涩谷站地下五层', '地下五层　五条悟站在站台中间，四周都是被推下来的普通人。'],
  z71: ['明治神宫前站', '明治神宫前站　冥冥带着虎杖悠仁下到站台，迎面全是改造人。'],
  z72: ['地下洗手间', '虎杖和胀相　两个人从站台一路打进了厕所，水管全断了。'],
  z73: ['领域里的沙滩', '荡蕴平线　走进来就是夏天的沙滩，海里全是它的鱼。'],
  z74: ['涩谷废墟', '宿傩醒了　周围的楼全让他削平了，火一直烧到天亮。'],
  z75: ['涩谷高架下', '漏瑚和宿傩　高架桥底下烧成一片，柏油都化了。'],
  z76: ['红色的佛堂', '伏魔御厨子　牛头骨堆成的佛堂立在正中间，斩击一刻不停。'],
  z77: ['雪原杉林', '雪地　雪里有两串脚印，一串是人的，一串是狗的。'],
  z78: ['冰封街区', '对上里梅　寒气封住了整条街，呼出来的气落地就碎。'],
  z79: ['东京地下道', '截杀虎杖　禅院直哉领了总监部的命令，在地下道里堵住了他们。'],
  z80: ['禅院家忌库', '禅院家的忌库　几百年的咒具都收在这里，墙上的刀少了一把。'],
  z81: ['禅院本家庭院', '禅院家的清算　禅院真希提着释魂刀，从前门一路杀到了后院。'],
  z82: ['地下格斗场', '秤金次的场子　围绳外面挤满了下注的人。'],
  z83: ['池袋剧场', '池袋的剧场　日车宽见穿着西装，坐在舞台正中间的浴缸里。'],
  z84: ['挂着天平的法庭', '诛伏赐死　天平摆在台上，审完了才能动手。'],
  z85: ['体育馆', '体育馆　雷吉·史塔把收据撒了一地，每一张都能变成东西。'],
  z86: ['仙台商区', '仙台结界　四个怪物把城分成了四块，谁也不肯让谁。'],
  z87: ['东京湾货场', '东京第2结界　鹿紫云一坐在最高的集装箱上，脚边已经躺了一圈人。'],
  z88: ['樱岛相扑场', '樱岛结界　禅院真希在土俵里跟人摔了一整夜。'],
  z89: ['浴场', '宿傩的沐浴　里梅用磨碎的咒物泡了一池水，宿傩在里面沉了一夜。'],
  z90: ['新宿决战', '新宿决战　五条悟和宿傩约好了在这里见，街上一个人都没有。'],
};
// 写了两处的，一局里固定用其中一处
const MAP_EV = {};
for (const [k, L] of Object.entries({
  z39: 'ya1 g1 v6', z40: 'yc2 g2 v3', z41: 'b2 yc7 yc12 p10 g6 g8 yx1 f7 fx1 o6 qx2', z42: 'yc11 g11 h9', z43: 'p16 y1 y8 o2', z44: 'yc1 yc8 g3 y2 kx2 q7', z45: 'y3 t3', z46: 'y6 y9 h4 h6 hx3 k3 xa3 xb1 xb4', z47: 'yb1 h1 h5 h7 h8 xa4 xb6 z4 z5', z48: 'h2', z49: 'h3 s1 o4',
  z50: 'f1 fx2', z51: 'f2', z51b: 'f2 fx3', z52: 'ya2 f3 r3 s12', z53: 'yb9 f9 k9 rx3 v9', z54: 'm1 m7', z55: 'm3', z56: 'm2 m4', z57: 'k1 k2 k7 kx1 kx4 v7 q1', z60: 'r1 t8', z62: 'r6 t7', z63: 'p5', z64: 'px2 z1 z8', z66: 'c5', z67: 'r2', z68: 's3', z69: 's5 s11 s15 sn1 sn9 sn26', z70: 's7 s16 sn2 sn10', z71: 's2', z72: 'sn3', z73: 's4 tj1', z74: 's8 s14',
  z77: 'v1 c14', z78: 'x3', z79: 'ya7 s6 sn4 c9 c16', z80: 'c6', z81: 'c6', z83: 'x4 x7', z84: 'q2', z85: 'xx1', z86: 'c3 c3b c3k c3c c3r o1 z7', z87: 'c2', z88: 'c4', z90: 'x1 x2 x6 x10 x11 x12 x13 x14 z2', d4: 'c7', b4: 't2',
})) for (const e of L.split(' ')) (MAP_EV[e] ||= []).push(k);
// 同一件事里对手能挑的，各在各的地方
const MAP_BY = { c1: { higuruma: 'z83', reggie: 'z85', '': 'z86' }, c10: { higuruma: 'z83', '': 'z86' } };
const MAP_FOE = { land: 'z39', jogo: 'z75', hanami: 'z57', dagon: 'z73', mahitoA: 'z54', mahitoB: 'z69', mahitoC: 'z69', miguel: 'z49', uraume: 'z78', kashimo: 'z87', charles: 'z87', hakari: 'z82', kirara: 'z82', higuruma: 'z83', takaba: 'z83', kenjakuT: 'z83', reggie: 'z85', uro: 'z86', ryu: 'z86', kurourushi: 'z86', dhruv: 'z86', naoyaC: 'z88', yorozu: 'z77', makiZ: 'z81', naoya: 'z81', ogi: 'z81', jinichi: 'z81', sukunaT: 'z90', sukunaO: 'z90', sukunaW: 'z90', dabra: 'z64', rika: 'z45' };
const MAP_HOME = { birth: 'z41', y90: 'z41 z52', y00: 'z47 z41', y08: 'z44 z41', plasma: 'z41 z44', geto: 'z41 z57', yuta: 'z46 z43', parade: 'z47', eve17: 'z47', finger: 'z41 z52', mahito: 'z54 z41', event: 'z57 z46', bridge: 'z59 z41', shibuya: 'z68', november: 'z74 z41', culling: 'z86 z79', train: 'z45 z41', shinjuku: 'z90', modulo1: 'z47 z41', modulo2: 'z86 z57', modulo3: 'z90 z86' };
// 照着场面里的字认现代的地方，离开打那一句最近的算数
const MAP_SPOT = [
  [/格斗场|秤金次的场子|赌场/, 'z82'], [/棒球/, 'z58'], [/水族馆/, 'z65'], [/水坝|水库/, 'z67'], [/训练场|操场|草坪/, 'z45'], [/体育馆|避难所|篮球/, 'z85'], [/高速|公路|护栏/, 'z62'], [/厕所|洗手间/, 'z72'], [/陀艮/, 'z73'],
  [/忌库/, 'z80'], [/五条家/, 'b4'], [/练武场|练功房|道场/, 'd3'], [/禅院家|禅院本家|本家/, 'z81'], [/加茂家|总监部|纸门|榻榻米|走廊尽头|宅子|廊下/, 'd4'], [/码头|港口|渡口|货场|集装箱/, 'z87'], [/渔船|船上|船头|甲板/, 'p9'], [/海边|沙滩|冲绳|海滩|海面|海水/, 'z64'], [/隧道|铁轨/, 'i11'],
  [/站台|月台/, 'z70'], [/地铁|检票口|涩谷站|车站/, 'z69'], [/电车|车厢|末班车|公交|新干线/, 'train'], [/下水道|水道|地下河|井底|井盖/, 'z54'], [/教室|学校|小学|高中|校舍|校门/, 'z43'], [/医院|停尸|病房|太平间|殡仪馆|诊所|手术/, 'ward'], [/楼顶|天台|屋顶|水塔/, 'z49'], [/废楼|烂尾|停工|假人/, 'z52'],
  [/仓库|停车场|工地|车库/, 'b6'], [/楼道|楼梯间|电梯|走廊/, 'b7'], [/衣柜|床底|卧室|客厅|你家|家门|窗户|公寓/, 'z53'], [/酒店|旅馆|客栈/, 'p2'], [/便利店|超市|商场|货架|药店/, 'shop'], [/电影院/, 'z55'], [/剧场|舞台|漫才|会馆|拍卖|婚礼/, 'z83'], [/澡堂|温泉|浴缸|泳池|游泳馆/, 'z89'], [/摩天轮|游乐园/, 'fair'], [/商店街|庙会|夜市|祭典|铺子|放学/, 'z44'],
  [/薨星宫|参道/, 'z66'], [/高专/, 'z46'], [/结界里|泳者|小金/, 'z86'], [/大坑|废墟|碎石堆|塌了的楼/, 'z74'], [/鸟居|神社|石阶|寺|庙|和尚|坟/, 'z39'], [/林子|树林|竹林|后山|山路|山上|山里/, 'z57'], [/村子|村里|村口|田里|田埂|水田/, 'z40'], [/雪地|大雪|下着雪/, 'z48'], [/桥/, 'z59'], [/巷子|巷口|街上|大街|路口/, 'z41'],
];
// 早先单独画过的几处，比新的好，照旧用
const MAP_KEEP = new Set('b1 b4 b6 b7 p2 p3 p9 p12 p13 p14'.split(' '));
const mapSpot = L => { for (const t of L) { let best = -1, id = ''; if (t) for (const [re, k] of MAP_SPOT) for (const m of String(t).matchAll(new RegExp(re.source, 'g'))) if (m.index > best) { best = m.index; id = k; } if (id) return id; } return ''; };
// 现代的一仗在哪儿打。给回空的就照原来那几处（五条家、薨星宫这些早先单独画过的）
function mapPlace(c) {
  const st = c?.st, e = st?.ev, at = st?.path?.[st.i], n = typeof NODES === 'undefined' ? null : NODES[at]; if (!st?.fight && !e || !n || n.old || MAP_KEEP.has(e?.id)) return '';
  const pick = L => L[hash([c.log?.length, c.art?.id, c.clan?.n, at, e?.id].join()) % L.length], foe = st.fight?.foes?.[0]?.id || [].concat(e?.foe || [])[0];
  if (e?.id && MAP_BY[e.id]) return MAP_BY[e.id][foe] || MAP_BY[e.id]['']; if (e?.id && MAP_EV[e.id]) return pick(MAP_EV[e.id]);
  const own = n.ev?.find(x => x.id === e?.id)?.place || e?.place; if (own) return '';
  if (typeof nightOn === 'function' && nightOn(c)) { const s = sukUp(c); return { up: s ? 'z74' : 'z68', mj: 'z71', b1: 'z69', b5: 'z70', sq: s ? 'z75' : 'z68', tn: 'i11' }[st.night.at] || 'z69'; }
  const say = typeof e?.d === 'string' ? e.d : '', id = mapSpot([say, e?.n, e?.go]); return id || MAP_FOE[foe] || pick((MAP_HOME[at] || 'z41').split(' '));
}

const MapArt = (() => {
  const SRC = globalThis.MAP_PICS || Object.fromEntries(Object.entries(globalThis.PARTS?.map || {}).map(([k, v]) => [k, `map/${k}.webp?v=${v}`])), IM = {};
  // 图到了没有。没到就去下，到了叫一声 done，断了隔一会儿再试
  function get(id, done) {
    if (!SRC[id] || typeof Image === 'undefined') return null; const e = IM[id] ||= { ok: 0, n: 0, go: new Set() }; if (e.ok) return e.im; if (done) e.go.add(done);
    if (!e.im) { const im = e.im = new Image(); im.onload = () => { e.ok = 1; const L = [...e.go]; e.go.clear(); L.forEach(f => f()); }; im.onerror = () => { e.im = null; if (++e.n < 4) setTimeout(() => get(id), 600 * 3 ** e.n); else e.n = 0; }; im.src = SRC[id]; }
    return e.ok ? e.im : null;
  }
  // 照棋盘的位置铺：上面的景、六格地面、底下那一条分三段。屏幕比图宽的地方，把图翻过来接着铺，越往外越暗
  function draw(im, g, w, h, left, top, side, tall, lead, grid = 1) {
    const u = side / 540, k = im.naturalWidth / 600, X = left - 30 * u, W = 600 * u, room = top - lead, head = room > 162 * u ? Math.min(room, 230 * u) : 162 * u, foot = Math.max(78 * u, Math.min(h - top - tall, 120 * u)), rows = Math.round(tall / side * 6);
    const lay = (x, back) => { g.save(); if (back) { g.translate(2 * x + W, 0); g.scale(-1, 1); } for (const [a, b, y, t] of [[0, 162, top - head, head], [162, 540, top, tall], [702, 78, top + tall, foot]]) g.drawImage(im, 0, a * k, 600 * k, b * k, x, y, W, t + .7); g.restore(); };
    const shade = (x0, y0, x1, y1, x, y, a, b, ...C) => { const q = g.createLinearGradient(x0, y0, x1, y1); C.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(x, y, a, b); };
    g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    for (let i = 1; X - (i - 1) * W > 0; i++) lay(X - i * W, i % 2); for (let i = 1; X + i * W < w; i++) lay(X + i * W, i % 2); lay(X, 0);
    if (X > 0) { shade(0, 0, X + 24 * u, 0, 0, 0, X + 24 * u, h, [0, '#05070cf0'], [.55, '#05070c99'], [1, '#05070c00']); shade(w, 0, X + W - 24 * u, 0, X + W - 24 * u, 0, w - X - W + 24 * u, h, [0, '#05070cf0'], [.55, '#05070c99'], [1, '#05070c00']); }
    const y0 = top - head; if (y0 > 0) shade(0, 0, 0, y0 + 30 * u, 0, 0, w, y0 + 30 * u, [0, '#05070c'], [Math.min(.95, y0 / (y0 + 30 * u)), '#05070cd0'], [1, '#05070c00']); const y1 = top + tall + foot; if (y1 < h) { g.fillStyle = '#05070c'; g.fillRect(0, y1, w, h - y1); } shade(0, top + tall, 0, Math.min(h, y1), 0, top + tall, w, Math.min(h, y1) - top - tall, [0, '#05070c00'], [1, '#05070cd8']);
    if (!grid) return; const s = side / 6, t = tall / rows, lines = (c, n) => { g.beginPath(); for (let i = 0; i < 7; i++) { g.moveTo(left + i * s, top); g.lineTo(left + i * s, top + tall); } for (let j = 0; j <= rows; j++) { g.moveTo(left, top + j * t); g.lineTo(left + side, top + j * t); } g.strokeStyle = c; g.lineWidth = n; g.stroke(); };
    lines('#05070c40', 2.6); lines('#fff4d63d', 1); g.beginPath(); for (let i = 0; i < 7; i++) for (let j = 0; j <= rows; j++) { const x = left + i * s, y = top + j * t; g.moveTo(x - 3.2, y); g.lineTo(x + 3.2, y); g.moveTo(x, y - 3.2); g.lineTo(x, y + 3.2); } g.strokeStyle = '#fff8e2c8'; g.lineWidth = 1.1; g.stroke();
  }
  return { has: id => !!SRC[id], url: id => SRC[id] || '', get, draw };
})();
