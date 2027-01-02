// 战斗更新合进新剧情：接活真打，切磋，死灭回游里打一圈，自己的手艺，还有打架在什么地方打。哪个对手什么年代碰得上，看 src/foes.js 的 POOL
// 找人切磋：谁、哪边的人找得到、哪段日子，字写在 src/ln-spar.js
const SPARS = {};
// 死灭回游里碰得上的泳者，字写在 src/ln-cull.js
const SWIM = {};
Object.assign(W0, {
  pts: 0,      // 死灭回游里攒了多少点，满一百添一条规矩
  ringby: '',  // 画圈那条规矩怎么来的：'' 古代添的，pts 拿点数换的
});

/* ---------- 挑对手 ---------- */
// 有自己的大事的那几位不在路上随便冒出来
const NO_ROAM = new Set(['maou', 'shingen', 'shuten', 'gokyo', 'jstar', 'raiko']);
const still = (W, w) => !w || !W.dead[w] && !(w in W0 && !['live', 'school', 'stay', 'student', 'home', 'hide'].includes(W[w])) && !(w === 'yuta' && W[w] === 'home');
// 一类对手里谁合适：离玩家的本事越近越容易碰上，up 往上挑还是往下挑。几级咒灵换成叫得出名字的那一只
function foeBag(c, kind, up = 0) {
  const W = wOf(c), L = []; for (const id of new Set(poolOf(c, kind))) {
    if (NO_ROAM.has(id) || !still(W, FOE[id].who)) continue; const B = (BROOD_OF[id] || []).filter(x => broodWhen(x, dynasty(c)));
    L.push({ id: B.length ? B[Math.floor(tick(c, 'brood', id) * B.length)] : id, w: Math.exp(-(((fpow(FOE[id]) - c.power - up) / 1.7) ** 2)) + .002 }); } return L;
}
// foe 里写 '@K' 咒灵、'@D' 诅咒师、'@S' 术师、'@Z' 禅院家的人，后头带 + 挑硬的，带 - 挑软的
function foeTag(c, tag, i) { if (tag[0] !== '@') return tag; const up = { '+': 1.3, '-': -1.9 }[tag[2]] ?? -.4, L = [foeBag(c, tag[1], up), foeBag(c, 'K', up)].find(q => q.length) || []; let x = tick(c, 'foe', i, tag) * sum(L.map(o => o.w)); return (L.find(o => (x -= o.w) < 0) || L[0] || { id: 'g2' }).id; }
// 一群一群来的那几种，带一两个跟班
const foeMob = (c, id) => { const m = MOB[FOE[id].like || id], n = m ? [0, 0, 1, 2][Math.floor(tick(c, 'mob') * 4)] : 0; return (m || []).slice(0, n).map((x, i) => { const B = (BROOD_OF[x] || []).filter(q => broodWhen(q, dynasty(c))); return B.length ? B[Math.floor(tick(c, 'mob', i) * B.length)] : x; }); };
// 挑几样摆上盘：按分量抽，不重样
const dealSome = (c, L, n, key) => { const P = L.map((o, i) => [-Math.log(.001 + tick(c, key, o.id, i)) / o.w, o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]), all = sum(P.map(o => o.w)); return slots(P.map(o => ({ ...o, k: Math.max(1, Math.round(12 * o.w / all)) }))); };

// 新宿决战不下棋盘的那几场：玩家练得比他还高，或者身边站的人多，他就把收着的那一份也拿出来。有自己棋盘的（qi）看的是棋盘上的目标，不加；一个人打到底的（solo）也不加
const FINAL_GAP = { n: .8, h: 1.8 };
const finalLift = (c, e) => { const B = Math.max(0, ...(e.foe || []).map(k => FOE[k] ? fpow(FOE[k]) + (EDGE[k] || 0) : 0)); return B && !e.solo ? clamp(c.power + FINAL_GAP[c.st.hard ? 'h' : 'n'] + .55 * Math.min(5, (e.ally || []).length) - B, 0, 9) : 0; };

/* ---------- 接活 ---------- */
// 从前写好的一百来张单子，照哪边的人、哪个年代挑一张没有见过的
function rdJob(c) {
  const R = rdOf(c), W = wOf(c), side = W.side === 'curse' ? 'K' : W.side === 'user' ? 'B' : W.side === 'folk' ? 'C' : 'A', own = { A: 'K', B: 'D', C: 'C', K: 'K' }[side], S = R.jobs ||= {};
  const L = (COMMON[(W.era ? 'o' : '') + side] || COMMON[side]).filter(e => !(e[3] === 'Z' && (W.zenin === 'gone' || W.side === 'zenin' || W.era === 'nara' || W.era === 'heian'))), F = L.filter(e => !S[e[0]]), P = F.length ? F : L, e = P[Math.floor(tick(c, 'job') * P.length)];
  S[e[0]] = 1; R.job = { n: e[1], d: e[2], k: e[3] || own, kill: e[4] ?? 1 }; R.prey = '';
}
const preyList = c => { if (!rdOf(c).job) rdJob(c); return dealSome(c, [foeBag(c, rdOf(c).job.k, -.1), foeBag(c, 'K', -.1)].find(L => L.length), 6, 'prey').map(o => ({ ...o, n: FOE[o.id].n, s: FOE[o.id].n.replace(/^.*的(?=.{2,})/, '').slice(0, 7), t: foeGrade(o.id) })); };
const edgeOf = c => { const R = rdOf(c); return R.prey ? fpow(FOE[R.prey]) - c.power : 0; }, tierOf = x => x > .8 ? 2 : x > -1.3 ? 1 : 0;
RD_ANY.hunt = { d: (W, c) => rdOf(c).job?.d || '', quarry: 1, q: (W, c) => `来的是${FOE[rdOf(c).prey]?.n || '它'}，你怎么办？`, pick: [
  { id: 'duel', go: '亲手打', h: (W, c) => `真打一场。${['对面没有你厉害', '对面跟你差不多', '对面比你厉害'][tierOf(edgeOf(c))]}，赢了${['长一点本事', '长本事，拿两份钱', '长一大截，拿三份钱'][tierOf(edgeOf(c))]}`,
    fight: (W, c) => { const R = rdOf(c); R.edge = tierOf(edgeOf(c)); return { foe: [R.prey], gang: R.job.kill === 0 ? [] : foeMob(c, R.prey), any: 1, kill: R.job.kill }; },
    won: { f: (W, c) => { const R = rdOf(c), n = 1 + (R.edge || 0), k = R.job.kill !== 0 && W.side !== 'curse'; if (k) { W.gold = (W.gold || 0) + n; note(c, `你拿到了${['', '一', '两', '三'][n]}份赏钱。`); } if (tick(c, 'drop') < .12 + .1 * (R.edge || 0)) rdLoot(c, { gear: clamp(Math.round(foeGrade(R.prey) / 2.6), 1, 5) }); }, up: (W, c) => { const e = rdOf(c).edge || 0; return [['fight body', 'fight out ctl', '*'][e], e + 1, e > 1 ? 1 : 0]; } },
    lost: { f: (W, c) => { if (tick(c, 'lesson') < .4) rdGain(c, ['body fight', 1]); } } },
  { id: 'wheel', go: '转一盘了事', h: '快，长得少，也捡不着东西', pan: 'hunt' } ] };

/* ---------- 切磋 ---------- */
const sparFoe = (c, id) => { const S = SPARS[id]; return S.foe ? txt(S.foe, c) : FORM[id] ? FORM[id](c.st.path[c.st.i], c) : Object.keys(FOE).find(k => FOE[k].who === id) || (FOE[id] ? id : ''); };
const inWin = (c, o) => !o.win || dayNo(o.win[0]) <= rdOf(c).day && rdOf(c).day <= dayNo(o.win[1]);
const sparList = c => { const W = wOf(c), R = rdOf(c); return Object.keys(SPARS).filter(id => { const S = SPARS[id]; return !R.seen['%' + id] && inEra(W, S) && sideOk(c, S) && inWin(c, S) && (S.if ? S.if(W, c) && !W.dead[id] : still(W, id)) && FOE[sparFoe(c, id)]; }).map(id => ({ id, n: SPARS[id].n || WHO[id]?.n || FOE[sparFoe(c, id)].n, w: .06 + Math.exp(-(((fpow(FOE[sparFoe(c, id)]) - c.power) / 2.6) ** 2)), t: foeGrade(sparFoe(c, id)) })); };
const sparNode = (c, id) => ({ ...SPARS[id], fight: { foe: [sparFoe(c, id)], kill: 0, solo: 1, win: '', lose: '' } });

/* ---------- 死灭回游里打一圈 ---------- */
const swimList = c => { const W = wOf(c), R = rdOf(c); return W.cull !== 'on' || W.era || R.day < dayNo('2018-11-02') || R.day > dayNo('2018-12-20') ? [] : Object.keys(SWIM).filter(id => { const S = SWIM[id], w = FOE[[S.foe].flat()[0]]?.who; return !R.seen['&' + id] && sideOk(c, S) && (!S.if || S.if(W, c)) && !(w && W.dead[w]); }).map(id => { const f = FOE[[SWIM[id].foe].flat()[0]]; return { id, n: SWIM[id].n, w: .12 + (f ? Math.exp(-(((fpow(f) - c.power) / 2.6) ** 2)) : .5), t: f ? foeGrade([SWIM[id].foe].flat()[0]) : 9 }; }); };
const swimPts = (c, n) => { const W = wOf(c); if (!n) return; W.pts = (W.pts || 0) + n; note(c, `他手里的${n}点归你了，你现在有${W.pts}点。`, 'up'); };
function swimNode(c, id) {
  const S = SWIM[id], duel = { fight: { foe: [S.foe].flat(), gang: S.gang || [], ally: S.ally || [], say: S.say, win: S.win, lose: S.lose }, won: { ...S.won, f: (W, c) => { S.won?.f?.(W, c); swimPts(c, S.pts); } }, lost: S.lost };
  return S.pick ? { ...S, pick: S.pick.map(p => p.duel ? { ...duel, ...p } : p) } : { ...S, ...duel };
}

/* ---------- 自己的手艺 ---------- */
// 战斗那一版的手艺全在 planList 里：打咒具、做咒骸、收咒灵、钻研、教徒弟。出任务、串门这些新剧情有自己的，不要
// 调伏式神不藏在手艺里头，自己单占一条，没收齐的时候回回都摆出来
const OWN_NO = new Set('job spar phys ce visit stroll track ghost kid molt prep rumor mendscar arc'.split(' '));
const ownSide = c => { const s = wOf(c).side; c.st.side = s === 'user' || s === 'curse' ? 'B' : s === 'folk' ? 'C' : 'A'; };
const ownList = c => { ownSide(c); return planList(c).filter(o => o && !OWN_NO.has(o.id) && (o.via === 'job' ? o.id === 'jhunt' : !OWN_NO.has(o.via))); }, tameOf = c => { ownSide(c); return planList(c).find(o => o && o.id === 'tame'); };
// 手艺忙完，回到日历上
function ownDone(c) { const st = c.st; st.gain = null; st.fight = null; st.ev = null; st.batch = 0; st.back = ''; if (st.ph === 'over') return; if (c.gut) c.gut--; rdOf(c).ph = 'next'; st.ph = 'road'; }
function ownGo(c, o) { rdOf(c).ph = 'next'; c.st.back = ''; goPlan(c, o.id === 'tame' ? { ...o, ev: { ...o.ev, kill: 1, big: 0 } } : o); }

/* ---------- 在什么地方打 ---------- */
// 照着场面里的字认地方，离开打那一句最近的算数。前一个是古代用的，后一个是现代用的，'' 就是那边没有这种地方
const SPOTS = [
  [/大佛/, 'n12', ''], [/罗生门/, 'e1', ''], [/飞驒|谷底|山谷/, 'e9', 'woods'], [/宴席|宫里|满殿|殿门/, 'e16', ''], [/关原|古战场|栅栏|铁炮/, 'd6', ''], [/安土|天守阁|城楼/, 'mw1', ''], [/比武|场子/, 'd1', 'school'], [/禅院家的?(马棚|练功|院子|道场)|道场|练功房/, 'd3', 'd3'],
  [/五条家/, 'b4', 'b4'], [/禅院家|本家|加茂家|纸门|总监部|榻榻米|走廊尽头/, 'd4', 'shoji'], [/仙台城|城墙|城门/, 'd8', ''], [/矿/, 'd9', ''], [/码头|港口|渡口/, 'd11', 'b6'], [/渔船|船上|船头|海上|甲板|摇船/, 'd13', 'p9'], [/海边|沙滩|冲绳|海滩|海面/, 'd13', 'p9'], [/隧道|铁路|铁轨/, 'i11', 'i11'],
  [/站台|月台|地铁|检票口|涩谷站|车站/, 'i11', 'platform'], [/电车|车厢|末班车|公交|新干线/, 'i11', 'train'], [/下水道|水道|地下河|井底/, 'd9', 'sewer'], [/教室|学校|小学|高中|操场|体育馆|校舍/, 'd10', 'school'], [/医院|停尸|病房|太平间|殡仪馆|诊所|手术/, 'n1', 'ward'], [/楼顶|天台|屋顶上|水塔/, 'mw1', 'roof'],
  [/仓库|卷帘门|停车场|工地|车库/, 'd11', 'b6'], [/楼道|公寓|楼梯间|电梯|走廊/, 'd4', 'b7'], [/酒店|旅馆|客栈/, 'i7', 'p2'], [/便利店|超市|商场|货架|药店/, 'n5', 'shop'], [/电影院|剧场|舞台|漫才|会馆|拍卖|婚礼/, 'n5', 'stage'], [/澡堂|温泉|浴缸|泳池|游泳馆/, 'd10', 'bath'], [/摩天轮|庙会|游乐园|夜市|烟花|祭典/, 'n5', 'fair'],
  [/薨星宫|参道/, 'n11', 'p12'], [/高专/, '', 'p3'], [/黑墙|结界里|泳者|小金/, '', 'wall'], [/大坑|废墟|碎石堆|塌了的楼/, 'd9', 'crater'], [/鸟居|神社|石阶|寺|庙|和尚|坟/, 'i1', 'shrine'], [/林子|树林|竹林|后山|山路|山上|山里/, 'e8', 'woods'], [/村子|村里|村口|田里|田埂|水田|稻/, 'd17', 'village'],
  [/雪/, 'e19', 'snow'], [/东市|集市|市集|街上|大街|巷子/, 'n5', ''], [/荒地|荒野|大雨|草地/, 'd14', ''], [/桥/, 'd5', ''], [/宅子|院子|廊下|屋里/, 'e4', 'shoji'],
];
const SPOT_OLD = { nara: ['n5', 'n2', 'n11', 'n3'], heian: ['e7', 'e4', 'e2', 'e19'], sengoku: ['d6', 'd17', 'mw1'], edo: ['d5', 'd17', 'd18'], meiji: ['i5', 'i3', 'i8'] };
function groundOf(c) {
  const st = c.st, R = st?.rd; if (!R) return ''; if (st.ev?.at) return st.ev.at; const old = R.w.era ? 1 : 2, P = (st.ch[st.ch.length - 1]?.p || []).map(x => x.t).filter(t => !/^第.{1,3}轮，/.test(t)).slice(-6);
  if (old === 2) { const id = mapSpot([...P].reverse().concat(R.t || '')); if (id) return id; }
  for (const t of [...P.reverse(), R.t || '']) { let best = -1, id = ''; for (const x of SPOTS) { if (!x[old]) continue; const G = [...t.matchAll(new RegExp(x[0].source, 'g'))], i = G.length ? G[G.length - 1].index : -1; if (i > best) { best = i; id = x[old]; } } if (id) return id; }
  if (R.w.era) { const L = SPOT_OLD[R.w.era]; return L[hash([st.i, R.day].join()) % L.length]; }
  return R.day >= dayNo('2018-12-20') ? 'z90' : R.w.cull === 'on' ? 'z86' : '';
}
RD_ANY.hunt0 = { pan: 'hunt' };
