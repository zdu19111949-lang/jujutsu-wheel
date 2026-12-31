# 新剧情做到哪了（v2-wheel）

写法看 `docs/road.md`，棋盘看 `docs/boards.md`。没有玩家的时候世界照原作自己走，玩家动了哪一处，牵着的人从那天起重新想。

## 做好的
- `src/mind.js` 每个人想什么，`src/road.js` 日子怎么走，`src/ln-root.js` 原作的根，`src/ln-world.js` 世界记着什么。
- 正文十五份：`ln-geto` 五条悟和夏油杰，`ln-sukuna` 宿傩，`ln-ken` 羂索，`ln-rika` 乙骨和里香，`ln-volcano` 漏瑚他们，`ln-gov` 总监部，`ln-tengen` 天元，`ln-zenin` 禅院家，`ln-folk` 普通人，`ln-nobu` 织田信长，`ln-king` 玩家自己，`ln-day` 平常日子，`ln-loot` 掉东西和买东西，`ln-feats` 成就。
- 新宿决战的棋盘七场 `src/xmas.js`，护理子一场在 `src/qi.js`。第三轮、第五轮会转一回谁赶来了，来的是这一局救下来的人。
- 难度：正常有辅助，困难只看得见手势、不能倒回、队友倒下就是死了，地狱锁着。

## 怎么查
`node tools/canon.cjs` 对原作，`node tools/roadrun.cjs 40` 随便走四十局，`node tools/evshow.cjs` 单走一件小事，`node tools/count.cjs list` 数数目，`node tools/boardshot.cjs xm6 /tmp/a.png 9` 给一场棋拍手机照片。

## 还没做的
- 有八十二种结果后头只跟着一件余波，定好的是两件，大半在羂索的别的路上。
- 信长、大家怕的那一只、谁都没有来这三场很少当得上主场，条件要不要放宽看作者。
- 从奈良、平安、战国、江户、明治开局的，还在走老剧情（`web`），没有接到新的走法上。
- 完美路线、地狱难度、对面那边的帮手。
- 每一章自己的棋盘和背景，单子在 `docs/todo-boards.md`，归画棋盘的那边。
- 宿傩穿着虎杖、穿着玩家身子的那两种决战没有自己的棋盘，现在一种是平常打，一种是连转两回盘。
