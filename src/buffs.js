/* ---------- 状态 ---------- */
// 双方用同一张表，同样的招挂同样的状态。good 是好的，k 是最多几层，n 是管几轮（当前这一轮算一轮）
const AIL = {
  bleed: { n: '流血', c: '#FF5A6E', k: 3, r: 3, u: 1, d: '每一轮掉固定的血，最多叠三层' },
  burn: { n: '灼烧', c: '#FF8A1E', r: 2, u: 1.7, d: '每一轮掉固定的血，比流血重' },
  poison: { n: '中毒', c: '#A6D94A', r: 3, u: 1, d: '每一轮掉固定的血，回血只剩一半' },
  weak: { n: '虚弱', c: '#B9A6FF', r: 2, d: '打出去的伤害少20%' },
  crack: { n: '破防', c: '#FFB08A', r: 2, d: '挨打多疼20%' },
  leak: { n: '漏咒', c: '#7FA6E8', r: 3, d: '每一轮漏掉8%的咒力' },
  mute: { n: '沉默', c: '#D6A0E8', r: 2, d: '要冷却的招放不出来，领域除外。解除以后隔两轮才会再中' },
  might: { n: '强攻', c: '#FFC83D', good: 1, r: 2, d: '打出去的伤害多20%' },
  shell: { n: '护体', c: '#A9BBFF', good: 1, r: 2, d: '挨打少疼20%' },
  regen: { n: '回春', c: '#6FE39A', good: 1, r: 3, d: '每一轮回3%的血' },
  thorn: { n: '反伤', c: '#9FE0D0', good: 1, r: 3, u: 1.2, d: '贴身打过来的人，每次掉固定的血' },
  charge: { n: '聚气', c: '#5CC8FF', good: 1, r: 3, d: '每一轮多回8%的咒力' },
  keen: { n: '专注', c: '#FF8FA0', good: 1, r: 3, d: '打出黑闪的机会翻倍' },
};
const BUFF_BY = {}; const buffs = (id, names) => names.split(' ').forEach(n => BUFF_BY[n] ||= id);
buffs('bleed', '颚吐 镰异断 獬豸 解 捌 穿血 苅祓 飞钉 簪 菜刀 剪刀 虎爪 一刀 斩鬼刀 居合 拦腰砍 长柄刀 连斩 扑杀 磨尖的游云 牙齿手雷 第七发子弹 大斧 撕扯 宇守罗弹 群刺 撕咬 巨口 飞石 箭雨 骨雨 白骨巨掌 刀刃手 车轮战 拔刀 毒牙 降下拳师 刀上换术式');
buffs('burn', '火刃 续刃 火山口 火砾虫 熔岩掌 狐火 断臂 极之番·陨 开 尾焰 落雷 全力放出 直射 大祓炮 推进器重拳');
buffs('poison', '毒触手 溅血 朽 翅王 毒酒 毒雾 毒刀 烂生刀 棺木 数三声 吐虫 酸水 虫潮 咒之种子 酒雾 超新星 血书 死累累涌军');
buffs('weak', '鵺 麒麟 一掌 重压 重力 反重力 反重力机构 压顶 满象 里香 尖叫 威压 诅咒缠身 有重量的杀意 大水 大浪 直瀑 霜凪 咒杀 苍 缠手 树根 骨笛 地鸣 百鬼 相邻的星 虹龙 缠山 影中突袭');
buffs('crack', '拳雨 七比三 瓦落瓦落 贯牛 四臂 掀顶 砸落 钝面 三倍音速 灵魂打击 触碰 推山拳 共鸣 一次放空 激震掌 山崩 释魂刀 处刑人之剑 重手 飞膝 液态金属 碎空 直撞 凰轮 加重一拳 重拳 轰坑 卸臂 遍杀即灵体 列车门 卡车 叠加加速 赫 吞山 收绳 正拳 掀楼 连环掌 焦眉之赳 攥紧 牛角 带到半空 标星 绞杀');
buffs('leak', '吞咽 咒灵群 蛛丝 尸群 借术式 天逆鉾 前一具身体的术式 咒力放出 极之番·漩涡 埋符 抹消术式 杂物齐飞 鸦群 多重魂·拨体');
buffs('mute', '不许动 法槌 冻结一秒 提问 扭转天空 鬼打墙 定住伤口 邪去侮之梯 烟手 瞪视 借来的咒言 没收 闭眼 不知井底 扫弦');
buffs('might', '起舞 踏拍 加快节奏 四臂连拳 弹珠 漫才舞台 降下暴君 赤鳞跃动 吐槽 四臂 连踢 现学现用 改变自身 大奖 合击 化身玉藻前');
buffs('shell', '灵龟 伞盖 冰墙 虫铠 披天 守圈 没事人 人墙 硬吃重击 假想怨灵 随手的结界 列阵 剑山盾 水幕 落帐 简易领域');
buffs('regen', '死不了 攒下的运气 供花 洒下的光 调和 献血 两天一夜');
buffs('thorn', '贴身换拳 尖刺 针雨 带电的棍 以伤换伤 赤缚');
buffs('charge', '合掌 千年的眼力 咒力灌注 独奏 完整仪式 大祓 双式神');
buffs('keen', '高空索敌 死死盯住 二十四帧 拍手 假拍 闪身 读分镜 跨步 投射咒法 掠空 急转');
// 杂兵和随从的招
buffs('bleed', '扑脸 利爪 泥爪 咬柱 薙刀 投枪 斧劈 偷刺 劈砍 突刺 齐斩 投矛 细刃 咒刀 围砍 飞箭 齐射 排枪 神风 爆炸吧 斩断世界的斩击');
buffs('burn', '带电的翅膀 本能寺 火生三昧 他化自在天 追踪弹');
buffs('poison', '钻衣领 毒血 病气 蝎尾');
buffs('weak', '嗡鸣 怪笑 铁面 诱骗 缠绕 拽人 拖下水 冲水 喝声 长发 低笑 拽脚 敲门 念教义 糖浆 潜影 龙 抓踝 高热 朱印镇压');
buffs('crack', '坠落 横扫 木桩 偷袭 铁链 碎柱 七连击 飞踢 硬扛 扫腿 冲撞 撞击 铁棍 木刀 落地 蹦压 相扑 长臂 巨掌 课桌 扑抱 糖棍 高空抛人 重力翻转 扔下 扫帚俯冲 俯冲 收尾大格 飞出去');
buffs('leak', '卷舌 式神 念咒 符纸 传令 摸脸 念珠 锁链 封路 封条 咒物箱 翻海 长舌 行刑 围捕');
buffs('mute', '念经 宣罪 警告 颠倒 讨价 求救 嘲笑');
buffs('might', '敦盛 分身夹击 磨拳 喊杀 拼命 军号 冲锋 喊哥哥 军歌 兔群 多臂');
buffs('shell', '架刀 龟壳 堆成山 挡刀 挡路 龙骨 量尺寸 啃骨 结阵');
buffs('regen', '血祭 反转的光 奇迹 削发');
buffs('keen', '连拍 摸刀 迳庭拳');
// 每一轮掉多少血只看挂的人有多强，和挨打的人有多少血没有关系
const dotOf = pow => Math.max(1, Math.round(worth(pow) * .18));
const buffOf = o => o.film || o.dom || o.evade || o.counter || o.fly || o.blue || o.hold || o.join || o.help || o.vow || o.call ? null : BUFF_BY[o.n] || null, bf = (u, id) => u.bf?.[id] || null, cloneBf = b => { const r = {}; for (const k in b) r[k] = { ...b[k] }; return r; };
const hitBuff = u => (bf(u, 'might') ? 1.2 : 1) * (bf(u, 'weak') ? .8 : 1), takeBuff = u => (bf(u, 'shell') ? .8 : 1) * (bf(u, 'crack') ? 1.2 : 1), cureBuff = u => bf(u, 'poison') ? .5 : 1, muted = (u, o) => !!bf(u, 'mute') && o.cd > 0 && !o.dom;
// 用不上的换成用得上的：没有咒力就不会漏，打不出黑闪就改成强攻
const fitBuff = (id, u, flash) => id === 'leak' && !u.ceM ? 'weak' : id === 'charge' && !u.ceM ? 'shell' : id === 'keen' && !flash ? 'might' : id;
// 挂上去。返回要写出来的那几个字，没挂上就是空的
function setBuff(f, u, id, dot = 0) {
  const b = AIL[id], was = bf(u, id); if (id === 'mute') { if (u.deaf >= f.r) return ''; u.deaf = f.r + 3; }
  const n = b.r - (f.big && u !== f && !b.good ? 1 : 0); (u.bf ||= {})[id] = { n: Math.max(n, was?.n || 0), ...(b.u ? { v: Math.max(was?.v || 0, Math.round(dot * b.u)) } : {}), k: Math.min(b.k || 1, (was?.k || 0) + 1) }; return b.n + (u.bf[id].k > 1 ? `${CN[u.bf[id].k]}层` : '');
}
const hurts = ['bleed', 'burn', 'poison'], cleanse = u => { const l = hurts.filter(id => bf(u, id)); l.forEach(id => delete u.bf[id]); return l.length ? l.map(id => AIL[id].n).join('、') : ''; };
// 一招打完以后：坏的挂在挨打的人身上，好的挂在自己身上
function myBuff(K, f, o, live, x, pop, dot = K.dot) {
  const id0 = buffOf(o); if (!id0) return; const good = AIL[id0].good; if (!good && !o.base) return;
  if (good) { const id = fitBuff(id0, f, K.flash), t = setBuff(f, f, id, K.dot); if (t) { x.push(`你进入${t}`); pop(['e-me', AIL[id].n]); } return; }
  const by = {}; for (const i of live) { const u = f.foes[i]; if (u.hp <= 0) continue; const id = fitBuff(id0, u), t = o.sear && id === 'burn' ? '' : setBuff(f, u, id, dot); if (t) { (by[t] ||= []).push(u.nm); pop(['e-f' + i, AIL[id].n]); } }
  for (const t in by) x.push(`${listOf(by[t])}${t}`);
}
function hisBuff(K, f, i, o, hit, x, pop) {
  const id0 = buffOf(o), u = f.foes[i]; if (!id0 || u.hp <= 0) return; const good = AIL[id0].good; if (!good && (!hit || f.hp <= 0 || hurts.includes(id0) && fartOf(u.id)?.do === 'dot')) return;
  const q = good ? u : f, id = fitBuff(id0, q, K.foes[i].flash), t = setBuff(f, q, id, dotOf(u.F)); if (t) { x.push(good ? `${u.nm}进入${t}` : `你${t}`); pop.push([good ? 'e-f' + i : 'e-me', AIL[id].n]); }
}
// 队友的招也一样，好的算在你身上
function palBuff(K, f, p, o, live, x, pop) { if (FART[p.id]?.do === 'dot' && hurts.includes(BUFF_BY[o.n])) return; myBuff(K, f, o, live, x, l => pop.push(l), dotOf(p.lv || 1)); }
// 每一轮结束：掉血、漏咒力、回血，然后各少一轮
function buffBell(K, f, rec) {
  const loss = u => sum(hurts.map(id => bf(u, id) ? (u.bf[id].v || 0) * u.bf[id].k : 0)), names = u => hurts.filter(id => bf(u, id)).map(id => AIL[id].n);
  const L = foesUp(f).filter(i => loss(f.foes[i])); if (L.length) rec({ by: 'me', mute: 1, n: [...new Set(L.flatMap(i => names(f.foes[i])))].join('、'), d: `${listOf(L.map(i => f.foes[i].nm))}还在掉血`, k: 'tick', t: 9 }, L.map(i => ({ i, v: hurtFoe(f.foes[i], loss(f.foes[i])) })));
  if (f.hp > 0 && loss(f)) { const n = names(f).join('、'), x = [], i = foesUp(f)[0] ?? 0, v = hurtMe(f, loss(f)), risen = rose(f, x); rec({ by: 'foe', i, mute: 1, n, d: `你身上的${n}还没有好`, k: 'tick', t: 9, x, risen }, [{ me: 1, v }]); }
  for (const u of [f, ...f.foes]) { if (!(u.hp > 0) || !u.bf) continue; const e = bf(u, 'leak') ? -.08 : 0, g = bf(u, 'charge') ? .08 : 0; if (u.ceM) u.ce = clamp(u.ce + Math.round(u.ceM * (e + g)), 0, u.ceM); if (bf(u, 'regen')) u.hp = Math.min(u.hpM, u.hp + Math.round(u.hpM * .03 * cureBuff(u))); for (const id in u.bf) if (--u.bf[id].n <= 0) delete u.bf[id]; }
}
const buffWorth = u => { let s = 0; for (const id in u.bf || {}) s += (AIL[id].good ? 1 : -1) * .025 * u.bf[id].n * (u.bf[id].k || 1); return s; };
const buffShow = b => Object.keys(b || {}).map(id => ({ id, good: AIL[id].good, s: AIL[id].n[0], n: AIL[id].n + (b[id].k > 1 ? '×' + b[id].k : ''), r: b[id].n, c: AIL[id].c, d: AIL[id].d.replace('固定的血', (b[id].v || 0) * (b[id].k || 1) + '血') })), buffTip = o => { const id = buffOf(o); return id ? `${AIL[id].good ? '自己' : '让对手'}${AIL[id].n}${CN[AIL[id].r]}轮，${AIL[id].d}`.replace('二轮', '两轮') : ''; };
