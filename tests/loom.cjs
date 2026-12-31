// 网状叙事的检查：写法有没有错、没人插手的世界能不能从 737 年推到 2018 年、存档能不能原样推回来、整局能不能走完
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), { compile } = require('../tools/loom.cjs'), C = compile();
assert.deepEqual(C.err.slice(0, 5), []);
const order = [...fs.readFileSync(path.join(ROOT, 'tools/modules.txt'), 'utf8').trim().split('\n').map(l => l.trim().split(/\s+/)[0])].filter(f => !['ui.js', 'fx.js', 'artfx.js', 'parts.js'].includes(f));
const box = vm.createContext({ LOOM_DATA: { rules: C.rules, ...C.text }, navigator: { userAgent: '' }, document: { querySelector: () => null, addEventListener() {}, createElement: () => ({ getContext: () => null, style: {} }) }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, localStorage: { getItem: () => null, setItem() {} }, console, performance, setTimeout, queueMicrotask, structuredClone }); box.window = box;
for (const f of order) new vm.Script(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), { filename: f }).runInContext(box);
const G = new vm.Script(`({ newChar, nextStep, finish, startStory, storyNext, snap, revive, hash, seek, lmLoad, lmNew, lmBlank, lmPick, lmDo, lmEnd, lmRec, lmWho, lmReplay, lmGone, lmNet, lmBefore, lmPast, lmNode, netR, FOE, WHO, SKILLS, LIFE, BOND, NODES, NIGHT_NEW, NET, DAILY, LINEUP, MODERN, nightOn, get LM() { return LM } })`).runInContext(box);
G.lmLoad(); const M = G.LM;

// 行动里提到的人、对手、技巧都要真的有
for (const K of M.K) for (const a of K.a || []) {
  for (const f of [...a.f || [], ...a.gang || []]) assert(G.FOE[f], `${K.id} 没有对手 ${f}`); for (const p of [...a.w || [], ...Object.keys(a.rel || {}), a.t?.[2]].filter(Boolean)) assert(G.WHO[p], `${K.id} 没有人 ${p}`);
  for (const v of Object.values(a.rel || {})) assert(v === 1 || G.BOND[v], `${K.id} 没有关系 ${v}`); assert(!a.give || G.SKILLS.some(s => s.id === a.give), `${K.id} 没有技巧 ${a.give}`); assert(!a.life || G.LIFE[a.life], `${K.id} 没有命运 ${a.life}`);
}
// 改现代的那几条要对得上号；涩谷那一夜的编号不能跟别的事撞上，撞上了后面的事会以为自己已经办过
const evs = Object.values(G.NODES).flatMap(n => (n.ev || []).map(e => e.id)), night = G.NIGHT_NEW.map(e => e.id); for (const id of night) assert(!evs.includes(id), '编号撞上了 ' + id);
const net = new Set(G.NET.map(e => e.id)), named = new Set([...evs, ...night, ...G.DAILY.map(e => e.id), ...G.LINEUP.map(e => e.id), 'line']), big = id => net.has(id) || !!G.LIFE[id];
for (const id of Object.keys(M.C.ev)) assert(named.has(id) || /^(hear|say)_/.test(id) && big(id.slice(id.indexOf('_') + 1)), '改现代的规则里没有这件事 ' + id); for (const id of Object.keys(M.C.life)) assert(G.LIFE[id], '改现代的规则里没有这条命运 ' + id);
for (const k of ['net', 'label', 'shift']) for (const id of Object.keys(M.C[k])) assert(big(id) || /^[a-z]\w*$/.test(id) && k === 'shift', `%${k} 里没有这件大事 ${id}`);
// 只有改过的世界才有的事：编号不能撞，人和对手要真的有，年代要对
{ const mine = new Set(); for (const [at, L] of Object.entries(M.C.add)) { assert(G.NODES[at], '%add 里没有这一章 ' + at); for (const [cond, e] of L) {
  assert(cond.length, e.id + ' 没有条件'); assert(!named.has(e.id) && !mine.has(e.id), '编号撞上了 ' + e.id); mine.add(e.id); assert(e.hid || (e.go || e.n).length <= 16, e.id + ' 的选项太长');
  for (const x of [...e.foe || [], ...e.gang || []]) assert(G.FOE[x], `${e.id} 没有对手 ${x}`); for (const p of [...e.ally || [], ...Object.keys(e.rel || {})]) assert(G.WHO[p], `${e.id} 没有人 ${p}`); for (const v of Object.values(e.rel || {})) assert(v === 1 || G.BOND[v], `${e.id} 没有关系 ${v}`); assert(e.foe || e.up || e.fx, e.id + ' 做完什么都不会留下');
} } }
// 从头推一遍。F 指定哪件事走哪一种，别的都照世界自己的来
function world(seed, F = {}) {
  const w = G.lmNew(seed), s = G.lmBlank(); for (let i = 0; i < s.q.length; i++) s.q[i] = +w.q[i];
  while (s.t < M.S.length) { M.K.forEach((K, k) => { if (K.s > s.t || K.e < s.t || s.kn[k] >= 0) return; let i = F[K.id] ? K.w.findIndex(x => x.k === F[K.id]) : -1, who; if (i >= 0) who = G.lmWho(s, K.w[i], K.p) || []; else { const r = G.lmPick(s, k); assert(r, K.id + ' 无路可走'); if (K.w[r.i].z) return; i = r.i; who = r.who; } w.r.push(G.lmRec(s, k, i, 0, -1)); G.lmDo(s, k, i, 0, -1, who); }); G.lmEnd(s); }
  w.t = '.'; return { w, s };
}
const N = 300, n = {}; for (let i = 0; i < N; i++) {
  const { w, s } = world(i * 7 + 3), H = [], b = G.lmReplay(w, H); for (const k of ['kn', 'hp', 'pl', 'kw', 'g', 'f', 'it']) assert.deepEqual([...b[k]], [...s[k]], '重放对不上 ' + k);
  const seen = new Set(); for (const h of H) { for (const x of h.why) if (/^[kr]\d/.test(x)) assert(seen.has(x), `${h.id} 的原因排在了它后面 ${x}`); seen.add(h.id); } for (const f of ['signKash', 'signRyu', 'signUro', 'signWan', 'signUra', 'signAng', 'noBox', 'noMeg', 'noGojo', 'noHit', 'kbMeg', 'mgZen', 'tjHead']) if (s.f[M.fi[f]]) n[f] = (n[f] || 0) + 1;
}
// 没人插手的时候，牵着现代的几件大事大多照原著
for (const f of ['signKash', 'signRyu', 'signUro', 'signWan', 'signUra', 'signAng']) assert(n[f] / N > .75, `${f} 只有${n[f] / N}`); assert((n.noBox || 0) / N < .08);
// 1974 年以后变得再多，照原著的也要占大头，变了的也不能只有零星几个
assert((n.noGojo || 0) / N < .1 && n.noMeg / N < .25 && n.noHit / N < .5, JSON.stringify(n)); assert(['noMeg', 'noHit', 'kbMeg', 'mgZen'].every(f => n[f] > 0), JSON.stringify(n));

// 整局走一遍，每七步存一次档
let q = 1; const rnd = () => (q = q * 48271 % 2147483647) / 2147483647, any = L => { const W = L.reduce((a, o) => a + Math.max(0, +o.w || 0), 0); let r = rnd() * W; return L.find(o => (r -= Math.max(0, +o.w || 0)) <= 0) || L.at(-1); };
function hero(seed, era) { for (let t = 0; t < 400; t++) { q = seed * 7919 + t * 31 + 1; const c = G.newChar(); let s = G.nextStep(c); while (s) { const o = s.key === 'era' ? s.list.find(x => x.id === era) : any(s.list), l = { key: s.key, title: s.title, o, p: 1 }; c.shift = null; c.log.push(l); s.put(o); l.shift = c.shift?.t; s = G.nextStep(c); } G.finish(c); c.first = { ...c.stats }; c.firstGrade = c.grade; c.shift = null; return G.snap(c); } }
function play(seed, era, w) {
  let c = G.revive(hero(seed, era)); c.web = seed; G.startStory(c); if (w) c.st.w = w; q = seed * 104729 + 7; let s = G.storyNext(c), k = 0, own = 0, late = 0;
  while (s) { assert(k++ < 3000, '走不到头'); const P = s.pick?.filter(x => !x.off), o = s.key === 'act' ? G.seek(s, '!' + s.best()) || any(s.list) : P?.length ? P[Math.floor(rnd() * P.length)] : any(s.list); if (s.key === 'ev' && G.lmNode(c)) own++; if (s.key === 'night') { late++; assert(s.pick.length > 1 || c.st.hurt || c.st.night.f, '涩谷有一段没有事可做'); } c.st.say = []; c.st.ups = {}; c.st.fresh = 0; c.st.seed = c.st.seed * 31 + G.hash(String(o.id)) >>> 0; s.put(o); G.finish(c); if (k % 7 === 0) c = G.revive(JSON.parse(JSON.stringify(G.snap(c)))); s = G.storyNext(c); }
  for (const h of c.st.ch) for (const p of h.p) assert(!/undefined|NaN|\{\w*\}|\[object/.test(p.t), p.t); return { c, own, late };
}
for (const era of ['nara', 'heian', 'keicho', 'kashimo', 'meiji', 'y90', 'y00', 'y08']) { const own = [1, 2, 3].map(i => play(i, era).own); assert(own.reduce((a, b) => a + b) > 7, era + ' 没有走进新的流程 ' + own); }
// 封着的人只是睡着了，到现代还会醒，不能当成不在
{ const { w } = world(9), { c } = play(9, 'shinjuku', w); for (const id of ['uraume', 'sukuna']) assert(!G.lmGone(c, id), id + ' 让人当成不在了'); }
// 惠没有出生，2018 年从头到尾都不该有人提到他
{ const { w } = world(13, { yuj: 'b' }); if (M.F.includes('noMeg')) { const { c } = play(7, 'finger', w), y = c.st.ch.filter(h => /201[78]/.test(h.date)); if (G.lmReplay(c.st.w).f[M.fi.noMeg]) for (const h of y) for (const p of h.p) assert(!/伏黑惠|津美纪/.test(p.t), p.t); } }
// 验收：明治年间装胀相的箱子到了渔村，2018 年涩谷就没有他，宿傩也醒不过来
{ const { w } = world(11, { muqx: 'd', muqmu: 'b' }), { c } = play(5, 'culling', w); assert(G.lmGone(c, 'choso')); assert.equal(G.netR(c, 'awake'), 'ok'); assert.equal(G.netR(c, 'toge'), 'ok'); }
{ const { w } = world(12, { yuanx: 'b', men1: 'b' }), { c } = play(6, 'shibuya', w); assert.equal(G.netR(c, 'gojo'), 'ok'); }
// 涩谷那一夜从七点走到天亮
for (let i = 1; i < 6; i++) { const r = play(i * 3, 'shibuya'); assert(r.late > 3 || r.c.st.end.dead, '涩谷的一夜没有走完'); }
console.log('推演检查通过');
