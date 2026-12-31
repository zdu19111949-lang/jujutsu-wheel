// 网状叙事：没人插手的事由世界自己算。前面每件事的结果都会推动后面的事，羂索的办法走不通就换后手
// p 是不照原著走的机会，m 是哪件事变了会把它推高或拉低多少，a 是照原著的说法，b 是变了的说法
// sec 是当时没人知道的事，写着走到哪个节点才传出来；big 是谁都会听说的大事
const NET = [
  { id: 'toji0', at: 'birth', p: 0, a: '甚尔留在禅院家', b: '甚尔离开禅院家' },
  { id: 'riko', at: 'plasma', p: .16, m: { toji0: 1.6 }, a: '天内理子死了', b: '天内理子活着' },
  { id: 'kuroi', at: 'plasma', p: .2, m: { toji0: 1.4, riko: .5 }, a: '黑井美里死了', b: '黑井美里活着' },
  { id: 'toji', at: 'plasma', p: .1, m: { toji0: 1.5, riko: .5 }, a: '伏黑甚尔死了', b: '伏黑甚尔活着' },
  { id: 'haibara', at: 'geto', p: .2, a: '灰原雄死了', b: '灰原雄活着' },
  { id: 'girls', at: 'geto', p: .1, a: '两个女孩关在笼里', b: '两个女孩逃出村子' },
  { id: 'geto', at: 'geto', p: .11, m: { riko: 1.7, haibara: 1, girls: .8 }, a: '夏油杰叛逃', b: '夏油杰没有叛逃' },
  { id: 'maki2', at: 'yuta', p: 0, a: '真希一直是四级', b: '真希升了二级' },
  { id: 'hakari', at: 'parade', p: .2, a: '秤金次被停学', b: '秤金次留在高专' },
  { id: 'getoD', at: 'parade', p: .07, m: { riko: .6, haibara: .4 }, w: ['geto'], a: '夏油杰死在圣诞夜', b: '夏油杰活过圣诞夜' },
  { id: 'body', at: 'parade', p: .1, w: ['getoD'], a: '夏油杰的遗体丢了', b: '夏油杰的遗体火化了' },
  { id: 'kbody', at: 'parade', w: ['geto', 'getoD', 'body'], sec: 'culling', a: '羂索换上夏油杰的身体', b: '羂索换了别人的身体' },
  { id: 'yujiF', at: 'finger', p: .12, a: '虎杖悠仁死过一次', b: '虎杖悠仁没有死' },
  { id: 'okazaki', at: 'finger', p: .2, m: { yujiF: .5 }, a: '冈崎正死了', b: '冈崎正活着' },
  { id: 'nagi', at: 'mahito', p: .12, a: '吉野凪死了', b: '吉野凪活着' },
  { id: 'junpei', at: 'mahito', p: .16, m: { nagi: 4 }, a: '吉野顺平死了', b: '吉野顺平活着' },
  { id: 'mole', at: 'event', p: .08, sec: 'shibuya', a: '与幸吉替羂索递消息', b: '与幸吉反过来骗羂索' },
  { id: 'guards', at: 'event', p: .16, m: { mole: .8 }, a: '忌库看守死了', b: '忌库看守活着' },
  { id: 'mecha', at: 'bridge', p: .12, m: { mole: 1.6 }, a: '与幸吉死了', b: '与幸吉活着' },
  { id: 'bros', at: 'bridge', p: .12, a: '坏相和血涂死了', b: '坏相和血涂活着' },
  { id: 'gojo', at: 'shibuya', p: .07, m: { kbody: 1.9, mole: .8, mecha: .7, geto: .5 }, big: 1, a: '五条悟被封印', b: '五条悟没有被封印' },
  { id: 'geto18', at: 'shibuya', p: .1, big: 1, a: '夏油杰死在了涩谷', b: '夏油杰活着走出了涩谷' },
  { id: 'awake', at: 'shibuya', p: .05, m: { gojo: 2.8, mecha: .4 }, big: 1, a: '宿傩在涩谷醒来', b: '宿傩没有醒' },
  { id: 'jogo', at: 'shibuya', p: .04, w: ['awake', 'gojo'], a: '漏瑚死了', b: '漏瑚活着' },
  { id: 'hanami', at: 'shibuya', p: .05, a: '花御死了', b: '花御活着' },
  { id: 'dagon', at: 'shibuya', p: .05, a: '陀艮死了', b: '陀艮活着' },
  { id: 'ino', at: 'shibuya', p: .14, m: { mecha: -.7, gojo: -.5, toji: -9 }, a: '猪野琢真受了重伤', b: '猪野琢真死了' },
  { id: 'naobito', at: 'shibuya', p: .12, m: { gojo: 1.1, mecha: .5 }, a: '禅院直毗人死了', b: '禅院直毗人活着' },
  { id: 'nanami', at: 'shibuya', p: .13, m: { haibara: 1, gojo: 1.1, mecha: .6, naobito: .5 }, a: '七海建人死了', b: '七海建人活着' },
  { id: 'nobara', at: 'shibuya', p: .14, m: { mecha: .6, gojo: .8, nanami: .3 }, a: '钉崎野蔷薇昏迷', b: '钉崎野蔷薇没事' },
  { id: 'todo', at: 'shibuya', p: .14, m: { nobara: .4, gojo: .6 }, a: '东堂葵没了左手', b: '东堂葵两只手都在' },
  { id: 'toge', at: 'shibuya', p: .14, w: ['awake'], a: '狗卷棘丢了左臂', b: '狗卷棘两只手都在' },
  { id: 'girls2', at: 'shibuya', p: .06, w: ['awake'], a: '菜菜子和美美子死了', b: '菜菜子和美美子活着' },
  { id: 'haruta', at: 'shibuya', p: .08, w: ['awake'], a: '重面春太死了', b: '重面春太活着' },
  { id: 'miwa', at: 'shibuya', p: .1, w: ['gojo'], a: '三轮霞不能再挥刀', b: '三轮霞还能用刀' },
  { id: 'mahito', at: 'shibuya', p: .1, w: ['kbody'], a: '真人死了', b: '真人跑了' },
  { id: 'touch', at: 'shibuya', w: ['kbody', 'mahito'], sec: 'culling', a: '羂索拿到无为转变', b: '羂索没拿到无为转变' },
  { id: 'hunt', at: 'shibuya', p: .26, w: ['gojo'], m: { kbody: .5, mecha: .5, geto: .4 }, big: 1, a: '羂索逃出涩谷', b: '五条悟杀了羂索' },
  { id: 'game', at: 'culling', w: ['touch'], big: 1, a: '死灭回游开始', b: '死灭回游只有古代术师' },
  { id: 'higu', at: 'culling', p: .12, m: { gojo: -.6 }, a: '日车宽见活着', b: '日车宽见死了' },
  { id: 'yaga', at: 'culling', p: .08, m: { gojo: 2.4, awake: 1 }, a: '夜蛾正道被处死', b: '夜蛾正道活着' },
  { id: 'mai', at: 'culling', p: .1, m: { naobito: 1.6, gojo: .5 }, a: '禅院真依死了', b: '禅院真依活着' },
  { id: 'naoya', at: 'culling', p: .08, w: ['mai'], a: '禅院直哉死了', b: '禅院直哉活着' },
  { id: 'hana', at: 'culling', p: .14, m: { gojo: .7 }, a: '来栖华丢了一条手臂', b: '来栖华没有受伤' },
  { id: 'tsumiki', at: 'culling', p: .07, m: { hana: 1.2, gojo: .5 }, a: '伏黑津美纪死了', b: '伏黑津美纪活着' },
  { id: 'yuki', at: 'culling', p: .1, m: { kbody: 1.4, gojo: 1.4 }, a: '羂索带走了天元', b: '羂索没能带走天元' },
  { id: 'plan', at: 'train', p: .14, m: { geto: .8 }, a: '五条悟一个人去', b: '五条悟带了人接应' },
  { id: 'duel', at: 'shinjuku', p: .1, m: { tsumiki: .9, hana: .6, geto: .9, getoD: .6, plan: .4 }, big: 1, a: '五条悟输给宿傩', b: '五条悟打赢宿傩' },
  { id: 'gojo24', at: 'shinjuku', p: .08, w: ['duel'], m: { plan: 1.8, geto: .5 }, a: '五条悟死了', b: '五条悟活着' },
  { id: 'kashimo24', at: 'shinjuku', p: .08, w: ['duel'], a: '鹿紫云一死了', b: '鹿紫云一活着' },
  { id: 'choso24', at: 'shinjuku', p: .14, w: ['duel'], m: { bros: .4, todo: .5 }, a: '胀相死了', b: '胀相活着' },
  { id: 'kenjaku24', at: 'shinjuku', p: .1, m: { yuki: -.4, gojo: -.4 }, a: '羂索死了', b: '羂索跑了' },
  { id: 'fin', at: 'shinjuku', p: .1, w: ['duel'], m: { todo: -.5, tsumiki: -.7, hana: -.6, nanami: -.3, yuki: -.3, gojo24: -.3, higu: .8, game: .7, mai: .4 }, big: 1, a: '宿傩被打倒', b: '宿傩活了下来' },
  { id: 'uraume24', at: 'shinjuku', p: 0, w: ['fin'], a: '里梅死了', b: '里梅离开了新宿' },
];
const NETS = Object.fromEntries(NET.map(e => [e.id, e])), netAt = e => LIFE[e.id]?.or ? [e.at, LIFE[e.id].or] : [e.at];
// 只有世界自己算得出来的几件事，照原著和变了以后各说一句
const NET_SAY = {
  kbody: ['羂索用夏油杰的遗体换了身体，咒灵操术归了他。', '羂索没有等到夏油杰的身体，换上了一个加茂家旁支术师的，手里没有咒灵操术。'],
  awake: ['漏瑚往虎杖悠仁嘴里塞了十根手指，宿傩醒了过来，涩谷站前的楼塌了一大片。', '漏瑚没来得及把手指喂给虎杖悠仁，宿傩没有醒。'],
  ino: ['猪野琢真被打下了楼，命保住了。', '猪野琢真被打下了楼，送到医务室的时候已经没有了呼吸。'],
  touch: ['羂索拿到了真人的无为转变。', '羂索没有拿到真人的无为转变，没法让普通人觉醒。'],
  hunt: ['五条悟追进了隧道，羂索用一整条隧道的塌方拖住他，自己走了。', '五条悟在隧道里追上了羂索，把他的脑子碾成了灰。'],
  game: ['羂索发动了死灭回游，普通人和古代术师都被卷了进去。', '羂索只叫醒了受肉的古代术师，普通人一个都没有觉醒。'],
  higu: ['日车宽见离开了东京第1结界，加入了高专这边。', '日车宽见死在了东京第1结界里。'],
  duel: ['五条悟败给了两面宿傩。', '五条悟在新宿打赢了两面宿傩，伏黑惠也被他拽了出来。'],
  fin: ['两面宿傩最后倒在了虎杖悠仁面前。', '能上的人都上过了，两面宿傩还站着。'],
};
// 前面的事变了，这几个人的下场也跟着换一种
const NET_ALT = {
  jogo: c => netR(c, 'awake') !== 'ok' ? null : netR(c, 'gojo') === 'ok' ? ['no', '漏瑚被五条悟按进地里碾碎了。'] : ['ok', '漏瑚带着没喂出去的手指离开了涩谷。'],
  toge: c => netR(c, 'awake') === 'ok' ? ['ok', ''] : null, girls2: c => netR(c, 'awake') === 'ok' ? ['ok', ''] : null, haruta: c => netR(c, 'awake') === 'ok' ? ['ok', ''] : null,
  miwa: c => netR(c, 'gojo') === 'ok' ? ['ok', ''] : null,
  gojo24: c => netR(c, 'duel') === 'ok' ? ['ok', ''] : null, kashimo24: c => netR(c, 'duel') === 'ok' ? ['ok', ''] : null, choso24: c => netR(c, 'duel') === 'ok' ? ['ok', ''] : null,
};
// 你亲手办成的事，对应的那一件就不用再算
const NET_DID = { dagon: 's4', haruta: 's3', kenjaku24: 'x4', yujiF: 'f2' }, SUK_EV = 'x1 x1a x1c x1d x1e x2 x14 x10 x11 x12 x13 X1 X2'.split(' '), SUK_WON = ['亲手终结了两面宿傩', '代替五条悟战胜了全盛的两面宿傩', '和五条悟联手打赢了全盛的两面宿傩', '在最后关头从背后捅了宿傩一刀', '在新宿正面打赢了全盛的两面宿傩', '在新宿接连打赢了五条悟和两面宿傩'];
// 死灭回游只有古代术师的时候，这些人一直没有觉醒
const HALF = new Set(['higuruma', 'takaba', 'amai']), HALF_FOE = new Set(['higuruma', 'amai', 'haba', 'hanyu', 'remi', 'takaba']);

const webOn = c => !!c?.st?.web, netRec = (c, id) => c.st.web?.r[id], simmed = (c, id) => netRec(c, id)?.by === 'sim', netHalf = c => netRec(c, 'game')?.r === 'ok', netDead = (c, id) => !!c.st?.web?.dead?.[id] || lmGone(c, id);
// 这件事眼下算哪一种结果：ok 是变了，no 是照原著
const netR = (c, id) => netRec(c, id)?.r || (LIFE[id] && lifeOk(c, id) || id === 'gojo' && flagged(c, 'gojofree') ? 'ok' : 'no');
const netRoll = c => ((c.st.seed = (c.st.seed * 1103515245 + 12345) >>> 0) >>> 8) / 16777216;
const netOdds = (c, e, x = 0) => { if (!e.p) return 0; let l = Math.log(e.p / (1 - e.p)) + x + nightPush(c, e.id); for (const k in e.m || {}) if (netR(c, k) === 'ok') l += e.m[k]; l += lmShift(c, e.id); return clamp(1 / (1 + Math.exp(-l)), .005, .95); };
// 是哪几件事推着它走到这一步的。照原著走的那些，原因也是照原著走的
function netWhy(c, e, r) {
  const M = e.m || {}, W = (e.w || []).filter(k => r === 'no' || netR(c, k) === 'ok');
  return [...[...new Set([...W, ...Object.keys(M).filter(k => netR(c, k) === 'ok' ? (M[k] > 0) === (r === 'ok') : r === 'no' && M[k] > .9)])].filter(k => netRec(c, k)), ...lmShiftWhy(c, e.id, r === 'ok').map(x => '@' + x)];
}
function netPut(c, id, r, by, x = {}) {
  const st = c.st, e = NETS[id]; if (!e || st.web.r[id]) return; const n = st.path[st.i], why = netWhy(c, e, r);
  const k = e.sec ? e.sec : x.k ? n : LIFE[id] && !LIFE[id].s.includes(st.side) ? '+' : n;
  const did = by === 'sim' && st.path[st.i] === 'shibuya' ? [...new Set((st.night?.why[id] || []).filter(q => (q[1] > 0) === (r === 'ok')).map(q => q[0]))] : [];
  st.web.r[id] = { r, by, at: n, i: st.i, why, k, ...(x.t ? { t: x.t } : {}), ...(did.length ? { did } : {}) }; lmFact(c, id);
  // 夏油杰死在涩谷，羂索从这天起穿上了他的身体
  if (id === 'geto18' && r === 'no') { (st.web.dead ||= {}).geto = 1; st.tags.delete('f:getobody'); }
}
// 结果落到人身上，后面的剧情就照着变
function netLife(c, id, r) {
  const st = c.st, F = LIFE[id]; if (!F) return; (st.life ||= {})[id] = r; if (r !== 'ok') return;
  if (F.tag) st.tags.add('f:' + F.tag); if (FLAG_ID[F.flag]) st.tags.add('f:' + FLAG_ID[F.flag]);
  if (F.also && !st.life[F.also]) st.life[F.also] = 'ok';
}
const netLive = (c, F) => { const st = c.st; return !(lmAway(c, F) && !lmNet(c, F.id)) && !(F.brain && noBrain(c)) && !(F.game && st.calm) && !F.not?.some(x => st.seen['won_' + x]) && !F.saw?.some(x => st.seen['ev_' + x]) && (!F.if || F.if(c)); };
const evWon = (c, id) => !!c.st.seen['won_' + id], evTook = (c, id) => !!c.st.seen['ev_' + id];

// 一个节点的事办完了，没人管的都在这里算。L 是刚才摆在你面前的那几个人，他们的下场当场就知道
function netSettle(c, L = [], only = null) {
  const st = c.st, at = st.path[st.i], tried = new Set(st.tried || []), told = new Set(L.map(F => F.id)); st.life ||= {};
  for (const e of NET) {
    if (!netAt(e).includes(at) || st.web.r[e.id] || only && !only.has(e.id)) continue; const F = LIFE[e.id];
    if (F) {
      if (lifeOk(c, F.id)) { netPut(c, F.id, 'ok', F.id === 'geto' && st.flags.includes('夏油杰没有叛逃') ? 'sim' : 'me', { k: 1 }); continue; }
      if (st.life[F.id]) { netPut(c, F.id, 'no', tried.has(F.id) ? 'try' : 'sim', { k: 1 }); continue; }
      const did = NET_DID[F.id]; if (did && evWon(c, did)) { netLife(c, F.id, 'no'); netPut(c, F.id, 'no', 'me', { k: 1 }); continue; }
      if (F.id === 'gojo' && noBrain(c)) { netPut(c, 'gojo', 'ok', 'me', { k: 1 }); continue; }
      if (!netLive(c, F)) continue;
    }
    const s = netCase(c, e, tried); if (!s) continue; const [r, alt] = s, by = s[2] || 'sim';
    if (F) netLife(c, F.id, r); netPut(c, e.id, r, by, { k: told.has(e.id), t: alt || '' });
    const T = F && lifeFor(c, F), t = alt !== undefined ? alt : F ? only && NIGHT_HEAR[e.id] ? told.has(e.id) ? lmHear(c, e.id)[r === 'ok' ? 1 : 0] : '' : told.has(e.id) || e.big ? sayOf(c, T[r]) : '' : e.big || e.id === 'ino' && r === 'ok' ? lmNetSay(c, e.id, r === 'ok') : '';
    if (t) note(c, t); if (e.id === 'hunt' && r === 'ok') brainGone(c, 'dead'); if (r === 'ok' && (e.id === 'ino' || e.id === 'higu')) (st.web.dead ||= {})[{ ino: 'ino', higu: 'higuruma' }[e.id]] = 1;
  }
}
// 算一件事，返回 [结果, 换一种说法, 谁办的]。没有这回事就返回空
function netCase(c, e, tried) {
  const st = c.st, id = e.id, B = noBrain(c), go = x => netRoll(c) < netOdds(c, e, x) ? 'ok' : 'no';
  { const z = lmNet(c, id); if (z) return z[0] === 'skip' ? null : z; }
  if (NET_ALT[id]) { const a = NET_ALT[id](c); if (a) return a; }
  if (id === 'kbody') { if (B) return null; const o = ['geto', 'getoD', 'body'].some(k => netR(c, k) === 'ok') || evWon(c, 'h6'); if (o) st.tags.add('f:getobody'); return [o ? 'ok' : 'no', '']; }
  if (id === 'gojo' || id === 'geto18') { if (evWon(c, 's11')) return ['no']; return [go(evTook(c, 's11') ? .5 : 0)]; }
  if (id === 'awake') { if (flagged(c, 'host')) return null; if (evTook(c, 's8') || evTook(c, 's14') || ['toge', 'girls2', 'jogo', 'haruta'].some(k => tried.has(k))) return ['no', '']; return [go()]; }
  if (id === 'ino') return evTook(c, 's1') || lifeOk(c, 'toji') ? null : [go()];
  if (id === 'touch') { if (B) return null; if (jarHas(c.jar, 'mahito')) return ['ok', '羂索在涩谷找了真人一整夜，没有找到。']; const run = netR(c, 'mahito') === 'ok'; return [netR(c, 'kbody') === 'no' && !run ? 'no' : run && netRoll(c) < .45 ? 'no' : 'ok', '']; }
  if (id === 'hunt') return B || netR(c, 'gojo') !== 'ok' ? null : evWon(c, 's7') ? ['no', ''] : [go()];
  if (id === 'game') return null;
  if (id === 'higu') return netHalf(c) || evWon(c, 'c1') ? null : [go()];
  if (id === 'duel') return SUK_EV.some(x => evTook(c, x)) || evTook(c, 'x9') ? null : [go()];
  if (id === 'fin') {
    if (st.flags.some(f => SUK_WON.includes(f))) return ['no', '', 'me']; if (st.flags.includes('让两面宿傩活到了最后')) return ['ok', '', 'me'];
    if (netR(c, 'duel') === 'ok' || evTook(c, 'x9')) return ['no', '']; return [go(SUK_EV.some(x => evTook(c, x)) ? -.8 : 0)];
  }
  if (id === 'mole' || LIFE[id] && LIFE[id].soft && typeof LIFE[id].ok === 'string' && LIFE[id].ok.includes('你')) return [id === 'mole' ? go() : 'no'];
  return [go(id === 'geto' && st.seen.fall ? -1.6 : 0)];
}
// 新宿的头一场在你伸手之前就打完了
function netPre(c) { const st = c.st; if (st.path[st.i] !== 'shinjuku' || st.web.r.duel) return; const s = netCase(c, NETS.duel, new Set()); if (!s) return; netPut(c, 'duel', s[0], 'sim'); if (s[0] === 'ok') { note(c, lmNetSay(c, 'duel', 1)); for (const k of ['gojo24', 'kashimo24', 'choso24']) if (!st.life?.[k] && netLive(c, LIFE[k])) { netLife(c, k, 'ok'); netPut(c, k, 'ok', 'sim'); } } }
// 走进死灭回游的时候，看羂索手里有没有无为转变
function netEnter(c, id) { if (id === 'culling' && !c.st.web.r.game) netPut(c, 'game', netR(c, 'touch') === 'ok' ? 'ok' : 'no', 'sim'); }
const netLost = c => { const r = netRec(c, 'fin'); return !!r && r.r === 'ok' && r.by === 'sim'; };
const NET_LOST = {
  A: '两面宿傩占下了东京，高专搬去了京都。活下来的人每年都凑在一起商量怎么把他赶出去，你也在名单上，排在第二批。',
  B: '两面宿傩占下了东京，里梅替他看着每一条进城的路。你去求见过一次，在城外等了三天，里梅说宿傩大人不缺人。你回了老家，再也没有接过单子。',
  C: '两面宿傩占下了东京，电视里说整座城永久封闭。你跟着疏散的车去了九州，在那边找了新工作，邻居有一半是从东京来的。',
  curse: '两面宿傩占下了东京，城里的咒灵都得看他的脸色。你搬去了北边的山里，那里人少，也没有谁来管你。' };
const netFinale = c => finale(c, '宿傩的东京', NET_LOST[c.kind.id === 'curse' ? 'curse' : c.st.side], 4);

/* ---------- 剧情跟着变 ---------- */
const netFree = c => flagged(c, 'gojofree') || lifeOk(c, 'gojo'), netWanted = c => !netFree(c) && netR(c, 'awake') === 'no';
function netTold(c, id) {
  const st = c.st; if (id !== 'culling' || st.reborn || st.side === 'C') return ''; const h = netHalf(c), f = netFree(c), w = netWanted(c); if (!h && !f && w) return '';
  const a = '羂索发动了死灭回游。日本多出十个结界，' + (h ? '被逼着互相残杀的都是受肉的古代术师，普通人没有觉醒。' : '觉醒的普通人和受肉的古代术师被逼着互相残杀。');
  return st.side === 'A' ? a + (f ? '五条悟在外面到处找羂索，结界里的事交给了你们。' : w ? '总监部又重新判了虎杖悠仁死刑。' : '') : h ? '羂索发动了死灭回游。日本多出十个结界，进去的都是受肉的古代术师，杀一个五分。' : '';
}
const NET_EV = {
  t2: c => netFree(c) && { d: '涩谷塌了半个区，总监部急着找人顶罪。五条悟先去了一趟总监部，走廊里的惨叫一间一间靠近，最后停在你的门外。' },
  s7: c => netR(c, 'kbody') === 'ok' && { d: '狱门疆已经咬住了五条悟，四根肉柱正往中间合拢。额头有缝合线的男人挡在站台中央，后面是几百个改造人。', win: '狱门疆在合拢之前被你打飞了出去。五条悟活动了一下脖子，抬手把满站台的改造人都压在了地上，额头有缝合线的男人已经退到了隧道口。' },
  c1: c => netHalf(c) && { d: '东京第1结界里，雷吉·史达带着手下到处收点数。你一落地就有人冲了过来。', rel: undefined },
  c9: c => netWanted(c) ? null : 0, c11: c => netHalf(c) ? 0 : null,
  sn10: c => gojoOut(c) && { d: `${lmFlag(c, 'noBox') ? '五条悟还好好地站着' : '狱门疆没有合上'}，羂索转身往隧道里退，赶来的术师已经堵到了出口。他拍拍你的肩膀，说这里就交给你了。` },
  c15: c => evWon(c, 's9') && { d: '结界刚落下的时候，普通人有一次出去的机会。万圣夜被你带出涩谷的人认出了你，十几个人跟着你走了四个小时，从东京走到了千叶。', up: { body: 1, ctl: 1 } },
  x4: c => (netHalf(c) || netDead(c, 'takaba')) && { d: '羂索躲在结界的另一头等结局。你和乙骨忧太摸了过去，他正坐在一张折叠椅上。', win: '羂索的头滚出去好几圈，还没断气就笑着说自己的意志会有人接着继承。乙骨忧太又补了一刀。' },
  x7: c => netHalf(c) && { d: '羂索想安安静静看完这一场，让你守着入口。来的是乙骨忧太，他把刀拔了出来。' },
};
const netOut = (c, id) => netDead(c, id) || netHalf(c) && HALF.has(id);
function netEvs(c, L) {
  return L.flatMap(e => { const x = NET_EV[e.id]?.(c), z = lmEvent(c, e.id); if (x === 0 || z === 0) return []; const n = { ...e, ...(z || {}), ...(x || {}) }; if (n.foe) { const k = n.foe.filter(f => !(netHalf(c) && HALF_FOE.has(f)) && !netDead(c, FOE[f].who)); if (!k.length) return []; n.foe = k; } return [netAlly(c, n)]; });
}
const netAlly = (c, e) => e.ally?.some(id => netOut(c, id)) ? { ...e, ally: e.ally.filter(id => !netOut(c, id)) } : e;
// 日车宽见没有觉醒或者已经死了，排在那个位置上的换成秤金次
const netQueue = (c, L) => { if (!webOn(c)) return L; const h = netOut(c, 'higuruma'), k = !c.st.calm && netOut(c, 'kashimo'); return !h && !k ? L : L.map(q => { const X = h && q.id === 'x1c' ? CALM.x1c : k && NO_KASH[q.id], o = X ? { ...q, ...X, e: { ...q.e, ...X.e } } : q; return { ...o, e: netAlly(c, o.e) }; }); };
// 鹿紫云一四百年前没有签字，排在那个位置上的换成日下部笃也
const NO_KASH = {
  x1a: { e: { ally: ['kusakabe'], d: '五条悟倒在了街道中间。日下部笃也正不情不愿地往前走，你先他一步跳了下去。宿傩身上还带着茈留下的伤，少了一条手臂。', win: '日下部笃也把棒棒糖的棍子吐在地上，说早知道这样他就不来了。宿傩从伏黑惠身上一片片剥落下来，化成了黑灰。' } },
  x1: { n: '接在日下部笃也后面', say: '五条悟和日下部笃也都已经打过了，他刚换回原身。', e: { d: '五条悟倒下之后，日下部笃也叼着棒棒糖走了上去，拿简易领域硬扛了四刀，让人拖了回来。宿傩活动着新长出来的四条手臂，脚下的新宿已经是一片平地，他抬头看向了你。' } },
};

/* ---------- 给界面用的 ---------- */
// 你现在知道哪些事：当场看见的，走到后面听说的，故事结束以后全部知道
function netKnown(c, id) { const st = c.st, r = st.web.r[id]; if (!r) return false; if (st.end) return true; if (r.k === '+') return st.i > r.i; return r.k === r.at || orderOf(st.path[st.i]) >= orderOf(r.k); }
const netText = (c, id) => { const r = c.st.web.r[id], F = LIFE[id], ok = r.r === 'ok'; if (r.t) return r.t; if (!F) return lmNetSay(c, id, ok); return NET_ALT[id]?.(c) ? '' : sayOf(c, lifeFor(c, F)[r.r]); };
