# 节省上下文

动手以前先看 docs/author.md，那是作者说过的要求，改完对着查一遍。再看 PROJECT.md 的相关行。需要交接或设计约定时再读 PROGRESS.md、RULES.md。
默认用 node tools/lean.cjs find 和 show 定位，只看会改动的函数与直接依赖。
禁止把整份 HTML、头像 Base64、整页 DOM 和成功测试日志贴进上下文。大文件用本地脚本处理，向模型只返回摘要。只有连接器时按 tools/locations.tsv 定位并按行读取源码。
改完任何文件都运行 node tools/lean.cjs build 和 node tools/lean.cjs test。页面外壳和样式只改 index.html，play.html、simulator.html 由它生成，别手改。网页版已拆成按需加载的小文件，新特效、新背景、新头像各放各的文件，不要塞回大模块，见 PROJECT.md 的「文件怎么放」。按任务批次测试和发布，文档和纯开发工具改动无需发布游戏。
- 新特效别让手机卡：一招最长 3.2 秒；火苗、烟、树、房子这种一帧要画几十上百个的，先画成小图，放的时候只贴图，照 src/fx/hiei.js 的 keep 写。写完跑 python3 tools/perf.py 画法，平均一帧超过 10 毫秒就要改。
- 棋盘上面那一截远景要按比例画。老背景在 `back()` 和 `front()` 之间画远景，比例由 `Parts.far` 给；别写 `scale(1, 高度)`，手机上那条缝窄，一写就压扁。手机的血条和信息栏不许再垫黑板，会把屋顶和招牌盖掉。
