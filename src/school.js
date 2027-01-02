/* ---------- 拳脚的路数 ---------- */
// 哪个年代的人就用哪个年代的打法。一家三招：第一招谁都会，第二招体术够了才摔得动，第三招把咒力带上。前面的给后面的铺路
// feed 是对手身上带着这种状态的时候再重三成半，slam 是没有地方退就多砸三成，over 是把人从头顶蹬到自己身后
const SUMAI = { n: '捔力', say: '奈良的人把徒手相搏叫作捔力，野见宿祢就是这样踢断了当麻蹴速的肋骨，又踏折了他的腰', L: [
  ['蹴肋', ['一脚踹在对手的肋骨上，里头咔地响了一声', '跟对手互相踢了几脚，最后一脚踢断了他的肋骨'], { }],
  ['抱腰掷', ['两只手抱死对手的腰，提起来往外一掷', '弯腰钻进对手怀里，抱住他的腰把他整个掷了出去'], { slam: 1 }],
  ['踏折腰', ['抬脚踏住对手的腰，咒力顺着脚跟往下一沉', '把对手踢倒在地，一脚踏在了他的腰上'], { feed: 'crack' }],
] };
const SCHOOL = {
  nara: SUMAI, heian: SUMAI,
  edo: { n: '竹内流', say: '竹内流是柔术里最老的一家，捕手、小具足和捕绳都从战场上来', L: [
    ['当身', ['用拳骨点在对手的心窝上，他一口气没有接上来', '拳头打在喉结下面的软处，对手眼前发黑'], { }],
    ['小手返', ['扣住对手的手腕往外一翻，他整个人跟着翻了过去', '接住对手打过来的手，拧着手腕把他摔在脚边'], { feed: 'weak' }],
    ['早绳', ['甩出一截浸过咒力的绳子，三下就把对手的手脚缠在了一起', '趁对手摔倒，拿绳子绕住他的脖子和手腕一起勒紧'], { }],
  ] },
  meiji: { n: '讲道馆', say: '明治的警视厅武术大会上，讲道馆的西乡四郎拿山岚赢下了所有老流派', L: [
    ['足扫', ['趁对手抬脚的那一瞬间，把他的脚扫了出去', '拉着对手的袖子走了两步，一脚扫空了他站着的那条腿'], { weak: .85 }],
    ['山岚', ['揪住对手的前襟和袖口往背上一拉，脚跟一扫，他头朝下栽在了地上', '把对手整个背了起来，小腿往后一撩，两个人一起砸进地里'], { feed: 'weak' }],
    ['巴投', ['往后一倒，脚掌抵住对手的肚子，把他从头顶上蹬了过去', '抓着对手的领子躺倒，借他冲过来的力气把他蹬到了身后'], { over: 1 }],
  ] },
  modern: { n: '躰道', say: '躰道讲究让整个身子动起来再出脚，虎杖悠仁学的就是这一门', L: [
    ['旋状踢', ['上身往下一沉，整个人转着圈把腿甩了出去', '贴着地面转了一整圈，脚后跟扫过了面前所有人的小腿'], { sweep: 1 }],
    ['足络', ['两条腿像剪刀一样绞住对手的膝盖，把他绊倒在地', '滑到对手脚边，用腿缠住他的脚踝一拧'], { }],
    ['卍踢', ['身子往旁边一倒躲开了来势，脚跟从他想不到的地方踢了上来', '手撑着地面把整个人横过来，脚后跟裹着咒力砸在了对手太阳穴上'], { guard: .75, feed: 'pin' }],
  ] },
};
const schoolOf = c => SCHOOL[dynasty(c)] || SCHOOL.modern;
buffs('crack', '蹴肋'); buffs('weak', '当身');
const feeds = { crack: ['破防', (f, u) => bf(u, 'crack')], weak: ['虚弱或者站不稳', (f, u) => bf(u, 'weak') || u.weak < 1], pin: ['被钉住', (f, u) => pinnedHere(f, u)], air: ['这一轮刚被顶开或者摔出去', (f, u) => u.shovedAt === f.r] };
const fedBy = (f, o, u) => o.feed && feeds[o.feed][1](f, u) ? 1.35 : 1;

/* ---------- 招式自带的动作 ---------- */
// 顶开、拽近、钉住、吸血、偷行动点、先划圈后落下。对手、队友和你用的是同一张表，招名一样，动作就一样
const deeds = (d, l) => { for (const n of l.split(' ')) DEED[n] ??= d; };
deeds('推', '抱腰掷 扫帚俯冲 全力放出 卡车 飞出去 大浪 正拳 推进器重拳 扫弦 反重力 带到半空 碎空 凰轮 冰沙冲击波 宇守罗弹 海水 熊掌 激震掌 铁拳 放出恐惧 一脚 飞踢 天狗倒 大水');
deeds('拉', '收绳 合掌 相邻的星 黑洞 绞杀 万里锁 吊绳 巨手');
deeds('钉', '早绳 足络 式神牵制 落帐 抓踝 缠手 毒触手 赤缚 树根 瞪视 不许动 重压 标星 棺木 霜凪 列车门');
deeds('吸', '咒之种子 供花 虫潮 撕咬 噬魂');
deeds('快', '加快节奏 闪身 叠加加速 急转');
deeds('预', '数三声');
// 顶多远、拽多近、多久能再钉一回、吸几成，也按六维分四档。拿身子打的招看体质和体术，靠咒力的看咒强和咒操
const DEED_UP = { 推: ['out', [1, 1, 2, 3]], 拉: ['ctl', [1, 1, 2, 3]], 钉: ['ctl', [4, 3, 3, 2]], 吸: ['eff', [.15, .2, .3, .4]] }, deedBy = (d, way) => { const w = DEED_UP[d][0]; return way === 'body' ? { out: 'body', ctl: 'fight', eff: 'body' }[w] : w; };
const deedV = (S, d, way) => DEED_UP[d][1][S ? stepOf(S[deedBy(d, way)]) : 1];
const deedSay = (d, S, way) => { const say = v => ({ 推: () => `顶开${two(v)}格，背后有人或者到了边上就顶不动`, 拉: () => `拽近${two(v)}格`, 钉: () => `钉在原地，下一轮走不了路，同一个人隔${two(v)}轮才能再钉一回`, 吸: () => `打掉的血有${breakOf(v)}补给自己` })[d]?.() || DEED_SAY[d]; if (!DEED_UP[d]) return [DEED_SAY[d], '']; const v = deedV(S, d, way), t = stepOf(S?.[deedBy(d, way)]); let n = t + 1; while (n < 4 && DEED_UP[d][1][n] === v) n++; return [say(v), n < 4 ? `${WHICH[deedBy(d, way)]}到${TIER[STEPS[n - 1]]}，${{ 推: x => `顶开${two(x)}格`, 拉: x => `拽近${two(x)}格`, 钉: x => `隔${two(x)}轮就能再钉`, 吸: x => `补${breakOf(x)}` }[d](DEED_UP[d][1][n])}` : '']; };
const DEED_SAY = { 偷: '偷来1点行动点，下一轮用', 快: '下一轮多1点行动点', 预: '先在他脚下划出红圈，下一轮结束才落下来，伤害比平常增加50%，他走出去就落空' };
Object.assign(DEED_TIP, { 快: '下轮多1行动点' });
// 一口气顶开或者拽近好几格，只写一句到了哪儿
function shoveBy(f, a, u, push, n, x) { if (n < 2) return shiftCell(f, a, u, push, x); const t = [], was = u.cell; for (let i = 0; i < n; i++) shiftCell(f, a, u, push, t); if (u.cell !== was) x.push(`${u === f ? '你' : u.nm}被${push ? '震退' : '拽'}到了${push ? cellGap(a.cell, u.cell) + '格外' : '跟前'}`, ...t.filter(s => !/被击退|被拉近/.test(s))); }
// 钉过一回，隔三轮才能再钉
const pinDown = (f, t, x, gap = 3) => { if ((t.pinAt ?? -9) > f.r - gap) return false; t.pinAt = f.r; t.pinUntil = Math.max(t.pinUntil || 0, f.r + 1); x.push(`${t === f ? '你' : t.nm}被钉在了原地，下一轮走不了路`); return true; };
// 从头顶蹬过去：落在你身后跟他对着的那一格，占着就算了
function tossOver(f, u, x) {
  const n = boardSize, X = 2 * (f.cell % n) - u.cell % n, Y = 2 * Math.floor(f.cell / n) - Math.floor(u.cell / n), to = Y * n + X; if (cellGap(f.cell, u.cell) > 1 || X < 0 || Y < 0 || X >= n || Y >= n || busyCells(f).has(to)) return;
  u.cell = to; u.shovedAt = f.r; x.push(`${u.nm}被扔到了你身后`);
}
// 绕到他身后跟你对着的那一格
function slipBehind(f, u, x) {
  const n = boardSize, X = 2 * (u.cell % n) - f.cell % n, Y = 2 * Math.floor(u.cell / n) - Math.floor(f.cell / n), to = Y * n + X; if (cellGap(f.cell, u.cell) > 1 || X < 0 || Y < 0 || X >= n || Y >= n || busyCells(f).has(to)) return;
  f.cell = to; x.push('你已经站在了他身后');
}
// 你打中以后
function deedMine(K, f, o, H, x) {
  const d = DEED[o.n0 || o.n], V = DEED_UP[d] ? deedV(f.st, d, o.way) : 0; let got = 0; if (d === '快') { if (f.robR !== f.r) { f.robR = f.r; lessAP(f, -1); x.push('脚下快了起来，下一轮多1点行动点'); } }
  for (const h of H) {
    const u = f.foes[h.i]; if (!h.v || h.stop || !u || u.hp <= 0) continue; const at = u.cell;
    if (d === '推' || d === '拉') shoveBy(f, f, u, d === '推', V, x); if (o.over) tossOver(f, u, x); if (o.behind) slipBehind(f, u, x); if (d === '钉') pinDown(f, u, x, V); if (d === '吸') got += h.v * V;
    if (o.slam && u.cell === at) { const e = hurtFoe(u, Math.round(h.v * .3)); if (e) { h.chase = (h.chase || 0) + e; x.push(`没有地方退，${u.nm}砸在了硬处，又掉了${e}血`); } }
  }
  if (got) { const h = Math.min(f.hpM - f.hp, Math.round(got * cureBuff(f))); if (h > 0) { f.hp += h; x.push(`你补回来${h}血`); } }
}
