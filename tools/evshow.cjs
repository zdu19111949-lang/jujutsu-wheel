#!/usr/bin/env node
// 把一件事单独拎出来走：node tools/evshow.cjs 事件名 '{"世界":"值"}' [出身] [走几回]。出身：sorcerer human curse。打印每条走法看到的字
const fs = require('fs'), path = require('path'), L = require('./load.cjs'), S = require('./simhero.cjs');
const g = L("const window=globalThis;" + ';({EV,PLOT,mindInit,revive,snap,startStory,storyNext,finish,seek,hash,rdOf,wOf,rdBegin,rdRoot,rdStep,rdPage,RD_ANY})');
const [id, w = '{}', kind = 'sorcerer', N = 8] = process.argv.slice(2), set = JSON.parse(w), seen = new Set();
for (let i = 1; i <= +N; i++) {
  const c = g.revive(JSON.parse(JSON.stringify(S.hero(i * 17, 'plasma', kind)))); c.road = 1; delete c.web; g.startStory(c); let s = g.storyNext(c), n = 0; while (s && s.title !== '选难度' && n++ < 9) { s.put(s.list[0]); s = g.storyNext(c); } s.put(s.list[0]); g.finish(c); g.storyNext(c);
  const R = g.rdOf(c), W = g.wOf(c); Object.assign(W, set); if (set.day) R.day = set.day; c.st.say = []; c.st.ph = 'road'; R.q = [];
  if (id[0] === '~') { R.at = [id]; R.big = ''; g.rdPage(c, id); g.rdStep(c, g.rdRoot(c, id)); } else g.rdBegin(c, g.EV[id]);
  const out = [], at0 = c.st.path.length; let r = i * 7919; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; s = g.storyNext(c); n = 0;
  while (s && n++ < 200 && s.key !== 'hold' && c.st.path.length === at0) { if (s.key !== 'act') out.push(...c.st.say.map(x => x.t)); c.st.say = []; const P = s.pick?.length ? s.pick.filter(x => !x.off) : s.list; if (s.key !== 'act') out.push((s.pick ? '〔选〕' + (s.askPick || '') + P.map(o => o.go || o.n).join(' ｜ ') : '〔盘〕' + s.title + '：' + s.list.map(o => o.n + (o.k || '')).join(' '))); const q = s.key === 'act' ? g.seek(s, '!' + s.best()) : P[Math.floor(rnd() * P.length)]; if (s.key !== 'act') out.push('  → ' + (q.go || q.n)); c.st.seed = (c.st.seed * 31 + g.hash(String(q.id))) >>> 0; s.put(q); g.finish(c); s = g.storyNext(c); }
  out.push(...c.st.say.map(x => x.t)); const t = out.join('\n'); if (!seen.has(t)) { seen.add(t); console.log('== ' + i + '\n' + t + '\n咒具 ' + (c.gear || []).map(x => x.n).join('、') + '｜招 ' + c.skills.map(x => x.n).join('、') + '｜钱 ' + (W.gold || 0)); }
}
