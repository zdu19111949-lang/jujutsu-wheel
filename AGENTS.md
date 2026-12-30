# 节省上下文

先看 PROJECT.md 的相关行。需要交接或设计约定时再读 PROGRESS.md、RULES.md。
默认用 node tools/lean.cjs find 和 show 定位，只看会改动的函数与直接依赖。
禁止把整份 HTML、头像 Base64、整页 DOM 和成功测试日志贴进上下文。大文件用本地脚本处理，向模型只返回摘要。只有连接器时按 tools/locations.tsv 定位并按行读取源码。
修改 src 模块后运行 node tools/lean.cjs build 和 node tools/lean.cjs test。非脚本页面改动保留各入口差异。按任务批次测试和发布，文档和纯开发工具改动无需发布游戏。
