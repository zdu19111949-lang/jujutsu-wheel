/* ---------- 特性 ---------- */
// 每个对手、每只咒灵一条，收进肚子再放出来照样管用。规则只写在这个文件里，谁有哪一条写在 foes-men.js 和 foes-ghost.js。
// 写法：rite('id', ['机制', '特性名', '来历'], ['3招名|描述|标签', …])。特性不写填 0，招不用换就不写后面那串
const QUIRK_OF = {}, KIND_OF = {}, DEED = {}, NEAR_BY = new Set, FAR_BY = new Set, WIDE_BY = new Set, SHIELD_BY = new Set, LOOKS = [];
// 前一句是当对手的时候，后一句是你放出来的时候。只写一句就是两边一样
const HABIT = {
  steal: ['打中你就偷走1点行动点，你下一轮少1点，一轮只偷一回', '打中对手就给你偷来1点行动点，下一轮用，一轮只偷一回'],
  devour: ['打中以后吃掉你身上一个好状态，自己回一成血，一轮只回一次；没得吃就让你破防', '打中以后吃掉对手身上一个好状态，自己回一成半的血，一轮只回一次；没得吃就让他破防'],
  drain: ['每打中一下吸走你6%的咒力，自己回4%的血', '每打中一下吸走对手一口咒力给你，自己回4%的血'],
  drag: ['打中以后把你拉近一格，贴着你的时候多打一成半', '打中以后把对手拉近一格，贴着他的时候多打一成半'],
  shove: ['打中以后把你顶开一格，背后没有地方退就多挨三成', '打中以后把对手顶开一格，背后没有地方退就多挨三成'],
  blink: ['每轮头一回挨打以后，挪到离你两格以外的空地上', '每轮头一回挨打以后，挪到离对手两格以外的空地上'],
  sleep: ['打中三下，你下一轮就少2点行动点', '打中三下，对手就少出一招'],
  boom: ['打中三下就一起发作，掉你一成血', '打中三下就一起发作，多掉对手一截血'],
  latch: ['打中以后缠在你身上，每轮掉固定的血，还手打中一下就松开', '打中以后缠在对手身上，每轮掉固定的血，挨一下打就松开'],
  mirror: ['每轮头一回挨打，把三成还给动手的人'],
  puff: ['每挨一下就胀大一圈，一圈多打一成半，胀满三圈以后下一招全放出来'],
  hide: ['每轮头一下打上去只有一半'],
  recall: ['同一招接着再打上去，只剩一半'],
  haze: ['隔着两格以上打过去，只剩六成'],
  tempo: ['每出到第三招，这一招重八成'],
  pack: ['场上每多一个同伴，多打一成二'],
  stare: ['这一轮你没有挪过位置，就多打三成半', '这一轮对手没有挪过位置，就多打三成半'],
  swell: ['每过一轮多打8%，最多五成'],
  split: ['剩一半血就断成两截，每轮多出一招，往后每招只有六成半', '剩一半血就断成两截，每轮多出一招，往后每招只有六成半'],
  undying: ['头一回倒下，马上带着三成血站起来'],
  burst: ['倒下的时候炸开，周围一格里的人都挨一下'],
  bequest: ['倒下的时候，剩下的同伴里最强的那个多打两成半', '倒下的时候，场上还站着的咒灵多打两成半'],
  tide: ['单数轮多打三成；双数轮少打两成，挨打多疼两成半'],
  rage: ['血越少打得越重，最多重五成'],
  root: ['打中以后把你钉在原地，下一轮走不了路，隔三轮才能再钉一回', '打中以后把对手钉在原地，下一轮走不了路，隔三轮才能再钉一回'],
  omen: ['每到第三轮结束应验一回，掉你一成血；那一轮里打掉一成血就能打断', '每到第三轮结束应验一回，掉对手一大截血'],
  nurse: ['每轮结束给伤得最重的同伴回8%的血，只剩自己就回3%', '每轮结束给你们里头伤得最重的那个治一口'],
  iai: ['你一走到身边就先给你一下，一轮一回', '对手一走到身边就先给他一下，一轮一回'],
  ask: ['单数轮会问你一句话，那一轮你头一个动作要是打过去，就多打四成', '单数轮问对手一句话，打中以后他下一招轻三成'],
  spike: ['地上撒了东西，你每走一格都掉固定的血', '地上撒了东西，对手每走一格都掉固定的血'],
  veil: ['看不出下一招要出什么', '谁都打不准，挨打少两成'],
  escort: ['手下还站着的时候，挨打少四成', '别的咒灵还站着的时候，挨打少四成'],
  flip: ['越重的招打上去越轻，越轻的反而越疼'],
  banner: ['一轮换一个字。风，多出一招。林，打完这一轮回一成血。火，出手重五成。山，挨打只掉三成半，谁也推不动它'],
  feud: ['第六天魔王和沙门信玄同时在场，打一片的招连对方一起打。先倒下的那只会被另一只吞掉，吞完回三成血，每轮多出一招，对方的本事也归它用', '死对头的事先放一边，它眼下只听你的'],
  profane: ['退魔之剑砍上去只是普通一刀，反转外放一点用都没有'],
};
{
  const state = Object.fromEntries(Object.entries(AIL).map(([id, b]) => [b.n, id])), kind = { 斩: 'cut', 打: 'hit', 术: 'art' }, deed = new Set('推 拉 钉 吸 偷 预'.split(' ')), put = { 近: NEAR_BY, 远: FAR_BY, 群: WIDE_BY, 挡: SHIELD_BY };
  globalThis.rite = (id, q, L) => {
    if (q) QUIRK_OF[id] = q; if (!L) return;
    FMOVE[id] = L.map(s => {
      const [a, b, ...r] = s.split('|'), n = a.slice(1), t = r.join('|').trim(), i = t.indexOf('画:');
      for (const g of (i < 0 ? t : t.slice(0, i)).split(/\s+/)) if (g) { if (kind[g]) KIND_OF[n] = kind[g]; else if (state[g]) BUFF_BY[n] = state[g]; else if (deed.has(g)) DEED[n] = g; else put[g]?.add(n); }
      if (i >= 0) LOOKS.push([n, t.slice(i + 2).trim()]); return a + '|' + b;
    });
  };
}
// 队友和放出来的咒灵名字跟当对手的时候不一样，找到同一个人就用同一条
const QSET = {}, QUIRK_WHO = {}, quirkId = id => QUIRK_OF[id] ? id : QUIRK_WHO[id] ??= Object.keys(QUIRK_OF).find(k => FOE[k]?.who === id) || (QUIRK_OF[FOE[id]?.like] ? FOE[id].like : '');
const quirkOf = u => QUIRK_OF[quirkId(u.jar || u.id)] || null, qk = u => QSET[(u.jar || u.id) + (u.ext ? '+' + u.ext : '')] ??= Object.fromEntries([...(quirkOf(u)?.[0] || '').split('+'), ...(u.ext ? QUIRK_OF[u.ext][0].split('+') : [])].filter(Boolean).map(m => [m, 1]));
// 两样要紧的单独列一条，不跟招牌本事挤在一段里
const ASIDE = { profane: '不怕正能量', feud: '死对头' };
const quirkTell = (u, mine) => { const q = quirkOf(u), L = q && q[0].split('+'), say = m => HABIT[m][mine ? HABIT[m].length - 1 : 0]; return q && { n: q[1], d: [q[2], ...L.filter(m => !ASIDE[m]).map(say)].join('。'), more: L.filter(m => ASIDE[m]).map(m => [ASIDE[m], say(m)]) }; };
const quirkEye = (f, u) => u === f ? 'e-me' : f.foes.includes(u) ? 'e-f' + f.foes.indexOf(u) : 'e-p' + f.pals.indexOf(u);
const quirkMates = (f, u) => (f.foes.includes(u) ? foesUp(f).map(i => f.foes[i]) : palsUp(f).map(i => f.pals[i])).filter(q => q !== u);
// 风林火山：一轮换一个字，从第一轮的风开始转。放出来的咒灵从上场那一轮算
const FLAGS = ['风', '林', '火', '山'], FLAG_DO = { 风: '这一轮多出一招', 林: '这一轮打完回一成血', 火: '这一轮出手重五成', 山: '这一轮挨打只掉三成半，谁也推不动它' }, FLAG_HUE = { 风: '#8FE6C8', 林: '#9BD36A', 火: '#FF8A1E', 山: '#D8C08A' };
const flagOf = (f, u, r = f.r) => qk(u).banner ? FLAGS[Math.max(0, r - (u.q0 || 1)) % 4] : '', rooted = (f, u) => pinnedHere(f, u) || flagOf(f, u) === '山';
// 你的招有多重：拿一记拳脚当尺子。别人的看要缓几招
const heftCd = o => o.cd > 1 ? 2.2 : o.cd ? 1.5 : 1, hitKey = (f, s, o) => (s === f ? 'me' : s.id) + o.id;

/* ---------- 打出去、挨进来各乘多少，预告和真打都走这里 ---------- */
function quirkOut(f, u) {
  const q = qk(u); let m = 1 + (u.qb || 0);
  if (q.tempo && u.qn === 2) m *= 1.8; if (q.swell) m *= 1 + Math.min(.5, .08 * Math.max(0, f.r - (u.q0 || 1))); if (q.rage) m *= 1 + .5 * (1 - u.hp / u.hpM);
  if (q.tide) m *= f.r % 2 ? 1.3 : .8; if (q.puff) m *= 1 + .15 * (u.qn || 0); if (q.split && u.qd) m *= .65; if (q.pack) m *= 1 + .12 * quirkMates(f, u).length; if (q.banner && flagOf(f, u) === '火') m *= 1.5; if (q.ask && u.qz === f.r) m *= 1.4;
  return m;
}
const quirkAim = (f, s, t) => { const q = qk(s); return (q.drag && cellGap(s.cell, t.cell) <= 1 ? 1.15 : 1) * (q.stare && t.movedRound !== f.r ? 1.35 : 1); };
function quirkIn(f, t, s, o, heft) {
  const q = qk(t); let m = q.escort && quirkMates(f, t).length ? .6 : 1; if (q.tide && f.r % 2 === 0) m *= 1.25; if (q.banner && flagOf(f, t) === '山') m *= .35; if (o.dom) return m;
  if (q.hide && t.qr !== f.r) m *= .5; if (q.recall && t.ql === hitKey(f, s, o)) m *= .5; if (q.haze && cellGap(s.cell, t.cell) > 1) m *= .6; if (q.veil && t.jar) m *= .8;
  if (q.flip) m *= heft > 2 ? .5 : heft > 1.35 ? .8 : 1.35;
  return m;
}

/* ---------- 打中以后、挨打以后 ---------- */
const lessAP = (f, n) => { f.apLoss = clamp((f.apLoss || 0) + n, -2, 3); };
function quirkHit(K, f, s, t, v, o, x, pop, i) {
  if (!v || t.hp <= 0 || s.hp <= 0) return; const q = qk(s), d = DEED[o.n], hero = t === f, nm = hero ? '你' : t.nm, foe = f.foes.includes(s), n = quirkOf(s)?.[1];
  const heal = h => { h = Math.min(s.hpM - s.hp, Math.round(h * cureBuff(s))); if (h > 0) { s.hp += h; x.push(`${s.nm}回了${h}血`); } }, cry = () => pop.push([quirkEye(f, t), n]);
  const rob = () => { if (hero) { lessAP(f, 1); x.push('你的1点行动点被偷走了，下一轮少1点'); } else if (!foe) { lessAP(f, -1); x.push('偷来1点行动点，下一轮给你用'); } }, pin = () => pinDown(f, t, x), S = foeStats(s.jar || s.id) || evenStats(s.lv || s.F || 1);
  if (d === '推' || d === '拉') shoveBy(f, s, t, d === '推', deedV(S, d, o.way), x); if (d === '钉') pinDown(f, t, x, deedV(S, d, o.way)); if (d === '吸') heal(v * (deedV(S, d, o.way) + .1)); if (d === '快' && !foe && !hero) { lessAP(f, -1); x.push('下一轮你多1点行动点'); } if (d === '偷' && !(q.steal && s.qs !== f.r)) rob();
  if (q.steal && s.qs !== f.r) { s.qs = f.r; rob(); cry(); }
  if (q.devour) { const id = Object.keys(t.bf || {}).find(id => AIL[id].good); if (id) { delete t.bf[id]; x.push(`${nm}身上的${AIL[id].n}被吃掉了`); cry(); if (s.fed !== f.r) { s.fed = f.r; heal(s.hpM * (foe ? .1 : .15)); } } else { const b = setBuff(f, t, 'crack'); if (b) x.push(nm + b); } }
  if (q.drain) { const e = Math.min(t.ce || 0, Math.round((t.ceM || 0) * .06)); if (e) { t.ce -= e; if (!foe && f.ceM) f.ce = Math.min(f.ceM, f.ce + e); x.push(`${nm}被吸走了${e}咒力`); } heal(s.hpM * .04); }
  if (q.drag && cellGap(s.cell, t.cell) > 1) shiftCell(f, s, t, false, x);
  if (q.shove) { const at = t.cell; shiftCell(f, s, t, true, x); if (t.cell === at) { const e = hero ? hurtMe(f, Math.min(f.hp - 1, Math.round(v * .3))) : hurtFoe(t, Math.round(v * .3)); if (e > 0) x.push(`背后没有地方退，${nm}又掉了${e}血`); } }
  if (q.sleep || q.boom) {
    s.qn = (s.qn || 0) + 1; if (s.qn >= 3) {
      s.qn = 0; cry(); if (q.sleep) { if (hero) { lessAP(f, 2); x.push(`${n}发作，你下一轮少2点行动点`); } else if (!foe) { jam(f, i); x.push(`${n}发作，${nm}少出一招`); } }
      if (q.boom) { const e = hero ? hurtMe(f, Math.min(f.hp - 1, Math.round(f.hpM * .1))) : hurtFoe(t, Math.round(t.hpM * (foe ? .1 : .045))); if (e > 0) x.push(`${n}一起发作，${nm}又掉了${e}血`); }
    }
  }
  if (q.latch && !s.qn) { s.qn = 1; s.qt = hero ? -1 : i; x.push(`${s.nm}缠在了${nm}身上`); cry(); }
  if (q.root && pin()) cry();
  if (q.ask && !foe && f.r % 2 && s.qs !== f.r) { s.qs = f.r; t.weak = Math.min(t.weak ?? 1, .7); x.push(`${nm}没有接上话，下一招轻三成`); cry(); }
}
// still 是说动手的人快得它来不及躲开
function quirkHurt(K, f, t, s, v, o, x, pop, still) {
  if (!v) return; const q = qk(t), hero = s === f, fresh = t.qr !== f.r, n = quirkOf(t)?.[1]; t.qr = f.r; if (o) t.ql = hitKey(f, s, o); if (!n) return;
  if (q.latch && t.qn) { t.qn = 0; if (t.hp > 0) x.push(`${t.nm}挨了一下，松开了`); }
  if (q.puff && t.hp > 0) { t.qn = Math.min(3, (t.qn || 0) + 1); pop?.push([quirkEye(f, t), `${n}×${t.qn}`]); }
  if (o?.dom) return; if (q.hide && fresh) x.push(`${n}挡掉了一半`);
  if (q.mirror && fresh && s.hp > 1) { let e = Math.min(s.hp - 1, Math.round(s.hpM * .12), Math.max(1, Math.round(v * .3))); if (hero) e = hurtMe(f, e); else s.hp -= e; if (e) { x.push(`${n}把${e}血还给了${hero ? '你' : s.nm}`); pop?.push([quirkEye(f, s), n]); } }
  if (q.blink && fresh && !still && t.hp > 0 && !pinnedHere(f, t)) {
    const busy = busyCells(f), c = battleTiles.filter(j => !busy.has(j) && cellGap(j, s.cell) > 2).sort((a, b) => cellGap(a, t.cell) - cellGap(b, t.cell) || a - b)[0];
    if (c !== undefined) { t.cell = c; x.push(`${t.nm}一晃就不在原地了`); pop?.push([quirkEye(f, t), n]); }
  }
}
// 一招出完：数拍子的往前数一下，憋着气的放掉
function quirkDone(f, s, o, x) { const q = qk(s); if (!o.base || s.hp <= 0) return; if (q.tempo) { if (s.qn === 2) x.push('攒够了三下，这一招格外重'); s.qn = ((s.qn || 0) + 1) % 3; } if (q.puff && s.qn >= 3) { s.qn = 0; x.push('憋着的那口气全放了出来'); } }
// 单数轮的问话：你头一个动作是打过去，还是先干别的
const quirkAsk = (f, o, T, x) => f.foes.forEach((u, i) => { if (!(u.hp > 0) || !(f.r % 2) || u.qa === f.r || !qk(u).ask) return; u.qa = f.r; if (o.base && T.includes(i)) { u.qz = f.r; x.push(`${u.nm}的话你没有接，这一轮出手更狠`); } else x.push(`你先接了${u.nm}的话`); });
// 走路：踩到撒在地上的东西，或者走到会先动手的人身边。放出去的咒灵走路不用管
function quirkWalk(K, f, u, from, n, x) {
  const hero = u === f; if (!hero && !f.foes.includes(u)) return; const nm = hero ? '你' : u.nm; tread(f, u, trail(f, u, from, u.cell), x); if (u.hp <= 0) return;
  for (const [s, i] of hero ? foesUp(f).map(i => [f.foes[i], i]) : palsUp(f).map(i => [f.pals[i], i])) {
    const q = qk(s), k = quirkOf(s)?.[1], hurt = (v, t) => { v = Math.min(u.hp - 1, Math.max(1, Math.round(v))); if (v > 0 && (v = hero ? hurtMe(f, v) : hurtFoe(u, v))) x.push(t + v + '血'); };
    if (q.spike && n > 0) hurt(dotOf(hero ? s.F : s.lv) * .5 * n, `${nm}踩到${k}，掉了`);
    if (q.iai && s.qi !== f.r && cellGap(from, s.cell) > 1 && cellGap(u.cell, s.cell) < 2) {
      s.qi = f.r; if (hero && wallUp(f)) { x.push(`${s.nm}先动了手，可是停在了你面前一寸`); continue; }
      hurt(hero ? (K.foes[i].his.find(o => o.spare)?.base || worth(s.F)) * .75 * soak(K, f, s, { n: k }) : (K.pal(s)[0]?.base || worth(s.lv) * .5) * .75, `${s.nm}抢在前头动了手，${nm}掉了`);
    }
  }
}

// 死对头：打一片的招不管里头站着谁，另一只在那儿也照样挨
const FEUD = .6, FOIL = { maou: 'shingen', shingen: 'maou' };
function feudHit(K, f, u, o, area, base, hits, x, pop) {
  if (!qk(u).feud || !area?.area || o.dom) return;
  for (const j of foesUp(f)) {
    const q = f.foes[j]; if (q === u || !qk(q).feud || !area.cells.includes(q.cell)) continue;
    const v = hurtFoe(q, Math.max(1, Math.round(base * FEUD * quirkIn(f, q, u, o, heftCd(o))))); if (v) { hits.push({ i: j, v }); pop.push(['e-f' + j, '误伤']); x.push(`${q.nm}也在里头，跟着掉了${v}血`); }
  }
}

/* ---------- 一轮结束、倒下的时候 ---------- */
function quirkBell(K, f, rec) {
  for (const i of foesUp(f)) {
    const u = f.foes[i], q = qk(u), n = quirkOf(u)?.[1], say = (d, hits = [], y = [], t = 9, risen = 0) => rec({ by: 'foe', i, mute: 1, n, d, k: 'tick', t, x: y, risen }, hits); if (f.hp <= 0) return;
    if (q.latch && u.qn && !wallUp(f)) { const y = [], v = hurtMe(f, Math.max(1, Math.round(dotOf(u.F) * 1.3))); say(`${u.nm}还缠在你身上`, [{ me: 1, v }], y, 9, rose(f, y)); }
    if (q.banner) {
      const y = [], k = flagOf(f, u, f.r + 1); if (flagOf(f, u) === '林') { const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * .1 * cureBuff(u))); if (h > 0) { u.hp += h; y.push(`回了${h}血`); } }
      rec({ by: 'foe', i, mute: 1, n: k, d: `${u.nm}背后的旗翻到了“${k}”，${FLAG_DO[k].replace('这一轮', '下一轮')}`, k: 'tick', fx: 'fourflags', how: { k }, mum: 1, ms: 1000, t: 10, x: y }, []);
    }
    if (q.omen && f.r % 3 === 0) { if ((u.qh ?? u.hpM) - u.hp >= u.hpM * .1) say(`${u.nm}这一轮挨得太重，${n}没有应验`, [], [], 5); else say(`${n}应验在了你身上`, [{ me: 1, v: hurtMe(f, Math.min(f.hp - 1, Math.round(f.hpM * .1))) }]); }
    if (q.nurse) { const m = quirkMates(f, u).filter(w => w.hp < w.hpM).sort((a, b) => a.hp / a.hpM - b.hp / b.hpM)[0] || (quirkMates(f, u).length ? null : u), h = m ? Math.min(m.hpM - m.hp, Math.round(m.hpM * (m === u ? .03 : .08) * cureBuff(m))) : 0; if (h > 0) { m.hp += h; say(`${m === u ? '自己' : m.nm}的伤口合上了一些`, [], [`回了${h}血`], 5); } }
  }
  for (const i of palsUp(f)) {
    const p = f.pals[i], q = qk(p), n = quirkOf(p)?.[1], u = f.foes[q.latch ? p.qt : f.at], hit = (v, d) => rec({ by: 'pal', i, mute: 1, n, d, k: 'tick', t: 9 }, [{ i: f.foes.indexOf(u), v: hurtFoe(u, Math.max(1, Math.round(v))) }]);
    if (q.banner && flagOf(f, p) === '林') { const h = Math.min(p.hpM - p.hp, Math.round(p.hpM * .1)); if (h > 0) { p.hp += h; rec({ by: 'pal', i, mute: 1, n, d: `${p.nm}的伤口合上了一些`, k: 'tick', fx: 'heal', t: 5, x: [`回了${h}血`] }, []); } }
    if (q.latch && p.qn && u?.hp > 0) hit(dotOf(p.lv) * 1.3, `${p.nm}还缠在${u.nm}身上`); if (q.omen && f.r % 3 === 0 && u?.hp > 0) hit(Math.min(u.hpM * .06, dotOf(p.lv) * 3), `${n}应验在了${u.nm}身上`);
    if (q.nurse) { const m = [f, ...palsUp(f).map(j => f.pals[j]).filter(w => !isDoll(w))].sort((a, b) => a.hp / a.hpM - b.hp / b.hpM)[0], h = Math.min(m.hpM - m.hp, Math.round(m.hpM * (m === f ? .04 : .1))); if (h > 0) { m.hp += h; rec({ by: 'pal', i, mute: 1, n, d: `${m === f ? '你' : m.nm}的伤口合上了一些`, k: 'tick', fx: 'heal', t: 5, x: [`回了${h}血`] }, []); } }
  }
  for (const u of f.foes) u.qh = u.hp;
}
// 对手倒下的那一刻，还有掉到一半血的那一刻
function quirkFall(K, f, log) {
  f.foes.forEach((u, i) => {
    const q = qk(u), n = quirkOf(u)?.[1], x = [], hits = [], pop = [['e-f' + i, n]], say = d => { if (log) log.push({ by: 'foe', i, mute: 1, n, d, k: 'tick', t: 9, x, hits, pop, s: mark(f) }); }; if (!n || u.off || u.ate) return;
    if (u.hp > 0) { if (q.split && !u.qd && u.hp * 2 <= u.hpM) { u.qd = 1; u.m++; x.push('往后每轮多出一招，每招只有六成半'); say(`${u.nm}断成了两截，各打各的`); } return; }
    if (q.undying && !u.qd) { u.qd = 1; u.hp = Math.max(1, Math.round(u.hpM * .3)); u.bf = {}; u.dom = 0; say(quirkOf(u)[3]?.up || `${u.nm}倒下去又站了起来`); retarget(f); return; }
    if (u.qf) return; u.qf = 1;
    let w = q.feud && !u.ext && f.foes.find(w => w !== u && qk(w).feud && !w.ext && !w.qf && !w.off && !w.ate);
    if (w) {
      // 一招把两只都打倒了，就看谁先张嘴，轮着来
      const both = w.hp <= 0; let v = u; if (both && f.r % 2) { [v, w] = [w, v]; w.qf = 0; v.qf = 1; }
      const a = f.foes.indexOf(v), j = f.foes.indexOf(w), k = quirkOf(v)[1], h = Math.min(w.hpM - Math.max(0, w.hp), Math.round(w.hpM * .3)); w.hp = Math.max(0, w.hp) + h; w.ext = quirkId(v.id); w.m++; w.ce = Math.min(w.ceM, w.ce + Math.round(w.ceM * .4)); f.at = j;
      if (log) log.push({ by: 'foe', i: a, mute: 1, n: '吞', d: `${both ? `两只一起倒了下去，${w.nm}还剩最后一口气，张嘴` : w.nm}把${v.nm}整个吞了下去，${k}从这一刻起归它用`, k: 'tick', fx: 'soulgulp', ms: 1300, t: 12, x: [h > 0 ? `回了${h}血，往后每轮多出一招` : '往后每轮多出一招'], hits: [{ i: j, v: 0 }], pop: [['e-f' + j, k]], s: mark(f) }); return;
    }
    if (q.burst) {
      const near = w => w.cell !== undefined && cellGap(w.cell, u.cell) < 2, W = worth(u.F);
      if (near(f) && !wallUp(f)) { const v = hurtMe(f, Math.min(f.hp - 1, Math.round(f.hpM * .2), Math.max(1, Math.round(W * 1.05 * soak(K, f, u))))); if (v) hits.push({ me: 1, v }); }
      for (const j of palsUp(f)) { const p = f.pals[j]; if (!near(p)) continue; hits.push({ p: j, v: wound(p, Math.max(1, Math.round(W * .6 * K.foes[i].soft)), null, x, pop, 'e-p' + j, true) }); if (p.hp <= 0) fallen(f, p, x); }
      for (const j of foesUp(f)) if (near(f.foes[j])) hits.push({ i: j, v: hurtFoe(f.foes[j], Math.round(W * .8)) });
      if (hits.length) say(`${u.nm}倒下的地方炸开了`);
    }
    if (q.bequest) { const w = quirkMates(f, u).sort((a, b) => b.F - a.F)[0]; if (w) { w.qb = (w.qb || 0) + .25; pop.push([quirkEye(f, w), n]); say(`${w.nm}接过了${u.nm}剩下的力气，往后多打两成半`); } }
  });
}
// 你放出来的倒下。返回真的就是又站起来了
function quirkGone(f, p, x) {
  const q = qk(p), n = quirkOf(p)?.[1]; if (!n) return false;
  if (q.undying && !p.qd) { p.qd = 1; p.hp = Math.max(1, Math.round(p.hpM * .3)); x.push(quirkOf(p)[3]?.up || `${p.nm}倒下去又站了起来`); return true; }
  if (q.burst) for (const i of foesUp(f)) if (cellGap(f.foes[i].cell, p.cell) < 2) x.push(`${p.nm}炸开，${f.foes[i].nm}掉了${hurtFoe(f.foes[i], Math.max(1, Math.round(worth(p.lv) * .9)))}血`);
  if (q.bequest) for (const w of quirkMates(f, p)) if (w.jar) { w.qb = (w.qb || 0) + .25; x.push(`${w.nm}往后多打两成半`); }
  return false;
}
// 放出来的掉到一半血，断成两截：接下来每轮再跟一招
const quirkSplit = (p, x) => { if (qk(p).split && !p.qd && p.hp > 0 && p.hp * 2 <= p.hpM) { p.qd = 1; p.twice = 1; x.push(`${p.nm}断成了两截，往后每轮出两招`); } };

/* ---------- 写在眼睛旁边的几个字 ---------- */
const DEED_TIP = { 推: '顶开1格', 拉: '拽近1格', 钉: '钉住一轮', 吸: '吸血三成', 偷: '偷1行动点', 预: '下轮末落下' };
// u0 是场上那个人，u 是那一刻的样子，r 是第几轮。short 是人多的时候只写一两个字
function quirkShow(u0, u, r, short) {
  const q = qk(u0), n = quirkOf(u0)?.[1]; if (!n || !(u.hp > 0)) return []; const L = [], k = u.qn || 0, W = '#FFD9A0', H = '#FF8A1E', B = '#A9BBFF', a = short ? n[0] : n, put = (t, c) => L.push([a + t, c]), ready = u.qr !== r;
  if (q.tempo) k === 2 ? put(short ? '重' : ' 下一招重', H) : put(`${k}/3`, W); if ((q.puff || q.sleep || q.boom) && k) put(short ? k : `${k}/3`, k > 1 ? H : W); if (q.latch && k) put(short ? '缠' : ' 缠着你', H);
  if (q.tide) put(r % 2 ? '涨' : '落', r % 2 ? H : B); if ((q.hide || q.mirror || q.blink) && ready) put('', B); if (q.omen) put(r % 3 ? `还有${3 - r % 3}轮` : short ? '应' : ' 本轮末', r % 3 ? W : H);
  if (q.ask && r % 2) u.qz === r ? put(short ? '怒' : ' 发火了', H) : u.qa !== r && put('？', W); if (q.undying && !u.qd) put('', B); if (q.banner) { const a = FLAGS.indexOf(flagOf({ r }, u0)); L.push([short ? FLAGS[a] : `${FLAGS[a]}，下轮${FLAGS[(a + 1) % 4]}`, FLAG_HUE[FLAGS[a]]]); } if (q.swell && r > 1) put(`+${Math.min(50, 8 * (r - 1))}%`, r > 4 ? H : W); if (u.qb) L.push([`+${Math.round(u.qb * 100)}%`, H]);
  return L;
}
