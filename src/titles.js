// 每个节点的标题跟着你改了什么走。从上往下看，头一条对得上的就是它的名字，都对不上还叫原来的名字
// T.f 这个节点里新添了哪条大事记，T.l 这个节点里救下了谁，T.st 是眼下的情形。还没走到的节点只看眼下的情形，所以前面的事一改，后面的标题当场就变
const KEN_MISS = T => T.l('geto_h', 'geto_h2', 'geto_u', 'geto_f', 'riko_h'), KEN_DEAD = [T => T.f(KILLED), '提前杀掉羂索'], ONE_MORE_KING = [T => T.f('在本能寺祓除了第六天魔王', '在安土城祓除了第六天魔王', '在本能寺祓除了刚出生的第六天魔王'), '祓除第六天魔王'];
const RENAME = {
  nara1: [[T => T.f('在天平年间提前祓除了疱疮的咒灵', '吃掉了疱疮的咒灵'), '提前结束的天花'], [T => T.l('fusa'), '藤原房前病好了']],
  nara2: [[T => T.f('在出云斩杀了八岐大蛇'), '出云的八岐大蛇'], [T => T.l('hoshi'), '逃走的星浆体']],
  heian1: [[T => T.l('genin'), '罗生门']],
  heian2: [[T => T.f('在平安时代正面击败了两面宿傩'), '打赢两面宿傩'], [T => T.f('放下刀，投到了两面宿傩门下'), '投到宿傩门下'], [T => T.l('uro'), '乌鹭亨子逃出京城']],
  heian3: [[T => T.f('在新尝祭上接住了宿傩的斩击'), '接住宿傩的一刀'], [T => T.l('yorozu'), '万活着离开大殿']],
  sengoku1: [[T => T.f('从火里送走了比叡山的三百多个人'), '三百个人下了山'], [T => T.l('chudo'), '从火里背出来的孩子']],
  sengoku2: [ONE_MORE_KING, [T => T.l('ranmaru'), '森兰丸活了下来'], [T => T.f('护着本能寺的女人们逃了出来'), '逃出本能寺']],
  edo1: [[T => T.f('在御前比武里击败魔虚罗，两位家主都活了下来') || T.l('heads'), '两位家主都活着'], ONE_MORE_KING],
  edo2: [[T => T.l('mine'), '矿山底下的十一个人']],
  edo3: [[T => T.f('赢过了四百年前的鹿紫云一'), '打赢鹿紫云一'], [T => T.l('youth'), '雷底下救回一个人']],
  meiji1: [[T => T.l('mother') || T.f('从加茂宪伦的寺院里救出了九相图的母亲'), '逃出寺院的母亲']],
  meiji2: [[T => T.l('nine'), '忌库里的一盏灯']],
  pact: [[T => T.st.reborn, '和羂索立约'], [T => T.st.rest || ['live', 'ages'].includes(T.st.ph), '拒绝羂索']],
  birth: [[T => T.l('toji0'), '带甚尔离开禅院家']],
  y90: [[T => T.l('toji0'), '带甚尔离开禅院家']],
  y00: [[T => T.f('在2000年打退了术师杀手'), '打退术师杀手'], [T => T.l('hotta'), '从甚尔手里救人']],
  plasma: [KEN_DEAD, [T => T.f('身为星浆体，活过了同化的期限'), '活过期限的星浆体'], [T => T.l('riko') || T.f('救下了天内理子'), '天内理子活了下来'], [T => T.l('toji'), '伏黑甚尔活了下来'], [T => T.l('kuroi'), '黑井美里活了下来'], [T => T.c.trait?.id === 'plasma', '你就是星浆体']],
  geto: [KEN_DEAD, [T => saveG(T.c), '玉未折'], [T => T.f('跟着夏油杰离开了高专'), '跟夏油杰走'], [T => T.l('haibara') || T.f('救下了灰原雄'), '灰原雄活着回来'], [T => T.l('girls'), '离开山村的两个女孩'], [T => T.l('megu'), '伏黑惠没有被卖掉']],
  y08: [KEN_DEAD, [T => T.f('在出云斩杀了八岐大蛇'), '出云的八岐大蛇'], [T => T.l('kanamori'), '从盘星教救出金森']],
  eve17: [[T => T.f('陪乙骨忧太送走了里香'), '里香走的那一夜']],
  yuta: [KEN_DEAD, [T => T.l('war17'), '夏油杰当场被抓'], [T => T.l('war17b'), '夏油杰收了手'], [T => T.l('riko2'), '又救了天内理子一次'], [T => T.l('maki2'), '真希升上了二级']],
  parade: [KEN_DEAD, [T => T.l('getoD'), '夏油杰活过圣诞夜'], [T => T.f('护着夏油杰从高专活着离开'), '夏油杰逃出高专'], [T => T.l('body'), '夏油杰的葬礼'], [T => T.l('hakari'), '秤金次没有停学'], [T => T.f('赶在百鬼夜行以前把人劝出了新宿'), '提前走空的新宿']],
  finger: [KEN_DEAD, [T => T.f('代替虎杖悠仁成了宿傩的容器'), '你吞下了手指'], [KEN_MISS, '羂索扑了个空'], [T => T.l('yujiF') || T.f('少年院那天没有让虎杖悠仁死掉'), '虎杖悠仁没有死'], [T => T.l('okazaki'), '活着走出少年院']],
  mahito: [KEN_DEAD, [KEN_MISS, '羂索扑了个空'], [T => T.l('junpei') || T.f('救下了吉野顺平'), '幼鱼得救'], [T => T.l('nagi'), '吉野凪活了下来'], [T => T.l('shrine'), '抢先拿到的手指'], [T => T.l('tunnel'), '末班车平安到站']],
  event: [KEN_DEAD, [T => T.l('you_h'), '保住自己的身体'], [KEN_MISS, '羂索扑了个空'], [T => T.l('mole'), '与幸吉成了内应'], [T => T.l('sendai'), '回仙台救人'], [T => T.l('shrine'), '抢先拿到的手指'], [T => T.l('fisher'), '渔村的人都搬走了'], [T => T.l('guards'), '忌库里的两个看守']],
  bridge: [KEN_DEAD, [T => T.l('you_h'), '保住自己的身体'], [KEN_MISS, '羂索扑了个空'], [T => T.l('mecha') || T.f('救下了与幸吉'), '与幸吉活了下来'], [T => T.l('bros') || T.f('带着坏相和血涂活着离开了八十八桥'), '三兄弟都活着'], ONE_MORE_KING, [T => T.l('north'), '虎杖悠仁逃过处刑'], [T => T.l('fisher'), '渔村的人都搬走了'], [T => T.l('tunnel'), '末班车平安到站']],
  shibuya: [[T => T.f(DRUNK_ALL.got), '一晚收了四只特级'], [T => T.f(DRUNK_ALL.beat), '一个人打完四只特级'], [T => T.f(DRUNK_ALL.home), '把醉鬼全扛回了家'], [T => T.f('在涩谷打退了五条悟'), '打退五条悟'], [T => drunkOn(T.c), '漏瑚和真人喝大了'], [T => T.f(KILLED), '羂索死在涩谷'], [T => T.f('五条悟没有被封印') || T.l('gojo'), '五条悟走出涩谷'], [T => T.f('抢在羂索前面祓除了真人'), '抢在羂索前面'], [T => T.f('在涩谷挡住了十五根手指的宿傩'), '挡住宿傩的十五根手指'], [T => T.f('在涩谷倒戈，替术师挡下了一路'), '在涩谷倒戈'], [T => T.l('nanami') && T.l('nobara'), '七海和钉崎都活着'], [T => T.l('nanami') || T.f('救下了七海建人'), '七海建人活着回来'], [T => T.l('nobara') || T.f('没让真人碰到钉崎野蔷薇'), '钉崎野蔷薇没有倒下'], [T => T.l('jogo', 'hanami', 'dagon', 'mahito'), '从涩谷救走咒灵'], [T => noBrain(T.c), '没有羂索的涩谷']],
  culling: [[T => T.f(KILLED), '死灭回游停了下来'], [T => T.l('yuki') || T.f('九十九由基活了下来，天元没有被带走'), '天元没有被带走'], [T => T.l('tsumiki'), '津美纪醒了过来'], [T => T.l('mai'), '真希和真依都活着'], [T => T.l('yaga'), '夜蛾正道逃过处刑'], [T => T.st.reborn, '醒在死灭回游']],
  november: [[T => T.l('mai'), '真希和真依都活着'], [T => T.f('从里梅手里抢回了一根宿傩的手指'), '抢回一根手指']],
  train: [[T => T.l('mai2'), '真依活了下来'], [T => T.l('bath'), '守住京都的忌库']],
  shinjuku: [[T => T.f('在新宿正面打赢了全盛的两面宿傩', '在新宿接连打赢了五条悟和两面宿傩'), '新的诅咒之王'], [T => T.f('和五条悟联手打赢了全盛的两面宿傩'), '和五条悟一起打赢'], [T => T.f('代替五条悟战胜了全盛的两面宿傩'), '你替五条悟打赢了'], [T => T.f('亲手终结了两面宿傩'), '你终结了宿傩'], [T => T.f('在最后关头从背后捅了宿傩一刀'), '背后的一刀'], [T => T.f('让两面宿傩活到了最后'), '宿傩打赢了'], [T => T.f('了结了活了一千年的羂索'), '了结羂索'], [T => T.f('在新宿正面打赢了五条悟'), '打赢五条悟'], [T => T.l('gojo24'), '五条悟活了下来'], [T => T.l('kenjaku24'), '羂索逃过一刀'], [T => T.f('守住了八千个人的避难所'), '八千个人的避难所'], [T => T.l('choso24'), '胀相活了下来'], [T => T.l('kashimo24'), '鹿紫云一活了下来'], [T => T.l('uraume24'), '带里梅离开新宿']],
  modulo1: [[T => T.l('panda86'), '胖达搬出忌库']],
  modulo2: [[T => T.l('yuka'), '乙骨忧花的病好了']],
  modulo3: [[T => T.f('打赢了八十年后的虎杖悠仁'), '打赢虎杖悠仁'], [T => T.f('在东京决斗里赢下了达布拉'), '打赢达布拉'], [T => T.f('赢了玛鲁，又和他一起想办法'), '和玛鲁一起想办法'], [T => T.l('yuji86'), '虎杖悠仁的火锅店']],
};
// 进一个节点的时候记下来：到这里为止有几条大事记、救过谁，这样才分得出哪些是在这个节点里做的
const chapMark = c => { const st = c.st; st.t0 = { i: st.i, f: st.flags.length, l: saved(c).map(F => F.id) }; };
const NOTHING = () => false;
function chapName(c, id, now) {
  const R = RENAME[id], n = NODES[id].n; if (!R || webOn(c) || c.st.rd) return n;
  const st = c.st, t = now && st.t0?.i === st.i ? st.t0 : null, F = t ? st.flags.slice(t.f) : [], L = t ? saved(c).map(x => x.id).filter(x => !t.l.includes(x)) : [];
  const T = { c, st: now ? st : { reborn: st.reborn }, f: F.length ? (...a) => a.some(x => F.includes(x)) : NOTHING, l: L.length ? (...a) => a.some(x => L.includes(x)) : NOTHING };
  return (R.find(([is]) => is(T)) || [0, n])[1];
}
// 放进“为……做准备”里读不顺的，换个说法
const chapPrep = (c, id) => { const n = chapName(c, id); return n === '玉未折' ? '2007年的夏天' : id === 'shibuya' && drunkOn(c) ? '万圣夜' : n; };
// 每走一步看一眼：这个节点的标题该不该换
function chapStep(c) {
  const st = c.st, h = st.ch?.[st.ch.length - 1], id = st.path?.[st.i]; if (!h || h.id !== id || st.rd || !NODES[id]) return; const n = chapName(c, id, 1); if (h.n === n) { if (NODES[id].swap) h.alt = 1; return; }
  h.n = n; if (n === NODES[id].n && !NODES[id].swap) delete h.alt; else h.alt = 1;
}
const chapNow = c => { const st = c.st, h = st?.ch?.[st.ch.length - 1]; return h && h.id === st.path[st.i] && !st.rd ? h : { n: here(c)?.n || '' }; };

// 结局的标题也跟着走：救过谁、改了什么，后来就多出一种过法。if 说的是要做到哪件事
const notLost = (c, ...L) => !L.some(k => c.st.life?.[k] === 'no'), TWO = c => lifeOk(c, 'geto') && notLost(c, 'geto_h', 'geto_h2', 'geto_u', 'geto18', 'gojo24') && !c.st.seen.won_x12;
const MORE_ENDS = {
  A: [
    { id: 'two', n: '两个最强', w: 46, t: 12, if: TWO, d: '五条悟和夏油杰一起带新来的一年级，一个负责把教室打坏，一个负责写检讨，新生入学头一个星期都分不清到底谁更强。每年圣诞夜他们都叫上你，三个人去吃同一家拉面。' },
    { id: 'sea', n: '冲绳的夏天', w: 40, t: 10, if: c => lifeOk(c, 'riko') && notLost(c, 'riko2', 'riko_h'), d: '天内理子每年夏天都从国外回来，在冲绳住半个月，年年都叫上你。她带你潜到海底看海龟，上来以后非要你承认，当年救她是你这辈子做得最对的一件事。' },
    { id: 'quiet', n: '没有死灭回游的世界', w: 40, t: 11, if: c => !!c.st.calm, d: '死灭回游没有发生，那一千多个人谁也没有被叫醒，照常上班上学。只有高专的几个人知道那年十一月差一点出了什么事，每年到了那个时候，他们都会来找你喝一顿酒。' },
    { id: 'bros', n: '四兄弟的饭桌', w: 36, t: 10, if: c => lifeOk(c, 'bros') && lifeOk(c, 'choso24'), d: '坏相学会了做饭，胀相每个周末都把虎杖悠仁叫回来，四兄弟挤在一张小桌子上吃。他们给你也留了一双筷子，你一个月总要去两三回。' },
    { id: 'film', n: '吉野顺平的首映', w: 30, t: 8, if: c => lifeOk(c, 'junpei'), d: '吉野顺平拍的第一部恐怖片上映了，给你留了最中间的位子。片尾的名单上头一个就是你的名字，虎杖悠仁坐在你旁边，从头喊到了尾。' },
    { id: 'gun', n: '真依的射击馆', w: 30, t: 8, if: c => lifeOk(c, 'mai') && notLost(c, 'mai2'), d: '真依在京都开了一间射击馆，真希每个月都去，枪法一直没有长进。你是店里的第一个会员，墙上挂着你打得最差的那张靶纸，真依每次路过都要笑一遍。' },
  ],
  B: [
    { id: 'ken', n: '下一次热闹', w: 40, t: 10, if: c => lifeOk(c, 'kenjaku24'), d: '羂索又换了一具身体，每隔几年就来找你喝一次茶。他说下一次热闹还早，叫你别急，临走的时候总要看一眼你的气色，像在看一棵自己种的树。' },
    { id: 'fuji', n: '富士山的火山口', w: 44, t: 11, if: c => lifeOk(c, 'jogo') && lifeOk(c, 'hanami'), d: '漏瑚住进了富士山的火山口，花御在山脚下种了一大片花。每年万圣夜它们都叫你上去坐一晚，漏瑚还在念叨他那片荒野，花御就在旁边一直点头。' },
    { id: 'ice', n: '里梅的料理店', w: 36, t: 9, if: c => lifeOk(c, 'uraume24'), d: '里梅在京都开了一家料理店，一天只接待一桌客人，每个月头一天那一桌都留给你。店里最里面的位子从来不让人坐，桌上永远摆着一副干净的碗筷。' },
  ],
  old: [
    { id: 'fuji0', n: '藤原家的恩人', w: 44, t: 10, if: c => lifeOk(c, 'fusa'), d: '藤原房前逢人就提起你，说他脸上的麻子就是你救过他的凭证。藤原家往后几代人都认得你的名字，你家的米缸一直没有空过。' },
    { id: 'bug', n: '会津寄来的铁虫子', w: 44, t: 9, if: c => lifeOk(c, 'yorozu'), d: '万每年冬天都从会津寄来一只亲手做的铁虫子，放在桌上会自己走。你家的架子摆满了三层，来做客的小孩没有一个肯走的。' },
    { id: 'heads', n: '两家人的酒席', w: 44, t: 10, if: c => lifeOk(c, 'heads') || c.st.flags.includes('在御前比武里击败魔虚罗，两位家主都活了下来'), d: '五条家和禅院家每年正月都为了请你坐哪一边吵起来，后来干脆轮着来，单数年在五条家，双数年在禅院家。这个规矩一直守到你过世。' },
    { id: 'nine', n: '忌库里的九个孩子', w: 44, t: 9, if: c => lifeOk(c, 'nine'), d: '你每个月都去忌库坐一天，给九个孩子念外面的报纸。最大的那个会敲玻璃应声，敲一下是好，敲两下是不好。你老得走不动以后，把这件事写进了看守的规矩里。' },
  ],
};
for (const k in MORE_ENDS) AFTER[k].unshift(...MORE_ENDS[k]);
AFTER.C.unshift(...MORE_ENDS.A.filter(o => o.id !== 'gun')); AFTER.curse.unshift(MORE_ENDS.B[1]);
