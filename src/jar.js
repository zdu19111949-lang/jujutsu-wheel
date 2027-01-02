// 咒灵操术：收咒灵。肚子里每一种存着几只记在 c.jar，打仗的时候抄一份到 f.jar，打完再抄回去
// 低你两级以上的随手就能收，差不多的要先打到没力气。放出去打的，死一只少一只。漩涡把挑中的拧成一股，按它们总血量的百分之一轰出去
const hasJar = c => !noCE(c) && hasArt(c, 'spirit');
// 收不下来的那几个，写清楚为什么
const JAR_NO = { rika: '它有主人', mahitoC: '只是分身' };
// 真人和他打起来以后的样子算同一只
const jarKey = id => id === 'mahitoA' ? 'mahitoB' : /^sg[2-4]$/.test(id) ? 'sg' : id, jarName = id => FOE[id].nm || FOE[id].n;
// 全部收得到的种类，按强弱排
const jarAll = () => jarAll.L ||= [...CURSED].filter(id => FOE[id] && FMOVE[id] && !JAR_NO[id] && jarKey(id) === id).sort((a, b) => fpow(FOE[a]) - fpow(FOE[b]));
// 每一只有多少血，跟它当对手的时候一样多
const JAR_HP = {}, jarHp = id => JAR_HP[id] ??= (() => { const v = FOE[id].v, F = fpow(FOE[id]); return Math.round(bulk(F + (TOUGH[id] ?? EDGE[id] ?? 0), v[0], v[1], v[3], blend(v[1], v[2], v[3], v[4], v[0], v[5]).mid) * HP * stout(id, F) * THEIRS); })();
const jarCount = J => sum(Object.values(J || {})), jarSum = J => sum(Object.entries(J || {}).map(([id, n]) => jarHp(id) * n));
// 漩涡打出去的是总血量的百分之几
const JAR_RATE = .01, jarHit = (J, c) => Math.max(1, Math.round(jarSum(J) * JAR_RATE * (c && lineLv(c, 'spirit', 2) ? 1.3 : 1)));

/* ---------- 平时怎么攒 ---------- */
// 路上碰得到的多半是低级的。w 是碰上的机会，低你两级以上的才收得下来
const JAR_W = { fly: 30, g4: 30, g3: 20, g2: 11, g1h: 4, g1: 2, sg: .3 };
// 越强的人收得越快，一级术师一段日子收三十来只，特级上百只
const jarRate = c => 6 * 1.42 ** ((c.grade || 1) - 2);
const jarDice = (c, k) => { const r = dicer((hash([c.st?.seed || 0, c.st?.i, k].join('|')) ^ 0x2545f491) >>> 0); r(); return r; };
function jarBatch(c, n, k) {
  const top = Math.max(1, c.grade - 2), L = Object.keys(JAR_W).filter(id => foeGrade(id) <= top), W = sum(L.map(id => JAR_W[id])), r = jarDice(c, k), out = {};
  for (const id of L) { const m = n * JAR_W[id] / W * (.8 + .4 * r()), i = Math.floor(m) + (r() < m % 1 ? 1 : 0); if (!i) continue; out[id] = i;
    // 里头总混着几只有自己样子的
    if (i > 3) for (const x of broodSome(c, id, r, 2 + Math.floor(r() * 2))) { const k = Math.min(out[id] - 1, Math.max(1, Math.round(i * (.03 + .07 * r())))); if (k > 0) { out[x] = k; out[id] -= k; } }
  }
  return out;
}
// 从同一级、自己年代碰得到的里头挑几种
function broodSome(c, like, r, n) { const L = (BROOD_OF[like] || []).filter(x => broodWhen(x, dynasty(c))), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; }
// 收进肚子里，返回头一次见到的那几种
function jarPut(c, B) { const J = c.jar ||= {}, fresh = Object.keys(B).filter(id => B[id] > 0 && !(id in J)); for (const id in B) J[id] = (J[id] || 0) + B[id]; return fresh; }
// 从小就会这个术式的人，开场的时候肚子里已经有存货。半路得到的从零开始收
const jarSeed = c => jarBatch(c, jarRate(c) * clamp((c.age ?? 16) - 6, 1, 30) / 3, 'seed');
// 模拟器里直接给一肚子：平时攒的，加上几只有名有姓的
const jarStock = c => { const J = jarSeed(c); for (const id of jarAll().filter(id => !(id in JAR_W) && !FOE[id].who && foeGrade(id) <= c.grade - 1).slice(-4)) J[id] = 1; return J; };
// 一段日子过去，顺路又收了一些。中间隔了好几年的收得多，被封着的那些年不算
const JAR_WAY = {
  now: ['这段日子你走到哪里收到哪里，又吞下去{n}只，肚子里现在有{m}只咒灵。', '别人祓除完就回家，你得多留一会儿，把打剩下的一只一只吞下去。这阵子收了{n}只，一共{m}只。', '你又收了{n}只咒灵，味道还是跟擦过呕吐物的抹布一样。肚子里现在有{m}只。'],
  old: ['这段日子你走村串巷，又吞下去{n}只，肚子里现在有{m}只咒灵。', '你一路走一路收，又添了{n}只，味道一次比一次难以下咽。肚子里现在有{m}只。'],
};
function jarPass(c, id) {
  if (!hasJar(c) || !c.jar || !WHEN[id]) return; const p = c.st.path, was = p.slice(0, c.st.i).reverse().find(x => WHEN[x]), y = c.st.reborn || !was ? 0 : clamp(WHEN[id] - WHEN[was], 0, 10);
  const B = jarBatch(c, jarRate(c) * (1 + .55 * y), 'pass'), n = jarCount(B); if (!n) return;
  jarPut(c, B); note(c, say1(c, JAR_WAY[here(c).old ? 'old' : 'now']).replace('{n}', n).replace('{m}', jarCount(c.jar))); jarWake(c);
}
// 肚子里攒够五百只，自己就悟出漩涡来了
const JAR_WAKE = 500, canUzu = c => owns(c, 'max') || !!c.uzu;
function jarWake(c) {
  if (jarCount(c.jar) < JAR_WAKE || canUzu(c) || (c.stats.ctl || 0) < 5) return; if (c.art?.id === 'spirit') learn(c, 'max'); else c.uzu = 1;
  note(c, '肚子里的咒灵多得你睡不着觉。那天夜里你试着把它们全拧成一股，院墙上多了一个大洞。你悟出了极之番·漩涡。', 'up');
}

/* ---------- 空闲日子专门去收 ---------- */
const HAUL = {
  now: ['你在一间关了门的医院里守了三个晚上，来一只收一只，收了{n}只。', '你把附近闹鬼的公寓挨个走了一遍，收了{n}只，回来漱了半个小时的口。', '你挑下雨天去了一趟废弃的隧道，里头的东西顺着墙往下掉，你张着嘴收了{n}只。', '你在跨年夜的神社后面站了一晚上，人的怨气全聚在那里，天亮之前收了{n}只。'],
  old: ['你在乱葬岗上坐了三个晚上，来一只收一只，收了{n}只。', '你沿着山路一座破庙一座破庙地找过去，收了{n}只，回来拿溪水漱了半天的口。', '闹过瘟疫的村子里没有人敢进，你进去待了两天，收了{n}只。'],
};
// 有名有姓的那些，太弱的顺手带回来，够格的单独去打一场
const jarPool = c => [...new Set(poolOf(c, 'K'))].filter(id => jarAll().includes(id) && !(id in JAR_W) && !FOE[id].who && !(c.jar?.[id] > 0));
function haul(c) {
  const st = c.st, k = st.jarN = (st.jarN || 0) + 1, B = jarBatch(c, jarRate(c) * 1.7, 'haul' + k), r = jarDice(c, 'find' + k), L = jarPool(c).filter(id => foeGrade(id) <= c.grade - 2), x = r() < .5 && L[Math.floor(r() * L.length)];
  if (x) B[x] = 1; const fresh = Object.keys(B).filter(id => !(id in JAR_W) && !(id in (c.jar || {}))).map(jarName); note(c, say1(c, HAUL[here(c).old ? 'old' : 'now']).replace('{n}', jarCount(B)) + (fresh.length > 1 ? `里头有${CN[fresh.length]?.replace('二', '两') || fresh.length}种先前没见过的，${fresh.length > 5 ? fresh.slice(0, 5).join('、') + '这些都是头一回收' : listOf(fresh)}。` : fresh.length ? `里头有一只先前没见过的${fresh[0]}。` : '')); jarPut(c, B); note(c, `肚子里现在有${jarCount(c.jar)}只咒灵。`, 'up'); jarWake(c); spent(c);
}
const JAR_AT = { hanako: '一所小学的厕所', teke: '郊外的道口', kuchi: '放学路上的巷子', hachi: '乡下的一户老宅', kappa: '村口的水塘', mukade: '采石场后面的山', gyuki: '海边的悬崖', umi: '渔港外头的海', tama: '深山里的石头', tsuchi: '塌了的古墓', gasha: '荒掉的战场', orochi8: '大水退下去的河口', tengu: '没有人敢砍树的山', shuten: '大江山', sutoku: '赞岐的旧陵', rashomon: '废掉的城门楼', maou: '烧塌了的寺', shingen: '烧掉的惠林寺' };
// 挑一只跟你差不多强、还没收过的，去打一场。打散了就没了，得留着一口气收
function jarHunt(c) {
  const L = jarPool(c).filter(id => { const d = fpow(FOE[id]) - c.power; return d > -3.5 && d < 1.6; }).sort((a, b) => fpow(FOE[b]) - fpow(FOE[a])).slice(0, 3); if (!L.length) return null;
  const id = L[hash([c.st.seed, c.st.i, c.st.days, 'hunt'].join()) % L.length], n = jarName(id); return { id: 'jar_' + id, n: '收服' + n, t: foeGrade(id), foe: [id], kill: 1, job: 1, gang: [id], d: `有人说${JAR_AT[id] || '附近'}闹${n}，已经没有人敢从那里过了。你打算把它收下来，动手得留点分寸，打散了可就什么都不剩了。` };
}
const jarPlans = c => { if (!hasJar(c) || !c.jar) return []; const e = jarHunt(c); return [{ id: 'haul', n: '收咒灵', t: 8, via: 'haul', go: '去收咒灵', h: `肚子里有${jarCount(c.jar)}只` }, e && lazy({ id: 'jhunt', n: e.n, t: e.t, via: 'job', ev: e, go: '去' + e.n }, () => '打到没力气再收，图鉴里还没有它')].filter(Boolean); };

/* ---------- 打仗的时候 ---------- */
// 涩谷之前，漏瑚他们几个总留着后手，收不下来
const jarLate = c => !!c.st.sim || orderOf(c.st.path[c.st.i]) >= MODERN.indexOf('shibuya');
// 有名有姓的收过一回就算数，后来被祓除了也不会再冒出来
const jarHas = (J, who) => !!who && Object.keys(J || {}).some(id => FOE[id].who === who);
// 场上放得出几只看咒操
const jarMax = t => t >= 12 ? 4 : t >= 9 ? 3 : t >= 6 ? 2 : 1, jarAp = id => { const g = foeGrade(id); return g <= 5 ? 1 : g <= 8 ? 2 : 3; };
const jarOn = f => f.pals.filter(p => p.jar && p.hp > 0 && !p.off), GULP = .3;
// 眼下还能动用的：在场上的那几只不算
function jarFree(f) { const J = { ...f.jar }; for (const p of jarOn(f)) J[p.jar]--; for (const id in J) if (!(J[id] > 0)) delete J[id]; return J; }
// 收不收得下来，收不了的说清楚为什么。空的就是能收
const gulpLine = (K, u) => K.jar.g - foeGrade(u.id) >= 2 ? u.hpM : Math.floor(u.hpM * GULP);
function gulpWhy(K, f, u) {
  const id = jarKey(u.id), w = FOE[u.id]?.who; if (!CURSED.has(u.id)) return '不是咒灵'; if (f.kill === 0) return '切磋不能收'; if (JAR_NO[u.id]) return JAR_NO[u.id]; if (u.next) return '还收不下来';
  if (w && (!K.jar.late || jarHas(f.jar, w))) return '他还留着后手'; if (!jarAll().includes(id)) return '收不下来';
  const v = gulpLine(K, u); return u.hp > v ? `打到${v}血` : '';
}
const jarAdd = (f, id, x) => { const k = jarKey(id); f.jar = { ...f.jar, [k]: (f.jar[k] || 0) + 1 }; f.eaten = [...(f.eaten || []), k]; if (x) x.push(`肚子里多了一只${jarName(k)}`); };
// 你的咒灵打倒的，直接叼回来给你
function jarCatch(K, f, i, x) { const u = f.foes[i]; if (!K.jar || !u || u.hp > 0 || u.ate || gulpWhy(K, f, u)) return; u.ate = 1; jarAdd(f, u.id); x.push(`咒灵把${u.nm}叼了回来，你仰头吞了下去`); }
// 漩涡挑了哪些：g4*30+g3*10
const jarRead = s => Object.fromEntries(s.split('+').map(t => t.split('*')).filter(([id, n]) => FOE[id] && +n > 0).map(([id, n]) => [id, Math.floor(+n)])), jarWrite = E => Object.keys(E).filter(id => E[id] > 0).map(id => id + '*' + E[id]).join('+');
const jarOk = (f, E) => { const J = jarFree(f); return Object.keys(E).length > 0 && Object.keys(E).every(id => E[id] <= (J[id] || 0)); };
// 打出这么多伤害最省的挑法：从最弱的开始往上凑。keep 是几级以上的留着不动
function jarFor(f, need, keep = 99) {
  const J = jarFree(f), E = {}; let left = Math.max(1, (need - .5) / JAR_RATE);
  for (const id of jarAll()) { if (left <= 0) break; if (!J[id] || foeGrade(id) >= keep) continue; const n = Math.min(J[id], Math.ceil(left / jarHp(id))); E[id] = n; left -= n * jarHp(id); }
  return left <= 0 ? E : null;
}
// 漩涡真正的本事：里头有准一级以上的，能抽出它的术式来，这一场放一次
const PULL = { mahitoB: '3无为转变|把手按在对手身上，把他的灵魂拧成了一团麻花', hanami: '4供花|借走整片草木的生命，聚成了一发咒力炮', naoyaC: '4三倍音速|以三倍音速撞了过去', dagon: '3死累累涌军|放出数不清的鱼把对手埋在了下面' };
const pullOf = E => Object.keys(E).filter(id => foeGrade(id) > 5).sort((a, b) => fpow(FOE[b]) - fpow(FOE[a]))[0] || '';
const pullMove = id => { const x = PULL[id] || ['4', '3', '2'].map(k => FMOVE[id].find(m => m[0] === k)).find(Boolean), [n, d] = x.slice(1).split('|'); return { n, d: d.replace(/你/g, '对手'), p: { 4: 2.5, 3: 1.9, 2: 1.4 }[x[0]] }; };
const jarOut = (c, s) => Math.max(1, jarAp(s) - (lineLv(c, 'spirit', 0) > 2 ? 1 : 0));
function jarMoves(c, base, put) {
  const f = c.st.fight, u = n => Math.round(n * SWELL(c.stats.out || 1) * thrift(c));
  put('m' + (base + 5), '收服', '抬手把它捏成一颗黑球，仰头吞了下去', 0, { gulp: 1, k: 'art', t: 9, cd: 0, cost: u(5) });
  put('m' + (base + 6), '放出咒灵', '从肚子里放出了一只咒灵', 0, { jarOut: 1, k: 'call', t: 8, cd: 0, cost: u(4), apFix: Math.min(3, ...Object.keys(jarFree(f)).map(s => jarOut(c, s))) });
  if (f.drawn) { const m = pullMove(f.drawn); put('m' + (base + 7), m.n, m.d, m.p, { drawn: f.drawn, cd: 0 }); }
  for (const id of new Set(jarOn(f).map(p => p.id))) put('back_' + id, '收回' + SK[id].n, '收回咒灵', 0, { recall: id, gi: 3, k: 'call', cost: 0, cd: 0 });
}
// 放出去的那只是它自己的本事，不跟着你变强变弱
const newCurse = (id, H) => { const hpM = Math.round(jarHp(id) * H / HP * CURSE_HP); return { id: 'j_' + id, jar: id, nm: jarName(id), lv: fpow(FOE[id]), p: CURSE_P, hpM, hp: hpM, last: '', cd: {}, slit: 0, off: 0, bodyTier: FOE[id].v[0], autoAct: true }; }, CURSE_P = 1.9, CURSE_HP = .6;
// 咒灵群只放小咒灵，就是三级以下的那些。从最弱的放起，放出去的就没有了
const JAR_TINY = 3, jarTiny = f => { const J = jarFree(f); return sum(Object.keys(J).filter(id => foeGrade(id) <= JAR_TINY).map(id => J[id])); };
function jarPour(f, n) { const J = jarFree(f), E = {}; for (const id of jarAll()) { if (n <= 0) break; if (!J[id] || foeGrade(id) > JAR_TINY) continue; const k = Math.min(J[id], n); E[id] = k; n -= k; } f.jar = { ...f.jar }; for (const id in E) f.jar[id] -= E[id]; return E; }
// 有名有姓的进了你的肚子，别人就救不了他，也杀不了他了
for (const F of LIVES) if (['mahito', 'jogo', 'hanami', 'dagon'].includes(F.who)) { const was = F.if; F.if = c => !jarHas(c.jar, F.who) && (!was || was(c)); }
// 点名要哪一只、挑了哪些去拧漩涡，都是挑完才有的招：js:种类，uz:种类*几只+种类*几只
function jarOnK(K, id, f) {
  const [k, s] = [id.slice(0, 3), id.slice(3)];
  if (k === 'js:') { const b = K.mine.find(o => o.jarOut); if (!b || !jarFree(f)[s]) return; K.on[id] = { ...b, id, src: b.id, jar: s, join: 'j_' + s, n: '放出' + jarName(s), d: '从肚子里放出了' + jarName(s), apFix: jarOut(K.c, s), cost: Math.round(b.cost * (.75 + .22 * foeGrade(s)) / 1.2) }; }
  if (k === 'uz:') { const b = K.mine.find(o => o.uzu), E = jarRead(s); if (!b || !jarOk(f, E)) return; K.on[id] = { ...b, id, src: b.id, eat: E, base: jarHit(E, K.c) }; }
}
// 漩涡轰完：挑中的全没了，剩下的记回去，该抽的术式抽出来
function jarSpend(K, f, E, x) {
  const J = { ...f.jar }, n = jarCount(E), p = pullOf(E); for (const id in E) J[id] = Math.max(0, (J[id] || 0) - E[id]); f.jar = J;
  // 收回来养伤的那几只要是也被拧了进去，就叫不出来了
  for (const q of f.pals) if (q.jar && q.off === 1 && q.hp > 0 && f.pals.filter(p => p.jar === q.jar && p.hp > 0).length > (J[q.jar] || 0)) { q.hp = 0; q.off = 2; }
  let back = 0; if (lineLv(K.c, 'spirit', 2) > 2) for (const id in E) { const m = Math.floor(E[id] * .3 + .5); J[id] += m; back += m; }
  x.push(`${n}只咒灵拧成了一股，${back ? two(back) + '只又爬了回来，' : ''}肚子里还剩${jarCount(J)}只`);
  if (p) { f.drawn = p; x.push(`从${jarName(p)}身上抽出了${pullMove(p).n}，这一场能放一次`); }
}
// 从最弱的挑起，挑到总血量的百分之多少为止
function jarPart(all, share) { const E = {}; let left = jarSum(all) * share; for (const id of jarAll()) { const n = Math.min(all[id] || 0, Math.floor(left / jarHp(id))); if (n > 0) { E[id] = n; left -= n * jarHp(id); } } return E; }
// 一口气打空之前，留三只最能打的往外放，再留十只撑场面
function jarRest(all) {
  const J = { ...all }, hold = (L, k) => { for (const id of L) { const n = Math.min(k, J[id] || 0); if (n) { J[id] -= n; k -= n; } if (!J[id]) delete J[id]; } }; hold(jarAll().filter(id => foeGrade(id) > 4).reverse(), 3); hold(jarAll(), 10); return J;
}
// 替你出招的时候：收得下来的先收，难打的仗放几只出去，漩涡留着收尾
function jarAdvise(K, f) {
  const J = K.jar; if (!J || f.burn || f.kill === 0) return; const A = foesUp(f), g = K.mine.find(o => o.gulp), out = K.mine.find(o => o.jarOut), uz = K.mine.find(o => o.uzu), hard = f.big || f.F > K.pow - 1.5;
  if (g) for (const i of A.filter(i => !gulpWhy(K, f, f.foes[i])).sort((a, b) => f.foes[b].hp - f.foes[a].hp)) { const h = { ...f, at: i }; if (!block(K, h, g)) return g.id + '@' + i; }
  // 对手比你强，或者你快撑不住了，就别省着
  const all = jarFree(f), dying = f.hp < f.hpM * .35, risky = f.F > K.pow + .4 || dying, must = f.big || J.sim, some = must ? dying ? all : jarRest(all) : jarPart(all, .4);
  if (uz && !block(K, f, uz)) for (const i of A.slice().sort((a, b) => f.foes[a].hp - f.foes[b].hp)) {
    const h = { ...f, at: i }, u = f.foes[i], need = Math.min(u.hp, topOf(u, uz)); if (stuck(f, uz, u) || friendlyArea(h, f, uz).reason) continue;
    const E = jarFor(f, need, 6) || jarFor(f, need) || (risky && jarCount(some) && jarHit(some, K.c) >= u.hp * .2 ? some : null), last = A.length < 2 && need >= u.hp && !u.next; if (E && jarSum(E) / jarSum(all) <= (risky ? 1 : last && f.big ? .75 : last && hard ? .4 : hard ? .2 : .08)) return `uz:${jarWrite(E)}@${i}`;
  }
  if (out && hard && f.r < 5 && jarOn(f).length < Math.min(2, J.max) && apLeft(f) > 1) {
    const F = jarFree(f), L = jarAll().filter(id => F[id] && foeGrade(id) > 4 && (f.big || !FOE[id].who)).reverse();
    for (const id of L) { const key = 'js:' + id; jarOnK(K, key, f); const o = K.on[key]; if (o && !block(K, f, o) && apInfo(K, f, o).cost < apLeft(f)) { const s = summonSlots(f).sort((a, b) => spawnPreference(f, a, o) - spawnPreference(f, b, o))[0]; return `${key}@${f.at}@0@${s}`; } }
  }
}
// 打完了：把收下来的和少掉的都抄回去
function jarHome(c, f) { if (!f.jar) return; f.fresh = [...new Set(f.eaten || [])].filter(id => !(id in (c.jar || {}))); c.jar = { ...f.jar }; }
// 本来要伤在他手上的人，往后碰不到他了
function jarSpare(c, w, nm) {
  if (nightOn(c) && c.st.night.drunk) return; const st = c.st, at = st.path[st.i], L = LIVES.filter(F => VS[F.id]?.split(' ').includes(w) && lifeAt(c, F, at) && !st.life?.[F.id] && VS[F.id].split(' ').every(x => jarHas(c.jar, x)) && (!F.if || F.if(c))); if (!L.length) return;
  for (const F of L) { netLife(c, F.id, 'ok');  } note(c, `${listOf(L.map(F => F.n))}后来没有碰上${nm}，${L.length > 1 ? '都' : ''}没有出事。`);
}
// 收下了谁，写在胜负那句话后面
function jarTell(c, f) {
  const L = f.eaten || [], fresh = f.fresh || []; if (!f.jar || !L.length) return;
  const cnt = {}; for (const id of L) cnt[id] = (cnt[id] || 0) + 1; note(c, `你收下了${listOf(Object.keys(cnt).map(id => (cnt[id] > 1 ? '零一两三'[cnt[id]] + '只' : '') + jarName(id)))}，肚子里现在有${jarCount(c.jar)}只咒灵。`, 'up');
  if (!c.st.seen.gulp) { c.st.seen.gulp = 1; note(c, '那东西滑下去的时候，嘴里全是擦过呕吐物的抹布的味道。'); }
  for (const id of fresh) {
    const w = FOE[id].who; if (w || foeGrade(id) > 9) flag(c, `把${jarName(id)}收进了肚子里`);
    // 因果里也记一笔，后面的事照着这个往下推
     if (w) jarSpare(c, w, jarName(id));
  }
  jarWake(c);
}
// 对手里的咒灵全被你吞了，结尾就不能再写它们倒在地上
const JAR_END = ['最后一颗黑球滑进了喉咙，周围一下子安静了下来。', '你把最后一颗黑球咽了下去，扶着墙干呕了半天。', '战场上什么都没有剩下，全在你的肚子里。'], JAR_WIN = [['疱疮神散成了黑灰', '疱疮神被你捏成黑球吞了下去'], ['特级咒灵化成了灰', '特级咒灵被你捏成黑球吞了下去'], ['陀艮倒在自己的沙滩上', '陀艮在自己的沙滩上被你捏成了一颗黑球'], ['漏瑚和花御都倒在了轨道上', '花御倒在了轨道上，漏瑚被你捏成了一颗黑球'], ['最后缩成一点火星，被你一脚踩灭了', '最后缩成一颗黑球，被你一口吞了下去'], ['真人的手被你齐腕斩断', '真人被你捏成了一颗黑球'], ['真人退走了', '真人进了你的肚子'],
  ['花御散成了一地花瓣', '花御被你捏成黑球吞了下去'], ['陀艮倒进了自己的海里', '陀艮被你捏成黑球吞了下去'], ['陀艮趴在沙子上散成了灰', '陀艮被你捏成黑球吞了下去'], ['风一吹就灭了', '被你捏成黑球吞了下去'], ['漏瑚的火灭了，马路', '漏瑚被你捏成黑球吞了下去，马路'], ['说完就散成了灰', '说完就被你捏成黑球吞了下去'], ['真人散成了灰', '真人进了你的肚子']];
const jarEnd = (c, f, t) => { const L = f.foes.filter(u => u.off !== 1 && CURSED.has(u.id)); if (!L.length || !L.every(u => u.ate)) return t; return t ? JAR_WIN.reduce((s, [a, b]) => s.replace(a, b), t) : f.foes.some(u => u.off !== 1 && !u.ate) ? '' : say1(c, JAR_END); };
