/* ---------- 涩谷的一夜 ---------- */
// 演算剧情里，涩谷不再只挑一件事。一晚上分成七段，每段自己去一个地方，还能托一个人去别处，没人管的地方照样往下走
// 一段结束就把这一段该定下来的事算掉（NIGHT_NET），后面能去哪里、谁还在，都看前面怎么算的
const NIGHT_T = ['晚上七点', '八点半', '晚上九点', '晚上十点', '十一点', '十一点半', '快到零点'], NIGHT_S = ['7点', '8点半', '9点', '10点', '11点', '11点半', '0点'];
const NIGHT_NET = [[], ['hanami'], ['gojo', 'geto18', 'ino'], ['dagon', 'naobito', 'awake'], ['jogo', 'toge', 'girls2', 'haruta'], ['nanami', 'nobara'], ['todo', 'miwa', 'mahito', 'touch', 'hunt']];
const NIGHT_AT = { up: '地面', mj: '神宫前站', b1: '车站浅层', b5: '地下五层', sq: '涩谷站前', tn: '隧道' };
// 从几点到几点、在哪里、办成了会推着哪些事走（正数是往不照原著的方向推）、写在选项上的话
const NIGHT_EV = {
  tj1: [2, 3, 'b1', { naobito: .8, nanami: .5 }, '陀艮的沙滩上还困着三个人'],
  tj2: [1, 2, 'b5', {}, '她已经走到地下五层了'],
  tj3: [1, 4, 'up', { nanami: .4, nobara: .4, awake: .3 }, '帐拦不住没有咒力的人'],
  tj4: [2, 4, 'b5', { nanami: .5, toge: .4 }, '漏瑚手里的十根手指还没有喂出去'],
  tj5: [2, 4, 'up', { awake: .4, toge: .3 }, '惠还躺在便利店门口'],
  s1: [0, 2, 'up', { nanami: .5, nobara: .4, todo: .4, naobito: .5 }, '帐破得早，后面的增援才赶得上'],
  s2: [0, 1, 'mj', { awake: .6, mahito: -.3 }, '虎杖能少受点伤，从这边能直接下到地下五层'],
  s3: [1, 3, 'up', { nanami: .3, nobara: .4, todo: .4, toge: .4 }, '保住联络，各处才知道往哪里去'],
  s4: [3, 3, 'b1', { nanami: .6, naobito: .7 }, '七海和直毗人都陷在里面'],
  s8: [4, 4, 'sq'], s14: [4, 4, 'sq'],
  s9: [0, 2, 'b1', { gojo: .8, toge: .8 }, '底下的人越少，五条悟越放得开手脚'],
  s10: [1, 1, 'b5', { gojo: -.5 }], s11: [1, 2, 'b1', {}, '守住了，狱门疆就一定合得上'],
  s12: [0, 1, 'b1'], s13: [1, 1, 'b5', { gojo: .5 }, '给他腾出一点地方'],
  s15: [1, 3, 'b1', { nanami: .9, nobara: .5 }], s16: [1, 2, 'b5', { toge: .3, nanami: .4 }],
};
const NIGHT_LIFE = { hanami: [1, 'b5'], gojo: [2, 'b5'], naobito: [3, 'b1'], dagon: [3, 'b1'], toge: [4, 'sq'], girls2: [4, 'b1'], jogo: [4, 'sq'], haruta: [4, 'up'], nanami: [5, 'b1'], nobara: [5, 'b1'], todo: [6, 'b1'], miwa: [6, 'tn'], mahito: [6, 'b1'] };
// 救这几个人的时候，也可以正面打那一仗
const NIGHT_DUEL = { nanami: 's5', nobara: 's6', gojo: 's7' };
// 第一版骨架里的涩谷分四段。每段先说一句眼下到了哪一步，你去一个地方，还能托一个人去另一处，没有人管的就照原著走
// T 是四个时候，M 把原来的七段并成四段，NET 是哪些人在哪一段出事，LIFE 是去哪里救他们
const EVE = {
  T: ['八点半', '九点四十', '十点五十', '十一点二十'], M: [0, 0, 0, 1, 2, 2, 3], NET: [['hanami', 'gojo'], ['dagon', 'naobito', 'awake'], ['jogo', 'toge', 'girls2', 'haruta', 'nanami', 'nobara'], ['todo', 'miwa', 'mahito']],
  LIFE: { hanami: [0, 'b5'], gojo: [0, 'b5'], naobito: [1, 'b1'], dagon: [1, 'b1'], toge: [2, 'sq'], girls2: [2, 'b1'], jogo: [2, 'sq'], haruta: [2, 'up'], nanami: [2, 'b1'], nobara: [2, 'b1'], todo: [3, 'b1'], miwa: [3, 'tn'], mahito: [3, 'b1'] },
};
const eveOn = c => !webOn(c), nightT = c => eveOn(c) ? EVE.T : NIGHT_T, nightLife = c => eveOn(c) ? EVE.LIFE : NIGHT_LIFE, nRes = (c, id) => eveOn(c) ? lifeOk(c, id) ? 'ok' : c.st.life?.[id] : netRec(c, id)?.r;
const sukUp = c => flagged(c, 'host') || (eveOn(c) ? !!c.st.night?.suk : netRec(c, 'awake')?.r === 'no'), gojoOut = c => eveOn(c) ? lifeOk(c, 'gojo') || flagged(c, 'gojofree') : netRec(c, 'gojo')?.r === 'ok';
// 你不在场的时候，那边的结果是这样传过来的：前一句照原著，后一句是变了的
const NIGHT_HEAR = {
  hanami: ['花御在站台上被五条悟按进墙里，碾碎了。', '花御被五条悟扯掉了眼睛里的树枝，丢下半边身子，从墙缝里逃走了。'],
  dagon: ['降灵的伏黑甚尔闯进了陀艮的领域，抢过游云，捅穿了它的脑袋。', '陀艮眼看打不过，收起领域，顺着下水道游回了海里。'],
  naobito: ['陀艮刚倒下，漏瑚就到了。禅院直毗人被烧成重伤，抬回禅院家几天以后咽了气。', '陀艮刚倒下，漏瑚就到了。禅院直毗人烧伤了半边身子，在家里躺了一个月，没有死。'],
  toge: ['宿傩在站前展开了伏魔御厨子。狗卷棘还在里面喊人往外跑，丢了左臂。', '宿傩在站前展开了伏魔御厨子。狗卷棘喊到最后一刻才跑出来，两只手都还在。'],
  girls2: ['菜菜子和美美子跪着求宿傩杀掉占了夏油杰身体的人。宿傩说轮不到她们来命令他，当场把两个人切碎了。', '菜菜子和美美子在地铁站里找宿傩，还没走到跟前，就被漏瑚的火逼得退了出去。'],
  jogo: ['漏瑚跟宿傩比谁的火更强，被烧成了灰。宿傩说它在自己见过的咒灵里算强的。', '漏瑚跟宿傩比火输了，身体烧没了，头掉进下水道里逃了出去。'],
  haruta: ['重面春太挨了七海建人三拳，逃到街上，又被宿傩那边乱飞的斩击切成了两截。', '重面春太挨了七海建人三拳，拖着一口气爬进了地铁站。'],
  nanami: ['七海建人在改造人堆里撞上了真人，当着虎杖悠仁的面被炸得粉碎。', '真人的手刚按上七海建人的背，就被虎杖悠仁打断了。七海建人伤得很重，命保住了。'],
  nobara: ['钉崎野蔷薇追着真人的分身进了地铁站，被本体碰到了脸，左眼炸开，倒在了站台上。新田新用术式稳住了她的伤。', '钉崎野蔷薇追着真人的分身进了地铁站，迎面撞上本体，躲开了伸到脸上的那只手。'],
  todo: ['真人抓住了东堂葵的左手，东堂葵自己把手砍了下来，从那以后再也用不了不义游戏。', '真人抓住了东堂葵的左手，还没来得及发动术式就被虎杖悠仁打飞了。东堂葵的手肿了一圈，还能拍。'],
  miwa: ['三轮霞拿以后再也不挥刀作交换，朝羂索砍出了这辈子最快的一刀。羂索用手指夹住了刀刃，没有受伤。', '三轮霞握着刀冲向羂索，半路被人拦了下来，那道束缚没有立成。'],
};
// 原来写成忙到天亮的，这一晚后面还有事
const NIGHT_D = { s9: '你把几千个穿着奇装异服的人从地下一层领到地面，来回跑了十几趟，腿抖得站不起来。你一路数着出来的人，底下还有更多。' };
const NIGHT_IDLE = { K: ['你躲在大屏幕后面，看着底下的人跑来跑去。', '你钻进一家没有人的电影院，在最后一排趴了一个钟头。', '你缩在高架桥底下，听着地底一阵一阵地震。', '你蹲在路灯顶上，谁也没有抬头看你。', '你钻进服装店的橱窗，学着假人的样子站了一个钟头。', '你趴在自动扶梯的夹缝里，扶梯停着，底下全是硬币。', '你把自己卷成一团，塞进了投币寄存柜里。', '你坐在一辆没有人的出租车里，计价器还在一下一下地跳。'], M: ['你坐在台阶上给手机找信号，举着胳膊走了一整圈，还是没有。', '你在书店的地板上坐了一会儿，拿起一本漫画，翻了三页都没有翻进去。', '你走进一家灯还亮着的理发店，坐在椅子上闭了一会儿眼睛。', '你在车站的长椅上躺下来，把外套盖在脸上，数了一千个数。', '你在药店里找到了绷带和一包饼干，把钱压在了收银台上。', '你靠着柱子站着打了个盹，梦里还在数楼梯。', '你靠着自动贩卖机坐下来，喝完了一罐咖啡。', '你在没人的快餐店里坐了一个钟头，吃掉了半份凉透的薯条。', '你躲进楼梯间，把鞋带重新系了一遍，坐着没有动。', '你在便利店的货架后面坐下来，地面隔一会儿就震一下。'] };
const NIGHT_MEND = {
  A: ['你退到帐外，家入硝子把你按在担架上，一根烟的工夫就把伤口合上了。', '家入硝子在帐外支了三张折叠床，你躺在中间那一张上，还没有躺热，就让她赶了起来。', '你让人抬到了帐外，家入硝子一边骂你一边把伤口合上了，骂到最后一句，正好缝完最后一针。'],
  K: ['你钻进没有人的商场，躲在模特中间，等身体自己长回来。', '你把自己塞进消防栓的柜子里，听着外面的脚步声，少掉的那一块慢慢鼓了出来。', '你趴在停车场最底下那一层的水坑里，等着身上的窟窿一个一个地合上。'],
  R: ['你躲在楼梯间里，一点一点把伤口合上。', '你坐在厕所的隔间里，咬着袖子把断掉的骨头一根一根接了回去。', '你靠在自动贩卖机后面，拿咒力来回推了十几遍，伤口总算不往外冒血了。'],
  M: ['你躲在楼梯间里，拿围巾把伤口扎紧，坐着喘匀了气。', '你在药妆店的柜台后面翻出来一卷绷带，自己给自己缠上了，缠得很难看。', '你坐在通风管的出口底下，拿领带把胳膊吊了起来，一直坐到手不再抖。'],
};
// 只有这一晚才有的事
const NIGHT_NEW = [
  { id: 'sn1', at: [0, 5, 'b1', { toge: .3, naobito: .2 }, '守住出口，少死一些人'], n: '改造人的潮水', go: '堵住往外涌的改造人', s: 'A', w: 6, t: 6, d: '改造人从每一个出口往外涌，见了人就扑。你挑了最窄的一条通道，一个人堵在中间。', foe: ['kaizoB', 'kaizo'], kill: 1, win: '通道里再也没有站着的东西。你跨过去的时候一直低着头，它们身上还穿着今晚出门时的衣服。' },
  { id: 'sn2', at: [1, 1, 'b5', { gojo: 1.6 }, '看清狱门疆摆在哪里，后面好下手'], if: c => c.st.night.map && !noBrain(c), n: '埋伏在铁轨边', go: '从没封死的楼梯摸到站台底下', s: 'AC', w: 9, t: 9, d: '你从那段没封死的楼梯下到地下五层，趴在铁轨旁边等着。五条悟还没到，有人先把一个长满眼睛的方盒子放在了站台边上，你记住了位置。', up: { eff: 1 } },
  { id: 'sn3', at: [3, 3, 'b1', { awake: 3.2, nanami: .3, nobara: .3 }, '虎杖倒在这里，手指就会喂到他嘴里'], if: c => !lifeOk(c, 'bros') && !flagged(c, 'host'), n: '虎杖与胀相', go: '去厕所帮虎杖悠仁', s: 'A', lv: [5.5, 99], w: 11, t: 10, d: '虎杖悠仁和胀相从站台一路打进了厕所，水管全断了，地上的水混着血。虎杖悠仁的腰上被穿血打穿了一个洞，膝盖已经软了。', foe: ['choso'], big: 1, kill: 1, ally: ['yuji'], rel: { yuji: 1 }, win: '胀相靠着墙滑了下去，抱着头，嘴里念叨着一段他不该有的记忆。虎杖悠仁捂着腰，自己走了出去。' },
  { id: 'sn4', at: [4, 4, 'b1', { nanami: .5, nobara: .4 }, '它手里还攥着十根手指'], if: c => !sukUp(c), n: '漏瑚的手指', go: '拦住找虎杖的漏瑚', s: 'A', lv: [7, 99], w: 10, t: 12, d: '漏瑚攥着十根手指，一层一层地找虎杖悠仁，走过的地方连瓷砖都化了。你在换乘通道里先碰上了它。', foe: ['jogo'], big: 1, kill: 2, win: '漏瑚的火灭了，手指滚了一地。你一根一根捡起来，数了三遍，确认是十根。' },
  { id: 'sn5', at: [3, 3, 'b1', { awake: -2.6 }, '宿傩今晚就能醒'], if: c => !flagged(c, 'host'), n: '喂下手指', go: '陪漏瑚去找虎杖悠仁', s: 'B', w: 12, t: 10, d: '你陪漏瑚在车站里找到了虎杖悠仁，他倒在厕所门口，已经没有了意识。漏瑚掰开他的嘴，把手指一根一根塞了进去。', up: { out: 1 }, rel: { jogo: 1 } },
  { id: 'sn6', at: [4, 4, 'sq'], if: c => sukUp(c), n: '宿傩脚下', go: '拉着旁边的人往地铁口跑', s: 'C', w: 11, t: 7, d: '头顶的楼被切成了一片一片。你拉着旁边的人往地铁口跑，跑下台阶再回头，刚才站的地方只剩一个圆形的大坑。', up: { body: 1 } },
  { id: 'sn7', at: [2, 3, 'b1', { nanami: .5, nobara: .7 }, '他要找的人专杀落单的辅助监督'], n: '给七海指路', go: '告诉七海人往哪边走了', s: 'C', w: 11, t: 7, d: '一个戴着护目镜的男人蹲下来问你，有没有看见一个扎着侧马尾、手里提着刀的年轻人。你把他领到通道口，他让你别再往前走了。', up: { ctl: 1 }, rel: { nanami: 1 } },
  { id: 'sn8', at: [3, 6, 'up', { nanami: .5, nobara: .5, todo: .4, naobito: .4 }, '救下来的人能不能活，要看这里'], n: '抬伤员', go: '把伤员送到家入硝子那里', s: 'AC', w: 8, t: 6, d: '帐外搭起了临时的医务室。你一趟一趟把倒在路边的人背过去，家入硝子一晚上没有抬过头，只说下一个放这边。', up: { body: 1 }, rel: { shoko: 1 } },
  { id: 'sn9', at: [5, 5, 'b1', { todo: -1.6, nobara: -.6, mahito: .9 }, '真人就能专心对付虎杖'], if: c => nRes(c, 'mahito') !== 'ok', n: '拦住东堂葵', go: '替真人拦住东堂葵', s: 'B', lv: [6.5, 99], w: 11, t: 11, d: '真人和虎杖悠仁打得正凶，东堂葵从通道另一头赶了过来。他看见你，先问你喜欢什么类型。', foe: ['todo'], big: 1, kill: 1, win: '东堂葵坐在地上，还在等你回答他的问题。你头也不回地往里面走了。' },
  { id: 'sn10', at: [6, 6, 'tn', { hunt: -1.4, miwa: -.5 }, '他带着狱门疆走不快'], if: c => !noBrain(c), n: '替羂索断后', go: '留下来替羂索断后', s: 'B', no: ['curse'], lv: [6, 99], w: 11, t: 10, d: '羂索拿到了要拿的东西，转身往隧道里走，赶来的术师已经堵到了出口。他拍拍你的肩膀，说这里就交给你了。', foe: ['kusakabe', 'panda'], big: 1, kill: 2, rel: { kenjaku: 1 }, win: '等隧道里的灰落下去，羂索已经走远了。墙上用粉笔留了一行字，约你下个月再见。' },
  { id: 'sn11', at: [0, 5, 'up'], n: '散场的恐惧', go: '在街上吃个饱', s: 'B', tag: ['curse'], w: 9, t: 6, d: '几万人被关在一起，整条街的恐惧浓得化不开。你坐在大屏幕顶上，张着嘴吃了一个钟头。', up: { cap: 1 } },
  { id: 'sn12', at: [0, 0, 'up', { nanami: -.3, nobara: -.3, todo: -.3 }, '帐撑得越久，增援来得越晚'], n: '钉帐的桩子', go: '上屋顶帮着钉桩子', s: 'B', no: ['curse'], w: 9, t: 6, d: '粟坂二良扛着一根比人还高的桩子，让你在屋顶上替他扶着。桩子砸进水泥里的时候整栋楼都在响，黑色的帐从天上落下来，把涩谷的灯一盏一盏罩了进去。', up: { ctl: 1 } },
  { id: 'sn13', at: [0, 1, 'b5', { gojo: -.5, toge: -.2 }, '底下的人越多，五条悟越腾不开手'], n: '往下指路', go: '把人群往地下五层引', s: 'B', no: ['curse'], w: 9, t: 6, d: '你换上站务员的制服站在扶梯口，跟每一个问路的人说末班车在最底下。人一拨一拨地往下走，还有人回过头来跟你道谢。', up: { eff: 1 } },
  { id: 'sn14', at: [1, 2, 'b5', { gojo: -.3 }, '人堆越乱，五条悟越放不开手脚'], n: '人堆底下', go: '钻到站台的人堆里', s: 'B', tag: ['curse'], w: 9, t: 6, d: '站台上的人和改造人挤成了一团，你钻在他们脚底下，谁踩到你，你就咬谁一口。人群往外涌出去几步，又被后面的人挤了回来。', up: { body: 1 } },
  { id: 'sn15', at: [2, 3, 'up', { nanami: -.4, nobara: -.3, todo: -.3 }, '联络断了，各处只能自己打自己的'], n: '拔掉天线', go: '把楼顶的天线全拔了', s: 'B', no: ['curse'], w: 9, t: 7, d: '帐里头只剩几座基站还能用，全在楼顶上，你一座一座爬上去把线拔了。再往下看，辅助监督举着手机满街跑，谁都不知道该往哪里去。', up: { body: 1 } },
  { id: 'sn16', at: [3, 3, 'b5', {}, '羂索会记得是谁替他守的'], if: c => nRes(c, 'gojo') === 'no' && !noBrain(c), n: '搬不动的方块', go: '守着狱门疆', s: 'B', w: 11, t: 9, d: '狱门疆把站台砸出了一个坑，羂索搬了两下没有搬动，说它还在消化里面那个人。你坐在坑边守着，方块上的眼睛一直睁着看你，看得你后脖子发凉。', up: { eff: 1 }, rel: { kenjaku: 1 } },
  { id: 'sn17', at: [4, 4, 'sq'], if: c => sukUp(c) && !flagged(c, 'host'), n: '低下头去', go: '在宿傩面前跪下', s: 'B', w: 11, t: 8, d: '宿傩坐在楼顶上，说底下的头都抬得太高了。你把额头贴住路面，头顶的广告牌和路灯齐刷刷短了一截，掉下来砸在你手边。', up: { eff: 1 } },
  { id: 'sn18', at: [5, 6, 'up', { nanami: -.4, nobara: -.5, naobito: -.3 }, '伤员送不出去，就活不下来'], n: '堵路', go: '把路口堵死', s: 'B', no: ['curse'], w: 9, t: 6, d: '帐外的救护车排成了一长条，等着往里开。你把三辆公交车横在路口，钥匙全扔进了下水道，司机们下来推了半个钟头，一辆都没有推动。', up: { body: 1 } },
  { id: 'sn19', at: [6, 6, 'tn'], if: c => !noBrain(c) && !gojoOut(c) && (webOn(c) || inGeto(c)), n: '放出来的咒灵', go: '站在羂索旁边看着', s: 'B', w: 11, t: 10, d: '羂索张开手，把他攒了很多年的咒灵全放了出去，黑压压的一片从隧道口涌上了东京的天。他问你好不好看，你抬着头一直看到脖子发酸。', up: { cap: 1 }, rel: { kenjaku: 1 } },
  { id: 'sn20', at: [6, 6, 'up'], n: '亮着灯的便利店', go: '去亮着灯的那家店', s: 'C', w: 10, t: 6, d: '整条街只有一家便利店还亮着灯，店员给每个进来的人倒一杯热水，什么都不问。你喝完帮他把倒了的货架一排一排扶起来，外面一直有救护车开过去。', up: { body: 1 } },
  { id: 'sn21', at: [5, 6, 'up'], n: '坐在花坛边的小孩', go: '陪走散的小孩等人', s: 'C', w: 10, t: 6, d: '有个小孩坐在花坛边上，头上戴着一只兔子耳朵，说妈妈让他在这里等。你陪他数开过去的救护车，数到第四十辆，他妈妈光着脚从人堆里跑了过来。', up: { eff: 1 } },
  { id: 'sn22', at: [4, 6, 'b1'], n: '响个不停的手机', go: '把地上的手机捡起来', s: 'C', w: 9, t: 6, d: '地上的手机一直在响，屏幕上亮着的名字大多是妈妈。你捡起一部接了，告诉对面你在哪一层捡到的，挂断以后又去接下一部，一直接到所有的手机都没了电。', up: { ctl: 1 } },
  { id: 'sn23', at: [5, 6, 'sq'], if: c => nRes(c, 'jogo') === 'no' && sukUp(c), n: '烧剩下的火', go: '吃掉漏瑚烧剩下的火', s: 'B', tag: ['curse'], w: 10, t: 9, d: '漏瑚跟宿傩比过火的那条街还在烧，柏油化成了一摊一摊的黑水。你趴在坑边把火苗一口一口吞了下去，肚子从里面亮了起来。', up: { out: 1 } },
  { id: 'sn24', at: [4, 6, 'b1'], n: '空下来的车站', go: '在空车站里接着吃', s: 'B', tag: ['curse'], w: 8, t: 6, d: '人都跑光了，害怕的味道还留在扶手和墙上，比街上的更浓。你顺着换乘通道一路舔过去，舔到天快亮，身子胀得卡在了检票口。', up: { cap: 1 } },
  { id: 'sn26', at: [6, 6, 'b1', {}, '羂索收不到真人，死灭回游就开不成'], if: c => eveOn(c) && !noBrain(c) && nRes(c, 'mahito') !== 'ok', n: '抢在羂索前面', go: '和虎杖悠仁一起祓除真人', s: 'A', lv: [7, 99], w: 14, t: 12, d: '真人被虎杖悠仁和东堂葵打得只剩下半截，拖着身子往隧道里爬。羂索就站在隧道口，等着把他收走。', foe: ['mahitoB'], big: 1, kill: 2, ally: ['yuji', 'todo'], flag: '抢在羂索前面祓除了真人', win: '真人碎成了一摊水，再也没有长回来。羂索赶到的时候什么都没有收到，他把狱门疆丢在站台上，转身走进隧道，从那以后再也没有人见过他。' },
  { id: 'sn25', at: [2, 5, 'b1'], n: '没人要的咒具', go: '在站里捡咒具', s: 'B', no: ['curse'], w: 8, t: 6, d: '站里打了一晚上，地上扔着不少没有主人的咒具。你挑了最顺手的一把别在腰上，又把剩下的全踢进了铁轨底下，省得有人回来拿。', up: { fight: 1 } },
];
const NIGHT_BY = Object.fromEntries(NIGHT_NEW.map(e => [e.id, e])), nightSpec = (id, c) => { const x = NIGHT_BY[id]?.at || NIGHT_EV[id] || [0, 5, 'b1']; return c && eveOn(c) ? [EVE.M[x[0]], EVE.M[x[1]], ...x.slice(2)] : x; };
const nightOn = c => !!c?.st?.night && !c.st.night.done && c.st.path[c.st.i] === 'shibuya', nightDue = c => nightOn(c) || c.st.path[c.st.i] === 'shibuya' && !c.st.night && !c.st.meddled;
const nightPush = (c, id) => nightOn(c) ? c.st.night.x[id] || 0 : 0;

/* ---------- 走路 ---------- */
// 九点以后通往地下五层的楼梯全堵死了，下去和上来都要多花一段时间。神宫前站的铁轨直通地下五层，回地面却远
function nightGap(c, to) {
  const N = c.st.night, a = N.at; if (eveOn(c)) return 0; if (c.st.side === 'B' || !a || a === to || to === 'tn' || !N.k) return 0;
  if (a === 'mj' || to === 'mj') return a === 'b5' || to === 'b5' ? 0 : 1;
  return (a === 'b5' || to === 'b5') && N.k > 2 && !N.map ? 1 : 0;
}

/* ---------- 眼下能做的事 ---------- */
function nightItems(c) {
  const st = c.st, N = st.night, T = tags(c), out = [], fit = (lo, hi, at) => { const g = nightGap(c, at), k = N.k + g; return k >= lo && k <= hi ? { g, at, hi } : null; };
  const pool = [...evsOf(c).filter(e => !e.hid && !gone(c, e, T)), ...(flagged(c, 'host') ? [HOST_RISE] : []), ...(L => eveOn(c) ? L : netEvs(c, L))(NIGHT_NEW.filter(e => !e.if || e.if(c)))].filter(e => !st.seen['ev_' + e.id] && !(st.hurt && e.foe && e.id !== 's14') && fits(c, { ...e, lv: e.id === 's9' ? null : e.lv && [e.lv[0] - 1.5, 99] }, T));
  const R = atRisk(c, 1).filter(F => nightLife(c)[F.id] && !st.tried.includes(F.id) && (!['toge', 'girls2', 'jogo', 'haruta'].includes(F.id) || sukUp(c)) && !(F.id === 'miwa' && gojoOut(c)));
  for (const e of pool) {
    if (Object.values(NIGHT_DUEL).includes(e.id) || e.id === 's8' && !sukUp(c)) continue;
    const [lo, hi, at] = nightSpec(e.id, c), x = fit(lo, hi, at); if (!x) continue; const { at: _, if: __, ...v } = e;
    out.push({ ...x, id: e.id, e: { ...v, ally: v.ally?.filter(q => !N.out.includes(q)), s: '' } });
  }
  // 一段连歇着一共摆七条，要出事的人先摆
  const most = eveOn(c) ? Math.max(2, 6 - R.filter(F => nightLife(c)[F.id][0] === N.k).length) : 99; if (out.length > most) { const MUST = ['sn3', 'sn4', 's8', 's14', 'sn26', 's4'], v = x => (MUST.includes(x.id) ? 9 : 0) + hash([N.seed, N.k, x.id].join()) % 1000 / 1000; out.sort((a, b) => v(b) - v(a)); out.length = most; }
  for (const F of R) { const [k, at] = nightLife(c)[F.id], x = N.k === k ? { g: nightGap(c, at), at, hi: k } : null; if (x && waysOf(c, F).length) out.push({ ...x, id: 'L' + F.id, F }); }
  // 五条悟出来了，羂索正往隧道里跑
  if (N.k === nightT(c).length - 1 && st.side === 'A' && gojoOut(c) && !noBrain(c) && !st.hurt && !evWon(c, 's7')) out.push({ g: 0, at: 'tn', hi: 6, id: 'K4', e: { ...brainEv(c, THEN.K4), s: '' } });
  return out;
}
const nightDuel = (c, F) => { const id = NIGHT_DUEL[F.id], T = tags(c), e = id && !c.st.hurt && evsOf(c).find(e => e.id === id); return e && !gone(c, e, T) && fits(c, { ...e, lv: e.lv && [e.lv[0] - 1.5, 99] }, T) ? { ...e, ally: e.ally?.filter(q => !c.st.night.out.includes(q)) } : null; };
const nightLast = N => N.f > 1 ? `今晚打了${(CN[N.f] || String(N.f)).replace('二', '两')}场` : N.f ? '今晚打了一场' : '';
const nightTire = N => N.drunk ? Math.min(.24, .08 * N.f) : Math.min(.4, .13 * N.f);
function nightStart(c) {
  const st = c.st, drunk = drunkOn(c); kidAway(c); st.tried = []; st.risk = null; st.hands = { me: 1, doll: [], pal: 1 };
  st.night = { seed: hash([st.seed, 'night'].join()), k: 0, at: { A: 'up', B: 'b5', C: 'b1' }[st.side], f: 0, calm: 0, x: {}, why: {}, out: [], map: !drunk && st.saga?.window?.k === 3 && st.side !== 'B' ? 1 : 0, last: '', done: 0, ...(drunk ? { drunk: 1, got: [], beat: [], home: [] } : {}) };
  if (drunk) return note(c, drunkSay(c, 0));
  if (eveOn(c)) { for (const [id, x] of [['fisher', { naobito: .8 }], ['tunnel', { nanami: .8 }], ['shrine', { awake: 1.2 }], ['bros', { awake: 1 }], ['mecha', { nanami: .5, nobara: .5, naobito: .5 }]]) if (lifeOk(c, id)) for (const k in x) st.night.x[k] = (st.night.x[k] || 0) + x[k]; note(c, eveSay(c, 0)); }
  if (st.night.map) note(c, '你救出来的那个窗发来一张楼层图。停车场里有一段楼梯没有封死，能一直下到地下五层。', 'rel');
}
function nightStep(c) {
  const st = c.st; if (!st.night) nightStart(c); if (st.night.drunk) return drunkStep(c); const N = st.night, k = N.k, I = nightItems(c).sort((a, b) => eveOn(c) ? (b.F ? 1 : 0) - (a.F ? 1 : 0) : 0), T = nightT(c), next = T[k + 1] || '天亮';
  // 这一段哪里都没有事，你也不累，时间自己就过去了
  if (!I.length && !st.hurt && !N.f) { nightRest(c); return storyNext(c); }
  const far = x => x.g ? `要绕远路，${T[k + 1]}才到` : '';
  const L = I.map(x => {
    const where = NIGHT_AT[x.at], spec = x.e && nightSpec(x.id, c);
    if (x.F) { const W = waysOf(c, x.F), b = W.reduce((a, b) => b.p > a.p ? b : a); return { id: x.id, n: x.F.n, s: x.F.n.slice(0, 7), go: x.F.go, t: x.F.t, w: 4 + 8 * b.p, where, h: [`${x.F.n}原本会${x.F.was}`, far(x)].filter(Boolean).join('。') }; }
    return lazy({ ...x.e, id: x.id, go: x.e.go || GO[x.id] || x.e.n, where }, () => [hint(c, !x.e.foe && N.calm ? { ...x.e, up: null } : x.e), spec[4], far(x)].filter(Boolean).join('。'));
  });
  const heal = st.hurt && (st.side === 'A' || c.kind.id === 'curse' || rctLv(c));
  L.push({ id: '~', n: '歇一会儿', s: '歇一会儿', go: heal ? '先把伤治好' : '找个地方歇一会儿', t: 3, w: st.hurt ? 14 : 2 + 2 * N.f, h: heal ? '养好伤，体力也恢复' : N.f ? `恢复体力，不然下一仗只有${Math.round((1 - nightTire(N)) * 100)}%的血` : `什么都不做，等到${next}` });
  const late = I.filter(x => x.F).map(x => x.F.n), ask = (late.length ? eveOn(c) ? `没有人管的话，${listOf(late)}在${next}以前就会出事。` : `${listOf(late)}撑不到${next}。` : '') + (st.hurt ? '你受了伤，打不了仗。' : '') + (st.hands.pal && late.length && castOf(c).some(id => good(c, id) && !HAND[id] && !N.out.includes(id)) ? '你去一个地方，还能托一个人去别处。' : '你去哪里？');
  return { key: 'night', head: T[k], title: T[k], btn: '接着走', ms: .7, ask: '', askPick: ask, list: L, pick: L, dense: L.length > 7 ? 1 : 0, clock: { k, at: NIGHT_AT[N.at], f: nightLast(N), ...(eveOn(c) ? { S: EVE.T } : {}) }, put: o => nightGo(c, o.id) };
}
function nightGo(c, id) {
  const st = c.st, N = st.night; if (id === '~') return nightRest(c);
  let x = nightItems(c).find(x => x.id === id); if (!x) { st.ph = 'night'; return; }
  if (x.F) { st.whose = x.F.id; if (!st.seen['sc_' + x.F.id]) { st.seen['sc_' + x.F.id] = 1; jot(c, sceneOf(c, x.F)); } st.ph = 'how'; return; }
  if (x.g && !nightWalk(c, x)) return; N.at = x.at; N.last = id;
  // 一晚上能长的本事有限，不动手的事只有头一件算
  const e = { ...x.e, ...(NIGHT_D[id] ? { d: NIGHT_D[id] } : {}) }; if (!e.foe && N.calm++) delete e.up; doEvent(c, e);
}
// 绕远路去别处，路上这一段的事已经定了，到了再看那边还有没有事
function nightWalk(c, x) {
  const st = c.st, N = st.night; note(c, `你从${NIGHT_AT[N.at]}往${NIGHT_AT[x.at]}赶，路上绕了一大圈。`); nightPass(c, N.k + x.g); N.at = x.at; if (N.done) return false;
  if (nightItems(c).some(y => y.id === x.id)) return true; note(c, '你赶到的时候，那边已经没有人了。'); st.ph = 'night'; return false;
}
// 选好了派谁去。返回 1 就是这里已经接手了，不用再走平常那一套
function nightWay(c, F, o) {
  const st = c.st, N = st.night, mine = ['me', 'talk', 'fight'].includes(o.id); if (o.id === '<') { st.ph = 'night'; return 1; }
  if (!mine) { if (o.id[0] === 'p') N.out.push(o.id.slice(1)); return 0; }
  const at = nightLife(c)[F.id][1], g = nightGap(c, at);
  // 人只撑到这一段，绕路就来不及了
  if (g) { note(c, `你从${NIGHT_AT[N.at]}往${NIGHT_AT[at]}赶，路上绕了一大圈，没有赶上。`); st.tried.push(F.id); (st.life ||= {})[F.id] = 'no'; note(c, sayOf(c, F.no)); N.at = at; nightNext(c); return 1; }
  N.at = at; if (o.id !== 'fight') return 0; st.tried.push(F.id); N.last = o.ev.id; N.duel = F.id; doEvent(c, { ...o.ev, ...(eveOn(c) ? { d: '' } : {}) }); return 1;
}
function nightRest(c) {
  const st = c.st, N = st.night, K = c.kind.id === 'curse', A = st.side === 'A';
  const Q = eveOn(c) && !st.hurt ? EVE_IDLE : st.hurt ? NIGHT_MEND[A ? 'A' : K ? 'K' : rctLv(c) ? 'R' : 'M'] : NIGHT_IDLE[K ? 'K' : 'M']; note(c, Q[((N.rest = (N.rest || 0) + 1) + hash([c.web, 'rest'].join())) % Q.length]);
  if (st.hurt && (A || K || rctLv(c))) st.hurt = 0; N.f = 0; if (A) N.at = 'up'; nightNext(c);
}

/* ---------- 往下走 ---------- */
// 一件事办完了，不管输赢都过去了一段时间
function nightTurn(c) {
  const st = c.st, N = st.night, id = N.last;
  if (id) {
    const F = N.duel && LIFE[N.duel]; if (F && !lifeOk(c, F.id)) (st.life ||= {})[F.id] = 'no';
    if (evWon(c, id)) { const X = nightSpec(id, c)[3] || {}, nm = NIGHT_BY[id]?.n || here(c).ev.find(e => e.id === id)?.n || ''; for (const k in X) { N.x[k] = (N.x[k] || 0) + X[k]; (N.why[k] ||= []).push([nm, X[k]]); } if (id === 'sn26') { (st.life ||= {}).mahito = 'no'; if (!gojoOut(c)) st.box = 1; brainGone(c, 'out'); } if (eveOn(c)) { if (id === 'sn4') N.noj = 1; } else if (id === 'sn4' || id === 'tj4') { netLife(c, 'jogo', 'no'); netPut(c, 'jogo', 'no', 'me', { k: 1, t: '漏瑚倒在你手里，十根手指滚了一地。' }); } }
  }
  N.last = N.duel = ''; st.ev = null; nightNext(c);
}
const nightNext = c => { nightPass(c, c.st.night.k + 1); if (nightOn(c)) c.st.ph = 'night'; };
function nightPass(c, to) {
  const st = c.st, N = st.night;
  while (N.k < to && !N.done) {
    if (N.drunk) drunkSettle(c); else { const ids = (eveOn(c) ? EVE.NET : NIGHT_NET)[N.k], L = atRisk(c, 1).filter(F => ids.includes(F.id)); if (eveOn(c)) eveSettle(c, L, ids); else netSettle(c, L, new Set(ids)); } N.k++; st.hands.me = st.hands.pal = 1;
    if (N.k >= nightT(c).length) return nightEnd(c); note(c, N.drunk ? drunkSay(c, N.k) : eveOn(c) ? eveSay(c, N.k) : nightSay(c, N.k));
  }
}
// 这一段没有人管的那些人：多半照原著走。前面办成的事（N.x）会让他们自己撑过去的机会大一些
function eveSettle(c, L, ids) {
  const st = c.st, N = st.night, r = k => hash([N.seed, k].join()) % 1000 / 1000; st.life ||= {};
  if (ids.includes('awake') && !flagged(c, 'host')) N.suk = r('awake') < clamp(.1 + .22 * (N.x.awake || 0) + (gojoOut(c) ? .2 : 0), .02, .95) ? 0 : 1;
  for (const F of L) {
    if (['toge', 'girls2', 'jogo', 'haruta'].includes(F.id) && !sukUp(c) || ['todo', 'miwa'].includes(F.id) && st.seen.won_sn26) { st.life[F.id] = 'ok'; continue; }
    const ok = r(F.id) < clamp((F.id === 'gojo' ? .01 : .07) + .15 * (N.x[F.id] || 0) + .06 * leadOf(c, F), 0, .7); st.life[F.id] = ok ? 'ok' : 'no'; note(c, NIGHT_HEAR[F.id] && F.id !== 'gojo' ? NIGHT_HEAR[F.id][ok ? 1 : 0] : sayOf(c, ok ? F.ok : F.no)); if (ok && F.id === 'gojo') st.tags.add('f:gojofree');
  }
}
const EVE_IDLE = ['你找了一段没有人的楼梯坐下来，把气喘匀了。', '你靠着墙坐了一会儿，听着头顶的楼一声一声地响。', '你躲进一间空屋子，把身上的伤重新扎紧。', '你在台阶上坐了下来，有人递给你半瓶水。'];
// 每一段开头那句话：现在到了哪一步，他们下一步要干什么
function eveSay(c, k) {
  const g = gojoOut(c), B = noBrain(c), host = flagged(c, 'host'), yj = host ? '你' : '虎杖悠仁';
  return [
    '八点半，五条悟一个人走进了地下五层。站台上塞满了普通人，他怕伤到他们，一直放不开手。',
    (g ? '九点四十，五条悟打散了站台上的咒灵，正一层一层地往上救人。' : '九点四十，五条悟被关进狱门疆的消息传开了，术师都在往车站里赶。') + (host ? '你身体里的宿傩忽然笑了起来，漏瑚正拿着十根手指到处找你。' : '漏瑚拿着十根手指，正满车站地找虎杖悠仁，要喂他吃下去，让宿傩醒过来。'),
    (host ? '十点五十，漏瑚找到了你，宿傩在你身体里醒了。' : sukUp(c) ? '十点五十，漏瑚找到了虎杖悠仁，把十根手指全喂给了他。宿傩醒了，站前的楼一栋接一栋地倒了下去。' : '十点五十，漏瑚没有找到机会，宿傩没有醒。') + '真人在地铁站里转来转去，专找虎杖悠仁的同伴下手。',
    (sukUp(c) && !host ? '十一点二十，宿傩把身体还给了虎杖悠仁。' : '十一点二十，车站里渐渐安静了下来。') + (B ? '真人被打得没有地方可以躲，还在往隧道里跑。' : '真人被打得没有了还手的力气，羂索站在隧道口，' + (inGeto(c) ? '等着把他收走。' : '要拿一条束缚换走他的术式。'))][k];
}
function nightSay(c, k) {
  const g = gojoOut(c), B = noBrain(c), host = flagged(c, 'host');
  return [, '八点半，五条悟一个人走进了地下五层。', '九点，站台上的普通人和改造人挤成了一团，五条悟腾不开手。',
    g ? '十点，五条悟还在站台上，漏瑚和真人散进了车站各处。' : '十点，五条悟被封印的消息传开了，术师都在往车站赶。',
    host ? '十一点，你身体里有什么东西睁开了眼睛。' : sukUp(c) ? '十一点，站前的楼一栋接一栋地倒了下去。' : '十一点，漏瑚还攥着手指，满车站找虎杖悠仁。',
    '十一点半，真人在地铁站里到处找落单的术师。',
    B ? '快到零点，帐外的救护车排出了两条街。' : g ? '快到零点，羂索往隧道里退，五条悟追了上去。' : '快到零点，羂索收好了狱门疆，还站在原地等人。'][k];
}
// 天亮了，把这一晚谁活着、谁没回来说一遍，再接着往下走
function nightEnd(c) {
  const st = c.st, N = st.night; N.done = 1; if (N.drunk) { drunkEnd(c); st.meddled = 1; st.hands = st.tried = st.risk = null; return turn(c); } if (eveOn(c)) for (const F of atRisk(c, 1)) (st.life ||= {})[F.id] = 'no'; else netSettle(c); st.meddled = 1; st.hands = st.tried = st.risk = null;
  const P = ['gojo', 'nanami', 'nobara', 'naobito', 'toge', 'todo'], ok = P.filter(id => lifeOk(c, id)).map(id => LIFE[id].n), dead = ['nanami'].filter(id => st.life?.[id] === 'no' && !lifeOk(c, id)).map(id => LIFE[id].n);
  if (st.side !== 'B') note(c, '天亮的时候，帐已经散了。' + (ok.length ? `${listOf(ok)}平安走出了涩谷。` : '') + (dead.length ? `${listOf(dead)}没有回来。` : ''));
  else note(c, '天亮的时候，涩谷已经空了。' + (gojoOut(c) ? '五条悟还活着，这一晚算是白忙了。' : '五条悟不在了，往后的日子会好过很多。'));
  turn(c);
}
// 这一晚做过的事，到了后面还有人记得
function nightEcho(c, id) {
  const st = c.st; if (!st.night?.done || st.reborn || !['culling', 'november'].includes(id) || st.seen.nightEcho) return; st.seen.nightEcho = 1; if (st.side === 'B') return;
  if (evWon(c, 's3')) note(c, '伊地知洁高出院以后的第一件事，就是给你送来一盒点心。盒子里压着一张他自己画的结界地图。', 'rel');
  if (evWon(c, 'sn3') && !buried(c, 'choso')) { note(c, '胀相找到你，说那天晚上你明明可以下死手。', 'rel'); bond(c, 'choso', 'debt'); }
  if (evWon(c, 'sn8')) note(c, '家入硝子把那一晚的名单整理了出来，你背回来的人，有四十多个活了下来。', 'rel');
}
