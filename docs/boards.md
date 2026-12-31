# 棋盘怎么写

一张棋盘就是 `QI` 里的一条，写在 `src/qi.js`（框架和 2006 年那张）、`src/xmas.js`（新宿决战七场）、`src/boards.js`（各章的棋盘）。写新的只加一条，不改战斗程序。

## 一条里写什么
- `n` 名字，`short` 对手还没露出要干什么的时候显示的一句，`scene` 背景名（`PLACES`），`rows` 6 或 8，`turns` 几轮，`stay: 1` 对手全倒了也不自动结束，`goal` 要干成什么（一句话，最多十五个字）。
- `me` 你站哪格，`pal: []` 队友，`stand: []` 对手（注意不叫 foe，foe 是函数）。格子用 `cellAt(列, 行)`，左上角 0,0，六列。
- `land(f,c)` 地上摆什么，字母见 `LAND`。`kids(f,c)` 要护的人、路人：`{ id, nm, cell }`，躺着的加 `down: 1`，睡着的 `asleep: 1`。
- `open(f, c)` 开打前再布置一下，自己的计数放在 `f.qs`（事件里的 `qs` 会先放进来）。
- `aim(f, i)` 第 i 个对手眼下这一步要干什么：`{ sign, n, d, cells, v, go, to, k, t, thru, before, after }`。sign 是手势（two 斩一条线、fist 砸或推、open 抓或拽、pray 开领域、foot、idle）；cells 是要打的格子；v 是打掉几成血；go 是走到哪格；after(K, f, E) 做这一招的后手。正常难度照它画红格子，玩家每动一下重算一遍，所以它只能读局面，不能改局面，也不能掷骰子。
- `foe(K, f, i, log)` 轮到他：一般就一句 `return strike(K, f, i, QI.名字.aim(f, i), log)`。返回 true 表示他动完了。
- `stake(K, f, i)` 他动手以前要不要先转一回盘，返回 `{ t, n, d, L }` 或 null；转出来的格子 id 在 foe 里读 `f.fate`，读完清空。
- `acts(f, c)` 你在这张图上能多做的事：`{ id, n, d, fee, cells?, k, t, run(K, f, cell, x, hits) }`，要当场转盘的写 `ask`、`spin(f)`、`done(K, f, 转到的id, x, hits, e, cell)`。n 不超过六个字。
- `round(K, f, say)` 每轮末了图上变什么。`over(f, K, log)` 算不算完，1 办成 -1 没办成 0 接着下。`pan(f)` 下完要转的大盘，用 `slots([...])` 凑成十二格，标 `rest` 的那格吃余数，坏的标 `bad`。`lean(f)` 给替我出招用的小提示，数越大越好。`mood(f)` 背景要不要换样子。
- `palTurn` 队友自己不动手的图用，`deny(f, u)` 走不进去的格子。
- 现成的工具：`oursOf` `standOf` `crowdIn` `packed` `colCells` `ringCells` `rayCells` `shove` `clearOff` `walkTo` `strike` `qiHurt` `leadAct` `topple` `roomBy` `slots` `xmHide` `xmShow`，都在 qi.js 和 xmas.js。顶层名字全局共用，起新名字先跑 `python3 tools/clash.py` 看撞没撞。

## 作者的规矩
- 障碍物少摆，一张图最多两三样能推能动的，别的格子空着。大小保持正常，平时六乘六，只有几场六列八行。
- 每一轮玩家至少有两样值得想的。本事低的人也有事干，本事高的人也有想不到的麻烦：每个大对手都要有一样玩家本事挡不住的东西。
- 正常难度把他下一步画出来，困难只看得见手势，也不能退，对手要更会打。
- 转盘是主角：棋下完的样子变成大盘上的格子，打到一半也能转。
- 暗骰的事不许让玩家看见。
- 字用大白话，说清楚谁干了什么，不编原著没说的来历，人物说话像原著里的本人。
- 一盘四到六轮，点的下数不超过四十。

## 怎么试
- `node tools/lean.cjs build && node tools/lean.cjs check`。
- `node tools/boardrun.cjs 名字[,名字] 局数` 三种本事各跑几局，打印活没活、几轮、几下、大盘。每张跑二三十局就够，不要长跑。
- `node tools/boardshot.cjs 名字 out.png 级别 困难 走几步` 用手机大小的窗口拍一张。
- 手机上怎么排在 src/handy.js，六行八行都认，写新棋盘不用管：`goal` 在血条底下那一行，下完要转的小转盘和倒回在棋盘右边，`aim` 的手势一人一行放在行动点上面。屏幕太矮，右边放不下的时候，小转盘缩进目标那一行，倒回回到行动点那一行。
- ui.js 比 scene.js、qi.js、xmas.js、boards.js 先跑，开页的时候别去拿它们里面的东西，用到的时候再拿，不然网页版打不开（离线版看不出来）。
