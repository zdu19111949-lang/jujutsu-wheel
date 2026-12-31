// 原作的根。没有人动过的时候，这些人从 2006 年 6 月自己跑到 2018 年 12 月 24 日，跑出来就是原作（node tools/canon.cjs 对答案）
// 这里只有谁要什么、每件事靠什么条件、结果改什么世界。字写在各条线的 WORDS 里
Object.assign(WISH, {
  toji: { n: '伏黑甚尔', of: 'geto', live: V => V.toji === 'live', want: [{ n: '三千万', ok: V => V.riko === 'dead' }] },
  geto: { n: '夏油杰', of: 'geto', live: V => V.geto !== 'dead', want: V => V.geto === 'out' ? [{ n: '只剩术师的世界，先要里香', ok: v => v.rika === 'geto' }] : [] },
  gojo: { n: '五条悟', of: 'geto', live: V => V.gojo === 'live', want: V => [{ n: '领乙骨进高专', ok: v => v.yuta !== 'home' }, { n: '保下虎杖', ok: v => v.yuji !== 'vessel' }, ...(V.megumi === 'sukuna' ? [{ n: '跟宿傩打一场', ok: v => v.date24 === 1 }] : []), ...(V.yaga === 'dead' ? [{ n: '把上头那些老头杀干净', ok: v => v.gov === 'gone' }] : [])] },
  ken: { n: '羂索', of: 'ken', want: [{ n: '一亿人跟天元合到一起', ok: V => V.merge === 1 }] },
  jogo: { n: '漏瑚', of: 'volcano', live: V => V.jogo === 'live', want: [{ n: '试试五条悟有多厉害', ok: V => V.tested === 1 }] },
  mahito: { n: '真人', of: 'volcano', live: V => V.mahito === 'live', want: [{ n: '弄明白人的魂', ok: V => V.junpei === 'dead' }] },
  sukuna: { n: '宿傩', of: 'sukuna', live: V => V.inside > 0 && V.yuji !== 'dead', want: [{ n: '一副合心意的身子', ok: V => V.megumi === 'sukuna' }] },
  uraume: { n: '里梅', of: 'sukuna', want: V => V.megumi === 'sukuna' ? [{ n: '把宿傩养回全盛', ok: v => v.inside >= 19 }] : [] },
  gov: { n: '总监部', of: 'gov', live: V => V.gov === 'whole', want: V => V.gojo === 'sealed' ? [{ n: '除掉夜蛾', ok: v => v.yaga === 'dead' }, { n: '杀了虎杖', ok: v => v.yuji === 'dead' }] : [] },
  ogi: { n: '禅院扇', of: 'zenin', live: V => V.ogi === 'live' && V.zenin === 'whole', want: V => V.naobito === 'dead' ? [{ n: '拿两个女儿换自己的位子', ok: v => v.mai === 'dead' }] : [] },
  tengen: { n: '天元', of: 'tengen', live: V => V.tengen === 'odd', want: V => V.cull === 'on' ? [{ n: '找人守着自己', ok: v => v.told === 1 }] : [] },
  side: { n: '高专剩下的人', of: 'rika', want: V => V.gojo === 'sealed' ? [{ n: '把五条悟放出来', ok: v => v.gojo !== 'sealed' }] : [] },
});
const book = (set, k = 8) => [{ id: 'book', k, set }];
Object.assign(PLOT, {
  // 2006 年
  star: { by: 'toji', book: 1, n: '三千万', on: '2006-06-16', need: { riko: 'live', toji: 'live', spear: 'toji', tengen: 'due' }, out: book({ riko: 'dead', toji: 'dead', spear: 'gone', tengen: 'odd', load: '+3' }) },
  clap: { by: 'sky', of: 'geto', book: 1, n: '一百个鼓掌的人', on: '2006-06-16', need: { riko: 'dead', geto: 'school', gojo: 'live' }, out: book({ load: '+1' }) },
  // 2007 年
  yuki07: { quiet: 1, by: 'sky', of: 'geto', book: 1, n: '九十九由基来串门', on: '2007-08-05', need: { geto: 'school', yuki: 'live', riko: 'dead' }, out: book({ load: '+1' }) },
  haibara: { by: 'sky', of: 'geto', book: 1, n: '灰原雄没有回来', on: '2007-08-12', need: { haibara: 'live' }, out: book({ haibara: 'dead', load: '+2' }) },
  village: { by: 'sky', of: 'geto', book: 1, n: '村子', on: '2007-09-10', need: { geto: 'school', twins: 'cage' }, out: [{ id: 'book', k: W => W.load >= GETO_SNAP ? 9 : 2, set: { geto: 'out', twins: 'geto' } }, { id: 'hold', n: '他忍住了', k: W => W.load >= GETO_SNAP ? 1 : 8, set: { twins: 'safe', load: '+1' } }] },
  street: { by: 'sky', of: 'geto', book: 1, n: '新宿街头', on: '2007-09-20', need: { geto: 'out', gojo: 'live' }, out: book({}) },
  // 2016 到 2017 年
  rikad: { quiet: 1, by: 'sky', of: 'rika', book: 1, n: '柜子里的四个人', on: '2016-11-20', need: { yuta: 'home', rika: 'yuta' }, out: book({ rikad: 1 }) },
  yuta_in: { by: 'gojo', of: 'rika', book: 1, n: '转学生', on: '2017-04-03', need: { gojo: 'live', yuta: 'home', rikad: 1 }, out: book({ yuta: 'school' }) },
  declare: { by: 'geto', book: 1, n: '他回来宣战', on: '2017-12-08', need: { geto: 'out', yuta: 'school', rika: 'yuta' }, out: book({ war: 1 }) },
  parade: { by: 'geto', book: 1, n: '百鬼夜行', on: '2017-12-24', need: { geto: 'out', war: 1, rika: 'yuta', yuta: 'school' }, aim: { rika: 'geto' }, out: book({ geto: 'dead', body_geto: 'left', rika: 'gone', yuta: 'abroad' }) },
  body: { quiet: 1, by: 'ken', book: 1, n: '有人来收尸', win: ['2017-12-24', '2018-09-01'], lead: 0, need: { body_geto: 'left' }, out: book({ body_geto: 'ken', body_ken: 'geto' }) },
  // 2018 年
  born: { quiet: 1, by: 'sky', of: 'volcano', book: 1, n: '真人生出来了', on: '2018-03-25', need: { mahito: 'none' }, out: [{ id: 'book', k: 8, set: { mahito: 'live' }, know: { ken: ['mahito'] } }] },
  gang: { quiet: 1, by: 'ken', book: 1, n: '搭伙', win: ['2018-04-01', '2018-09-10'], need: { body_ken: 'geto', jogo: 'live', gang: '' }, out: book({ gang: 'ken' }) },
  finger: { by: 'sky', of: 'sukuna', book: 1, n: '他把手指吞了', on: '2018-06-05', need: { yuji: 'plain', megumi: 'live', loose: { min: 1 } }, out: book({ yuji: 'vessel', inside: 2, loose: '-1' }) },
  sentence: { by: 'gojo', of: 'gov', book: 1, n: '死刑，缓着', on: '2018-06-07', need: { gojo: 'live', yuji: 'vessel' }, out: book({ yuji: 'student' }) },
  detention: { by: 'sky', of: 'sukuna', book: 1, n: '少年院', on: '2018-07-14', need: { yuji: 'student', inside: { min: 1 } }, out: book({ pact: 1, inside: '+1' }) },
  jogo_test: { by: 'jogo', book: 1, n: '漏瑚去试五条悟', on: '2018-07-28', need: { jogo: 'live', gojo: 'live' }, out: book({ tested: 1 }) },
  kawasaki: { by: 'mahito', book: 1, n: '电影院里的三个人', on: '2018-09-05', need: { mahito: 'live', junpei: 'live' }, out: book({ junpei: 'dead' }) },
  exchange: { by: 'ken', of: 'volcano', book: 1, n: '交流会', on: '2018-09-14', need: { gang: 'ken', hanami: 'live', womb: 'school' }, out: book({ womb: 'ken', loose: '+6' }) },
  bridge: { by: 'sky', of: 'sukuna', book: 1, n: '八十八桥', on: '2018-09-30', need: { yuji: 'student', womb: 'ken' }, out: book({ inside: '+1', choso: 'live' }) },
  mecha: { by: 'sky', of: 'ken', book: 1, n: '机械丸的十七年', on: '2018-10-19', need: { mecha: 'live', gang: 'ken', mahito: 'live' }, out: book({ mecha: 'dead' }) },
  shibuya: { by: 'ken', book: 1, n: '涩谷', on: '2018-10-31', need: { gang: 'ken', body_ken: ['geto', 'riko'], seal: 'ken', gojo: 'live', womb: 'ken', mahito: 'live' }, out: book({ shibuya: 'done', gojo: 'sealed', mahito: 'ken', jogo: 'dead', hanami: 'dead', dagon: 'dead', nanami: 'dead', nobara: 'down', toge: 'hurt', naobito: 'dead', inside: '+11', known: 2 }) },
  cull: { by: 'ken', book: 1, n: '死灭回游', on: '2018-11-01', need: { gojo: ['sealed', 'gone', 'dead'], mahito: 'ken' }, out: book({ cull: 'on', kashimo: 'live', tsumiki: 'awake' }) },
  yaga: { by: 'gov', book: 1, n: '夜蛾正道的死刑', on: '2018-11-04', need: { gojo: 'sealed', yaga: 'live' }, out: book({ yaga: 'dead' }) },
  hunt_yuji: { by: 'gov', of: 'rika', book: 1, n: '乙骨忧太来杀虎杖', on: '2018-11-07', need: { gojo: 'sealed', yuji: 'student' }, aim: { yuji: 'dead' }, out: [{ id: 'book', k: 8, set: { yuta: 'school' }, lie: { gov: { yuji: 'dead' } } }] },
  talk: { quiet: 1, by: 'tengen', book: 1, n: '天元讲的话', on: '2018-11-09', need: { tengen: 'odd', cull: 'on' }, out: book({ told: 1 }) },
  zenin: { by: 'ogi', book: 1, n: '禅院家的一夜', on: '2018-11-10', need: { naobito: 'dead', gojo: 'sealed', maki: 'live', mai: 'live' }, out: book({ mai: 'dead', ogi: 'dead', zenin: 'gone', naoya: 'curse' }) },
  megumi: { by: 'sukuna', book: 1, n: '他换了一副身子', on: '2018-11-16', need: { yuji: 'student', pact: 1, megumi: 'live', inside: { min: 15 } }, out: book({ megumi: 'sukuna' }) },
  take_ten: { by: 'ken', of: 'tengen', book: 1, n: '薨星宫的门开了', on: '2018-11-16', need: { cull: 'on', body_ken: 'geto', tengen: 'odd' }, out: book({ tengen: 'ken', yuki: 'dead' }) },
  bath: { quiet: 1, by: 'uraume', book: 1, n: '里梅烧的那一池水', on: '2018-11-17', need: { megumi: 'sukuna' }, out: book({ inside: 19, tsumiki: 'dead' }) },
  unseal: { by: 'side', of: 'geto', book: 1, n: '他回来了', on: '2018-11-19', need: { gojo: 'sealed', cull: 'on', kurusu: 'live' }, out: book({ gojo: 'live' }) },
  date24: { quiet: 1, by: 'gojo', of: 'sukuna', book: 1, n: '约在 12 月 24 日', on: '2018-11-20', need: { gojo: 'live', megumi: 'sukuna' }, out: book({ date24: 1 }) },
  clean: { by: 'gojo', of: 'gov', book: 1, n: '纸门后头没有人了', win: ['2018-11-22', '2018-12-15'], need: { gojo: 'live', yaga: 'dead' }, out: book({ gov: 'gone' }) },
  // 新宿决战
  xm_sukuna: { by: 'sukuna', book: 1, last: 1, n: '宿傩', on: '2018-12-24', need: V => V.megumi === 'sukuna' || V.date24 === 1, w: () => 12, out: book({}) },
  xm_ken: { by: 'ken', book: 1, last: 1, n: '羂索', on: '2018-12-24', need: { tengen: 'ken' }, w: () => 8, out: book({ merge: 1 }) },
});
