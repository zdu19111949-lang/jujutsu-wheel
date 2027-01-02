// 插手别人的命运。原著里这些人在哪个节点出事，你就能在那里伸手，救没救下来都会记着，后面的剧情和结局跟着变
// at 在哪个节点，s 哪一边管得着，lv 大概要多强，was 原本的结局，go 选项上的说法，d 眼下的情形，ok 改了以后，no 没改成，now 一句话的近况，later 故事的后来
// who 是哪位熟人，with 是一起跟过来的，back 从哪个节点起能再碰见，by 是先前救下的谁会让这一回更容易，if 是另外的条件，talk 是能提前说动的，say 是说动了和没说动各写一句，stay 是没改成也还见得着，tie 是帮了忙但谈不上救命，also 是连带着救下了谁，shuts 是去管这一件就顾不上的那一件，soft 是只靠说、不用打的事
// not 是赢了那一仗就不用再管，saw 是做过那件事就不会再发生
// echo 是走到后面的节点会听到的消息
const LIVES = [
  { id: 'toji0', n: '禅院甚尔', stay: 1, who: 'toji', at: 'birth', s: 'ABC', lv: 7, t: 9, was: '在禅院家受尽欺负，后来成了术师杀手', go: '把甚尔带出禅院家', flag: '把禅院甚尔带出了禅院家', now: '早早离开了禅院家，欠你一份人情', back: 'plasma',
    d: '禅院家有个没有咒力的少年，叫甚尔。族里的人嫌他丢脸，把他推进了关咒灵的坑里，他的嘴角被撕开一道口子，还在底下和咒灵厮打。',
    ok: '甚尔连夜离开了禅院家，嘴角缝了四针。他问清楚你叫什么，说这份人情以后一定还。', no: '坑口被躯俱留队守得死死的，谁也靠近不了。甚尔自己从坑里爬了上来，几年以后离开禅院家，专门接杀术师的活。',
    echo: { plasma: '黑市里都在传，接下三千万那一单的是伏黑甚尔。你记得他，他嘴角还留着那道疤。' } },
  { id: 'riko', n: '天内理子', who: 'riko', at: 'plasma', saw: ['p7'], s: 'ABC', lv: 11.5, t: 12, talk: 1, say: ['你提前告诉夏油杰，甚尔没有死，就跟在后面。', '你提前说了有人会跟到薨星宫，没有人信，那里可是天元的结界。'], by: { toji0: 1.8 }, was: '在薨星宫门前中枪身亡', go: '护住天内理子', flag: '救下了天内理子', now: '在国外生活', later: '天内理子在国外念完了大学，学的是海洋生物，每年夏天都回冲绳住半个月。',
    d: '天内理子站在薨星宫门前，刚和夏油杰说她还想和大家待在一起。伏黑甚尔已经绕到了柱子后面，枪口对准了她的头。',
    ok: '枪响的时候，天内理子已经被推到了一边，子弹打在了柱子上。她没有去同化，几天以后坐飞机离开了东京，夏油杰和五条悟一直送到了登机口。', no: '枪声响过以后，天内理子倒在了夏油杰面前。她刚答应和他一起回去。',
    echo: { geto: '天内理子从国外寄来一张明信片，上面是一群海豚。夏油杰把它夹在书里，看了整个夏天。' } },
  { id: 'kuroi', n: '黑井美里', who: 'kuroi', at: 'plasma', saw: ['p7'], s: 'AC', lv: 9, t: 8, by: { toji0: 1.8 }, was: '替理子断后，死在薨星宫底下', go: '去接应黑井美里', flag: '救下了黑井美里', now: '开了一家定食店', back: 'geto', later: '黑井美里开了一家定食店，卖的都是理子从小爱吃的菜。',
    d: '黑井美里让理子先走，自己留在台阶底下挡人。她手里只有一根拖把，朝她走过来的是伏黑甚尔。',
    ok: '黑井美里断了一条胳膊，命保住了。她在医务室里醒过来，头一件事就是打听理子在哪里。', no: '大家找到黑井美里的时候，她已经没有了呼吸，拖把断成了两截。' },
  { id: 'toji', n: '伏黑甚尔', who: 'toji', at: 'plasma', saw: ['p7'], s: 'ABC', lv: 13.5, t: 11, talk: 1, say: ['你喊出了他儿子的名字，他愣了一下，往旁边让了半步。', '你喊他快走，他像是没有听见。'], by: { toji0: 2 }, not: ['p3', 'p10', 'p12', 'p13', 'p14'], was: '死在五条悟的茈下面', go: '拦在五条悟和伏黑甚尔中间', flag: '让伏黑甚尔活了下来', now: '丢了一条手臂，回去带孩子了', back: 'geto', later: '伏黑甚尔少了一条手臂，在工地上开吊车，周末还是去赌马。惠进高专的那天是他送的。',
    d: '五条悟浑身是血地浮在半空，指尖的茈已经成了形。伏黑甚尔平时见势不对就会走，今天他提着刀站在原地没有动。',
    ok: '茈擦着伏黑甚尔的左肩飞了过去，他丢了一条手臂，人活了下来。当天傍晚，他坐电车去接了儿子。', no: '茈从伏黑甚尔身上穿了过去。他临死前告诉五条悟，他有个儿子，过两三年就要被卖到禅院家。',
    echo: { finger: '伏黑惠填入学资料的时候，监护人那一栏写的是伏黑甚尔。' } },

  { id: 'haibara', n: '灰原雄', who: 'haibara', at: 'geto', s: 'A', lv: 9, t: 8, was: '死在和七海出的任务里', go: '去山里接应灰原雄', flag: '救下了灰原雄', now: '在高专当老师', later: '灰原雄留在高专当了老师，每年新生入学，他都带全班去吃一顿自助餐。',
    d: '七海建人和灰原雄接的是二级任务，到了山里才发现对手是一级的土地神。灰原雄把七海推出了结界，自己留在了里面。',
    ok: '灰原雄肚子上开了个口子，被抬下山的时候还有力气说话。家入硝子缝了三个小时，把他救了回来。', no: '七海建人一个人背着灰原雄下了山。毕业以后，七海离开高专，去了一家证券公司上班。',
    echo: { yuta: '灰原雄留在高专教书，乙骨忧太入学的手续就是他帮着办的。', shibuya: '灰原雄和七海建人又分到了一组，两个人一起下到了地铁站。' } },
  { id: 'geto', n: '夏油杰', who: 'geto', at: 'geto', saw: ['g12'], s: 'AC', lv: 12.5, t: 12, talk: 1, say: ['你陪他在村口坐了一夜，把他这一年没有跟人讲过的话都听完了。', '你说了很多，夏油杰听完笑了笑，让你先下山去。'], by: { riko: 1.5, haibara: 1.5, girls: .8 }, was: '杀光一个村子，叛出高专', go: '去村子里找夏油杰', flag: '拦住了夏油杰叛逃', now: '还在高专', later: '夏油杰在高专教咒灵学，学生都说他讲得比五条悟清楚。',
    d: c => lifeOk(c, 'girls') ? '夏油杰走进山里的村子，看见一只空木笼，笼子边上的血还没有干。村民说里面本来关着两个妖怪。他站在村口抬起了手，天上的咒灵越聚越多。' : '夏油杰在山里的村子看见两个被关在木笼里的孩子，村民说她们是妖怪。他站在村口抬起了手，天上的咒灵越聚越多。',
    ok: c => lifeOk(c, 'girls') ? '夏油杰把手放了下来，转身下了山，回到高专以后请了一个月的假。' : '夏油杰把手放了下来。他撬开木笼，牵着两个孩子下了山，回到高专以后请了一个月的假。', no: c => `村子里一百一十二个人都死了。夏油杰${lifeOk(c, 'girls') ? '一个人' : '带着两个孩子'}离开，从此成了总监部通缉的诅咒师。`,
    echo: { finger: '夏油杰在高专带一年级，虎杖悠仁入学的头一天，他请全班吃了荞麦面。', shibuya: '夏油杰守在涩谷的地铁口，用咒灵把改造人一群一群地拦了回去。', shinjuku: '夏油杰和五条悟一起去了新宿，两个人在车上还在争谁先上。' } },
  { id: 'girls', n: '菜菜子和美美子', stay: 1, who: 'nanako', at: 'geto', s: 'BC', lv: 7, t: 7, saw: ['g9', 'g5', 'gx1', 'g12'], if: c => !lifeOk(c, 'geto') && !c.st.life?.geto, was: '跟着夏油杰长大，后来死在涩谷', go: '半夜去撬开那只木笼', flag: '把菜菜子和美美子带出了村子', now: '住在一户普通人家', later: '菜菜子和美美子考上了东京的高中，放学以后常去原宿吃可丽饼。',
    d: '两个小女孩被村里人关在木笼里，脸上都是伤。夏油杰要过几天才会走到这个村子。',
    ok: '菜菜子和美美子被带出了山，住进了一户没有孩子的人家。两个人头一个星期天天往枕头底下藏饭团。', no: '村里人给木笼换了新锁，又派了两个人守着。几天以后，夏油杰走进了这个村子。' },

  { id: 'maki2', n: '禅院真希', stay: 1, tie: 'debt', who: 'maki', at: 'yuta', s: 'A', lv: 6.5, t: 7, talk: 1, say: ['你拿着真希的战绩，一件一件讲给总监部的人听。', '你在总监部的走廊里等了一天，没有一个人肯听你说话。'], soft: 1, was: '被家里压着，一直升不了级', go: '替禅院真希递推荐信', flag: '替禅院真希争到了二级', now: '早早当上了二级术师',
    d: '禅院真希早就有二级的实力，禅院家每次都把她的晋级申请压下来，她到现在还是四级。',
    ok: '总监部批下了真希的晋级申请。她拿着二级的证件看了一会儿，约你晚上去食堂，说她请客。', no: '申请又被原样退了回来。真希把信扔进垃圾桶，回训练场接着练刀。' },

  { id: 'getoD', away: c => c.st.seen.ev_h2, n: '夏油杰', who: 'geto', at: 'parade', s: 'ABC', lv: 13.5, t: 12, talk: 1, say: ['你挡在巷口，求五条悟再给他一次机会。', '五条悟听你说完，摇了摇头。'], if: c => !lifeOk(c, 'geto'), not: ['h4', 'h6'], was: '在圣诞夜死在五条悟手里', go: '赶去巷子里见夏油杰', flag: '让夏油杰活过了圣诞夜', now: '藏在高专地下', back: 'train', tag: 'getobody', later: '夏油杰在高专地下住了几年，后来换了个名字出来，帮五条悟带学生。',
    d: '夏油杰少了一条手臂，靠着巷子的墙坐在地上。五条悟从巷口走了进来，他们已经十年没有好好说过话。',
    ok: '五条悟没有动手。他给总监部的报告上写着尸骨无存，夏油杰被他藏进了高专地下的房间。', no: '五条悟对夏油杰说了最后一句话，然后送走了他。' },
  { id: 'body', brain: 1, n: '夏油杰的遗体', at: 'parade', s: 'AC', lv: 6, t: 8, kin: ['gojo', 'shoko'], talk: 1, say: ['你找到家入硝子，把那个缝合线的人告诉了她。', '你说有人会来抢遗体，五条悟说停尸间外面有结界，让你放心。'], if: c => !lifeOk(c, 'geto') && !lifeOk(c, 'getoD'), not: ['h4', 'h6'], was: '被羂索拿去换脑', go: '守着夏油杰的遗体', flag: '看着夏油杰下葬，没让任何人碰他的遗体', now: '葬在了老家的山坡上', later: '夏油杰葬在了老家的山坡上，五条悟每年都去看他。',
    d: '五条悟没有把夏油杰的遗体交给家入硝子处理，只说先放着。当天夜里，停尸间外面有个额头带缝合线的人转了两圈。',
    ok: '家入硝子连夜把遗体火化了。额头带缝合线的人推开停尸间的门，里面是一张空台子。', no: '第二天早上，停尸间的台子空了。' },
  { id: 'hakari', away: c => ['h1', 'h3', 'h4'].some(x => c.st.seen['ev_' + x]), n: '秤金次', stay: 1, tie: 'debt', who: 'hakari', with: ['kirara'], at: 'parade', s: 'A', lv: 8.5, t: 8, talk: 1, say: ['你把他拉到一边，说为这种人停学不值得。', '你劝了两句，他说这一拳今天非打不可。'], was: '因为打了保守派的高层被停学', go: '按住秤金次的拳头', flag: '让秤金次留在了高专', now: '没有被停学', back: 'finger', later: '秤金次顺利毕业，拿到了一级，领到第一笔工资就请全班去打弹珠机。',
    d: '秤金次在京都帮忙挡咒灵，保守派的高层嫌他的术式上不了台面，当着众人的面叫他滚。秤已经攥紧了拳头。',
    ok: '秤金次那一拳打在了墙上。他没有被停学，星绮罗罗也跟着留了下来。', no: '那个高层被打断了鼻梁，秤金次当场停学。他带着星绮罗罗去了栃木，开了一间地下拳场。',
    echo: { shibuya: '帐一落下来，秤金次就带着星绮罗罗从高专赶到了涩谷。' } },

  { id: 'yujiF', n: '虎杖悠仁', who: 'yuji', at: 'finger', s: 'AC', lv: 10, t: 10, if: c => !flagged(c, 'host'), was: '死在少年院，心脏被宿傩掏出来', go: '回少年院找虎杖悠仁', flag: '少年院那天没有让虎杖悠仁死掉', now: '没有死过那一回',
    d: '虎杖悠仁为了让伏黑惠他们先撤，把身体交给了宿傩。宿傩掏出虎杖的心脏扔在地上，拿这个要挟他不许换回来。',
    ok: '虎杖悠仁抢回身体的时候，心脏还在胸口里。他淋着雨走出少年院，第二天发起了高烧。', no: '虎杖悠仁换回来的时候胸口是空的，他倒在了伏黑惠面前。过了两个月，他才从五条悟的地下室里走出来。' },
  { id: 'okazaki', n: '冈崎正', at: 'finger', s: 'AC', lv: 7.5, t: 6, was: '死在少年院里', go: '把冈崎正背出来', flag: '把冈崎正从少年院背了出来', now: '出院以后重新做人', later: '冈崎正后来在汽修厂上班，逢年过节会给高专寄一箱橘子。',
    d: '冈崎正的妈妈在少年院门口等消息。里面还困着五个人，整栋楼都成了咒灵的生得领域。',
    ok: '冈崎正是被背出来的，断了两条腿，人还清醒。他妈妈跟着救护车去了医院。', no: '大家只找到了冈崎正的上半身。虎杖悠仁想把他带回去交给他妈妈，没有来得及。' },

  { id: 'nagi', n: '吉野凪', who: 'nagi', at: 'mahito', s: 'ABC', lv: 8, t: 7, talk: 1, say: ['你给吉野凪打了电话，让她今晚把窗户锁好，什么东西都别碰。', '吉野凪以为你是推销的，挂了你的电话。'], also: 'junpei', saw: ['m2', 'm4'], if: c => !lifeOk(c, 'junpei'), was: '被宿傩的手指引来的咒灵杀死', go: '去吉野家收走那根手指', flag: '救下了吉野凪', now: '好好活着', back: 'event', later: '吉野凪把烟戒了，过年的时候请高专的人去家里吃了一顿火锅。',
    d: '有人把一根宿傩的手指放进了吉野顺平家。他妈妈趴在饭桌上睡着了，附近的咒灵正顺着味道往这边聚。',
    ok: '那根手指被收走了，吉野凪一觉睡到天亮。顺平没有再去找真人，过了一个星期，他自己跑到高专来，问能不能学怎么对付咒灵。', no: '吉野顺平回到家，客厅里都是血。他抱着妈妈坐了一夜，天亮以后去了学校。' },
  { id: 'junpei', n: '吉野顺平', who: 'junpei', at: 'mahito', s: 'ABC', lv: 10.5, t: 10, talk: 1, say: ['你赶在真人前面把他叫出了教学楼，让他先听你把话说完。', '你提前找到吉野顺平，他说自己的事自己会处理。'], was: '被真人改造，死在虎杖面前', go: '抢在真人前面拉住吉野顺平', flag: '救下了吉野顺平', now: '转进了高专', later: '吉野顺平毕业以后去拍恐怖片，虎杖悠仁每一部都去电影院看。',
    d: '虎杖悠仁在里樱高校的走廊里劝住了吉野顺平，叫他一起去高专。真人走下楼梯，朝顺平的肩膀伸出了手。',
    ok: '真人的手没有碰到顺平。虎杖悠仁背着他跑出了学校，过了一个星期，他办了转学手续。', no: c => flagged(c, 'host') ? '真人把吉野顺平变成了一只怪物。虎杖悠仁抱着他喊了很久，谁也救不回来。' : '真人把吉野顺平变成了一只怪物。虎杖悠仁求宿傩救他，宿傩没有答应。',
    echo: { event: '吉野顺平转进了高专一年级，交流会那天坐在场边替大家记分。' } },

  { id: 'mole', nb: { say: ['你把知道的都摆到了桌上，又答应他不告诉别人。', '你刚提到真人的名字，他就不说话了。'], was: '替真人递消息，最后被灭口', flag: '说动了与幸吉反过来骗真人', now: '成了安在真人身边的内应', d: '与幸吉躺在地下室的浴缸里，浑身缠着绷带，见不得一点光。他拿高专的消息和真人换一具健康的身体，离交货还有一个月。', ok: '与幸吉把和真人的交易说了出来。他答应接着递消息，不过往后递出去的有一半是假的。' }, n: '与幸吉', stay: 1, tie: 'debt', who: 'mecha', at: 'event', s: 'A', lv: 9, t: 8, talk: 1, say: ['你把知道的都摆到了桌上，又答应他不告诉别人。', '你刚提到羂索的名字，他就不说话了。'], soft: 1, was: '替羂索递消息，最后被灭口', go: '去地下室找与幸吉谈谈', flag: '说动了与幸吉反过来骗羂索', now: '成了安在羂索身边的内应',
    d: '与幸吉躺在地下室的浴缸里，浑身缠着绷带，见不得一点光。他拿高专的消息和羂索换一具健康的身体，离交货还有一个月。',
    ok: '与幸吉把和羂索的交易说了出来。他答应接着递消息，不过往后递出去的有一半是假的。', no: '与幸吉不肯承认，让傀儡把人请出了地下室。' },
  { id: 'guards', n: '忌库的看守', at: 'event', saw: ['k4'], s: 'A', lv: 10, t: 6, was: '被真人改造，死在忌库门口', go: '回头去看一眼忌库', flag: '救下了忌库的两个看守', now: '还在忌库当差',
    d: '大家都在树林里对付花御，真人一个人去了忌库，那里只有两个看守。',
    ok: '两个看守活了下来，不过真人还是拿走了六根手指和三具咒胎九相图。', no: '两个看守死在了忌库门口，六根手指和三具咒胎九相图不见了。' },

  { id: 'mecha', nb: { d: '与幸吉换到了健康的身体，真人却不打算让他活着离开。他把攒了十七年的咒力都装进了究极机械丸，在水坝底下和真人打了起来。' }, n: '与幸吉', who: 'mecha', at: 'bridge', s: 'AC', lv: 12, t: 11, by: { mole: 2 }, was: '被真人杀死在水坝底下', go: '去水坝接应与幸吉', flag: '救下了与幸吉', now: '搬回了京都', later: '与幸吉头一次去了海边，晒得脱了一层皮。他现在每天都要走一万步。',
    d: '与幸吉换到了健康的身体，真人和羂索却不打算让他活着离开。他把攒了十七年的咒力都装进了究极机械丸，在水坝底下和真人打了起来。',
    ok: '究极机械丸沉进了水库，与幸吉从驾驶舱里逃了出来。他光着脚走到公路上，搭车去了京都。', no: '真人撕开了驾驶舱，与幸吉死在了里面。京都校的人还在给机械丸发消息，约他去看电影。',
    echo: { shibuya: '与幸吉给每个人发了一只巴掌大的机械丸，谁在哪里、出了什么事，他马上就能告诉你。' } },
  { id: 'bros', n: '坏相和血涂', who: 'eso', with: ['kechizu'], at: 'bridge', s: 'ABC', lv: 10.5, t: 8, not: ['r1', 'r6'], was: '死在八十八桥', go: '给坏相和血涂留一条路', flag: '带着坏相和血涂活着离开了八十八桥', now: '跟着胀相过日子', back: 'culling', later: '坏相和血涂跟着胀相住进了一间老房子，坏相学会了做饭。',
    d: '坏相和血涂在八十八桥底下被高专一年级的三个人追着打，血涂身上已经钉满了钉子。胀相还在等两个弟弟回去。',
    ok: '坏相背着血涂逃进了山里。当天夜里，胀相接到了两个弟弟。', no: '血涂先倒了下去，坏相没有走到弟弟身边就断了气。胀相隔着很远感觉到了。',
    echo: { shibuya: '胀相听说了是谁放走他的两个弟弟，托人带话，在涩谷碰见你不会动手。' } },

  { id: 'nanami', n: '七海建人', who: 'nanami', at: 'shibuya', s: 'AC', lv: 12.5, t: 12, by: { haibara: 1.2 }, was: '被真人炸得粉碎', go: '去救七海建人', flag: '救下了七海建人', now: '准备去关丹盖房子', later: '七海建人去了马来西亚的关丹，在海边盖了房子，每天看攒了很多年的书。',
    d: '七海建人烧掉了半边身子，还提着刀在改造人堆里往前走。真人绕到他背后，把手按了上去。',
    ok: '真人的手被打开了。七海建人靠着柱子坐下来，被抬走之前，把没处理完的事一件一件交代给了虎杖。', no: '七海建人看见虎杖悠仁，说后面的事拜托你了。真人一用力，他的身体就碎了。' },
  { id: 'nobara', n: '钉崎野蔷薇', who: 'nobara', at: 'shibuya', s: 'AC', lv: 11, t: 10, was: '被真人碰到脸，昏迷到决战那天', go: '把钉崎野蔷薇拉开', flag: '没让真人碰到钉崎野蔷薇', now: '没有受那次伤', later: '钉崎野蔷薇在原宿开了一家衣服店，虎杖和伏黑周末去给她搬货。',
    d: '钉崎野蔷薇追着真人的分身跑进地铁站，迎面撞上的是本体。真人的手已经伸到了她脸上。',
    ok: '真人只碰到了她的头发。钉崎野蔷薇捡起锤子，和虎杖一起追了上去。', no: '钉崎野蔷薇的左眼炸开，人倒在了站台上。新田新用术式稳住了她的伤，没有人知道她什么时候能醒。' },
  { id: 'gojo', brain: 1, n: '五条悟', who: 'gojo', at: 'shibuya', s: 'AC', lv: 15.5, t: 12, by: { body: 1.2, getoD: 1.2, geto: 1.2 }, was: '被封进狱门疆', go: '去抢狱门疆', flag: '五条悟没有被封印', now: '没有被封印过',
    d: c => c.st.life?.riko_h === 'no' ? '站台那头走过来的人是天内理子，额头上多了一圈缝合线。五条悟愣了一下，狱门疆就在这时候打开，把他咬在了中间。' : lifeOk(c, 'geto') || lifeOk(c, 'body') || lifeOk(c, 'getoD') ? '羂索把几千个普通人推上了站台，五条悟被他们围在中间。狱门疆在他脚边打开，把他咬住了。' : '五条悟看见了夏油杰的脸，愣了一下。狱门疆就在这时候打开，把他咬在了中间。',
    ok: '狱门疆在合上之前被撞飞，掉到了铁轨底下。五条悟挣脱出来，让其他人都离开这一层。', no: '狱门疆合上了，五条悟被关在了里面。羂索把那个方块收进了袖子。' },
  { id: 'naobito', n: '禅院直毗人', who: 'naobito', at: 'shibuya', s: 'AC', lv: 12, t: 9, was: '被漏瑚烧成重伤，几天以后去世', go: '从火里拖出禅院直毗人', flag: '救下了禅院直毗人', now: '在家里养伤', back: 'culling', later: '禅院直毗人把家主的位子让给了伏黑惠，自己搬去温泉旅馆住。',
    d: '陀艮刚倒下，漏瑚就到了。禅院直毗人断了一条手臂，速度慢了一大半，漏瑚的手已经按在了他脸上。',
    ok: '禅院直毗人烧伤了半边身子，在家里躺了一个月，没有死。', no: '禅院直毗人被抬回禅院家，几天以后咽了气。遗嘱念完，禅院家为了家主的位子吵成了一团。',
    echo: { culling: '禅院直毗人还活着，禅院扇不敢公开对两个女儿下手。' } },
  { id: 'toge', n: '狗卷棘', stay: 1, tie: 'debt', who: 'toge', at: 'shibuya', s: 'A', lv: 11, t: 8, was: '在伏魔御厨子里丢掉左臂', go: '把狗卷棘拽出领域', flag: '保住了狗卷棘的手臂', now: '两只手都还在', back: 'culling', later: '狗卷棘学会了手语，跟人聊天方便了很多。',
    d: '宿傩在涩谷站前展开了伏魔御厨子。狗卷棘还在里面用咒言叫普通人往外跑，嗓子已经喊哑了。',
    ok: '狗卷棘被拽出了领域，两只手都还在。被他喊出来的人有三百多个。', no: '狗卷棘活了下来，丢了左臂。' },
  { id: 'todo', n: '东堂葵', stay: 1, tie: 'debt', who: 'todo', at: 'shibuya', s: 'A', lv: 12, t: 9, was: '砍掉左手，再也用不了不义游戏', go: '替东堂葵挡住真人', flag: '保住了东堂葵的左手', now: '还能拍手', back: 'culling', later: '东堂葵当上了高田酱握手会的安保，每场都站在最前面。',
    d: '真人抓住了东堂葵的左手，无为转变正顺着手腕往上走。东堂葵举起刀，准备把自己的手砍下来。',
    ok: '真人松开了手。东堂葵的左手肿了一圈，还能拍。', no: '东堂葵砍掉了自己的左手，从那以后再也用不了不义游戏。' },
  { id: 'girls2', brain: 1, n: '菜菜子和美美子', who: 'nanako', at: 'shibuya', s: 'ABC', lv: 12.5, t: 9, if: c => !['girls', 'geto', 'body', 'getoD'].some(x => lifeOk(c, x)), was: '跪着求宿傩，被当场切碎', go: '拉走菜菜子和美美子', flag: '从宿傩手里救下了菜菜子和美美子', now: '还在找夏油杰的身体', back: 'culling', later: '菜菜子和美美子给夏油杰修了一座墓，每年都去看他。',
    d: '菜菜子和美美子跪在宿傩面前，求他杀掉占着夏油杰身体的那个人。宿傩听完，让她们抬起头。',
    ok: '斩击落了空，两个女孩被带出了地铁站。她们说还要接着找回夏油杰的身体。', no: '宿傩说轮不到她们来命令他。两个女孩当场就被切碎了。' },
  { id: 'miwa', brain: 1, n: '三轮霞', stay: 1, tie: 'debt', who: 'miwa', at: 'shibuya', s: 'A', lv: 9, t: 6, talk: 1, say: ['你告诉她，她的刀以后还有用得上的地方。', '三轮霞说她总得做点什么，把你的手推开了。'], was: '立下束缚，从此不能再挥刀', go: '按住三轮霞的刀柄', flag: '没让三轮霞立下那道束缚', now: '还在练新阴流', later: '三轮霞当上了新阴流的师范，两个弟弟也跟着她学。',
    d: '三轮霞握着刀冲向羂索。她打算拿以后再也不挥刀作交换，砍出这辈子最快的一刀。',
    ok: '三轮霞被拦了下来，那道束缚没有立成。她跟着大家撤出了涩谷。', no: '羂索用手指夹住了刀刃，没有受伤。三轮霞从此再也不能用刀。' },
  { id: 'jogo', n: '漏瑚', who: 'jogo', at: 'shibuya', s: 'B', lv: 14.5, t: 11, was: '被宿傩的火烧成灰', go: '去找漏瑚', flag: '从宿傩的火里抢出了漏瑚', now: '在火山口里养身体', back: 'train', later: '漏瑚住进了富士山的火山口，每年都有登山的人说看见山顶在冒烟。',
    d: '漏瑚在跟宿傩比谁的火更强，半条街都烧化了。宿傩拉开了火焰做成的弓，对准了它。',
    ok: '漏瑚的身体烧没了，头被抢了出来。它泡在岩浆里，一个月就把身体长了回来。', no: '漏瑚被烧成了灰。宿傩说它在自己见过的咒灵里算强的，它听见了。' },
  { id: 'hanami', n: '花御', who: 'hanami', at: 'shibuya', s: 'B', lv: 14, t: 10, saw: ['s10'], was: '被五条悟按在墙上碾碎', go: '把花御从站台上拖走', flag: '从五条悟手里救下了花御', now: '躲在林子里', back: 'culling', later: '花御回到了它诞生的林子，那片林子每年都往外长一大圈。',
    d: '五条悟扯掉了花御眼睛里的两根树枝，把它按在站台的墙上，一寸一寸往里压。',
    ok: '花御丢下半边身子，钻进墙缝里的树根逃走了。', no: '花御被压碎在了墙上。' },
  { id: 'dagon', n: '陀艮', who: 'dagon', at: 'shibuya', s: 'B', lv: 12.5, t: 9, if: c => !lifeOk(c, 'toji'), was: '被降灵的伏黑甚尔捅穿', go: '去替陀艮解围', flag: '替陀艮解了围', now: '回到了海里', back: 'culling', later: '陀艮在海底结了新的茧，过几十年会再出来一次。',
    d: '有人从外面撬开了陀艮的领域，闯进来的是降灵的伏黑甚尔。他抢过游云，直奔陀艮的脑袋。',
    ok: '陀艮收起领域，顺着下水道游回了海里。', no: '游云磨尖的两头捅穿了陀艮的脑袋，沙滩和海水跟着一起消失了。' },
  { id: 'mahito', nb: { was: '被虎杖悠仁祓除', go: '从虎杖悠仁手里抢下真人', flag: '从虎杖悠仁手里抢下了真人', now: '换了一张脸躲着虎杖悠仁', d: '真人被虎杖悠仁打得满地爬，已经变不出新的样子了。虎杖握着拳头，一步一步走了过来。', no: '虎杖悠仁的拳头落了下去，真人散成了灰。' }, n: '真人', who: 'mahito', at: 'shibuya', s: 'B', lv: 13.5, t: 11, was: '被羂索收成咒灵球', go: '从羂索手里抢下真人', flag: '从羂索手里抢下了真人', now: '换了一张脸躲着羂索', back: 'culling', later: '真人换了一张脸，在一所大学里旁听哲学课。',
    d: c => inGeto(c) ? '真人被虎杖悠仁打得满地爬。羂索走到他面前，抬起手，要把他收成咒灵球。' : '真人被虎杖悠仁打得满地爬。羂索走到他面前，说只要把术式交出来，就放他一条生路。',
    ok: '真人把自己拆成了几十块，从下水道跑了。', no: c => inGeto(c) ? '真人被揉成了一颗黑色的球，羂索把他的术式抽了出来。' : '真人答应了羂索的束缚。术式一交出去，他的身体就散了，什么都没有剩下。' },
  { id: 'haruta', n: '重面春太', who: 'haruta', at: 'shibuya', s: 'B', lv: 9.5, t: 6, was: '被乱飞的斩击切成两截', go: '把重面春太拖进地铁站', flag: '捡回了重面春太的命', now: '回老家去了', later: '重面春太去北海道卖彩票，他自己从来不买。',
    d: '重面春太挨了七海建人三拳，攒下来的小奇迹快要用光了。宿傩和魔虚罗正在附近打，斩击到处乱飞。',
    ok: '重面春太被拖进了地铁站，捡回了一条命。', no: '一道乱飞的斩击把重面春太切成了两截。' },

  { id: 'yaga', n: '夜蛾正道', who: 'yaga', at: 'culling', s: 'AC', lv: 11, t: 10, talk: 1, say: ['你提前一天把处刑的消息递给了他。', '夜蛾正道说他走了，胖达就得替他顶罪，不肯动身。'], was: '被总监部处死', go: '送夜蛾正道出城', flag: '救下了夜蛾正道', now: '躲在天元的结界里', back: 'train', later: '夜蛾正道退休以后办了一个手工班，教附近的小孩做布偶。',
    d: '总监部说夜蛾正道唆使五条悟和夏油杰引起了涩谷事变，判了他死刑。乐岩寺嘉伸带人堵住了他，要他交出制作突变咒骸的方法。',
    ok: '夜蛾正道躲进了天元的结界，胖达守在入口，没有让一个人进去。', no: '夜蛾正道临死前把方法告诉了乐岩寺。胖达赶到的时候，他已经没有了呼吸。',
    echo: { train: '夜蛾正道托胖达带给你一本图纸，里面写着他做咒骸的全部心得。' } },
  { id: 'mai', n: '禅院真依', who: 'mai', at: 'culling', or: 'november', s: 'AC', lv: 11, t: 10, by: { naobito: 1.4 }, saw: ['c6', 'c4'], was: '把命留给真希', go: '闯进禅院家的咒灵坑', flag: '把真希和真依一起带出了禅院家', now: '在医院养伤', back: 'train', later: '真依在京都开了一间射击馆，真希每个月都去，枪法一直没有长进。',
    d: '禅院扇砍伤了自己的两个女儿，把她们扔进了关咒灵的坑。真依抱着昏过去的真希，打算把自己的命也给她。',
    ok: '真希和真依都被救了出来。真依住了三个星期的院，真希把病房当成了训练场。', no: '真依给真希留下一把刀，死在了坑里。真希提着那把刀走出来，一夜之间灭掉了禅院家。' },
  { id: 'tsumiki', n: '伏黑津美纪', who: 'tsumiki', at: 'culling', s: 'AC', lv: 13, t: 12, by: { hana: .8 }, saw: ['c14'], was: '被万占着身体，死在宿傩手里', go: '去找伏黑津美纪', flag: '把津美纪的身体抢了回来', now: '回到了自己的身体里', back: 'train', later: '伏黑津美纪回去把高中念完了，每天早上给惠做便当。',
    d: '伏黑津美纪醒了过来，看上去和从前一样。她进了结界以后才露出真面目，占着她身体的是千年前的术师万。',
    ok: '天使的光照了一整夜，把万从津美纪的身体里赶了出去。津美纪醒过来，先问惠在哪里。', no: '宿傩杀死了万，津美纪也没有活下来。伏黑惠从那以后不再抵抗宿傩。',
    echo: { shinjuku: '伏黑惠知道姐姐还活着，一直在宿傩身体里跟他抢手脚。宿傩出手比平时慢了一些。' } },
  { id: 'hana', n: '来栖华', stay: 1, who: 'hana', at: 'culling', s: 'AC', lv: 12.5, t: 11, was: '被宿傩咬掉一条手臂', go: '拽住来栖华', flag: '保住了来栖华的手臂', now: '两条手臂都在', back: 'train', later: '来栖华和天使去各地找受肉的人，愿意回去的就送他们回去。',
    d: '宿傩顶着伏黑惠的脸向来栖华道谢，来栖华信了，飞过去抱住了他。宿傩张开了嘴。',
    ok: '来栖华被撞开，宿傩咬了个空。她收起翅膀落到了地上，两条手臂都在。', no: '宿傩咬掉了来栖华的一条手臂，她从高处摔了下去，在医院躺到了决战那天。',
    echo: { shinjuku: '来栖华赶到了新宿，天使的光照在宿傩身上，他的伤口长得很慢。' } },
  { id: 'yuki', n: '九十九由基', who: 'yuki', at: 'culling', s: 'A', lv: 14.5, t: 12, was: '把自己变成黑洞，还是没有带走羂索', go: '下到薨星宫去', flag: '九十九由基活了下来，天元没有被带走', now: '守着薨星宫', later: '九十九由基骑着摩托又出了国，每到一个地方就寄一张明信片回来。',
    d: '羂索走下薨星宫的台阶，来带走天元。胀相已经倒下，九十九由基打算把自己变成黑洞，跟羂索同归于尽。',
    ok: '九十九由基没有用上最后那一招，羂索放弃天元，退了出去。', no: '九十九由基变成了黑洞，薨星宫塌了一半。羂索用反重力挡了下来，带走了天元。' },
  { id: 'naoya', n: '禅院直哉', who: 'naoya', at: 'culling', or: 'november', s: 'AB', lv: 10, t: 7, if: c => !lifeOk(c, 'mai'), saw: ['c4'], was: '死在走廊里，变成咒灵回来', go: '把禅院直哉拖出走廊', flag: '把禅院直哉拖出了禅院家', now: '在医院里躺着', back: 'train', later: '禅院直哉一个人住在空了的禅院家，每天早上自己扫院子。',
    d: '禅院直哉被真希打得站不起来，在走廊里往外爬。真希的母亲拿着一把菜刀跟在他后面。',
    ok: '禅院直哉被拖出了禅院家，在医院住了两个月。', no: '禅院直哉背上挨了一刀，死在了走廊里。几天以后，他变成咒灵出现在了樱岛。' },

  { id: 'plan', n: '五条悟', stay: 1, who: 'gojo', at: 'train', s: 'A', lv: 11, t: 9, talk: 1, say: ['你把道理讲了一遍又一遍，他被你念得受不了。', '你劝了整整一个下午。'], soft: 1, quiet: 1, was: '一个人去打宿傩', go: '劝五条悟带上别人', now: '答应让人在旁边接应',
    d: '五条悟打算一个人去对付宿傩。乙骨忧太说想一起去，他没有答应。',
    ok: '五条悟答应让乙骨忧太和家入硝子在附近待命，出了事马上接应。', no: '五条悟说人多了他放不开手脚，还是决定一个人去。' },

  { id: 'gojo24', n: '五条悟', who: 'gojo', at: 'shinjuku', s: 'AC', lv: 16, t: 13, by: { plan: 2 }, saw: ['x2', 'x14'], was: '被宿傩一刀切成两半', go: '去接住五条悟', flag: '从宿傩刀下救回了五条悟', now: '活了下来', later: '五条悟还在高专教一年级，每次出差都要迟到两天，带回来一大堆点心。',
    d: '宿傩学会了把空间一起切开的斩击，五条悟被拦腰砍断，倒在了街道中间。',
    ok: '家入硝子和乙骨忧太用反转术式把五条悟接了回去。他昏迷了九天，第十天自己走出了病房。', no: '五条悟没有再醒过来。' },
  { id: 'kashimo24', game: 1, n: '鹿紫云一', who: 'kashimo', at: 'shinjuku', s: 'AC', lv: 14.5, t: 11, saw: ['x2', 'x14', 'x1a'], was: '用掉幻兽琥珀，死在宿傩手里', go: '把鹿紫云一从坑里拖出来', flag: '让鹿紫云一活过了新宿', now: '老了三十岁，命还在', later: '鹿紫云一到处找人打架，现在有输有赢，他觉得这样更有意思。',
    d: '鹿紫云一开了幻兽琥珀。这个术式一辈子只能用一次，用完身体就会垮掉，宿傩变回四条手臂的样子等着他。',
    ok: '鹿紫云一被人从坑里拖了出来，身体老了三十岁，命还在。', no: '鹿紫云一化成的雷被宿傩斩成了几段，散在了半空。' },
  { id: 'choso24', n: '胀相', who: 'choso', at: 'shinjuku', s: 'AC', lv: 13, t: 11, saw: ['x2', 'x14'], by: { bros: .8 }, was: '替虎杖悠仁挡下宿傩的火，烧成灰', go: '替胀相挡住那道火', flag: '从宿傩的火里救出了胀相', now: '和虎杖悠仁住在一起', later: '胀相和虎杖悠仁住在了一起，每天给他做三顿饭。',
    d: '宿傩朝虎杖悠仁射出了火焰。胀相挡在弟弟前面，用血撑着，身上已经烧着了。',
    ok: '胀相的背烧伤了一大片，家入硝子保住了他的命。', no: '胀相替虎杖悠仁挡下了火，自己烧成了灰。' },
  { id: 'uraume24', n: '里梅', who: 'uraume', at: 'shinjuku', s: 'B', lv: 12.5, t: 11, talk: 1, say: ['你跟里梅说，留在这里也等不回宿傩。', '里梅像是没有听见你说话。'], if: c => !c.st.flags.includes('让两面宿傩活到了最后'), was: '留在新宿，再也没有出来', go: '去带里梅走', flag: '把里梅带出了新宿', now: '换了个地方过日子', later: '里梅在京都开了一家料理店，一天只接待一桌客人。',
    d: '宿傩死了。里梅守在他倒下的地方，雪越下越大，虎杖悠仁他们正朝这边走过来。',
    ok: '里梅站了起来，跟着你离开了新宿。', no: '里梅说哪里也不去。高专的人赶到的时候，地上剩下一层没有化的冰。' },
  { id: 'kenjaku24', brain: 1, n: '羂索', who: 'kenjaku', at: 'shinjuku', s: 'B', lv: 14, t: 11, not: ['x7'], was: '被乙骨忧太砍掉脑袋', go: '去剧场提醒羂索', flag: '保住了羂索的脑袋', now: '又换了一具身体', later: '羂索又换了一具身体，没有人知道他现在长什么样。',
    d: '羂索正在和高羽史彦演漫才，乙骨忧太提着刀绕到了他背后。',
    ok: '乙骨忧太的刀砍偏了，羂索捂着脖子从后门离开。', no: '乙骨忧太砍下了羂索的头。' },

  /* 古代 */
  { id: 'fusa', n: '藤原房前', at: 'nara1', s: 'AC', lv: 7, t: 7, was: '和三个兄弟一样死于天花', go: '去藤原家看看房前', flag: '从疫鬼手里救下了藤原房前', now: '病好了，脸上留了一片麻子', later: '藤原房前活到了七十多岁，他立下家规，子孙见了术师都要行礼。',
    d: '藤原家四兄弟里，最先病倒的是房前。家里人都躲了出去，床边蹲着一只疫鬼，正往他脸上吹气。',
    ok: '房前脸上留下了一片麻子，病好了。他这一支后来成了藤原北家。', no: '房前死在了四月，三个兄弟也没有撑过这一年。',
    echo: { nara2: '藤原房前派人给你送来了大佛开眼那天的请帖，座位排在很靠前的地方。' } },
  { id: 'hoshi', n: '头一个星浆体', at: 'nara2', s: 'AC', lv: 8, t: 8, talk: 1, say: ['你半夜坐到姑娘门口，告诉她难波有船。', '你劝了半夜，姑娘说她要是走了，天元就会死，不肯跟你走。'], soft: 1, kin: ['tengen'], was: '和天元融为一体', go: '去见那个姑娘', flag: '放走了天元的头一个星浆体', now: '去了难波', later: '姑娘在难波卖鱼为生，活到了八十岁。',
    d: '天元的身体撑不了多久，周围的人替他找来了一个姑娘，说两个人融为一体，他就能重新变回原样。姑娘哭了一夜，没有人问过她愿不愿意。',
    ok: '姑娘坐船去了难波。天元知道以后，没有让人去追。', no: '第二天，天元的身体恢复了原样，那个姑娘不见了。' },
  { id: 'genin', n: '罗生门下的下人', at: 'heian1', s: 'AC', lv: 4.5, t: 5, talk: 1, say: ['你把他拉到路边的粥摊坐下。', '你跟他说了半天的话，他一直盯着楼上的亮光看。'], soft: 1, easy: 1, was: '抢走老太婆的衣服，去做强盗', go: '请他吃一碗热粥', flag: '没让罗生门下的下人做强盗', now: '跟着你挑行李、喂马', later: '那个下人后来在罗生门底下开了一间粥铺。',
    d: '罗生门底下坐着一个被主人赶出来的下人。他身上没有钱，正在犹豫是饿死还是去做强盗，楼上有个老太婆在拔死人的头发。',
    ok: '下人吃了两碗粥，第二天就跟着你走了，替你挑行李、喂马。', no: '下人抢走了老太婆的衣服，跑进了夜里。',
    echo: { heian2: '从罗生门跟着你的那个下人听说要讨伐宿傩，把行李收拾好，说什么也要跟你一起去。' } },
  { id: 'uro', n: '乌鹭亨子', who: 'uro', at: 'heian2', s: 'AC', lv: 11, t: 9, talk: 1, say: ['你连夜把藤原家的打算告诉了她。', '乌鹭亨子不信藤原家会这样对她。'], was: '替藤原家顶罪，被处死', go: '去给乌鹭亨子报信', flag: '替乌鹭亨子躲过了藤原家的刀', now: '逃出了平安京', later: '乌鹭亨子在陆奥的山里住了下来，一辈子没有再替人卖命。',
    d: '讨伐宿傩的队伍死伤惨重，藤原家要找人担罪，挑中了日月星进队的乌鹭亨子。官府的人已经到了她家门口。',
    ok: '乌鹭亨子连夜离开了平安京，藤原家对外说她死在了山里。', no: '乌鹭亨子被处死了。行刑的前一天夜里，羂索去牢里见过她，问她想不想在一千年以后再活一回。' },
  { id: 'yorozu', n: '万', who: 'yorozu', at: 'heian3', saw: ['e14'], s: 'ABC', lv: 12.5, t: 10, was: '扑到宿傩身上，死在大殿里', go: '把万拽出大殿', flag: '把万从新尝祭上拽了出来', now: '回会津去了', later: '万回到会津，接着研究她的虫铠。',
    d: '万冲进大殿，扑到了宿傩身上。里梅脸色都变了，满屋子的冰刃对准了她的后背。',
    ok: '万被人拽出了大殿，冰刃扎进了柱子里。她的背上只划了一道口子。', no: '里梅的冰和宿傩的斩击一起落到万身上，她死在了大殿中间。等人都散了以后，是羂索把她的遗体带走的。' },
  { id: 'heads', n: '两位家主', who: 'gojoE', with: ['zeninE'], at: 'edo1', s: 'AC', lv: 13, t: 11, not: ['d1'], was: '在御前比武里同归于尽', go: '冲进场子里拉开两位家主', flag: '救下了御前比武的两位家主', now: '住在同一间屋子里养伤', back: 'edo2', later: '两位家主年年约在一起下棋，两家的小辈也跟着走动了起来。',
    d: '禅院家主把魔虚罗叫了出来，五条家主的无下限被劈开了。两个人都已经站不稳，谁也不肯认输。',
    ok: '两位家主都活了下来，躺在同一间屋子里养了半年的伤。', no: '两位家主同归于尽，五条家和禅院家从此结了仇。' },
  { id: 'mine', n: '矿山底下的人', at: 'edo2', s: 'AC', lv: 7, t: 6, saw: ['d9'], was: '被埋在塌掉的矿山里', go: '下矿山救人', flag: '从矿山底下背出了十一个人', now: '回家种地去了', later: '从矿山里出来的人在洞口立了一块碑，上面刻着你的名字。',
    d: '矿山塌了三天，底下还有人在敲石头。藩主嫌里面怨气太重，已经下令封洞。',
    ok: '有十一个人被背了出来，最小的那个才九岁。', no: '敲石头的声音在第五天停了，藩主让人把洞口填上了。' },
  { id: 'youth', n: '推荐信上的年轻人', at: 'edo3', s: 'ABC', lv: 10.5, t: 7, talk: 1, say: ['你教了年轻人怎么躲过那头一道雷。', '年轻人说他等这一天等了三年，让你别拦他。'], was: '死在鹿紫云一的雷底下', go: '替那个年轻人挡一下', flag: '从鹿紫云一的雷底下拉回了一个年轻人', now: '回老家练刀去了', later: '那个年轻人后来开了一间道场，收了上百个徒弟。',
    d: '羂索的推荐信上除了你，还有一个刚满二十岁的年轻人。他在雨里等鹿紫云一，握刀的手抖个不停。',
    ok: '年轻人断了一根锁骨，鹿紫云一让他过二十年再来。', no: '年轻人挨了一道雷，再也没有起来。' },
  { id: 'mother', n: '九相图的母亲', at: 'meiji1', s: 'AC', lv: 10.5, t: 9, was: '被关进寺院，再也没有出来', go: '半夜翻进那座寺院', flag: '从加茂宪伦的寺院里救出了九相图的母亲', now: '住在海边的渔村', later: '九相图的母亲在渔村住了三十年，每年七月都放九盏河灯。',
    d: '那个女人怀上了第九个孩子。加茂宪伦把她锁在正殿里，吩咐下人今晚不要靠近。',
    ok: '女人被背下了山，住进了海边的渔村。', no: '寺院的灯再也没有亮过，加茂宪伦带走了九只罐子。' },
  { id: 'nine', n: '九个孩子', stay: 1, tie: 'debt', who: 'choso', at: 'meiji2', s: 'AC', lv: 8, t: 8, talk: 1, say: ['你把九个孩子的来历讲给看守听，他听完半天没有说话。', '你去跟看守商量，他说上面有规矩，一盏灯都不许点。'], soft: 1, kin: ['tengen'], was: '被编上号，关进忌库', go: '给九个孩子留一盏灯', flag: '给忌库里的九个孩子留了一盏灯', now: '每天都有人陪他们说话', later: '胀相醒过来以后，还记得当年有人天天跟他们说话。',
    d: '九只罐子今晚就要送进忌库。最大的那个孩子隔着玻璃，动了一下手指。',
    ok: '忌库里给他们留了一盏灯，看守每天都会进去陪他们说几句话。', no: '九只罐子贴上封条，在黑暗里放了一百五十年。' },

  /* 2086年 */
  { id: 'panda86', n: '胖达', stay: 1, tie: 'debt', who: 'panda86', at: 'modulo1', s: 'AC', lv: 8, t: 7, talk: 1, say: ['你在总监部磨了三天，把话都说尽了。', '你在总监部磨了三天，他们翻来覆去就是那一句不行。'], soft: 1, was: '独自守着忌库', go: '替胖达去总监部说情', flag: '把胖达从忌库里带了出来', now: '搬到了外面住', later: '胖达搬到了虎杖悠仁隔壁，两个人每天早上一起去公园散步。',
    d: '胖达在忌库里待了几十年，毛都褪了色。总监部不许它出门，怕船上的人看见。',
    ok: '总监部收回了禁令，胖达走出忌库，在太阳底下睡了一下午。', no: '总监部没有同意。胖达隔着门说没关系，让你下回带几本漫画来。' },
  { id: 'yuka', n: '乙骨忧花', stay: 1, who: 'yuka', at: 'modulo2', s: 'AC', lv: 11, t: 10, talk: 1, say: ['你跟她说，哥哥总有一天会知道。', '你劝了她很久，她笑着岔开了话。'], soft: 1, kin: ['maru', 'tsurugi'], was: '在半年以内病死', go: '替乙骨忧花找大夫', flag: '治好了乙骨忧花的病', now: '手术很顺利', later: '乙骨忧花当上了医生，在船上的诊所上班。',
    d: '乙骨忧花脑子里长了瘤，反转术式治不了，医生说最多还有半年。她没有告诉哥哥。',
    ok: '玛鲁请来了船上的医生，手术做了七个小时，瘤拿掉了。', no: '忧花不肯去医院，第二天照常去了训练场。' },
  { id: 'yuji86', n: '虎杖悠仁', who: 'yuji86', at: 'modulo3', s: 'ABC', lv: 12, t: 12, talk: 1, say: ['你跟他说，外面还有人等着吃他做的肉丸。', '你陪他坐了一下午，他听完还是摇了摇头。'], soft: 1, was: '把自己做成咒物，睡进忌库', go: '劝虎杖悠仁留下来', flag: '让虎杖悠仁留在了外面', now: '开了一家火锅店', later: '虎杖悠仁的火锅店每星期三休息，他会去给老朋友们扫墓。',
    d: '虎杖悠仁活了八十多年，认识的人一个接一个去世了。他准备把自己做成咒物，睡进忌库，等世界再出事的时候醒过来。',
    ok: '虎杖悠仁撤回了申请，搬出高专，开了一家肉丸火锅店。', no: '虎杖悠仁交代完后事，走进了忌库。' },
];
const LIFE = Object.fromEntries(LIVES.map(f => [f.id, f]));
// 这个人的命改过来了没有。主线里亲手打赢的那几场也算
// 救下来过的人，后来又让别人得了手，就不算还在（plans.js 里的那些事）
const UNDO = { geto: ['geto_h', 'geto_h2'], getoD: ['geto_u'], riko: ['riko2', 'riko_h'], mai: ['mai2'], geto_h: ['geto_h2'], riko2: ['riko_h'] }, undone = (c, id) => !!UNDO[id]?.some(k => c.st.life?.[k] === 'no');
const lifeOk = (c, id) => { const F = LIFE[id], st = c.st; return !!st && !undone(c, id) && (st.life?.[id] === 'ok' || !!F.flag && st.flags.includes(F.flag)); }, lifeAt = (c, F, at) => F.plan ? c.st.mind?.[F.id] === at : F.at === at || F.or === at;
// 在这个节点里没能救下来的人，往后这段日子就见不着了
const lostNow = (c, id) => { const st = c.st, at = st.path[st.i]; return LIVES.some(F => lifeAt(c, F, at) && !F.stay && st.life?.[F.id] === 'no' && (F.who === id || !!F.with?.includes(id))); };
// 古代死了的人，那一辈子里就见不着了。被羂索做成咒物的，要等到死灭回游才会再站起来
const goneOld = (c, id) => !!NODES[c.st.path[c.st.i]]?.old && LIVES.some(F => F.who === id && !F.stay && c.st.life?.[F.id] === 'no' && NODES[F.at]?.old);
// 已经死了的人，平时的小事里也不会再出现
const BURIED = 'riko kuroi toji haibara getoD junpei nagi mecha nanami nobara naobito jogo hanami dagon mahito haruta yaga mai tsumiki yuki naoya girls2 riko2 geto_h geto_h2 riko_h geto_u mai2 gojo24 kashimo24 choso24'.split(' '), buried = (c, id) => BURIED.some(k => c.st.life?.[k] === 'no' && LIFE[k].who === id) || longGone(c, id);
// 原著里到了这时候已经不在的人，你没有改掉他的命，就算你没有听说，他也不在了。那件大事根本没有发生的，不算
const longGone = (c, id) => { const at = orderOf(c.st.path[c.st.i]); return at >= 0 && LIVES.some(F => F.who === id && !F.plan && BURIED.includes(F.id) && orderOf(F.at) >= 0 && orderOf(F.at) < at && !lifeOk(c, F.id) && (!F.if || F.if(c)) && !(F.at === 'culling' && c.st.calm) && !(F.at === 'parade' && c.st.path.includes('eve17'))); };
// 人物关系里标出来：剧情里已经死了的人。昏迷、受伤、断了手的都还在
const passed = (c, id) => BURIED.some(k => c.st.life?.[k] === 'no' && LIFE[k].who === id && !STILL_HERE.has(k));
// 没管成的这些事，人都还在，结局里不能说成没能救下来。虎杖悠仁那回自己又活了过来，真希跟真依一起出了禅院家也就不用再提推荐信
const STILL_HERE = new Set(['toji0', 'girls', 'maki2', 'body', 'hakari', 'mole', 'nobara', 'gojo', 'toge', 'todo', 'miwa', 'hana', 'plan', 'genin', 'nine', 'panda86', 'yuji86']), moot = (c, id) => id === 'yujiF' || id === 'maki2' && lifeOk(c, 'mai');
const saved = c => LIVES.filter(F => lifeOk(c, F.id));
// 同一站里有先有后的几件事，按发生的先后排。去管后面那一件，前面还没有管的就照原来的路走了
const TURNS = { plasma: 'kuroi riko toji', geto: 'haibara girls geto', parade: 'getoD body', finger: 'okazaki yujiF', mahito: 'nagi junpei', bridge: 'bros mecha', culling: 'yaga mai naoya yuki hana tsumiki', november: 'mai naoya', shinjuku: 'gojo24 kashimo24 kenjaku24 choso24 uraume24' };
const turnAt = (c, id) => (TURNS[c.st.path[c.st.i]] || '').split(' ').indexOf(id), byTurn = (c, L) => L.map((F, i) => [turnAt(c, F.id), i, F]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
const before = (c, id) => { const k = turnAt(c, id); return k < 1 ? [] : riskNow(c).filter(F => { const i = turnAt(c, F.id); return i >= 0 && i < k; }); };
// 咒灵只会去管同类，还有跟它有交情的人。刚从古代醒过来的人谁都不认识，只管得了见过面的人。毫不知情的人管不到术师那边的事，除非是街坊邻居出了事，或者当事人跟你有交情，或者你正跟着他们走。看不见咒灵的时候，只管得了人对人做的事
const OPEN_TO_ALL = new Set('fusa genin hoshi mother mine daiku youth nine girls nagi junpei okazaki kanamori sendai tunnel fisher shrine'.split(' ')), PLAIN_EYES = new Set('genin hoshi mother nine girls'.split(' '));
const inReach = (c, F) => c.kind?.id === 'curse' ? [F.who, ...(F.with || []), ...(F.kin || [])].some(q => q && (KIN.has(q) || NOT_MAN.has(q) || good(c, q))) : !(c.st.path[c.st.i] === 'shinjuku' && ['x8', 'x9', 'xx1'].some(x => c.st.seen['ev_' + x])) && !(c.st.reborn && ['culling', 'november'].includes(c.st.path[c.st.i]) && ![F.who, ...(F.with || []), ...(F.kin || [])].some(q => q && c.st.rel[q])) && (c.branch?.id !== 'none' || c.kind?.id !== 'human' || !!c.art || c.st.side === 'B' || (sees(c) || PLAIN_EYES.has(F.id)) && (OPEN_TO_ALL.has(F.id) || c.st.camp === 'guard' && F.at === 'plasma' || !!c.known?.includes(F.id) || [F.who, ...(F.kin || [])].some(q => q && good(c, q))));
// 管不到的事，认识的人会听说，不认识的就一直不知道
const hears = (c, F) => inReach(c, F) || !!(F.who && c.st.rel[F.who]);
// 眼下这个节点还有谁会出事。认识的人排前面，最多列五个
function atRisk(c, all) {
  const st = c.st, at = st.path[st.i], L = byTurn(c, LIVES.filter(F => lifeAt(c, F, at) && !(F.brain && noBrain(c)) && !(F.game && st.calm) && F.s.includes(st.side) && !st.life?.[F.id] && !lifeOk(c, F.id) && !F.not?.some(x => st.seen['won_' + x]) && !F.saw?.some(x => st.seen['ev_' + x]) && (!F.if || F.if(c)))).map(F => lifeFor(c, F));
  if (all || L.length < 6) return L; const pick = some(c, L.map(F => ({ F, w: (F.who && good(c, F.who) ? 6 : 1) * (F.who && c.st.rel[F.who] && !good(c, F.who) ? .5 : 1) * F.t })), 5).map(o => o.F); return L.filter(F => pick.includes(F));
}
// 羂索不在了，有几个人的事要换一种说法
// 跟着夏油杰下到薨星宫的那一回，黑井美里留在了电梯口，打完了才回得去找她
const KUROI_UP = { lv: 7, was: '流干了血，死在电梯口', go: '背黑井美里上去找家入硝子', d: '黑井美里送到电梯口就停了下来，一个人替你们挡后面。伏黑甚尔是从她身上跨过去追下来的，她躺在血里，还有一口气。', ok: '家入硝子缝了一整夜。黑井美里断了一条胳膊，命保住了，她醒过来头一件事就是打听理子在哪里。', no: '你们回到电梯口的时候，黑井美里已经没有了呼吸，那根拖把断成了两截。' };
const lifeFor = (c, F) => F.id === 'kuroi' && (c.st.seen.ev_p14 || c.st.seen.ev_p13 && !c.st.seen.won_p13) ? { ...F, ...KUROI_UP } : F.id === 'mahito' && !noBrain(c) && !inGeto(c) ? { ...F, was: '被羂索拿走术式' } : F.nb && (noBrain(c)) ? { ...F, ...F.nb } : F;
const sayOf = (c, x) => typeof x === 'function' ? x(c) : x, sceneOf = (c, F) => sayOf(c, F.d);

/* ---------- 派谁去 ---------- */
// 先前救下的人、和当事人的交情都会让这一回更容易。与幸吉活着，涩谷那一晚处处都能抢先一步
const leadOf = (c, F) => sum(Object.keys(F.by || {}).filter(x => lifeOk(c, x)).map(x => F.by[x])) + (F.who && good(c, F.who) || (F.kin || []).some(x => good(c, x)) ? .7 : 0) + (F.at === 'shibuya' && F.s !== 'B' && lifeOk(c, 'mecha') ? .6 : 0) + (c.known?.includes(F.id) ? 1 : 0) + (c.st.seen.won_xa3 && /^geto_[hu]$/.test(F.id) ? 1.2 : 0) + .7 * nightPush(c, F.id);
const chance = (c, F, L, top) => clamp(1 / (1 + Math.exp(-(L + leadOf(c, F) - F.lv) / 1.3)), .03, top);
// 要去拦的就是这些人，不能托他们自己去
const VS = { toji0: 'naobito', riko: 'toji', kuroi: 'toji', toji: 'gojo', getoD: 'gojo', body: 'kenjaku', yujiF: 'sukuna', nagi: 'kenjaku mahito', junpei: 'mahito', guards: 'mahito', mecha: 'mahito kenjaku', bros: 'yuji megumi nobara', nanami: 'mahito', nobara: 'mahito', gojo: 'kenjaku mahito jogo hanami', naobito: 'jogo', toge: 'sukuna', todo: 'mahito', girls2: 'sukuna', jogo: 'sukuna', hanami: 'gojo', dagon: 'toji', mahito: 'kenjaku', yaga: 'gakuganji', mai: 'naoya naobito', tsumiki: 'yorozu sukuna', hana: 'sukuna', yuki: 'kenjaku', naoya: 'maki', gojo24: 'sukuna', kashimo24: 'sukuna', choso24: 'sukuna', kenjaku24: 'yuta', yorozu: 'sukuna uraume', mother: 'kenjaku', youth: 'kashimo kenjaku', hoshi: 'tengen', nine: 'kenjaku', mole: 'kenjaku mahito', miwa: 'kenjaku' };
// 当时就在场的，或者正好脱不开身的，也托不了
const THERE = { riko: 'gojo geto kuroi', kuroi: 'gojo riko', haibara: 'nanami', girls: 'geto', hakari: 'gojo yuta maki toge panda', getoD: 'yuta maki toge panda', body: 'geto', yujiF: 'gojo megumi nobara', okazaki: 'gojo yuji megumi nobara', north: 'gojo', nagi: 'junpei', junpei: 'yuji', guards: 'gojo yuji todo megumi maki kamoN', mecha: 'gojo', nanami: 'maki', nobara: 'maki', naobito: 'maki nanami megumi', toge: 'maki', todo: 'yuji maki', girls2: 'geto maki', miwa: 'maki', jogo: 'maki', mahito: 'yuji todo maki', haruta: 'nanami maki', mai: 'maki', tsumiki: 'megumi', hana: 'megumi yuji', yuki: 'choso tengen', choso24: 'yuji', uraume24: 'yuji', kenjaku24: 'takaba', megu: 'toji', mai2: 'maki naoya', bath: 'utahime', hotta: 'toji', kanamori: 'geto', war17: 'gojo maki toge panda', war17b: 'gojo yuta', sendai: 'mahito', tunnel: 'mahito', fisher: 'gojo dagon jogo', shrine: 'jogo' };
// 特级咒灵和宿傩那边的，只肯帮自己人，不会去救人
const OWN_KIND = new Set(['jogo', 'hanami', 'dagon', 'mahito', 'uraume', 'sukuna', 'haruta', 'juzo']);
// 去帮忙的熟人：不能是自己也正在出事的那几个
function helper(c, F, talk) {
  const busy = new Set([...atRisk(c, 1).flatMap(x => [x.who, ...(x.with || [])]), F.who, 'kenjaku', ...`${VS[F.id] || ''} ${THERE[F.id] || ''}`.split(' ')]);
  // 宿傩占着虎杖悠仁身体的那一段，托不了他
  if (nightOn(c) && c.st.night.k === 2 && sukUp(c)) busy.add('yuji');
  return castOf(c).filter(id => good(c, id) && !busy.has(id) && !(OWN_KIND.has(id) && !OWN_KIND.has(F.who)) && !(nightOn(c) && c.st.night.out.includes(id)) && !tiedUp(c, id) && !isKid(c, id) && (talk || !HAND[id] && canFight(c, id))).map(id => ({ id, L: Math.min(allyLv(c, id), c.power + 3) - .6 + .4 * (c.st.rel[id].lv - 1) })).sort((a, b) => b.L - a.L)[0];
}
function waysOf(c, F) {
  if (!inReach(c, F)) return [];
  const st = c.st, H = st.hands, out = [], pct = p => Math.round(p * 100) + '%', r = F.who && st.rel[F.who], here1 = H.me && !F.away?.(c), add = (id, n, go, p, t, x) => out.push({ id, n, go, p, t, w: 1 + p * 9, h: `${pct(p)}能成${x || ''}`, ...(id === 'me' ? { me: 1 } : {}) });
  const kin = (F.kin || []).some(x => good(c, x)), near = r && BOND[r.k].g ? r.lv : 0;
  if (F.soft) {
    if (here1) add('talk', '自己去说', '自己去说', clamp((F.easy ? .62 : .3) + .03 * (c.power - F.lv) + (near ? .12 + .13 * near : kin ? .15 : 0) + .07 * leadOf(c, F), .08, .9), 9, near ? '，他信得过你' : '');
    if (H.pal) { const q = helper(c, F, 1); if (q) add('p' + q.id, '托' + WHO[q.id].n.slice(0, 5), `托${WHO[q.id].n}去说`, clamp(.24 + .1 * st.rel[q.id].lv + (F.easy ? .3 : 0) + .07 * leadOf(c, F), .08, .8), 7); }
    return out;
  }
  const duel = nightOn(c) && here1 && nightDuel(c, F); if (duel) out.push({ id: 'fight', n: '正面打一场', go: '正面打一场', p: chance(c, F, c.power, .9), t: 12, w: 6, ev: duel, h: '打赢了人就救下来了' });
  if (here1 && !st.hurt) add('me', '自己去', '自己去', chance(c, F, c.power, .94), 10, F.lv > c.power - 1.5 ? '，你可能会受伤' : '');
  // 嘴上劝得动几分，看你们熟不熟
  if (here1 && F.talk) add('talk', '提前说动', '提前把话说清楚', clamp((near ? .3 + .15 * near : kin ? .42 : .14) + .07 * leadOf(c, F), .05, .85), 7, near ? '，他信得过你' : kin ? '' : '，你们还不熟');
  for (const d of dollsOut(c)) if (!H.doll.includes(d.u)) add('d' + d.u, '派' + d.n, `让${d.n}去`, chance(c, F, dollLv(c, d) - .4, .8), 6, '，没成的话它可能会散架');
  if (H.pal) { const q = helper(c, F); if (q) add('p' + q.id, '托' + WHO[q.id].n.slice(0, 5), `托${WHO[q.id].n}去`, chance(c, F, q.L, .85), 8); }
  return out;
}
const riskNow = c => { const st = c.st, L = atRisk(c, 1).map(F => F.id); return (st.risk || []).filter(id => L.includes(id)).map(id => lifeFor(c, LIFE[id])); };
const handsLeft = c => { const H = c.st.hands; return !!H && (H.me && (!c.st.hurt || riskNow(c).some(F => F.talk)) || dollsOut(c).some(d => !H.doll.includes(d.u)) || H.pal); };
const openLives = c => riskNow(c).filter(F => !c.st.tried?.includes(F.id) && waysOf(c, F).length);

/* ---------- 伸手 ---------- */
function meddleStep(c) {
  const st = c.st, O = openLives(c), L = O.map(F => { const W = waysOf(c, F), best = W.reduce((a, b) => b.p > a.p ? b : a), B = before(c, F.id).filter(x => O.some(y => y.id === x.id)); return { id: F.id, n: F.n, s: F.n.slice(0, 7), go: F.go, t: F.t, w: 2 + 8 * best.p, h: `${F.plan ? `没有人管的话，${F.n}会` : `${F.n}原本会`}${F.was}。${best.go}有${Math.round(best.p * 100)}%能成${c.known?.includes(F.id) ? '，上一世你见过这件事' : ''}${B.length ? `。这件事发生得晚，去管它就来不及救${B.map(x => x.n).join('和')}了` : ''}` }; });
  L.push({ id: '-', n: '不再插手', go: '不再插手', t: 3, w: 4, h: '剩下的人照原来的路走' });
  return { key: 'meddle', head: st.pre ? '轮到你之前' : st.tried?.length ? '还来得及管谁' : '还有人要出事', title: '还来得及管谁', btn: '看看还有谁要出事', ms: .6, ask: '', list: L, pick: L, askPick: st.tried?.length ? '你手上还腾得出人，还要管谁？' : (st.pre ? '他们都排在你前面，等你上场就晚了。' : `${here(c).n}这边还有人会出事，`) + (dollsOut(c).length || castOf(c).some(id => good(c, id) && !HAND[id]) ? '你可以自己去，也可以派人去。' : '你一个人只来得及管一个。'), put: o => { if (o.id === '-') return settleLives(c); st.whose = o.id; const k = 'sc_' + o.id; if (!st.seen[k]) { st.seen[k] = 1; jot(c, (st.tried?.length ? '' : '另一头，') + sceneOf(c, lifeFor(c, LIFE[o.id]))); } st.ph = 'how'; } };
}
function howStep(c) {
  const st = c.st, F = lifeFor(c, LIFE[st.whose]), W = waysOf(c, F), L = [...W, { id: '<', n: '先管别人', go: '先看看别人', t: 3, w: .2, h: '' }];
  // 先前能托的人现在不能托了，一个办法都没有就回去看别的
  if (!W.length && nightOn(c)) { st.ph = 'night'; return storyNext(c); }
  if (!W.length) { st.ph = 'meddle'; if (!openLives(c).length) settleLives(c); return storyNext(c); }
  return { key: 'how', head: F.n, title: F.n, btn: '怎么办', ms: .5, ask: '', list: W, pick: L, askPick: sceneOf(c, F), put: o => { if (nightOn(c) && nightWay(c, F, o)) return; if (o.id === '<') { st.ph = 'meddle'; return; } st.way = o.id; st.odds = o.p; const H = st.hands; if (o.id === 'me' || o.id === 'talk') H.me = 0; else if (o.id[0] === 'd') H.doll.push(+o.id.slice(1)); else H.pal = 0; (st.tried ||= []).push(F.id); st.ph = 'fatal';
    // 去管这一件，比它早的那几件就照原来的路走了，在时间轴上记在前头
    const B = before(c, F.id).filter(x => x.id !== F.id); if (B.length) { const P = st.ch[st.ch.length - 1].p, d = sceneOf(c, F), i = P.findIndex(x => x.t.endsWith(d)), T = B.map(x => { const t = { t: lostSay(c, x), k: '' }; (st.life ||= {})[x.id] = 'no'; x.hit?.(c); return t; }); if (i >= 0) P[i] = { ...P[i], t: d }; P.splice(i < 0 ? P.length : i, 0, ...T); st.say.push(...T); }
  } };
}
const WAY = {
  me: ['你丢下手边的事赶了过去。', '你一路打到了跟前。', '你抢在最后一刻冲了进去。'], doll: ['{d}跑得比你快，先一步冲了进去。', '你让{d}去，它点点头就没了影。'], pal: ['{d}接到你的消息，马上就赶了过去。', '{d}正好在附近，听你说完就动了身。'],
  tell: ['{d}去说了一整天，回来的时候嗓子都哑了。', '{d}二话没说就出了门，天黑才回来。'],
};
// 没有赶上的另外说，不能前一句说冲了进去，后一句人已经不在了
const WAY_NO = {
  me: ['你丢下手边的事往那边赶，到的时候还是晚了一步。', '你在半路上被人拦了下来，没有能赶到跟前。', '你拼了命往那边跑，还是没有来得及。'], doll: ['{d}跑得比你快，还是晚了一步。', '{d}在半路上被拦了下来，没有能赶到跟前。'], pal: ['{d}接到你的消息就赶了过去，可是晚了一步。', '{d}在路上被别的事拖住了，没有能赶到跟前。'],
  tell: ['{d}去说了一整天，对方没有听进去。', '{d}说得嗓子都哑了，还是没有用。'],
};
function fatalStep(c) {
  const st = c.st, F = lifeFor(c, LIFE[st.whose]), w = st.way, p = st.odds, me = w === 'me', tough = me && F.lv > c.power - 1.5, d = w[0] === 'd' ? dollById(c, +w.slice(1)) : null, nm = d ? d.n : w[0] === 'p' ? WHO[w.slice(1)].n : F.n;
  const L = [{ id: 'yes', n: F.soft || w === 'talk' ? '说动了' : '救下来了', t: 12, w: p * (tough ? 70 : 100) }, tough && { id: 'yes2', n: '救下来了，你受了伤', s: '你受了伤', t: 9, w: p * 30 }, { id: 'no', n: F.soft || w === 'talk' ? '没有说动' : '没赶上', t: 3, w: (1 - p) * (tough ? 60 : d ? 50 : 100) }, tough && { id: 'no2', n: '没赶上，你也受了伤', s: '也受了伤', t: 1, w: (1 - p) * 40 }, d && { id: 'no3', n: `没赶上，${d.n}散了架`, s: '散了架', t: 1, w: (1 - p) * 50 }].filter(o => o && o.w > 0);
  return { key: 'fatal', title: F.go, btn: '看结果', ms: .7, ask: '', list: L, put: o => {
    const ok = o.id[0] === 'y', W = ok ? WAY : WAY_NO, say = w === 'talk' ? [F.say[ok ? 0 : 1]] : me ? W.me : d ? W.doll : F.soft ? W.tell : W.pal;
    note(c, say1(c, say).replace('{d}', nm) + sayOf(c, ok ? F.ok : F.no)); (st.life ||= {})[F.id] = ok ? 'ok' : 'no'; if (!ok) F.hit?.(c);
    if (ok) { if (!F.quiet && F.flag) flag(c, F.flag); if (F.tag) st.tags.add('f:' + F.tag); if (F.also && !lifeOk(c, F.also)) { const A = LIFE[F.also]; st.life[A.id] = 'ok'; flag(c, A.flag); if (A.who) thank(c, A.who); } for (const q of [F.who, ...(F.with || [])]) if (q && WHO[q]) thank(c, q, F.quiet, F.tie); }
    if (o.id === 'yes2' || o.id === 'no2') { st.hurt = 1; note(c, '你自己也受了重伤，得躺一阵子。', 'down'); } if (o.id === 'no3') (st.wreck ||= []).push(d.u);
    if (nightOn(c)) { if (me || w === 'talk') return nightNext(c); st.ph = 'night'; return; }
    st.ph = 'meddle'; if (!handsLeft(c) || !openLives(c).length) settleLives(c);
  } };
}
// 救过命的人往后把你当自己人
function thank(c, id, soft, tie) { if (aloof(c, id)) return; const st = c.st, r = st.rel[id]; if (soft) return bond(c, id, 'pal'); if (tie && (!r || !BOND[r.k].g)) { st.rel[id] = { k: tie, lv: 1 }; note(c, `${WHO[id].n}欠了你一份人情。`, 'rel'); return; } if (r && (tie || ['friend', 'partner', 'savior'].includes(r.k))) { r.lv = Math.min(3, r.lv + 1); note(c, `你和${WHO[id].n}的交情又深了一层。`, 'rel'); return; } st.rel[id] = { k: 'savior', lv: Math.max(2, r?.lv || 0) }; note(c, `和${WHO[id].n}成了${BOND.savior.as}。`, 'rel'); }
// 没管到的人照原来的路走
// 打宿傩要排队：排在你前面的人，在你上场之前就出事了，所以先问你救不救。排在你后面的，你把宿傩打倒了就不会出事
const SUK_AT = { x2: 0, x14: 0, x1a: 1, x1: 2, x1c: 3, x1d: 4, x1e: 6, x10: 6 }, SUK_DIE = { gojo24: .5, kashimo24: 1.5, choso24: 5 };
const NOT_NOW = { kashimo24: '宿傩倒得早，鹿紫云一没有轮上。', choso24: '宿傩先倒在了你手里，那道火没有射出来，胀相好好地站在虎杖悠仁旁边。', toge: '宿傩没有机会展开领域，狗卷棘的两只手都还在。', girls2: '宿傩已经把身体还了回去，菜菜子和美美子没有找到他。', jogo: '宿傩已经把身体还了回去，漏瑚找不到人打，自己离开了涩谷。' };
function beforeYou(c, e) {
  const st = c.st, at = SUK_AT[e.id]; if (!at || st.path[st.i] !== 'shinjuku' || st.seen.queued) return false; st.seen.queued = 1;
  st.risk = atRisk(c, 1).map(F => F.id).filter(id => SUK_DIE[id] < at); st.tried = []; st.hands = { me: 1, doll: [], pal: 1 }; if (!openLives(c).length) { st.risk = st.tried = st.hands = null; return false; }
  st.pre = e; st.ev = null; st.ph = 'meddle'; return true;
}
function neverCame(c, e) {
  const st = c.st, at = SUK_AT[e.id], L = e.id === 's8' ? ['toge', 'girls2', 'jogo'] : at !== undefined && st.path[st.i] === 'shinjuku' && e.id !== 'x10' ? Object.keys(SUK_DIE).filter(id => SUK_DIE[id] > at) : [], R = atRisk(c, 1).map(F => F.id);
  for (const id of L) { const F = LIFE[id]; if (st.life?.[id] || lifeOk(c, id) || F.saw?.some(x => st.seen['ev_' + x]) || F.if && !F.if(c) || F.game && st.calm) continue; (st.life ||= {})[id] = 'ok'; if (R.includes(id)) note(c, NOT_NOW[id]); }
}
function settleLives(c) {
  if (c.st.pre) { const st = c.st, e = st.pre; st.life ||= {}; for (const F of riskNow(c)) { st.life[F.id] = 'no'; note(c, lostSay(c, F)); } st.pre = st.hands = st.tried = st.risk = null; return doEvent(c, e); }
  const st = c.st, L = riskNow(c); st.life ||= {};  for (const F of atRisk(c, 1)) st.life[F.id] = 'no'; for (const F of L) { if (hears(c, F)) note(c, lostSay(c, F)); F.hit?.(c); } st.hands = st.tried = st.risk = null; turn(c);
}
// 走到新的节点，听到那些人的消息
function echoes(c, id) {
  if (id === 'shibuya' && drunkOn(c)) return drunkEcho(c);
  const st = c.st, of = F => F.echo?.[id] || id === 'november' && F.echo?.culling; for (const F of saved(c).map(F => F)) if (of(F) && !(F.plan && !F.s.includes(st.side)) && !st.seen['echo_' + F.id + id]) { st.seen['echo_' + F.id + id] = 1; note(c, of(F), 'rel'); if (F.id === 'yaga') sewUp(c, 4); if (F.id === 'bros' && !st.rel.choso) bond(c, 'choso', 'debt'); }
}
// 津美纪和来栖华都还在，宿傩在新宿就没那么难打
const soften = c => c.st.path[c.st.i] === 'shinjuku' ? ['tsumiki', 'hana', 'bath'].filter(x => lifeOk(c, x)).length : 0;
// 结果落到人身上，后面的剧情就照着变
function netLife(c, id, r) {
  const st = c.st, F = LIFE[id]; if (!F) return; (st.life ||= {})[id] = r; if (r !== 'ok') return;
  if (F.tag) st.tags.add('f:' + F.tag); if (FLAG_ID[F.flag]) st.tags.add('f:' + FLAG_ID[F.flag]);
  if (F.also && !st.life[F.also]) st.life[F.also] = 'ok';
}
const evWon = (c, id) => !!c.st.seen['won_' + id];
