/* ---------- 徒弟 ---------- */
// 自己收的徒弟，算在人物关系里。lv 是交情，st.pup 里记着各自练到了哪一步、哪一年收的
const PUPIL = {
  pu_chigusa: { old: 1, n: '小野千草', m: '小野千草背着一筐鱼找到你门口，说她能让水听话，村里没有人教得了她。', h: '小野千草抬手把河水掀成一堵墙', mv: ['3掀浪|把脚边的水全掀了起来，一道浪拍得你站不住', '2水刃|甩出一道水做的刀，在你胳膊上划开了口子'],
    s: ['小野千草把第一次领到的赏钱全买了鱼，请你和街坊吃了一顿。', '小野千草一个人把河口闹了三年的咒灵祓除了，回来的时候浑身湿透，先问你晚饭吃什么。'] },
  pu_genta: { old: 1, n: '源太', m: '源太是铁匠的儿子，空手把你院里的石磨搬起来转了两圈，问你收不收徒弟。', h: '源太抱起一块大石头砸了过去', mv: ['3石磨|抡起一扇石磨，照着你的脑袋砸了下来', '2抱摔|拦腰把你抱起来，摔出去好几步远'],
    s: ['源太给你打了一把菜刀，说兵器他还打不好，切菜绝对没问题。', '源太替你守了一夜的门，天亮的时候，院子外面躺着六个来寻仇的人。'] },
  pu_sayo: { old: 1, n: '小夜', m: '小夜在庙里长大，说晚上总有东西站在佛像后面。你跟她去看，那里真的站着一只咒灵。', h: '小夜摇响手里的铃铛，对手的动作慢了半拍', mv: ['3震铃|用力摇响铃铛，震得你头疼得抬不起手', '2符纸|把一沓符纸拍在了你身上'],
    s: ['小夜把庙里的香客介绍了一半给你，你那个月接了十几件差事。', '小夜回庙里当了住持，山门上挂的第一块牌子写的是你的流派。'] },
  pu_shiro: { old: 1, n: '田中四郎', m: '田中四郎是从战场上逃下来的，身上带着一把断刀，说他想学点能活命的本事。', h: '田中四郎横过断刀，替你挡了一下', mv: ['3断刀|用断刀贴着你的肋骨捅了进去', '2突刺|踩着你的影子冲上来，一刀刺中了肩膀'],
    s: ['田中四郎把断刀重新打好，磨了三天，拿来给你看。', '田中四郎回了一趟老家，把当年丢下的同乡一个一个都接了出来。'] },
  pu_oyone: { old: 1, n: '阿米', m: '阿米挑着药箱走街串巷，治好过两个中了诅咒的人，她自己也说不清是怎么治的。', h: '阿米往对手脸上撒了一把药粉', mv: ['3毒粉|撒出一把药粉，你喘一口气，嗓子就烧一下', '2药针|把几根浸过药的针扎进了你的胳膊'],
    s: ['阿米听说你受过伤，熬了一锅黑乎乎的药，盯着你一口气喝完。', '阿米开了一间医馆，看病的人从早排到晚，中了诅咒的人不收钱。'] },
  pu_natsuki: { n: '高木夏树', m: '高木夏树以前是田径队的，说有一次被咒灵追，她跑赢了，想知道自己还能跑多快。', h: '高木夏树冲过去撞了对手一下，又跑了回来', mv: ['3助跑踢|助跑了二十米，一脚踹在你胸口上', '2绕圈|绕着你跑了一圈，从背后给了你一拳'],
    s: ['高木夏树每天早上六点打电话叫你起床跑步，你躲了一个星期没躲掉。', '高木夏树一个人跑遍三个县，一天之内祓除了十一只咒灵，晚上还赶回来吃饭。'] },
  pu_ren: { n: '松本莲', m: '松本莲折的纸飞机能飞两公里，每一只都会拐弯。他找到你，问这算不算术式。', h: '松本莲放出一群纸鹤，围着对手打转', mv: ['3纸刃|放出几百张纸片，每一张的边都像刀一样快', '2纸鹤|让一群纸鹤撞在你脸上，一只接一只炸开'],
    s: ['松本莲给你折了一个纸板凳，你坐了一个夏天，坐塌了他又折了一个新的。', '松本莲拿纸折了一座桥，让困在河心的四十几个人走了回来。'] },
  pu_mio: { n: '石川美绪', m: '石川美绪在修车厂上班，扳手会自己飞到她手里。她说老板已经开始害怕了。', h: '石川美绪把一扇车门吸过来挡在你前面', mv: ['3废铁|把半辆报废的车吸到半空，朝你砸了下来', '2扳手|甩出扳手，扳手拐了个弯，正中你的膝盖'],
    s: ['石川美绪把你那辆破车修好了，还顺手换了四个新轮胎。', '石川美绪接下了整条高速上的委托，沿路的窗都认识她那辆拖车。'] },
  pu_kota: { n: '大野康太', m: '大野康太在便利店上夜班，每天凌晨三点都有一只咒灵来买东西，他已经跟它聊了半年。', h: '大野康太冲着对手大喊了一声，对手愣了一下', mv: ['3咒力拳|攥紧拳头，把攒了一路的咒力全砸在了你身上', '2货架|推倒一排东西，把你埋在了下面'],
    s: ['大野康太每次来都带一袋快过期的饭团，说是店长让拿的。', '大野康太在便利店门口拦下了一只一级咒灵，把整条街的人都护住了。'] },
  pu_yui: { n: '藤井结衣', m: '藤井结衣是画画的，她画的狗半夜从纸上跳下来，把邻居家的鞋叼走了。', h: '藤井结衣画出一条大狗，扑上去咬住了对手', mv: ['3墨虎|几笔画出一只老虎，老虎从纸上扑下来把你按倒', '2墨点|甩了你一脸墨，墨一沾上就往肉里烧'],
    s: ['藤井结衣给你画了一张像，画里的你眨了一下眼睛。', '藤井结衣办了一场画展，画里的东西夜里全跑了出来，她一个人在天亮之前都抓了回去。'] },
};
for (const id in PUPIL) { const q = PUPIL[id]; WHO[id] = { n: q.n, m: q.m, h: q.h, p: .4, pupil: 1 }; PAL_MORE[id] = q.mv; }
BOND.pupil = { c: '#FFC83D', n: '徒弟', as: '师徒', t: 9, g: 1, p: .8, w: 0, x: 0, d: [''] };
const PUPIL_MAX = 3, isPupil = id => !!PUPIL[id], pupilsOf = c => Object.keys(c.st?.rel || {}).filter(id => isPupil(id) && c.st.rel[id].k === 'pupil'), pupNames = c => listOf(pupilsOf(c).map(id => WHO[id].n));
const pupilLv = (c, id) => Math.max(1, Math.min(c.power - .4, 3.6 + (c.st.pup?.[id]?.g || 0)));
const pupilPool = c => Object.keys(PUPIL).filter(id => !!PUPIL[id].old === !!here(c).old && !c.st.pup?.[id]);
const canTake = c => c.kind.id !== 'curse' && c.power >= 6 && pupilsOf(c).length < PUPIL_MAX && pupilPool(c).length > 0;
function gainPupil(c, id, g = 0) { const st = c.st; (st.pup ||= {})[id] = { g, y: whenOf(c) }; st.rel[id] = { k: 'pupil', lv: 1 }; st.taught = (st.taught || 0) + 1; note(c, WHO[id].m); note(c, `你收下了${WHO[id].n}，往后就是师徒了。`, 'rel'); }
// 收徒弟：来了几个人，挑一个
function takePupil(c) {
  const L = some(c, pupilPool(c).map(id => ({ id, w: 1 })), 3).map(o => ({ id: o.id, n: PUPIL[o.id].n, t: 8, w: 10, go: PUPIL[o.id].n, h: PUPIL[o.id].m }));
  return { key: 'take', head: '收徒弟', title: '收徒弟', btn: '收谁', ms: .7, ask: '', askPick: '想跟着你学的人有好几个，你收谁？', list: L, pick: L, put: o => { gainPupil(c, o.id); spent(c); } };
}
// 教徒弟：先挑人，再看这一阵教得怎么样
function pupilPick(c) {
  const st = c.st, L = pupilsOf(c).map(id => { const r = st.rel[id]; return { id, n: WHO[id].n, t: 8, w: 10, go: '教' + WHO[id].n, h: `现在是${TIER[gradeOf(pupilLv(c, id))]}${c.power - pupilLv(c, id) < .5 ? '，快要追上你了' : ''}${r.lv > 2 ? '，已经出师了' : ''}` }; });
  return { key: 'pupil', head: '教徒弟', title: '教徒弟', btn: '教谁', ms: .6, ask: '', askPick: '这一阵你打算带谁？', list: L, pick: L, put: o => { st.who = o.id; st.ph = 'pupilup'; } };
}
const PUPIL_SAY = { big: ['{n}练了一个通宵，第二天早上把整套招式从头到尾打了一遍，一处都没有错。', '{n}想通了卡了很久的那一步，当天就跟你过了二十几招。'], ok: ['你盯着{n}把同一招练了几百遍，总算有了样子。', '{n}挨了你不少揍，出手比从前稳多了。', '你带着{n}出了一趟远门，路上碰见的咒灵全交给了他自己解决。'], same: ['{n}听得直点头，一上手又全忘了。', '{n}这几天老是走神，教了半天也没有长进。'], own: ['你给{n}讲了一遍最基本的东西，讲着讲着，自己反倒想明白了一件事。'] };
const HE = new Set(['pu_genta', 'pu_shiro', 'pu_ren', 'pu_kota']), pupTell = (c, k, id) => say1(c, PUPIL_SAY[k]).replace(/\{n\}/g, WHO[id].n).replace(/交给了他自己/, HE.has(id) ? '交给了他自己' : '交给了她自己');
// 长本事：攒到一定的程度，交情跟着深一层，每深一层有一件自己的事
function pupilGrow(c, id, n) {
  const st = c.st, q = st.pup[id], r = st.rel[id], was = gradeOf(pupilLv(c, id)); q.g += n; const now = gradeOf(pupilLv(c, id)); if (now > was) note(c, `${WHO[id].n}的评级升到了${TIER[now]}。`, 'up');
  const want = q.g >= 4.5 ? 3 : q.g >= 1.8 ? 2 : 1; while (r.lv < want) { r.lv++; note(c, PUPIL[id].s[r.lv - 2]); if (r.lv === 3) { note(c, `${WHO[id].n}出师了。`, 'rel'); flag(c, `把${WHO[id].n}教到了出师`); } }
}
function pupilTeach(c, done = spent) {
  const st = c.st, id = st.who, g = c.stats.gift || 0; return { key: 'pupilup', title: `${WHO[id].n}学得怎么样`, btn: '看教得怎么样', ms: .6, ask: '', list: [{ id: 'ok', n: '有长进', t: 7, w: 46 }, { id: 'big', n: '开窍了', t: 12, w: 14 + g }, { id: 'own', n: '自己也有收获', s: '自己有收获', t: 10, w: 16 }, { id: 'same', n: '没听进去', t: 3, w: 18 }], put: o => {
    note(c, pupTell(c, o.id, id)); if (o.id !== 'same') pupilGrow(c, id, o.id === 'big' ? 2.4 : o.id === 'ok' ? 1.4 : .7);
    if (o.id === 'own') { const k = STATS.map(s => s.id).filter(k => canUp(c, k)); if (k.length) apply(c, { [k[(st.seed >>> 5) % k.length]]: 1 }); } done(c); } };
}
// 日子一年一年过去，徒弟自己也在练，也会老。你活得太久，就得送走他们
function pupilsAge(c, y) {
  const st = c.st, now = whenOf(c); for (const id of pupilsOf(c)) {
    const q = st.pup[id], r = st.rel[id]; if (now - q.y < 58) { if (y > 0) q.g += Math.min(2.5, y * .12); continue; }
    note(c, now - q.y > 110 && r.lv < 2 ? `${WHO[id].n}早就不在了。` : r.lv > 1 ? `${WHO[id].n}活到了八十多岁，走之前把你教的东西写成一本册子，传给了自己的徒弟。` : `${WHO[id].n}已经老死了，你去送了最后一程。`); delete st.rel[id]; if (r.lv > 1) st.heirs = (st.heirs || 0) + 1;
  }
}
// 隔了很多年再走进剧情，流派还传着的话，徒孙会找上门来
function heirCome(c) {
  const st = c.st; if (!st.heirs || pupilsOf(c).length >= PUPIL_MAX || c.kind.id === 'curse') return; const L = pupilPool(c); if (!L.length) return; const id = L[hash([st.seed, 'heir'].join()) % L.length]; st.heirs = 0;
  (st.pup ||= {})[id] = { g: 2, y: whenOf(c) }; st.rel[id] = { k: 'pupil', lv: 2 }; st.taught = (st.taught || 0) + 1; note(c, `${WHO[id].n}拿着一本旧册子找到了你，册子上写的全是你当年教徒弟的话，一代一代传到了${HE.has(id) ? '他' : '她'}手里。`); note(c, `${WHO[id].n}成了你的徒弟。`, 'rel');
}
// 走进新的节点
function pupilsEnter(c) {
  const st = c.st, p = st.path, i = st.i; if (!i) { if (c.branch?.id === 'teacher' && c.kind.id !== 'curse') for (const o of some(c, pupilPool(c).map(id => ({ id, w: 1 })), here(c).old ? 3 : 2)) { (st.pup ||= {})[o.id] = { g: 1, y: whenOf(c) }; st.rel[o.id] = { k: 'pupil', lv: 1 }; st.taught = (st.taught || 0) + 1; } if (pupilsOf(c).length) note(c, `${pupNames(c)}跟着你学本事。`, 'rel'); return; }
  pupilsAge(c, 0); for (const id of pupilsOf(c)) st.pup[id].g += .25; heirCome(c);
}
Object.assign(ROADS, { take: takePupil, pupil: pupilPick, pupilup: pupilTeach });
const pupilPlans = c => [pupilsOf(c).length && { id: 'pup', n: '教徒弟', t: 9, via: 'pupil', go: '教徒弟', h: `${pupNames(c)}，教得越久交情越深，打起来能叫来帮忙` }, canTake(c) && { id: 'take', n: '收徒弟', t: 9, via: 'take', go: '收徒弟', h: `有人想跟着你学，最多带${CN[PUPIL_MAX]}个` }].filter(Boolean);
