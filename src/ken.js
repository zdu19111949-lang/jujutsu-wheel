// 羂索的脑子。别处只问他三件事：这一章他动不动手（kenTurn），平常那几张盘要不要变样（kenDial），他开口说什么（kenSay）
// 他只晓得传到他耳朵里的事（kenHear），玩家的属性、选项、背着人干的事他一概不看，所以骗得了他
// 想一步分四下：给局面打分，把走得了的招一招一招往下推，猜玩家怎么接，最后暗骰。想过什么都记在 log 里，结局页翻开给人看

/* ---------- 他眼里的局面 ---------- */
// a b c 是他要的三样东西凑到几成：没换成身子的天元、让天元听话的法子、把一亿人合到一起的法子
// box 柜子里几具好身子，me 他眼下这一身能打到几级，hand 几个替他动手的人，seen 几个认得那道缝的人，list 签过的约，gj 五条悟挡不挡路，su 宿傩肯不肯来
// 玩家那一半全是他听来的：pow 多能打，unc 这个数准不准，val 身子值多少，near 有没有放不下的人，home 有没有主家，fame 名气，hurt 带没带伤，wish 有没有一件办不成的事，item 手里有没有他要的东西，on 认没认出他，fun 有没有意思
const KEN0 = { y: 994, a: 0, b: 0, c: 0, box: .6, me: 10, hand: 1.5, seen: .3, list: 0, gj: 0, su: 0, live: 1, pow: 5, unc: .6, val: .3, near: 0, home: 0, fame: 0, hurt: 0, wish: 0, item: 0, on: 0, fun: .2, fat: 0, spy: 0, blk: 0 };
const kenSig = x => 1 / (1 + Math.exp(-x)), kenLate = V => clamp((V.y - 1550) / 468, 0, 1) ** 2;
// 你在他眼里的四个分：碍不碍事，身子值不值钱，好不好使唤，有没有意思
const kenThreat = V => V.live ? clamp(kenSig((V.pow - V.me + 1) / 1.5) * (.35 + .65 * V.on) + .25 * V.fame + .12 * V.blk, 0, 1.6) : 0;
const kenTame = (V, H) => clamp((V.home ? .05 : .35) + .3 * H.greed + .15 * H.rash + .2 * V.spy - .5 * V.on, 0, 1);
// 越靠近 2018 年，三样东西越要紧，让人认出来越疼
const kenWorth = V => { const late = kenLate(V); return 28 * (V.a + V.b + V.c) * (1 + 1.4 * late) + 7 * V.box + 1.2 * V.me + 4 * V.hand + 3 * V.list + 6 * V.su - 13 * V.seen * (1 + .6 * late) - 20 * V.gj * (.6 + .9 * late)
  + (V.live ? 9 * V.fun * (1 - .5 * late) + 10 * V.val * V.fat + (4 + 6 * V.val) * V.spy - 22 * kenThreat(V) : 0); };

/* ---------- 他手上的招 ---------- */
// ok 走不走得了，p 几成能成，yes no 是成了和没成以后局面怎么变，c 是本钱，at 是冲着玩家来的
const kenUp = (V, k, d, hi = 9) => { V[k] = clamp(V[k] + d, 0, hi); };
const KEN = {
  cut: { n: '半路截杀', at: 1, c: 2, ok: V => V.hand >= .5 && V.unc < .5 && V.pow > 5, p: (V, H) => kenSig((V.me + .5 * V.hand - V.pow + 1.2 * V.hurt + .8 * (1 - H.care) - 1.2) / 1.3), yes: V => { V.live = 0; kenUp(V, 'box', .5 * V.val); }, no: V => { kenUp(V, 'hand', -.8); kenUp(V, 'seen', .3); kenUp(V, 'on', .5, 1); V.hurt = 1; } },
  knife: { n: '拿你当刀', at: 1, c: 1, ok: (V, H) => V.pow > 5 && kenTame(V, H) > .25, p: (V, H) => .3 + .5 * kenTame(V, H) - .35 * H.care - .3 * V.on, yes: V => { V.seen *= .6; kenUp(V, kenLow(V), .16, 1); kenUp(V, 'fame', .1, 1); }, no: V => { kenUp(V, 'on', .2, 1); kenUp(V, 'hand', -.2); } },
  swap: { n: '换掉你身边的人', at: 1, c: 2, ok: V => V.near > .2 && V.box >= .4 && !V.spy, p: (V, H) => .35 + .45 * H.prot * V.near - .3 * H.care - .15 * V.on, yes: V => { V.spy = 1; V.unc = 0; V.on *= .6; kenUp(V, kenLow(V), .04 + .16 * V.item, 1); V.item = 0; }, no: V => { kenUp(V, 'box', -.6); kenUp(V, 'seen', .2); kenUp(V, 'on', .6, 1); } },
  wait: { n: '养着你，等你死了收尸', at: 1, c: .5, ok: V => V.val > .4 && !V.fat, p: (V, H) => .8 - .25 * H.care - .35 * V.on, yes: V => { V.fat = 1; }, no: V => { kenUp(V, 'box', -.6); V.on = 1; } },
  frame: { n: '借别人的手除掉你', at: 1, c: 1.5, ok: V => V.fame > .3 && V.hand >= .5, p: V => .45 + .25 * V.fame - .2 * V.home, yes: V => { V.near *= .2; V.home = 0; V.fame = 0; V.on *= .5; kenUp(V, 'pow', -1, 20); }, no: V => { kenUp(V, 'hand', -1); kenUp(V, 'seen', .2); } },
  sign: { n: '递上那张纸', at: 1, c: .5, ok: V => V.y < 1950 && !V.list, p: (V, H) => .45 + .3 * V.wish - .2 * H.care - .1 * V.on, yes: V => { V.live = 0; kenUp(V, 'list', .6 + V.val); }, no: V => { kenUp(V, 'fun', .05, 1); } },
  bait: { n: '放个假的自己给你查', at: 1, c: 1, ok: (V, H) => V.on > .3 && H.cur > .4 && V.hand >= .5, p: (V, H) => .3 + .5 * H.cur - .35 * H.care, yes: V => { V.hurt = 1; V.on *= .5; kenUp(V, 'pow', -.8, 20); }, no: V => { kenUp(V, 'seen', .15); } },
  probe: { n: '找个东西试试你', at: 1, c: .5, ok: V => V.unc > .25, p: () => .8, yes: V => { V.unc = 0; }, no: V => { kenUp(V, 'on', .2, 1); } },
  hide: { n: '躲着你', c: 0, ok: V => V.on > .4 || kenThreat(V) > .6, p: () => .85, yes: V => { kenUp(V, 'seen', -.25); kenUp(V, 'on', -.2, 1); kenUp(V, kenLow(V), -.01, 1); }, no: V => { kenUp(V, 'seen', .3); } },
  hush: { n: '让认得他的人闭嘴', c: 1, ok: V => V.seen > .5 && V.hand >= .5, p: () => .75, yes: V => { kenUp(V, 'seen', -.7); }, no: V => { kenUp(V, 'seen', .25); } },
  body: { n: '换一具身子', c: 1, ok: V => V.box >= .8 && (V.seen > 1 || V.me < 9), p: () => 1, yes: V => { kenUp(V, 'box', -1); V.me = Math.max(V.me, 11); V.seen *= .4; } },
  work: { n: '不管你，忙他自己的事', c: 0, dull: 1, ok: () => true, p: () => 1, yes: () => {} },
};
// 三样东西里差得最多的那一样
const kenLow = V => V.a <= V.b && V.a <= V.c ? 'a' : V.b <= V.c ? 'b' : 'c';
const KEN_ID = Object.keys(KEN), KEN_YEAR = [737, 752, 990, 994, 1000, 1506, 1571, 1582, 1605, 1612, 1625, 1870, 1890, 1989, 1991, 2000, 2006, 2007, 2008, 2017, 2018];

/* ---------- 他猜你怎么接 ---------- */
// 追上去、加小心、反过来坑他、信了、没当回事。各有几成，看他记下来的脾气
const KEN_ACT = [
  { k: '追上去', q: (V, H) => .15 + .4 * H.rash + .35 * H.cur, f: V => { kenUp(V, 'on', .2, 1); kenUp(V, 'seen', .12); } },
  { k: '多留了个心眼', q: (V, H) => .1 + .8 * H.care, f: V => { kenUp(V, 'on', .1, 1); } },
  { k: '反过来坑他', q: (V, H) => .02 + .9 * (1 - H.hon) * V.on, f: V => { kenUp(V, 'box', -.6); kenUp(V, 'seen', .35); } },
  { k: '当真了', q: (V, H) => .1 + .4 * H.greed + .3 * (1 - H.care), f: V => { kenUp(V, 'on', -.1, 1); kenUp(V, 'val', .03, 1); } },
  { k: '没当回事', q: () => .25, f: () => {} },
];
// 日子往后走一格，你也不会站着不动
function kenPass(V, busy) { kenUp(V, kenLow(V), (.05 + .01 * V.hand) * (busy ? .85 : 1), 1); const y = KEN_YEAR.find(y => y > V.y); if (y) V.y = y; if (!V.live) return; kenUp(V, 'pow', .3, 20); kenUp(V, 'val', .03, 1); V.hurt *= .3; if (V.fat) kenUp(V, 'pow', .2, 20); }

/* ---------- 往前推 ---------- */
// 第一层每一招都推到底，往下只推看着最好的几招、最像你会干的几种，几千种变化里挑
function kenSeek(V, H, deep, top, N) {
  let best = null; const L = []; for (const id of KEN_ID) { const M = KEN[id]; if (M.at && !V.live || !M.ok(V, H)) continue; L.push({ id, M }); }
  if (!top) { for (const o of L) o.v = kenFlash(V, H, o.M); L.sort((a, b) => b.v - a.v); L.length = Math.min(L.length, 4); }
  for (const o of L) {
    const p = kenOdds(V, H, o.M); let v = -o.M.c - (o.M.dull && V.live ? 1.6 * clamp((V.pow - 6) / 4 + V.val * .5, 0, 1.2) : 0), say = '';
    for (const [ok, q] of [[1, p], [0, 1 - p]]) {
      if (q < .02) continue; const X = { ...V }; (ok ? o.M.yes : o.M.no || (() => {}))(X); let r = 0, tail = '';
      const A = o.M.at && X.live ? KEN_ACT.map(a => ({ a, q: a.q(X, H) })) : [{ a: KEN_ACT[4], q: 1 }]; A.sort((x, y) => y.q - x.q); if (!top) A.length = Math.min(A.length, 2); const all = sum(A.map(x => x.q));
      for (const [i, x] of A.entries()) { const Y = { ...X }; x.a.f(Y); kenPass(Y, o.M.at); N.n++; const z = deep > 1 ? kenSeek(Y, H, deep - 1, 0, N) : null, w = (z ? z.v * .96 : kenWorth(Y)); r += w * x.q / all; if (!i) tail = [o.M.at && X.live ? '他猜你会' + x.a.k : '', z && z.id !== 'work' ? '接着打算' + KEN[z.id].n : ''].filter(Boolean).join('，'); }
      v += q * r; if (ok) say = tail;
    }
    o.v = v; o.p = p; o.say = say; if (!best || v > best.v) best = o;
  }
  return top ? L.sort((a, b) => b.v - a.v) : best;
}
const kenOdds = (V, H, M) => clamp(M.p(V, H) * (M.at ? 1 - .35 * V.unc : 1), .03, 1);
const kenFlash = (V, H, M) => { const p = kenOdds(V, H, M), X = { ...V }, Z = { ...V }; M.yes(X); M.no?.(Z); return p * kenWorth(X) + (1 - p) * kenWorth(Z) - M.c; };

/* ---------- 他记着你什么 ---------- */
// 六样脾气，每样记做过几回、没做几回。跨局的底子只在困难里带过来，占三成分量
const KEN_WAY = { cur: '好奇', prot: '护短', greed: '贪', rash: '莽', care: '小心', hon: '说实话' };
const kenNew = (old, hard) => ({ r: 0, f: .2, h: { ...KEN0 }, p: Object.fromEntries(Object.keys(KEN_WAY).map(k => { const [a, b] = hard && old?.p?.[k] || [0, 0], n = a + b, s = n ? Math.min(3, n) / n : 0; return [k, [1 + a * s, 1 + b * s]]; })), rd: hard && old?.rd ? { ...old.rd } : {}, t: {}, wd: [], log: [], caught: 0, hard: hard ? 1 : 0 });
const kenH = K => Object.fromEntries(Object.entries(K.p).map(([k, [a, b]]) => [k, a / (a + b)]));
function kenHabit(K, tags) { for (const [k, v] of Object.entries(tags)) if (K.p[k]) K.p[k][v > 0 ? 0 : 1] += Math.abs(v); }
// 有事传到他耳朵里。背着人干的不要调。lie 是你故意漏给他的假话，他照样当真
const KEN_MAX = { y: 2030, me: 20, pow: 20, hand: 9, seen: 9, list: 9, blk: 9, box: 9 };
function kenHear(K, o) { for (const [k, v] of Object.entries(o)) if (k in KEN0) K.h[k] = clamp(typeof v === 'string' ? K.h[k] + +v : v, 0, KEN_MAX[k] ?? 1); if (o.pow !== undefined && o.unc === undefined) K.h.unc = Math.min(K.h.unc, .2); }
// 你看见变了样的盘，还照转，还是换了件事做。看得懂的人，他往后拿假苗头骗
function kenRead(K, m, got) { const [a, b] = K.rd[m] || [0, 0]; K.rd[m] = got ? [a + 1, b] : [a, b + 1]; }
const kenSharp = (K, m) => { const [a, b] = K.rd[m] || [0, 0]; return (a + .5) / (a + b + 2); };

/* ---------- 世上真出了什么事，他手里就真有什么 ---------- */
// 三样东西凑到几成，照世界算：天元没换成身子，那副会收咒灵的身子穿在他身上，真人和死灭回游。玩家搅黄了哪一样，哪一样就少
// 五条悟挡不挡路，宿傩吃回去几根手指，也照世界算。半路截杀那一回他以为你死了，你的名气又涨起来，他就晓得自己弄错了，往后更小心
function kenSync(K, W, c) {
  const h = K.h; h.a = W.era ? h.a : ['odd', 'ken'].includes(W.tengen) ? 1 : W.tengen === 'due' ? .4 : 0; h.b = W.era ? h.b : W.tengen === 'ken' || W.body_ken === 'geto' ? 1 : ['left', 'ken'].includes(W.body_geto) ? .5 : .2; h.c = W.era ? h.c : clamp((W.mahito === 'ken' ? .5 : W.mahito === 'live' && W.gang === 'ken' ? .3 : 0) + (W.cull === 'on' ? .5 : 0) + (W.merge ? 1 : 0), 0, 1);
  if (!W.era) { h.gj = W.gojo === 'live' ? .6 : 0; h.su = clamp((W.inside || 0) / 20, 0, 1); } if (W.clan) { h.val = Math.max(h.val, .6); h.home = 1; } if (W.signed) h.list = Math.max(h.list, 1);
  if (!h.live && !W.signed && K.gone !== undefined && W.fame > K.gone) { h.live = 1; h.unc = .6; h.on = Math.max(h.on, .2); K.again = 1; K.r = 1; delete K.gone; K.t.cut = -1; }
}

/* ---------- 一章掷一回 ---------- */
// 出过手的下一章不掷，让人喘口气。办砸了的招这一局不用第二遍。暗骰的种子跟着存档走，读档重来他也不会变
const KEN_DEEP = { 0: 1, 1: 3 };
function kenTurn(K, seed, now = {}) {
  Object.assign(K.h, now); K.plan = null; const V = { ...K.h, fun: K.f }, H = kenH(K); if (!V.live) return null; if (K.r > 0) { K.r--; return null; }
  const N = { n: 0 }, L = kenSeek(V, H, KEN_DEEP[K.hard], 1, N).filter(o => K.t[o.id] !== -1), R = lmRng(hash('暗骰' + seed)), T = K.hard ? 1.1 : 2.6, W = L.slice(0, 5).map(o => Math.exp((o.v - L[0].v) / T)); let r = R() * sum(W), i = 0; while (i < W.length - 1 && (r -= W[i]) > 0) i++;
  const o = L[i], M = KEN[o.id]; let fake = '';
  // 识破过他一回的老手，看见哪种苗头会躲，他就摆哪种，把人赶到他等着的地方去
  if (K.hard && K.caught && M.at) { const S = Object.keys(KEN_TELL).filter(m => m !== o.id && kenSharp(K, m) > .55).sort((a, b) => kenSharp(K, b) - kenSharp(K, a)); if (S.length && R() < .5) fake = S[0]; }
  K.log.push({ y: V.y, n: N.n, i, id: o.id, fake, me: [kenThreat(V), V.val, kenTame(V, H), V.fun].map(x => Math.min(100, Math.round(x * 100))), top: L.slice(0, 3).map(x => [x.id, Math.round((x.v - L[L.length - 1].v) * 10) / 10, Math.round(x.p * 100), x.say]) });
  if (!M.at) { const X = { ...K.h }; (R() < o.p ? M.yes : M.no || M.yes)(X); X.y = K.h.y; Object.assign(K.h, X); return { id: o.id, off: 1 }; }
  K.r = 1; return K.plan = { id: o.id, fake, ev: Math.floor(R() * 3), step: 0 };
}
// 这一招办成没有。catch 是玩家当场认出了他
function kenOver(K, ok, catched, fame) {
  const P = K.plan; if (!P) return; const y = K.h.y, M = KEN[P.id]; if (P.id === 'cut' && ok) K.gone = fame || 0; (ok ? M.yes : M.no)(K.h); K.h.y = y; K.t[P.id] = ok ? 1 : -1; if (catched) { K.caught = 1; K.h.on = 1; K.r = 1; } if (!ok) K.h.blk++; K.log[K.log.length - 1].ok = ok ? 1 : 0; K.plan = null;
}

/* ---------- 盘怎么变样 ---------- */
// 每张平常盘十二小格。drop 那一格没有了，让出来的给 grow；add 是从来没见过的一格，白的，没转到下一回还在，长大两小格
const KEN_TELL = {
  cut: { road: { drop: 'beast', grow: 'calm' }, hunt: { add: ['dead', '它已经死了', 1] } }, knife: { ask: { drop: 'none', grow: 'news' } }, swap: { see: { drop: 'row', grow: 'meal' } }, wait: { train: { drop: 'flat', grow: 'up' } },
  frame: { see: { drop: 'row', grow: 'away' } }, sign: { sleep: { add: ['paper', '桌上有张纸', 1] } }, bait: { ask: { add: ['seam', '额头有疤的人', 1] } }, probe: { hunt: { add: ['tame', '它往后退了', 1] } },
};
function kenDial(K, id, L) {
  const P = K.plan; if (!P || P.step > 1) return L; const t = KEN_TELL[P.fake || P.id]?.[id]; if (!t) return L; const out = L.map(o => ({ ...o }));
  if (t.drop) { const a = out.find(o => o.id === t.drop), b = out.find(o => o.id === t.grow); if (a && b) { b.k += a.k; b.odd = 1; return out.filter(o => o !== a); } }
  if (t.add) { const big = out.reduce((a, b) => b.k > a.k ? b : a), k = t.add[2] + 2 * (P.seen || 0); big.k -= Math.min(k, big.k - 1); out.push({ id: t.add[0], n: t.add[1], k, white: 1, odd: 1 }); }
  return out;
}

/* ---------- 他开口说话 ---------- */
// 坏掉的 ELIZA：拿你的话倒过来问你，你跟别人说过的话他也记得，接不上就问后来呢
const kenFlip = t => t.replace(/我们|你们|我|你/g, w => ({ 我们: '你们', 你们: '我们', 我: '你', 你: '我' }[w]));
const KEN_SAY = [
  [/^关(你|您)什么事/, ['不关我的事。我就是想知道后来。']], [/不(认识|知道|记得|晓得)(.*)/, ['你不$1$2。那你怕什么？', '不$1也好。不$1的人，后来都怎么样了？']], [/没有(.+)/, ['没有$1。是从来没有，还是后来没有了？']],
  [/(不|别)(想|要|肯|愿意)(.*)/, ['$1$2$3。上一个人也是这么说的。']], [/(想|(?<![重需主必还只快])要)(.+)/, ['$1$2。想了多久了？', '$1$2。成了以后呢？']], [/怕(.*)/, ['怕$1。怕的时候你一个人在家吗？']], [/死/, ['死了以后呢？没有人跟他说后来的事，他会着急的。']],
  [/^(他|她)(.+)/, ['$1$2。你亲眼看见的？', '$1$2。你跟$1说过吗？']], [/^是(.*)/, ['是$1。谁告诉你的？']],
];
const KEN_NIL = ['后来呢？', '后来呢？', '后来呢？', '你接着说，我听着。', '嗯。'];
function kenSay(K, text, seed) {
  const R = lmRng(hash([seed, text].join('坏'))), t = kenFlip(text.replace(/[。！？?!]$/, '')), any = L => L[Math.floor(R() * L.length)];
  // 你跟别人说过的话，他当时不在场
  const old = K.wd.filter(w => w[1] && w[0] !== text && !w[3]); if (old.length && R() < .2 + .1 * K.h.spy) { const w = any(old); w[3] = 1; return `${kenFlip(w[0])}。你是这么跟${w[1]}说的。`; }
  for (const [re, S] of KEN_SAY) { const m = t.match(re) || text.match(re); if (m) return any(S).replace(/\$(\d)/g, (_, i) => kenFlip(kenFlip(m[i] || ''))); }
  return any(KEN_NIL);
}
const kenNote = (K, text, to, y) => { K.wd.push([text, to || '', y || 0]); if (K.wd.length > 24) K.wd.shift(); };
// 他先说出你要选哪个。选项上带着脾气，照他记下来的算，五成以上才敢开口
function kenGuess(K, L) {
  const H = kenH(K), S = L.map(o => Math.exp(3 * sum(Object.entries(o.way || {}).map(([k, v]) => v > 0 ? H[k] - .5 : .5 - H[k])))), all = sum(S), i = S.indexOf(Math.max(...S)), p = S[i] / all; return p > 1.25 / L.length && p > .4 ? { i, p } : null;
}
// 猜中了他笑一下，猜错了他反倒高兴，舍不得杀你
const kenMiss = (K, g, i) => { if (!g) return ''; const hit = g.i === i; K.f = clamp(K.f + (hit ? -.05 : .22), 0, 1); return hit ? 'hit' : 'miss'; };

/* ---------- 结局页翻开给人看 ---------- */
const kenTale = K => K.log.map(l => { const S = { p: l.top.find(x => x[0] === l.id) }, me = `碍事${l.me[0]}，身子${l.me[1]}，好使唤${l.me[2]}，有意思${l.me[3]}`; const y = Math.floor(l.y); return { y, n: l.n, head: `${y}年，他看了${l.n}种变化`, me, top: l.top.map(([id, v, p, say]) => `${KEN[id].n}${KEN[id].at ? `，${p}成能成`.replace(/(\d+)成能成/, (_, x) => `有${x}%能成`) : ''}${say ? `，${say}` : ''}`), pick: `暗骰落在${KEN[l.id].n}${l.fake ? `，面上摆出来的是${KEN[l.fake].n}` : ''}${l.ok === undefined ? '' : l.ok ? '，得手了' : '，没得手'}`, p: S.p }; });
