/* ---------- 换脑：换进打败的人的身体 ---------- */
// 会换脑的人打赢了有术式的人，可以换进他的身体，把他的术式拿过来。身上最多刻四道，满了就抹掉一道
// 没有名字的人身上刻着什么：c 是常见的，s 是强力的，x 是强力的再加上几家相传的，写着名字的就是那一种。没写的人身上没有术式
const BODY_HAS = { kamoG: 'blood', hei: 'frame', jinichi: 'fists', curser1: 'c', s2: 'c', s1: 'c', guard: 'c', fuji1: 'c', onmyo: 'c', ninja: 'c', dollman: 'c', kidold: 'c', warden: 'c', curserS: 's', cu2: 's', so2: 's', so3: 's', gokyo: 's', priest: 's', jstar: 's', cu3: 'x', so4: 'x', oni: 'x', noname: 'x', overseas: 'x' };
// 有名有姓的人到了哪一站才换得进去。没写的都要等到新宿决战，在那以前故事里还用得着他们。羂索和宿傩的身体谁也换不进去
const BODY_FROM = { uro: 'culling', ryu: 'culling', dhruv: 'culling', reggie: 'culling', hazenoki: 'culling', haba: 'culling', hanyu: 'culling', charles: 'culling', choju: 'culling', ranta: 'culling', ogi: 'culling', jinichi: 'culling', naobito: 'culling', eso: 'bridge', kechizu: 'bridge', ogami: 'shibuya', awasaka: 'shibuya', haruta: 'shibuya', geto17: 'parade' };
const BODY_NO = new Set(['kenjaku', 'sukuna', 'yorozu', 'uraume', 'mecha', 'hana']);
const wornOff = (c, who) => !!who && !!c.st?.worn?.some(w => w.who === who);
const bodyOf = id => { if (FOE[id].art) return artById(FOE[id].art); const nm = [FOE[id].n, WHO[FOE[id].who]?.n].filter(Boolean); return allArts.find(a => a.by && MOVES[a.id] && nm.some(n => a.by.split('、').some(b => n.includes(b)))); };
// 这个人身上刻着哪种术式。没有名字的人，同一站里看几遍都是同一种
function wearArt(c, id) {
  if (!FOE[id] || CURSED.has(id) || BODY_NO.has(FOE[id].who || id)) return null; const k = BODY_HAS[id]; if (!k) return bodyOf(id) || null; if (k.length > 1) return artById(k);
  const L = [...(k === 'c' ? ARTS.common : ARTS.strong), ...(k === 'x' ? ARTS.clan.filter(a => ['blood', 'frame', 'speech'].includes(a.id)) : [])].filter(a => !absent(c, a.id) && !RESTED.has(a.id) && !hasArt(c, a.id)); return L.length ? L[hash([...Object.values(c.first || {}), c.st.i, id].join('|')) % L.length] : null;
}
const bodyDue = (c, id) => { if (BODY_HAS[id] && id !== 'jinichi') return true; const at = c.st.path[c.st.i]; if (c.st.sim) return true; if (here(c).old) return false; return WHEN[at] > 2019 || orderOf(at) >= orderOf(BODY_FROM[id] || BODY_FROM[FOE[id].who] || 'shinjuku'); };
// 这一场能不能换进他的身体：切磋不行，一站只能换一次，已经会的术式不用换
function wearOk(c, id) { const st = c.st, f = st?.fight; if (!f || !hasArt(c, 'brain') || noCE(c) || !flesh(c) || f.kill === 0 || st.ev?.rite || st.wornAt === st.i && !st.sim) return false; const a = wearArt(c, id); return !!a && !hasArt(c, a.id) && bodyDue(c, id); }
const wearList = c => { const f = c.st.fight; if (!f || c.st.sim || !hasArt(c, 'brain')) return []; const pick = f.op?.wear, L = [...new Set(f.foes.filter(u => u.off !== 1).map(u => u.id))].filter(id => wearOk(c, id)); return (L.includes(pick) ? [pick] : L).map(id => ({ id, a: wearArt(c, id), nm: foeOf(c, id).nm })).sort((x, y) => foeGrade(y.id) - foeGrade(x.id)).slice(0, 3); };
const bodyName = (id, nm) => FOE[id].who || !BODY_HAS[id] ? nm : '那个' + nm;
function wearStep(c) {
  const L = wearList(c), at = c.st.fight.op?.wear, O = L.map((x, i) => ({ id: 'w' + i, n: `换进${bodyName(x.id, x.nm)}的身体`, go: `换进${bodyName(x.id, x.nm)}的身体`, t: 12, w: 50, h: `拿到他的${x.a.n}。${x.a.d}`, x })), P = c.st.mustWear || at && L.length === 1 && L[0].id === at ? O : [...O, { id: '-', n: '不换', go: '留着现在这具身体', t: 4, w: 30, h: '' }];
  return { key: 'wear', head: '换脑', title: '换脑', btn: '换身体', ms: .6, ask: '', askPick: c.st.mustWear ? `你的身体快碎光了，${L.length > 1 ? '他们倒' : L[0].nm + '倒'}在你面前，身体还是热的。你得马上换进去，他的术式也会归你。` : at && P.length === 1 ? `你已经换进了${P[0].x.nm}的身体，他的术式正在一点点变成你的。` : `${L.length > 1 ? '他们倒' : L[0].nm + '倒'}在你面前，身体还是热的。要不要换进去？换了以后，他的术式也归你。`, list: P, pick: P, put: o => {
    if (o.id === '-') { const f = c.st.fight; if (c.st.ev?.any && FOE[f.id].who) note(c, `有人赶来把${FOE[f.id].n}背走了，你没有再追。`); return afterWin(c, 1); }
    const q = L[+o.id.slice(1)]; if (canSeal(c)) return wearOn(c, q); c.st.wearing = q.id; c.st.ph = 'wearcut';
  } };
}
// 四道都刻满了，先抹掉一道才刻得下新的。主术式和换脑本身抹不掉
function wearCut(c) {
  const q = wearList(c).find(x => x.id === c.st.wearing), L = (c.arts || []).filter(id => id !== 'brain').map(id => ({ id, n: `抹掉${artById(id).n}`, go: `抹掉${artById(id).n}`, t: 8, w: 30, h: lineTold(c, id) ? `你已经练到了${lineTold(c, id)}` : '' })), P = c.st.mustWear ? L : [...L, { id: '-', n: '不换了', go: '留着现在这四道', t: 4, w: 30, h: '' }];
  return { key: 'wearcut', head: '换脑', title: '抹掉哪一道刻印', btn: '抹掉', ms: .6, ask: '', askPick: `一具身体上最多刻得下四道术式，你已经刻满了。想要${q?.a.n || '他的术式'}，就得抹掉一道。`, list: P, pick: P, put: o => {
    c.st.wearing = ''; if (o.id === '-' || !q) return afterWin(c, 1); c.arts = c.arts.filter(id => id !== o.id); note(c, `你把身上的${artById(o.id).n}抹掉了。`, 'down'); wearOn(c, q);
  } };
}
const GETO_LAID = '看着夏油杰下葬，没让任何人碰他的遗体';
function wearOn(c, { id, a, nm }) {
  const st = c.st, who = FOE[id].who, [body, , , fight] = FOE[id].v || [], name = bodyName(id, nm); st.wornAt = st.i; delete st.mustWear; st.worn = [...(st.worn || []), { id, who: who || (BODY_HAS[id] && id !== 'jinichi' ? '' : id), n: nm, a: a.id, i: st.i }];
  note(c, id === 'geto17' ? '你背着夏油杰的遗体往山下走，走到一半停了下来，把自己的脑子换了进去。再睁开眼的时候，你用绷带缠住了这张脸，没有让五条悟看见。' : `你揭开自己的头盖骨，把脑子换进了${name}的身体里。再睁开眼的时候，你顶着他的脸，额头上多了一道缝合线。`);
  c.arts = [...(c.arts || []), a.id]; c.arted = (c.arted || 0) + 1; if (a.id === 'spirit') c.jar ||= {}; note(c, `他的生得术式${a.n}归了你。${thenD(c, a).d}`, 'up');
  // 他的身子骨比你好，你也跟着结实一点
  const up = {}; if (body > c.stats.body) up.body = 1; if (fight > c.stats.fight) up.fight = 1; if (Object.keys(up).length) apply(c, up);
  if (who === 'gojo' && c.trait?.id !== 'eyes') { c.trait = TRAITS.person.find(t => t.id === 'eyes'); note(c, '这具身体带着六眼，你看见的咒力一下子清楚了十倍。', 'up'); }
  if (who || !BODY_HAS[id]) { flag(c, `换进了${nm}的身体，得到了${a.n}`); if (who) { delete st.rel[who]; for (const F of LIVES) if (F.who === who && !st.life?.[F.id] && !lifeOk(c, F.id) && (orderOf(F.at) >= orderOf(st.path[st.i]) || F.id === 'getoD')) { (st.life ||= {})[F.id] = 'no'; st.seen['sc_' + F.id] = 1; } } }
  if (id === 'geto17') { st.flags = st.flags.filter(x => x !== GETO_LAID); const h = st.ch[st.ch.length - 1]; if (h.flag === GETO_LAID) h.flag = st.flags.at(-1); h.p = h.p.filter(p => !p.t?.includes(GETO_LAID)); }
  afterWin(c, 1);
}
Object.assign(ROADS, { wear: wearStep, wearcut: wearCut });
// 事情里提到的人身体已经被你换走了，这件事就不会再发生
const wornIn = (c, e) => !!c.st?.worn?.length && (!!e.foe?.length && e.foe.every(i => wornOff(c, FOE[i].who || i)) || c.st.worn.some(w => w.who && WHO[w.who] && [e.n, e.go, typeof e.d === 'string' ? e.d : ''].some(t => t?.includes(WHO[w.who].n))));
