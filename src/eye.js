// 谁在看着你：出身世家的会被羂索记下名字，调伏式神先转在哪里、再转有没有人看见，禅院家听说了就来要人
// st.seen.ken_eye 羂索盯上你了，st.talk 外面传了几回，st.ten 禅院家：1 听说了还没有来，2 来过了

/* ---------- 羂索的名单 ---------- */
const bornTo = c => c.clan && c.clan.id !== 'none' && !['curse', 'corpse'].includes(c.kind.id) ? c.clan.n : '';
function markYou(c, t) { const s = c.st.seen; if (s.ken_eye || noBrain(c) || blessed(c, 'b_card')) return; s.ken_eye = 1; note(c, t, 'web'); }
// 开局头一个节点，世家的孩子名字已经在他的纸上了
function clanEye(c, id) {
  const st = c.st, n = bornTo(c); if (st.i || !n || NODES[id].ship) return;
  markYou(c, NODES[id].old ? `羂索每隔几年就把各家新添的孩子记上一遍。你生在${n}，名字早就写在了他的纸上，他等着看你能长到什么样。` : `羂索一直留意着几个咒术世家，哪天手上这具身体用坏了，就从里面挑一具新的。你生在${n}，名字从小就在他的名单上。`);
}
// 活到老的那一年他一定会来。从前没有见过面的，先说清楚他是谁
function pactSays(c) {
  const st = c.st, met = st.rel.kenjaku || st.path.indexOf('pact') < st.i || st.seen.ken_eye && st.seen.ken_met; if (met) return '';
  const end = { curse: '他说可以用结界把你封起来，等到真正热闹的年代，再放你出来。', corpse: '他说可以把你封进箱子，等到真正热闹的年代，再让人拆开。' }[c.kind.id] || '他说可以把你做成咒物，等到真正热闹的年代，再让你醒过来。';
  return `${formOf(c) ? '许多年过去了。' : '许多年过去，你知道自己剩下的日子已经不多了。'}一个额头上有缝合线的人来找你，他叫羂索，${st.seen.ken_eye ? '从你小时候起就一直在等这一天' : '这些年里全天下的术师他都去见过一面'}。${end}`;
}

// 头一回没有签的人，老死之前他还会再来一次。只有古代的人才等得到
const lastDue = c => !!(here(c).old || here(c).pact) && flesh(c) && !foreverOf(c) && !c.st.reborn && !c.st.seen.lastcall && !webOn(c) && !c.st.rd && whenOf(c) + restLeft(c) < 2018;
function lastCall(c) {
  const st = c.st; st.seen.lastcall = 1; st.ph = 'last';
  note(c, `${fullYears(c)}岁这一年，你病得下不了床。羂索推开门走了进来，又换了一张你没有见过的脸。他在床边坐下，说上次的话还算数，现在签也还来得及，下次睁开眼睛就是一个热闹得多的年代。`);
}
function lastStep(c) {
  const st = c.st, L = [{ id: 'sign', n: '签下契约', t: 11, w: 50, go: '签下契约', h: '在死灭回游里受肉醒来，接着往下走' }, { id: 'no', n: '不签', t: 4, w: 50, go: '不签', h: '这辈子就过到这里' }];
  return { key: 'ev', head: '羂索又来了', title: '羂索又来了', btn: '怎么选', ms: .85, ask: '', askPick: '这是最后一次机会，你签不签？', list: L, pick: L, put: o => {
    if (o.id === 'sign') { pact(c, { id: 'sign', d: sealOf(c).d }); delete st.rest; delete st.end0; return; }
    note(c, '你摇了摇头。他没有再劝，在床边陪你坐到了天亮，替你把窗户打开以后才走。'); const E = st.end0; if (E) return finale(c, E.n, E.d, E.t); st.ph = 'after';
  } };
}

/* ---------- 在哪里调伏，有没有人看见 ---------- */
// see 是十二格里有几格会让人看见。越偏的地方越没有人
const TAME_SPOT = [
  { id: 'deep', n: '没人的山谷', o: '深山里', w: 3, see: 2, t: 8, d: '你走了一整天，找到了一座没有人来的山谷。', od: '你走了两天，走到了连樵夫都不来的深山里。' },
  { id: 'ruin', n: '废弃的工厂', o: '荒了的破庙', w: 3, see: 4, t: 5, d: '你翻墙进了一家倒闭的工厂，院子大得足够把影子全铺开。', od: '你找到了一座荒了很多年的破庙，院子大得足够把影子全铺开。' },
  { id: 'river', n: '半夜的河滩', o: '半夜的河滩', w: 3, see: 5, t: 6, d: '你等到后半夜才去了河滩，对岸的人家都已经熄了灯。' },
  { id: 'hill', n: '高专的后山', w: 3, see: 6, t: 9, d: '你去了高专的后山。夜蛾正道说过，在那里打坏了什么都算学校的。' },
  { id: 'yard', n: '自己家院子', o: '自己家院子', w: 2, see: 7, t: 3, d: '你没有走远，就在自己家的院子里把影子铺开了。' },
];
// 打的时候说的是转到的那个地方
const SPOT_WORD = { deep: ['山谷', '山壁'], ruin: ['厂区', '厂房'], river: ['河滩', '河堤'], hill: ['后山', '山壁'], yard: ['院子', '院墙'] }, spotWord = c => c.st.tameAt === 'ruin' && here(c).old ? ['寺院', '院墙'] : SPOT_WORD[c.st.tameAt] || SPOT_WORD.deep;
const spotted = (c, t) => { const [a, b] = spotWord(c); return (t || '').replace('你在荒山里合上双手', '你合上双手').replace('你把影子铺在水塘边上', '你把影子铺开').replace(/山谷/g, a).replace('山壁', b); };
const zenHere = c => !/^nara/.test(c.st.path[c.st.i]) && !here(c).ship && c.clan?.id !== 'zenin';
function spotStep(c) {
  const old = here(c).old, L = TAME_SPOT.filter(p => old ? p.o : p.id !== 'hill' || c.st.side === 'A' && !here(c).ship).map(p => ({ id: p.id, n: old ? p.o : p.n, t: p.t, w: p.w, d: old && p.od || p.d }));
  return { key: 'ev', title: '在哪里调伏', btn: '去哪里调伏', ms: .75, ask: '', list: L, put: o => { c.st.spot = c.st.tameAt = o.id; note(c, o.d); c.st.ph = 'eyes'; } };
}
function eyesStep(c) {
  const st = c.st, P = TAME_SPOT.find(p => p.id === st.spot) || TAME_SPOT[0], own = c.clan?.id === 'zenin' && !/^nara/.test(st.path[st.i]), zen = own || zenHere(c) ? P.see > 4 ? 2 : P.see > 2 ? 1 : 0 : 0, ours = P.id === 'hill' ? 3 : 0, ken = noBrain(c) ? 0 : 1, folk = Math.max(0, P.see - zen - ours - ken);
  const L = [{ id: 'none', n: '没有人看见', t: 9, w: 12 - P.see }, { id: 'folk', n: '路过的人', t: 4, w: folk }, { id: 'ours', n: '高专的人', t: 7, w: ours }, { id: 'zen', n: own ? '家里的长辈' : '禅院家的人', t: 11, w: zen }, { id: 'ken', n: '羂索', t: 1, w: ken }].filter(o => o.w > 0);
  return { key: 'ev', title: '有没有人看见', btn: '有没有人看见', ms: .75, ask: '', list: L, put: o => { seenBy(c, o.id); doEvent(c, riteEv(c)); } };
}
function seenBy(c, id) {
  const st = c.st, old = here(c).old;
  if (id === 'none') return note(c, '你在四周绕了一圈，一个人都没有。');
  if (id === 'folk') {
    st.talk = (st.talk || 0) + 1; note(c, '有个路过的人躲在远处，把影子里站起来的东西看得清清楚楚，没过几天，附近的人都在说这件事。');
    if (st.talk > 1 && !st.ten && zenHere(c)) { st.ten = 1; note(c, '这些话一传十、十传百，传进了禅院家的耳朵里。', 'web'); } return;
  }
  if (id === 'ours') { const g = WHEN[st.path[st.i]] >= 2006 ? 'gojo' : 'yaga'; note(c, g === 'gojo' ? '五条悟坐在树上从头看到了尾，说他不会告诉别人，还指出来你有哪一步站错了位置。' : '夜蛾正道正好从山上下来，他说他不会告诉别人，还指出来你有哪一步站错了位置。'); return meet(c, { [g]: 1 }); }
  if (id === 'zen') {
    if (c.clan?.id === 'zenin') { note(c, '家里的长辈站在廊下看完了全场。第二天，家里把历代十影留下来的笔记送到了你屋里。'); if (!st.seen.ten_book) { st.seen.ten_book = 1; apply(c, { ctl: 1 }); } return; }
    note(c, '远处站着一个穿和服的人，腰带上是禅院家的家纹。他看清楚了你的影子，转身就走。'); if (!st.ten) { st.ten = 1; note(c, '用不了多久，禅院家就会知道外面有人会十种影法术。', 'web'); } return;
  }
  note(c, '有个额头上有缝合线的人坐在对面，从头看到了尾，还把这只式神的名字写在了你的名字后面。'); st.seen.ken_met = 1; markYou(c, '他叫羂索。从今天起，他盯上了你。');
}

/* ---------- 禅院家来要人 ---------- */
// 听说的那个节点不来，下一个节点一开头就到
const tenDue = (c, id) => c.st.ten === 1 && zenHere(c) && !NODES[id].pact && hasArt(c, 'shadow');
function tenStep(c) {
  const st = c.st, old = here(c).old, who = old ? '禅院家主' : WHEN[st.path[st.i]] > 2018.86 ? '禅院直哉' : '禅院直毗人', foe = old ? 'zeninE' : WHEN[st.path[st.i]] > 2018.86 ? 'naoya' : 'naobito';
  const L = [
    { id: 'go', n: '跟他回去', go: '跟他回禅院家', h: '从此改姓禅院，家里会把历代十影的笔记都交给你', t: 10, w: 4 },
    { id: 'no', n: '不去', go: '请他回去', h: '不用动手，禅院家以后不会管你的死活', t: 5, w: 4 },
    { id: 'hit', n: '打一场', go: `和${who}打一场`, h: '打赢了，他们以后就不会再来', t: 9, w: 4 },
  ];
  return { key: 'ev', head: '禅院家来要人', title: '禅院家来要人', btn: '怎么办', ms: .7, ask: '', askPick: '你跟不跟他走？', list: L, pick: L, put: o => {
    st.ph = st.tenBack || st.next || 'who'; st.tenBack = '';
    if (o.id === 'go') { c.clan = { ...CLANS.find(x => x.id === 'zenin') }; note(c, '你跟着他回了禅院家，名字写进了族谱。家里把历代十影留下来的笔记都搬到了你屋里，你关起门来读了三个月。'); apply(c, { ctl: 1, fight: 1 }); return markYou(c, '羂索也听说了，禅院家时隔多年又有了十影。你的名字从今天起写在了他的名单上。'); }
    if (o.id === 'no') return note(c, `${who}没有勉强你，只说从今天起，你在外面出了什么事都和禅院家没有关系。`);
    doEvent(c, { id: 'ten_hit', n: '禅院家来要人', s: 'ABC', t: 9, foe: [foe], kill: 0, job: 1, d: `${who}说，你要是赢得了他，这件事就当没有发生过。`, win: `${who}停了下来，说他说话算数，往后禅院家的人见了你都会绕着走。` });
  } };
}
const tenSays = c => here(c).old ? '你会十种影法术的事传进了禅院家。这门术式是他们家祖上传下来的，他们不会让它流在外面。今天有二十几个佩刀的人站在了你家门口，禅院家主亲自来请你回去。' : `你会十种影法术的事传进了禅院家。这门术式是他们家祖上传下来的，他们不会让它流在外面。今天有三辆黑车停在了你家门口，${WHEN[c.st.path[c.st.i]] > 2018.86 ? '禅院直哉' : '禅院直毗人'}亲自来请你回去。`;

/* ---------- 羂索要的是你的身体 ---------- */
// 夏油杰没有叛逃，羂索两边都落了空，名单上的人就轮到了
{
  const F = { id: 'you_h', plan: { at: ['event', 'bridge'], p: .8, if: c => !!c.st.seen.ken_eye && lifeOk(c, 'geto') && !kenGot(c) && !['riko_h', 'geto_h2'].some(k => c.st.mind?.[k] === c.st.path[c.st.i]) && (c.art || c.kind.id === 'sorcerer') && !['curse', 'corpse'].includes(c.kind.id), why: '夏油杰没有叛逃，羂索等了十年也没有等到那具身体。他翻开从前那张名单，这一次挑中了你。' },
    n: '你的身体', s: 'ABC', lv: 11.5, t: 13, stay: 1, kin: ['gojo', 'geto'], was: '被羂索夺走', go: '守在家里等羂索上门', flag: '从羂索手里保住了自己的身体', now: '还是你自己的', later: '',
    d: '后半夜，屋子外面的结界一层一层灭了下去。羂索从走廊那头走过来，说他会尽量轻一点，这具身体他还要用很久。',
    ok: '你把羂索从走廊一直逼退到了院子里。五条悟从天上落下来的时候他已经走了，地上只留下一截断掉的缝合线。', no: '羂索的手已经按在了你的额头上，五条悟踢开门冲了进来。你的命保住了，可是那只手抽走了你一大截咒力，再也没有长回来。',
    echo: { shibuya: '羂索没有拿到你的身体，只好换了一张谁都不认识的脸。' }, hit: c => apply(c, { cap: -2 }) };
  PLANS.push(F); LIVES.push(F); LIFE[F.id] = F;
}
