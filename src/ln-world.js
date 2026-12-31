// 2006 年 6 月 1 日的世界。每个名字是一件事实，后面写着能有哪几种值。要加名字先加在这里
const W0 = {
  // 人还在不在，在哪儿。写成 'dead' 就是死了
  riko: 'live',      // 天内理子：live 还没换身子，free 活着没走进去，in 走进去跟天元合了，dead
  toji: 'live',      // 伏黑甚尔：live，home 没有离开禅院家，在家里教刀，dead
  gojo: 'live',      // 五条悟：live 在高专，gone 离开高专被通缉，sealed 关在狱门疆里，dead
  geto: 'school',    // 夏油杰：school 高专学生，stay 没有走、留在高专，out 走了当诅咒师，hide 让人放走了藏着，dead
  haibara: 'live',   // 灰原雄：live，dead
  twins: 'cage',     // 枷场姐妹：cage 关在村里，geto 跟着夏油杰，safe 让别人带走了，dead
  shoko: 'live', yaga: 'live', nanami: 'live', utahime: 'live', meimei: 'live',
  yuki: 'live',      // 九十九由基
  yuta: 'home',      // 乙骨忧太：home 还在普通学校，school 高专，abroad 出国，dead
  maki: 'live', mai: 'live', toge: 'live', // 狗卷棘还能是 hurt 少了一只手
  panda: 'live',
  naobito: 'live', naoya: 'live', ogi: 'live', // naoya 还能是 curse 变成了咒灵
  megumi: 'live',    // 伏黑惠：live，dead，sukuna 身子让宿傩占了
  tsumiki: 'sleep',  // 伏黑津美纪：sleep 叫不醒，awake 醒了，dead
  yuji: 'plain',     // 虎杖悠仁：plain 普通学生，vessel 吞了手指，student 进了高专，dead
  nobara: 'live',    // 钉崎野蔷薇：live，down 涩谷以后一直没有醒，dead
  mecha: 'live', junpei: 'live',
  higuruma: 'live', hakari: 'live', takaba: 'live', kurusu: 'live', kashimo: 'none', // none 还没有醒过来
  jogo: 'live', hanami: 'live', dagon: 'live', // 漏瑚、花御、陀艮：live，dead
  mahito: 'none',    // 真人：none 还没有生出来，live，dead，ken 让羂索收走了
  choso: 'jar',      // 胀相：jar 还在瓶子里，live，dead

  // 东西和身子在谁手里
  tengen: 'due',     // 天元：due 该换身子了，new 换成了，odd 没有换成变了样，ken 让羂索拿走了，sukuna 归宿傩了
  body_geto: '',     // 夏油杰的尸首：'' 没有，left 没人处理，ash 烧了，shoko 交给硝子，grave 埋了，ken 羂索穿着
  body_ken: 'kaori', // 羂索身上穿的是谁：kaori 虎杖香织，geto 夏油杰，riko 天内理子，yuki 九十九由基，别的写人名
  seal: 'ken',       // 狱门疆在谁手里：ken，school，lost
  spear: 'toji',     // 天逆鉾：toji，gojo，gone 毁了或者沉在海里，me 在玩家手里
  rika: 'yuta',      // 里香：yuta 跟着乙骨，gone 走了，geto 让夏油杰抢走了
  womb: 'school',    // 九相图：school 高专忌库，ken 羂索
  loose: 14,         // 散在外头的宿傩手指，六根在高专
  inside: 0,         // 宿傩已经吃回去几根
  gang: '',          // 漏瑚他们跟谁搭伙：'' 自己过，ken 羂索

  // 人心里
  load: 1,           // 夏油杰心里压着多少，到 GETO_SNAP 就撑不住了
  pact: 0,           // 虎杖跟宿傩立没立那个束缚
  known: 0,          // 普通人知道咒灵的事知道多少：0 都市传说，1 有人信，2 半个日本亲眼看见，3 全知道了
  gov: 'whole',      // 总监部：whole，gone 高层死光了
  zenin: 'whole',    // 禅院家：whole，gone
  gojo_house: 'whole',

  // 大事
  rikad: 0,          // 里香作没作过祟
  shibuya: '',       // 涩谷：'' 没有打，done 打过了
  cull: '',          // 死灭回游：'' 没有开，on 开了，off 停了
  date24: 0,         // 五条悟跟宿傩约没约 12 月 24 日
  merge: 0,          // 羂索的事成没成
  war: 0,            // 夏油杰宣没宣战
  tested: 0,         // 漏瑚试没试过五条悟
  told: 0,           // 天元跟高专的人讲没讲羂索要干什么

  // 古代那辈子。古代改的就是这同一个世界，现代的人到了 2006 年才动
  era: '',           // 眼下在哪个古代，过完了是空的
  old: '',           // 上辈子在哪个古代过的
  via: '',           // 怎么到现代来的：pact 签了约在死灭回游里醒，heir 玩的是后人，live 不会死，一直活着
  naga: '',          // 长屋王的怨灵：'' 没有事，me 缠上了玩家家里，gone 散了，loose 跑没影了
  suku: 'finger',    // 宿傩：finger 切成了二十根手指，ice 冻在飞驒山里，gone 什么都没有留下来
  hono: '',          // 本能寺以后的信长：'' 只剩一座烧过的山，sword 只剩一把刀，ship 跟着弥助坐船走了，wild 第六天魔王没人看着
  duel: 'both',      // 御前比武：both 两个家主都死了，gojo 五条家主活着，zenin 禅院家主活着，peace 都活着，两家和好了
  skin: '',          // 玩家在古代的那副身子：'' 埋了，fed 羂索喂过药，ken 羂索收走了，back 抢回来了
  tricks: '',        // 玩家的招式：told 羂索全听去了，一条一条记着破绽
  signed: 0,         // 在羂索那张纸上画过押
  ring: '',          // 羂索画圈那天玩家添的规矩：'' 没有添，name 先报名字，stay 谁都不许走，dawn 天亮就停手
};
// 夏油杰心里压到这么多就撑不住了。原作走到村子那天是 8，要减到 3 才留得住他：救下灰原雄减 2，陪他吃一顿饭减 1
const GETO_SNAP = 4;
// 一开头谁以为什么。羂索早就料到会生出一只专学人心的咒灵，照着它在来盘算
const LIE0 = { ken: { mahito: 'live' } };
// 虎杖悠仁在不在高专，五条悟在不在高专。这一局里他们没有来、死了、走了，写到他们的那几句要换个说法：noY('原来的字', ['有他的那一段', '没有他的时候'])，noG 一样，两个能套着用
const swapIf = ok => (t, ...P) => (W, c) => { const s = typeof t === 'function' ? t(W, c) : t; return ok(W) || typeof s !== 'string' ? s : P.reduce((a, [x, y]) => a.replace(x, y), s); };
const YJ = W => W.yuji === 'student', noY = swapIf(YJ), GJ = W => W.gojo === 'live', noG = swapIf(GJ);
// 宿傩在古代没有留下手指（suku 不是 finger），高专忌库里就没有手指可偷，写到手指的几句拿 noF 换掉
const noF = swapIf(W => W.suku === 'finger');
// 没有虎杖悠仁的时候，谁站在最前头
const LEAD = W => YJ(W) ? '虎杖悠仁' : ['school', 'abroad'].includes(W.yuta) ? '乙骨忧太' : '禅院真希';
// 古代钉死的事：现代的人怎么折腾都改不动它
const nail = (W, o) => { Object.assign(W, o); W.fix = { ...W.fix, ...Object.fromEntries(Object.keys(o).map(k => [k, 1])) }; };
// 这件事是不是眼下这个年代的
const inEra = (W, x) => W.era ? !!x.old && x.old.split(' ').includes(W.era) : !x.old;
