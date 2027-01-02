// 成就那张单子：编号不能少、不能重，名字不重样，天赋页上写的怎么拿要跟成就页是同一句话
const assert = require('assert'), g = require('../tools/load.cjs')('({FEATS,BOONS,PLUS_ONE,PLUS_ANY,LEVELS})'), by = new Map(g.FEATS.map(f => [f.id, f]));
assert.equal(by.size, g.FEATS.length, '成就编号重了'); assert.equal(new Set(g.FEATS.map(f => f.n)).size, g.FEATS.length, '成就名字重了');
// 玩家的浏览器里记的是编号，这些已经发出去了，名字和条件可以改，编号不能撤
const OUT = 'bells drunk snack sober taxi eve megumi meal tenant after morning veil noise twelve half light fifty throne suguru satoru door four frames turtle rice cage stitch knock2 river worst box triple hammer button sisters four2 row7 early keys tale5 red pole pine spark2 clean last den1 up2 dead1 office wake bun wanted look mess fist0 lose5 nobody rich every alone o_ken o_pact o_live o_heir o_skin o_spear o_naga o_ship o_hunt o_meal o_peace o_held o_rod o_jar o_nine g1 g3 g5 g7 m_body m_out m_ctl m_cap m_eff m_fight n_end n_none n_back h_old h_hunt h_oken h_any h_lose h_king h_suk h_ken h_oku h_gojo h_every h_folk h_eve h_fist x_card x_blade x_photo x_box x_coin f_toji f_girls f_hakari f_maho f_host f_mahito f_tsumiki f_choso f_gojo f_solo f_duo f_stab f_reign f_genin f_mine f_maru f_yuka f_hot f_six f_ten'.split(' ');
for (const id of OUT) assert(by.has(id), '成就少了 ' + id);
for (const f of g.FEATS) { assert(f.g && f.n && f.d && typeof f.ok === 'function', f.id + ' 没写全'); assert(f.n.length < 14 && f.d.length < 44, f.id + ' 太长，手机上摆不下'); assert(!/[。！？]$/.test(f.d), f.id + ' 末尾不用句号'); assert(!f.hid || f.lv === 1, f.id + ' 藏着的都在困难里'); }
for (const b of g.BOONS) if (b.f) { const f = by.get(b.f); assert(f, b.n + ' 对不上成就'); if (!b.bag) assert.equal(b.how, (f.lv === undefined ? '' : g.LEVELS[f.lv].n + '难度，') + f.d, b.n + ' 写的怎么拿跟成就页不一样'); }
for (const id of [...Object.keys(g.PLUS_ONE), ...g.PLUS_ANY]) assert(by.has(id), '底子对不上成就 ' + id);
console.log('成就：' + g.FEATS.length + '个，编号、名字、怎么拿都对得上');
// 成就里写的每一场仗、每一件事、每一个人、每一笔大事记，剧情里都要真的有，不然谁也拿不到
const fs = require('fs'), src = fs.readdirSync('src').filter(f => /\.js$/.test(f) && !/^old\d?\.js$|^(ln-)?feats\.js$/.test(f)).map(f => fs.readFileSync('src/' + f, 'utf8')).join('\n'), own = fs.readFileSync('src/ln-feats.js', 'utf8');
const args = name => [...own.matchAll(new RegExp('\\b' + name + "\\(((?:'[^']*'(?:, )?)+)\\)", 'g'))].flatMap(m => m[1].match(/'[^']*'/g).map(s => s.slice(1, -1))), { LIFE } = require('../tools/load.cjs')('({LIFE})'), miss = [];
for (const id of [...args('won'), ...args('saw'), ...own.match(/SUK = \[([^\]]*)\]/)[1].match(/\w+/g)]) if (!src.includes(`id: '${id}'`) && !src.includes(`{ id: "${id}"`)) miss.push('没有这件事 ' + id);
for (const id of [...args('kept'), ...args('all')]) if (!LIFE[id]) miss.push('没有这个人 ' + id);
for (const t of args('done')) if (/[\u4e00-\u9fff]/.test(t) && !src.includes(`'${t}'`)) miss.push('大事记里没有这一笔 ' + t);
assert.deepEqual(miss, []); console.log('成就里写的事都真的有');
