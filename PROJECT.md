# v1.2 快速定位

在仓库根目录用 Node 18+，无需安装依赖。

| 任务 | 入口 |
|---|---|
| 十影、行动点、移动 | src/fight.js · shadowMoves、apInfo、strideMap、petOrders |
| 战斗 AI 和预演 | src/fight.js · enemyDecision、advise、forecastRound、saferStep |
| 伤害与结算 | src/fight.js · petDamage、foeAct、bell、settleFight |
| 棋盘、提示、场景 | src/ui.js · fieldBoard、intentPanel、deck、nightStreet、naraArt |
| 动画、领域 | src/fx.js、src/realm.js |
| 模拟器预设和开局 | src/sim-extra.js · simChar、syncDuel，仅模拟器 |
| 评级、流程 | src/engine.js、src/story.js · storyNext |
| 剧情数据 | src/nodes.js、daily.js、arcs.js、lives.js、web.js |
| 网状叙事（古代各章和传到现代的部分） | 原文 src/loom/*.txt，引擎 src/loom.js，写法 docs/loom.md，检查 node tools/loom.cjs |
| 涩谷的一夜（分段、走路、托人） | src/night.js |
| 因果页 | src/ui.js · netPage、netOne，数据来自 src/loom.js · lmBook |
| 敌人、技能、属性 | src/foes.js、moves.js、data.js |

- 查调用点用 `node tools/lean.cjs find 贯牛 fight`，最多 10 行。
- 查定义用 `node tools/lean.cjs show shadowMoves fight`，最多 32 行、约 2900 字符。续读示例为 `node tools/lean.cjs show shadowMoves fight 20`。长行可另外按需截取。
- `node tools/lean.cjs build` 更新现有三个 HTML 中带模块名的脚本。页面外壳、样式及嵌入头像原样保留。缺少 HTML 时先从 Git 恢复。修改脚本前先用 check 确认基线干净。
- `node tools/lean.cjs check` 只检查不同步、语法和适配冲突。适配规则在 tools/duel.json。新增模块须在三个入口预留同名脚本块。src/loom 的文本压进 index.html 和 play.html 里 `<!--loom-->` 那一段，模拟器不带。
- `node tools/lean.cjs test` 先检查再运行 tests 下的 cjs。可追加测试名片段，如 nara。通过时静默，失败输出精简错误。
- 仅用 GitHub 连接器时，先用 tools/locations.tsv 找文件和行号，再用 fetch_file 的 start_line 和 end_line 小段读取。运行 build 时自动刷新索引。索引是定位提示，代码变动后以实际定义为准。
