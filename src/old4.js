// 上一版的规则，只在读到上一版存档的时候加载，用来把旧存档原样重放出来
const OLD4 = (() => {

const TIER = ['零', '不入流', '四级', '三级', '准二级', '二级', '准一级', '一级', '一级顶尖', '弱特', '标特', '强特', '超特'];
const STATS = [
  { id: 'body', n: '体质', ask: '体质是身体的强度、耐力和恢复力。' },
  { id: 'out', n: '咒强', full: '咒力强度', ask: '咒强是咒力输出，决定每一击能放出多少咒力。' },
  { id: 'ctl', n: '咒操', full: '咒力操控', ask: '咒操看咒力听不听话，反转术式和领域展开都靠它。' },
  { id: 'cap', n: '咒总量', full: '咒力总量', ask: '咒总量是咒力的油箱，决定能打多久。' },
  { id: 'eff', n: '咒效', full: '咒力效率', ask: '咒效看损耗，同一招有人花一成咒力，有人花一半。' },
  { id: 'fight', n: '体术', ask: '体术是近身格斗和使用咒具的功底。' },
  { id: 'gift', n: '天赋', ask: '天赋决定以后成长有多容易，也影响这次能抽到几个技巧。' },
];
const STAT_W = [5, 10, 15, 17, 18, 14, 11, 6, 2, 1.1, .6, .3];

const STAT_D = {
  body: [
    '走几层楼梯都要歇一歇，被咒灵碰一下就得进医院。',
    '普通人的身板，逃跑够用，挨打不行。',
    '和经常运动的高中生差不多，要靠咒力强化才敢上前线。',
    '底子扎实，断一两根肋骨还能撑着打完。',
    '被打飞出去撞穿一面墙，拍拍灰就能爬起来。',
    '连着打几场硬仗也不怎么喘，伤口好得比别人快。',
    '挨了特级咒灵一拳还能保持清醒，在一线术师里也算硬骨头。',
    '被特级正面打中也不容易断骨头，睡一觉就恢复得差不多了。',
    '和花御一样硬，普通咒具砍上来，先断的是刀。',
    '虎杖悠仁那种天生的怪物体格，不用咒力也能把铅球扔出三十米。',
    '新宿决战时的虎杖悠仁那一档，挨了宿傩的斩击还能接着往前冲。',
    '伏黑甚尔和觉醒后的禅院真希站的位置，光靠肉体就能压着特级打。',
  ],
  out: [
    '灌了咒力的拳头和没灌差不多。',
    '能祓除蝇头，再大一点的咒灵就打不动了。',
    '全力一击能让低级咒灵当场散掉。',
    '咒力裹上拳头之后能砸开混凝土。',
    '正面碰上二级咒灵，几下就能解决。',
    '出手的分量已经让一级咒灵不敢硬接。',
    '一拳能轰穿整栋楼的外墙，对付一级咒灵绰绰有余。',
    '全力爆发的时候能伤到特级，攻防两头都占便宜。',
    '花御全力一炮的分量，能在森林里轰出一条几百米长的空道。',
    '乙骨忧太那一档，随手灌注的咒力就顶得上别人全力一击。',
    '漏瑚的火力，抬手就能把一片街区烧成火海。',
    '石流龙和两面宿傩那一档，四百年里都找不出几个人能接下全力的一发。',
  ],
  ctl: [
    '咒力像漏水的龙头，想收收不住，想放也放不出来。',
    '能把咒力聚到手上，换个部位就散了。',
    '强化身体总是慢半拍，拳头到了咒力还没到。',
    '攻防切换基本跟得上，布个帐没有问题。',
    '咒力能稳定地在全身流动，术式用起来很顺手。',
    '对手打向哪里，咒力就能提前护到哪里。',
    '藏得住咒力的起伏，对手很难看出你下一步要做什么。',
    '细到能在一拳之内改变咒力流向，离反转术式只差一层纸。',
    '真人捏灵魂的那种手感，咒力想变成什么形状就变成什么形状。',
    '乙骨忧太和夏油杰那一档，几种术式轮着用也不会乱。',
    '羂索那种活了千年的手感，结界和术式同时开着也互不干扰。',
    '六眼和两面宿傩的境界，每一丝咒力都落在该落的地方。',
  ],
  cap: [
    '认真用两次术式就见底了。',
    '撑得住一场短架，打完就得歇着。',
    '省着点用，够出一次任务。',
    '普通术师的平均水平，打持久战会吃亏。',
    '连着祓除几只二级咒灵也不用担心断档。',
    '强化和术式可以同时开着打满一场。',
    '存量厚到可以拿消耗战拖垮对手。',
    '一天里开两次领域也还有余力。',
    '陀艮那样深不见底，放一整天的式神也不见少。',
    '夏油杰的储量，同时使唤四千多只咒灵也不吃力。',
    '乙骨忧太的储量，比五条悟还要多。',
    '两面宿傩的储量，是乙骨忧太的两倍还多。',
  ],
  eff: [
    '放出十分咒力，要白白漏掉九分。',
    '大半咒力都散在空气里，旁人隔着老远就能感觉到你。',
    '漏得不少，打到后半场会明显变弱。',
    '该花的咒力花得出去，多余的部分还没学会省。',
    '损耗在正常范围，和多数术师一样。',
    '同样的招式，你用的咒力比别人少三成。',
    '几乎不做多余的强化，打完一场还剩大半。',
    '花得慢回得快，连续作战像没消耗过一样。',
    '开一次领域的咒力，省着花能打完三场。',
    '花出去的咒力，九成都实实在在落在了对手身上。',
    '羂索和里梅那样的老手，一千年磨下来早就没有多余的损耗。',
    '六眼那样的效率，损耗无限接近于零，整部原著里只有两面宿傩能跟在后面。',
  ],
  fight: [
    '没打过架，出拳的时候会先闭眼。',
    '会几下防身术，对付普通人够用。',
    '学过基本功，拿着咒具能和低级咒灵周旋。',
    '招式成套，和同级的人切磋互有胜负。',
    '近身缠斗很难被压制，能给自己的术式争取时间。',
    '拳脚和咒力配合得起来，有希望打出黑闪。',
    '出手像七海建人那样干净利落，每一下都冲着要害去。',
    '东堂葵那种格斗直觉，打着打着就把对手看穿了。',
    '虎杖悠仁在涩谷的水准，一个人就能和真人打得难分难解。',
    '夏油杰那一档，放下术式拿起游云，照样压着别的特级打。',
    '新宿决战时的虎杖悠仁，拳头碰到两面宿傩就是一记黑闪。',
    '五条悟、伏黑甚尔和觉醒后的禅院真希那一档，光凭体术就能把特级按在地上打。',
  ],
  gift: [
    '练一年不如别人练一个月。',
    '要花成倍的时间去换一点进步。',
    '学得慢，好在学会了就不会丢。',
    '普通术师的资质，稳步往上走没有问题。',
    '有人带着练，几年之内能升到二级。',
    '悟性不错，同样的亏不会吃第二次。',
    '再给几年时间，一级只是早晚的事。',
    '能在实战里边打边学，打完一场就像换了一个人。',
    '真人那样的成长速度，每打一场都能想出新东西。',
    '乙骨忧太那样的才能，掉回四级之后没多久又升回了特级。',
    '日车宽见那样的才能，觉醒十二天就站到了一级的位置。',
    '五条悟那样的才能，别人学十年的东西看一遍就会。',
  ],
};

const KINDS = [
  { id: 'sorcerer', n: '咒术师', w: 46, t: 8, d: '能操控咒力、靠祓除诅咒吃饭的人，接下来还要抽你站在哪一边。' },
  { id: 'curse', n: '咒灵', w: 22, t: 6, d: '人类泄漏的咒力堆积成形，普通人看不见你，术师见到你就要祓除。' },
  { id: 'human', n: '普通人', w: 20, t: 3, d: '咒力会不受控制地往外漏，看不见咒灵，也没受过任何咒术训练。' },
  { id: 'corpse', n: '咒骸', w: 12, t: 5, d: '体内装着核、注入咒力就能自己行动的人偶，熊猫是其中的特例。' },
];

const BRANCH = {
  sorcerer: {
    title: '抽取立场', ask: '同样是咒术师，有人在高专上课，有人被高专通缉，有人坐在总监部里下命令。',
    list: [
      { id: 'student', n: '高专学生', w: 27, t: 5, d: '在东京校或京都校就读，跟着前辈出任务升等级，成长空间最大。', k: { gift: .2, body: -.05, out: -.05, ctl: -.08, cap: -.03, eff: -.08 } },
      { id: 'curser', n: '诅咒师', w: 22, t: 7, d: '拿咒术害人，换钱或者达成自己的目的，被高专通缉，下手没有顾忌。', k: { fight: .15, out: .12 } },
      { id: 'elder', n: '咒术高层', w: 19, t: 10, d: '坐在总监部里下达任务和处刑令的那批人，基本都出自世家。', k: { ctl: .28, eff: .22, cap: .1, body: -.25, fight: -.15 } },
      { id: 'free', n: '自由术师', w: 13, t: 6, d: '不归高专管，像冥冥那样谁出钱就替谁干活。', k: { fight: .1, eff: .08 } },
      { id: 'teacher', n: '高专教师', w: 11, t: 8, d: '既带学生也接一线任务，综合水准比一般术师高出一截。', k: { body: .1, out: .16, ctl: .18, cap: .12, eff: .16, fight: .16 } },
      { id: 'support', n: '辅助监督', w: 8, t: 3, d: '负责布帐、开车和善后，正面战斗不是强项。', k: { body: -.25, out: -.3, ctl: 0, cap: -.2, eff: -.05, fight: -.25, gift: -.15 } },
    ],
  },
  curse: {
    title: '抽取诞生根源', ask: '咒灵从人类的负面情绪里诞生，被越多人恐惧的东西，生出来的咒灵越强。',
    list: [
      { id: 'school', n: '学校与医院', s: '学校医院', w: 24, t: 3, d: '学校和医院每天都在积攒负面情绪，从这里诞生的咒灵最常见。', k: { all: -.2 } },
      { id: 'legend', n: '都市传说', w: 17, t: 5, d: '很多人同时害怕一个并不存在的东西，它就会变成假想怨灵，裂口女就是这么来的。', k: { ctl: .05 } },
      { id: 'insect', n: '虫害', w: 14, t: 4, d: '从人对蟑螂和蝗虫的厌恶里诞生，数量多，生命力也强，黑沐死就出自这里。', k: { body: .15, cap: .08 } },
      { id: 'dead', n: '死者的怨念', s: '死者怨念', w: 14, t: 6, d: '术师如果不是被咒力杀死的，就可能变成咒灵回来，禅院直哉便是例子。', k: { ctl: .12, fight: .2 } },
      { id: 'plague', n: '疫病', w: 10, t: 7, d: '人类对天花的恐惧化成了疱疮神，疫病闹得越凶，这类咒灵越强。', k: { out: .15, cap: .15 } },
      { id: 'sea', n: '大海', w: 6, t: 8, d: '诞生自人类对大海的恐惧，和陀艮同源。', k: { all: .2 } },
      { id: 'forest', n: '森林', w: 6, t: 8, d: '诞生自人类对森林的恐惧，和花御同源。', k: { all: .18, body: .15 } },
      { id: 'earth', n: '大地', w: 6, t: 8, d: '诞生自人类对大地的恐惧，和漏瑚同源。', k: { all: .22, out: .12 } },
      { id: 'man', n: '人类', w: 3, t: 10, d: '诞生自人类对人类自身的憎恨与恐惧，和真人同源，成长速度快得离谱。', k: { all: .18, gift: .45 } },
    ],
  },
  human: {
    title: '抽取处境', ask: '普通人离诅咒有远有近，有的人这辈子都不会知道，有的人已经被卷进来了。',
    list: [
      { id: 'none', n: '毫不知情', w: 45, t: 2, d: '对诅咒的事一无所知，哪天碰上咒灵，多半也不知道自己是怎么死的。' },
      { id: 'window', n: '窗', w: 22, t: 4, d: '看得见咒灵却当不了术师，替高专盯着各地的异常。', k: { out: .25, ctl: .3, cap: .2, eff: .2 } },
      { id: 'cult', n: '盘星教信徒', s: '盘星教徒', w: 10, t: 3, d: '供奉天元的非术师教团，后来先后落进夏油杰和羂索手里。', k: { gift: -.05 } },
      { id: 'broker', n: '地下中介', w: 9, t: 5, d: '和孔时雨一样替诅咒师牵线接活，门路和情报就是你的本钱。', k: { fight: .15, gift: .1 } },
      { id: 'awake', n: '觉醒术师', w: 9, t: 8, d: '大脑被无为转变改造成了术师的构造，沉睡的术式一夜之间醒了过来。', k: { out: .85, ctl: .8, cap: .75, eff: .45, gift: .45, fight: .1 } },
      { id: 'vessel', n: '受肉体', w: 5, t: 10, d: '吞下过羂索准备的咒物，几百年前的术师正在你体内醒来。', k: { out: 1.15, ctl: 1.2, cap: 1, eff: .8, body: .45, fight: .5, gift: .1 } },
    ],
  },
  corpse: {
    title: '抽取构造', ask: '咒骸的本事取决于核，也取决于做它的人花了多少心思。',
    list: [
      { id: 'plain', n: '普通咒骸', w: 45, t: 3, d: '没有自我意识，要靠主人供给咒力，主人一断供你就会停下。', k: { cap: -.35, ctl: -.15, gift: -.4 } },
      { id: 'puppet', n: '操纵型傀儡', s: '操纵傀儡', w: 24, t: 5, d: '由藏在远处的术师操控，究极机械丸就属于这一类。', k: { out: .2, body: .1, gift: -.1 } },
      { id: 'memory', n: '死者信息咒骸', s: '死者信息', w: 17, t: 6, d: '用死者留下的灵魂信息做成，会走路会说话，夜蛾正道替日下部的妹妹做过一具。', k: { gift: .05 } },
      { id: 'mutant', n: '突变咒骸', w: 14, t: 10, d: '三个核互相观测、彼此稳定，和熊猫一样有自我意识，能自己产生咒力。', k: { body: .2, out: .15, ctl: .15, cap: .25, fight: .2, gift: .3 } },
    ],
  },
};
const KIND_K = {
  sorcerer: {},
  curse: { body: .08, out: .08, cap: .14, fight: -.1, gift: -.05 },
  human: { body: -.22, fight: -.22, out: -.85, ctl: -.85, cap: -.7, eff: -.45, gift: -.1 },
  corpse: { body: .22, fight: .12, out: -.05, ctl: -.1, cap: -.1 },
};

const CLANS = [
  { id: 'none', n: '普通家庭', t: 3, d: '家里没人懂咒术，你是突然冒出来的那一个。', dElder: '没有世家背景，硬是一步步爬进了总监部。' },
  { id: 'minor', n: '无名世家', t: 5, d: '祖上出过术师，家里有些门路，底蕴比不上御三家。', k: { ctl: .04, gift: .04 } },
  { id: 'inumaki', n: '狗卷家', t: 7, d: '咒言师的末裔，家里一直想让这门术式断在自己手上。', k: { out: .1 } },
  { id: 'kamo', n: '加茂家', t: 8, d: '御三家里和高层走得最近的一家，看重礼法与血统，相传赤血操术。', k: { ctl: .15, cap: .1 } },
  { id: 'zenin', n: '禅院家', t: 8, d: '只认术式和实力的一家，没有术式的人在里面抬不起头，相传十种影法术与投射咒法。', k: { fight: .2, body: .1 } },
  { id: 'gojo', n: '五条家', t: 10, d: '菅原道真的后代，相传无下限咒术，隔上几百年才会出一双六眼。', k: { ctl: .15, eff: .15, gift: .1 } },
];
const CLAN_W = {
  elder: { none: 2, minor: 6, inumaki: 2, kamo: 31, zenin: 32, gojo: 27 },
  other: { none: 60, minor: 18, inumaki: 4, kamo: 6, zenin: 7, gojo: 5 },
};
const ART_TIERS = {
  none: { n: '无术式', t: 2, d: '没有生得术式，要靠咒力强化、体术和咒具来打，日下部笃也就是这样当上一级的。' },
  common: { n: '寻常术式', t: 5, d: '用途比较单一，强不强要看怎么用，冥冥就把黑鸟操术用到了一级。' },
  strong: { n: '强力术式', t: 7, d: '拿出来就能左右一场战斗的术式。' },
  clan: { n: '相传术式', t: 8, d: '世家代代继承的术式，用法早被祖辈摸透，还留下了说明书。' },
  origin: { n: '本源术式', t: 8, d: '和你诞生的根源绑在一起的术式。' },
  special: { n: '特级术式', t: 10, d: '足以改写整个战局的术式，原著里每一个都只有一两位持有者。' },
};
const ART_W = {
  base: { none: 21, common: 43, strong: 27, clan: 3, special: 6 },
  gojo: { none: 13, common: 24, strong: 18, clan: 40, special: 5 },
  zenin: { none: 18, common: 26, strong: 15, clan: 36, special: 5 },
  kamo: { none: 11, common: 22, strong: 18, clan: 44, special: 5 },
  inumaki: { none: 9, common: 16, strong: 11, clan: 60, special: 4 },
  minor: { none: 14, common: 45, strong: 31, clan: 3, special: 7 },
  support: { none: 48, common: 36, strong: 12, clan: 1.5, special: 2.5 },
  human: { none: 93, common: 4.5, strong: 1.7, clan: .2, special: .6 },
  window: { none: 82, common: 12, strong: 4.5, clan: .3, special: 1.2 },
  awake: { common: 46, strong: 37, clan: 2, special: 15 },
  vessel: { none: 3, common: 32, strong: 45, clan: 4, special: 16 },
  curse: { none: 30, origin: 46, common: 14, strong: 7, special: 3 },
  school: { none: 62, common: 26, strong: 10, special: 2 },
  dead: { none: 13, common: 44, strong: 29, clan: 6, special: 8 },
  bigcurse: { none: 8, origin: 80, common: 5, strong: 5, special: 2 },
  plain: { none: 86, common: 10, strong: 3.2, special: .8 },
  puppet: { none: 40, common: 36, strong: 21, special: 3 },
  memory: { none: 62, common: 25, strong: 10, special: 3 },
  mutant: { none: 52, common: 25, strong: 16, special: 7 },
};
const ARTS = {
  common: [
    { id: 'tsukumo', n: '付丧操术', by: '西宫桃', w: 8, t: 5, d: '能操控器物，骑扫帚飞行、挥扫帚扬起风刃靠的都是它。' },
    { id: 'orizuki', n: '澱月', by: '吉野顺平', w: 8, t: 5, d: '召出水母式神，触手带毒，伞盖能吸掉大部分打击。' },
    { id: 'crow', n: '黑鸟操术', by: '冥冥', w: 8, t: 6, d: '操控乌鸦并共享视野，用束缚逼乌鸦赴死时，一撞能击杀特级的疱疮神。', ext: '神风' },
    { id: 'beast', n: '来访瑞兽', by: '猪野琢真', w: 7, t: 6, d: '遮住脸充当灵媒，能借来獬豸、灵龟、麒麟和龙四种瑞兽的力量。' },
    { id: 'reverse', n: '颠倒', by: '粟坂二良', w: 7, t: 5, d: '在限度之内，越重的攻击打在你身上越轻，轻的攻击反而会变重。' },
    { id: 'freeze', n: '伤势定格', by: '新田新', w: 6, t: 4, d: '经你处理的伤口从那一刻起不再恶化，能替重伤员抢回时间。' },
    { id: 'miracle', n: '积存奇迹', by: '重面春太', w: 6, t: 5, d: '把日常遇到的小奇迹存进身体，快死的时候再放出来保命。' },
    { id: 'melody', n: '旋律咒法', by: '乐岩寺嘉伸', w: 7, t: 5, d: '以自己为音箱，把弹出来的旋律增幅成咒力轰出去。' },
    { id: 'glare', n: '巨眼定身', by: '禅院兰太', w: 6, t: 5, clan: 'zenin', d: '唤出巨大的眼睛盯住对手，被盯住的人动弹不得，自己的眼睛也要承受反噬。' },
    { id: 'hands', n: '地召巨手', by: '禅院长寿郎', w: 6, t: 5, clan: 'zenin', d: '手掌按在地上，让地面隆起巨手，把对手合在中间压碎。' },
    { id: 'fists', n: '巨拳', by: '禅院甚一', w: 6, t: 6, clan: 'zenin', d: '让成片的巨大拳头从天而降，一轮就能砸平半个院子。' },
    { id: 'flame', n: '焦眉之赳', by: '禅院扇', w: 6, t: 6, clan: 'zenin', d: '让刀刃燃起烈焰，刀断了也能用火焰续上刀身。' },
    { id: 'bomb', n: '肉体炸弹', by: '黄栌折', w: 6, t: 5, d: '从身上拆下来的牙齿和血肉都能当炸弹扔出去。' },
    { id: 'hair', n: '发翼', by: '羽场、羽生', w: 6, t: 5, d: '把头发变成螺旋桨或喷气机翼，载着自己在高楼之间俯冲。' },
    { id: 'doll', n: '勒颈人偶', by: '枷场美美子', w: 6, t: 4, d: '给手里的人偶套上绳索一拉，对面的人就会被吊起来。' },
    { id: 'gpen', n: 'G战杖', by: '夏尔·贝尔纳', w: 6, t: 6, d: '眼前的画面会变成漫画分镜，让你提前看到一秒之后的内容。' },
  ],
  strong: [
    { id: 'straw', n: '刍灵咒法', by: '钉崎野蔷薇', w: 7, t: 7, d: '把咒力灌进钉子和稻草人，拿到对方身体的一部分就能隔空钉进灵魂。' },
    { id: 'ratio', n: '十划咒法', by: '七海建人', w: 7, t: 7, d: '把对手的长度划成十等分，打中七比三的位置就会强行变成弱点。', ext: '瓦落瓦落' },
    { id: 'boogie', n: '不义游戏', by: '东堂葵', w: 6, t: 8, d: '拍一下手，就能让范围内两个带咒力的东西对调位置。' },
    { id: 'puppetry', n: '傀儡操术', by: '与幸吉', w: 7, t: 7, d: '远程操控傀儡作战，造得出究极机械丸那种机体就能正面打特级。' },
    { id: 'ice', n: '冰凝咒法', by: '里梅', w: 6, t: 8, d: '把咒力化成寒气，一口气就能冻住在场的所有人。' },
    { id: 'rot', n: '蚀烂腐术', by: '坏相、血涂', w: 6, t: 7, d: '沾上你的血的人会从接触的地方开始腐烂，撑不了多久就会没命。', max: '翅王' },
    { id: 'build', n: '构筑术式', by: '禅院真依、万', w: 6, t: 7, d: '用咒力凭空造出实物，术式停了也不会消失，代价是咒力消耗大得吓人。', dom: '三重疾苦' },
    { id: 'solo', n: '单独禁区', by: '庵歌姬', w: 6, t: 7, d: '跳完仪式能暂时抬高范围内术师的咒力总量和输出，自己也算在内。' },
    { id: 'hakuna', n: '祈祷之歌', by: '米格尔', w: 6, t: 8, d: '用全身踏出的节拍搅乱对手的术式效果，同时强化自己的肉体。' },
    { id: 'receipt', n: '再契象', by: '雷吉·史达', w: 6, t: 7, d: '消耗收据就能把买过的东西重新变出来，菜刀、卡车、一次旅馆住宿都行。' },
    { id: 'star5', n: '星间飞行', by: '星绮罗罗', w: 6, t: 7, d: '给人和物标上南十字座的星星，不按星星的顺序就没法互相靠近。' },
    { id: 'seance', n: '降灵术', by: '尾神婆', w: 6, t: 7, d: '把死者的信息降到自己或别人身上，伏黑甚尔就是这么被她叫回来的。' },
    { id: 'sky', n: '操控天空', by: '乌鹭亨子', w: 5, t: 8, d: '把天空当成布面来抓，能扭开飞来的攻击，也能把空间像薄冰一样敲碎。' },
    { id: 'blast', n: '咒力放出', by: '石流龙', w: 6, t: 7, d: '把咒力直接轰出去，没有花样，威力全看你的咒力强度。' },
    { id: 'track', n: '轨迹领域', by: '德鲁夫·拉克达瓦拉', w: 5, t: 8, d: '式神飞过的轨迹都会变成你的领域，绕着敌人转一圈就能绞杀。' },
    { id: 'warp', n: '瞬间移动', by: '忧忧', w: 5, t: 8, d: '能带着碰到的人瞬间换个地方，新宿决战里的伤员就是这样送下去的。' },
  ],
  clan: [
    { id: 'infinity', n: '无下限咒术', by: '五条悟', w: 9, t: 12, clan: 'gojo', d: '把收敛的无限变成现实，靠近你的东西会越来越慢，永远碰不到你。', dom: '无量空处', rev: '赫', p: 1.2 },
    { id: 'shadow', n: '十种影法术', by: '伏黑惠', w: 11, t: 12, clan: 'zenin', d: '用影子召出十种式神，每一种都得先打赢才肯听话，最后一种是魔虚罗。', dom: '嵌合暗翳庭', ext: '不知井底', p: 1.35 },
    { id: 'frame', n: '投射咒法', by: '禅院直毘人', w: 24, t: 8, clan: 'zenin', d: '把一秒拆成二十四帧，预先画好动作再照着演，画错了自己会僵住一秒。', dom: '时胞月宫殿', p: 1.05 },
    { id: 'blood', n: '赤血操术', by: '加茂宪纪、胀相', w: 24, t: 8, clan: 'kamo', d: '血液离开身体也听你指挥，能压缩成超过音速的穿血，最怕失血过多。', p: 1 },
    { id: 'speech', n: '咒言', by: '狗卷棘', w: 32, t: 7, clan: 'inumaki', d: '说出口的话会强制实现，对手越强，喉咙受到的反噬越重。', p: .85 },
  ],
  special: [
    { id: 'shrine', n: '御厨子', by: '两面宿傩', w: 5, t: 12, d: '解负责乱斩，捌会照着对手的硬度和咒力调整刀口，斩够了还能开灶放火。', dom: '伏魔御厨子', ext: '斩断世界的斩击', p: 1.9 },
    { id: 'spirit', n: '咒灵操术', by: '夏油杰', w: 9, t: 10, d: '把降服的咒灵揉成球吞下去就归你使唤，数量没有上限。', max: '漩涡', p: 1.5 },
    { id: 'copy', n: '模仿', by: '乙骨忧太', w: 7, t: 12, d: '把别人的术式复制下来存好，开了领域之后每挥一刀都能换一种。', dom: '真赝相爱', p: 1.5 },
    { id: 'mass', n: '星之怒', by: '九十九由基', w: 8, t: 10, d: '给自己附加虚拟质量，拳头重得离谱却不影响速度，推到极限会变成黑洞。', p: 1.5 },
    { id: 'soul', n: '无为转变', by: '真人', w: 8, t: 10, d: '碰到谁就能捏谁的灵魂，灵魂变成什么形状，肉体就变成什么形状。', dom: '自闭圆顿裹', p: 1.5 },
    { id: 'gravity', n: '反重力机构', by: '虎杖香织、羂索', w: 8, t: 8, d: '能抵消周围几米内的重力，反转过来就是把人压进地里的重压。', rev: '重力', p: 1.2 },
    { id: 'gamble', n: '坐杀博徒', by: '秤金次', w: 8, t: 10, d: '领域是一台弹珠机，抽中大奖后的4分11秒里咒力无限，受了伤会自动修复。', dom: '坐杀博徒', built: 1, p: 1.5 },
    { id: 'court', n: '诛伏赐死', by: '日车宽见', w: 8, t: 10, d: '领域是一座法庭，判对方有罪就能没收术式，判了死刑还会发给你处刑人之剑。', dom: '诛伏赐死', built: 1, p: 1.5 },
    { id: 'amber', n: '幻兽琥珀', by: '鹿紫云一', w: 8, t: 10, d: '把身体改造成能释放各种电磁现象的形态，一生只能用一次，用完身体就会崩毁。', p: 1.4 },
    { id: 'comic', n: '超人', by: '高羽史彦', w: 6, t: 12, d: '你打心底觉得好笑的事都会变成现实，连羂索都拿它没办法。', p: 1.8 },
    { id: 'ladder', n: '邪去侮之梯', by: '天使', w: 8, t: 10, d: '能抹消任何术式的光，照在受肉的古代术师身上尤其致命。', p: 1.4 },
    { id: 'undying', n: '不死', by: '天元', w: 7, t: 8, d: '不会死，但是照样会老，老过了头就会进化成不再是人的东西。', p: .7 },
    { id: 'brain', n: '换脑', by: '羂索', w: 7, t: 10, d: '把大脑移进尸体就能占有那具身体，生前的记忆和术式一并到手。', dom: '胎藏遍野', p: 1.3 },
  ],
  origin: {
    earth: { id: 'volcano', n: '火山', by: '漏瑚', w: 1, t: 10, d: '能在地面和墙上开出火山口喷火，还能召来陨石砸平一片街区。', dom: '盖棺铁围山', max: '陨', p: 1.5 },
    forest: { id: 'flora', n: '草木', by: '花御', w: 1, t: 8, d: '指挥树根和木球进攻，种进敌人身体的花苞会吸着咒力长大。', dom: '朵颐光海', p: 1.2 },
    sea: { id: 'tide', n: '海潮', by: '陀艮', w: 1, t: 8, d: '放出巨量海水和鱼形式神，数量多到能把人活活啃光。', dom: '荡蕴平线', p: 1.2 },
    plague: { id: 'pox', n: '疱疮', by: '疱疮神', w: 1, t: 8, d: '先把人关进棺材再压上墓碑，数完三下还没逃出来就会染上天花。', p: 1 },
    insect: { id: 'roach', n: '蠊群与烂生刀', s: '蠊群', by: '黑沐死', w: 1, t: 8, d: '放出成群的蟑螂啃食一切，被烂生刀砍中的伤口里还会孵出新的虫子。', p: 1 },
    legend: { id: 'ask', n: '强制提问', by: '裂口女', w: 1, t: 6, d: '对方回答你的问题之前谁也不能动手，答完之后剪刀会直接剪在身上。', p: .7 },
  },
};
ARTS.origin.man = { ...ARTS.special.find(a => a.id === 'soul') };
const TRAIT_RATE = { base: 8, elder: 9, gojo: 13, zenin: 13, human: 6, awake: 9, vessel: 9, curse: 12, corpse: 9 };
const TRAITS = {
  person: [
    { id: 'heaven', n: '天与咒缚', w: 34, t: 8, d: '出生时就被强加的束缚，拿走一样东西再补给你另一样，接着抽补的是肉体还是咒力。' },
    { id: 'eyes', n: '六眼', w: 6, t: 12, d: '能看清每一丝咒力的流动，操控精细到原子级，施术损耗无限接近于零。' },
    { id: 'vessel', n: '诅咒容器', w: 13, t: 10, d: '吞下特级咒物还压得住里面的诅咒，和虎杖悠仁一样，上千年才出一个。', k: { body: .35 }, min: { body: 5 } },
    { id: 'hybrid', n: '咒灵混血', w: 9, t: 8, d: '半人半咒灵，和胀相他们一样，体内的咒力可以直接转化成血液。', k: { cap: .28, body: .15 } },
    { id: 'plasma', n: '星浆体', w: 8, t: 8, d: '能和天元同化的人，盯上你的势力会比你认识的人还多。' },
    { id: 'haunt', n: '怨灵附身', w: 7, t: 10, d: '被特级过咒怨灵缠上，咒力多到自己管不住，和刚进高专的乙骨忧太一样。', k: { cap: .35, ctl: -.2 }, min: { cap: 7 } },
    { id: 'thunder', n: '雷电咒力', w: 8, t: 8, d: '咒力自带电的性质，对手格挡也会被电麻，和鹿紫云一是同一类。', k: { out: .28 } },
    { id: 'rough', n: '砂砾咒力', w: 8, t: 6, d: '咒力像锉刀一样粗糙，挨一下会格外疼，和秤金次是同一类。', k: { out: .15, fight: .1 } },
    { id: 'twin', n: '一卵性双生', s: '双生', w: 8, t: 3, d: '咒术上双胞胎算同一个人，另一个还活着，两边的才能就会互相拖累，真希和真依便是如此。', k: { out: -.3, ctl: -.15, cap: -.35, gift: -.1 } },
    { id: 'soulsense', n: '灵魂感知', w: 7, t: 8, d: '天生能摸到灵魂的轮廓，打在别人身上的伤会直接落到灵魂上。', k: { ctl: .15 } },
  ],
  curse: [
    { id: 'finger', n: '宿傩手指', w: 34, t: 10, d: '体内有一根两面宿傩的手指，咒力直接被顶到特级的门槛。', k: { out: .35, cap: .35 }, min: { out: 6, cap: 7 } },
    { id: 'former', n: '术师的记忆', s: '术师记忆', w: 20, t: 7, d: '还记得生前当术师时的打法，出手有章法，不靠蛮力硬冲。', k: { ctl: .25, fight: .3 } },
    { id: 'fairy', n: '精灵之躯', w: 19, t: 8, d: '存在更接近精灵，受了伤长得很快，普通术师很难把你彻底祓除。', k: { body: .4, eff: .15 } },
    { id: 'soulbody', n: '灵魂之躯', w: 12, t: 10, d: '只要守住灵魂的形状，肉体被打成什么样都能复原。', k: { body: .45 }, min: { body: 7 } },
    { id: 'bound', n: '过咒怨灵', w: 15, t: 10, d: '被强烈的执念束缚在某个人身边，咒力总量深不见底，和祈本里香一样。', k: { cap: .5 }, min: { cap: 10 } },
  ],
  corpse: [
    { id: 'core', n: '咒物为核', w: 38, t: 8, d: '核里封着特级咒物，咒力可以自给自足，风险是哪天会被它反客为主。', k: { out: .3, cap: .45 }, min: { cap: 5 } },
    { id: 'spare', n: '备用机体', w: 32, t: 6, d: '备用的身体存了好几具，坏一具换一具，核不碎就不会死。', k: { body: .3 } },
    { id: 'fullsoul', n: '完整灵魂', w: 30, t: 8, d: '做核用的灵魂信息保存得很完整，能像人一样学习和成长。', k: { gift: .5, ctl: .15 } },
  ],
};
const HEAVEN = [
  { id: 'zero', n: '肉体·零咒力', s: '肉体零咒力', w: 26, t: 12, d: '咒力彻底归零，换来顶点的肉体和五感，和伏黑甚尔一样，原本的术式就此作废。' },
  { id: 'half', n: '肉体·残留咒力', s: '肉体强化', w: 44, t: 8, d: '咒力只剩普通人的量，术式作废，身体素质远超常人，和觉醒前的禅院真希一样。' },
  { id: 'force', n: '咒力', w: 30, t: 8, d: '身体残破到离不开病床，换来远超自身实力的咒力输出和术式范围，和与幸吉一样。' },
];

const SKILL_N = [
  { n: '零个', t: 2, d: '一个都没学会，只会最基本的咒力强化。' },
  { n: '一个', t: 4, d: '有一手能拿得出来的本事。' },
  { n: '两个', t: 5, d: '接下来连抽两次技巧。' },
  { n: '三个', t: 6, d: '接下来连抽三次技巧。' },
  { n: '四个', t: 7, d: '接下来连抽四次技巧，已经比多数一级术师还全面。' },
  { n: '五个', t: 8, d: '接下来连抽五次技巧。' },
  { n: '六个', t: 10, d: '接下来连抽六次技巧，这种人整个咒术界也没几个。' },
];
const SKILL_N_W = {
  sorcerer: [7, 22, 30, 23, 11, 5, 2],
  human: [72, 20, 6.5, 1.5, 0, 0, 0],
  curse: [26, 34, 25, 11, 4, 0, 0],
  corpse: [34, 36, 21, 7, 2, 0, 0],
};
const SKILLS = [
  { id: 'veil', n: '帐', w: 11, t: 4, p: .05, d: '布下漆黑的结界，把战场和普通人隔开，还能规定谁能进谁不能出。' },
  { id: 'shiki', n: '式神术', w: 8, t: 5, p: .1, d: '用符咒驱使式神，探路、牵制、搬东西都很方便。' },
  { id: 'vow', n: '束缚', w: 8, t: 5, p: .12, d: '懂得和自己或别人立下束缚，放弃一样东西换取更强的另一样。' },
  { id: 'trace', n: '残秽追踪', w: 7, t: 4, p: .03, d: '能从残秽里看出是谁动的手，又往哪里去了。' },
  { id: 'hide', n: '咒力隐匿', w: 7, t: 5, p: .08, d: '能把咒力收得一点不漏，偷袭和逃跑都用得上。' },
  { id: 'diverge', n: '径庭拳', w: 4, t: 5, p: .1, d: '拳头先到咒力后到，一拳打出两次伤害，是虎杖悠仁的招牌。' },
  { id: 'flash', n: '黑闪', w: 5, t: 8, p: .25, d: '打出过黑闪，咒力与打击的误差不到百万分之一秒，威力是平时的2.5次方。' },
  { id: 'chant', n: '掌印与咒词', s: '掌印咒词', w: 6, t: 6, p: .12, d: '掌印和咒词都记得完整，不省略的时候术式能突破平时的上限。' },
  { id: 'weapon', n: '咒具使', w: 9, t: 5, p: .15, d: '各种兵器都用得顺手，好的咒具到你手里才不浪费。' },
  { id: 'kage', n: '新阴流', w: 6, t: 6, p: .3, d: '学过新阴流的剑术和拔刀，能守着简易领域等人撞上来。' },
  { id: 'simple', n: '简易领域', w: 11, t: 6, p: .18, d: '撑开一小块自己的领域，中和掉对方领域的必中效果。' },
  { id: 'petal', n: '落花之情', w: 2, t: 7, p: .18, d: '御三家传下来的领域对策，咒力裹住全身，碰到必中攻击就自动弹开。' },
  { id: 'basket', n: '弥虚葛笼', w: 3, t: 7, p: .18, d: '简易领域的原型，保持掌印就能挡住领域必中，古代术师大多会用。' },
  { id: 'amplify', n: '领域展延', w: 4, t: 8, p: .22, d: '把领域像水一样裹在身上，碰到的术式会被中和，期间用不了自己的术式。' },
  { id: 'rct', n: '反转术式', w: 6.5, t: 8, p: .5, d: '让负的咒力相乘得到正能量，断掉的手脚也能长回来。' },
  { id: 'rctout', n: '反转外放', w: 16, t: 10, p: .15, d: '能把正能量送进别人体内，既救得了队友，也能直接烧掉咒灵。' },
  { id: 'rev', n: '术式反转', w: 18, t: 10, p: .3, d: '把正能量灌进生得术式，得到和原本相反的效果。' },
  { id: 'domain', n: '领域展开', w: 5.5, t: 10, p: .6, d: '在结界里具现出自己的生得领域，附在里面的术式必定命中。' },
  { id: 'open', n: '开放领域', w: 4, t: 12, p: .5, d: '不用结界封闭空间就能展开领域，是两面宿傩和羂索才做得到的神技。' },
  { id: 'max', n: '极之番', w: 4.5, t: 8, p: .3, d: '除领域展开之外，把术式推到尽头才能用出来的一招。' },
  { id: 'ext', n: '扩张术式', w: 7, t: 7, p: .2, d: '吃透自己的术式之后开发出来的新用法。' },
  { id: 'smith', n: '制作咒具', w: 7, t: 7, p: .12, d: '能把咒力和术式封进器物里做成咒具，组屋鞣造靠的就是这门手艺。' },
  { id: 'golem', n: '制作咒骸', w: 3, t: 7, p: .12, d: '懂得给人偶装上核，夜蛾正道是这门手艺的第一人。' },
  { id: 'science', n: '咒术科学', w: 5.5, t: 8, p: .12, d: '羂索那一套本事，拿人体、灵魂和诅咒做实验，咒胎九相图和死灭回游都是这么弄出来的。' },
  { id: 'soul', n: '感知灵魂', w: 1.2, t: 10, p: .25, d: '能摸清灵魂的轮廓，对付真人那种只怕灵魂受伤的对手也打得动。' },
  { id: 'repair', n: '术式修复', w: 16, t: 12, p: .3, d: '开完领域术式会熔断，你能用反转术式修好大脑，接着再开一次。' },
  { id: 'object', n: '咒物化', w: .9, t: 10, p: .05, d: '死前能把自己做成咒物，几百年后有人吞下去，你就能受肉重来。' },
];
const NO_CE = {
  hide: { n: '气息隐匿', d: '身上没有咒力，也就不会留下残秽，摸到背后才会被人发现。' },
  trace: { d: '靠顶点的五感就能分辨残秽，追人从来不会跟丢。' },
  smith: { d: '摸得透咒具的脾气，能把手里的兵器改到最趁手，要灌咒力的工序得找人帮忙。' },
};

const ERAS = [
  { id: 'nara', n: '奈良时代', date: '公元八世纪', y: 750, w: 4, t: 8, d: '天元还是人的样子，正向术师们讲授佛法，盘星教就从这里发源。' },
  { id: 'heian', n: '平安时代', date: '一千年前', y: 1000, w: 11, t: 10, d: '咒术的全盛期，术师们倾尽全力围剿两面宿傩，没有一次成功。' },
  { id: 'keicho', n: '御前比武', date: '江户庆长年间', y: 1605, w: 6, t: 8, d: '五条家主和禅院家主在御前比武里同归于尽，一个带着六眼，一个叫出了魔虚罗。' },
  { id: 'kashimo', n: '鹿紫云的时代', s: '鹿紫云时代', date: '四百年前的江户', y: 1620, w: 11, t: 10, d: '鹿紫云一打遍天下没有对手，石流龙在仙台当大炮，羂索到处替他们找人打架。' },
  { id: 'meiji', n: '明治初期', date: '一百五十年前', y: 1870, w: 6, t: 7, d: '羂索占着加茂宪伦的身体，正在寺院里制作咒胎九相图。' },
  { id: 'birth', n: '五条悟诞生', date: '1989年12月7日', y: 1989.94, w: 6, t: 7, d: '五条悟在这一天出生，世界的平衡开始倾斜，咒灵从此一年比一年强。' },
  { id: 'plasma', n: '星浆体任务', date: '2006年', y: 2006.4, w: 10, t: 6, d: '五条悟和夏油杰还在读高专二年级，刚接到护送天内理子的任务。' },
  { id: 'geto', n: '夏油叛逃', date: '2007年9月', y: 2007.7, w: 8, t: 6, d: '夏油杰杀光了一个村子的一百一十二人，从此成为诅咒师。' },
  { id: 'yuta', n: '乙骨转学', date: '2017年春', y: 2017.3, w: 8, t: 5, d: '乙骨忧太带着里香转进高专，离百鬼夜行还有大半年。' },
  { id: 'parade', n: '百鬼夜行', date: '2017年12月24日', y: 2017.98, w: 10, t: 7, d: '夏油杰在新宿和京都各放出一千只咒灵，真正的目标是乙骨身边的里香。' },
  { id: 'finger', n: '吞下手指', date: '2018年6月', y: 2018.45, w: 14, t: 5, d: '虎杖悠仁还没吞下那根手指，故事正要开始。' },
  { id: 'event', n: '姐妹校交流会', s: '交流会', date: '2018年9月', y: 2018.7, w: 9, t: 5, d: '东京校和京都校的比赛进行到一半，花御会带着诅咒师闯进来。' },
  { id: 'shibuya', n: '涩谷事变', date: '2018年10月31日', y: 2018.83, w: 10, t: 8, d: '万圣夜的涩谷被帐罩住，再过几个小时五条悟就会被封进狱门疆。' },
  { id: 'culling', n: '死灭回游', date: '2018年11月', y: 2018.87, w: 9, t: 8, d: '十个结界里全是醒过来的术师，不参加的人会被剥夺术式。' },
  { id: 'shinjuku', n: '新宿决战', date: '2018年12月24日', y: 2018.98, w: 7, t: 10, d: '五条悟和两面宿傩在新宿开战，其他人都在等着轮到自己上场。' },
  { id: 'modulo', n: '星人来访', date: '2086年', y: 2086, w: 5, t: 8, d: '西姆利亚星人的难民船停在地球上空，乙骨忧太的孙辈已经当上了术师。' },
];
const GRADE_D = [
  ['', ''],
  ['还够不上评级，先想办法活下来再说。', '只比蝇头强一点，路过的四级术师就能祓除你。'],
  ['刚入门的水准，能对付蝇头和低级咒灵。', '四级咒灵，拿根木球棒就能轻松解决。'],
  ['和入学时的钉崎野蔷薇、三轮霞同级。', '三级咒灵，手里有把手枪就能对付。'],
  ['和熊猫、西宫桃同级。', '在三级和二级之间，学生单独碰到你要吃苦头。'],
  ['可以单独出任务了，和伏黑惠同级。', '二级咒灵，用霰弹枪来打也只是勉强够。'],
  ['和狗卷棘、加茂宪纪同级，离一级只差一次推荐。', '再往上一步就是一级，学生碰到你最好先跑。'],
  ['撑起整个咒术界的中坚，和七海建人、冥冥同级。', '一级咒灵，开着坦克来打心里都没底。'],
  ['东堂葵那种程度，能和特级咒灵正面周旋。', '一级咒灵里的顶点，再吞一根手指就能踏进特级。'],
  ['总监部单独给你开了一份特级档案，出任务再也不用搭档陪着。', '特级咒灵，和花御、陀艮一个层次。'],
  ['凭一个人就能颠覆国家，和夏油杰同级。', '特级咒灵，和漏瑚一个层次，要用集束炸弹地毯式轰炸才能打平。'],
  ['和乙骨忧太、九十九由基站在一排，整个咒术界一只手就数得过来。', '真人最后那副样子也压不住你，整个高专要一起出动才敢和你碰面。'],
  ['五条悟和两面宿傩所在的高度，已经没有人能给你评级了。', '诅咒之王两面宿傩所在的高度，整个咒术界都要为你开会。'],
];

const GRADE_ZERO = '身上没有一点咒力，照样能和特级术师平起平坐，和伏黑甚尔一个水准。';
const floorOf = c => Math.min(...['body', 'out', 'ctl', 'cap', 'eff', 'fight'].map(k => c.stats[k] ?? 0));
const COMBOS = [
  { if: c => floorOf(c) >= 12, n: '六边形超特', p: 2.6, d: '六项全部顶到了头，一处短板都没有。能和你坐到同一张桌子上的，只剩五条悟和全盛的两面宿傩。' },
  { if: c => floorOf(c) === 11, n: '没有短板', p: 1.5, d: '六项最低的也是强特，对手连该往哪里打都找不出来。' },
  { if: c => floorOf(c) === 10, n: '没有短板', p: .7, d: '六项最低的也是标特，别人想钻的空子你一个都没留。' },
  { if: c => c.art?.id === 'infinity' && c.trait?.id === 'eyes', n: '无下限与六眼', p: 1.3, d: '几百年才会有一个人同时拿到这两样，五条悟就是靠它们站到了最强的位置。' },
  { if: c => c.art?.id === 'infinity' && c.trait?.id !== 'eyes', n: '缺少六眼的无下限', p: -.4, d: '无下限要靠原子级的咒力操控来维持，没有六眼会用得非常吃力，没法像五条悟那样一直开着。' },
  { if: c => c.trait?.id === 'eyes' && c.art && c.art.id !== 'infinity', n: '六眼配别的术式', p: .5, d: '六眼把损耗压到几乎为零，不管手里是什么术式都能连着用一整天。' },
  { if: c => c.trait?.id === 'eyes' && c.era && (c.era.id === 'keicho' || c.era.y > 1989 && c.era.y < 2019), n: '同时代的两双六眼', d: '六眼在同一个时代只会有一位持有者，这个年代已经有人占着它了，因果从你出现开始就乱了。' },
  { if: c => c.heaven?.id === 'zero', n: '不存在的人', p: 3.9, d: '没有咒力的人不会被结界识别，帐拦不住你，领域的必中也锁不到你。' },
  { if: c => c.heaven?.id === 'half', n: '残留的咒力', d: '身上还剩一点咒力拖着后腿，哪天彻底归零，就会变成伏黑甚尔那样。' },
  { if: c => c.heaven?.id === 'force' && c.art?.id === 'puppetry', n: '机械丸的配置', p: .6, d: '和与幸吉一模一样的组合，人躺在病床上，傀儡可以在日本任何地方作战。' },
  { if: c => c.art?.id === 'blood' && c.trait?.id === 'hybrid', n: '不会失血的赤血操术', p: .4, d: '咒力可以直接变成血液，赤血操术最怕的失血对你不成问题。' },
  { if: c => c.art?.id === 'copy' && c.trait?.id === 'haunt', n: '里香的外部储存', p: .2, d: '缠着你的怨灵能替你存放复制来的术式和咒力，等于乙骨忧太的完整配置。' },
  { if: c => c.art?.id === 'blast' && c.stats.out >= 10, n: '全屏炮击', p: .5, d: '咒力强度高到这个份上，随手一发就是石流龙那种推平街区的炮击。' },
  { if: c => c.art?.id === 'amber' && c.kind?.id === 'curse', n: '开不完的幻兽琥珀', p: 1.3, d: '鹿紫云一辈子只能开一次，因为开完肉体就会垮。你的身体本来就是咒力捏出来的，垮了再长回来就行，想开几次就开几次。' },
  { if: c => c.art?.id === 'shadow', n: '魔虚罗', p: .15, d: '第十种式神在禅院家历代没人调伏过，走投无路的时候可以叫出来同归于尽。' },
  { if: c => c.art?.id === 'shadow' && c.era?.id === 'keicho', n: '御前比武的当事人', d: '禅院家主就是在这一年召出魔虚罗，和带着六眼的五条家主同归于尽，用的正是你的术式。' },
  { if: c => c.art?.id === 'build' && c.skills.some(s => s.id === 'smith'), n: '凭空锻造', p: .15, d: '材料可以自己造，咒具也可以自己打，要省着用的只有咒力。' },
  { if: c => c.art?.id === 'soul' && c.kind?.id !== 'curse', n: '人类手里的无为转变', p: .1, d: '你同样能重塑自己的灵魂和肉体，受伤对你来说只是换个形状。' },
  { if: c => c.trait?.id === 'plasma' && c.era?.id === 'plasma', n: '另一个星浆体', d: '天元的同化期限就在这一年，悬赏名单上除了天内理子还会有你。' },
  { if: c => c.trait?.id === 'vessel' && c.era?.id === 'finger', n: '空着的位置', d: '宿傩的手指还没被人吞下去，能压住他的人不止虎杖悠仁一个。' },
  { if: c => c.trait?.id === 'twin', n: '另一个自己', d: '你的双胞胎还活在这个世界上，只要对方不在了，被分走的那一半就会回来。' },
  { if: c => c.skills.some(s => s.id === 'open') && c.skills.some(s => s.id === 'domain'), n: '神技', p: .3, d: '开放领域不封闭空间，等于给对手留了退路，用这条束缚换来的必中范围能铺到两百米。' },
  { if: c => c.branch?.id === 'student' && c.power >= CUT[8], n: '特级学生', d: '还在上学就到了特级，和当年的五条悟、夏油杰一样。' },
  { if: c => c.branch?.id === 'curser' && c.clan && ['gojo', 'zenin', 'kamo'].includes(c.clan.id), n: '出走的御三家', d: '御三家出身却当了诅咒师，家里悬赏你的人和想请你回去的人一样多。' },
];
const sum = a => a.reduce((x, y) => x + y, 0);
const CE = ['out', 'ctl', 'cap', 'eff'];
const BIG3 = ['gojo', 'zenin', 'kamo'];
const isArt = c => !!c.art;

function newChar() {
  return { raw: {}, pend: {}, shift: null, kind: null, branch: null, clan: undefined, tier: undefined, art: undefined, lost: null, has: undefined, trait: undefined, heaven: undefined, stats: {}, want: undefined, skills: [], era: null, log: [] };
}
function lean(c, id) {
  const src = [[c.kind?.n, KIND_K[c.kind?.id]], [c.branch?.n, c.branch?.k], [c.clan?.n, c.clan?.k], [c.trait?.n, c.trait?.k]];
  let k = 0; const up = [], down = [];
  for (const [n, m] of src) {
    if (!m) continue;
    const v = (m[id] || 0) + (id === 'gift' ? 0 : m.all || 0);
    k += v;
    if (v >= .1) up.push(n); else if (v <= -.1) down.push(n);
  }
  if (id !== 'gift') {
    const v = Math.max(-.4, Math.min(.4, .045 * sum(STATS.filter(s => s.id !== 'gift' && c.stats[s.id] !== undefined && fixed(c, s.id) === undefined).map(s => (c.raw[s.id] ?? c.stats[s.id]) - 5))));
    k += v;
    if (v >= .1) up.push('前面的底子'); else if (v <= -.1) down.push('前面的底子');
  }
  return { k, up, down };
}
const PACT = {
  zero: { from: CE, keep: 0, rate: .5, to: { out: 'body', cap: 'body', ctl: 'fight', eff: 'fight' }, side: ['body', 'fight'] },
  half: { from: CE, keep: 2, rate: .5, to: { out: 'body', cap: 'body', ctl: 'fight', eff: 'fight' }, side: ['body', 'fight'] },
  force: { from: ['body', 'fight'], keep: 1, rate: 1, to: { body: 'out', fight: 'ctl' }, side: ['out', 'cap', 'ctl', 'eff'] },
};
const nameOf = id => STATS.find(s => s.id === id).n;
function pour(c, first, n) {
  const side = PACT[c.heaven.id].side, order = [first, ...side.slice(side.indexOf(first) + 1), ...side.slice(0, side.indexOf(first))], got = {};
  for (let k = 0; n > 0 && k < 40; k++) {
    const l = order.filter(id => (c.stats[id] ?? 5) + (c.stats[id] === undefined ? c.pend[id] || 0 : 0) < 12); if (!l.length) break;
    const id = side.length > 2 ? l[k % l.length] : l[0]; n--;
    if (c.stats[id] === undefined) c.pend[id] = (c.pend[id] || 0) + 1; else c.stats[id]++;
    got[id] = (got[id] || 0) + 1;
  }
  return got;
}
function drawStat(c, id, v) {
  c.stats[id] = v; c.raw[id] = v;
  const m = c.heaven && PACT[c.heaven.id]; if (!m || id === 'gift') return;
  const say = [], ups = {};
  if (m.from.includes(id)) {
    const left = Math.min(v, m.keep), lose = v - left, before = { ...c.stats };
    c.stats[id] = left; c.frac = (c.frac || 0) + lose * m.rate; const n = Math.floor(c.frac); c.frac -= n;
    ups[id] = left - v;
    const got = pour(c, m.to[id], n), now = [], later = [];
    for (const k in got) if (before[k] === undefined) later.push(nameOf(k)); else { now.push(`${nameOf(k)}从${TIER[before[k]]}升到${TIER[c.stats[k]]}`); ups[k] = got[k]; }
    say.push(!lose ? `天与咒缚没有从${nameOf(id)}里拿走什么。` : `天与咒缚把${nameOf(id)}收到只剩${TIER[left]}，` + (now.length ? now.join('，') : later.length ? `先记到${later.join('和')}头上` : n ? '另一头已经满了，多出来的散掉了' : '攒着等下一项一起转') + (now.length && later.length ? `，剩下的记到${later.join('和')}头上` : '') + '。');
  } else if (c.pend[id]) {
    const to = Math.min(12, v + c.pend[id]); ups[id] = to - v; c.stats[id] = to; delete c.pend[id];
    if (to > v) say.push(`加上天与咒缚转过来的部分，${nameOf(id)}从${TIER[v]}升到${TIER[to]}。`);
  }
  if (say.length) c.shift = { t: say.join(''), ups };
}
function fixed(c, id) {
  if (c.trait?.id === 'eyes' && id === 'eff') return 12;
}
function range(c, id) {
  let lo = c.trait?.min?.[id] || 1;
  if (c.trait?.id === 'eyes' && id === 'ctl') lo = 10;
  return [lo, 12];
}

function artKey(c) {
  const b = c.branch.id, k = c.kind.id;
  if (k === 'sorcerer') return c.clan.id !== 'none' ? (b === 'support' && c.clan.id === 'minor' ? 'support' : c.clan.id) : b === 'support' ? 'support' : 'base';
  if (k === 'human') return ART_W[b] ? b : 'human';
  if (k === 'curse') return b === 'school' || b === 'dead' ? b : ['legend', 'insect'].includes(b) ? 'curse' : 'bigcurse';
  return b;
}
function artList(c) {
  const clan = c.clan?.id;
  if (c.tier === 'origin') return [ARTS.origin[c.branch.id]];
  if (c.tier === 'clan') {
    const own = ARTS.clan.filter(a => a.clan === clan);
    return own.length ? own : ARTS.clan;
  }
  return ARTS[c.tier].map(a => {
    let w = a.w;
    if (a.clan) w *= a.clan === clan ? 3 : .5;
    if (c.kind.id === 'curse') w *= { ladder: 0, undying: .3, brain: .4, soul: 2 }[a.id] ?? 1;
    if (c.branch.id === 'awake') w *= { court: 2.5, comic: 2.5, gamble: 1.5, brain: 0, undying: 0, shrine: .5 }[a.id] ?? 1;
    if (c.branch.id === 'vessel') w *= { amber: 2.5, ladder: 2.5, court: 0, comic: 0, gamble: 0 }[a.id] ?? 1;
    return { ...a, w };
  }).filter(a => a.w > 0);
}
function traitRate(c) {
  return TRAIT_RATE[c.clan?.id] || TRAIT_RATE[c.branch.id] || TRAIT_RATE[c.kind.id] || TRAIT_RATE.base;
}
function traitList(c) {
  const k = c.kind.id, clan = c.clan?.id, b = c.branch.id;
  const m = {};
  if (clan === 'gojo') m.eyes = 9;
  if (clan === 'zenin') { m.heaven = 1.7; m.twin = 1.5; }
  if (k === 'human') { m.eyes = .5; m.vessel = 1.6; }
  if (k === 'curse') { m.former = b === 'dead' ? 4 : 0; if (b === 'forest') m.fairy = 4; if (b === 'man') m.soulbody = 8; m.bound = b === 'dead' ? 2 : .7; }
  return TRAITS[k === 'curse' ? 'curse' : k === 'corpse' ? 'corpse' : 'person'].map(t => ({ ...t, w: t.w * (m[t.id] ?? 1) })).filter(t => t.w > 0);
}

function skillPool(c) {
  const has = id => c.skills.some(s => s.id === id);
  const { ctl = 0, fight = 0, gift = 0 } = c.stats, k = c.kind.id, b = c.branch.id, clan = c.clan?.id, h = c.heaven?.id;
  const up = (x, r, m) => Math.exp(r * (Math.min(x, 10) - m));
  const m = {
    veil: b === 'support' ? 3 : 1,
    weapon: (clan === 'zenin' ? 2 : 1) * (h === 'half' ? 3 : 1),
    simple: has('kage') ? 0 : 1,
    kage: fight >= 3 ? 1 : 0,
    petal: BIG3.includes(clan) ? 6 : 0,
    basket: b === 'vessel' ? 5 : 1,
    diverge: fight >= 4 && ctl <= 6 ? 1 : 0,
    flash: fight >= 4 && ctl >= 3 ? up(fight, .3, 6) : 0,
    amplify: ctl >= 6 ? up(ctl, .3, 7) : 0,
    rct: ctl >= 4 ? up(ctl, .45, 6) : 0,
    rctout: has('rct') ? 1 : 0,
    rev: has('rct') && isArt(c) ? 1 : 0,
    domain: isArt(c) && ctl >= 5 ? up(ctl, .5, 7) : 0,
    open: has('domain') && ctl >= 8 ? 1 : 0,
    repair: has('rct') && has('domain') && ctl >= 8 ? 1 : 0,
    max: isArt(c) && ctl >= 5 ? up(ctl, .3, 7) : 0,
    ext: isArt(c) ? up(gift, .15, 6) : 0,
    golem: c.art?.id === 'puppetry' ? 3 : 1,
    science: b === 'elder' ? 1.5 : 1,
    soul: c.trait?.id === 'soulsense' ? 0 : c.art?.id === 'soul' ? 6 : 1,
  };
  if (k === 'curse') Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0, petal: 0, kage: 0, basket: 0, golem: 0, object: 0, simple: .2, weapon: .3, smith: .15, science: .15, diverge: m.diverge * .5, trace: .6, shiki: .5, veil: .5 });
  if (h) Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0 });
  if (k === 'corpse') Object.assign(m, { rct: 0, rctout: 0, rev: 0, repair: 0, petal: 0, basket: 0, object: 0 });
  let only = null;
  if (h === 'zero') { only = ['weapon', 'trace', 'hide', 'soul', 'smith']; m.weapon = 3; m.soul = 4; m.smith = .4; }
  else if (h === 'half') only = ['weapon', 'trace', 'hide', 'soul', 'smith', 'vow'];
  else if ((k === 'human' && !['awake', 'vessel'].includes(b))) only = ['weapon', 'trace', 'vow', 'smith', 'science', 'hide', 'simple'];
  return SKILLS.filter(s => !has(s.id) && (!only || only.includes(s.id))).map(s => ({ ...s, ...(h === 'zero' && NO_CE[s.id]), w: s.w * (m[s.id] ?? 1) })).filter(s => s.w > 0);
}
function skillNW(c) {
  const b = c.branch.id, k = c.kind.id;
  const base = SKILL_N_W[['awake', 'vessel'].includes(b) ? 'sorcerer' : k];
  const r = .09 * ((c.stats.gift ?? 5) - 5) + ({ teacher: .25, elder: .15, curser: .08, support: -.15, vessel: .3, awake: -.2, mutant: .3 }[b] || 0);
  return base.map((w, n) => w * Math.exp(r * (n - 2)));
}
function eraList(c) {
  const from = { awake: 2018.86, vessel: 2018.6 }[c.branch.id] || 0;
  return ERAS.filter(e => e.y >= from);
}
function skillName(c, s) {
  const x = { domain: c.art?.dom, max: c.art?.max, rev: c.art?.rev, ext: c.art?.ext }[s.id];
  return x ? (s.raw || s.n) + '·' + x : s.n;
}

function nextStep(c) {
  if (!c.kind) return { key: 'kind', title: '抽取身份', ask: '先看你在这个世界里是人、是咒灵，还是一具人偶。', list: KINDS, put: o => c.kind = o };
  if (!c.branch) { const B = BRANCH[c.kind.id]; return { key: 'branch', title: B.title, ask: B.ask, list: B.list, put: o => c.branch = o }; }
  if (c.kind.id === 'sorcerer' && c.clan === undefined) {
    const elder = c.branch.id === 'elder', W = CLAN_W[elder ? 'elder' : 'other'];
    return { key: 'clan', title: '抽取家族', ask: elder ? '高层的位子几乎全攥在御三家手里。' : '多数术师出身普通，抽中御三家的机会不大。', list: CLANS.map(o => ({ ...o, w: W[o.id], d: elder && o.dElder || o.d })), put: o => c.clan = o };
  }
  if (c.tier === undefined) {
    const W = ART_W[artKey(c)];
    return {
      key: 'tier', title: '抽取生得术式', ask: c.clan && ARTS.clan.some(a => a.clan === c.clan.id) ? c.clan.n + '的血脉让相传术式的格子变大了。' : '术式是刻在身体里的，先看你有没有，再看是哪个档次。',
      list: Object.keys(W).map(id => ({ id, ...ART_TIERS[id], w: W[id] })), put: o => { c.tier = o.id; if (o.id === 'none') c.art = null; },
    };
  }
  if (c.art === undefined) return {
    key: 'art', title: '抽取' + ART_TIERS[c.tier].n, ask: ART_TIERS[c.tier].d, list: artList(c),
    put: o => { c.art = o; if (o.built) c.skills.push({ ...SKILLS.find(s => s.id === 'domain'), free: 1 }); },
  };
  if (c.has === undefined) {
    const r = traitRate(c);
    return {
      key: 'has', title: '有没有特殊体质', ask: `特殊体质是天生的，绝大多数${{ curse: '咒灵', corpse: '咒骸' }[c.kind.id] || '人'}都没有。`, put: o => { c.has = o.id === 'yes'; if (!c.has) { c.trait = null; settle(c); } },
      list: [{ id: 'yes', n: '有', w: r, t: 9, d: '抽中了，接着看是哪一种。' }, { id: 'no', n: '没有', w: 100 - r, t: 3, d: '没有特殊体质，后面全靠属性和技巧。' }],
    };
  }
  if (c.trait === undefined) return { key: 'trait', title: '抽取特殊体质', ask: '抽中之后，后面的属性转盘多半会跟着改变。', list: traitList(c), put: o => { c.trait = o; if (o.id !== 'heaven') settle(c); } };
  if (c.trait?.id === 'heaven' && !c.heaven) return {
    key: 'heaven', title: '天与咒缚补给了哪一头', ask: '补肉体就拿走咒力，补咒力就拿走肉体。', list: HEAVEN,
    put: o => { c.heaven = o; if (o.id !== 'force') { if (c.art) c.lost = c.art; c.art = null; c.skills = []; } settle(c); },
  };
  for (const s of STATS) if (c.stats[s.id] === undefined) {
    const [lo, hi] = range(c, s.id), { k, up, down } = lean(c, s.id);
    const and = a => a.length > 1 ? a.slice(0, -1).join('、') + '和' + a[a.length - 1] : a[0];
    const hint = [up.length && and(up) + '会把它往上推', down.length && and(down) + '会拖后腿'].filter(Boolean).join('，');
    return {
      key: s.id, stat: s, title: '抽取' + s.n, ask: s.ask + (c.heaven && s.id !== 'gift' ? (PACT[c.heaven.id].from.includes(s.id) ? `抽到多少，天与咒缚就自动转走多少。` : c.pend[s.id] ? `已经有${c.pend[s.id]}级从另一头转过来等着。` : '') : hint ? hint + '。' : ''),
      list: STAT_W.map((w, i) => ({ id: i + 1, n: TIER[i + 1], w: w * Math.exp(k * ((i < 8 ? i : 7 + (i - 7) * .5) - 4)), t: i + 1, d: STAT_D[s.id][i] })).filter(o => o.id >= lo && o.id <= hi),
      put: o => drawStat(c, s.id, o.id),
    };
  }
  if (c.want === undefined) {
    const W = skillNW(c), top = Math.min(6, skillPool(c).length);
    return { key: 'want', title: '能抽几个技巧', ask: '天赋越高，能抽到的技巧越多。', list: SKILL_N.map((o, n) => ({ ...o, id: n, w: W[n] })).filter(o => o.w > 0 && o.id <= top), put: o => c.want = o.id };
  }
  const got = c.skills.filter(s => !s.free).length;
  if (got < c.want) {
    const pool = skillPool(c);
    if (pool.length) return { key: 'skill', title: `抽取第${'一二三四五六'[got]}个技巧`, ask: '咒操和体术越高，高级技巧的格子越大，有些要先学会前一个才会出现。', list: pool.map(s => ({ ...s, raw: s.n, n: skillName(c, s), s: s.s || s.n })), put: o => c.skills.push(o) };
  }
  if (!c.era) {
    const list = eraList(c);
    return { key: 'era', title: '抽取穿越时间点', ask: '最后一转，决定你睁开眼睛的时候是哪一年。', list, pick: list, dense: 1, askPick: '最后一转，也可以自己挑一个时间点。', put: o => c.era = o };
  }
  return null;
}
function settle(c) {
  for (const s of STATS) { const v = fixed(c, s.id); if (v !== undefined) c.stats[s.id] = v; }
}

function power(c) {
  const g = id => c.stats[id] ?? 0;
  const C = .34 * g('out') + .26 * g('ctl') + .22 * g('cap') + .18 * g('eff'), B = .5 * g('body') + .5 * g('fight');
  let p = .68 * Math.max(C, B) + .32 * Math.min(C, B);
  if (c.art) p += c.art.p ?? { common: .35, strong: .8 }[c.tier] ?? 1;
  p += Math.min(2, sum(c.skills.map(s => s.p)));
  p += sum(COMBOS.filter(x => x.p && x.if(c)).map(x => x.p));
  return p;
}
const CUT = [2.6, 3.7, 4.7, 5.5, 6.2, 7.2, 8.3, 9.6, 10.7, 12.1, 15];
function finish(c) {
  c.power = power(c);
  c.grade = 1 + CUT.filter(x => c.power >= x).length;
  c.combos = COMBOS.filter(x => x.if(c));
  return c;
}
const WHO = {
  gojo: { n: '五条悟', m: '五条悟把墨镜往上一推，说你这个人挺有意思，晚饭他请。', h: '五条悟隔着半条街放来一发苍', p: 2.1 },
  geto: { n: '夏油杰', m: '夏油杰听你把话说完，没有急着下结论，只问你要不要再喝一杯。', h: '夏油杰放出虹龙挡在你前面', p: 1.4 },
  shoko: { n: '家入硝子', m: '家入硝子叼着没点的烟给你缝针，说再晚来十分钟就不用缝了。', h: '家入硝子把正能量送进了你的伤口', p: .9 },
  yaga: { n: '夜蛾正道', m: '夜蛾正道问你为什么要当术师，你答得太慢，挨了咒骸一拳。', h: '夜蛾正道的咒骸从侧面撞了上去', p: .8 },
  nanami: { n: '七海建人', m: '七海建人看了一眼手表，说离下班还有十五分钟，有话快讲。', h: '七海建人一刀砍在七比三的位置', p: 1 },
  haibara: { n: '灰原雄', m: '灰原雄塞给你一个饭团，说吃饱了才打得动。', h: '灰原雄扑上来抱住了对手的腰', p: .4 },
  utahime: { n: '庵歌姬', m: '庵歌姬和你说了一晚上五条悟的坏话，越说越投机。', h: '庵歌姬跳完半段仪式，你的咒力猛地涨了上来', p: .9 },
  meimei: { n: '冥冥', m: '冥冥先问你出得起多少钱，再问你遇到了什么麻烦。', h: '冥冥的乌鸦撞在对手脸上', p: 1 },
  uiui: { n: '忧忧', m: '忧忧抱着姐姐的外套，警告你不要离冥冥太近。', h: '忧忧带着你瞬移到了对手背后', p: .8 },
  kusakabe: { n: '日下部笃也', m: '日下部笃也劝你能躲就躲，转头又把最难的活揽了过去。', h: '日下部笃也拔刀替你架开一击', p: .9 },
  ijichi: { n: '伊地知洁高', m: '伊地知洁高开车送你回去，一路上都在为迟到了两分钟道歉。', h: '伊地知洁高落下帐，断了对手的退路', p: .3 },
  gakuganji: { n: '乐岩寺嘉伸', m: '乐岩寺嘉伸请你喝茶，一聊到五条悟，茶杯就裂了一道缝。', h: '乐岩寺嘉伸扫响了电吉他', p: .8 },
  naobito: { n: '禅院直毘人', m: '禅院直毘人喝得半醉，嫌你走路的帧数太低。', h: '禅院直毘人只留下一道残影，先给了对手一掌', p: 1 },
  toji: { n: '伏黑甚尔', m: '伏黑甚尔刚在赛马上输光了钱，开口就向你借五千。', h: '伏黑甚尔从背后给了对手一刀', p: 1.6 },
  riko: { n: '天内理子', m: '天内理子拉着你去看水族馆，说这是她第一次不用赶时间。', h: '天内理子在远处大喊小心背后', p: .2 },
  kong: { n: '孔时雨', m: '孔时雨递给你一根烟，说他这里什么生意都有。', h: '孔时雨提前把对手的底细告诉了你', p: .4 },
  yuki: { n: '九十九由基', m: '九十九由基把摩托停在你面前，第一句话就问你喜欢什么类型。', h: '九十九由基一拳把对手砸进了地里', p: 1.8 },
  yuta: { n: '乙骨忧太', m: '乙骨忧太说话轻声细气，背后的影子却大得吓人。', h: '乙骨忧太带着里香挡在你身前', p: 1.9 },
  maki: { n: '禅院真希', m: '禅院真希用木棍敲了敲你的小腿，说你的重心全是破绽。', h: '禅院真希抡起咒具从侧面切了进来', p: 1.1 },
  toge: { n: '狗卷棘', m: '狗卷棘对你说了一句鲑鱼，看表情应该是在夸你。', h: '狗卷棘拉下领口，喊了一声不许动', p: .9 },
  panda: { n: '熊猫', m: '熊猫搂着你的肩膀，打听你有没有喜欢的人。', h: '熊猫换上大猩猩核，给了对手一记重拳', p: .7 },
  todo: { n: '东堂葵', m: '东堂葵问你喜欢什么类型的女人，听完回答当场流下了眼泪。', h: '东堂葵拍了一下手，把你和对手的位置换了过来', p: 1.3 },
  kamoN: { n: '加茂宪纪', m: '加茂宪纪正襟危坐，和你认真讨论了一小时咖啡。', h: '加茂宪纪的血箭钉住了对手的脚', p: .8 },
  miwa: { n: '三轮霞', m: '三轮霞鼓起勇气来找你帮忙，她想要一张五条悟的合照。', h: '三轮霞守着简易领域替你拦下一刀', p: .4 },
  mai: { n: '禅院真依', m: '禅院真依嘴上不饶人，走之前把伞留给了你。', h: '禅院真依在远处开了一枪', p: .5 },
  momo: { n: '西宫桃', m: '西宫桃给你讲了半小时，女术师光有实力为什么不够。', h: '西宫桃骑着扫帚扬起风刃', p: .5 },
  mecha: { n: '与幸吉', m: '与幸吉借机械丸的嘴和你说话，问你用自己的腿走路是什么感觉。', h: '与幸吉的傀儡挡在你身前开了一炮', p: 1 },
  hakari: { n: '秤金次', m: '秤金次拉你去地下擂台，要你押一把热血的。', h: '秤金次撞开墙冲进来，浑身都是好运气', p: 1.6 },
  kirara: { n: '星绮罗罗', m: '星绮罗罗给你贴了颗星星，笑着看你怎么也走不近。', h: '星绮罗罗把对手和墙贴成了一组星星', p: .8 },
  yuji: { n: '虎杖悠仁', m: '虎杖悠仁拉着你连看了三部B级片，还学里面的蚯蚓人走路给你看。', h: '虎杖悠仁冲上来给了对手一拳', p: 1.2 },
  megumi: { n: '伏黑惠', m: '伏黑惠话不多，玉犬倒是先蹭到了你的腿边。', h: '伏黑惠放出玉犬咬住了对手', p: 1 },
  nobara: { n: '钉崎野蔷薇', m: '钉崎野蔷薇抓你去原宿，让你拎了一下午购物袋。', h: '钉崎野蔷薇一锤敲出三根钉子', p: .9 },
  junpei: { n: '吉野顺平', m: '吉野顺平和你聊起冷门恐怖片，眼睛亮了一整个下午。', h: '吉野顺平放出澱月替你挡了一下', p: .6 },
  ino: { n: '猪野琢真', m: '猪野琢真张口闭口都是七海前辈，问你要不要一起考一级。', h: '猪野琢真借来獬豸追着对手刺过去', p: .7 },
  choso: { n: '胀相', m: '胀相盯着你看了很久，问你有没有弟弟。', h: '胀相合掌射出一道穿血', p: 1.3 },
  higuruma: { n: '日车宽见', m: '日车宽见穿着西装泡在浴缸里，和你谈完了一整件正事。', h: '日车宽见抡起法槌砸了下来', p: 1.5 },
  takaba: { n: '高羽史彦', m: '高羽史彦给你讲了一个冷笑话，讲完自己先笑得直不起腰。', h: '高羽史彦穿着演出服冲进战场，对手当场愣住', p: 1.4 },
  hana: { n: '来栖华', m: '来栖华的脸颊上长着另一张嘴，是那张嘴先和你打的招呼。', h: '来栖华展开翅膀，从天上洒下光来', p: 1.2 },
  tengen: { n: '天元', m: '天元活得太久，开口第一句却是问你吃过饭没有。', h: '天元的结界忽然合拢，把对手隔开了一瞬', p: 1 },
  jogo: { n: '漏瑚', m: '漏瑚头顶冒着火和你讲，百年之后的荒野上应该站着新的人类。', h: '漏瑚在对手脚下开出一座火山口', p: 1.9 },
  hanami: { n: '花御', m: '花御的话直接在你脑子里响起来，它说这片林子一直在哭。', h: '花御让树根缠住了对手', p: 1.5 },
  dagon: { n: '陀艮', m: '陀艮缩成一团，把一只贝壳推到了你面前。', h: '陀艮放出成群的鱼形式神', p: 1.5 },
  mahito: { n: '真人', m: '真人捏着一个小人给你看，说认灵魂比认脸容易。', h: '真人把改造人当炮弹扔了过去', p: 1.6 },
  kenjaku: { n: '羂索', m: '羂索聊起几百年前的事，口气像在说上个星期。', h: '羂索放出几十只咒灵替你开路', p: 1.9 },
  uraume: { n: '里梅', m: '里梅端来一道菜，没有告诉你是什么肉。', h: '里梅吐出寒气，冻住了对手的双脚', p: 1.6 },
  haruta: { n: '重面春太', m: '重面春太绕着你转了两圈，说你看起来运气不错。', h: '重面春太举着剑从背后砍了过去', p: .5 },
  juzo: { n: '组屋鞣造', m: '组屋鞣造夸你的骨架好，很适合做成衣架。', h: '组屋鞣造抡起斧头劈了下去', p: .5 },
  nanako: { n: '菜菜子和美美子', m: '菜菜子和美美子拉着你排队买可丽饼，聊的全是夏油大人。', h: '美美子拉紧绳子，菜菜子按下了快门', p: .5 },
  miguel: { n: '米格尔', m: '米格尔一边擦他的黑绳一边告诉你，编这么一根要花几十年。', h: '米格尔踩着节拍挤进了你和对手中间', p: 1.5 },
  larue: { n: '拉鲁', m: '拉鲁拍着你的背说，家人之间不用讲客气。', h: '拉鲁伸出巨手攥住了对手', p: 1 },
  naoya: { n: '禅院直哉', m: '禅院直哉从头到脚打量了你一遍，开口第一句就很难听。', h: '禅院直哉一掌拍中对手，让他僵了一秒', p: 1 },
  kashimo: { n: '鹿紫云一', m: '鹿紫云一问你认不认识更强的人，不认识就先陪他打一场。', h: '鹿紫云一的落雷劈在了对手身上', p: 1.9 },
  ryu: { n: '石流龙', m: '石流龙叼着烟说，这辈子什么都吃过了，就缺一道像样的甜点。', h: '石流龙抬手轰出一道咒力炮', p: 1.8 },
  uro: { n: '乌鹭亨子', m: '乌鹭亨子一听到藤原两个字，脸色马上就变了。', h: '乌鹭亨子把天空一拧，替你扭开了攻击', p: 1.6 },
  yorozu: { n: '万', m: '万聊起宿傩就停不下来，你连插话的缝都没有。', h: '万的液态金属化成一排尖刺扎了过去', p: 1.8 },
  angel: { n: '天使', m: '天使说她只想把世上的诅咒烧干净，问你站在哪一边。', h: '天使让光柱落在了对手头上', p: 1.5 },
  ashiya: { n: '芦屋贞纲', m: '芦屋贞纲说打不过的人也该有条活路，他正在琢磨一种谁都学得会的领域。', h: '芦屋贞纲撑开圈子替你挡下了必中', p: 1.1 },
  sukuna: { n: '两面宿傩', m: '宿傩用四只眼睛把你看了一遍，又转头去问里梅今晚吃什么。', h: '宿傩心情不错，随手抬了抬手指', p: 3 },
  genshin: { n: '源信', m: '源信和尚给你讲地狱，讲得比去过的人还细。', h: '源信念了一声佛号，对手的脚步慢了下来', p: .4 },
  gyoki: { n: '行基', m: '行基和尚忙着修桥挖井，看见你就塞过来一把铁锹。', h: '行基的弟子们敲着锣把对手引开了', p: .3 },
  gojoE: { n: '五条家主', m: '五条家主蒙着眼睛和你下棋，说睁开就没意思了。', h: '五条家主替你撑开了一层无下限', p: 1.9 },
  zeninE: { n: '禅院家主', m: '禅院家主的影子里总有东西在动，他说那是还没肯听话的。', h: '禅院家主让满象从半空砸了下来', p: 1.7 },
  tsurugi: { n: '乙骨真剑', m: '乙骨真剑嫌弃地看了你一眼，还是把伞分了你一半。', h: '乙骨真剑一刀切进了对手的空当', p: 1.2 },
  yuka: { n: '乙骨忧花', m: '乙骨忧花笑着说自己没什么大事，一转身就扶住了墙。', h: '乙骨忧花放出玉犬咬住了对手', p: 1.4 },
  maru: { n: '玛尔', m: '玛尔很认真地问你，地球人打招呼为什么要弯腰。', h: '玛尔把对手周围的重力搅成了一团', p: 1.7 },
  cross: { n: '克罗斯', m: '克罗斯话很少，看你的眼神像在掂量一件行李。', h: '克罗斯从高处落下来，挡在了你和对手之间', p: 1.4 },
  dabra: { n: '达布拉', m: '达布拉站在那里什么都没做，周围的空气已经沉得让人抬不起头。', h: '达布拉的光扫过来，对手退了十几步', p: 2.2 },
  yuji86: { n: '虎杖悠仁', m: '虎杖悠仁看上去还是二十岁的样子，聊起高专却像在说很远的事。', h: '虎杖悠仁的穿血从你耳边掠了过去', p: 2.2 },
  nobara86: { n: '钉崎野蔷薇', m: '八十多岁的钉崎野蔷薇先把你数落了一顿，又往你手里塞了一袋点心。', h: '钉崎野蔷薇的钉子提前埋在了对手脚下', p: .6 },
  uiui86: { n: '忧忧', m: '当上新阴流当主的忧忧拔刀只用了半秒，规矩却和你讲了半个钟头。', h: '忧忧带着刀瞬移进了对手的空当', p: 1.2 },
  panda86: { n: '熊猫', m: '熊猫守着忌库晒不到太阳，一直问你外面现在是什么季节。', h: '熊猫慢吞吞地站起来，一巴掌拍了过去', p: .5 },
};
const F = (n, v, b, a, who) => ({ n, v, b, a, who, nm: (who && WHO[who]?.n) || n.replace(/^(降灵的|刚打完五条悟的|十五根手指的|装成小学生的|总监部的|海外来的|不肯报名字的)/, '') });
const FOE = {
  fly: F('蝇头', [1, 1, 1, 1, 1, 1], 0, ['扑到你脸上乱啃', '钻进你的衣领里咬了一口']),
  g4: F('四级咒灵', [2, 2, 1, 2, 2, 2], 0, ['伸长舌头卷住了你的脚踝', '从天花板上掉下来压住了你']),
  g3: F('三级咒灵', [3, 4, 2, 4, 3, 3], 0, ['张开长满牙的肚子咬了过来', '从背后掐住了你的脖子']),
  g2: F('二级咒灵', [5, 5, 4, 5, 4, 5], 0.2, ['一巴掌把你扇进了墙里', '喷出一口酸水，地板都烧穿了']),
  g1h: F('准一级咒灵', [6, 6, 5, 6, 5, 6], 0.5, ['分出十几条手臂同时抓了下来', '一口咬碎了你身后的柱子']),
  g1: F('一级咒灵', [7, 7, 6, 7, 6, 7], 0.6, ['一拳打塌了半层楼', '尖叫一声，你的耳朵里全是血']),
  sg: F('特级咒灵', [8, 9, 7, 9, 7, 8], 1.72, ['抬手就轰穿了三面墙', '笑着接住你的拳头，慢慢收紧了手指']),
  tengu: F('大天狗', [9, 10, 10, 9, 9, 9], 1.55, ['扇了一下羽扇，半座山头跟着你一起飞了出去']),
  shuten: F('酒吞童子', [11, 11, 9, 11, 9, 11], 1.75, ['抡起铁棒砸下来，地面陷成了一口井']),
  sutoku: F('崇德院的怨灵', [10, 12, 11, 12, 11, 9], 2.75, ['咬破舌尖写下一行血字，你的名字跟着烧了起来']),
  warden: F('总监部的处刑人', [9, 8, 9, 8, 8, 9], 1.6, ['念完你的罪名，刀跟着落了下来']),
  overseas: F('海外来的特级诅咒师', [9, 10, 10, 10, 9, 9], 1.95, ['划开自己的手掌，把整只手的血全喂给了咒具']),
  noname: F('不肯报名字的高手', [11, 10, 11, 9, 10, 11], 2.1, ['闭上眼睛出了一刀，你身后的山壁裂成了两半']),
  kaizo: F('改造人', [4, 3, 1, 3, 2, 4], 0, ['哭着扑了上来', '挥起长得拖地的手臂']),
  kaizoB: F('改造人群', [6, 5, 2, 6, 3, 6], 0.5, ['从四面八方堵住了你的退路', '叠成一堵墙压了下来']),
  land: F('土地神', [7, 8, 6, 8, 6, 6], 0.78, ['让整座山坡朝你压了下来', '从地里伸出手抓住了你的双腿']),
  fingerb: F('吞下手指的咒灵', [8, 9, 6, 9, 6, 7], 2.08, ['张嘴吐出一团咒力，轰出了一个大坑', '只用一只手就把你按在了地上']),
  thug: F('诅咒师打手', [4, 4, 4, 4, 4, 5], 0.3, ['甩出一把淬了咒的刀', '趁你分神从侧面捅了一下']),
  curser1: F('老练的诅咒师', [6, 6, 6, 6, 6, 7], 0.6, ['提前埋好的符在你脚下炸开', '绕到背后割断了你的退路']),
  curserS: F('一级诅咒师', [7, 7, 7, 7, 7, 7], 0.9, ['不紧不慢地拆掉了你的每一招', '一出手就冲着你的眼睛来']),
  s3: F('三级术师', [4, 3, 4, 3, 4, 4], 0.2, ['挥刀劈了过来', '用式神缠住了你的手']),
  s2: F('二级术师', [5, 5, 5, 5, 5, 5], 0.5, ['用咒具逼得你连退了好几步', '看准空当一脚踢中了你的肋骨']),
  s1: F('一级术师', [7, 7, 7, 6, 7, 7], 0.7, ['每一刀都砍在最难受的地方', '早就看穿了你的动作，抢先一步堵死了路']),
  guard: F('五条家的护卫', [7, 6, 7, 6, 7, 8], 0.6, ['三个人结成阵势把你围在中间', '一箭射穿了你的袖子']),
  kokun: F('克昆', [5, 5, 5, 5, 4, 5], 0.5, ['大笑着把天花板整块掀了下来', '抡起拳头砸了过来'], ''),
  bayer: F('拜尔', [6, 7, 6, 6, 6, 7], 0.9, ['不声不响地贴到你身后', '一掌拍碎了你面前的水泥柱']),
  toji: F('伏黑甚尔', [12, 0, 0, 0, 0, 12], 5.04, ['用天逆鉾破开了你的防御', '甩出万里锁，刀尖从你背后绕了回来', '连脚步声都没有，刀已经到了你喉咙前面'], 'toji'),
  tojiS: F('降灵的伏黑甚尔', [12, 0, 0, 0, 0, 12], 3.84, ['抢过一把咒具，几步就踩着墙冲到了你面前', '一拳打断了你的刀'], ''),
  gojo06: F('高二的五条悟', [9, 11, 12, 10, 12, 10], 4.53, ['用苍把你脚下的地面整块卷走', '让你的攻击全停在他面前，笑着问你就这点本事'], 'gojo'),
  gojo: F('五条悟', [11, 12, 12, 11, 12, 12], 5.51, ['抬手就是一发赫', '用苍绕到你背后，一拳打断了你三根肋骨', '掀开眼罩，无量空处塞满了你的脑子'], 'gojo'),
  geto06: F('高二的夏油杰', [8, 8, 8, 9, 7, 9], 1.85, ['放出虹龙撞了过来', '让裂口女隔着走廊问了你一句话'], 'geto'),
  geto07: F('夏油杰', [9, 9, 9, 10, 8, 9], 2.17, ['一口气放出三十只咒灵', '踩着咒灵从头顶落了下来'], 'geto'),
  geto17: F('夏油杰', [9, 9, 9, 11, 9, 10], 2.52, ['抡起游云，一棍打断了你的防御', '把四千多只咒灵压成漩涡轰了过来'], 'geto'),
  miguel: F('米格尔', [10, 8, 9, 8, 8, 10], 1.56, ['甩开黑绳，你的术式当场乱了套', '踩着节拍连踢了你七脚'], 'miguel'),
  nanamiY: F('高一的七海建人', [5, 5, 6, 5, 5, 6], 0.6, ['冷着脸一刀砍在你手肘上'], 'nanami'),
  nanami: F('七海建人', [7, 7, 7, 6, 6, 7], 1.23, ['一刀砍在七比三的位置', '敲碎整面墙，让碎石埋住了你'], 'nanami'),
  kusakabe: F('日下部笃也', [7, 7, 7, 6, 7, 8], 1.33, ['拔刀快到你只听见归鞘的声音', '叹着气把你逼进了死角'], 'kusakabe'),
  meimei: F('冥冥', [7, 7, 7, 6, 7, 7], 1.2, ['抡起大斧横扫过来', '让一只乌鸦撞穿了你的肩膀'], 'meimei'),
  ino: F('猪野琢真', [5, 5, 5, 5, 5, 6], 0.7, ['拉下面罩，借来獬豸的角追着你扎', '借来麒麟的力量硬顶着你的攻击往前冲'], 'ino'),
  maki17: F('禅院真希', [8, 1, 1, 1, 1, 7], 0.4, ['用薙刀挑飞了你的武器', '一棍扫断了你的重心'], 'maki'),
  maki18: F('禅院真希', [8, 1, 1, 1, 1, 8], 0.7, ['抡起游云砸了下来', '抢在你出手之前把刀架到了你脖子上'], 'maki'),
  makiZ: F('觉醒的禅院真希', [12, 0, 0, 0, 0, 12], 4.74, ['连看都没看你一眼，刀已经从你肩上掠过', '徒手捏碎了你的刀'], 'maki'),
  toge: F('狗卷棘', [5, 6, 6, 5, 5, 5], 0.8, ['喊了一声不许动，你的腿像被钉住了', '让你飞了出去，撞断了两棵树'], 'toge'),
  panda: F('熊猫', [7, 5, 4, 4, 4, 6], 0.3, ['换上大猩猩核，一拳打得你胃里翻江倒海'], 'panda'),
  yuta17: F('还压不住里香的乙骨忧太', [6, 9, 5, 11, 4, 5], 3.44, ['背后伸出一只巨手，把你按进了地里'], 'yuta'),
  yuta: F('乙骨忧太', [10, 11, 10, 12, 10, 10], 3.37, ['带着里香一左一右夹了过来', '用你的术式把你打飞了出去'], 'yuta'),
  rika: F('里香', [10, 10, 6, 12, 6, 8], 2.1, ['用一根手指把你弹出了操场', '尖叫着把整栋教学楼掀掉了一角'], ''),
  yujiA: F('虎杖悠仁', [9, 6, 5, 5, 5, 8], 0.51, ['一拳打过来，第二下冲击比拳头晚了半拍', '抓起一张课桌砸了过来'], 'yuji'),
  yujiB: F('虎杖悠仁', [9, 7, 6, 6, 6, 9], 1.25, ['打出一记黑闪', '顶着你的攻击一步没退'], 'yuji'),
  yujiC: F('虎杖悠仁', [12, 9, 9, 8, 8, 11], 2.63, ['一拳打在你的灵魂上', '合掌射出一道穿血'], 'yuji'),
  megumi: F('伏黑惠', [5, 5, 5, 5, 4, 5], 1.5, ['让玉犬咬住了你的小腿', '让鵺带着电俯冲下来'], 'megumi'),
  megumiB: F('伏黑惠', [6, 6, 6, 6, 5, 6], 1.8, ['展开还没完成的领域，你脚下全成了影子', '从你的影子里钻出来捅了一刀'], 'megumi'),
  nobara: F('钉崎野蔷薇', [4, 4, 4, 3, 4, 4], 0.8, ['一锤把钉子敲进了你的膝盖'], 'nobara'),
  nobaraA: F('钉崎野蔷薇', [5, 5, 5, 4, 5, 5], 1, ['拿你的血钉进稻草人，疼得你跪了下去', '让埋在地上的钉子一起炸开'], 'nobara'),
  todo: F('东堂葵', [9, 8, 8, 7, 7, 9], 0.85, ['拍了一下手，你的拳头打在了自己人身上', '一记飞膝撞在你脸上，嘴里还喊着高田酱'], 'todo'),
  kamoN: F('加茂宪纪', [5, 6, 7, 5, 5, 6], 1, ['让血箭拐着弯追了过来', '催动赤鳞跃动，一掌推在你胸口'], 'kamoN'),
  miwa: F('三轮霞', [3, 3, 4, 3, 4, 4], 0.3, ['守着简易领域拔了刀'], 'miwa'),
  mai: F('禅院真依', [3, 4, 4, 3, 4, 4], 0.8, ['数着六发子弹打空，第七发还是响了'], 'mai'),
  momo: F('西宫桃', [4, 5, 5, 4, 5, 4], 0.4, ['骑着扫帚绕到高处，风刃一道接一道落下来'], 'momo'),
  mechamaru: F('机械丸', [6, 6, 6, 6, 5, 5], 0.7, ['张开嘴，一道咒力炮贴着你的头皮飞了过去'], 'mecha'),
  mahitoA: F('真人', [8, 7, 8, 7, 7, 7], 2.38, ['差一点就碰到了你的脸', '把一个活人捏成炮弹扔了过来'], 'mahito'),
  mahitoB: F('真人', [10, 9, 9, 9, 9, 9], 2.66, ['把手臂变成一排刀刃', '展开了0.2秒的自闭圆顿裹', '变成遍杀即灵体，身体硬得像铁'], 'mahito'),
  mahitoC: F('真人的分身', [8, 7, 8, 6, 7, 8], 1.31, ['笑嘻嘻地伸手来摸你的脸', '分成两半从两边绕了过来'], 'mahito'),
  jogo: F('漏瑚', [9, 11, 10, 11, 9, 8], 2.22, ['在墙上开出火山口，火柱迎面喷了过来', '让火砾虫在你耳边炸开', '把一块燃烧的巨岩从天上拽了下来'], 'jogo'),
  hanami: F('花御', [11, 9, 8, 9, 8, 8], 1.3, ['让树根从你脚下穿了出来', '把花苞种进你的伤口，咒力被一点点吸走'], 'hanami'),
  dagon: F('陀艮', [9, 9, 8, 11, 8, 8], 1.56, ['放出数不清的鱼把你埋在了下面', '一拳砸在你肚子上，海水跟着灌了进来'], 'dagon'),
  haruta: F('重面春太', [4, 5, 4, 5, 5, 5], 0.9, ['笑着一剑刺进了你的大腿', '本来该挨的那一下，莫名其妙被他躲过去了'], 'haruta'),
  juzo: F('组屋鞣造', [6, 5, 5, 5, 5, 6], 0.3, ['抡起斧头劈在你的肩膀上'], 'juzo'),
  awasaka: F('粟坂二良', [7, 5, 6, 5, 6, 6], 0.7, ['故意吃了你最重的一击，像被挠了一下', '贴上来一拳一拳慢慢磨你'], ''),
  ogami: F('尾神婆', [3, 5, 7, 6, 6, 3], 1.2, ['捻着念珠，躲在孙子身后不肯出来'], ''),
  hopper: F('蝗GUY', [7, 6, 4, 6, 4, 7], 0.5, ['张开大嘴一口咬了过来', '四只手一起挥拳，自称很聪明'], ''),
  eso: F('坏相', [6, 6, 7, 6, 6, 6], 0.9, ['展开背后的血翅，毒血从四面追了过来'], ''),
  kechizu: F('血涂', [6, 5, 4, 6, 5, 5], 0.5, ['张嘴吐出一大口毒血'], ''),
  choso: F('胀相', [8, 9, 9, 11, 8, 9], 0.88, ['合掌压缩血液，穿血在你腰侧开了个洞', '让悬在四周的血珠同时炸开'], 'choso'),
  kenjaku: F('羂索', [10, 11, 12, 11, 12, 11], 3.06, ['放出几十只咒灵，自己绕到了你背后', '抬手压下重力，你整个人陷进了地板', '展开没有外壳的领域，四周的楼一起往下塌'], 'kenjaku'),
  kenjakuT: F('被高羽拖住的羂索', [9, 10, 10, 9, 10, 9], 2.47, ['一边接高羽的梗，一边放出咒灵挡住你', '收起笑容，压下了成倍的重力'], 'kenjaku'),
  uraume: F('里梅', [9, 11, 10, 10, 10, 9], 1.89, ['吐出一口寒气，你的半边身子没了知觉', '让冰柱从头顶砸了下来'], 'uraume'),
  sukuna15: F('十五根手指的宿傩', [11, 11, 12, 10, 12, 11], 3.94, ['随手挥出一片斩击', '用一根手指勾着你的衣领，把你扔过了两条街', '拉开弓的架势，火光照亮了半个涩谷'], 'sukuna'),
  sukuna: F('两面宿傩', [12, 12, 12, 12, 12, 12], 5.6, ['一道斩击把空间连你一起切开', '展开伏魔御厨子，两百米之内没有一样完整的东西', '夸了你一句，随后一脚把你踢进了楼里'], 'sukuna'),
  sukunaW: F('刚打完五条悟的宿傩', [11, 12, 12, 10, 12, 12], 3.66, ['四条手臂同时出拳', '一道解擦着你的脖子过去，身后的楼整整齐齐滑了下来', '用反转术式长好手臂，咧嘴笑了'], 'sukuna'),
  mahoraga: F('魔虚罗', [12, 11, 9, 10, 9, 12], 2.87, ['头顶的法阵转了一格，你刚才那招再也没有用了', '挥起退魔之剑把看台劈成了两半'], ''),
  naoya: F('禅院直哉', [7, 7, 7, 7, 7, 7], 1.6, ['快得只剩下残影，一掌拍得你僵住了一秒', '一边骂人一边踹断了你的手臂'], 'naoya'),
  naoyaC: F('变成咒灵的禅院直哉', [10, 9, 9, 9, 8, 11], 1.94, ['以三倍音速撞了过来', '展开时胞月宫殿，你动一下，身体就裂开一寸'], 'naoya'),
  amai: F('甘井凛', [3, 4, 4, 4, 4, 4], 0.4, ['变出一根大糖棍抡了过来'], ''),
  haba: F('羽场', [5, 5, 5, 5, 5, 5], 0.5, ['转着头发当螺旋桨，从半空撞了下来'], ''),
  hanyu: F('羽生', [5, 5, 5, 5, 5, 5], 0.5, ['像喷气机一样拖着尾焰俯冲过来'], ''),
  remi: F('丽美', [4, 5, 5, 4, 5, 5], 0.5, ['甩开蝎尾一样的长辫刺了过来'], ''),
  hari: F('针千钧', [6, 6, 6, 6, 6, 6], 0.6, ['把一整排尖刺推到了你面前'], ''),
  hazenoki: F('黄栌折', [7, 7, 7, 6, 7, 7], 0.9, ['吐出一颗牙，在你脸前炸开', '扔出自己的手臂，整层楼都塌了'], ''),
  reggie: F('雷吉·史达', [6, 7, 8, 7, 7, 6], 1.3, ['烧掉一沓收据，十几把菜刀一起飞了过来', '让一辆两吨卡车砸在了你头上'], ''),
  higuruma: F('日车宽见', [6, 8, 9, 8, 7, 7], 2.43, ['敲响法槌，你的术式被当庭没收', '把法槌变得比人还高，横着抡了过来'], 'higuruma'),
  charles: F('夏尔·贝尔纳', [6, 6, 7, 6, 6, 6], 0.8, ['提前一秒看到你的动作，笔尖已经等在那里'], ''),
  kashimo: F('鹿紫云一', [9, 11, 11, 9, 9, 11], 2.46, ['把电荷种在你身上，一道落雷从背后劈了下来', '用长棍连戳三下，你的手脚全麻了'], 'kashimo'),
  ryu: F('石流龙', [9, 12, 8, 9, 8, 9], 2.01, ['一炮轰平了你身后的整条街', '把咒力拆成十几束，拐着弯追了上来'], 'ryu'),
  uro: F('乌鹭亨子', [8, 9, 10, 9, 9, 9], 2.18, ['抓住天空一扯，你的拳头打在了自己脸上', '一掌拍碎空间，冲击全灌进了你体内'], 'uro'),
  dhruv: F('德鲁夫·拉克达瓦拉', [7, 9, 9, 9, 8, 8], 1.6, ['让式神绕着你飞了一圈，那条轨迹开始往里收紧'], ''),
  kurourushi: F('黑沐死', [9, 8, 8, 10, 7, 9], 1.14, ['放出一整片蟑螂的海', '一刀砍中你，伤口里有东西在爬'], ''),
  yorozu: F('万', [9, 10, 11, 11, 9, 9], 2.02, ['穿上虫铠撞断了你的刀', '让液态金属从脚下刺了上来', '搓出一颗完美的球，朝你推了过来'], 'yorozu'),
  takaba: F('高羽史彦', [5, 7, 6, 7, 6, 5], 4.34, ['被你打飞之后裹着绷带又回来了，还给你拿了一碗面', '一巴掌把你抽上了天，你在半空看见了赞助商的名字'], 'takaba'),
  fuji1: F('藤原家的术师', [6, 6, 6, 6, 6, 6], 0.6, ['祭起式神从两边包抄过来', '一刀削掉了你的发髻']),
  gokyo: F('五虚将', [8, 8, 8, 7, 7, 8], 1.43, ['五个人轮番上阵，一刻都不让你喘气', '一枪挑断了你的护臂']),
  ashiya: F('芦屋贞纲', [7, 7, 9, 6, 8, 8], 0.9, ['站在圈子里等你自己撞上刀口'], 'ashiya'),
  rashomon: F('罗生门的鬼', [6, 6, 4, 6, 5, 6], 0.4, ['从梁上垂下长发勒住了你的脖子', '把你从二楼扔了下去']),
  ikiryo: F('贵人的生灵', [4, 7, 7, 8, 6, 4], 0.9, ['贴着你的耳朵念出了你的名字', '让满屋子的香炉一起翻倒，烟里全是手']),
  ekiki: F('疫鬼', [5, 5, 4, 6, 5, 4], 0.3, ['对着你咳了一口气，你眼前一阵发黑', '几只一起扑上来按住了你的手脚']),
  hoso: F('疱疮的咒灵', [8, 9, 9, 9, 8, 6], 1.76, ['落下一口棺材把你关了进去', '压上石碑开始数数']),
  nagaya: F('长屋王的怨灵', [6, 8, 7, 8, 7, 5], 1.2, ['一声长叹，整座宅子的门同时关上', '把毒酒灌到了你嘴边']),
  gojoE: F('庆长年间的五条家主', [9, 11, 12, 9, 12, 9], 3.64, ['连眼睛都没睁，你的刀停在了半寸之外', '用苍把整座院子卷成了一团'], 'gojoE'),
  zeninE: F('庆长年间的禅院家主', [9, 9, 10, 9, 9, 9], 2.12, ['让八种式神从影子里一起涌了出来', '让贯牛从百步之外直撞过来'], 'zeninE'),
  tsujigiri: F('辻斩', [5, 3, 4, 3, 4, 7], 0.3, ['擦肩而过的一瞬间拔了刀']),
  dojo: F('道场主', [6, 2, 3, 2, 3, 7], 0.1, ['一木刀敲在你的手腕上']),
  sekiga: F('古战场的亡灵', [7, 7, 5, 8, 6, 6], 0.8, ['举着断旗一排一排压了上来', '几百支看不见的箭同时落下']),
  kamoM: F('加茂宪伦', [7, 9, 12, 9, 11, 8], 2.7, ['擦干净手上的血，抬手让整座寺院往下一沉', '拿罐子里的东西当盾牌，笑着看你犹豫'], 'kenjaku'),
  kamoG: F('加茂家的追兵', [6, 6, 7, 6, 6, 6], 0.7, ['从三个方向射来血箭']),
  samurai: F('丢了刀的浪人', [5, 4, 4, 4, 4, 7], 0.4, ['抡起一根铁棍，招式还是砍人的招式']),
  saigoG: F('西南战争的亡灵', [7, 7, 5, 7, 6, 7], 0.6, ['齐声喊着冲锋从田埂上压了过来']),
  kidold: F('装成小学生的诅咒师', [6, 7, 8, 6, 7, 6], 0.9, ['用孩子的声音笑了一下，走廊忽然变得没有尽头'], ''),
  tsurugi: F('乙骨真剑', [10, 2, 3, 2, 3, 11], 2.48, ['提着刀一步就跨到了你面前'], 'tsurugi'),
  yuka: F('乙骨忧花', [6, 9, 9, 10, 8, 7], 2.37, ['让满象和玉犬一起从影子里冲了出来'], 'yuka'),
  oski: F('奥斯基', [9, 7, 7, 7, 6, 9], 0.9, ['一拳把会议桌和你一起打进了墙里'], ''),
  cross: F('克罗斯', [9, 9, 9, 9, 9, 9], 1.3, ['一句话没说，你身边的重力忽然翻了个方向'], 'cross'),
  maru: F('玛尔', [10, 10, 12, 11, 11, 9], 2.93, ['让时间在你身边慢了半拍', '把重力拧成一股，将你按进了地面'], 'maru'),
  dabra: F('达布拉', [12, 12, 10, 12, 10, 12], 3.38, ['抬起手，一道光削平了远处的山头', '一步走到你面前，你连他怎么来的都没看清'], 'dabra'),
};
const MOVES = {
  tsukumo: [['扫帚俯冲', '骑着扫帚从高处撞了下来', .4], ['镰异断', '挥起扫帚扬出一片风刃', .7], ['杂物齐飞', '让满地的杂物一起砸了过去', .5]],
  orizuki: [['毒触手', '让水母的触手缠上去，把毒打进了对手体内', .7], ['伞盖', '用水母的伞盖硬接下了这一击', .4], ['群刺', '让几十根触手同时刺了出去', .8]],
  crow: [['鸦群', '放出鸦群蒙住了对手的眼睛', .4], ['高空索敌', '借乌鸦的眼睛看穿了对手的走位', .5], ['神风', '逼一只乌鸦赴死，让它带着全部咒力撞了上去', 1.8, 'ext']],
  beast: [['獬豸', '借来獬豸的独角追着对手扎', .6], ['灵龟', '借来灵龟的水流裹住身体，滑开了攻击', .4], ['麒麟', '借来麒麟的力量，忍着伤继续抢攻', .7], ['龙', '借来龙的力量轰出了最后一招', 1.3]],
  reverse: [['硬吃重击', '故意吃下对手最重的一击，结果像被挠了一下', .8], ['贴身换拳', '仗着不怕重击，贴到对手脸上换拳', .6]],
  freeze: [['定住伤口', '把自己的伤口定在原地，血不再流了', .5], ['以伤换伤', '让伤势停在能忍的程度，咬牙换了对手一拳', .7]],
  miracle: [['攒下的运气', '花掉攒了一个星期的小奇迹，对手的刀刚好砍偏', .7], ['一次放空', '把存了几年的奇迹一次用光，从必死的一击底下钻了出来', 1.2]],
  melody: [['扫弦', '猛扫琴弦，音浪贴着地面推了过去', .6], ['独奏', '把音量推到最大，一段独奏震碎了整条街的玻璃', 1.1]],
  glare: [['瞪视', '睁开巨眼盯住对手，对方僵在了原地', .8], ['死死盯住', '不顾眼眶流血继续盯着，硬是多拖了两秒', .7]],
  hands: [['合掌', '让地面隆起两只巨手，把对手合在了掌心', .9], ['抓踝', '让石手从地里抓住了对手的脚踝', .5]],
  fists: [['拳雨', '让成片的巨拳从天上砸了下来', 1], ['正拳', '让一只两层楼高的拳头正面推了过去', .7]],
  flame: [['火刃', '让刀身燃起烈焰横斩过去', .7], ['续刃', '在刀断之后用火焰接上刀身，又补了一刀', 1]],
  bomb: [['牙齿手雷', '咬碎一颗牙吐出去，在对手脸前炸开', .6], ['断臂', '把整条手臂扔过去引爆', 1.2]],
  hair: [['俯冲', '展开发翼从十几层楼高的地方俯冲下来', .8], ['急转', '在半空急转，绕到了对手背后', .5]],
  doll: [['收绳', '拉紧人偶脖子上的绳子，把对手吊到了半空', .9], ['缠手', '让绳索缠住了对手出拳的那只手', .5]],
  gpen: [['读分镜', '提前一秒看到对手的动作，侧身让开', .6], ['收尾大格', '照着最后一格的画面，把笔尖扎了进去', 1]],
  straw: [['飞钉', '一锤敲出三根带着咒力的钉子', .5], ['簪', '让钉在墙里的钉子一起炸开', .8], ['共鸣', '捡起对手掉下的一块血肉钉进稻草人，疼痛直接扎在了灵魂上', 1.4]],
  ratio: [['七比三', '一刀砍在七比三的位置，硬生生造出一个弱点', 1], ['钝面', '用刀的钝面砸断了对手的手臂', .6], ['瓦落瓦落', '把整面墙敲成碎块，让碎石裹着咒力砸了下去', 1.4, 'ext']],
  boogie: [['拍手', '拍一下手换了位置，让对手的拳头打了个空', .8], ['连拍', '连拍三下手，对手已经分不清你在哪里', 1.2], ['假拍', '抬手做了个样子却没有拍下去，骗出了一个破绽', .7]],
  puppetry: [['推进器重拳', '让傀儡用肘部的推进器轰出一拳', .6], ['大祓炮', '让傀儡张嘴喷出一道咒力炮', 1], ['三重大祓炮', '让三门炮口同时开火，把对手的后路全部烧断', 1.6]],
  ice: [['霜凪', '呼出一口寒气，把对手的双脚冻在了地上', .8], ['直瀑', '让巨大的冰柱从头顶砸了下来', 1.3], ['冰墙', '竖起冰墙，挡住了正面的攻击', .5]],
  rot: [['溅血', '把毒血甩到了对手脸上', .6], ['朽', '发动了朽，沾血的地方从皮到骨一起烂了下去', 1.2], ['翅王', '从背后展开血翅，毒血从四面八方追着对手', 1.6, 'max']],
  build: [['第七发子弹', '打空六发之后，用凭空造出来的子弹又开了一枪', .8], ['液态金属', '让液态金属从地面刺成了一片荆棘', 1.1], ['虫铠', '照着虫子的构造做出铠甲，硬扛着冲了进去', 1.1], ['真球', '搓出一颗完美的球，碰到的东西全被压穿', 2, 'domain']],
  solo: [['起舞', '跳完仪式的前半段，咒力强度一下子抬了上去', .9], ['完整仪式', '咒词、掌印、舞步一样不少地做完，把咒力推过了上限', 1.5]],
  hakuna: [['踏拍', '踩着节拍逼近，对手的术式接连失灵', 1], ['加快节奏', '把节奏提到最快，拳头像鼓点一样落了下来', 1.2]],
  receipt: [['菜刀', '烧掉收据，让十几把菜刀凭空飞了出去', .6], ['卡车', '撕开收据，让一辆两吨卡车从半空掉了下来', 1.3], ['两天一夜', '用掉旅馆的收据，体力一下子回满', .7]],
  star5: [['标星', '给对手贴上星星，让他怎么走都靠不近你', .8], ['相邻的星', '把墙和对手标成相邻的两颗星，让他们狠狠撞在了一起', 1.1]],
  seance: [['降下拳师', '把一位死去的高手降到自己身上，换了一套拳路', .9], ['降下暴君', '把伏黑甚尔的肉体降了下来，动作快到看不清', 1.8]],
  sky: [['扭转天空', '抓住面前的天空一拧，把攻击扭到了别处', .9], ['碎空', '一掌拍在天空上，冲击像薄冰一样碎进了对手体内', 1.4]],
  blast: [['直射', '抬手就是一道咒力炮', .8], ['追踪弹', '把咒力拆成几束，拐着弯追了上去', 1], ['全力放出', '不留余地轰出全部咒力，整条街的窗户一起碎了', 1.6]],
  track: [['双式神', '放出两只式神绕着对手兜圈', .7], ['绞杀', '让式神的轨迹首尾相接，把圈里的对手绞了个正着', 1.4]],
  warp: [['闪身', '在刀落下来之前换到了对手背后', .8], ['带到半空', '抓着对手瞬移到半空，自己又落回了地面', 1.2]],
  infinity: [['不可侵', '站着没动，对手的攻击全停在你面前一寸的地方', 1], ['苍', '用苍把对手整个人扯到了跟前', 1.1], ['赫', '在指尖点亮赫，把对手轰穿了三栋楼', 1.9, 'rev'], ['虚式·茈', '让苍和赫撞在一起，虚式·茈把前方的一切从地面上抹掉了', 2.7, 'rev']],
  shadow: [['玉犬', '放出玉犬咬住了对手的手臂', .6], ['鵺', '让鵺带着电从头顶俯冲下来', .8], ['大蛇', '让大蛇从影子里窜出来，一口咬住了对手', .9], ['满象', '让满象从半空砸下来，大水把对手冲出老远', 1], ['贯牛', '让贯牛从远处直线冲撞过来', 1.1], ['不知井底', '放出一群带翅膀的蛙，用舌头捆住了对手', .9, 'ext'], ['魔虚罗', '抬起双拳念出布瑠部由良由良，把魔虚罗叫了出来', 2.7, 'last']],
  frame: [['二十四帧', '按预先画好的二十四帧动作撞了过去', 1], ['冻结一秒', '一掌拍中对手，让他当场僵住了一秒', 1.2], ['叠加加速', '连着几秒不停加速，身后只剩下一串残影', 1.5]],
  blood: [['赤缚', '让血绳缠住了对手的手脚', .6], ['赤鳞跃动', '催动赤鳞跃动，力气和速度一起涨了上来', .9], ['穿血', '合掌压缩血液，一道穿血快过了声音', 1.5], ['超新星', '让悬在四周的血珠同时炸开', 1.3]],
  speech: [['不许动', '说了一句不许动，对手停在了半步上', 1], ['炸裂吧', '喊出炸裂吧，对手的肩膀当场爆开', 1.4], ['飞出去', '让对手飞了出去，撞塌了一面墙', 1.1]],
  shrine: [['解', '抬手连出七八道解', 1.3], ['捌', '把手按在对手身上，捌照着他的硬度切了下去', 1.6], ['开', '拉开弓的架势，火焰吞掉了半条街', 2.3], ['斩断世界的斩击', '把术式的对象扩到整个世界，连空间一起斩开', 2.7, 'ext']],
  spirit: [['咒灵群', '把几十只咒灵一口气放了出去', 1.1], ['虹龙', '让虹龙用最硬的鳞片撞了上去', 1.3], ['假想怨灵', '放出假想怨灵，对手不回答问题就动不了手', 1], ['极之番·漩涡', '把存着的咒灵全部压进漩涡里轰了出去', 2.3, 'max']],
  copy: [['借来的咒言', '用复制来的咒言喊了一声停下', 1.1], ['现学现用', '当场把对手的术式复制过来，又原样还给了他', 1.5], ['刀上换术式', '一刀斩下去的工夫换了两种术式', 1.6]],
  mass: [['加重一拳', '给拳头加上虚拟质量，一拳把对手砸进了地里', 1.5], ['凰轮', '把凰轮当球一样踢了出去', 1.6], ['黑洞', '把质量加到极限，掌心里张开了一瞬间的黑洞', 2.6, 'last']],
  soul: [['触碰', '指尖碰到对手的肩膀，那条胳膊立刻拧成了麻花', 1.5], ['改变自身', '把自己的手臂变成了一排利刃', 1], ['多重魂·拨体', '把几个灵魂捏在一起，当炮弹射了出去', 1.6]],
  gravity: [['反重力', '让周围的重力消失，对手浮在半空使不上力', 1.2], ['重压', '把术式反转过来，将对手整个压进了地板', 1.8, 'rev']],
  gamble: [['列车门', '让电车的车门从两侧夹了过去', .9], ['弹珠', '把咒力弹珠弹进了对手的防御里', 1], ['大奖', '抽中了大奖，接下来的4分11秒里咒力多得往外溢', 2.5]],
  court: [['法槌', '把法槌变大，抡圆了砸下去', 1.1], ['没收', '让式神当庭宣判有罪，没收了对手的术式', 2], ['处刑人之剑', '握着处刑人之剑刺了出去，碰到就是死', 2.6]],
  amber: [['落雷', '把积在对手身上的电荷一次放掉，一道雷劈了下来', 1.4], ['带电的棍', '用长棍连戳三下，每一下都带着电', 1], ['幻兽琥珀', '解放了一生只能用一次的术式，全身化成了雷的形状', 2.7, 'last']],
  comic: [['吐槽', '一记吐槽的巴掌把对手抽飞了出去', 1.4], ['没事人', '被卡车撞过之后裹着绷带又站了起来', 1.3], ['漫才舞台', '把战场变成了漫才舞台，对手只能接你的梗', 2.1]],
  ladder: [['洒下的光', '展开翅膀从高处洒下光来', 1], ['抹消术式', '一指点过去，对手的术式凭空没了', 1.8], ['邪去侮之梯', '让光柱从天上落下来，把对手整个罩住', 2.2]],
  undying: [['死不了', '被贯穿胸口还站着，反手抓住了对手的手腕', 1], ['随手的结界', '随手立起一面结界，把对手撞得头晕眼花', 1]],
  brain: [['前一具身体的术式', '用出了上一具身体留下来的术式', 1.4], ['千年的眼力', '一眼看穿了对手术式的漏洞', 1.1]],
  volcano: [['火山口', '在对手脚下开出了火山口', 1.3], ['火砾虫', '放出火砾虫，在对手耳边炸开', 1], ['极之番·陨', '把燃烧的巨岩从天上拽了下来', 2.2, 'max']],
  flora: [['树根', '让树根从对手脚下穿了出来', 1], ['咒之种子', '把花苞种进对手体内，一点点吸走他的咒力', 1.3], ['供花', '借走整片草木的生命，聚成了一发咒力炮', 1.8]],
  tide: [['大浪', '卷起一道浪，把对手拍在了墙上', 1], ['死累累涌军', '放出数不清的鱼形式神啃了上去', 1.7]],
  pox: [['棺木', '合上棺材，把对手关了进去', 1.2], ['数三声', '压上墓碑，不紧不慢地数完了三声', 1.6]],
  roach: [['虫潮', '放出了铺天盖地的蟑螂', 1], ['烂生刀', '用烂生刀砍中对手，伤口里孵出了新的虫子', 1.5]],
  ask: [['提问', '问了对手一个问题，他僵在原地不敢乱动', .9], ['剪刀', '让剪刀凭空合拢在对手身上', 1.2]],
};
const BEAST = [['电磁波', '张嘴放出一道电磁波，照到的东西当场化成了气', 2], ['共振', '摸准了对手身上的频率，一声吼过去，连骨头带护身的咒力一起碎了', 1.7], ['雷速', '整个人变成一道雷光，对手还没看清，身上已经多了十几个窟窿', 1.5]];
const BEAST_OPEN = ['你没有废话，一上来就开了幻兽琥珀，整个身体拆成雷，又拼成了一头幻兽。', '别人一辈子只能开一次的幻兽琥珀，被你拿来当了起手式。', '你抖了抖身子，雷光从每一条缝里漏出来，又变回了幻兽的样子。', '上一次开幻兽琥珀烧掉的那条手臂刚长好，你就又开了一次。'];
const BEAST_K = ['把身体整个拆成了雷，重新拼出一头幻兽的样子', '又开了一次幻兽琥珀，刚才烧焦的半边身子还没落地就长了回来', '再一次把自己烧成雷光，身体垮了又长，长好了接着烧', '连身体长没长好都懒得看，紧接着就开了下一次幻兽琥珀', '第五次把身体拆成了雷，对手已经不知道该往哪里打了'];
const DOMAIN_LINE = {
  无量空处: '展开无量空处，对手的脑子被无限的信息塞满，站在原地动弹不得',
  嵌合暗翳庭: '展开嵌合暗翳庭，脚下全成了影子的海',
  时胞月宫殿: '展开时胞月宫殿，对手每动一下，身体就裂开一寸',
  三重疾苦: '展开三重疾苦，真球贴着对手滚了过去',
  伏魔御厨子: '展开伏魔御厨子，斩击把领域里的一切切成了粉末',
  真赝相爱: '展开真赝相爱，满地的刀，每一把都是一种术式',
  自闭圆顿裹: '展开自闭圆顿裹，对手已经站在了你的掌心里',
  坐杀博徒: '展开坐杀博徒，头顶的数字开始转动',
  诛伏赐死: '展开诛伏赐死，断头台从地面一座座升了起来',
  胎藏遍野: '展开胎藏遍野，重压从四面八方碾了过去',
  盖棺铁围山: '展开盖棺铁围山，把对手扔进了火山肚子里',
  朵颐光海: '展开朵颐光海，花海里的每一片叶子都在吸走对手的力气',
  荡蕴平线: '展开荡蕴平线，海滩上的式神杀不完也赶不走',
};
const SKILL_MOVE = {
  veil: ['落帐', '落下只困得住对手的帐', .35], shiki: ['式神牵制', '放出式神缠住了对手的脚步', .45], vow: ['当场立下束缚', '把术式的底细全说出来，换来了更重的一击', .8],
  hide: ['偷袭', '收起气息绕到背后捅了一刀', .7], diverge: ['径庭拳', '打出径庭拳，第二下冲击比拳头晚了半拍', .8], chant: ['完整咒词', '一字不差地念完咒词，威力翻了上去', .9],
  weapon: ['咒具抢攻', '换上咒具，刀刀不离对手的要害', .7], kage: ['拔刀', '守着简易领域拔刀，快到只听见归鞘的声音', 1], simple: ['简易领域', '撑开简易领域，中和掉了对手的术式', .7],
  petal: ['落花之情', '用落花之情弹开了躲不掉的攻击', .6], basket: ['弥虚葛笼', '结印撑起弥虚葛笼，稳住了阵脚', .6], amplify: ['领域展延', '裹着领域展延，一拳打穿了对手的防御', 1.1],
  rct: ['反转术式', '用反转术式长好伤口，像没事一样又站了起来', 1], rctout: ['灌注正能量', '把正能量直接灌进了对手体内', .9], rev: ['术式反转', '把正能量灌进术式，打出了完全相反的效果', 1.5],
  open: ['开放领域', '不封闭空间就展开了领域，两百米之内全是你的地盘', 2.9], repair: ['第二次领域', '修好熔断的术式，紧接着又开了一次领域', 2.4],
  max: ['极之番', '把术式推到尽头，放出了极之番', 1.8], ext: ['扩张术式', '用出了自己琢磨出来的新招', 1.1], smith: ['自制咒具', '引爆了自己做的咒具', .8], golem: ['咒骸助阵', '让咒骸从两侧扑了上去', .7],
  science: ['改造出来的帮手', '放出早就改造好的帮手，把对手拖在原地', .9], soul: ['打中灵魂', '这一拳直接打在了对手的灵魂上', 1.2],
  yuun: ['游云', '抡起游云，闷响传出了几条街', 1.2], spear: ['天逆鉾', '用天逆鉾刺了进去，对手的术式当场失效', 1.7], splitsoul: ['释魂刀', '一刀下去不管多硬，切在了灵魂上', 1.5], kamutoke: ['神武解', '挥动神武解引下了落雷', 1.3], hiten: ['飞天', '用飞天隔着空间斩了过去', 1.4], dragonbone: ['龙骨', '让龙骨把先前吃下的攻击一次吐了出来', 1.1], chain: ['万里锁', '把万里锁从死角甩了过去', 1],
  host: ['宿傩的斩击', '听见宿傩在体内笑了一声，一道斩击从你手上飞了出去', 1.7],
};
const TOOLS = [
  { id: 'yuun', n: '游云', w: 10, t: 10, p: .4, d: '不带术式的三节棍，力气有多大它就有多重。' },
  { id: 'splitsoul', n: '释魂刀', w: 8, t: 10, p: .5, d: '不管对方多硬，刀口都会切在灵魂上。' },
  { id: 'spear', n: '天逆鉾', w: 5, t: 12, p: .6, d: '刀尖碰到的术式会被强制解除。' },
  { id: 'chain', n: '万里锁', w: 9, t: 8, p: .25, d: '只要尾端没人看见，锁链想拉多长就有多长。' },
  { id: 'dragonbone', n: '龙骨', w: 9, t: 8, p: .3, d: '能把吃下的冲击和咒力存起来，再一次放出去。' },
  { id: 'kamutoke', n: '神武解', w: 4, t: 12, p: .45, d: '挥一下就能引下落雷，原本是宿傩的东西。' },
  { id: 'hiten', n: '飞天', w: 4, t: 12, p: .45, d: '能隔着空间斩过去，原本是宿傩的东西。' },
];
const FMOVE = {
  fly: ['1扑脸|扑到你脸上乱啃', '1钻衣领|钻进你的衣领里咬了一口', '2嗡鸣|在你耳边嗡嗡叫个不停，吵得你什么都听不清'],
  g4: ['1卷舌|伸长舌头卷住了你的脚踝', '2坠落|从天花板上掉下来压住了你', '1怪笑|贴着你的后脑勺笑了一声', '2泥爪|用沾满泥的爪子在你背上抓出了三道口子'],
  g3: ['2腹口|张开长满牙的肚子咬了过来', '1掐脖|从背后掐住了你的脖子', '2吐虫|吐出一大团黑虫，糊住了你的眼睛'],
  g2: ['2巴掌|一巴掌把你扇飞了出去', '2酸水|喷出一口酸水，脚下的地面都烧穿了', '1假声|学着你熟人的声音喊你的名字', '3吞咽|张开比门还大的嘴，连人带地面一起咬了下去'],
  g1h: ['2多臂|分出十几条手臂同时抓了下来', '2咬柱|一口咬碎了你身后的柱子', '1潜影|沉进影子里，从你脚边冒了出来', '3横扫|抡起尾巴横扫过来，半排房子跟着倒了下去'],
  g1: ['3重拳|一拳打塌了半层楼', '2尖叫|尖叫一声，你的耳朵里全是血', '1再生|被打碎的半边身子眨眼就长了回来', '3砸落|从高处砸下来，地面裂开了十几米'],
  sg: ['2轰击|抬手就轰穿了三面墙', '2握拳|笑着接住你的拳头，慢慢收紧了手指', '3咒力放出|张嘴吐出一道咒力，你身后的山坡少了一半', 'D未完成的领域|张开还没有完成的领域，你脚下的地面变成了它的肚子'],
  tengu: ['2羽扇|扇了一下羽扇，半座山头跟着你一起飞了出去', '3飞石|让漫山的石头像雨一样砸了下来', '2锡杖|从你眼前消失，锡杖却敲在了你后脑勺上', '4天狗倒|大笑一声，整片林子从根上断开，朝你倒了过来'],
  shuten: ['3铁棒|抡起铁棒砸下来，地面陷成了一口井', '2酒雾|喷出一口烈酒，你眼前的一切都开始打转', '2攥腰|一把攥住你的腰，往嘴边送了过去', '4百鬼|拍开酒坛，身后涌出了一整支鬼的军队'],
  sutoku: ['3血书|咬破舌尖写下一行血字，你的名字跟着烧了起来', '2怨雷|抬手一指，雷顺着你的脊背劈了下来', '2长甲|伸出长长的指甲，隔着袖子划开了你的手臂', 'D白峰|展开领域，四面全是散不开的黑雾，雾里有几百个声音一起在哭'],
  warden: ['3行刑|念完你的罪名，刀跟着落了下来', '2木桩|往地上钉了四根木桩，你的咒力一下子沉了下去', '2铁面|顶着你的攻击走过来，面具后面一声都没有吭', '1传令|抬了抬手，屋顶上又多了一圈人'],
  overseas: ['3骨笛|吹响一截骨笛，你身体里的血跟着往上涌', '2踩影|踩住你的影子，你一步也动不了', '2硬币|弹出一枚硬币，硬币接连穿过了两堵墙', '4献血|划开自己的手掌，把整只手的血全喂给了咒具'],
  noname: ['3一掌|轻轻推出一掌，你退出了半里地', '2看破|只看了一遍，就把你的招式原样还了回来', '4闭眼|闭上眼睛出了一刀，你身后的山壁裂成了两半', '1叹气|叹了口气，说你还差得远'],
  kaizo: ['2扑抱|哭着扑了上来', '2长臂|挥起长得拖地的手臂', '1求救|抓着你的袖子小声喊疼，你的手慢了半拍'],
  kaizoB: ['2包围|从四面八方堵住了你的退路', '3人墙|叠成一堵墙压了下来', '1拖拽|伸出十几只手，一起抓住了你的脚'],
  land: ['3山崩|让整座山坡朝你压了下来', '2地手|从地里伸出手抓住了你的双腿', '1地鸣|让脚下的地面翻了个身，你站都站不稳', '2巨木|拔起一棵老树砸了过来'],
  fingerb: ['3轰坑|张嘴吐出一团咒力，轰出了一个大坑', '2单手|只用一只手就把你按在了地上', '2扫腿|一脚扫过来，整面墙倒了下去', '1狞笑|歪着头笑，慢悠悠地跟在你后面'],
  thug: ['2咒刀|甩出一把淬了咒的刀', '1偷袭|趁你分神从侧面捅了一下', '2铁链|抡着缠满符纸的铁链砸了下来'],
  curser1: ['2埋符|引爆了提前埋好的符，你脚下整片炸开', '2断后路|绕到背后割断了你的退路', '1替身|用替身骗走了你的一拳', '3咒杀|拿着你掉下的一缕头发念完了咒'],
  curserS: ['2拆招|不紧不慢地拆掉了你的每一招', '2攻眼|一出手就冲着你的眼睛来', '3诅咒缠身|把一句咒贴着你的耳朵念完，你的手脚开始不听使唤', '1闲聊|一边打一边和你聊天，刀却越来越快'],
  s3: ['2劈砍|挥刀劈了过来', '1式神|用式神缠住了你的手', '1符纸|扔出一把符纸，炸得你睁不开眼'],
  s2: ['2咒具|用咒具逼得你连退了好几步', '2侧踢|看准空当一脚踢中了你的肋骨', '1落帐|落下一层帐，断了你的退路', '3咒力灌注|把咒力全压进拳头，一拳打在你胸口'],
  s1: ['2连斩|每一刀都砍在最难受的地方', '2预判|早就看穿了你的动作，抢先一步堵死了路', '1简易领域|撑开简易领域，中和掉了你的术式', '3极限输出|拼着手臂裂开，把咒力一次全放了出来'],
  guard: ['2结阵|三个人结成阵势把你围在中间', '2飞箭|一箭射穿了你的袖子', '1封路|关上了院子里所有的门'],
  kokun: ['3掀顶|大笑着把天花板整块掀了下来', '2重拳|抡起拳头砸了过来', '1数数|一边打一边数你还能撑几下'],
  bayer: ['2贴身|不声不响地贴到你身后', '2碎柱|一掌拍碎了你面前的水泥柱', '3七连击|一口气打出七拳，每一拳都落在同一个地方'],
  toji: ['3天逆鉾|用天逆鉾破开了你的防御', '2万里锁|甩出万里锁，刀尖从你背后绕了回来', '2无声|贴到你身前，连脚步声都没有，刀已经抵在了你的喉咙上', '3游云|抡起游云，一棍把你连人带墙打飞了出去', '4释魂刀|抽出释魂刀，一刀切在了你的灵魂上'],
  tojiS: ['2夺刀|抢过一把咒具，几步就踩着墙冲到了你面前', '3重拳|一拳打断了你的刀', '4磨尖的游云|把游云的两头磨尖，直直捅了过来'],
  gojo06: ['3苍|用苍把你脚下的地面整块卷走', '2不可侵|让你的攻击全停在他面前，笑着问你就这点本事', '3赫|指尖亮起红光，打出了人生中第一发赫', '4虚式·茈|额头上还淌着血，笑着把茈推了出来'],
  gojo: ['3赫|抬手就是一发赫', '2苍|用苍绕到你背后，一拳打断了你三根肋骨', '2不可侵|站着没动，你的攻击停在他面前一寸', '4虚式·茈|把苍和赫捏在一起，茈从你身边擦过去，背后的城区空了一大块', 'D无量空处|掀开眼罩，无量空处塞满了你的脑子'],
  geto06: ['3虹龙|放出虹龙撞了过来', '2假想怨灵|让裂口女隔着走廊问了你一句话', '2咒灵群|放出一群咒灵，把四周围得水泄不通'],
  geto07: ['2咒灵群|一口气放出三十只咒灵', '2踏空|踩着咒灵从头顶落了下来', '3虹龙|让虹龙贴着地面横冲过来，山路被犁成了两半'],
  geto17: ['3游云|抡起游云，一棍打断了你的防御', '4极之番·漩涡|把四千多只咒灵压成漩涡轰了过来', '3玉藻前|放出特级假想怨灵玉藻前，整片夜空都暗了下来', '2咒灵群|抬起袖子，咒灵像潮水一样涌了出来'],
  miguel: ['2黑绳|甩开黑绳，你的术式当场乱了套', '3连踢|踩着节拍连踢了你七脚', '2祈祷之歌|唱着祈祷之歌，每踏一步拳头就重一分'],
  nanamiY: ['2七比三|冷着脸一刀砍在你手肘上', '2钝刀|用刀背砸中了你的肩膀', '1算计|叹了口气，把你要走的路全算准了'],
  nanami: ['3七比三|一刀砍在七比三的位置', '3瓦落瓦落|敲碎整面墙，让碎石埋住了你', '2加班|解开领带缠在手上，说从现在起算加班'],
  kusakabe: ['3居合|一刀砍过来，你只听见了归鞘的声音', '2逼角|叹着气把你逼进了死角', '1简易领域|撑开简易领域，站在圈里等你自己撞上来'],
  meimei: ['2大斧|抡起大斧横扫过来', '4神风|让一只乌鸦带着全部咒力撞穿了你的肩膀', '1鸦群|放出鸦群遮住了你的视线'],
  ino: ['2獬豸|拉下面罩，借来獬豸的角追着你扎', '2麒麟|借来麒麟的力量，硬顶着你的攻击往前冲', '1灵龟|踩着灵龟的水流滑到了你背后', '3龙|借来龙的力量轰出了最后一招'],
  maki17: ['2薙刀|用薙刀挑飞了你的武器', '2扫腿|一棍扫断了你的重心', '2投枪|把长枪当标枪掷了过来'],
  maki18: ['3游云|抡起游云砸了下来', '2架刀|抢在你出手之前把刀架到了你脖子上', '2龙骨|用龙骨吃下你的一击，又原样还了回来'],
  makiZ: ['3一刀|连看都没看你一眼，刀已经从你肩上掠过', '3飞踢|一脚把你踢飞了几十米', '4释魂刀|提着释魂刀从正面走过来，你的防御像不存在一样被切开', '2捏刀|徒手捏住你的攻击，五根手指一合就碎了', '1听风|闭着眼睛躲开了你所有的攻击'],
  toge: ['2不许动|喊了一声不许动，你的腿像被钉住了', '2飞出去|让你飞了出去，撞断了两棵树', '3炸裂吧|咳着血喊出炸裂吧，你脚下的地面整片炸开'],
  panda: ['3激震掌|换上大猩猩核，一掌打得你胃里翻江倒海', '2熊掌|一巴掌把你拍出了圈', '1假动作|装作要跑，转身抱住了你的腰'],
  yuta17: ['3里香|身后伸出一只巨手，把你按进了地里', '2挥刀|胡乱挥出一刀，咒力多得把刀都撑裂了', '4失控|哭着喊了一声里香，整片地面同时塌了下去'],
  yuta: ['3里香|带着里香一左一右夹了过来', '2模仿|用你的术式把你打飞了出去', '2咒言|喊了一声停下，你的膝盖当场砸在地上', 'D真赝相爱|展开真赝相爱，随手拔起一把刀就是一种新的术式', '1反转术式|用反转术式长好了伤口，刀却一刻没停'],
  rika: ['2弹指|用一根手指把你弹出了操场', '3掀楼|尖叫着把整栋教学楼掀掉了一角', '3攥紧|把你攥在手心里，越攥越紧'],
  yujiA: ['2径庭拳|一拳打过来，第二下冲击比拳头晚了半拍', '2课桌|抓起一张课桌砸了过来', '2飞踢|踩着墙跳起来，一脚踢在你脸上'],
  yujiB: ['4黑闪|打出一记黑闪，你胸口的防御整片碎开', '1硬扛|顶着你的攻击一步没退', '2径庭拳|一拳接着一拳，冲击总比拳头晚半拍'],
  yujiC: ['3灵魂打击|一拳打在你的灵魂上', '3穿血|合掌射出一道穿血', '4连续黑闪|连着打出好几记黑闪，空气里全是黑色的火花', '3解|学着宿傩的样子抬起手，一道解切了过来'],
  megumi: ['2玉犬|让玉犬咬住了你的小腿', '2鵺|让鵺带着电俯冲下来', '2大蛇|让大蛇从影子里窜出来卷住了你', '1虾蟆|让虾蟆的舌头缠住了你的手'],
  megumiB: ['D嵌合暗翳庭|展开还没完成的领域，你脚下全成了影子', '2潜影|从你的影子里钻出来捅了一刀', '3满象|让满象砸下来，大水冲得你睁不开眼', '2玉犬·浑|让玉犬·浑一爪撕开了你的防御'],
  nobara: ['2飞钉|一锤把钉子敲进了你的膝盖', '2簪|让你身后的钉子一起炸开', '1挑衅|拿锤子指着你，说今天就拿你练手'],
  nobaraA: ['3共鸣|拿你的血钉进稻草人，疼得你跪了下去', '2簪|让埋在地上的钉子一起炸开', '2飞钉|一口气敲出五根钉子，封死了你的退路'],
  todo: ['2不义游戏|拍了一下手，你的拳头打在了自己人身上', '3飞膝|一记飞膝撞在你脸上，嘴里还喊着高田酱', '2假拍|抬手作势要拍，你刚躲开就挨了一拳', '4黑闪|闭上眼睛想着高田酱，打出了一记黑闪'],
  kamoN: ['2血箭|让血箭拐着弯追了过来', '2赤鳞跃动|催动赤鳞跃动，一掌推在你胸口', '1赤缚|用血绳捆住了你的手脚', '3苅祓|把血压成圆刃，贴着地面切了过来'],
  miwa: ['3居合|守着简易领域拔了刀', '1发抖|手抖个不停，刀尖却没有偏', '2抢步|咬着牙冲上来砍了一刀'],
  mai: ['3第七发子弹|打空了六发子弹，第七发还是响了', '2点射|隔着两百米连开三枪，枪枪冲着关节', '1转移|打完就换地方，你根本找不到她在哪里'],
  momo: ['2镰异断|骑着扫帚绕到高处，风刃一道接一道落下来', '1掠过|骑着扫帚贴着你的头皮飞了过去', '1报信|在天上把你的位置喊给了所有人'],
  mechamaru: ['3大祓炮|张开嘴，一道咒力炮贴着你的头皮飞了过去', '2推力加算|打开手肘的推进器，一拳把你推出了二十米', '1剑山盾|竖起带刺的盾，你的拳头先见了血'],
  mahitoA: ['3无为转变|伸手来碰你的脸，指尖只差了一点', '2改造人|把一个活人捏成炮弹扔了过来', '2刀刃手|把手臂变成了一排刀刃', '1变形|把自己压成一张纸，从你的刀底下滑了过去'],
  mahitoB: ['2刀刃手|把手臂变成了一排刀刃', 'D自闭圆顿裹|展开了0.2秒的自闭圆顿裹', '4遍杀即灵体|变成遍杀即灵体，身体硬得像铁', '3多重魂·拨体|把几个灵魂捏在一起，射出了一股由人脸组成的浪', '3黑闪|笑着打出了一记黑闪'],
  mahitoC: ['2摸脸|笑嘻嘻地伸手来摸你的脸', '2分身夹击|分成两半从两边绕了过来', '2细刃|把手指拉成细刃，从你耳边划了过去'],
  jogo: ['2火山口|在墙上开出火山口，火柱迎面喷了过来', '2火砾虫|让火砾虫在你耳边炸开', '4极之番·陨|把一块燃烧的巨岩从天上拽了下来', 'D盖棺铁围山|展开盖棺铁围山，你的头发当场着了火', '3熔岩掌|一掌按过来，地面化成了岩浆'],
  hanami: ['2树根|让树根从你脚下穿了出来', '2咒之种子|把花苞种进你的伤口，咒力被一点点吸走', '4供花|把左肩的花对准你，整片森林的咒力一起轰了过来', '1花田|让你脚边开满了花，你的斗志一下子散了', 'D朵颐光海|展开朵颐光海，你脚下的花海开始吃你的力气'],
  dagon: ['3死累累涌军|放出数不清的鱼把你埋在了下面', '2海水|一拳砸在你肚子上，海水跟着灌了进来', 'D荡蕴平线|展开荡蕴平线，海浪里的式神怎么杀都杀不完', '2水幕|用水幕卷住你，往石头上砸了下去'],
  haruta: ['2偷刺|笑着一剑刺进了你的大腿', '1奇迹|眼角的花纹少了一道，你的刀莫名其妙砍偏了', '2剑柄上的手|松开剑，剑柄上的手自己握着剑追了上来'],
  juzo: ['2斧劈|抡起斧头劈在你的肩膀上', '1量尺寸|绕着你量了一圈，说你的肋骨适合做衣架', '2冲撞|张开双臂把你撞进了墙里'],
  awasaka: ['2颠倒|故意吃了你最重的一击，像被挠了一下', '2磨拳|贴上来一拳一拳慢慢磨你', '1嘲笑|掸了掸灰，问你是不是没吃饭'],
  ogami: ['3降灵术|把一个死人叫了回来，让他替自己动手', '1念珠|捻着念珠，躲在孙子身后不肯出来', '2挡刀|把孙子推到你面前挡了一刀'],
  hopper: ['2啃咬|张开大嘴一口咬了过来', '2四臂|四只手一起挥拳，自称很聪明', '1跳跃|一跳就蹦到了你头顶上'],
  eso: ['4翅王|展开背后的血翅，毒血从四面追了过来', '2朽|发动了朽，你沾到血的地方开始发黑', '1捂背|捂着后背转过身，瞪得你后颈发凉'],
  kechizu: ['2毒血|张嘴吐出一大口毒血', '2撞击|顶着一身厚皮直直撞了过来', '1喊哥哥|喊着哥哥，抱住了你的腿'],
  choso: ['3穿血|合掌压缩血液，穿血在你腰侧开了个洞', '3超新星|让悬在四周的血珠同时炸开', '2赤鳞跃动|脸上的血纹亮了起来，一拳打碎了你的防御', '2血刃|把血凝成短刀，贴着你的喉咙划了过去'],
  kenjaku: ['2咒灵群|放出几十只咒灵，自己绕到了你背后', '3反重力机构|抬手压下重力，你整个人陷进了地板', 'D胎藏遍野|展开没有外壳的领域，四周的楼一起往下塌', '4极之番·漩涡|把咒灵压成漩涡，贴着你的脸放了出去', '1闲聊|一边躲一边和你讲起几百年前的事'],
  kenjakuX: ['3反重力机构|抬手压下重力，你整个人陷进了地板', 'D胎藏遍野|展开没有外壳的领域，四周的楼一起往下塌', '2上一具身体|用上一具身体留下的术式，逼得你退到了墙角', '1闲聊|一边躲一边和你讲起几百年前的事'],
  kenjakuT: ['2接梗|一边接高羽的梗，一边放出咒灵挡住你', '3反重力机构|收起笑容，压下了成倍的重力', '1捧场|笑得直不起腰，却还是躲开了你的刀'],
  uraume: ['3霜凪|吐出一口寒气，你的半边身子没了知觉', '3直瀑|让冰柱从头顶砸了下来', '2冰刃|踩着冰面滑到你身后，把冰锥刺了进来', '1反转术式|用反转术式长好断掉的手臂，连眉头都没皱'],
  sukuna15: ['3解|随手挥出一片斩击', '2拎人|用一根手指勾着你的衣领，把你扔过了两条街', '4开|拉开弓的架势，火光照亮了半个涩谷', 'D伏魔御厨子|展开伏魔御厨子，一百四十米之内的一切都被切成了粉末'],
  sukuna: ['4斩断世界的斩击|一道斩击把空间连你一起切开', 'D伏魔御厨子|展开伏魔御厨子，两百米之内没有一样完整的东西', '2一脚|夸了你一句，随后一脚把你踢得贴在了石壁上', '3捌|把手按在你肩上，捌照着你的硬度切了下去', '4开|拉开弓的架势，火焰吞掉了眼前的一切'],
  sukunaW: ['3四臂|四条手臂同时出拳', '3解|一道解擦着你的脖子过去，身后的楼整整齐齐滑了下来', '1反转术式|用反转术式长好手臂，咧嘴笑了', '4斩断世界的斩击|念完咒词，把空间连你一起切开', '2神武解|抬起神武解，雷从天上直劈下来'],
  mahoraga: ['3适应|转动头顶的法阵，你刚才那招再也没有用了', '4退魔之剑|挥起退魔之剑把看台劈成了两半', '3重拳|一拳砸下来，整个场子往下陷了一尺'],
  naoya: ['2投射咒法|快得只剩下残影，一掌拍得你僵住了一秒', '2踹臂|一边骂人一边踹断了你的手臂', '3叠加加速|连着几秒不停加速，拳头从你看不见的方向打了过来', '2藏刀|从袖子里甩出一把短刀，扎进了你的肩膀'],
  naoyaC: ['4三倍音速|以三倍音速撞了过来', 'D时胞月宫殿|展开时胞月宫殿，你动一下，身体就裂开一寸', '1蜕壳|蜕掉外壳，从里面探出了一张你认识的脸', '3掠空|擦着你飞过去，身后的云都被切成了两半'],
  amai: ['2糖棍|变出一根大糖棍抡了过来', '1糖浆|把糖浆泼在地上，粘住了你的鞋底', '1挡路|抖着腿挡在路中间，就是不肯让开'],
  haba: ['2直升机|转着头发当螺旋桨，从半空撞了下来', '2高空抛人|抓着你的衣领飞到高处，松开了手', '1旋风|把头发转得更快，沙子全刮进了你眼里'],
  hanyu: ['2喷气俯冲|像喷气机一样拖着尾焰俯冲过来', '2尾焰|掉过头，用尾焰烧着了你的外套', '1盘旋|绕着你一圈一圈地飞，你根本追不上'],
  remi: ['2蝎尾|甩开蝎尾一样的长辫刺了过来', '1诱骗|装作求救，把你引进了死胡同', '2缠绕|用辫子缠住你的脖子往后拖'],
  hari: ['2尖刺|把一整排尖刺推到了你面前', '2针雨|让尖刺从头顶落了下来', '1堵门|用尖刺封死了出口'],
  hazenoki: ['2牙齿手雷|吐出一颗牙，在你脸前炸开', '3断臂|扔出自己的手臂，整层楼都塌了', '1反转术式|晃了晃炸没的手臂，转眼又长了出来', '4眼球|抠出自己的眼球弹了过来，爆炸把夜空照得通亮'],
  reggie: ['2菜刀|烧掉一沓收据，十几把菜刀一起飞了过来', '3卡车|让一辆两吨卡车砸在了你头上', '1两天一夜|烧掉旅馆的收据，体力一下子全回来了', '4再契象|把剩下的收据一次烧光，天上掉下来的东西堆成了一座山'],
  higuruma: ['D诛伏赐死|敲响法槌，你的术式被当庭没收', '2法槌|把法槌变得比人还高，横着抡了过来', '4处刑人之剑|握着处刑人之剑走近，碰到就是死', '1辩论|慢条斯理地指出了你话里的三处漏洞'],
  charles: ['2读分镜|提前一秒看到你的动作，笔尖已经等在那里', '2G笔|把巨大的G笔扎向你的胸口', '1热血台词|大喊了一句漫画里的台词，动作忽然快了一倍'],
  kashimo: ['3落雷|把电荷种在你身上，一道落雷从背后劈了下来', '2长棍|用长棍连戳三下，你的手脚全麻了', '2带电的拳头|贴上来连打十几拳，每一拳都带着电', '4满地惊雷|让四周的积水全带上了电，半边天都亮了'],
  ryu: ['4花岗冲击|一炮轰平了你身后的整条街', '2追踪弹|把咒力拆成十几束，拐着弯追了上来', '2重拳|咬着烟一拳砸过来，你的骨头都在响'],
  uro: ['3宇守罗弹|一掌拍碎空间，冲击全灌进了你体内', '2扭转天空|抓住天空一扯，你的拳头打在了自己脸上', '1披天|把天空披在身上，从你眼前消失了'],
  dhruv: ['3轨迹|让式神绕着你飞了一圈，那条轨迹开始往里收紧', '2双式神|放出两只式神前后夹击', '1俯视|坐在式神背上俯视着你，一句话也不说'],
  kurourushi: ['2虫潮|放出一整片蟑螂的海', '3烂生刀|一刀砍中你，伤口里有东西在爬', '1孤雌生殖|掉了半边身子，断口里又爬出了一只新的'],
  yorozu: ['2虫铠|穿上虫铠撞断了你的刀', '3液态金属|让液态金属从脚下刺了上来', 'D三重疾苦|搓出一颗完美的球，朝你推了过来', '1告白|聊起宿傩就停不下来，手上的攻击却一下没停'],
  takaba: ['1没事人|被你打飞之后裹着绷带又回来了，还给你拿了一碗面', '3吐槽|一巴掌把你抽上了天，你在半空看见了赞助商的名字', '2冷笑话|讲了一个冷笑话，你愣在原地忘了出手'],
  fuji1: ['2式神|祭起式神从两边包抄过来', '2削发|一刀削掉了你的发髻', '1念咒|念起冗长的咒词，周围的风一点点停了下来'],
  gokyo: ['3车轮战|五个人轮番上阵，一刻都不让你喘气', '2长枪|一枪挑断了你的护臂', '2合围|从五个方向同时压了上来'],
  ashiya: ['2守圈|站在圈子里等你自己撞上刀口', '3拔刀|手腕一翻，你的袖子整整齐齐断成了两截', '1指点|一边打一边告诉你哪一步走错了'],
  rashomon: ['2长发|从梁上垂下长发勒住了你的脖子', '2扔下|把你从城门顶上扔了下去', '1啃骨|蹲在梁上啃着骨头，把骨头渣吐到了你脸上'],
  ikiryo: ['2唤名|贴着你的耳朵念出了你的名字', '3烟手|让满屋子的香炉一起翻倒，烟里全是手', '1哭泣|站在帐子外面哭，哭得你手脚发软'],
  ekiki: ['2病气|对着你咳了一口气，你眼前一阵发黑', '2扑压|几只一起扑上来按住了你的手脚', '1高热|摸了摸你的额头，你当场烧了起来'],
  hoso: ['3棺木|落下一口棺材把你关了进去', '4数三声|压上石碑开始数数', '2痘疹|抬手一指，你胳膊上冒出了一片红疹'],
  nagaya: ['2关门|一声长叹，整座宅子的门同时关上', '3毒酒|把毒酒灌到了你嘴边', '2吟诗|吟起临死前写的那首诗，你脑子里全是哭声'],
  gojoE: ['2不可侵|连眼睛都没睁，你的刀停在了半寸之外', '3苍|用苍把整座院子卷成了一团', '3赫|指尖亮起一点红光，城墙上多了一个大洞', 'D无量空处|睁开六眼，无量空处罩住了你'],
  zeninE: ['3八种式神|让八种式神从影子里一起涌了出来', '2贯牛|让贯牛从百步之外直撞过来', '2脱兔|放出成千上万只兔子，把你埋在了下面', '3满象|让满象踏平了半边院子'],
  tsujigiri: ['3拔刀|在擦肩而过的一瞬间拔了刀', '1等候|站在桥中间等你先动', '2撩刀|反手一刀撩向你的下巴'],
  dojo: ['2木刀|一木刀敲在你的手腕上', '1喝声|大喝一声，你的脚步先乱了', '2突刺|一记突刺停在你喉咙前面'],
  sekiga: ['2列阵|举着断旗一排一排压了上来', '3箭雨|同时松开弓弦，几百支看不见的箭落了下来', '1喊杀|在雾里齐声喊杀，你分不清哪个方向是真的'],
  kamoM: ['3压寺|擦干净手上的血，抬手让整座寺院往下一沉', '2罐中子|拿罐子里的东西当盾牌，笑着看你犹豫', '3穿血|让血快过了声音，打穿了你的手掌', '1闲谈|问你想不想看看罐子里还剩几个孩子'],
  kamoG: ['2血箭|从三个方向射来血箭', '1赤缚|用血绳套住了你的脚', '2围堵|骑着马堵住了山路的两头'],
  samurai: ['2铁棍|抡起一根铁棍，招式还是砍人的招式', '1摸刀|伸手去摸腰间，摸了个空，抬脚就踢了过来', '2拼命|不要命地撞进了你怀里'],
  saigoG: ['2冲锋|齐声喊着冲锋从田埂上压了过来', '2齐射|端起生锈的枪，朝你放了一排', '1军歌|唱着军歌，一步一步往前走'],
  kidold: ['2鬼打墙|用孩子的声音笑了一下，走廊忽然变得没有尽头', '1点名|叫出你的学号，你不由自主答了一声到', '3老手|收起孩子的表情，一出手就是几十年的功夫'],
  tsurugi: ['3跨步|提着刀一步就跨到了你面前', '3连斩|眨眼之间砍出了七刀', '1听声|歪着头听了听，躲开了你还没打出来的拳'],
  yuka: ['3满象|让满象和玉犬一起从影子里冲了出来', '2鵺|让鵺带着电扑了下来', '4魔虚罗|擦掉鼻血，抬起双拳念完了布瑠之言'],
  oski: ['3重拳|一拳把会议桌和你一起打进了墙里', '2肘击|不躲不闪，顶着你的攻击压了上来', '2摔投|抓住你的脚踝，抡起来砸在了地上'],
  cross: ['2重力翻转|一句话没说，你身边的重力忽然翻了个方向', '3落地|从半空落下来，脚底踩碎了整片地砖', '1警告|抬手指了指你脚下的线，意思是别再往前'],
  maru: ['2时间放慢|让时间在你身边慢了半拍', '3重力|把重力拧成一股，将你按进了地面', '3调和|抬起手，你放出去的咒力全部掉头飞了回来'],
  dabra: ['4光|抬起手，一道光削平了远处的山头', '3瞬步|一步走到你面前，你连他怎么来的都没看清', '2威压|往前走了一步，你的膝盖先弯了下去'],
};
const PURGE = {
  yuta: '4反转外放|把正能量灌进你的身体，碰到的地方像蜡一样往下淌',
};
const NODES = {
  nara1: {
    date: '天平九年，737年', n: '天花大疫', sky: ['#7A2A1C', '#D9A24E', '#F2CE8A'], old: 1,
    in: '天花从西边一路烧进平城京，藤原家的四兄弟接连病死。街上的人都说，这是长屋王在索命。',
    cast: { A: ['tengen', 'gyoki', 'kenjaku'], B: ['kenjaku'], C: ['gyoki', 'tengen'] },
    ev: [
      { id: 'n1', n: '驱疫', s: 'AC', w: 12, t: 5, d: '坊里每天都有人被抬出去烧。你跟着送水的僧人进了一间锁着门的屋子，床边蹲着好几只疫鬼。', foe: ['ekiki', 'g3', 'g2'], kill: 1 },
      { id: 'n2', n: '疱疮之灵', s: 'A', w: 10, t: 10, lv: [6, 99], d: '害死半座城的东西在佛塔底下现了形。它抬手落下一口棺材，开始数数。', foe: ['hoso'], big: 1, kill: 2, flag: '在天平年间提前祓除了疱疮的咒灵', win: '石碑裂成两半，城里的高烧在同一天夜里退了下去。活下来的人跪在街上，不知道该谢谁。' },
      { id: 'n3', n: '长屋王邸', s: 'A', w: 9, t: 8, lv: [5, 99], d: '长屋王被逼死的宅子空了八年，夜里总有人听见里面在吟诗。朝廷派你进去看看他还在不在。', foe: ['nagaya', 'ikiryo'], kill: 2 },
      { id: 'n4', n: '吃下瘟疫', s: 'B', tag: ['curse'], w: 16, t: 7, d: '全城的恐惧都流向同一个地方。你张开嘴，一条街一条街地吃了过去。', up: { cap: 1, out: 1 } },
      { id: 'n5', n: '卖符', s: 'B', no: ['curse'], w: 12, t: 4, d: '你在东市卖驱疫的符，一张换一斗米。符没有用，咒是真的，有个术师顺着符上的咒力找到了你的摊子。', foe: ['s3', 's2', 'fuji1'], kill: 1 },
      { id: 'n6', n: '抬水', s: 'C', w: 10, t: 4, d: '你每天挑二十担水送到病坊门口，自己却一直没有染病。行基说这是福报，也可能是别的什么。', up: { body: 1 }, rel: { gyoki: 1 } },
    ],
  },
  nara2: {
    date: '天平胜宝四年，752年', n: '大佛开眼', sky: ['#8A3B1C', '#E8B84E', '#FFE0A0'], old: 1,
    in: '东大寺的大佛开眼那天，天元坐在人群最后面，给围过来的术师讲什么事不能做。盘星教的第一批信徒就从这些人里来。',
    cast: { A: ['tengen', 'kenjaku'], B: ['kenjaku'], C: ['tengen'] },
    ev: [
      { id: 'n7', n: '听天元讲法', s: 'ABC', w: 11, t: 7, d: '天元讲的道理都很朴素，不许拿咒术欺负人，也不许拿它换钱。散场之后你留了下来，学会了怎么让一层结界自己立住。', up: { ctl: 1 }, rel: { tengen: 1 }, give: 'veil' },
      { id: 'n8', n: '守大佛', s: 'A', w: 11, t: 6, d: '想吃香火的东西从四面八方爬向大佛，南门归你守。', foe: ['g2', 'g1h', 'g1', 'sg'], kill: 1 },
      { id: 'n9', n: '和羂索论道', s: 'ABC', w: 9, t: 8, d: '有个术师和天元争了一下午，他觉得咒力应该有更好的用法。散场以后他叫住你，说自己叫羂索。', up: { ctl: 1 }, rel: { kenjaku: 1 } },
      { id: 'n10', n: '第一条教规', s: 'BC', tag: ['cult', 'curser'], w: 14, t: 5, d: '有人开始说天元是神。你在纸上写下第一条教规，抬起头来，底下已经跪了三十几个人。' },
      { id: 'n11', n: '夜路', s: 'C', w: 9, t: 3, d: '看完大佛回家的路上，前面那盏灯笼一直和你保持着十步的距离。', foe: ['g4', 'g3', 'ekiki'], kill: 1 },
      { id: 'n12', n: '偷吃香火', s: 'B', tag: ['curse'], w: 12, t: 6, d: '大佛脚下的香火味让你走不动路，守南门的术师已经看见你了。', foe: ['s3', 's2', 's1'], kill: 2 },
    ],
  },
  heian1: {
    date: '平安时代', n: '平安京', sky: ['#3A1030', '#C2452F', '#F08A4B'], old: 1,
    in: '平安京入夜之后没有灯，罗生门底下堆着没人收的尸体。全国最能打的术师都挤在这座城里，藤原北家每个月都在收人。',
    cast: { A: ['uro', 'ashiya', 'yorozu', 'genshin', 'angel'], B: ['uraume', 'kenjaku', 'yorozu', 'sukuna'], C: ['ashiya', 'genshin', 'uro'] },
    ev: [
      { id: 'e1', n: '罗生门', s: 'AC', w: 11, t: 6, d: '罗生门的二楼住着一只鬼，平时专拔死人的头发，今晚它看上了活人的。', foe: ['rashomon', 'g2', 'g3'], kill: 1 },
      { id: 'e2', n: '藤原家的考校', s: 'A', w: 10, t: 7, d: '藤原北家开出重赏招揽术师，考校的办法很简单，在院子里打一场，站着的人留下。', foe: ['fuji1', 'gokyo', 'uro'], kill: 0, rel: { uro: 1 } },
      { id: 'e3', n: '拜师芦屋贞纲', s: 'AC', w: 11, t: 8, d: '芦屋贞纲在城外收徒弟，不问出身也不收钱，只教一种保命的本事。你在他的院子里站了三个月，终于撑开了自己的第一个圈。', give: 'simple', rel: { ashiya: 1 } },
      { id: 'e4', n: '贵人的生灵', s: 'A', w: 9, t: 6, d: '左大臣的女儿夜夜惊叫，僧人说是别家夫人的生灵找上了门。你守到丑时，帐子外面站着一个没有影子的女人。', foe: ['ikiryo', 'g1'], kill: 1 },
      { id: 'e5', n: '咒杀的生意', s: 'B', no: ['curse'], w: 13, t: 6, d: '有位大人想让政敌病死，出的价钱够你吃十年。你在对方宅子底下埋了人偶，刚起身就被护院的术师发现了。', foe: ['fuji1', 's1', 's2'], kill: 1 },
      { id: 'e6', n: '百鬼夜行', s: 'B', tag: ['curse'], w: 15, t: 7, d: '你跟着百鬼的队伍穿过一条大路，最前面那位你不敢抬头看。天亮时队伍散了，你身上沾满了别人的咒力。', up: { out: 1, cap: 1 } },
      { id: 'e7', n: '鸟边野', s: 'C', w: 10, t: 3, d: '你替人把尸首送去鸟边野，回来的路上发现空推车越来越重。', foe: ['fly', 'g4', 'g3'], kill: 1 },
    ],
  },
  heian2: {
    date: '平安时代', n: '讨伐两面宿傩', sky: ['#4A0E0E', '#C8231C', '#FF6A3C'], old: 1,
    in: '藤原北家下令讨伐两面宿傩。乌鹭亨子带着日月星进队先动了身，五虚将跟在后面，出城那天满街的人都来送行。',
    cast: { A: ['uro', 'ashiya', 'angel', 'yorozu'], B: ['uraume', 'sukuna', 'kenjaku', 'yorozu'], C: ['uro', 'genshin'] },
    ev: [
      { id: 'e20', n: '放下刀', s: 'A', own: 1, w: 1, t: 10, turn: 'B', up: { fight: 1 }, rel: { uraume: 1, sukuna: 'use' }, flag: '放下刀，投到了两面宿傩门下', d: '你把刀插在地上，绕过讨伐队走到了山谷的另一头。里梅看了你很久，递过来一把切肉的刀，说厨房正好缺一个人。' },
      { id: 'e8', n: '随军进山', s: 'A', w: 11, t: 10, lv: [6, 99], d: '队伍走进山谷的时候，鸟忽然全飞走了。宿傩坐在高处吃东西，里梅站在他身边，先朝你们看了过来。', foe: ['uraume'], big: 1, kill: 2, ally: ['uro', 'ashiya'], win: '里梅退回宿傩身边，袖子上裂开一道口子。宿傩看完了全程，挥挥手放你下了山，那天只有你一个人走出了山谷。' },
      { id: 'e9', n: '迎战宿傩', s: 'ABC', w: 8, t: 12, lv: [9.5, 99], d: '日月星进队和五虚将都已经倒下，山谷里只剩你还站着。宿傩放下手里的碗，活动着四条手臂站了起来，整座山的鸟兽同时开始逃命。', foe: ['sukuna'], big: 1, kill: 3, ally: ['uro', 'ashiya', 'angel'], flag: '在平安时代正面击败了两面宿傩', win: '宿傩摸着胸口那道裂到腰间的伤放声大笑，说活到今天，你是第一个。他带着里梅往深山里走，山谷里的雷一直响到天亮。' },
      { id: 'e10', n: '收尸', s: 'AC', w: 11, t: 5, lv: [0, 8], d: '你赶到的时候，山谷里已经没有站着的人。你挖了三天坑，把还认得出脸的都埋了，乌鹭亨子坐在旁边，一句话也没有说。', up: { body: 1 }, rel: { uro: 1 } },
      { id: 'e11', n: '宿傩的厨房', s: 'B', w: 12, t: 8, d: '你投到宿傩门下，里梅让你劈柴烧水，嫌你的刀工太差。半个月之后，你切出来的东西总算上得了宿傩的桌子。', up: { fight: 1 }, rel: { uraume: 1, sukuna: 1 } },
      { id: 'e12', n: '山谷里的兵器', s: 'BC', no: ['curse'], w: 9, t: 6, d: '两支队伍的兵器散了一山谷。你挑走最好的几件，半路上撞见了另一个来捡东西的人。', foe: ['curser1', 's2', 'thug'], kill: 1 },
      { id: 'e13', n: '他从山上走过', s: 'B', tag: ['curse'], w: 12, t: 7, d: '宿傩从你的山头上走过去，满山的咒灵全趴在地上。等脚步声远了你才敢动，那股咒力的流法已经刻在你脑子里了。', up: { ctl: 1, out: 1 } },
    ],
  },
  heian3: {
    date: '平安时代，十一月', n: '新尝祭', sky: ['#2A0F2E', '#8C2A4A', '#E07A5F'], old: 1,
    in: '朝廷打不过宿傩，干脆把他当成保佑丰收的神请进宫里。新尝祭那天宿傩坐在最上席，里梅站在身后，满殿贵族没有一个敢抬头。',
    cast: { A: ['uro', 'yorozu', 'angel', 'ashiya'], B: ['uraume', 'sukuna', 'kenjaku', 'yorozu'], C: ['genshin', 'ashiya'] },
    ev: [
      { id: 'e14', n: '万闯进大殿', s: 'ABC', w: 11, t: 8, d: '万从廊下冲进来抱住宿傩的头，说别怕，有她在。里梅的冰和宿傩的斩击一起落到她身上，她倒在血里，脸上还在笑。', rel: { yorozu: 1 } },
      { id: 'e15', n: '守殿门', s: 'A', w: 12, t: 7, d: '你负责守着殿门，里面的人不许出来，外面的人不许进去。先动手的是外面的人。', foe: ['fuji1', 'gokyo', 'yorozu'], kill: 1 },
      { id: 'e16', n: '敬酒', s: 'ABC', w: 5, t: 12, lv: [7, 99], d: '轮到你上前敬酒。宿傩接过杯子看了一眼，抬起了一根手指，大殿的柱子齐刷刷断成两截。', foe: ['sukuna'], kill: 3, flag: '在新尝祭上接住了宿傩的斩击', win: '宿傩看着你手上那道没有断开的伤，把杯里的酒喝了，让里梅给你添了一双筷子。' },
      { id: 'e17', n: '唐果子', s: 'B', w: 10, t: 8, d: '羂索坐在你旁边吃唐果子。他说这些贵族过几百年都会变成土，宿傩不会，你也可以不会。', up: { eff: 1 }, rel: { kenjaku: 1 } },
      { id: 'e18', n: '宫墙外的誓言', s: 'AC', w: 9, t: 7, d: '有个术师站在宫墙外面看着殿里的灯火，说总有一天要把堕天烧得一点不剩。你陪她站到了后半夜。', up: { ctl: 1 }, rel: { angel: 1 } },
      { id: 'e19', n: '宫门外的粥', s: 'C', w: 9, t: 3, d: '宫里办祭典，宫门外施粥。你排了两个时辰的队，听见墙里面忽然一点声音都没有了，排在你后面的人也不见了。', foe: ['g4', 'g3', 'ikiryo'], kill: 1 },
    ],
  },
  edo1: {
    date: '江户初年，庆长年间', n: '御前比武', sky: ['#0E3A5C', '#5FA3C7', '#BFE0EC'], old: 1,
    in: '五条家主和禅院家主要在御前比武。一个带着六眼和无下限，一个藏着谁也没见过的第十种式神，各家的术师都赶来看这一场。',
    cast: { A: ['gojoE', 'zeninE'], B: ['kenjaku'], C: ['gojoE', 'zeninE'] },
    ev: [
      { id: 'd1', n: '跳进赛场', s: 'ABC', w: 9, t: 12, lv: [8.5, 99], d: '禅院家主把魔虚罗叫了出来，五条家主的无下限在第三刀被劈开，半边看台塌进了坑里。你跳进场子，站到了那只法阵前面。', foe: ['mahoraga'], big: 1, kill: 3, ally: ['gojoE', 'zeninE'], flag: '在御前比武里击败魔虚罗，两位家主都活了下来', win: '法阵停止转动，魔虚罗轰然倒地，震得城墙上的瓦片往下掉。两位家主浑身是血地坐在地上，谁也不肯先认输。' },
      { id: 'd2', n: '看台', s: 'ABC', w: 10, t: 7, d: '你在看台上从清晨看到正午，最后一声巨响过后，场子中间只剩一个大坑，两位家主同归于尽。你把每一招都记在了心里。', up: { ctl: 1, fight: 1 } },
      { id: 'd3', n: '替禅院家试招', s: 'AC', w: 9, t: 7, d: '禅院家主缺一个陪练，能在他手下站过一炷香的人赏银百两。', foe: ['s1', 'zeninE', 'dojo'], kill: 0, rel: { zeninE: 1 } },
      { id: 'd4', n: '暗杀家主', s: 'B', no: ['curse'], w: 12, t: 8, d: '有人出了一箱黄金，要五条家主在比武之前就倒下。你趁着月色翻进了别院。', foe: ['guard', 'guard', 'gojoE'], kill: 2 },
      { id: 'd5', n: '辻斩', s: 'AC', w: 9, t: 5, d: '江户城外夜里总有人被砍，凶手不要钱，只试刀。你故意一个人走过了那座桥。', foe: ['tsujigiri', 'g2', 'g3'], kill: 1 },
      { id: 'd6', n: '关原的雾', s: 'ABC', w: 9, t: 6, d: '关原死了好几万人，几年过去，雾里还能听见喊杀声。路过的商队凑钱请你走一趟。', foe: ['sekiga', 'g1h', 'g2'], kill: 1 },
      { id: 'd7', n: '落武者的怨气', s: 'B', tag: ['curse'], w: 13, t: 7, d: '战败的武士死在各处的山沟里，没有人收殓。你沿着山道一路吃过去，身上长出了铠甲一样的硬壳。', up: { body: 1, cap: 1 } },
    ],
  },
  edo2: {
    date: '江户初年，仙台藩', n: '仙台的大炮', sky: ['#123C4A', '#4FA39A', '#B5E2D4'], old: 1,
    in: '仙台藩有个叫石流龙的术师，咒力放出来像大炮，藩主拿他一个人当一座炮台用。他什么都有了，还是觉得没吃饱。',
    cast: { A: ['ryu'], B: ['kenjaku', 'ryu'], C: ['ryu'] },
    ev: [
      { id: 'd8', n: '挑战石流龙', s: 'ABC', w: 12, t: 10, lv: [7, 99], d: '石流龙叼着烟杆坐在城墙上，听说你也算能打，立刻站了起来，问你能不能让他吃到饱。', foe: ['ryu'], big: 1, kill: 1, rel: { ryu: 1 }, win: '半面城墙没了。石流龙躺在缺口里笑，说这一顿还不错，可惜算不上甜点。' },
      { id: 'd9', n: '塌掉的矿山', s: 'AC', w: 10, t: 6, d: '藩里的矿山塌了，底下埋着几百个人，也埋着几百个人的怨气。', foe: ['g1h', 'g1', 'g2', 'sekiga'], kill: 1 },
      { id: 'd10', n: '踢馆', s: 'AC', w: 10, t: 5, d: '城下町有七家道场，你从街头打到街尾，最后一家的馆主已经在门口等你了。', foe: ['dojo', 'tsujigiri', 's1'], kill: 0, up: { fight: 1 } },
      { id: 'd11', n: '走私咒具', s: 'B', no: ['curse'], w: 11, t: 6, d: '你把一船咒具从长崎运到仙台，码头上等着你的除了买家，还有藩里的术师。', foe: ['s2', 's1', 'ryu'], kill: 2 },
      { id: 'd12', n: '炮声底下', s: 'B', tag: ['curse'], w: 12, t: 7, d: '石流龙的炮声一响，全城的人都在发抖。你趴在城下的水沟里，吃得一天比一天胖。', up: { cap: 1, out: 1 } },
      { id: 'd13', n: '夜里的渔船', s: 'C', w: 9, t: 3, d: '你跟着船出海，网里捞上来一个会说话的东西。', foe: ['g4', 'g3', 'g2'], kill: 1 },
    ],
  },
  edo3: {
    date: '约四百年前', n: '鹿紫云一', sky: ['#1A2B4F', '#3FA7B5', '#A6F0E8'], old: 1,
    in: '鹿紫云一已经老了，全天下还是没有一个人能让他站不稳。有个额头带缝合线的人到处替他找对手，今年这份名单上有你。',
    cast: { A: ['kashimo', 'ryu'], B: ['kenjaku', 'kashimo'], C: ['kashimo', 'kenjaku'] },
    ev: [
      { id: 'd14', n: '羂索的推荐', s: 'ABC', w: 16, t: 10, lv: [6.5, 99], d: '羂索把你推荐给了鹿紫云一。老人扛着长棍站在雨里，头顶的云压得很低，他问你怕不怕打雷。', foe: ['kashimo'], big: 1, kill: 2, rel: { kashimo: 1 }, flag: '赢过了四百年前的鹿紫云一', win: '长棍断成两截，雷停了。鹿紫云一坐在泥水里喘了很久，说活到这把年纪，今天是第一次不觉得无聊。' },
      { id: 'd15', n: '破庙里的一夜', s: 'ABC', w: 10, t: 7, lv: [0, 8.5], d: '你躲在破庙里看了一整夜。雷落了七次，和鹿紫云一对打的人再也没有爬起来，他收棍的时候往你这边看了一眼。', up: { out: 1, fight: 1 } },
      { id: 'd16', n: '送推荐信', s: 'ABC', w: 10, t: 6, d: '你替羂索跑腿，把一封信送到鹿紫云一手上，信里写的是石流龙。他看完就扔进火里，问你有没有更强的。', rel: { kashimo: 1, kenjaku: 1 } },
      { id: 'd17', n: '雷后的荒村', s: 'AC', w: 9, t: 6, d: '鹿紫云一路过的村子都空了，咒灵闻着味道搬了进去。', foe: ['g1h', 'g1', 'sg'], kill: 1 },
      { id: 'd18', n: '下一个对手', s: 'B', w: 10, t: 7, d: '羂索嫌名单太短，让你先去试试另一个人的斤两，合格的才配送到鹿紫云一面前。', foe: ['s1', 'curserS', 'sekiga'], kill: 1, rel: { kenjaku: 1 } },
    ],
  },
  meiji1: {
    date: '明治初年', n: '加茂宪伦', sky: ['#3B2A1E', '#B07B3E', '#E9C27A'], old: 1,
    in: '加茂家出了一个叫加茂宪伦的人，额头上有道缝合线。一个能怀上咒灵孩子的女人逃进了他的寺院，再也没有出来。',
    cast: { A: ['tengen'], B: ['kenjaku'], C: ['tengen'] },
    ev: [
      { id: 'i1', n: '寺院里的灯', s: 'AC', w: 11, t: 10, lv: [6.5, 99], d: '寺院的灯亮了九个月，每个月都传出一次哭声。你推开正殿的门，加茂宪伦转过身来，手上的血还没有擦。', foe: ['kamoM'], big: 1, kill: 2, flag: '从加茂宪伦的寺院里救出了九相图的母亲', win: '加茂宪伦丢下那具身体跑了。你把那个女人背下山，她怀里抱着的第九个孩子还有一点体温。' },
      { id: 'i2', n: '加茂家的追兵', s: 'AC', w: 10, t: 6, d: '加茂家想把这件丑事压下去，派人来取你的口供，带来的却不是纸笔。', foe: ['kamoG', 's2', 's1'], kill: 1 },
      { id: 'i3', n: '熊本的亡灵', s: 'ABC', w: 9, t: 6, d: '西南战争刚打完，熊本城外的田里夜夜有人操练，喊的还是冲锋。', foe: ['saigoG', 'samurai', 'g1h'], kill: 1 },
      { id: 'i4', n: '替宪伦找材料', s: 'B', no: ['curse'], w: 12, t: 8, d: '加茂宪伦出手大方，只要稀奇的人和稀奇的咒物。你送去第三批货的时候，他让你进屋看了一眼罐子里的东西，还给你讲了一遍原理。', up: { ctl: 1 }, rel: { kenjaku: 1 }, give: 'science' },
      { id: 'i5', n: '关灯以后', s: 'C', w: 10, t: 3, d: '街上刚装了煤气灯，灯一灭就有人失踪。你打着灯笼，走在队伍的最后一个。', foe: ['g4', 'g3', 'g2'], kill: 1 },
      { id: 'i6', n: '新时代的恐惧', s: 'B', tag: ['curse'], w: 13, t: 7, d: '火车、电报和枪炮一起涌进来，人们害怕的东西一下子多了十倍。你在铁轨边上住了下来。', up: { cap: 1 } },
    ],
  },
  meiji2: {
    date: '明治中期', n: '九相图封印', sky: ['#2E2A3A', '#8D6E8F', '#D8B7C9'], old: 1,
    in: '九具咒胎怎么都毁不掉，总监部把它们装进箱子编上号，准备送进忌库。加茂家从此不许再提宪伦这个名字。',
    cast: { A: ['tengen'], B: ['kenjaku'], C: ['tengen'] },
    ev: [
      { id: 'i7', n: '押送九相图', s: 'AC', w: 12, t: 7, d: '九个箱子要连夜送进忌库。走到第三个驿站，抬箱子的人一个都没醒过来，草丛里站起来几个影子。', foe: ['curser1', 'curserS', 'g1', 'sg'], kill: 1 },
      { id: 'i8', n: '劫箱子', s: 'B', w: 12, t: 8, d: '你在驿站外面等了三天，押送的队伍终于来了。', foe: ['kamoG', 's1', 's2'], kill: 2, win: '你撬开一个箱子，里面的东西隔着玻璃翻了个身。你看了一会儿，又把盖子合上了。' },
      { id: 'i9', n: '总监部的椅子', s: 'A', tag: ['elder'], w: 16, t: 8, d: '新成立的总监部缺一个肯背黑锅的人。你坐上了那把椅子，第一道命令就是把加茂宪伦的名字从族谱上划掉。', up: { ctl: 1 } },
      { id: 'i10', n: '忌库守门人', s: 'AC', w: 9, t: 6, d: '你在忌库门口守了半年，隔着三层门也能听见九个孩子轮流叫哥哥。天元偶尔从地底下和你说几句话。', up: { eff: 1 }, rel: { tengen: 1 } },
      { id: 'i11', n: '修铁路的山', s: 'C', w: 9, t: 4, d: '工人说隧道里有人在哭，工头让你进去看看。', foe: ['g3', 'g2', 'g4'], kill: 1 },
    ],
  },
  pact: {
    date: '许多年以后', n: '羂索的契约', sky: ['#120B1E', '#4B3A73', '#9A86C9'], old: 1, pact: 1,
    in: '一个额头上有缝合线的人来找你，换了一张脸，你还是认出了他。他说可以把你做成咒物，等到真正热闹的年代，再让你醒过来。',
    again: '那个额头上有缝合线的人又来了，脸又换了一张。他说上次的话还算数，你要是想通了，随时可以找他。',
    inK: '一个额头上有缝合线的人来找你，换了一张脸，你还是认出了他。他说可以用结界把你封起来，等到真正热闹的年代，再放你出来。',
    inP: '一个额头上有缝合线的人来找你，换了一张脸，你还是认出了他。他说可以把你封进箱子，等到真正热闹的年代，再让人拆开。',
  },
  birth: {
    date: '1989年12月7日', n: '五条悟诞生', sky: ['#101B5E', '#3E63D8', '#9DB8FF'],
    in: { A: '1989年12月7日夜里，五条家传出一声啼哭，全国的咒灵同时躁动起来。家里的长辈说，带着六眼的孩子出生了。', B: '1989年12月7日夜里，你忽然觉得头顶上压了什么东西。五条家那边，多了一双蓝色的眼睛。', C: '1989年12月7日，整条街的狗叫了一夜。第二天报纸上什么都没有写。' },
    cast: { A: ['yaga', 'gakuganji', 'naobito', 'tengen'], B: ['toji', 'kong', 'kenjaku'], C: ['toji', 'kong', 'yaga'] },
    ev: [
      { id: 'b1', n: '守护摇篮', s: 'A', w: 12, t: 7, d: '六眼的消息一传出去，黑市当晚就开出了赏金。五条家请你守在院子里，后半夜果然有人翻墙进来。', foe: ['thug', 'curser1', 'curserS'], kill: 1, rel: { gojo: 'debt' }, win: '天亮之前没有一个人摸到摇篮。五条家把这份人情记了下来，说等孩子长大了要亲自还你。' },
      { id: 'b2', n: '失衡', s: 'A', w: 10, t: 6, d: '六眼诞生之后，各地的咒灵像约好了一样变强。二级的任务单送到你手上，到了现场才发现不止二级。', foe: ['g2', 'g1h', 'g1'], kill: 1 },
      { id: 'b3', n: '御三家的会议', s: 'A', tag: ['elder', 'gojo', 'zenin', 'kamo'], w: 12, t: 7, d: '五条家有了六眼，禅院家和加茂家连夜派人来探口风。你在三家中间坐了一整夜，把每个人的心思都摸了一遍。', up: { ctl: 1 }, rel: { naobito: 1 } },
      { id: 'b4', n: '天价悬赏', s: 'B', no: ['curse'], w: 12, t: 8, d: '黑市给六眼婴儿的命开了天价，你也接了这一单。五条家的护卫在廊下等着你。', foe: ['guard', 's2', 's1'], kill: 2, win: '你摸到了摇篮边上，婴儿转过头来，那双蓝眼睛先看见了你。你后背一阵发凉，钱也不要了，翻墙逃了出去。' },
      { id: 'b5', n: '同类相食', s: 'B', tag: ['curse'], w: 14, t: 7, d: '六眼睁开的那一刻，你和附近所有的咒灵一起发了狂。你吃掉了三只比你弱的，等清醒过来，身体已经大了一圈。', up: { cap: 1, body: 1 } },
      { id: 'b6', n: '全城搜捕', s: 'B', w: 9, t: 6, d: '术师们为了护住六眼，把城里不干净的地方挨个清了一遍，你被堵在一间仓库里。', foe: ['s3', 's2', 's1'], kill: 1 },
      { id: 'b7', n: '停电的楼道', s: 'C', w: 11, t: 3, d: '那天夜里整条街一起停电，楼道尽头有什么东西正贴着天花板往你这边爬。', foe: ['fly', 'g4', 'g3'], kill: 1 },
      { id: 'b8', n: '河堤上的脚步', s: 'C', w: 9, t: 4, d: '你每天晚上绕着河堤跑步，跑得越来越快，因为身后总有另一个脚步声跟着。', up: { body: 1 } },
    ],
  },
  plasma: {
    date: '2006年', n: '星浆体任务', sky: ['#1278D8', '#6CCBFF', '#D4F3FF'],
    in: { A: '五条悟和夏油杰接下了护卫星浆体天内理子的任务。黑市给她的命开了三千万，诅咒师和盘星教都在往东京赶。', B: '盘星教出三千万买星浆体天内理子的命，时限只有几天，道上的人全都动了起来。', C: '2006年的夏天热得反常，街上多了很多不像是来旅游的人。' },
    cast: { A: ['gojo', 'geto', 'shoko', 'yaga', 'riko', 'nanami', 'haibara', 'utahime', 'meimei'], B: ['toji', 'kong'], C: ['riko', 'toji', 'kong'] },
    ev: [
      { id: 'p1', n: '冲绳的三天', s: 'A', w: 9, t: 6, d: '你跟着五条悟和夏油杰把天内理子带去了冲绳。白天她在海里疯玩，夜里你们三个轮流守夜，五条悟撑着眼睛三天没有合过。', rel: { riko: 1, gojo: 1, geto: 1 } },
      { id: 'p2', n: '诅咒师集团Q', s: 'A', w: 12, t: 7, d: '诅咒师集团Q想让天元失控，打进了天内理子住的酒店。你守在楼梯口，先撞上了他们的人。', foe: ['kokun', 'bayer'], kill: 1 },
      { id: 'p3', n: '薨星宫门前', s: 'A', w: 12, t: 12, lv: [7, 99], d: '回到高专的结界里，五条悟刚松了一口气，伏黑甚尔的刀就从背后捅穿了他。天内理子正走向薨星宫，挡在路上的只剩你。', foe: ['toji'], big: 1, kill: 2, ally: ['geto', 'gojo'], flag: '救下了天内理子', win: '甚尔的刀停在离天内理子一步远的地方。她最后没有去同化，你把她和黑井送上了离开东京的飞机。' },
      { id: 'p4', n: '总监部的签字', s: 'A', tag: ['elder'], w: 13, t: 7, d: '星浆体的护卫令要你来签。天元隔着薨星宫的门和你说了几句话，声音像从树根里传出来。', up: { ctl: 1 }, rel: { tengen: 1 } },
      { id: 'p12', n: '收钱反水', s: 'B', no: ['curse'], own: 1, w: 1, t: 12, turn: 'A', d: '你收下孔时雨的定金，转头守在了薨星宫的入口。甚尔看见你也不意外，说早就猜到会有人嫌这笔钱烫手。', foe: ['toji'], big: 1, kill: 3, flag: '救下了天内理子', win: '甚尔倒下的时候还在笑，说这单生意亏大了。天内理子从台阶上跑下来，一头撞在你怀里。' },
      { id: 'p5', n: '三千万悬赏', s: 'B', no: ['curse'], w: 12, t: 8, d: '三千万谁都想要，你抢在别人前面动了手，迎面碰上了高专的人。', foe: ['nanamiY', 's2', 'geto06', 'gojo06'], kill: 1, win: '你差一点就碰到了天内理子。甚尔靠在墙边看完全程，拍了拍你的肩膀，说接下来轮到他。' },
      { id: 'p6', n: '替甚尔跑腿', s: 'BC', no: ['curse'], w: 8, t: 6, d: '孔时雨让你把星浆体的行程送到赛马场。伏黑甚尔刚输了一笔，头也不抬地把纸条塞进口袋，请你喝了一罐啤酒。', rel: { toji: 1, kong: 1 } },
      { id: 'p7', n: '信徒的掌声', s: 'C', tag: ['cult'], w: 18, t: 5, d: '天内理子的遗体被抬进盘星教本部，满屋子的信徒笑着鼓掌。五条悟抱起她往外走，从你身边经过的时候，你才发现自己的手也在拍。' },
      { id: 'p8', n: '海边的草帽', s: 'C', w: 9, t: 5, d: '你在冲绳的海边捡到一顶草帽，主人是个说话很神气的女孩，身边跟着两个高得离谱的男生。', rel: { riko: 1, gojo: 1 } },
      { id: 'p9', n: '海里的影子', s: 'BC', tag: ['curse', 'none', 'window'], w: 7, t: 4, d: '海水浴场最近总有人溺水，救生员说水底下有手。', foe: ['g4', 'g3', 'g2'], kill: 1 },
      { id: 'p10', n: '悬赏单上的你', s: 'ABC', tag: ['trait:plasma'], w: 40, t: 12, d: '悬赏单上有两个名字，一个是天内理子，另一个是你。甚尔先找到了你。', foe: ['toji'], big: 1, kill: 2, ally: ['gojo', 'geto'], flag: '身为星浆体，活过了同化的期限', win: '你活过了同化的期限，薨星宫那边再也没有人来催。甚尔收起刀，说这笔钱他不挣了。' },
      { id: 'p11', n: '走进薨星宫', s: 'A', tag: ['trait:plasma'], w: 14, t: 10, end: 'tengen', d: '你没有逃。大树底下的门在你面前打开，天元问你准备好了没有。' },
    ],
  },
  geto: {
    date: '2007年', n: '夏油叛逃', sky: ['#3B4F78', '#8FA9CC', '#D3DEEE'],
    in: { A: '2007年的夏天，咒灵多得祓不完。五条悟一个人就能包下所有任务，夏油杰的话越来越少，人也瘦了一圈。', B: '2007年的夏天，道上都在传，高专有个特级快撑不住了。', C: '2007年的夏天，新闻里的失踪案比往年多了一倍。' },
    cast: { A: ['gojo', 'geto', 'shoko', 'nanami', 'haibara', 'yuki', 'yaga', 'ijichi', 'meimei', 'utahime'], B: ['geto', 'nanako', 'kong'], C: ['yuki', 'geto', 'kong'] },
    ev: [
      { id: 'g1', n: '山里的土地神', s: 'A', w: 12, t: 8, lv: [4.5, 99], d: '七海建人和灰原雄接的是二级任务，山里等着他们的却是一尊土地神。你赶到的时候，灰原雄正把七海往外推。', foe: ['land'], big: 1, kill: 2, ally: ['nanami', 'haibara'], flag: '救下了灰原雄', win: '你把灰原雄从土地神底下拖了出来。他流着血还在笑，说回去一定要请你吃饭。' },
      { id: 'g2', n: '旧村落', s: 'A', w: 11, t: 12, lv: [6.5, 99], d: '夏油杰去深山的村子里出任务，五天没有回音。你顺着残秽找到村口，他身后站着两个满脸是伤的小女孩，身前跪着全村的人，天上压着黑沉沉的一片咒灵。', foe: ['geto07'], big: 1, kill: 1, flag: '拦住了夏油杰叛逃', rel: { geto: 1 }, win: '你们一直打到天亮，整座山头都平了。夏油杰收起咒灵坐在田埂上，最后牵着那两个孩子跟你回了高专。' },
      { id: 'g9', n: '跟夏油杰走', s: 'A', own: 1, w: 1, t: 10, turn: 'B', up: { out: 1 }, rel: { geto: 'friend' }, flag: '跟着夏油杰离开了高专', d: '你没有拔刀，只问夏油杰身边还缺不缺人。他愣了一下，笑着伸手把你从地上拉了起来，那天夜里，高专的名册上少了两个名字。' },
      { id: 'g3', n: '祓不完的夏天', s: 'A', w: 9, t: 6, d: '咒灵像夏天的虫子一样冒出来，你一个月接了十一单，这是第十二单。', foe: ['g3', 'g2', 'g1h', 'g1'], kill: 1 },
      { id: 'g4', n: '九十九的提问', s: 'A', w: 8, t: 7, d: '九十九由基坐在自动贩卖机旁边问你，想让世界上不再有咒灵，是该让所有人都没有咒力，还是该让所有人都变成术师。你想了一整夜。', up: { ctl: 1 }, rel: { yuki: 1 } },
      { id: 'g5', n: '夏油的讲坛', s: 'B', no: ['curse'], w: 13, t: 7, d: '夏油杰接管了盘星教，披着袈裟坐在高处。他问你愿不愿意帮他造一个只有术师的世界，你在他对面坐了下来。', up: { out: 1 }, rel: { geto: 1 } },
      { id: 'g6', n: '被夏油盯上', s: 'B', tag: ['curse'], w: 14, t: 10, d: '夏油杰站在巷口看着你，语气很客气，说他正好缺一只你这样的。', foe: ['geto07'], kill: 2, catch: 1, win: '夏油杰擦掉脸上的血，说可惜了。你钻进下水道，一口气游出了两个区。' },
      { id: 'g7', n: '空了的笼子', s: 'C', w: 9, t: 5, d: '你路过一座山村，看见两个小女孩被关在木笼里，村里人说她们是妖怪。你半夜回去想撬锁，笼子已经空了，整个村子一点声音也没有。', rel: { nanako: 1 } },
      { id: 'g8', n: '抢地盘', s: 'B', no: ['curse'], w: 8, t: 6, d: '夏天的生意好做，抢生意的人也多。你和另一伙诅咒师同时到了客户楼下。', foe: ['thug', 'curser1', 'curserS'], kill: 1 },
    ],
  },
  yuta: {
    date: '2017年春', n: '乙骨转学', sky: ['#2C52C9', '#F29AB2', '#FFD7E0'],
    in: { A: '五条悟把乙骨忧太带进了高专。总监部原本要秘密处死他，因为他背后跟着一只特级过咒怨灵，名字叫里香。', B: '夏油杰听说高专收了一个背着特级过咒怨灵的学生，笑着说今年的圣诞节会很热闹。', C: '2017年的春天，四个学生被塞进同一个储物柜里的新闻还没有过去。' },
    cast: { A: ['yuta', 'maki', 'toge', 'panda', 'gojo', 'ijichi', 'kusakabe', 'shoko', 'hakari', 'todo', 'utahime', 'nanami'], B: ['geto', 'miguel', 'larue', 'nanako'], C: ['yuta', 'geto', 'miguel'] },
    ev: [
      { id: 'y1', n: '小学里的实习', s: 'A', w: 11, t: 6, d: '你带乙骨忧太和禅院真希去一所小学做实习，咒灵一口把三个人都吞了进去。真希受了伤，乙骨抱着她喊出了里香的名字。', foe: ['g3', 'g2', 'g1h'], kill: 1, rel: { yuta: 1, maki: 1 } },
      { id: 'y2', n: '商店街的帐', s: 'A', w: 10, t: 6, d: '狗卷棘和乙骨在商店街祓除咒灵，有人从外面又落下一层帐，放进来一只准一级。你撞开帐冲了进去。', foe: ['g1h', 'g1'], kill: 1, rel: { toge: 1 } },
      { id: 'y3', n: '里香失控', s: 'A', w: 9, t: 10, lv: [7, 99], d: '乙骨在训练场上被吓了一跳，里香从他背后探出半个身子，整面墙应声倒下，操场上的地砖一块块翻了起来。五条悟要十分钟才赶得回来。', foe: ['rika'], kill: 1, rel: { yuta: 1 }, win: '你把里香按在原地，直到乙骨握住她的手指，轻声叫她回去。' },
      { id: 'y4', n: '死刑还是缓期', s: 'A', tag: ['elder'], w: 13, t: 7, d: '总监部要处死乙骨忧太，五条悟把脚翘在桌上说不行。吵到最后只剩下你这一票，你在缓期上画了圈。', rel: { gojo: 1, yuta: 1 } },
      { id: 'y5', n: '收集诅咒', s: 'B', no: ['curse'], w: 12, t: 7, d: '夏油杰要在年底之前攒够两千只咒灵，你负责北边的三个县，每收服一只，就往他手里送一颗黑色的球。', up: { cap: 1 }, rel: { geto: 1 } },
      { id: 'y6', n: '试探高专', s: 'B', w: 9, t: 6, d: '夏油杰想知道高专的学生现在是什么水准，让你先去碰一碰。', foe: ['maki17', 'panda', 'toge', 's2'], kill: 1 },
      { id: 'y7', n: '白制服的少年', s: 'C', w: 10, t: 5, d: '一个穿白制服的少年在车站把你从咒灵嘴边拽了回来，不停道歉说吓到你了。他身后的影子比他本人大十倍。', rel: { yuta: 1 } },
      { id: 'y8', n: '旧校舍', s: 'C', w: 9, t: 4, d: '你陪朋友去旧校舍试胆，点名的时候多出来一个人。', foe: ['g4', 'g3', 'g2'], kill: 1 },
    ],
  },
  parade: {
    date: '2017年12月24日', n: '百鬼夜行', sky: ['#0D1440', '#3454C4', '#BFD0FF'],
    in: { A: '夏油杰在新宿和京都各放出一千只咒灵。高专的人分头去挡，学校里只剩下乙骨忧太和禅院真希。', B: '夏油杰一抬手，两千只咒灵同时扑向新宿和京都。他说今天之后，世界上就只剩下术师了。', C: '平安夜，你在新宿看圣诞彩灯，半条街忽然黑了下去。' },
    cast: { A: ['nanami', 'meimei', 'kusakabe', 'ino', 'todo', 'yuta', 'maki', 'toge', 'panda', 'gojo', 'shoko', 'utahime'], B: ['geto', 'miguel', 'larue', 'nanako'], C: ['nanami', 'ino', 'miguel'] },
    ev: [
      { id: 'h1', n: '新宿的街口', s: 'A', w: 12, t: 7, d: '一千只咒灵从新宿的天桥上往下涌，霓虹灯一块接一块熄灭。七海建人和日下部守着两头，中间这条街归你。', foe: ['g2', 'g1h', 'g1', 'sg'], kill: 1, rel: { nanami: 1 } },
      { id: 'h2', n: '京都的石阶', s: 'A', w: 9, t: 7, d: '京都这边也来了一千只。东堂葵一个人追着那只特级跑远了，剩下的全朝你扑了过来。', foe: ['g2', 'g1h', 'g1'], kill: 1, rel: { todo: 1 } },
      { id: 'h3', n: '黑绳', s: 'A', w: 8, t: 10, lv: [7.5, 99], d: '米格尔用黑绳搅乱了五条悟的无下限，两个人从街头打到楼顶，硬是拖住了十分钟。你从侧面插了进去。', foe: ['miguel'], kill: 1, ally: ['gojo'], win: '黑绳被你逼得断了一大截。米格尔擦掉嘴角的血，说这趟生意亏大了。' },
      { id: 'h4', n: '空荡荡的高专', s: 'A', w: 11, t: 12, lv: [7.5, 99], d: '新宿和京都都是幌子。你掉头赶回高专，真希、熊猫和狗卷已经倒在地上，夏油杰正踩着满地碎瓦朝乙骨走过去。', foe: ['geto17'], big: 1, kill: 2, ally: ['yuta', 'maki'], flag: '看着夏油杰下葬，没让任何人碰他的遗体', win: '乙骨和里香的那一击轰掉了夏油杰的右臂，半座山跟着塌了下去。五条悟来送了他最后一程，你把遗体亲手交给家入硝子处理。' },
      { id: 'h5', n: '陪米格尔拖时间', s: 'B', no: ['curse'], w: 11, t: 8, d: '夏油杰只要十分钟。米格尔去拖五条悟，你负责挡住想过去帮忙的人。', foe: ['ino', 'nanami', 'kusakabe', 'meimei', 's2'], kill: 1, rel: { miguel: 1 } },
      { id: 'h6', n: '跟夏油回高专', s: 'B', no: ['curse'], w: 9, t: 8, d: '帐从高专上空落下来，你跟在夏油杰后面走进空荡荡的校舍，有人从楼上跳下来拦路。', foe: ['maki17', 'panda', 'toge', 'yuta17'], big: 1, kill: 2, ally: ['geto'], rel: { geto: 1 }, flag: '护着夏油杰从高专活着离开', win: '五条悟赶到之前，你背起夏油杰翻过了后山。他一路上都在笑，说今年的圣诞节原来还能这样收场。' },
      { id: 'h7', n: '两千分之一', s: 'B', tag: ['curse'], w: 14, t: 7, d: '你是那两千只咒灵里的一只，被放出来的时候只收到一道命令，往前冲。', foe: ['s3', 's2', 'ino', 'nanami'], kill: 2 },
      { id: 'h8', n: '平安夜', s: 'C', w: 12, t: 4, d: '人群开始往反方向跑，你被挤倒在地，抬头看见路灯上倒挂着一只长满手的东西。', foe: ['fly', 'g4', 'g3', 'g2'], kill: 1 },
    ],
  },
  finger: {
    date: '2018年6月', n: '吞下手指', sky: ['#2740E0', '#5F86FF', '#A9BEFF'],
    in: { A: '仙台的高中生虎杖悠仁吞下了一根两面宿傩的手指，还把宿傩压了回去。没过多久，他就和伏黑惠、钉崎野蔷薇一起被派去了少年院。', B: '有个高中生吞下宿傩的手指还压住了他。漏瑚、花御和一个额头有缝合线的男人坐在餐厅里，商量着怎么封印五条悟。', C: '仙台的杉泽第三高中塌了半面墙，学校说是在装修。' },
    cast: { A: ['yuji', 'megumi', 'nobara', 'gojo', 'ijichi', 'shoko', 'yaga', 'maki', 'toge', 'panda', 'nanami'], B: ['jogo', 'hanami', 'mahito', 'dagon', 'kenjaku', 'juzo'], C: ['yuji', 'junpei', 'gojo'] },
    ev: [
      { id: 'f1', n: '杉泽第三高中', s: 'A', w: 11, t: 6, d: '封条一揭开，全校的咒灵都往那根手指上涌。你和伏黑惠守在四楼，一个不认识的高中生踹碎窗户跳了进来。', foe: ['g4', 'g3', 'g2'], kill: 1, rel: { yuji: 1, megumi: 1 } },
      { id: 'f2', n: '少年院', s: 'A', w: 11, t: 10, lv: [5.5, 99], d: '少年院整栋楼都变成了咒灵的生得领域，走廊长得没有尽头。咒胎就在你们面前裂开，孵化成了特级。', foe: ['sg'], big: 1, kill: 2, ally: ['yuji', 'megumi', 'nobara'], flag: '少年院那天没有让虎杖悠仁死掉', win: '特级咒灵化成了灰。虎杖没有被逼到把身体交给宿傩，那天晚上你们几个浑身是泥地坐在一起吃了牛排。' },
      { id: 'f3', n: '六本木的废楼', s: 'A', w: 9, t: 5, d: '五条悟说要带你们去六本木，到了才发现是一栋闹鬼的废楼。钉崎野蔷薇骂了一路，还是第一个走了进去。', foe: ['g4', 'g3', 'g2'], kill: 1, rel: { nobara: 1 } },
      { id: 'f4', n: '压下派遣单', s: 'A', tag: ['elder'], w: 13, t: 7, d: '有人想让宿傩的容器死在任务里，少年院的派遣单送到了你桌上。你压了三天，等五条悟出差回来才放出去。', rel: { gojo: 1, yuji: 1 } },
      { id: 'f5', n: '你吞下了手指', s: 'ABC', tag: ['trait:vessel'], w: 50, t: 12, fx: 'host', d: '虎杖悠仁还没赶到，手指先滚到了你脚边。咒灵的嘴已经张开，你抓起手指咽了下去。宿傩在你身体里睁开眼睛笑了两声，然后被你压了回去。', flag: '代替虎杖悠仁成了宿傩的容器' },
      { id: 'f6', n: '替漏瑚望风', s: 'B', w: 11, t: 7, d: '漏瑚去试五条悟的深浅，你在树林里替他望风。没过多久漏瑚就只剩下一颗头，花御抢了头就跑，你跟着跑出去三公里才敢回头。', up: { ctl: 1 }, rel: { jogo: 1, hanami: 1 } },
      { id: 'f7', n: '抢手指', s: 'B', w: 11, t: 8, d: '你打听到一根宿傩手指的下落，赶到的时候已经有术师守在旁边。', foe: ['s3', 's2', 'megumi', 's1'], kill: 1, winup: { out: 1, cap: 1 }, win: '手指到手，那股咒力顺着手臂钻进来，烫得你在地上滚了半天。' },
      { id: 'f8', n: '电影院的同学', s: 'C', w: 10, t: 5, d: '你在电影院连着三次碰见同一个男生，每次看的都是最冷门的恐怖片。第四次他主动和你说了话，他叫吉野顺平。', rel: { junpei: 1 } },
      { id: 'f9', n: '拉链声', s: 'C', w: 9, t: 4, d: '你一个人住，半夜听见行李箱的拉链自己在动。', foe: ['fly', 'g4', 'g3'], kill: 1 },
    ],
  },
  mahito: {
    date: '2018年9月', n: '幼鱼与逆罚', sky: ['#1B3F73', '#4F9AA8', '#A8DCDD'],
    in: { A: '川崎的电影院里死了三个高中生，头都被捏得变了形。七海建人带着虎杖悠仁接下了调查。', B: '真人在下水道里做实验，他说先有灵魂后有肉体，所以肉体想捏成什么样都行。', C: '川崎的电影院里死了三个高中生，你前一天刚去过那家。' },
    cast: { A: ['nanami', 'yuji', 'junpei', 'ijichi', 'gojo', 'ino', 'shoko'], B: ['mahito', 'kenjaku', 'jogo', 'hanami', 'dagon'], C: ['junpei', 'yuji', 'mahito'] },
    ev: [
      { id: 'm1', n: '下水道', s: 'A', w: 10, t: 8, lv: [5.5, 99], d: '七海建人追着残秽走进下水道，真人坐在改造人中间等着你们，说他刚好想研究一下术师的灵魂。', foe: ['mahitoA'], kill: 2, ally: ['nanami'], rel: { nanami: 1 } },
      { id: 'm2', n: '里樱高中', s: 'A', w: 12, t: 10, lv: [5.5, 99], d: '里樱高中的礼堂倒了一地学生。虎杖正在走廊里劝吉野顺平，真人笑着从楼梯上走了下来。', foe: ['mahitoA'], big: 1, kill: 2, ally: ['yuji', 'nanami'], flag: '救下了吉野顺平', rel: { junpei: 1 }, win: '你抢在真人的手碰到顺平之前把他推开。顺平坐在地上抖了很久，问你现在转学去高专还来不来得及。' },
      { id: 'm3', n: '改造人', s: 'A', w: 10, t: 6, d: '电影院那几具尸体查到最后，凶手抓来的人全被改造成了怪物，有一个嘴里还在小声喊疼。', foe: ['kaizo', 'kaizoB'], kill: 1 },
      { id: 'm4', n: '真人的邀请', s: 'B', w: 11, t: 8, d: '真人约你去里樱高中看他新养的孩子，说这次想试试灵魂能被逼到什么形状。', foe: ['s2', 'yujiA', 'nanami'], kill: 1, rel: { mahito: 1 } },
      { id: 'm5', n: '沙滩上的牌局', s: 'B', w: 10, t: 6, d: '陀艮的领域里永远是夏天。漏瑚、花御和真人围着一张牌桌，羂索躺在沙滩椅上翻日历，把10月31日圈了出来。', up: { cap: 1 }, rel: { jogo: 1, dagon: 1, kenjaku: 1 } },
      { id: 'm6', n: '顺平家的晚饭', s: 'C', w: 11, t: 5, d: '吉野顺平请你去家里吃饭，他妈妈喝多了，拉着你说顺平小时候的糗事。第二天你再去，门口拉上了警戒线。', rel: { junpei: 1 } },
      { id: 'm7', n: '下水井', s: 'C', w: 9, t: 4, d: '井盖底下有人喊救命，声音却是三个人叠在一起的。', foe: ['g4', 'kaizo', 'g3'], kill: 1 },
    ],
  },
  event: {
    date: '2018年9月', n: '姐妹校交流会', sky: ['#1F6FB5', '#7FD0A8', '#D6F5DF'],
    in: { A: '东京校和京都校的交流会开场，第一天比谁祓除的咒灵多。京都校的人私下还接到了另一道命令，杀掉虎杖悠仁。', B: '花御、真人和几个诅咒师准备摸进高专，目标是忌库里的宿傩手指和九相图。', C: '高专的人最近都很忙，城里的怪事没有人管。' },
    cast: { A: ['yuji', 'megumi', 'nobara', 'maki', 'panda', 'toge', 'todo', 'kamoN', 'miwa', 'mai', 'momo', 'mecha', 'gojo', 'utahime', 'meimei', 'gakuganji'], B: ['hanami', 'mahito', 'haruta', 'juzo', 'uraume'], C: ['junpei', 'mahito', 'ijichi'] },
    ev: [
      { id: 'k1', n: '团体赛', s: 'A', tag: ['student'], w: 16, t: 7, d: '两校的学生分头进了树林，广播一响比赛开始，你在小路上迎面碰见了对面学校的人。', foe: ['miwa', 'mai', 'momo', 'mechamaru', 'kamoN', 'todo', 'panda', 'maki18', 'toge'], kill: 0 },
      { id: 'k2', n: '花御闯入', s: 'A', w: 11, t: 12, lv: [6, 99], d: '只拦五条悟一个人的帐罩住了整片树林。花御踩着倒下的大树走过来，每走一步，周围的草木就枯掉一圈，狗卷棘的喉咙已经喊出了血。', foe: ['hanami'], big: 1, kill: 2, ally: ['yuji', 'todo', 'megumi'], rel: { todo: 1 }, win: '花御抱着断掉的手臂退进了树根里。东堂葵拍着你的背，当场宣布你有资格做他的知己。' },
      { id: 'k3', n: '混进来的人', s: 'A', w: 10, t: 6, d: '诅咒师趁乱摸进了高专，一个说要拿人做衣架，另一个专挑落单的人下手。你先拦住了其中一个。', foe: ['haruta', 'juzo', 'curser1'], kill: 1, rel: { utahime: 1 } },
      { id: 'k4', n: '棒球赛', s: 'A', w: 9, t: 5, d: '第二天的比赛抽签抽到了棒球。东堂葵一上场就被真希的球砸中了脸，两边的人一起喊好球。你守外野，接住了最后一个高飞球。', rel: { yuji: 1, todo: 1, maki: 1 } },
      { id: 'k5', n: '监控室', s: 'A', tag: ['teacher', 'elder', 'support'], w: 13, t: 6, d: '你和五条悟、庵歌姬、冥冥坐在监控室里看转播。乌鸦的画面一个接一个断掉，墙上的符纸同时烧成了红色，冥冥说她可没收这份钱。', rel: { gojo: 1, utahime: 1, meimei: 1 } },
      { id: 'k6', n: '搬空忌库', s: 'B', w: 12, t: 8, d: '花御在前面闹得天翻地覆，你陪真人绕进忌库，把六根手指和三具咒胎九相图装进了袋子。', up: { out: 1 }, rel: { mahito: 1 } },
      { id: 'k7', n: '跟着花御', s: 'B', w: 11, t: 8, d: '帐落下来的时候你已经在树林里了。花御让你从东边包抄，你走了不到两百米就被人发现。', foe: ['megumi', 'kamoN', 'maki18', 'toge', 'todo'], kill: 2, rel: { hanami: 1 } },
      { id: 'k8', n: '卖地图', s: 'C', tag: ['broker'], w: 18, t: 6, d: '有人出高价买东京高专的地图，你找了三个离职的辅助监督拼出一张。钱到账那天，新闻里什么都没有说。', rel: { kong: 1 } },
      { id: 'k9', n: '没人管的怪事', s: 'C', w: 10, t: 4, d: '你给高专打了四次电话都没有人接，楼上的脚步声已经走到了你家门口。', foe: ['g4', 'g3', 'g2'], kill: 1 },
    ],
  },
  bridge: {
    date: '2018年10月', n: '起首雷同', sky: ['#1A2A6C', '#7A5BC7', '#C9B8F5'],
    in: { A: '几个去过八十八桥的人死在自家的自动门前。另一边，高专里有内鬼的消息越传越真。', B: '真人把九相图塞进了三个活人嘴里，羂索在日历上又划掉了一天。', C: '初中同学聚会，有人说起当年去八十八桥试胆的那几个人都死了。你也去过。' },
    cast: { A: ['yuji', 'megumi', 'nobara', 'mecha', 'utahime', 'miwa', 'gojo', 'meimei', 'todo', 'ino', 'kusakabe'], B: ['choso', 'mahito', 'kenjaku', 'jogo', 'uraume', 'haruta'], C: ['megumi', 'yuji', 'mecha'] },
    ev: [
      { id: 'r1', n: '八十八桥', s: 'A', w: 12, t: 8, d: '深夜从桥下走过去就能看见另一个世界。你们在结界里找到了咒灵，身后又多出两个长着怪脸的人。', foe: ['kechizu', 'eso', 'fingerb'], kill: 2, ally: ['yuji', 'megumi', 'nobara'], rel: { nobara: 1 } },
      { id: 'r2', n: '水坝下的机械丸', s: 'A', w: 10, t: 12, lv: [7, 99], d: '与幸吉拿到了完整的身体，代价是得一个人对付真人和羂索。你赶到水坝的时候，究极机械丸只剩下一条手臂，水面被炮火蒸出了一片大雾。', foe: ['mahitoB'], big: 1, kill: 2, ally: ['mecha'], flag: '救下了与幸吉', rel: { mecha: 1 }, win: '真人退走了。与幸吉从驾驶舱里爬出来，光着脚在水边走了几步，说他要先去京都见一个人。' },
      { id: 'r3', n: '一级推荐', s: 'A', w: 10, t: 7, d: '东堂葵和冥冥联名推荐了一批人升一级，你的名字也在上面。考核是单独处理一只一级咒灵。', foe: ['g1h', 'g1'], kill: 1, winup: { fight: 1 }, win: '考核通过，推荐信上盖了章。' },
      { id: 'r4', n: '抓内鬼', s: 'A', tag: ['elder', 'teacher', 'support'], w: 12, t: 6, d: '高专里有人给诅咒师递消息。你和庵歌姬把进出记录翻了三遍，最后停在与幸吉的名字上。', up: { ctl: 1 }, rel: { utahime: 1 } },
      { id: 'r5', n: '三兄弟的早饭', s: 'B', w: 12, t: 7, d: '胀相、坏相和血涂睁开了眼睛，你带他们去吃了第一顿饭。血涂把筷子也嚼了下去，胀相默默把自己那份推给了弟弟。', rel: { choso: 1 } },
      { id: 'r6', n: '回收手指', s: 'B', w: 10, t: 7, d: '八十八桥底下藏着一根手指，你和坏相兄弟同时到，高专的一年级也到了。', foe: ['nobaraA', 'megumiB', 'yujiA'], kill: 2, winup: { cap: 1 }, rel: { choso: 1 }, flag: '带着坏相和血涂活着离开了八十八桥', win: '你一手一个把坏相和血涂拖出了结界。胀相在路口等了整整一夜，看见两个弟弟，朝你深深低下了头。' },
      { id: 'r7', n: '自动门的诅咒', s: 'C', w: 13, t: 5, d: '你回到家，公寓的自动门在你走近之前先打开了。', foe: ['g3', 'g2'], kill: 1 },
    ],
  },
  shibuya: {
    date: '2018年10月31日', n: '涩谷事变', sky: ['#3B0A2A', '#C2203A', '#FF7A4D'],
    in: { A: '晚上七点，以东急百货为中心落下一层帐，半径四百米，涩谷的几万人被关在里面。对方只有一个要求，让五条悟一个人进去。', B: '万圣夜的涩谷挤满了变装的人，你混在里面往地下走。今晚只有一件事，把五条悟封进狱门疆。', C: '你只是来涩谷看万圣节变装的。晚上七点一到，手机没了信号，谁也走不出去。' },
    cast: { A: ['yuji', 'megumi', 'nobara', 'nanami', 'ino', 'meimei', 'uiui', 'naobito', 'maki', 'kusakabe', 'panda', 'ijichi', 'todo', 'shoko', 'yaga', 'toge'], B: ['jogo', 'hanami', 'dagon', 'mahito', 'choso', 'kenjaku', 'uraume', 'haruta', 'nanako'], C: ['yuji', 'nanami', 'kusakabe', 'nobara', 'ijichi'] },
    ev: [
      { id: 's1', n: '破坏帐', s: 'A', w: 11, t: 7, d: '帐的桩子插在高楼屋顶上，守着它的是粟坂二良和尾神婆。尾神婆捻着念珠，把一个死人叫了回来。', foe: ['ogami', 'awasaka', 'tojiS'], kill: 2, ally: ['ino', 'megumi'], rel: { ino: 1 } },
      { id: 's2', n: '明治神宫前站', s: 'A', w: 11, t: 7, d: '冥冥带着虎杖下到明治神宫前站，站台上挤满了改造人，还有一只会说话的蝗虫守在楼梯口。', foe: ['kaizoB', 'hopper', 'mahitoC'], kill: 1, ally: ['yuji', 'meimei'], rel: { yuji: 1 } },
      { id: 's3', n: '重面春太', s: 'A', w: 9, t: 6, d: '重面春太专挑落单的辅助监督下手，伊地知洁高身上插着刀倒在路边。你顺着血迹追了过去。', foe: ['haruta'], kill: 1, rel: { ijichi: 1 } },
      { id: 's4', n: '陀艮的海滩', s: 'A', w: 10, t: 10, lv: [7, 99], d: '陀艮在车站里蜕了壳，七海建人、禅院直毘人和真希一起被拖进了领域。伏黑惠撬开一道缝，你跟着挤了进去，迎面扑来的是一整片海。', foe: ['dagon'], big: 1, kill: 2, ally: ['nanami', 'maki', 'naobito'], win: '陀艮倒在自己的沙滩上，海水和天空一起退了下去，你们浑身湿透地站在站台中间。' },
      { id: 's5', n: '七海与真人', s: 'A', w: 12, t: 12, lv: [7, 99], d: '七海建人烧掉了半边身子，还拖着刀在改造人堆里往前走。真人绕到他身后，把手按在了他背上。', foe: ['mahitoB'], big: 1, kill: 2, ally: ['yuji'], flag: '救下了七海建人', rel: { nanami: 1 }, win: '真人的手被你齐腕斩断。七海靠着柱子慢慢坐下来，说等这件事结束，他想去关丹盖一栋靠海的房子。' },
      { id: 's6', n: '钉崎与真人', s: 'A', w: 9, t: 8, lv: [5.5, 99], d: '钉崎野蔷薇追着真人的分身跑进地铁站，没有发现站在面前的已经换成了本体。', foe: ['mahitoC', 'mahitoB'], kill: 2, ally: ['nobara'], flag: '没让真人碰到钉崎野蔷薇', rel: { nobara: 1 }, win: '你把钉崎撞到一边，真人的指尖只擦过她的发梢。她爬起来先骂了一句，然后抡起了锤子。' },
      { id: 's7', n: '狱门疆', s: 'A', w: 11, t: 12, lv: [9, 99], d: '狱门疆已经咬住了五条悟，四根肉柱正往中间合拢。额头有缝合线的男人挡在站台中央，身后的咒灵多得看不见尽头。', foe: ['kenjaku'], big: 1, kill: 3, ally: ['gojo'], flag: '五条悟没有被封印', win: '狱门疆在合拢之前被你打飞了出去。五条悟站起来活动了一下脖子，整个涩谷的咒灵同时掉头，争先恐后地往外逃。' },
      { id: 's8', n: '宿傩降临', s: 'ABC', w: 7, t: 12, lv: [9.5, 99], d: '有人往虎杖嘴里塞了十根手指。宿傩坐在楼顶上让所有人低头，方圆几百米的咒灵和术师全趴了下去，只有你还站着。', foe: ['sukuna15'], big: 1, kill: 3, flag: '在涩谷挡住了十五根手指的宿傩', win: '整条街已经看不出原来的样子。宿傩摸了摸脸上的血口子，说他记住你了，话音刚落，身体就还给了虎杖。' },
      { id: 's9', n: '疏散', s: 'AC', w: 12, t: 5, lv: [0, 7], d: '你把几千个穿着奇装异服的人从地下一层领到地面，来回跑了十几趟。天快亮的时候，你才发现鞋底已经磨穿了。', up: { body: 1 }, rel: { ijichi: 1 } },
      { id: 's10', n: '站台上的0.2秒', s: 'B', w: 12, t: 8, d: '漏瑚、花御和胀相把五条悟堵在站台上。五条悟只开了0.2秒的领域，等你回过神来，一千个改造人已经全部倒下，花御也被他按进了墙里。', up: { ctl: 1, eff: 1 }, rel: { jogo: 1, choso: 1 } },
      { id: 's11', n: '拦截术师', s: 'B', w: 14, t: 8, d: '封印五条悟还需要时间，你的任务是让术师们下不到地下五层。', foe: ['ino', 'nobaraA', 'megumiB', 'panda', 'kusakabe', 'meimei', 'nanami', 'yujiB'], big: 1, kill: 2, ally: ['jogo', 'choso'], flag: '守住了通往地下五层的路', win: '等他们终于冲到地下五层，狱门疆已经合上了。羂索掂了掂手里的方块，朝你点了点头。' },
      { id: 's15', n: '临阵倒戈', s: 'B', no: ['curse'], own: 1, w: 1, t: 12, turn: 'A', d: '你跟着队伍走到地下四层，忽然转身封死了身后的楼梯。走在最前面的那个慢慢回过头来。', foe: ['haruta', 'dagon', 'mahitoB', 'jogo'], big: 1, kill: 2, rel: { nanami: 1, yuji: 1 }, flag: '在涩谷倒戈，替术师挡下了一路', win: '你挡住的这一层，让七海建人他们提前十分钟冲到了站台。没有人来得及问你是哪一边的，虎杖悠仁路过的时候朝你鞠了一躬。' },
      { id: 's12', n: '试衣间', s: 'C', w: 12, t: 4, d: '你躲在百货公司的试衣间里，外面的脚步声停了。帘子底下露出四只脚，每一只的朝向都不一样。', foe: ['fly', 'g4', 'kaizo'], kill: 1 },
      { id: 's13', n: '站台的人墙', s: 'C', w: 10, t: 6, d: '你被人群挤到站台边上，和一个戴眼罩的男人只隔着两个人。他低头说了句别怕，然后所有人同时停住了，连掉到半空的手机也没有落地。', up: { ctl: 1 }, rel: { gojo: 1 } },
    ],
  },
  culling: {
    date: '2018年11月', n: '死灭回游', sky: ['#0B3B3F', '#2FA58F', '#A6F0D0'],
    in: { A: '羂索发动了死灭回游。日本多出十个结界，觉醒的普通人和受肉的古代术师被逼着互相残杀，总监部又重新判了虎杖悠仁死刑。', B: '羂索发动了死灭回游。日本多出十个结界，杀一个术师五分，杀一个普通人一分。', C: '日本多出十个结界，东京变成了一座空城。电视里每个台都在放同一段疏散通知。', R: '你睁开眼睛，这具身体不是原来那一具，外面的天比你记得的亮得多。羂索说过的热闹，就在眼前。', RK: '结界一层一层碎开，你从睡了太久的地方爬了出来。外面的天比你记得的亮得多，空气里到处都是害怕的味道。羂索说过的热闹，就在眼前。', RP: '封条一张一张掉了下来，你从箱子里坐起身，外面的天比你记得的亮得多。羂索说过的热闹，就在眼前。' },
    cast: { A: ['yuji', 'megumi', 'yuta', 'maki', 'panda', 'hakari', 'kirara', 'choso', 'yuki', 'tengen', 'higuruma', 'takaba', 'hana', 'kusakabe', 'kamoN', 'miwa', 'momo'], B: ['kenjaku', 'uraume', 'haruta', 'ryu', 'kashimo'], C: ['higuruma', 'takaba', 'kashimo', 'ryu', 'uro', 'hana', 'yuji', 'yorozu'] },
    ev: [
      { id: 'c1', n: '东京第1结界', s: 'AC', w: 12, t: 7, lv: [4, 99], d: '东京第1结界里，剧院被一个律师占着，雷吉·史达带着三个手下到处收点数。你一落地就有人冲了过来。', foe: ['amai', 'haba', 'hanyu', 'remi', 'hari', 'hazenoki', 'reggie', 'higuruma'], kill: 2, ally: ['yuji', 'megumi'], rel: { higuruma: 1 } },
      { id: 'c2', n: '东京第2结界', s: 'AC', w: 9, t: 10, lv: [6.5, 99], d: '东京第2结界的港口停满了集装箱。有个人扛着长棍坐在最高的那只箱子上，脚边已经没有活人，空气里全是静电。', foe: ['charles', 'kashimo'], kill: 2, ally: ['hakari', 'panda'], rel: { hakari: 1 } },
      { id: 'c3', n: '仙台结界', s: 'ABC', w: 10, t: 10, lv: [7.5, 99], d: '仙台结界有四个谁都不敢先动的人。乙骨忧太杀掉其中一个之后，剩下三个同时抬起了头，半座城的灯跟着灭了。', foe: ['kurourushi', 'dhruv', 'uro', 'ryu'], big: 1, kill: 2, ally: ['yuta'], rel: { yuta: 1 } },
      { id: 'c4', n: '樱岛结界', s: 'A', w: 8, t: 10, lv: [7.5, 99], d: '禅院直哉死后变成了咒灵，在樱岛上空快得连影子都看不见，每撞一次，地上就多一道沟。真希和加茂宪纪正被他追着打。', foe: ['naoyaC'], big: 1, kill: 2, ally: ['maki', 'kamoN'], rel: { maki: 1 } },
      { id: 'c5', n: '薨星宫', s: 'A', w: 10, t: 12, lv: [8.5, 99], d: '羂索走下薨星宫的台阶来带走天元。胀相已经倒下，九十九由基把凰轮召到了身边，整座地宫都在往下沉。', foe: ['kenjaku'], big: 1, kill: 3, ally: ['yuki', 'choso', 'tengen'], flag: '九十九由基活了下来，天元没有被带走', rel: { yuki: 1 }, win: '羂索收起咒灵退了出去。九十九由基坐在断掉的柱子上喘气，说原来不用变成黑洞也能赢。' },
      { id: 'c6', n: '禅院家的清算', s: 'A', tag: ['zenin'], w: 30, t: 12, d: '真依死后，禅院真希提着释魂刀回到禅院家，从前门一路杀到后院，炳和躯俱留队没有一个人拦得住她。你也姓禅院，她推开了你的房门。', foe: ['makiZ'], big: 1, kill: 3, safe: 'maki', safeText: '她认出是你，刀尖垂了下去。她说天亮之前离开这里，然后替你把门关上了。', win: '两个人都站不稳了，满院子只剩下火烧木头的声音。真希把刀插回鞘里，说禅院家就到今天为止。' },
      { id: 'c7', n: '加茂家的新主人', s: 'A', tag: ['kamo'], w: 20, t: 7, d: '羂索顶着加茂宪伦的名号坐进了加茂家的主位，加茂宪纪被赶出了门。你拎着他的行李追出去，院墙上爬满了咒灵。', foe: ['g1h', 'g1', 'sg'], kill: 1, rel: { kamoN: 1 } },
      { id: 'c8', n: '总监部易主', s: 'A', tag: ['elder'], w: 18, t: 8, d: '涩谷之后，总监部发出的每一道命令都有同一个人的口气。你半夜去查印章，看见羂索坐在你的椅子上，朝你举了举茶杯。', up: { ctl: 1 }, rel: { kenjaku: 1 } },
      { id: 'c9', n: '截杀虎杖', s: 'A', w: 9, t: 7, d: '总监部恢复了虎杖的死刑，禅院直哉抢着来领这份功劳，在废弃的楼群里截住了你们。', foe: ['naoya'], kill: 1, ally: ['yuji', 'choso'], rel: { yuji: 1 } },
      { id: 'c10', n: '收点数', s: 'BC', w: 11, t: 7, lv: [4, 99], d: '结界里到处都是落单的人，你需要点数，对面那个人看起来也需要。', foe: ['haba', 'hanyu', 'remi', 's2', 'hazenoki', 'higuruma'], kill: 2 },
      { id: 'c11', n: '脑子里的开关', s: 'AC', tag: ['none', 'window', 'cult', 'broker'], no: ['f:awaken'], w: 60, t: 12, fx: 'awaken', d: '羂索隔着半个日本发动了无为转变，你脑子里有个开关啪地一声合上了。一只叫小金的式神飘到你面前，说你还有十九天可以选结界。' },
      { id: 'c12', n: '最后一点咒力', s: 'ABC', tag: ['heaven:half'], w: 40, t: 12, fx: 'zero', d: '有人在临死前替你把身上最后一点咒力带走了。你站起来的时候，听得见整栋楼里每一个人的心跳，手里的铁门像纸一样被你捏皱了。' },
      { id: 'c13', n: '还回来的一半', s: 'ABC', tag: ['trait:twin'], w: 34, t: 12, fx: 'twin', d: '你的双胞胎替你挡了一刀，把一直分走的那一半还给了你，让你带着两个人的份活下去。你抱着人坐到天亮，再站起来的时候，地面裂开了一圈。' },
      { id: 'c14', n: '御所湖的万', s: 'ABC', w: 7, t: 10, lv: [8, 99], d: '御所湖结界里，万霸占了伏黑津美纪的身体，正打扮着准备去见宿傩。她嫌你挡路。', foe: ['yorozu'], big: 1, kill: 2, rel: { yorozu: 1 } },
      { id: 'c15', n: '走出结界', s: 'C', w: 10, t: 4, lv: [0, 5], d: '结界刚落下的时候，普通人有一次出去的机会。你背着楼下的老人走了四个小时，从东京走到了千叶。', up: { body: 1 } },
      { id: 'c16', n: '空城里的觅食', s: 'B', tag: ['curse'], w: 13, t: 7, d: '东京的人都跑光了，剩下的恐惧却比人还多。你在空荡荡的地铁里一站一站吃过去，迎面走来一个泳者。', foe: ['s2', 'hari', 's1', 'hazenoki'], kill: 2, winup: { cap: 1 } },
    ],
  },
  train: {
    date: '2018年12月', n: '决战前夜', sky: ['#1B2440', '#5877B8', '#C4D4F2'],
    in: { A: '五条悟从狱门疆里出来，和宿傩约好了12月24日在新宿决一死战。剩下的人只有一个月可以变强。', B: '宿傩换上了伏黑惠的身体，和五条悟约好12月24日在新宿决一死战。', C: '东京二十三区下了疏散令，广播里说是恐怖袭击，没有人相信。' },
    cast: { A: ['yuji', 'yuta', 'maki', 'kusakabe', 'choso', 'hakari', 'gojo', 'shoko', 'uiui', 'higuruma', 'todo', 'ino', 'kamoN', 'miwa', 'utahime', 'miguel'], B: ['uraume', 'kenjaku', 'sukuna', 'haruta'], C: ['yuji', 'higuruma', 'takaba', 'hana', 'kashimo'] },
    ev: [
      { id: 't1', n: '交换灵魂', s: 'A', w: 13, t: 10, d: '忧忧的术式能让两个人互换灵魂。你在乙骨忧太的身体里待了一天，回来之后手脚都记住了那种感觉。', up: { ctl: 1, fight: 1 }, rel: { uiui: 1, yuta: 1 } },
      { id: 't2', n: '五条悟登门', s: 'A', tag: ['elder'], w: 46, t: 12, d: '五条悟从狱门疆里出来之后，先去了一趟总监部。走廊里的惨叫一间一间靠近，最后停在你的门外。', foe: ['gojo'], kill: 3, safe: 'gojo', safeText: '门开了一条缝，五条悟看见是你，说了声打扰，又把门关上了。第二天整层楼只有你一个人来上班。', win: '走廊尽头的墙没了，风直接灌进来。五条悟拍掉肩上的灰，说原来这里面还有一个能打的，把你的名字从名单上划掉了。' },
      { id: 't3', n: '最后的对练', s: 'AC', w: 12, t: 7, d: '离12月24日只剩两个星期，训练场从早到晚都有人。你的对手站到了对面。', foe: ['ino', 'kamoN', 'kusakabe', 'choso', 'yujiC', 'yuta'], kill: 0 },
      { id: 't4', n: '宿傩的沐浴', s: 'B', w: 13, t: 8, d: '里梅用磨碎的咒物泡了一池水，宿傩在里面沉了整整一夜。你守在门外，寒气把你的睫毛都冻白了。', up: { cap: 1, out: 1 }, rel: { uraume: 1 } },
      { id: 't5', n: '羂索的闲聊', s: 'B', w: 10, t: 7, d: '羂索说他不在乎输赢，只想看看自己想不到的东西。他问你要是能活一千年会做什么，你没答上来。', up: { ctl: 1 }, rel: { kenjaku: 1 } },
      { id: 't6', n: '虎杖的邀请', s: 'C', w: 16, t: 8, lv: [5, 99], turn: 'A', d: '虎杖悠仁找到你，说对付宿傩还差人手。你看着他鞠躬鞠到腰弯成直角，把手伸了过去。', rel: { yuji: 1, higuruma: 1 } },
      { id: 't7', n: '撤离东京', s: 'C', w: 11, t: 3, d: '高速公路堵了四十公里，后视镜里的天空一点点变黑。排在你后面的那辆车里，司机的位置上没有人。', foe: ['g4', 'g3', 'g2'], kill: 1 },
      { id: 't8', n: '替宿傩找飞天', s: 'B', no: ['curse'], w: 8, t: 7, d: '宿傩想把以前用过的兵器找回来，你和里梅翻遍了几座山里的古坟，守墓的东西醒了。', foe: ['g1', 'sg', 'sekiga'], kill: 1, rel: { uraume: 1 } },
      { id: 't9', n: '贪吃的一个月', s: 'B', tag: ['curse'], w: 11, t: 7, d: '整个东京都在害怕12月24日，你什么都不用做，光是趴着就在变大。', up: { cap: 1, body: 1 } },
    ],
  },
  shinjuku: {
    date: '2018年12月24日', n: '新宿决战', sky: ['#1A0606', '#A8181C', '#FF9A5A'],
    in: { A: '五条悟和两面宿傩在新宿开战，头一个小时就拆掉了整片街区。所有人都站在监视画面前面，等着轮到自己。', B: '五条悟和两面宿傩在新宿开战，隔着三条街都站不稳。羂索让你找个好位置，他说这种场面一千年也未必有一次。', C: '从避难所的屋顶往新宿方向看，整个下午天上都在打雷，楼一栋接一栋矮了下去。' },
    cast: { A: ['yuji', 'yuta', 'maki', 'kusakabe', 'choso', 'hakari', 'shoko', 'uiui', 'higuruma', 'todo', 'ino', 'nobara', 'kashimo', 'larue', 'miguel', 'takaba'], B: ['uraume', 'kenjaku', 'sukuna'], C: ['takaba', 'hana', 'higuruma', 'kashimo'] },
    ev: [
      { id: 'x1', n: '接在五条悟后面', s: 'AC', w: 14, t: 12, lv: [8.3, 99], d: '五条悟倒下之后，鹿紫云一化成雷冲了上去，也没能回来。宿傩活动着新长出来的四条手臂，脚下的新宿已经是一片平地，他抬头看向了你。', foe: ['sukunaW'], big: 1, kill: 3, ally: ['yuji', 'yuta', 'maki', 'higuruma', 'todo'], flag: '亲手终结了两面宿傩', win: '宿傩从伏黑惠身上一片片剥落下来，化成了黑灰。虎杖捧起最后那块血肉，问他要不要重新活一次，没有等到回答。' },
      { id: 'x2', n: '走在五条悟前面', s: 'A', w: 9, t: 12, lv: [11.8, 99], d: '五条悟笑着说他先上。你按住他的肩膀，说这次换你走在前面。宿傩看着你走过来，身后的高楼被他的咒力压得一层层往下塌。', foe: ['sukuna'], big: 1, kill: 3, flag: '代替五条悟战胜了全盛的两面宿傩', win: '新宿再也没有一栋站着的楼。五条悟坐在路边喝完一罐甜得发腻的饮料，说他终于也有看别人打架的一天。' },
      { id: 'x3', n: '对上里梅', s: 'A', w: 10, t: 10, lv: [6.5, 99], d: '里梅的寒气封住了整条街，呼出来的气落地就碎。秤金次跳着舞冲了进去，你从另一头夹击。', foe: ['uraume'], big: 1, kill: 2, ally: ['hakari'], win: '冰一块块碎了满地。里梅听见宿傩那边没了声音，自己停了手，跪坐在雪里再也没有动。' },
      { id: 'x4', n: '截住羂索', s: 'AC', w: 9, t: 12, lv: [8, 99], d: '羂索躲在结界的另一头等结局，高羽史彦正拉着他演漫才。你和乙骨忧太从后台摸了过去。', foe: ['kenjakuT'], big: 1, kill: 3, ally: ['takaba', 'yuta'], flag: '了结了活了一千年的羂索', win: '羂索的头滚出去好几圈，嘴里还说着真有意思。高羽史彦朝他鞠了一躬，说谢谢观赏。' },
      { id: 'x5', n: '抢运伤员', s: 'A', w: 13, t: 7, lv: [0, 9], d: '你和忧忧守在战场边上，每倒下一个人就冲进去拖回来一个。家入硝子的手从中午抖到天黑，一直没有停。', up: { body: 1 }, rel: { shoko: 1, uiui: 1 } },
      { id: 'x6', n: '替宿傩清场', s: 'B', w: 13, t: 8, d: '宿傩说他不想被打扰。你守在两条街以外，把赶来支援的人一个个拦下来。', foe: ['ino', 's1', 'kusakabe', 'choso', 'yujiC'], kill: 2 },
      { id: 'x7', n: '羂索的门票', s: 'B', w: 10, t: 8, d: '羂索想安安静静看完这一场，让你守着入口。来的人穿着一身奇怪的演出服，一上来就先鞠了个躬。', foe: ['takaba', 'yuta'], kill: 2, rel: { kenjaku: 1 } },
      { id: 'x10', n: '守在宿傩身前', s: 'B', w: 12, t: 12, lv: [7.5, 99], d: '宿傩的手臂断了两条，正在用反转术式往回长。乙骨、虎杖和真希同时从三个方向压了上来，挡在中间的只有你。', foe: ['yujiC', 'yuta', 'makiZ'], big: 1, kill: 3, ally: ['uraume'], flag: '让两面宿傩活到了最后', win: '你拖出来的那几十秒，够他把手臂重新长好。伏魔御厨子在你身后展开，两百米之内的一切都被切成了粉末，宿傩站在最高处大笑，全东京的咒灵同时朝他跪了下去。' },
      { id: 'x11', n: '背后一刀', s: 'B', own: 1, w: 1, t: 12, turn: 'A', d: '宿傩断掉的手臂还没有长好，他背对着你，正朝着虎杖悠仁大笑。你等这个空当等了两个月，提着刀走了上去。', foe: ['sukunaW'], boost: 2, big: 1, kill: 3, flag: '在最后关头从背后捅了宿傩一刀', win: '宿傩低头看着从胸口透出来的刀尖，说了一句有意思。虎杖悠仁的拳头跟着落了下来，千年的诅咒在你们两个中间散成了灰。' },
      { id: 'x8', n: '沿着铁轨往西', s: 'BC', w: 8, t: 4, lv: [0, 9], d: '你看了三分钟，确定这不是你能插手的战斗，转身沿着空荡荡的铁轨往西走。身后的雷声响了一整夜。' },
      { id: 'x9', n: '避难所的屋顶', s: 'C', w: 12, t: 4, lv: [0, 8], d: '最后一道光落下去之后，风停了。有人问你是不是结束了，你说是，虽然你也不知道自己为什么这么确定。' },
    ],
  },
  modulo1: {
    date: '2086年春', n: '星人来访', sky: ['#0A3D62', '#38C6B4', '#C6FFF0'], ship: 1,
    in: { A: '自称西姆利亚人的难民船停在内华达上空，五万人想在地球上找个住处。他们也会用咒力，美国人干脆把谈判丢给了日本。', B: '西姆利亚人的难民船停在内华达上空，全世界都盯着天上，没有人管地上的诅咒师。', C: '西姆利亚人的难民船停在内华达上空，新闻二十四小时不停，便利店的水和电池都卖光了。' },
    cast: { A: ['tsurugi', 'yuka', 'maru', 'uiui86', 'panda86'], B: ['cross', 'maru'], C: ['maru', 'yuka', 'nobara86'] },
    ev: [
      { id: 'o1', n: '护卫特使', s: 'A', w: 12, t: 6, d: '西姆利亚人派来一个叫玛尔的特使，要跟着术师出任务，看看地球人值不值得做邻居。你和乙骨真剑负责带他。', foe: ['g2', 'g1h', 'g1'], kill: 1, rel: { maru: 1, tsurugi: 1 } },
      { id: 'o2', n: '读不完的一年级', s: 'A', w: 11, t: 8, d: '有个孩子在同一所小学的一年级读了好多年，老师和同学谁都没觉得奇怪。乙骨忧花蹲下来和他说话，他抬起头，眼神像个老人。', foe: ['kidold'], kill: 1, ally: ['yuka', 'tsurugi'], rel: { yuka: 1 } },
      { id: 'o3', n: '天上的船', s: 'ABC', w: 8, t: 6, d: '你站在人群里抬头看，那条船大得把太阳都挡住了，船底的花纹像一只闭着的眼睛。', up: { ctl: 1 } },
      { id: 'o4', n: '趁乱接单', s: 'B', no: ['curse'], w: 13, t: 7, d: '你接了一单大的，赶来阻止你的是乙骨家的人。', foe: ['s2', 's1', 'tsurugi', 'yuka'], kill: 1 },
      { id: 'o5', n: '新的恐惧', s: 'B', tag: ['curse'], w: 14, t: 7, d: '人类对天上那条船的恐惧一夜之间涨了几倍，你吃得比过去十年都饱。', up: { cap: 1, out: 1 } },
      { id: 'o6', n: '囤货的夜晚', s: 'C', w: 11, t: 3, d: '你扛着两箱水往家走，路过的巷子里有人学着新闻主播的声音叫你的名字。', foe: ['fly', 'g4', 'g3'], kill: 1 },
    ],
  },
  modulo2: {
    date: '2086年夏', n: '卡里扬', sky: ['#103B2E', '#5FB04E', '#DDF5A8'], ship: 1,
    in: '在西姆利亚的鲁梅尔族眼里，咒灵长得和他们供奉的神兽卡里扬一模一样。术师祓除咒灵的录像传到了船上，谈判桌两边的人都不说话了。',
    cast: { A: ['tsurugi', 'yuka', 'maru', 'uiui86', 'nobara86', 'panda86'], B: ['cross', 'maru', 'dabra'], C: ['maru', 'cross', 'nobara86'] },
    ev: [
      { id: 'q1', n: '玛尔的脸色', s: 'A', w: 11, t: 7, d: '山里冒出一只比楼还高的咒灵，不祓除就会压过底下的镇子。玛尔站在旁边看着你，这次没有伸手。', foe: ['g1h', 'g1', 'sg'], kill: 1, rel: { maru: 1 } },
      { id: 'q2', n: '谈判桌上的刀', s: 'AC', w: 11, t: 8, d: '会谈谈到一半，术师这边有人忽然对克罗斯动了手。西姆利亚人全站了起来，奥斯基的拳头先到了你面前。', foe: ['oski', 'cross'], kill: 1, lv: [5, 99] },
      { id: 'q3', n: '忧花的诊断书', s: 'A', w: 9, t: 6, d: '乙骨忧花让你替她保密。诊断书上写着脑部的病，剩下的时间大概半年。她说完又去训练场练了两个小时。', rel: { yuka: 1, tsurugi: 1 } },
      { id: 'q4', n: '两头下注', s: 'B', no: ['curse'], w: 12, t: 7, d: '你把地球这边的情报卖给船上，又把船上的情报卖回地球，两边都以为你站在自己这头。', up: { eff: 1 }, rel: { cross: 1 } },
      { id: 'q5', n: '被当成神兽', s: 'B', tag: ['curse'], w: 14, t: 7, d: '几个鲁梅尔族的孩子在山里撞见了你。他们没有逃，还把带来的吃的全放在了你面前。', up: { body: 1, cap: 1 }, rel: { dabra: 1 } },
      { id: 'q6', n: '楼下的新邻居', s: 'C', w: 11, t: 5, d: '你楼下搬来一家西姆利亚人，语言不通，每天早上都在你门口放一束不知名的草。', rel: { maru: 1, cross: 1 } },
      { id: 'q7', n: '护送回家', s: 'C', w: 9, t: 4, d: '有人在街上围着西姆利亚的小孩扔石头，你把孩子护在身后，暗处还有东西在盯着你们。', foe: ['g4', 'g3', 'g2'], kill: 1 },
    ],
  },
  modulo3: {
    date: '2086年秋', n: '东京决斗', sky: ['#2A1140', '#E0567A', '#FFD27A'], ship: 1,
    in: '西姆利亚人要在东京建国，不答应就用决斗来定。达布拉和玛尔从船上走了下来，对面站着乙骨真剑和乙骨忧花。',
    cast: { A: ['tsurugi', 'yuka', 'yuji86', 'uiui86', 'nobara86', 'maru'], B: ['dabra', 'cross', 'maru'], C: ['yuji86', 'maru', 'nobara86'] },
    ev: [
      { id: 'z1', n: '对上达布拉', s: 'AC', w: 10, t: 12, lv: [8.5, 99], d: '达布拉从天上走下来，光跟在他身后，海面被照得一片雪白。忧花已经站不稳了，还在把影子往外铺。', foe: ['dabra'], big: 1, kill: 2, ally: ['yuka', 'yuji86'], flag: '在东京决斗里赢下了达布拉', win: '达布拉收起了光，海浪这才重新落下来。他说在他的星球上没有人能让他后退一步，你是第一个。' },
      { id: 'z2', n: '对上玛尔', s: 'AC', w: 11, t: 12, lv: [7.5, 99], d: '玛尔站在你对面，说他不想打，可是船上还有五万人在等一个能住的地方。他抬起手，周围的楼开始往天上飘。', foe: ['maru'], big: 1, kill: 1, ally: ['tsurugi'], flag: '赢了玛尔，又和他一起想办法', rel: { maru: 1 }, win: '飘在天上的楼一栋栋落回原处。玛尔躺在碎石里笑了，说既然你们这么能打，那就一起想个办法。' },
      { id: 'z3', n: '虎杖悠仁', s: 'ABC', w: 10, t: 10, d: '两边打到一半，一个看起来二十来岁的男人走进战场，几道血线划过去，所有人都动不了了。他已经活了八十多年，名字叫虎杖悠仁。', up: { ctl: 1, fight: 1 }, rel: { yuji86: 1 } },
      { id: 'z4', n: '守着街区', s: 'AC', w: 10, t: 6, d: '决斗的动静把全城的咒灵都引了出来，术师们守着各自的街区，你这条街上来了好几拨。', foe: ['g2', 'g1h', 'g1', 'sg'], kill: 1 },
      { id: 'z5', n: '替船上的人开路', s: 'B', w: 13, t: 8, d: '达布拉答应过，赢了之后东京有你一份。拦在路上的是本地的术师。', foe: ['s1', 'tsurugi', 'yuka'], kill: 2, rel: { dabra: 1 } },
      { id: 'z6', n: '从窗户往外看', s: 'C', w: 10, t: 4, d: '你带着楼下那家西姆利亚人一起躲进浴室，两边都不会说对方的话，就一起数着远处的响声。', rel: { cross: 1 } },
    ],
  },
};
const MODERN = ['birth', 'plasma', 'geto', 'yuta', 'parade', 'finger', 'mahito', 'event', 'bridge', 'shibuya', 'culling', 'train', 'shinjuku'];
const PATH = {
  nara: ['nara1', 'nara2', 'pact'], heian: ['heian1', 'heian2', 'heian3', 'pact'], keicho: ['edo1', 'edo2', 'pact'], kashimo: ['edo2', 'edo3', 'pact'], meiji: ['meiji1', 'meiji2', 'pact'],
  modulo: ['modulo1', 'modulo2', 'modulo3'],
};
const REBORN = ['culling', 'train', 'shinjuku'];
const ROLE = {
  student: { any: '拜在名师门下的年轻术师' }, teacher: { any: '带着三个徒弟的术师' }, support: { any: '跟在术师身后布帐记账的随从' },
  elder: { nara: '朝廷里掌管祭祀的官员', heian: '藤原北家的座上宾', edo: '幕府请来的术师', meiji: '总监部里最早的那批人' },
  window: { any: '天生看得见鬼的平民' }, broker: { any: '替人牵线搭桥的商人' }, free: { any: '四处云游的术师' }, curser: { any: '收钱咒人的术师' }, none: { any: '一个普通百姓' }, cult: { any: '供奉天元的信徒' },
  plain: { any: '会自己走路的人偶' }, puppet: { any: '被人牵着线的人偶' }, memory: { any: '装着死者记忆的人偶' }, mutant: { any: '有自己想法的人偶' },
};
const PICK = {
  nara2: '大佛开眼的这一天，你想做什么？', heian2: '讨伐队今晚就要进山，你怎么走？', edo1: '御前比武已经开始，你要做什么？', edo3: '羂索把你的名字写进了推荐信，你去不去？', meiji1: '寺院里的灯又亮了一整夜，你怎么办？',
  plasma: { A: '天内理子的命悬赏三千万，你站在哪里？', B: '三千万的悬赏挂出来了，你打算怎么办？', C: '这几天你想去哪里？' },
  geto: { A: '夏油杰杀光了一个村子，你怎么办？', B: '夏油杰开始招人了，你怎么办？', C: '村子出事之后，你想去哪里？' },
  parade: '两千只咒灵同时落了下来，你去哪边？', shibuya: '涩谷的帐已经落下，今晚往哪边走？', culling: '十个结界都亮着，你往哪里去？', shinjuku: '两面宿傩就在对面，你站在哪里？', modulo3: '决斗马上开始，你要做什么？',
};
const GO = {
  n7: '留下来听天元讲法', n8: '去守大佛的南门', n9: '去找那个争了一下午的术师', n10: '写下第一条教规', n11: '一个人走夜路回家', n12: '爬进大殿偷香火',
  e8: '跟着队伍进山', e9: '一个人去见两面宿傩', e10: '等打完了去收尸', e11: '去宿傩的厨房找活干', e12: '去山谷里捡兵器', e13: '趴在草里看他走过去', e20: '放下刀，改投两面宿傩',
  d1: '跳进赛场拦魔虚罗', d2: '坐在看台上看到底', d3: '去给禅院家主试招', d4: '比武之前先杀掉一个家主', d5: '去桥上会那个辻斩', d6: '去关原的雾里走一趟', d7: '去古战场吃怨气',
  d14: '接下推荐，去见鹿紫云一', d15: '躲在破庙里看一整夜', d16: '替羂索送推荐信', d17: '去收拾雷后的荒村', d18: '让羂索再找一个对手',
  i1: '推开寺院正殿的门', i2: '挡住加茂家的追兵', i3: '去熊本见那些亡灵', i4: '替加茂宪伦找材料', i5: '装作没看见那盏灯', i6: '去吃新时代的害怕',
  p1: '跟着去冲绳', p2: '守住酒店的楼梯口', p3: '挡在薨星宫门前', p4: '亲自签下护卫令', p5: '抢在所有人前面动手', p6: '替甚尔跑腿', p7: '坐在信徒中间鼓掌', p8: '去海边走走', p9: '去看海里的影子', p10: '正面等甚尔找上门', p11: '自己走进薨星宫', p12: '收了定金再反水',
  g1: '赶去山里接应七海和灰原', g2: '顺着残秽去拦夏油杰', g3: '接着出任务', g4: '和九十九由基聊一聊', g5: '坐到夏油杰对面', g6: '会会那个收咒灵的人', g7: '去看那个空笼子', g8: '守住自己的地盘', g9: '跟夏油杰一起走',
  h1: '去守新宿', h2: '去守京都', h3: '去拦米格尔', h4: '掉头赶回高专', h5: '陪米格尔拖住五条悟', h6: '跟夏油杰杀回高专', h7: '混在两千只咒灵里', h8: '照常过平安夜',
  s1: '去拆掉那层帐', s2: '跟冥冥去明治神宫前站', s3: '去救伊地知', s4: '冲进陀艮的领域', s5: '去救七海建人', s6: '去救钉崎野蔷薇', s7: '去抢狱门疆', s8: '去挡两面宿傩', s9: '带普通人出去', s10: '去站台堵五条悟', s11: '拦住下楼的术师', s12: '躲进试衣间', s13: '替五条悟挪开人墙', s14: '和体内的宿傩抢身体', s15: '临阵倒戈，帮术师那边',
  c1: '进东京第1结界', c2: '进东京第2结界', c3: '去仙台会那四个人', c4: '去樱岛帮真希', c5: '去薨星宫帮九十九由基', c6: '拦住杀回家的真希', c7: '替加茂家守门', c8: '留在总监部和羂索周旋', c9: '护着虎杖悠仁', c10: '到处收点数', c11: '打开脑子里的开关', c12: '舍掉最后一点咒力', c13: '收下另一半', c14: '去御所湖会一会万', c15: '趁早走出结界', c16: '在空城里觅食',
  x1: '接在五条悟后面上场', x2: '抢在五条悟前面上场', x3: '去对付里梅', x4: '去截住羂索', x5: '守在场边抢运伤员', x6: '替宿傩清场', x7: '替羂索看门', x8: '沿着铁轨离开', x9: '在避难所屋顶上看着', x10: '守在宿傩身前', x11: '从背后捅宿傩一刀',
  z1: '对上达布拉', z2: '对上玛尔', z3: '去等虎杖悠仁', z4: '守住自己的街区', z5: '替船上的人开路', z6: '关好门窗看着',
};
const DAILY = [
  { id: 'a1', n: '抱着咒骸看电影', s: 'A', at: 'M', w: 9, t: 8, d: '夜蛾正道给了你一只咒骸，咒力一乱它就揍你一拳。你抱着它看完了二十部电影，最后一部一下都没挨。', up: { ctl: 1 } },
  { id: 'a2', n: '和真希对练', s: 'A', at: 'yuta parade finger mahito event bridge', w: 9, t: 8, d: '禅院真希用一根木棍把你撂倒了三十多次，到第三十七次，你终于抓住了棍子的另一头。', up: { fight: 1 }, rel: { maki: 1 } },
  { id: 'a3', n: '熊猫的摔跤课', s: 'A', at: 'yuta parade finger mahito event bridge shibuya', w: 8, t: 7, d: '熊猫每天早上在操场等你，规则是谁先被扔出圈谁请客。你请了半个月，后来轮到它掏钱了。', up: { body: 1 }, rel: { panda: 1 } },
  { id: 'a4', n: '跑后山', s: 'A', at: 'M', w: 8, t: 7, d: '高专后山有上千级台阶，你扛着沙袋一天跑三个来回，跑到后来连沙袋都嫌轻。', up: { body: 1 } },
  { id: 'a5', n: '写任务报告', s: 'A', at: 'M', w: 7, t: 3, d: '你写了一晚上的任务报告，天亮才发现把咒灵的等级填错了。' },
  { id: 'a6', n: '喜久福', s: 'A', at: 'yuta parade finger mahito event bridge', w: 7, t: 5, d: '五条悟出差回来，拎着一大袋喜久福往你桌上一放，说这是封口费，至于要封什么，他没讲。', rel: { gojo: 1 } },
  { id: 'a7', n: '家入的小课', s: 'A', at: 'plasma geto yuta parade finger mahito event bridge train', w: 7, t: 7, d: '家入硝子讲反转术式只会用拟声词，咻的一下，再嘿的一下。你听得一头雾水，咒力的浪费倒是真的少了。', up: { eff: 1 }, rel: { shoko: 1 } },
  { id: 'a8', n: '两罐咖啡', s: 'A', at: 'yuta parade finger mahito event bridge shibuya', w: 6, t: 5, d: '七海建人买了两罐咖啡，和你在长椅上坐了二十分钟。两个人什么都没聊，谁也没觉得不自在。', rel: { nanami: 1 } },
  { id: 'a9', n: '高田酱握手会', s: 'A', at: 'yuta parade finger mahito event bridge', w: 6, t: 5, d: '东堂葵拉你去高田酱的握手会，排了四个小时。轮到你的时候，他在后面哭得比谁都响。', rel: { todo: 1 } },
  { id: 'a10', n: '连着出任务', s: 'A', at: 'M', w: 9, t: 7, d: '一个星期接了九个任务，睡觉都在车上。到最后一单，你一拳打出去，那只咒灵没来得及叫就散了。', up: { out: 1 } },
  { id: 'a11', n: '打坐', s: 'A', at: 'M', w: 8, t: 7, d: '你每天把咒力放空，再一点一点攒满，像是在一口井里往下挖。半个月之后，井底又冒出了新的水。', up: { cap: 1 } },
  { id: 'a12', n: '冥冥的理财课', s: 'A', at: 'yuta parade finger mahito event bridge', w: 6, t: 7, d: '冥冥教你怎么用最少的咒力办完一件事，学费贵得离谱，效果也好得离谱。', up: { eff: 1 }, rel: { meimei: 1 } },
  { id: 'a13', n: '忌库值班', s: 'A', at: 'M', w: 7, t: 7, d: '你在忌库值了七天夜班，箱子里总有东西叫你的名字。到第七天，你已经能一边打哈欠一边给它们换封条。', up: { ctl: 1 } },
  { id: 'a14', n: '肉丸火锅', s: 'A', at: 'finger mahito event bridge', w: 7, t: 5, d: '虎杖悠仁在宿舍煮了一大锅肉丸火锅，整层楼的人都闻着味道挤了进来，伏黑惠的床被坐塌了一角。', rel: { yuji: 1, megumi: 1 } },
  { id: 'a15', n: '发烧', s: 'AC', at: 'M', w: 4, t: 2, d: '你烧了三天，梦见一只四条手臂的怪物坐在骨头堆上看你，醒来的时候枕头全湿了。' },
  { id: 'a16', n: '学长们的篮球', s: 'A', at: 'plasma geto', w: 8, t: 6, d: '五条悟和夏油杰打篮球从来不讲规矩，一个用术式抢断，一个让咒灵挡拆。你被夹在中间跑了一下午，居然还进了两个球。', up: { fight: 1 }, rel: { gojo: 1, geto: 1 } },
  { id: 'a17', n: '天台上的烟', s: 'A', at: 'plasma geto', w: 6, t: 5, d: '家入硝子在天台上抽烟，夏油杰靠着栏杆发呆，五条悟在底下大喊谁动了他的布丁。你想过这样的下午能一直过下去。', rel: { shoko: 1, geto: 1 } },
  { id: 'a18', n: '灰原的便当', s: 'A', at: 'plasma geto', w: 6, t: 5, d: '灰原雄做便当从来都是做两人份，另一份见谁给谁，今天轮到你。', rel: { haibara: 1, nanami: 1 } },
  { id: 'a19', n: '跟着胀相练血', s: 'A', at: 'culling train', w: 7, t: 7, d: '胀相教你怎么让咒力跟着血一起走，讲到一半就开始讲他的九个弟弟，讲完天都亮了。', up: { ctl: 1 }, rel: { choso: 1 } },
  { id: 'a20', n: '日下部的规矩', s: 'A', at: 'culling train', w: 8, t: 8, d: '日下部笃也的训练只有一条规矩，活着回来的才算数。你学会了怎么输得慢一点，也学会了怎么在最后关头不输。', up: { fight: 1 }, rel: { kusakabe: 1 } },
  { id: 'a21', n: '废墟里的泡面', s: 'AC', at: 'culling', w: 7, t: 4, d: '东京停电一个星期了，你在便利店的废墟里翻出最后两桶泡面，和一个不认识的人分着吃了。' },
  { id: 'a22', n: '不睡觉的训练场', s: 'A', at: 'train shinjuku', w: 9, t: 8, d: '训练场的灯二十四小时没有关过。你把同一招练了四千遍，练到最后一遍，地板自己裂开了。', up: { out: 1 } },
  { id: 'a23', n: '新年的约定', s: 'A', at: 'train shinjuku', w: 6, t: 5, d: '有人提议打完之后一起去看新年的第一次日出，大家嘴上都嫌起得太早，最后每个人都把名字写在了纸上。', rel: { yuji: 1, maki: 1 } },
  { id: 'l1', n: '开不完的会', s: 'A', tag: ['elder'], at: 'M', w: 8, t: 3, d: '总监部的会从早上开到晚上，屏风后面的人轮流咳嗽，最后决定下个星期再开一次。' },
  { id: 'l2', n: '翻旧卷宗', s: 'A', tag: ['elder', 'gojo', 'zenin', 'kamo'], at: 'M', w: 10, t: 8, d: '你把族里两百年前的卷宗搬出来看了一个月，结界术的几处老问题忽然全想通了。', up: { ctl: 1 } },
  { id: 'l3', n: '和乐岩寺喝茶', s: 'A', tag: ['elder'], at: 'M', w: 7, t: 5, d: '乐岩寺嘉伸请你喝茶，两个人从茶叶聊到规矩，又从规矩聊到五条悟，茶凉了三回。', rel: { gakuganji: 1 } },
  { id: 'l4', n: '家里的训练场', s: 'A', tag: ['zenin', 'kamo', 'gojo'], at: 'M', w: 9, t: 8, d: '族里的长辈把你关进训练场，赢一场才给一顿饭吃。你有三天没吃上饭，第四天吃了三顿。', up: { fight: 1 } },
  { id: 'l5', n: '御三家的宴席', s: 'A', tag: ['zenin', 'kamo', 'gojo', 'elder'], at: 'M', w: 6, t: 5, d: '御三家难得坐到一张桌子上，禅院直毘人喝了一缸酒，禅院直哉坐在你对面，从头到尾没有一句好话。', rel: { naobito: 1, naoya: 1 } },
  { id: 'u1', n: '接了一单', s: 'B', no: ['curse'], at: 'M', w: 10, t: 7, d: '目标是个欠钱不还的老板。你在他办公室的地毯底下贴了三张符，第四天他就自己搬进了医院。', up: { out: 1 } },
  { id: 'u2', n: '和孔时雨谈价钱', s: 'BC', no: ['curse'], at: 'birth plasma geto yuta', w: 7, t: 5, d: '孔时雨把价钱压了三次，烟灰弹进了你的咖啡里。你还是接了，他从来不拖欠尾款。', rel: { kong: 1 } },
  { id: 'u3', n: '被追了四个县', s: 'B', no: ['curse'], at: 'M', w: 9, t: 7, d: '高专的人追了你四个县。你学会了把咒力收到只剩一线，在车站的储物柜里躲了整整一夜。', up: { eff: 1 } },
  { id: 'u4', n: '地下擂台', s: 'B', no: ['curse'], at: 'M', w: 9, t: 7, d: '地下擂台一晚上打七场，奖金被抽走了一半。你赢到最后一场的时候，台下已经没有人敢下注了。', up: { fight: 1 } },
  { id: 'u5', n: '海边的旅馆', s: 'B', no: ['curse'], at: 'M', w: 6, t: 3, d: '你换了个名字住进海边的旅馆，老板娘以为你是来写小说的，每天都给你多加一个鸡蛋。' },
  { id: 'u6', n: '练手', s: 'B', no: ['curse'], at: 'M', w: 8, t: 7, d: '你把同一个咒拆开又装上，拆到第六十遍，终于弄明白了它是怎么活的。', up: { ctl: 1 } },
  { id: 'u7', n: '给夏油大人跑腿', s: 'B', no: ['curse'], at: 'yuta parade', w: 7, t: 5, d: '菜菜子和美美子缠着夏油杰要去原宿，他走不开，就把两个人塞给了你，还塞给你一张长长的购物单。', rel: { nanako: 1, geto: 1 } },
  { id: 'k1', n: '医院的走廊', s: 'B', tag: ['curse'], at: 'M', w: 10, t: 7, d: '你在一间医院的走廊里蹲了半个月，把所有人的害怕都吃了下去。', up: { cap: 1 } },
  { id: 'k2', n: '学着说话', s: 'B', tag: ['curse'], at: 'M', w: 8, t: 7, d: '你躲在天花板上听人类讲话，学会了第一句完整的句子。说出口的那一刻，你忽然觉得咒力也听话了很多。', up: { ctl: 1 } },
  { id: 'k3', n: '打猎', s: 'B', tag: ['curse'], at: 'M', w: 9, t: 7, d: '你在一栋烂尾楼里等了三个晚上，等来四个试胆的年轻人和一个多管闲事的术师。', up: { out: 1 } },
  { id: 'k4', n: '陀艮的沙滩', s: 'B', tag: ['curse'], at: 'finger mahito event bridge', w: 7, t: 5, d: '你在陀艮的沙滩上躺了一天。真人往漏瑚头上放了一串鱿鱼，花御说这样烤会糊。', rel: { dagon: 1, jogo: 1, mahito: 1 } },
  { id: 'k5', n: '蜕壳', s: 'B', tag: ['curse'], at: 'M O Z', w: 9, t: 7, d: '你把旧的身体留在了地底下，新长出来的那层壳硬得连刀都砍不动。', up: { body: 1 } },
  { id: 'k6', n: '模仿术师', s: 'B', tag: ['curse'], at: 'M Z', w: 8, t: 7, d: '你跟在两个术师后面看他们练拳，看了整整一个月。他们下一次遇见你的时候，发现你会的比他们还多。', up: { fight: 1 } },
  { id: 'c1', n: '打工', s: 'C', at: 'M', w: 7, t: 3, d: '你在便利店上夜班，凌晨三点进来一个浑身湿透的客人，买了十把伞，付的是昭和年间的纸币。' },
  { id: 'c2', n: '晨跑', s: 'C', at: 'M Z', w: 9, t: 5, d: '你每天早上绕着公园跑十圈，跑了一个夏天，爬六楼再也不用停下来喘气。', up: { body: 1 } },
  { id: 'c3', n: '防身课', s: 'C', at: 'M Z', w: 9, t: 5, d: '你报了一个防身课，教练是个退役的警察，专教怎么对付比自己强的人。', up: { fight: 1 } },
  { id: 'c4', n: '没有脸的乘客', s: 'C', at: 'M', w: 7, t: 3, d: '电车上坐着一个没有脸的人。你低头玩了四十分钟手机，手心全是汗，下车的时候它朝你点了点头。', lv: [0, 5] },
  { id: 'c5', n: '烧起来的护身符', s: 'C', at: 'M', w: 6, t: 4, d: '你去神社求了个护身符，回家的路上它自己烧了起来，你一口气跑过了三个路口。', up: { ctl: 1 }, lv: [0, 5] },
  { id: 'c6', n: '旧书店', s: 'C', at: 'M Z', w: 6, t: 5, d: '你在旧书店淘到一本讲呼吸法的小册子，照着练了一个月，才知道那股热流原来叫咒力。', up: { cap: 1 } },
  { id: 'c7', n: '试用新力量', s: 'C', tag: ['awake', 'reborn', 'free'], at: 'M', w: 11, t: 8, d: '你在没人的停车场里把术式从头到尾试了一遍，第二天新闻说那里发生了煤气爆炸。', up: { ctl: 1 } },
  { id: 'c8', n: '学坐电梯', s: 'C', tag: ['reborn'], at: 'culling train', w: 11, t: 5, d: '你花了三天学会坐电梯，又花了三天才肯承认，便利店的饭团比从前宫里的还要好吃。' },
  { id: 'c9', n: '一个人的训练', s: 'C', tag: ['awake', 'reborn', 'free', 'vessel'], at: 'M', w: 10, t: 7, d: '没有老师，也没有对手，你就和自己的影子打，打到影子先趴下为止。', up: { fight: 1 } },
  { id: 'c10', n: '高架桥下', s: 'C', tag: ['awake', 'reborn', 'vessel'], at: 'M', w: 9, t: 7, d: '每天都有人来高架桥下找你要点数，你把他们一个个送走，出手一次比一次重。', up: { out: 1 } },
  { id: 'o1', n: '抄经', s: 'ABC', no: ['curse'], at: 'nara1 nara2 heian1 heian2 heian3', w: 9, t: 6, d: '你在寺里抄了一个月经，抄到最后，笔尖上的咒力能停在一个字上不动。', up: { ctl: 1 } },
  { id: 'o2', n: '陪芦屋贞纲练剑', s: 'AC', at: 'heian1 heian2 heian3', w: 9, t: 8, d: '芦屋贞纲闭着眼睛站在圈子里，让你从任何方向砍他。你砍了三百刀，最后一刀削掉了他一根头发。', up: { fight: 1 }, rel: { ashiya: 1 } },
  { id: 'o3', n: '听源信讲地狱', s: 'AC', at: 'heian1 heian2 heian3', w: 6, t: 5, d: '源信和尚讲地狱讲了整整三天，听的人越来越少，最后只剩你和一只趴在房梁上的咒灵。', rel: { genshin: 1 } },
  { id: 'o4', n: '没有炭的冬天', s: 'AC', at: 'heian1 heian2 heian3 nara1', w: 6, t: 3, d: '这个冬天冷得出奇，炭全被大臣家买走了。你靠咒力给自己取暖，睡着之后总会被冻醒。', up: { eff: 1 } },
  { id: 'o5', n: '砍柴', s: 'ABC', no: ['curse'], at: 'O', w: 8, t: 5, d: '山里的树又粗又硬，斧头卷了三把刃，你就开始用手劈。', up: { body: 1 } },
  { id: 'o6', n: '走东海道', s: 'AC', at: 'edo1 edo2 edo3', w: 9, t: 5, d: '你沿着东海道从京都走到江户，一路上遇见山贼四次，浪人两次，会说话的地藏一次。', up: { body: 1 } },
  { id: 'o7', n: '雨里练棍', s: 'ABC', no: ['curse'], at: 'edo2 edo3', w: 9, t: 7, d: '你学着鹿紫云一的样子在雨里练棍，棍头每次点到水洼，水面都会先塌下去一块。', up: { out: 1 } },
  { id: 'o8', n: '看相扑', s: 'AC', at: 'edo1 edo2 edo3', w: 6, t: 3, d: '你挤在人堆里看了一下午相扑，压的那位输了，晚饭只剩一碗清汤荞麦面。' },
  { id: 'o9', n: '道场借宿', s: 'AC', at: 'edo1 edo2 edo3 meiji1 meiji2', w: 9, t: 7, d: '你在道场借宿，拿陪练抵房钱。住到第二个月，馆主说该换他给你交钱了。', up: { fight: 1 } },
  { id: 'o10', n: '西洋操', s: 'AC', at: 'meiji1 meiji2', w: 8, t: 5, d: '新式学堂教大家做西洋操，动作难看得要命，你跟着做了半年，肩膀宽了一圈。', up: { body: 1 } },
  { id: 'o11', n: '剪头发', s: 'ABC', no: ['curse'], at: 'meiji1', w: 6, t: 3, d: '街上贴了断发令，你在理发店门口站了一刻钟，进去的是个旧人，出来的人连你自己都不认识。' },
  { id: 'o12', n: '黑市里的咒物', s: 'B', no: ['curse'], at: 'O', w: 9, t: 7, d: '你在黑市用三张假符换了一截真的手指骨，揣在怀里睡了一个月，咒力也跟着沉了下来。', up: { cap: 1 } },
  { id: 'o13', n: '拿死囚练手', s: 'B', no: ['curse'], at: 'O', w: 8, t: 7, d: '牢头收了你的钱，每个月放一个死囚给你当对手，赢的人可以走出去。你每个月都走了出去。', up: { fight: 1 } },
  { id: 'o14', n: '荒坟过冬', s: 'B', tag: ['curse'], at: 'O', w: 11, t: 7, d: '你在荒坟里睡了一个冬天，醒过来的时候，附近的村子已经开始给你上供了。', up: { cap: 1 } },
  { id: 'o15', n: '吃掉同类', s: 'B', tag: ['curse'], at: 'O', w: 9, t: 7, d: '隔壁山头来了一只新的咒灵，自称是你的邻居。第二天，那个山头也是你的了。', up: { out: 1 } },
  { id: 'o16', n: '守夜', s: 'AC', at: 'O', w: 8, t: 6, d: '你给庄屋守了一个月的夜，每天数着更声调匀呼吸，咒力的底子一点点厚了起来。', up: { cap: 1 } },
  { id: 'z1', n: '忧忧的道场', s: 'A', at: 'Z', w: 9, t: 8, d: '忧忧的道场里挂着日下部笃也的旧木刀，规矩也是他留下的，活着回来的才算数。', up: { fight: 1 }, rel: { uiui86: 1 } },
  { id: 'z2', n: '六十八年前的档案', s: 'AC', at: 'Z', w: 8, t: 7, d: '高专的档案室里锁着2018年的全部记录，你一页一页看完，才知道现在这些规矩都是谁用命换回来的。', up: { ctl: 1 } },
  { id: 'z3', n: '看望熊猫', s: 'A', at: 'Z', w: 7, t: 5, d: '你给忌库里的熊猫带了一袋竹子，它说自己其实更爱吃卡尔帕斯香肠。', rel: { panda86: 1 } },
  { id: 'z4', n: '逛便利店', s: 'AC', at: 'Z', w: 8, t: 5, d: '玛尔在便利店里站了一个小时，把每一种饮料都买了一瓶，最后宣布地球值得被好好对待。', rel: { maru: 1 } },
  { id: 'z5', n: '虎杖留下的训练表', s: 'A', at: 'Z', w: 9, t: 8, d: '训练场的墙上贴着一张发黄的训练表，落款是虎杖悠仁。你照着做了一个月，第一个星期天天吐。', up: { body: 1 } },
  { id: 'z6', n: '没有生意的一年', s: 'B', no: ['curse'], at: 'Z', w: 8, t: 6, d: '大家都在担心外星人，没有人有空恨别人。你闲着没事，把压箱底的咒全都重新练了一遍。', up: { ctl: 1 } },
  { id: 'z7', n: '天线塔顶', s: 'B', tag: ['curse'], at: 'Z', w: 9, t: 7, d: '你爬到天线塔顶上，对着那条船坐了一夜，全城的害怕像风一样从你身边吹过去。', up: { cap: 1 } },
  { id: 'z8', n: '接单子', s: 'B', no: ['curse'], at: 'Z', w: 8, t: 7, d: '有个议员想让对手闭嘴三天，你让他闭了一个星期。', up: { out: 1 } },
  { id: 'a24', n: '帮伊地知跑腿', s: 'A', at: 'yuta parade finger mahito event bridge', w: 5, t: 4, d: '伊地知把一沓地图和三份盒饭塞给你，让你趁热送到四个不同的县。你送完最后一份，自己那份已经在车里放凉了。', rel: { ijichi: 1 } },
  { id: 'a25', n: '和狗卷一组', s: 'A', at: 'yuta parade finger mahito event bridge', w: 7, t: 7, d: '你和狗卷棘一组出任务，两个人全程没有说过一句完整的话，配合却好得出奇，一个星期清掉了六只二级。', up: { out: 1 }, rel: { toge: 1 } },
  { id: 'a26', n: '京都校的客人', s: 'A', at: 'finger mahito event bridge', w: 6, t: 5, d: '京都校的人来东京办事，西宫桃、三轮霞和真依挤在你的宿舍里吃了一下午点心，走的时候把垃圾也留给了你。', rel: { miwa: 1, momo: 1, mai: 1 } },
  { id: 'a27', n: '秤的地下拳场', s: 'A', at: 'yuta parade culling train', w: 7, t: 8, d: '秤金次的拳场不许用术式，只许用拳头。你站到第八场，观众已经开始喊你的名字，秤说你身上有热。', up: { fight: 1 }, rel: { hakari: 1 } },
  { id: 'a28', n: '反复拆结界', s: 'A', at: 'M', w: 7, t: 7, d: '你把同一层结界布了又拆，拆了又布，练到第三百次，它薄得像张纸，却怎么捅都捅不破。', up: { ctl: 1 } },
  { id: 'a29', n: '一整天的觉', s: 'AC', at: 'M', w: 5, t: 3, d: '你一觉睡了十九个小时，醒来时手机上有四十二个未接来电，三十九个是同一个人打的，内容是问你要不要吃拉面。' },
  { id: 'a30', n: '大雨里的护送', s: 'A', at: 'M', w: 6, t: 6, d: '你护送一家五口从闹鬼的公寓搬出来，雨下得什么都看不见。最小的孩子一路趴在你背上，下车的时候问你是不是超人。', up: { body: 1 } },
  { id: 'l6', n: '给学生定级', s: 'A', tag: ['elder', 'teacher'], at: 'M', w: 7, t: 5, d: '你花了两天给一批学生写评语，写到最后一个，发现自己把当年别人写给你的那句话原样抄了上去。' },
  { id: 'l7', n: '闭门修行', s: 'A', tag: ['elder', 'teacher'], at: 'M', w: 8, t: 7, d: '你推掉了所有的会，在后山的石室里坐了四十天。出来那天，门口的灯笼没有风也自己晃了起来。', up: { cap: 1 } },
  { id: 'u8', n: '黑市淘符', s: 'B', no: ['curse'], at: 'M', w: 7, t: 6, d: '你在黑市淘到一叠旧符，卖家以为是废纸。你照着上面的笔迹描了半个月，把写符的人的咒力也学了过来。', up: { cap: 1 } },
  { id: 'u9', n: '同行聚会', s: 'B', no: ['curse'], at: 'finger mahito event bridge', w: 7, t: 5, d: '组屋鞣造请客，桌上坐了六个诅咒师，谁都不肯先动筷子。最后重面春太吃了一口，大家才放下心来。', rel: { juzo: 1, haruta: 1 } },
  { id: 'u10', n: '雪山里的客户', s: 'B', no: ['curse'], at: 'M', w: 7, t: 6, d: '客户住在雪山顶上，你扛着工具爬了两天，办完事又走了两天下来，靴子里倒出来的全是冰。', up: { body: 1 } },
  { id: 'k7', n: '钻进铁轨', s: 'B', tag: ['curse'], at: 'M', w: 8, t: 7, d: '你在地铁的隧道里来回跑，和末班车比谁更快。后来司机们都说，那段路上的风会笑。', up: { fight: 1 } },
  { id: 'k8', n: '第二颗心', s: 'B', tag: ['curse'], at: 'M Z', w: 8, t: 7, d: '你把吃下去的害怕分成两份，一份拿来用，一份藏在更深的地方。后来再怎么打，身体里都还剩着一半。', up: { eff: 1 } },
  { id: 'k9', n: '废弃游乐园', s: 'B', tag: ['curse'], at: 'M', w: 7, t: 4, d: '你搬进一座废弃的游乐园，每天晚上把旋转木马推起来转。有个流浪汉每次都来坐，他一点也不怕你。' },
  { id: 'k10', n: '挨了一记符', s: 'B', tag: ['curse'], at: 'M O', w: 7, t: 6, d: '一个老和尚往你脸上拍了一张符，烫掉了半张脸。等你长回来，那种符对你就再也没有用了。', up: { body: 1 } },
  { id: 'k11', n: '听真人讲灵魂', s: 'B', tag: ['curse'], at: 'finger mahito event bridge', w: 7, t: 7, d: '真人拿着一本从图书馆偷来的书，一边念一边改，说人类写灵魂写得都不对。你听了一夜，忽然明白了怎么把咒力拧成一股。', up: { ctl: 1 }, rel: { mahito: 1 } },
  { id: 'c11', n: '搬家', s: 'C', at: 'M Z', w: 6, t: 3, d: '你一年之内搬了三次家，每一次都是因为楼上有人在半夜拖椅子，而楼上从来没有住过人。', lv: [0, 6] },
  { id: 'c12', n: '跟着师傅走夜班', s: 'C', at: 'M', w: 7, t: 5, d: '你在医院太平间值夜班，带你的老师傅教了你三条规矩，不回头，不答应，不数数。你照着做，一次也没出过事。', up: { ctl: 1 } },
  { id: 'c13', n: '工地扛水泥', s: 'C', at: 'M Z', w: 7, t: 4, d: '你在工地扛了三个月水泥，工头说从来没见过这么能扛的，问你是不是练过。', up: { body: 1 } },
  { id: 'c14', n: '被救的谢礼', s: 'C', at: 'finger mahito event bridge', w: 6, t: 5, d: '一个粉头发的高中生帮你把滚下楼梯的行李箱单手举了上来，你请他吃了碗拉面，他吃了五碗。', rel: { yuji: 1 } },
  { id: 'c15', n: '半夜的电台', s: 'C', at: 'M', w: 6, t: 4, d: '你半夜总能收到一个不存在的电台，主持人每天念一个名字。念到你的那天，你把收音机扔进了河里。', up: { eff: 1 }, lv: [0, 6] },
  { id: 'o17', n: '替人抬轿', s: 'C', at: 'O', w: 8, t: 4, d: '你替贵人抬了一个冬天的轿子，肩膀上磨出了两块铁一样的茧。', up: { body: 1 } },
  { id: 'o18', n: '山寺挑战', s: 'ABC', no: ['curse'], at: 'O', w: 7, t: 7, d: '山寺的住持说，能在瀑布底下站满七天的人才能进门。你站到第七天，瀑布在你头顶上分成了两股。', up: { cap: 1 } },
  { id: 'o19', n: '庙会', s: 'AC', at: 'O', w: 6, t: 3, d: '庙会上有人扮鬼，一共扮了八个。你数了两遍，台上站着九个。' },
  { id: 'o20', n: '和流浪剑客过招', s: 'AC', at: 'O', w: 7, t: 7, d: '你在渡口遇见一个流浪剑客，两个人等船等了三天，也打了三天，船来的时候谁都没有上去。', up: { fight: 1 } },
  { id: 'o21', n: '帮和尚念经', s: 'B', tag: ['curse'], at: 'O', w: 7, t: 6, d: '你趴在庙顶听和尚念经，听得多了，也能跟着哼两句。底下的人说那声音像风穿过枯井。', up: { ctl: 1 } },
  { id: 'z9', n: '东堂爷爷的录像', s: 'A', at: 'Z', w: 7, t: 7, d: '训练室里循环放着一段老录像，画面里的东堂葵一边讲拍手的时机，一边讲高田酱。你把两样都记住了。', up: { fight: 1 } },
  { id: 'z10', n: '陪忧花复诊', s: 'A', at: 'Z', w: 6, t: 5, d: '你陪乙骨忧花去医院复诊，她在走廊里给每一个小孩折了一只纸蛙，说是家里传下来的手艺。', rel: { yuka: 1 } },
  { id: 'z11', n: '练新呼吸', s: 'C', at: 'Z', w: 7, t: 6, d: '楼下的西姆利亚小孩教你他们那边的呼吸法，你学了三天，发现水杯会跟着你吸气往前滑。', up: { ctl: 1 } },
  { id: 'z12', n: '垃圾山', s: 'B', tag: ['curse'], at: 'Z', w: 8, t: 7, d: '人们把囤多了的东西全扔在城外，垃圾山上全是后悔和害怕。你在山顶上睡了一个月。', up: { body: 1 } },
];
const HURT = [
  { id: 'r1', n: '养好了伤', w: 40, t: 5, d: '你躺了整整一个月，拆绷带那天，医生说你骨头长得比原来还直。' },
  { id: 'r2', n: '因祸得福', w: 22, t: 8, d: '动弹不得的日子里，你只能让咒力在身体里一圈一圈地走。等能下床的时候，它已经比从前顺畅了许多。', up: { eff: 1 } },
  { id: 'r3', n: '病床上看招', w: 18, t: 7, d: '你躺在床上，把那一战从头到尾想了几百遍，终于想明白自己输在哪里。', up: { fight: 1 } },
  { id: 'r4', n: '落下旧伤', w: 20, t: 2, d: '伤是好了，阴雨天还是会疼，身体再也回不到从前。', up: { body: -1 } },
];

const HURT_X = {
  curse: [
    { id: 'x1', n: '重新长全', w: 44, t: 5, d: '你在下水道最深的地方躺了一个月，断掉的部分一点一点长了回来。' },
    { id: 'x2', n: '长得更结实', w: 26, t: 8, d: '新长出来的肢体比原来粗了一圈，敲上去像铁。', up: { body: 1 } },
    { id: 'x3', n: '缺了一块', w: 20, t: 2, d: '有一块怎么也长不回来，走路的时候总往一边歪。', up: { body: -1 } },
  ],
  corpse: [
    { id: 'x4', n: '缝补如新', w: 44, t: 5, d: '你在工作台上躺了一个月，棉花换了新的，针脚比原来还密。' },
    { id: 'x5', n: '换了好料子', w: 26, t: 8, d: '修你的人用上了压箱底的好材料，新胳膊抡起来带着风声。', up: { fight: 1 } },
    { id: 'x6', n: '核上的裂痕', w: 20, t: 2, d: '身体补好了，核上却留下一道细细的裂痕，咒力总从那里往外漏。', up: { cap: -1 } },
  ],
};
const BOND = {
  friend: { c: '#BE8CFF', n: '挚友', as: '挚友', t: 10, g: 1, p: 1, w: 11, x: 3, d: ['从那以后，你们成了能把性命交给对方的朋友。', '没过多久，别人找不到你的时候，都会先去问{n}。', '你们在屋顶上一直聊到天亮，把谁都没讲过的事讲给了对方听。', '谁要是当着{n}的面说你一句坏话，就得先挨一拳。'] },
  partner: { c: '#A9BBFF', n: '搭档', as: '搭档', t: 8, g: 1, p: .85, w: 18, x: 2, d: ['之后的行动你们总被排在一起，把后背交给对方已经成了习惯。', '你们一起动了三次手，到第三次，一个眼神就知道对方要往哪边闪。', '你往前冲，{n}替你补位，打完才发现两个人从头到尾没说过一句话。', '后来别人提起你，总会顺口带上{n}的名字。'] },
  mentor: { c: '#A9BBFF', n: '师徒', as: '师徒', t: 8, g: 1, p: .8, w: 12, x: 2, d: ['{n}答应教你，条件是不许喊累。', '{n}每天只教你一招，学不会就不许吃饭。', '{n}嘴上说没空教人，第二天却一大早就等在了你门口。'], low: ['{n}认了你当师父，每天追着你问问题。', '{n}在你门口站了三天，你只好把人收下。'] },
  rival: { c: '#F6F2E6', n: '竞争对手', as: '竞争对手', t: 7, g: 1, p: .5, w: 17, x: 8, d: ['你们谁也不服谁，每次见面都要分出高下，分完再一起去吃饭。', '第一次切磋你赢了半招，第二天一大早，{n}就堵在了你门口。', '你们约好一个月打一场，输的人请客，到现在谁也没有连赢过两次。', '{n}放话说下次一定赢你，你回了一句随时恭候。'] },
  debt: { c: '#DEE4F5', n: '欠你人情', as: '欠你人情的关系', t: 7, g: 1, p: .5, w: 13, x: 9, d: ['你帮了一个大忙，对方说这份人情早晚会还。', '你替{n}挡下了一桩麻烦，没有声张，{n}却一直记着。', '{n}塞给你一件信物，说拿着它来，什么忙都帮。'] },
  pal: { c: '#DEE4F5', n: '聊得来', as: '聊得来的朋友', t: 5, g: 1, p: .3, w: 22, x: 10, d: ['你们聊得很投机，后来偶尔会约着一起吃饭。', '你们发现彼此喜欢同一样小吃，隔三差五就会在那家店门口碰上。', '{n}说话很有意思，你一不留神就聊过了半夜。', '临走的时候{n}说改天再聚，没想到第二天真的来了。'] },
  use: { c: '#A2A5B4', n: '互相利用', as: '互相利用的关系', t: 5, g: 0, p: .3, w: 2, x: 20, d: ['你们各取所需，谁也没有把话说透。', '你给{n}递消息，{n}替你办事，两边都留了一手。', '你们约好事成之后各走各的，在那之前谁也不拆谁的台。'] },
  respect: { c: '#DEE4F5', n: '惺惺相惜', as: '惺惺相惜的对手', t: 7, g: 1, p: .3, w: 2, x: 14, d: ['立场虽然不同，你们却都很看得起对方。', '你们隔着一条街打过一场，谁也没下死手，走的时候互相点了点头。', '{n}说可惜你站在另一边，不然一定要请你喝一杯。'] },
  dislike: { c: '#D99A94', n: '看不顺眼', as: '看不顺眼的冤家', t: 3, g: 0, p: 0, w: 9, x: 16, d: ['你们怎么看对方都不顺眼，见了面连招呼都懒得打。', '你们为了一句话吵了整整一个下午，吵到后来谁都忘了是哪一句。', '{n}当着所有人的面拆了你的台，你一直记到现在。'] },
  nemesis: { c: '#FF6056', n: '宿敌', as: '宿敌', t: 2, g: 0, p: 0, w: 2, x: 20, d: ['你们结下了死仇，下次见面，只有一个人能站着离开。', '那天的事没有谈拢，{n}临走时看了你一眼，你后背的汗毛全竖了起来。', '{n}伤了你身边的人，从那天起，你每天都在想下一次见面该怎么动手。'] },
};
const BOND_NEXT = [
  { id: 'up', n: '更进一步', w: 46, t: 8 }, { id: 'same', n: '还是老样子', w: 26, t: 4 }, { id: 'teach', n: '倾囊相授', w: 16, t: 10 }, { id: 'down', n: '闹翻了', w: 8, t: 2 },
];
const AGAIN = ['你又碰见了{n}，这回多待了一会儿。', '{n}主动来找你，一坐就是一下午。', '出门的路上，你和{n}又走到了一起。', '{n}托人带话，约你老地方见。', '你和{n}碰了一面，两个人都比上次多了几道伤。'];
const BOND_SAY = {
  same: ['你和{n}还是老样子。', '你们说了几句闲话就各忙各的去了。'],
  down: ['你和{n}为一件小事大吵了一架，谁也不肯先低头。', '你和{n}在一件大事上谁也说服不了谁，最后不欢而散。'],
  peace: ['你和{n}打了一场，打完之后，两个人都觉得没必要再恨下去了。'],
  worse: ['你和{n}之间的仇越结越深，已经到了见面就要动手的地步。'],
  teach: ['{n}把自己最拿手的东西教给了你。', '{n}陪你练了整整一夜，天亮的时候你终于摸到了窍门。', '{n}说这一招从来没教过别人，让你看仔细了。'],
};
const TALK = {
  meet: ['这一次的对手是{f}。', '拦在你面前的是{f}。', '你对上了{f}。'],
  first: ['最先冲过来的是{f}。', '你先撞上了{f}。'],
  win: ['{f}被打得连退十几步，这一轮归你', '{f}撞穿了身后的墙，半天没有站起来', '烟尘散开的时候，{f}已经单膝跪在了地上', '{f}身上多了一道见骨的伤，气势一下子弱了下去', '地面裂开一道长长的口子，{f}在另一头大口喘气', '{f}被掀上半空，落下来的时候砸塌了整个路口', '四周的玻璃同时碎了，{f}踉跄着扶住了墙', '{f}的防御被你撕开一个大洞，再也合不上了'],
  lose: ['你没能接住，整个人飞出去砸塌了一面墙', '你勉强挡下，胳膊却再也抬不起来', '你眼前一黑，回过神来已经躺在了碎石堆里', '你身上又添了几道口子，脚步开始发虚', '你胸口像被火车撞过，好一会儿喘不上气', '你躲开了要害，半边身子却没了知觉', '你在地上滚了十几圈才停下来', '你的防御像纸一样被撕开，这一轮彻底落了下风'],
  flash: '黑色的火花在拳头上炸开，空间像玻璃一样裂出了纹路，{f}被这一记黑闪轰进了地底，脚下的整条街都塌了下去',
  end: ['{f}终于倒了下去。', '{f}再也没有还手的力气。', '等尘土落定，站着的只剩下你一个。', '{f}被你彻底打垮，周围安静得只剩下碎石滚落的声音。', '{f}晃了两下，轰的一声倒在了废墟里。', '最后一击落下之后，{f}没有再站起来。'],
  spar: ['{f}摆摆手，说今天就到这里，算你赢。', '{f}坐在地上笑了，伸手让你拉一把。', '有人喊了停，围观的人全站了起来。', '{f}揉着肩膀说下次再来，下次可不会让着你了。'],
  sparLose: ['{f}收了手，说你比上次强多了。', '你躺在地上看天，{f}走过来递给你一瓶水。', '你输得心服口服，{f}还多教了你半招。', '{f}把你从地上拎起来，让你明天同一时间再来。'],
  down: ['你倒了下去，{f}的脚步声越来越近。', '你想站起来，试了三次都没有成功。', '{f}站在你面前，你已经一根手指都动不了了。', '你靠着断墙滑坐下来，耳朵里只剩下嗡嗡声。', '你的视线一点点暗下去，{f}的影子盖住了你。'],
  away: ['你抓住一个空当脱了身，跑出很远才敢回头看。', '一声巨响过后楼塌了，你借着烟尘从另一头翻了出去。', '你把剩下的咒力全砸在地上，趁乱跳进了河里。'],
  hurt: ['你捡回一条命，身上断了七八处，被人抬走的时候一直在说胡话。', '你活了下来，人是从瓦砾底下挖出来的。', '你撑到有人赶来才闭上眼睛，再睁开的时候已经过去了五天。'],
  noWin: ['这一战你赢了，回头想想，却没有学到什么新东西。', '你赢得还算顺利，身上的本事没有变化。', '你赢了，拿出来的全是老办法。'],
  noLose: ['这一战你只顾着活命，什么也没有学到。', '你输得太快，还没看清对手的招式就结束了。', '你想了好几天，还是没想明白自己是怎么输的。'],
  hurtX: ['你的身体散了一大半，拖着剩下的部分爬进了黑暗里。', '你逃了出来，回头一看，来时的路上落了一地自己的碎片。'],
};
const PLAIN = {
  rush: ['欺身上前一顿连打', '抢进对手怀里连出了五拳', '追着对手的破绽一拳接一拳地打'],
  press: ['贴着对手打了十几拳，一拳比一拳重', '把对手逼到死角，拳头像下雨一样砸了过去', '一记肘击破开防御，跟着又是七八拳'],
  throw: ['抓住手腕，把对手狠狠摔在了地上', '抱住对手的腰往后一仰，两个人一起砸进了地里', '借着冲劲把对手抡过头顶摔了出去'],
  punch: ['把咒力压进拳头，全力砸了下去', '把咒力裹在腿上，一脚踢了出去，脚下的地面整块翻了起来', '让咒力顺着手臂冲出去，隔空轰了一记'],
};
const FATE = [
  { id: 'away', n: '全身而退', t: 6, w: [100, 30, 18, 8] },
  { id: 'hurt', n: '重伤', t: 4, w: [0, 38, 38, 32], hurt: 1 },
  { id: 'saved', n: '被人救下', t: 7, w: [0, 20, 20, 15], d: '' },
  { id: 'scar', n: '留下病根', t: 2, w: [0, 8, 9, 9], d: '你活了下来，身体却再也回不到从前。', down: 1 },
  { id: 'dead', n: '战死', t: 0, w: [0, 4, 15, 34] },
];
const GROW = [
  { id: 'none', n: '没有提升', t: 2, w: [30, 48] },
  { id: 'one', n: '提升一项', t: 6, w: [38, 32] },
  { id: 'two', n: '提升两项', t: 8, w: [14, 8] },
  { id: 'leap', n: '一项连升两级', s: '连升两级', t: 10, w: [7, 4] },
  { id: 'skill', n: '掌握高级技巧', s: '高级技巧', t: 12, w: [11, 8] },
];
const HIGH = { rct: 12, domain: 11, max: 10, ext: 12, rev: 14, flash: 10, amplify: 7, simple: 9, rctout: 9, soul: 5, open: 3, repair: 9, kage: 6, basket: 4, petal: 6, science: 4, vow: 6, object: 2, chant: 5 };
const AFTER = {
  A: [
    { id: 'hero', n: '写进课本的名字', w: 60, t: 12, need: ['亲手终结了两面宿傩', '代替五条悟战胜了全盛的两面宿傩'], d: '你的名字被写进了高专的课本，照片选的是最不像你的那一张。每年12月24日，新宿的废墟上都会有人放一束花，你混在人群里一起鞠躬，没有人认出你来。' },
    { id: 'gojo', n: '和五条悟的下午茶', w: 40, t: 10, need: ['五条悟没有被封印', '代替五条悟战胜了全盛的两面宿傩'], d: '五条悟每个星期都拎着甜点来找你，说世界上终于有人能和他一起无聊了。你们坐在天台上看学生训练，谁也没提退休的事。' },
    { id: 'kan', n: '关丹的房子', w: 40, t: 10, need: ['救下了七海建人'], d: '七海建人真的在关丹盖了一栋靠海的房子，给你留了一间朝南的。书架上全是没来得及翻开的书，每翻一页，海就响一声。' },
    { id: 't', n: '回高专教书', w: 20, t: 8, d: '你留在高专带学生，第一节课就告诉他们，活着回来的才算数。黑板边上贴着一张旧照片，每年都有新来的学生问上面的人是谁。' },
    { id: 'k', n: '接手总监部', w: 12, t: 10, d: '总监部换了一批人，你坐到了最中间的位置，第一件事是把学生的死刑这一条从规矩里划掉。' },
    { id: 'w', n: '继续出任务', w: 24, t: 6, d: '咒灵不会因为宿傩没了就消失。第二天早上六点，你的手机又响了，你叼着面包出了门。' },
    { id: 's', n: '南边的海', w: 14, t: 6, d: '你把攒了几年的假一次休完，去了一个没有咒灵的海岛，每天看书、睡觉，等潮水把脚边的沙子带走。' },
    { id: 'r', n: '云游各地', w: 14, t: 7, d: '你背着包一个县一个县地走，哪里有解决不了的咒灵，哪里就会听说有个不留名字的术师来过。' },
  ],
  B: [
    { id: 'reign', n: '诅咒的时代', w: 70, t: 12, need: ['让两面宿傩活到了最后'], d: '宿傩把东京当成了自己的餐桌，天元的结界一层层熄灭，夜里的城市没有一盏灯敢亮。你站在他身后第三个位置，前面两个，一个是里梅，另一个空着。' },
    { id: 'h', n: '隐姓埋名', w: 24, t: 5, d: '你换了名字，在一个下雪的小镇开了间杂货铺。偶尔有人来打听一些不该打听的事，你就多收他一倍的钱。' },
    { id: 'j', n: '被高专收编', w: 14, t: 7, d: '高专缺人缺得厉害，拿一张保命的契约换你卖力。你签了字，走进校门的时候，看门的式神盯了你很久。' },
    { id: 'g', n: '另起炉灶', w: 20, t: 8, d: '旧的人死的死散的散，你把剩下的召到一起，坐上了从前夏油杰坐过的那个位置。' },
    { id: 'o', n: '远走海外', w: 18, t: 6, d: '日本待不下去了，你坐船去了一个没有人听说过御三家的地方，在那里，你就是最强的术师。' },
  ],
  curse: [
    { id: 'reign', n: '诅咒的时代', w: 70, t: 12, need: ['让两面宿傩活到了最后'], d: '人类退进了地下，地面上换成你们在走。漏瑚说过的那片荒野真的来了，风吹过去的时候，你替他多看了两眼。' },
    { id: 'm', n: '回到深山', w: 26, t: 6, d: '你回到最初诞生的地方睡了下去。人类只要还会害怕，你就总有醒过来的一天。' },
    { id: 'f', n: '成为土地神', w: 18, t: 8, d: '附近的村子给你盖了一座小庙。你吃掉别的咒灵，他们给你送团子，这笔买卖做了几十年。' },
    { id: 'p', n: '变成都市传说', w: 22, t: 7, d: '孩子们在课间讲你的故事，讲一次变一个样子，你也跟着一点点长大。' },
    { id: 'n', n: '学着做人', w: 12, t: 10, d: '你披着人的样子住进公寓，学会了倒垃圾和打招呼。邻居一直觉得你人不错，就是从来没见你吃过东西。' },
  ],
  C: [
    { id: 'n', n: '回到平常日子', w: 26, t: 4, d: '你回去上班，挤电车，抱怨天气。只是从此以后，你再也不会对空荡荡的角落掉以轻心。' },
    { id: 'i', n: '进高专帮忙', w: 18, t: 7, d: '伊地知给你递了一张名片，你成了高专的辅助监督，第一天就学会了布帐和道歉。' },
    { id: 'b', n: '写成一本书', w: 14, t: 6, d: '你把这几年的事写成了一本小说，编辑说设定很有意思，就是结局不够真实。' },
    { id: 'a', n: '搬去乡下', w: 20, t: 5, d: '你搬去乡下种地，院子四个角各埋了一张符。村里的孩子都爱来你家玩，说在这儿睡觉从来不做噩梦。' },
  ],
  old: [
    { id: 'legend', n: '活成传说', w: 60, t: 12, need: ['在平安时代正面击败了两面宿傩', '赢过了四百年前的鹿紫云一', '在御前比武里击败魔虚罗，两位家主都活了下来', '在新尝祭上接住了宿傩的斩击'], d: '后来的人给你立了庙，供的是一把没有名字的刀。说书先生把你讲成了三头六臂，你坐在台下听完，多给了他两枚铜钱。' },
    { id: 'k', n: '开宗立派', w: 20, t: 10, d: '你收了几个徒弟，把自己会的东西一样样教下去。一千年以后，还有人在用你当年起的招式名字。' },
    { id: 'm', n: '老死山中', w: 22, t: 5, d: '你在山里盖了间草屋，种了一棵梅树。树开到第四十回，你没有再起来扫过落花。' },
    { id: 'c', n: '入朝为官', w: 16, t: 7, d: '你换上官服，替朝廷看管天下的咒物。史书里有你的名字，只有一行，写错了一个字。' },
    { id: 'g', n: '不知所踪', w: 16, t: 7, d: '有人说你出海了，也有人说在另一个县见过你，样子和三十年前一点没变。' },
  ],
  Z: [
    { id: 'p', n: '没有咒灵的世界', w: 24, t: 8, d: '玛尔带着真剑和忧花完成了调和之仪，东京上空的咒灵一只接一只散开，像是终于可以下班了。你的咒力也跟着淡了下去，你把刀挂在墙上，再也没有取下来。' },
    { id: 'n', n: '两边的翻译', w: 18, t: 7, d: '调和之仪之后，西姆利亚人搬进了隔壁的街区。你成了两边都信得过的人，每天的工作是解释鞠躬、垃圾分类和为什么不能让楼飘起来。' },
    { id: 'v', n: '守着忌库', w: 16, t: 8, d: '虎杖悠仁把自己做成了咒物，说万一哪天世界又需要他。你和熊猫守着那个盒子，每年春天告诉他外面开了什么花。' },
    { id: 's', n: '坐船去看看', w: 14, t: 10, d: '调和之仪结束那天，你搭上了送达布拉回家的船。舷窗外的地球一点点变小，你忽然很想知道，那边的人会不会讲冷笑话。' },
  ],
  Zcurse: [
    { id: 'x', n: '随风散去', w: 10, t: 10, d: '调和之仪的光照到你身上，一点也不疼。那些喂养过你的害怕一点点松开手，你最后看见的是一片没有咒灵的天空。' },
    { id: 'y', n: '住到船上', w: 8, t: 8, d: '鲁梅尔族的孩子把你藏进货舱，赶在调和之仪之前带你离开了地球。在他们的星球上，你有一片自己的山谷。' },
  ],
};
const FLAG_ID = { '拦住了夏油杰叛逃': 'geto', '看着夏油杰下葬，没让任何人碰他的遗体': 'getobody', '五条悟没有被封印': 'gojofree', '代替虎杖悠仁成了宿傩的容器': 'host' };
const BACK = { '救下了天内理子': ['riko', 'geto'], '救下了灰原雄': ['haibara', 'yuta'], '拦住了夏油杰叛逃': ['geto', 'yuta'], '救下了吉野顺平': ['junpei', 'event'], '救下了与幸吉': ['mecha', 'shibuya'], '救下了七海建人': ['nanami', 'culling'], '没让真人碰到钉崎野蔷薇': ['nobara', 'culling'], '九十九由基活了下来，天元没有被带走': ['yuki', 'train'], '五条悟没有被封印': ['gojo', 'culling'] };
const DARK = new Set(['jogo', 'hanami', 'dagon', 'mahito', 'kenjaku', 'uraume', 'haruta', 'juzo', 'sukuna', 'toji', 'yorozu', 'kong', 'naoya', 'nanako']);
const CN = '零一二三四五六七八九十';
const COMMON = {
  A: [
    ['ga1', '单独任务', '窗发来一份急报，附近只有你一个人有空。你到的时候，楼里的灯正一层一层往上灭。'],
    ['ga2', '废弃医院', '废弃医院里失踪了三个探险主播，直播间到现在还开着，画面里有个东西正对着镜头笑。你踹开大门走了进去。'],
    ['ga3', '海边隧道', '海边的隧道每到下雨天就会多出一个出口，开进去的车再也没有出来。你撑着伞走到了隧道的正中间。'],
    ['ga4', '半夜的音乐教室', '小学的音乐教室半夜有人弹琴，保安已经换到了第五个。你在第一排坐到零点，琴盖自己掀了起来。'],
    ['ga5', '山里的旅馆', '温泉旅馆的客人一个接一个走进后山，拖鞋整整齐齐摆在池塘边上。你穿过竹林的时候，背后多了一串脚步声。'],
    ['ga6', '多出来的登山客', '登山队上山的时候是七个人，下来变成了八个，搜救队点了三遍人数都没敢出声。你走进队伍里，挨个去看他们脚下有没有影子。'],
    ['ga7', '干掉的泳池', '游泳馆停业半年，池子早就放干了，每天夜里却还有人在里面扑腾。你跳进空池子，脚下溅起了一大片水花。'],
    ['ga8', '电话亭', '路口有个废弃的电话亭，半夜总会响，接过电话的人第二天都忘了自己叫什么。你走进去拿起了听筒。'],
    ['ga9', '拆不掉的老宅', '开发商要拆一栋老宅，挖掘机开进去三台，一台都没有出来。你踩着瓦砾走进正门，门在身后自己合上了。'],
    ['ga10', '动物园的空笼子', '动物园里多了一只谁都不认识的动物，每天给它送饭的饲养员已经换到了第三个。你拎着饭桶打开了笼门。'],
    ['ga11', '挖到一半的地铁', '地铁新线挖到一半，施工队说墙里面有人在往回敲。你让所有人撤到地面，自己提着灯走到了最深的地方。'],
    ['ga12', '婚礼上的红衣服', '婚庆公司拿来一沓照片，每一对新人中间都站着同一个穿红衣服的人。你混进今天这场婚礼，它就坐在主桌上。'],
    ['ga13', '夜里的缆车', '雪山的缆车停运之后，每天夜里还有一节车厢自己往山上走。你在山脚下坐了进去，车门关上的时候，对面已经坐着一个人。'],
    ['ga14', '整栋楼的梦', '一栋公寓的人连着一个星期做同一个梦，梦里有人挨家挨户量他们的身高。你找了间空房躺下，闭上了眼睛。'],
    ['ga15', '护送咒物', '总监部让你把一只贴满封条的木箱送去京都，路上不能停车。开到半路，后座响起了敲箱子的声音，后视镜里有个东西正贴着地面追上来。'],
  ],
  B: [
    ['gb1', '抢地盘', '这一带忽然来了个生面孔，说从今天起这里归他管。'],
    ['gb2', '上门寻仇', '半年前你动过的一户人家凑够了钱，请来的人今晚就站在你楼下，连门都没有敲。'],
    ['gb3', '半路截货', '有人托你送一只贴满封条的箱子，走到半路，四面八方的灯同时灭了，来的人不止一拨。'],
    ['gb4', '赏金翻倍', '总监部把你的悬赏翻了一倍，第二天一早，巷子两头就都站上了人。'],
    ['gb5', '地下拍卖会', '地下拍卖会压轴的是一截风干的手臂，灯一黑，台下一半的人都动了手。你护着箱子往后门退，有人已经等在那里。'],
    ['gb6', '收不回来的尾款', '委托人死在了付尾款的前一天晚上，他的保镖却说钱就在他手里，想拿就自己来拿。'],
    ['gb7', '停车场', '雇主让你教训一个人，没有说对方也会咒术。你把他堵在停车场里，他放下公文包，慢慢解开了袖扣。'],
    ['gb8', '擦掉残秽', '你得在天亮之前把一间屋子里的残秽擦干净，擦到最后一面墙的时候，楼下响起了脚步声。'],
    ['gb9', '桥上的押运车', '总监部的押运车今晚要过一座桥。你提前两个小时就趴在了桥底下，车灯亮起来的时候，后面还跟着另一辆。'],
    ['gb10', '冒名的人', '有人顶着你的名字接单，活还干得很难看。你照着他留下的联系方式订了一单，地点约在海边的仓库。'],
    ['gb11', '送人出海', '你收了钱送一个诅咒师出海，港口的雾里站着一排人，领头的那个正把手里的烟掐灭。'],
  ],
  K: [
    ['gk1', '有人来祓除', '巢穴外面落下一层帐，天色一下子暗了。有人踩着碎玻璃朝你走过来，嘴里还念着咒词。', 'S'],
    ['gk2', '同类相食', '另一只咒灵闯进了你的巢穴，它闻起来又肥又香，它看你的眼神也是一样。', 'K'],
    ['gk3', '收咒灵的人', '有个人背着一排玻璃罐来找你，说你这样的能卖出好价钱，罐子里已经装了七只。', 'D'],
    ['gk4', '第七个怪谈', '学校里已经有六个怪谈，你搬进去凑第七个，音乐教室里的那位却说这里不缺人手。', 'K'],
    ['gk5', '试胆大会', '一群学生来废墟里试胆，你刚要出声，发现走在最后面的那个人一点也不害怕，他的手已经按在了刀上。', 'S'],
    ['gk6', '抢一座医院', '全城最好的一块地是那间大医院，里面的害怕从早到晚没有断过，可惜已经有主了。', 'K'],
    ['gk7', '停在隧道里的车', '你在隧道里住了三个月，路过的司机都绕着走。今天有辆车开进来停在正中间，下来的人把车灯调到了最亮。', 'H'],
    ['gk8', '尝一尝术师', '你听说吃掉术师长得最快，就在高专外面的林子里守了五天，终于等到一个落单的。', 'S'],
    ['gk9', '下水道的回声', '下水道深处有个声音一直在学你说话，越学越像。你顺着声音找过去，看见了一张和你一模一样的脸。', 'K'],
  ],
  C: [
    ['gc1', '走夜路', '你抄近路回家，走着走着，发现自己已经第三次经过同一盏路灯。'],
    ['gc2', '电梯里的第四个人', '电梯里明明只有三个人，超重的警报却响个不停。灯闪了一下，第四个人正贴着你的后背。'],
    ['gc3', '便宜的公寓', '房东把租金降到了三成，你搬进去的第一晚，就听见有人在墙里面一下一下地敲。'],
    ['gc4', '末班车', '末班车开过了终点站还在往前走，车厢里的人一个接一个低下头，只剩下你还抬着。'],
    ['gc5', '替人看房子', '朋友让你帮忙看一晚上房子，临走交代你别去开二楼最里面那扇门。半夜十二点，那扇门自己开了。'],
    ['gc6', '捡到的手机', '你在公园捡到一部手机，相册里全是你睡觉的照片，最后一张是十秒钟之前拍的。'],
    ['gc7', '加班到最后', '整层楼只剩你一个人加班，打印机忽然往外吐纸，每一张上面都印着让你回头。'],
    ['gc8', '河堤上的孩子', '河堤上有个孩子天天问路人要不要一起玩，今天他走到了你面前。你低头一看，他脚下没有影子，水里倒是有一个。'],
    ['gc9', '没有的四楼', '你住的酒店没有四楼，今晚电梯却停在了四楼，走廊里每一间房都亮着灯。'],
    ['gc10', '帮邻居找猫', '邻居的猫钻进了废弃的防空洞，你打着手电爬进去，猫缩在你脚边发抖，洞里还有别的东西在喘气。'],
  ],
  oA: [
    ['go1', '夜里的渡口', '渡口的船夫连着死了四个，尸体都坐得端端正正，手里还握着桨。你在船上等到半夜，水底下伸出了一只手。'],
    ['go2', '空掉的村子', '山里有个村子一夜之间空了，灶上的饭还是热的。你走到村口的大树底下，听见所有人的声音从树干里传了出来。'],
    ['go9', '井里的新娘', '村里的井水忽然变甜了，接着每天夜里都有人自己往井边走。你守在井口，听见底下有人在梳头。'],
    ['go10', '城门上的影子', '城门一到黄昏就多出一道影子，守门的兵已经不见了四个。你站进那道影子里，等着太阳落下去。'],
    ['go11', '走不出去的送葬队', '有支送葬的队伍在山路上走了三天三夜，抬棺的人一个比一个瘦。你把最后面那个人换下来，自己扛起了棺材。'],
    ['go12', '献给河神的人', '下游的村子每年往河里送一个人，今年轮到一个六岁的孩子。你替他坐进轿子里，一直坐到了河心。'],
    ['go13', '大火之后', '城里烧了一场大火，烧过的地方每到夜里又会重新亮起来。你走进灰烬里，脚底下全是还没有闭上的眼睛。'],
    ['go14', '百鬼夜行', '入夜之后，大路上走过一长列东西，打头的提着灯笼，最后面的拖着锁链。你站在路中间，没有让开。'],
  ],
  oB: [
    ['go3', '抢地盘', '这一带忽然来了个生面孔，说从今天起这里归他管。'],
    ['go4', '灭口', '雇主付完钱就后悔了，请了另一个人来让你永远闭嘴，那人已经在你屋顶上等了一夜。'],
    ['go15', '替人夺家产', '东家要你咒死他的兄长。兄长早有准备，请来的人就坐在正屋里喝着茶等你。'],
    ['go16', '贵人的墓', '你带着三个人下了一座贵人的墓，棺材还没撬开，上面的土就开始往回填，有人堵住了洞口。'],
    ['go17', '劫粮船', '粮船夜里要过浅滩，你把灯全灭了等在芦苇里。船头走出来一个摇扇子的人，说已经等你很久了。'],
    ['go18', '生死局', '赌坊的后院每个月开一次生死局，站着出来的人拿走所有的钱，这个月轮到你下场。'],
  ],
  oK: [
    ['go5', '阴阳师登门', '山脚下的人凑钱请来了阴阳师，他在你的巢穴外面插了一圈桃木桩，烧起了火。', 'S'],
    ['go6', '同类相食', '另一只咒灵闯进了你的山洞，它闻起来又肥又香，它看你的眼神也是一样。', 'K'],
    ['go19', '冒充山神', '你占了一座没人管的神社，村里人把供品一担一担挑上来。原来的主人回来了，个头比你大，吃得也比你多。', 'K'],
    ['go20', '拦路的僧人', '一个行脚的僧人坐在你的山道上念经，念了两天两夜，你的肚子也跟着疼了两天两夜。', 'S'],
    ['go21', '悬赏的告示', '城门口贴了告示，拿你的头能换一座宅子。天还没黑，山脚下就点起了一排火把。', 'H'],
    ['go22', '战场上的残羹', '刚打完仗的平原上怨气厚得像雾，你赶到的时候，已经有一只大的趴在正中间吃了起来。', 'K'],
  ],
  oC: [
    ['go7', '破庙避雨', '你在破庙里避雨，围着火堆的一共五个人。天快亮的时候你低头一数，地上只有四双脚印。'],
    ['go8', '走夜路', '你提着灯笼赶夜路，走着走着，发现前面那个人也提着灯笼，步子和你一模一样，只是没有影子。'],
    ['go23', '背上的尸体', '你收了钱，替人把一具尸体背回老家。走到半路，背上的人开口问你还有多远。'],
    ['go24', '山里的客栈', '山里的客栈只收很少的钱，老板娘端来的饭菜一点热气都没有。你数了数屋里的脚步声，比人多出一个。'],
    ['go25', '替人守灵', '你收了两吊钱替人守灵，后半夜白布自己鼓了起来，油灯也跟着矮下去一截。'],
    ['go26', '雪夜敲门', '大雪封了山，半夜有人敲你的门，说自己冻得厉害。你隔着门缝往外看，雪地上一个脚印都没有。'],
  ],
};
const HUNTERS = ['s3', 'thug', 's2', 'curser1', 's1', 'curserS', 'warden', 'overseas', 'noname'], SPIRITS = ['g4', 'g3', 'g2', 'g1h', 'g1', 'sg', 'tengu', 'shuten', 'sutoku'];
const COMMON_FOE = { A: SPIRITS, B: HUNTERS, C: ['fly', ...SPIRITS], K: SPIRITS, H: HUNTERS, S: ['s3', 's2', 's1', 'warden', 'noname'], D: ['thug', 'curser1', 'curserS', 'overseas', 'noname'] };
function common(c) {
  const st = c.st, L = COMMON[(here(c).old ? 'o' : '') + (c.kind.id === 'curse' ? 'K' : st.side)], fresh = L.filter(e => !st.seen[e[0]]), P = fresh.length ? fresh : L;
  const [id, n, d, foe] = P[(st.seed >>> 7) % P.length];
  return { id, n, w: 5, t: 5, d, foe: COMMON_FOE[foe || st.side], any: 1, kill: 1 };
}
const HOST_RISE = { id: 's14', n: '宿傩苏醒', w: 40, t: 12, d: '有人把十根手指塞进了你嘴里，宿傩在你身体里站了起来。你在黑暗中听见涩谷一层一层往下塌，拼了命地往上游。', foe: ['sukuna15'], kill: 1, flag: '从宿傩手里抢回了自己的身体', win: '你抢回了自己的身体。四周已经没有一栋完整的楼，你跪在地上，手里的碎石被攥成了粉。' };

const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
function say1(c, arr) {
  const used = c.st.used; let l = arr.filter(x => !used.includes(x)); if (!l.length) l = arr.length > 1 ? arr.filter(x => x !== used[used.length - 1]) : arr;
  const s = l[((c.st.seed = (c.st.seed * 1103515245 + 12345) >>> 0) >>> 8) % l.length]; used.push(s); if (used.length > 14) used.shift(); return s;
}
const fpow = f => { const [b, o, t, a, e, g] = f.v, C = .34 * o + .26 * t + .22 * a + .18 * e, B = (b + g) / 2; return .68 * Math.max(C, B) + .32 * Math.min(C, B) + f.b; };
const gradeOf = p => 1 + CUT.filter(x => p >= x).length;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const good = (c, id) => { const r = c.st.rel[id]; return r && BOND[r.k].g; };
const owns = (c, id) => c.skills.some(s => s.id === id);
const flagged = (c, f) => c.st.tags.has('f:' + f);

/* ---------- 属性升降 ---------- */
const MAX = 12;
function lands(c, id) {
  const m = c.heaven && PACT[c.heaven.id];
  if (!m || !m.from.includes(id)) return c.stats[id] < MAX ? id : null;
  return m.side.filter(k => c.stats[k] < MAX).sort((x, y) => c.stats[x] - c.stats[y])[0] || null;
}
const canUp = (c, id) => id !== 'gift' && !!lands(c, id);
const knack = (c, k) => Math.exp(k * (c.stats.gift - 5));
function raise(c, id, n = 1) {
  let k = id, pre = '';
  if (n > 0) { k = id === 'gift' ? null : lands(c, id); if (!k) return ''; if (k !== id) pre = `天与咒缚把练出来的${nameOf(id)}转到了另一头，`; }
  const a = c.stats[k], b = n > 0 ? Math.min(a + n, MAX) : a > 1 ? Math.max(a + n, 1) : a;
  if (a === b) return '';
  c.stats[k] = b; c.st.ups[k] = (c.st.ups[k] || 0) + b - a;
  return `${pre}${nameOf(k)}从${TIER[a]}${b > a ? '升到' : '掉到'}了${TIER[b]}`;
}
function apply(c, up) {
  const got = Object.keys(up || {}).map(k => raise(c, k, up[k])).filter(Boolean).map((t, i) => i ? t.replace(/^天与咒缚把练出来的/, '') : t);
  if (got.length) note(c, got.join('，') + '。', got.some(t => t.includes('掉到')) ? 'down' : 'up');
  return got;
}

/* ---------- 记事 ---------- */
function note(c, text, k = '') { if (text) { c.st.ch[c.st.ch.length - 1].p.push({ t: text, k }); c.st.say.push({ t: text, k }); } }
function flag(c, f) { if (!c.st.flags.includes(f)) { c.st.flags.push(f); c.st.ch[c.st.ch.length - 1].flag = f; note(c, `大事记添了一笔，${f}。`, 'flag'); if (FLAG_ID[f]) c.st.tags.add('f:' + FLAG_ID[f]); } }
function learn(c, id, free = 1) { const s = SKILLS.find(s => s.id === id) || TOOLS.find(s => s.id === id); if (!owns(c, id)) c.skills.push({ ...s, free }); return s; }
function bond(c, id, k) { const r = c.st.rel[id]; if (!r) c.st.rel[id] = { k, lv: 1 }; else if (BOND[r.k].g) r.lv = Math.min(3, r.lv + 1); else if (r.k === 'dislike') r.k = 'rival'; }
const fit = (c, l) => { if (!here(c)?.old) return l; const k = l.filter(x => !/玻璃|火车|楼|水泥|天花板|整条街|护栏|走廊|路口/.test(x)); return k.length ? k : l; };
function meet(c, rel) {
  const fresh = Object.keys(rel || {}).filter(id => !c.st.rel[id] && WHO[id]).map(id => WHO[id].n);
  for (const id in rel || {}) bond(c, id, typeof rel[id] === 'string' ? rel[id] : 'pal');
  if (fresh.length) note(c, `和${fresh.join('、')}熟了起来。`, 'rel');
}

function sideOf(c) { const k = c.kind.id, b = c.branch.id; return k === 'curse' || b === 'curser' ? 'B' : k === 'human' ? 'C' : 'A'; }
function tags(c) {
  const t = new Set(c.st.tags); t.add(c.kind.id);
  if (c.st.reborn) t.add('reborn'); else { t.add(c.branch.id); if (c.clan && c.clan.id !== 'none') t.add(c.clan.id); }
  if (c.art) t.add('art:' + c.art.id); if (c.trait) t.add('trait:' + c.trait.id); if (c.heaven) t.add('heaven:' + c.heaven.id);
  return t;
}
function fits(c, e, T = tags(c)) {
  return (!e.s || e.s.includes(c.st.side)) && (!e.tag || e.tag.some(x => T.has(x))) && (!e.no || !e.no.some(x => T.has(x))) && (!e.lv || c.power >= e.lv[0] && c.power <= e.lv[1]);
}
const here = c => NODES[c.st.path[c.st.i]];
function castOf(c) {
  const id = c.st.path[c.st.i], n = NODES[id], own = [...(n.cast?.[c.st.side] || [])];
  if (c.st.side !== 'B') for (const f of c.st.flags) { const b = BACK[f]; if (b && MODERN.indexOf(id) >= MODERN.indexOf(b[1]) && !own.includes(b[0])) own.push(b[0]); }
  return own;
}

/* ---------- 开始与换节点 ---------- */
const pathOf = id => PATH[id] ? [...PATH[id]] : MODERN.slice(Math.max(0, MODERN.indexOf(id === 'shinjuku' ? 'train' : id)));
function startStory(c) {
  c.st = { path: pathOf(c.era.id), i: -1, ph: 'turn', side: sideOf(c), rel: {}, flags: [], tags: new Set(), ch: [], say: [], ups: {}, seen: {}, fight: null, hurt: 0, wins: 0, loss: 0, used: [], seed: hash(c.log.map(l => l.o.id).join()), end: null, reborn: 0 };
}
function enter(c) {
  const st = c.st; st.i++; const id = st.path[st.i], n = NODES[id];
  st.ch.push({ id, date: n.date, n: n.n, p: [] });
  const yr = +(/\d{4}/.exec(n.date) || [0])[0];
  if (c.branch.id === 'student' && !n.old) { if (!st.from) st.from = yr; else if (yr - st.from > 3) { c.branch = { id: 'alum', n: '高专术师', t: 7, d: '从高专毕业之后留下来接任务的正式术师。' }; note(c, '这些年里你从高专毕业，留下来当了正式的术师。'); } }
  if (n.old && st.i === 0) { const r = ROLE[c.branch.id]; if (r) note(c, `这个年代没有高专，你成了${r.any || r[id.replace(/\d/, '')] || '四处云游的术师'}。`); }
  const x = FORM_OF[c.kind.id];
  let t = typeof n.in === 'string' ? (st.path.indexOf(id) < st.i && n.again) || (x && n['in' + x]) || n.in : (st.reborn && ((x && n.in['R' + x]) || n.in.R)) || n.in[st.side];
  if (id === 'parade' && flagged(c, 'geto')) t = '夏油杰没有叛逃，这一年的平安夜却还是没能安静下来。盘星教剩下的人把多年囤积的咒灵一口气放进了新宿和京都。';
  if (id === 'yuta' && flagged(c, 'geto')) t += '夏油杰也来看他，隔着窗户和五条悟争论里香到底算不算特级。';
  if (id === 'train' && flagged(c, 'gojofree') && st.side === 'A') t = '五条悟没有被封印，宿傩却已经换上了伏黑惠的身体。双方约好12月24日在新宿决一死战，剩下的人只有一个月可以变强。';
  note(c, t);
  st.fresh = 1; st.month = 0; st.fight = null; st.ev = null; const first = !st.i || st.land; st.land = 0; st.days = !first || n.pact ? 0 : PRE[id] ?? 2; st.next = id === 'train' ? 'month' : 'who';
  st.ph = n.pact ? 'pact' : st.days ? 'daily' : st.next;
}

/* ---------- 各个转盘 ---------- */
function dailyList(c) {
  const id = c.st.path[c.st.i], n = NODES[id], T = tags(c), era = n.old ? 'O' : n.ship ? 'Z' : 'M';
  const l = DAILY.filter(e => { const at = e.at.split(' '); return (at.includes(era) || at.includes(id)) && fits(c, e, T); })
    .map(e => ({ ...e, s: '', mark: markOf(e), w: e.w * (e.tag ? 1.4 : 1) * (e.up && Object.values(e.up)[0] > 0 ? knack(c, .14) : 1) * (c.st.seen[e.id] ? .2 : 1) }));
  const fresh = l.filter(e => !c.st.seen[e.id]); if (fresh.length > 2) return fresh;
  return l.length ? l : [{ id: 'quiet', n: '平静的日子', w: 1, t: 3, d: '这段日子什么都没有发生，你难得睡了几个好觉。' }];
}
const gone = (c, e, T) => flagged(c, 'geto') && ['h3', 'h4', 'h5', 'h6'].includes(e.id) || e.id === 's8' && flagged(c, 'host') || e.id === 'f1' && T.has('trait:vessel');
const SPAN = { plasma: 3, yuta: 3, event: 1, bridge: 1, shibuya: 1, culling: 1, train: 1, nara2: 3, edo2: 3, edo3: 3, meiji2: 3, pact: 1 };
const PRE = { birth: 0, parade: 0, shibuya: 0, train: 0, culling: 1 };
const DRILL = {
  phys: [
    { id: 'dp1', n: '负重跑山', up: { body: 1 }, d: '你背着两百斤的石头绕着山跑，跑到后来嫌轻，又往上加了一块。' },
    { id: 'dp2', n: '打木人桩', up: { fight: 1 }, d: '你对着木人桩从早打到晚，打断了十一根，打到第十二根的时候，不用看也知道拳头会落在哪里。' },
    { id: 'dp3', n: '瀑布下站桩', up: { body: 1 }, d: '你在瀑布底下从天黑站到天亮，站到后来，水落到肩膀上自己分成了两股。' },
    { id: 'dp4', n: '蒙眼挨打', up: { fight: 1 }, d: '你蒙上眼睛挨了三天的棍子，到第四天，棍子还没落下来你就已经让开了。' },
  ],
  ce: [
    { id: 'dc1', n: '憋住咒力', up: { eff: 1 }, d: '你把咒力憋在身体里整整一天，一丝都不许漏，晚上一口气吐出来，整间屋子的灯火全灭了。' },
    { id: 'dc2', n: '隔空掐火', up: { ctl: 1 }, d: '你隔着一间屋子用咒力去掐蜡烛的火苗，一开始只会把蜡烛打碎，后来能把火苗整整齐齐掐成两半。' },
    { id: 'dc3', n: '耗到见底', up: { cap: 1 }, d: '你每天把咒力用到一滴不剩才睡，第二天醒过来，总觉得身体里能装的又多了一点。' },
    { id: 'dc4', n: '轰山壁', up: { out: 1 }, d: '你对着同一面山壁轰了半个月，最后一天，整面山壁从中间裂开，轰隆隆塌进了山谷。' },
  ],
  physK: [
    { id: 'kp1', n: '啃石头', up: { body: 1 }, d: '你挑最硬的石头一块一块啃过去，啃到最后石头全碎了，牙上连一个缺口都没有。' },
    { id: 'kp2', n: '追野狗', up: { fight: 1 }, d: '你每天夜里追着山上的野狗跑，追了半个月，它们还没抬腿，你就已经知道该往哪边扑。' },
    { id: 'kp3', n: '跳悬崖', up: { body: 1 }, d: '你从悬崖上一遍一遍往下跳，前几次摔得七零八落，后来落地的时候，碎的是底下的石头。' },
    { id: 'kp4', n: '偷学打架', up: { fight: 1 }, d: '你躲在暗处看人打架，看完就拿自己的影子练手，练到影子都跟不上你。' },
  ],
  ceK: [
    { id: 'kc1', n: '咽下害怕', up: { eff: 1 }, d: '你把吸进来的害怕含在嘴里一点一点往下咽，再也不像从前那样漏得满地都是。' },
    { id: 'kc2', n: '停住雨滴', up: { ctl: 1 }, d: '下雨天你伸出手，用咒力把雨滴一颗一颗停在半空，停到第一百颗的时候，整条路上都没有了雨声。' },
    { id: 'kc3', n: '占一座坟山', up: { cap: 1 }, d: '你在一座坟山上蹲了七个晚上，来上坟的人一个比一个跑得快，留下来的害怕全归了你。' },
    { id: 'kc4', n: '吼塌废屋', up: { out: 1 }, d: '你对着一间废屋张嘴吼了一声，房梁只掉了点灰。吼到第二十声，整间屋子连着地基一起陷了下去。' },
  ],
};
const DRILL_ID = new Set(Object.values(DRILL).flat().map(e => e.id));
const bodyOnly = c => c.heaven?.id === 'zero' || c.heaven?.id === 'half';
const markOf = e => gainOf(e) ? nameOf(gainOf(e)) : '';
const gainOf = e => { const k = e.up && Object.keys(e.up)[0]; return k && e.up[k] > 0 ? k : null; };
function drillList(c, k) {
  const own = k === 'phys' ? ['body', 'fight'] : CE, base = DRILL[k + (c.kind.id === 'curse' ? 'K' : '')];
  return [...dailyList(c), ...base.map(e => ({ ...e, mark: markOf(e), t: 6, w: 9 * (c.st.seen[e.id] ? .3 : 1) }))].filter(e => own.includes(gainOf(e)) && canUp(c, gainOf(e)));
}
const yields = (c, id) => { const v = c.stats[lands(c, id)] ?? MAX; return [{ id: 0, n: '没有长进', t: 2, w: 26 * knack(c, -.2) * Math.exp(.2 * (v - 5)) }, { id: 1, n: '涨一级', t: 7, w: 62 }, { id: 2, n: '连涨两级', t: 10, w: 9 * knack(c, .24) }]; };
const hitRate = (c, l) => sum(l.map(e => { const y = yields(c, gainOf(e)); return e.w * (1 - y[0].w / sum(y.map(o => o.w))); })) / sum(l.map(e => e.w));
function studyList(c) {
  if (bodyOnly(c)) return [
    { id: 'q0', n: '空手而归', w: 34, t: 2, d: '你跑遍了各地的黑市和旧仓库，看中的全是假货。' }, canUp(c, 'fight') && { id: 'q1', n: '试出手感', w: 36, t: 7, up: { fight: 1 }, d: '你没有买到想要的兵器，倒是把别人的样样都试了一遍，回来之后刀法像换了个人。' },
    toolList(c).length && { id: 'q2', n: '找到特级咒具', s: '特级咒具', w: 16, t: 12, d: '你在一座塌了半边的仓库底下，摸到了一件用封条缠得密密麻麻的东西。' }].filter(Boolean);
  return [
    { id: 'q3', n: '毫无头绪', w: 34 * knack(c, -.15), t: 2, d: c.kind.id === 'curse' ? '你蹲在黑暗里想了半个月，怎么都想不出新的花样，气得把自己的影子咬掉了一块。' : '你把自己关起来想了大半个月，写满的纸堆了一地，最后全揉成团扔进了火里。' },
    canUp(c, 'ctl') && { id: 'q4', n: '手感变细', w: 36, t: 7, up: { ctl: 1 }, d: '新招没有琢磨出来，你却发现咒力比以前听话多了，想让它走多细，它就走多细。' },
    highList(c).length && { id: 'q5', n: '摸到新招', w: 26 * knack(c, .18), t: 12, d: '试到第一百多次的时候，手上的感觉忽然不一样了。' }].filter(Boolean);
}
const FORM = {
  gojo: n => ['birth', 'plasma'].includes(n) ? 'gojo06' : 'gojo', geto: n => ({ plasma: 'geto06', geto: 'geto07' })[n] || 'geto17', nanami: n => ['plasma', 'geto'].includes(n) ? 'nanamiY' : 'nanami',
  maki: n => ['yuta', 'parade'].includes(n) ? 'maki17' : ['culling', 'train', 'shinjuku'].includes(n) ? 'makiZ' : 'maki18', yuta: n => n === 'yuta' ? 'yuta17' : 'yuta',
  yuji: n => ['finger', 'mahito'].includes(n) ? 'yujiA' : ['train', 'shinjuku'].includes(n) ? 'yujiC' : 'yujiB', megumi: n => ['finger', 'mahito'].includes(n) ? 'megumi' : 'megumiB', nobara: n => ['finger', 'mahito'].includes(n) ? 'nobara' : 'nobaraA',
  mahito: n => n === 'shibuya' ? 'mahitoB' : 'mahitoA', kenjaku: () => null, sukuna: () => null, hakari: () => null,
};
const SPAR_LINE = ['你约{n}打了一场，说好点到为止，头一下就把地面踩裂了。', '{n}说光练不打没有意思，让你把会的全使出来。', '你和{n}找了片没人的空地画了个圈，先出圈的人请客。', '{n}看你练得没精神，卷起袖子招手让你过去。'],
  SPAR_K = ['{n}说光躲着长个子没有用，让你把会的全使出来。', '你和{n}在没人的海滩上打了起来，头一下就把沙子全掀进了海里。', '{n}嫌你最近太懒，抬手就先给了你一下。'];
function sparWith(c) {
  const id = c.st.path[c.st.i], l = castOf(c).filter(w => good(c, w)).map(w => ({ w, f: FORM[w] ? FORM[w](id) : Object.keys(FOE).find(k => FOE[k].who === w) })).filter(x => x.f && FOE[x.f] && !c.st.seen['spar' + c.st.i + x.w]);
  return l.sort((a, b) => fpow(FOE[b.f]) - fpow(FOE[a.f]))[0];
}
const sparEv = (c, s) => { const L = c.kind.id === 'curse' ? SPAR_K : SPAR_LINE; return { id: 'spar' + c.st.i + s.w, n: `和${WHO[s.w].n}切磋`, t: 7, foe: [s.f], kill: 0, job: 1, d: L[(c.st.seed >>> 6) % L.length].replace('{n}', WHO[s.w].n) }; };
const jobEv = c => ({ ...common(c), job: 1 });
function planList(c) {
  const k = c.kind.id === 'curse' ? 'K' : c.st.side, old = here(c).old, e = jobEv(c), sp = sparWith(c), se = sp && sparEv(c, sp), P = drillList(c, 'phys'), E = bodyOnly(c) ? [] : drillList(c, 'ce'), s = studyList(c), W = sum(s.map(o => o.w)), top = s.find(o => o.t === 12), up = s.find(o => o.up);
  return [
    { id: 'job', n: '出任务', t: 7, via: 'job', ev: e, go: { A: old ? '接一件差事' : '出任务', B: '接一单活', K: '出去觅食', C: '去闹鬼的地方看看' }[k], h: `${e.n}，${hint(c, e)}，赢了多半能提升` },
    sp && { id: 'spar', n: '切磋', t: 7, via: 'job', ev: se, go: `找${WHO[sp.w].n}切磋`, h: hint(c, se).replace(/^对手是[^，]*，/, '') + '，对手越强越容易提升' },
    P.length && { id: 'phys', n: '练身体', t: 7, via: 'drill', go: k === 'K' ? '磨利爪牙' : '苦练拳脚', h: `练体质或体术，${pctS(hitRate(c, P))}的机会能涨` },
    E.length && { id: 'ce', n: '练咒力', t: 7, via: 'drill', go: '打磨咒力', h: `练咒强、咒操、咒总量或咒效，${pctS(hitRate(c, E))}的机会能涨` },
    s.length > 1 && { id: 'study', n: '钻研', t: 7, via: 'study', go: bodyOnly(c) ? '寻访咒具' : '钻研新招', h: [top && `${pctS(top.w / W)}的机会${bodyOnly(c) ? '找到特级咒具' : '进高级技巧转盘'}`, up && `${pctS(up.w / W)}的机会涨${nameOf(Object.keys(up.up)[0])}`].filter(Boolean).join('，') },
  ].filter(Boolean);
}
function lifeList(c) {
  const K = c.kind.id === 'curse' ? 'K' : '', k = K || c.st.side, s = studyList(c);
  const l = [...dailyList(c), ...[...DRILL['phys' + K], ...(bodyOnly(c) ? [] : DRILL['ce' + K])].filter(e => canUp(c, gainOf(e))).map(e => ({ ...e, mark: markOf(e), t: 6, w: 4 * (c.st.seen[e.id] ? .3 : 1) }))], W = sum(l.map(o => o.w));
  return [...l, { id: 'job', n: { A: '出任务', B: '接一单活', K: '出去觅食', C: '撞见怪事' }[k], w: W * .34, t: 7, via: 'job', ev: jobEv(c), d: '' }, s.length > 1 && { id: 'study', n: bodyOnly(c) ? '寻访咒具' : '钻研新招', w: W * .12, t: 8, via: 'study', d: '' }].filter(Boolean);
}
function goPlan(c, o) {
  const st = c.st;
  if (o.via === 'job') return doEvent(c, o.ev);
  st.drill = o.id; st.ph = o.via;
}
const YIELD_NO = ['你练得比谁都勤，身体却一点都没记住。', '折腾了这么久，回头一看还在原地。', '道理全都明白，手上就是跟不上。', '这段时间没有练出什么名堂。'], YIELD_FLAT = ['可惜实力没有跟着涨上去。', '过后再试，和从前没有什么两样。', '日子过得挺有意思，本事却没有长进。'];
function spent(c) { const st = c.st; st.gain = null; st.fight = null; st.ev = null; if (st.ph !== 'over') st.ph = --st.days > 0 ? 'daily' : st.next || 'who'; }
function eventList(c) {
  const n = here(c), T = tags(c);
  const l = n.ev.filter(e => !e.own && fits(c, e, T) && !gone(c, e, T)).map(e => ({ ...e, s: '', w: e.w * (e.flag ? 1.7 : 1) }));
  if (n === NODES.shibuya && flagged(c, 'host')) l.push({ ...HOST_RISE });
  l.push(common(c));
  return l;
}
const mean = (l, k) => sum(l.map(o => o.w * k(o))) / sum(l.map(o => o.w));
function pace(c, id, e) {
  const st = c.st, keep = [st.fight, st.ev]; if (id) { st.ev = e; st.fight = newFight(c, id, e); }
  const f = st.fight, n = me => mean(countList(c, foeOf(c, f.id).v, me), o => o.id), x = { a: mean(moveList(c), o => o.val), b: mean(foeMoves(c), o => o.val) };
  x.n = n(true); x.m = n(false); [st.fight, st.ev] = keep; return x;
}
function odds1(c, id, e) { const x = pace(c, id, e), p = k => x.a * x.n * k / (x.a * x.n * k + x.b * x.m), a = p(1), b = p(1 / (e.boost || 1)); return e.big ? a * b * (2 - b) + (1 - a) * b * b : a; }
function hint(c, e) {
  const side = e.turn ? `，从此站到${e.turn === 'A' ? '术师' : '诅咒师'}那边` : '';
  if (!e.foe || e.safe && (good(c, e.safe) || c.clan?.id === e.safe)) {
    const up = Object.keys(e.up || {}).map(nameOf), met = Object.keys(e.rel || {}).filter(id => WHO[id] && !c.st.rel[id]).slice(0, 2).map(id => WHO[id].n);
    return '不用动手' + ({ awaken: '，觉醒成术师，重新抽一次术式', zero: '，咒力归零，体质和体术大涨', twin: '，天赋和四项属性一起涨' }[e.fx] || '') + (met.length ? `，会认识${met.join('和')}` : '') + (e.give ? '，能学到' + SKILLS.find(s => s.id === e.give).n : '') + (up.length ? `，${up.join('和')}会涨` : '') + (e.end ? '，故事到此为止' : '') + side; }
  const l = foeList(c, e), top = l.reduce((x, y) => y.w > x.w ? y : x);
  const q = pace(c, top.id, e), round = x => +(x < 100 ? Math.round(x) : x.toPrecision(2));
  return `${l.length > 1 ? '多半碰上' : '对手是'}${foeOf(c, top.id).nm}，${e.boost ? '偷袭让第一轮数值翻倍，约' : '数值约'}${round(q.a * q.n)}比${round(q.b * q.m)}，${e.big ? '先赢两轮，' : ''}胜算${pctS(odds1(c, top.id, e))}，${e.job && e.kill ? '输了最多受伤' : ['输了也不要紧', '输了多半能脱身', '输了可能会死', '输了很可能会死'][e.kill ?? 1]}${side}`;
}
function pickList(c) {
  const id = c.st.path[c.st.i], q = PICK[id]; if (!q) return null;
  const T = tags(c), all = here(c).ev.filter(e => fits(c, { ...e, lv: e.lv && [e.lv[0] - 1.5, e.lv[1] + 1] }, T) && !gone(c, e, T));
  if (id === 'shibuya' && flagged(c, 'host')) all.push(HOST_RISE);
  const rank = e => (e.tag ? 5 : 0) + (e.flag ? 4 : 0) + (e.own ? 4 : 0) + (e.big ? 1 : 0) + e.w * .05, sorted = [...all].sort((a, b) => rank(b) - rank(a));
  const L = sorted.slice(0, 4), calm = sorted.find(e => !e.foe && !e.own); if (calm && !L.includes(calm)) L.push(calm); else if (sorted[4]) L.push(sorted[4]);
  return L.length > 1 ? all.filter(e => L.includes(e)).map(e => ({ ...e, s: '', go: GO[e.id] || e.n, h: hint(c, e) })) : null;
}
const ASK = c => { const q = PICK[c.st.path[c.st.i]]; return typeof q === 'string' ? q : q[c.st.side]; };
function foeOf(c, id) {
  let f = FOE[id];
  if (id === 'kenjaku' && (flagged(c, 'geto') || flagged(c, 'getobody'))) f = { ...f, b: 2.5, a: ['抬手压下重力，你整个人陷进了地板', '展开没有外壳的领域，四周的楼一起往下塌', '用上一具身体留下的术式，逼得你退到了墙角'] };
  return f;
}
function foeList(c, e) {
  const cnt = {}; e.foe.forEach(f => cnt[f] = (cnt[f] || 0) + 1);
  let ids = Object.keys(cnt);
  if (e.kill !== 0) { const k = ids.filter(i => !(FOE[i].who && good(c, FOE[i].who))); if (k.length) ids = k; }
  return ids.map(i => { const f = foeOf(c, i), F = fpow(f), r = f.who && c.st.rel[f.who]; return { id: i, n: f.n, s: f.n.replace(/^.*的(?=.{3,})/, '').slice(0, 7), w: cnt[i] * ((r && r.k === 'nemesis' ? 4 : 1) * Math.exp(-(((F - c.power + .1) / 1.6) ** 2)) + (e.any ? .001 : .015)), t: gradeOf(F), d: `对手是${f.n}，评级${TIER[gradeOf(F)]}。` }; });
}
function allies(c) {
  const st = c.st, out = [], seen = new Set();
  for (const id of [...(st.ev?.ally || []), ...castOf(c)]) {
    if (seen.has(id) || !WHO[id] || FOE[st.fight?.id]?.who === id) continue; seen.add(id);
    const r = st.rel[id], inEv = st.ev?.ally?.includes(id);
    if (r ? BOND[r.k].p > 0 : inEv) out.push({ id, lv: Math.min(ALLY_LV[id] ?? 3.2 + WHO[id].p * 5, c.power + 3), p: r ? .5 + .45 * Math.max(BOND[r.k].p, inEv ? .5 : 0) + .1 * (r.lv - 1) : .75 });
  }
  return st.ev?.kill === 0 ? [] : out.sort((a, b) => b.lv - a.lv || b.p - a.p).slice(0, 4);
}
const ALLY_LV = {}; for (const f of Object.values(FOE)) if (f.who) ALLY_LV[f.who] = Math.max(ALLY_LV[f.who] || 0, fpow(f));
const hue = p => p < .5 ? 3 : p < .8 ? 5 : p < 1.1 ? 6 : p < 1.5 ? 7 : p < 1.95 ? 8 : p < 2.5 ? 10 : 12;
const worth = x => 60 * 1.35 ** ((x > 14 ? 12.25 + (x - 14) * 1.3 : x > 9 ? 9 + (x - 9) * .65 : x) - 5);
const PHYS = new Set(['rush', 'throw', 'bite', 'fist', 'wall', 'sense', 'swap', 'ext0', 'run', 'weapon', 'blade', 'kage', 'diverge', 'hide', 'flash', ...TOOLS.map(t => t.id)]), BODY_ART = new Set(['reverse', 'boogie', 'hakuna', 'frame', 'beast', 'flame', 'mass', 'undying']);
function level(c, id) {
  const g = k => c.stats[k] ?? 0, C = .34 * g('out') + .26 * g('ctl') + .22 * g('cap') + .18 * g('eff'), B = (g('body') + g('fight')) / 2, mid = .68 * Math.max(C, B) + .32 * Math.min(C, B);
  return c.power + ((PHYS.has(id) ? B : /^m\d/.test(id) && BODY_ART.has(c.art?.id) ? mid : C) - mid) * .8;
}
const MIGHT = 1.2;
const grain = n => 1 + (hash(n) % 61 - 30) / 750;
const CURSED = new Set(['fly', 'g4', 'g3', 'g2', 'g1h', 'g1', 'sg', 'tengu', 'shuten', 'sutoku', 'land', 'fingerb', 'rashomon', 'ikiryo', 'ekiki', 'hoso', 'nagaya', 'sekiga', 'saigoG', 'mahitoA', 'mahitoB', 'mahitoC', 'jogo', 'hanami', 'dagon', 'naoyaC', 'kurourushi', 'rika']);
const BARE = new Set(['捏刀', '飞踢', '重拳']), FIST = new Set(['rush', 'throw', 'wall']), NO_HURT = '，可惜没有咒力的拳头伤不了咒灵多少';
const endless = c => c.art?.id === 'amber' && c.kind.id === 'curse';
const value = (c, id, p) => Math.max(1, Math.round(p * MIGHT * worth(level(c, id)) * (c.st.hurt ? .85 : 1) * (c.st.fight?.r === 1 && c.st.ev?.boost || 1) * (c.st.fight?.beast ? 1.5 : 1)));
function moveList(c) {
  const f = c.st.fight, S = c.stats, h = c.heaven?.id, out = [], old = here(c).old;
  const cursed = CURSED.has(f.id), add = (id, n, d, p, w) => { if (f.used[id]) w *= .12; const bare = h === 'zero' && cursed && FIST.has(id); if (bare) { p *= .4; d += NO_HURT; } out.push({ id, n, d, p, w, t: hue(p), val: value(c, id, p * grain(n)) }); };
  const ease = Math.exp(.13 * ((S.ctl || 5) - 6));
  if (c.art) {
    const M = MOVES[c.art.id], own = new Set();
    M.forEach(([n, d, p, need], i) => {
      if (need === 'last' && endless(c)) { const k = f.beast || 0; f.used['m' + i] = 0; add('m' + i, n, BEAST_K[k < 5 ? k : 1 + (k - 1) % 3], p, 4.2); return; }
      if (need === 'last') { if (c.st.tags.has('last')) return; if (!f.big && f.F < c.power + .5) return; }
      else if (need) { own.add(need); if (!owns(c, need)) return; }
      const q = p * (c.art.id === 'infinity' && c.trait?.id !== 'eyes' ? .8 : 1);
      add('m' + i, n, d, q, need === 'last' ? 1.1 : Math.max(.9, 4.2 - p * 1.5) * (p > 1.4 ? ease : 1));
    });
    if (f.beast) BEAST.forEach(([n, d, p], i) => add('b' + i, n, d, p, 1.5));
    for (const k of ['ext', 'max', 'rev']) if (owns(c, k) && !own.has(k)) { const m = SKILL_MOVE[k], nm = c.art[k]; add(k, nm ? m[0] + '·' + nm : m[0], m[1], m[2], 1.7 * ease); }
    if (owns(c, 'domain') && !f.used.domain) add('domain', c.art.dom ? '领域展开·' + c.art.dom : '领域展开', DOMAIN_LINE[c.art.dom] || '展开领域，把对手关进了你的主场', 2.3, 1.5 * ease);
    if (owns(c, 'open') && !f.used.domain) add('open', SKILL_MOVE.open[0], SKILL_MOVE.open[1], 2.9, 1.1);
    if (owns(c, 'repair') && f.used.domain) add('repair', ...SKILL_MOVE.repair, 1.8);
  }
  for (const s of c.skills) { const m = SKILL_MOVE[s.id]; if (m && !['ext', 'max', 'rev', 'open', 'repair'].includes(s.id)) add(s.id, m[0], m[1], s.id === 'rctout' && cursed ? 2.2 : m[2], TOOLS.some(t => t.id === s.id) ? 2.4 : 1.6); }
  if (c.trait?.id === 'haunt') add('haunt', '怨灵出手', '让身后的怨灵伸出巨手，把对手攥在了掌心', 1.7, 1.7);
  if ((h === 'zero' || h === 'half') && !owns(c, 'weapon')) add('blade', '随身咒具', '抽出随身带着的咒具，一刀砍在了对手的要害上', .9, 2.4);
  if (h === 'zero') { add('sense', '五感全开', '光凭耳朵就听出了对手的落点', .9, 2.4); add('wall', '徒手拆墙', '徒手拆下一截钢梁抡了过去', 1.1, 2.2); }
  if (h === 'half') add('wall', '蛮力', '抱起一根柱子砸了过去', .9, 2.2);
  if (c.kind.id === 'curse') { add('bite', '撕咬', '张开嘴撕下了对手一块肉', .9, 2); if (!c.art) add('dread', '放出恐惧', '把吃下去的恐惧一口气全放了出来', 1, 2.2); }
  if (c.kind.id === 'corpse') { add('fist', '铁拳', '抡起沉得吓人的拳头砸了过去', .95, 2); if (c.branch.id === 'mutant') add('swap', '换核', '切换到另一颗核，力气一下子大了一倍', 1.25, 1.8); }
  if (c.power < 3.6) { if (!old) add('ext0', '抡灭火器', '抡起墙边的灭火器砸了过去', .5, 2.4); else add('ext0', '扬沙子', '抓起一把沙子扬在了对手脸上', .5, 2.4); add('run', '往亮处跑', '一边跑一边把对手引到了有光的地方', .45, 2); }
  const few = c.art || c.skills.length > 2 ? .62 : 1, vary = l => l[(c.st.seed >>> 9) % l.length];
  add('rush', S.fight >= 8 ? '近身压制' : '连打', vary(S.fight >= 8 ? PLAIN.press : PLAIN.rush), S.fight >= 8 ? 1 : .8, 2.6 * few);
  if (S.fight >= 4) add('throw', '过肩摔', vary(PLAIN.throw), .9, 1.8 * few);
  if (S.out >= 2) add('punch', '咒力灌注', vary(PLAIN.punch), .8, 2.4 * few);
  if (h !== 'zero' && S.fight >= 4 && S.out >= 3 && !f.used.flash) add('flash', '黑闪', `打出一记黑闪，黑色的火花在拳头上炸开，空间像${old ? '冰面' : '玻璃'}一样裂出了纹路`, 2.6, owns(c, 'flash') ? 1 : .12 + .05 * (S.fight - 4));
  for (const a of allies(c)) if (!f.used['h' + a.id]) out.push({ id: 'h' + a.id, n: '援护·' + WHO[a.id].n, s: WHO[a.id].n, d: WHO[a.id].h, p: a.p, w: 2.3, t: clamp(gradeOf(a.lv), 3, MAX), help: 1, val: Math.round(a.p * worth(a.lv)) });
  return out;
}
const HEAVY = { 1: .55, 2: .95, 3: 1.4, 4: 2, D: 2.3 }, HIT_W = { 1: 3, 2: 3.2, 3: 1.8, 4: 1, D: 1 };
const moveKey = (c, id) => id === 'kenjaku' && (flagged(c, 'geto') || flagged(c, 'getobody')) ? 'kenjakuX' : id;
function foeMoves(c) {
  const f = c.st.fight, key = moveKey(c, f.id), curse = c.kind.id === 'curse', L = curse && PURGE[key] ? [...FMOVE[key], PURGE[key]] : FMOVE[key], old = here(c).old ? L.filter(x => !/天花板|楼|水泥|走廊|斩断世界|街/.test(x)) : L, v = FOE[f.id].v, empty = curse && !v[1] && !v[4];
  return (old.length > 1 ? old : L).map(x => {
    const i = L.indexOf(x), k = x[0], [n, d] = x.slice(1).split('|'), bare = empty && BARE.has(n), p = HEAVY[k] * (bare ? .4 : 1);
    const same = L.filter(y => y[0] === k), rank = same.length > 1 ? 1.12 - .24 * same.indexOf(x) / (same.length - 1) : 1;
    return { id: 'f' + i, n, d: bare ? d + NO_HURT : d, p, val: Math.max(1, Math.round(p * rank * grain(n) * worth(f.F))), dom: k === 'D', w: HIT_W[k] * (f.hit[i] ? k === 'D' || k === '4' ? 0 : .02 : 1), t: hue(p) };
  }).filter(o => o.w > 0);
}
const total = l => sum((l || []).map(m => m.val));
function rate(c, mine = 0, his = 0) { const f = c.st.fight, a = total(f.mv) + mine, b = total(f.fv) + his; return a && b ? a / (a + b) : null; }

const pctS = p => (p < .1 ? (p * 100).toFixed(1) : Math.round(p * 100)) + '%';
const F_ = (c, t) => t.replace(/\{f\}/g, foeOf(c, c.st.fight.id).nm);
function growList(c) {
  const st = c.st, f = st.fight, col = st.won ? 0 : 1, up = Object.keys(c.stats).filter(k => canUp(c, k)).length;
  const m = Math.exp(.18 * clamp(f.F - c.power, -2, 3)) * knack(c, .21) * (Object.values(st.rel).some(r => r.k === 'mentor') ? 1.2 : 1);
  const high = highList(c).length, tool = toolList(c).length;
  const l = GROW.map(o => ({ ...o, w: o.w[col] * (o.id === 'none' ? (f.flash ? .15 : 1) * (st.ev?.job && st.won ? .4 : 1) : m) * (o.id === 'two' || o.id === 'leap' ? knack(c, .1) : 1) * (o.id === 'skill' && f.flash ? 1.8 : 1) })).filter(o => o.id === 'none' || (o.id === 'skill' ? high : o.id === 'two' ? up > 1 : up > 0));
  if (tool) l.push({ id: 'tool', n: '得到特级咒具', s: '特级咒具', t: 12, w: (c.heaven && c.heaven.id !== 'force' ? 13 : 5) * (st.won ? 1 : .4) });
  return l;
}
function toolList(c) { return (c.heaven && c.heaven.id !== 'force') || owns(c, 'weapon') ? TOOLS.filter(t => !owns(c, t.id)) : []; }
function highList(c) {
  const h = c.heaven?.id, S = c.stats, big3 = c.clan && BIG3.includes(c.clan.id), curse = c.kind.id === 'curse', old = here(c)?.old;
  if (h === 'zero' || h === 'half') return owns(c, 'soul') ? [] : [{ ...SKILLS.find(s => s.id === 'soul'), w: 1 }];
  const can = {
    rct: !h && !curse && c.kind.id !== 'corpse' && S.ctl >= 3, rctout: owns(c, 'rct'), rev: owns(c, 'rct') && c.art, domain: c.art && S.ctl >= 4 && S.cap >= 4, open: owns(c, 'domain') && S.ctl >= 8, repair: owns(c, 'domain') && owns(c, 'rct') && S.ctl >= 7,
    max: c.art && S.ctl >= 4, ext: c.art, amplify: S.ctl >= 6, flash: S.fight >= 4 && S.out >= 3, simple: !curse && !owns(c, 'kage'), kage: !curse && S.fight >= 4, basket: old || c.st.reborn, petal: big3, soul: S.ctl >= 6 || c.trait?.id === 'vessel', science: !curse && S.ctl >= 5, vow: S.ctl >= 2, object: old && !FORM_OF[c.kind.id], chant: c.art,
  };
  return SKILLS.filter(s => HIGH[s.id] && can[s.id] && !owns(c, s.id)).map(s => ({ ...s, raw: s.n, n: skillName(c, s), s: s.s || s.n, w: HIGH[s.id] * (s.id === 'domain' && S.ctl >= 7 ? 1.5 : 1) }));
}
function whatList(c) {
  return STATS.filter(s => canUp(c, s.id) && !c.st.got?.includes(s.id)).map(s => {
    const k = lands(c, s.id), v = c.stats[k], to = Math.min(v + (c.st.leap ? 2 : 1), MAX);
    return { id: s.id, n: s.n, w: (13.3 - v) ** 1.1 * (k === s.id ? 1 : .7) * (c.st.fight?.fav?.[s.id] || 1), t: to, on: k, to };
  });
}
function fateList(c) {
  const st = c.st, k = st.fight.kill, e = st.ev, help = allies(c).length || Object.keys(st.rel).some(id => good(c, id));
  const spare = c.art?.id === 'brain' || c.trait?.id === 'spare';
  return FATE.map(o => {
    let w = o.w[k] * (e?.job && (o.id === 'dead' || o.id === 'scar') ? 0 : 1), x = { ...o };
    if (o.id === 'dead') { w *= (owns(c, 'rct') ? .45 : 1) * (help ? .75 : 1) * (c.art?.id === 'undying' ? .03 : 1) * (endless(c) ? .5 : 1); if (e?.catch) { w = 34; x.n = '被收服'; } else if (spare) { x.id = 'spare'; x.n = '换一具身体'; x.t = 8; } else if (c.kind.id === 'curse') x.n = '被祓除'; }
    if (o.id === 'saved' && !help) w *= .5;
    return { ...x, w };
  }).filter(o => o.w > 0);
}

/* ---------- 事件和特殊结算 ---------- */
function special(c, fx) {
  const st = c.st;
  if (fx === 'host') { c.skills.push({ id: 'host', n: '体内的宿傩', t: 12, p: .7, free: 1 }); st.tags.add('f:host'); apply(c, { out: 1, cap: 1 }); }
  if (fx === 'awaken') {
    c.branch = BRANCH.human.list.find(b => b.id === 'awake'); st.tags.add('f:awaken');
    const b = c.stats.gift >= 7 ? 4 : 3, got = [];
    for (const id of CE) { const a = c.stats[id], v = clamp(a + b, 4, 9); if (v > a) { c.stats[id] = v; st.ups[id] = v - a; got.push(`${STATS.find(s => s.id === id).n}升到了${TIER[v]}`); } }
    note(c, got.join('，') + '。', 'up'); c.tier = undefined; c.art = undefined;
  }
  if (fx === 'zero') {
    const S = c.stats, a = { ...S }, left = sum(CE.map(id => S[id]));
    c.heaven = HEAVEN[0]; CE.forEach(id => S[id] = 0);
    S.body = Math.min(MAX, Math.max(S.body + Math.ceil(left / 4) + 1, 11)); S.fight = Math.min(MAX, Math.max(S.fight + Math.ceil(left / 4) + 1, 11));
    st.ups = { body: S.body - a.body, fight: S.fight - a.fight };
    c.skills = c.skills.filter(s => ['weapon', 'trace', 'soul'].includes(s.id) || TOOLS.some(t => t.id === s.id));
    note(c, `剩下的咒力全部转进了肉体，体质升到了${TIER[S.body]}，体术升到了${TIER[S.fight]}。`, 'up');
  }
  if (fx === 'twin') { const T = c.stats.gift; c.stats.gift = Math.min(MAX, T + 2); if (c.stats.gift > T) note(c, `天赋从${TIER[T]}升到了${TIER[c.stats.gift]}。`, 'up'); apply(c, { body: 1, fight: 1, out: 1, cap: 1 }); }
}
function doEvent(c, e) {
  const st = c.st; st.ev = e; st.seen[e.id] = 1; let d = e.d;
  if (flagged(c, 'host')) { if (e.id === 'c9') d = '总监部恢复了你的死刑，禅院直哉抢着来领这份功劳，在废弃的楼群里截住了你们。'; if (e.id === 'k2') d = d.replace('狗卷棘的喉咙已经喊出了血', '宿傩在你体内笑出了声'); }
  if (e.id === 't2' && flagged(c, 'gojofree')) d = d.replace('五条悟从狱门疆里出来之后，先去了一趟总监部', '涩谷的事一结束，五条悟就去了一趟总监部');
  note(c, d);
  if (e.fx) special(c, e.fx);
  const foes = new Set((e.foe || []).map(f => FOE[f].who)), split = [{}, {}];
  for (const id in e.rel || {}) split[foes.has(id) ? 1 : 0][id] = e.rel[id];
  meet(c, split[0]); st.later = split[1]; if (e.give && !owns(c, e.give)) { const s = learn(c, e.give); note(c, `学会了${s.n}。`, 'up'); }
  if (!e.foe) apply(c, e.up);
  if (e.turn) st.side = e.turn;
  if (e.end) return finale(c, '天元', '你走进了薨星宫，和天元融在一起。从那天起，日本的每一层结界里都有你的呼吸，你偶尔会借着风声提醒路过的学生，前面有东西。', 9);
  if (e.flag && !e.foe) flag(c, e.flag);
  if (e.foe && e.safe && (good(c, e.safe) || c.clan?.id === e.safe)) { note(c, e.safeText); e.foe = null; }
  if (e.foe) st.ph = 'foe'; else turn(c);
}
function finishBack(c) { const st = c.st, b = st.back; st.back = ''; if (b === 'spent') spent(c); else if (b) st.ph = b; else turn(c); }
function turn(c) {
  const st = c.st, nx = st.path[st.i + 1]; if (st.ev?.job) return spent(c);
  st.fight = null; if (st.ph === 'over') return;
  if (!nx) { st.ph = canLive(c) ? 'live' : 'after'; return; }
  st.ev = null; st.days = SPAN[nx] ?? 2; st.next = 'turn'; st.ph = 'daily';
}
function finale(c, n, d, t, dead) { c.st.ph = 'over'; c.st.end = { n, d, t, dead }; note(c, d); }

function newFight(c, id, e) {
  const f = foeOf(c, id);
  return { id, F: fpow(f), big: !!e.big, kill: e.kill ?? 1, my: 0, op: 0, r: 1, n: 0, m: 0, mv: [], fv: [], seq: [], used: {}, hit: {}, fav: {}, flash: 0, beast: endless(c) ? 1 : 0, first: f.v[5] > c.stats.fight + 1 ? 'foe' : 'me' };
}
function countList(c, F, me) {
  const k = (me ? .08 : -.08) * ((c.stats.fight + (c.stats.ctl || c.stats.fight)) / 2 - (F[5] + (F[2] || F[5])) / 2);
  return [28, 40, 23, 9].map((w, i) => ({ id: i + 1, n: `${'一两三四'[i]}招`, w: w * Math.exp(clamp(k, -.7, .7) * (i - 1)), t: [4, 6, 8, 10][i] }));
}
const tally = c => { const f = c.st.fight; if (nextBlow(f) === 'rd') c.st.say.push({ t: `出招打完，你一共${total(f.mv)}，${foeOf(c, f.id).nm}一共${total(f.fv)}，胜率${pctS(rate(c))}。`, k: 'up' }); return nextBlow(f); };
function nextBlow(f) {
  const a = f.mv.length < f.n, b = f.fv.length < f.m; if (!a && !b) return 'rd';
  const me = f.seq.length ? f.seq[f.seq.length - 1].by !== 'me' : f.first === 'me';
  return me ? (a ? 'mv' : 'fm') : b ? 'fm' : 'mv';
}
const GUARD = { petal: '落花之情', kage: '新阴流的简易领域', simple: '简易领域', basket: '弥虚葛笼', amplify: '领域展延' };
function strike(c, o) {
  const st = c.st, f = st.fight; let t = `${o.help ? '' : '你'}${f.seq.some(x => x.d === o.d) ? '又' : ''}${o.d}`;
  f.used[o.id] = 1; if (o.id === 'flash') { f.flash = 1; if (!owns(c, 'flash')) learn(c, 'flash'); }
  if (MOVES[c.art?.id]?.[+o.id.slice(1)]?.[3] === 'last' && /^m\d/.test(o.id)) { if (c.art.id === 'amber') f.beast = (f.beast || 0) + 1; if (!endless(c)) st.tags.add('last'); }
  const fav = { rush: 'fight', throw: 'fight', punch: 'out', bite: 'body', fist: 'body', flash: 'out' }[o.id]; if (fav) f.fav[fav] = 1.8;
  if (['domain', 'open', 'repair'].includes(o.id)) {
    f.dom = 1; const x = f.fv.find(m => m.dom && !m.cut); if (x) { const was = x.val; x.val = Math.round(x.val * .4); x.cut = 1; t += `，把对手的领域一寸一寸顶了回去，那一招从${was}掉到${x.val}`; }
  }
  f.mv.push(o); f.seq.push({ by: 'me', t, d: o.d }); return t;
}
function hitBack(c, o) {
  const f = c.st.fight, m = { ...o }; let t = foeOf(c, f.id).nm + (f.seq.some(x => x.d === o.d) ? '又' : '') + o.d; f.hit[o.id.slice(1)] = 1;
  if (o.dom) {
    const g = Object.keys(GUARD).find(k => owns(c, k));
    if (c.heaven?.id === 'zero') { m.val *= .35; m.cut = 1; t += '，可是你身上没有咒力，领域的必中根本找不到你'; }
    else if (f.dom) { m.val *= .4; m.cut = 1; t += '，两个领域撞在一起，谁也没能压过谁'; }
    else if (g) { m.val *= .55; m.cut = 1; t += `，你撑起${GUARD[g]}硬扛了下来`; }
  }
  m.val = Math.round(m.val); f.fv.push(m); f.seq.push({ by: 'foe', t, d: o.d }); return t;
}
function startFight(c, id) {
  const st = c.st, e = st.ev, f = foeOf(c, id);
  st.fight = newFight(c, id, e);
  note(c, say1(c, new Set(e.foe).size > 1 ? [...TALK.meet, ...TALK.first] : TALK.meet).replace('{f}', f.n));
  if (endless(c)) note(c, BEAST_OPEN[(st.seed >>> 9) % BEAST_OPEN.length]);
  st.ph = 'n';
}
function afterRound(c, id) {
  const st = c.st, f = st.fight, L = [];
  for (const x of f.seq) { const q = L[L.length - 1]; if (q && q.length === 1 && q[0].by !== x.by) q.push(x); else L.push([x]); }
  const ex = (f.big ? `第${CN[f.r]}轮，` : '') + L.map(q => q.map(x => x.t).join('，')).join('。') + `。数值${total(f.mv)}比${total(f.fv)}，`;
  let t;
  if (id === 'lose') t = say1(c, fit(c, TALK.lose)) + '。';
  else if (id === 'flash') { t = F_(c, here(c).old ? TALK.flash.replace('像玻璃一样', '像冰面一样').replace('整条街', '整片山坡') : TALK.flash) + '。'; f.flash = 1; if (!owns(c, 'flash')) learn(c, 'flash'); }
  else t = F_(c, say1(c, fit(c, TALK.win))) + '。';
  st.ch[st.ch.length - 1].p.push({ t: ex + t, k: '' }); st.say.push({ t, k: '' });
  f.my += id === 'win' ? 1 : id === 'flash' ? 2 : 0; f.op += id === 'lose' ? 1 : 0;
  const need = f.big ? 2 : 1;
  f.lp = rate(c); f.last = f.mv; f.lastF = f.fv; f.mv = []; f.fv = []; f.seq = []; f.hit = {}; f.dom = 0; f.n = f.m = 0;
  if (f.my >= need) return won(c); if (f.op >= need) return lost(c);
  f.r++; st.ph = 'n';
}
function won(c) {
  const st = c.st, e = st.ev, f = st.fight; st.won = 1; st.wins++; if (!e.job) st.ch[st.ch.length - 1].win = 1;
  note(c, e.win || F_(c, say1(c, f.kill === 0 ? TALK.spar : TALK.end)));
  if (e.flag) flag(c, e.flag); meet(c, st.later); if (e.winup) apply(c, e.winup); if (e.up) apply(c, e.up);
  const w = FOE[f.id].who; if (w && st.rel[w]?.k === 'nemesis') st.rel[w].k = 'rival';
  st.hurt = 0; st.ph = 'grow';
}
function lost(c) {
  const st = c.st, f = st.fight; st.won = 0; st.loss++; if (!st.ev.job) st.ch[st.ch.length - 1].win = 0;
  note(c, F_(c, say1(c, f.kill === 0 ? TALK.sparLose : TALK.down)));
  if (f.kill === 0) meet(c, st.later);
  st.ph = f.kill === 0 ? 'grow' : 'fate';
}
function fate(c, o) {
  const st = c.st, f = st.fight, foe = foeOf(c, f.id), rct = owns(c, 'rct');
  if (o.id === 'dead') {
    if (st.ev?.catch) return finale(c, '咒灵球', `${foe.nm}把手按在你头上，你被揉成了一颗黑色的球。吞下去的时候他皱了皱眉，说这东西的味道永远都像擦过呕吐物的抹布。`, 2, 1);
    const n = here(c), sk = FOE[f.id].who === 'sukuna';
    return finale(c, c.kind.id === 'curse' ? '被祓除' : `倒在${n.n}`, sk ? '宿傩看了你最后一眼，说还算尽兴，然后转身去找下一个人。你倒下的地方，很多年都没有再长出草来。' : c.kind.id === 'curse' ? `${foe.nm}收了手。你一点点散开，化成黑灰飘过屋顶，有人在底下打了个冷战，抬头看了看天。` : `${foe.nm}收了手。你靠着断墙坐下，听见有人在很远的地方喊你的名字，天亮起来的时候，你已经不觉得疼了。`, 2, 1);
  }
  if (o.id === 'spare') { note(c, c.art?.id === 'brain' ? '你的身体当场就没了。半个月后，一个额头上带着缝合线的人推开医院的门走了出来，那是换了一具身体的你。' : '你的身体碎了一地。远处的库房里，另一具一模一样的身体睁开了眼睛。'); apply(c, { body: -1 }); }
  const flesh = c.kind.id === 'human' || c.kind.id === 'sorcerer';
  if (o.id === 'away') note(c, say1(c, fit(c, TALK.away)));
  if (o.id === 'hurt') { if (rct) note(c, '你断了七八处骨头，好在会用反转术式，天亮之前就全长好了。'); else { note(c, say1(c, flesh ? TALK.hurt : TALK.hurtX)); st.hurt = 1; } }
  if (o.id === 'scar') { note(c, o.d); apply(c, { [st.seed % 2 ? 'body' : c.stats.cap ? 'cap' : 'body']: -1 }); }
  if (o.id === 'saved') {
    const a = allies(c)[0]?.id || Object.keys(st.rel).find(id => good(c, id));
    if (a) { note(c, `${WHO[a].n}在最后一刻赶到，把你从${foe.nm}手里抢了回来。`); bond(c, a, 'partner'); } else note(c, '一个路过的术师把你扛在肩上跑了出去，你连他的名字都没来得及问。');
  }
  st.ph = 'grow';
}
const FORM_OF = { curse: 'K', corpse: 'P' };
const SEAL = {
  curse: { h: '用结界封起来，到死灭回游再放出来，接着往下走', d: '你点了头。他在你的巢穴外面布下一层又一层的结界，你听着他的脚步声越走越远，慢慢睡了过去。', no: '留在这个年代', nd: '你说你哪里也不去。他也不勉强，撑开伞走进雨里，后来再也没有来过。' },
  corpse: { h: '封进箱子，到死灭回游再拆开，接着往下走', d: '你点了头。他把你放进一只木箱，封条一张一张贴了上去，你最后看见的是他额头上那道缝合线。', no: '留在这个年代' },
  flesh: { h: '在死灭回游里受肉醒来，接着往下走', d: '你点了头。他把手按在你的额头上，你最后听见的是檐角的雨声。', no: '在这个年代过完一生', nd: '你说活一辈子就够了。他也不勉强，撑开伞走进雨里，后来再也没有来过。' },
};
const sealOf = c => ({ ...SEAL.flesh, ...SEAL[c.kind.id] });
const formOf = c => c.kind.id === 'curse' || c.kind.id === 'corpse' ? c.kind.id : ['undying', 'brain'].includes(c.art?.id) ? c.art.id : '';
const LIVE_SAY = {
  curse: '你说你又不会老死，用不着他来封。他想了想，觉得也有道理，撑开伞走进雨里，说那就到时候见。',
  corpse: '你说你又不会老死，放多久都一样。他拿指节敲了敲你的脑壳，觉得也有道理，撑开伞走进雨里，说那就到时候见。',
  undying: '你说你想死都死不了，用不着他来安排。他听完笑了半天，撑开伞走进雨里，说那就到时候见。',
  brain: '你说换身体这种事你自己就会。他摸了摸额头上的缝合线，笑出了声，撑开伞走进雨里，说那就到时候见。',
};
const LIVE_AGAIN = ['你还是那句用不着。他也不意外，坐下来和你聊了一晚上这些年的新鲜事，天亮之前拍拍衣服走了。', '他话还没说完你就摇了头。他笑着撑开伞，说那你可得撑到那一天，别倒在半路上。'];
const AGES = {
  curse: [
    { id: 'g1', n: '吃遍乱世', w: 38, t: 10, up: 'any', d: '打仗的年头你去战场，闹灾的年头你去荒村，人一直在害怕，你也就一直在长大。' },
    { id: 'g2', n: '被人供成神', w: 20, t: 8, up: 'cap', d: '山脚下的人给你盖了一座小庙，求雨求子都来找你。香火断过几回，你一直没有挪过窝。' },
    { id: 'g3', n: '被追着祓除', w: 22, t: 7, up: 'war', d: '每隔几十年就有人找上门来祓除你，你打赢过也逃过，住过的巢穴多到自己都数不清。' },
    { id: 'g4', n: '睡了过去', w: 20, t: 4, up: 'one', d: '你找了个没有人的山洞睡下，中间醒过几回，嫌外面太吵，翻个身又接着睡。' },
  ],
  corpse: [
    { id: 'g5', n: '到处干重活', w: 30, t: 7, up: 'phys', d: '你在码头扛过货，在戏班里演过木偶，谁家有搬不动的东西都来找你，力气越干越大。' },
    { id: 'g6', n: '守着旧屋子', w: 32, t: 10, up: 'any', d: '做出你的人早就不在了，你还守着那间屋子，半夜闯进来的东西全被你扔了出去。' },
    { id: 'g7', n: '补了又补', w: 20, t: 8, up: 'body', d: '你身上的料子换过十几回，针脚一层压着一层，只有里面的核还是当年那一颗。' },
    { id: 'g8', n: '坐在架子上', w: 18, t: 4, up: 'one', d: '你在一户人家的架子上坐了很多年，每一代小孩都抱过你，没有一个发现你会眨眼睛。' },
  ],
  undying: [
    { id: 'g9', n: '徒弟的徒弟', w: 40, t: 10, up: 'any', d: '你收过的徒弟全老死了，徒弟的徒弟也老死了，他们琢磨出来的招式都留在了你手里。' },
    { id: 'g10', n: '隐居深山', w: 34, t: 8, up: 'ce', d: '你在山里盖了间草屋，屋子塌过七回，你也重新盖了七回，咒力像井水一样越积越深。' },
    { id: 'g11', n: '老得走不动', w: 26, t: 3, up: 'one', d: '你照样会老，老到后来连站起来都费劲，就是怎么也死不了。' },
  ],
  brain: [
    { id: 'g12', n: '换过几十具身体', s: '换了又换', w: 40, t: 10, up: 'any', d: '每过几十年你就换一具身体，用过的名字和脸都记不清了，只有额头上那道缝合线一直跟着你。' },
    { id: 'g13', n: '挑中一具好身体', s: '好身体', w: 28, t: 8, up: 'phys', d: '你等了很久，终于等到一具像样的身体，换上去的第二天，你一只手就掀翻了一辆牛车。' },
    { id: 'g14', n: '钻研结界', w: 32, t: 8, up: 'ctl', d: '你把这些年全花在了琢磨结界上，写满的纸堆满了三间屋子，后来再也没有哪个结界拦得住你。' },
  ],
};
const GROW_AT = { any: () => STATS.map(x => x.id), one: () => STATS.map(x => x.id), phys: () => ['body', 'fight'], war: () => ['fight', 'eff', 'body'], ce: () => CE, cap: () => ['cap'], body: () => ['body'], ctl: () => ['ctl'] };
const YEAR = { nara2: 752, heian3: 1000, edo2: 1612, edo3: 1625, meiji2: 1890, shinjuku: 2018.99 };
const yearOf = c => { for (let i = c.st.i; i >= 0; i--) if (YEAR[c.st.path[i]]) return YEAR[c.st.path[i]]; return 2086; };
const laterEras = c => ERAS.filter(e => e.y > yearOf(c) + 1);
const canLive = c => !!formOf(c) && !here(c).ship && !c.st.flags.includes('让两面宿傩活到了最后') && laterEras(c).length > 0;
const longFor = y => y >= 1000 ? '一千多年' : y >= 100 ? `${CN[Math.floor(y / 100)]}百多年`.replace('二百', '两百') : y >= 20 ? `${CN[Math.floor(y / 10)]}十多年` : y >= 10 ? '十多年' : '几年';
function ageUp(c, how, years) {
  const st = c.st, g = c.stats.gift, n = how === 'one' ? 1 : Math.max(1, (years >= 700 ? 4 : years >= 300 ? 3 : years >= 100 ? 2 : 1) + (g >= 8 ? 1 : g <= 2 ? -1 : 0)), up = {}, v = { ...c.stats };
  for (let k = 0; k < n; k++) {
    let l = GROW_AT[how]().filter(id => canUp(c, id) && v[id] < MAX); if (!l.length) l = GROW_AT.any().filter(id => canUp(c, id) && v[id] < MAX); if (!l.length) break;
    st.seed = (st.seed * 1103515245 + 12345) >>> 0;
    const w = l.map(id => (13.3 - v[id]) ** 1.3); let x = (st.seed >>> 8) / 16777216 * sum(w); const id = l.find((_, i) => (x -= w[i]) < 0) || l[0]; up[id] = (up[id] || 0) + 1; v[id]++;
  }
  apply(c, up);
}
function pactList(c) {
  const weak = c.power < 4.8, seal = sealOf(c), self = !FORM_OF[c.kind.id] && (owns(c, 'object') || owns(c, 'science'));
  const live = formOf(c), cut = live ? .34 : 1;
  return [
    live && { id: 'live', n: '一直活着', w: 56, t: 10, via: 'live', d: LIVE_AGAIN[c.st.path.slice(0, c.st.i).filter(id => id === 'pact').length - 1] || (c.st.path.indexOf('pact') < c.st.i ? LIVE_AGAIN[1] : LIVE_SAY[live]) },
    { id: 'sign', n: '签下契约', w: (weak ? 14 : 62) * cut, t: 8, d: seal.d },
    { id: 'deal', n: '讨价还价', w: weak ? 4 : 18, t: 10, d: '你提了三个条件，他笑着全答应了，还多送了你一样，说谈价钱的人往往活得比较久。', up: { cap: 1, ctl: 1 } },
    self && { id: 'self', n: '自己动手', w: 40, t: 12, d: '你没有让他碰你。你照着自己琢磨出来的法子，把自己一节一节封进了一块骨头里，他在旁边看完，难得鼓了掌。', up: { ctl: 1 } },
    weak && { id: 'pass', n: '他没看上你', w: 46 * cut, t: 3, d: '他看了你两眼，摇摇头走了。' },
    { id: 'no', n: '拒绝', w: 20, t: 5, d: seal.nd },
  ].filter(Boolean);
}

function pact(c, o) {
  const st = c.st; note(c, o.d); apply(c, o.up);
  if (o.id === 'no' || o.id === 'pass') { st.ph = o.id === 'pass' && formOf(c) ? 'live' : 'after'; return; }
  st.reborn = 1; c.branch = c.kind.id === 'curse' ? { id: 'ancient', n: '解封的古代咒灵', s: '古代', t: 10 } : { id: 'ancient', n: c.kind.id === 'corpse' ? '解封的古代咒骸' : '受肉的古代术师', t: 10 };
  st.path = [...st.path, ...REBORN]; if (st.side === 'A') st.side = 'C'; st.hurt = 0; st.ph = 'turn';
}
function monthList(c) {
  const st = c.st, team = Object.keys(st.rel).filter(id => good(c, id));
  return [
    { id: 'w1', n: '苦练拳脚', w: 30, t: 8, go: '把一个月全花在拳脚上', h: '体质和体术各涨一级', up: { body: 1, fight: 1 }, d: '你把这一个月全花在了拳脚上，沙袋换了二十几个，最后一个是被你一拳打穿的。' },
    { id: 'w2', n: '打磨咒力', w: 30, t: 8, go: '把一个月全花在咒力上', h: '咒强和咒操各涨一级', up: { out: 1, ctl: 1 }, d: '你每天只做一件事，把咒力全放出去再全收回来。练到最后几天，整条街的路灯会跟着你一起明暗。' },
    highList(c).length && { id: 'w3', n: '钻研新招', w: 22, t: 10, go: '关起门来琢磨新招', h: '直接进高级技巧转盘', d: '你把自己关在结界里一招一招地试，结界里的地面换了七遍，第八遍的时候，那一招终于成了。' },
    team.length && { id: 'w4', n: '陪在大家身边', s: '陪着大家', w: 18, t: 8, go: '陪在大家身边', h: `和${WHO[team[0]].n}${team.length > 1 ? `等${team.length}人` : ''}的交情都深一层，决战时他们出手更重`, d: '你推掉了所有的事，陪他们吃饭、吵架、拍照。临走之前，每个人都往你口袋里塞了一点东西。' },
  ].filter(Boolean);
}
function deepen(r) { r.lv = Math.min(3, r.lv + 1); if (r.lv >= 2 && ['pal', 'debt', 'respect', 'use'].includes(r.k)) r.k = 'partner'; else if (r.lv >= 3 && r.k === 'partner') r.k = 'friend'; }

/* ---------- 下一步 ---------- */
function storyNext(c) {
  const st = c.st; if (st.end) return null;
  if (c.tier === undefined || c.art === undefined) {
    const b = nextStep(c), first = c.tier === undefined;
    return { ...b, title: first ? '觉醒了什么术式' : b.title, btn: first ? '觉醒什么' : '哪个术式', ms: .9, put: o => { b.put(o); if (!first) note(c, `醒过来的术式是${o.n}。${o.d}`, 'up'); } };
  }
  const n = here(c), f = st.fight;
  switch (st.ph) {
    case 'turn': return { key: 'turn', card: 1, title: '', ask: '', btn: st.i < 0 ? '开始剧情' : '下个节点', list: [{ id: 'go', n: '', w: 1, t: 5 }], put: () => enter(c) };
    case 'haggle': return { key: 'ev', title: '讨价还价', btn: '谈得怎么样', ms: .85, ask: '你提了三个条件，他正在考虑。', list: [
      { ...pactList(c).find(o => o.id === 'deal'), n: '谈成了', w: 52, t: 10 }, { ...pactList(c).find(o => o.id === 'sign'), n: '各退一步', w: 28, t: 6 }, { id: 'pass', n: '谈崩了', w: 20, t: 2, d: '他听完你的第三个条件，把契约折起来塞回袖子里，说还有别人排着队，转身就走了。' }], put: o => pact(c, o) };
    case 'look': return { key: 'ev', title: '他看不看得上你', btn: '他怎么说', ms: .85, ask: '他只收他觉得有意思的人。', list: [{ ...pactList(c).find(o => o.id === 'sign'), n: '他收下了你', w: 45, t: 10 }, { id: 'pass', n: '他没看上你', w: 55, t: 3, d: '他看了你两眼，摇摇头走了。' }], put: o => pact(c, o) };
    case 'pact': { const L = pactList(c), weak = L.some(o => o.id === 'pass'); return { key: 'ev', title: '羂索的契约', btn: '怎么选', ask: formOf(c) ? '签了就封到死灭回游，不签也能自己一直活下去。' : '签下去，下次睁眼就是死灭回游。', askPick: formOf(c) ? '签了就封到死灭回游，不签也能自己一直活下去。你怎么选？' : '签下去，下次睁眼就是死灭回游。你怎么选？', list: L, pick: [
      formOf(c) && { ...L.find(o => o.id === 'live'), go: '不签，自己一直活下去', h: '活到后面哪个年代由你挑，中间这些年也会长本事' },
      { ...L.find(o => o.id === 'sign'), go: '签下契约', h: weak ? '他要先看看你值不值得' : sealOf(c).h, via: weak ? 'look' : '' },
      !weak && { id: 'deal', n: '讨价还价', t: 10, go: '和他讨价还价', h: '谈成了多拿两级属性，谈崩了他转身就走', via: 'haggle' },
      L.some(o => o.id === 'self') && { ...L.find(o => o.id === 'self'), go: '自己动手，不让他碰', h: '用自己的本事变成咒物，咒操会涨' },
      { ...L.find(o => o.id === 'no'), go: formOf(c) ? '哪里也不去' : '拒绝', h: formOf(c) ? '留在这个年代，故事到这里结束' : sealOf(c).no }].filter(Boolean), put: o => { if (o.via) { if (o.via === 'live') note(c, o.d); st.ph = o.via; } else pact(c, o); } }; }
    case 'live': {
      const E = laterEras(c), old = here(c).old || here(c).pact, stop = { id: 'stop', n: '到此为止', w: 50, t: 5, go: '就停在这里', h: '看看故事的后来' };
      return { key: 'live', head: '一直活着', title: '活到哪一年', btn: '一直活着', ms: .9, dense: old ? 1 : 0, ask: '日子一年一年过去，你停在哪一年由转盘决定。', askPick: old ? '你不会老死，想从后面哪个年代接着走？' : '你不会老死，宿傩的事过去之后，日子还长着。',
        list: old ? E : [...E.map(e => ({ ...e, w: 50 })), stop], pick: old ? E : [...E.map(e => ({ ...e, go: '接着活到2086年', h: '天上来了一艘外星人的船' })), stop], put: o => {
          if (o.id === 'stop') { st.ph = 'after'; return; }
          st.to = o.id; st.gapY = Math.round(o.y - yearOf(c)); st.ph = 'ages';
        } };
    }
    case 'ages': return { key: 'ages', title: `这${longFor(st.gapY)}怎么过的`, btn: '这些年', ms: .7, ask: '日子越长、天赋越高，长的本事越多。', list: AGES[formOf(c)], put: o => {
      note(c, o.d); ageUp(c, o.up, st.gapY); st.age = (st.age || 0) + st.gapY; st.land = 1; st.hurt = 0; st.fight = null; st.ev = null;
      if (c.kind.id !== 'curse' && c.kind.id !== 'corpse') c.branch = { id: 'ancient', n: `活了${longFor(st.age)}的术师`, t: 10 };
      const seen = new Set(st.path.slice(0, st.i + 1)); st.path = [...st.path.slice(0, st.i + 1), ...pathOf(st.to).filter(id => id === 'pact' || !seen.has(id))]; st.ph = 'turn';
    } };

    case 'daily': {
      if (st.hurt) return { key: 'daily', title: '养伤', btn: '养伤', ms: .6, ask: '上一战伤得太重，这段时间只能躺着。', list: (HURT_X[c.kind.id] || HURT).map(o => ({ ...o })), put: o => { note(c, o.d); st.hurt = 0; apply(c, o.up); spent(c); } };
      const nx = NODES[st.path[st.i + 1]], when = st.next !== 'turn' ? '大事发生之前还有一点时间，你打算做什么？' : nx.pact ? '往后的日子还长，你打算做什么？' : `下一个时间节点是${nx.date}的${nx.n}，在那之前你打算做什么？`;
      return { key: 'daily', head: '平时日常', title: '平时日常', btn: '平时日常', ms: .6, ask: '随便过过日子，碰上什么算什么。', pick: planList(c), askPick: when + (st.days > 1 ? `还能安排${'零一两三四五'[st.days]}次。` : ''), list: lifeList(c), put: o => {
        if (o.via) return goPlan(c, o);
        st.seen[o.id] = 1; note(c, o.d); meet(c, o.rel);
        if (gainOf(o)) { st.gain = o.up; st.hard = DRILL_ID.has(o.id) ? 1 : 0; st.ph = 'yield'; } else { apply(c, o.up); spent(c); }
      } };
    }
    case 'drill': return { key: 'drill', title: st.drill === 'phys' ? '怎么练身体' : '怎么练咒力', btn: '开始练', ms: .5, ask: '练哪一样由转盘决定。', list: drillList(c, st.drill), put: o => { st.seen[o.id] = 1; note(c, o.d); meet(c, o.rel); st.gain = o.up; st.hard = 1; st.ph = 'yield'; } };
    case 'yield': { const k = Object.keys(st.gain)[0]; return { key: 'yield', title: '练得怎么样', btn: '看成效', ms: .5, ask: '天赋越高越容易涨，练得越高越难再涨。', list: yields(c, k), put: o => {
      if (!o.id) note(c, say1(c, st.hard ? YIELD_NO : YIELD_FLAT));
      else if (!apply(c, { ...st.gain, [k]: st.gain[k] + o.id - 1 }).length) note(c, '这一项早就到了超特，再练也没有更高的地方可去。');
      spent(c);
    } }; }
    case 'study': return { key: 'study', title: bodyOnly(c) ? '寻访咒具' : '钻研新招', btn: '看结果', ms: .7, ask: bodyOnly(c) ? '好兵器都藏在没人敢去的地方。' : '天赋越高，越容易摸到新招。', list: studyList(c), put: o => {
      note(c, o.d); if (o.up) apply(c, o.up);
      if (o.id === 'q2' || o.id === 'q5') { st.back = 'spent'; st.ph = o.id === 'q2' ? 'tool' : 'skill'; } else spent(c);
    } };
    case 'month': { const L = monthList(c); return { key: 'month', title: '最后一个月', btn: '最后一个月', ms: .85, ask: '决战前的最后一个月，由转盘决定怎么过。', askPick: '离决战只剩最后一个月，你想怎么过？', list: L, pick: L, put: o => {
      note(c, o.d); st.month = 1; st.ph = 'who'; apply(c, o.up);
      if (o.id === 'w3') { st.back = 'who'; st.ph = 'skill'; }
      if (o.id === 'w4') { for (const id in st.rel) if (good(c, id)) deepen(st.rel[id]); note(c, '和大家的交情都深了一层。', 'rel'); }
    } }; }
    case 'who': {
      const L = castOf(c).map(id => ({ id, n: WHO[id].n, w: good(c, id) ? 7 : 10, t: clamp(Math.round(4 + WHO[id].p * 2.4), 4, 10), d: '' }));
      L.push({ id: '-', n: '谁也没遇到', w: 5, t: 2, d: '' });
      return { key: 'who', title: '这段时间遇到谁', btn: '人物关系', ms: .55, ask: '遇到的人会变成援手，也可能变成对头。', list: L, put: o => {
        if (o.id === '-') { note(c, '这段时间你一直独来独往。'); st.ph = 'ev'; return; }
        st.who = o.id; const w = WHO[o.id];
        note(c, st.rel[o.id] ? say1(c, AGAIN).replace('{n}', w.n) : w.m); st.ph = 'bond';
      } };
    }
    case 'bond': {
      const id = st.who, w = WHO[id], r = st.rel[id], cross = st.side !== 'B' ? DARK.has(id) : !(NODES[st.path[st.i]].cast.B || []).includes(id);
      const L = !r ? Object.keys(BOND).map(k => ({ id: k, n: BOND[k].n, t: BOND[k].t, w: BOND[k][cross ? 'x' : 'w'] * (id === 'naoya' && k === 'dislike' ? 3 : 1) }))
        : BOND[r.k].g || r.k === 'use' ? BOND_NEXT.map(o => ({ ...o })) : [{ id: 'peace', n: '和解', w: 40, t: 7 }, { id: 'same', n: '还是老样子', w: 34, t: 4 }, { id: 'worse', n: '仇更深了', w: 26, t: 2 }];
      const tell = l => say1(c, l).replace(/\{n\}/g, w.n);
      return { key: 'bond', title: `和${w.n}的关系`, btn: '看关系', ms: .6, ask: r ? `你们现在是${BOND[r.k].as}。` : '', list: L, put: o => {
        st.ph = 'ev';
        if (!r) { const b = BOND[o.id]; st.rel[id] = { k: o.id, lv: 1 }; note(c, tell(o.id === 'mentor' && w.p * 4 + 3.4 <= c.power ? b.low : b.d)); note(c, `和${w.n}成了${b.as}。`, 'rel'); return; }
        if (o.id === 'up') { deepen(r); note(c, `你和${w.n}的交情又深了一层，现在是${BOND[r.k].as}。`, 'rel'); return; }
        note(c, tell(BOND_SAY[o.id]), o.id === 'same' ? '' : 'rel');
        if (o.id === 'down') { r.k = 'dislike'; r.lv = 1; }
        if (o.id === 'peace') { r.k = 'rival'; r.lv = 1; }
        if (o.id === 'worse') r.k = 'nemesis';
        if (o.id === 'teach') { const k = STATS.map(s => s.id).filter(k => canUp(c, k)); if (k.length) apply(c, { [k[(st.seed >>> 5) % k.length]]: 1 }); }
      } };
    }
    case 'ev': { const pick = pickList(c); return { key: 'ev', title: '参与事件', btn: '参与事件', ms: .85, ask: '卷进哪件事，由转盘决定。', pick, askPick: pick && ASK(c), list: eventList(c), more: k => [...n.ev, HOST_RISE].find(e => e.id === k), put: o => doEvent(c, o) }; }
    case 'foe': return { key: 'foe', title: '对手是谁', btn: '对手是谁', ms: .75, ask: '实力越接近的对手，格子越大。', list: foeList(c, st.ev), put: o => startFight(c, o.id) };
    case 'n': case 'fn': {
      const foe = foeOf(c, f.id), me = st.ph === 'n';
      return { key: st.ph, title: me ? (f.big ? `第${CN[f.r]}轮你出几招` : '你出几招') : `${foe.nm}出几招`, btn: f.r > 1 ? '下一轮' : '出招', ms: .3, ask: '体术和咒操压过对手，就能多出几招。', list: countList(c, foe.v, me), put: o => {
        if (me) { f.n = o.id; st.ph = 'fn'; } else { f.m = o.id; st.ph = nextBlow(f); }
      } };
    }
    case 'mv': return { key: 'mv', title: `你的第${CN[f.mv.length + 1]}招`, btn: '出招', ms: .32, ask: '招式越重、实力越强，数值越大。', list: moveList(c), put: o => {
      const t = strike(c, o); st.say.push({ t: `${t}，数值${o.val}。`, k: '' }); st.ph = tally(c);
    } };
    case 'fm': return { key: 'fm', title: `${foeOf(c, f.id).nm}的第${CN[f.fv.length + 1]}招`, btn: '接招', ms: .32, ask: '对手的数值也按他自己的实力来算。', list: foeMoves(c), put: o => {
      const t = hitBack(c, o), v = f.fv[f.fv.length - 1].val; st.say.push({ t: `${t}，数值${v === o.val ? v : `从${o.val}掉到${v}`}。`, k: 'foe' }); st.ph = tally(c);
    } };
    case 'rd': {
      const p = rate(c), a = total(f.mv), b = total(f.fv);
      return { key: 'rd', title: f.big ? `第${CN[f.r]}轮的胜负` : '胜负', btn: '看胜负', ask: `你一共${a}，${foeOf(c, f.id).nm}一共${b}，两边之比就是胜率，${pctS(p)}。`, p, list: [{ id: 'win', n: '胜', w: p, t: 8 }, { id: 'lose', n: '负', w: 1 - p, t: 2 }], put: o => afterRound(c, o.id) };
    }
    case 'fate': return { key: 'fate', title: '落败之后', btn: '落败之后', ms: .85, ask: ['', '对手没有赶尽杀绝的意思。', '对手没打算留活口。', '在这种对手面前，活下来就是本事。'][f.kill], list: fateList(c), put: o => fate(c, o) };
    case 'grow': return { key: 'grow', title: '战后有没有提升', btn: '战后提升', ms: .8, ask: '对手越强、天赋越高，越容易提升。', list: growList(c), put: o => {
      st.got = []; st.leap = o.id === 'leap' ? 1 : 0; st.more = o.id === 'two' ? 2 : 1;
      if (o.id === 'none') { note(c, say1(c, st.won ? TALK.noWin : TALK.noLose)); return turn(c); }
      if (o.id === 'skill') st.say.push({ t: '刚才那一战里，你隐约摸到了一样从来没用过的东西。', k: '' });
      if (o.id === 'tool') st.say.push({ t: '打扫战场的时候，你在废墟里看见了一件没有主人的兵器。', k: '' });
      st.ph = o.id === 'skill' ? 'skill' : o.id === 'tool' ? 'tool' : 'what';
    } };
    case 'what': return { key: 'what', title: st.more === 2 ? '提升的第一项' : '提升了什么', btn: '提升什么', ms: .7, ask: '低的那几项更容易涨。', list: whatList(c), put: o => { apply(c, { [o.id]: st.leap ? 2 : 1 }); st.got.push(o.id); if (--st.more > 0 && whatList(c).length) return; turn(c); } };
    case 'skill': return { key: 'skill', title: '掌握高级技巧', btn: '高级技巧', ask: '能进这个转盘，说明你已经摸到了门槛。', list: highList(c), put: o => { c.skills.push({ ...o, free: 1 }); note(c, `掌握了${o.n}。${o.d}`, 'up'); finishBack(c); } };
    case 'tool': return { key: 'tool', title: '得到特级咒具', btn: '哪件咒具', ask: '战场上留下了一件没有主人的兵器。', list: toolList(c), put: o => { learn(c, o.id); note(c, `得到了特级咒具${o.n}。${o.d}`, 'up'); finishBack(c); } };
    case 'after': {
      const curse = c.kind.id === 'curse', key = n.ship ? (curse ? 'Zcurse' : 'Z') : n.old ? (curse ? 'curse' : 'old') : curse ? 'curse' : st.side;
      return { key: 'after', title: '故事的后来', btn: '后来呢', ask: '该打的仗都打完了。', list: AFTER[key].filter(o => !o.need || o.need.some(f => st.flags.includes(f))).map(o => ({ ...o })), put: o => finale(c, o.n, o.d, o.t) };
    }
  }
}

/* ---------- 重放和存档 ---------- */
const byId = (l, o) => o && (l.find(x => x.id === o.id) || o);
const allArts = [...ARTS.common, ...ARTS.strong, ...ARTS.clan, ...ARTS.special, ...Object.values(ARTS.origin)];
function snap(c) {
  const { combos, st, log, ...x } = c;
  return JSON.parse(JSON.stringify({ ...x, log: log.map(l => ({ ...l, o: { id: l.o.id, n: l.o.n, t: l.o.t, d: l.o.d, by: l.o.by } })), st: st && { ...st, tags: [...st.tags] } }));
}
function revive(j) {
  const c = JSON.parse(JSON.stringify(j));
  c.kind = byId(KINDS, c.kind) || null; c.branch = c.kind && byId(BRANCH[c.kind.id].list, c.branch) || null; c.clan = byId(CLANS, c.clan); c.art = byId(allArts, c.art); c.lost = byId(allArts, c.lost);
  c.trait = byId(Object.values(TRAITS).flat(), c.trait); c.heaven = byId(HEAVEN, c.heaven); c.era = byId(ERAS, c.era);
  if (c.heaven) c.skills = c.skills.filter(s => !['rct', 'rctout', 'rev', 'repair'].includes(s.id));
  c.skills = c.skills.map(s => { const b = SKILLS.find(x => x.id === s.id) || TOOLS.find(x => x.id === s.id); return b ? { ...s, p: b.p, t: b.t } : s; });
  if (c.st) c.st.tags = new Set(c.st.tags);
  const x = c.st && FORM_OF[c.kind?.id];
  if (x) {
    const fix = { [NODES.pact.in]: NODES.pact['in' + x], [NODES.culling.in.R]: NODES.culling.in['R' + x], '他把你揉成一颗黑色的球收进袖子里，说会在合适的时候放你出来。': SEAL.curse.d, [SEAL.flesh.d]: sealOf(c).d };
    for (const p of [...c.st.say, ...c.st.ch.flatMap(h => h.p)]) if (fix[p.t]) p.t = fix[p.t];
  }
  if (STATS.every(s => c.stats[s.id] !== undefined)) finish(c);
  return c;
}
function renew(j) {
  const st = j.st; if (!st || st.end) return j;
  st.ups = {};
  if (st.fight) {
    const f = st.fight, x = revive(j); st.fight = { ...newFight(x, f.id, st.ev || {}), big: f.big, kill: f.kill, my: f.my, op: f.op, r: f.r, fav: f.fav || {}, flash: f.flash };
    if (['n', 'fn', 'mv', 'fm', 'rd'].includes(st.ph)) { st.ph = 'n'; st.say = [{ t: `你和${foeOf(x, f.id).nm}重新拉开了架势。`, k: '' }]; }
  }
  if (st.i >= 0) {
    const id = st.path[st.i], nx = st.path[st.i + 1];
    if (['daily', 'month', 'who', 'ev'].includes(st.ph)) { st.next = st.ph === 'daily' ? (id === 'train' ? 'month' : 'who') : st.ph; st.days = 3; st.ph = 'daily'; }
    else if (st.ph === 'turn' && nx) { st.next = 'turn'; st.days = SPAN[nx] ?? 2; st.ph = 'daily'; }
  }
  return j;
}
const seek = (step, id) => { const s = String(id), own = s[0] === '!', k = own ? s.slice(1) : s; return (own && step.pick?.find(x => String(x.id) === k)) || step.list.find(x => String(x.id) === k) || step.more?.(k) || (['mv', 'fm'].includes(step.key) ? step.list[0] : undefined); };
const lone = step => step && !step.card && !step.pick && step.list.length === 1;
function replay(base, picks, on) {
  const c = base ? revive(base) : newChar(); let step = null, used = 0;
  if (!c.st) {
    step = nextStep(c);
    const take = (o, own) => {
      const l = { key: step.key, title: step.title, o, p: step.list.length > 1 ? o.w / sum(step.list.map(x => x.w)) : 1, own };
      c.shift = null; c.log.push(l); step.put(o); l.shift = c.shift?.t; step = nextStep(c);
    };
    const auto = () => { while (lone(step)) take(step.list[0]); };
    for (auto(); step && used < picks.length; used++, auto()) { const o = seek(step, picks[used]); if (!o) break; take(o, String(picks[used])[0] === '!'); }
    if (step) return { c, step, used };
    finish(c); if (!on) return { c, step, used };
    c.first = { ...c.stats }; c.firstGrade = c.grade; c.shift = null; startStory(c);
  }
  const take = o => { step.put(o); finish(c); step = storyNext(c); };
  for (step = storyNext(c); step && used < picks.length; used++) {
    const o = seek(step, picks[used]); if (!o) break;
    c.st.say = []; c.st.ups = {}; c.st.fresh = 0; c.st.seed = (c.st.seed * 31 + hash(picks[used])) >>> 0; take(o);
    while (lone(step)) take(step.list[0]);
  }
  return { c, step, used };
}

return { replay, snap };
})();
// 属性的档位没有变，只是战斗换成了血量和咒力，打到一半的那一轮重新开始
function moveV4(o, past) {
  const one = j => j ? renew(JSON.parse(JSON.stringify(j)), 0) : null, list = [];
  for (const r of past || []) try { list.push({ ...r, b: one(r.b), ...(r.p ? { p: one(r.p), rule: 5 } : 0) }); } catch (e) { console.warn(e); }
  const any = o.base || o.picks?.length, r = any && OLD4.replay(o.base, o.picks || [], o.on), now = r ? OLD4.snap(r.c) : null;
  return { past: list, S: { v: 5, base: one(now), hero: o.hero || (now && !o.on && !r.step ? now : null), id: o.id, picks: [], on: !!o.on, auto: false, spd: o.spd || 0 } };
}
