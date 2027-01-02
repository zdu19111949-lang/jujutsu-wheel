// 前面的事改了，后面的剧情跟着改：怀玉篇选阵营，夏油杰会不会黑化，提前杀掉羂索，还有死灭回游没有发生的那个十一月

/* ---------- 羂索还在不在 ---------- */
// st.brain 是 out 说明夏油杰没有叛逃，羂索等不到他要的身体；是 dead 说明他已经被你杀了。st.calm 说明死灭回游没有开始
const KILLED = '提前杀掉了羂索', noBrain = c => !!c.st?.brain;
// 这些人都是死灭回游叫醒的，它没有开始，他们就一直睡着
const SLEEP = new Set('higuruma takaba hana kashimo ryu uro yorozu kogane reggie hazenoki amai charles'.split(' '));
const unwoken = (c, id) => id === 'kenjaku' && noBrain(c) || !!c.st?.calm && SLEEP.has(id);
// 这个节点里有人正在别处打仗，喊不来也托不了。事件里写好了和你一起上的不算。涩谷那晚五条悟先被拖在地下五层，后来进了狱门疆，没被封住才腾得出手
// 那一年还是小孩子的，叫不来帮忙
const KID_AT = { birth: 'toji', y90: 'toji gojo', y00: 'gojo riko', y08: 'megumi tsumiki maki mai yuta toge yuji nobara' };
const tiedUp = (c, id) => { const at = c.st.path[c.st.i]; return (KID_AT[at] || '').split(' ').includes(id) || at === 'shinjuku' ? ['gojo', 'sukuna', 'kashimo'].includes(id) : at === 'shibuya' && id === 'gojo' && !flagged(c, 'gojofree') && !lifeOk(c, 'gojo'); };
const orderOf = id => MODERN.indexOf({ november: 'culling', eve17: 'parade' }[id] || id);
// 羂索眼下用的是不是夏油杰的身体：要等圣诞夜过去，夏油杰又真的死在了那一晚
const inGeto = c => !flagged(c, 'geto') && !flagged(c, 'getobody') && orderOf(c.st.path[c.st.i]) > MODERN.indexOf('parade');
// 没有夏油杰的身体，他手上就没有咒灵，用的是上一具身体留下来的重力
const KEN_BARE = [['羂索把剩下的咒灵都放了出来，堵在你们中间', '羂索撑开了重力，把隧道的顶压塌了一半，石头堵在你们中间'], ['羂索把剩下的咒灵都放了出来', '羂索撑开了重力，四周的石柱一根接一根地断了'], ['羂索收起咒灵', '羂索收起重力']];
const bareKen = (c, t) => t && t.includes('咒灵') && t.includes('羂索') && !inGeto(c) ? KEN_BARE.reduce((s, [a, b]) => s.replace(a, b), t) : t;
// 羂索没有戏了。还没走到死灭回游的话，那个节点换成另外一个十一月，五条悟也不会被封印
function brainGone(c, how) {
  const st = c.st; if (st.brain) return; st.brain = how; if (how === 'dead') { delete st.rel.kenjaku;  }
  const i = st.path.indexOf('culling', st.i + 1); if (i < 0) return;
  st.calm = 1; st.path = st.path.map((id, j) => j === i ? 'november' : id); st.tags.add('f:gojofree');
}

/* ---------- 换掉和补上的事 ---------- */
const evAt = (id, k) => NODES[id].ev.find(e => e.id === k), saveG = c => flagged(c, 'geto');
NODES.plasma.ev.push(
  { id: 'p13', own: 1, hid: 1, n: '和五条悟拦住甚尔', s: 'ABC', w: 1, t: 12, foe: ['toji'], big: 1, kill: 2, ally: ['gojo'], saves: 'riko kuroi', costs: 'riko', owed: 'toji0',
    d: '回到高专的结界里，夏油杰先送天内理子去薨星宫，你和五条悟留在后面。五条悟刚把撑了三天的无下限收起来，伏黑甚尔的刀就从背后捅穿了他。',
    owedText: '伏黑甚尔认出是你，把刀收回了鞘里，说当年欠你的人情今天还清了。天内理子没有去同化，几天以后坐上了离开东京的飞机。',
    win: '甚尔的天逆鉾脱了手，人撞断三根石柱才停下来，再也没有站起来。五条悟捂着伤口追上夏油杰，天内理子和黑井美里都还好好地站在他旁边。理子没有去同化，几天以后坐飞机离开了东京。',
    lose: '甚尔甩掉刀上的血，往薨星宫追了过去。没过多久枪声响了，天内理子倒在了夏油杰面前。' },
  { id: 'p14', own: 1, hid: 1, n: '和夏油杰拦住甚尔', s: 'ABC', w: 1, t: 12, foe: ['toji'], big: 1, kill: 2, ally: ['geto'], saves: 'riko', owed: 'toji0',
    d: '回到高专的结界里，五条悟留在后面拦人，你跟着夏油杰送天内理子往下走，黑井美里送到电梯口就停了下来。到了薨星宫门前，理子说她还想和大家待在一起。伏黑甚尔已经绕到了柱子后面，枪口对准了她的头。',
    owedText: '甚尔看见站在她旁边的是你，把枪收了起来，说当年欠你的人情今天还清了。天内理子没有去同化，几天以后坐上了离开东京的飞机。' },
  { id: 'p15', if: c => !c.st.rel.toji, n: '赛马场', s: 'AC', w: 9, t: 6, d: '你去赛马场散心，旁边一个嘴角带疤的男人押哪匹，哪匹就跑最后。你照着他的反面押，赢了半年的饭钱。', rel: { toji: 1 } },
  { id: 'p16', n: '没人接的任务', s: 'A', w: 11, t: 6, d: '高专的人都去护送星浆体了，剩下的任务单全堆到了你桌上。', foe: ['g2', 'g1h', 'g1'], kill: 1 },
);
NODES.geto.ev.push(
  { id: 'g10', if: saveG, n: '陪夏油杰休假', s: 'A', w: 10, t: 8, d: '夏油杰请了一个月的假，五条悟硬拉着你们去了海边。夏油杰头一天什么都不想干，到了第三天，他开始和五条悟抢最后一串烤鱿鱼。', up: { ctl: 1 }, rel: { geto: 1, gojo: 1 } },
  { id: 'g11', if: saveG, n: '盘星教的库房', s: 'B', no: ['curse'], w: 12, t: 7, d: '盘星教散了以后，剩下的信徒把库房里的咒物偷偷拿出来卖。你赶去收货的时候，别的买家也到了。', foe: ['curserS', 'curser1', 'thug'], kill: 1, winup: { out: 1 } },
  { id: 'g12', if: saveG, n: '下山的女孩', s: 'C', w: 11, t: 5, d: '你在山脚的车站碰见一个高个子男生，他一手牵着一个小女孩，问你附近哪里有吃的。你带他们去了一家面馆，两个孩子一共吃了四碗。', rel: { geto: 1 } },
);
NODES.yuta.ev.push(
  { id: 'y9', if: saveG, n: '里香的悬赏', s: 'B', no: ['curse'], w: 12, t: 8, d: '有人出高价要乙骨忧太身上的里香。你在他回宿舍的路上等了三天，先等来了他的同学。', foe: ['maki17', 'panda', 'toge'], kill: 1 },
  { id: 'y10', if: saveG, n: '搬家的咒灵', s: 'B', tag: ['curse'], w: 11, t: 6, d: '高专附近多了一股很重的咒力，你认识的几只咒灵都搬了家。你趁着没人抢，把它们空出来的地方都占了。', up: { cap: 1 } },
);
NODES.parade.ev.push({ id: 'h9', if: saveG, n: '打开笼子', s: 'B', no: ['curse'], w: 12, t: 7, d: '盘星教剩下的人雇你去新宿开笼子。笼子一打开，高专的人也到了。', foe: ['ino', 's2', 'nanami'], kill: 1 });
NODES.shibuya.ev.push({ id: 's16', if: noBrain, n: '地下五层', s: 'A', w: 12, t: 11, lv: [7, 99], d: '五条悟一个人站在地下五层，四周都是被推上站台的普通人。漏瑚和花御躲在人堆后面，专挑他腾不开手的时候偷袭。你从轨道那一头摸了过去，先拦住了漏瑚。', foe: ['jogo'], big: 1, kill: 2, ally: ['gojo'], flag: '和五条悟一起守住了涩谷的站台', win: '漏瑚和花御都倒在了轨道上。五条悟用瞬移把人一批一批送到地面，来回送了四十多趟。' });
Object.assign(PACK, { s16: { jogo: ['hanami'] }, y9: { maki17: ['panda', 'toge'], panda: ['toge'], toge: ['panda'] }, h9: { nanami: ['ino'], ino: ['s2'], s2: ['s3'] }, v6: { kusakabe: ['ino'], ino: ['megumiB'], megumiB: ['ino'], s1: ['s2'] }, v7: { curserS: ['curser1', 'thug'], curser1: ['thug', 'thug'], dollman: ['thug'] } });

// 死灭回游没有发生，十一月大家都在找剩下的手指
NODES.november = {
  date: '2018年11月', n: '最后五根手指', swap: 1, sky: ['#12263F', '#4C7FA8', '#CFE3F2'],
  in: { A: '两面宿傩的手指还差五根没有找到，里梅在找，高专也在找。', B: '里梅摊开一张地图，上面圈了五个地方，说两面宿傩的手指还差这五根。', C: '涩谷塌了半个区，新闻里说是煤气爆炸。你住的城市里，最近半夜总有人在挖东西。' },
  cast: { A: ['yuji', 'megumi', 'maki', 'panda', 'toge', 'yuta', 'todo', 'gojo', 'yuki', 'ijichi', 'shoko', 'kusakabe', 'ino', 'miwa', 'momo', 'mai', 'kamoN', 'hakari', 'choso'], B: ['uraume', 'naoya'], C: ['yuji', 'ijichi', 'kusakabe'] },
  ev: [
    { id: 'v1', n: '水库底下的手指', s: 'A', w: 12, t: 10, lv: [6.5, 99], d: '有一根手指沉在奥多摩的水库底下。你和虎杖悠仁赶到的时候，整片水面都冻成了冰，里梅正蹲在冰上凿洞。', foe: ['uraume'], big: 1, kill: 2, ally: ['yuji'], flag: '从里梅手里抢回了一根宿傩的手指', win: '里梅捂着断掉的手腕，退进了自己吐出来的寒气里。你们凿开冰面，把手指带回了高专。' },
    { id: 'v3', n: '渔村的井', s: 'AC', w: 10, t: 7, d: '有个渔村半年里少了十一个人，村口的井底下卡着一根手指。守着它的咒灵先探出了头。', foe: ['fingerb', 'sg', 'g1'], kill: 1 },
    { id: 'v4', n: '五条悟的特训', s: 'A', w: 9, t: 8, d: '五条悟没有被封印，闲下来就盯着你们几个练。你被他从训练场这头打到那头，一个星期换了三套衣服。', up: { ctl: 1, fight: 1 }, rel: { gojo: 1 } },
    { id: 'v5', n: '压下提案', s: 'A', tag: ['elder'], w: 13, t: 7, d: '涩谷塌了半个区，总监部急着找人担责，有人提议先处死虎杖悠仁。你把提案压在了抽屉最底下。', up: { ctl: 1 }, rel: { yuji: 1, gojo: 1 } },
    { ...evAt('culling', 'c6') },
    { id: 'v6', n: '神社里的手指', s: 'B', w: 12, t: 8, d: '里梅要的手指有一根供在山里的神社，看守它的是高专派来的人。', foe: ['kusakabe', 'ino', 's1', 'megumiB'], kill: 1, winup: { out: 1 }, rel: { uraume: 1 }, win: '手指到了手。里梅拿白布把它包了三层，又给你倒了一杯热茶。' },
    { id: 'v7', n: '抢手指的人', s: 'B', no: ['curse'], w: 10, t: 7, d: '另一伙诅咒师也拿到了那张地图，想抢在你前面把手指挖出来卖掉。', foe: ['curserS', 'dollman', 'curser1'], kill: 1 },
    { id: 'v8', n: '封起来的街', s: 'B', tag: ['curse'], w: 13, t: 7, d: '涩谷塌掉的那几条街还封着，每天都有人隔着封条往里看，心里直发毛。你在里面住了半个月，胖了一大圈。', up: { cap: 1, body: 1 } },
    { id: 'v9', n: '九楼的窗户', s: 'C', w: 11, t: 4, d: '楼下的工地挖出一只旧木盒，第二天工头就没有来上班。半夜有人敲你的窗户，你家住在九楼。', foe: ['g2', 'g3', 'g4'], kill: 1 },
    { id: 'v10', n: '包里的名片', s: 'C', w: 10, t: 5, d: '你在涩谷丢的包被人送了回来，里面多了一张伊地知洁高的名片。你打过去道谢，他教了你怎么躲开那些东西。', up: { body: 1 }, rel: { ijichi: 1 } },
    { id: 'v11', n: '塌掉的墙', s: 'AC', tag: ['none', 'window', 'cult', 'broker'], no: ['f:awaken'], w: 60, t: 12, fx: 'awaken', d: '涩谷那一晚之后，你的耳朵里总有嗡嗡的响声。这天夜里你伸手去关灯，灯没有灭，整面墙塌了下去。' },
    { ...evAt('culling', 'c13') },
  ],
};
Object.assign(PICK, { november: { A: '还差五根手指，你去哪边？', B: '地图上圈了五个地方，你先去哪里？', C: '最近怪事越来越多，你怎么办？' } });
PICK.geto = { A: '夏油杰进了山，五天没有回音，你怎么办？', B: '高专那个特级进了山，五天没有消息，你怎么办？', C: '失踪的人越来越多，你想去哪里？' };
Object.assign(GO, {
  p15: '去赛马场散心', p16: '把没人接的任务做完', g10: '陪夏油杰休假', g11: '去抢盘星教的货', g12: '去山脚的车站', h9: '去新宿开笼子', s16: '去地下五层帮五条悟',
  v1: '去水库抢手指', v3: '去渔村看那口井', v4: '跟着五条悟特训', v5: '替虎杖悠仁压下提案', v6: '去神社拿手指', v7: '先把抢手指的人打跑', v8: '住进涩谷封起来的街', v9: '去看看谁在敲窗户', v10: '打名片上的电话', v11: '去看那面塌掉的墙',
});

// 羂索不在了，提到他的那几件事换一种说法
// 宿傩的容器是你的时候，追杀的也是你
const HOSTED = { c9: { n: '追杀容器', go: '躲开来领功劳的人', d: '总监部查出宿傩醒在你的身体里，判了你死刑。禅院直哉抢着来领这份功劳，在废弃的楼群里截住了你。', win: '禅院直哉断了两根肋骨，被人抬了回去。你的死刑还在，敢来领这份功劳的人却一个都没有了。' } };
const RETOLD = {
  m5: { d: '陀艮的领域里永远是夏天。漏瑚、花御和真人围着一张牌桌，漏瑚输急了把牌烧成了灰，真人从海里捞上来一箱酒，说往后谁输了谁喝。', rel: { jogo: 1, dagon: 1 } },
  r2: { d: '与幸吉拿到了完整的身体，代价是得一个人对付真人。你赶到水坝的时候，究极机械丸只剩下一条手臂，水面被炮火蒸出了一片大雾。', then: '' },
  s11: { d: '漏瑚要在地下五层把手指喂给虎杖悠仁，你的任务是让术师们下不去。', win: '等他们终于冲到地下五层，十根手指已经喂完了。漏瑚站在站台中间，朝你点了点头。' },
};
// 夏油杰没有叛逃，或者羂索不在了，这些事就不会发生
const GONE_G = new Set(['h3', 'h4', 'h5', 'h6', 'g2', 'g5', 'g7', 'g9', 'y5', 'y6']), GONE_B = new Set(['s7', 't5', 'x4', 'x7']);
// 这个节点眼下有哪些事
// 同一件事，术师这边有人一起去，别人是自己去的
const SIDED = { c14: { A: { win: '万倒在了湖边，御所湖结界里再也没有人敢挡你的路。' }, C: { win: '万倒在了湖边，御所湖结界里再也没有人敢挡你的路。' } }, e9: { A: { go: '跟剩下的人一起打两面宿傩', d: '日月星进队和五虚将倒下了一大半，还站得起来的只剩下三个人。宿傩放下手里的碗站起来，四条手臂一张开，两边的山壁就开始往下塌石头，山里的鸟兽拼命往外逃。' }, X: { ally: [] } },
  p9: { K: { go: '去抢海水浴场底下的地盘', d: '海水浴场底下住着一只咒灵，最近总有人溺水。你也看上了那片海，夜里顺着下水道游了过去。', win: '那片海归了你。你吃东西比它小心，那个夏天再也没有人溺水。' } } };
// 同一件事，上学的人和上班的人碰上的样子不一样
const teen = c => flesh(c) && ageNow(c) < 19;
const GROWN = {
  mx3: { go: '去帮那个被欺负的学生', d: '你在里樱高校的食堂上班。有个叫吉野顺平的学生，额头上有一排被烟头烫出来的疤，烫他的那几个人今天又把他堵在了活动室里。你推门进去站到了他旁边，那几个人骂了几句就走了。从那天起，他每天都来食堂找你说话。' },
  fx2: { go: '回学校替人拿书包', d: '你在杉泽第三高校当夜班保安。学校塌了半面墙，对外说是在装修，有个学生求你把她落在四楼的书包拿下来。你提着手电走上去，走廊里还剩着几只没有清干净的咒灵。', win: '你把书包带了下来。四楼的地上有一只撕开了封条的空木盒，你把它交给了守在校门口的伏黑惠，他记下了你的电话。' },
  yb9: { d: '你收到一条短信，上面说不转发给十个人，今晚就会有人来敲门。收到的人都转发了，怕的人越来越多，敲门的东西就真的长了出来，公司里已经有两个人没有来上班。', win: '敲门的东西散了，两个同事在天台的水箱后面被找到，都还活着。你给每个转发过的人回了一条，告诉他们不用再转了。' },
}, TEEN = {
  kx2: { d: '你家在高专山脚下开店。那天下午山上忽然暗了一块，几个满身是血的辅助监督跑了下来，后面还有东西在追。你把他们都藏进了后面的仓库，自己守住了门。' },
  ya7: { go: '替爸爸去写字楼值夜班', d: '公司倒了一大半，你爸爸看守的那栋写字楼只剩他一个保安。他病了，你替他去值几天夜班。地下三层早就断了电，那里的灯却每天夜里两点都会亮，你提着手电下去看个究竟。' },
  ya8: { go: '去看看那份包吃住的暑假工', d: '你想找一份暑假工。有个西装男人递来一张名片，说看得见那种东西的人都能来上班，包吃包住。你到了才知道，他是替诅咒师找人来试咒物的。' },
  yx2: { go: '跟同学去一趟盘星教', d: '同学拉你去盘星教看肩膀疼，教主收走了他肩上的咒灵，也收走了他攒了半年的零花钱。你跟着教主走到后门，听见他管满屋子的信徒叫猴子。他回头看见你，知道你也看得见，递给你一张名片，说今年的圣诞节别待在新宿。' },
  p15: { go: '跟大人去赛马场看马', d: '邻居的大叔带你去赛马场看马，旁边一个嘴角带疤的男人押哪匹，哪匹就跑最后。大叔照着他的反面押，赢了半年的饭钱，回来的路上请你吃了一顿烤肉。' },
  yb10: { go: '跟大人去赛马场看马', d: '邻居的大叔带你去赛马场，你认识了一个嘴角带疤的男人，他买哪匹，哪匹就输。他问你借了两千块钱，三个月以后真的来还了，还顺手教了你几招，说你这样的人走夜路，早晚会碰上麻烦。' },
};
function evsOf(c) {
  const st = c.st, star = here(c) === NODES.plasma && st.camp;
  const side = c.kind.id === 'curse' ? 'K' : st.side, L = here(c).ev.filter(e => (!e.if || e.if(c)) && !(star && ['p10', 'p11'].includes(e.id))).map(({ if: _, ...x }) => ({ ...x, ...(SIDED[x.id]?.[side] || SIDED[x.id]?.X), ...(flesh(c) && (teen(c) ? TEEN : GROWN)[x.id]) })).map(e => noBrain(c) && RETOLD[e.id] ? { ...e, ...RETOLD[e.id] } : flagged(c, 'host') && HOSTED[e.id] ? { ...e, ...HOSTED[e.id] } : e);
  return L;
}
// 节点开头的话
function retold(c, id) {
  const st = c.st, s = st.side, B = noBrain(c), host = flagged(c, 'host') ? '你' : '虎杖悠仁';

  if (id === 'pact') return pactSays(c);
  if (id === 'eve17') return eveSays(c);
  if (id === 'y08' && saveG(c) && s === 'B') return '2008年，道上的人换了一茬。盘星教一直没有等来新的教主，信徒一天比一天少。';
  if (id === 'yuta' && saveG(c) && s === 'B') return '高专收了一个背着特级过咒怨灵的学生，悬赏单第二天就挂了出来，价钱高得没有人敢信。';
  if (id === 'finger' && s !== 'C' && !flagged(c, 'host') && tags(c).has('trait:vessel')) return '仙台的一所高中里放着一根两面宿傩的手指，封条让学生揭开了，附近的咒灵正在往那边挤。';
  if (id === 'parade' && saveG(c)) return '夏油杰没有叛逃，这一年的圣诞夜却还是没能安静下来。盘星教剩下的人把多年囤积的咒灵一口气放进了新宿和京都。';
  if (id === 'november') return s === 'A' ? (st.brain === 'dead' ? '羂索已经死了，死灭回游没有发生。' : st.seen.won_sn26 ? '羂索没有收到真人的术式，死灭回游没有发生。' + (st.box ? '他丢下的狱门疆落在了高专手里，大家想了半个月办法，把五条悟放了出来。' : '') : '羂索没有等到他要的身体，死灭回游没有发生。') + NODES.november.in.A : s === 'C' ? soberUp(c, NODES.november.in.C) : '';
  if (id === 'train' && st.calm && s !== 'C') return s === 'A' ? `里梅半夜搬空了忌库，把手指凑齐了。两面宿傩借${host}的身体醒过来一分钟，把最后一根手指塞进伏黑惠嘴里，换上了他的身体。五条悟和他约好12月24日在新宿决一死战。` : `里梅把手指凑齐了。两面宿傩借${host}的身体醒过来一分钟，换到了伏黑惠身上，又和五条悟约好12月24日在新宿决一死战。`;
  if (id === 'train' && flagged(c, 'gojofree') && s === 'A') return '五条悟没有被封印，宿傩却已经换上了伏黑惠的身体。双方约好12月24日在新宿决一死战，剩下的人只有一个月可以变强。';
  if (id === 'shibuya' && drunkOn(c)) return drunkOpen(c);
  if (id === 'culling' && s === 'A' && flagged(c, 'host')) return NODES.culling.in.A.replace('总监部又重新判了虎杖悠仁死刑。', '总监部查出宿傩醒在你的身体里，判了你死刑。');
  if (id === 'culling' && s === 'B' && lifeOk(c, 'mahito')) return '羂索找到真人，答应不动他的命，只借他的术式用一次，发动了死灭回游。日本多出十个结界，杀一个术师五分，杀一个普通人一分，攒够一百分就能添一条自己的规则。';
  if (!B) return '';
  if (id === 'finger' && s === 'B') return '有个高中生吞下宿傩的手指还压住了他。漏瑚和花御坐在餐厅里，商量着怎么对付五条悟。';
  if (id === 'bridge' && s === 'B') return '真人把九相图塞进了三个活人嘴里。八十八桥底下还藏着一根手指，胀相的两个弟弟已经出发了。';
  if (id === 'shibuya' && s === 'A') return '晚上七点，以东急百货为中心落下一层帐，半径四百米，涩谷的几万人被关在里面。漏瑚和真人点名要五条悟一个人进去，还抓了满满一站台的人质。';
  if (id === 'shibuya' && s === 'B') return '万圣夜的涩谷挤满了变装的人，你混在里面往地下走。漏瑚凑到了十根手指，今晚要喂给虎杖悠仁，让两面宿傩醒过来。';
  if (id === 'shinjuku' && s === 'B') return '五条悟和两面宿傩在新宿开战，隔着三条街都站不稳。里梅守在街口，说谁也不许打扰宿傩大人。';
  return '';
}
// 先前的存档里夏油杰没有叛逃、羂索却还在的，从下一个节点开始也照新的来
const catchUp = (c, id) => { const at = orderOf(id); if (saveG(c) && !kenGot(c) && at === MODERN.indexOf('shibuya')) brainGone(c, 'out'); };
// 走到新的节点，把羂索的去向说清楚
function onArrive(c, id) {
  const st = c.st, at = orderOf(id); if (at < 0) return;
  if (st.brain === 'out' && at >= MODERN.indexOf('finger') && at <= MODERN.indexOf('shibuya') && !st.seen.waited) { st.seen.waited = 1; if (id !== 'shibuya' || !drunkOn(c)) note(c, c.st.life?.geto_h ? '羂索两次出手都落了空，他要的身体一具都没有拿到。从这个月起，再也没有人见过他。' : '有个额头带缝合线的人在高专外面转了好几年，一直没有等到他要的那具身体。从今年起，再也没有人见过他。'); }
  if (id === 'november') { if (!st.box) flag(c, '五条悟没有被封印'); }
}

/* ---------- 怀玉篇 ---------- */
const campDue = c => here(c) === NODES.plasma && !c.st.camp && c.kind.id !== 'curse' && sees(c);
// 普通人是怎么被卷进来的
const GUARD_WHY = { window: '高专的人手全派了出去，夜蛾正道让你这个窗来给两个学生开车。', cult: '你在盘星教里听见有人在数那三千万，当天夜里就跑到高专报了信。五条悟让你留下来认人。', broker: '孔时雨把这一单的价钱漏给了你，你转手就把消息卖给了高专。五条悟说钱照付，人也得跟着走。', awake: '你的术式刚醒过来没有多久，夜蛾正道让你跟着两个学生学怎么当术师。', vessel: '夜蛾正道怕你身体里的那个人趁乱跑出来，让五条悟把你也带在身边。', none: '黑井美里带着天内理子买东西，路上被两个诅咒师围住，是你先冲上去帮的忙。五条悟赶到以后，让你留下来帮着拿行李。' };
function campStep(c) {
  const st = c.st, B = st.side === 'B', star = c.trait?.id === 'plasma', own = id => { const e = evAt('plasma', id); return lazy({ ...e, go: GO[id], s: '' }, () => hint(c, e)); };
  const L = [
    lazy({ id: 'guard', n: '保卫天内理子', s: '保卫理子', t: 12, w: B ? 12 : 56, go: '保卫天内理子', ev: evAt('plasma', 'p13') }, () => ('跟五条悟和夏油杰一起护送她') + (B ? '，转投术师' : '')),
    !star && lazy({ id: 'hunt', n: '接下悬赏', t: 8, w: B ? 48 : 8, go: '接下三千万的悬赏', ev: evAt('plasma', 'p5') }, () => ('跟伏黑甚尔站在一边') + (B ? '' : '，转投诅咒师')),
    star && own('p10'), star && st.side === 'A' && own('p11'),
    { id: 'aside', n: '哪边都不站', t: 5, w: 36, go: '哪边都不站', h: '不去护送，也不接悬赏' },
  ].filter(Boolean);
  return { key: 'camp', head: '选择阵营', title: '选择阵营', btn: '选择阵营', ms: .8, ask: '', askPick: '天内理子的命悬赏三千万，你站在哪一边？', list: L, pick: L, put: o => {
    if (o.id === 'aside') { st.camp = 'aside'; return; }
    if (o.id === 'guard') {
      st.camp = 'guard'; if (B) { st.side = 'A'; note(c, `你收下孔时雨的定金，转头就去找了五条悟。他问你图什么，你说这笔钱烫手。`); }
      if (st.side === 'C') note(c, GUARD_WHY[c.branch?.id] || GUARD_WHY.none); note(c, evAt('plasma', 'p1').d); meet(c, evAt('plasma', 'p1').rel); st.ph = 'post'; return;
    }
    if (o.id === 'hunt') {
      st.camp = 'hunt'; if (!B) { note(c, '你找到孔时雨，把名字写在了悬赏单上。' + (st.side === 'A' ? '消息当天就传回了高专，' + '五条悟打来电话，你没有接。' : '')); st.side = 'B'; }
      return doEvent(c, evAt('plasma', 'p5'));
    }
    st.camp = 'star'; doEvent(c, { ...o });
  } };
}
// 回到高专以后兵分两路，跟着谁由转盘定
const postStep = c => ({ key: 'post', title: '你跟着谁', btn: '看你跟着谁', ms: .8, ask: '五条悟留在后面拦人，夏油杰送天内理子去薨星宫。', list: [{ id: 'gojo', n: '跟着五条悟', t: 12, w: 1 }, { id: 'geto', n: '跟着夏油杰和理子', s: '跟着夏油杰', t: 10, w: 1 }], put: o => {
  const e = tojiEv(c, o.id === 'gojo' ? 'p13' : 'p14'); if (o.id === 'gojo' || owed(c, e)) return doEvent(c, e);
  note(c, e.d); c.st.ph = 'shot';
} });
// 和甚尔打的时候身边站着五条悟或者夏油杰，你越弱他们扛得越多。你自己够强了，他们就只是搭把手
const tojiEv = (c, id, own) => { const e = own || evAt('plasma', id), x = c.power - 8, k = id === 'p13' ? [.48, 2.7] : [.36, 3.2]; return { ...e, peer: 7, soft: [clamp((13.2 - c.power) * .84, 0, 6.5), clamp(k[0] + .07 * x, k[0], 1)], full: clamp(k[1] - .15 * x, 1.8, k[1]) }; };
// 甚尔开枪的那一下来不来得及反应，看体质和体术
const shotRate = c => clamp(1 / (1 + Math.exp((6 - ((c.stats.body || 0) + (c.stats.fight || 0)) / 2) / 1.6)), .05, .97);
const shotStep = c => { const p = shotRate(c) * 100; return { key: 'shot', title: '来不来得及反应', btn: '子弹打过来了', ms: .8, ask: '体质和体术越高，越来得及反应。', list: [{ id: 'yes', n: '反应过来了', t: 12, w: p }, { id: 'no', n: '没反应过来', t: 2, w: 100 - p }], put: o => {
  const st = c.st, ok = o.id === 'yes', { saves, owed: _, owedText, ...e } = tojiEv(c, 'p14');
  note(c, ok ? '你听见扳机响就扑了过去，子弹打在了柱子上。夏油杰把天内理子拉到身后，甚尔扔掉枪，拔出了刀。' : '你反应过来的时候，枪声已经响过了。天内理子倒在了夏油杰面前，她刚答应和他一起回去。甚尔扔掉枪，拔出了刀。');
  if (ok) rescued(c, 'riko'); else (st.life ||= {}).riko = 'no';
  doEvent(c, { ...e, d: '', win: '甚尔撞穿了薨星宫的大门，再也没有站起来。' + (ok ? '天内理子没有去同化，几天以后坐飞机离开了东京，夏油杰和五条悟一直送到了登机口。' : '夏油杰抱起天内理子，一步一步往上走。'), lose: '甚尔把你和夏油杰打倒在地，' + (ok ? '回头再找天内理子，她已经从另一条通道跑出去了。几天以后，她坐飞机离开了东京。' : '扛起天内理子的遗体去盘星教领钱了。') });
} }; };
// 主线里把人救了下来，和单独去救下来的一样记着
function rescued(c, ids) { const st = c.st; for (const id of ids.split(' ')) { const F = LIFE[id]; if (lifeOk(c, id) || st.life?.[id]) continue; (st.life ||= {})[id] = 'ok'; flag(c, F.flag); if (F.who) thank(c, F.who); } }
// 接了悬赏的那一边，天内理子最后还是死在了甚尔手里
function afterCamp(c) { const st = c.st; if (st.camp !== 'hunt' || here(c) !== NODES.plasma || st.life?.riko) return; (st.life ||= {}).riko = 'no'; note(c, LIFE.riko.no); }

/* ---------- 夏油杰会不会黑化 ---------- */
// 天内理子活没活着占大头，甚尔打没打赢其次，和你的交情再添一点
const beatToji = c => ['p3', 'p10', 'p12', 'p13', 'p14'].some(x => c.st.seen['won_' + x]);
const stayRate = c => clamp((lifeOk(c, 'riko') ? beatToji(c) ? .85 : .6 : beatToji(c) ? .3 : .1) + (good(c, 'geto') ? .04 * c.st.rel.geto.lv : 0), .05, .95);
const fallDue = c => here(c) === NODES.geto && !c.st.visit && !c.st.twice && !c.st.seen.fall && !lifeOk(c, 'geto');
function fallStep(c) {
  const st = c.st, a = lifeOk(c, 'riko'), p = stayRate(c) * 100, was = st.path.indexOf('plasma') >= 0 && st.path.indexOf('plasma') < st.i;
  return { key: 'fall', title: '夏油杰会不会黑化', btn: '看夏油杰', ms: .9, ask: was ? `天内理子${a ? '还活着' : '死了'}` + (`，伏黑甚尔${beatToji(c) ? '被你打赢了' : '没有输给你'}。`) : '天内理子死在了一年前。', list: [{ id: 'stay', n: '没有黑化', t: 12, w: p }, { id: 'dark', n: '黑化了', t: 2, w: 100 - p }], put: o => {
    st.seen.fall = 1;
    if (o.id === 'dark') return note(c, (a ? '夏油杰还是一天比一天不爱说话。' : '夏油杰一闭上眼就听见盘星教里的掌声，整晚整晚睡不着。') + '九月里他接了一个很远的任务，一个人进了深山，五天没有回音。');
    note(c, a ? '九月里夏油杰去深山的村子出任务，看见两个小女孩被关在木笼里。他撬开锁，带着她们下了山，回到高专以后请了一个月的假。' : '九月里夏油杰去深山的村子出任务，看见两个小女孩被关在木笼里，村民还说她们是妖怪。他抬起了手，过了一会儿又放下来，撬开锁带着她们下了山。');
    (st.life ||= {}).geto = 'ok'; flag(c, '夏油杰没有叛逃');
  } };
}

/* ---------- 提前杀掉羂索 ---------- */
const endBrain = (c, tail) => '羂索倒了下去，额头上的缝合线全部崩开。' + (tail ? tail(c) : (c.st.side === 'B' ? '你把他的脑子烧成了灰，这件事没有跟任何人说。' : inGeto(c) ? '你把他的脑子烧成了灰，又把夏油杰的遗体背回高专，和五条悟一起葬在了后山。' : '你把他的脑子烧成了灰，守着火堆一直坐到天亮。')), SLIP = '羂索没有再管你，转身走了。';
// 眼下能腾出多少本事来跟他打：他急着脱身，出手没有平时重
const brainSoft = c => [clamp((14.2 - c.power) * .5, 0, 2.6), .6];
// 平时可以自己去找他。线索越攒越多，和他一伙的人找起来最容易
const canTrack = c => { const at = MODERN.indexOf(c.st.path[c.st.i]); return at >= MODERN.indexOf('plasma') && at < MODERN.indexOf('shibuya') && !noBrain(c) && c.power >= 10; };
const trackRate = c => clamp(.2 + .025 * ((c.stats.ctl || 0) - 6) + (good(c, 'kenjaku') ? .4 : 0) + (c.st.side === 'B' && orderOf(c.st.path[c.st.i]) >= MODERN.indexOf('finger') ? .3 : 0) + (lifeOk(c, 'mole') || lifeOk(c, 'mecha') ? .3 : 0) + (good(c, 'tengen') ? .1 : 0) + .1 * (c.st.clue || 0), .08, .95);
const trackEv = c => ({ id: 'K2', n: '杀掉羂索', t: 12, foe: ['kenjaku'], big: 1, kill: 2, job: 1, deadly: 1, soft: brainSoft(c), flag: KILLED, d: c.st.side === 'B' && trackRate(c) > .45 ? '你跟着羂索走进了停车场。四周没有别人，你先动了手。' : '你顺着那道缝合线的传闻找过去，在一间停业的诊所里堵住了羂索。', win: endBrain(c), lose: SLIP });
const trackStep = c => { const p = trackRate(c) * 100; return { key: 'track', title: '找没找到羂索', btn: '去找他', ms: .7, ask: '', list: [{ id: 'yes', n: '找到了', t: 12, w: p }, { id: 'no', n: '没找到', t: 2, w: 100 - p }], put: o => {
  if (o.id === 'yes') return doEvent(c, trackEv(c));
  c.st.clue = (c.st.clue || 0) + 1; note(c, '你找了好几天，只找到一间刚搬空的屋子，桌上的茶还是热的。'); spent(c);
} }; };
// 剧情里跟他打照面的那几回，打不打由你
const brainMeet = { foe: ['kenjaku'], big: 1, t: 12, flag: KILLED, lose: SLIP, brain: 1 };
Object.assign(THEN, {
  K1: { ...brainMeet, id: 'K1', n: '停尸间门口', kill: 2, go: '动手', stop: '让他走', ask: '额头带缝合线的人推开停尸间的门，里面是一张空台子。他回过头，正好看见了你。', d: '羂索说他为这具身体等了十几年。他抬手往下一压，走廊的地板整块塌了下去。', no: '你往旁边让了一步。他从你身边走过去，没有再看你一眼。' },
  K3: { ...brainMeet, id: 'K3', n: '水坝上的人', kill: 2, ally: ['mecha'], go: '拦住羂索', stop: '让他走', ask: '真人退走了，岸上还站着一个额头带缝合线的人。', d: '羂索说与幸吉的事他不管了，转身要走。你拦在前面，他抬手往下一压，半座水坝塌进了水里。', no: '你没有动手。他朝你点点头，沿着公路走远了。' },
  K4: { ...brainMeet, id: 'K4', n: '追进隧道', kill: 2, cut: .6, full: 2, ally: ['gojo'], go: '追进隧道', stop: '不追了', ask: '五条悟一脱身，羂索转头就往隧道里跑。', d: '你和五条悟追进了隧道。羂索把剩下的咒灵都放了出来，堵在你们中间。', tail: c => '五条悟把他的脑子碾成了灰' + (inGeto(c) ? '，背起夏油杰的遗体往外走。' : '。'), no: '你没有追。五条悟看着隧道，说他早晚还会冒出来。' },
  K5: { ...brainMeet, id: 'K5', n: '堵住台阶', kill: 2, cut: .6, ally: ['yuki', 'choso'], go: '不让他走', stop: '让他走', ask: '羂索收起咒灵，正顺着台阶往上退。', d: '你抢到前面，堵住了上去的台阶。九十九由基从底下追了上来，羂索把剩下的咒灵都放了出来。', tail: () => '九十九由基把他的脑子碾成了灰。天元花了三天，才把死灭回游停下来。', no: '你没有追，先去看了九十九由基的伤。' },
});
const brainEv = (c, T) => ({ ...T, win: endBrain(c, T.tail), ...(T.cut ? {} : { soft: brainSoft(c) }) });
evAt('bridge', 'r2').then = 'K3'; evAt('shibuya', 's7').then = 'K4'; evAt('culling', 'c5').then = 'K5';
// 夏油杰的遗体没有让人碰过，他会自己找上门来
const morgueDue = c => here(c) === NODES.parade && c.st.side !== 'B' && !noBrain(c) && lifeOk(c, 'body') && !c.st.seen.k1;

/* ---------- 新宿的出场顺序 ---------- */
// 死灭回游没有开始，鹿紫云一和日车宽见都没有醒过来，排在那两个位置上的换成了别人
const LINE_CALM = ['五条悟', '九十九由基', '秤金次', '乙骨忧太', '禅院真希', '虎杖悠仁'], CALM = {
  x1a: { e: { ally: ['yuki'], d: '五条悟倒在了街道中间。九十九由基正要上，你先她一步跳了下去。宿傩身上还带着茈留下的伤，少了一条手臂。', win: '九十九由基把凰轮收了回去，扶起了地上的五条悟。宿傩从伏黑惠身上一片片剥落下来，化成了黑灰。' } },
  x1: { n: '接在九十九由基后面', say: '五条悟和九十九由基都已经打过了，他刚换回原身。', e: { ally: ['yuji', 'yuta', 'maki', 'todo'], d: '五条悟倒下之后，九十九由基召来凰轮冲了上去，也被他打了下来。宿傩活动着新长出来的四条手臂，脚下的新宿已经是一片平地，他抬头看向了你。' } },
  x1c: { n: '接在秤金次后面', say: '他陪秤金次耗掉了不少咒力，出手比刚才轻。', e: { d: '秤金次连中三次大奖，拖着宿傩打了十二分钟，最后被人抬了下去。宿傩刚躲开虎杖悠仁的拳头，你就从侧面冲了上去。' } },
};
/* ---------- 实力鉴定 ---------- */
// 想和五条悟一起打宿傩，先让他那双眼睛看一遍，越强越容易过。过不了的回去重新排队；只差一口气的，他会替你多打掉宿傩一截血
const gaugeP = c => 1 / (1 + Math.exp((13 - c.power) / 1.2)), gaugeList = c => { const p = gaugeP(c), top = p * clamp((c.power - 13) / 6, .04, .6), no = 1 - p; return [{ id: 'ace', n: '第二个最强', t: 13, w: 100 * top }, { id: 'ok', n: '跟得上', t: 11, w: 100 * (p - top) }, { id: 'near', n: '差一口气', t: 7, w: 55 * no }, { id: 'drag', n: '会拖后腿', t: 3, w: 45 * no }]; };
const GAUGE_SAY = {
  ace: '五条悟看了你很久，把眼罩塞进了口袋，说今天不用分神护着谁，可以放开了打。',
  ok: '五条悟看了你一会儿，点了点头，说跟得上，只是要离他远一点，别被卷进去。',
  near: '五条悟看了你一会儿，说就差一口气。他让你排到后面去，答应先替你多打掉宿傩一截血。',
  drag: '五条悟只看了一眼就把眼罩戴了回去，说你上去他还得分神护着你，他一个人反而打得开。你只好回去重新排队。',
};
function gaugeStep(c) {
  return { key: 'gauge', head: '实力鉴定', title: '实力鉴定', btn: '让五条悟看看', ms: .9, ask: '', list: gaugeList(c), put: o => {
    const st = c.st; st.seen.gauge = o.id; note(c, GAUGE_SAY[o.id], o.id === 'ace' || o.id === 'ok' ? 'up' : ''); if (o.id === 'near' || o.id === 'drag') { st.ph = 'order'; return; }
    const e = orderList(c).find(e => e.id === 'x14'); doEvent(c, o.id === 'ace' ? { ...e, full: e.full * 1.2 } : e);
  } };
}
const gauged = (c, L) => { const g = c.st?.seen?.gauge; return L.map(q => q.id === 'x14' ? g === 'near' || g === 'drag' ? { ...q, out: 1, say: '五条悟说你还跟不上，这里没有你的位置。' } : { ...q, say: `排在这里要先过五条悟的实力鉴定，你有${Math.round(gaugeP(c) * 100)}%能过。` } : q.id === 'x1a' && g === 'near' ? { ...q, left: 22, say: '五条悟替你多打掉了他一截血。', e: { ...q.e, cut: .22 } } : q); };
const queueOf = c => gauged(c, c.st?.calm ? LINEUP.map(q => CALM[q.id] ? { ...q, ...CALM[q.id], e: { ...q.e, ...CALM[q.id].e } } : q) : LINEUP), lineNames = c => c.st?.calm ? LINE_CALM : LINE;
