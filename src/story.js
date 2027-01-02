// 剧情：也是一串抽取结果推出来的。storyNext 给出下一个转盘，put 负责结算
const FLAG_ID = { '拦住了夏油杰叛逃': 'geto', '夏油杰没有叛逃': 'geto', '提前杀掉了羂索': 'nobrain', '看着夏油杰下葬，没让任何人碰他的遗体': 'getobody', '五条悟没有被封印': 'gojofree', '代替虎杖悠仁成了宿傩的容器': 'host' };
// 被你改了命的人，之后还会出现
const BACK = { '救下了天内理子': ['riko', 'geto'], '救下了灰原雄': ['haibara', 'yuta'], '拦住了夏油杰叛逃': ['geto', 'yuta'], '夏油杰没有叛逃': ['geto', 'yuta'], '救下了吉野顺平': ['junpei', 'event'], '救下了与幸吉': ['mecha', 'shibuya'], '救下了七海建人': ['nanami', 'culling'], '没让真人碰到钉崎野蔷薇': ['nobara', 'culling'], '九十九由基活了下来，天元没有被带走': ['yuki', 'train'], '五条悟没有被封印': ['gojo', 'culling'] };
const DARK = new Set(['jogo', 'hanami', 'dagon', 'mahito', 'kenjaku', 'uraume', 'haruta', 'juzo', 'sukuna', 'toji', 'yorozu', 'kong', 'naoya', 'nanako']);
const CN = '零一二三四五六七八九十';
// 每个节点都可能碰上的小事件，也是平时能接的任务。K 是咒灵，o 开头的是古代
const COMMON = {
  A: [
    ['ga1', '单独任务', '窗发来一份急报，附近只有你一个人有空。你到的时候，楼里的灯正一层一层往上灭。'],
    ['ga2', '废弃医院', '废弃医院里失踪了三个探险主播，直播间到现在还开着，画面里有个东西正对着镜头笑。你踹开大门走了进去。'],
    ['ga3', '海边隧道', '海边的隧道每到下雨天就会多出一个出口，开进去的车再也没有出来。你撑着伞走到了隧道的正中间。'],
    ['ga4', '半夜的音乐教室', '小学的音乐教室半夜有人弹琴，好几个保安听完都疯了。你守到零点，琴盖砰地弹开，从里面伸出一双长得吓人的手。'],
    ['ga5', '山里的旅馆', '温泉旅馆的客人一个接一个走进后山，拖鞋整整齐齐摆在池塘边上。你穿过竹林的时候，背后多了一串脚步声。'],
    ['ga6', '多出来的登山客', '登山队上山的时候是七个人，下来变成了八个，每个人都说自己是真的。你走进队伍里挨个搜身，最后一个人的背包里塞满了头发。'],
    ['ga7', '干掉的泳池', '游泳馆停业半年，池子早就放干了，每天夜里却还有人在里面扑腾。你跳进空池子，脚下溅起了一大片水花。'],
    ['ga8', '电话亭', '路口有个废弃的电话亭，半夜总会响，接过电话的人第二天都忘了自己叫什么。你走进去拿起了听筒。'],
    ['ga9', '拆不掉的老宅', '开发商要拆一栋老宅，开进去三台挖掘机，全都没了踪影。你翻墙进去一看，三台挖掘机整整齐齐挂在院子里的树上。'],
    ['ga10', '动物园的空笼子', '动物园里多了一只谁都不认识的动物，隔壁的狮子吓得三天不肯出窝。你换上饲养员的衣服，拎着饭桶打开了笼门。'],
    ['ga11', '挖到一半的地铁', '地铁新线挖到一半，施工队说墙里面有人在往回敲。你让所有人撤到地面，自己提着灯走到了最深的地方。'],
    ['ga12', '婚礼上的红衣服', '婚庆公司拿来一沓照片，每一对新人中间都站着同一个穿红衣服的人。你混进今天这场婚礼，它就坐在主桌上。'],
    ['ga13', '夜里的缆车', '雪山的缆车停运之后，每天夜里还有一节车厢往山上走。你在山脚下坐了进去，走到半山腰，车顶上传来了爬动的声音。'],
    ['ga14', '整栋楼的梦', '一栋公寓的人连着一个星期做同一个梦，梦里有人挨家挨户量他们的身高。你找了间空房躺下，闭上了眼睛。'],
    ['ga15', '护送咒物', '总监部让你把一只贴满封条的木箱送去京都，路上不能停车。开到半路，后座响起了敲箱子的声音，后视镜里有个东西正贴着地面追上来。'],
    ['ga16', '诅咒师的窝点', '警察查封了一间公寓，抬出来的全是没有伤口的尸体。窗顺着残秽找到了城郊的仓库，卷帘门后面还亮着灯。', 'D'],
    ['ga17', '通缉的照片', '总监部发来一张诅咒师的照片，最后一次出现是在昨天的夜班车上。你在终点站等到凌晨，照片上的人真的走了下来。', 'D'],
    ['ga18', '禅院家的帖子', '禅院家的人不信你有传说里那么厉害，下了帖子请你去训练场，炳的人已经换好衣服在等你了。', 'Z', 0],
    ['ga19', '撬窗户的人', '连着失踪了五个独居的人，现场没有咒灵的残秽，倒是有人的。你在那条街上租了间房，第四天晚上，有人撬开了你的窗户。', 'D'],
    ['ga20', '跑出来的孩子', '一个禅院家的孩子偷跑出来，躲进了你的宿舍。炳的人第二天就找上门，叫你把人交出去。', 'Z'],
    ['ga21', '别处来的术师', '外地的术师来开会，散会以后没处可去，拉着你去操场上活动筋骨。', 'S', 0],
  ],
  B: [
    ['gb1', '抢地盘', '这一带忽然来了个生面孔，说从今天起这里归他管。', 'D'],
    ['gb2', '上门寻仇', '半年前你动过的一户人家凑够了钱，请来的人今晚就站在你楼下，连门都没有敲。', 'H'],
    ['gb3', '半路截货', '有人托你送一只贴满封条的箱子，走到半路，前后的路灯都被人打灭了，来的人不止一拨。', 'D'],
    ['gb4', '赏金翻倍', '总监部把你的悬赏翻了一倍，第二天一早，巷子两头就都站上了人。', 'S'],
    ['gb5', '地下拍卖会', '地下拍卖会压轴的是一截风干的手臂，灯一黑，台下一半的人都动了手。你护着箱子往后门退，有人已经等在那里。', 'D'],
    ['gb6', '收不回来的尾款', '委托人死在了付尾款的前一天晚上，他的保镖却说钱就在他手里，想拿就自己来拿。', 'D'],
    ['gb7', '停车场', '雇主让你教训一个人，没有说对方也会咒术。你把他堵在停车场里，他放下公文包，慢慢解开了袖扣。', 'D'],
    ['gb8', '擦掉残秽', '你得在天亮之前把一间屋子里的残秽擦干净，擦到最后一面墙的时候，楼下响起了脚步声。', 'S'],
    ['gb9', '桥上的押运车', '总监部的押运车今晚要过一座桥。你提前两个小时就趴在了桥底下，车灯亮起来的时候，后面还跟着另一辆。', 'S'],
    ['gb10', '冒名的人', '有人顶着你的名字接单，活还干得很难看。你照着他留下的联系方式订了一单，地点约在海边的仓库。', 'D'],
    ['gb11', '送人出海', '你收了钱送一个诅咒师出海，港口的雾里站着一排人，领头的那个正把手里的烟掐灭。', 'S'],
    ['gb12', '惹到了禅院家', '你接的单子惹到了禅院家。天还没亮，炳的人就把你住的旅馆围了起来。', 'Z'],
    ['gb13', '高专的钓鱼单', '新来的客户出手特别大方，约你在废弃的游泳馆见面。你推开门，里面站着的全是高专的人。', 'S'],
    ['gb14', '抢同一件咒物', '你刚把咒物从墙里挖出来，屋顶上就跳下来一个人，说这东西是他先看上的。', 'D'],
  ],
  K: [
    ['gk1', '有人来祓除', '巢穴外面落下一层帐，天色一下子暗了。有人踩着碎玻璃朝你走过来，嘴里还念着咒词。', 'S'],
    ['gk2', '同类相食', '另一只咒灵闯进了你的巢穴，个头和你差不多，一进门就流着口水要把你吃掉。', 'K'],
    ['gk3', '收咒灵的人', '有个人背着一排玻璃罐来找你，说你这样的能卖出好价钱，罐子里已经装了七只。', 'D'],
    ['gk4', '第七个怪谈', '学校里已经有六个怪谈，你搬进去凑第七个，音乐教室里的那位却说这里不缺人手。', 'K'],
    ['gk5', '试胆大会', '一群学生来废墟里试胆，你刚要出声，发现走在最后面的那个人一点也不害怕，他的手已经按在了刀上。', 'S'],
    ['gk6', '抢一座医院', '全城怨气最重的地方是那间大医院，哪只咒灵都想住进去。里面已经占着一只大的，你打算把它赶出来。', 'K'],
    ['gk7', '停在隧道里的车', '你在隧道里住了三个月，路过的司机都绕着走。今天有辆车开进来停在正中间，下来的人把车灯调到了最亮。', 'H'],
    ['gk8', '尝一尝术师', '你听说吃掉术师长得最快，就在高专外面的林子里守了五天，终于等到一个落单的。', 'S'],
    ['gk9', '下水道的回声', '下水道深处有个声音一直在学你说话，越学越像。你顺着声音找过去，看见了一张和你一模一样的脸。', 'K'],
    ['gk10', '炳上山搜人', '禅院家丢了一个孩子，炳的人带着刀上山，把这一带的咒灵挨个翻了出来，现在轮到你了。', 'Z'],
    ['gk11', '学生的实习', '几个高专学生拿你当实习作业，帐刚落下来，带队的老师就看出你不止那个级别。', 'S'],
  ],
  C: [
    ['gc1', '走夜路', '你抄近路回家，走着走着，发现自己已经第三次经过同一盏路灯。'],
    ['gc2', '到不了一楼的电梯', '电梯从十楼往下走，走了五分钟还没有到一楼。灯闪了一下，楼层显示变成了地下十八层。'],
    ['gc3', '便宜的公寓', '房东把租金降到了三成，你搬进去的第一晚，就听见有人在墙里面一下一下地敲。'],
    ['gc4', '末班车', '末班车开过了终点站还在往前走，车厢里的人都低着头，没有一个人说话。你走过去想问司机，驾驶室里一个人都没有。'],
    ['gc5', '替人看房子', '朋友让你帮忙看一晚上房子，临走交代你别去开二楼最里面那扇门。半夜十二点，门里面有人喊你的名字，听声音就是你那个朋友。'],
    ['gc6', '捡到的手机', '你在公园捡到一部手机，相册里全是你睡觉的照片，最后一张是十秒钟之前拍的。'],
    ['gc7', '加班到最后', '整层楼只剩你一个人加班，打印机忽然往外吐纸，每一张上面都印着让你回头。'],
    ['gc8', '河堤上的孩子', '河堤上有个孩子天天问路人要不要一起玩，今天他拉住了你的袖子。他的手又湿又冷，正一步一步把你往河里拽。'],
    ['gc9', '没有的四楼', '你住的酒店没有四楼，今晚电梯却停在了四楼，走廊里每一间房都亮着灯。'],
    ['gc10', '帮邻居找猫', '邻居的猫钻进了废弃的防空洞，你打着手电爬进去，猫缩在你脚边发抖，洞里还有别的东西在喘气。'],
    ['gc11', '跟踪你的人', '有个人连着跟了你三天，说你身上的咒力能卖一大笔钱，问你是自己走还是让他扛走。', 'D'],
    ['gc12', '借剪刀的邻居', '楼下的邻居每天晚上都来借一把剪刀，借了七把，一把都没还。今晚她又来敲门，走廊里全是剪刀开合的声音。'],
    ['gc13', '禅院家请你做客', '禅院家的人听说你看得见咒灵，派炳的人来请你去做客，车已经堵在了你家楼下。', 'Z'],
    ['gc14', '旧货摊的护身符', '你在旧货摊上买了个护身符，当晚就有人敲门，出十倍的价钱要买回去。你说不卖，他把手伸进了袖子里。', 'D'],
  ],
  oA: [
    ['go1', '夜里的渡口', '渡口的船夫接二连三地死在船上，尸体都坐得端端正正，手里还握着桨。你在船上等到半夜，水底下伸出了一只手。'],
    ['go2', '空掉的村子', '山里有个村子一夜之间空了，灶上的饭还是热的。你走到村口的大树底下，听见所有人的声音从树干里传了出来。'],
    ['go9', '井里的新娘', '村里的井水忽然变甜了，接着每天夜里都有人自己往井边走。你守在井口，听见底下有人在梳头。'],
    ['go10', '城门上的影子', '城门一到黄昏就多出一道影子，守门的兵踩进去就没了踪影。你站到那道影子边上，等着太阳落下去。'],
    ['go11', '走不出去的送葬队', '有支送葬的队伍在山路上走了三天三夜，抬棺的人一个比一个瘦。你把最后面那个人换下来，自己扛起了棺材。'],
    ['go12', '献给河神的人', '下游的村子每年往河里送一个人，今年轮到一个六岁的孩子。你替他坐进轿子里，一直坐到了河心。'],
    ['go13', '大火之后', '城里烧了一场大火，烧过的地方每到夜里又会重新亮起来。你走进灰烬里，脚底下全是还没有闭上的眼睛。'],
    ['go14', '百鬼夜行', '入夜之后，大路上走过一长列东西，打头的提着灯笼，最后面的拖着锁链。你站在路中间，没有让开。'],
    ['go27', '下咒的人', '有人往井里投了咒，半个镇子的人都倒下了。你顺着残秽找到山上的破庙，里面的人正在数钱。', 'D'],
    ['go28', '禅院家的比试', '禅院家办比试，请各家的术师去露两手，你的对手是炳里的人。', 'Z', 0],
    ['go34', '斗法', '贵人想看斗法，让各家的术师两两上场，站在你对面的人正在活动手腕。', 'S', 0],
  ],
  oB: [
    ['go3', '抢地盘', '这一带忽然来了个生面孔，说从今天起这里归他管。', 'D'],
    ['go4', '灭口', '雇主付完钱就后悔了，请了另一个人来让你永远闭嘴，那人已经在你屋顶上等了一夜。', 'H'],
    ['go15', '替人夺家产', '东家要你咒死他的兄长。兄长早有准备，请来的人就坐在正屋里喝着茶等你。', 'H'],
    ['go16', '贵人的墓', '你带着三个人下了一座贵人的墓，棺材还没撬开，上面的土就开始往回填，有人堵住了洞口。', 'S'],
    ['go17', '劫粮船', '粮船夜里要过浅滩，你把灯全灭了等在芦苇里。船头走出来一个摇扇子的人，说已经等你很久了。', 'S'],
    ['go18', '生死局', '赌坊的后院每个月开一次生死局，站着出来的人拿走所有的钱，这个月轮到你下场。', 'H'],
    ['go29', '官府的人', '官府出了重赏，带队来抓你的人敲开了你藏身的酒馆。', 'S'],
    ['go30', '炳追上来了', '你偷的那件咒具是禅院家的，炳的人追了你两座山，终于在河边堵住了你。', 'Z'],
  ],
  oK: [
    ['go5', '阴阳师登门', '山脚下的人凑钱请来了阴阳师，他在你的巢穴外面插了一圈桃木桩，烧起了火。', 'S'],
    ['go6', '同类相食', '山那边的咒灵把自己的地盘吃空了，半夜摸进你的山洞，张嘴就咬。', 'K'],
    ['go19', '冒充山神', '你占了一座没人管的神社，村里人把供品一担一担挑上来。原来的主人回来了，个头比你大，吃得也比你多。', 'K'],
    ['go20', '拦路的僧人', '一个行脚的僧人坐在你的山道上念经，念了两天两夜，你的肚子也跟着疼了两天两夜。', 'S'],
    ['go21', '悬赏的告示', '城门口贴了告示，拿你的头能换一座宅子。天还没黑，山脚下就点起了一排火把。', 'H'],
    ['go22', '战场上的残羹', '刚打完仗的平原上怨气厚得像雾，你赶到的时候，已经有一只大的趴在正中间吃了起来。', 'K'],
    ['go31', '搜山', '领主的女儿丢了，请来的术师带着人搜山，把你的巢穴一间一间地砸了过去。', 'S'],
    ['go32', '炳进山', '禅院家要拿你练手，炳的人天不亮就进了山。', 'Z'],
  ],
  oC: [
    ['go7', '破庙避雨', '你在破庙里避雨，和几个过路人围着火堆取暖。后半夜你醒过来，看见对面那个人正把手伸进火里捞柴，一点都不怕烫。'],
    ['go8', '走夜路', '你提着灯笼赶夜路，前面有个人也提着灯笼，你走他就走，你停他就停。你喊了他一声，他的头直接转了过来，身子还朝着前面。'],
    ['go23', '背上的尸体', '你收了钱，替人把一具尸体背回老家。走到半路，背上的人开口问你还有多远。'],
    ['go24', '山里的客栈', '山里的客栈只收很少的钱，老板娘端来的饭菜闻着香，夹起来全是泥。你刚放下筷子，楼上楼下的门就都闩死了。'],
    ['go25', '替人守灵', '你收了两吊钱替人守灵，后半夜听见棺材里有人在嚼东西。你壮着胆子掀开一看，死人正啃着自己的手指头。'],
    ['go26', '雪夜敲门', '大雪封了山，半夜有人敲你的门，说自己冻得厉害。你隔着门缝往外看，雪地上一个脚印都没有。'],
    ['go33', '过路的恶客', '客栈里来了个一身血腥味的客人，张口就要买你的头发和指甲，你说不卖，他把门闩上了。', 'D'],
    ['go35', '抓不干净的人', '你能看见咒灵的事传开了，来的人说你身上不干净，要把你绑回去关起来。', 'S'],
  ],
};
// 平常的任务摆在选项里的时候，写你要去干什么
const COMMON_GO = {
  ga1: '一个人去接急报', ga2: '进废弃医院找人', ga3: '去守海边的隧道', ga4: '去守半夜的音乐教室', ga5: '去山里的温泉旅馆', ga6: '去查多出来的登山客', ga7: '跳进干掉的泳池', ga8: '去接电话亭的电话', ga9: '进那栋拆不掉的老宅', ga10: '打开动物园的空笼子', ga11: '下到挖了一半的地铁', ga12: '混进今天这场婚礼', ga13: '坐夜里的缆车上山', ga14: '去那栋公寓睡一晚', ga15: '把木箱送去京都', ga16: '去掀诅咒师的窝点', ga17: '去终点站等通缉犯', ga18: '去禅院家应战', ga19: '去堵撬窗户的人', ga20: '护住偷跑出来的孩子', ga21: '跟外地来的术师切磋',
  gb1: '把新来的人赶走', gb2: '下楼见来寻仇的人', gb3: '把箱子送到地方', gb4: '从巷子里杀出去', gb5: '护着箱子从后门走', gb6: '去讨收不回来的尾款', gb7: '去停车场教训一个人', gb8: '去擦掉残秽', gb9: '去桥上劫押运车', gb10: '去会冒你名字的人', gb11: '送一个诅咒师出海', gb12: '从炳的包围里出去', gb13: '去见出手大方的客户', gb14: '去挖墙里的咒物',
  gk1: '会一会来祓除你的人', gk2: '跟闯进来的咒灵打一场', gk3: '赶走收咒灵的人', gk4: '搬进学校凑第七个怪谈', gk5: '去吓来试胆的学生', gk6: '去抢那间大医院', gk7: '去看停在隧道里的车', gk8: '去堵一个落单的术师', gk9: '顺着回声找过去', gk10: '应付上山搜人的炳', gk11: '应付来实习的学生',
  gc1: '抄近路回家', gc2: '坐电梯下楼', gc3: '搬进便宜的公寓', gc4: '坐末班车回家', gc5: '替朋友看一晚房子', gc6: '去查捡到的手机', gc7: '留下来加班', gc8: '从河堤上走回家', gc9: '从没有的四楼走出去', gc10: '帮邻居找猫', gc11: '甩掉跟踪你的人', gc12: '给借剪刀的邻居开门', gc13: '应付禅院家派来的人', gc14: '留住旧货摊的护身符',
  go1: '去渡口守一夜', go2: '进那个空掉的村子', go9: '去守村里的那口井', go10: '去城门等太阳落山', go11: '替送葬的人抬棺材', go12: '替孩子坐进河神的轿子', go13: '走进大火后的灰烬', go14: '拦住大路上的百鬼', go27: '去破庙抓下咒的人', go28: '去禅院家比试', go34: '去贵人家里斗法',
  go3: '把新来的人赶走', go4: '对付来灭口的人', go15: '替人去夺家产', go16: '下一座贵人的墓', go17: '去劫粮船', go18: '下场打一回生死局', go29: '从官兵手里逃出去', go30: '甩掉追上来的炳',
  go5: '赶走登门的阴阳师', go6: '跟闯进来的咒灵打一场', go19: '占下那座没人管的神社', go20: '赶走念经的僧人', go21: '赶走来领赏的人', go22: '去战场上吃怨气', go31: '从搜山的人手里逃掉', go32: '应付进山的炳',
  go7: '在破庙里避雨', go8: '提着灯笼赶夜路', go23: '背一具尸体回老家', go24: '住进山里的客栈', go25: '去替人守灵', go26: '去给敲门的人开门', go33: '应付客栈里的恶客', go35: '躲开要抓你的人',
};
// 大仗当天没有工夫串门，见面的事都算在前一天
const DAY_BEFORE = { parade: '圣诞夜的前一天，', shinjuku: '决战的前一天，', modulo3: '决斗的前一天，' }, PASSING = ['你们没有再多聊，各自忙去了。', '打过招呼以后，你们各走各的路。', '那天以后你们各忙各的，没有再约。'], ALONE = ['这段时间你一直独来独往。', '这阵子你忙着自己的事，谁都没有见。', '这段日子没有人来找你，你也没有去找别人。'];
// 平常的任务里写了那东西长什么样，有名字的对手要对得上才会来，没写在这里的就只碰得上没名字的
const NAMELESS = new Set('fly g4 g3 g2 g1h g1 sg sg2 sg3 sg4 thug curser1 curserS cu2 cu3 overseas s3 s2 s1 so2 noname'.split(' '));
// 写明了只有一个的，不会带着别的一起来
const SOLO = new Set('ga4 ga6 ga7 ga8 ga10 ga12 ga13 ga15 ga17 ga19 gb2 gb7 gb10 gb14 gk1 gk2 gk3 gk5 gk6 gk7 gk8 gk9 gc3 gc5 gc6 gc8 gc11 gc12 gc14 go1 go4 go5 go6 go8 go9 go12 go15 go19 go20 go22 go23 go25 go26 go33'.split(' '));
const SUIT = {
  ga1: 'hachi tsuchi tama', ga2: 'teke kuchi hachi tama', ga3: 'umi teke tsuchi', ga4: 'hanako hachi', ga5: 'tama tengu kuchi hachi', ga6: 'tama tengu', ga7: 'umi', ga8: 'teke hanako kuchi sutoku', ga9: 'tsuchi gasha tengu mukade gyuki', ga10: 'gyuki mukade tsuchi tama', ga11: 'tsuchi mukade teke gasha', ga12: 'tama kuchi hachi', ga13: 'tengu tsuchi mukade hachi', ga14: 'hachi sutoku tama', ga15: 'teke mukade tsuchi gyuki',
  ga16: 'dealer priest dollman oni kokun bayer juzo haruta awasaka ogami', ga17: 'dealer priest dollman oni kokun bayer juzo haruta awasaka ogami', ga19: 'dollman oni juzo haruta', ga21: 'gaku todo',
  gb1: 'priest dollman oni juzo awasaka kokun bayer', gb2: 'dollman oni juzo haruta awasaka', gb3: 'dealer dollman oni haruta juzo', gb4: 'warden kukuru hei nobu jinichi ogi naoya meimei nanami kusakabe ino', gb5: 'dealer dollman oni priest juzo haruta ogami awasaka', gb6: 'oni awasaka kokun bayer', gb8: 'nanami kusakabe ino meimei warden', gb9: 'warden kusakabe ino nanami guard', gb10: 'oni', gb11: 'warden', gb13: 'nanami kusakabe ino', gb14: 'dealer dollman oni haruta juzo',
  gk1: 'nanami kusakabe ino todo', gk2: 'gyuki mukade tsuchi gasha', gk3: 'dealer', gk4: 'hanako teke kuchi hachi', gk6: 'hachi teke gasha sutoku tama', gk7: 'dollman oni', gk8: 'nanami kusakabe ino todo meimei gaku', gk9: 'tama umi', gk11: 'kusakabe',
  gc1: 'kuchi hachi teke tama', gc2: 'hanako teke', gc3: 'kuchi', gc4: 'teke hachi', gc5: 'tama hachi', gc6: 'kuchi', gc7: 'teke kuchi', gc8: 'umi', gc9: 'hanako hachi', gc10: 'gasha mukade tsuchi', gc11: 'dealer oni juzo', gc12: 'kuchi', gc14: 'dealer',
  go1: 'kappa umi', go2: 'tengu tama', go9: 'tama kappa', go10: 'shuten rashomon tsuchi', go11: 'gasha tengu sutoku', go12: 'kappa umi gyuki', go13: 'sutoku tengu tama', go14: 'shuten tengu gasha rashomon tsuchi gyuki', go27: 'dealer priest dollman', go34: 'onmyo fuji1 gokyo raiko jstar kamoG',
  go3: 'priest dollman oni', go4: 'oni', go15: 'priest dollman oni', go16: 'kebii onmyo guard', go17: 'onmyo fuji1 kamoG', go18: 'oni', go29: 'kebii raiko batto',
  go5: 'onmyo', go6: 'gyuki mukade tsuchi shuten', go19: 'tengu tsuchi gyuki', go20: 'sohei', go21: 'priest oni', go22: 'gasha tsuchi gyuki', go31: 'kebii onmyo sohei raiko',
  go7: 'shuten tama tengu', go8: 'tama rashomon', go24: 'tama', go26: 'tama', go33: 'dealer dollman oni', go35: 'onmyo kebii',
};
// 这类事件写明了会碰上哪一类人，没写的照立场来：术师和普通人碰咒灵，诅咒师碰同行，咒灵碰同类。对手从 POOL 里按年代挑
function common(c) {
  const st = c.st, side = c.kind.id === 'curse' ? 'K' : st.side, own = { A: 'K', B: 'D', C: 'C', K: 'K' }[side], by = {};
  for (const e of COMMON[(here(c).old ? 'o' : '') + side]) if (!(['gc3', 'gc7'].includes(e[0]) && teen(c)) && !(e[0] === 'gc7' && flesh(c) && ageNow(c) > 65) && !(['gc11', 'gc13', 'go35'].includes(e[0]) && !sees(c)) && poolOf(c, e[3] || own).length) (by[e[3] || own] ??= []).push(e);
  // 六成碰上照立场该碰的，四成是别的几类人
  const rest = Object.keys(by).filter(k => k !== own), roll = (st.seed >>> 4) % 100, k = rest.length && (!by[own] || roll < 40) ? rest[roll % rest.length] : own, fresh = by[k].filter(e => !st.seen[e[0]]), P = fresh.length ? fresh : by[k];
  const e = P[(st.seed >>> 7) % P.length];
  const fit = (SUIT[e[0]] || '').split(' '); return { id: e[0], n: e[1], w: 5, t: 5, d: e[2], foe: poolOf(c, k).filter(id => k === 'Z' ? id !== 'naobito' : NAMELESS.has(id) || fit.includes(id)), any: 1, kill: e[4] ?? 1 };
}
const HOST_RISE = { id: 's14', n: '宿傩苏醒', w: 40, t: 12, d: '有人把十根手指塞进了你嘴里，宿傩在你身体里站了起来。你在黑暗中听见涩谷一层一层往下塌，拼了命地往上游。', foe: ['sukuna15'], kill: 1, flag: '从宿傩手里抢回了自己的身体', win: '你抢回了自己的身体。四周已经没有一栋完整的楼，你跪在地上，手里的碎石被攥成了粉。' };

const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
// 从几种说法里挑一句，尽量不和刚用过的重复
// 都说过了，就挑最久没有说过的那一句
function say1(c, arr) {
  const used = c.st.used, at = x => used.lastIndexOf(hash(x)), m = Math.min(...arr.map(at)), l = arr.filter(x => at(x) === m);
  const s = l[((c.st.seed = (c.st.seed * 1103515245 + 12345) >>> 0) >>> 8) % l.length]; used.push(hash(s)); if (used.length > 240) used.shift(); return s;
}
const fpow = f => { const [b, o, t, a, e, g] = f.v, C = .34 * o + .26 * t + .22 * a + .18 * e, B = (b + g) / 2; return .68 * Math.max(C, B) + .32 * Math.min(C, B) + f.b; };
const gradeOf = p => 1 + CUT.filter(x => p >= x).length;
// 名字里写明了级别的咒灵，评级照名字来
const foeGrade = id => ({ g4: 2, g3: 3, g2: 5, maou: 11.5, shingen: 11.5 })[FOE[id].like || id] || gradeOf(fpow(FOE[id]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const good = (c, id) => { const r = c.st.rel[id]; return r && BOND[r.k].g; };
const owns = (c, id) => c.skills.some(s => s.id === id);
const UNFLAG = { geto: 'geto', getobody: 'getoD' }, flagged = (c, f) => c.st.tags.has('f:' + f) && !(UNFLAG[f] && undone(c, UNFLAG[f]));

/* ---------- 属性升降 ---------- */
// 超特往上还有加一加二，没有封顶这回事，只是一级比一级难
const MAX = TIER.length - 1;
// 这一项练出来的东西落在哪里：被天与咒缚拿走的那一头涨不动，自动转到另一头最低的那项
function lands(c, id) {
  const m = c.heaven && PACT[c.heaven.id];
  if (!m || !m.from.includes(id)) return c.stats[id] < MAX ? id : null;
  return m.side.filter(k => c.stats[k] < MAX).sort((x, y) => c.stats[x] - c.stats[y])[0] || null;
}
const canUp = (c, id) => id !== 'gift' && !(noCE(c) && CE.includes(id)) && !!lands(c, id);
// 天赋越高越容易涨，低了只是慢，不会封顶
const knack = (c, k) => Math.exp(k * (c.stats.gift - 5));
function raise(c, id, n = 1) {
  let k = id, pre = '';
  // 零咒力的人练不了咒术，剧情里给的咒术属性三级换一级体质
  if (n > 0 && noCE(c) && CE.includes(id)) {
    if (c.stats.body >= MAX) return ''; c.frac = (c.frac || 0) + n / 3; const g = Math.floor(c.frac + 1e-6); c.frac = Math.max(0, c.frac - g);
    if (!g) return `天与咒缚收走了${nameOf(id)}，再攒${CN[Math.max(1, Math.round(3 - c.frac * 3))].replace('二', '两')}级能换一级体质`; const t = raise(c, 'body', g); return t && `天与咒缚拿攒下的咒术属性换了体质，${t}`;
  }
  if (n > 0) { k = id === 'gift' ? null : lands(c, id); if (!k) return ''; if (k !== id) pre = `天与咒缚把练出来的${nameOf(id)}转到了另一头，`; }
  const a = c.stats[k], b = n > 0 ? Math.min(a + n, MAX) : a > 1 ? Math.max(a + n, 1) : a;
  if (a === b) return '';
  c.stats[k] = b; c.st.ups[k] = (c.st.ups[k] || 0) + b - a;
  const more = b > a && typeof growNews === 'function' ? growNews(c, k, a, b) : '';
  return `${pre}${nameOf(k)}从${lvn(k, a)}${b > a ? '升到' : '掉到'}了${lvn(k, b)}${more ? '，' + more : ''}`;
}
function apply(c, up) {
  const got = Object.keys(up || {}).map(k => raise(c, k, up[k])).filter(Boolean).map((t, i) => i ? t.replace(/^天与咒缚把练出来的/, '') : t);
  if (got.length) note(c, got.join('，') + '。', got.some(t => t.includes('掉到')) ? 'down' : 'up');
  return got;
}

/* ---------- 记事 ---------- */
const SOBER = [['请你喝了一罐啤酒', '请你喝了一罐汽水'], ['递给你一根烟', '递给你一张名片']];
// 已经认识的人，不再当成头一回听说
const NAMED = [['yuta', '那个叫乙骨忧太的少年', '乙骨忧太'], ['junpei', '有个叫吉野顺平的学生，额头上', '吉野顺平额头上'], ['junpei', '一个叫吉野顺平的高中生', '吉野顺平'], ['yuji', '学校里有个叫虎杖悠仁的学生吞下了', '虎杖悠仁在学校里吞下了'], ['riko', '主人是个说话很神气的女孩，身边跟着', '是天内理子掉的，她身边跟着']];
// 上了岁数的人，家里陪着的是老伴
const AGED = [['你妈妈肩膀疼了半年', '你老伴肩膀疼了半年']];
function note(c, text, k = '') { if (text) { text = bareKen(c, text); for (const [id, a, b] of NAMED) if (c.st.rel[id] && text.includes(a)) text = text.replace(a, b); if (flesh(c) && ageNow(c) > 59) for (const [a, b] of AGED) text = text.replace(a, b); if (flesh(c) && ageNow(c) < 20) for (const [a, b] of SOBER) text = text.replace(a, b); c.st.ch[c.st.ch.length - 1].p.push({ t: text, k }); c.st.say.push({ t: text, k }); } }
function flag(c, f) { if (!c.st.flags.includes(f)) { c.st.flags.push(f); c.st.lit = f; c.st.ch[c.st.ch.length - 1].flag = f; note(c, `大事记添了一笔，${f}。`, 'flag'); if (FLAG_ID[f]) c.st.tags.add('f:' + FLAG_ID[f]);  if (f === KILLED) brainGone(c, 'dead'); } }
function learn(c, id, free = 1) { const s = SKILLS.find(s => s.id === id) || TOOLS.find(s => s.id === id); if (!owns(c, id)) c.skills.push({ ...s, free }); return s; }
function bond(c, id, k) { if (aloof(c, id)) return; const r = c.st.rel[id]; if (!r) c.st.rel[id] = { k, lv: 1 }; else if (BOND[r.k].g) { if (hash([c.st.seed, c.st.i, c.st.say.length, id].join()) % 100 < 50) r.lv = Math.min(3, r.lv + 1); } else if (['dislike', 'hunt'].includes(r.k)) r.k = 'rival'; }
// 古代的场面里不出现玻璃和火车
const fit = (c, l) => { if (!here(c)?.old) return l; const k = l.filter(x => !/玻璃|火车|楼|水泥|天花板|整条街|护栏|走廊|路口/.test(x)); return k.length ? k : l; };
function meet(c, rel) {
  if (c.st.calm || c.st.brain) rel = Object.fromEntries(Object.entries(rel || {}).filter(([id]) => !unwoken(c, id)));
  if (c.kind.id === 'curse') rel = Object.fromEntries(Object.entries(rel || {}).filter(([id]) => !aloof(c, id)));
  const fresh = Object.keys(rel || {}).filter(id => !c.st.rel[id] && WHO[id]).map(id => WHO[id].n);
  for (const id in rel || {}) bond(c, id, typeof rel[id] === 'string' ? rel[id] : 'pal');
  if (fresh.length) note(c, `和${fresh.join('、')}熟了起来。`, 'rel');
}

/* ---------- 咒灵说人话 ---------- */
// 刚诞生的咒灵听不懂人话，要长到一定程度才会开口。0 不会，1 会几个词，2 能聊天。不会说话的只跟同类处得来
const KIN = new Set(['jogo', 'hanami', 'dagon', 'mahito']), TONGUE = ['不会说话', '会说几个词', '会说人话'];
const tongue = c => c.kind?.id !== 'curse' ? 2 : c.tongue ?? (['man', 'dead', 'maou'].includes(c.branch?.id) || c.grade > 8 || c.st && Object.keys(c.st.rel).some(id => !KIN.has(id) && id !== 'geto') ? 2 : c.branch?.id === 'legend' || c.grade > 6 ? 1 : 0);
// 夏油杰对咒灵没有感情，在他眼里只有收不收得下来
const aloof = (c, id) => c.kind?.id === 'curse' && (id === 'geto' || tongue(c) < 2 && !KIN.has(id));
const TALKING = ['你躲在公寓的通风口里，跟着电视里的人学说话，学会了“你好”和“欢迎光临”。', '你把学会的词一个一个连了起来，对着玻璃练了好几天，路过的人已经听不出哪里不对。'];
const TALKING_O = ['你躲在庙会的戏台底下，跟着唱戏的人学说话，学会了几句招呼。', '你把学会的词一个一个连了起来，对着井水练了好几天，路过的人已经听不出哪里不对。'];
function speakUp(c) { const t = tongue(c); if (t > 1) return; c.tongue = t + 1; note(c, (here(c).old ? TALKING_O : TALKING)[t]); note(c, t ? '你会说人话了，往后可以和术师打交道。' : '你会说几个词了，离能聊天还差一点。', 'up'); }
const speakStep = c => { const p = clamp(.22 + .1 * (c.grade - 4) + .14 * (c.mum || 0), .12, .9) * 100; return { key: 'tongue', title: '学说人话', btn: '学着说话', ms: .7, ask: '越强的咒灵越容易学会。', list: [{ id: 'yes', n: '学会了', t: 12, w: p }, { id: 'no', n: '没有学会', t: 2, w: 100 - p }], put: o => {
  c.st.seen['tongue' + c.st.i] = 1; if (o.id === 'yes') { c.mum = 0; return speakUp(c); } c.mum = (c.mum || 0) + 1; note(c, '你张开嘴，出来的还是一串咕噜声，把路过的人都吓跑了。'); } }; };

function sideOf(c) { const k = c.kind.id, b = c.branch.id; return k === 'curse' || b === 'curser' ? 'B' : k === 'human' ? 'C' : 'A'; }
function tags(c) {
  const t = new Set(c.st.tags); t.add(c.kind.id);
  if (c.st.reborn) t.add('reborn'); else { t.add(c.branch.id); if (c.clan && c.clan.id !== 'none') t.add(c.clan.id); }
  if (c.art) t.add('art:' + c.art.id); if (c.trait) t.add('trait:' + c.trait.id); if (c.heaven) t.add('heaven:' + c.heaven.id);
  return t;
}
function fits(c, e, T = tags(c)) {
  const n = ageNow(c), a = n > 129 ? 30 : n;
  return !(e.fx === 'awaken' && noCE(c)) && (!e.sex || c.sex === e.sex) && (!e.age || n === undefined || !flesh(c) || a >= e.age[0] && a <= e.age[1]) && (!e.yrs || n !== undefined && !flesh(c) && n >= e.yrs[0] && n <= e.yrs[1]) && (!e.s || e.s.includes(c.st.side)) && (!e.tag || e.tag.some(x => T.has(x))) && (!e.no || !e.no.some(x => T.has(x))) && (!e.lv || c.power >= e.lv[0] && c.power <= e.lv[1]);
}
const here = c => NODES[c.st.path[c.st.i]];
function castOf(c) {
  const id = c.st.path[c.st.i], n = NODES[id], own = [...(n.cast?.[c.st.side] || [])];
  if (c.st.side !== 'B') for (const f of c.st.flags) { const b = BACK[f]; if (b && !(LIFE[b[0]] && undone(c, b[0])) && orderOf(id) >= MODERN.indexOf(b[1]) && !own.includes(b[0])) own.push(b[0]); }
  if (c.st.calm && orderOf(id) >= MODERN.indexOf('train')) for (const q of { A: ['yuki'], C: ['yuji', 'ijichi'] }[c.st.side] || []) if (!own.includes(q)) own.push(q);
  for (const F of LIVES) if (F.back && F.who && lifeOk(c, F.id) && WHEN[id] >= WHEN[F.back] && !n.old === !NODES[F.back].old && !n.ship === !NODES[F.back].ship) for (const q of [F.who, ...(F.with || [])]) if (!own.includes(q)) own.push(q);

  if (owns(c, 'golem') && c.st.side !== 'B' && !own.includes('yaga') && (['plasma', 'geto', 'yuta', 'parade', 'eve17', 'finger', 'mahito', 'event', 'bridge', 'shibuya'].includes(id) || lifeOk(c, 'yaga') && ['culling', 'november', 'train', 'shinjuku'].includes(id))) own.push('yaga');
  for (const q of Object.keys(c.st.rel)) if (/^ghost/.test(q) && WHO[q] || isPupil(q)) own.push(q);
  for (const [q, old] of Object.entries(c.st.follow || {})) if (good(c, q) && !!n.old === !!old && !buried(c, q) && !own.includes(q)) own.push(q);
  // 夏油杰进了山，五天没有回音，这几天碰不见他
  const away = id === 'geto' && c.st.seen.fall && !c.st.meddled && !lifeOk(c, 'geto');
  return own.filter(q => !aloof(c, q) && !unwoken(c, q) && !(away && q === 'geto') && !(q === 'geto' && c.st.side === 'B' && flagged(c, 'geto')) && !(c.st.life && (lostNow(c, q) || goneOld(c, q) || !n.old && !n.ship && buried(c, q))));
}

/* ---------- 开始与换节点 ---------- */
// 从某个年代开始往后会经过哪些节点
const pathOf = id => PATH[id] ? [...PATH[id]] : MODERN.slice(Math.max(0, MODERN.indexOf(id === 'shinjuku' ? 'train' : id)));
function startStory(c) {
  c.st = { path: pathOf(c.era.id), i: -1, ph: 'turn', side: sideOf(c), rel: {}, flags: [], tags: new Set(), ch: [], say: [], ups: {}, seen: {}, fight: null, hurt: 0, wins: 0, loss: 0, used: [], seed: hash(c.log.map(l => l.o.id).join()), end: null, reborn: 0 };
}
// 开场先交代你是谁、多大了。高专学生按年级找得到同班同学
const CLASS = {
  plasma: { 15: ['一', 'nanami haibara'], 16: ['二', 'gojo geto shoko'] }, geto: { 16: ['二', 'nanami haibara'], 17: ['三', 'gojo geto shoko'] },
  yuta: { 15: ['一', 'maki toge panda yuta'], 16: ['一', 'maki toge panda yuta'], 17: ['二', 'hakari kirara'], 18: ['三', ''] }, parade: { 15: ['一', 'maki toge panda yuta'], 16: ['一', 'maki toge panda yuta'], 17: ['二', 'hakari kirara'], 18: ['三', ''] },
  2018: { 15: ['一', 'yuji megumi nobara'], 16: ['二', 'maki toge panda'], 17: ['二', 'maki toge panda'], 18: ['三', 'hakari kirara'] },
};
CLASS.eve17 = CLASS.parade;
// 传家宝：一开局手里就有一件一级咒具
const gotHeir = c => { if (blessed(c, 'heir') && !c.gear?.length) rollGear(c, 4); if (blessed(c, 'b_blade')) c.gear = [...(c.gear || []), { n: '释魂刀', g: 5, k: 'blade', m: 1, b: 1, s: 0, q: ['soul'] }]; };
function firstLine(c, id, n) {
  const st = c.st, r = n.old && ROLE[c.branch.id], key = id.replace(/\d/, ''), role = r ? c.sex === 'f' && r.f?.[key] || r.any || r[key] || '四处云游的术师' : '', a = Math.floor(c.age); st.aged = a;
  if (c.age === undefined) { st.aged = undefined; return role && note(c, `你是${role}。`); }
  if (c.kind.id === 'curse') return note(c, a < 1 && c.age < .3 ? '你刚刚诞生，连自己叫什么都不知道。' : `你已经在这世上待了${ageText(c)}。`);
  if (c.kind.id === 'corpse') return note(c, c.age < .3 ? '你刚刚被做出来，身上的棉花还是新的。' : `你被做出来已经${ageText(c)}了。`);
  if (c.branch.id === 'vessel') return note(c, `住在你身体里的那个人，已经死了${longFor(c.age)}。`);
  if (c.branch.id !== 'student' || n.old || n.ship) return note(c, `这一年你${a}岁${role ? '，是' + role : ''}。`);
  const [g, L] = (CLASS[id] || CLASS[/2018/.test(n.date) ? 2018 : 0])?.[a] || [{ 15: '一', 16: '二', 17: '三' }[a] || '四', ''], W = (id === 'finger' && a === 15 ? ['megumi'] : L.split(' ')).filter(w => n.cast.A.includes(w));
  W.forEach(w => bond(c, w, 'pal'));
  note(c, `这一年你${a}岁，在高专读${g}年级` + (id === 'finger' && a === 15 ? '，和伏黑惠同班，整个年级暂时只有你们两个人。' : W.length ? `，和${W.map(w => WHO[w].n).join('、')}是同班同学。` : '。'));
}
// 一晃好几年过去，年纪也跟着长：少年会长开，上了岁数身子骨往下走，手上的活更省力
function older(c) {
  const st = c.st; if (c.age === undefined || !flesh(c) || c.branch.id === 'vessel' || st.reborn) return;
  const n = Math.floor(ageNow(c) + 1e-6), was = st.aged ?? Math.floor(c.age); st.aged = n; if (n - was < 1 || n > 129) return;
  const up = {}, t = [`转眼${n - was === 2 ? "两" : cn2(n - was)}年过去，你从${was}岁走到了${n}岁`];
  if (!c.heaven || c.heaven.id === 'force') {
    if (was < 18 && n > 19 && !c.grown) { up.body = 1; if (n < 56) t.push('个子和力气都长开了'); }
    for (const [at, k] of [[60, 'eff'], [75, 'ctl']]) if (was < at && n >= at) { up.body = (up.body || 0) - 1; if (c.stats[k] > 0) up[k] = 1; }
    if (up.body < 0) t.push('身子骨大不如前，出手倒是越来越省力');
  }
  // 只隔了两三年又没什么变化，就不用专门提一句
  if (n - was < 5 && t.length < 2) return;
  note(c, t.join('，') + '。'); apply(c, up);
}
// 旧照片：到了现代头一回碰上，五条悟和夏油杰只要还在，一见面就是挚友。死了的、被封着的先不算，等放出来再说
function photoed(c, id) {
  const at = orderOf(id), S = c.st.seen; if (!blessed(c, 'b_photo') || at < MODERN.indexOf('plasma')) return;
  const on = { gojo: !['shibuya', 'culling'].includes(id) || lifeOk(c, 'gojo') || flagged(c, 'gojofree'), geto: at <= MODERN.indexOf('parade') || ['geto', 'getoD'].some(k => lifeOk(c, k)) || freeG(c) };
  const L = ['gojo', 'geto'].filter(k => on[k] && !S['photo_' + k] && !buried(c, k) && !aloof(c, k)); for (const k of L) S['photo_' + k] = 1;
  const N = L.filter(k => !['friend', 'partner', 'mentor', 'savior'].includes(c.st.rel[k]?.k)); if (!N.length) return;
  note(c, `${N.map(k => WHO[k].n).join('和')}见过那张旧照片，一见面就把你当成了老朋友。`, 'rel'); for (const k of N) c.st.rel[k] = { k: 'friend', lv: c.st.rel[k]?.lv || 1 };
}
function enter(c) {

  const st = c.st; if (st.i >= 0) planLeft(c, st.path[st.i]); st.i++; const id = st.path[st.i], n = NODES[id]; catchUp(c, id);
  if (bleeds(c)) c.bag = Math.max(bagOf(c), BAG);
  st.ch.push({ id, date: n.date, n: n.n, p: [] }); chapMark(c); wokeUp(c, n);
  const yr = +(/\d{4}/.exec(n.date) || [0])[0];
  if (c.branch.id === 'student' && !n.old) { if (!st.from) st.from = yr; else if (yr - st.from > 3) { c.branch = { id: 'alum', n: '高专术师', t: 7, d: '从高专毕业之后留下来接任务的正式术师。' }; note(c, '这些年里你从高专毕业，留下来当了正式的术师。'); } }
  if (st.i === 0) { firstLine(c, id, n); gotHeir(c); } else { older(c); regrow(c); schooled(c, n); }
  const x = FORM_OF[c.kind.id];
   st.pupDue = 1;
  let t = typeof n.in === 'string' ? (st.path.indexOf(id) < st.i && n.again) || (x && n['in' + x]) || n.in : (st.reborn && ((x && n.in['R' + x]) || n.in.R)) || n.in[st.side];
  t = retold(c, id) || t;
  // 签约那回见过他的人，叫得出他的名字。本事不够的人还上不了那份名单
  if (id === 'edo3') { if (st.rel.kenjaku || st.path.slice(0, st.i).includes('pact') || st.seen.ken_eye) t = t.replace('有个额头带缝合线的人到处', '羂索到处'); if (c.power < 6.5) t = t.replace('今年这份名单上有你', '那份名单已经换了好几张'); }
  if (id === 'yuta' && flagged(c, 'geto') && st.side === 'A') t += '夏油杰也来看他，隔着窗户和五条悟争论里香到底算不算特级。';
  if (st.i) jarPass(c, id); note(c, t);  if (st.pupDue) { st.pupDue = 0; pupilsEnter(c); } onArrive(c, id); clanEye(c, id); echoes(c, id); afterEv(c, id); kenSays(c, id); planEnter(c, id); nightEcho(c, id); photoed(c, id); st.twice = st.meddled = 0;
  st.fresh = 1; st.month = 0; st.fight = null; st.ev = null; const first = !st.i || st.land; st.land = 0; st.days = !first || n.pact ? 0 : PRE[id] ?? 2; st.next = id === 'train' ? 'month' : 'who';
  // 中间那三个年代只挑往哪边去，不再另外安排日子
  if (!first && QUICK.has(id) || id === 'shibuya') st.next = 'ev';
  st.ph = n.pact ? 'pact' : st.days ? 'daily' : st.next;
  if (tenDue(c, id)) { st.ten = 2; st.tenBack = st.ph; st.ph = 'ten'; note(c, tenSays(c), 'web'); }
}

/* ---------- 各个转盘 ---------- */
function dailyList(c) {
  const id = c.st.path[c.st.i], n = NODES[id], T = tags(c), era = n.old ? 'O' : n.ship ? 'Z' : 'M';
  const l = DAILY.filter(e => { const at = e.at.split(' '); return (at.includes(era) || at.includes(id)) && fits(c, e, T) && !absentIn(c, e.d) && !Object.keys(e.rel || {}).some(q => buried(c, q) || unwoken(c, q)); })
    .map(e => ({ ...e, s: '', mark: markOf(e), w: e.w * (e.tag ? 1.4 : 1) * (e.up && Object.values(e.up)[0] > 0 ? knack(c, .14) : 1) * (c.st.seen[e.id] ? .2 : 1) }));
  const fresh = l.filter(e => !c.st.seen[e.id]); if (fresh.length > 2) return fresh;
  return l.length ? l : [{ id: 'quiet', n: '平静的日子', w: 1, t: 3, d: '这段日子什么都没有发生，你难得睡了几个好觉。' }];
}
// 前面的事改变之后，有些事不会再发生
const gone = (c, e, T) => wornIn(c, e) || !!c.jar && !!e.foe?.length && e.foe.every(i => jarHas(c.jar, FOE[i].who)) || flagged(c, 'geto') && GONE_G.has(e.id) || noBrain(c) && GONE_B.has(e.id) || e.id === 's8' && flagged(c, 'host') || e.id === 'f1' && T.has('trait:vessel');
// 两件大事之间隔得越久，能安排的事越多
const SPAN = { y90: 1, y00: 0, plasma: 1, y08: 0, yuta: 1, geto: 1, mahito: 1, event: 1, bridge: 1, shibuya: 1, culling: 1, november: 1, train: 1, shinjuku: 1, pact: 1 };
// 刚穿越过来的那个节点，动手之前有多少空闲。有的一睁眼就是大事当天
const QUICK = new Set(['y90', 'y00', 'y08']);
const PRE = { birth: 0, parade: 0, shibuya: 0, train: 0, culling: 1 };
const DRILL = {
  phys: [
    { id: 'dp1', n: '负重跑山', up: { body: 1 }, d: '你背着两百斤的石头绕着山跑，跑一圈就往筐里多加一块，最后累得趴在山路上动不了。' },
    { id: 'dp2', n: '打木人桩', up: { fight: 1 }, d: '你对着木人桩从早打到晚，打断了十几根，两只手肿得连筷子都拿不住。' },
    { id: 'dp3', n: '瀑布下站桩', up: { body: 1 }, d: '你在瀑布底下站桩，几百斤的水不停地往肩膀上砸，被冲走了就爬回来接着站。' },
    { id: 'dp4', n: '蒙眼挨打', up: { fight: 1 }, d: '你蒙上眼睛让人拿棍子打，只靠听声音来躲，几天下来浑身没有一块好肉。' },
  ],
  ce: [
    { id: 'dc1', n: '一丝咒力劈柴', up: { eff: 1 }, d: '你每次只准自己放出一丝咒力，拿它去劈碗口粗的木头，劈不断就不许睡觉，后院堆起了一人高的柴。' },
    { id: 'dc2', n: '隔空掐火', up: { ctl: 1 }, d: '你隔着一间屋子用咒力去掐蜡烛的火苗，力气一大蜡烛就碎，一晚上掐坏了三大捆。' },
    { id: 'dc3', n: '耗到见底', up: { cap: 1 }, d: '你每天把咒力用到一滴不剩才睡，第二天醒过来浑身发软，爬起来接着用。' },
    { id: 'dc4', n: '轰山壁', up: { out: 1 }, d: '你对着一面山壁轰了半个月，碎石一直滚到山脚下，住在山谷里的人还以为要地震了。' },
  ],
  physK: [
    { id: 'kp1', n: '啃石头', up: { body: 1 }, d: '你天天拿脑袋去撞山里的岩壁，再把撞下来的石头嚼碎吞下去，整片山崖都被你啃出了一个豁口。' },
    { id: 'kp2', n: '追野狗', up: { fight: 1 }, d: '你每天夜里追着山上的野狗跑，追上了也不吃，放它们跑远了再接着追。' },
    { id: 'kp3', n: '跳悬崖', up: { body: 1 }, d: '你从悬崖上一遍一遍往下跳，摔得七零八落，长好了再爬上去接着跳，崖底被你砸出了一大片坑。' },
    { id: 'kp4', n: '偷学打架', up: { fight: 1 }, d: '你躲在暗处看术师打架，看完就回巢穴里照着比划，把墙壁打得全是窟窿。' },
  ],
  ceK: [
    { id: 'kc1', n: '细嚼慢咽', up: { eff: 1 }, d: '你从前把恐惧囫囵吞下去，有一半都漏在了外面。这阵子你逼着自己一口一口慢慢嚼，吃一顿要花大半天。' },
    { id: 'kc2', n: '停住雨滴', up: { ctl: 1 }, d: '下雨天你站在路中间，想用咒力把落下来的雨滴都停在半空，撑了一个晚上，累得头昏脑涨。' },
    { id: 'kc3', n: '占一座坟山', up: { cap: 1 }, d: '你在一座坟山上蹲了七个晚上，来上坟的人都被你吓得扔下供品就跑，你把他们的恐惧和供品一起吃了。' },
    { id: 'kc4', n: '吼塌废屋', up: { out: 1 }, d: '你把咒力灌进喉咙里，对着一间废屋大吼，吼得方圆几里的狗都跟着叫，房梁一根一根往下掉。' },
  ],
};
const DRILL_ID = new Set(Object.values(DRILL).flat().map(e => e.id));
const bodyOnly = noCE;
const markOf = e => gainOf(e) ? nameOf(gainOf(e)) : '';
const gainOf = e => { const k = e.up && Object.keys(e.up)[0]; return k && e.up[k] > 0 ? k : null; };
// 练身体或者练咒力能抽到的事：这个时候本来就会遇上的，加上几样随时都能练的
function drillList(c, k) {
  const own = k === 'phys' ? ['body', 'fight'] : CE, base = DRILL[k + (c.kind.id === 'curse' ? 'K' : '')];
  return [...dailyList(c), ...base.map(e => ({ ...e, mark: markOf(e), t: 6, w: 9 * (c.st.seen[e.id] ? .3 : 1) }))].filter(e => own.includes(gainOf(e)) && canUp(c, gainOf(e)));
}
// 练了有没有用：天赋低的常常白练，高的一次能涨两级。已经练到高处的那一项，再往上也更难
const yields = (c, id) => { const v = c.stats[lands(c, id)] ?? MAX; return [{ id: 0, n: '没有长进', t: 2, w: 20 * knack(c, -.2) * Math.exp(.2 * (v - 5) + .4 * Math.max(0, v - 11)) }, { id: 1, n: '涨一级', t: 7, w: 58 }, { id: 2, n: '连涨两级', t: 10, w: 22 * knack(c, .2) }]; };
// 苦练的时候一转就看结果：涨哪一项、涨几级都在同一个盘上
function trainList(c, k) {
  const ids = [...new Set(drillList(c, k).map(gainOf))], L = ids.map(id => { const y = yields(c, id), W = sum(y.map(o => o.w)); return { id, y: y.map(o => o.w / W / ids.length * 100) }; });
  return [{ id: 'no', n: '没有长进', t: 2, w: sum(L.map(o => o.y[0])) }, ...L.map(o => ({ id: o.id, n: nameOf(o.id) + '涨一级', s: nameOf(o.id), t: 7, w: o.y[1] })), { id: 'two', n: '连涨两级', t: 10, w: sum(L.map(o => o.y[2])) }];
}
// 剧情里再得一个生得术式：开局选了刻印松动才有这三条路，换脑和模仿本来就靠别人的术式吃饭，机会大一些
const hasArt = (c, id) => c.art?.id === id || !!c.arts?.includes(id), artById = id => allArts.find(a => a.id === id);
const canSeal = c => !!c.art && !bodyOnly(c) && (c.arts?.length || 0) < 3, sealLuck = c => canSeal(c) && blessed(c, 'twin') ? .08 * (['brain', 'copy'].includes(c.art.id) ? 3 : 1) : 0;
// 转盘上放十二个，每次不一样，越厉害的格子越小
function sealList(c) {
  let s = c.st.seed % 2147483646 + 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, take = (l, n, w) => l.filter(a => !hasArt(c, a.id)).map(a => [rnd(), a]).sort((x, y) => x[0] - y[0]).slice(0, n).map(([, a]) => ({ ...a, w }));
  return [...take(artsIn('common'), 4, 12), ...take(artsIn('strong'), 4, 9), ...take(artsIn('clan'), 2, 5), ...take(artsIn('special'), 2, 3)];
}
function gainArt(c, id) {
  const a = thenD(c, artById(id)); c.arts = [...(c.arts || []), id]; if (id === 'spirit') c.jar ||= {}; note(c, `你的身体里又多了一道刻印，生得术式${a.n}。${a.d}`, 'up'); apply(c, { ctl: 2 }); c.arted = (c.arted || 0) + 1; flag(c, `得到了第${CN[c.arts.length + 1]}个生得术式，${a.n}`);
}
// 对手是哪个术式的主人
const artFrom = (c, id) => { if (FOE[id].art) return artById(FOE[id].art); const nm = [foeOf(c, id).n, WHO[FOE[id].who]?.n].filter(Boolean); return allArts.find(a => a.by && MOVES[a.id] && !RESTED.has(a.id) && nm.some(n => a.by.split('、').some(b => n.includes(b)))); };
// 人用赤血操术要流自己的血，出门得带血袋。咒灵和咒骸拿咒力化成血，不用带
const bleeds = c => hasArt(c, 'blood') && !['curse', 'corpse'].includes(c.kind.id), BAG = 3, bagOf = c => c.bag ?? BAG;
function studyList(c) { const l = studyBase(c), w = sum(l.map(o => o.w)) * sealLuck(c); return w ? [...l, { id: 'q9', n: '第二道刻印', s: '刻印', w, t: 13, d: '你试招的时候，身体里忽然亮起了另一道从来没有见过的刻印。' }] : l; }
function studyBase(c) {
  if (bodyOnly(c)) return [
    { id: 'q0', n: '空手而归', w: 34, t: 2, d: '你跑遍了各地的黑市和旧仓库，看中的全是假货。' }, canUp(c, 'fight') && { id: 'q1', n: '试出手感', w: 36, t: 7, up: { fight: 1 }, d: '你没有买到想要的兵器，倒是把人家店里的刀枪棍棒试了个遍，手感好了不少。' },
    toolList(c).length && { id: 'q2', n: '找到特级咒具', s: '特级咒具', w: 16, t: 12, d: '你在一座塌了半边的仓库底下，摸到了一件用封条缠得密密麻麻的东西。' }].filter(Boolean);
  return [
    { id: 'q3', n: '毫无头绪', w: 34 * knack(c, -.15), t: 2, d: c.kind.id === 'curse' ? '你蹲在黑暗里想了半个月，怎么都想不出新的花样，气得把自己的影子咬掉了一块。' : '你把自己关起来想了大半个月，写满的纸堆了一地，最后全揉成团扔进了火里。' },
    canUp(c, 'ctl') && { id: 'q4', n: '手感变细', w: 36, t: 7, up: { ctl: 1 }, d: '新招没有琢磨出来，不过这些天一直在摆弄咒力，控制起来比以前细了不少。' },
    highList(c).length && { id: 'q5', n: '摸到新招', w: 26 * knack(c, .18), t: 12, d: '你把想法一个一个试过去，终于有一个真的能用了。' }].filter(Boolean);
}
// 能陪你切磋的人：交情好、眼下就在附近，挑他这个年份的样子
const FORM = {
  gojo: n => ['birth', 'plasma'].includes(n) ? 'gojo06' : 'gojo', geto: n => ({ plasma: 'geto06', geto: 'geto07' })[n] || 'geto17', nanami: n => ['plasma', 'geto'].includes(n) ? 'nanamiY' : 'nanami',
  maki: (n, c) => ['yuta', 'parade', 'eve17'].includes(n) ? 'maki17' : ['culling', 'train', 'shinjuku'].includes(n) && !(c && lifeOk(c, 'mai')) ? 'makiZ' : 'maki18', yuta: n => n === 'yuta' ? 'yuta17' : 'yuta',
  yuji: n => ['finger', 'mahito'].includes(n) ? 'yujiA' : ['train', 'shinjuku'].includes(n) ? 'yujiC' : 'yujiB', megumi: n => ['finger', 'mahito'].includes(n) ? 'megumi' : 'megumiB', nobara: n => ['finger', 'mahito'].includes(n) ? 'nobara' : 'nobaraA',
  mahito: n => n === 'shibuya' ? 'mahitoB' : 'mahitoA', kenjaku: () => null, sukuna: () => null, hakari: () => null,
};
const SPAR_LINE = ['你约{n}打了一场，说好点到为止，头一下就把地面踩裂了。', '{n}说光练不打没有意思，让你把会的全使出来。', '你和{n}找了片没人的空地画了个圈，先出圈的人请客。', '{n}看你练得没精神，卷起袖子招手让你过去。'],
  SPAR_K = ['{n}说光躲着长个子没有用，让你把会的全使出来。', '你和{n}在没人的海滩上打了起来，头一下就把沙子全掀进了海里。', '{n}嫌你最近太懒，抬手就先给了你一下。'];
function sparWith(c) {
  const id = c.st.path[c.st.i], l = castOf(c).filter(w => good(c, w) && !isKid(c, w) && canFight(c, w)).map(w => ({ w, f: FORM[w] ? FORM[w](id, c) : Object.keys(FOE).find(k => FOE[k].who === w) })).filter(x => x.f && FOE[x.f] && !c.st.seen['spar' + c.st.i + x.w]);
  return l.sort((a, b) => fpow(FOE[b.f]) - fpow(FOE[a.f]))[0];
}
const sparEv = (c, s) => { const L = c.kind.id === 'curse' ? SPAR_K : SPAR_LINE; return { id: 'spar' + c.st.i + s.w, n: `和${WHO[s.w].n}切磋`, t: 7, foe: [s.f], kill: 0, job: 1, d: L[(c.st.seed >>> 6) % L.length].replace('{n}', WHO[s.w].n) }; };
const jobEv = c => ({ ...common(c), job: 1 });
// 调伏式神：按顺序一只一只来，只能一个人带着已经调伏的式神去打。打输了式神钻回影子里，下次重新来过，只有魔虚罗会要命
const nextShiki = c => hasArt(c, 'shadow') ? SHIKI.find(q => !q.fuse && !tamedOf(c).includes(q.id)) : null;
const riteEv = c => {
  const q = nextShiki(c), last = q.id === 'mahoraga';
  return { id: 'rite_' + q.id, n: '调伏' + q.n, t: q.t, foe: [q.id], kill: last ? 2 : 1, big: last ? 1 : 0, job: 1, solo: 1, rite: q.id, ...(last ? { flag: '一个人调伏了魔虚罗' } : {}),
    d: last ? `你一个人站在${spotWord(c)[0]}正中间，抬起双拳，把那段咒词从头念了一遍。影子翻涌起来，两声狼嚎过后，一个比树还高的东西从里面站了起来，头顶的法阵停在第一格。` : spotted(c, q.d),
    win: last ? '法阵停住了。魔虚罗低下头，一点一点沉进你的影子里。' + (whenOf(c) < 1700 ? '从来没有一个人能调伏它' : '禅院家几百年里没有一个人能调伏它') + '，从今往后它只听你一个人的。' : spotted(c, q.win) };
};
function planList(c) {
  const k = c.kind.id === 'curse' ? 'K' : c.st.side, old = here(c).old, e = jobEv(c), sp = sparWith(c), se = sp && sparEv(c, sp), P = isK(c) ? [] : drillList(c, 'phys'), E = bodyOnly(c) || isK(c) || !sees(c) ? [] : drillList(c, 'ce'), s = sees(c) ? studyList(c) : [], W = sum(s.map(o => o.w)), top = s.find(o => o.t === 12), up = s.find(o => o.up);
  return [
    ...pupilPlans(c),
    lazy({ id: 'job', n: '出任务', t: 7, via: 'job', ev: e, go: { A: old ? '接一件差事' : '出任务', B: '接一单活', K: '出去觅食', C: '去闹鬼的地方看看' }[k] }, () => ''),
    sp && lazy({ id: 'spar', n: '切磋', t: 7, via: 'job', ev: se, go: `找${WHO[sp.w].n}切磋` }, () => ''),
    canWake(c) && sees(c) && { id: 'wakey', n: '觉醒术式', t: 12, via: 'wakey', p: tryRate(c), go: '试着觉醒术式', h: `这次有${Math.round(tryRate(c) * 100)}%的机会，不成下次更高` },
    ...pathPlans(c).filter(o => sees(c) || o.id !== 'prep' && !o.arc),
    P.length && { id: 'phys', n: '练身体', t: 7, via: 'drill', go: k === 'K' ? '磨利爪牙' : '苦练拳脚', h: '体质或体术' },
    E.length && { id: 'ce', n: '练咒力', t: 7, via: 'drill', go: '打磨咒力', h: '咒力四项里的一项' },
    owns(c, 'smith') && { id: 'forge', n: '制作咒具', t: 9, via: 'forge', go: '制作咒具', h: `${peak(c) ? `手艺到了极巅，${Math.round(divineRate(c) * 100)}%炼出神兵` : `手艺是${CRAFT[craftLv(c)]}，${Math.round(smithRate(c) * 100)}%能做成`}${brokenOf(c).length ? `，还有${brokenOf(c).length}件等着修` : ''}` },
    ...jarPlans(c),
    canSew(c) && { id: 'sew', n: '制作咒骸', t: 8, via: 'sew', go: '制作咒骸', h: `手艺是${CRAFT[sewLv(c)]}，${c.dolls?.length ? `身边有${c.dolls.length}具` : '做好了打仗的时候跟你一起上'}${wrecks(c).length ? `，${wrecks(c).length}具等着修` : ''}` },
    s.length > 1 && { id: 'study', n: '钻研', t: 7, via: 'study', go: bodyOnly(c) ? '寻访咒具' : '钻研新招', h: bodyOnly(c) ? '可能找到特级咒具' : c.art && owns(c, 'barrier') && !owns(c, 'domain') ? '会结界术，更容易觉醒领域展开' : '可能学到高级技巧' },
    bleeds(c) && bagOf(c) < 5 && { id: 'bag', n: '备血', t: 7, via: 'bag', go: '去备几袋血', h: `身上还有${bagOf(c)}袋` },
    rctLv(c) && rxUp(c) < SKILLED.length && { id: 'mendx', n: '精修', t: 8, via: 'mendx', go: k === 'K' ? '重塑身体' : '精修反转术式', h: `现在是${TIER[rctLv(c)]}` },
    canTrack(c) && lazy({ id: 'track', n: '去找羂索', s: '找羂索', t: 12, via: 'track', go: '去找羂索', ev: trackEv(c) }, () => `${Math.round(trackRate(c) * 100)}%找得到他`),
    visitList(c).length && { id: 'visit', n: '找人', t: 6, via: 'visit', go: '去找人', h: '加深交情，或者认识新的人' },
    sceneList(c).length && { id: 'stroll', n: '出门走走', t: 6, via: 'stroll', go: '出门走走', h: '碰见什么看运气' },
  ].filter(Boolean);
}
// 平时每过一次还没碰上“不对劲”，下一次那一格就大一点，碰上了从头算起
const ODD = .025;
// 按权重挑几样出来，同一步里怎么看都是这几样
function some(c, L, n) { let s = (c.st.seed ^ 0x5bd1e995) % 2147483646; s = (s < 0 ? s + 2147483646 : s) + 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; rnd(); return L.map(e => [-Math.log(rnd()) / e.w, e]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]); }
// 没有术式的人，每安排一次日常就离觉醒近一点。被天与咒缚拿走术式的人醒不过来
const canWake = c => !c.art && c.tier !== undefined && !bodyOnly(c), WAKE = { sorcerer: .09, curse: .09, corpse: .07, human: 1.3 }, wakeRate = c => WAKE[c.kind.id] + (c.kind.id === 'human' ? .4 : .04) * (c.st.dream || 0);
// 专门花时间去试，机会比等着它自己来大。普通人最容易，每试一次又多一截
const tryRate = c => { const n = c.st.dream || 0; return c.kind.id === 'human' ? Math.min(.97, .6 + .15 * n) : Math.min(.9, .16 + .06 * n); };
const WAKE_D = {
  sorcerer: '你练到一半，身上突然浮出一道从没见过的刻印，烫得你把外套都扯了下来。等刻印凉下来，你知道自己有术式了。', human: '你发了三天高烧，退烧以后满街都能看见从前看不见的东西，手上还多了一股使不完的劲。',
  curse: '你这阵子吃得太饱，咒力在肚子里胀得难受，一个嗝打出来，把半间屋子都掀飞了。', corpse: '你的核半夜突然发烫，震得整间屋子嗡嗡响，柜子上的东西掉了一地。天亮以后，你发现自己有术式了。',
};
function wake(c) {
  const st = c.st; st.dream = 0; note(c, WAKE_D[c.kind.id]);
  // 普通人一直没有正经的咒力，醒过来的时候一起补上
  if (c.kind.id === 'human' && !['awake', 'vessel', 'ancient'].includes(c.branch.id)) { c.branch = asIn(c, BRANCH.human.list.find(b => b.id === 'awake')); st.tags.add('f:awaken'); const up = {}; for (const id of CE) up[id] = Math.max(1, Math.min(3, 5 - c.stats[id])); apply(c, up); }
  flag(c, '觉醒了自己的生得术式'); c.tier = undefined; c.art = undefined; st.days = Math.max(1, st.days); spent(c);
}
// 不自己挑的时候，平时的转盘里也有任务和钻研
function lifeList(c) {
  const K = c.kind.id === 'curse' ? 'K' : '', k = K || c.st.side, s = studyList(c);
  const l = some(c, [...dailyList(c), ...(K ? [] : [...DRILL.phys, ...(bodyOnly(c) ? [] : DRILL.ce)]).filter(e => canUp(c, gainOf(e))).map(e => ({ ...e, mark: markOf(e), t: 6, w: 4 * (c.st.seen[e.id] ? .3 : 1) }))], 8), W = sum(l.map(o => o.w));
  for (const o of pathPlans(c)) if (o.via !== 'ghost') l.push({ ...o, s: o.n.slice(0, 5), w: W * (o.via === 'rumor' ? .5 : o.via === 'molt' ? .6 : o.via === 'arc' ? .16 : .1), d: '' });
  if (canWake(c)) l.push({ id: 'wake', n: '觉醒术式', s: '觉醒', w: W * wakeRate(c), t: 12, via: 'wake', d: '' });
  if (owns(c, 'smith')) l.push({ id: 'forge', n: '制作咒具', w: W * .2, t: 9, via: 'forge', d: '' });
  if (canSew(c) && ((c.dolls?.length || 0) < DOLL_MAX || wrecks(c).length)) l.push({ id: 'sew', n: '制作咒骸', w: W * .12, t: 8, via: 'sew', d: '' });
  for (const o of jarPlans(c)) l.push({ ...o, s: o.id === 'haul' ? '收咒灵' : o.n.slice(2, 7), w: W * (o.id === 'haul' ? .2 : .14), d: '' });
  if (visitList(c).length) l.push({ id: 'visit', n: '去找人', w: W * .1, t: 6, via: 'visit', d: '' }); if (sceneList(c).length) l.push({ id: 'stroll', n: '出门走走', w: W * .1, t: 6, via: 'stroll', d: '' });
  if (sealLuck(c)) l.push({ id: 'sealed', n: '身体不对劲', s: '不对劲', w: W * (sealLuck(c) + ODD * (c.st.odd || 0)), t: 13, via: 'sealed', d: '' });
  return [...l, { id: 'job', n: { A: '出任务', B: '接一单活', K: '出去觅食', C: '撞见怪事' }[k], w: W * .34, t: 7, via: 'job', ev: jobEv(c), d: '' }, s.length > 1 && { id: 'study', n: bodyOnly(c) ? '寻访咒具' : '钻研新招', w: W * .12, t: 8, via: 'study', d: '' }].filter(Boolean);
}
function goPlan(c, o) {
  const st = c.st;
  if (o.via === 'job') return doEvent(c, o.ev); if (goPath(c, o)) return;
  if (o.via === 'visit') { st.ph = 'visit'; return; }
  if (o.via === 'wake') return wake(c);
  if (o.via === 'wakey') { st.tryP = o.p; st.ph = 'wakey'; return; }
  if (o.via === 'sealed') { note(c, c.kind.id === 'curse' ? '你吞下去的那个术师怎么都消化不掉，半夜里，他的刻印在你身上亮了起来。' : '你半夜疼醒，掀开衣服一看，胸口多了一道不属于自己的刻印。'); st.back = 'spent'; st.ph = 'seal'; return; }
  if (o.via === 'forge' || o.via === 'track') { st.ph = o.via; return; }
  if (o.via === 'sew') { if (wrecks(c).length || canTrio(c)) st.ph = 'sewmenu'; else sewStart(c); return; }
  if (o.via === 'stroll') { st.resume = '@'; st.ph = 'meet'; return; }
  if (o.via === 'haul') return haul(c);
  if (o.via === 'bag') { c.bag = Math.min(8, bagOf(c) + 4); note(c, here(c).old ? '你把攒下来的血封进竹筒，用蜡封好口，一支一支挂在了腰上。' : '你请校医抽了几袋血冻起来，出门的时候全塞进了外套里。'); return spent(c); }
  if (o.via === 'mendx') {
    note(c, c.kind.id === 'curse' ? '你躲在暗处一遍一遍重塑自己的身体，拆掉一条胳膊再重新长，长歪了就再拆一次。' : here(c).old ? '你在村口替人治了几天伤，从擦伤一路治到断骨，隔壁村的人都抬着伤员赶了过来。' : '你在医务室帮了几天忙，从擦伤一路治到断骨，来看病的人排到了走廊外面。');
    const up = train(c, 4); note(c, up ? `${rctName(c)}升到了${TIER[up]}。` : `${rctName(c)}又熟练了一些。`, up ? 'up' : ''); return spent(c);
  }
  st.drill = o.id; st.ph = o.via;
}
const YIELD_NO = ['你练得很勤，可是没什么效果。', '折腾了这么久，还是原来的水平。', '道理你都明白，手上就是跟不上。', '这段时间没有练出什么名堂。'], YIELD_FLAT = ['可惜实力没有跟着涨上去。', '过后再试，和从前没有什么两样。', '热闹是热闹，本事没什么长进。'];
// 一件事做完，还有时间就接着安排
function spent(c, quiet) {
  const st = c.st; sawIt(c); if (st.rest) quiet = 1; st.gain = null; st.fight = null; st.ev = null; if (st.ph === 'over') return; if (c.gut) c.gut--; if (!quiet && !st.molt && !st.shell && roam(c)) return;
  const nx = --st.days > 0 ? 'daily' : st.next || 'who'; if (!quiet && !st.hurt && bumps(c)) { st.resume = nx; st.ph = 'meet'; } else st.ph = nx;
}
// 见完一个人。专门去找人的，这个空闲日子就过去了；平时的话，有一半机会接着再碰见一个
function parted(c) { const st = c.st; heart(c, st.who); if (st.visit) { st.visit = 0; return spent(c, 1); } if (!st.twice && hash([st.seed, 'twice'].join()) % 100 < 55) { st.twice = 1; st.ph = 'who'; } else st.ph = 'ev'; }
const SEEK_K = ['你去{n}待的地方找它，你们一直待到了天黑。', '你去的时候，{n}正好闲着。', '你陪{n}换了一个新地方住，路上说了很多话。', '你带着{n}去没有人的街上转了一圈。'];
// 处得不好的人，去找他是为了把话说开
const SEEK_BAD = ['你去找{n}，想把从前的事说清楚。', '你在{n}常去的地方等了一下午，{n}看见你，皱着眉头走了过来。'];
const SEEK = ['你带着点心去找{n}，两个人一直聊到了天黑。', '你去的时候，{n}正好闲着。', '你帮{n}搬了一整天的东西，搬完一起坐在台阶上吃饭。', '你陪{n}跑了一趟腿，回来的路上说了很多话。', '你约{n}出来吃饭，到了付钱的时候，两个人抢了半天。'];
function eventList(c) {
  const n = here(c), T = tags(c);
  const l = evsOf(c).filter(e => !e.own && fits(c, e, T) && !gone(c, e, T)).map(e => ({ ...e, s: '', w: e.w * (e.flag ? 1.7 : 1) }));
  if (n === NODES.shibuya && flagged(c, 'host')) l.push({ ...HOST_RISE });
  l.push(...lifeOpts(c), common(c));
  return l;
}
// 提示等到真要显示的时候才写
const lazy = (o, f) => { let v; return Object.defineProperty(o, 'h', { get: () => v ??= f(), enumerable: false, configurable: true }); };
// 对面认得你，这一仗不用打：交情好的、同一家的，还有从前被你救过的
const owed = (c, e) => !!e.owed && lifeOk(c, e.owed), spared = (c, e) => !!e.safe && (good(c, e.safe) || c.clan?.id === e.safe) || owed(c, e);
// 这件事要不要动手，多半对上谁
function rival(c, e) {
  if (!e?.foe || spared(c, e)) return null;
  const l = foeList(c, e), top = l.reduce((x, y) => y.w > x.w ? y : x); return { n: top.n + (top.id === 'sukunaT' ? '，打完还有原身' : ''), t: top.t, more: l.length > 1 ? l.length : 0, lo: Math.min(...l.map(o => o.t)), hi: Math.max(...l.map(o => o.t)), sneak: !!e.boost, risk: e.held || e.job && !e.solo && !e.deadly ? 0 : e.kill ?? 1 };
}
// 打宿傩的时候自己排第几个上，越往后他身上的伤越多
const orderList = c => queueOf(c).map((q, i) => { const e = { ...here(c).ev.find(e => e.id === 'x1'), ...q.e, id: q.id, w: q.out ? 0 : Math.exp(-(((q.lv - c.power) / 2.2) ** 2)) + .02, ...(q.out ? { off: 1 } : {}) }; return lazy({ ...e, at: i, go: q.n, n: q.n, s: q.s, t: q.t }, () => ''); });
function hint(c, e) {
  if (e.line) return '自己排第几个上'; if (e.life) return e.h;
  const side = e.turn ? `，转投${e.turn === 'A' ? '术师' : '诅咒师'}` : ''; if (rival(c, e)) return side.slice(1);
  const up = Object.keys(e.up || {}).map(nameOf);
  return '不用动手' + ({ awaken: '，觉醒成术师', zero: '，咒力归零，体质和体术大涨', twin: '，天赋和四项属性一起涨' }[e.fx] || '') + (e.give ? '，学会' + SKILLS.find(s => s.id === e.give).n : '') + (up.length ? `，${up.join('、')}会涨` : '') + (e.end ? '，故事到此为止' : '') + side;
}
// 关键节点给你挑的几件事：能改变历史的排前面，实力差一点也让你去，再留一条不用拼命的路。没有现成的事管得到、又轮得到你去管的人，单独摆在后面
function pickList(c) {
  const id = c.st.path[c.st.i]; if (!PICK[id]) return null; const own = lifeOpts(c);
  const all = canDo(c).filter(e => !(e.id === 'g7' && own.some(o => o.life === 'girls'))); if (id === 'shibuya' && flagged(c, 'host')) all.push(HOST_RISE);
  const rank = e => (e.line ? 9 : 0) + (e.tag ? 5 : 0) + (e.flag || DECIDES[e.id] ? 4 : 0) + (e.own ? 4 : 0) + (e.big ? 1 : 0) + e.w * .05, sorted = [...all].sort((a, b) => rank(b) - rank(a)), top = clamp(5 - own.length, 2, 4);
  const L = sorted.slice(0, top), calm = sorted.find(e => !e.foe && !e.own); if (calm && !L.includes(calm)) L.push(calm); else if (sorted[top]) L.push(sorted[top]);
  // 写好的不够四件，再添一件平常的任务。打大仗的那一天没有人还去接平常的任务
  const plain = L.length + own.length < (['parade', 'shibuya', 'shinjuku', 'modulo3'].includes(id) ? 2 : 4) ? [common(c)] : [];
  return L.length + own.length + plain.length > 1 ? [...[...all.filter(e => L.includes(e)), ...plain].map(e => lazy({ ...e, s: '', go: e.go || GO[e.id] || COMMON_GO[e.id] || e.n, where: '' }, () => hint(c, e))), ...own] : null;
}
const ASK = c => { const id = c.st.path[c.st.i], q = PICK[id]; if (here(c) === NODES.geto && flagged(c, 'geto')) return '这个夏天你想做什么？'; return typeof q === 'string' ? q : q[c.st.side]; };
function foeOf(c, id) {
  let f = FOE[id]; if (c.st?.ev?.lift) f = { ...f, b: f.b + c.st.ev.lift };
  // 事情里给对手起了称呼，就照那个称呼叫他
  if (c.st?.ev?.as && id === c.st.ev.foe?.[0]) f = { ...f, n: c.st.ev.as, nm: c.st.ev.as };
  // 古代碰见的宿傩，还有冰里刚走出来的那个，都还没有跟五条悟打过

  if (id === 'kenjaku' && !inGeto(c)) f = { ...f, b: 2.5, a: ['抬手压下重力，你整个人陷进了地板', '展开没有外壳的领域，四周的楼一起往下塌', '用上一具身体留下的术式，逼得你退到了墙角'] };
  return f;
}
// 跟着他一起上的有谁：写好的照写好的来，平常的任务看运气。和你有交情的不会站到对面
function crewOf(c, e, id) {
  const p = PACK[e?.id], m = MOB[id], sane = l => l.filter(x => !(e.kill !== 0 && FOE[x].who && good(c, FOE[x].who))); if (!e) return [];
  if (e.gang) return sane(e.gang.filter(x => x !== id)); if (p) return sane(p[id] || []); if (!m || e.kill === 0 || e.big || e.boost || e.as || SOLO.has(e.id)) return [];
  const h = hash([e.id, c.st.i, id, c.st.wins, c.st.loss].join('|')) % 100; return sane(m.slice(0, h < 25 ? 1 : h < 50 ? 2 : 0));
}
function foeList(c, e) {
  const cnt = {}; e.foe.forEach(f => cnt[f] = (cnt[f] || 0) + 1);
  let ids = Object.keys(cnt);
  // 伏黑甚尔活着，就没有人能把他从死人里叫回来
  if ((lifeOk(c, 'toji') || c.st.seen.tojiOut) && ids.length > 1) ids = ids.filter(i => i !== 'tojiS');
  if (e.kill !== 0) { const k = ids.filter(i => !(FOE[i].who && good(c, FOE[i].who))); if (k.length) ids = k; }
  // 收进肚子里的那几个不会再冒出来
  if (c.jar) { const k = ids.filter(i => !jarHas(c.jar, FOE[i].who)); if (k.length) ids = k; }
  // 身体已经被你换走的人也一样
  if (c.st.worn) { const k = ids.filter(i => !wornOff(c, FOE[i].who || i)); if (k.length) ids = k; }
  // 谁领头都是同一伙人的，只留最强的那个来领头
  const G = ids.map(i => [i, ...crewOf(c, e, i)]), same = (a, b) => [...a].sort().join() === [...b].sort().join(), strong = i => fpow(foeOf(c, i));
  const L = G.filter((g, i) => !G.some((o, j) => j !== i && same(o, g) && (strong(o[0]) > strong(g[0]) || strong(o[0]) === strong(g[0]) && j < i))).map(g => { const i = g[0], f = foeOf(c, i), F = fpow(f) + .25 * (g.length - 1), r = f.who && c.st.rel[f.who], n = gangName(c, g), s = f.n.replace(/^.*的(?=.{3,})/, ''); return { id: i, n, s: g.length < 2 ? s.slice(0, 7) : n.length < 8 ? n : s.slice(0, 5) + (CURSED.has(i) ? '一群' : '一伙'), w: cnt[i] * ((r ? { nemesis: 4, hunt: 2.5 }[r.k] || 1 : 1) * Math.exp(-(((F - c.power + (e.any ? .5 : .1)) / (e.any ? 2.1 : 1.6)) ** 2)) + (e.any ? .0004 : .015)), t: foeGrade(i), d: `对手是${n}，${g.length > 1 ? '领头的' : ''}评级${TIER[foeGrade(i)]}。` }; });
  // 叫法一样、本事不一样的只留跟你最合适的那一个，免得牌上看着是两张一样的
  if (e.any) for (let i = L.length; i--;) if (L.some((o, j) => j !== i && o.n === L[i].n && (o.w > L[i].w || o.w === L[i].w && j < i))) L.splice(i, 1);
  if (!e.any || L.length < 5) return L;
  // 同一件事不管看几遍都是这四个
  let q = hash([e.id, c.st.i, c.st.wins, c.st.loss].join('|')) % 2147483646 + 1; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; rnd();
  return L.map(o => [-Math.log(rnd()) / o.w, o]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]).sort((a, b) => a.t - b.t);
}
// 打倒的人里，谁的术式能夺过来
const prize = c => c.st.fight.foes.filter(u => !u.off).map(u => ({ id: u.id, a: artFrom(c, u.id) })).find(x => x.a && !hasArt(c, x.a.id));
// 六项都练到了超特附近，再想靠打架涨就难得多
const hardOf = c => { const lv = STATS.filter(s => s.id !== 'gift' && c.stats[s.id] > 2).map(s => c.stats[s.id]); return Math.exp(-.35 * Math.max(0, sum(lv) / (lv.length || 1) - 10.5)); };
function growList(c) {
  const st = c.st, f = st.fight, col = st.won ? 0 : 1, up = Object.keys(c.stats).filter(k => canUp(c, k)).length;
  const m = Math.exp(.18 * clamp(f.F - c.power, -2, 3)) * knack(c, .21) * (Object.values(st.rel).some(r => r.k === 'mentor') ? 1.2 : 1);
  const hard = hardOf(c);
  const high = highList(c).length, tool = toolList(c).length;
  const l = GROW.map(o => ({ ...o, w: o.w[col] * (o.id === 'none' ? (f.flash ? .15 : 1) * (nightOn(c) ? st.night.drunk ? .35 : Math.max(1, st.night.f) : 1) * (st.ev?.job && st.won ? .4 : 1) : o.id === 'skill' ? m : m * hard) * (o.id === 'two' || o.id === 'leap' ? knack(c, .1) : 1) * (o.id === 'skill' && f.flash ? 1.8 : 1) })).filter(o => o.id === 'none' || (o.id === 'skill' ? high : o.id === 'two' ? up > 1 : up > 0));
  const a = st.won && !st.ev?.job && sealLuck(c) && prize(c)?.a; if (a) l.push({ id: 'steal', art: a.id, n: `夺到${a.n}`, s: '夺术式', t: 13, w: sum(l.map(o => o.w)) * sealLuck(c) * 1.6 });
  if (tool) l.push({ id: 'tool', n: '得到特级咒具', s: '特级咒具', t: 12, w: (c.heaven && c.heaven.id !== 'force' ? 13 : 5) * (st.won ? 1 : .4) });
  return l;
}
function toolList(c) { return (c.heaven && c.heaven.id !== 'force') || owns(c, 'weapon') ? TOOLS.filter(t => !owns(c, t.id)) : []; }
function highList(c) {
  const h = c.heaven?.id, S = c.stats, big3 = c.clan && BIG3.includes(c.clan.id), curse = c.kind.id === 'curse', old = here(c)?.old, nara = /^nara/.test(c.st?.path[c.st.i]);
  if (h === 'zero') return owns(c, 'soul') ? [] : [{ ...SKILLS.find(s => s.id === 'soul'), w: 1 }];
  const can = {
    rct: !h && !curse && c.kind.id !== 'corpse' && S.ctl >= 3, rctout: owns(c, 'rct'), rev: c.art && (owns(c, 'rct') || hasArt(c, 'infinity') && !c.heaven), domain: c.art && Math.min(S.ctl, S.cap) >= (owns(c, 'barrier') ? 3 : 4), open: owns(c, 'domain') && S.ctl >= 8, barrier: S.ctl >= 6, repair: owns(c, 'domain') && owns(c, 'rct') && S.ctl >= 7,
    max: c.art && S.ctl >= 4, ext: c.art, amplify: S.ctl >= 6, flash: S.fight >= 4 && S.out >= 3, simple: !curse && !nara && !owns(c, 'kage'), kage: !curse && !nara && S.fight >= 4, basket: old || c.st.reborn, petal: big3, soul: S.ctl >= 6 || c.trait?.id === 'vessel', science: !curse && S.ctl >= 5, smith: S.ctl >= 3, vow: S.ctl >= 2, object: old && !FORM_OF[c.kind.id], chant: c.art,
  };
  return SKILLS.filter(s => HIGH[s.id] && can[s.id] && !owns(c, s.id)).map(s => ({ ...s, raw: s.n, n: skillName(c, s), s: s.s || s.n, w: HIGH[s.id] * (s.id === 'domain' ? (S.ctl >= 7 ? 1.5 : 1) * (owns(c, 'barrier') ? 3 : owns(c, 'veil') ? 1.3 : 1) : 1) * (s.id === 'smith' && curse ? .5 : 1) }));
}
function whatList(c) {
  return STATS.filter(s => canUp(c, s.id) && !c.st.got?.includes(s.id)).map(s => {
    const k = lands(c, s.id), v = c.stats[k], to = Math.min(v + (c.st.leap ? 2 : 1), MAX);
    return { id: s.id, n: s.n, w: Math.max(.35, 13.3 - v) ** 1.1 * (k === s.id ? 1 : .7) * ((c.st.fight?.fav || c.st.fav)?.[s.id] || 1), t: to, on: k, to };
  });
}
function fateList(c) {
  const st = c.st, k = st.fight.kill, e = st.ev, help = allies(c).length || Object.keys(st.rel).some(id => good(c, id));
  const spare = hasArt(c, 'brain') || c.trait?.id === 'spare';
  return FATE.map(o => {
    let w = o.w[k] * (e?.job && !e.solo && !e.deadly && (o.id === 'dead' || o.id === 'scar') ? 0 : 1), x = { ...o };
    if (o.id === 'dead') { w *= (blessed(c, 'tough') ? .35 : 1) * (owns(c, 'rct') ? .45 : 1) * (help ? .75 : 1) * (c.art?.id === 'undying' ? .03 : 1) * (endless(c) ? .5 : 1); if (e?.catch) { w = 34; x.n = '被收服'; } else if (spare) { x.id = 'spare'; x.n = '换一具身体'; x.t = 8; } else if (c.kind.id === 'curse') x.n = '被祓除'; }
    if (o.id === 'saved') w *= (help ? 1 : .5) * (blessed(c, 'charm') ? 1.8 : 1);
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
  if (fx === 'twin') { const T = c.stats.gift; c.stats.gift = Math.min(12, T + 2); if (c.stats.gift > T) note(c, `天赋从${GIFT[T]}升到了${GIFT[c.stats.gift]}。`, 'up'); apply(c, { body: 1, fight: 1, out: 1, cap: 1 }); }
}
function doEvent(c, e) {
  const st = c.st; beforeYou(c, e); if (e.rite) { if (!st.spot) { st.ph = 'spot'; return; } st.spot = ''; } if (st.invite && !e.job && e.foe && st.inviteAt === st.i && !tiedUp(c, st.invite) && !e.foe.some(x => FOE[x].who === st.invite)) { e = { ...e, ally: [st.invite, ...(e.ally || []).filter(x => x !== st.invite)] }; st.invite = ''; }
  st.ev = e; st.seen[e.id] = st.seen['ev_' + e.id] = 1; let d = soberUp(c, e.d);
  if (flagged(c, 'host')) { if (e.id === 'c9') d = '总监部恢复了你的死刑，禅院直哉抢着来领这份功劳，在废弃的楼群里截住了你们。'; if (e.id === 'k2') d = d.replace('狗卷棘的喉咙已经喊出了血', '宿傩在你体内笑出了声'); }
  if (e.id === 't2' && flagged(c, 'gojofree')) d = d.replace('五条悟从狱门疆里出来之后，先去了一趟总监部', '涩谷的事一结束，五条悟就去了一趟总监部');
  if (e.life === 'uraume24') lastWord(c); note(c, d); if (e.eyes && !sees(c)) st.seen.eyes = 2; if (e.life) { st.seen['sc_' + e.life] = 1; if (!e.foe) { const o = myWay(c, LIFE[e.life]) || { id: 'me', p: .1 }; st.whose = e.life; st.way = o.id; st.odds = o.p; st.ph = 'fatal'; return; } }
  if (e.fx) special(c, e.fx);
  const foes = new Set((e.foe || []).map(f => FOE[f].who)), split = [{}, {}];
  for (const id in e.rel || {}) split[foes.has(id) ? 1 : 0][id] = e.rel[id];
  meet(c, split[0]); st.later = split[1]; if (e.give && !owns(c, e.give)) { const s = learn(c, e.give); note(c, `学会了${s.n}。`, 'up'); }
  if (!e.foe) apply(c, e.up);
  if (e.turn) st.side = e.turn;
  if (e.end) return finale(c, '天元', '你走进了薨星宫，和天元融为一体。从那天起全日本的结界都由你撑着，哪里冒出咒灵你都知道，还会提前给附近的学生报信。', 9);
  if (e.flag && !e.foe) flag(c, e.flag);
  if (e.foe && spared(c, e)) { if (owed(c, e)) { note(c, e.owedText); st.seen.tojiOut = 1; if (e.flag) flag(c, e.flag); if (e.saves) rescued(c, e.saves); } else note(c, e.safeText); e.foe = null; }
  if (!e.foe) { st.seen['won_' + e.id] = 1; decide(c, e); if (e.id === 'x5') { st.ph = 'pull'; return; } }
  // 只有一个对手就不用选了
  if (e.foe) { const L = foeList(c, e); if (L.length < 2) startFight(c, L[0].id); else st.ph = 'foe'; } else turn(c);
}
function finishBack(c) { const st = c.st, b = st.back; st.back = ''; if (b === 'spent') spent(c); else if (b === 'cool') wrap(c); else if (b) st.ph = b; else turn(c); }
// 一个节点的事办完了，到下一个节点之前还有一段空闲的日子
function turn(c) {
  const st = c.st; sawIt(c);
  // 刚调伏完一只，还有力气的话接着来
  if (st.ev?.rite && st.won && nextShiki(c)) { st.then = 'rite'; st.ev = null; st.fight = null; st.ph = 'more'; return; }
  if (st.prizeG) { const g = st.prizeG; st.prizeG = 0; st.resume = '@'; st.fight = null; return found(c, g); }
  if (st.ev?.rite) return riteOver(c);
  if (st.ev?.job) return spent(c);
  if (st.ev?.then && st.won) { st.then = st.ev.then; st.ev = null; st.fight = null; st.ph = 'more'; return; }
  st.fight = null; if (st.ph === 'over') return; if (nightOn(c)) return nightTurn(c); afterCamp(c);
  if (!st.meddled) {
    st.meddled = 1; kidAway(c); settleRest(c);
  }
  if (morgueDue(c)) { st.seen.k1 = 1; st.then = 'K1'; st.ev = null; st.ph = 'more'; return; }
  if (st.rest && !st.path[st.i + 1]) { st.ev = null; st.ph = 'rest'; return; }
  if (!st.path[st.i + 1]) {  return toEnd(c); }
  st.ev = null; st.days = SPAN[st.path[st.i + 1]] ?? 2; st.next = 'turn'; st.ph = st.days ? 'daily' : 'turn';
}
function finale(c, n, d, t, dead) {
  const st = c.st; note(c, d);
  // 带着春秋蝉的人死了还能回去
  if (dead && blessed(c, 'cicada') && c.past?.length) { st.died = { n, d, t }; st.ph = 'cicada'; note(c, c.lives ? '你断气的时候，春秋蝉又醒了过来。' : '你断气的时候，春秋蝉醒了过来。第一次催动，必成。', 'up'); return; }

  st.ph = 'over'; st.end = { n, d, t, dead }; delete c.past;
}

// 用过幻兽琥珀的人，这一场打完身体就碎了。会换脑的和存着备用身体的换一具接着活，不死的自己长回来。返回 1 是故事到这里就完了，2 是换过身体了
function amberEnd(c) {
  const st = c.st, f = st.fight, way = f?.spent && !st.sim ? amberOut(c) : 'all'; if (way === 'all') return 0;
  if (way === 'grow') { note(c, '你身上的雷散干净以后，身体从指尖开始碎成了灰。过了一夜，地上的灰又自己聚到一起，长回了原来的样子。'); return 0; }
  if (way === 'brain' && st.won && wearList(c).length) { st.mustWear = 1; note(c, '你身上的雷散干净以后，身体从指尖开始碎成灰。你得赶在碎光以前，换进一具新的身体。'); return 2; }
  if (way !== 'die') { note(c, way === 'brain' ? '你身上的雷散干净以后，身体从指尖开始碎成灰。你赶在碎光以前，把脑子换进了事先备好的一具身体里，额头上又多了一道缝合线。' : '你身上的雷散干净以后，身体从指尖开始碎成灰。远处的库房里，备用的那一具身体睁开了眼睛。'); apply(c, { body: -1 }); return 2; }
  const near = f.pals.filter(p => p.hp > 0 && WHO[p.id]).map(p => p.nm), last = !st.path[st.i + 1] && !st.ev?.job;
  finale(c, '用完了幻兽琥珀', st.won ? `你身上的雷一条一条灭了下去，身体从指尖开始碎成灰，前后还不到一分钟。${near.length ? `${near[0]}冲过来扶你，只抓到了一把灰。` : '等有人找过来的时候，地上只插着一根棍子，棍子上还冒着电。'}` : `你把最后一道雷也放完了，${foeOf(c, (f.foes.find(u => u.hp > 0) || f.foes[0]).id).nm}还站在原地。没等对面走到跟前，你的身体就从指尖开始碎成了灰。`, st.won ? last ? 12 : st.ev?.big ? 10 : 6 : 3, 1); return 1;
}
function won(c) {
  const st = c.st, e = st.ev, f = st.fight; st.won = 1; st.wins++; st.seen['won_' + e.id] = 1; if (!e.job) st.ch[st.ch.length - 1].win = 1;
  // 打赢的是谁，后面的话跟着他走
  const win = typeof e.win === 'object' && e.win ? e.win[f.id] || e.win[''] : e.win;
  note(c, jarEnd(c, f, win) || F_(c, say1(c, f.kill === 0 ? TALK.spar : TALK.end))); jarTell(c, f);
  if (f.wild?.hp > 0) note(c, '魔虚罗打完了人，自己沉回了你的影子里。');
  if (e.any && f.kill !== 0 && FOE[f.id].who && !wearList(c).length) note(c, `有人赶来把${FOE[f.id].n}背走了，你没有再追。`);
  if (e.rite) { c.shiki = [...tamedOf(c), e.rite]; if (e.flag) flag(c, e.flag); if (SHIKI.some(q => q.fuse && q.fuse.includes(e.rite) && q.fuse.every(x => c.shiki.includes(x)))) note(c, '鵺、大蛇、圆鹿和虎葬都到齐了。会了扩张术式，把这四种嵌合起来就是颚吐。', 'up'); if (amberEnd(c) === 1) return; turn(c); st.fight = f; return; }
  if (e.flag) flag(c, e.flag); if (e.saves) rescued(c, e.saves); decide(c, e); neverCame(c, e); meet(c, st.later); if (e.winup) apply(c, e.winup); if (e.up) apply(c, e.up);
  // 赢来的特级咒具。咒灵拿不了刀，把剑吞下去长咒强
  if (e.trove) { if (isK(c)) apply(c, { out: 1 }); else rollGear(c, 5, ...e.trove); }
  for (const u of f.foes) { const w = FOE[u.id].who; if (w && st.rel[w]?.k === 'nemesis') st.rel[w].k = 'rival'; }
  if (e.ghost !== undefined) { const m = moveFrom(c, 'ghost' + e.ghost); if (m) gainMove(c, m); }
  if (e.rev) delete st.grudge?.[grudgeKey(f.id)]; else if (e.any && f.kill !== 0 && FOE[f.id].who) holdGrudge(c, f.id);
  if (e.pays && st.rel[e.pays]) { deepen(st.rel[e.pays]); note(c, `你和${WHO[e.pays].n}的交情又深了一层。`, 'rel'); }
  st.hurt = 0; scarWon(c); if (e.arcfx) { arcGive(c, e.arcfx); if (e.arcfx.gear) st.prizeG = e.arcfx.gear; } if (amberEnd(c) !== 1) afterWin(c);
}
// 被打败的时候有百分之五在生死之间开窍：咒操、咒强各涨一级，领悟一个新招。无下限头一次悟到的是赫
const WAKE_P = 5;
function awaken(c) {
  const st = c.st;
  if (noCE(c) || !chanceOf(c, '觉醒' + st.loss, WAKE_P)) return false;
  note(c, '意识快要断掉的那一刻，你忽然看清了咒力是怎么走的。', 'up');
  apply(c, Object.fromEntries(['ctl', 'out'].filter(id => canUp(c, id) && c.stats[id] < MAX).map(id => [id, 1])));
  const L = highList(c), red = !c.heaven && hasArt(c, 'infinity') && !owns(c, 'rev') && SKILLS.find(s => s.id === 'rev'), got = red ? { ...red, n: '术式反转·赫' } : L[st.seed % (L.length || 1)];
  if (got) { c.skills.push({ ...got, free: 1 }); note(c, red ? '你领悟了术式反转。把无下限反过来用，指尖亮起了赫。' : `你领悟了${got.n}。${got.d}`, 'up'); }
  return true;
}
function lost(c) {
  const st = c.st, f = st.fight; st.won = 0; st.loss++; if (!st.ev.job) st.ch[st.ch.length - 1].win = 0;
  // 被自己叫出来的魔虚罗一拳打死，没有落败之后那一转。有备用身体的人还能换一具
  if (f.doom && !hasArt(c, 'brain') && c.trait?.id !== 'spare') { const nm = foeOf(c, (f.foes.find(u => u.hp > 0) || f.foes[0]).id).nm; return finale(c, '死在自己的影子手里', `魔虚罗收回拳头，转身朝${nm}走了过去。${c.kind.id === 'curse' ? '你的身体从胸口开始散成了黑灰。' : '你倒在自己的影子里，再也没有站起来。'}`, 2, 1); }
  const shed = amberEnd(c); if (shed === 1) return;
  // 旁边有人看着，输了也伤不着
  if (st.ev.held && f.kill !== 0) { note(c, st.ev.lose || F_(c, say1(c, TALK.down))); jarTell(c, f); awaken(c); st.ph = 'grow'; return; }
  note(c, F_(c, say1(c, f.kill === 0 ? TALK.sparLose : TALK.down))); jarTell(c, f);
  if (f.kill === 0) meet(c, st.later); else holdGrudge(c, (f.foes.find(u => u.hp > 0) || f.foes[0]).id);
  if (st.ev.arc) { st.saga[st.ev.arc] = { k: 9, at: -9 }; note(c, '这件事就这么断了。'); }
  if (st.ev.pays && st.rel[st.ev.pays]) { st.rel[st.ev.pays].lv = 1; }
  if (st.ev.rite && (st.ev.rite !== 'mahoraga')) {  note(c, `${SK[st.ev.rite].n}钻回了影子里，下次还得从头打过。`); turn(c); st.fight = f; return; }
  // 开了窍就不用再转落败之后那一转
  const woke = !shed && awaken(c);
  if (woke && f.kill !== 0) note(c, '对手以为你已经断气了，转身走远。你撑着地站了起来。');
  st.ph = f.kill === 0 || woke || shed ? 'grow' : 'fate';
}
function fate(c, o) {
  const st = c.st, f = st.fight, last = (f.foes.find(u => u.hp > 0) || f.foes[0]).id, foe = foeOf(c, last), rct = owns(c, 'rct'); if (st.ev?.costs) (st.life ||= {})[st.ev.costs] = 'no';
  if (o.id === 'dead') {
    if (st.ev?.catch) return finale(c, '咒灵球', `${foe.nm}把手按在你头上，你被揉成了一颗黑色的球。吞下去的时候他皱了皱眉，说这东西的味道永远都像擦过呕吐物的抹布。`, 2, 1);
    const n = here(c), sk = FOE[last].who === 'sukuna';
    if (st.ev?.rite && c.kind.id !== 'curse') return finale(c, `停在${n.n}`, `${foe.nm}收了手，慢慢沉回了影子里。你躺在地上，看着天一点一点亮起来，没有能再站起来。`, 2, 1);
    return finale(c, c.kind.id === 'curse' ? '被祓除' : `停在${n.n}`, sk ? '宿傩说你打得漂亮，他这辈子都不会忘记你，说完就转身去找下一个人。你倒在满地碎石中间，再也没有站起来。' : c.kind.id === 'curse' ? `${foe.nm}收了手。你的身体从伤口开始散成黑灰，风一吹就什么都没有剩下。` : c.kind.id === 'corpse' ? `${foe.nm}收了手。你的核碎成了两半，棉花撒了一地，再也没有动过。` : `${foe.nm}收了手。你靠着断墙坐了下去，血流了一地，等有人赶到的时候已经没有了呼吸。`, 2, 1);
  }
  if (o.id === 'spare') { note(c, hasArt(c, 'brain') ? '你的身体当场就没了。半个月后，一个额头上带着缝合线的人推开医院的门走了出来，那是换了一具身体的你。' : '你的身体碎了一地。远处的库房里，另一具一模一样的身体睁开了眼睛。'); apply(c, { body: -1 }); }
  const flesh = c.kind.id === 'human' || c.kind.id === 'sorcerer';
  if (o.id === 'away') note(c, say1(c, fit(c, TALK.away)));
  if (o.id === 'hurt') { if (rct) note(c, '你断了七八处骨头，好在会用反转术式，天亮之前就全长好了。'); else { note(c, say1(c, flesh ? TALK.hurt : TALK.hurtX)); st.hurt = 1; } }
  if (o.id === 'scar' && !maim(c)) { note(c, o.d); apply(c, { [st.seed % 2 ? 'body' : c.stats.cap ? 'cap' : 'body']: -1 }); }
  if (o.id === 'saved') {
    const a = allies(c)[0]?.id || Object.keys(st.rel).find(id => good(c, id));
    if (a) { note(c, `${WHO[a].n}在最后一刻赶到，把你从${foe.nm}手里抢了回来。`); bond(c, a, 'partner'); } else note(c, '一个路过的术师把你扛在肩上跑了出去，你连他的名字都没来得及问。');
  }
  if (st.ev?.lose) note(c, st.ev.lose);
  st.ph = 'grow';
}

// 咒灵本来就没有肉身，咒骸的身体不会老，羂索对这两种只要封起来，不用做成咒物再受肉
const FORM_OF = { curse: 'K', corpse: 'P' };
const SEAL = {
  curse: { h: '用结界封起来，到死灭回游再放出来，接着往下走', d: '你点了头。他在你的巢穴外面布下一层又一层的结界，你听着他的脚步声越走越远，慢慢睡了过去。', no: '留在这个年代', nd: '你说你哪里也不去。他也不勉强，撑开伞走进雨里，后来再也没有来过。' },
  corpse: { h: '封进箱子，到死灭回游再拆开，接着往下走', d: '你点了头。他把你放进一只木箱，封条一张一张贴了上去，你最后看见的是他额头上那道缝合线。', no: '留在这个年代' },
  flesh: { h: '在死灭回游里受肉醒来，接着往下走', d: '你点了头。他把手按在你的额头上，你最后听见的是檐角的雨声。', no: '在这个年代过完一生', nd: '你说活一辈子就够了。他也不勉强，撑开伞走进雨里，说你要是改了主意，他还会再来一次。' },
};
const sealOf = c => ({ ...SEAL.flesh, ...SEAL[c.kind.id] });
// 不会老死的那几种，不用签约，自己走到后面的年代：咒灵、咒骸，还有天元那样的不死和羂索那样的换脑
const foreverOf = c => c.kind.id === 'curse' || c.kind.id === 'corpse' ? c.kind.id : hasArt(c, 'undying') ? 'undying' : hasArt(c, 'brain') ? 'brain' : labLv(c, 'life') > 2 ? 'lab' : '';
// 寿数：一出生就定下来的，体质好、会反转术式的人活得久一些，延寿能把它拉长几倍。身体里住着别人的不算
const lifeSpan = c => {
  if (foreverOf(c)) return Infinity; if (!flesh(c) || c.age === undefined || c.branch?.id === 'vessel') return 0;
  const h = hash('寿' + c.log.slice(0, 9).map(l => l.o.id).join()), l = labLv(c, 'life'), x = c.st?.lived || 0; if (l) return x + (l > 1 ? 900 + h % 26 * 10 : 300 + h % 8 * 10);
  const n = (oldAge(c) ? 56 : 74) + h % 20 + Math.round(Math.max(0, (c.stats.body || 0) - 5) * 1.5) + (owns(c, 'rct') ? 12 : 0); return x + Math.max(n, Math.floor(c.age) + 4 + h % 9);
};
// 真正活过的年头，封在咒物里睡过去的那些年不算
const trueAge = (c, y) => {  const p = c.st.path, k = c.st.reborn ? p.lastIndexOf('culling') : -1, now = y ?? whenOf(c); return c.age + (c.st.lived || 0) + (k > 0 ? WHEN[p.slice(0, k).filter(id => WHEN[id]).pop()] - WHEN[p[0]] + now - WHEN.culling : now - WHEN[p[0]]); };
// 靠自己能活到后面的哪些年代
const reachEras = c => { const L = laterEras(c), s = lifeSpan(c); return s === Infinity ? L : s ? L.filter(e => trueAge(c, e.y) <= s) : []; };
const formOf = c => foreverOf(c) || (reachEras(c).length ? 'long' : ''), spanText = c => { const s = lifeSpan(c); return s === Infinity ? '不会老死' : s && c.st?.reborn ? s - trueAge(c) < 1 ? '到头了' : `还能活${Math.floor(s - trueAge(c))}年` : s ? `能活到${s > 129 ? '约' : ''}${Math.max(s, Math.ceil(c.st ? trueAge(c) : c.age))}岁` : ''; };
const LIVE_SAY = '你说你的命还长，用不着他来封。他打量了你一会儿，撑开伞走进雨里，说那就到时候见。';
// 第二次、第三次碰见他
const LIVE_AGAIN = ['你还是那句用不着。他也不意外，坐下来和你聊了一晚上这些年的新鲜事，天亮之前拍拍衣服走了。', '他话还没说完你就摇了头。他笑着撑开伞，说那你可得撑到那一天，别倒在半路上。'];
// 这些年怎么过的。up 写涨在哪里：any 随便哪项，one 只涨一级
const AGES = {
  lab: [
    { id: 'g15', n: '接着做研究', w: 38, t: 10, up: 'any', d: '你换了一间又一间屋子，笔记从纸写到了硬盘，每隔几十年就把从前的结论推翻一遍。' },
    { id: 'g16', n: '到处拜师', w: 32, t: 8, up: 'war', d: '你把各地有名的武师和术师挨个拜访了一遍，他们老了，你又去拜访他们的徒弟。' },
    { id: 'g17', n: '守着一间铺子', w: 30, t: 6, up: 'ctl', d: '你开了一间修东西的铺子，每过二十年就关门搬家，免得街坊问你怎么一直不老。' },
  ],
  old: [
    { id: 'g18', n: '带了几十年徒弟', s: '带徒弟', w: 38, t: 8, up: 'war', d: '你带了几十年徒弟，最早跟着你的那几个，后来自己也当了师父。' },
    { id: 'g19', n: '干到干不动为止', s: '干到老', w: 32, t: 7, up: 'any', d: '你一直干到七十多岁，后来膝盖不行了，才改成隔一天出一次门。' },
    { id: 'g20', n: '搬去海边', w: 30, t: 5, up: 'one', d: '你搬去了海边，早上钓鱼，下午睡觉，邻居家的孩子每天跑来听你讲从前的事。' },
  ],
};
const GROW_AT = { any: () => STATS.map(x => x.id), one: () => STATS.map(x => x.id), phys: () => ['body', 'fight'], war: () => ['fight', 'eff', 'body'], ce: () => CE, cap: () => ['cap'], body: () => ['body'], ctl: () => ['ctl'] };
// 每个年代最后一个节点大概是哪一年，用来算中间隔了多久
const YEAR = { nara2: 752, heian3: 1000, edo2: 1612, edo3: 1625, meiji2: 1890, shinjuku: 2018.99 };
// 结局以后又多活的那些年
const restOf = c => c.st.rest && c.st.rest.at === c.st.i ? c.st.rest.y : 0;
const yearOf = c => { for (let i = c.st.i; i >= 0; i--) if (YEAR[c.st.path[i]]) return YEAR[c.st.path[i]] + restOf(c); return 2086 + restOf(c); };
// 每个节点具体是哪一年，用来算年纪。羂索的契约写的是许多年以后，算多过了十二年
const WHEN = { nara1: 737, nara2: 752, heian1: 994, heian2: 997, heian3: 1000, edo1: 1605, edo2: 1612, edo3: 1625, meiji1: 1870, meiji2: 1890, birth: 1989.93, y90: 1991.3, y00: 2000.1, plasma: 2006.5, geto: 2007.7, y08: 2008.3, yuta: 2017.3, parade: 2017.98, eve17: 2017.98, finger: 2018.45, november: 2018.87, mahito: 2018.7, event: 2018.72, bridge: 2018.8, shibuya: 2018.83, culling: 2018.87, train: 2018.93, shinjuku: 2018.98, modulo1: 2086.3, modulo2: 2086.55, modulo3: 2086.8 };
const whenOf = c => {  const p = c.st.path; for (let i = c.st.i, more = 0; i >= 0; i--) { if (WHEN[p[i]]) return WHEN[p[i]] + more + restOf(c); more = 12; } return WHEN[p[0]]; };
const spanOf = c => { const p = c.st ? c.st.path : pathOf(c.era.id), L = p.filter(id => WHEN[id]); return Math.max(...L.map(id => WHEN[id])) - WHEN[L[0]] + (p.includes('pact') ? 12 : 0); };
const laterEras = c => ERAS.filter(e => e.y > yearOf(c) + 1);
// 宿傩赢了的世界没有后来的年代
const canLive = c => !!formOf(c) && !here(c).ship && !c.st.flags.includes('让两面宿傩活到了最后') && reachEras(c).length > 0;
const longFor = y => y >= 1000 ? '一千多年' : y >= 100 ? `${CN[Math.floor(y / 100)]}百多年`.replace('二百', '两百') : y >= 20 ? `${CN[Math.floor(y / 10)]}十多年` : y >= 10 ? '十多年' : '几年';
// 日子越长、天赋越高，长得越多，低的那几项先长
function ageUp(c, how, years) {
  const st = c.st, g = c.stats.gift, n = how === 'one' ? 1 : Math.max(1, (years >= 700 ? 4 : years >= 300 ? 3 : years >= 100 ? 2 : 1) + (g >= 8 ? 1 : g <= 2 ? -1 : 0)), up = {}, v = { ...c.stats };
  for (let k = 0; k < n; k++) {
    let l = GROW_AT[how]().filter(id => canUp(c, id) && v[id] < MAX); if (!l.length) l = GROW_AT.any().filter(id => canUp(c, id) && v[id] < MAX); if (!l.length) break;
    st.seed = (st.seed * 1103515245 + 12345) >>> 0;
    const w = l.map(id => Math.max(.4, 13.3 - v[id]) ** 1.3); let x = (st.seed >>> 8) / 16777216 * sum(w); const id = l.find((_, i) => (x -= w[i]) < 0) || l[0]; up[id] = (up[id] || 0) + 1; v[id]++;
  }
  apply(c, up);
}
function pactList(c) {
  const seal = sealOf(c), self = !FORM_OF[c.kind.id] && (owns(c, 'object') || owns(c, 'science'));
  const live = formOf(c), cut = live ? .34 : 1;
  return [
    live && { id: 'live', n: '一直活着', w: 56, t: 10, via: 'live', d: LIVE_AGAIN[c.st.path.slice(0, c.st.i).filter(id => id === 'pact').length - 1] || (c.st.path.indexOf('pact') < c.st.i ? LIVE_AGAIN[1] : LIVE_SAY) },
    { id: 'sign', n: '签下契约', w: 62 * cut, t: 8, d: seal.d, ...(c.st.seen.ken_eye ? { up: { cap: 1 } } : {}) },
    tongue(c) > 1 && { id: 'deal', n: '讨价还价', w: 18, t: 10, d: '你提了三个条件，他笑着全答应了，还多送了你一样，说谈价钱的人往往活得比较久。', up: { cap: 1, ctl: 1 } },
    self && { id: 'self', n: '自己动手', w: 40, t: 12, d: '你没有让他碰你。你照着自己琢磨出来的法子，把自己一节一节封进了一块骨头里，他在旁边看完，难得鼓了掌。', up: { ctl: 1 } },
    { id: 'no', n: '拒绝', w: 20, t: 5, d: seal.nd },
  ].filter(Boolean);
}

function pact(c, o) {
  const st = c.st; note(c, o.d); apply(c, o.up);
  if (o.id === 'no' || o.id === 'pass') { toEnd(c); return; }
  const a = flesh(c) && c.age !== undefined ? trueAge(c) : 0; st.reborn = 1; c.branch = c.kind.id === 'curse' ? { id: 'ancient', n: '解封的古代咒灵', s: '古代', t: 10 } : { id: 'ancient', n: c.kind.id === 'corpse' ? '解封的古代咒骸' : '受肉的古代术师', t: 10 };
  st.path = [...st.path, ...REBORN]; if (st.side === 'A') st.side = 'C'; st.hurt = 0; st.ph = 'turn'; if (a) st.lived = Math.max(0, a - trueAge(c, WHEN.culling));
}
// 决战前最后一个月怎么过
function monthList(c) {
  const st = c.st, team = Object.keys(st.rel).filter(id => good(c, id)), K = c.kind.id === 'curse';
  return [
    { id: 'w1', n: '苦练拳脚', w: 30, t: 8, go: '把一个月全花在拳脚上', h: '体质和体术各涨一级', up: { body: 1, fight: 1 }, d: K ? '你在山里待了整整一个月，见什么撞什么，撞断了半座山的树，爪子也磨快了一圈。' : '你把这一个月全花在了拳脚上，每天换着人对打，打坏了二十几个沙袋，训练场的承重柱都被你踢断了一根。' },
    { id: 'w2', n: '打磨咒力', w: 30, t: 8, go: '把一个月全花在咒力上', h: '咒强和咒操各涨一级', up: { out: 1, ctl: 1 }, d: '你每天只练一件事，把咒力放出去再收回来。你一放开，半条街的窗户都跟着震，附近的人还以为地震了。' },
    highList(c).length && { id: 'w3', n: '钻研新招', w: 22, t: 10, go: '关起门来琢磨新招', h: '直接进高级技巧转盘', d: K ? '你钻进山洞里一招一招地试，洞顶塌了好几回，好在决战之前总算把新招练了出来。' : '你把自己关在结界里一招一招地试，结界炸了好几回，来帮忙的人都躲得远远的，好在决战之前总算把新招练了出来。' },
    team.length && { id: 'w4', n: '陪在大家身边', s: '陪着大家', w: 18, t: 8, go: '陪在大家身边', h: `和${WHO[team[0]].n}${team.length > 1 ? `等${team.length}人` : ''}的交情都深一层，决战时他们的伤害更高`, d: K ? '你把它们一个一个找了过来，一起在没有人的海滩上躺了三天。走的时候，大家约好了打完这一仗再见。' : '你推掉了所有的事，陪他们吃饭、逛街、拍照，还一起去泡了一趟温泉。走的时候，大家约好了打完这一仗再聚。' },
  ].filter(Boolean);
}
function deepen(r) { r.lv = Math.min(3, r.lv + 1); if (r.lv >= 2 && ['pal', 'debt', 'respect', 'use', 'fan', 'meal', 'client'].includes(r.k)) r.k = 'partner'; else if (r.lv >= 3 && r.k === 'partner') r.k = 'friend'; }

/* ---------- 下一步 ---------- */
// 活到了 st.to 那个年代，把后面的剧情接上去
function jumpEra(c) {
  const st = c.st; delete st.rest; delete st.end0;
  st.age = (st.age || 0) + st.gapY; st.land = 1; st.hurt = 0; st.fight = null; st.ev = null;
  if (c.kind.id !== 'curse' && c.kind.id !== 'corpse' && (foreverOf(c) || labLv(c, 'life'))) c.branch = { id: 'ancient', n: `活了${longFor(st.age)}的术师`, t: 10 };
  const seen = new Set(st.path.slice(0, st.i + 1)); st.path = [...st.path.slice(0, st.i + 1), ...pathOf(st.to).filter(id => id === 'pact' || !seen.has(id))]; st.ph = 'turn';
}
function storyNext(c) {
  nameNow(c); eveSwap(c); chapStep(c); callGhosts(c); if (!c.shiki && hasArt(c, 'shadow')) c.shiki = ['k_dog']; if (!c.jar && hasJar(c) && c.grade) c.jar = jarSeed(c);
  // 身上每多一道刻印咒操加两级，还没给过的在这里补上
  const less = c.st.end ? 0 : (c.arts?.length || 0) - (c.arted || 0); if (less > 0) { c.arted = c.arts.length; if (!c.heaven && c.stats.ctl) { c.stats.ctl = Math.min(TIER.length - 1, c.stats.ctl + 2 * less); finish(c); } }
  const st = c.st;
  // 不会老死的（咒灵、咒骸、不死、换脑、延寿延到头的）用不着羂索来封，碰不上他的契约；后面的年代一年一年自己活过去，不能挑

  if (c.kind && foreverOf(c)) {
    if (st.path.indexOf('pact', st.i + 1) > 0) st.path = st.path.filter((id, k) => k <= st.i || id !== 'pact');
    if (!st.end && st.ph === 'ages' && st.to) jumpEra(c);
    else if (!st.end && (st.ph === 'pact' || st.ph === 'live')) { if (st.rest) st.ph = 'rest'; else turn(c); }
    else if (!st.end && !st.fight && !st.path[st.i + 1] && (st.ph === 'turn' || st.ph === 'daily' && !st.rest)) toEnd(c);
  }
  if (st.end) return null;
  if (c.kind?.id === 'curse' && c.grade) { c.tongue = c.grade > 8 ? 2 : tongue(c); if (st.rel.geto) { delete st.rel.geto; note(c, '夏油杰对咒灵没有感情，在他眼里你只是一只还没有收下的咒灵。', 'rel'); } } if (st.ph === 'fguard' || st.ph === 'ffeel') unfeeling(c);
  if (c.tier === undefined || c.art === undefined) {
    const b = nextStep(c), first = c.tier === undefined;
    return { ...b, list: b.list.filter(o => o.id !== 'none'), title: first ? '觉醒了什么术式' : b.title, btn: first ? '觉醒什么' : '哪个术式', ms: .9, put: o => { b.put(o); if (!first) note(c, `醒过来的术式是${o.n}。${o.d}`, 'up'); } };
  }
  // 先前的角色没抽过性别和年纪，找个空闲补上
  if (['daily', 'who', 'ev', 'month'].includes(st.ph) && (c.sex === undefined || c.age === undefined)) {
    const s = c.sex === undefined ? sexStep(c) : ageStep(c); return { ...s, btn: c.sex === undefined ? '抽性别' : '抽年龄', ms: .9, put: o => { s.put(o); if (s.key === 'age') st.aged = Math.floor(ageNow(c)); note(c, o.d); } };
  }
  // 会反转术式或者能再生的，抽一次特性
  if (!c.rt && ['daily', 'who', 'ev', 'month'].includes(st.ph) && rctLv(c)) return { key: 'rt', title: `${rctName(c)}的特性`, btn: '抽特性', ms: .9, ask: '', list: RT.filter(t => t.id !== 'brain' || c.art).map(t => ({ ...t, n: byKind(c, t) })), put: o => { c.rt = o.id; note(c, `你的${rctName(c)}有了自己的特性，${o.n}。${o.d}`, 'up'); } };
  while (st.wreck?.length && !['act', 'bout', 'fate', 'over', 'cicada', 'way', 'bet'].includes(st.ph)) { const s = wreckStep(c); if (s) return s; }
  if (riteDue(c)) return riteAsk(c);
  const own = pathStep(c); if (own) return own;
  { const s = lineStep(c); if (s) return s; }
  const n = here(c), f = st.fight;
  switch (st.ph) {
    case 'turn': return { key: 'turn', card: 1, title: '', ask: '', btn: st.woke ? '睁开眼睛' : st.i < 0 ? '开始剧情' : '下个节点', list: [{ id: 'go', n: '', w: 1, t: 5 }], put: () => { remember(c); enter(c); } };
    case 'cicada': return cicadaStep(c);
    case 'way': case 'bet': return betStep(c);
    case 'haggle': return { key: 'ev', title: '讨价还价', btn: '谈得怎么样', ms: .85, ask: '你提了三个条件，他正在考虑。', list: [
      { ...pactList(c).find(o => o.id === 'deal'), n: '谈成了', w: 52, t: 10 }, { ...pactList(c).find(o => o.id === 'sign'), n: '各退一步', w: 28, t: 6 }, { id: 'sour', n: '谈崩了', w: 20, t: 2, d: '他听完你的第三个条件，摇了摇头，说只有原来的那一份，签不签都随你。' }], put: o => { if (o.id !== 'sour') return pact(c, o); note(c, o.d); st.sour = 1; st.ph = 'pact'; } };
    case 'last': return lastStep(c);
    case 'pact': { const L = pactList(c).filter(o => o.id !== 'deal' || !st.sour); return { key: 'ev', title: '羂索的契约', btn: '怎么选', ask: '签下去，下次睁眼就是死灭回游。', askPick: formOf(c) ? `签下去，下次睁眼就是死灭回游。不签的话，你${spanText(c)}，够自己走到${reachEras(c).pop().n}。你怎么选？` : `签下去，下次睁眼就是死灭回游。${lifeSpan(c) ? `不签的话，你${spanText(c)}，等不到后面的年代。` : ''}你怎么选？`, list: L, pick: [
      formOf(c) && { ...L.find(o => o.id === 'live'), go: '不签，靠自己活下去', h: `还剩${Math.max(1, Math.round(lifeSpan(c) - trueAge(c)))}年寿命，活到哪个年代由你挑` },
      { ...L.find(o => o.id === 'sign'), go: '签下契约', h: sealOf(c).h + (c.st.seen.ken_eye ? '。他盯了你很多年，封起来以前会先替你把身体养好，咒总量会涨' : '') },
      tongue(c) > 1 && !st.sour && { id: 'deal', n: '讨价还价', t: 10, go: '和他讨价还价', h: '谈成了多拿两级属性，谈崩了就只剩原来那一份', via: 'haggle' },
      L.some(o => o.id === 'self') && { ...L.find(o => o.id === 'self'), go: '自己动手，不让他碰', h: '用自己的本事变成咒物，咒操会涨' },
      { ...L.find(o => o.id === 'no'), go: formOf(c) ? '哪里也不去' : '拒绝', h: formOf(c) ? '留在这个年代，故事到这里结束' : sealOf(c).no }].filter(Boolean), put: o => { if (o.via) { if (o.via === 'live') note(c, o.d); st.ph = o.via; } else pact(c, o); } }; }
    // 寿数够长的，挑一个后面的年代接着走
    case 'live': {
      const E = reachEras(c), old = here(c).old || here(c).pact, stop = { id: 'stop', n: '到此为止', w: 50, t: 5, go: '就停在这里', h: '看看故事的后来' };
      return { key: 'live', head: '一直活着', title: '活到哪一年', btn: '一直活着', ms: .9, dense: old ? 1 : 0, ask: '', askPick: `你${spanText(c)}，${old ? '想活到哪个年代？' : '还等得到2086年。'}`,
        list: old ? E : [...E.map(e => ({ ...e, w: 50 })), stop], pick: old ? E : [...E.map(e => ({ ...e, go: '接着活到2086年', h: '天上来了一艘外星人的船' })), stop], put: o => {
          if (o.id === 'stop') { toEnd(c); return; }
          st.to = o.id; st.gapY = Math.round(o.y - yearOf(c)); st.ph = 'ages';
        } };
    }
    case 'ages': return { key: 'ages', title: `这${longFor(st.gapY)}怎么过的`, btn: '这些年', ms: .7, ask: '', list: AGES[labLv(c, 'life') ? 'lab' : 'old'], put: o => {
      note(c, o.d); ageUp(c, o.up, st.gapY); jumpEra(c);
    } };
    case 'daily': {
      if (st.hurt) return { key: 'daily', title: '养伤', btn: '养伤', ms: .6, ask: '上一战伤得太重，这段时间只能躺着。', list: (HURT_X[c.kind.id] || HURT).map(o => ({ ...o })), put: o => { note(c, o.d); st.hurt = 0; apply(c, o.up); spent(c, 1); } };
      if (st.rest) { const L = restPlans(c); return { key: 'daily', head: '余生', title: '余生', btn: '做点什么', ms: .6, ask: '', askPick: `你${fullYears(c)}岁，打算做什么？${st.days > 1 ? `还能安排${('零一两三四五六七八九'[st.days] || st.days)}次。` : ''}`, list: L, pick: L, put: o => { if (o.via === 'idle') { note(c, '你什么都没有做，每天晒太阳，看街上的人来来往往。'); return spent(c); } if (o.via === 'sci') { st.ph = 'sci'; return; } goPlan(c, o); } }; }
      const nx = NODES[st.path[st.i + 1]], when = st.next !== 'turn' ? '大事发生之前还有一点时间，你打算做什么？' : nx.pact ? '往后的日子还长，你打算做什么？' : `下一个时间节点是${nx.date}，${chapName(c, st.path[st.i + 1])}。在那之前你打算做什么？`;
      return { key: 'daily', head: '平时日常', title: '平时日常', btn: '平时日常', ms: .6, ask: '', pick: planList(c), dense: planList(c).length > 7 ? 1 : 0, askPick: when + (st.days > 1 ? `还能安排${('零一两三四五六七八九'[st.days] || st.days)}次。` : ''), list: lifeList(c), put: o => {
        if (sealLuck(c)) st.odd = o.via === 'sealed' ? 0 : (st.odd || 0) + 1;
        if (canWake(c)) st.dream = (st.dream || 0) + 1;
        if (o.via) return goPlan(c, o);
        st.seen[o.id] = 1; note(c, o.d); if (o.id === 'k2' && tongue(c) < 2) { c.tongue = 2; note(c, '你会说人话了，往后可以和术师打交道。', 'up'); } meet(c, o.rel);
        if (gainOf(o)) { st.gain = o.up; st.hard = DRILL_ID.has(o.id) ? 1 : 0; st.ph = 'yield'; } else { apply(c, o.up); spent(c); }
      } };
    }
    case 'drill': return { key: 'drill', title: st.drill === 'phys' ? '苦练拳脚' : '打磨咒力', btn: '开始练', ms: .6, ask: '', list: trainList(c, st.drill), put: o => {
      const L = drillList(c, st.drill).filter(e => !['no', 'two'].includes(o.id) ? gainOf(e) === o.id : true), e = some(c, L, 1)[0], k = gainOf(e);
      st.seen[e.id] = 1; note(c, e.d); meet(c, e.rel); if (o.id === 'no') note(c, say1(c, YIELD_NO)); else apply(c, { [k]: o.id === 'two' ? 2 : 1 }); spent(c);
    } };
    case 'yield': { const k = Object.keys(st.gain)[0]; return { key: 'yield', title: '练得怎么样', btn: '看成效', ms: .5, ask: '', list: yields(c, k), put: o => {
      if (!o.id) note(c, say1(c, st.hard ? YIELD_NO : YIELD_FLAT));
      else if (!apply(c, { ...st.gain, [k]: st.gain[k] + o.id - 1 }).length) note(c, '这一项已经练到了头。');
      spent(c);
    } }; }
    case 'wakey': { const p = st.tryP || .2; return { key: 'wakey', title: '试着觉醒术式', btn: '看结果', ms: .7, ask: '', list: [{ id: 'yes', n: '觉醒了', t: 12, w: p * 100 }, { id: 'no', n: '没有动静', t: 2, w: 100 - p * 100 }], put: o => {
      if (o.id === 'yes') return wake(c);
      note(c, c.kind.id === 'curse' ? '你把吃下去的咒力翻来覆去地搅，除了打嗝，什么都没有搅出来。' : c.kind.id === 'corpse' ? '你把自己的核擦了又擦，它还是和昨天一样，一点动静都没有。' : here(c).old ? '你照着和尚教的法子坐了一整夜，除了腿麻，什么都没有发生。' : '你在天台上坐了一整夜，除了着凉打了几个喷嚏，什么都没有发生。'); spent(c);
    } }; }
    // 制作咒具：先定这一炉做攻击的还是防御的，有坏的也能拿来修，再从成败开始一样一样地转
    case 'forge': { const L = forgeMenu(c); return { key: 'forge', head: '制作咒具', title: '这一炉做什么', btn: '动手', ms: .6, ask: '', askPick: '炉子生好了火，这一炉做什么？', list: L, pick: L, put: o => fire(c, o) }; }
    case 'smith': return { key: 'smith', title: '锻造成败', btn: '开炉', ms: .6, ask: peak(c) ? '你的手艺已经到了极巅，这一炉说不定能炼出神兵。' : `你现在是个${CRAFT[craftLv(c)]}，越熟练越容易做成。`, list: smithList(c), put: o => {
      const d = st.making === 'def' ? 1 : 0;
      if (o.id === 'no') { note(c, say1(c, d ? FORGE_BAD_D : FORGE_BAD)); craftUp(c, 1); return cooled(c, 0); }
      murmur(c, '炉子没有炸，你把烧红的坯子夹了出来。'); craftUp(c, 2); st.made = { g: 0, q: [], n: 0, ...(d ? { d } : {}) }; st.ph = 'fgrade';
    } };
    case 'fgrade': return { key: 'fgrade', title: '咒具等级', btn: '看几级', ms: .5, ask: '', list: gradeList(c), put: o => { st.made.g = o.g; if (peak(c)) c.dry = o.g > 5 ? 0 : (c.dry || 0) + 1; murmur(c, st.made.d && FORGE_OK_D[o.g] || FORGE_OK[o.g]); st.ph = 'ftype'; } };
    case 'ftype': return { key: 'ftype', title: '咒具类型', btn: '看做成了什么', ms: .5, ask: '', list: typeList(c), put: o => { st.made.k = o.id; murmur(c, `你把它做成了${o.n}，${TYPE[o.id].d}。`); st.ph = 'fdmg'; } };
    case 'fdmg': return { key: 'fdmg', title: st.made.d ? '咒具防御' : '咒具分量', btn: st.made.d ? '看防御' : '看分量', ms: .5, ask: '', list: heftList(c), put: o => {
      st.made.m = o.m; murmur(c, st.made.d ? `${o.n}，${worthOf(c, st.made)}。` : `分量${o.n}，打出去多重要看你的体质。`);
      if (st.made.g > 5) { st.made.b = 0; murmur(c, '神兵不会破损。'); unfeeling(c); } else st.ph = 'fdur';
    } };
    case 'fdur': return { key: 'fdur', title: '咒具耐久', btn: '看耐久', ms: .5, ask: '', list: lastList(c), put: o => { st.made.b = o.b; murmur(c, o.b ? `${o.n}，${st.made.d ? '每挨一下' : '每用一次'}有${o.mark}会破损。` : st.made.d ? '你抡着锤子砸了它一下午，连个印子都没有留下，往后不会破损。' : '你抡着它砸了一下午石头，刃口一点都没有卷，往后不会破损。'); unfeeling(c); } };
    case 'marks': return { key: 'marks', title: '带着几个特性', btn: '看有几个特性', ms: .5, ask: '', list: marksList(c), put: o => { st.made.n = o.k; if (o.k) { murmur(c, `上面带着${o.n}。`); st.ph = 'mark'; } else stow(c); } };
    case 'mark': return { key: 'mark', title: `第${'一二三'[st.made.q.length]}个特性`, btn: '看是哪种特性', ms: .5, ask: '', list: quirkList(c), put: o => { if (o.id === 'elem') { murmur(c, '有东西附在了上面，还看不出来是冰、是火还是雷。'); st.ph = 'felem'; return; } st.made.q.push(o.id); murmur(c, `${labelOf(QK[o.id])}。${aboutOf(QK[o.id], st.made)}。`); marked(c); } };
    case 'felem': return { key: 'felem', title: '附着元素', btn: '看是哪种元素', ms: .5, ask: '', list: elemList(), put: o => { st.made.q.push(o.id); murmur(c, `${labelOf(QK[o.id])}。${aboutOf(QK[o.id], st.made)}。`); marked(c); } };
    case 'fgift': return { key: 'fgift', title: '神兵的本事', btn: '看神兵的本事', ms: .7, ask: '', list: relicList(c), put: o => { st.made.a = o.id; murmur(c, `${o.n}。${giftOf(st.made)}。`); st.ph = 'fname'; } };
    case 'fname': { const L = nameList(c); return { key: 'fname', head: '给神兵取名', title: '给神兵取名', btn: '取名', ms: .6, ask: '', askPick: '这件神兵该叫什么名字？打起来的时候喊出它的名字，一场能解放一次。', list: L, pick: L, put: o => { st.made.name = o.n; stow(c); } }; }
    case 'full': { const L = fullList(c); return { key: 'full', head: '包里装不下了', title: '包里装不下了', btn: '留下哪件', ms: .6, ask: '', askPick: `包里最多放${GEAR_MAX}件，哪件留在家里？`, list: L, pick: L, put: o => { note(c, `你把${o.n}留在了家里。`); c.gear.splice(o.i, 1); sortGear(c); stored(c); } }; }
    case 'dupe': { const L = dupeList(c), T = TYPE[st.kind2]; return { key: 'dupe', head: `${T.n}只能带一件`, title: `${T.n}只能带一件`, btn: '带哪一件', ms: .6, ask: '', askPick: `你身上已经有${T.n}了，带哪一件？剩下的留在家里。`, list: L, pick: L, put: o => {
      const keep = c.gear[o.i], out = c.gear.filter(g => g.k === st.kind2 && g !== keep); note(c, `你带上了${keep.n}，把${listOf(out.map(g => g.n))}留在了家里。`); c.gear = c.gear.filter(g => !out.includes(g)); st.kind2 = '';
      if (c.gear.length > GEAR_MAX) st.ph = 'full'; else { sortGear(c); stored(c); }
    } }; }
    // 制作咒骸：一样一样地转，和开局抽角色是同一套盘
    case 'sewmenu': { const L = sewMenu(c); return { key: 'sewmenu', head: '制作咒骸', title: '做新的还是修坏的', btn: '动手', ms: .6, ask: '', askPick: '工作台上摊着棉花和针线，这回做什么？', list: L, pick: L, put: o => { if (o.id === 'new') return sewStart(c); if (o.id === 'trio') { st.ph = 'trio'; return; } const d = dollById(c, +o.id.slice(3)); return d ? mendDoll(c, d) : spent(c); } }; }
    case 'sew': return sewStep(c);
    case 'dfull': { const L = c.dolls.map(d => ({ id: 'u' + d.u, u: d.u, n: d.n, go: '让' + d.n + '看家', t: d.grade, h: dollLine(d), w: d.bad ? 60 : 30 / d.grade })); return { key: 'dfull', head: '带不动四具', title: '哪一具留下看家', btn: '留下哪一具', ms: .6, ask: '', askPick: `你最多照看${CN[DOLL_MAX]}具咒骸，哪一具留在家里看门？留下的往后不再跟你出门。`, list: L, pick: L, put: o => { c.dolls = c.dolls.filter(d => d.u !== o.u); note(c, `${o.n}留在了家里看门。`); spent(c); } }; }
    // 路上碰见的事：碰见什么、怎么办、结果怎么样
    case 'meet': return meetStep(c);
    case 'choice': return choiceStep(c);
    case 'luck': return luckStep(c);
    // 插手别人的命运：管谁、派谁去、赶没赶上
    case 'spot': return spotStep(c);
    case 'eyes': return eyesStep(c);
    case 'ten': return tenStep(c);
    // 先前的存档停在那张单子上的，照现在的办法接着走
    case 'meddle': case 'how': { const e = st.pre; st.pre = st.hands = st.tried = st.risk = null; if (nightOn(c)) { st.ph = 'night'; return storyNext(c); } if (e) { st.seen.queued = 0; doEvent(c, e); return storyNext(c); } settleRest(c); turn(c); return storyNext(c); }
    case 'pull': return pullStep(c);
    case 'fatal': return fatalStep(c);
    case 'visit': { const L = visitList(c); return { key: 'visit', head: '去找谁', title: '去找谁', btn: '去找谁', ms: .6, ask: '', askPick: '这一天你想去找谁？', list: L, pick: L, put: o => { st.visit = 1; if (o.id === '+') { st.ph = 'who'; return; } st.who = o.id; note(c, say1(c, c.kind.id === 'curse' ? SEEK_K : ['dislike', 'nemesis', 'hunt'].includes(st.rel[o.id]?.k) ? SEEK_BAD : SEEK).replace(/\{n\}/g, WHO[o.id].n)); st.ph = 'bond'; } }; }
    // 感悟心得，走战后提升那一套，机会小一些
    case 'fgrow': return { key: 'fgrow', title: '感悟心得', btn: '看感悟到了什么', ms: .6, ask: '', list: forgeGrow(c), put: o => {
      if (o.id === 'none') { note(c, say1(c, FORGE_FLAT)); return wrap(c); }
      st.got = []; st.leap = 0; st.more = 1; st.back = 'cool'; st.ph = 'what';
    } };
    case 'again': { const L = againMenu(c); return { key: 'again', head: st.good ? '第一炉做成了' : '第一炉做坏了', title: '第二轮做什么', btn: '第二轮', ms: .5, ask: '', askPick: st.good ? '趁着炉子还热，可以再开一炉。也可以坐下来，把刚才做成的那一下好好琢磨琢磨。' : '炉子还热着，还能再开一炉。', list: L, pick: L, put: o => {
      if (o.id === 'atk' || o.id === 'def') return fire(c, o); if (o.id === 'rest') return wrap(c);
      st.fav = FORGE_FAV[st.making === 'def' ? 'def' : 'atk']; st.ph = 'fgrow';
    } }; }
    case 'patch': { const g = c.gear[st.mend], p = fixRate(c, g); return { key: 'patch', title: '修' + g.n, btn: '看修得怎么样', ms: .6, ask: '', list: [{ id: 'yes', n: '修好了', t: 8, w: p * 100 }, { id: 'no', n: '没修好', t: 2, w: 100 - p * 100 }], put: o => {
      if (o.id === 'yes') { g.bad = 0; note(c, `你把断口重新接上，${g.n}又能用了。`, 'up'); } else note(c, `你把断口熔到一起，敲了两下又裂开了，${g.n}还是用不了。`); craftUp(c, 1); wrap(c);
    } }; }
    case 'study': return { key: 'study', title: bodyOnly(c) ? '寻访咒具' : '钻研新招', btn: '看结果', ms: .7, ask: bodyOnly(c) ? '好兵器都藏在没人敢去的地方。' : '天赋越高，越容易摸到新招。', list: studyList(c), put: o => {
      note(c, o.d); if (o.up) apply(c, o.up);
      if (o.id === 'q2' || o.id === 'q5' || o.id === 'q9') { st.back = 'spent'; st.ph = { q2: 'tool', q5: 'skill', q9: 'seal' }[o.id]; } else spent(c);
    } };
    case 'seal': return { key: 'seal', title: '多出来的生得术式', btn: '哪个术式', ask: '', list: sealList(c), put: o => { gainArt(c, o.id); finishBack(c); } };
    case 'month': { const L = monthList(c); return { key: 'month', title: '最后一个月', btn: '最后一个月', ms: .85, ask: '', askPick: '离决战只剩最后一个月，你想怎么过？', list: L, pick: L, put: o => {
      note(c, o.d); st.month = 1; st.ph = 'who'; apply(c, o.up);
      if (o.id === 'w3') { st.back = 'who'; st.ph = 'skill'; }
      if (o.id === 'w4') { for (const id in st.rel) if (good(c, id)) deepen(st.rel[id]); note(c, '和大家的交情都深了一层。', 'rel'); }
    } }; }
    case 'who': {
      if (fallDue(c)) return fallStep(c); if (tongue(c) < 2 && !st.visit && !st.twice && !st.seen['tongue' + st.i]) return speakStep(c);
      const seek = st.visit, all = castOf(c).filter(id => !(seek && st.rel[id]) && !(st.twice && id === st.who)).map(id => ({ id, n: WHO[id].n, w: good(c, id) ? 7 : 10, t: clamp(Math.round(4 + WHO[id].p * 2.4), 4, 10), d: '' })), some12 = all.length > 12 ? some(c, all, 12).map(o => o.id) : 0, L = some12 ? all.filter(o => some12.includes(o.id)) : all;
      if (!seek || !L.length) L.push({ id: '-', n: '谁也没遇到', w: 5, t: 2, d: '' });
      return { key: 'who', title: seek ? '认识了谁' : st.twice ? '又遇到了谁' : '这段时间遇到谁', btn: seek ? '看认识了谁' : st.twice ? '还遇到了谁' : '人物关系', ms: .55, chain: seek ? 380 : 0, ask: '', list: L, put: o => {
        if (o.id === '-') { if (seek) { st.visit = 0; note(c, '你在外面转了一天，谁都没有遇到。'); return spent(c, 1); } if (!st.twice && !DAY_BEFORE[st.path[st.i]]) note(c, say1(c, ALONE)); st.ph = 'ev'; return; }
        st.who = o.id; const w = WHO[o.id];
        const m = metLine(c, o.id), eve = !seek && !st.twice && DAY_BEFORE[st.path[st.i]] || ''; note(c, eve + (st.rel[o.id] || st.ch.some(h => h.p.some(p => p.t === m)) ? say1(c, !st.rel[o.id] ? (st.side !== 'B' && DARK.has(o.id) ? AGAIN_FAR : AGAIN_NO) : BOND[st.rel[o.id].k].g || st.rel[o.id].k === 'use' ? AGAIN : w.p * 4 + 3.4 > c.power + 3 ? AGAIN_HIDE : AGAIN_BAD).replace('{n}', w.n) : m)); st.ph = 'bond';
      } };
    }
    case 'bond': {
      if (isPupil(st.who) && st.rel[st.who]?.k === 'pupil') return pupilTeach(c, parted); const id = st.who, w = WHO[id], r = st.rel[id], cross = st.side !== 'B' ? DARK.has(id) : !(NODES[st.path[st.i]].cast.B || []).includes(id);
      if (r && BOND[r.k].g && r.lv >= 3 && !st.seen['max_' + id]) return masterStep(c, id);
      const L = !r ? Object.keys(BOND).filter(k => BOND[k][cross ? 'x' : 'w'] && (BOND[k].side || st.side) === st.side && !(BOND[k].junior && w.p * 4 + 3.4 > c.power) && !(CIVIL.has(id) && CIVIL_NO.has(k)) && !(k === 'mentor' && SENIOR.has(id) && w.p * 4 + 3.4 <= c.power) && !(k === 'use' && !cross && st.side !== 'B' && !SLY.has(id)) && bondFit(c, id, k, cross)).map(k => ({ id: k, n: BOND[k].n, t: BOND[k].t, w: BOND[k][cross ? 'x' : 'w'] * (id === 'naoya' && k === 'dislike' ? 3 : 1) * (blessed(c, 'charm') ? { friend: 2.5, partner: 1.8, mentor: 1.8, dislike: .3, nemesis: .2, hunt: .2 }[k] || 1 : 1) }))
        : BOND[r.k].g || r.k === 'use' ? BOND_NEXT.filter(o => r.lv < 3 || !o.id.startsWith('up')).map(o => ({ ...o, w: o.id === 'down' && r.lv >= 3 ? st.follow?.[id] !== undefined ? 0 : 3 : o.w * (blessed(c, 'charm') ? { up: 1.5, up2: 1.3, down: .3 }[o.id] || 1 : 1) })).filter(o => o.w > 0) : [{ id: 'peace', n: '和解', w: blessed(c, 'charm') ? 90 : 40, t: 7 }, { id: 'same', n: '还是老样子', w: 34, t: 4 }, { id: 'worse', n: '仇更深了', w: 26, t: 2 }];
      if (!r) L.push({ id: 'none', n: '没什么交情', t: 3, w: sum(L.map(o => o.w)) * .5 });
      const tell = l => say1(c, l).replace(/\{n\}/g, w.n);
      const inv = r && (BOND[r.k].g || r.k === 'use') && r.lv < 3; return { key: 'bond', title: inv ? `邀${w.n}一起` : `和${w.n}的关系`, btn: inv ? '邀约一起' : '看关系', ms: .6, ask: r ? `你们现在是${BOND[r.k].as}。` : '', list: L, put: o => {
        if (o.id === 'none') { note(c, cross && (KIN.has(id) || ['sukuna', 'kenjaku', 'uraume'].includes(id)) ? `${w.n}没有再理你，转身走了。` : say1(c, PASSING)); return parted(c); }
        if (!r) { const b = BOND[o.id]; st.rel[id] = { k: o.id, lv: 1 }; note(c, tell(o.id === 'mentor' && w.p * 4 + 3.4 <= c.power ? b.low : bondTell(c, id, o.id, cross))); note(c, o.id === 'fan' ? `${w.n}把你当成了榜样。` : o.id === 'hunt' ? `${w.n}盯上了你。` : `和${w.n}成了${b.as}。`, 'rel'); return parted(c); }
        if (inv) note(c, say1(c, c.kind.id === 'curse' ? INVITE_K : CIVIL.has(id) ? INVITE_SOFT : INVITE).replace(/\{n\}/g, w.n));
        if (o.id[0] === 'u') { deepen(r); if (o.id === 'up2') deepen(r); note(c, `你和${w.n}的交情${o.id === 'up2' ? '一下子深了两层' : '又深了一层'}，现在是${BOND[r.k].as}。`, 'rel'); if (r.lv >= 3 && !st.seen['max_' + id]) return void heart(c, id); return parted(c); }
        note(c, tell(BOND_SAY[o.id]), o.id === 'same' ? '' : 'rel');
        if (o.id === 'down') { if (r.lv > 1) { r.lv--; note(c, `你和${w.n}的交情淡了一层。`, 'down'); } else r.k = 'dislike'; }
        if (o.id === 'peace') { r.k = 'rival'; r.lv = 1; }
        if (o.id === 'worse') r.k = 'nemesis';
        parted(c);
      } };
    }
    case 'night': return nightStep(c);
    case 'camp': case 'ev': {  if (nightDue(c)) return nightStep(c); if (campDue(c)) return campStep(c); const pick = pickList(c); return { key: 'ev', title: '参与事件', btn: '参与事件', ms: .85, ask: '', pick, askPick: pick && ASK(c), list: eventList(c), more: k => [...evsOf(c), HOST_RISE].find(e => e.id === k), put: o => { if (o.line) st.ph = 'order'; else doEvent(c, o); } }; }
    // 怀玉篇：选了保卫天内理子，先转跟着谁，再转来不来得及反应子弹
    case 'post': return postStep(c);
    case 'shot': return shotStep(c);
    case 'track': return trackStep(c);
    case 'order': { const L = orderList(c); return { key: 'order', title: '出场顺序', btn: '排出场顺序', ms: .85, ask: '', list: L, pick: L, askPick: '高专的人排好了队，一个接一个地上。你站第几个？', put: o => { if (o.id !== 'x14') return doEvent(c, o); st.ph = 'gauge'; note(c, '你说想和五条悟一起上。五条悟摘下眼罩，要先看看你跟不跟得上他和宿傩。'); } }; }
    case 'gauge': return gaugeStep(c);
    case 'foe': {
      const L = foeList(c, st.ev), own = L.length > 1;
      return { key: 'foe', head: '选择对手', title: '选择对手', btn: '选择对手', ms: .75, ask: '', list: L, askPick: '你想对上谁？', pick: own ? L.map(o => lazy({ ...o, go: o.n }, () => '')) : null, put: o => startFight(c, o.id) };
    }
    // 打起来以后没有转盘，每一招都自己挑
    case 'act': {
      const K = kit(c), L = menu(c, K, f), P = plans(K, f);
      return { key: 'act', head: '轮到你出招', title: '轮到你出招', btn: '替我出招', ask: '', list: L.filter(o => !o.off), pick: L, left: myLeft(f), plan: P.find(p => p?.next) || P.find(Boolean), plans: P, best: () => advise(K, f), more: k => { const o = k.includes('@') && L.find(o => o.id === k.split('@')[0]); return o ? { ...o, id: k } : null; }, put: o => doMove(c, o.id) };
    }
    // 打到一半，领域对抗和退魔之剑要转盘才知道结果
    case 'bout': return { key: 'bout', ...(f.ask.k === 'qi' ? { fix: 1 } : {}), title: f.ask.k === 'qi' ? f.ask.t : { bane: '退魔之剑', maul: '魔虚罗先朝你来了' }[f.ask.k] || '领域对抗', btn: '转盘', ms: .55, ask: boutAsk(c), list: boutList(c), put: o => goOn(c, o.id) };
    case 'more': {
      const rite = st.then === 'rite', e = rite ? { ...riteEv(c), go: '接着调伏' + nextShiki(c).n, ask: `还有力气的话，可以接着去调伏${nextShiki(c).n}。`, no: '你把式神收回影子里，回去睡了一觉。' } : THEN[st.then].brain ? brainEv(c, THEN[st.then]) : THEN[st.then], stop = { id: 'stop', n: rite ? '今天就到这里' : e.stop || '见好就收', w: 30, t: 5, go: rite ? '今天就到这里' : e.stop || '见好就收', h: rite || e.stop ? '' : '这一战已经够写进历史了' };
      return { key: 'ev', head: e.n, title: e.n, btn: rite ? '还调不调伏' : '接着打吗', ms: .6, ...(rite ? { tens: 1 } : {}), ask: rite || e.brain ? '' : '还有一个人在等着你。', askPick: bareKen(c, e.ask), list: [{ ...e, w: 70 }, stop], pick: [lazy({ ...e, go: e.go }, () => hint(c, e)), stop], put: o => { st.then = ''; if (o.id === 'stop') { note(c, e.no); st.ev = null; return rite ? riteOver(c) : turn(c); } if (rite) st.spot = 'same'; doEvent(c, o); } };
    }
    case 'fate': return { key: 'fate', title: '落败之后', btn: '落败之后', ms: .85, ask: ['', '对手没有赶尽杀绝的意思。', '对手没打算留活口。', '在这种对手面前，活下来就是本事。'][f.kill], list: fateList(c), put: o => fate(c, o) };
    case 'grow': return { key: 'grow', title: '战后有没有提升', btn: '战后提升', ms: .8, ask: '', list: growList(c), put: o => {
      st.got = []; st.leap = o.id === 'leap' ? 1 : 0; st.more = o.id === 'two' ? 2 : 1;
      if (o.id === 'none') { note(c, say1(c, st.won ? TALK.noWin : st.fight?.kill === 0 ? TALK.noSpar : st.ev?.held ? TALK.heldLose : TALK.noLose)); return turn(c); }
      if (o.id === 'steal') { const x = prize(c); note(c, `${foeOf(c, x.id).n}倒下的时候，他的刻印顺着你们相碰的手，烙进了你的身体。`); gainArt(c, x.a.id); return turn(c); }
      if (o.id === 'skill') st.say.push({ t: '刚才那一战里，你隐约摸到了一样从来没用过的东西。', k: '' });
      if (o.id === 'tool') st.say.push({ t: '打扫战场的时候，你在废墟里看见了一件没有主人的兵器。', k: '' });
      st.ph = o.id === 'skill' ? 'skill' : o.id === 'tool' ? 'tool' : 'what';
    } };
    case 'what': return { key: 'what', title: st.more === 2 ? '提升的第一项' : '提升了什么', btn: '提升什么', ms: .7, ask: '', list: whatList(c), put: o => { apply(c, { [o.id]: st.leap ? 2 : 1 }); st.got.push(o.id); if (--st.more > 0 && whatList(c).length) return; finishBack(c); } };
    case 'skill': return { key: 'skill', title: '掌握高级技巧', btn: '高级技巧', ask: '', list: highList(c), put: o => { c.skills.push({ ...o, free: 1 }); note(c, `掌握了${o.n}。${o.d}`, 'up'); finishBack(c); } };
    case 'tool': return { key: 'tool', title: '得到特级咒具', btn: '哪件咒具', ask: '战场上留下了一件没有主人的兵器。', list: toolList(c), put: o => { learn(c, o.id); note(c, `得到了特级咒具${o.n}。${o.d}`, 'up'); finishBack(c); } };
    case 'after': {
      const curse = c.kind.id === 'curse', key = n.ship ? (curse ? 'Zcurse' : 'Z') : n.old ? (curse ? 'curse' : 'old') : curse ? 'curse' : st.side;
      const span = lifeSpan(c), fin = span && span !== Infinity && restLeft(c) < 1, age = fullYears(c), at = st.rest?.age ?? ageNow(c), P = pupilsOf(c), labs = sum(Object.values(c.lab || {}));
      const ends = c.kind.id === 'corpse' ? [...AFTER[key].filter(o => !(NO_DOLL[key] || '').split(' ').includes(o.id)), ...AFTER_DOLL[n.ship ? 'Z' : n.old ? 'old' : 'now']] : AFTER[key];
      const L = [...ends.filter(o => (!o.if || o.if(c)) && (!o.need || o.need.some(f => st.flags.includes(f))) && !(o.many && saved(c).length < o.many)),
        labs > 2 && { id: 'zlab', n: '研究了一辈子', w: 14 * labs, t: 12, d: '你留下来的笔记装了满满三大箱，后来的术师做实验之前都要先翻一遍。' },
        (P.length || st.heirs) && st.taught > 1 && { id: 'zpup', n: '桃李满天下', w: 16 * st.taught, t: 11, d: `${P.length ? pupNames(c) + (P.length > 1 ? '后来都' : '后来也') + '收了自己的徒弟' : '你的徒弟都收了自己的徒弟'}，徒弟又收徒弟。你过寿那天，来道贺的人从院子里一直排到了街口。` }].filter(Boolean);
      return { key: 'after', title: '故事的后来', btn: '后来呢', ask: '该打的仗都打完了。', list: L.map(o => ({ ...o, d: flesh(c) && (at < 19 && o.y || at > 59 && at < 130 && o.o) || o.d })), put: o => { finale(c, o.n, o.d + (fin ? `你活到了${age}岁。` : ''), o.t); if (fin && st.end) st.end.over = 1; } };
    }
  }
}

/* ---------- 重放和存档 ---------- */
const byId = (l, o) => o && (l.find(x => x.id === o.id) || o);
const allArts = [...ARTS.common, ...ARTS.strong, ...ARTS.clan, ...ARTS.special, ...Object.values(ARTS.origin)];
// 整个角色存成一份普通数据，规则以后再改也不会丢
// 读过的章节不会再改，存的时候直接共用，每走一步只抄眼下这一章
const TIDY = new WeakSet();
function snap(c) {
  const { combos, st, log, ...x } = c, old = st?.ch.length > 1 ? st.ch.slice(0, -1) : null;
  const j = JSON.parse(JSON.stringify({ ...x, log: log.map(l => ({ ...l, o: { id: l.o.id, n: l.o.n, t: l.o.t, d: l.o.d, by: l.o.by } })), st: st && { ...st, ch: st.ch.slice(-1), tags: [...st.tags] } }));
  if (old) j.st.ch = [...old, ...j.st.ch]; return j;
}
// 名字换成了国内通用的写法，先前存档里写下的旧名字读进来时一起换掉
const RENAMED = { 崇德院的怨灵: '崇德天皇的怨灵', 熊猫: '胖达', 径庭拳: '迳庭拳', '德鲁夫·拉克达瓦拉': '多鲁布·拉克达瓦拉', 花岗冲击: '冰沙冲击波', 孤雌生殖: '单性繁殖', 炸裂吧: '爆炸吧', 直毘人: '直毗人', 澱月: '淀月', 一卵性双生: '同卵双生', 西姆利亚: '希姆利亚', 玛尔: '玛鲁', 克罗斯: '克洛斯', 贵人的生灵: '贵人的生魂', 别家夫人的生灵: '别家夫人的生魂', 落武者的怨气: '败军武士的怨气', 杉泽第三高中: '杉泽第三高校', 里樱高中: '里樱高校', 新阴流当主: '新阴流当家', 极限输出: '最大输出', 万里之锁: '万里锁' };
const OLDNAME = new RegExp(Object.keys(RENAMED).join('|') + '|(?:化身)?玉藻前', 'g'), retitle = s => s.replace(OLDNAME, m => RENAMED[m] || '化身玉藻前');
// 先前有一版剧情是一天一天过的，还有一版会从古代一路往下推演，现在都去掉了。停在半路的那几局接到离那一天最近的一站，人、本事和交情都留着
function offOld(c) {
  delete c.web; delete c.road; const st = c.st; if (!st) return; const R = st.rd; delete st.web; delete st.w; delete st.lostW; delete st.rd; if (/^(lm|road)/.test(st.ph)) st.ph = 'turn'; if (!R) return;
  const y = R.day ? 1970 + R.day / 365.2425 : 0, own = pathOf(c.era.id), L = y > 1989 && !own.some(id => WHEN[id] > y - .02) ? [...MODERN] : own, k = y ? L.findIndex(id => WHEN[id] >= y - .02) : 0;
  Object.assign(st, { path: L, i: st.end || k < 0 ? L.length - 1 : k - 1, ph: 'turn', fight: null, ev: null, days: 0, next: 'turn', meddled: 0, hurt: 0, night: null }); st.life ||= {}; st.seen ||= {};
  if (!st.end && st.ch?.length) st.ch[st.ch.length - 1].p.push({ t: '一天一天过的那一版剧情去掉了，这一局从离这一天最近的那一站接着往下走。', k: '' });
}
function revive(j) {
  const old = j.st?.ch?.length > 1 ? j.st.ch.slice(0, -1).map(h => { if (TIDY.has(h)) return h; const x = JSON.parse(retitle(JSON.stringify(h))); TIDY.add(x); return x; }) : null;
  const c = JSON.parse(retitle(JSON.stringify(old ? { ...j, st: { ...j.st, ch: j.st.ch.slice(-1) } } : j))); if (old) c.st.ch = [...old, ...c.st.ch];
  c.era = byId(ERAS, c.era); c.kind = byId(KINDS, c.kind) || null; c.branch = c.kind && c.branch && asIn(c, byId(BRANCH[c.kind.id].list, c.branch)) || null; c.clan = byId(CLANS, c.clan); c.art = byId(allArts, c.art); c.lost = byId(allArts, c.lost);
  c.trait = byId(Object.values(TRAITS).flat(), c.trait); c.heaven = byId(HEAVEN, c.heaven); rebind(c);
  // 天与咒缚的身体是拿去换东西的，反转术式长不回来
  if (c.heaven) c.skills = c.skills.filter(s => !['rct', 'rctout', 'rev', 'repair'].includes(s.id));
  if (typeof NODES !== 'undefined') offOld(c);
  // 试玩里有一版在现代也排过签约，那一版的存档把那一页拿掉，接着往下走
  if (c.st?.path && typeof NODES !== 'undefined') for (let k; (k = c.st.path.findIndex(id => !NODES[id])) >= 0;) { const st = c.st; st.path.splice(k, 1); if (k > st.i) continue; st.ch.splice(k, 1); if (k === st.i) Object.assign(st, { ph: st.i ? 'daily' : 'turn', days: 1, next: 'turn', ev: null, fight: null }); st.i--; }
  // 战国那个年代删掉了，正活在里面的接到江户去
  if (c.st?.path && c.st.i < 0 && (!c.st.path.length || c.st.path[0] === 'pact')) c.st.path.unshift('edo1', 'edo2');
  // 天赋到妖孽就封顶
  if (c.over === 'gift') { c.over = ''; c.stats.gift = 12; } if (c.stats.gift > 12) c.stats.gift = 12; if (c.first?.gift > 12) c.first.gift = 12;
  if (c.lab?.life > 3) c.lab.life = 3; if (c.st?.ph === 'swap') c.st.ph = 'daily';
  // 迳庭拳不再是能学的技巧；先前做过咒骸的人都算掌握了这门手艺
  c.skills = c.skills.filter(s => s.id !== 'diverge'); for (const d of c.dolls || []) d.skills = d.skills.filter(s => s !== 'diverge'); if (c.st && (c.dolls?.some(d => !d.kid) || c.sew > 0 || c.st.doll) && !c.skills.some(s => s.id === 'golem')) c.skills.push({ ...SKILLS.find(s => s.id === 'golem'), free: 1 });
  c.skills = c.skills.map(s => { const b = SKILLS.find(x => x.id === s.id) || TOOLS.find(x => x.id === s.id); return b ? { ...s, p: b.p, t: b.t } : s; });
  if (c.arts) c.arts = c.arts.filter(id => byId(allArts, id)); if (c.st) c.st.tags = new Set(c.st.tags);
  if (typeof broodFix !== 'undefined') broodFix(c);
  // 以后要是删了哪一种咒灵，存档里收着的那几只就跟着没有了
  for (const J of [c.jar, c.st?.fight?.jar]) for (const id in J || {}) if (!FOE[id]) delete J[id];
  // 结拜和共犯不再有了，先前处成这样的换成挚友和搭档
  for (const r of Object.values(c.st?.rel || {})) if (!BOND[r.k]) r.k = { sworn: 'friend', crime: 'partner' }[r.k] || 'pal';
  // 先前的存档里咒灵和咒骸也被说成做成咒物、受肉醒来，换成现在的说法
  const x = c.st && FORM_OF[c.kind?.id];
  if (x) {
    const fix = { [NODES.pact.in]: NODES.pact['in' + x], [NODES.culling.in.R]: NODES.culling.in['R' + x], '他把你揉成一颗黑色的球收进袖子里，说会在合适的时候放你出来。': SEAL.curse.d, [SEAL.flesh.d]: sealOf(c).d };
    for (const p of [...c.st.say, ...c.st.ch.flatMap(h => h.p)]) if (fix[p.t]) p.t = fix[p.t];
  }
  // 从古代一路走到现代的人，补一个封印时的年纪就够了
  if (c.st && !c.st.end && c.age === undefined && flesh(c) && livedOf(c) > 120) c.age = 24;
  if (STATS.every(s => c.stats[s.id] !== undefined)) finish(c);
  return c;
}
// 旧存档换算过来以后，补上新规则要的东西：正打到一半的那一轮重新开始，还没动手的节点先补一段空闲的日子
function renew(j, grant = 1) {
  const st = j.st; if (!st || st.end) return j; const half = mixed(j);
  // 十影原来一开局就能叫五种，正玩着的那一局这五种还留着
  if (!j.shiki && (j.art?.id === 'shadow' || j.arts?.includes('shadow'))) j.shiki = j.tamed ? SHIKI.filter(q => !q.fuse).map(q => q.id) : ['k_dog', 'k_nue', 'k_orochi', 'k_elephant', 'k_ox'];
  st.ups = {};
  // 新宿的宿傩原来只有一个身体，现在先打十影宿傩，再打原身
  if (st.path[st.i] === 'shinjuku' && st.ev?.foe?.[0] === 'sukuna') { Object.assign(st.ev, { foe: ['sukunaT'], two: 'sukunaO' }, queueOf(j).find(q => q.id === st.ev.id)?.e); if (st.fight?.foes) st.fight.foes[0].id = 'sukunaT'; }
  if (st.fight) {
    const f = st.fight, x = revive(j), was = f.foes || [{ id: f.id, hp: f.fhp, hpM: f.fhpM, ce: f.fce, ceM: f.fceM }], at = (a, b, lose) => b ? a / b : lose ? .45 : 1;
    const n = newFight(x, was[0].id, { ...(st.ev || {}), big: f.big, kill: f.kill }, f.two ? [] : was.slice(1).map(u => u.id));
    n.hp = Math.max(1, Math.round(n.hpM * at(f.hp, f.hpM, f.op))); n.ce = Math.round(n.ceM * at(f.ce, f.ceM));
    n.foes.forEach((u, i) => { const o = was[i]; if (!o) return; if (f.two) { u.off = o.off; if (!o.ring) u.ring = null; if (u.off) { u.hp = 0; return; } } u.hp = o.hp > 0 || !f.foes ? Math.max(1, Math.round(u.hpM * at(o.hp, o.hpM, f.my))) : 0; u.ce = Math.round(u.ceM * at(o.ce, o.ceM)); });
    if (f.two) { n.ten = f.ten; n.proof = f.proof; n.at = f.at; for (const [i, u] of n.foes.entries()) if (u.mako && !u.off && was[i].learn) Object.assign(u, { learn: { ...was[i].learn }, fit: was[i].fit, cog: was[i].cog, turn: was[i].turn }); }
    if (n.foes[0].off) n.n = n.foes[1].pace;
    Object.assign(n, { first: 'me', r: clamp((f.r || 1) - (f.r0 || 0), 1, 6), fav: f.fav || {}, flash: f.flash || 0 }); retarget(n); n.q = lineup(n); st.fight = n;
    if (['n', 'fn', 'mv', 'fm', 'rd', 'guard', 'clash', 'bout', 'act'].includes(st.ph)) { st.ph = 'act'; st.say = [{ t: `你和${f.two ? n.foes[n.at].nm : foeOf(x, was[0].id).nm}重新拉开了架势。`, k: '' }]; }
  }
  if (st.i >= 0 && grant) {
    const id = st.path[st.i], nx = st.path[st.i + 1];
    if (['daily', 'month', 'who', 'ev'].includes(st.ph)) { st.next = st.ph === 'daily' ? (id === 'train' ? 'month' : 'who') : st.ph; st.days = 3; st.ph = 'daily'; }
    else if (st.ph === 'turn' && nx) { st.days = SPAN[nx] ?? 2; if (st.days) { st.next = 'turn'; st.ph = 'daily'; } }
  }
  if (half) { const t = '你身上剩下的那点咒力散得干干净净，力气全转进了肉体，从现在起你就是零咒力的人了。'; st.say = [...(st.say || []), { t, k: 'up' }]; st.ch?.[st.ch.length - 1]?.p.push({ t, k: 'up' }); }
  return j;
}
// 自己选的存成 !id，转出来的存成 id
// 挑完才有的招：嵌合兽挑材料，咒灵挑哪一只、挑几只，投射排动作。牌还在手上才算数
const asked = (step, k) => { const m = /^(fz|js|uz|fr|op):/.exec(k)?.[1], o = m && step.pick?.find(x => (m === 'op' ? x.id === k.split(':')[1] : m === 'fz' ? x.id === 'fz' : x.ask === { js: 'out', uz: 'uzu', fr: 'film' }[m]) && !x.off); return o ? { ...o, id: k } : null; };
const seek = (step, id) => { const s = String(id), own = s[0] === '!', k = own ? s.slice(1) : s; return (own && step.pick?.find(x => String(x.id) === k && !x.off)) || step.list.find(x => String(x.id) === k) || step.more?.(k) || (own && asked(step, k)) ; };
// 哪一个年代：奈良、平安、江户、明治、现代
const dynasty = c => { const y = c.st?.path?.length ? whenOf(c) : 0; return !y ? 'modern' : y < 794 ? 'nara' : y < 1200 ? 'heian' : y < 1868 ? 'edo' : y < 1926 ? 'meiji' : 'modern'; };
const lone = step => step && !step.card && !step.pause && !step.pick && step.list.length === 1;
// base 是上一个存档点，picks 是之后每一步的结果，on 表示已经开始剧情
function replay(base, picks, on) {
  const c = base ? revive(base) : newChar(); let step = null, used = 0;
  if (!c.st) {
    step = nextStep(c);
    const take = (o, own) => {
      const l = { key: step.key, title: step.title, o, p: step.list.length > 1 ? o.w / sum(step.list.map(x => x.w)) : 1, own };
      c.shift = null; c.log.push(l); step.put(o); l.shift = c.shift?.t; step = nextStep(c);
    };
    const auto = () => { while (lone(step)) take(step.list[0]); };
    for (auto(); step && used < picks.length; used++, auto()) {
      let o = seek(step, picks[used]);
      // 先前抽到一半的角色没转过刻印那一盘，当成只有一道，后面的照旧
      if (!o && step.key === 'seals') { const was = SEALS.find(x => x.id === picks[used]); if (was) o = was; else { take(step.list[0]); o = seek(step, picks[used]); } }
      if (!o) break; take(o, String(picks[used])[0] === '!');
    }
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
