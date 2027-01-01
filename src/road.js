// 新剧情怎么一天一天往下走：推线的人各打各的主意（mind.js），排出来的日子到了就出事，中间空着的日子归玩家。写法见 docs/road.md
// 往里加东西只往单子里放：WISH 谁要什么，PLOT 他们能干的事，WORDS 写给这些事的字，EV 小事和余波，LNS 一条线叫什么
// ACT 是一件大事里的下一段：大盘的那个结果写着 acts: ['sb2', …]，玩家在场就一段接一段往下演，每段自己一页。f0 在开场前算别处出了什么事，别的跟 EV 一样写
const LNS = {}, EV = {}, ACT = {}, RD_ANY = { sleep: { pan: 'sleep' } }, RD_USUAL = {}, rdOf = c => c.st?.rd, wOf = c => c.st.rd.w;
const XM_DAY = '2018-12-24', txt = (t, c) => typeof t === 'function' ? txt(t(wOf(c), c), c) : Array.isArray(t) ? t.map(x => txt(x, c)) : t, rdSay = (c, t, k) => [txt(t, c)].flat().filter(Boolean).forEach(x => note(c, x, k));
const tick = (c, ...k) => hash([c.st.seed, rdOf(c).n, ...k].join('|')) % 1000 / 1000;
// 哪一段日子借旧章节的天色、人物年纪和场景。空着的日子里干一件事过去几天：忙的时候几天，闲的时候一两个月，没有事的年头一过就是几年
const ROAD_NODE = [['0700-01-01', 'nara1'], ['0750-01-01', 'nara2'], ['0980-01-01', 'heian1'], ['0996-01-01', 'heian2'], ['0999-06-01', 'heian3'], ['1500-01-01', 'edo1'], ['1611-01-01', 'edo2'], ['1621-01-01', 'edo3'], ['1860-01-01', 'meiji1'], ['1884-01-01', 'meiji2'], ['1980-01-01', 'plasma'], ['2007-07-01', 'geto'], ['2016-10-01', 'yuta'], ['2017-12-01', 'parade'], ['2018-05-01', 'finger'], ['2018-08-25', 'mahito'], ['2018-10-12', 'shibuya'], ['2018-11-01', 'culling'], ['2018-12-20', 'shinjuku']];
const PACE = [['2000-01-01', 5], ['2006-06-17', 130], ['2007-07-20', 10], ['2007-10-01', 1100], ['2016-11-01', 60], ['2017-12-01', 7], ['2017-12-25', 45], ['2018-04-10', 18], ['2018-08-25', 7], ['2018-10-01', 6], ['2018-11-01', 4], ['2018-11-20', 6]];
// 古代那辈子有自己的头尾和快慢
const endDay = c => dayNo(wOf(c).era ? OLD[wOf(c).era].to : XM_DAY), dayPace = c => wOf(c).era ? OLD[wOf(c).era].pace : since(PACE, rdOf(c).day);
const since = (T, day) => { let v = T[0][1]; for (const [a, x] of T) if (dayNo(a) <= day) v = x; return v; };
// 眼下在哪一天哪一处。还没选难度的时候哪儿都不在
const NOWHERE = { date: '', n: '', ev: [], cast: { A: [], B: [], C: [] } }; let HERE_C = null;
const rdHere = c => { mindInit(); const R = rdOf(c); if (c.st.i < 0 || !R.day) return NOWHERE; const id = since(ROAD_NODE, R.day), k = [id, R.day, R.t].join('|'); if (HERE_C?.k !== k) HERE_C = { k, v: { ...NODES[id], date: dayCN(R.day, 1), n: R.t || '', ev: [], old: rdOf(c).w.era ? 1 : 0 } }; return HERE_C.v; };
// 六张平常盘，加一张小架盘。次序、大小、颜色从头到尾不变，谁动过手脚才看得出来。m 是玩家自己的本事挪动的格子，边上会写原因
const PANS = {
  train: { t: '练得怎么样', L: [['up', '长进', 5, 8], ['flat', '没长进', 4, 3], ['hurt', '练伤', 2, 2], ['new', '悟出一招', 1, 12]] },
  road: { t: '路上怎么样', L: [['calm', '平安', 5, 6], ['beast', '碰见咒灵', 3, 4], ['man', '碰见人', 3, 8], ['lost', '走岔', 1, 11]] },
  hunt: { t: '打得怎么样', L: [['clean', '干净利落', 4, 9], ['cut', '挂彩', 4, 4], ['flee', '让它跑了', 3, 3], ['more', '还有一只', 1, 12]] },
  ask: { t: '打听到什么', L: [['news', '有用的', 4, 9], ['none', '没用的', 5, 3], ['pay', '要钱', 2, 5], ['spy', '有人在打听你', 1, 12]] },
  see: { t: '他在不在家', L: [['meal', '留你吃饭', 5, 8], ['away', '不在家', 3, 3], ['row', '吵了一架', 2, 5], ['beg', '有事求你', 2, 10]] },
  sleep: { t: '这一夜睡得怎么样', L: [['well', '伤好些', 6, 7], ['wake', '睡不着', 3, 4], ['dream', '做了个梦', 2, 10], ['knock', '有人敲门', 1, 12]] },
  brawl: { t: '打赢没有', L: [['win', '打赢了', 5, 9], ['bleed', '打赢了，带伤', 3, 6], ['gone', '打不动，走了', 3, 3], ['down', '被打倒', 1, 2]] },
};
const PAN_ID = Object.keys(PANS);
// 玩家自己挪动的格子
const PAN_MOD = {
  train: (W, c) => [W.master && ['up', 2, '有师傅带'], c.st.hurt && ['hurt', 2, '带着伤']], road: W => [(W.car || W.horse) && ['calm', 2, W.car ? '有车' : '有马'], W.fame > 5 && ['man', 2, '名气大']],
  hunt: (W, c) => [c.power > 8 && ['clean', 1, '本事比它高'], c.st.hurt && ['cut', 2, '带着伤']], ask: W => [W.friend && ['news', 2, '有熟人'], W.fame > 5 && ['spy', 2, '名气大']], see: () => [], sleep: (W, c) => [c.st.hurt && ['wake', 2, '伤口疼']],
  brawl: (W, c) => [c.power > 8 && ['win', 1, '本事比他高'], c.st.hurt && ['down', 1, '带着伤']],
};
// 把盘摆好：平常盘加上这件事自己的说法，再让玩家的本事、别人正在打的主意各过一遍手。加出来的格子从最大的那几格里拿
function panOf(c, p) {
  const W = wOf(c), R = rdOf(c), base = typeof p.pan === 'string' ? PANS[p.pan] : null, src = base ? base.L.map(([id, n, k, t]) => ({ id, n, k, t, ...(p.on?.[id] || {}) })) : p.L.filter(o => !o.if || o.if(W, c)).map(o => ({ ...o, k: (typeof o.k === 'function' ? o.k(W, c) : o.k ?? 1) + (R.pan ? 0 : o.plus?.(W, c) || 0) })); let L = src.filter(o => o.k > 0);
  const push = (id, n, why, x) => { let o = L.find(q => q.id === id); if (!o) { if (!x) return; o = { id, k: 0, t: 7, ...x }; L.push(o); } const was = o.k; for (; n > 0; n--) { const from = L.filter(q => q !== o && q.k > 1).sort((a, b) => b.k - a.k)[0]; if (!from) return; from.k--; o.k++; } for (; n < 0 && o.k > 0; n++) { const to = L.filter(q => q !== o).sort((a, b) => b.k - a.k)[0]; o.k--; to.k++; } if (why && o.k !== was) o.note = `${why}，${o.n}${o.k > was ? '多' : '少'}${CN[Math.abs(o.k - was)] === '二' ? '两' : CN[Math.abs(o.k - was)]}格`; };
  if (base) for (const m of PAN_MOD[p.pan](W, c)) if (m) push(...m); for (const m of p.mod?.(W, c) || []) if (m) push(...m);
  // 谁打定了主意还没动手，平常盘上就有他的痕迹。一张盘上最多两个人的
  if (base) { let n = 0; for (const x of Object.values(R.plan || {}).sort((a, b) => a.on - b.on)) { const f = n < 2 && x.on - R.day < 200 && PLOT[x.id]?.mark?.[p.pan], M = f && f(W, c); if (M?.length) { n++; for (const m of M) if (m) push(m[0], m[1], '', m[2]); } } }
  if (base && W.ken_on && R.ken?.plan) L = kenDial(R.ken, p.pan, L); return { t: txt(p.t, c) || base.t, L: L.filter(o => o.k > 0) };
}
// 大盘每一格多宽：棋盘上有这一格的照棋盘最后的样子，没有的照这一格自己写的，加起来十二格
const rdSize = (c, L) => { const R = rdOf(c), W = wOf(c), K = R.pan && Object.fromEntries(R.pan.map(o => [o.id, o.k])); return slots(L.filter(o => !o.if || o.if(W, c)).map(o => ({ ...o, n: o.n || '照原样', k: (K && (o.as || o.id) in K ? K[o.as || o.id] : typeof o.k === 'function' ? o.k(W, c) : o.k ?? 1) + (o.plus?.(W, c) || 0) }))); };

/* ---------- 树 ---------- */
// 最多的线走得最远。结局页和记录上画成横条
const rdFront = (c, n = 2) => Object.keys(LNS).filter(id => rdOf(c).ln[id] > 0).sort((a, b) => rdOf(c).ln[b] - rdOf(c).ln[a] || (a < b ? -1 : 1)).slice(0, n);
// '@parade' 是他们办的事，'^xm_ken' 是打到一半撞进来的，'~hunt' 是平常事，别的是 EV
const rdRoot = (c, id) => id[0] === '@' ? (p => ({ ...p, d: p.open, ...(p.pick || p.pan || p.fight ? {} : { pan: 'out' }) }))(PLOT[id.slice(1)]) : id[0] === '$' ? ACT[id.slice(1)] : id[0] === '^' ? PLOT[id.slice(1)].hit || {} : id[0] === '~' ? (wOf(c).era && RD_ANY['old_' + id.slice(1)]) || RD_ANY[id.slice(1)] || { pan: id.slice(1) } : id[0] === '%' ? sparNode(c, id.slice(1)) : id[0] === '&' ? swimNode(c, id.slice(1)) : EV[id] || {};
const kids = (c, n) => [...(n.pick || []), ...(typeof n.pan === 'string' && n.pan !== 'out' ? [...PANS[n.pan].L.map(([id]) => ({ id, ...(n.on?.[id] || {}) })), ...Object.entries(n.on || {}).filter(([id]) => !PANS[n.pan].L.some(x => x[0] === id)).map(([id, o]) => ({ id, ...o }))] : n.pan?.L || []), ...['won', 'lost', 'then'].filter(k => n[k]).map(k => ({ ...n[k], id: k }))];
// 顺着存下来的那一串找回眼下这一枝
function rdNode(c) { const A = rdOf(c).at; let n = rdRoot(c, A[0]); for (const id of A.slice(1)) n = (id[0] === '!' ? { ...PLOT[A[0].slice(1)].out.find(o => o.id === id.slice(1)), out: null } : kids(c, n).find(o => o.id === id)) || {}; return n; }
// 新的一页：哪一天，什么事。牌面只在大事和一晃好多天的时候才翻
function rdPage(c, t) { const st = c.st, R = rdOf(c), id = since(ROAD_NODE, R.day); st.path.push(id); st.i++; R.t = t || ''; HERE_C = null; st.ch.push({ id, date: dayCN(R.day, 1), n: R.t, p: [] }); Object.assign(R, { stage: 0, pan: null, win: 0, extra: 0 }); st.fight = null; st.ev = null; }
function roadStart(c) {
  mindInit(); const st = c.st; st.path = []; st.i = -1; const w = newWorld(st.seed), b = c.branch?.id, k = c.kind?.id, clan = { zenin: 1, gojo: 1, kamo: 1 }[c.clan?.id] ? c.clan.id : '';
  w.side = k === 'curse' ? 'curse' : k === 'human' ? { window: 'school', broker: 'user', vessel: 'free' }[b] || 'folk' : k === 'corpse' ? 'school' : b === 'curser' ? 'user' : ['student', 'teacher', 'support', 'elder'].includes(b) ? 'school' : clan || 'free'; w.clan = clan; if (b === 'cult') w.cult = 1; if (b === 'elder') w.elder = 1;
  w.era = OLD_OF[c.era.id] || '';
  st.rd = { v: 3, w, n: 0, ln: {}, plan: {}, cal: [], day: 0, ph: 'hard', at: [], seen: {}, past: [], q: [], big: '', deal: [] }; st.ph = 'road';
  // 难度在开始界面就挑好了的，直接开场
  if (c.hard !== undefined) roadOpen(c, c.hard);
}
// 难度定了，推到你进场的那一天。进场以前的事照原作走
function roadOpen(c, hard) {
  const st = c.st, R = rdOf(c), W = wOf(c); st.hard = hard ? 1 : 0; R.big = R.t = ''; st.ph = 'turn'; R.ph = 'go';
  if (W.era) { R.day = R.from = dayNo(OLD[W.era].at?.[c.era.id] || OLD[W.era].from); return; }
  const a = dayNo('2006-06-01'), y = WHEN[pathOf(c.era.id)[0]] ?? 2006.5, from = y < 2006.6 ? a : dayNo(y < 2008 ? '2007-07-25' : y < 2017.9 ? '2017-03-20' : y < 2018 ? '2017-12-12' : y < 2018.65 ? '2018-05-28' : y < 2018.75 ? '2018-08-28' : y < 2018.84 ? '2018-10-14' : '2018-11-02');
  if (from > a) R.plan = worldRun(W, a, from); R.day = R.from = from; if (W.clan && W.ken !== 'dead') W.ken_on ||= from + 20;
}
// 人还活着，可是这一局里他不在这边，叫不来当队友
const AFAR = { yuji: ['plain'], yuta: ['home'], gojo: ['gone'], tsumiki: ['yorozu'] };
// 走上某一枝：说场面，记后果，再看接着干什么。big 是大盘刚停下的那一格，它的后果 plotDone 已经记过了
function rdStep(c, n, big) {
  const R = rdOf(c), W = wOf(c); rdSay(c, n.d); if (!big) { if (n.set) { const s = setOf_(W, n.set); if (Object.keys(s).some(k => k in W0 && W[k] !== s[k])) W.far++; worldSet(W, n.set, R.day); } worldLie(W, n.lie); worldKnow(W, n.know); n.f?.(W, c); } if (n.tell) worldTell(W, n.tell); if (n.days) R.extra += n.days; if (n.up) rdWin(c, n.up); rdLoot(c, n); if (n.hurt) c.st.hurt = 1; if (n.heal) c.st.hurt = 0; if (n.wake === 1 && RD_ANY.wake) R.q.push('~wake');
  if (n.end) return rdEnd(c, n.end);
  if (n.hop) { R.hop = n.hop; R.ph = 'hop'; return; }
  if (n.quarry && !R.prey) { R.ph = 'quarry'; return; }
  if (n.out && typeof n.out === 'string') return rdLand(c, n.out);
  if (n.fight) { R.ph = 'fought'; const e1 = txt(n.fight, c), e0 = { ...e1, foe: (e1.foe || []).map((x, i) => foeTag(c, x, i)), ...(e1.gang ? { gang: e1.gang.map((x, i) => foeTag(c, x, 'g' + i)) } : {}) }, e = { ...e0, ally: (e0.ally || []).filter(id => id && !W.dead[id] && !['dead', 'sealed', 'sukuna', 'down', 'none'].includes(W[id]) && !AFAR[id]?.includes(W[id])) }; if (PLOT[R.big]?.last && R.at[0][0] === '@' && !e.solo) {
      const foes = (e.foe || []).concat(e.gang || []).map(k => FOE[k]?.who), L = cameTo(c, [...e.ally, ...foes]).slice(0, 5 - Math.min(3, e.ally.length)); e.ally = e.ally.slice(0, 3);
      if (L.length) { e.sky = e.qi ? L : []; e.mates = e.ally.length + L.length; e.ally = [...e.ally, ...L]; if (!e.qi) for (const id of L) rdSay(c, COMING[id]); }
    }
    // 人见人爱：大事里常有一个熟人跟着来
    if (blessed(c, 'charm') && R.at[0][0] === '@' && !e.solo && !e.qi && e.kill !== 0 && tick(c, 'charm') < .75) { const no = [...e.ally, ...(e.foe || []).concat(e.gang || []).map(k => FOE[k]?.who)], id = sparList(c).map(o => o.id).filter(k => WHO[k] && !no.includes(k)).sort((a, b) => tick(c, 'charm', a) - tick(c, 'charm', b))[0]; if (id) { e.ally.push(id); e.mates = (e.mates || 3) + 1; rdSay(c, `${WHO[id].n}听说了这件事，也跟着你一起来了。`); } }
    // 决战那天对面不会比你弱
    if (PLOT[R.big]?.last && !e.lift && !e.qi) { const x = finalLift(c, e), m = (e.ally || []).length, one = (e.foe || []).length + (e.gang || []).length < 2; if (x > 0) e.lift = x; if (!e.solo && m) { e.tough = 1.05 + .1 * Math.min(5, m); if (one && m > 1) e.more = c.st.hard && m > 3 ? 2 : 1; } if (x > 1.5 && !R.lifted) { R.lifted = 1; rdSay(c, '对面看了你一眼，把一直收着的那一份力气也拿了出来。'); } }
    // 带着旧照片的人：那两个都还在、都没站到对面，就一块儿来。来的人不算进对面要拿出多少力气里
    if (blessed(c, 'b_photo') && PLOT[R.big]?.last && !e.qi && !e.solo && W.gojo === 'live' && ['stay', 'hide'].includes(W.geto)) { const no = [...(e.foe || []), ...(e.gang || [])].map(k => FOE[k]?.who), add = ['gojo', 'geto'].filter(k => !no.includes(k) && !e.ally.includes(k)); if (add.length > 1 || add.length && e.ally.some(k => k === 'gojo' || k === 'geto')) { e.ally = [...add, ...e.ally]; e.mates = (e.mates || 3) + add.length; rdSay(c, '五条悟和夏油杰从街那头一块儿走了过来，一个人手里拎着一罐汽水。'); } }
    // 带着徒弟的，人手不够的时候徒弟跟着上
    if (!e.solo && e.kill !== 0 && !e.qi && e.ally.length < 2) { const u = pupilsOf(c).sort((a, b) => c.st.pup[b].g - c.st.pup[a].g)[0]; if (u) e.ally = [...e.ally, u]; }
    // 这几句先换成字再存，存档里放不下函数
    for (const k of ['n', 'say', 'win', 'lose']) if (k in e) e[k] = txt(e[k], c); rdSay(c, e.say); doEvent(c, { id: 'rd_' + R.at.join('_') + R.stage, n: e.n || PLOT[R.big]?.n || '', kill: 1, road: 1, d: '', ...('@$'.includes(R.at[0][0]) ? { big: 1, mates: 3 } : {}), ...e }); if (c.st.fight && R.hp) c.st.fight.hp = Math.max(1, Math.round(c.st.fight.hpM * Math.min(1, R.hp + .25))); return; }
  R.ph = n.pan ? 'pan' : n.pick ? 'ask' : 'next';
}
// 大事出了这个结果：先改世界，再说话
function rdLand(c, id) { const R = rdOf(c), W = wOf(c), p = PLOT[R.big], { o, of } = plotDone(W, p, id, R.day, c); R.oc = o.id; c.st.lit = p.id + '.' + o.id; rdAfter(c, p, o, of); R.at = ['@' + p.id, '!' + o.id]; R.acts = o.acts?.slice(); return rdStep(c, { ...o, out: null }, 1); }
// 大事还没有完，翻到下一段
function actGo(c, id) { const R = rdOf(c), a = ACT[id]; rdPage(c, txt(a.n, c)); a.f0?.(wOf(c), c); R.at = ['$' + id]; rdStep(c, a); }
// 出过事以后：这条线往前一步，余波排到日历上
function rdAfter(c, p, o, of) {
  const R = rdOf(c), W = wOf(c); if (of) R.ln[of] = Math.min(5, (R.ln[of] || 0) + 1); const key = p.id + '.' + o.id; R.past.push(key);
  const L = Object.values(EV).filter(e => e.wake && inEra(W, e) && sideOk(c, e) && !R.seen[e.id] && !R.cal.some(x => x.ev === e.id) && e.wake.split(' ').some(k => k === key || k === p.id)).sort((a, b) => (b.w || 1) * (.5 + tick(c, b.id)) - (a.w || 1) * (.5 + tick(c, a.id))).slice(0, 3);
  for (const e of L) { const [a, b] = e.after || [5, 30]; R.cal.push({ ev: e.id, on: R.day + Math.round(a + (b - a) * tick(c, 'after', e.id)) }); }
}
// 拿到手的东西，打架的时候真的拿得出来。gear 写第几级，要指定哪一种就写 [4, 'blade']。包里装不下就把最差的留在家里，手甲铠甲这些同一种只带最好的一件。天逆鉾在谁手里听世界的，毁了就没有了
function rdLoot(c, n) {
  const W = wOf(c), tool = id => { if (owns(c, id)) return; const s = learn(c, id); note(c, `你得到了${s.n}。${s.d}`, 'up'); };
  if (n.tool) tool(n.tool); if (W.spear === 'me') { W.spear_in = 1; tool('spear'); } else if (W.spear_in) { W.spear_in = 0; c.skills = c.skills.filter(s => s.id !== 'spear'); }
  if (!n.gear) return; const G = rollGear(c, ...[n.gear].flat()), drop = g => { c.gear.splice(c.gear.indexOf(g), 1); note(c, `你把${g.n}留在了家里。`); }; sortGear(c);
  const same = onBody(G) ? c.gear.filter(g => g.k === G.k) : []; if (same.length > 1) drop(same[same.length - 1]); if (c.gear.length > GEAR_MAX) drop(c.gear[c.gear.length - 1]);
}
// 够分量的长进转一张盘定：涨哪一样，多涨一级还是差一口气，还是当场悟出一招。名气不转，当场就记。零碎的一级直接涨
const FAME_UP = (c, loud) => { if (!loud) return; if (blessed(c, 'b_card') && tick(c, 'card', wOf(c).fame, R0(c)) < .5) { note(c, '这件事传了出去，传话的人说不清是谁干的。'); return; } wOf(c).fame += loud; note(c, loud > 1 ? '这件事很多人都在传，你的名气大了不少。' : '这件事传了出去，你的名气大了一点。', 'up'); };
function rdWin(c, up) { const U = typeof up === 'function' ? up(wOf(c), c) : up; if (!U) return; const [stats, n, loud] = U; if (n < 2 && !loud) return rdGain(c, [stats, n]); (rdOf(c).gain ||= []).push([stats, n, loud ? 1 : 0]); FAME_UP(c, loud); }
const ALL6 = ['body', 'out', 'ctl', 'cap', 'eff', 'fight'], winOf = (c, stats) => { const L = (stats === '*' ? ALL6 : stats.split(' ')).filter(k => canUp(c, k)); return L.length ? L : ['body', 'fight'].filter(k => canUp(c, k)); };
// 练到超特往上的那一项越来越难涨，盘上让出地方给最落后的两项，不然一个人会只长一样本事
function winFor(c, stats) {
  const A = winOf(c, stats), v = k => c.stats[k] || 0, hot = k => v(k) < 12 ? 1 : Math.max(.25, .8 - (v(k) - 12) * .2), gap = A.length ? 1 - Math.min(...A.map(hot)) : 0; if (!gap) return A.map(k => [k, 1]);
  const low = ALL6.filter(k => canUp(c, k) && !A.includes(k) && v(k) < Math.max(...A.map(v)) - 2).sort((a, b) => v(a) - v(b)).slice(0, 2); return [...A.map(k => [k, hot(k)]), ...low.map(k => [k, gap * (low.length > 1 ? .7 : 1.2)])];
}
const winPick = (L, x) => { if (!L.length) return ''; x *= sum(L.map(o => o[1])); for (const [k, w] of L) if ((x -= w) < 0) return k; return L[L.length - 1][0]; };
// 有人看见的事盘上没有白忙的那一格；天赋高的开窍那一格宽一格
function gainList(c, [stats, n, loud]) {
  const S = winFor(c, stats), more = 1 + (c.stats.gift > 7 ? 1 : 0) + (blessed(c, 'late') ? 2 : 0), less = loud ? 0 : 2, art = highList(c).length ? 1 : 0, all = 12 - more - less - art, tot = sum(S.map(o => o[1])), t = [5, 7, 8, 9, 10][Math.min(4, n)];
  return slots([...S.map(([k, w]) => ({ id: 's' + k, n: nameOf(k), val: '+' + n, k: Math.max(1, Math.round(all * w / tot)), t })), { id: 'more', n: '开了窍', k: more, t: 13, white: 1 }, ...(art ? [{ id: 'art', n: '悟出一招', k: 1, t: 12, white: 1 }] : []), ...(less ? [{ id: 'less', n: '差一口气', k: less, t: 3 }] : [])]);
}
function gainTake(c, [stats, n], id) {
  const Z = winFor(c, stats), S = Z.map(o => o[0]), one = winPick(Z, tick(c, 'win', R0(c))); if (!one) return; if (id[0] === 's') return apply(c, { [id.slice(1)]: n });
  if (id === 'less') return apply(c, { [one]: Math.max(1, n - 1) }); if (id === 'more') { note(c, '你忽然想通了一件事，浑身上下都轻了。', 'up'); return apply(c, Object.fromEntries(S.slice(0, 3).map(k => [k, k === S[0] ? n + 1 : n > 1 ? n - 1 : 1]))); }
  const q = highList(c)[0]; if (q) { learn(c, q.id); note(c, `你当场悟出了一招，学会了${q.n}。`, 'up'); } apply(c, { [one]: n });
}
// 本事怎么涨：没人知道的事涨一级，有人说出去的涨两到三级，名气跟着涨
function rdGain(c, [stats, n, loud]) { if ((stats === '*' ? ALL6 : stats.split(' ')).some(k => canUp(c, k))) apply(c, { [winPick(winFor(c, stats), tick(c, 'up', R0(c)))]: n }); FAME_UP(c, loud); }
const R0 = c => rdOf(c).at.join() + c.st.ch[c.st.ch.length - 1].p.length;

/* ---------- 你救下来的人 ---------- */
// 原作里活不到 12 月 24 日的人，这一局还活着的，新宿决战打到第三轮、第五轮会赶过来。赶不赶得到转一回盘
const COMING = {
  haibara: '灰原雄从地铁口跑上来，跑得一瘸一拐，手里还拎着一袋饭团。他说对不起我来晚了，站到了你旁边。',
  nanami: '七海建人踩着倒下来的招牌走过来，看了一眼手表，把领带一圈一圈缠到手上，说下班之前把这个收拾完。',
  junpei: '一只半透明的大水母从楼顶上飘下来，吉野顺平抱着它的触手，头发还是盖着半边脸。他喊你的名字，喊得比谁都响。',
  mecha: '天上落下来一台比公交车还高的咒骸，把马路砸出一个大坑。喇叭里与幸吉咳了一声，叫三轮霞往后站。',
  yaga: '一辆货车冲进路口，夜蛾正道把车厢门一拉，十几只咒骸排着队往下跳，最小的那只还戴着手套。',
  toji: '伏黑甚尔从对面楼顶上跳下来，落地一点声音都没有。他把刀往肩膀上一扛，问你，这单谁给钱。',
  geto: '一条白龙从云里钻下来，夏油杰从龙背上跨到地上，拍了拍袖子上的雪，跟你说，这么大的场面，怎么不叫我。',
  naobito: '禅院直毗人一眨眼从街那头到了你跟前，手里的酒葫芦一滴都没有洒。他打了个嗝，说年纪大了，跑慢了。',
  mai: '身后响了一枪，禅院真依趴在天桥上换子弹，冲你喊，看什么看，打你的。',
  yuki: '九十九由基骑着摩托从台阶上飞下来，车还没有停稳人就下来了，她把头盔往后一扔，问对面喜欢什么样的女人。',
};
const cameTo = (c, no) => { const W = wOf(c); return Object.keys(COMING).filter(id => !no.includes(id) && !W.dead[id] && (id === 'geto' ? ['stay', 'hide'] : id === 'toji' ? ['live', 'home'] : ['live']).includes(W[id])).sort((a, b) => tick(c, 'come', b) - tick(c, 'come', a)); };

/* ---------- 日历 ---------- */
// 接下来是哪一天的哪件事。玩家够不着的就在别处发生，传得到他耳朵里的说一句，接着往下找
function rdGo(c) {
  const R = rdOf(c), W = wOf(c), st = c.st, END = endDay(c);
  for (let guard = 0; guard < 120; guard++) {
    if (R.q.length) { R.at = [R.q.shift()]; R.big = ''; if (R.at[0] === '~rule') rdPage(c, DAILY_N.rule); return rdStep(c, rdRoot(c, R.at[0])); }
    const was = R.plan.ken?.path?.join(); R.plan = mindAll(W, R.day, R.plan); R.n++;
    // 羂索的主意让人搅乱了，过一个月他就晓得是谁
    if (!W.era && was && W.far && !W.ken_on && !(R.plan.ken?.path || []).every(x => was.includes(x))) W.ken_on = R.day + 30;
    // 古代名气大了，或者本事大得藏不住，他就听说有你这么一个人了
    if (W.era && W.era !== 'nara' && !W.ken_on && W.ken !== 'dead' && (W.fame > 2 || c.power > 6.5 || W.clan)) W.ken_on = R.day + Math.round(OLD[W.era].pace * .5);
    if (W.ken_on && W.ken !== 'dead' && R.day >= W.ken_on && R.day - (R.kenDay ?? -1e9) > (W.era ? OLD[W.era].pace * .8 : 30)) { R.kenDay = R.day; R.ken ||= kenNew(null, st.hard); kenSync(R.ken, W, c); kenHear(R.ken, { y: yearAt(R.day), ...(W.fame > 1 ? { pow: c.power } : {}), ...(W.era ? { near: W.friend ? .6 : .28, wish: .5, val: clamp(c.power / 12, .2, 1) } : {}), fame: clamp(W.fame / 10, 0, 1), hurt: st.hurt ? 1 : 0 }); kenTurn(R.ken, st.seed + R.n); }
    const pl = mindNext(R.plan, END), ev = R.cal.filter(x => x.on < END).sort((a, b) => a.on - b.on)[0], nx = ev && (!pl || ev.on <= pl.on) ? ev : pl, T = nx ? nx.on : END, pace = dayPace(c);
    if (T - R.day >= pace && !(R.skip && R.skip > R.day)) { rdOffer(c, T - R.day); if (R.ph !== 'go') return; }
    if (T > R.day) R.day = T; if (!nx) return W.era ? oldEnd(c) : rdFinal(c);
    if (nx.ev) { R.cal = R.cal.filter(x => x !== nx); const e = EV[nx.ev]; if (e.if && !e.if(W, c) || !sideOk(c, e) || !inEra(W, e)) continue; return rdBegin(c, e); }
    const p = PLOT[nx.id]; if (!meets(W, p.need)) { plotMiss(W, p, R.day, c); if (p.miss?.far) rdNews(c, p.miss.far); continue; }
    const near = p.near ? p.near(W, c) : p.open ? 1 : 0; R.big = p.id; R.oc = '';
    if (near === 1 && p.door) { rdPage(c, ''); rdSay(c, p.door.d); R.ph = 'door'; return; }
    if (near) { R.due = 1; R.t = p.n; st.ph = 'turn'; rdMark(c); return; }
    rdAway(c, p);
  }
}
const rdNews = (c, t) => { if (c.st.ch.length) for (const x of [txt(t, c)].flat().filter(Boolean)) note(c, `${dayCN(rdOf(c).day)}，${x}`); };
function rdAway(c, p) { const R = rdOf(c), W = wOf(c); p.start?.(W, c); const { o, of } = plotDone(W, p, outOf(p, W, null).id, R.day, null), more = p.away?.(W, c, o); if (o.far) rdNews(c, o.far); if (more) rdNews(c, more); rdAfter(c, p, o, of); }
const sideOk = (c, e) => !e.side || e.side.split(' ').includes(wOf(c).side);
// 不够十二格就挨个添，谁都不独占
const even12 = L => { for (let i = 0, n = sum(L.map(o => o.k)); n < 12; i++, n++) L[i % L.length].k++; return L; };
// 空着的日子里有几件能干的就摆几件。找上门的不摆，直接来
const evFits = (c, e) => { const R = rdOf(c), W = wOf(c); return !R.seen[e.id] && !e.wake && inEra(W, e) && (!e.win || dayNo(e.win[0]) <= R.day && R.day <= dayNo(e.win[1])) && sideOk(c, e) && (!e.if || e.if(W, c)); };
const DAILY_N = { hunt: '祓咒灵', train: '练功', ask: '打听', road: '出门', see: '看人', sleep: '养伤', shop: '买咒具', spar: '切磋', cull: '进结界', own: '自己的手艺', tame: '调伏式神', rule: '一百点' };
const DAILY6 = [['~hunt', '接一单祓除咒灵的活'], ['~train', '找个地方练功'], ['~ask', '找人打听'], ['~road', '出门走一趟'], ['~see', '去看一个熟人']];
// 普通人不去祓咒灵，咒灵去抢地盘
const DAILY_AS = { folk: { '~hunt': 0, '~train': '去练练身体' }, curse: { '~hunt': '去抢别的咒灵的地盘', '~train': '找个没人的地方长长本事', '~see': '去找一只认得的咒灵' } }, dailyGo = (c, id) => id === '~sleep' ? '躺下来养伤' : id === '~shop' ? '拿攒下的赏钱去买件咒具' : id === '~spar' ? sparList(c).length ? '找个能打的人切磋' : '' : id === '~cull' ? swimList(c).length ? '进结界里打一圈' : '' : id === '~tame' ? nextShiki(c) ? '调伏' + nextShiki(c).n : '' : id === '~own' ? ownList(c).length ? '关起门来忙自己的手艺' : '' : DAILY_AS[wOf(c).side]?.[id] ?? DAILY6.find(x => x[0] === id)[1];
function rdOffer(c, gap) {
  const R = rdOf(c), W = wOf(c), st = c.st, all = Object.values(EV).filter(e => evFits(c, e)), v = e => (e.w || 1) * (.4 + tick(c, e.id)), call = all.filter(e => e.call).sort((a, b) => v(b) - v(a))[0];
  // 刚从古代过来的头一个月，上辈子动过的人和东西先找上门，最多三件
  const back = W.old && R.day - R.from < 40 && (R.backs || 0) < 3 && all.filter(e => e.call && /\.(old|skin|tricks)\b|Old\(W\)/.test(String(e.if))).sort((a, b) => v(b) - v(a))[0];
  if (back) { R.day += clamp(R.backs ? 2 + Math.floor(tick(c, 'back') * 3) : 1, 0, Math.max(0, gap - 1)); R.backs = (R.backs || 0) + 1; return rdBegin(c, back); }
  if (call && (W.era && call.of === 'ken' || R.called !== R.n - 1 && tick(c, 'call') < .5)) { R.called = R.n; return rdBegin(c, call); }
  const L = [], lines = new Set, top = 1 + Math.floor(tick(c, 'many') * 3); for (const e of all.filter(e => !e.call).sort((a, b) => v(b) - v(a))) { if (L.length >= top) break; if (e.of && lines.has(e.of)) continue; if (e.of) lines.add(e.of); L.push(e.id); }
  if (dailyGo(c, '~tame')) L.push('~tame'); // 十影还有式神没收，回回都摆
  const D = DAILY6.map(x => x[0]).filter(id => dailyGo(c, id)), d = Math.floor(tick(c, 'daily') * D.length); if (st.hurt) L.push('~sleep'); if ((W.gold || 0) > 3 && W.side !== 'curse' && L.length < 4) L.push('~shop'); // 每回至少摆一场能真打的；有手艺的人隔三差五能关起门来忙自己的
  const F = ['~cull', ...(tick(c, 'fight') < .5 ? ['~hunt', '~spar'] : ['~spar', '~hunt'])].find(id => dailyGo(c, id)); if (F && L.length < 5) L.push(F);
  if (L.length < 5 && tick(c, 'own') < .55 && dailyGo(c, '~own')) L.push('~own'); if (L.length < 5 && !L.includes(D[d])) L.push(D[d]); if (L.length < 3) L.push(D[(d + 2) % D.length]);
  // 一回自己挑，一回转到什么是什么。转的那一回多摆两件
  if ((R.flip = R.flip ? 0 : 1)) { R.deal = L.slice(0, 5); R.ph = 'pick'; }
  else { for (const e of all.filter(e => !e.call && !L.includes(e.id)).sort((a, b) => v(b) - v(a)).slice(0, 2)) L.unshift(e.id); R.deal = L.slice(0, 7); R.ph = 'deal'; }
  R.big = '';
}
function rdBegin(c, e) { const R = rdOf(c); R.seen[e.id] = 1; R.big = ''; rdPage(c, e.n); R.at = [e.id]; rdStep(c, e); }
// 12 月 24 日。条件够的里头最大的当主场，第二大的打到一半撞进来
function rdFinal(c) {
  const R = rdOf(c), W = wOf(c), F = Object.values(PLOT).filter(p => p.last && !p.old && meets(W, p.need)).map(p => ({ p, w: p.w?.(W, c) ?? 1 })).sort((a, b) => b.w - a.w), a = F[0]?.p;
  if (!a) return rdEnd(c, { n: '什么都没有来', d: '12 月 24 日的新宿下着雪，路口的大屏幕在放圣诞歌。你在那儿站到半夜，谁都没有来。', t: 9 });
  R.big = a.id; R.hit = F[1]?.p.hit ? F[1].p.id : ''; R.oc = ''; R.due = 1; R.t = '新宿决战'; c.st.ph = 'turn'; rdMark(c);
}
/* ---------- 春秋必成 ---------- */
// 带着它的人，每件大事翻牌之前记一份自己的样子，留最近的四份。正文不跟着记，只记到第几页
function rdMark(c) {
  if (!blessed(c, 'cicada')) return; const R = rdOf(c), { back, log, combos, ...x } = snap(c), p = x.st.ch.length; x.st.ch = []; x.st.say = [];
  c.back = [...(back || []), { d: R.day, n: R.t, a: ageText(c), g: c.grade, p, s: saveBox.pack(JSON.stringify(x)) }].slice(-4);
}
const rdTimes = c => c.back.map((b, k) => ({ id: 'r' + k, k, n: b.n, go: b.n, t: clamp(b.g, 3, 13), w: 10, h: [dayCN(b.d), b.a, TIER[b.g]].filter(Boolean).join('，') }));
// 回到那件大事开始之前。那以后写下的几页撕掉，拿到过的成就还在
function rdBack(c, k) {
  const b = c.back[k], { log, st, lives } = c, back = c.back.slice(0, k), at = rdOf(c).t || '半路上', x = revive({ ...JSON.parse(saveBox.unpack(b.s)), log });
  for (const f of Object.keys(c)) delete c[f]; Object.assign(c, x, { back, lives: (lives || 0) + 1 }); Object.assign(c.st, { ch: st.ch.slice(0, b.p), backs: st.backs, did: st.did, won9: st.won9, woke: at }); finish(c);
  c.st.say = [{ t: `春秋蝉带着你逆着光阴往回走，一路走回了${dayCN(b.d)}。`, k: 'up' }];
}
// 翻过牌面以后
function roadEnter(c) {
  const st = c.st, R = rdOf(c); R.due = 0; rdPage(c, R.t); if (R.pre) { st.ch[st.ch.length - 1].p.push(...R.pre); R.pre = null; } if (!R.big) st.ch[st.ch.length - 1].n = '开头'; st.fresh = 1; st.ph = 'road'; if (!R.opened) { R.opened = 1; firstLine(c, st.path[st.i], NODES[st.path[st.i]]); gotHeir(c); } else older(c);
  if (st.woke) { note(c, `你睁开眼睛，又回到了${dayCN(R.day)}。上一世你死在${st.woke}，这件事只有你自己知道。`); st.woke = ''; st.flags = st.flags.filter(f => !f.startsWith('靠春秋蝉')); flag(c, `靠春秋蝉重活了${c.lives === 2 ? '两' : cn2(c.lives)}次`); }
  if (c.branch?.id === 'student' && R.day - R.from > 1300 && wOf(c).era) { c.branch = asIn(c, BRANCH.sorcerer.list.find(b => b.id === 'free')); note(c, '这些年里你出了师，自己接活了。'); }
  if (c.branch?.id === 'student' && R.day - R.from > 1300) { c.branch = { id: 'alum', n: '高专术师', t: 7, d: '从高专毕业之后留下来接任务的正式术师。' }; note(c, '这些年里你从高专毕业，留下来当了正式的术师。'); }
  if (!R.big) { if (R.say) { rdSay(c, R.say); R.say = ''; } else if (wOf(c).era) rdSay(c, OLD[wOf(c).era].open); R.ph = 'gone'; return; } R.at = ['@' + R.big]; wOf(c).nudge = wOf(c).aid = ''; PLOT[R.big].start?.(wOf(c), c); rdStep(c, rdRoot(c, R.at[0]));
}
// 这一局跟原作不一样的地方：结果改了的，压根没有发生的。玩家没有听说过的（quiet）不列
const roadDiff = c => { const W = wOf(c); return Object.values(PLOT).filter(p => p.book && !p.last && !p.quiet).flatMap(p => { const d = W.done[p.id]; return d === 'book' ? [] : [d ? `${p.n}：${p.out.find(o => o.id === d)?.n || '变了样'}` : `${p.n}：没有发生`]; }); };
// 收场：名字、说法、颜色，都由决战那张大盘的格子给
function rdEnd(c, E) { const R = rdOf(c); R.ended = 1; for (const g of R.gain || []) rdGain(c, [g[0], g[1]]); R.gain = []; c.st.ph = 'road'; if (!c.st.ch.length) rdPage(c, '新宿决战'); finale(c, txt(E.n, c) || '天亮了', txt(E.d, c) || '', txt(E.t, c) ?? 8, E.dead ? 1 : 0); }
const RD_HARD = LEVELS.map((o, i) => ({ id: 'nhx'[i], n: o.n, go: o.n, h: o.h, t: o.t, w: o.off ? 0 : 1, ...(o.off ? { off: o.off } : {}) }));
function roadNext(c) {
  mindInit(); const st = c.st, R = rdOf(c), W = wOf(c);
  const spin = (t, L, go, x = {}) => ({ key: 'rd', fix: 1, title: t, btn: x.btn || '转', ms: .95, ask: L.map(o => o.note).filter(Boolean).join('，') + (L.some(o => o.note) ? '。' : ''), ...(x.chain ? { chain: 420 } : {}), list: L.map(o => ({ id: o.id, n: o.n, s: o.s || o.n, t: o.t ?? 7, w: o.k, k: o.k, white: o.white || o.odd || 0, bad: o.bad || 0 })), put: o => go(o.id) });
  const choose = (q, P, go) => ({ key: 'ev', head: '', title: '怎么办', btn: '怎么办', ms: .7, ask: '', askPick: q, list: P, pick: P, put: go }), dress = (o, i) => { const s = o.n || txt(o.go, c).slice(0, 7); return { ...o, n: s, s, go: txt(o.go, c), h: txt(o.h, c) || '', t: o.t || [6, 11, 8, 5, 9][i % 5], w: o.id === 'hide' || o.id === 'no' ? .4 : 1 }; };
  const dayGo = id => { const e = EV[id], x = Math.max(1, Math.round((e?.days ?? (id === '~cull' ? .5 : 1)) * dayPace(c) * (.8 + .4 * tick(c, 'days', id)))); if (e) rdBegin(c, e); else { R.at = [id]; R.big = ''; R.prey = ''; if (id === '~hunt') { rdJob(c); if (panOf(c, { pan: 'hunt' }).L.some(o => o.white || o.odd)) R.at = ['~hunt0']; } rdPage(c, id === '~hunt' && R.at[0] === id ? R.job.n : id === '~tame' ? dailyGo(c, id) : DAILY_N[id.slice(1)]); if (id === '~spar' || id === '~cull') R.ph = 'whom'; else if (id === '~own') R.ph = 'own'; else if (id === '~tame') R.ph = 'where'; else rdStep(c, rdRoot(c, R.at[0])); } R.pass = x; };
  if (R.gain?.length) return { ...spin('长进在哪儿', gainList(c, R.gain[0]), id => gainTake(c, R.gain.shift(), id), { btn: '长进在哪儿' }), key: 'gain', chain: 1100, ms: .8, list: gainList(c, R.gain[0]).map(o => ({ ...o, w: o.k, s: o.n })) };
  const stop = (n, go) => ({ key: 'hold', pause: 1, title: n, btn: n, ask: '', list: [{ id: 'ok', n, w: 1, k: 1, t: 6 }], put: go });
  for (let guard = 0; guard < 60; guard++) switch (R.ph) {
    case 'hard': return { key: 'ev', must: 1, head: '难度', title: '选难度', btn: '选难度', ms: .7, ask: '', askPick: '难度差在打架上。选哪一档？', list: RD_HARD.filter(o => !o.off), pick: RD_HARD, put: o => roadOpen(c, o.id === 'h' ? 1 : 0) };
    // 一件事办完了停一下，看完再点往下走
    case 'go': if ((st.say.length || st.fight) && st.i >= 0) { R.ph = 'hold'; break; }
    case 'gone': R.ph = 'go'; rdGo(c); if (st.end) return null; if (st.ph !== 'road') return storyNext(c); break;
    case 'hold': return stop('往下走', () => { R.ph = 'gone'; st.fight = null; });
    // 古代那辈子过完了，跳到现代
    case 'hop': return hopStep(c, spin, stop);
    case 'door': { const p = PLOT[R.big], P = [{ id: 'go', go: p.door.go || '过去看看', n: '过去' }, { id: 'no', go: p.door.no || '不去', n: '不去' }].map(dress); return choose(txt(p.door.q, c) || '你去不去？', P, o => { if (o.id === 'go') { R.pre = st.ch.pop().p; st.path.pop(); st.i--; R.t = p.n; st.ph = 'turn'; rdMark(c); } else { st.ch[st.ch.length - 1].n = p.n; rdAway(c, p); R.big = ''; R.ph = 'go'; } }); }
    case 'deal': return { ...spin('这阵子碰上什么', even12(R.deal.map((id, i) => ({ id, n: EV[id]?.n || DAILY_N[id.slice(1)], k: id === '~tame' || EV[id] && (EV[id].w || 1) > 1.4 ? 2 : 1, t: EV[id] ? [6, 11, 8, 9, 5, 10, 7][i % 7] : id === '~tame' ? 12 : 4 }))), id => dayGo(id), { btn: '碰上什么', chain: 1 }), key: 'deal', chain: 500, ask: '这几天空着，转到什么就去干什么。' };
    case 'pick': { const P = R.deal.map(id => EV[id] ? { id, n: EV[id].n, go: EV[id].go, h: EV[id].h } : { id, n: DAILY_N[id.slice(1)], go: dailyGo(c, id), ...(id === '~shop' ? { h: `手里攒了${W.gold > 10 ? W.gold : CN[W.gold]}份赏钱` } : id === '~tame' ? { h: tameOf(c)?.h, t: 12 } : {}) }).map(dress); return { ...choose('你想干什么？', P, o => dayGo(o.id)), title: '先干什么', btn: '先干什么', head: '这阵子' }; }
    // 接了活，先转一盘碰上什么，再定亲手打还是转过去
    case 'quarry': return spin('碰上什么', preyList(c), id => { R.prey = id; R.ph = 'ask'; }, { btn: '看看是什么' });
    // 今天谁有空，这一片站着谁
    case 'whom': { const k = R.at[0] === '~spar' ? '%' : '&', L = k === '%' ? sparList(c) : swimList(c); if (!L.length) { R.ph = 'next'; break; } return spin(k === '%' ? '今天谁有空' : '这一片站着谁', dealSome(c, L, 7, 'whom'), id => { R.at = [k + id]; R.seen[k + id] = 1; st.ch[st.ch.length - 1].n = R.t = (k === '%' ? '跟' : '碰上') + L.find(o => o.id === id).n + (k === '%' ? '切磋' : ''); HERE_C = null; rdStep(c, rdRoot(c, R.at[0])); }, { btn: k === '%' ? '看谁有空' : '看是谁' }); }
    // 调伏式神：先转在哪儿，再转有没有人看见，看完了才动手
    case 'where': return spin('在哪儿调伏', tamePlaces(c), id => { R.tame = id; rdSay(c, tamePlaces(c).find(o => o.id === id).d); R.ph = 'seen'; }, { btn: '去哪儿调伏' });
    case 'seen': return spin('有没有人看见', tameEyes(c), id => { tameSeen(c, id); R.ph = 'tame'; }, { btn: '有没有人看见' });
    case 'tame': return stop('开始调伏', () => { const o = tameOf(c); if (o) ownGo(c, o); else R.ph = 'next'; });
    case 'own': { const L = ownList(c); if (!L.length) { R.ph = 'next'; break; } return choose('关起门来，忙哪一样？', L.map((o, i) => ({ ...o, s: o.n, go: o.go || o.n, h: o.h || '', t: o.t || 7, w: 1 })), o => ownGo(c, L.find(x => x.id === o.id))); }
    // 旧存档停在半步上，这一步的写法后来变了，就从这一步的开头重新走
    case 'pan': { const n = rdNode(c), p = PLOT[R.big]; if (!n.pan) { rdStep(c, { ...n, d: '' }); break; } if (n.pan === 'out') return spin(txt(p.t, c) || p.n, rdSize(c, p.out), id => rdLand(c, id), { btn: '转大盘' }); const own = typeof n.pan === 'string' ? n : { ...n.pan, mod: n.mod || n.pan.mod }, x = panOf(c, own); if (n.pan.L) x.L = R.pan ? rdSize(c, x.L) : slots(x.L); return spin(x.t, x.L, id => { R.at.push(id); rdStep(c, rdNode(c)); if (R.ph === 'next' && typeof n.pan === 'string') rdUsual(c, n.pan, id, n); }, { chain: !st.say.length }); }
    case 'ask': { const n = rdNode(c); if (!n.pick) { R.ph = n.pan ? 'pan' : 'next'; break; } const L = n.pick.filter(o => !o.if || o.if(W, c)).map(dress); return choose(txt(n.q, c) || '你怎么办？', L, o => { if (R.ken && o.way) kenHabit(R.ken, o.way); R.at.push(o.id); rdStep(c, rdNode(c)); }); }
    // 打完一场。决战打完头一场，第二大的那条线撞进来，办完再接着走
    case 'fought': { const n = rdNode(c), k = R.win && n.won ? 'won' : !R.win && n.lost ? 'lost' : n.then ? 'then' : '', nx = R.hit && R.at[0][0] === '@' ? PLOT[R.hit].hit : k && n[k];
      // 后面紧跟着还有一场，先停一下，把这一场的结果看完
      if (nx?.fight && !R.held) return stop('接着打', () => { R.held = 1; }); R.held = 0; R.stage++; if (R.hit && R.at[0][0] === '@') { R.back = [...R.at, ...(k ? [k] : [])]; R.at = ['^' + R.hit]; R.hit = ''; rdStep(c, rdRoot(c, R.at[0])); } else if (k) { R.at.push(k); rdStep(c, rdNode(c)); } else R.ph = 'next'; if (st.ph !== 'road') return storyNext(c); break; }
    case 'next': {
      if (R.at[0]?.[0] === '^') { R.at = R.back; const n = rdNode(c), last = R.at[R.at.length - 1]; if (['won', 'lost', 'then'].includes(last)) { rdStep(c, n); if (st.ph !== 'road') return storyNext(c); } else R.at = R.back, R.ph = 'done'; break; }
      if (R.acts?.length) return stop('往下走', () => actGo(c, R.acts.shift())); R.ph = 'done'; break;
    }
    case 'done': {
      if (W.pts >= 100 && RD_ANY.rule && !R.q.includes('~rule')) { W.pts -= 100; R.q.push('~rule'); }
      const p = R.at[0]?.[0] === '@' ? PLOT[R.at[0].slice(1)] : null; if (p && !R.oc) { rdLand(c, outOf(p, W, c).id); if (R.ph !== 'next' || R.acts?.length) break; }
      if (p?.last) { rdEnd(c, p.out.find(o => o.id === R.oc)?.end || {}); return st.ph === 'cicada' ? storyNext(c) : null; } if ((p || R.at[0]?.[0] === '$') && st.hurt && !R.q.includes('~sleep')) R.q.push('~sleep');
      if (W.era && R.at[0] === oldDie(c) && !R.hop) { R.hop = 'heir'; R.ph = 'hop'; break; } const T = Math.min(...[mindNext(R.plan, endDay(c))?.on, ...R.cal.map(x => x.on), endDay(c)].filter(x => x >= R.day)); R.day = Math.min(T, R.day + (R.pass || 0) + Math.round((R.extra || 0) * dayPace(c))); R.pass = 0; R.extra = 0; R.hp = 0; R.big = ''; R.ph = 'go'; break;
    }
    default: return null;
  }
  return null;
}
// 平常盘转完，这件事自己没写后果的，照平常来
function rdUsual(c, pan, id, n) {
  const st = c.st, W = wOf(c), own = n.on?.[id]; if (own?.d || own?.f || own?.up || own?.pick || own?.pan) return; const Z = W.era && RD_OLD[pan + '.' + id] || RD_USUAL[pan + '.' + id], U = (rdOf(c).usual ||= {}), uk = pan + '.' + id, X = Array.isArray(Z) ? Z[(hash(c.st.id0 ?? c.name ?? uk) % Z.length + (U[uk] = (U[uk] || 0) + 1)) % Z.length] : Z, say = t => note(c, X ? txt(X, c) : t); if (X && !PANS[pan].L.some(o => o[0] === id)) { rdSay(c, X); return; }
  if (pan === 'train') { if (id === 'up') { if (X) say(''); rdGain(c, ['*', 1]); } else if (id === 'flat') say('你练了一整天，什么都没有长进。'); else if (id === 'hurt') { st.hurt = 1; say('你练得太狠，伤着了筋骨。'); } else { const q = highList(c)[0]; if (q) { learn(c, q.id); note(c, `你自己悟出了一招，学会了${q.n}。`, 'up'); } else rdGain(c, ['ctl fight', 2]); } }
  if (pan === 'hunt') { if (id === 'clean') { say('你干干净净地把它祓除了，拿到了赏钱。'); W.gold = (W.gold || 0) + 1; rdGain(c, ['fight out body', 1]); } else if (id === 'cut') { st.hurt = 1; W.gold = (W.gold || 0) + 1; say('你祓除了它，自己也挨了一下，见了血。'); } else if (id === 'flee') say('它钻进下水道跑了，你追了两条街没有追上。'); else { say('后面还藏着一只更大的，你一起收拾了，赏钱翻倍。'); W.gold = (W.gold || 0) + 2; rdGain(c, ['fight out body', 2, 1]); } }
  if (pan === 'road') { if (id === 'calm') say('一路上什么事都没有，你到得比约好的早。'); else if (id === 'beast') { say('半路上窜出来一只咒灵，你顺手把它打散了。'); rdGain(c, ['fight body', 1]); } else if (id === 'man') say('你在路上碰见一个问路的老人，陪他走了一段。'); else say('你走岔了路，天黑了才绕回来。'); }
  if (pan === 'see') { if (id === 'meal') say('他留你吃了一顿饭，两个人聊到很晚。'); else if (id === 'away') say('他不在家，门缝里塞着一张纸条，说出门几天。'); else if (id === 'row') say('你们为了一点小事吵了起来，他把门摔上了。'); else say('他有件事想求你，说到一半又说算了。'); }
  if (pan === 'ask') { if (id === 'none') say('问了一圈，全是些没用的闲话。'); else if (id === 'pay') say('那人伸出手，说先给钱再说话。你掏了钱。'); else if (id === 'spy') say('他反过来问你，最近怎么有个人到处在打听你。'); else say('你打听到了一点有用的。'); }
}
// 下完一盘棋回来：把棋盘最后的样子记给大盘
function roadFought(c, w) {
  const st = c.st, R = rdOf(c), f = st.fight, e = st.ev; f.over = 1; const P = f.bet ? null : qiPan(f); if (P) R.pan = P.map(o => ({ id: o.id, k: o.k })); R.win = w > 0 ? 1 : 0; R.hp = f.hp / f.hpM; R.qs = f.qs || {}; st.wins += w > 0 ? 1 : 0; st.loss += w > 0 ? 0 : 1; st.won = w > 0 ? 1 : 0;
  const said = w > 0 ? e.win : e.lose; rdSay(c, w > 0 && said ? jarEnd(c, f, said) || said : said ?? F_(c, say1(c, w > 0 ? TALK.end : TALK.down))); jarTell(c, f); if (w < 0 && f.kill !== 0) { st.hurt = 1; if (awaken(c)) note(c, '你撑着地又站了起来。'); } dollsBack(c, w, f); if (st.hard) for (const u of f.pals || []) if (u.hp <= 0 && !u.off && !wOf(c).dead[u.id]) { if (isPupil(u.id)) { delete st.rel[u.id]; delete st.pup?.[u.id]; } if (u.id in W0) worldSet(wOf(c), { [u.id]: 'dead' }, R.day); else wOf(c).dead[u.id] = Math.floor(yearAt(R.day)); wOf(c).far++; note(c, `${u.nm}没有再站起来。`, 'down'); } e.done?.(wOf(c), c, w, f.qs || {}); st.ev = null; st.ph = 'road';
}
