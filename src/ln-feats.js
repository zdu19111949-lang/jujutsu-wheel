// 成就。一条写一行，{ id, n: 名字, d: 怎么拿, ok(W, R, c, E) 算不算 }，别的记号写在 feats.js 开头
// 名字直接说做到了什么事，d 写成一句完整的话，没拿到的时候也看得到。id 记在玩家的浏览器里，定下来就不要改
{
  // done 是大事记里有这一笔（按日子走的老局里是哪件大事出了哪个结果），won 是打赢了哪一场，saw 是做过哪一件，kept 是救下了谁，been 是走到过哪个节点
  const done = (...L) => Object.assign((W, R) => L.some(k => R.past.includes(k)), { keys: L }), did = k => (W, R, c) => !!c.st.did?.[k], or = (a, b) => Object.assign((...x) => a(...x) || b(...x), { keys: a.keys });
  const seen = (c, t, L) => L.some(k => c.st.seen?.[t + k]), won = (...L) => (W, R, c) => seen(c, 'won_', L), saw = (...L) => (W, R, c) => seen(c, 'ev_', L), kept = (...L) => (W, R, c) => L.some(k => lifeOk(c, k)), all = (...L) => (W, R, c) => L.every(k => lifeOk(c, k));
  const went = (c, id) => c.st.path.includes(id) && c.st.path.indexOf(id) <= c.st.i, been = id => (W, R, c) => went(c, id), good = E => E && !E.dead && (E.t ?? 8) > 5, out = (W, E) => good(E) && (!W.first || !!W.done);
  // 从哪一年以前开局：古代也算
  const from = (c, id) => { const p = c.st.path[0], i = MODERN.indexOf(p); return !!NODES[p]?.old || i >= 0 && i <= MODERN.indexOf(id); }, pals = c => Object.values(c.st.rel || {}).filter(r => BOND[r.k]?.g).length, notes = c => (c.st.flags || []).length, human = c => c.kind?.id === 'human';
  const SUK = ['x1', 'x1a', 'x1c', 'x1d', 'x1e', 'x2', 'x14', 'x11', 'x13', 'X2'], suk = c => seen(c, 'won_', SUK), sukAny = (W, R, c) => suk(c) || ['book', 'head', 'hold', 'yback', 'mback'].some(k => R.past.includes('xm_sukuna.' + k));
  const nightOf = c => c.st.night?.drunk ? 0 : LIVES.filter(F => F.at === 'shibuya' && lifeOk(c, F.id)).length;
  const put = (g, ...L) => FEATS.push(...L.map(f => ({ g, ...f }))), hard = o => ({ ...o, lv: 1 }), easy = o => ({ ...o, lv: 0 });

  put('save',
    { id: 'turtle', at: '怀玉篇', now: 1, n: '天内理子活了下来', d: '2006年护住天内理子，她没有死在薨星宫门前', ok: or(done('star.back', 'star.geto', 'gt_calm.back'), kept('riko')) },
    { id: 'f_toji', at: '怀玉篇', n: '伏黑甚尔活了下来', d: '2006年拦在五条悟和伏黑甚尔中间，伏黑甚尔活着回去带孩子了', ok: done('让伏黑甚尔活了下来') },
    { id: 'rice', at: '怀玉篇', now: 1, n: '灰原雄活着回来', d: '2007年夏天进山接应灰原雄，他没有死在那次任务里', ok: or(done('haibara.live'), kept('haibara')) },
    { id: 'cage', at: '怀玉篇', now: 1, n: '玉未折', d: '2007年夏天去村子里找夏油杰，他没有杀人，也没有离开高专', ok: or(done('village.hold', 'village.ask'), (W, R, c) => flagged(c, 'geto')) },
    { id: 'f_girls', at: '怀玉篇', n: '带走菜菜子和美美子', d: '2007年半夜撬开那只木笼，把菜菜子和美美子带出了村子', ok: done('把菜菜子和美美子带出了村子') },
    { id: 'bells', at: '百鬼夜行', now: 1, n: '百鬼夜行没有发生', d: '2007年留住夏油杰，或者2017年赶在他动手以前把他拦下，圣诞夜什么事都没有出', ok: been('eve17') },
    { id: 'pole', at: '百鬼夜行', now: 1, n: '提前走空的新宿', d: '夏油杰提醒过你圣诞节别待在新宿，平安夜你守在车站，把认识的人都劝回了家', ok: saw('hx1') },
    { id: 'f_hakari', at: '百鬼夜行', n: '秤金次没有停学', d: '2017年按住秤金次的拳头，他没有打高层，也没有被停学', ok: done('让秤金次留在了高专') },
    { id: 'stitch', at: '百鬼夜行', now: 1, n: '夏油杰活过圣诞夜', d: '百鬼夜行那一夜赶到巷子里，五条悟没有对夏油杰动手', ok: or(done('body.save'), kept('getoD')) },
    { id: 'knock2', at: '百鬼夜行', now: 1, n: '羂索没拿到遗体', d: '夏油杰死后一直守着他的遗体，羂索推开停尸间的门，只看到一张空台子', ok: or(done('ken_morgue.ash', 'ken_dig.ash'), kept('body')) },
    { id: 'half', at: '2018年', now: 1, n: '羂索抢不走夏油杰', d: '夏油杰还活着，羂索自己动手来抢他的身体，被你拦了下来', ok: kept('geto_h', 'geto_u', 'geto_f') },
    { id: 'worst', at: '2018年', now: 1, n: '幼鱼得救', d: '2018年9月抢在真人前面拉住吉野顺平，他没有被改造', ok: or(done('kawasaki.mom', 'kawasaki.boy'), kept('junpei')) },
    { id: 'red', at: '2018年', now: 1, n: '末班车平安到站', d: '进隧道拦住真人，末班车上的六十多个人都活着跑了出来', ok: kept('tunnel') },
    { id: 'row7', at: '2018年', now: 1, n: '与幸吉成了内应', d: '去地下室找与幸吉谈过以后，他答应反过来骗真人', ok: kept('mole') },
    { id: 'river', at: '2018年', now: 1, n: '与幸吉活了下来', d: '去水坝接应与幸吉，他没有死在真人手里', ok: or(done('mecha.live'), kept('mecha')) },
    { id: 'box', at: '涩谷事变', now: 1, n: '五条悟没有被封印', d: '涩谷那一夜抢走狱门疆，五条悟没有被关进去', ok: or(done('shibuya.kick', 'shibuya.see', 'shibuya_b.kick', 'shibuya_b.see', 'shibuya_g.mute'), kept('gojo')) },
    { id: 'triple', at: '涩谷事变', now: 1, n: '七海建人准时下班', d: '涩谷那一夜救下七海建人，他没有死在真人手里', ok: (W, R, c) => c.st.rd ? W.shibuya === 'done' && W.nanami !== 'dead' : lifeOk(c, 'nanami') },
    { id: 'hammer', at: '涩谷事变', now: 1, n: '钉崎野蔷薇没有受伤', d: '涩谷那一夜拉开钉崎野蔷薇，真人没有碰到她的脸', ok: (W, R, c) => c.st.rd ? W.shibuya === 'done' && W.nobara === 'live' : lifeOk(c, 'nobara') },
    { id: 'four2', at: '涩谷事变', now: 1, n: '几千人走出涩谷', d: '涩谷那一夜来回跑了十几趟，把困在地下的几千个人带到了地面', ok: saw('s9') },
    { id: 'keys', at: '涩谷事变', now: 1, n: '抢在羂索前面', d: '涩谷那一夜的最后，和虎杖悠仁一起祓除真人，羂索什么都没有收走', ok: won('sn26') },
    { id: 'eve', at: '死灭回游', now: 1, n: '死灭回游没有发生', d: '杀掉羂索，或者不让他收走真人，2018年11月就不会有死灭回游', ok: been('november') },
    { id: 'button', at: '死灭回游', now: 1, n: '夜蛾正道逃过处刑', d: '总监部判了夜蛾正道死刑，你把他送出了城', ok: or(done('yaga.save'), kept('yaga')) },
    { id: 'sisters', at: '死灭回游', now: 1, n: '真希和真依都活着', d: '闯进禅院家的咒灵坑，把真希和真依一起救了出来', ok: or(done('zenin.both', 'zn_pit.both'), kept('mai')) },
    { id: 'f_tsumiki', at: '死灭回游', n: '伏黑津美纪醒了过来', d: '把万从伏黑津美纪的身体里赶了出去，她醒过来先问惠在哪里', ok: done('把津美纪的身体抢了回来') },
    { id: 'morning', at: '死灭回游', now: 1, n: '天元没有被带走', d: '在薨星宫拦下羂索，九十九由基也活了下来', ok: or(won('c5'), kept('yuki')) },
    { id: 'f_gojo', at: '新宿决战', n: '五条悟活过新宿', d: '新宿决战里接住倒下的五条悟，他被抢救了回来', ok: done('从宿傩刀下救回了五条悟') },
    { id: 'f_choso', at: '新宿决战', n: '胀相活了下来', d: '新宿决战里替胀相挡住宿傩的火，他没有被烧成灰', ok: done('从宿傩的火里救出了胀相') },
    { id: 'f_yuka', at: '2086年', n: '乙骨忧花的病好了', d: '2086年替乙骨忧花找到大夫，治好了她的病', ok: done('治好了乙骨忧花的病') },
    { id: 'f_hot', at: '2086年', n: '虎杖悠仁的火锅店', d: '2086年劝住要把自己关进忌库的虎杖悠仁，他留在外面开了一家火锅店', ok: done('让虎杖悠仁留在了外面') },
    { id: 'f_six', at: '一局救下很多人', n: '一局救下十个人', d: '一局里救下十个本来要出事的人', p: c => [saved(c).length, 10, '个人'], ok: (W, R, c) => saved(c).length > 9 },
    { id: 'every', at: '一局救下很多人', n: '意难平都救回来了', d: '天内理子、灰原雄、夏油杰、七海建人和五条悟，五个人都活到了最后', ok: (W, R, c, E) => out(W, E) && !['riko', 'haibara', 'geto', 'nanami', 'gojo'].some(k => W.dead[k]) && (!!c.st.rd || lifeOk(c, 'riko') && lifeOk(c, 'haibara') && lifeOk(c, 'nanami') && (lifeOk(c, 'geto') || lifeOk(c, 'getoD') || freeG(c)) && !seen(c, 'won_', ['x12', 'X1'])) },
  );

  put('beat',
    { id: 'o_spear', now: 1, n: '赶跑禅院甚尔', d: '2000年，打退还没有改姓伏黑的禅院甚尔', ok: won('yb3', 'yb8') },
    { id: 'twelve', now: 1, n: '打赢术师杀手', d: '2006年的星浆体事件里，打赢伏黑甚尔', ok: won('p3', 'p10', 'p12', 'p13', 'p14') },
    { id: 'veil', now: 1, n: '拦住里香', d: '乙骨忧太刚转学那年里香失控，你在五条悟赶回来以前拦住了她', ok: won('y3') },
    { id: 'pine', now: 1, n: '第六天魔王又来了', d: '在江户时代的安土城，或者2018年的本能寺，祓除第六天魔王', ok: or(done('nobu_castle.hold', 'nobu_hachi.hold'), won('mw1', 'mw2')) },
    { id: 'f_maho', n: '一个人调伏魔虚罗', d: '没有别人帮忙，打赢魔虚罗，把它收进了自己的影子', ok: done('一个人调伏了魔虚罗') },
    { id: 'frames', now: 1, n: '打下禅院直哉', d: '在死灭回游的樱岛结界里，打赢变成咒灵的禅院直哉', ok: won('c4') },
    { id: 'after', now: 1, n: '了结羂索', d: '新宿决战那天，羂索正被高羽史彦拉着演漫才，你从后台摸过去打赢了他', ok: won('x4') },
    { id: 'early', n: '羂索没等到新宿', d: '新宿决战还没有开始，羂索就已经死了', ok: (W, R) => W.ken === 'dead' && !R.past.some(k => /^xm_/.test(k) && k.endsWith('.dead')) },
    { id: 'megumi', now: 1, n: '打赢宿傩', d: '在新宿决战里亲手打赢两面宿傩', ok: sukAny },
    { id: 'f_solo', n: '替五条悟上场', d: '新宿决战里走在五条悟前面，一个人打赢全盛的宿傩', ok: done('代替五条悟战胜了全盛的两面宿傩') },
    { id: 'f_duo', n: '和五条悟一起打赢', d: '新宿决战里和五条悟两个打一个，打赢全盛的宿傩', ok: done('和五条悟联手打赢了全盛的两面宿傩') },
    { id: 'f_stab', n: '从背后捅宿傩一刀', d: '在宿傩身边等了两个月，新宿决战的最后从背后捅了他一刀', ok: done('在最后关头从背后捅了宿傩一刀') },
    { id: 'satoru', now: 1, n: '打赢五条悟', d: '新宿决战里抢在宿傩前面上场，打赢五条悟', ok: won('x12') },
    { id: 'throne', now: 1, n: '新的诅咒之王', d: '新宿决战里当着五条悟的面向宿傩挑战，把诅咒之王的位子抢了过来', ok: won('x13') },
    { id: 'light', now: 1, n: '东京决斗', d: '2086年的东京决斗，打赢达布拉、玛鲁和虎杖悠仁里的一个', ok: won('z1', 'z2', 'z7', 'z8') },
    { id: 'f_maru', n: '和玛鲁一起想办法', d: '2086年打赢玛鲁以后，陪他去给船上的五万人找能住的地方', ok: done('赢了玛鲁，又和他一起想办法') },
  );

  put('fight',
    { id: 'spark2', now: 1, n: '连着两次黑闪', d: '自己打的一场仗里打出两次黑闪', ok: (W, R, c) => (c.st.did?.spark || 0) > 1 },
    { id: 'den1', now: 1, n: '领域展开', d: '自己打的一场仗里展开过领域，最后打赢了', ok: did('den') },
    { id: 'clean', now: 1, n: '一滴血没掉', d: '自己打赢大事里的一场仗，从头到尾没有受过伤', ok: did('clean') },
    { id: 'last', now: 1, n: '丝血反杀', d: '自己打的一场仗，血掉到一成以下还是打赢了', ok: did('last') },
    { id: 'up2', now: 1, n: '越级打赢', d: '自己动手，打赢一个评级比你高出两档的对手', ok: did('up') },
    { id: 'alone', now: 1, n: '全队只剩你一个', d: '大事里的一场仗，两个以上的队友全都倒下以后，你一个人打赢了', ok: did('alone') },
    { id: 'rich', now: 1, n: '身上三件咒具', d: '身上同时带着三件咒具', p: c => [(c.gear || []).length, 3, '件'], ok: (W, R, c) => (W.gold || 0) > 14 || (c.gear || []).length > 2 },
    { id: 'lose5', n: '屡败屡战', d: '一局里打输过五场，还是活着走到了新宿决战以后', p: c => [c.st.loss, 5, '场'], ok: (W, R, c, E) => c.st.loss > 4 && out(W, E) },
    { id: 'fist0', n: '一架都没打', d: '从涩谷事变以前开局，一场仗都没有打过，活着走到了新宿决战以后', ok: (W, R, c, E) => !c.st.wins && !c.st.loss && from(c, 'bridge') && out(W, E) },
  );

  put('life',
    { id: 'office', n: '普通人活过新宿', d: '一直都是没有觉醒的普通人，活着走出了新宿决战', ok: (W, R, c, E) => W.side === 'folk' && out(W, E) },
    { id: 'wake', n: '普通人成了术师', d: '出身是普通人，在死灭回游里觉醒，成了术师', ok: (W, R, c) => human(c) && W.side === 'free' && W.cull === 'on' },
    { id: 'bun', n: '咒灵活过新宿', d: '你是一只咒灵，新宿决战打完以后还好好地活着', ok: (W, R, c, E) => W.side === 'curse' && out(W, E) },
    { id: 'wanted', n: '诅咒师活过新宿', d: '你是诅咒师，活着走出了新宿决战', ok: (W, R, c, E) => W.side === 'user' && out(W, E) },
    { id: 'door', now: 1, n: '总监部你说了算', d: '身份是咒术高层，在总监部亲手拍过一次板', ok: saw('i9', 'p4', 'y4', 'f4', 'v5') },
    { id: 'suguru', now: 1, n: '跟着夏油杰走', d: '2007年夏天没有拦夏油杰，跟着他一起离开了高专', ok: saw('g9') },
    { id: 'noise', n: '和天元同化', d: '你是星浆体，自己走进薨星宫，和天元融为一体', ok: (W, R, c, E) => E?.n === '天元' },
    { id: 'f_host', n: '你吞下了手指', d: '抢在虎杖悠仁前面吞下宿傩的手指，成了宿傩的容器', ok: done('代替虎杖悠仁成了宿傩的容器') },
    { id: 'tenant', now: 1, n: '抢回自己的身体', d: '宿傩在涩谷占了你的身体，你又把它抢了回来', ok: won('s14') },
    { id: 'o_skin', now: 1, n: '羂索抢不走你的身体', d: '2018年羂索上门来抢你的身体，被你赶了回去', ok: or(W => W.skin === 'back', kept('you_h')) },
    { id: 'drunk', now: 1, n: '漏瑚和真人喝大了', d: '羂索没有活到涩谷事变，漏瑚和真人喝大以后自己去找五条悟打架', ok: (W, R, c) => !!c.st.night?.drunk },
    { id: 'snack', now: 1, n: '一晚收下四只特级', d: '漏瑚和真人喝大的那一夜，用咒灵操术把四只特级咒灵全都收了', ok: done(DRUNK_ALL.got) },
    { id: 'sober', now: 1, n: '一个人打完四只特级', d: '漏瑚和真人喝大的那一夜，四只特级咒灵都是你一个人打倒的', ok: done(DRUNK_ALL.beat) },
    { id: 'taxi', now: 1, n: '把醉鬼全扛回家', d: '漏瑚和真人喝大的那一夜，你站在它们那一边，把四只特级咒灵全都扛走了', ok: done(DRUNK_ALL.home) },
    { id: 'four', now: 1, n: '四只特级都活着', d: '漏瑚、花御、陀艮和真人，四只都活着离开了涩谷', ok: all('jogo', 'hanami', 'dagon', 'mahito') },
    { id: 'f_mahito', n: '从羂索手里抢下真人', d: '涩谷那一夜真人快要被羂索收走，你把他抢了过来', ok: done('从羂索手里抢下了真人') },
    { id: 'f_reign', n: '宿傩活到了最后', d: '新宿决战里守在宿傩身前，他一直活到了最后', ok: done('让两面宿傩活到了最后') },
    { id: 'tale5', now: 1, n: '到处都是熟人', d: '一局里和二十个人有了交情', p: c => [pals(c), 20, '个人'], ok: (W, R, c) => pals(c) > 19 },
    { id: 'mess', n: '原作面目全非', d: '一局里的大事记写满了十五条', p: c => [notes(c), 15, '条'], ok: W => W.far > 14 },
    { id: 'look', n: '和原作一模一样', d: '从2006年或者更早开局，一个人都没有救下来，照着原作走到了新宿决战以后', ok: (W, R, c, E) => out(W, E) && (c.st.rd ? !W.far : !saved(c).length && from(c, 'plasma')) },
    { id: 'nobody', n: '查无此人', d: '从涩谷事变以前开局，大事记里一条都没有，活着走出了新宿决战', ok: (W, R, c, E) => W.fame < 1 && from(c, 'bridge') && out(W, E) },
    { id: 'dead1', n: '死过一次', d: '随便哪一局，死过一次就算', ok: (W, R, c, E) => !!E?.dead || (c.lives || 0) > 0 },
  );

  put('old',
    { id: 'o_naga', now: 1, n: '藤原房前病好了', d: '奈良时代闹天花那年，从疫鬼手里救下藤原房前', ok: kept('fusa') },
    { id: 'f_genin', n: '罗生门下的下人', d: '平安时代请罗生门下的那个下人吃了一碗热粥，他没有去做强盗', ok: done('没让罗生门下的下人做强盗') },
    { id: 'meal', now: 1, n: '宿傩的厨房', d: '平安时代投到宿傩门下，你切的肉端上了他的桌子', ok: saw('e11') },
    { id: 'o_hunt', now: 1, n: '平安时代打赢宿傩', d: '平安时代朝廷讨伐两面宿傩，你打赢了四条手臂的他', ok: or(done('he_hunt.win'), won('e9')) },
    { id: 'o_meal', now: 1, n: '接住宿傩一刀', d: '新尝祭上给宿傩敬酒，他当场动了手，你接住了那一刀', ok: won('e16') },
    { id: 'o_ship', now: 1, n: '森兰丸活了下来', d: '本能寺起火那一夜，把森兰丸拉出了火场', ok: kept('ranmaru') },
    { id: 'fifty', now: 1, n: '本能寺的第六天魔王', d: '本能寺起火那一夜，祓除刚出生的第六天魔王', ok: won('sk9') },
    { id: 'o_peace', now: 1, n: '两位家主都活着', d: '江户时代的御前比武，五条家和禅院家的家主都活了下来', ok: or(W => W.duel === 'peace', or(done('在御前比武里击败魔虚罗，两位家主都活了下来'), kept('heads'))) },
    { id: 'f_mine', n: '矿山底下的十一个人', d: '江户时代下到塌掉的矿山里，背出了十一个人', ok: done('从矿山底下背出了十一个人') },
    { id: 'o_held', now: 1, n: '打赢石流龙', d: '江户时代在仙台和石流龙打一场，把他的咒力炮迎面顶了回去', ok: or(done('ed_ryu.held'), won('d8')) },
    { id: 'o_rod', now: 1, n: '打赢鹿紫云一', d: '江户时代羂索把你推荐给鹿紫云一，你在雨里打赢了他', ok: or(done('ed_kashi.tear'), won('d14')) },
    { id: 'o_ken', now: 1, n: '打退加茂宪伦', d: '明治时代闯进寺院，打退了用着加茂宪伦身体的羂索', ok: or(W => !!W.oldken, won('i1')) },
    { id: 'o_nine', now: 1, n: '逃出寺院的母亲', d: '明治时代把九相图的母亲从加茂宪伦的寺院里救了出来', ok: or(done('me_door.out'), kept('mother')) },
    { id: 'o_jar', now: 1, n: '忌库里的一盏灯', d: '九相图被关进忌库那年，给九个孩子留了一盏灯', ok: kept('nine') },
    { id: 'o_heir', n: '羂索来签约', d: '从古代开局，活到羂索带着契约来找你那一年', ok: (W, R, c, E) => W.via === 'heir' && out(W, E) || !!W.old && went(c, 'pact') },
    { id: 'o_pact', n: '签了约，在2018年醒来', d: '在古代和羂索签下契约，2018年醒过来，活着走出了新宿决战', ok: (W, R, c, E) => W.via === 'pact' && out(W, E) },
    { id: 'o_live', n: '从古代活到现在', d: '没有和羂索签约，从古代一年一年活到了新宿决战以后', ok: (W, R, c, E) => W.via === 'live' && out(W, E) },
  );

  // 练到了哪一步。这几个换来的是开局的底子，写在 engine.js 的 PLUS_ONE 和 PLUS_ANY
  put('grow',
    ...[['g1', 13, '和五条悟一样强', '超特+1'], ['g3', 15, '比五条悟还强', '超特+3'], ['g5', 17, '比五条悟强出一大截', '超特+5'], ['g7', 19, '练到没有对手', '超特+7']].map(([id, k, n, t]) => ({ id, n, d: `活着打完一局，综合评定到了${t}`, ok: (W, R, c, E) => c.grade >= k && good(E) })),
    ...[['m_body', 'body', '最硬的身体', '体质'], ['m_fight', 'fight', '最快的拳脚', '体术'], ['m_out', 'out', '最重的一击', '咒强'], ['m_ctl', 'ctl', '最稳的手', '咒操'], ['m_cap', 'cap', '用不完的咒力', '咒总量'], ['m_eff', 'eff', '最省的咒力', '咒效']].map(([id, k, n, t]) => ({ id, n, d: `打完一局的时候，${t}练到了超特+5`, ok: (W, R, c, E) => !!E && c.stats[k] > 16 })),
  );

  put('lv',
    easy({ id: 'n_end', n: '正常通关', d: '活着走出新宿决战', ok: (W, R, c, E) => W.done && out(W, E) }),
    easy({ id: 'n_none', n: '一次都不倒回', d: '一次都没有倒回，也没有读过档，活着走出新宿决战', ok: (W, R, c, E) => W.done && !c.st.backs && out(W, E) }),
    easy({ id: 'n_back', now: 1, n: '倒回三次打赢', d: '一场仗把三次倒回全部用光，最后打赢了', ok: did('rew') }),
    hard({ id: 'h_any', n: '困难通关', d: '活着走出新宿决战', ok: (W, R, c, E) => out(W, E) }),
    hard({ id: 'h_lose', n: '输过三场也没死', d: '打输过三场，还是活着走出了新宿决战', p: c => [c.st.loss, 3, '场'], ok: (W, R, c, E) => c.st.loss > 2 && out(W, E) }),
    hard({ id: 'h_fist', n: '一架都没输', d: '打赢五架以上，一架都没有输过，活着走出了新宿决战', ok: (W, R, c, E) => !c.st.loss && c.st.wins > 4 && out(W, E) }),
    hard({ id: 'h_folk', n: '普通人闯困难', d: '出身是普通人，活着走出了新宿决战', ok: (W, R, c, E) => human(c) && out(W, E) }),
    hard({ id: 'h_old', n: '从古代走到新宿', d: '从古代开局，活着走出了新宿决战', ok: (W, R, c, E) => !!W.old && out(W, E) }),
    hard({ id: 'h_oku', n: '从三级练到特级', d: '刚开局的综合评定只有三级或者更低，活着打完的时候已经是特级', ok: (W, R, c, E) => c.firstGrade < 4 && c.grade > 8 && good(E) }),
    hard({ id: 'h_suk', n: '困难里打赢宿傩', d: '在新宿决战里亲手打赢两面宿傩', ok: sukAny }),
    hard({ id: 'h_gojo', now: 1, n: '两个最强都输给你', d: '新宿决战里，五条悟和宿傩接连输给了你', ok: won('X1', 'X2') }),
    hard({ id: 'h_king', now: 1, n: '咒灵里的王', d: '你是一只咒灵，在新宿决战里打赢了两面宿傩', ok: (W, R, c) => c.kind?.id === 'curse' && suk(c) }),
    hard({ id: 'h_hunt', now: 1, n: '宿傩输给你两次', d: '平安时代打赢宿傩一次，到了2018年的新宿又打赢他一次', ok: (W, R, c) => seen(c, 'won_', ['e9']) && suk(c) }),
    hard({ id: 'h_oken', n: '羂索输给你两次', d: '明治时代打退加茂宪伦，到了2018年又了结了羂索', ok: (W, R, c) => seen(c, 'won_', ['i1']) && W.ken === 'dead' }),
    hard({ id: 'h_ken', n: '羂索看走了眼', d: '羂索把你的名字记在名单上等着用，最后死的却是他', ok: W => !!W.ken_on && W.ken === 'dead' }),
    hard({ id: 'h_every', now: 1, n: '涩谷一夜救下三个人', d: '涩谷那一夜，一个晚上救下三个本来要出事的人', ok: (W, R, c) => nightOf(c) > 2 }),
    hard({ id: 'f_ten', n: '一局救下十五个人', d: '一局里救下十五个本来要出事的人', p: c => [saved(c).length, 15, '个人'], ok: (W, R, c) => saved(c).length > 14 }),
    hard({ id: 'h_eve', now: 1, n: '两场大祸都没发生', d: '百鬼夜行没有发生，死灭回游也没有发生', ok: (W, R, c) => went(c, 'eve17') && went(c, 'november') }),
  );

  // 藏着的。没拿到的时候只给一句提示，换来的是行李，写在 engine.js 的 BOONS 里带 bag 的那几样
  put('hid',
    hard({ id: 'x_blade', hid: '身上什么术式都没有的人，也打赢过宿傩', n: '没有术式也打赢宿傩', d: '出身是没有术式的普通人，打赢宿傩，活着走了出来', ok: (W, R, c, E) => human(c) && !c.art && sukAny(W, R, c) && good(E) }),
    hard({ id: 'x_photo', hid: '新宿决战打完以后，五条悟和夏油杰都还在高专', n: '两个最强都在', d: '夏油杰没有离开高专，他和五条悟都活到了新宿决战以后', ok: (W, R, c, E) => good(E) && (c.st.rd ? W.gojo === 'live' && W.geto === 'stay' : out(W, E) && TWO(c)) }),
    hard({ id: 'x_box', hid: '奈良的大佛还没有开眼，他就已经出生了，到新宿决战那天他还活着', n: '活了一千多年', d: '从奈良时代开局，没有和羂索签约，一年一年活到了新宿决战以后', ok: (W, R, c, E) => W.via === 'live' && W.old === 'nara' && out(W, E) }),
    hard({ id: 'x_coin', hid: '他一步棋都没有自己走过，全部交给了转盘', n: '全靠转盘', d: '打赢八架，每一架都交给转盘决定，活着走出了新宿决战', ok: (W, R, c, E) => !c.st.hands9 && c.st.wins > 7 && good(E) }),
    hard({ id: 'x_card', hid: '从五条悟还在念书的时候一直到最后，大事记里都没有他的名字', n: '路人甲', d: '从2006年或者更早开局，大事记里一条都没有，活着走出了新宿决战', ok: (W, R, c, E) => W.fame < 1 && from(c, 'plasma') && out(W, E) }),
  );
}
