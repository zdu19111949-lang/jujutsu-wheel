// 束缚，还有对手和队友身上的术式机制

/* ---------- 束缚 ---------- */
// 拿一样东西换另一样，当场生效，一场最多立两道，一轮只能立一道，立了就收不回来。need 是什么时候才立得了
const VOW_MAX = 2, VOWS = [
  { id: 'tell', n: '公开术式', t: 10, tg: '术式+30%', d: '把自己的术式从头到尾讲给了对手听', say: '术式的招重30%，对手打你也重10%', need: K => K.art },
  { id: 'life', n: '拿命来换', t: 11, tg: '全部+50%', d: '拿自己的命做了抵押', say: '血的上限当场少25%，往后每一招都重50%', need: () => 1 },
  { id: 'one', n: '全押一招', t: 12, tg: '下招2.5倍', d: '把后面两轮全押在了下一招上', say: '下一招重一倍半，打完以后术式熔断两轮', need: K => K.art },
  { id: 'late', n: '先收着打', t: 9, tg: '四轮后+50%', d: '答应自己先收着打，过了时间再动真格', say: '第四轮之前轻15%，从第四轮起重50%', need: (K, f) => roundsOf(f) < 3 },
  { id: 'heal', n: '不再疗伤', t: 9, tg: '咒力省一半', d: '发誓这一场再也不管身上的伤', say: '回血的招全都用不了，出招的咒力省一半，每一招重15%', need: K => K.mine.some(o => o.heal && !o.help) && !K.zero },
  { id: 'dom', n: '放弃领域', t: 10, tg: '全部+20%', d: '发誓这一场不开领域', say: '这一场开不了领域，每一招重20%', need: (K, f) => K.mine.some(o => o.dom) && !f.dom },
  { id: 'open', n: '不设防', t: 10, tg: '多出一招', d: '把防备全放了下来', say: '挨打重25%，从下一轮起每一轮多出一招', need: () => 1 },
], VOW = Object.fromEntries(VOWS.map(v => [v.id, v]));
const sworn = (f, id) => f.vow?.[id] || 0, vowsOf = f => VOWS.filter(v => sworn(f, v.id));
const vowBlock = (K, f, o) => sworn(f, o.vow) ? '立下了' : vowsOf(f).length >= VOW_MAX ? '最多立两道' : f.vowR === f.r ? '下一轮再立' : !VOW[o.vow].need(K, f) ? '-' : '';
const vowHit = (f, o) => !f.vow ? 1 : (sworn(f, 'tell') && o.tech ? 1.3 : 1) * (sworn(f, 'life') ? 1.5 : 1) * (sworn(f, 'one') === 1 ? 2.5 : 1) * (sworn(f, 'late') ? roundsOf(f) > 3 ? 1.5 : .85 : 1) * (sworn(f, 'dom') ? 1.2 : 1) * (sworn(f, 'heal') ? 1.15 : 1);
const vowTake = f => !f.vow ? 1 : (sworn(f, 'tell') ? 1.1 : 1) * (sworn(f, 'open') ? 1.25 : 1), vowCost = f => sworn(f, 'heal') ? .5 : 1;
function swear(K, f, o, log, e) {
  const v = VOW[o.vow]; f.vow = { ...f.vow, [o.vow]: 1 }; f.vowR = f.r;
  if (o.vow === 'life') { f.hpM = Math.round(f.hpM * .75); f.hp = Math.min(f.hp, f.hpM); } if (o.vow === 'open') f.n++;
  if (log) log.push({ ...e, vow: 1, hits: [], x: [v.say], s: mark(f) });
}
const vowMoves = (c, add) => VOWS.forEach(v => add('v_' + v.id, v.n, v.d, 0, { k: 'vow', vow: v.id, free: 1, cd: 0, cost: 0, t: v.t, gi: 5 + (c.arts || []).length }));
// 真正的大战里，厉害的术师打到只剩四成血也会立束缚
function foeVow(K, f, i, log) {
  const u = f.foes[i]; if (u.vow || !f.big || f.kill < 2 || u.F < 10 || CURSED.has(u.id) || K.foes[i].zero || u.off || u.next || u.hp <= 0 || u.hp > u.hpM * .4) return; u.vow = 1;
  if (log) log.push({ by: 'foe', i, vow: 1, n: '立下束缚', d: '把防备全放了下来，换了力气', k: 'rise', t: 11, x: ['往后他出手重20%，挨打也重20%'], hits: [], pop: [], s: mark(f) });
}

/* ---------- 对手和队友的术式 ---------- */
// 打中几下攒几层，攒满了发作。do：stun 少出一招，pop 炸一下，dot 每轮掉血，leech 边打边回血，ramp 越打越重，seal 封术式，cap 削血的上限，fry 烧咒力，heavy 下一招变轻，jack 攒满了大回血，swap 隔一轮能让一招落空
const FART = {
  uraume: { n: '冰封', max: 3, do: 'stun', say: '被冻在了原地' }, toge: { n: '咒言', max: 3, do: 'stun', say: '身子不听使唤' }, naobito: { n: '定帧', max: 3, do: 'stun', say: '僵成了一张画' }, nanako: { n: '快门', max: 3, do: 'stun', say: '手脚动不了' },
  nobara: { n: '钉子', max: 3, do: 'pop', v: .1, say: '身上的钉子一起炸开' }, nanami: { n: '弱点', max: 3, do: 'pop', v: .1, say: '七三分的那一点被狠狠砍中' }, kashimo: { n: '电荷', max: 3, do: 'pop', v: .12, say: '积攒的电荷变成雷劈了下来' },
  jogo: { n: '灼烧', max: 3, do: 'dot', v: .016 }, kurourushi: { n: '虫蛀', max: 3, do: 'dot', v: .014 }, choso: { n: '血毒', max: 3, do: 'dot', v: .014 }, eso: { n: '朽', max: 4, do: 'dot', v: .014 }, kechizu: { n: '朽', max: 4, do: 'dot', v: .014 }, junpei: { n: '毒', max: 3, do: 'dot', v: .012 }, kamoN: { n: '血毒', max: 3, do: 'dot', v: .01 }, hoso: { n: '疱疮', max: 4, do: 'dot', v: .014 },
  hanami: { n: '吸血', do: 'leech', v: .025 }, maou: { n: '夺走', do: 'leech', v: .03 }, naoya: { n: '加速', max: 4, do: 'ramp', v: .06 }, yuki: { n: '质量', max: 4, do: 'ramp', v: .06 }, yuji: { n: '手感', max: 4, do: 'ramp', v: .05 },
  mahito: { n: '改造', max: 5, do: 'cap', v: .025 }, higuruma: { n: '罪证', max: 3, do: 'seal' }, dagon: { n: '呛水', do: 'fry', v: .05 }, kenjaku: { n: '重力', max: 3, do: 'heavy' }, hakari: { n: '连庄', max: 4, do: 'jack', v: .14 }, todo: { n: '换位', do: 'swap' }, uro: { n: '天幕', do: 'swap' },
};
const fartOf = id => FART[FOE[id]?.who] || FART[id] || FART[FOE[id]?.like], fartTell = r => ({ stun: `打中${r.max}下，你下一轮少2点行动点，换成队友打对手就是少出一招`, pop: `打中${r.max}下炸一次`, dot: `每打中一下叠一层，每一轮掉固定的血，最多${r.max}层`, leech: '每打中一下给自己回血', ramp: `每打中一下就更重一点，最多${r.max}层`, seal: `打中${r.max}下，封住术式一轮`, cap: `每打中一下，血的上限就少一点，最多${r.max}回`, fry: '每打中一下烧掉一点咒力', heavy: `打中${r.max}下，下一招变轻`, jack: `打中${r.max}下，给自己回一大口血`, swap: '每隔一轮，能让冲着他来的一招落空' })[r.do];
const foeRamp = u => { const r = u.fc ? fartOf(u.id) : 0; return r?.do === 'ramp' ? 1 + r.v * u.fc : 1; };
// 对手打中你以后
function foeCore(K, f, i, x, pop) {
  const u = f.foes[i], r = fartOf(u.id); if (!r || r.do === 'swap' || f.hp <= 0 || u.hp <= 0) return;
  if (r.do === 'leech') { const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * r.v)); if (h > 0) { u.hp += h; x.push(`${u.nm}趁机回了${h}血`); } return; }
  if (r.do === 'fry') { const d = Math.min(f.ce, Math.round(f.ceM * r.v)); if (d) { f.ce -= d; x.push(`你被呛掉了${d}咒力`); } return; }
  if (r.do === 'seal' && !K.art) return; const was = u.fc || 0; u.fc = was + 1;
  if (r.do === 'cap') { if (was >= r.max) { u.fc = r.max; return; } const d = Math.round(f.hpM * r.v); f.hpM -= d; f.hp = Math.min(f.hp, f.hpM); x.push(`你的灵魂被捏变了形，血的上限少了${d}`); return; }
  if (u.fc < r.max) return; if (r.do === 'ramp' || r.do === 'dot') { u.fc = r.max; return; } u.fc = 0; pop.push(['e-me', r.n]);
  if (r.do === 'stun') { lessAP(f, 2); x.push(`你${r.say}，下一轮少2点行动点`); }
  if (r.do === 'pop') x.push(`你${r.say.replace(/^身上/, '身上')}，又掉了${hurtMe(f, Math.max(1, Math.min(f.hp - 1, Math.round(f.hpM * r.v))))}血`);
  if (r.do === 'seal') { f.burn = Math.max(f.burn, 1); x.push('罪证凑齐了，你的术式被没收了一轮'); }
  if (r.do === 'heavy') { f.fguard = Math.min(f.fguard, .7); x.push('重力压得你抬不起手，下一招轻30%'); }
  if (r.do === 'jack') { const h = Math.min(u.hpM - u.hp, Math.round(u.hpM * r.v)); u.hp += h; x.push(`${u.nm}中了大奖，一口气回了${h}血`); }
}
// 队友打中对手以后
function palCore(f, p, i, x, pop) {
  const r = FART[p.id], u = f.foes[i]; if (!r || !(u?.hp > 0)) return; const heal = v => { const h = Math.min(p.hpM - p.hp, Math.round(p.hpM * v)); if (h > 0) { p.hp += h; x.push(`${p.nm}回了${h}血`); } };
  if (r.do === 'leech') return heal(r.v * 2); if (r.do === 'fry') { u.ce = Math.max(0, u.ce - Math.round(u.ceM * r.v)); return; }
  if (r.do === 'swap') { if (f.r % 2) return; f.guard = Math.min(f.guard, .6); x.push(`${p.nm}随时准备换位，你下一次挨打少40%`); return; }
  p.fc = Math.min(r.max, (p.fc || 0) + 1); if (r.do === 'dot') { u.searV = Math.max(u.searN ? u.searV : 0, Math.round(dotOf(p.lv) * .8 * p.fc)); u.searN = 2; return; }
  if (r.do === 'ramp' || p.fc < r.max) return; p.fc = 0; pop.push(['e-f' + i, r.n]);
  if (r.do === 'stun') { jam(f, i); x.push(`${u.nm}${r.say}，少出一招`); } if (r.do === 'pop') x.push(`${u.nm}${r.say}，又掉了${hurtFoe(u, Math.round(u.hpM * .045))}血`); if (r.do === 'seal') { scorch(u, 1); x.push(`${u.nm}的术式被没收了一轮`); }
  if (r.do === 'heavy') { u.weak = Math.min(u.weak, .7); x.push(`${u.nm}被重力压住，下一招轻30%`); } if (r.do === 'jack') heal(.25); if (r.do === 'cap') { u.weak = Math.min(u.weak, .8); }
}
const palRamp = p => { const r = FART[p.id]; return r?.do === 'ramp' && p.fc ? 1 + r.v * p.fc : 1; };
// 留在你身上的那些，每一轮掉一次血；会换位的人隔一轮缓过来一次
function fartBell(K, f, rec) {
  for (const i of foesUp(f)) { const u = f.foes[i], r = fartOf(u.id); if (r?.do !== 'dot' || !u.fc || f.hp <= 0) continue; const x = [], v = hurtMe(f, Math.max(1, Math.round(dotOf(u.F) * r.v / .015 * u.fc))), risen = rose(f, x); rec({ by: 'foe', i, mute: 1, n: r.n, d: `${r.n}还留在你身上`, k: 'tick', t: 9, x, risen }, [{ me: 1, v }]); }
}
const readySwap = f => f.foes.forEach(u => { if (u.hp > 0 && fartOf(u.id)?.do === 'swap' && f.r % 2 === 0) u.clap = 1; });
const clapped = (f, o, i, T) => !!f.foes[i].clap && T.length < 2 && !o.dom && !o.fire && !o.need;
// 第六天魔王自己的三招：盖印、放火、把别人的东西拿来享用。把找上门的沙门信玄吞了以后再多三招
const MAOU = [['三段击', '抬手一挥，三排火枪轮着开火，枪声连成了一片', 1.3, { wide: 1, cd: 1, t: 10 }], ['火烧比叡山', '抬手一指，脚下的整座山都烧了起来', 1.75, { wide: 1, sear: .22, cd: 2, t: 11 }], ['他化自在', '把对手身上的力气拿来自己享用', .95, { drain: .1, weak: .75, cd: 1, t: 10 }],
 ['压切长谷部','贴到对手面前一刀压了下去，连防御一起切开了',1.22,{k:'cut',pierce:1,cd:1,t:10}],
 ['黑甲突骑','披上黑甲，骑着马笔直地撞了过去',1,{cd:2,t:10}],
 ['天下布武','把朱印按在地上，足轻和武家的怨灵从旗子中间列着队走了出来',1.9,{k:'dom',dom:1,den:'maou',inv:0,wide:1,cd:5,t:12,full:'领域展开·天下布武'}]
];
const ATE_MONK = '把沙门信玄吞了下去', MAOU2 = [['赤备冲阵', '军配扇往前一指，影子里冲出一队红甲骑兵', 1.5, { wide: 1, cd: 2, t: 10 }], ['不动金缚', '左手的绳子一抖，把对手从头到脚捆在了原地', 1.05, { cd: 1, t: 10 }], ['魔佛合掌', '一只红手一只青手从两边合过去，把对手夹在了正中间', 1.7, { wide: 1, cd: 2, t: 11 }]];
