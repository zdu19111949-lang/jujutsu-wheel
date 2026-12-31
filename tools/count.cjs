#!/usr/bin/env node
// 数一数新剧情到底有多少：几条线、几件大事、几种结果、几件小事、多少处从一条线拐进另一条线。node tools/count.cjs [list]
const L = require('./load.cjs'), g = L("const window=globalThis;" + ';({EV,PLOT,LNS,W0,WISH,RD_ANY,mindInit,rdRoot,COMING})'); g.mindInit();
const { EV, PLOT, W0, LNS } = g, src = v => typeof v === 'function' ? String(v) : '';
// 一件事的整棵树：写了哪些世界的事，看了哪些
function walk(n, x = { w: new Set, r: new Set, leaf: 0, pan: 0, cell: 0, pick: 0, fight: 0, zi: 0 }) {
  if (!n || typeof n !== 'object') return x; const zi = s => { x.zi += (String(s).match(/[\u4e00-\u9fff]/g) || []).length; };
  const read = s => { for (const m of s.matchAll(/\b[WV]\.([a-zA-Z_]\w*)/g)) x.r.add(m[1]); }, write = s => { for (const m of s.matchAll(/\bW\.([a-zA-Z_]\w*)\s*(?:=[^=]|\+\+|--|\+=|-=)/g)) x.w.add(m[1]); };
  for (const k of ['if', 'k', 'plus', 'd', 'open', 'w', 'near', 'fight', 'far', 'mod', 'go', 'n', 'say']) read(src(n[k])); for (const k of ['f']) { write(src(n[k])); read(src(n[k])); }
  for (const k of ['d', 'open', 'go', 'far', 'say', 'win', 'lose', 'n', 'q', 'h']) if (typeof n[k] === 'string') zi(n[k]); else if (typeof n[k] === 'function') zi(src(n[k])); else if (Array.isArray(n[k])) n[k].forEach(zi);
  if (n.set && typeof n.set === 'object') for (const k in n.set) x.w.add(k); else if (n.set) write(src(n.set).replace(/([{,]\s*)([a-z_]\w*):/g, '$1W.$2='));
  if (n.need && typeof n.need === 'object') for (const k in n.need) x.r.add(k); else read(src(n.need));
  if (n.fight) { x.fight++; walk(typeof n.fight === 'object' ? n.fight : {}, x); } let sub = 0;
  for (const o of n.pick || []) { x.pick++; sub++; walk(o, x); } const P = n.pan && typeof n.pan === 'object' ? n.pan : null; if (n.pan) x.pan++; for (const o of P?.L || []) { x.cell++; sub++; walk(o, x); } if (typeof n.pan === 'string') for (const k in n.on || {}) { x.cell++; sub++; walk(n.on[k], x); }
  for (const o of Array.isArray(n.out) ? n.out : []) { x.cell++; sub++; walk(o, x); if (o.end) { zi(src(o.end.d) || o.end.d); } } for (const k of ['won', 'lost', 'then', 'door', 'hit', 'miss']) if (n[k]) { sub++; walk(n[k], x); } if (!sub) x.leaf++; return x;
}
const ofP = p => p.of || g.WISH[p.by]?.of || 'day', own = Object.keys(W0), all = [...Object.values(PLOT).map(p => ({ id: '@' + p.id, of: ofP(p), p, x: walk(p) })), ...Object.values(EV).map(e => ({ id: e.id, of: e.of || 'day', e, x: walk(e) }))];
const big = Object.values(PLOT), fin = big.filter(p => p.last), sum = f => all.reduce((a, q) => a + f(q.x), 0);
// 交错：甲线的一件事写了一样东西，乙线的一件事照着它变
const edge = new Set, pair = new Set; for (const a of all) for (const b of all) if (a.of !== b.of) for (const k of a.x.w) if (b.x.r.has(k)) { edge.add(a.id + '>' + b.id); pair.add(a.of + '>' + b.of); }
const wake = Object.values(EV).filter(e => e.wake), wx = wake.filter(e => e.wake.split(' ').some(k => { const p = PLOT[k.split('.')[0]]; return p && ofP(p) !== (e.of || 'day'); }));
console.log(`线 ${new Set(all.map(q => q.of)).size} 条，大事 ${big.length} 件（玩家能在场的 ${big.filter(p => p.open).length}），大事的结果 ${big.reduce((a, p) => a + p.out.length, 0)} 种，决战 ${fin.length} 种，决战的结局 ${fin.reduce((a, p) => a + p.out.filter(o => o.end).length, 0)} 个，能半路撞进来的 ${fin.filter(p => p.hit).length} 种`);
console.log(`小事 ${Object.keys(EV).length} 件，其中余波 ${wake.length} 件（跨到别的线上 ${wx.length}），转盘 ${sum(x => x.pan)} 张，自己写的格子 ${sum(x => x.cell)} 格，选项 ${sum(x => x.pick)} 个，架 ${sum(x => x.fight)} 场，枝梢 ${sum(x => x.leaf)} 处`);
console.log(`世界记着 ${own.length} 样东西，正文约 ${Math.round(sum(x => x.zi) / 1000)} 千字`);
console.log(`甲事改了乙事：${edge.size} 对，线跟线之间 ${pair.size} 个方向；主场配撞进来的 ${fin.length * fin.filter(p => p.hit).length - fin.filter(p => p.hit).length} 种`);
if (process.argv[2]) { const by = {}; for (const q of all) (by[q.of] ||= [0, 0, 0]), q.p ? by[q.of][0]++ : by[q.of][1]++, by[q.of][2] += q.x.zi; console.log(Object.entries(by).map(([k, v]) => `${k}（${LNS[k]?.n || ''}） 大事${v[0]} 小事${v[1]} 字${v[2]}`).join('\n')); }
