// 人物关系的补充：更多能结交的人、更多种关系，还有交情深了以后才会有的来往
Object.assign(WHO, {
  kuroi: { n: '黑井美里', m: '黑井美里给你倒了一杯茶，问你理子在学校有没有好好吃饭。', h: '黑井美里抡起拖把，把对手绊了个跟头', p: .3 },
  nitta: { n: '新田明', m: '新田明开车来接你，车里放着很吵的摇滚乐，一路上跟你聊她弟弟。', h: '新田明开着车冲进来，把你从对手面前接走了几十米', p: .3 },
  arata: { n: '新田新', m: '新田新说他的术式能让伤口停在原来的样子，不会变好，也不会变坏。', h: '新田新碰了一下你的伤口，血马上就不流了', p: .5 },
  nagi: { n: '吉野凪', m: '吉野凪给你开了一罐汽水，拉着你说顺平小时候的事。', h: '吉野凪抄起平底锅，砸在了对手背上', p: .2 },
  tsumiki: { n: '伏黑津美纪', m: '伏黑津美纪请你坐下喝茶，跟你打听惠在学校有没有交到朋友。', h: '伏黑津美纪在后面大喊了一声小心', p: .2 },
  eso: { n: '坏相', m: '坏相最怕别人看他的后背，你绕到他正面说话，他才松了口气。', h: '坏相展开血翅，毒血洒了对手一身', p: 1 },
  kechizu: { n: '血涂', m: '血涂不太会说话，把自己捡到的一颗扣子送给了你。', h: '血涂张嘴吐了对手一脸毒血', p: .7 },
  amai: { n: '甘井凛', m: '甘井凛请你吃糖，说他跟虎杖悠仁是一个初中的。', h: '甘井凛用糖浆粘住了对手的脚', p: .5 },
  hazenoki: { n: '黄栌折', m: '黄栌折跟你说话的时候一直捂着嘴，他上个星期刚炸掉两颗牙。', h: '黄栌折扔出一颗牙，在对手脚下炸开', p: .9 },
  reggie: { n: '雷吉·史达', m: '雷吉·史达跟你要了三张超市小票，第二天开来一辆车，说是还你的。', h: '雷吉·史达烧掉收据，一辆卡车从天上掉在了对手头上', p: 1 },
  charles: { n: '夏尔·贝尔纳', m: '夏尔·贝尔纳拉着你看他的漫画分镜，问你第八页好不好笑。', h: '夏尔·贝尔纳提前一秒喊出了对手要打哪里', p: .7 },
  kogane: { n: '小金', m: '小金飞到你面前，把死灭回游的总则从头念到尾，中间一次都没有停。', h: '小金围着对手大声报他的点数，吵得他分了神', p: .2 },
  takada: { n: '高田酱', m: '高田酱在后台问你刚才的舞有没有跳错，你说没有，她很高兴。', h: '远处的大屏幕放起了高田酱的歌，你的步子跟着快了起来', p: .3 },
  ranta: { n: '禅院兰太', m: '禅院兰太跟你说直哉少爷其实很厉害，说完还看了看四周有没有人。', h: '禅院兰太睁大眼睛，把对手定在了原地', p: .8 },
  seimei: { n: '安倍晴明', m: '安倍晴明在院子里逗一只纸折的蝴蝶，说他早上就算到你会来。', h: '安倍晴明吹了口气，纸蝴蝶贴在对手身上结成了一道符', p: 1.3 },
  raikou: { n: '源赖光', m: '源赖光把那把砍过鬼的刀拿给你看，要你猜是从哪里砍下去的。', h: '源赖光拔刀替你挡下了一击', p: 1.2 },
  shikibu: { n: '紫式部', m: '紫式部问你见过的鬼长什么样，你说得越细，她记得越快。', h: '紫式部派人送来的护身符烧了起来，替你挡了一下', p: .2 },
  sei: { n: '清少纳言', m: '清少纳言念了一段自己写的日记给你听，里面把上个月来借书的人骂了一顿。', h: '清少纳言大声念出了对手的丑事，对手气得乱了手脚', p: .2 },
  kibi: { n: '吉备真备', m: '吉备真备刚从唐土回来，带回来的书堆满了三间屋子，他让你随便挑一本。', h: '吉备真备用唐土学来的阵法困住了对手', p: .9 },
  musashi: { n: '宫本武藏', m: '宫本武藏正在河边洗那两把刀，问你要不要比一场，输的人请客。', h: '宫本武藏从侧面插进来，两把刀一起架住了对手', p: 1.2 },
  masamune: { n: '伊达政宗', m: '伊达政宗拿他新研究的菜招待你，你多夸了两句，他又去厨房端了五盘出来。', h: '伊达政宗派来的铁炮队朝对手放了一排枪', p: .8 },
  saitou: { n: '斋藤一', m: '斋藤一现在是警察，他听你把案子说完，第二天就把人抓了回来。', h: '斋藤一一记突刺，从对手的防御中间扎了过去', p: .9 },
  yakumo: { n: '小泉八云', m: '小泉八云是从外国来的记者，追着你问了一晚上鬼的故事。', h: '小泉八云喊出了对手的来历，你马上知道该防什么', p: .2 },
  oski: { n: '奥斯基', m: '奥斯基跟你掰手腕，桌子先断了。', h: '奥斯基一拳打在对手肚子上', p: 1 },
});
// 他们在哪些节点碰得到
for (const [id, side, L] of [
  ['nara1', 'ABC', 'kibi'], ['nara2', 'ABC', 'kibi'], ['heian1', 'AC', 'seimei raikou sei'], ['heian1', 'ABC', 'shikibu'], ['heian2', 'AC', 'seimei raikou'], ['heian3', 'AC', 'seimei raikou sei'], ['heian3', 'ABC', 'shikibu'], ['edo1', 'ABC', 'musashi'], ['edo2', 'ABC', 'masamune'], ['edo2', 'AC', 'musashi'], ['edo3', 'AC', 'musashi masamune'],
  ['meiji1', 'AC', 'saitou'], ['meiji2', 'AC', 'saitou'], ['meiji1', 'B', 'saitou'], ['meiji2', 'ABC', 'yakumo'], ['plasma', 'AC', 'kuroi'], ['yuta', 'A', 'takada'], ['parade', 'A', 'takada'], ['mahito', 'AC', 'nagi nitta'], ['event', 'A', 'arata takada nitta'], ['bridge', 'A', 'nitta arata'], ['bridge', 'B', 'eso kechizu'],
  ['shibuya', 'A', 'nitta arata ranta'], ['culling', 'ABC', 'kogane reggie hazenoki amai charles'], ['culling', 'A', 'arata nitta'], ['train', 'AC', 'kogane amai'], ['modulo1', 'BC', 'oski'], ['modulo2', 'ABC', 'oski'], ['modulo3', 'B', 'oski'],
]) for (const s of side) { const l = NODES[id].cast[s]; for (const w of L.split(' ')) if (!l.includes(w)) l.push(w); }
// 本来只当对手的人，和你有了交情就不会再站到对面
for (const k of ['eso', 'kechizu', 'amai', 'hazenoki', 'reggie', 'charles', 'ranta', 'oski']) FOE[k].who = k;
// 上场以后用哪几招，和对手的招一个写法，“你”是挨打的那个
const PAL_MORE = {
  seimei: ['3五芒封|让五只式神把你围在中间，地上亮起了一个五芒星', '2纸蝶|让一群纸蝴蝶贴满了你的身子'], raikou: ['3斩鬼刀|拔出斩过鬼的刀，一刀劈开了你的防御', '2强弓|拉满一张强弓，一箭射穿了你的袖子'], kibi: ['2八卦阵|踩着唐土的步法，把你困在了阵里', '2符水|一碗符水泼在你身上，烫得你直往后退'],
  musashi: ['3二刀|两把刀一长一短砍了过来，你挡住一把，另一把已经到了', '2木刀|一木刀敲在了你的手腕上'], masamune: ['3排枪|让铁炮队朝你放了一排枪', '2冲锋|带着马队从你身边冲了过去'], saitou: ['3左手突刺|压低身子一记突刺，刀尖扎进了你的肩膀', '2拔刀|拔出军刀，一刀砍在了你的胳膊上'],
};
// 这些人不上场，只搭一把手
const HAND_MORE = { kuroi: { guard: .5 }, nitta: { guard: .5 }, arata: { heal: .3 }, nagi: { weak: .5 }, tsumiki: { guard: .5 }, kogane: { weak: .5 }, takada: { rise: 1.4 }, shikibu: { guard: .5 }, sei: { weak: .5 }, yakumo: { guard: .5 } };

/* ---------- 更多种关系 ---------- */
// side 是哪一边才有，junior 是要你比他强出一截才会有
Object.assign(BOND, {
  savior: { c: '#FFC83D', n: '救命之恩', as: '救过命的交情', t: 11, g: 1, p: 1.05, w: 0, x: 0, d: ['{n}一直记着你救过{n}的命。'] },
  fan: { c: '#DEE4F5', n: '崇拜你', as: '把你当榜样的人', t: 6, g: 1, p: .55, w: 11, x: 3, junior: 1, d: ['{n}看过你出手，回去照着练了一个月。', '{n}把你说过的话都记在本子上，见了面就翻出来问你。'] },
  meal: { c: '#DEE4F5', n: '饭搭子', as: '饭搭子', t: 5, g: 1, p: .35, w: 13, x: 6, d: ['你们口味一样，中午经常坐一桌吃饭。', '{n}知道哪家店好吃，每次去都叫上你。'] },
  client: { c: '#A2A5B4', n: '生意伙伴', as: '生意伙伴', t: 6, g: 1, p: .5, w: 5, x: 9, d: ['{n}出钱，你出力，合作了几次都没有拖欠过。', '你们各做各的生意，碰上合适的活就互相介绍。'] },
  hunt: { c: '#FF6056', n: '盯上你', as: '盯上你的人', t: 2, g: 0, p: 0, w: 3, x: 12, d: ['{n}派人打听你的底细，你走到哪里都有人跟着。', '{n}觉得你早晚会坏事，正在找机会除掉你。'] },
});

/* ---------- 交情深了以后 ---------- */
// 头一回处到两层交情的时候碰上，一个人只有一次。up 涨属性，give 学技巧（已经会了就换成 or 里的），rx 反转熟练度，sew 做咒骸的手艺
const HEART = {
  gojo: ['五条悟带你去了一座没有人的海岛，让你对着海面随便打。他坐在沙滩上吃冰，你哪里漏了咒力，他就在后面喊一声。', { up: { ctl: 1 } }], geto: ['夏油杰挑了一只他收服的咒灵给你当搭档，教你们怎么配合着打。练完以后，他问你觉得当术师值不值得。', { up: { fight: 1 } }],
  shoko: ['家入硝子叫你去医务室帮了三天忙，从消毒一直教到缝合。她说反转术式最要紧的是别走神。', { rx: 6 }], yaga: ['夜蛾正道打开了他的工作间，架子上坐着几十只咒骸。他从怎么选棉花教起，一直教到怎么给核封口。', { give: 'golem', or: { ctl: 1 }, sew: 4 }],
  nanami: ['七海建人下班以后留了一个小时，教你怎么找对手身上七比三的位置。他说找准了，力气小也砍得断。', { up: { fight: 1 } }], haibara: ['灰原雄拉着你晨跑了一个月，每天跑完都请你吃早饭。', { up: { body: 1 } }],
  utahime: ['庵歌姬教了你一段完整的掌印和咒词，要你一个字都不许省。', { give: 'chant', or: { out: 1 } }], meimei: ['冥冥没有收钱，教了你怎么把一只乌鸦的命换成最重的一击，你听懂了她是怎么省咒力的。', { up: { eff: 1 } }],
  kusakabe: ['日下部笃也教了你简易领域，反复交代你，打不过的时候先撑开它再跑。', { give: 'simple', or: { fight: 1 } }], yuki: ['九十九由基骑摩托载着你跑了一夜高速，路上教你怎么摸到灵魂的轮廓。', { give: 'soul', or: { out: 1 } }],
  yuta: ['乙骨忧太陪你练了三天，把他用反转术式的感觉一点一点讲给你听。', { rx: 8, up: { cap: 1 } }], maki: ['禅院真希把她的兵器一件一件摆开，逼着你每件都练到顺手为止。', { give: 'weapon', or: { fight: 1 } }],
  toge: ['狗卷棘把嗓子药分了你一半，用手势教你怎么把咒力压在喉咙里。', { up: { ctl: 1 } }], panda: ['胖达让你摸了摸它胸口的三颗核，挨个介绍给你认识，又教你怎么用全身的分量去撞人。', { up: { body: 1 } }],
  todo: ['东堂葵说你离黑闪只差一点，陪你在河边对打了一整天，每一拳都要你想清楚了再出。', { give: 'flash', or: { fight: 1 } }], kamoN: ['加茂宪纪教你怎么让咒力跟着血走，走顺了，出手就不会浪费。', { up: { eff: 1 } }],
  miwa: ['三轮霞把她抄的新阴流笔记借给了你，每一页都画着小人。', { give: 'kage', or: { fight: 1 } }], hakari: ['秤金次拉着你连打了三天擂台，他说人在兴头上的时候才使得出真本事。', { up: { out: 1 } }],
  yuji: ['虎杖悠仁带着你练黑闪。他自己也说不清楚是怎么打出来的，就一拳一拳打给你看。', { give: 'flash', or: { body: 1 } }], megumi: ['伏黑惠教你怎么跟式神说话，他说式神听得懂的不是话，是咒力。', { give: 'shiki', or: { ctl: 1 } }],
  nobara: ['钉崎野蔷薇说你出手太客气，带你去废车场砸了一下午的车。', { up: { out: 1 } }], mecha: ['与幸吉躺在床上操控了十几年傀儡，没有人比他更会省咒力，他把窍门都告诉了你。', { up: { eff: 1 } }],
  choso: ['胀相把赤鳞跃动的呼吸法教给了你，他说这本来是留给弟弟的。', { up: { body: 1 } }], higuruma: ['日车宽见给你讲了一晚上束缚要怎么写才不会吃亏，他说和写合同是一个道理。', { give: 'vow', or: { ctl: 1 } }],
  takaba: ['高羽史彦拉你上台演了一场漫才，底下坐了七个观众。演完以后，你出手的时候胆子大了很多。', { up: { out: 1 } }], tengen: ['天元教你怎么让一层结界自己立住，你布下的帐往后三天都不会散。', { give: 'veil', or: { ctl: 1 } }],
  hana: ['来栖华带你飞到了半空，教你怎么借着光看清楚一个术式是从哪里来的。', { up: { ctl: 1 } }], ino: ['猪野琢真教你怎么把瑞兽请到身上，你没有请来，不过学会了怎么不浪费一口气。', { up: { eff: 1 } }],
  jogo: ['漏瑚带你去了一座火山，让你把手伸进岩浆里，待够了一天才准拿出来。', { up: { out: 1 } }], hanami: ['花御教你听树说话。你在林子里坐了七天，咒力比从前流得更稳。', { up: { cap: 1 } }],
  dagon: ['陀艮把你拖进海底待了三天，你上来以后，身上的咒力沉甸甸的。', { up: { cap: 1 } }], mahito: ['真人抓着你的手，教你怎么捏一个人的灵魂。', { up: { ctl: 1 } }],
  kenjaku: ['羂索把他做过的实验挑了几样讲给你听，讲到死灭回游，他问你会怎么写规则。', { give: 'science', or: { ctl: 1 } }], uraume: ['里梅让你站在寒气里切了一个月的菜，手抖一下就重切。', { up: { ctl: 1 } }],
  sukuna: ['宿傩心情好，让你朝他出招，打得不对就切你一刀。你挨了一身的伤，出手比从前重了不少。', { up: { out: 2 } }], toji: ['伏黑甚尔带你去赛马场，输光了以后教你怎么走路不出声，抵掉了欠你的钱。', { give: 'hide', or: { fight: 1 } }],
  naobito: ['禅院直毗人喝着酒，教你把自己的动作拆成一格一格来看。', { up: { fight: 1 } }], miguel: ['米格尔教你踩着节拍出拳，他说脚下有节奏，手上就不会乱。', { up: { fight: 1 } }],
  kashimo: ['鹿紫云一不会教人，他陪你打了一夜，打到你自己学会为止。', { up: { out: 1 } }], ryu: ['石流龙教你把咒力攒满了再一次放出去，你们把河对岸的一座荒山轰平了。', { up: { out: 1 } }],
  uro: ['乌鹭亨子教你怎么抓住天空的边，你抓了三天，手上磨出了一层茧。', { up: { ctl: 1 } }], yorozu: ['万请你看了她的虫铠，从甲虫的壳讲到蜻蜓的翅膀，讲了一天一夜。', { up: { body: 1 } }],
  ashiya: ['芦屋贞纲把他琢磨的简易领域教给了你，他说多一个人会，就能少死一个人。', { give: 'simple', or: { fight: 1 } }], musashi: ['宫本武藏陪你在河滩上练了半个月，他教的第一件事是不要盯着对方的刀。', { up: { fight: 1 } }],
  seimei: ['安倍晴明教了你一套完整的符咒，教完还请你看了他养的式神。', { give: 'shiki', or: { ctl: 1 } }], raikou: ['源赖光带你进山打了一次猎，打的是一只比牛还大的蜘蛛。', { up: { fight: 1 } }],
  yuji86: ['虎杖悠仁把他八十年里学会的拳法挑了最好用的一套，手把手教给了你。', { up: { fight: 1 } }], uiui86: ['忧忧把新阴流的拔刀术教给了你，收了你三年的学费。', { give: 'kage', or: { fight: 1 } }],
  yuka: ['乙骨忧花把爷爷留下的笔记借给你看，里面记着怎么管住太多的咒力。', { up: { ctl: 1 } }], tsurugi: ['乙骨真剑每天天不亮就来敲你的门，两个人绕着高专跑到太阳出来。', { up: { body: 1 } }], maru: ['玛鲁教你怎么让身边的重力轻一点，你跑起来比从前快了不少。', { up: { fight: 1 } }],
  dabra: ['达布拉让你站在他的光前面，撑过一炷香才算完。', { up: { body: 1 } }],
};
// 交情够了就把那件事走一遍，走过了返回真
function heart(c, id) {
  const st = c.st, r = st.rel[id], H = HEART[id]; if (!H || !r || !BOND[r.k].g || r.lv < 2 || st.seen['heart_' + id]) return false;
  st.seen['heart_' + id] = 1; const [t, x] = H; note(c, t);
  if (x.give) { if (owns(c, x.give) || bodyOnly(c) && !['weapon', 'hide', 'soul'].includes(x.give) || c.kind.id === 'curse' && ['simple', 'kage'].includes(x.give)) apply(c, x.or); else note(c, `学会了${learn(c, x.give).n}。`, 'up'); }
  if (x.up) apply(c, x.up); if (x.rx && !rctLv(c)) apply(c, { ctl: 1 }); else if (x.rx) { const up = train(c, x.rx); note(c, up ? `${rctName(c)}升到了${TIER[up]}。` : `${rctName(c)}熟练了不少。`, 'up'); } if (x.sew) { if (owns(c, 'golem')) sewUp(c, x.sew); else apply(c, { eff: 1 }); }
  return true;
}
const INVITE = ['你约{n}出去吃了一顿饭。', '你拉着{n}出了一趟任务。', '你约{n}找了块空地过了几招。', '你邀{n}在街上逛了一下午。'];
// 交情满了以后传什么本事，没写到的人按他头一回教你的东西再往深里教一遍
const MASTER = { yaga: 'golem', maki: 'smith', toji: 'smith', kenjaku: 'science', tengen: 'barrier', shoko: 'rct', yuta: 'rct', todo: 'flash', yuji: 'flash', kusakabe: 'simple', ashiya: 'simple', miwa: 'kage', uiui86: 'kage', higuruma: 'vow', utahime: 'chant', seimei: 'shiki' };
function masterGift(c, id) {
  const x = MASTER[id];
  if (x && !owns(c, x) && !(bodyOnly(c) && !['smith', 'flash'].includes(x)) && !(c.kind.id === 'curse' && ['simple', 'kage', 'rct'].includes(x))) return { n: learn(c, x).n, x };
  return null;
}
function masterStep(c, id) {
  const st = c.st, w = WHO[id], L = [{ id: 'follow', n: '让他跟着你', t: 9, w: 1, go: '请' + w.n + '跟着你', h: '往后走到哪都能叫上，打起来优先上场，最多两个人' }, { id: 'learn', n: '请他传授本事', t: 9, w: 1, go: '请' + w.n + '传授', h: MASTER[id] && !owns(c, MASTER[id]) ? '学一样他的看家本事' : '把他会的再往深里教你一遍' }];
  return { key: 'bond', head: '交情满了', title: `和${w.n}的交情满了`, btn: '怎么选', ms: .6, ask: '', askPick: `你和${w.n}已经没什么可生分的了。`, list: L, pick: L, put: o => {
    st.seen['max_' + id] = 1;
    if (o.id === 'follow') { const F = st.follow ||= {}, old = Object.keys(F); if (old.length > 1) { delete F[old[0]]; note(c, `${WHO[old[0]].n}回去忙自己的事了。`); } F[id] = !!NODES[st.path[st.i]].old; note(c, `${w.n}决定往后跟着你。`, 'rel'); return parted(c); }
    const got = masterGift(c, id);
    if (got) { if (got.x === 'golem') { const cap = YAGA_CAP[3]; if (sewXp(c) < cap) sewUp(c, Math.min(3, cap - sewXp(c))); } note(c, `${w.n}把看家的本事传给了你，你学会了${got.n}。`, 'up'); }
    else { note(c, `${w.n}把自己的心得从头到尾讲给了你。`); apply(c, HEART[id]?.[1].up || { ctl: 1, out: 1 }); apply(c, { fight: 1 }); }
    parted(c);
  } };
}
// 去找人：身边认识的，交情深的排前面，再加上去认识新的人
function visitList(c) {
  const L = castOf(c).filter(id => c.st.rel[id]).map(id => { const r = c.st.rel[id], b = BOND[r.k]; return { id, n: WHO[id].n, t: clamp(Math.round(4 + WHO[id].p * 2.4), 4, 10), w: 6 + 4 * r.lv * b.g, go: '去找' + WHO[id].n, h: `${b.n}${b.g && r.lv > 1 ? `，处了${'零一两三'[r.lv]}层` : ''}${b.g && HEART[id] && !c.st.seen['heart_' + id] ? r.lv < 2 ? '，再深一层会教你东西' : '，这回会教你东西' : ''}` }; }).sort((a, b) => b.w - a.w).slice(0, 6);
  if (castOf(c).some(id => !c.st.rel[id])) L.push({ id: '+', n: '认识新的人', t: 6, w: 14, go: '去认识新的人', h: '碰上谁看运气' }); return L;
}
