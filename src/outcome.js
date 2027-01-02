/* ---------- 一站办得怎么样，决定谁没事 ---------- */
// 一站只办一件事。这件事办成了，跟它有关的人就没事，后面那句话说清楚是怎么没事的。没有办成，或者你去了别处，就照原来的路走
// 事件自己的旗子跟这个人的旗子一样的（比如八十八桥打赢了救下坏相和血涂），win 里已经说明白了，不用再写在这里
const DECIDES = {
  yb3: { hotta: '名单上的下一个是一级术师堀田，他因为这条规矩捡回了一条命。' },
  p14: { kuroi: '黑井美里留在电梯口挡过甚尔，你们回去找到她的时候还有一口气。家入硝子缝了一整夜，她断了一条胳膊，命保住了。' },
  f2: { okazaki: '困在里面的冈崎正也被你们背了出来，断了两条腿，人还清醒。他妈妈跟着救护车去了医院。' },
  f4: { yujiF: '三天以后，五条悟亲自带着一年级的学生进了少年院，虎杖悠仁平平安安地走了出来。' },
  mx3: { junpei: '没过多久，有人把一根宿傩的手指放进了吉野家，顺平的妈妈没有撑到天亮。他头一个来找的人是你，你陪他坐了一整天。他没有去找真人，过了一个星期，自己跑到高专去问能不能学怎么对付咒灵。' },
  k3: { guards: '你赶到忌库的时候，真人已经拿着六根手指和三具咒胎九相图走了。两个看守倒在地上还有气，家入硝子把他们救了回来。' },
  k5: { guards: '墙上的符纸一变红，你就往忌库跑。真人已经拿着六根手指和三具咒胎九相图走了，两个看守倒在地上还有气，家入硝子把他们救了回来。' },
  h2: { hakari: '收拾战场的时候，有个保守派的高层嫌秤金次的术式上不了台面，当着众人的面叫他滚。你按住了秤金次的拳头，那一拳打在了墙上，他没有被停学。' },
  h3: { getoD: '五条悟提前脱了身，赶回高专的时候，乙骨忧太和里香刚轰掉夏油杰的一条手臂，总监部的人还没有到。五条悟没有动手，他把夏油杰藏进了高专地下的房间，给总监部的报告上写的是尸骨无存。' },
  c8: { yaga: '桌上压着一份处刑令，上面写的是夜蛾正道。你连夜把消息递了出去，他躲进了天元的结界，胖达守在入口，没有让一个人进去。' },
  c14: { tsumiki: '你把昏过去的万背出了结界。天使的光照了一整夜，把她从伏黑津美纪的身体里赶了出去。津美纪醒过来，先问惠在哪里。' },
  x7: { kenjaku24: '乙骨忧太没有能进得了门。羂索陪高羽史彦演完了整场漫才，从后门离开了。' },
  e10: { uro: '挖坑的时候你们就听见了风声，藤原家要找人担下打败仗的罪，挑中了乌鹭亨子。你当天夜里送她离开了平安京，藤原家对外说她死在了山里。' },
  e16: { yorozu: '万趁乱冲进大殿，扑到了宿傩身上，里梅的冰刃全对准了她的后背。宿傩正在兴头上，没有动手，你把她拽出了大殿。' },
  d9: { mine: '挖到第五天，底下还活着的十一个人都被背了出来，最小的那个才九岁。' },
  d14: { youth: '推荐信上还有一个刚满二十岁的年轻人，本来排在你后面。鹿紫云一打过了瘾，没有再去见他，他回老家练刀去了。' },
  mw3: { daiku: '盖大殿的老木匠也没有事。起火的时候他不肯走，说要守着自己盖的房子，是你把他从大梁底下背出来的。' },
  i10: { nine: '你跟上面的人磨了半年，他们总算答应在忌库里给九个孩子留一盏灯。看守每天都会进去，陪他们说几句话。' },
};
// 上面那句话里顺带说了结局的人，后面不用再说一遍
const HUSH = { mx3: 'nagi' };
// 先前救下的人，到了这里会自己把事情办成
const BECAUSE = {
  mecha: { mole: '与幸吉早就把交货的日子告诉了高专，真人刚动手，五条悟就站到了水坝上。' },
  mai: { naobito: '禅院直毗人的伤刚养好，他听见动静赶了过来，叫人打开了坑门。' },
  tsumiki: { hana: '来栖华没有受伤，她在御所湖边上找到了万。' },
  gojo24: { plan: '乙骨忧太和家入硝子就等在两条街以外，马上赶了过去。' },
  choso24: { bros: '坏相和血涂从两边冲了上来，三个人一起挡在了前面。' },
};
// 没有现成的事可以办，就单独摆出来让你去。要动手的写上对面是谁，and 是你怎么动的手，lv 是大概要多强；不写的转一次，看你赶不赶得上、说不说得动
const GO_FOE = {
  toji0: { foe: ['g1', 'g1h'], as: '坑里的咒灵', and: '你跟着跳了下去。', win: '甚尔跟你一起爬出了坑，当天夜里就离开了禅院家，嘴角缝了四针。他问清楚你叫什么，说这份人情以后一定还。' },
  kanamori: { foe: ['curserS', 'curser1'], as: '教主的手下', and: '守着电梯的是夏油杰的手下。' },
  riko2: { foe: ['curserS'], and: '你先一步拦在了楼道里。' },
  war17: { foe: ['sg2'], big: 1, kill: 2, lv: 7, and: '你冲了上去，要先把围着学生的咒灵清掉。' },
  geto_h: { foe: ['kenjaku'], big: 1, kill: 1, lv: 8, ally: ['geto'], and: '你赶到的时候，夏油杰已经被逼到了墙边。', win: '夏油杰放出虹龙，把隧道顶撞穿了一个大洞，带着你飞了出去。羂索没有追上来，站在洞底下看着你们离开。' },
  geto_h2: { foe: ['kenjaku'], big: 1, kill: 1, lv: 8, ally: ['geto'], and: '你陪着夏油杰一起走了进去。' },
  geto_u: { foe: ['kenjaku'], big: 1, kill: 1, lv: 8, and: '你挡在了床前面。' },
  riko_h: { foe: ['kenjaku'], big: 1, kill: 1, lv: 8, and: '你从堤坝上跳下去，把她拉到了身后。' },
  you_h: { foe: ['kenjaku'], big: 1, kill: 1, lv: 0, and: '' },
  nagi: { foe: ['g1', 'g1h'], and: '你赶到的时候，头一只已经爬上了阳台。' },
  okazaki: { foe: ['g1', 'g1h'], and: '你从后面的围墙翻了进去。' },
  sendai: { foe: ['mahitoA'], big: 1, kill: 2, lv: 5.5, and: '你从窗户跳进去，拦在了两个学生前面。' },
  shrine: { foe: ['jogo'], big: 1, kill: 2, lv: 7, and: '你在石阶中间拦住了它。', win: '漏瑚没有能走完那条石阶。老宫司带着孙女从后山下来，把手指交给了高专，神社还是烧成了灰。' },
  tunnel: { foe: ['mahitoA'], big: 1, kill: 2, lv: 5.5, and: '你顺着隧道走进去，挡在了还没有下车的人前面。' },
  fisher: { foe: ['dagon'], big: 1, kill: 2, lv: 6, and: '你让村里的人先往山上走，自己留在了码头。' },
  north: { foe: ['warden'], big: 1, kill: 1, lv: 5.5, ally: ['yuji'], and: '你赶到的时候，虎杖悠仁的肩膀上已经挨了一刀。' },
  mecha: { foe: ['mahitoB'], big: 1, kill: 2, lv: 7, ally: ['mecha'], and: '你顺着闸门跳了下去。' },
  yaga: { foe: ['gaku'], big: 1, kill: 1, lv: 5, and: '你护着夜蛾正道往外冲，乐岩寺嘉伸的电吉他先响了。' },
  mai: { foe: ['ogi'], kill: 1, lv: 5, and: '你踢开坑口的铁门跳了下去，禅院扇提着刀追了进来。' },
  mai2: { foe: ['naoya'], big: 1, kill: 2, lv: 6, ally: ['maki'], and: '你从楼梯冲了上去，跟她站到了一起。' },
  bath: { foe: ['uraume'], big: 1, kill: 2, lv: 6.5, and: '你拦在了她和忌库中间。' },
  fusa: { foe: ['ekiki'], and: '你伸手把它扯了下来。' },
};
GO_FOE.geto_f = GO_FOE.geto_h;
Object.assign(PACK, {
  Ltoji0: { g1: ['g2', 'g2'], g1h: ['g2', 'g3'] }, Lkanamori: { curserS: ['thug'], curser1: ['thug', 'thug'] }, Lriko2: { curserS: ['curser1', 'thug'] }, Lwar17: { sg2: ['sg3', 'g1'] }, Lnagi: { g1: ['g2', 'g3'], g1h: ['g2', 'g2'] }, Lokazaki: { g1: ['g2'], g1h: ['g2', 'g3'] },
  Ltunnel: { mahitoA: ['kaizoB'] }, Lnorth: { warden: ['so2'] }, Lyaga: { gaku: ['s1', 's2'] }, Lmai: { ogi: ['g1', 'g2'] }, Lmai2: { naoya: ['kukuru', 'kukuru'] },
});
// 这几个人要先认识，或者要先站到那一边，才轮得到你去管。写 0 的是已经有别的事管着他们
const KNOWN_ONLY = {
  riko: 0, kuroi: 0, gojo24: 0, kashimo24: 0, choso24: 0, kenjaku24: 0, toji: c => !!c.st.rel.toji || lifeOk(c, 'toji0'), bros: c => c.st.side === 'B' || ['choso', 'eso', 'kechizu'].some(q => c.st.rel[q]), naoya: c => c.st.side === 'B' || !!c.st.rel.naoya || c.clan?.id === 'zenin',
  getoD: c => good(c, 'geto') || good(c, 'gojo'), body: c => good(c, 'geto') || good(c, 'gojo') || good(c, 'shoko'), yujiF: c => !!c.st.rel.yuji, geto: c => !!c.st.rel.geto,
};

/* ---------- 你去哪里 ---------- */
// 你自己去，办得成有几分。靠嘴的看你们熟不熟，靠身手的看你有多强，先前救下的人也会让这一回更容易
function myWay(c, F) {
  const r = F.who && c.st.rel[F.who], near = r && BOND[r.k].g ? r.lv : 0, kin = (F.kin || []).some(x => good(c, x)), lead = .07 * leadOf(c, F);
  if (F.soft) return { id: 'talk', p: clamp((F.easy ? .7 : .48) + .03 * (c.power - F.lv) + (near ? .1 + .1 * near : kin ? .14 : 0) + lead, .15, .93) };
  const W = []; if (!c.st.hurt) W.push({ id: 'me', p: chance(c, F, c.power + 1, .94) }); if (F.talk) W.push({ id: 'talk', p: clamp((near ? .38 + .14 * near : kin ? .46 : .24) + lead, .1, .88) });
  return W.sort((a, b) => b.p - a.p)[0] || null;
}
const KNEW = '上一世你见过这件事', wayHint = (c, F, o) => `有${Math.round(o.p * 100)}%能${o.id === 'talk' ? '说动' : '办成'}${c.known?.includes(F.id) ? '，' + KNEW : ''}`;
function lifeEv(c, F) {
  const W = GO_FOE[F.id], e = { id: 'L' + F.id, life: F.id, n: F.n, go: F.go, s: '', where: '', w: 8 }, d = sceneOf(c, F);
  if (W && c.power >= (W.lv || 0) - 1.5) { const foe = F.id === 'tunnel' && c.st.path[c.st.i] === 'bridge' ? ['mahitoB'] : W.foe, lead = leadOf(c, F); return lazy({ ...e, t: F.t, d: d + (W.and || ''), foe, kill: W.kill ?? 1, win: W.win || sayOf(c, F.ok), ...(W.big ? { big: 1 } : {}), ...(W.as ? { as: W.as } : {}), ...(W.ally ? { ally: W.ally } : {}), ...(lead > 0 ? { soft: [Math.min(1.5, lead * .6), 1] } : {}) }, () => c.known?.includes(F.id) ? KNEW : ''); }
  const o = myWay(c, F); return o && o.p >= .1 ? lazy({ ...e, t: F.t, d }, () => wayHint(c, F, o)) : null;
}
// 这件事办成了管得到哪几个人
const decided = (c, e) => [...Object.keys(DECIDES[e.id] || {}), ...(HUSH[e.id] || '').split(' '), ...(e.flag ? LIVES.filter(F => F.flag === e.flag).map(F => F.id) : [])];
const canDo = c => { const T = tags(c); return evsOf(c).filter(e => !e.hid && fits(c, { ...e, lv: e.lv && [e.lv[0] - 1.5, e.lv[1] + 1] }, T) && !gone(c, e, T)); };
// 眼下能单独去管的人，最多摆三件。别人冲着他来的排前面，认识的其次
function lifeOpts(c) {
  const st = c.st; if (st.meddled || ['shibuya', 'pact'].includes(st.path[st.i])) return [];
  const by = new Set(canDo(c).flatMap(e => decided(c, e))), L = atRisk(c).filter(F => !by.has(F.id) && !F.away?.(c) && inReach(c, F) && (!(F.id in KNOWN_ONLY) || KNOWN_ONLY[F.id] && KNOWN_ONLY[F.id](c)));
  const v = F => (F.plan ? 4 : 0) + (F.who && good(c, F.who) ? 3 : F.who && st.rel[F.who] ? 2 : 0) + hash([st.i, F.id, c.log?.length].join()) % 100 / 100, top = [...L].sort((a, b) => v(b) - v(a));
  const out = []; for (const F of top) { if (out.length > 2) break; const e = lifeEv(c, F); if (e) out.push([F, e]); } return L.flatMap(F => out.filter(o => o[0] === F).map(o => o[1]));
}

/* ---------- 办成了 ---------- */
function lifeWon(c, F, t) {
  const st = c.st; if (t) note(c, t); (st.life ||= {})[F.id] = 'ok'; if (!F.quiet && F.flag && !flagged(c, F.flag) && !st.flags.includes(F.flag)) flag(c, F.flag); if (F.tag) st.tags.add('f:' + F.tag);
  if (F.also && !lifeOk(c, F.also)) { const A = LIFE[F.also]; st.life[A.id] = 'ok'; flag(c, A.flag); if (A.who) thank(c, A.who); }
  for (const q of [F.who, ...(F.with || [])]) if (q && WHO[q]) thank(c, q, F.quiet, F.tie);
}
function decide(c, e) {
  const st = c.st, D = DECIDES[e.id] || {}, at = st.path[st.i], open = F => F && lifeAt(c, F, at) && F.s.includes(st.side) && !st.life?.[F.id] && !lifeOk(c, F.id) && !(F.brain && noBrain(c)) && !(F.game && st.calm) && (!F.if || F.if(c));
  if (nightOn(c)) return; if (e.life) { const F = LIFE[e.life]; if (!st.life?.[F.id]) lifeWon(c, lifeFor(c, F)); return; }
  for (const id in D) if (open(LIFE[id])) lifeWon(c, lifeFor(c, LIFE[id]), sayOf(c, D[id])); for (const id of (HUSH[e.id] || '').split(' ')) if (id && !st.life?.[id] && !lifeOk(c, id)) (st.life ||= {})[id] = 'no';
}
// 赶不赶得上、说不说得动，转一次
const WAY = { ok: ['你丢下手边的事赶了过去。', '你一路赶到了跟前。', '你抢在最后一刻冲了进去。'], no: ['你丢下手边的事往那边赶，到的时候还是晚了一步。', '你在半路上被人拦了下来，没有能赶到跟前。', '你拼了命往那边跑，还是没有来得及。'] };
// 本来就站在旁边的，不能说成从别处赶过去
const WAY_OWN = {
  hana: ['你一直守在她旁边，抢先一步冲了上去。', '你就守在她旁边，可是宿傩比你快了一步。'], yorozu: ['你从席上冲了出去，抓住她的后领就往外拖。', '你刚从席上站起来，冰刃就已经落了下去。'], heads: ['你跳进场子，隔在了两个人中间。', '你跳进场子的时候，两个人已经打出了最后一下。'],
  mother: ['你从后墙翻了进去，撬开了正殿的锁。', '你翻进寺院的时候，正殿的灯已经灭了。'], hotta: ['你一路赶到了高架桥底下。', ''],
};
function fatalStep(c) {
  const st = c.st, F = lifeFor(c, LIFE[st.whose]), talk = F.soft || st.way === 'talk', p = st.odds, tough = !talk && F.lv > c.power - 1.5;
  const L = [{ id: 'yes', n: talk ? '说动了' : '赶上了', t: 12, w: p * (tough ? 70 : 100) }, tough && { id: 'yes2', n: '赶上了，你受了伤', s: '你受了伤', t: 9, w: p * 30 }, { id: 'no', n: talk ? '没有说动' : '没有赶上', t: 3, w: (1 - p) * (tough ? 60 : 100) }, tough && { id: 'no2', n: '没有赶上，你也受了伤', s: '也受了伤', t: 1, w: (1 - p) * 40 }].filter(o => o && o.w > 0);
  return { key: 'fatal', title: F.go, btn: '看结果', ms: .7, ask: '', list: L, put: o => {
    const ok = o.id[0] === 'y', t = (talk && F.say ? F.say[ok ? 0 : 1] : WAY_OWN[F.id]?.[ok ? 0 : 1] ?? say1(c, WAY[ok ? 'ok' : 'no'])) + sayOf(c, ok ? F.ok : F.no); st.life ||= {};
    if (ok) { lifeWon(c, F, t); if (!nightOn(c)) apply(c, talk ? { ctl: 1 } : { body: 1 }); } else { note(c, t); st.life[F.id] = 'no'; F.hit?.(c); }
    if (o.id === 'yes2' || o.id === 'no2') { st.hurt = 1; note(c, '你自己也受了重伤，得躺一阵子。', 'down'); }
    if (nightOn(c)) return nightNext(c); turn(c);
  } };
}
// 守在新宿的战场边上往外抬人，能抬回来几个看这一转
function pullStep(c) {
  const st = c.st, R = atRisk(c), L = ['choso24', 'kashimo24', 'gojo24'].map(id => R.find(F => F.id === id)).filter(Boolean); if (!L.length) { turn(c); return storyNext(c); }
  const P = L.map(F => clamp(({ choso24: .66, kashimo24: .48, gojo24: .34 }[F.id]) + .03 * (c.power - 7) + .07 * leadOf(c, F) + (Object.keys(BECAUSE[F.id] || {}).some(k => lifeOk(c, k)) ? .4 : 0), .1, .95)), W = []; let q = 1; P.forEach((p, i) => { W.push(q * (1 - p)); q *= p; }); W.push(q);
  return { key: 'pull', title: '抬回来了几个人', btn: '冲进去抬人', ms: .8, ask: '', list: W.map((w, i) => ({ id: 'n' + i, n: i ? i > 1 && i === L.length ? `${i > 2 ? '三' : '两'}个人都抬回来了` : `抬回来${i > 1 ? '两' : '一'}个人` : '一个都没有赶上', s: i ? '抬回来' + '一两三'[i - 1] + '个' : '都没赶上', t: [3, 8, 11, 13][i], w: 100 * w })), put: o => {
    const n = +o.id.slice(1); st.life ||= {}; for (const F of byTurn(c, L)) if (L.indexOf(F) < n) lifeWon(c, F, sceneOf(c, F) + sayOf(c, F.ok)); else { note(c, lostSay(c, F)); st.life[F.id] = 'no'; } turn(c);
  } };
}

/* ---------- 你没有去管的 ---------- */
// 这几件不办也没有出什么事，只是照旧，就不用再提。里梅的事要等宿傩倒下才说得到，写在 paths.js 的 lastWord 里
const AS_USUAL = new Set(['maki2', 'mole', 'plan', 'panda86', 'nine', 'yuka', 'uraume24']);
// 讲别处的事以前先交代一句，几种说法轮着来
const ELSEWHERE = ['这段时间里，别的地方也出了事。', '你在这边忙着的时候，别的地方也出了事。', '别处的消息也陆续传了过来。'], ELSE_AT = { heian3: '宴席散场以前，大殿里还出了一件事。', edo1: '比武场上的结果也出来了。', shinjuku: '战场上的消息陆续传了过来。' }, elsewhere = c => ELSE_AT[c.st.path[c.st.i]] || ELSEWHERE[(c.st.i + (c.st.night?.k || 0)) % ELSEWHERE.length];
const PAL_SAY = ['{d}跟你交情好，听到消息就替你赶了过去。', '{d}离得近，你一个电话打过去，他马上就动了身。'], PAL_OLD = ['{d}跟你交情好，听到消息就替你赶了过去。'], DOLL_SAY = ['你派出去的{d}先一步赶到了。'];
// 熟人和咒骸会替你跑一趟，本事够得着才算数，一站只跑一件。只有挡住人、把人背出来这一类事他们办得了。五条悟哪里都忙，不算在里面
const RUNS = new Set('haibara okazaki nagi guards mecha yaga mai mai2 bath riko2 sendai shrine tunnel fisher north mine fusa'.split(' '));
function runner(c, L) {
  let best = null; const K = L.filter(F => RUNS.has(F.id) && inReach(c, F));
  for (const F of K) { const q = helper(c, F, 0, 'gojo'), p = q ? chance(c, F, q.L, .85) : 0; if (p >= .6 && (!best || p > best.p)) best = { F, p, nm: WHO[q.id].n, say: here(c).old ? PAL_OLD : PAL_SAY }; for (const d of dollsOut(c)) { const p = chance(c, F, dollLv(c, d) - .4, .8); if (p >= .6 && (!best || p > best.p)) best = { F, p, nm: d.n, say: DOLL_SAY }; } }
  return best;
}
function othersGo(c, L, tell) {
  const st = c.st, due = F => Object.keys(BECAUSE[F.id] || {}).find(k => lifeOk(c, k)), run = runner(c, L.filter(F => !due(F))); st.life ||= {};
  for (const F of L) {
    if (st.life[F.id] || F.if && !F.if(c)) continue; const k = due(F), why = k ? BECAUSE[F.id][k] : run?.F.id === F.id ? say1(c, run.say).replace('{d}', run.nm) : '';
    if (why) { netLife(c, F.id, 'ok'); if (hears(c, F)) tell(sceneOf(c, F) + why + sayOf(c, F.ok)); } else { st.life[F.id] = 'no'; if (hears(c, F) && !AS_USUAL.has(F.id)) tell(lostSay(c, F)); F.hit?.(c); }
  }
}
function settleRest(c) {
  const st = c.st, R = atRisk(c); let told = 0; st.life ||= {};
  // 自己去过、没有办成的那一件先说完
  for (const F of R) if (st.seen['sc_' + F.id]) { st.life[F.id] = 'no'; note(c, lostSay(c, F)); F.hit?.(c); }
  othersGo(c, R, t => { if (!told++) note(c, elsewhere(c)); note(c, t); });
}
// 打宿傩要排队：排在你前面的人，在你上场之前就倒下了
function beforeYou(c, e) {
  const st = c.st, at = SUK_AT[e.id]; if (!at || st.path[st.i] !== 'shinjuku' || st.seen.queued) return; st.seen.queued = 1;
  othersGo(c, atRisk(c).filter(F => SUK_DIE[F.id] < at), t => note(c, t));
}
