// 各走各的路：咒灵靠恐惧、吞噬和蜕变长本事，会咒术科学的人做实验，从前玩过的角色也在这个世界里，还有大战前的准备、记仇的对手和留下来的伤

/* ---------- 通用 ---------- */
const chanceOf = (c, tag, p) => hash([c.st.seed, c.st.i, tag].join('|')) % 1000 < p * 10;
const V_ID = ['body', 'out', 'ctl', 'cap', 'eff', 'fight'];
// 没有名字的那些，按强弱排，什么场面都放得进去。G 是总监部派来的人
const PLAIN = { K: 'g3 g2 g1h g1 sg sg2 sg3 sg4', D: 'thug curser1 curserS cu2 cu3', S: 's3 s2 s1 so2 so3 so4', G: 's2 s1 so2 warden so4' };
// 从某一类人里挑实力最接近的，dl 是比你高出多少。plain 只从没有名字的里头挑，写明了对手是什么样子的时候用
function near(c, key, dl = 0, plain) {
  if (plain || !POOL[key]) return PLAIN[key].split(' ').sort((a, b) => Math.abs(fpow(FOE[a]) - c.power - dl) - Math.abs(fpow(FOE[b]) - c.power - dl))[0];
  const L = poolOf(c, key).filter(id => { const w = FOE[id].who; return !w || !good(c, w) && !buried(c, w) && !unwoken(c, w); }), at = c.power + dl;
  const S = [...new Set(L)].sort((a, b) => Math.abs(fpow(FOE[a]) - at) - Math.abs(fpow(FOE[b]) - at)).slice(0, 3); return S[hash([c.st.seed, key].join()) % S.length] || 'g1';
}
const pathJob = (c, x) => doEvent(c, { t: 8, kill: 1, job: 1, ...x });
// 另外学来的招，最多带四招，满了把最弱的换掉
const EXTRA = 4;
// 只能学会招式，不能从招式名凭空获得式神。
const needsShadow = n => ['玉犬·浑','不知井底','满象·喷水','八种式神','颚吐','嵌合兽','一起扑上去'].includes(n) || SHIKI.some(q => q.n === n);
function gainMove(c, m) {
  if (needsShadow(m.n)) return false;
  c.extra ||= []; if (c.extra.some(x => x.n === m.n)) return false; if (c.extra.length >= EXTRA) { const low = c.extra.reduce((a, b) => b.p < a.p ? b : a); if (low.p >= m.p) return false; c.extra.splice(c.extra.indexOf(low), 1); note(c, `你把${low.n}忘在了脑后。`); }
  c.extra.push(m); note(c, `从现在起你会用${m.n}了。`, 'up'); return true;
}
const HEFT_IN = { 1: .7, 2: 1.05, 3: 1.45, 4: 2, D: 2 };
// 从对手身上弄来的一招
function moveFrom(c, id) {
  const L = (FMOVE[moveKey(c, id)] || []).filter(x => /^[234]/.test(x) && !FSHIELD.has(x.slice(1).split('|')[0]) && !/^4开|反转术式|再生/.test(x)).map(x => ({ n: x.slice(1).split('|')[0], p: HEFT_IN[x[0]] })).filter(m => !needsShadow(m.n) && !(c.extra || []).some(e => e.n === m.n));
  if (!L.length) return null; const m = L.sort((a, b) => b.p - a.p)[hash([c.st.seed, id].join()) % Math.min(2, L.length)]; return { ...m, d: `使出从${foeOf(c, id).nm}那里得来的${m.n}` };
}
const topStat = (c, id) => V_ID.map((k, i) => ({ k, v: FOE[id].v[i] })).filter(o => canUp(c, o.k)).sort((a, b) => b.v - a.v)[0]?.k;

/* ---------- 咒灵：恐惧 ---------- */
const FEARS = [
  { id: 'earth', n: '大地', t: 9, w: 12, up: ['body', 'out'], d: '地震和山崩埋掉过太多人，他们最后想的东西聚到一起，就有了你。', say: ['你让一条街的地砖连着响了三个晚上，住户都搬去了亲戚家。', '你把山脚的路面弄出一道裂口，电视台来拍了两天。'] },
  { id: 'sea', n: '海', t: 9, w: 12, up: ['cap', 'body'], d: '没有回来的渔船、被浪卷走的人，岸上的人提起海就睡不着，你从那里爬了出来。', say: ['你在防波堤底下学人说话，钓鱼的人收了竿子，再也没有来过。', '退潮以后，沙滩上多了一圈没有来处的脚印，照片传得到处都是。'] },
  { id: 'plague', n: '疫病', t: 8, w: 10, up: ['eff', 'ctl'], d: '一家人接一家人地倒下，没有人知道是什么缘故，你就在他们的猜测里长大。', say: ['你挨家挨户在门上留下一个黑手印，第二天整条巷子都在熬药。', '你在井边坐了一夜，村里人宁可走五里路去别处打水。'] },
  { id: 'night', n: '黑夜', t: 7, w: 14, up: ['ctl', 'fight'], d: '小孩不敢看床底，大人不敢回头，你在每一间关了灯的屋子里都待过。', say: ['你一盏一盏地掐灭巷子里的灯，有个人把钥匙掉在了地上，没有敢捡。', '你站在别人家的窗帘后面，天亮之前什么都没有做，第二天那家人换了锁。'] },
  { id: 'mind', n: '人心', t: 10, w: 8, up: ['ctl', 'eff'], d: '人最怕的一直都是别人。骗过人的、被人骗过的，心里想的东西都流到了你这里。', say: ['你给一栋楼里的每户人写了同一封信，说邻居在盯着你，楼道里从此没有人打招呼。', '你扮成失踪的人回家敲门，全家没有一个人敢去开。'] },
  { id: 'fire', n: '火', t: 9, w: 12, up: ['out', 'eff'], d: '烧掉的房子、没有跑出来的人，灰还热着的时候，你睁开了眼睛。', say: ['你让一间空屋子每天半夜自己亮起来，消防车来过七回。', '你在集市的布棚上留下一串焦黑的手印，摊主们连夜撤了摊。'] },
  { id: 'death', n: '死', t: 10, w: 8, up: ['cap', 'out'], d: '每个人都怕，没有一个人躲得过。你生下来就比别的咒灵安静。', say: ['你在病房门口数床号，数到哪张，哪张的人就吵着要转院。', '你跟在送葬的队伍最后面走了一路，队伍里的人都说多出来一个。'] },
  { id: 'bug', n: '虫', t: 6, w: 12, up: ['fight', 'body'], d: '翻开石头的那一下，枕头底下的那一下，几百年里数不清的尖叫把你拼了出来。', say: ['你住进一栋公寓的墙里，每户人家半夜都听见沙沙的声音。', '你从水龙头里探出半截身子，看见的人把整间厨房都封了起来。'] },
];
const FEAR = Object.fromEntries(FEARS.map(f => [f.id, f])), isK = c => c.kind?.id === 'curse';
const fearStep = c => ({ key: 'fear', title: '你生自什么恐惧', btn: '看生自什么恐惧', ms: .9, ask: '往后怕它的人越多，你就越强。', list: FEARS.map(f => ({ id: f.id, n: f.n, t: f.t, w: f.w, d: f.d })), put: o => { const f = FEAR[o.id]; c.fear = f.id; c.fame ||= 0; note(c, `你生自人们对${f.n}的恐惧。${f.d}`, 'up'); apply(c, { [f.up[0]]: 1 }); } });
function rumorStep(c) {
  const f = FEAR[c.fear], m = c.fame || 0;
  return { key: 'rumor', title: '传闻散开了没有', btn: '看传闻散开没有', ms: .6, ask: `你生自${f.n}，名声是${m}。`, list: [
    { id: 'no', n: '没人信', t: 2, w: 22 * knack(c, -.15) }, { id: 'one', n: '有人怕了', t: 7, w: 50 }, { id: 'two', n: '传开了', t: 10, w: 20 + 2 * Math.min(10, m) }, { id: 'big', n: '人人都在说', t: 12, w: 6 + Math.min(10, m) }], put: o => {
    const [a, b] = f.up, k = c.st.seed % 2 ? a : b;
    if (o.id === 'no') { note(c, '你折腾了好几个晚上，大家只当是恶作剧，说笑两句就过去了。'); return spent(c); }
    note(c, say1(c, f.say)); c.fed = (c.fed || 0) + 1; c.fame = m + { one: 1, two: 2, big: 3 }[o.id];
    apply(c, o.id === 'one' ? { [k]: 1 } : o.id === 'two' ? { [a]: 1, [b]: 1 } : { [a]: 2, [b]: 1 }); note(c, `怕你的人更多了，名声涨到了${c.fame}。`, 'rel');
    if (o.id === 'big') return hunted(c); spent(c);
  } };
}
// 名声大了，来祓除你的人也会更强
const hunted = c => pathJob(c, { id: 'hunt' + c.fame, n: '来祓除你的人', foe: [near(c, 'S', Math.min(2.2, .4 + .12 * (c.fame || 0)))], d: `传闻传到了术师的耳朵里。有人顺着线索找到了你的巢穴，进门先放下了帐。`, win: '来的人被你打退了，帐从中间裂开，外面看热闹的人都跑光了。' });

/* ---------- 咒灵：吞噬 ---------- */
const eatable = c => { const f = c.st.fight, e = c.st.ev; return isK(c) && f && f.kill !== 0 && !e.rite && !e.catch ? [...new Set(f.foes.filter(u => u.off !== 1).map(u => u.id))].filter(id => !(e.any && FOE[id].who) && !/^sukuna/.test(id)) : []; };
// 后面还要出场的人吃不掉，只来得及咬上一口
const onlyBite = id => !!FOE[id].who && !(CURSED.has(id) && !KIN.has(FOE[id].who)), eatSay = (c, id) => onlyBite(id) ? `咬${foeOf(c, id).nm}一口` : '吞下' + foeOf(c, id).nm;
function eatStep(c) {
  const L = [...eatable(c).map(id => { const k = topStat(c, id); return { id, n: eatSay(c, id), s: foeOf(c, id).nm.slice(0, 5), go: eatSay(c, id), t: clamp(foeGrade(id), 3, 12), w: 60, h: k ? `${nameOf(k)}会涨，还可能吃到他的一招` : '可能吃到他的一招' }; }), { id: '-', n: '不吃', go: '不吃，琢磨刚才那一仗', t: 5, w: 30, h: '走战后提升的转盘' }];
  return { key: 'eat', head: '要不要吞下去', title: '要不要吞下去', btn: '吞下去吗', ms: .6, ask: '', askPick: (c.gut || 0) > 2 ? '你肚子里还有没消化完的东西，再吃容易闹肚子。吞下去吗？' : '对手倒在你面前。吞下去吗？', list: L, pick: L, put: o => { if (o.id === '-') { c.st.ph = 'grow'; return; } c.st.eat = o.id; c.st.ph = 'digest'; } };
}
function digestStep(c) {
  const id = c.st.eat, nm = foeOf(c, id).nm, g = c.gut || 0, m = id === 'shingen' && c.branch?.id === 'maou' ? null : moveFrom(c, id), k = topStat(c, id), ring = id === 'fingerb';
  return { key: 'digest', title: '消化得怎么样', btn: '看消化得怎么样', ms: .6, ask: g ? `肚子里还压着${CN[Math.min(10, g)].replace('二', '两')}顿没消化的。` : '', list: [{ id: 'bad', n: '消化不良', t: 2, w: 8 + 10 * g }, k && { id: 'one', n: nameOf(k) + '涨一级', s: '消化了', t: 7, w: 50 }, k && { id: 'two', n: nameOf(k) + '涨两级', s: '吃得干净', t: 10, w: 28 * knack(c, .1) + (ring ? 40 : 0) }, m && { id: 'move', n: '吃到' + m.n, s: '吃到一招', t: 12, w: 20 }].filter(Boolean), put: o => {
    c.gut = g + 1; c.st.eat = ''; note(c, onlyBite(id) ? `你扑上去咬了${nm}一口，还没有来得及咬第二口，就有人赶来把${nm}救走了。` : `你张开嘴，把${nm}整个吞了下去。`);
    if (id === 'shingen' && c.branch?.id === 'maou' && !c.st.flags.includes(ATE_MONK)) { c.st.flags.push(ATE_MONK); note(c, '他的半张脸长在了你脸上，他的骑兵、绳子和那只青手从今往后全归你用。', 'up'); }
    if (o.id === 'bad') { note(c, `${nm}的咒力在你肚子里横冲直撞，你吐了三天，连自己的咒力都捋不顺了。`); apply(c, { ctl: -1 }); return turn(c); }
    c.fed = (c.fed || 0) + 1; if (o.id === 'move') { gainMove(c, m); if (k) apply(c, { [k]: 1 }); } else apply(c, { [k]: o.id === 'two' ? 2 : 1 }); turn(c);
  } };
}

/* ---------- 咒灵：蜕变 ---------- */
const FORMS = [
  { id: 'arms', n: '多臂', t: 11, up: { fight: 2, body: 1 }, h: '体术涨两级，体质涨一级，每一轮多出一招', d: '壳裂开的时候先伸出来两条手臂，接着又是两条。你挨个试了试，每一条都听使唤。' },
  { id: 'human', n: '人形', t: 12, up: { ctl: 2, eff: 1 }, h: '咒操涨两级，咒效涨一级，每一招伤害都增加12%', d: '你站起来的时候只有两条腿、两只手，影子和街上的人一模一样。你张开嘴，头一回把话说清楚了。' },
  { id: 'giant', n: '巨躯', t: 10, up: { body: 3 }, h: '体质涨三级，血多30%', d: '壳根本装不下你，你一伸腰就把洞顶撑开了，山上的树倒了一片。' },
  { id: 'den', n: '领域之躯', t: 12, up: { cap: 2, ctl: 1 }, h: '总量涨两级，咒操涨一级，每一轮回15%的咒力，学会领域展开', d: '破壳以后，周围的地面和墙都成了你的一部分。你眨一下眼，整个山洞跟着亮了一下。' },
  { id: 'swarm', n: '群体', t: 9, up: { eff: 2, cap: 1 }, h: '咒效涨两级，总量涨一级，20%的招打不中你', d: '从壳里爬出来的有几千只，每一只都是你。你试着往两个方向走，两边都看得见。' },
  { id: 'shell', n: '硬壳', t: 9, up: { body: 1, out: 2 }, h: '咒强涨两级，体质涨一级，受到的伤害减少18%', d: '你把破掉的壳又吃了回去，第二天背上长出了一层更厚的，拿石头砸都没有声音。' },
];
const FORMQ = Object.fromEntries(FORMS.map(f => [f.id, f])), molts = c => (c.forms || []).length, moltNeed = c => 4 + 5 * molts(c), canMolt = c => isK(c) && molts(c) < 2 && (c.fed || 0) >= moltNeed(c);
const cocoonStep = c => ({ key: 'cocoon', title: c.st.molt > 1 ? '咒胎结成以后' : '快要破壳了', btn: '等着', ms: .6, ask: '你缩在壳里，什么都做不了。', list: [{ id: 'ok', n: '没人发现', t: 6, w: 60 }, { id: 'fat', n: '长得很快', t: 9, w: 16 }, { id: 'found', n: '被找到了', t: 2, w: 24 + Math.min(12, c.fame || 0) }], put: o => {
  const st = c.st; st.molt--; if (!st.molt) st.shell = 1;
  if (o.id === 'found') { st.days++; return pathJob(c, { id: 'nest' + molts(c), n: '找到咒胎的人', foe: [near(c, 'S', 0)], d: '一个术师踩着碎石走进来，抬头看见了挂在洞顶的壳。你只来得及伸出一条手臂。', win: '你把他赶出了山洞，又缩回壳里，拿碎石头堵住了洞口。' }); }
  note(c, o.id === 'fat' ? '壳里的东西长得很快，每天都要往外撑大一圈。' : '洞里一直没有人来，只有水滴在壳上。'); if (o.id === 'fat') apply(c, { [FEAR[c.fear]?.up[0] || 'cap']: 1 });
} });
function shellStep(c) {
  const L = some(c, FORMS.filter(f => !(c.forms || []).includes(f.id)).map(f => ({ ...f, w: 1 })), 3).map(f => ({ id: f.id, n: f.n, go: f.n, t: f.t, w: 1, h: f.h }));
  return { key: 'shell', head: '破壳', title: '破壳', btn: '变成什么样子', ms: .9, ask: '', askPick: '壳裂开了一道缝。你想变成什么样子？', list: L, pick: L, put: o => {
    const f = FORMQ[o.id]; c.st.shell = 0; (c.forms ||= []).push(f.id); note(c, f.d); note(c, `你蜕变成了${f.n}。${f.h}。`, 'up'); apply(c, f.up); if (f.id === 'den' && c.art && !owns(c, 'domain')) { learn(c, 'domain'); note(c, '你学会了领域展开。', 'up'); } flag(c, `蜕变成了${f.n}`); spent(c, 1);
  } };
}

/* ---------- 咒术科学 ---------- */
const LABS = [
  { id: 'life', n: '延寿', t: 11, go: '研究怎么活得更久', at: ['老得比别人慢，能活三百多岁', '不会再变老，能活上千岁', '一直活下去，自己走到后面的年代'] },
  { id: 'graft', n: '移植术式', t: 12, go: '研究怎么移植术式', at: ['打赢以后有25%的机会取走对手的术式', '机会升到45%', '机会升到65%', '机会升到85%'] },
  { id: 'womb', n: '咒胎', t: 10, go: '培育咒胎', at: ['养在罐子里', '生下来，跟着你上场', '长大一截', '学会赤血操术'] },
  { id: 'self', n: '改造自己', t: 9, go: '拿自己做改造', at: ['挑一项涨两级，另一项掉一级', '再改一次', '再改一次', '最后一次'] },
  { id: 'relic', n: '咒物', t: 12, go: '研究特级咒物', at: ['吞下一件，咒力大涨，有风险', '再吞一件', '再吞一件', '最后一件'] },
];
const LAB = Object.fromEntries(LABS.map(l => [l.id, l])), labLv = (c, k) => c.lab?.[k] || 0, canLab = c => owns(c, 'science') && !bodyOnly(c) && !isK(c);
const labOpen = c => LABS.filter(l => labLv(c, l.id) < l.at.length && !(l.id === 'graft' && !c.art) && !(l.id === 'womb' && labLv(c, 'womb') > 1 && !kidOf(c)) && !(l.id === 'life' && c.kind.id === 'corpse'));
const labRate = (c, k) => clamp(.34 - .1 * labLv(c, k) + .025 * (c.stats.gift - 5) + .02 * (c.stats.ctl - 6) + .08 * (c.labT?.[k] || 0) + (c.st.yearLab === c.st.i ? .08 : 0) + .02 * sum(pupilsOf(c).map(id => c.st.rel[id].lv)), .06, .8), labRisk = (c, k) => .1 + .035 * labLv(c, k);
const kidOf = c => (c.dolls || []).find(d => d.kid);
function labStep(c) {
  const L = labOpen(c).map(l => ({ id: l.id, n: l.n, go: l.go, t: l.t, w: 10, h: `${Math.round(labRate(c, l.id) * 100)}%能成，成了就${l.at[labLv(c, l.id)]}` }));
  return { key: 'lab', head: '做实验', title: '做实验', btn: '研究什么', ms: .6, ask: '', askPick: '桌上摊着做了一半的笔记，这回往哪个方向研究？', list: L, pick: L, put: o => { c.st.lab = o.id; c.st.ph = 'labroll'; } };
}
const LAB_OK = {
  life: ['你在自己的骨头里刻满了小字，指甲从此长得比别人慢了一半。', '你把身体每一处会老的地方都用咒力定住，剪下来的头发放了两个月，颜色一点没变。', '你把最后一处会衰败的地方也停了下来，过了整整一年，剪下来的指甲和头发还装不满一个火柴盒。'],
  graft: ['你把一块刻着术式的皮肤接到了老鼠身上，老鼠第二天放出了一点火星。', '你弄明白了刻印往哪里长，接上去的时候不会再烂掉。', '你给十二只老鼠换了刻印，活下来十一只。', '你闭着眼睛都能把刻印完整地取下来。'],
  womb: ['你把自己的血和一团咒灵放进罐子里，第七天，里面有东西踢了一下。', '罐子自己打开了，一个额头带着纹路的孩子坐在地上看你，叫了你一声。', '那孩子一个月长高了一头，袖子全短了一截。', '那孩子划破手指，血自己绕着手腕转了起来。'],
};
const LAB_BAD = { life: '药水配错了一味，你一夜之间掉了一把牙，过了好几天才止住。', graft: '老鼠咬断了笼子，咬了你一口，那只手三天不听使唤。', womb: '罐子从里面炸开，碎玻璃扎了你一身。', self: '你给自己开的口子怎么都合不上，躺了好多天。', relic: '封条自己松开了，漏出来的咒力把你掀到了墙上。' };
function labRoll(c) {
  const k = c.st.lab, p = labRate(c, k) * 100, r = labRisk(c, k) * 100;
  return { key: 'labroll', title: `${LAB[k].n}的实验`, btn: '看实验结果', ms: .8, ask: '', list: [{ id: 'ok', n: '成了', t: 12, w: p }, { id: 'mid', n: '摸到一点门道', s: '有点门道', t: 6, w: Math.max(4, 100 - p - r) }, { id: 'bad', n: '出了事故', t: 2, w: r }], put: o => {
    const lv = labLv(c, k); (c.labT ||= {})[k] = o.id === 'ok' ? 0 : (c.labT[k] || 0) + 1;
    if (o.id === 'mid') { note(c, `这一回没有做成，你把失败的原因记满了两页纸，下次把握会大一些。`); return labEnd(c); }
    if (o.id === 'bad') { note(c, LAB_BAD[k]); c.st.hurt = 1; return labEnd(c); }
    if (k === 'self' || k === 'relic') { c.st.ph = k === 'self' ? 'selfup' : 'gulp'; return; }
    (c.lab ||= {})[k] = lv + 1; note(c, LAB_OK[k][lv]); note(c, `${LAB[k].n}有了进展，${LAB[k].at[lv]}。`, 'up');
    if (k === 'life') { if (!lv) apply(c, { body: 1 }); if (lv === 1) c.still = ageNow(c); if (lv === 2) flag(c, '找到了一直活下去的办法'); }
    if (k === 'womb') { if (lv === 1) { bornKid(c); if (c.dolls.length > DOLL_MAX) { c.st.ph = 'dfull'; return; } } else if (lv > 1) { const d = kidOf(c); if (d) { growKid(d, lv === 2 ? 6 : 3); if (lv === 3) d.art = 'blood'; note(c, `${d.n}的评级到了${TIER[d.grade]}。`, 'up'); } } }
    labEnd(c);
  } };
}
// 做完实验，可能有人找上门
function labEnd(c) {
  const st = c.st;
  if (st.side === 'A' && !here(c).old && chanceOf(c, 'caught', 13)) { if (!st.seen.labout) { st.seen.labout = 1; flag(c, '因为私下做实验被总监部悬赏'); } return pathJob(c, { id: 'labA' + st.i, n: '总监部来人', foe: [near(c, 'G', .3)], d: '总监部的人踹开了实验室的门，说有人举报你，要把你和这一屋子的东西一起带走。', win: '你把来的人赶了出去，连夜把笔记搬到了别的地方。' }); }
  if (st.side === 'B' && !st.seen.labken && !noBrain(c) && !st.calm && chanceOf(c, 'ken', 24)) { st.seen.labken = 1; note(c, '羂索自己推门进来，翻了翻你的笔记，在最后一页替你改了两个字，说这样就能成。'); meet(c, { kenjaku: 'respect' }); }
  spent(c);
}
function selfStep(c) {
  const L = STATS.filter(s => s.id !== 'gift' && canUp(c, s.id)).map(s => ({ id: s.id, n: s.n, go: s.n, t: c.stats[s.id], w: 10, h: `现在是${TIER[c.stats[s.id]]}` }));
  return { key: 'selfup', head: '改哪一项', title: '改哪一项', btn: '改哪一项', ms: .6, ask: '', askPick: '往上推两级的是哪一项？别的地方会有一项永远掉一级。', list: L, pick: L, put: o => {
    (c.lab ||= {}).self = labLv(c, 'self') + 1; note(c, `你把自己的身体拆开又装回去，凡是跟${nameOf(o.id)}有关的地方都重新排过一遍。`); apply(c, { [o.id]: 2 });
    const D = STATS.map(s => s.id).filter(k => k !== 'gift' && k !== o.id && c.stats[k] > 1); if (D.length) apply(c, { [D[hash([c.st.seed, 'cut'].join()) % D.length]]: -1 }); labEnd(c);
  } };
}
const gulpStep = c => { const l = labLv(c, 'relic'), hold = 58 + 3 * ((c.stats.ctl || 0) - 6) + (c.trait?.id === 'vessel' ? 40 : 0); return { key: 'gulp', title: '压不压得住', btn: '吞下去', ms: .9, ask: '咒操越高越压得住。', list: [{ id: 'ok', n: '压住了', t: 12, w: Math.max(15, hold - 6 * l) }, { id: 'lost', n: '被占了几天', t: 4, w: 30 + 4 * l }, { id: 'gone', n: '再也没有醒来', t: 0, w: c.trait?.id === 'vessel' ? 1 : 3 + 3 * l }], put: o => {
  if (o.id === 'gone') return finale(c, '被咒物占走的身体', '你把咒物吞了下去，过了一会儿，睁开眼睛的已经不是你了。那个人活动了一下手指，关上实验室的灯，走了出去。', 2, 1);
  (c.lab ||= {}).relic = l + 1; note(c, o.id === 'ok' ? '你把咒物吞了下去，整整一夜都有人在你耳边说话。天亮的时候，那个声音没有了，咒力留了下来。' : '你吞下咒物以后什么都不记得了，再醒过来已经是五天后，鞋上全是泥，屋里的东西砸得一件不剩。');
  apply(c, o.id === 'ok' ? { cap: 2, out: 1 } : { cap: 1 }); if (o.id === 'lost') { const id = Object.keys(c.st.rel).find(x => good(c, x)); if (id) { const r = c.st.rel[id]; r.lv = Math.max(1, r.lv - 1); note(c, `那几天里你见过${WHO[id].n}，说了什么你想不起来，他看你的眼神变了。`, 'rel'); } } labEnd(c);
} }; };
SHAPE.kid = { id: 'kid', n: '孩子', t: 9, k: {}, d: '', hit: ['血拳', '把血裹在拳头上，一拳砸在对手身上'] };
const KID_NAMES = ['小满', '阿岁', '十月', '朔', '阿苗', '冬青'];
const regrade = d => { const y = { ...dollChar(d), combos: [] }; d.power = power({ ...y, skills: [], branch: { id: 'plain' }, trait: null, arts: [] }); d.grade = gradeOf(d.power); };
function growKid(d, n) { for (let i = 0; i < n; i++) { const k = HEXES.filter(k => d.stats[k] < 14).sort((a, b) => d.stats[a] - d.stats[b])[0]; if (k) d.stats[k]++; } regrade(d); }
function bornKid(c) {
  const stats = { gift: Math.max(7, c.stats.gift) }; HEXES.forEach((k, i) => stats[k] = clamp((c.stats[k] || 3) - 2 + (hash([c.st.seed, k].join()) % 3 - 1), 2, 11));
  const d = { u: c.sewn = (c.sewn || 0) + 1, n: KID_NAMES[hash([c.st.seed, 'kid'].join()) % KID_NAMES.length], shape: 'kid', core: 'plain', art: '', trait: '', stats, skills: [], bad: 0, stay: 0, won: 0, kid: 1 }; regrade(d); (c.dolls ||= []).push(d); c.love = 3; c.st.newDoll = d.u;
  note(c, `你给那孩子取名叫${d.n}，评级${TIER[d.grade]}，往后打仗他跟着你。`, 'up'); flag(c, `养出了一个半人半咒灵的孩子，叫${d.n}`);
}
// 每过一个时间节点，不陪他就会疏远
function kidAway(c) { const d = kidOf(c); if (!d) return; c.love = (c.love ?? 3) - 1; if (c.love > 0) { if (c.love === 1) note(c, `${d.n}最近不怎么跟你说话了。`, 'rel'); return; } c.dolls = c.dolls.filter(x => x !== d); note(c, `${d.n}留下一张字条走了，上面写着你从来没有把他当成人看。`, 'down'); }
function playKid(c) { const d = kidOf(c); c.love = Math.min(5, (c.love ?? 3) + 2); d.bad = 0; growKid(d, 1); note(c, say1(c, [`你带${d.n}去河边放了一下午风筝，线断了，他追出去两里地又把风筝捡了回来。`, `你教${d.n}写自己的名字，他写满了一整面墙。`, `${d.n}第一次吃到冰，舌头粘在上面，你笑了半天才去帮他。`])); note(c, `${d.n}和你更亲近了，本事也长了一点。`, 'rel'); spent(c); }
// 取下对手的术式
const graftP = c => [0, .25, .45, .65, .85][labLv(c, 'graft')], canGraft = c => labLv(c, 'graft') > 0 && canSeal(c) && c.st.fight?.kill !== 0 && !c.st.ev?.rite && !!prize(c);
function graftStep(c) {
  const x = prize(c), p = graftP(c), L = [{ id: 'yes', n: '取下' + x.a.n, go: `取下他的${x.a.n}`, t: 12, w: 60, h: `${Math.round(p * 100)}%能成，失败会伤到咒操` }, { id: '-', n: '算了', go: '算了', t: 4, w: 30, h: '' }];
  return { key: 'graft', head: '移植术式', title: '移植术式', btn: '动手吗', ms: .6, ask: '', askPick: `${foeOf(c, x.id).nm}倒在你面前，身上刻着${x.a.n}。要不要把它取下来？`, list: L, pick: L, put: o => { if (o.id === '-') return afterWin(c, 2); c.st.ph = 'graftroll'; } };
}
const graftRoll = c => { const x = prize(c), p = graftP(c) * 100, burn = [0, 12, 7, 3, 0][labLv(c, 'graft')]; return { key: 'graftroll', title: '移植' + x.a.n, btn: '看接没接上', ms: .9, ask: '', list: [{ id: 'yes', n: '接上了', t: 13, w: p }, { id: 'no', n: '没接上', t: 3, w: 100 - p - burn }, burn && { id: 'burn', n: '烧坏了刻印', t: 1, w: burn }].filter(Boolean), put: o => {
  if (o.id === 'yes') gainArt(c, x.a.id);
  else { note(c, '取下来的刻印在你手上化成了一滩水，你的手抖了半个月。'); apply(c, { ctl: o.id === 'burn' ? -2 : -1 }); if (o.id === 'burn' && c.arts?.length) { const id = c.arts.pop(); c.arted = c.arts.length; note(c, `反冲的咒力烧掉了你身上的另一道刻印，${artById(id).n}再也用不出来了。`, 'down'); } }
  afterWin(c, 2);
} }; };

/* ---------- 从前玩过的角色 ---------- */
// c.ghosts 是开局时带进来的几个旧角色，每次重放前先把他们登记成能打、能认识的人
let ghostKey = '';
function callGhosts(c) {
  const G = c.ghosts || [], key = G.map(g => g.id).join(); if (key === ghostKey) return; ghostKey = key;
  for (let i = 0; i < 3; i++) { delete FOE['ghost' + i]; delete WHO['ghost' + i]; delete FMOVE['ghost' + i]; delete ALLY_LV['ghost' + i]; }
  G.forEach((g, i) => {
    const id = 'ghost' + i; WHO[id] = { n: g.n, m: `${g.n}上下打量了你一眼，说你走路的样子有点眼熟。`, h: `${g.n}替你挡下了对手的一招`, p: clamp((g.lv - 3.2) / 5, .3, 2.6) };
    const f = FOE[id] = { n: g.n, nm: g.n, v: g.v, b: 0, a: ['一步抢到你面前，拳头已经到了', '把你逼退了半条街'], who: id, art: g.art }; f.b = g.lv - fpow(f); ALLY_LV[id] = g.lv;
    FMOVE[id] = g.mv;
  });
}
// 旧角色的招换成冲着你来的说法
function ghostMoves(j) {
  const turnTo = s => s.replace(/你/g, '他').replace(/对手/g, '你').replace(/他整个人/g, '整个人'), S = j.stats, own = new Set(j.skills.map(s => s.id)), L = [];
  for (const id of [j.art?.id, ...(j.arts || [])].filter(Boolean)) for (const [n, d, p, need] of MOVES[id] || []) if (p && !NOT_DOLL.has(n) && !(need && !own.has(need))) L.push([p, `${p < .9 ? 1 : p < 1.35 ? 2 : p < 2 ? 3 : 4}${n}|${turnTo(d)}`]);
  const top = L.sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => x[1]); top.push('2近身重拳|贴到你面前，一拳打在你的肋骨上', '2回身踢|转过身，一脚把你踢了出去'); if (!L.length) top.push('3连打|追着你一口气打出了十几拳', '4全力一击|攒足力气，一拳把你脚下的地面砸塌了');
  if (own.has('domain') && j.art?.dom) top.unshift(`D${j.art.dom}|展开领域，必中的攻击落在了你身上`); return top;
}
// 存进新一局里的那一小份
function ghostOf(r) {
  const j = r.b, S = j?.stats; if (!j?.st?.end || !S || !j.power) return null; const n = (j.art ? j.art.s || j.art.n : j.heaven ? '天与咒缚' : j.branch?.s || j.branch?.n || '无名').slice(0, 6) + '的旧人';
  return { id: r.id, n, v: V_ID.map(k => S[k] || 0), lv: +j.power.toFixed(2), art: j.art?.id || '', kind: j.kind?.id, dead: j.st.end.dead || j.st.end.t < 3 ? 1 : 0, end: j.st.end.n, mv: ghostMoves(j) };
}
// 挑三个：最强的、最近的，再随手拿一个
function pickGhosts(past, not) {
  const L = past.filter(r => r.id !== not).map(r => { try { return ghostOf(r); } catch { return null; } }).filter(Boolean); if (!L.length) return []; const out = [L[0]], add = g => g && !out.some(x => x.id === g.id) && out.push(g);
  add([...L].sort((a, b) => b.lv - a.lv)[0]); add(L[1 + Math.floor(Math.random() * (L.length - 1))]); const seen = {}; return out.map(g => { seen[g.n] = (seen[g.n] || 0) + 1; return seen[g.n] > 1 ? { ...g, n: g.n + '二三'[seen[g.n] - 2] } : g; });
}
const ghostsLeft = c => (c.ghosts || []).map((g, i) => ({ ...g, i, w: 'ghost' + i })).filter(g => !c.st.seen['gh' + g.i]);
const ghostUp = (c, g) => g.dead && !/^(culling|november|train|modulo)/.test(c.st.path[c.st.i]);
function ghostStep(c) {
  const L = []; for (const g of ghostsLeft(c)) { const tier = TIER[clamp(gradeOf(g.lv), 1, MAX)];
    if (ghostUp(c, g)) L.push({ id: 'r' + g.i, n: '找' + g.n + '的遗物', go: `找${g.n}留下的东西`, t: 9, w: 10, h: `他的结局是${g.end}，评级${tier}` });
    else { L.push({ id: 'f' + g.i, n: '挑战' + g.n, go: '挑战' + g.n, t: clamp(gradeOf(g.lv), 3, 13), w: 10, h: `评级${tier}，输了可能会死${g.dead ? '，他受肉回来了' : ''}` }); if (g.lv > c.power - .5) L.push({ id: 'm' + g.i, n: '拜师', go: `拜${g.n}为师`, t: 10, w: 10, h: `评级${tier}，往后打仗他会来帮你` }); } }
  L.push({ id: '-', n: '先不去', go: '先不去', t: 3, w: 4, h: '' });
  return { key: 'ghost', head: '从前的角色', title: '从前的角色', btn: '去见谁', ms: .7, ask: '', askPick: '你听说了几个人的名字，每一个你都觉得在哪里听过。去见谁？', list: L, pick: L, put: o => {
    if (o.id === '-') { c.st.ph = 'daily'; return; } const i = +o.id.slice(1), g = c.ghosts[i], w = 'ghost' + i; c.st.seen['gh' + i] = 1;
    if (o.id[0] === 'f') return pathJob(c, { id: 'ghf' + i, n: '挑战' + g.n, foe: [w], kill: 2, big: 1, deadly: 1, ghost: i, d: `你在约好的地方等到了${g.n}。他把外套搭在栏杆上，说自己从前也站在你这个位置，然后先动了手。`, win: `${g.n}坐在地上喘了半天，说输给你不算冤，把压箱底的一招教给了你。`, flag: `打赢了${g.n}` });
    if (o.id[0] === 'm') { note(c, `${g.n}让你先跟着他跑了三天腿，第四天早上才开口教你东西。`); c.st.rel[w] = { k: 'mentor', lv: 1 }; note(c, `${g.n}成了你的师父。`, 'rel'); const k = topStat(c, w); if (k) apply(c, { [k]: 1 }); return spent(c); }
    c.st.gh = i; c.st.ph = 'relic';
  } };
}
const relicStep = c => { const g = c.ghosts[c.st.gh], w = 'ghost' + c.st.gh; return { key: 'relic', title: g.n + '留下的东西', btn: '看找到了什么', ms: .8, ask: '', list: [{ id: 'no', n: '什么都没有', t: 2, w: 24 }, { id: 'note', n: '一本笔记', t: 8, w: 40 }, { id: 'bone', n: '一件咒物', t: 12, w: 36 }], put: o => {
  if (o.id === 'no') { note(c, `你把${g.n}最后待过的地方翻了一遍，什么都没有找到。`); return spent(c); }
  const k = topStat(c, w), m = moveFrom(c, w);
  if (o.id === 'note') { note(c, `你在地板底下翻出${g.n}的笔记，字写得和你很像，最后几页全是他没有来得及改掉的毛病。`); if (k) apply(c, { [k]: 1 }); if (m) gainMove(c, m); }
  else { note(c, `你挖出了一截缠着封条的骨头，那是${g.n}留下的咒物。你把它吞下去，脑子里多了一段不是你的记忆。`); if (k) apply(c, { [k]: 2 }); if (m) gainMove(c, m); }
  spent(c);
} }; };

/* ---------- 大战之前的准备 ---------- */
function comingFoes(c) {
  const st = c.st, inPre = st.next === 'who' || st.next === 'month', at = st.i + (inPre ? 0 : 1), n = NODES[st.path[at]]; if (!n || n.pact || !n.ev) return null;
  const T = tags(c), cnt = {}; for (const e of n.ev) if (e.foe && (!e.s || e.s.includes(st.side)) && fits(c, { ...e, lv: null }, T)) for (const f of e.foe) if (!(FOE[f].who && (good(c, FOE[f].who)))) cnt[f] = (cnt[f] || 0) + (e.big ? 3 : 1);
  // 比你弱得多的不用专门去查
  const big = Object.keys(cnt).filter(f => FOE[f].who || fpow(FOE[f]) > c.power - 2.5), L = (big.length ? big : Object.keys(cnt)).sort((a, b) => Math.abs(fpow(FOE[a]) - c.power - 1) - cnt[a] - (Math.abs(fpow(FOE[b]) - c.power - 1) - cnt[b])).slice(0, 5); return L.length ? { at, n, L } : null;
}
// 到时候自己也抽不开身的，约不来
const prepFriends = (c, at) => castOf(c).filter(id => good(c, id) && !HAND[id] && !tiedUp(c, id) && !(({ shibuya: ['gojo'], shinjuku: ['gojo', 'kashimo'] })[c.st.path[at]] || []).includes(id));
function prepStep(c) {
  const q = comingFoes(c), P = prepFriends(c, q.at).sort((a, b) => allyLv(c, b) - allyLv(c, a)).slice(0, 2);
  const L = [...q.L.map(id => ({ id: 'f' + id, n: '查' + foeOf(c, id).nm, s: foeOf(c, id).nm.slice(0, 5), go: `查清${foeOf(c, id).nm}的底细`, t: clamp(foeGrade(id), 3, 13), w: 10, h: `评级${TIER[clamp(foeGrade(id), 1, MAX)]}` })), ...(c.st.invite ? [] : P.map(id => ({ id: 'p' + id, n: '约' + WHO[id].n, go: `约${WHO[id].n}到时候一起上`, t: 8, w: 6, h: '大事那一仗他会站在你身边' })))];
  return { key: 'prep', head: '做准备', title: '做准备', btn: '准备什么', ms: .6, ask: '', dense: L.length > 6 ? 1 : 0, askPick: `${chapPrep(c, c.st.path[q.at])}那边，你可能会碰上这些人。先准备哪一样？`, list: L, pick: L, put: o => {
    const id = o.id.slice(1), st = c.st; if (o.id[0] === 'p') { st.invite = id; st.inviteAt = q.at; note(c, `你去找${WHO[id].n}，把事情说了一遍，${WHO[id].n}答应到时候和你一起去。`, 'rel'); return spent(c); } st.scout = { id, at: q.at }; st.ph = 'intel';
  } };
}
function intelStep(c) {
  const id = c.st.scout.id, nm = foeOf(c, id).nm, L = [{ id: 'hit', n: '找破绽', go: '找他的破绽', t: 9, w: 1, h: '碰上他的时候，你打他伤害增加18%' }, { id: 'take', n: '记招式', go: '记住他的招式', t: 7, w: 1, h: '碰上他的时候，他打你伤害减少18%' }];
  return { key: 'intel', head: '查' + nm, title: '重点查什么', btn: '查什么', ms: .5, ask: '', askPick: `你找到了几个和${nm}打过交道的人。重点问什么？`, list: L, pick: L, put: o => { c.st.intel = { ...c.st.scout, k: o.id }; note(c, o.id === 'hit' ? `你问了一圈，知道了${nm}出手之前会露出哪里。` : `你把${nm}用过的招全抄了下来，对着墙躲了好几天。`, 'up'); spent(c); } };
}

/* ---------- 记仇的对手 ---------- */
const grudgeKey = id => FOE[id].who || id;
// 打完还活着的人会记住你最常用的那一招
function holdGrudge(c, id) {
  if (/^(k_|ghost)/.test(id) || CURSED.has(id) && !FOE[id].who || id === 'mahoraga' || c.st.ev?.rite) return; const f = c.st.fight, K = kit(c), top = Object.keys(f.used || {}).filter(k => K.on[k]?.base).sort((a, b) => f.used[b] - f.used[a])[0]; if (!top) return;
  const G = c.st.grudge ||= {}, k = grudgeKey(id), was = G[k]; G[k] = { id, mv: top, n: K.on[top].n, lv: Math.min(3, (was?.lv || 0) + 1), old: here(c).old ? 1 : 0, at: c.st.i }; note(c, `${foeOf(c, id).nm}记住了你的${K.on[top].n}。`, 'rel');
}
// 漏瑚他们几个过了涩谷那一晚多半就不在了，进了你肚子的也不会再来找你
const pastIt = (c, w) => jarHas(c.jar, w) || KIN.has(w) && !lifeOk(c, w) && (!!c.st.night?.done || orderOf(c.st.path[c.st.i]) > MODERN.indexOf('shibuya'));
const avengers = c => Object.values(c.st.grudge || {}).filter(g => FOE[g.id] && !!here(c).old === !!g.old && !here(c).ship && !(FOE[g.id].who && (good(c, FOE[g.id].who) || buried(c, FOE[g.id].who) || unwoken(c, FOE[g.id].who) || pastIt(c, FOE[g.id].who))) && fpow(FOE[g.id]) < c.power + 2.5 && fpow(FOE[g.id]) > c.power - 3 && g.at >= c.st.i - 2);
// 羂索盯上你身边的人：还活着、本事不算太大、又不是他自己那一边的
const heldBy = c => Object.keys(c.st.rel).filter(x => good(c, x) && !HAND[x] && !DARK.has(x) && !KIN.has(x) && !buried(c, x) && !unwoken(c, x) && !isKid(c, x) && WHO[x].p <= 1).sort((a, b) => c.st.rel[b].lv - c.st.rel[a].lv);
const snatchable = c => !blessed(c, 'b_card') && !here(c).old && c.st.side !== 'B' && !noBrain(c) && !c.st.calm && c.power >= 9 && !c.st.seen.snatch && ['event', 'bridge', 'culling', 'train'].includes(c.st.path[c.st.i]) && heldBy(c).length > 0;
function snatchStep(c) {
  const st = c.st, id = heldBy(c)[0], n = WHO[id]?.n || '他', L = [{ id: 'go', n: '去救人', go: `去救${n}`, t: 11, w: 60, h: '要打一场，赢了交情会更深' }, { id: 'no', n: '不去', go: '看穿是圈套，不去', t: 4, w: 30, h: `${n}会受伤，交情也会变淡` }];
  return { key: 'snatch', head: '羂索盯上了你', title: '羂索盯上了你', btn: '怎么办', ms: .7, ask: '', askPick: `${['geto', 'getoD', 'body', 'geto_h', 'geto_h2', 'geto_u', 'geto_f', 'riko_h', 'you_h', 'mecha', 'mole'].some(x => lifeOk(c, x)) ? '你坏过羂索的事，他一直记着。' : '你越来越能打，羂索不想让你插手接下来的事。'}他派人截住了${n}，又特地让你知道地方，就等着你一个人过去。你怎么办？`, list: L, pick: L, put: o => {
    st.seen.snatch = 1; if (o.id === 'go') return pathJob(c, { id: 'snatch', n: '去救' + n, foe: [near(c, 'D', .8, 1)], as: '仓库的看守', pays: id, d: `你赶到约定的仓库，${n}被绑在柱子上，看守的人慢慢站了起来。`, win: `你解开绳子，${n}活动了一下手腕，说下一次轮到自己来救你。` });
    if (st.rel[id]) st.rel[id].lv = 1; note(c, `${n}自己逃了出来，在医院躺了两个月，后来见到你只点了点头。`, 'down'); spent(c);
  } };
}
// 平时忽然找上门的，一个时间节点最多一回
function roam(c) {
  const st = c.st; if (st.end || st.hurt || st.roam === st.i || !st.ch.length) return false;
  if (snatchable(c) && chanceOf(c, 'snatch', 20)) { st.roam = st.i; st.days++; st.ph = 'snatch'; return true; }
  const A = avengers(c); if (A.length && chanceOf(c, 'rev', 22)) { const g = A[st.seed % A.length], nm = foeOf(c, g.id).nm; st.roam = st.i; st.days++; pathJob(c, { id: 'rev' + g.id, n: nm + '找上门来', foe: [g.id], rev: 1, d: `${nm}找上门来，要把上次那一仗打完。这回他有备而来，站的位置正好防着你的${g.n}。`, win: `${nm}这回输得没有话说，把武器往地上一扔，走了。` }); return true; }
  if (isK(c) && (c.fame || 0) >= 4 && chanceOf(c, 'hunt', 8 + 2 * Math.min(10, c.fame))) { st.roam = st.i; st.days++; hunted(c); return true; }
  return false;
}

/* ---------- 留下来的伤 ---------- */
const SCARS = {
  arm: { n: '断臂', d: '你醒过来的时候，左边的袖子是空的。', h: '拳脚和兵器伤害减少18%', fit: '你只用一条胳膊打赢了三场，往后空着的那一边反而成了你骗人的地方。', on: '单臂，拳脚和兵器伤害增加10%', up: { fight: 1 } },
  eye: { n: '独眼', d: '纱布拆开以后，你的右眼什么都看不见了。', h: '伤害减少10%，受到的伤害增加5%', fit: '你学会了用耳朵补上看不见的那一半，背后有人抬手你都知道。', on: '听声辨位，12%的招打不中你', up: { ctl: 1 } },
  leg: { n: '跛脚', d: '腿上的骨头长歪了，你走路一高一低。', h: '受到的伤害增加10%', fit: '你走路的节奏谁都摸不准，追着你打的人总是差半步。', on: '步子乱，每一招伤害增加5%', up: { body: 1 } },
};
const badScars = c => (c.scars || []).filter(s => !s.fit), canRegrow = c => rctLv(c) >= 5;
function maim(c) {
  const L = Object.keys(SCARS).filter(k => !(c.scars || []).some(s => s.k === k)); if (!flesh(c) || !L.length) return false; const k = L[hash([c.st.seed, 'scar'].join()) % L.length], s = SCARS[k];
  note(c, s.d); if (canRegrow(c)) { note(c, '你盯着伤口用了一整夜的反转术式，天亮的时候长了回来。'); return true; } (c.scars ||= []).push({ k, w: 0 }); note(c, `落下了残疾，${s.n}，${s.h}。`, 'down'); return true;
}
function scarWon(c) { for (const s of badScars(c)) if (++s.w >= 3) { s.fit = 1; const x = SCARS[s.k]; note(c, x.fit); note(c, `你练出了自己的打法，${x.on}。`, 'up'); apply(c, x.up); } }
const mendStep = c => { const s = badScars(c)[0], x = SCARS[s.k]; return { key: 'mendscar', title: '治不治得好', btn: '看治得怎么样', ms: .7, ask: '', list: [{ id: 'yes', n: '长回来了', t: 11, w: 55 }, { id: 'no', n: '没有长好', t: 3, w: 45 }], put: o => { if (o.id === 'yes') { c.scars = c.scars.filter(q => q !== s); note(c, `家入硝子叼着没点的烟忙了一整晚，第二天你的${{ arm: '手臂', eye: '眼睛', leg: '腿' }[s.k]}好了。`, 'up'); } else note(c, '家入硝子试了一整晚，摇了摇头，让你过些日子再来。'); spent(c); } }; };

/* ---------- 打仗时怎么算 ---------- */
function tuneOf(c) {
  const t = { hit: 1, fist: 1, take: 1, dodge: 0, n: 0, hp: 1, ce: 0 };
  for (const s of c.scars || []) { if (s.k === 'arm') t.fist *= s.fit ? 1.1 : .82; if (s.k === 'eye') { if (s.fit) t.dodge += .12; else { t.hit *= .9; t.take *= 1.05; } } if (s.k === 'leg') { if (s.fit) t.hit *= 1.05; else t.take *= 1.1; } }
  for (const f of c.forms || []) { if (f === 'arms') t.n++; if (f === 'human') t.hit *= 1.12; if (f === 'giant') t.hp *= 1.3; if (f === 'den') t.ce += .15; if (f === 'swarm') t.dodge += .2; if (f === 'shell') t.take *= .82; }
  if (isK(c) && c.fame) t.hit *= 1 + .012 * Math.min(12, c.fame); return t;
}
// 开打之前，把身上的变化、查来的底细和对手记的仇都算进去
const FIRM = { f: .5, hp: 1 };
function brawl(c, f) {
  const st = c.st, t = tuneOf(c), e = st.ev; f.hpM = Math.round(f.hpM * t.hp); f.hp = Math.round(f.hp * t.hp); if (t.n) f.n += t.n;
  if (f.kill !== 0) for (const u of f.foes) {
    const g = st.grudge?.[grudgeKey(u.id)]; if (g) { u.knows = g.mv; u.F += .3 * g.lv; if (!e.rev) note(c, `${u.nm}还记得你的${g.n}，早就防着了。`); }
    const q = st.intel; if (q && !e.job && q.at === st.i && grudgeKey(q.id) === grudgeKey(u.id)) { u.intel = q.k; note(c, `你先前查过${u.nm}的底细，现在派上了用场。`); }
  }
  // 会术式的人比从前能打得多，对手也跟着硬一截
  if (f.kill !== 0 && coresOf(c).length) for (const u of f.foes) { u.F += FIRM.f; u.hpM = Math.round(u.hpM * FIRM.hp); u.hp = Math.round(u.hp * FIRM.hp); }
  if (t.n) f.q = lineup(f);
}

/* ---------- 夜蛾正道的秘密 ---------- */
const yagaGone = c => c.st.life?.yaga === 'no', secretDue = c => owns(c, 'golem') && !c.trio && !c.st.seen.yagaSecret && c.st.rel.yaga?.lv > 2 && good(c, 'yaga') && (yagaGone(c) || yagaHere(c));
function secretStep(c) {
  const dead = yagaGone(c), L = [{ id: 'yes', n: '听他说', go: dead ? '拆开信' : '把方法记下来', t: 13, w: 80, h: '学会制作突变咒骸，像胖达那样会说话、会长大' }, { id: 'no', n: '不听', go: dead ? '把信烧掉' : '让他别说', t: 4, w: 10, h: '往后再也没有机会知道' }];
  return { key: 'secret', head: '夜蛾正道的秘密', title: '夜蛾正道的秘密', btn: '听不听', ms: .8, ask: '', askPick: dead ? '有人送来一封信，是夜蛾正道处刑前写好的。信封背面写着，看完就烧，别让总监部知道。' : '夜蛾正道半夜把你叫到工作间，反锁了门。他说总监部问了他十几年胖达是怎么做出来的，他一次也没有说过，今天想告诉你。', list: L, pick: L, put: o => {
    c.st.seen.yagaSecret = 1; if (o.id === 'no') { note(c, dead ? '你没有拆，把信点着扔进了铁桶里。' : '你说知道的人越少越好。他点了点头，把门打开，送你走到了校门口。'); return; }
    c.trio = 1; note(c, dead ? '信里只有一页纸。要找三个合得来的灵魂，做成三颗核，让它们一直互相看着，这样装进去的咒骸才会自己长大。你把字背熟，烧掉了信。' : '他说要找三个合得来的灵魂，做成三颗核，让它们一直互相看着，这样装进去的咒骸才会自己长大。他说完让你重复了三遍，没有让你写下来。');
    note(c, '你学会了制作突变咒骸。', 'up'); flag(c, '从夜蛾正道那里得到了制作突变咒骸的方法');
  } };
}

/* ---------- 接进剧情 ---------- */
// 打赢以后先看能不能取术式，再看能不能吃，最后才是战后提升
// 先问换不换身体，再问取不取他的刻印
function afterWin(c, k = 0) { const st = c.st; if (k < 1 && wearList(c).length) { st.ph = 'wear'; return; } if (k < 2 && canGraft(c)) { st.ph = 'graft'; return; } st.ph = eatable(c).length ? 'eat' : 'grow'; }
/* ---------- 余生 ---------- */
// 结局以后还没活完的那些年，可以接着花。每花几年先转一次有没有特殊事件，转到了就多出几次做研究的工夫
const YEARS = {
  corpse: [{ id: 'yh1', n: '到处干重活', w: 24, t: 7, y: 2, d: '你在码头扛货，在戏班里演木偶，谁家有搬不动的东西都来找你，力气越干越大。' }, { id: 'yh2', n: '守着旧屋子', w: 24, t: 10, y: 3, d: '做出你的人早就不在了，你还守着他住过的那间屋子，半夜闯进来的东西全被你扔了出去。' }, { id: 'yh3', n: '补了又补', w: 20, t: 8, y: 2, d: '你身上的料子又换了一回，针脚一层压着一层，只有里面的核还是当年那一颗。' }, { id: 'yh4', n: '坐在架子上', w: 18, t: 6, y: 2, d: '你在一户人家的架子上坐了很多年，每一代小孩都抱过你，没有一个发现你会眨眼睛。' }],
  undying: [{ id: 'yh5', n: '徒弟的徒弟', w: 26, t: 10, y: 3, d: '你收过的徒弟全老死了，徒弟的徒弟也老死了，他们琢磨出来的招式都留在了你手里。' }, { id: 'yh6', n: '老得走不动', w: 20, t: 5, y: 2, d: '你照样会老，老到后来连站起来都费劲，就是怎么也死不了。' }],
  brain: [{ id: 'yh7', n: '换过几具身体', w: 26, t: 10, y: 3, d: '每过几十年你就换一具身体，用过的名字和脸都记不清了，只有额头上那道缝合线一直跟着你。' }, { id: 'yh8', n: '钻研结界', w: 22, t: 8, y: 3, d: '你把这些年全花在了琢磨结界上，写满的纸堆满了三间屋子。' }],
  old: [{ id: 'y1', n: '大雪封山', w: 20, t: 9, y: 3, d: '大雪把山路封死了，外面的人好几年都进不来，也没有人来找你办事。' }, { id: 'y2', n: '太平年景', w: 20, t: 10, y: 3, d: '这几年没有打仗，也没有闹灾，找上门的委托少了一大半。' }, { id: 'y3', n: '一大笔赏钱', w: 20, t: 8, y: 2, d: '官府把拖了很久的赏钱一次结清，够你好几年不用出去接活。' }, { id: 'y4', n: '一箱旧笔记', w: 24, t: 12, y: 2, note: 1, d: '你在旧货摊上买到一箱笔记，写的人拿咒灵和人体做了一辈子实验，每一次失败都记得清清楚楚。' }],
  now: [{ id: 'y5', n: '任务停发', w: 20, t: 9, y: 2, d: '总监部里面吵了起来，任务停发了很久，谁也没空管你。' }, { id: 'y6', n: '中了彩票', w: 16, t: 10, y: 3, d: '你在便利店随手买的彩票中了奖，够你歇上很长一阵子。' }, { id: 'y7', n: '老宅的地下室', w: 24, t: 12, y: 2, note: 1, d: '你在一栋要拆的老宅底下翻到一箱笔记，写的人拿咒灵和人体做了一辈子实验，每一次失败都记得清清楚楚。' }],
  any: [{ id: 'ya', n: '有人来拜师', w: 20, t: 9, y: 2, pupil: 1, d: '有人背着行李找上门来，说要跟着你学。' }, { id: 'yb', n: '河里的木匣', w: 16, t: 11, y: 3, d: '发大水的时候，河里冲上来一只贴满封条的木匣，里面的咒物还在跳。你把它搬回家，拆开来研究了很久。' }],
  curse: [{ id: 'y8', n: '没有人来祓除', w: 20, t: 9, y: 3, d: '这一带的术师都被调去了别处，很久都没有人来找你的麻烦。' }, { id: 'y9', n: '人心惶惶', w: 20, t: 10, y: 2, d: '坊间传出了世界末日的说法，人人都睡不好觉，你什么都不用做就有得吃。' }],
};
const canStudy = c => ['sorcerer', 'human'].includes(c.kind.id) && !bodyOnly(c) && !noCE(c) && !owns(c, 'science');
const restLeft = c => { const s = lifeSpan(c); return s === Infinity ? s : s ? Math.max(0, Math.floor(s - trueAge(c))) : 0; };
const canOutlive = c => { const e = c.st?.end; return !!e && !e.dead && !e.over && e.n !== '天元' && restLeft(c) >= 1; };
// 把已经写好的结局先收起来，从那一天接着活。j 是存成数据的角色
function outlive(j) { const st = j.st, P = st.ch[st.ch.length - 1].p; if (P.length && P[P.length - 1].t === st.end.d) P.pop(); st.end0 = st.end; delete st.end; st.ph = st.next = 'rest'; if (st.rest?.at !== st.i) st.rest = { at: st.i, y: 0, age: ageNow(j) }; st.say = []; st.fight = st.ev = null; st.back = st.then = ''; st.hurt = 0; return j; }
// 说出来的岁数：满几岁说几岁
const fullYears = c => Math.floor(trueAge(c) + 1e-6);
// 一次花几年：寿数分成十份，延寿以后一份也跟着变长
const restStride = c => { const s = lifeSpan(c), l = restLeft(c), R = c.st.rest; if (s === Infinity) return 100; if (R.of !== s) { R.of = s; R.s = Math.max(1, Math.ceil(l / 10)); } return Math.min(R.s, l); };
// 新宿那一仗最后是怎么赢的。自己打完的不用再说，没有上场或者上去输了的，也得知道宿傩后来怎么样
function lastWord(c) {
  const st = c.st; if (st.path[st.i] !== 'shinjuku' || st.seen.lastWord) return; st.seen.lastWord = 1;
const SUK_WON = ['亲手终结了两面宿傩', '代替五条悟战胜了全盛的两面宿傩', '和五条悟联手打赢了全盛的两面宿傩', '在最后关头从背后捅了宿傩一刀', '在新宿正面打赢了全盛的两面宿傩', '在新宿接连打赢了五条悟和两面宿傩'];
  if (st.flags.some(f => SUK_WON.includes(f)) || ['x10', 'x11', 'x12', 'x13'].some(id => evWon(c, id))) return;
  const host = flagged(c, 'host'), nail = `天黑以前，钉崎野蔷薇${st.life?.nobara === 'no' ? '在医院里醒了过来，' : ''}把钉子敲进了最后一根手指。宿傩僵住的那一下，${host ? '乙骨忧太和禅院真希一起' : '虎杖悠仁一拳'}把他从伏黑惠的身体里打了出来。`;
  const away = st.side === 'C' || evWon(c, 'x8');
  note(c, (away ? '新宿那边的事，是你后来才听说的。' : '') + nail + (st.side === 'B' ? '宿傩散成了一地的灰，高专的人赢了这一仗。' + (st.life?.uraume24 === 'no' ? '里梅守在他倒下的地方不肯离开，等高专的人走到跟前，地上只剩下一层没有化的冰。' : '') + (away || st.seen.ev_Luraume24 ? '' : '你趁他们忙着救人，离开了新宿。') : (host ? '宿傩散成了一地的灰。' : '他问宿傩要不要再回到自己身体里，宿傩没有答应，散成了一地的灰。') + (evWon(c, 'x3') ? '里梅听见那边没了声音，坐在雪里再也没有动。' : '') + '伏黑惠睁开了眼睛，这一仗打完了。'));
}
// 大事都办完了：寿数还没用完就接着过日子，用完了才说后来怎么样
function toEnd(c) {
  const st = c.st; lastWord(c); st.fight = st.ev = null; if (st.rest || restLeft(c) < 1) { st.ph = st.rest && restLeft(c) >= 1 ? 'rest' : 'after'; return; }
  st.rest = { at: st.i, y: 0, age: ageNow(c) }; st.ph = st.next = 'rest'; st.hurt = 0; note(c, '该办的事都办完了，往后的日子都是你自己的。');
}
// 不会老死的，除了接着过日子，还能一口气跳过去：咒灵休眠，咒骸坐着不动，人去山里隐居
const DOZE = {
  curse: ['休眠', '休眠', '醒来', '什么事都不会发生，传闻淡下去，醒来涨一级', y => `你找了个没人找得到的地方睡下，一睡就是${y}年。外面怕你的话传着传着就没人信了。`],
  corpse: ['坐着不动', '坐着不动，过', '再站起来', '什么事都不会发生，再站起来的时候涨一级', y => `你找了一间没有人来的库房坐下，一坐就是${y}年。身上落满了灰，里面的核一直没有停。`],
  man: ['隐居', '隐居', '下山', '什么事都不会发生，下山的时候涨一级', y => `你在没有人去的山里盖了一间草屋住下，一住就是${y}年，屋子塌了就再盖一间。`],
};
// 咒灵在余生里要么接着活动，要么找地方睡过去。本事大、又闹得凶的，会像宿傩一样被一群强者围剿
const SIEGE_POW = 13, SIEGE_FAME = 4;
const SIEGE = {
  nara: 'uro yorozu uraume noname', heian: 'uro yorozu uraume noname', edo: 'kashimo ryu gojoE zeninE noname', meiji: 'kamoM warden overseas noname',
  89: 'naobito yuki overseas noname', '06': 'gojo06 toji yuki geto06', 17: 'gojo yuta yuki makiZ yujiC todo higuruma naobito', late: 'gojo yuta yuki makiZ yujiC todo higuruma choso', Z: 'yuji86 maru cross yuka tsurugi',
};
function siegeFoes(c, n) {
  const free = id => { if (!FOE[id]) return false; const w = FOE[id].who; return !w || !good(c, w) && !buried(c, w) && !unwoken(c, w) && !tiedUp(c, w); }, at = c.power - 1.5;
  let L = SIEGE[eraKey(c)].split(' ').filter(free); if (L.length < n) L = [...new Set([...L, 'noname', 'overseas'])];
  // 挑打得动你的里面最强的；太强的排在后面
  const near = L.filter(id => fpow(FOE[id]) <= at).sort((a, b) => fpow(FOE[b]) - fpow(FOE[a])), far = L.filter(id => fpow(FOE[id]) > at).sort((a, b) => fpow(FOE[a]) - fpow(FOE[b])), S = [...near, ...far].slice(0, n + 1);
  if (S.length > n) S.splice(hash([c.st.seed, c.st.rest.y, '围'].join()) % S.length, 1);
  return S;
}
const siegeDue = c => isK(c) && c.power >= SIEGE_POW && (c.fame || 0) >= SIEGE_FAME && chanceOf(c, '围剿' + c.st.rest.y, Math.min(90, 30 + 10 * ((c.fame || 0) - SIEGE_FAME)));
function siege(c) {
  const st = c.st, k = st.sieges = (st.sieges || 0) + 1, foe = siegeFoes(c, k > 2 ? 4 : 3), names = foe.map(id => foeOf(c, id).nm).join('、');
  st.days = 1; st.next = 'rest'; flag(c, '闹得太凶，引来了一场围剿');
  pathJob(c, { id: 'siege' + k, n: '围剿', foe: [foe[0]], gang: foe.slice(1), kill: 2, deadly: 1, d: `你闹得太大了。叫得上名号的高手放下了彼此的过节，从几个方向一起围了上来，帐一层套着一层。来的是${names}。`, win: '最后一个对手倒下的时候，帐碎成了黑色的雨。往后很长一段日子，没有人敢再提要祓除你。' });
}
function restStep(c) {
  const st = c.st, l = restLeft(c), age = fullYears(c), span = lifeSpan(c), left = l === Infinity ? l : Math.max(1, span - age), E0 = st.end0; delete st.yearLab;
  if (l < 1) { if (lastDue(c)) lastCall(c); else st.ph = 'after'; return storyNext(c); }
  // 上一段日子已经活到了后面的年代，直接接上那边的剧情
  if (st.rest.to) { st.to = st.rest.to; st.gapY = Math.max(1, st.rest.gap); note(c, `你一直活到了${byId(ERAS, { id: st.to }).n}。`, 'up'); jumpEra(c); return storyNext(c); }
  const nx = canLive(c) && reachEras(c).reduce((a, b) => b.y < a.y ? b : a), w0 = restStride(c), meet = nx && nx.y - whenOf(c) <= w0 ? nx : null, y = meet ? Math.max(1, Math.round(nx.y - whenOf(c))) : w0, far = canLive(c) && l !== Infinity, D = l === Infinity && (DOZE[c.kind.id] || DOZE.man), yr = y === 100 ? '一百' : y === 2 ? '两' : CN[y] || y, L = [{ id: 'go', n: '接着活', t: 11, w: 60, go: `再花${yr}年${meet ? `，走到${meet.n}` : ''}`, h: `先转${l === Infinity ? meet ? '这些年' : '这一百年' : '今年'}有没有特殊事件，再安排做什么${meet ? `，过完就到${meet.n}了` : ''}` }, far && { id: 'live', n: '活到后面的年代', s: '后面的年代', t: 13, w: 20, go: '活到后面的年代', h: `够你走到${reachEras(c).pop().n}` }, { id: 'stop', n: E0 || l === Infinity ? '就过到这里' : '过完这辈子', t: 5, w: 20, go: E0 || l === Infinity ? '就过到这里' : '把剩下的日子过完', h: E0 ? `结局还是${E0.n}` : l === Infinity ? '看看故事的后来' : `一直过到${age + left}岁，看看故事的后来` }].filter(Boolean);
  if (isK(c)) {
    L[0] = { ...L[0], n: '继续活动', go: `继续活动，再过${yr}年${meet ? `，走到${meet.n}` : ''}`, h: c.power >= SIEGE_POW ? `传闻会越来越大。你已经够强了，再这么闹下去会招来围剿${(c.fame || 0) >= SIEGE_FAME ? '，眼下随时可能' : ''}` : '有特殊事件和研究可做，传闻也会越来越大' };
  }
  if (D) L.splice(1, 0, { id: 'sleep', n: D[0], t: 6, w: 30, go: `${D[1]}${yr}年${meet ? `，${D[2]}就是${meet.n}` : ''}`, h: D[3] });
  return { key: 'rest', head: '余生', title: '余生', btn: '剩下的日子', ms: .6, ask: '', askPick: isK(c) ? `你的名声是${c.fame || 0}。接着闹，还是睡一觉？` : l === Infinity ? '你不会老死，日子还长着。' : `你${age}岁了，还能活${left}年。`, list: L, pick: L, put: o => {
    if (o.id === 'live') { st.ph = 'live'; return; } if (o.id === 'stop') { if (E0 && !lastDue(c)) { finale(c, E0.n, E0.d, E0.t); return; } if (l !== Infinity) { st.rest.y += span - trueAge(c); pupilsAge(c, l); } if (lastDue(c)) return lastCall(c); st.ph = 'after'; return; } st.rest.y += l !== Infinity && !meet && y >= l ? span - trueAge(c) : y; if (!meet) pupilsAge(c, y); if (meet) { st.rest.to = meet.id; st.rest.gap = st.rest.y; }
    if (o.id === 'sleep') { c.fame = Math.max(0, (c.fame || 0) - 2); note(c, D[4](yr)); ageUp(c, 'one', y); st.ph = 'rest'; return; }
    if (isK(c)) { c.fame = (c.fame || 0) + 1; if (siegeDue(c)) return siege(c); }
    st.ph = 'year'; } };
}
function yearStep(c) {
  const st = c.st, k = canLab(c) ? 60 : 48; const T = (st.rest && restLeft(c) === Infinity ? st.rest.to ? '这些年' : '这一百年' : '今年') + '有没有特殊事件'; return { key: 'year', title: T, btn: T, ms: .7, ask: '有的话，能多出几次做研究的工夫。', list: [{ id: 'yes', n: '有', t: 12, w: k }, { id: 'no', n: '没有', t: 3, w: 100 - k }], put: o => {
    if (!st.rest) { st.ph = 'daily'; return; } if (o.id === 'yes') { st.ph = 'yearwhat'; return; } note(c, `到${fullYears(c)}岁为止，日子和往年没有什么两样。`); st.days = restLeft(c) === Infinity ? 2 : 1; st.next = 'rest'; st.ph = 'daily'; } };
}
function yearWhat(c) {
  const st = c.st, A = c.kind.id === 'curse' ? YEARS.curse : [...(YEARS[foreverOf(c)] || []), ...YEARS[here(c).old ? 'old' : 'now'], ...YEARS.any], F = A.filter(e => e.id !== st.rest?.was && !(e.note && !canStudy(c)) && !(e.pupil && !canTake(c))), list = F.filter(e => !st.seen[e.id]);
  return { key: 'yearwhat', title: '特殊事件', btn: '看是什么事', ms: .7, ask: '', list: list.length ? list : F.length ? F : A.filter(e => !e.note && !e.pupil), put: o => {
    if (!st.rest) { st.ph = 'daily'; return; } st.seen[o.id] = 1; st.rest.was = o.id; note(c, `${fullYears(c)}岁那年，${o.d}`); if (o.note && canStudy(c)) { const s = learn(c, 'science'); note(c, `你照着笔记一页一页地试，学会了${s.n}。`, 'up'); } if (o.pupil) { const L = pupilPool(c); gainPupil(c, L[hash([st.seed, 'pu'].join()) % L.length]); }
    const y = o.y + (restLeft(c) === Infinity ? 1 : 0); st.days = y; st.yearLab = st.i; st.next = 'rest'; note(c, `能多安排${y === 2 ? '两' : CN[y]}次${canLab(c) ? '，这段时间做实验更容易成' : ''}。`, 'up'); st.ph = 'daily'; } };
}
// 余生里能做的事：做实验、练功、造东西，不会的可以自己学。剧情里的大事都过去了，不再出任务
const REST_DO = new Set(['lab', 'drill', 'forge', 'sew', 'study', 'mendx', 'wakey', 'rumor', 'molt', 'pupil', 'take']);
function restPlans(c) {
  const L = [canStudy(c) && { id: 'sci', n: '自学咒术科学', s: '咒术科学', t: 10, via: 'sci', go: '自学咒术科学', h: `${Math.round(sciRate(c) * 100)}%能学会，学会了就能做实验` }, ...planList(c).filter(o => REST_DO.has(o.via))].filter(Boolean).map(o => ({ ...o, w: o.via === 'lab' ? 30 : 10 }));
  return L.length ? L : [{ id: 'idle', n: '歇着', t: 4, w: 10, via: 'idle', go: '歇着', h: '什么都不做' }];
}
const sciRate = c => clamp(.18 + .03 * ((c.stats.gift || 0) - 5) + .08 * (c.st.sciT || 0), .06, .75);
function sciStep(c) {
  const st = c.st, p = Math.round(sciRate(c) * 100); return { key: 'sci', title: '自学咒术科学', btn: '学没学会', ms: .7, ask: '', list: [{ id: 'yes', n: '学会了', t: 12, w: p }, { id: 'no', n: '还没有入门', s: '没入门', t: 3, w: 100 - p }], put: o => {
    if (o.id === 'yes') { learn(c, 'science'); note(c, '你从解剖老鼠开始，一步一步摸到了门道，学会了咒术科学。', 'up'); } else { st.sciT = (st.sciT || 0) + 1; note(c, '你把能找到的书全看了一遍，还是有一大半看不懂。下次把握会大一些。'); } spent(c); } };
}
const ROADS = { rest: restStep, sci: sciStep, year: yearStep, yearwhat: yearWhat, rumor: rumorStep, eat: eatStep, digest: digestStep, shell: shellStep, lab: labStep, labroll: labRoll, selfup: selfStep, gulp: gulpStep, graft: graftStep, graftroll: graftRoll, ghost: ghostStep, relic: relicStep, prep: prepStep, intel: intelStep, snatch: snatchStep, mendscar: mendStep, arc: c => arcStep(c), trio: c => trioStep(c) };
function pathStep(c) {
  const st = c.st;
  if (st.ph === 'daily') {
    if (isK(c) && !c.fear) return fearStep(c); if (st.shell) return shellStep(c); if (st.molt > 0) return cocoonStep(c);
    if (c.scars?.length && canRegrow(c) && badScars(c).length) { c.scars = c.scars.filter(s => s.fit); note(c, '你的反转术式练到了火候，缺掉的地方一夜之间长了回来。', 'up'); }
    if (secretDue(c)) return secretStep(c);
    if (kidOf(c)?.bad) { kidOf(c).bad = 0; }
  }
  return ROADS[st.ph]?.(c) || null;
}
function pathPlans(c) {
  const st = c.st, G = c.ghosts?.length && st.i > 0 ? ghostsLeft(c) : [], q = st.intel?.at === (comingFoes(c)?.at ?? -1) && st.invite ? null : comingFoes(c), d = kidOf(c);
  return [
    isK(c) && c.fear && { id: 'rumor', n: '散布传闻', t: 9, via: 'rumor', go: '散布传闻', h: `让更多人怕${FEAR[c.fear].n}，${FEAR[c.fear].up.map(nameOf).join('或')}会涨，名声${c.fame || 0}` },
    canMolt(c) && { id: 'molt', n: '结成咒胎', t: 12, via: 'molt', go: '结成咒胎', h: '先躲过两回，破壳以后换一个新形态' },
    canLab(c) && labOpen(c).length && { id: 'lab', n: '做实验', t: 10, via: 'lab', go: '做实验', h: '延寿、移植术式、咒胎、改造自己、咒物' },
    yagaHere(c) && sewLv(c) < 5 && { id: 'yaga', n: '跟夜蛾学艺', t: 9, via: 'yaga', go: '跟夜蛾正道学做咒骸', h: sewXp(c) < yagaCap(c) ? `手艺是${CRAFT[sewLv(c)]}，交情够他往下教` : `手艺是${CRAFT[sewLv(c)]}，交情再深一层他才肯往下教` },
    d && { id: 'kid', n: '陪' + d.n, t: 7, via: 'kid', go: `陪${d.n}待一天`, h: `亲近${'●'.repeat(clamp(c.love ?? 3, 0, 5))}，没人陪他会走` },
    badScars(c).length && !canRegrow(c) && castOf(c).includes('shoko') && { id: 'mendscar', n: '找家入治伤', t: 8, via: 'mendscar', go: '找家入硝子治伤', h: `治${SCARS[badScars(c)[0].k].n}，不一定能好` },
    q && !(st.intel?.at === q.at && !prepFriends(c, q.at).length) && { id: 'prep', n: '做准备', t: 8, via: 'prep', go: `为${chapPrep(c, c.st.path[q.at])}做准备`, h: '查清对手的底细，或者约人一起上' },
    G.length && { id: 'ghost', n: '从前的角色', t: 12, via: 'ghost', go: '打听从前的角色', h: G.map(g => g.n).join('、') },
    ...arcPlans(c),
  ].filter(Boolean);
}
const PATH_GO = { molt: c => { c.st.molt = 2; note(c, '你找了个没有人的山洞，把自己裹进了一层黑色的壳里。'); }, kid: playKid, yaga: askYaga, arc: (c, o) => { c.st.arc = o.arc; c.st.ph = 'arc'; } };
const goPath = (c, o) => PATH_GO[o.via] ? (PATH_GO[o.via](c, o), true) : ROADS[o.via] ? (c.st.ph = o.via, true) : false;
