# 新剧情做到哪了（v2-wheel）

写法看 `docs/road.md`，棋盘看 `docs/boards.md`。没有玩家的时候世界照原作自己走，玩家动了哪一处，牵着的人从那天起重新想。

## 做好的
- `src/mind.js` 每个人想什么，`src/road.js` 日子怎么走，`src/ln-root.js` 原作的根，`src/ln-world.js` 世界记着什么。
- 正文十五份：`ln-geto` 五条悟和夏油杰，`ln-sukuna` 宿傩，`ln-ken` 羂索，`ln-rika` 乙骨和里香，`ln-volcano` 漏瑚他们，`ln-gov` 总监部，`ln-tengen` 天元，`ln-zenin` 禅院家，`ln-folk` 普通人，`ln-nobu` 织田信长，`ln-king` 玩家自己，`ln-day` 平常日子，`ln-loot` 掉东西和买东西，`ln-feats` 成就。
- 古代那辈子：奈良 `ln-nara`、平安 `ln-heian`、战国 `ln-sengoku`、江户 `ln-edo1`（1605 年御前比武）和 `ln-edo2`（1611 年以后）、明治 `ln-meiji`，底子在 `ln-old`。按日子过一辈子，死的那天签约（2018 年 11 月醒）、传给后人或者一直活着（2006 年 6 月接着走）。古代改的就是现代那个世界，十九件大事，七十来种结果，现代有五十来件回响，刚过来的头一个月先找上门。
- 羂索在古代会盯上玩家：平安到明治，名气或者本事大了就来，八种主意跟现代同一个脑子暗中定（`ln-old` 里 `ok_` 开头），办成了的到现代还（`oe_` 开头）。
- 三张古代棋盘：`bigbuddha` 大佛殿、`bonno` 本能寺、`thunder` 破庙，在 `src/boards.js`。新决战 `xm_ice`：宿傩从冰里走出来，用自己一千年前那副身子。
- 新宿决战的棋盘七场 `src/xmas.js`，护理子一场在 `src/qi.js`。第三轮、第五轮会转一回谁赶来了，来的是这一局救下来的人。
- 战斗那边的东西接进来了（`ln-fights` 接活、切磋、手艺、背景，`ln-spar` 五十五个能切磋的人和十六件拦路的事，`ln-cull` 十八个泳者和五条规矩，`places` 十七张背景）。一局从五六场仗变成十来场，见过的对手从七十来个变成一百六十来个。
- 难度：正常有辅助，困难只看得见手势、不能倒回、队友倒下就是死了，地狱锁着。

## 怎么查
`node tools/canon.cjs` 对原作，`node tools/roadrun.cjs 40` 随便走四十局（后头加 nara heian sengoku keicho kashimo meiji 从古代开局），`node tools/evshow.cjs` 单走一件小事，`node tools/count.cjs list` 数数目，`python3 tools/clash.py` 查重名（`ui.js` 里的 function 会把别处同名的盖掉），`node tools/boardshot.cjs xm6 /tmp/a.png 9` 给一场棋拍手机照片。

## 还没做的
- 还有四十五种结果后头只跟着一件余波，定好的是两件。
- 信长、大家怕的那一只、谁都没有来这三场很少当得上主场，条件要不要放宽看作者。
- 古代的史实是凭记性写的，没有逐条查过。原作没讲、自己补的还留着一处：魔虚罗看不见没有咒力的人。作者叫删的两处已经删了（禅院家死过几个祖宗，虎杖香织给孩子想好的名字），别再写回来。
- 完美路线、地狱难度、对面那边的帮手。
- 每一章自己的棋盘和背景，单子在 `docs/todo-boards.md`，归画棋盘的那边。
- 宿傩穿着虎杖、穿着玩家身子的那两种决战没有自己的棋盘，现在一种是平常打，一种是连转两回盘。
