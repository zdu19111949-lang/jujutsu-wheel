// 把 src/loom/*.txt 里好写的格式压成数字表：规则一块，每个节点的文字各一块。格式说明在 docs/loom.md
// 单独运行 node tools/loom.cjs 会检查一遍并报出规模，node tools/loom.cjs why 某件事 会列出它前后连着什么
const fs = require('node:fs'), path = require('node:path');
const DIR = path.join(__dirname, '..', 'src', 'loom');

function compile() {
  const W = { PL: [], P: [], G: [], IT: [], IN: [], Q: [], F: [], S: [], K: [], N: {}, FR: [], X: [], C: { shift: {}, gone: {}, in: {}, net: {}, ev: {}, life: {}, swap: [], say: {}, add: {}, fate: {}, label: {}, vary: {} } }, T = {}, err = [], late = [];
  // 现代那几十件大事的编号，推演里拿 @编号=ok 当条件
  const NETS = new Set([...fs.readFileSync(path.join(DIR, '..', 'web.js'), 'utf8').matchAll(/^\s*\{ id: '(\w+)', at: '/gm)].map(m => m[1])); let carry = false;
  const ix = { PL: {}, P: {}, G: {}, IT: {}, IN: {}, Q: {}, F: {}, K: {} }, setF = new Set(), askF = new Map();
  let at = ''; const bad = m => err.push(at + ' ' + m);
  const files = fs.readdirSync(DIR).filter(f => f.endsWith('.txt')).sort().map(f => [f, fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')]);
  // 换说法那一块要对得上原文，换出来的话里不能多出原文没有的人
  const JS = fs.readdirSync(path.join(DIR, '..')).filter(f => /\.js$/.test(f) && !/^(old|ln-|mind|road)/.test(f)).map(f => fs.readFileSync(path.join(DIR, '..', f), 'utf8')), SRC = JS.join('\n') + files.filter(([f]) => !/vary/.test(f)).map(([, L]) => L.join('\n')).join('\n');
  const NAMES = [...new Set(JS.flatMap(s => [...s.matchAll(/^\s+\w+: \{ n: '([\u4e00-\u9fff]{2,})'/gm)].map(m => m[1])))].filter(n => !['改造', '吸血', '钉子'].includes(n)), hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; }; let vkey = '';
  const add = (t, id, row) => { if (ix[t][id] !== undefined) bad('重名 ' + id); ix[t][id] = W[t].length; W[t].push(row); };
  const get = (t, id) => { if (ix[t][id] === undefined) { bad(`不认识 ${id}（${{ PL: '地方', P: '人', G: '数值', IT: '东西', IN: '情报', K: '事件', Q: '开局差别' }[t]}）`); return 0; } return ix[t][id]; };
  const flagOf = id => { if (ix.F[id] === undefined) { ix.F[id] = W.F.length; W.F.push(id); } return ix.F[id]; };

  // 第一遍：先把所有名字认下来
  add('P', 'me', ['me', '你', 0, 0, 9999]);
  for (const [f, L] of files) {
    let sec = '', node = '', K = null;
    L.forEach((l, i) => {
      at = f + ':' + (i + 1); if (!l.trim() || l[0] === ';') return;
      if (l[0] === '%') { sec = l.slice(1).trim(); return; }
      if (sec === 'places') { const [id, n, r] = l.split(/\s+/); return add('PL', id, [id, n, +r]); }
      if (sec === 'people') { const [id, n, home, yr, ...mk] = l.split(/\s+/), [a, b] = (yr || '0-9999').split('-'), v = mk.reduce((x, m) => x | ({ 嘴紧: 1, 不跑腿: 2 }[m] || bad('没有这个记号 ' + m) || 0), 0); return add('P', id, [id, n, home, +a, +(b || 9999), ...(v ? [v] : [])]); }
      if (sec === 'gauges') { const [id, n, v, z] = l.split(/\s+/); return add('G', id, z ? [id, n, +v, 1] : [id, n, +v]); }
      if (sec === 'items') { const [id, n] = l.split(/\s+/); return add('IT', id, [id, n]); }
      if (sec === 'intel') { const m = l.match(/^(\w+)\s+for:(\S*)\s+([^|]+?)\s*\|\s*(.+)$/); if (!m) return bad('情报写法不对'); return add('IN', m[1], [m[1], m[3], m[4], m[2]]); }
      if (/^@\+?\w+(\s|$)/.test(l)) { sec = ''; const more = l.match(/^@\+(\w+)/); if (more) { node = more[1]; if (!W.N[node]) bad('没有这个节点 ' + node); return; } const [, id, y, bg, nm] = l.match(/^@(\w+)\s+(\d+)\s*(\*?)\s*(.*)$/); node = id; W.N[id] = { a: W.S.length, b: 0, y: +y, g: [], ...(bg ? { bg: 1 } : {}), ...(nm ? { nm } : {}) }; T[id] = { q: [], in: [], s: {}, x: {} }; return; }
      if (!node) return;
      if (l[0] === '/') { const [s, q] = l.slice(1).split('|'), a = W.S.length; for (const x of s.trim().split(/\s+/)) { const [n, y] = x.split(':'); if (y) W.N[node].y = +y; W.S.push([n, node, W.N[node].y]); } W.N[node].g.push([a, W.S.length - 1]); W.N[node].b = W.S.length - 1; T[node].q.push((q || '').trim()); return; }
      if (l[0] === '?') { const m = l.match(/^\?(\+?)\s*(\w+)\s+([\d.]+)\s+(.+)$/); if (!m) return bad('开局差别写法不对'); if (m[1]) late.push([m[2], +m[3], node]); else add('Q', m[2], [m[2], +m[3], node]); T[node].x[m[2]] = m[4]; return; }
      if (l[0] === '#') { const m = l.match(/^#\s*(\w+)\s+(\S+)\s+(\w+)\s+(\S+)(.*)$/); if (!m) return bad('事件头写法不对'); K = { id: m[1], n: node, sl: m[2], pl: m[3], t: m[4], o: m[5].trim(), w: [], a: [] }; add('K', m[1], K); return; }
      if (l[0] === '=' && K) { const m = l.match(/^=\s*(\w)\s+(-?[\d.]+)\s+(\S+)(.*)$/); if (!m) return bad('走法写法不对'); if (K.w.some(x => x.k === m[1])) bad('走法重名 ' + m[1]); K.w.push({ k: m[1], v: +m[2], nm: m[3], o: m[4].trim(), f, i }); }
    });
  }
  // 后来补的差别排在最后，旧存档里那一串 0 和 1 才对得上
  for (const q of late) add('Q', q[0], q);
  for (const p of W.P) p[2] = p[0] === 'me' ? 0 : get('PL', p[2]);
  for (const p of W.IN) p[3] = p[3] ? p[3].split(',').map(x => get('P', x)) : [];

  // 条件和后果
  const one = s => {
    let n = 0, m; if (carry && (m = s.match(/^@(\w+)(?:=(\w+))?$/))) { if (m[2] && !['side', 'till'].includes(m[1]) && !NETS.has(m[1])) bad('没有这件大事 ' + m[1]); return ['@', m[1], m[2] || '']; } if (s[0] === '!') { n = 32; s = s.slice(1); }
    if ((m = s.match(/^@(\w+)=(ok|no)$/))) { if (!NETS.has(m[1])) bad('没有这件大事 ' + m[1]); let i = W.X.indexOf(m[1]); if (i < 0) i = W.X.push(m[1]) - 1; return [14 + n, i, m[2] === 'ok' ? 1 : 2]; }
    if ((m = s.match(/^(\w+)=(\w+)$/))) { const k = get('K', m[1]); let b = 0; for (const ch of m[2]) { const i = W.K[k].w.findIndex(x => x.k === ch); if (i < 0) bad(`${m[1]} 没有走法 ${ch}`); b |= 1 << i; } return [1 + n, k, b]; }
    if ((m = s.match(/^(\w+)~(\w+)$/))) return [6 + n, get('P', m[1]), get('IN', m[2])];
    if ((m = s.match(/^(\w+)@(\w+)$/))) return [5 + n, get('P', m[1]), get('PL', m[2])];
    if ((m = s.match(/^(\w+):(\w+)$/))) return [9 + n, get('IT', m[1]), get('P', m[2]) + 1];
    if ((m = s.match(/^(\w+)([&^])(\w+)$/))) return [(m[2] === '&' ? 10 : 11) + n, get('P', m[1]), get('P', m[3])];
    if ((m = s.match(/^(\w+)([<>])(-?\d+)$/))) return [(m[2] === '>' ? 7 : 8) + n, get('G', m[1]), +m[3]];
    if ((m = s.match(/^(\w+)\.(d|h|s)$/))) return [{ d: 3, h: 4, s: 13 }[m[2]] + n, get('P', m[1])];
    if (!/^\w+$/.test(s)) { bad('看不懂的条件 ' + s); return [12, 0]; }
    if (ix.Q[s] !== undefined) return [n, ix.Q[s]]; if (ix.P[s] !== undefined) return [2 + n, ix.P[s]]; if (ix.K[s] !== undefined) return [1 + n, ix.K[s], 65535];
    if (!askF.has(s)) askF.set(s, at); return [12 + n, flagOf(s)];
  };
  const all = s => s.split(',').map(one);
  const eff = s => {
    const cut = s.indexOf('?'); if (cut > 0) { const e = eff(s.slice(0, cut)); while (e.length < 4) e.push(0); e.push(all(s.slice(cut + 1))); return e; }
    let m; if (s[0] === '!') return [0, flagOf(s.slice(1)), 0];
    if ((m = s.match(/^(\w+)\.(d|h|hh|s|ok)$/))) return [1, get('P', m[1]), { d: 4, h: 9, hh: 2, s: 5, ok: 0 }[m[2]]];
    if ((m = s.match(/^(\w+)@(\w+)$/))) return [2, get('P', m[1]), get('PL', m[2])];
    if ((m = s.match(/^(\w+)~(\w+)$/))) return [3, get('P', m[1]), get('IN', m[2])];
    if ((m = s.match(/^(\w+)([+-]\d+)$/))) return [4, get('G', m[1]), +m[2]];
    if ((m = s.match(/^(\w+):(\w+)$/))) return [5, get('IT', m[1]), m[2] === 'none' ? 0 : get('P', m[2]) + 1];
    if ((m = s.match(/^(\w+)([&^])(\w+)$/))) return [6, get('P', m[1]), get('P', m[3]), m[2] === '&' ? 1 : -1];
    if (!/^\w+$/.test(s)) { bad('看不懂的后果 ' + s); return [0, 0, 1]; } if (ix.P[s] !== undefined || ix.G[s] !== undefined) bad('后果写漏了什么 ' + s); setF.add(s); return [0, flagOf(s), 1];
  };
  // 现代事件的字段：数字、名单、交情各有各的写法
  const val = (k, v) => k === 'say' && v.includes(' // ') ? v.split(' // ') : k === 'rel' ? (v ? ties(v) : null) : ['ally', 'foe', 'tag', 'no', 'gang'].includes(k) ? (v ? v.split(',') : null) : k === 'up' || k === 'winup' ? (v ? ups(v) : null) : k === 'lv' ? v.split('-').map((x, i) => +(x || [0, 99][i])) : ['w', 't', 'kill', 'big', 'own', 'hid', 'cut', 'full', 'line'].includes(k) ? +v : v;
  const put = (F, o) => { const add = !!o; o ||= {}; for (const x of F) { const q = x.match(/^\s*(\w+):\s*(.*?)\s*$/); if (!q) { bad('改写法不对 ' + x); continue; } o[q[1]] = q[1] === 'no' && !add ? q[2] : val(q[1], q[2]); } return o; };
  const ups = s => Object.fromEntries(s.split(',').map(x => { const m = x.match(/^(body|out|ctl|cap|eff|fight|gift)(-?\d+)$/); if (!m) bad('属性写法不对 ' + x); return m ? [m[1], +m[2]] : ['ctl', 0]; }));
  const ties = s => Object.fromEntries(s.split(',').map(x => { const [id, k] = x.split('='); return [id, k || 1]; }));

  // 第二遍：逐条压
  for (const [f, L] of files) {
    let sec = '', node = '', K = null, Q = null, on = '';
    L.forEach((l, i) => {
      at = f + ':' + (i + 1); if (!l.trim() || l[0] === ';') return;
      if (l[0] === '%') { sec = l.slice(1).trim(); carry = true; return; } if (/^@\+?\w+(\s|$)/.test(l)) carry = false;
      if (sec === 'vary') { const m = l.match(/^([#=])\s+(.+?)\s*$/); if (!m) return bad('换说法写法不对'); if (m[1] === '#') { vkey = m[2]; if (!SRC.includes(vkey)) bad('没有这句话 ' + vkey.slice(0, 24)); W.C.vary[hash(vkey).toString(36)] = []; return; } for (const n of NAMES) if (m[2].includes(n) && !vkey.includes(n)) bad('多出来一个人 ' + n + ' ' + m[2].slice(0, 20)); W.C.vary[hash(vkey).toString(36)].push(m[2]); return; }
      if (sec === 'friends') { for (const x of l.trim().split(/\s+/)) { const m = x.match(/^(\w+)([&^])(\w+)$/); if (!m) { bad('交情写法不对 ' + x); continue; } W.FR.push([get('P', m[1]), get('P', m[3]), m[2] === '&' ? 1 : -1]); } return; }
      if (sec === 'shift') { const m = l.match(/^(\w+)\s+([+-][\d.]+)\s+(\S+)$/); if (!m) return bad('推动写法不对'); (W.C.shift[m[1]] ||= []).push([+m[2], all(m[3])]); return; }
      if (sec === 'gone') { const [id, c] = l.trim().split(/\s+/); (W.C.gone[id] ||= []).push([all(c)]); return; }
      if (sec === 'swap') { const [c, a, b] = l.trim().split(/\s+/); if (!b) return bad('换名字写法不对'); W.C.swap.push([all(c), a, b]); return; }
      if (sec === 'in' || sec === 'say') { const m = l.match(/^([\w:]+?)(?:\/(\w+))?\s+(\S+)\s+(.+)$/); if (!m) return bad('现代旁白写法不对'); (W.C[sec][m[1]] ||= []).push([all(m[3]), m[4], ...(m[2] ? [m[2]] : [])]); return; }
      if (sec === 'net') { const m = l.match(/^(\w+)\s+(\S+)\s+(ok|no|skip)\s*(.*)$/); if (!m || !NETS.has(m[1])) return bad('定下来的事写法不对'); (W.C.net[m[1]] ||= []).push([all(m[2]), m[3], m[4]]); return; }
      if (sec === 'ev' || sec === 'life') { const [h, ...F] = l.split(' | '), m = h.trim().match(/^(\w+)\s+(\S+)(\s+drop)?$/); if (!m || !m[3] && !F.length) return bad('改写法不对'); (W.C[sec][m[1]] ||= []).push([all(m[2]), m[3] ? 0 : put(F)]); return; }
      if (sec === 'add') { const [h, ...F] = l.split(' | '), m = h.trim().match(/^(\w+)\s+(\w+)\s+(\S+)$/); if (!m || !F.length) return bad('新事件写法不对'); const o = put(F, { id: m[2] }); for (const k of ['n', 's', 'w', 't', 'd']) if (o[k] === undefined) bad('新事件少了 ' + k); (W.C.add[m[1]] ||= []).push([all(m[3]), o]); return; }
      if (sec === 'label') { const m = l.match(/^(\w+)\s+(\S+)\s+(.+?) \/\/ (.+)$/); if (!m || !NETS.has(m[1])) return bad('换叫法写法不对'); (W.C.label[m[1]] ||= []).push([all(m[2]), m[3], m[4]]); return; }
      if (sec === 'fate') { const m = l.match(/^(\w+)\s+(\S+)\s+(.+)$/); if (!m) return bad('后来的话写法不对'); (W.C.fate[m[1]] ||= []).push([all(m[2]), m[3]]); return; }
      if (/^@\+?\w+(\s|$)/.test(l)) { sec = ''; node = l.match(/^@\+?(\w+)/)[1]; K = null; return; }
      if (!node || l[0] === '/' || l[0] === '?') return;
      if (l[0] === '~') { const m = l.match(/^~\s*(?:if:(\S+)\s+)?(.+)$/); if (!m) return bad('开头的话写法不对'); T[node].in.push([m[1] ? all(m[1]) : [], m[2]]); return; }
      if (l[0] === '#') {
        K = W.K[ix.K[l.match(/^#\s*(\w+)/)[1]]]; const N = W.N[node], sl = n => { const k = W.S.findIndex((s, q) => q >= N.a && q <= N.b && s[0] === n); if (k < 0) bad('没有这个时段 ' + n); return k; };
        K.s = sl(K.sl); K.e = K.s; K.p = get('PL', K.pl); for (const x of K.o.split(/\s+/).filter(Boolean)) { if (x === 'hush') K.h = 1; else if (x === 'side') K.z = 1; else if (x.startsWith('until:')) K.e = sl(x.slice(6)); else if (x.startsWith('tell:')) K.r = x.slice(5); else if (x.startsWith('w:')) K.i = +x.slice(2); else bad('事件头多了 ' + x); }
        T[node].s[K.id] = [K.t, {}, []]; on = ''; return;
      }
      if (l[0] === '=') {
        const w = K.w.find(x => x.i === i && x.f === f); if (!w) return; Q = w; on = 'w'; w.m = []; w.n = []; w.b = []; w.e = [];
        for (const x of w.o.split(/\s+/).filter(Boolean)) { let m; if ((m = x.match(/^([+-][\d.]+):(\S+)$/))) w.m.push([+m[1], all(m[2])]); else if (x.startsWith('if:')) w.n.push(...all(x.slice(3))); else if (x.startsWith('by:')) for (const p of x.slice(3).split(',')) w.b.push(p.split('|').map(q => get('P', q))); else if (x[0] === '>') w.e.push(eff(x.slice(1))); else if (x === 'hush') w.h = 1; else if (x === 'hold') w.z = 1; else bad('走法多了 ' + x); }
        T[node].s[K.id][1][w.k] = [w.nm, '']; return;
      }
      if (l[0] === '>') {
        const m = l.match(/^>\s*(\S+)(.*)$/), a = { e: [], x: [], c: [], m: [] }; Q = a; on = 'a'; K.a.push(a); T[node].s[K.id][2].push([m[1], '', '', '']);
        for (const x of m[2].split(/\s+/).filter(Boolean)) {
          let q; if (x === 'big') a.big = 1; else if (x === 'sure') a.sure = 1; else if (x === 'send') a.j = 1; else if (x.startsWith('send:!')) a.j = x.slice(6).split(','); else if (x[0] === '=') a.g = x.slice(1).split('/').map(k => { const n = K.w.findIndex(y => y.k === k); if (n < 0) bad('没有走法 ' + k); return n; });
          else if (x[0] === '>') a.e.push(eff(x.slice(1))); else if (x[0] === '<') a.x.push(eff(x.slice(1)));
          else if ((q = x.match(/^([+-][\d.]+):(\S+)$/))) a.m.push([+q[1], all(q[2])]);
          else if ((q = x.match(/^(\w+):(.+)$/))) { const [, k, v] = q;
            if (k === 's') a.s = v; else if (k === 'k') { if (v[0] === '!') a.no = v.slice(1).split(','); else a.tag = v.split(','); } else if (k === 'lv') { const [lo, hi] = v.split('-'); a.lv = [+(lo || 0), +(hi || 99)]; }
            else if (k === 'f') { const [ids, kill] = v.split('/'); a.f = ids.split(','); a.kill = +(kill || 1); } else if (k === 'gang') a.gang = v.split(','); else if (k === 'with') { a.w = v.split(','); a.w.forEach(p => get('P', p)); }
            else if (k === 't') { const z = v.match(/^([a-z]+)([+-]?[\d.]+)?(?::(\w+))?$/); a.t = [z[1], +(z[2] || 0), z[3] || '']; } else if (k === 'if') a.c.push(...all(v));
            else if (k === 'up') a.up = ups(v); else if (k === 'rel') a.rel = ties(v); else if (k === 'give' || k === 'life' || k === 'flag' || k === 'turn') a[k] = v; else if (k === 'in') a.in = v.split(',').map(p => get('IN', p)); else if (k === 'li') a.li = v.split(',').map(p => get('IN', p)); else if (k === 'it') a.it = get('IT', v) + 1;
            else if (k === 'w') a.r = +v; else if (k === 'cut') { const [n, c] = v.split('@'); (a.u ||= []).push([+n, all(c)]); } else bad('行动多了 ' + x); }
          else bad('行动多了 ' + x);
        }
        return;
      }
      const X = T[node].s[K?.id]; if (!X) return bad('多出来的一行');
      if (on === 'w') { X[1][Q.k][1] += l.trim(); return; }
      const A = X[2][X[2].length - 1]; if (l[0] === '+') A[2] += l.slice(1).trim(); else if (l[0] === '-') A[3] += l.slice(1).trim(); else A[1] += l.trim();
    });
  }

  // 该有的有没有
  for (const K of W.K) {
    at = K.id; const X = T[K.n].s[K.id]; if (!K.w.length) { bad('一种走法都没有'); continue; }
    if (!K.w.some(w => !w.n?.length && !w.b?.length && !w.z)) bad('没有兜底的走法');
    for (const w of K.w) if (!w.z && !X[1][w.k][1]) bad('走法没有写字 ' + w.k);
    K.a.forEach((a, i) => { const t = X[2][i]; if (!a.g && !a.sure && !a.f && !a.t) bad('行动没有写成了算哪种 ' + t[0]); if (!t[1]) bad('行动没有写场面 ' + t[0]); if ((a.f || a.t) && (!t[2] || !t[3])) bad('行动没有写成败 ' + t[0]); if (a.sure && !t[2]) t[2] = ''; });
  }
  for (const k of setF) for (const t of ['P', 'G', 'Q', 'K', 'IT', 'IN', 'PL']) if (ix[t][k] !== undefined && t !== 'PL' && t !== 'IN' && t !== 'IT') err.push(`标记 ${k} 和别的东西重名`);
  for (const [k, w] of askF) if (!setF.has(k)) err.push(`${w} 没有任何事会留下 ${k}`);
  // 去掉只给人看的字段，把零散的空字段省掉
  const K = W.K.map(k => ({ id: k.id, s: k.s, e: k.e, p: k.p, ...(k.h ? { h: 1 } : {}), ...(k.z ? { z: 1 } : {}), ...(k.r ? { r: k.r } : {}), ...(k.i !== undefined ? { i: k.i } : {}), w: k.w.map(w => ({ k: w.k, v: w.v, ...(w.m?.length ? { m: w.m } : {}), ...(w.n?.length ? { n: w.n } : {}), ...(w.b?.length ? { b: w.b } : {}), ...(w.e?.length ? { e: w.e } : {}), ...(w.h ? { h: 1 } : {}), ...(w.z ? { z: 1 } : {}), ...(w.v <= 0 && !w.m?.length && !w.n?.length && !w.b?.length && !w.e?.length ? { x: 1 } : {}) })), a: k.a.map(a => Object.fromEntries(Object.entries(a).filter(([, v]) => !(Array.isArray(v) && !v.length)))) }));
  const rules = { v: 1, P: W.P, PL: W.PL, G: W.G, IT: W.IT, IN: W.IN.map(x => [x[0], x[1], x[2], x[3]]), Q: W.Q, F: W.F, S: W.S, N: W.N, FR: W.FR, X: W.X, C: W.C, K };
  return { rules, text: T, err };
}
// 放进网页的那几块。浏览器不会执行它们，读到哪个年代才解开哪一块
function blocks() {
  const r = compile(); if (r.err.length) throw Error('推演文本有错\n' + r.err.slice(0, 12).join('\n'));
  const one = (id, o) => { const s = JSON.stringify(o); if (/<\/script|<!--/i.test(s)) throw Error('推演文本里有不能进网页的写法'); return `<script type="text/plain" id="loom-${id}">${s}</script>`; };
  return [one('rules', r.rules), ...Object.entries(r.text).map(([id, t]) => one(id, t))].join('\n');
}
module.exports = { compile, blocks };
if (require.main === module) {
  const { rules: R, text: T, err } = compile(), han = o => (JSON.stringify(o).match(/[\u4e00-\u9fff]/g) || []).length;
  if (err.length) { console.log(err.slice(0, 40).join('\n') + (err.length > 40 ? `\n还有 ${err.length - 40} 处` : '')); process.exitCode = 1; }
  // 展示字体要收的字：事件名、走法名、行动名、时段名、人名
  if (process.argv[2] === 'glyphs') {
    const g = new Set(); for (const n in T) for (const id in T[n].s) { const X = T[n].s[id]; for (const s of [X[0], ...Object.values(X[1]).map(w => w[0]), ...X[2].map(x => x[0])]) for (const ch of s) g.add(ch); }
    for (const s of [...R.S.map(x => x[0]), ...R.P.map(x => x[1]), ...Object.values(R.N).map(x => x.nm || ''), ...Object.values(R.C.add).flat().map(x => x[1].n), ...Object.values(R.C.ev).flat().map(x => x[1]?.n || '')]) for (const ch of s) g.add(ch); process.stdout.write([...g].join(''));
  } else if (process.argv[2] === 'why') {
    const id = process.argv[3], k = R.K.findIndex(x => x.id === id), hit = L => L?.some(c => (c[0] & 31) === 1 && c[1] === k), F = new Set(R.K[k].w.flatMap(w => (w.e || []).filter(e => !e[0]).map(e => e[1])));
    console.log('会影响到：', R.K.filter(x => x.w.some(w => w.m?.some(m => hit(m[1]) || m[1].some(c => (c[0] & 31) === 12 && F.has(c[1]))) || hit(w.n) || w.n?.some(c => (c[0] & 31) === 12 && F.has(c[1])))).map(x => x.id).join(' '));
  } else {
    const links = R.K.reduce((s, k) => s + k.w.reduce((q, w) => q + (w.m || []).reduce((z, m) => z + m[1].length, 0) + (w.n || []).length + (w.b || []).length, 0) + k.a.reduce((q, a) => q + (a.c || []).length, 0), 0);
    console.log(`事件 ${R.K.length}，走法 ${R.K.reduce((s, k) => s + k.w.length, 0)}，玩家能做的 ${R.K.reduce((s, k) => s + k.a.length, 0)}，条件 ${links}，开局差别 ${R.Q.length}，人 ${R.P.length - 1}，情报 ${R.IN.length}，时段 ${R.S.length}，字数 ${han(T) + han(R)}`);
    for (const id in T) console.log(' ', id, Object.keys(T[id].s).length, '件', han(T[id]), '字');
  }
}
