# 快速定位

在仓库根目录用 Node 18+，无需安装依赖。

| 任务 | 入口 |
|---|---|
| 十影、行动点、移动 | src/fight.js · shadowMoves、apInfo、strideMap、petOrders |
| 转盘定输赢 | src/bet.js · betOdds、betPans、betTurn、betDone |
| 自定人物 | src/make.js · Maker.build、Maker.open |
| 战斗 AI 和预演 | src/fight.js · enemyDecision、advise、forecastRound、saferStep |
| 伤害与结算 | src/fight.js · petDamage、foeAct、bell、settleFight |
| 棋盘、提示 | src/ui.js · fieldBoard、intentPanel、deck |
| 战斗背景 | 古代在 src/scenes/，一处一个文件；现代是 map/ 里的图，一处一张。哪一处用哪张在 src/maps.js · MAP_EV、MAP_SPOT、mapPlace 和 src/ui.js · naraPlaces、naraPlace、nightStreet |
| 地砖 | map/t_*.webp，火、冰、荆棘、草各四块，在 src/ground.js 里铺 |
| 一家术式的特效和领域 | src/fx/术式编号.js，一家一个文件，编号就是 src/data.js 里的 id。谁都会用的拳脚、兵器、护身在 src/fx/basic-*.js |
| 重做过的二十三种术式怎么打 | src/ops.js 是底子（开头写着每一样怎么填），ops1.js、ops2.js、ops3.js、ops4.js 是二十种的招，lines.js 是投射、十影、咒灵操术的三条路，opsui.js 管手指点哪里和一下一下地演 |
| 特效公用的画笔、招名对照 | src/artfx.js · NAME、also 招名对照，GEAR、CRY 兵器，SELF、HELD 护身。接线在 src/ui.js · artShown、scene、stock |
| 咒灵操术：收咒灵、放出来打、漩涡 | src/jar.js，平时怎么攒也在里面。咒灵的小像在 src/fx/imps.js |
| 换脑：打赢了换进别人的身体，谁身上刻着什么、谁到哪一站才换得进去 | src/wear.js |
| 投射咒法：排二十四帧 | src/film.js |
| 挑咒灵的窗口、图鉴、排动作的界面 | src/picker.js |
| 打斗动画和领域的底子 | src/fx.js、src/realm.js |
| 头像 | pic/编号.webp，一人一张，256×256。换图直接换文件 |
| 模拟器的选人页、预设、开局和招式范围 | src/sim-extra.js · sheet（挑术式、挑对手的单子）、syncDuel、drawSpans、simChar，样子在 tools/duel.html，仅模拟器 |
| 评级、流程 | src/engine.js、src/story.js · storyNext |
| 剧情 | 节点 src/nodes.js，多出来的选项和打赢以后的话 src/more.js，谁要出事 src/lives.js，别人的打算 src/plans.js，涩谷 src/night.js，平时 src/daily.js、strolls.js、arcs.js。怎么走、怎么加、怎么写看 docs/story.md |
| 敌人、技能、属性 | src/foes.js、moves.js、data.js |

- 查调用点用 `node tools/lean.cjs find 贯牛 fight`，最多 10 行。
- 查定义用 `node tools/lean.cjs show shadowMoves fight`，最多 32 行、约 2900 字符。续读示例为 `node tools/lean.cjs show shadowMoves fight 20`。长行可另外按需截取。
- `node tools/lean.cjs build` 把清单和版本号填进 index.html，再生成 play.html 和 simulator.html。特效文件开头那行画笔名单也由它补齐。改完任何文件都跑一遍，修改前先用 check 确认基线干净。
- `node tools/lean.cjs check` 只检查不同步、语法和适配冲突。模拟器跟正式版不同的地方在 tools/duel.json 和 tools/duel.html。
- `node tools/lean.cjs test` 先检查再运行 tests 下的 cjs。可追加测试名片段，如 nara。通过时静默，失败输出精简错误。 artfx 这一项会把每种招式画面从头画到尾，招名写错、数字出错都能查到。
- 仅用 GitHub 连接器时，先用 tools/locations.tsv 找文件和行号，再用 fetch_file 的 start_line 和 end_line 小段读取。运行 build 时自动刷新索引。索引是定位提示，代码变动后以实际定义为准。

## 文件怎么放

网页版拆成了很多小文件，用到谁才下谁的，别再合回去。

- index.html 是网页版，也是唯一手改的页面外壳，样式都在里面。`<!--名字-->` 圈起来的几段由 build 填，别手改。
- play.html 和 simulator.html 是离线单文件，整个由 index.html 生成，别手改。给作者手机上试玩发这两个。
- 代码模块的先后写在 tools/modules.txt。标 1 的是开始界面和抽取要用的，先下；标 2 的是进了剧情才用到的，趁着抽取在后面下。抽取要用到的东西放在标 1 的模块里，tests/waves.cjs 会查。
- ui.js 里在抽取阶段就会跑到、又要用标 2 模块的地方，先问 `Parts.whole()`，没到齐就等，见 src/parts.js。
- 只有进了战斗才用得到的大块界面单独放一个标 2 的文件，像 src/picker.js，要用 ui.js 里头的东西就从 `Desk` 拿，缺什么在 ui.js 的 `Desk` 那一行补。
- 要先挑东西才能出的招，挑完的结果全写进招式编号里，像 `uz:g2*10+g3*5`、`fr:w:14.x0.x0`，存档和重放靠它。前缀在 src/story.js · asked 和 src/fight.js · doMove 里登记。
- 新加一处战斗背景：在 src/scenes/ 建一个文件，写 `Parts.scene('编号', (g, w, h, left, top, size, lead, id) => { … })`，再到 ui.js 的 naraPlaces、naraPlace 里写上什么时候用它。
- 新加一招的画面：现成画法够用就在 src/artfx.js 照着加一行 `also('画法', { 花样 }, '招名')`。不够用就到那家术式的文件里写 `def('名字', 毫秒, 命中点, 函数)`。
- 对手和咒灵的招、特性：人写在 src/foes-men.js，咒灵写在 src/foes-ghost.js，一条 `rite('编号', ['机制', '特性名', '来历'], ['3招名|描述|斩 近 流血 推 画:iai{n:2}', …])`。机制有哪些、各是什么规则，看 src/quirk.js 开头的 `HABIT`。标签：斩 打 术 是哪一类，近 远 群 挡 是范围，状态直接写名字，推 拉 钉 吸 偷 预 是动作，画: 后面是画法。描述里的“你”是挨打的人，不写招名和人名。src/foes.js 里同一个编号的旧招会被盖掉。
- 每一招打谁、打多远、罩哪几格：全在 src/span.js，一招一行 `spans(['样子', 多远, 多大, 最近多远], '招名 招名')`，十四种样子写在文件开头。没有自己名字的扩张术式和极之番照 `ART_SCOPE` 里这个术式的本色打，兵器照 `GEAR_SCOPE` 里的种类打。对手的招先按名字找同一张表，找不到就由 `FOE_SCOPE` 从他那句描述里认动作（浪往前推、天上砸下来是十字、扫是面前三格），认错了就给它单独写一行 `spans`。式神还用 fight.js 的 `castPatterns`。新加一招一定要在这里给它形状，不写就是四格内点一个。落到格子上只有 `spanCells` 一份，够不够得着只看 `inSpan`；玩家自己的招够不着就放不出来，牌上写还差几格，人不会自己走（作者要的）；对手、队友和「替我出招」用 `spanPath`、`wayIn` 自己找站的地方。
- 每一招怎么改变打法：全在 src/knack.js。末尾按招名配，例如 `knacks({ turf: ['ice', 'plus'] }, '霜凪')`。看站位、看先后、看他要出什么的加成写在 `SWING`，动作和护身写在 `KNACK_SAY` 和 `knackDone`，地上能铺的东西写在 `TURF`。卡片上的话、牌角的短句、自动出招估的分都从这张表来，不用另写。对手的招名对得上就照着用其中几样，看 `knackFoe` 和 `FOE_SAY`。
- 能力值怎么改变招式：src/knack.js 的 `STAGES`。每个机制写着看哪一维、四档各是多少、怎么说；四档的分界是 `STEPS`（准一级、弱特、超特）。推拉钉吸在 src/school.js 的 `DEED_UP`，范围变大在 src/span.js 的 `spanGrow`（式神在 fight.js 的 `widen`）。对手也按自己的六维吃同一套。取值用 `atStep(谁的能力值, 机制, 基础值)`，招式的说明会自动写出再往上变成什么，升档那一刻由 `growNews` 在剧情里报一句。
- 地面上的东西怎么画：src/ground.js，头像底下单独一层，照每一刻的快照铺。加一种地形要在 `TURF` 写规则，在这里的 `ART` 画一个 60×60 的图。出招的时候打到哪几格就亮哪几格：格子由 fight.js 的 `swathOf` 记进那一步，这里的 `lit` 从近到远亮一遍，不用每家特效自己画框。
- 手机上打仗的排法：全在 src/handy.js，屏幕不到 920 宽就用这一套。根上的 `handy` 表示棋盘按手机尺寸摆，`duel` 表示整页锁成一屏，打完就松开。棋盘多大由 `--side` 定，多出来的行数记在 `--extra`。往 `.apbar` 里加东西的话，要想好手机上放哪一行，放不下就挪到招式后面（`tidy`）。电脑上的两栏没有动。
- 魔虚罗有多强：都在 src/fight.js。自己当对手（调伏、御前比武、模拟器）看 `RITE`：血照宿傩一发开打得死来定，不堆血，不锁伤害，一招够狠就该能一下打死它；强在先动手、每一招都能追过来、出手重，打不死的那一下合上一半伤口。宿傩叫出来的看 `MAKO`，你叫出来的看 `makora`（`p` 是出手多重，`twice` 是每轮打两下，`eager` 是一站起来自己先打）。适应按类算，`wheelKind` 分斩击、打击、火、水、雷、冰，别的术式一招一类；宿傩头上那只法阵还是一招一招地记。适应过的那一类，连带的捆、拽、顶、麻也不灵（`shrugs`）。你叫出来的那只跟它同一套规矩，不锁伤害，打不死合上一半。
- 式神有多厚、站几只：src/fight.js 的 `SHIKI_KIT`。式神不能又厚又能堆、还各算各的适应，所以血砍到原来的三成，同级的对手两下左右就打散；站几只不设上限，伏黑惠一级就能同时站四只，拦着的是咒力：`free` 只以内照常，每多一只，养着的全都多花 `more`（`shadowBill`），养不起就得挑一只收回去；黑白玉犬算一只；嵌合暗翳庭开着不花，散了同一种只留一只（`packThin`）；牙和爪子算斩击，冲撞踩压算打击，跟自己的招共用一份适应（`shadowKinds`）。肚子里放出来的咒灵另算。
- 电麻、定住只管一轮：`lineup` 排完这一轮就清掉 `numb`、`daze`。这一行丢过一次，丢了以后麻一下就要少一整场的招。
- 菜单：src/menu.js，页面在 index.html 的 `#menu`，铺满整屏。上面那张卡写这一局走到哪了，每个入口的说明和现在的状态在 `paint` 里写，速度、打架、自动点了当场就改。加新入口就照着 `#b-save` 那样放一个按钮，再到 `paint` 里补一句说明。从菜单点进去的页关掉以后回到菜单。
- 规矩和概率：src/rules.js，分怎么打、招式、术式、宿傩、概率五页，字全在这个文件里，数字从规则里取。改了打仗的规矩记得回来改这一页。
- 选时代：src/ui.js 的 `eraLine`，二十个年份串成一条线，一行五个。加新时代只要在 data.js 的 `ERAS` 里加，再到 `ERA_AT` 写一个短年份。
- 实力鉴定：出场顺序里选了「和五条悟一起上」，先转 src/hidden.js 的 `gaugeStep`。过的机会在 `gaugeP`，实力13是一半；没过的那一格关掉（`gauged`），差一口气的换成接在五条悟后面的时候宿傩少一截血。
- 是二对三：`LINEUP` 里 `x14` 写了 `trio: 1`，魔虚罗出场的时候颚吐跟着出来（`second`、`o.call`、`arise`）。五条悟还站着（`gojoUp`），宿傩和魔虚罗只盯着他打，颚吐盯着你，宿傩一开领域他就用无量空处顶掉。实力14大概赢一半。
- 赢来的特级咒具：事件上写 `trove: ['great', '天丛云']`，打赢了就给，咒灵换成长咒强。眼下只有斩八岐大蛇（`oro1` 奈良，`oro2` 2008年）。
- 走路：一轮走几步看体质（`strideCap`），棋盘上只亮身边八格，一次走一格。步数走完还能花1点行动点再走一步，一轮一次（`moveFee`、`walkAllowance`）。「替我出招」一次会走好几步，扣的步数一样。
- 招式说明和瞄准：说明在 src/glance.js，棋盘上的比划在 src/ui.js 的「瞄准」那一段（`aimOn`、`aimPaint`、`reAim`、`aimTap`、`spotOn`）。电脑上鼠标移到牌上就浮出说明和范围小图，点一下出招。手机上打仗（根上有 `duel`）点了牌，范围直接画在棋盘上，竖着拿说明铺在棋盘和分类中间那一条，棋盘一格都不挡，点说明往下展开看全文；横着拿说明浮在牌上面。选着牌的时候：点要打的人就出招，点别的敌人换成打他，点格子照样走过去、牌还选着，够不着就给站过去能打到的格子画圈；召唤和挪东西的牌点第一下就亮出能选的格子；术式的招能在说明右下角点「追加施法」，数字跟着变，取消就清掉。选着哪张记在 `deck.aim`，重铺招式以后靠 `reAim` 找回来。范围用的是菜单里每一招自带的 `span`（范围的样子）、`zone`（打得到的格子）和 `on`（没有范围的招是对自己、对队友还是选一格放），范围的算法只有 fight.js 的 `spanCells` 一份。写新招式不用管它，说明还是写进 `tip`、`trick`、`next`。
- 主角的拳脚按年代分四家，在 src/school.js。招式自带的推、拉、钉这些动作也在里面的 `deeds`。
- 新出现的汉字：跑 `python3 tools/font.py`，会补进字体并重新切片到 font/，然后再 build。
