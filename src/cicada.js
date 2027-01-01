// 春秋蝉：死了以后回到从前的任意一个时间节点，只要那时候已经出生，属性变回当时的样子

/* ---------- 记下每个时候的样子 ---------- */
const BRIEF = ['era', 'kind', 'clan', 'art', 'lost', 'trait', 'heaven'];
// 每走进一个时间节点之前记一份。长的描述不记，读回来的时候再按编号找
function remember(c) {
  // 新的剧情另有一套（road.js 的 rdMark），这里的一份会把前面的都再装一遍，越滚越大
  if (!blessed(c, 'cicada') || c.st.rd) return; const st = c.st, k = st.i + 1, at = st.i, { past, log, combos, st: _, ...x } = c, { ch, say, fight, ev, ...s } = st;
  const j = JSON.parse(JSON.stringify({ ...x, st: { ...s, tags: [...st.tags] } })); for (const f of BRIEF) if (j[f]) j[f] = { id: j[f].id, n: j[f].n, t: j[f].t };
  j.skills = j.skills.map(({ id, n, t, p, free, s }) => ({ id, n, t, p, free, s })); st.i = k; const a = ageText(c); st.i = at;
  c.past = [...(past || []).slice(0, k), { id: st.path[k], a, g: gradeThen(c, k), j }];
}
// 还在长身体的人，走进去的时候本事会先长一截，写给人看的要算上
function gradeThen(c, k) {
  const G = c.grown; if (!G) return c.grade; const st = c.st, i = st.i; st.i = k; const a = Math.min(ageNow(c), G.a0); st.i = i;
  return finish({ ...c, stats: Object.fromEntries(Object.entries(c.stats).map(([q, v]) => [q, G.s[q] ? v + sizeAt(G.kind, q, G.s[q], a, G.a0) - sizeAt(G.kind, q, G.s[q], G.a, G.a0) : v])) }).grade;
}

/* ---------- 开局以前的那些年 ---------- */
const OLDEN = ['nara1', 'nara2', 'heian1', 'heian2', 'heian3', 'sengoku1', 'sengoku2', 'edo1', 'edo2', 'edo3', 'meiji1', 'meiji2'], AGE_KEY = id => id.replace(/\d/, '');
const ERA_AT = { nara: 'nara', heian: 'heian', sengoku: 'sengoku', edo1: 'keicho', edo2: 'kashimo', edo3: 'kashimo', meiji: 'meiji', mahito: 'finger', bridge: 'event', train: 'culling' };
// 多大年纪大概有几成本事。小时候样样都嫩，身子骨二十来岁最好，咒操和咒效越老越细
const RAMP = {
  body: [[0, .04], [6, .28], [12, .6], [15, .78], [18, .95], [22, 1.05], [35, 1.05], [50, .96], [62, .86], [76, .72], [90, .58]], fight: [[0, .03], [6, .24], [12, .55], [15, .72], [20, .92], [28, 1.02], [45, 1.02], [60, .92], [90, .7]],
  raw: [[0, .1], [6, .4], [12, .66], [15, .8], [20, .94], [26, 1], [60, 1], [90, .94]], fine: [[0, .06], [6, .3], [12, .55], [15, .7], [20, .84], [30, .95], [50, 1.04], [90, 1.14]],
  gift: [[0, 1.14], [17, 1.14], [30, 1.04], [45, 1], [60, .92], [90, .84]], curse: [[0, .5], [.5, .64], [4, .8], [45, .9], [130, .95], [430, 1], [1080, 1.06]], corpse: [[0, .66], [1.5, .8], [5.5, .9], [14, 1], [42, 1]],
};
const ramp = (T, v) => { const i = T.findIndex(([x]) => x > v); if (i < 0) return T[T.length - 1][1]; if (!i) return T[0][1]; const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (v - a) / (b - a); };
const rampOf = (kind, k) => kind === 'curse' || kind === 'corpse' ? k === 'gift' ? null : RAMP[kind] : RAMP[{ out: 'raw', cap: 'raw', ctl: 'fine', eff: 'fine' }[k] || k];
// v 是 a0 岁时候的数，换算成 a 岁的时候大概是多少
const sizeAt = (kind, k, v, a, a0) => { const T = rampOf(kind, k); return !v || !T ? v : Math.max(1, Math.min(k === 'gift' ? 12 : MAX, Math.round(v * ramp(T, a) / ramp(T, a0)))); };
const skillsAt = (G, a) => Math.round(G.sk.length * Math.min(1, ramp(RAMP.fine, a) / ramp(RAMP.fine, G.a0)));
const KID = { id: 'kid', n: '还没入学的孩子', t: 4, d: '年纪太小，高专还不收你。' }, KID_OLD = { ...KID, n: '术师家的孩子', d: '年纪太小，还轮不到你出门。' };
// 开局那天往前数，哪些节点的时候你已经出生了。受肉的人要回到他真正活着的那几年
function earlier(c) {
  const h = c.past[0].j, t0 = WHEN[h.st.path[0]];
  if (h.branch.id === 'vessel') { const y = byId(ERAS, h.era).y, soul = AGE_SOUL.reduce((a, b) => Math.abs(y - b.at - h.age) < Math.abs(y - a.at - h.age) ? b : a); return OLDEN.filter(id => Math.abs(WHEN[id] - soul.at) < 9); }
  return [...OLDEN, ...MODERN].filter(id => WHEN[id] < t0 && WHEN[id] >= t0 - h.age);
}
// 那个年纪的你是什么身份
function whoThen(h, a, old) {
  const L = BRANCH[h.kind.id].list, b = h.branch.id, find = id => L.find(o => o.id === id), least = ((old && AGE_OLD[b]) || AGE_AT[b] || [0])[0];
  if (h.kind.id === 'human') return ['awake', 'vessel'].includes(b) || a < least ? find('none') : h.branch;
  if (h.kind.id !== 'sorcerer') return h.branch;
  if (a < (old ? 14 : 15)) return old ? KID_OLD : KID;
  return b === 'curser' && a >= least ? h.branch : a < 20 ? find('student') : a < least ? find('free') : h.branch;
}
// 开局以前的某个节点，那时候的你
function young(c, id) {
  const h = c.past[0].j, j = JSON.parse(JSON.stringify(h)), old = OLDEN.includes(id), kind = h.kind.id, soul = h.branch.id === 'vessel', woken = h.branch.id === 'awake', a0 = h.age, a = soul ? 26 : a0 - (WHEN[h.st.path[0]] - WHEN[id]);
  j.era = byId(ERAS, { id: ERA_AT[id] || ERA_AT[AGE_KEY(id)] || id }); j.age = a; j.branch = whoThen(h, a, old); delete j.grown; delete j.maker;
  if (soul) { j.kind = KINDS.find(k => k.id === 'sorcerer'); j.branch = BRANCH.sorcerer.list.find(o => o.id === 'free'); j.clan = CLANS[0]; }
  else {
    // 觉醒是后来的事，那时候身上还没有术式
    if (woken) { for (const k of CE) j.stats[k] = Math.max(1, j.stats[k] - 4); Object.assign(j, { art: null, tier: 'none', skills: [], xtier: null }); delete j.arts; delete j.shiki; }
    const born = s => blessed(c, s.id) || s.id === 'domain' && s.free, sk = [...j.skills].sort((x, y) => born(y) - born(x) || x.t - y.t), G = { a0, a, kind, s: { ...j.stats }, sk: sk.map(s => s.id) };
    for (const k in j.stats) if (!(k === 'ctl' && h.trait?.id === 'eyes')) j.stats[k] = sizeAt(kind, k, j.stats[k], a, a0); else delete G.s[k];
    delete G.s.gift; j.skills = sk.slice(0, Math.max(skillsAt(G, a), sk.filter(born).length)); if (a0 - a > .5) j.grown = G;
  }
  j.want = j.skills.length; j.first = { ...j.stats };
  j.st = { path: old ? [...OLDEN.filter(x => AGE_KEY(x) === AGE_KEY(id) && WHEN[x] >= WHEN[id]), 'pact'] : oathIn(h, MODERN.slice(MODERN.indexOf(id))), i: -1, ph: 'turn', side: 'A', rel: {}, flags: [], tags: [], ups: {}, seen: {}, hurt: 0, wins: 0, loss: 0, used: [], seed: hash(h.st.seed + id), end: null, reborn: 0 };
  return j;
}
// 回到小时候的人，往后长一岁算一岁，原来那份本事跟着长回来
function regrow(c) {
  const G = c.grown; if (!G) return; const a = Math.min(ageNow(c), G.a0); if (a - G.a < .5) return;
  const up = {}; for (const k in G.s) { const d = sizeAt(G.kind, k, G.s[k], a, G.a0) - sizeAt(G.kind, k, G.s[k], G.a, G.a0); if (d) up[k] = d; }
  const back = G.sk.slice(0, skillsAt(G, a)).filter(id => !owns(c, id)); G.a = a; if (a >= G.a0) delete c.grown;
  apply(c, up); if (back.length) note(c, `上一世学过的${listOf(back.map(id => learn(c, id).n))}，你又捡了回来。`, 'up');
}
// 到了年纪就去读书，读书的年纪过了就自己接活
function schooled(c, n) {
  if (c.branch.id !== 'kid') return; const a = Math.floor(ageNow(c) + 1e-6); if (a < (n.old ? 14 : 15)) return;
  c.branch = asIn(c, BRANCH.sorcerer.list.find(o => o.id === (a < 20 ? 'student' : 'free'))); note(c, a < 20 ? n.old ? '你拜进了一位名师门下。' : '这一年你考进了高专。' : '你没有去读高专，自己接起了活。');
}

/* ---------- 死了以后 ---------- */
const full = (c, j, ch) => { const x = revive(JSON.parse(JSON.stringify({ ...j, log: c.log, st: { ...j.st, ch, say: [], fight: null, ev: null } }))); x.skills = x.skills.map(s => ({ ...(SKILLS.find(q => q.id === s.id) || TOOLS.find(q => q.id === s.id)), ...s })); return x; };
// 能回去的时候，从早到晚排
function timesOf(c) {
  const line = (id, a, g) => [NODES[id].date, a, TIER[clamp(g, 1, MAX)]].filter(Boolean).join('，');
  return [...earlier(c).map(id => { const x = full(c, young(c, id), []); return { id: 'b_' + id, node: id, n: NODES[id].n, go: NODES[id].n, t: clamp(x.grade, 3, 13), w: 10, h: line(id, ageText(x), x.grade) }; }),
    ...c.past.map((o, k) => ({ id: 'k' + k, k, node: o.id, n: NODES[o.id].n, go: NODES[o.id].n, t: clamp(o.g, 3, 13), w: 10, h: line(o.id, o.a, o.g) }))];
}
function goBack(c, o) {
  const cur = { ...c }, n = here(c), at = /篇$/.test(n.n) ? n.date : n.n + '的时候', life = c.st.life || {}, k = o.k, j = k === undefined ? young(c, o.node) : c.past[k].j, x = full(c, j, k === undefined ? [] : c.st.ch.slice(0, k));
  if (k === undefined) { x.st.side = sideOf(x); x.firstGrade = x.grade; }
  for (const f of Object.keys(c)) delete c[f];
  // 上一世见过谁出事，这一世都还记得
  Object.assign(c, x, { past: k === undefined ? [] : cur.past.slice(0, k), lives: (cur.lives || 0) + 1, known: [...new Set([...(cur.known || []), ...Object.keys(life)])] });
  // 重活一回，世界还是原来那个世界，只是从头走起
  if (c.web && !c.st.web) { c.st.web = { r: {} }; const w = lmNew(c.st.seed); if (w) c.st.w = { ...w, q: cur.st.w?.q || w.q }; }
  c.st.woke = at; c.st.say = [{ t: `春秋蝉带着你逆着光阴往回走，一路走回了${NODES[o.node].date}。`, k: 'up' }];
}
// 醒过来的第一件事
function wokeUp(c, n) {
  const st = c.st; if (!st.woke) return; const a = flesh(c) ? Math.floor(ageNow(c) + 1e-6) : 99;
  note(c, `你睁开眼睛，又回到了${n.old ? n.n + '那一年' : n.date}。上一世你死在${st.woke}，这件事只有你自己知道。`); if (a < 6) note(c, `你才${a}岁，话都说不利索，上一世的事却记得清清楚楚。`);
  st.woke = ''; st.flags = st.flags.filter(f => !f.startsWith('靠春秋蝉')); flag(c, `靠春秋蝉重活了${c.lives === 2 ? '两' : cn2(c.lives)}次`);
}
// 第一次必成，第二次三成五，之后每次少半成，最少一成
const cicadaOdds = c => c.lives ? Math.max(10, 40 - 5 * c.lives) : 100;
function cicadaStep(c) {
  const st = c.st, p = cicadaOdds(c), rest = () => { st.ph = 'over'; st.end = { ...st.died, dead: 1 }; delete c.past; delete c.back; delete st.died; };
  if (p < 100 && !st.sung) return { key: 'sing', title: '催动春秋蝉', btn: '催动春秋蝉', ms: 1.1, ask: `第${cn2(c.lives + 1)}次催动，有${p}%能成，没成的话故事就到这里。`, list: [{ id: 'ok', n: '成了', t: 12, w: p }, { id: 'no', n: '没成', t: 2, w: 100 - p }], put: o => {
    if (o.id === 'ok') { st.sung = 1; return note(c, '春秋蝉成了，你又能回去一次。', 'up'); }
    rest(); note(c, '春秋蝉这次没成，你没能再睁开眼睛。');
  } };
  const L = c.back ? rdTimes(c) : timesOf(c), stop = { id: 'stop', n: '不回去了', go: '不回去了', t: 3, w: 1, h: '这一世就停在这里' };
  return { key: 'cicada', head: c.lives ? '春秋蝉成了' : '春秋必成', title: '回到什么时候', btn: '挑个时候', ms: .9, ask: '', askPick: '你想回到什么时候？', dense: L.length > 5 ? 1 : 0, list: L, pick: [...L, stop], put: o => o.id === 'stop' ? rest() : c.back ? rdBack(c, o.k) : goBack(c, o) };
}
