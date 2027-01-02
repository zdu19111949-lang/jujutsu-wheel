// 收咒灵、漩涡、放咒灵，还有投射的预定。在仓库根目录运行 node tests/jar-film.cjs，无第三方依赖
const fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'simulator.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const start = scripts.findIndex(s => s.includes('/* data.js */')), end = scripts.findIndex(s => s.includes('/* fight.js */')), init = html.match(/function simChar\([\s\S]*?\n\}/);
if (start < 0 || end < start || !init) throw Error('找不到战斗脚本或模拟器初始化函数');
const cases = function () {
;(() => {
const assert = require('node:assert/strict'); let count = 0;
const test = (name, fn) => { fn(); count++; console.log('ok', name); };
function duel(art, foe, lv = 9, group = false) {
  Math.random = dicer(20261230); const c = simChar({ art, foe, lv, shiki: [], group, lines: 0 }), f = c.st.fight, u = f.foes[0]; let K = kit(c);
  f.q = ['me', 'f0']; f.ap = f.apMax = 6; f.at = 0; f.cell = 14; u.cell = 16; f.ce = f.ceM; f.pals = []; u.cd = {}; return { c, f, u, K, again: () => kit(c) };
}
const id = (K, k) => K.mine.find(o => o[k])?.id;

/* ---------- 咒灵操术 ---------- */
test('低两级以上的满血也能收，级别差不多的要打到三成血', () => {
  const a = duel('spirit', 'g2'); assert.equal(gulpWhy(a.K, a.f, a.u), '');
  const b = duel('spirit', 'sg'); assert.match(gulpWhy(b.K, b.f, b.u), /^打到\d+血$/); b.u.hp = Math.floor(b.u.hpM * .3); assert.equal(gulpWhy(b.K, b.f, b.u), '');
});
test('人收不了，涩谷之前有名字的特级咒灵留着后手', () => {
  const a = duel('spirit', 'nanami'); assert.equal(gulpWhy(a.K, a.f, a.u), '不是咒灵'); assert.equal(block(a.K, a.f, a.K.on[id(a.K, 'gulp')]), '-');
  const b = duel('spirit', 'jogo'); b.u.hp = 1; assert.equal(gulpWhy(b.K, b.f, b.u), ''); b.K.jar.late = false; assert.equal(gulpWhy(b.K, b.f, b.u), '他还留着后手'); b.K.jar.late = true; b.f.jar = { jogo: 1 }; assert.equal(gulpWhy(b.K, b.f, b.u), '他还留着后手');
});
test('收服以后对手没了，肚子里多一只，这一场也就赢了', () => {
  const { c, f, u, K } = duel('spirit', 'g2'), n = f.jar.g2 || 0; doMove(c, id(K, 'gulp') + '@0'); assert.equal(u.hp, 0); assert.equal(f.jar.g2, n + 1); assert.equal(c.st.ph, 'simEnd'); assert.equal(c.st.won, true);
});
test('漩涡正好打出所选咒灵总血量的百分之一，增伤和追加施法都不算', () => {
  const { c, f, u, K } = duel('spirit', 'jogo'); const E = { g2: 10, g3: 10 }, want = Math.round((jarHp('g2') + jarHp('g3')) * 10 * .01), was = u.hp, had = { ...f.jar }; f.rise = 3; f.jar = { g2: 12, g3: 30 };
  const key = 'uz:' + jarWrite(E); fzOn(K, key, f); assert.equal(apInfo(K, f, K.on[key]).boost, false); doMove(c, key + '@0@3'); assert.equal(was - u.hp, want); assert.deepEqual([f.jar.g2, f.jar.g3], [2, 20]); assert(had);
});
test('不能挑比肚子里更多的，场上那只也不能再拿去拧', () => {
  const { f, K } = duel('spirit', 'jogo'); f.jar = { g2: 2 }; assert(!jarOk(f, { g2: 3 })); assert(jarOk(f, { g2: 2 })); const p = K.recruit('j_g2'); f.pals = [p]; assert(!jarOk(f, { g2: 2 })); assert(jarOk(f, { g2: 1 }));
  assert(!jarOk(f, {})); assert(!jarOk(f, { fly: 1 }));
});
test('挑中准一级以上的能抽出术式，一场放一次', () => {
  const x = duel('spirit', 'mahitoB', 11); x.f.jar = { jogo: 1, g2: 1 }; x.f.ap = x.f.apMax = 9; doMove(x.c, 'uz:jogo*1+g2*1@0'); assert.equal(x.f.drawn, 'jogo'); assert.equal(x.f.jar.jogo, 0);
  const K = x.again(), o = K.mine.find(o => o.drawn); assert.equal(o.n0 || o.n, '极之番·陨'); x.f.ap = 6; x.f.q = ['me', 'f0']; doMove(x.c, o.id + '@0'); assert(!x.again().mine.some(o => o.drawn));
});
test('放出来的咒灵自己会出招，死了肚子里就少一只，收回去还在', () => {
  const x = duel('spirit', 'jogo'); x.f.jar = { hachi: 1, g2: 3 }; const s = summonSlots(x.f)[0]; doMove(x.c, `js:hachi@0@0@${s}`); const p = x.f.pals[0]; assert.equal(p.jar, 'hachi'); assert(p.autoAct); assert.equal(jarFree(x.f).hachi, undefined); assert.equal(x.f.jar.hachi, 1);
  p.hp = 0; fallen(x.f, p, []); assert.equal(x.f.jar.hachi, 0);
  const y = duel('spirit', 'jogo'); y.f.jar = { hachi: 1 }; doMove(y.c, `js:hachi@0@0@${summonSlots(y.f)[0]}`); y.f.q = ['me', 'f0']; y.f.ap = 6; doMove(y.c, 'back_j_hachi@0'); assert(y.f.pals[0].off); assert.equal(jarFree(y.f).hachi, 1);
  jarSpend(y.K, y.f, { hachi: 1 }, []); assert.equal(y.f.pals[0].hp, 0); assert.equal(jarCount(jarFree(y.f)), 0);
});
test('场上放得出几只看咒操，重复点名没有的放不出来', () => {
  const x = duel('spirit', 'jogo'); x.f.jar = { g2: 9 }; x.K.jar.max = 1; x.f.pals = [Object.assign(x.K.recruit('j_g2'), { cell: 20 })]; const b = x.K.mine.find(o => o.jarOut); assert.match(block(x.K, x.f, b), /只管得住一只/);
  const y = duel('spirit', 'jogo'); y.f.jar = { g2: 1 }; fzOn(y.K, 'js:jogo', y.f); assert(!y.K.on['js:jogo']); const hp = y.u.hp; doMove(y.c, 'js:jogo@0'); assert.equal(y.u.hp, hp); assert.equal(y.f.pals.length, 0);
});
test('打完写回角色身上，存货数对得上', () => {
  const x = duel('spirit', 'jogo'); x.c.jar = { g2: 5 }; x.f.jar = { g2: 4, jogo: 1 }; x.f.eaten = ['jogo']; jarHome(x.c, x.f); assert.deepEqual(x.c.jar, { g2: 4, jogo: 1 }); assert.deepEqual(x.f.fresh, ['jogo']); assert.equal(jarCount(x.c.jar), 5);
});
test('切磋的时候收不了，收过的有名咒灵后来被祓除了也不会再冒出来', () => {
  const x = duel('spirit', 'g2'); x.f.kill = 0; assert.equal(gulpWhy(x.K, x.f, x.u), '切磋不能收'); assert(jarHas({ jogo: 0 }, 'jogo')); assert(!jarHas({ g2: 3 }, 'jogo'));
});
test('攒够五百只悟出漩涡，半路得到这个术式的人只多这一招', () => {
  const x = duel('spirit', 'g2'); x.c.st.say = []; x.c.skills = x.c.skills.filter(s => s.id !== 'max'); x.c.jar = { fly: 499 }; jarWake(x.c); assert(!canUzu(x.c)); x.c.jar.fly = 500; jarWake(x.c); assert(owns(x.c, 'max'));
  const y = duel('shrine', 'g2'); y.c.st.say = []; y.c.arts = ['spirit']; y.c.jar = { fly: 600 }; jarWake(y.c); assert(!owns(y.c, 'max')); assert(canUzu(y.c)); y.f.jar = { ...y.c.jar }; assert(y.again().mine.some(o => o.uzu)); assert(y.c.st.say.length);
});
test('空闲日子能专门去收，低级的多，太强的收不来', () => {
  const x = duel('spirit', 'g2', 9); x.c.jar = {}; const B = jarBatch(x.c, 1000, 'k'); assert(B.fly > B.g2 && B.g2 > B.g1); assert(!B.sg); assert(Math.abs(jarCount(B) - 1000) < 160); assert.deepEqual(jarBatch(x.c, 1000, 'k'), B); assert(jarPlans(x.c).some(o => o.via === 'haul')); assert.equal(jarPlans(duel('frame', 'g2').c).length, 0);
});
test('最省的挑法刚好够，不会多用', () => {
  const { f } = duel('spirit', 'jogo'); f.jar = { fly: 50, g4: 50, g3: 50, g2: 50 }; for (const need of [1, 50, 333, 900, 1500]) { const E = jarFor(f, need); assert(jarHit(E) >= need, need + ' ' + jarHit(E)); assert(jarHit(E) - need <= 14); } assert.equal(jarFor(f, 9e9), null);
});

/* ---------- 投射：二十四帧 ---------- */
const F0 = (x, s, q = 0) => { const k = 'fr:' + q + ':' + s; delete x.K.on[k]; fzOn(x.K, k, x.f); const o = x.K.on[k]; return o ? block(x.K, x.f, o) : '没有这一招'; };
test('三张打一下的招不再单独出现，二十四帧打满四下最后一下重五成，用掉三点', () => {
  const x = duel('frame', 'jogo'), { c, f, u, K } = x; assert(!menu(c, K, f).some(o => ['冻结一秒', '叠加加速'].includes(o.n))); assert.equal(menu(c, K, f).filter(o => o.n === '二十四帧').length, 1);
  f.cell = 15; const hp = u.hp; doMove(c, 'fr:0:x0.x0.x0.x0@0'); const e = f.log.find(e => e.film); assert.equal(e.film.length, 4); assert.equal(e.n, '满二十四帧'); assert(e.film[3].m); assert(e.film[3].v > e.film[2].v * 1.3); assert.equal(apLeft(f), 3); assert(u.hp < hp);
});
test('行动点够的话一轮能排好几次', () => { const x = duel('frame', 'jogo'); x.f.cell = 15; doMove(x.c, 'fr:0:x0@0'); assert.equal(apLeft(x.f), 5); x.K = x.again(); doMove(x.c, 'fr:' + filmQuick(x.K, x.f) + ':x0.x0@0'); assert.equal(apLeft(x.f), 3); });
test('超过二十四帧、离得远的格子、有人的格子、没定住就推，都做不了', () => {
  const x = duel('frame', 'jogo'); assert.equal(F0(x, '15.x0.x0.x0.x0'), '没有这一招'); assert.equal(F0(x, '17.x0'), '那一格离得太远'); assert.equal(F0(x, '15.16.x0'), '那一格有人'); assert.equal(F0(x, 'x0'), '够不着他'); assert.equal(F0(x, '15.s0'), '他没有被定住，推不动'); assert.equal(F0(x, '15'), '没有这一招'); assert.equal(F0(x, '15.x0.w'), '没有这一招'); assert.equal(F0(x, '15.x0'), ''); assert.equal(F0(x, '15.t0.x0'), '');
});
test('拍掌以后他少出一招，接着打他这一拳更重，那一招也还给他', () => {
  const a = duel('frame', 'jogo'); a.f.cell = 15; a.f.q = ['me', 'f0']; filmRun(a.K, a.f, { L: filmRead('p0') }, []); assert(celOn(a.f, a.u)); assert(!a.f.q.includes('f0'));
  const b = duel('frame', 'jogo'); b.f.cell = 15; b.f.q = ['me', 'f0']; const log = []; filmRun(b.K, b.f, { L: filmRead('p0.x0.x0') }, log); assert(!celOn(b.f, b.u)); assert(b.f.q.includes('f0')); const R = log[0].film; assert(R[1].b); assert(R[1].v > R[2].v * 1.5);
  assert.equal(filmSeats(b.f, b.K).tough[0], 1); b.f.r += 2; assert.equal(filmSeats(b.f, b.K).tough[0], 0);
});
test('定住的人推得动，撞到别人两个人都掉血，撞到边上自己掉血', () => {
  const x = duel('frame', 'ninja', 9, true), { f, K } = x; if (f.foes.length < 2) return; f.foes.forEach((u, i) => u.cell = [15, 17, 35, 34][i]); f.cell = 14; const log = [], hp = f.foes[1].hp; filmRun(K, f, { L: filmRead('p0.s0') }, log); const e = log[0].film[1]; assert.equal(f.foes[0].cell, 16); assert.equal(e.w, 1); assert(f.foes[1].hp < hp); assert(!celOn(f, f.foes[0]));
  const y = duel('frame', 'jogo'); y.f.cell = 15; const L = []; filmRun(y.K, y.f, { L: filmRead('p0.s0') }, L); assert.equal(y.u.cell, 17); assert(L[0].film[1].b);
});
test('跑得越长下一拳越重，帧速够快以后走一格只用一帧', () => {
  const x = duel('frame', 'jogo'); x.f.cell = 12; const A = [], B = []; filmRun(x.K, x.f, { L: filmRead('13.14.15.x0') }, A); const y = duel('frame', 'jogo'); y.f.cell = 15; filmRun(y.K, y.f, { L: filmRead('x0') }, B); assert(A[0].film.at(-1).v > B[0].film[0].v * 1.2);
  assert.equal(filmLen(filmRead('13.14.15.x0'), 0), 12); assert.equal(filmLen(filmRead('13.14.15.x0'), 1), 9);
});
test('等他出手：打下来以前走出红格子他就打空，剩下的接着做完', () => {
  let hit = 0, dodge = 0;
  for (const foe of ['nanami', 'toji', 'todo', 'hanami']) {
    const x = duel('frame', foe), s = filmScout(x.K, x.f); if (s.i === undefined || s.kind === 'seek') continue; const L = filmBest(x.K, x.f, 'w', s.S, 24, s.i); if (!L) continue; assert.equal(filmWalk(L, s.S).why, ''); doMove(x.c, 'fr:0:w.' + filmWrite(L) + '@0');
    const G = x.f.log, e = G.find(e => e.wait), back = G.slice(G.indexOf(e) + 1).find(e => e.by === 'foe'); assert(e, foe + ' 没有等到他出手'); hit++; if (G.some(e => e.still)) continue; dodge++; assert(!back || !back.hits.some(h => h.me && h.v), foe + ' 没停住却挨了打'); if (filmDue(L) < L.length) assert(G.some(e => e.half), foe + ' 后半截没有接着做');
  }
  assert(hit > 1); assert(dodge > 0);
});
test('打下来的时候还站在红格子里就挨打停住，后面的做不了', () => {
  let n = 0; for (const foe of ['nanami', 'toji', 'todo', 'hanami']) {
    const x = duel('frame', foe), s = filmScout(x.K, x.f); if (s.i === undefined || s.kind === 'seek' || !s.S.zone.includes(s.S.me) || cellGap(s.S.me, s.S.foes[0]) > 1) continue; const hp = x.f.hp; doMove(x.c, 'fr:0:w.x0.x0.x0.x0@0'); const G = x.f.log, k = G.findIndex(e => e.film); assert.equal(G[k].film.length, 2, foe); if (x.f.hp >= hp) continue; n++;
    assert(G.some(e => e.still), foe); assert(!G.some(e => e.half)); assert(!x.f.film);
  } assert(n > 0);
});
test('记号能插在中间：前面的马上做，后面的等他出手再做', () => { const x = duel('frame', 'nanami'); x.f.cell = 15; const hp = x.u.hp; doMove(x.c, 'fr:0:x0.w.x0.x0@0'); const G = x.f.log, a = G.findIndex(e => e.film), b = G.findIndex(e => e.booked); assert(a >= 0 && a < b); assert.equal(G[a].film.length, 1); assert(x.u.hp < hp); });
test('接连几轮都等，他的招打得越来越快，隔一轮就还原', () => { const x = duel('frame', 'jogo'); assert.equal(filmLand(filmTurn(x.f)), 12); x.f.filmW = x.f.r - 1; x.f.filmN = 0; assert.equal(filmLand(filmTurn(x.f)), 8); x.f.filmN = 5; assert.equal(filmLand(filmTurn(x.f)), 4); x.f.filmW = x.f.r - 2; assert.equal(filmLand(filmTurn(x.f)), 12); });
test('等着的时候被推开，后面的就做不了', () => {
  const x = duel('frame', 'jogo'), log = []; x.f.film = { L: filmRead('w.x0.x0'), j: 1, q: 0, land: 12 }; x.f.ap = 3; x.f.apCarry = 1; x.f.q = ['f0', 'me']; const was = { at: x.f.cell, hp: x.f.hp }; x.f.cell = 15; filmAfter(x.K, x.f, was, log); assert(log[0].still); assert(!x.f.film); assert.equal(x.f.ap + x.f.apCarry, 0); assert.deepEqual([...x.f.q], ['f0']);
});
test('一整轮没人朝你出手，轮末自己做完', () => {
  const x = duel('frame', 'jogo'); x.f.cell = 15; x.f.q = ['me']; doMove(x.c, 'fr:0:w.x0.x0@0'); assert(x.f.log.some(e => e.booked)); assert(x.f.log.some(e => e.film && !e.wait)); assert(!x.f.film);
});
test('半路做不下去就僵住，这一轮不能再行动，下一轮照常', () => {
  const x = duel('frame', 'jogo'); x.f.cell = 15; const log = []; x.u.cell = 28; x.f.ap = 4; x.f.q = ['me', 'f0', 'me']; filmRun(x.K, x.f, { L: filmRead('x0.x0') }, log); assert(log[0].bad); assert.equal(x.f.ap, 0); assert.deepEqual([...x.f.q], ['f0']); x.f.q = []; bell(x.K, x.f, []); assert.equal(x.f.ap, 6 + (geared(x.f) ? 1 : 0));
});
test('在他的招打下来以前拍中他，那一招就放不出来', () => {
  const x = duel('frame', 'nanami'), s = filmScout(x.K, x.f); assert(s.S.zone); const at = s.S.foes[0], near = adjacentTiles(at).filter(c => !s.S.busy.includes(c)), step = cellGap(s.S.me, at) === 1 ? [] : [near.find(c => cellGap(c, s.S.me) === 1)]; const hp = x.f.hp;
  doMove(x.c, 'fr:0:' + ['w', ...step, 'p0'].join('.') + '@0'); assert(x.f.log.some(e => e.frozen)); assert(x.f.hp >= hp || !x.f.log.some(e => e.by === 'foe' && e.hits.some(h => h.me && h.v) && !e.frozen));
});
test('排的时候看到的和真做出来的一样', () => {
  for (const foe of ['nanami', 'jogo', 'toji']) { const x = duel('frame', foe), s = filmScout(x.K, x.f), L = filmBest(x.K, x.f, 'w', s.S, 24, s.i ?? 0); if (!L) continue; const k = filmId([{ t: 'wait' }, ...L]), t = filmTry(x.K, x.f, k); assert.equal(t.why, ''); doMove(x.c, k + '@0'); const E = x.f.log.filter(e => e.film); assert.equal(sum(E.flatMap(e => e.hits.map(h => h.v || 0))), t.dealt, foe); assert.equal(E.some(e => e.wait), t.met); }
});
test('替你出招能一路打完，不会卡住', () => {
  for (const [art, foe] of [['spirit', 'jogo'], ['spirit', 'sg'], ['frame', 'jogo'], ['frame', 'toji']]) { Math.random = dicer(99); const c = simChar({ art, foe, lv: 9, shiki: [], lines: 0 }), f = c.st.fight; let n = 0; while (c.st.ph !== 'simEnd' && n++ < 300) { if (c.st.ph === 'bout') { goOn(c, boutList(c)[0].id); continue; } const k = advise(kit(c), f), was = JSON.stringify(f); doMove(c, k); assert.notEqual(JSON.stringify(f), was, art + ' ' + foe + ' 出了招却什么都没变 ' + k); } assert.equal(c.st.ph, 'simEnd', art + ' ' + foe); }
});
console.log(count + ' 项都过了');
})();
};
const file = path.join(require('node:os').tmpdir(), 'jar-film-' + process.pid + '.cjs'); fs.writeFileSync(file, scripts.slice(start, end + 1).join('\n') + '\n' + init[0] + '\n' + cases.toString().replace(/^function \(\) \{/, '').replace(/\}$/, ''));
try { require(file); } finally { fs.unlinkSync(file); }
