// 推演：世界从 737 年开始自己往前走。每个人记着自己在哪、伤得多重、知道什么；每件事写好要谁到场、缺什么办不成、办成以后留下什么
// 好写的原文在 src/loom/*.txt，tools/loom.cjs 压成数字表放进网页。规则开局就读，文字走到哪个年代读哪一块。格式见 docs/loom.md
// 随机只有两处：开局给每个人掷一点小差别，和你自己动手时的转盘。其余全靠推，所以哪里跟原来不一样都查得到头
let LM = null; const LMT = {};
const lmBlock = id => { const e = typeof document === 'object' && document.getElementById ? document.getElementById('loom-' + id) : null; return e?.textContent ? JSON.parse(e.textContent) : globalThis.LOOM_DATA?.[id] || null; };
function lmLoad() {
  if (LM !== null) return LM; LM = lmBlock('rules') || 0; if (!LM) return 0;
  LM.ki = Object.fromEntries(LM.K.map((k, i) => [k.id, i])); LM.pi = Object.fromEntries(LM.P.map((p, i) => [p[0], i])); LM.fi = Object.fromEntries(LM.F.map((f, i) => [f, i]));
  // 从 1989 年起是现代。mod 是现代的头一格，X 是推演里会看的那几件现代大事
  LM.mod = LM.N.birth ? LM.N.birth.a : LM.S.length; LM.X ||= []; LM.xi = Object.fromEntries(LM.X.map((x, i) => [x, i])); LM.seq = Object.keys(LM.N).sort((a, b) => LM.N[a].a - LM.N[b].a);
  for (const L of Object.values(LM.C.add || {})) for (const [, e] of L) if (e.go && typeof GO === 'object') GO[e.id] ||= e.go;
  LM.live = LM.S.map(([, , y]) => LM.P.map((p, i) => i).filter(i => i && LM.P[i][3] <= y && y <= LM.P[i][4]));
  // 每件事会看到哪几条开局差别
  LM.fs = LM.F.map(() => []); LM.gs = LM.IT.map(() => []); LM.K.forEach((K, k) => { for (const w of K.w) for (const e of w.e || []) if (!e[0] && e[2] && !LM.fs[e[1]].includes(k)) LM.fs[e[1]].push(k); else if (e[0] === 5 && !LM.gs[e[1]].includes(k)) LM.gs[e[1]].push(k); });
  LM.qk = LM.K.map(K => [...new Set(K.w.flatMap(w => [...(w.m || []).flatMap(m => m[1]), ...(w.n || [])]).filter(C => !(C[0] & 31)).map(C => C[1]))]);
  // 谁知道哪件事，会让后面哪几件事变样
  LM.uk = {}; LM.K.forEach((K, k) => { const see = C => { if ((C[0] & 31) === 6 && C[1]) (LM.uk[C[1] + '.' + C[2]] ||= new Set()).add(k); }; for (const w of K.w) { for (const m of w.m || []) m[1].forEach(see); (w.n || []).forEach(see); } for (const A of K.a || []) { (A.c || []).forEach(see); for (const m of A.m || []) m[1].forEach(see); } });
  return LM;
}
// 这句话告诉他还有没有用：他自己用得上，或者他有个朋友用得上
const lmUse = (s, p, j) => [...(LM.uk[p + '.' + j] || [])].some(k => s.kn[k] < 0 && LM.K[k].e >= s.t && lmYear(LM.K[k].s) - lmYear(s.t) < 30);
const lmText = id => LMT[id] ||= lmBlock(id) || { q: [], in: [], s: {}, x: {} };
const lmOn = c => !!c?.st?.w && !!lmLoad(), lmNode = c => { const N = lmOn(c) ? LM.N[c.st.path[c.st.i]] : undefined; return N && !N.bg ? N : undefined; };
const lmRng = q => { q = (q >>> 0) % 2147483646 + 1; const f = () => (q = q * 48271 % 2147483647) / 2147483647; f(); f(); return f; };

/* ---------- 世界此刻的样子 ---------- */
// hp：0 好好的，1 带伤，2 重伤起不来，4 死了，5 封起来了。后缀 b 的几样记着是哪件事弄成这样的
function lmBlank() {
  const n = LM.P.length, I = LM.IN.length, s = { t: 0, kn: new Int8Array(LM.K.length).fill(-1), by: new Uint8Array(LM.K.length), q: new Uint8Array(LM.Q.length), fx: new Uint8Array(LM.Q.length),
    pl: Uint8Array.from(LM.P, p => p[2]), hm: Uint8Array.from(LM.P, p => p[2]), hp: new Uint8Array(n), pb: new Int16Array(n).fill(-1), at: new Int16Array(n).fill(-9), ab: new Int16Array(n).fill(-1),
    kw: new Uint8Array(n * I), kb: new Int16Array(n * I).fill(-1), g: Int8Array.from(LM.G, g => g[2]), gu: new Int16Array(LM.G.length).fill(-1), gd: new Int16Array(LM.G.length).fill(-1),
    f: new Uint8Array(LM.F.length), fb: new Int16Array(LM.F.length).fill(-1), it: new Uint8Array(LM.IT.length), ib: new Int16Array(LM.IT.length).fill(-1), fr: new Int8Array(n * n), nt: new Uint8Array(LM.X.length), nm: new Uint8Array(LM.X.length), rn: [] };
  for (const [a, b, v] of LM.FR) s.fr[a * n + b] = s.fr[b * n + a] = v; return s;
}
const lmCopy = s => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, typeof v === 'number' ? v : v.slice()]));
const lmYear = t => LM.S[Math.min(t, LM.S.length - 1)][2], lmThere = (p, t) => !p || LM.P[p][3] <= lmYear(t) && lmYear(t) <= LM.P[p][4];
const lmAble = (s, p) => s.hp[p] < 2 && lmThere(p, s.t), lmNear = (s, p) => lmAble(s, p) && LM.PL[s.pl[p]][2] < 9;
function lmIs(s, [o, a, b]) {
  let v; switch (o & 31) {
    case 0: v = s.q[a]; break; case 1: v = s.kn[a] >= 0 && b >> s.kn[a] & 1; break; case 2: v = lmAble(s, a); break; case 3: v = s.hp[a] === 4; break; case 4: v = s.hp[a] > 0 && s.hp[a] < 3; break;
    case 5: v = s.pl[a] === b && s.hp[a] < 4 && lmThere(a, s.t); break; case 6: v = s.kw[a * LM.IN.length + b]; break; case 7: v = s.g[a] > b; break; case 8: v = s.g[a] < b; break; case 9: v = s.it[a] === b; break;
    case 10: v = s.fr[a * LM.P.length + b] > 0; break; case 11: v = s.fr[a * LM.P.length + b] < 0; break; case 12: v = s.f[a]; break; case 13: v = s.hp[a] === 5; break; case 14: v = (s.nt[a] === 1) === (b === 1); break;
  }
  return o > 31 ? !v : !!v;
}
const lmAll = (s, L) => L.every(C => lmIs(s, C));
// 这个条件是哪件事造成的。k 是事件自己的结果，a 是你在那件事里做的，r 是有人跑去传话，q 是开局差别
const lmTag = x => x >= 2000 ? 'a' + (x - 2000) : x >= 1000 ? 'r' + (x - 1000) : x >= 0 ? 'k' + x : x === -2 ? 'me' : '', lmHer = (M, x) => x === 'me' || x[0] === 'a' || M.has(x);
function lmRef(s, [o, a, b]) {
  const k = o & 31, K = lmTag, last = L => { const x = L.filter(i => s.kn[i] >= 0).pop(); return x === undefined ? '' : 'k' + x; };
  if (k === 0) return s.q[a] ? 'q' + a : ''; if (k === 1) return s.kn[a] >= 0 ? 'k' + a : ''; if (k === 2 || k === 3 || k === 4 || k === 13) return K(s.pb[a]); if (k === 5) return K(s.ab[a]); if (k === 6) return K(s.kb[a * LM.IN.length + b]);
  if (k === 7) return K(s.gu[a]); if (k === 8) return K(s.gd[a]); if (k === 9) return K(s.ib[a]) || (o > 31 ? last(LM.gs[a]) : ''); if (k === 12) return s.f[a] ? K(s.fb[a]) : o > 31 ? last(LM.fs[a]) : ''; if (k === 14) return s.nt[a] ? 'n' + a : ''; return '';
}
// 赶不赶得到：同一个时段只能在一个地方，远的地方路上还要耗掉时段
const lmFar = (a, b) => { if (a === b) return 0; const r = Math.max(LM.PL[a][2], LM.PL[b][2]); return r < 2 ? 0 : r - 1; };
const lmFree = (s, p, pl) => lmAble(s, p) && s.at[p] !== s.t && (s.at[p] < 0 || s.t - s.at[p] > lmFar(s.pl[p], pl));
function lmWho(s, w, pl) { const out = []; for (const L of w.b || []) { const p = L.find(p => !out.includes(p) && lmFree(s, p, pl)); if (p === undefined) return null; out.push(p); } return out; }
// 一件事眼下会怎么走：条件齐的几种里挑分最高的。push 是你往哪一种上使劲、使了多少
function lmPick(s, k, push, ban = -1) {
  const K = LM.K[k]; let r = null;
  K.w.forEach((w, i) => {
    if (i === ban || w.z && s.t >= K.e || w.n && !lmAll(s, w.n)) return; const mine = push && push[0] === i, who = lmWho(s, w, K.p) || (mine ? [] : null); if (!who) return;
    let v = w.v + (mine ? push[1] : 0); for (const [n, L] of w.m || []) if (lmAll(s, L)) v += n; if (!r || v > r.v) r = { i, who, v };
  });
  return r;
}
// 是哪几件事推着它走到这一步的，照原来走的就少说几句
function lmWhy(s, k, i, by) {
  if (by === 1) return ['me']; const K = LM.K[k], w = K.w[i], R = new Set(by === 2 ? ['try'] : []), take = C => { const x = lmRef(s, C); if (x && x !== 'k' + k && x !== 'a' + k) R.add(x); };
  for (const [n, L] of w.m || []) if (n > 0 && lmAll(s, L)) L.forEach(take); (w.n || []).forEach(take);
  if (i) {
    const o = K.w[0]; for (const [n, L] of o.m || []) if (n < 0 && lmAll(s, L)) L.forEach(take); for (const C of o.n || []) if (!lmIs(s, C)) take(C);
    for (const L of o.b || []) if (!L.some(p => lmFree(s, p, K.p))) for (const p of L) { const x = s.hp[p] > 1 ? s.pb[p] : s.ab[p]; if (x >= 0 && x !== k && x !== k + 2000) R.add(lmTag(x)); }
  }
  return [...R].slice(0, 6);
}
function lmEff(s, [o, a, b, v, C], k) {
  if (C && !lmAll(s, C)) return; const n = LM.P.length, I = LM.IN.length;
  if (o === 0) { s.f[a] = b; s.fb[a] = k; } else if (o === 1) { if (s.hp[a] !== 4) { s.hp[a] = b === 9 ? Math.min(2, s.hp[a] + 1) : b; s.pb[a] = k; } }
  else if (o === 2) { s.pl[a] = s.hm[a] = b; s.ab[a] = k; } else if (o === 3) { if (!s.kw[a * I + b]) { s.kw[a * I + b] = 1; s.kb[a * I + b] = k; } }
  else if (o === 4) { s.g[a] = clamp(s.g[a] + b, 0, 20); (b > 0 ? s.gu : s.gd)[a] = k; } else if (o === 5) { s.it[a] = b; s.ib[a] = k; } else if (o === 6) s.fr[a * n + b] = s.fr[b * n + a] = v;
}
// by：0 世界自己办的，1 你办成的，2 你去了没办成，3 你在场，事情照它自己的走
function lmDo(s, k, i, by, ap, who, hist, sub) {
  const K = LM.K[k], w = K.w[i], A = ap >= 0 ? K.a[ap] : null; if (hist) hist.push({ id: 'k' + k, k, i, by, ap, t: s.t, who, why: lmWhy(s, k, i, by), sub });
  s.kn[k] = i; s.by[k] = by; for (const q of LM.qk[k]) s.fx[q] = 1; const go = [...who, ...(A ? [sub, ...(A.w || []), ...Object.keys(A.rel || {}), A.t?.[2]] : []).map(p => LM.pi[p]).filter(p => p && lmFree(s, p, K.p) && !who.includes(p))]; if (A && !sub) { s.pl[0] = K.p; s.at[0] = s.t; }
  for (const p of go) { s.at[p] = s.t; s.ab[p] = k; s.pl[p] = K.p; } for (const e of w.e || []) lmEff(s, e, k); if (!A) return;
  const ok = by === 1 || by === 3;
  // 陪着你的人这个时段就去不了别处；被你打倒的人，这一阵子也起不来
  if (ok && A.f && A.kill) for (const f of A.f) { const p = LM.pi[FOE[f]?.who]; if (p && s.hp[p] < 2) { s.hp[p] = Math.min(2, s.hp[p] + (A.kill > 1 ? 2 : 1)); s.pb[p] = k + 2000; } }
  for (const e of (ok ? A.e : A.x) || []) lmEff(s, e, k + 2000); for (const x of (ok ? A.in : A.li) || []) lmEff(s, [3, 0, x], k + 2000); if (ok && A.it) lmEff(s, [5, A.it - 1, 1], k + 2000);
}
// 一个时段过完：待在一处又处得来的人互相通气。隔了年头，伤也养好了，人也各回各家
// 手上没有事的人，会自己跑去找用得着那句话的朋友。同一时段赶不到的就等下一个时段
function lmRuns(s, hist) {
  const n = LM.P.length, I = LM.IN.length;
  for (const p of LM.live[s.t] || []) {
    if (s.at[p] === s.t || s.hp[p] > 1 || LM.P[p][5] & 1) continue; let to = 0, j = 0;
    for (; j < I && !to; j++) if (s.kw[p * I + j]) to = LM.IN[j][3].find(q => q && q !== p && !s.kw[q * I + j] && s.fr[p * n + q] > 0 && s.pl[p] !== s.pl[q] && s.hp[q] < 4 && lmThere(q, s.t) && lmFree(s, p, s.pl[q])) || 0;
    if (!to) continue; j--; const r = 1000 + s.rn.length, x = s.kb[p * I + j], why = [lmTag(x)].filter(Boolean);
    s.rn.push([s.t, p, to, j]); s.pl[p] = s.pl[to]; s.at[p] = s.t; s.ab[p] = r; s.kw[to * I + j] = 1; s.kb[to * I + j] = r; if (hist) hist.push({ id: 'r' + (r - 1000), run: 1, p, to, j, t: s.t, who: [p, to], why, by: 0, i: 0 });
  }
}
function lmEnd(s, hist) {
  lmRuns(s, hist); const n = LM.P.length, I = LM.IN.length, L = LM.live[s.t] || [], y = lmYear(s.t);
  for (let x = 0; x < L.length; x++) for (let z = x + 1; z < L.length; z++) { const a = L[x], b = L[z]; if (s.fr[a * n + b] <= 0 || s.pl[a] !== s.pl[b] || s.hp[a] > 3 || s.hp[b] > 3) continue; for (let j = 0; j < I; j++) if (s.kw[a * I + j] !== s.kw[b * I + j]) { const [f, g] = s.kw[a * I + j] ? [a, b] : [b, a]; if (LM.P[f][5] & 1) continue; s.kw[g * I + j] = 1; s.kb[g * I + j] = s.kb[f * I + j]; } }
  s.t++; if (s.t < LM.S.length && lmYear(s.t) !== y) { for (let p = 1; p < n; p++) { if (s.hp[p] < 3) s.hp[p] = 0; s.pl[p] = s.hm[p]; s.at[p] = -9; } const gap = lmYear(s.t) - y; if (gap > 4) LM.G.forEach((G, i) => { if (G[3]) s.g[i] = Math.round(s.g[i] + (G[2] - s.g[i]) * (gap > 29 ? .5 : .2)); }); }
}

/* ---------- 往前推，和存下来的样子 ---------- */
// 存档里只记开局差别和每件事走了哪一种，别的都能照着重新推出来
function lmNew(seed) { if (!lmLoad()) return undefined; const R = lmRng(hash('开天' + seed)); return { q: LM.Q.map(x => R() < x[1] ? 1 : 0).join(''), r: [], t: '', v: 1 }; }
// v 是接到 2018 年以后的新局。旧局的推演停在 1988 年，走到那里就算推完
const lmTo = (t, w) => { if (!t) return 0; if (t === '.') return w && !w.v ? LM.mod : LM.S.length; const [n, d] = t.split(':'); return LM.N[n] ? LM.N[n].a + +d : 0; }, lmMark = t => t >= LM.S.length ? '.' : LM.S[t][1] + ':' + (t - LM.N[LM.S[t][1]].a);
const lmRec = (s, k, i, by, ap, sub) => { const K = LM.K[k], d = s.t - K.s; return K.id + '.' + K.w[i].k + (by ? '+-*'[by - 1] + ap + (sub ? '!' + sub : '') : '') + (d ? '^' + d : ''); };
function lmReplay(w, hist) {
  const s = lmBlank(); for (let i = 0; i < s.q.length; i++) s.q[i] = +w.q[i] || 0;
  for (const x of w.r) {
    let m = x.match(/^~(\w+)\.(\w+)@(.+)$/); if (m) { const p = LM.pi[m[1]], j = LM.IN.findIndex(z => z[0] === m[2]), t = lmTo(m[3], w); while (s.t < t) lmEnd(s, hist); if (p !== undefined && j >= 0) lmEff(s, [3, p, j], -2); continue; }
    if ((m = x.match(/^=(\w+)\.(ok|no)(\+)?$/))) { const i = LM.xi[m[1]]; if (i !== undefined) { s.nt[i] = m[2] === 'ok' ? 1 : 2; s.nm[i] = m[3] ? 1 : 0; } continue; } if ((m = x.match(/^#(\w+)$/))) { const p = LM.pi[m[1]]; if (p !== undefined) lmEff(s, [1, p, 4], -2); continue; }
    m = x.match(/^(\w+)\.(\w)(?:([+*-])(\d+)(?:!(\w+))?)?(?:\^(\d+))?$/); const k = m ? LM.ki[m[1]] : undefined; if (k === undefined) continue; const K = LM.K[k], i = K.w.findIndex(z => z.k === m[2]); if (i < 0) continue;
    while (s.t < K.s + +(m[6] || 0)) lmEnd(s, hist); const by = m[3] ? '+-*'.indexOf(m[3]) + 1 : 0; lmDo(s, k, i, by, m[4] ? +m[4] : -1, by === 1 ? [] : lmWho(s, K.w[i], K.p) || [], hist, m[5]);
  }
  { const t = lmTo(w.t, w); while (s.t < t) lmEnd(s, hist); } if (hist) hist.nm = s.nm; return s;
}
let lmKept = null; const lmKey = w => w.q + w.t + '|' + w.r.join();
// 同一份记录没有添过新东西就直接用上回的，省得每问一句都从头推
function lmOpen(c) { const w = c.st.w, K = lmKept; if (K && K.w === w && K.n === w.r.length && K.t === w.t && K.q === w.q) return K.s; const key = lmKey(w); return (lmKept = { w, n: w.r.length, t: w.t, q: w.q, key, s: K?.key === key ? K.s : lmReplay(w) }).s; }
const lmHold = (w, s) => { lmKept = { w, n: w.r.length, t: w.t, q: w.q, key: lmKey(w), s }; };
const lmPast = c => { const H = []; lmReplay(c.st.w, H); return H; };
// 把眼下这个时段里没人管的事都办了。w 不给就只是试推，不记
function lmSlice(w, s) { for (let k = 0; k < LM.K.length; k++) { const K = LM.K[k]; if (K.s > s.t || K.e < s.t || s.kn[k] >= 0) continue; const r = lmPick(s, k); if (!r || K.w[r.i].z) continue; w?.r.push(lmRec(s, k, r.i, 0, -1)); lmDo(s, k, r.i, 0, -1, r.who); } }
function lmRun(c, to) { const w = c.st.w, s = lmOpen(c), P = c.st.sent; to = Math.min(to, LM.S.length); while (s.t < to) { if (P && P.t === s.t && s.kn[P.k] < 0) lmEndUp(w, s, P.k, P.i, P.ok, P.who); lmSlice(w, s); lmEnd(s); } if (P && P.t < s.t) c.st.sent = { at: P.at }; w.t = lmMark(s.t); lmHold(w, s); return s; }
// 你或者你托的人办完了一件事，记下来。没办成就照剩下的几种里最说得通的走
function lmEndUp(w, s, k, i0, ok, sub) {
  const K = LM.K[k], A = K.a[i0]; let i, by; if (ok && A.g) { i = A.g[0]; by = 1; } else { by = ok ? 3 : 2; const r = !ok && A.g?.length > 1 ? null : lmPick(s, k, null, !ok && A.g && A.t ? A.g[0] : -1) || lmPick(s, k); i = r ? r.i : A.g?.[1] ?? 0; if (K.w[i].z) i = K.w.findIndex(x => !x.z); }
  w.r.push(lmRec(s, k, i, by, i0, sub)); lmDo(s, k, i, by, i0, by === 1 ? [] : lmWho(s, K.w[i], K.p) || [], null, sub); lmHold(w, s);
}
// 从你这里牵出去的那些事
function lmMine(H) { const M = new Set(); H.nm?.forEach((v, i) => { if (v) M.add('n' + i); }); for (const h of H) if (h.by === 1 || h.why.some(x => lmHer(M, x))) M.add(h.id); return M; }
const LM_RUN = ['{a}连夜赶去找{b}，把{x}从头到尾说了一遍。', '{a}放下手里的活去见{b}，进门头一句说的就是{x}。', '{a}走到{b}那里，把旁人都支开，才说起{x}。'];
const lmFill = (h, t) => t.replace(/\{(\d)\}/g, (_, i) => LM.P[h.who[i]]?.[1] || '有人').replace(/\{t\}/g, () => LM.S[h.t][0]);
const lmNodeOf = k => LM.S[LM.K[k].s][1], lmSay = h => h.run ? LM_RUN[hash([h.p, h.to, h.j].join()) % LM_RUN.length].replace('{a}', LM.P[h.p][1]).replace('{b}', LM.P[h.to][1]).replace('{x}', LM.IN[h.j][1]) : lmFill(h, lmText(lmNodeOf(h.k)).s[LM.K[h.k].id][1][LM.K[h.k].w[h.i].k][1]), lmNm = h => h.run ? `${LM.P[h.p][1]}去找了${LM.P[h.to][1]}` : lmFill(h, lmText(lmNodeOf(h.k)).s[LM.K[h.k].id][1][LM.K[h.k].w[h.i].k][0]);

/* ---------- 你能做的事 ---------- */
const lmAt = (c, id) => { const p = lmOn(c) ? LM.pi[id] : undefined; return p === undefined ? undefined : lmOpen(c).hp[p]; };
function lmCan(c, s, K, A) {
  if (!fits(c, A) || A.t?.[0] === 'talk' && tongue(c) < 2 || A.c && !lmAll(s, A.c)) return false; if (A.g && K.w[A.g[0]].n && !lmAll(s, K.w[A.g[0]].n)) return false;
  if ([A.t?.[0] === 'talk' && A.t[2], ...Object.keys(A.rel || {})].some(id => { const p = id && LM.pi[id]; return p && (s.hp[p] > 3 || !lmThere(p, s.t) || LM.PL[s.pl[p]][2] > 8); })) return false;
  return !A.f || lmFoes(c, s, A).length > 0;
}
const lmFoes = (c, s, A) => A.f.filter(f => { const p = LM.pi[FOE[f].who]; return p === undefined || lmNear(s, p); }), lmWith = (c, s, A) => (A.w || []).filter(id => { const p = LM.pi[id]; return (p === undefined || lmNear(s, p)) && WHO[id]; });
// 你使得上多少劲：看属性，或者看你和那个人的交情
function lmPush(c, s, A) {
  const [id, n, p] = A.t; let v = n; if (id === 'talk') { const r = c.st.rel[p]; v += (r && BOND[r.k].g ? 1 + r.lv : 0) + ((c.stats.gift || 5) - 5) * .15 + (c.power - 6) * .12; } else if (id !== 'luck') v += ((c.stats[id] || 0) - 5) * .55;
  for (const [m, L] of A.m || []) if (lmAll(s, L)) v += m; return v;
}
// 把还没定下来的那些小差别换一百种各推一遍，数出几成把握
function lmTry(c, s, k, i) {
  const A = LM.K[k].a[i], W = A.g ? A.g[0] : -1, R = lmRng(hash([c.st.seed, LM.K[k].id, i].join())), v = lmPush(c, s, A), Q = LM.qk[k].filter(q => !s.fx[q]), was = s.q, T = [];
  for (let j = 0; j < 100; j++) { const q = s.q = was.slice(); for (const z of Q) q[z] = R() < LM.Q[z][1] ? 1 : 0; const x = v + R() * 6 - 3; T.push([(W < 0 ? 0 : lmGap(s, k, W)) - x, q]); }
  // 世道推得再厉害，看本事也总有几成把握。不够的时候，把差得最少的那几种也算进办成了里头
  s.q = was; const low = Math.round(clamp(.3 + .06 * v, .2, .6) * 100), cut = Math.max(0, [...T].sort((a, b) => a[0] - b[0])[low - 1][0]), yes = [], no = [];
  for (const [need, q] of T) (need < 0 || need <= cut && need < 99 ? yes : no).push(q);
  return { p: clamp(yes.length / 100, .05, .95), yes, no, Q };
}
// 这一种走法离冒头还差多少
function lmGap(s, k, W) {
  let own = -99, top = -99; LM.K[k].w.forEach((w, i) => { if (w.z && s.t >= LM.K[k].e || w.n && !lmAll(s, w.n) || i !== W && !lmWho(s, w, LM.K[k].p)) return; let v = w.v; for (const [n, L] of w.m || []) if (lmAll(s, L)) v += n; if (i === W) own = v; else if (v > top) top = v; });
  return own < -98 ? 999 : top - own;
}
const lmStat = t => t[0] === 'talk' ? (t[2] && WHO[t[2]] ? `看你和${WHO[t[2]].n}的交情` : '看你会不会说话') : t[0] === 'luck' ? '全看运气' : '看' + nameOf(t[0]);
function lmOpt(c, s, k, i) {
  const K = LM.K[k], A = K.a[i], T = lmText(lmNodeOf(k)).s[K.id][2][i], go = T[0], nm = lmText(lmNodeOf(k)).s[K.id][0], o = { id: K.id + '_' + i, lm: [k, i, s.t], go, n: go.length > 8 && nm.length < go.length ? nm : go, t: 6, w: 10 }; o.s = [go, nm].find(x => x.length < 9) || nm.slice(0, 7);
  if (A.f) { o.foe = lmFoes(c, s, A); o.kill = A.kill; if (A.big) o.big = 1; const top = Math.max(...o.foe.map(f => fpow(foeOf(c, f)))); o.t = clamp(Math.round(top), 3, 13); o.w = 10 * Math.exp(-(((top - c.power) / 2.6) ** 2)) + .4; o.far = top - c.power; }
  else if (A.t) { const r = lmTry(c, s, k, i); o.p = r.p; o.t = 5 + Math.round(r.p * 6); o.w = 3 + 9 * r.p; o.h = `${lmStat(A.t)}，有${Math.round(r.p * 100)}%能成`; }
  else o.h = '不用动手' + (A.turn ? `，转投${A.turn === 'A' ? '术师' : '诅咒师'}` : '');
  const up = Object.keys(A.up || {}).map(nameOf), got = [A.it && '能拿到' + LM.IT[A.it - 1][1], A.give && !owns(c, A.give) && '能学会' + SKILLS.find(x => x.id === A.give)?.n, up.length && '涨' + up.join('和')].filter(Boolean); if (got.length && !A.f) o.h += '，' + (A.sure ? '' : '成了') + got.join('，');
  // 跟你有关的往前排：你认识的人、你知道的内情、你先前带出来的事
  const who = new Set([...(A.w || []), ...Object.keys(A.rel || {}), A.t?.[2]].filter(Boolean)); o.v = (A.r ?? 3) + ([...who].some(p => c.st.rel[p]) ? 2 : 0) + ((A.c || []).some(C => C[0] === 6 && !C[1] || C[0] === 9 && C[2] === 1) ? 4 : 0) + (A.f ? Math.max(-6, -Math.abs(o.far) * .9 + 1) : o.p ? o.p * 2 - .6 : 0) + hash([c.st.seed, o.id].join()) % 100 / 60;
  return o;
}
function lmOpts(c) {
  const st = c.st, N = lmNode(c), [a, b] = N.g[st.seg || 0], s = lmCopy(lmOpen(c)), L = [];
  while (s.t < a) { lmSlice(null, s); lmEnd(s); }
  for (; s.t <= b; lmSlice(null, s), lmEnd(s)) for (let k = 0; k < LM.K.length; k++) { const K = LM.K[k]; if (K.s > s.t || K.e < s.t || s.kn[k] >= 0 || !K.a || c.st.sent?.k === k) continue; K.a.forEach((A, i) => { if (!L.some(o => o.lm[0] === k && o.lm[1] === i) && lmCan(c, s, K, A)) L.push(lmOpt(c, s, k, i)); }); }
  L.sort((x, y) => y.v - x.v); const out = [], n = k => out.filter(o => o.lm[0] === k).length, calm = L.find(o => !o.foe), side = L.find(o => LM.K[o.lm[0]].z);
  // 五个里头总留一个给跟主线没有关系的事
  for (const o of L) if (out.length < 5 && n(o.lm[0]) < 2 && !(o.foe && out.filter(x => x.foe).length > 1)) out.push(o); if (calm && !out.some(o => !o.foe)) out[out.length - 1] = calm;
  if (side && !out.some(o => LM.K[o.lm[0]].z)) out[out.length > 4 ? out.findLastIndex(o => o !== calm) : out.length] = side;
  return out.sort((x, y) => x.lm[2] - y.lm[2] || x.lm[0] - y.lm[0]);
}
// 你知道的事可以讲给用得上的人听，他听进去了就会照着改主意
function lmTells(c) {
  const st = c.st, s = lmOpen(c), I = LM.IN.length, L = []; if (st.told === st.i + '.' + (st.seg || 0) || tongue(c) < 2) return L;
  LM.IN.forEach((x, j) => { if (s.kw[j]) for (const p of x[3]) { const id = LM.P[p][0]; if (p && !s.kw[p * I + j] && lmNear(s, p) && (lmUse(s, p, j) || !(LM.P[p][5] & 1) && x[3].some(q => q && q !== p && s.fr[p * LM.P.length + q] > 0 && !s.kw[q * I + j] && lmAble(s, q) && lmUse(s, q, j)))) L.push({ id: `~${id}.${x[0]}`, p, j, r: st.rel[id] && good(c, id) ? st.rel[id].lv : 0 }); } });
  return L.sort((a, b) => b.r - a.r || hash([st.seed, a.id].join()) % 97 - hash([st.seed, b.id].join()) % 97).slice(0, 2).map(o => ({ ...o, n: '把话带到', s: '把话带到', go: `把${LM.IN[o.j][1]}告诉${LM.P[o.p][1]}`, t: 7, w: 2, h: `${o.r ? '你们有交情' : '你们没什么交情'}，有${Math.round(lmHeard(c, o) * 100)}%听得进去，说完还能接着办别的事` }));
}
// 这一段你去不了的那一头，可以托一个朋友或者派一具咒骸去。每个节点一回
// 剧本里写了 send 的才托得出去。跟那件事本来就有牵扯的人不托，不会打架的人只托他去说话，见不得光的事只托自己的徒弟
function lmErrand(id, k, i) {
  const K = LM.K[k], A = K.a[i], p = LM.pi[id]; if (!A.j || A.j !== 1 && A.j.includes(id)) return false; if (p === undefined) return true;
  if (LM.P[p][5] & 2 || A.s === 'B' || WHO[id].p < .45 && A.t?.[0] !== 'talk' || (A.f || []).some(f => FOE[f].who === id)) return false;
  const X = lmText(lmNodeOf(k)).s[K.id], hit = C => { const o = C[0] & 31; return (o > 1 && o < 7 || o === 13) && C[1] === p || (o === 10 || o === 11) && (C[1] === p || C[2] === p); };
  return !(X[0] + X[2][i][0]).includes(WHO[id].n.slice(-2)) && !(A.c || []).some(hit) && !K.w.some((w, j) => j !== A.g?.[0] && ((w.n || []).some(hit) || (w.b || []).some(L => L.includes(p))));
}
const lmTo2 = go => (/^(去|把|在|半|连夜|夜里|一路|挨家|趁|当)|去./.test(go) ? '' : '去') + go;
function lmSends(c, L) {
  const st = c.st, s = lmOpen(c), out = []; if (st.sent?.at === st.i || L.length < 2) return out;
  const H = [...castOf(c).filter(id => good(c, id) && !HAND[id] && !tiedUp(c, id) && (LM.pi[id] === undefined || lmNear(s, LM.pi[id]))).map(id => ({ id, n: WHO[id].n, lv: Math.min(allyLv(c, id), c.power + 3), r: st.rel[id].lv })), ...dollsOut(c).slice(0, 1).map(d => ({ id: 'd' + d.u, n: d.n, lv: dollLv(c, d), r: 1, doll: 1 }))];
  for (const h of H) {
    let best = null; for (const o of L) {
      const [k, i] = o.lm, A = LM.K[k].a[i]; if (o.big || A.turn || A.it || (h.doll ? !A.j || ['talk', 'gift'].includes(A.t?.[0]) : !lmErrand(h.id, k, i)) || (A.c || []).some(C => (C[0] & 31) === 9) || [...(A.w || []), ...Object.keys(A.rel || {}), A.t?.[2]].includes(h.id)) continue;
      const p = A.sure ? .92 : A.f ? clamp(1 / (1 + Math.exp(-(h.lv - Math.max(...o.foe.map(f => fpow(foeOf(c, f))))) / 1.3)), .05, .85) : clamp(.34 + .07 * A.t[1] + .1 * h.r + (h.lv - 6) * .02, .15, .8); const v = p + (o.v || 0) * .05; if (p > .2 && (!best || v > best.v)) best = { o, p, v };
    }
    if (best && !out.some(x => x.k === best.o.lm[0])) out.push({ id: `^${h.id}.${best.o.id}`, k: best.o.lm[0], i: best.o.lm[1], at: best.o.lm[2], who: h.n, doll: h.doll, sub: h.doll ? 'd' : h.id, p: best.p, n: '托人去办', s: '托人去办', go: `${h.doll ? '派' : '托'}${h.n}${lmTo2(best.o.go)}`, t: 7, w: 2, h: `有${Math.round(best.p * 100)}%能成，你自己还能去别处` });
  }
  return out.sort((a, b) => b.p - a.p).slice(0, 1);
}
const LM_SEND = {
  yes: ['你托{n}跑了一趟，没过几天就有信捎回来，说事情办成了。', '你把事情跟{n}交代清楚，看着人出了门。过了几天{n}带着一身土回来，头一句话就说办成了。', '你请{n}吃了一顿饭，吃到一半才开口求人帮忙。{n}放下筷子就去了，事情办得很利落。'],
  no: ['你托{n}跑了一趟，没过几天人就空着手回来了，说去晚了一步。', '你把事情跟{n}交代清楚，看着人出了门。过了几天{n}才回来，说能试的办法都试过了，没有办成。', '你请{n}吃了一顿饭，吃到一半才开口求人帮忙。{n}答应得很痛快，去了才发现已经来不及了。'],
  dollY: ['你把{n}派了出去，教它照你说的做。几天以后它自己走了回来，身上多了两道口子，事情倒是办成了。'], dollN: ['你把{n}派了出去，教它照你说的做。它半路上走丢了，过了好几天才自己找回来，什么都没有办成。'],
};
function lmSendStep(c) {
  const st = c.st, d = st.send, K = LM.K[d.k], A = K.a[d.i];
  return { key: 'luck', title: `${d.who}办成没有`, btn: '等他的消息', ms: .7, ask: '', list: [{ id: 'y', n: '办成了', t: 11, w: d.p * 100 }, { id: 'n', n: '没办成', t: 3, w: 100 - d.p * 100 }], put: o => {
    const ok = o.id === 'y', P = LM_SEND[d.doll ? ok ? 'dollY' : 'dollN' : ok ? 'yes' : 'no']; note(c, P[hash([st.seed, d.k].join()) % P.length].replaceAll('{n}', d.who));
    if (ok) { const s = lmOpen(c); for (const x of A.in || []) if (!s.kw[x]) note(c, `${d.who}还打听到一件事，${LM.IN[x][2]}`, 'web'); }
    st.sent = { at: st.i, k: d.k, i: d.i, t: d.at, who: d.sub, ok: ok ? 1 : 0 }; st.send = null; st.ph = 'ev';
  } };
}
const lmHeard = (c, o) => clamp(.38 + .17 * o.r + ((c.stats.gift || 5) - 5) * .02 + (c.power - 6) * .015, .15, .92);
function lmStep(c) {
  const st = c.st, id = st.path[st.i], N = lmNode(c), g = st.seg || 0, [a, b] = N.g[g], L = lmOpts(c), all = [...L, ...lmSends(c, L), ...lmTells(c)]; if (!L.length) { lmSit(c); return storyNext(c); }
  const day = LM.S[a][0] + (b > a && LM.S[b][0] !== LM.S[a][0] ? '到' + LM.S[b][0] : ''), P = [...all, { id: '-', n: '什么都不管', s: '什么都不管', go: '什么都不管', t: 3, w: 1, h: '世上的事照它自己的走' }];
  return { key: 'ev', head: day, title: '往哪边去', btn: '往哪边去', ms: .85, ask: '', list: L.map(o => ({ ...o })), pick: P, askPick: lmText(id).q[g] || '你往哪边去？', more: k => P.find(o => o.id === k), put: o => {
    if (o.id === '-') return lmSit(c); if (o.id[0] === '^') { st.send = { k: o.k, i: o.i, at: o.at, who: o.who, doll: o.doll, sub: o.sub, p: o.p }; st.ph = 'lmsend'; return; } if (o.id[0] === '~') { st.tell = { id: o.id, p: o.p, j: o.j, w: lmHeard(c, o) }; st.ph = 'lmtell'; return; } lmGo(c, o);
  } };
}
// 这一段什么都没有做，看着日子过去
function lmSit(c) { const st = c.st; st.lm = null; st.ev = null; st.fight = null; st.won = 0; turn(c); }
const LM_TELL = { ask: ['你找到{n}，把{x}从头说了一遍。', '你在{n}门口等到半夜，把{x}说给他听。', '你托人传了三回话，总算见着了{n}，坐下来把{x}讲清楚。'], yes: ['{n}听完没有说话，当天就动了身。', '{n}让你再说一遍，边听边把要紧的几句记了下来。', '{n}把手里的事全推了，说他知道该怎么办。'], no: ['{n}客客气气送你出了门，转头就忘了。', '{n}听到一半就笑了，问你是听谁说的。', '{n}说这种话他一年要听十几回。'] };
function lmTellStep(c) {
  const st = c.st, t = st.tell, n = LM.P[t.p][1], x = LM.IN[t.j][1], say = (L, k) => L[hash([st.seed, t.id, k].join()) % L.length].replace('{n}', n).replace('{x}', x);
  return { key: 'luck', title: `${n}信不信`, btn: '看他信不信', ms: .6, ask: '', list: [{ id: 'y', n: '听进去了', t: 10, w: t.w * 100 }, { id: 'n', n: '没当回事', t: 3, w: 100 - t.w * 100 }], put: o => {
    const ok = o.id === 'y'; note(c, say(LM_TELL.ask, 1) + say(ok ? LM_TELL.yes : LM_TELL.no, 2)); if (ok) { const w = st.w, s = lmOpen(c); w.r.push(t.id + '@' + lmMark(s.t)); lmEff(s, [3, t.p, t.j], -2); lmHold(w, s); } st.told = st.i + '.' + (st.seg || 0); st.tell = null; st.ph = 'ev';
  } };
}
// 挑好了去哪：世界先走到那个时候，轮到你动手
function lmGo(c, o) {
  const st = c.st, [k, i, t] = o.lm, K = LM.K[k], A = K.a[i], T = lmText(lmNodeOf(k)).s[K.id][2][i], s = lmRun(c, t); st.lm = { k: K.id, i }; st.meddled = 1;
  if (A.f) return doEvent(c, { id: 'lm_' + o.id, n: o.n, d: T[1], foe: o.foe, kill: o.kill, ...(o.big ? { big: 1 } : {}), ...(A.gang ? { gang: A.gang.filter(f => lmFoes(c, s, { f: [f] }).length) } : {}), ally: lmWith(c, s, A), win: T[2], lose: T[3], ...(A.rel ? { rel: A.rel } : {}), ...(A.up ? { up: A.up } : {}), ...(A.flag ? { flag: A.flag } : {}), ...(A.turn ? { turn: A.turn } : {}), ...lmCut(s, A) });
  note(c, T[1]); if (A.t) { st.ev = null; st.ph = 'lmroll'; return; } st.won = 1; lmPay(c, A, T, 1); turn(c);
}
const lmCut = (s, A) => { for (const [n, L] of A.u || []) if (lmAll(s, L)) return { cut: n, tire: Math.round((1 - n) * 30) / 10 }; return {}; };
function lmRoll(c) {
  const st = c.st, k = LM.ki[st.lm.k], i = st.lm.i, A = LM.K[k].a[i], T = lmText(lmNodeOf(k)).s[LM.K[k].id][2][i], s = lmOpen(c), r = lmTry(c, s, k, i);
  return { key: 'luck', title: T[0].length > 10 ? '办成没有' : T[0], btn: '看办成没有', ms: .7, ask: '', list: [{ id: 'y', n: '办成了', t: 12, w: r.p * 100 }, { id: 'n', n: '没办成', t: 3, w: 100 - r.p * 100 }], put: o => {
    const ok = o.id === 'y', G = ok ? r.yes : r.no; st.won = ok ? 1 : 0; lmPay(c, A, T, ok);
    // 你撞上的是一百种里的哪一种，那些小差别就从此定了下来
    if (G.length) { const q = G[hash([st.seed, 'which'].join()) % G.length], w = st.w; for (const z of r.Q) s.q[z] = q[z]; w.q = [...s.q].join(''); lmHold(w, s); } turn(c);
  } };
}
function lmPay(c, A, T, ok) { note(c, T[ok ? 2 : 3]); if (!ok) return; meet(c, A.rel); if (A.up) apply(c, A.up); if (A.flag) flag(c, A.flag); if (A.turn) c.st.side = A.turn; }
// 办成了到手的东西和听来的话
function lmGot(c, A, knew) {
  const st = c.st, s = lmOpen(c); if (A.it) note(c, `你拿到了${LM.IT[A.it - 1][1]}。`, 'up'); for (let x = 0; x < LM.IN.length; x++) if (s.kw[x] && !knew[x]) note(c, `你知道了一件事，${LM.IN[x][2]}`, 'web');
  if (A.give && !owns(c, A.give)) { const q = learn(c, A.give); note(c, `学会了${q.n}。`, 'up'); }
  if (A.life) { const F = LIFE[A.life]; (st.life ||= {})[F.id] = 'ok'; if (F.flag) flag(c, F.flag); for (const q of [F.who, ...(F.with || [])]) if (q && WHO[q]) thank(c, q, F.quiet, F.tie); }
}
// 你这一头办完了：记下来，这一段剩下的事让世界自己办，再说说你听到的
function lmTurn(c) {
  const st = c.st, N = lmNode(c), w = st.w, g = st.seg || 0, [a, b] = N.g[g], from = w.r.length;
  if (st.lm) {
    const s = lmOpen(c), k = LM.ki[st.lm.k], A = LM.K[k].a[st.lm.i], ok = !!st.won, i0 = st.lm.i, I = LM.IN.length, knew = s.kw.slice(0, I); st.lm = null; lmEndUp(w, s, k, i0, ok); if (ok) lmGot(c, A, knew);
  }
  lmRun(c, b + 1); lmNews(c, a, b, from); if (lmAt(c, 'kenjaku') === 4 && !noBrain(c)) brainGone(c, 'dead');
  // 头一个节点中间歇一回，往后的节点一段接着一段
  st.seg = g + 1; if (st.seg >= N.g.length) return true; st.ev = null; const rest = !st.i && !g && c.kind.id !== 'curse' ? 1 : 0; st.days = rest; st.next = 'ev'; st.ph = rest ? 'daily' : 'ev'; return false;
}
// 你没有管的那些事后来怎么样了。跟你有关的先说，最多三件。你去过而且照旧的小事不用再说一遍，过了时的秘密也没有人再提
function lmNews(c, a, b, from) {
  const H = lmPast(c), M = lmMine(H), kin = p => !!c.st.rel[LM.P[p][0]], L = H.filter(h => h.t >= a && h.t <= b).map(h => ({ h, K: h.run ? { i: -1 } : LM.K[h.k], me: h.by === 2 || h.by === 3 || !!h.sub })).filter(x => x.h.run ? M.has(x.h.id) || kin(x.h.p) || kin(x.h.to) : (x.h.by !== 1 || x.h.sub) && !(x.h.by === 3 && !x.h.i && !x.h.sub && (x.K.i ?? 1) < 2) && (x.me || !x.K.h && !x.K.w[x.h.i].h && !x.K.w[x.h.i].x));
  for (const x of L) x.v = (x.me ? 20 : 0) + (x.h.i ? 1.5 : 0) + (M.has(x.h.id) ? 3 : 0) + (x.h.who.some(kin) ? 1.5 : 0) + (x.K.i ?? 1); L.sort((x, y) => y.v - x.v);
  for (const x of L.slice(0, 3).sort((x, y) => x.h.t - y.h.t || (x.h.run ? 1 : 0) - (y.h.run ? 1 : 0))) note(c, lmSay(x.h), M.has(x.h.id) ? 'web' : '');
  // 处得来的人待在你旁边，会把他知道的告诉你
  const s = lmOpen(c), I = LM.IN.length; for (const p of LM.live[Math.min(b, LM.S.length - 1)]) { const id = LM.P[p][0]; if (!c.st.rel[id] || !good(c, id) || s.hp[p] > 3) continue; for (let j = 0; j < I; j++) if (s.kw[p * I + j] && !s.kw[j] && [0, ...LM.IN[j][3]].some(q => lmUse(s, q, j))) { lmEff(s, [3, 0, j], -2); c.st.w.r.push(`~me.${LM.IN[j][0]}@${lmMark(s.t)}`); lmHold(c.st.w, s); return note(c, `${LM.P[p][1]}悄悄告诉你一件事，${LM.IN[j][2]}`, 'web'); } }
}

/* ---------- 接到剧情上 ---------- */
// 走进一个节点之前，把中间那些年先推完。你出生以前的事也是这样推出来的
function lmEnter(c, id) {
  if (!lmOn(c)) return; const st = c.st, w = st.w, N = LM.N[id], mod = orderOf(id) >= 0; if (!w.v && w.t !== '.') w.v = 1;
  if (!w.v) { if (mod) lmMiss(c, MODERN.slice(0, orderOf(id))); }
  else if (N && N.a < LM.mod) lmRun(c, N.a); else if (mod) lmWalk(c, id === 'november' ? 'culling' : id);
  else if (id !== 'pact') { lmRun(c, LM.mod); w.v = 0; w.t = '.'; }
  st.seg = 0; st.lm = st.tell = st.send = st.sent = null;
}
// 一路推到要去的那个现代节点。中间跳过去的节点，那几件大事也挨个有个结果
function lmWalk(c, id) {
  const from = lmOpen(c).t, told = new Set(c.st.heard || []); lmRun(c, LM.mod); const L = [], at = c.st.w.r.length; for (const n of LM.seq) { const N = LM.N[n]; if (N.a < LM.mod) continue; if (n === id) { lmRun(c, N.bg ? N.b + 1 : N.a); break; } lmRun(c, N.b + 1); lmBefore(c, n, L); }
  const seen = new Set(c.st.path.slice(0, c.st.i)), M = lmMine(lmPast(c)), to = LM.N[id].a; if (c.st.w.r.length > at || !c.st.heard) for (const h of lmPast(c)) if (!h.run && h.t >= LM.mod && h.t < to && h.i && !seen.has(lmNodeOf(h.k)) && !told.has(h.id)) { const K = LM.K[h.k], w = K.w[h.i]; if (!K.h && !w.h && !w.x && !h.by) L.push({ t: `${LM.S[h.t][2]}年，${lmSay(h)}`, v: (K.i ?? 1) * 2 + hash([c.st.seed, h.id].join()) % 100 / 60 + (M.has(h.id) ? 3 : 0), at: h.t, me: M.has(h.id), id: h.id, old: h.t < from }); }
  lmTell(c, L);
}
function lmMiss(c, ids) { if (!webOn(c) || c.st.web.pre === 1) return; const L = []; for (const n of ids) lmBefore(c, n, L); lmTell(c, L); }
// 每件旧事只说一回。头一回说三件，往后有新的说新的，没听过的大事隔一阵提一件
const HEARD = ['闲下来的时候，有人跟你说起从前的一件事。', '有件旧事，到这时候才传到你耳朵里。', '一桌人吃饭，有人提起了一件从前的事。', '你翻旧报纸的时候，看见了一件早就过去的事。', '有个上了年纪的人喝多了，跟你说起一件旧事。'];
function lmTell(c, L) {
  const st = c.st, by = (a, b) => b.v - a.v; if (!L.length) return; let T, h = '';
  if (!st.heard) { T = L.sort(by).slice(0, 3); h = st.reborn ? '你睡着的那些年里，有几件事没有照原来的样子走。' : ['在你之前的那几年里，有几件事没有照原来的样子走。', '你还没有走到这里，这个世界已经先拐了几个弯。', '往回数几年，有几件事跟别人记得的不一样。', '这个世界在你来之前就变过样子了。'][hash([c.web, 'pre'].join()) % 4]; }
  else { const old = L.filter(x => x.old && x.v > 5).sort(by).slice(0, 1); T = [...L.filter(x => !x.old).sort(by).slice(0, 2), ...old]; if (old.length && T.length < 2) h = HEARD[hash([st.seed, old[0].id].join()) % HEARD.length]; }
  if (!T.length) return; (st.heard ||= []).push(...T.map(x => x.id).filter(Boolean)); st.missed = [...(h ? [[h, 0]] : []), ...T.sort((a, b) => a.at - b.at).map(x => [x.t, x.me ? 1 : 0])];
}
// 世界走没走到现代
const lmDone = c => c.st.w.t === '.' || lmOpen(c).t > LM.mod;
const lmIntro = (c, id) => { if (!lmOn(c)) return ''; const s = lmOpen(c); if (LM.N[id] && !LM.N[id].bg) { for (const [L, t] of lmText(id).in) if (lmAll(s, L)) return t; return ''; } return lmRule(c, 'in', id + ':' + c.st.side)?.[1] || lmRule(c, 'in', id)?.[1] || ''; };
// 现代的条件写成 @gojo=no，别的条件看古代留下来的样子
const lmHas = (c, s, L) => L.every(C => C[0] !== '@' ? lmIs(s, C) : C[1] === 'till' ? (WHEN[c.st.path[c.st.i]] || 0) < +C[2] : C[1] === 'now' ? true : C[1] === 'reborn' ? !!c.st.reborn : C[1] === 'side' ? c.st.side === C[2] : netR(c, C[1]) === C[2]);
const lmRule = (c, k, id) => { if (!lmOn(c) || !lmDone(c) || !LM.C[k][id]) return; const s = lmOpen(c); return LM.C[k][id].find(x => lmHas(c, s, x[0])); };
// 古代那些事传到现代：谁再也不会出现，哪件事更容易变，哪件事已经定死了
const lmGone = (c, id) => { if (!id || !lmOn(c)) return false; const p = LM.pi[id], s = lmOpen(c); if (lmDone(c)) return !!lmRule(c, 'gone', id) || p !== undefined && !!c.st.w.v && LM.P[p][4] > 1989 && (s.hp[p] === 4 || LM.P[p][3] > lmYear(s.t) || LM.PL[s.pl[p]][2] > 8); if (p === undefined) return false; return s.hp[p] >= 4 || !!lmNode(c) && LM.PL[s.pl[p]][2] > 8; };
const lmShifts = (c, id) => { if (!lmOn(c) || !lmDone(c) || !LM.C.shift[id]) return []; const s = lmOpen(c); return LM.C.shift[id].filter(x => lmHas(c, s, x[1])); };
const lmShift = (c, id) => sum(lmShifts(c, id).map(x => x[0]));
const lmShiftWhy = (c, id, up) => { const n = lmRule(c, 'net', id), L = n ? n[0] : lmShifts(c, id).filter(([v]) => v > 0 === up).flatMap(x => x[1]); if (!L.length) return []; const s = lmOpen(c); return [...new Set(L.filter(C => C[0] !== '@').map(C => lmRef(s, C)).filter(Boolean))]; };
const lmLives = (c, id) => { const p = lmOn(c) && c.st.w.v ? LM.pi[id] : undefined; if (p === undefined) return false; const s = lmOpen(c); return s.hp[p] < 4 && lmThere(p, s.t); };
const lmNet = (c, id) => { const x = lmRule(c, 'net', id); return x ? [x[1], x[2]] : undefined; }, lmAway = (c, F) => !!F.who && lmOn(c) && lmDone(c) && lmGone(c, F.who);
// 结局已经定死的、人根本不在的、要靠前面那件事才会发生的，都不用再问你救不救
const lmSkip = (c, F) => !!lmRule(c, 'net', F.id) || lmAway(c, F) || (NETS[F.id]?.w || []).some(k => lmNet(c, k)?.[0] === 'ok');
const lmEvent = (c, id) => { const x = lmRule(c, 'ev', id); if (!x || !x[1]) return x ? 0 : undefined; const o = { ...x[1] }; for (const k in o) if (o[k] === null) o[k] = undefined; return o; };
const lmLife = (c, F) => { const x = lmRule(c, 'life', F.id); return x ? { ...F, ...x[1], echo: 'echo' in x[1] ? {} : F.echo } : F; };
// 你没有赶上的那几年：默认照原著走，只有让古代的事推动过的那几件才会变
function lmBefore(c, id, L) {
  const st = c.st, W = st.web, was = st.path.slice(0, st.i); if (!webOn(c) || W.pre === 1 || (W.pre ||= {})[id] || was.includes(id) || id === 'culling' && was.includes('november')) return; W.pre[id] = 1; st.life ||= {}; const M = lmMine(lmPast(c));
  for (const e of NET) {
    const F = LIFE[e.id]; if (e.at !== id || W.r[e.id] || st.life[e.id] || F && !netLive(c, F)) continue;
    const alt = lmNet(c, e.id) || NET_ALT[e.id]?.(c); let r, t; if (alt?.[0] === 'skip') continue; if (alt) [r, t] = alt; else if (e.p) { const q = netRoll(c); r = q >= e.p && q < netOdds(c, e) ? 'ok' : 'no'; } else if (['kbody', 'touch'].includes(e.id)) [r, t] = netCase(c, e, new Set()) || ['no', '']; if (r !== 'ok' && !t) continue;
    if (F) netLife(c, e.id, r); const why = netWhy(c, e, r); W.r[e.id] = { r, by: 'sim', at: e.at, i: st.i, why, k: st.path[st.i], ...(t ? { t } : {}) }; lmFact(c, e.id);
    const T = F && lifeFor(c, F), say = t || (F ? sayOf(c, T.ok) : lmNetSay(c, e.id, 1)) || ''; if (e.id === 'hunt') brainGone(c, 'dead'); if (say) L.push({ t: say, at: (LM.N[id]?.b ?? orderOf(id)) + .5, v: (e.big ? 3 : 0) + (why.some(x => x[0] === '@') ? 2 : 0) + hash([st.seed, e.id].join()) % 100 / 100, me: why.some(x => x[0] === '@' && lmHer(M, x.slice(1))) });
  }
}
// 现代那几件大事的结果也记进推演，后面的事看得见。加号是说跟你有关
const lmWid = x => /^n\d/.test(x) ? 'n:' + LM.X[+x.slice(1)] : x;
function lmFact(c, id) {
  const i = lmOn(c) && c.st.w.v ? LM.xi[id] : undefined, W = c.st.web; if (i === undefined) return; const w = c.st.w, s = lmOpen(c); if (s.nt[i]) return; const M = lmMine(lmPast(c)), go = (k, d) => { const r = W.r[k]; return !!r && (r.by === 'me' || !!r.did || d < 9 && r.why.some(x => x[0] === '@' ? lmHer(M, x.slice(1)) : go(x, d + 1))); }, me = go(id, 0), r = W.r[id].r;
  w.r.push(`=${id}.${r}${me ? '+' : ''}`); s.nt[i] = r === 'ok' ? 1 : 2; s.nm[i] = me ? 1 : 0; lmHold(w, s);
}
// 剧情里死掉的人，推演里也不能再出来
function lmDead(c, id) { const p = lmOn(c) && c.st.w.v ? LM.pi[id] : undefined; if (p === undefined) return; const w = c.st.w, s = lmOpen(c); if (s.hp[p] === 4) return; w.r.push('#' + id); lmEff(s, [1, p, 4], -2); lmHold(w, s); }
// 换了人在场，同一件大事换一种叫法、换一种说法
const lmLabel = (c, id, ok) => { const x = lmRule(c, 'label', id); return x ? x[ok ? 2 : 1] : ''; };
const lmNetSay = (c, id, ok) => lmEvent(c, 'say_' + id)?.[ok ? 'ok' : 'no'] ?? NET_SAY[id]?.[ok ? 1 : 0] ?? '';
const lmHear = (c, id) => { const z = lmEvent(c, 'hear_' + id); return z ? [z.no || '', z.ok || ''] : NIGHT_HEAR[id]; };
// 新宿的出场顺序也跟着换
const lmFlag = (c, f) => lmOn(c) && !!c.st.w.v && !!lmOpen(c).f[LM.fi[f]];
const lmQueue = (c, L) => L.flatMap(q => { const z = lmEvent(c, q.id); if (z === 0) return []; if (!z) return [q]; const { n, s, say, ...e } = z; return [{ ...q, ...(n ? { n } : {}), ...(s ? { s } : {}), ...(say === undefined ? {} : { say }), e: { ...q.e, ...e } }]; });
// 只有这个世界才会有的事，和故事走完以后大家的下落
const lmAdd = (c, id) => { const L = lmOn(c) && lmDone(c) && LM.C.add?.[id]; if (!L) return []; const s = lmOpen(c); return L.filter(x => lmHas(c, s, x[0])).map(x => x[1]); };
const lmFate = c => { if (!lmOn(c) || !c.st.w.v || !LM.C.fate) return []; const Z = c.st.end && lmTail(c); if (!Z && !lmDone(c)) return []; const s = Z ? Z.s : lmOpen(c); return Object.values(LM.C.fate).map(L => L.find(x => lmHas(c, s, x[0]))).filter(Boolean).map(x => x[1]); };
// 走进现代的节点，看得见当年留下来的什么。先说你带出来的，最多两句
function lmSaid(c, id) {
  if (!lmOn(c) || !lmDone(c)) return; for (const [t, me] of c.st.missed || []) note(c, t, me ? 'web' : ''); delete c.st.missed; if (!LM.C.say[id]) return; const s = lmOpen(c), M = lmMine(lmPast(c)), seen = new Set(), L = [];
  for (const [C, t, g] of LM.C.say[id]) { if (g && seen.has(g) || !lmHas(c, s, C)) continue; if (g) seen.add(g); const me = C.some(x => x[0] === '@' && x[1] === 'reborn' || x[0] !== '@' && lmHer(M, lmRef(s, x))); L.push({ t, v: (me ? 10 : 0) + hash([c.st.seed, t].join()) % 100 / 50, me }); }
  for (const x of L.sort((a, b) => b.v - a.v).slice(0, 2)) note(c, x.t, x.me ? 'web' : '');
}
// 有的名字在这个世界里从来没有出现过，说到的时候换成占了那个位置的
// 换名字的规则先走。没有让规则动过的话再看有没有别的说法，每一局固定用其中一种
const lmSwap = (c, t) => { if (!t || !c.st?.w || !lmOn(c)) return t; if (!lmDone(c)) return lmVary(c, t); let n = t; const old = +(/^(\d{4})年，/.exec(t)?.[1] || 9999) < 2018; for (const [L, a, b] of LM.C.swap) if (n.includes(a) && !(old && L.some(C => C[0] === '@' && C[1] === 'now')) && lmHas(c, lmOpen(c), L)) n = n.split(a).join(b); return n === t ? lmVary(c, t) : n; };
const lmVary = (c, t) => { const y = /^(\d{4}年，|另一头，)/.exec(t)?.[0] || '', V = LM.C.vary[hash(y ? t.slice(y.length) : t).toString(36)]; if (!V) return t; const k = hash([c.web, t.length, c.first?.body, t].join('|')) % (V.length + 1); return k ? y + V[k - 1] : t; };
// 故事停在了半路，后来的年头照样往前走，一直试推到 2018 年。不记进存档
let lmRest = null;
function lmTail(c) {
  const w = c.st?.w; if (!lmOn(c) || !w.v || lmTo(w.t, w) >= LM.S.length) return null; const key = lmKey(w); if (lmRest?.key === key) return lmRest;
  const x = { q: w.q, r: [...w.r], t: w.t, v: 1 }, s = lmReplay(x), from = s.t, H = []; while (s.t < LM.S.length) { lmSlice(x, s); lmEnd(s); } x.t = '.'; lmReplay(x, H); return lmRest = { key, w: x, from, s, H };
}
// 把你牵出来的那些后来的事讲给你听
function lmAfter(c) {
  const Z = lmTail(c); if (!Z) return []; const { from, s, H } = Z, M = lmMine(H), L = H.filter(h => h.t >= from && !h.run && M.has(h.id) && !LM.K[h.k].w[h.i].h).map(h => ({ h, v: (h.i ? 3 : 0) + LM.S[h.t][2] / 4000 + hash([c.st.seed, h.id].join()) % 100 / 100 })).sort((a, b) => b.v - a.v), out = [], at = {};
  for (const { h } of L) { const n = lmNodeOf(h.k); if (at[n]) continue; at[n] = 1; out.push(h); if (out.length > 4) break; }
  const T = out.sort((a, b) => a.t - b.t).map(h => `${LM.S[h.t][2]}年，${lmSay(h)}`), st = c.st, was = st.w, end = [];
  st.w = Z.w; for (const id of MODERN) for (const [C, t, g] of LM.C.say[id] || []) if (C.every(x => x[0] !== '@') && lmAll(s, C) && C.some(x => lmHer(M, lmRef(s, x))) && !end.some(e => e.g === g)) end.push({ g, t: `${NODES[id].date.match(/\d{4}/)?.[0] || ''}年，${t}`, v: hash([st.seed, t].join()) % 100 }); st.w = was;
  return [...T, ...end.sort((a, b) => b.v - a.v).slice(0, 2).sort((a, b) => a.t < b.t ? -1 : 1).map(e => e.t)];
}
/* ---------- 给界面用的 ---------- */
// 从 737 年到眼下的每一件事，连着前因后果排成一本册子。古代的编号是 k、r，现代的编号是 n: 开头
function lmBook(c) {
  const st = c.st, L = [], by = {}, Y = {}, end = !!st.end, put = e => { L.push(e); by[e.id] = e; };
  if (lmOn(c)) {
    // 走完了就把往后那些年也一起看完
    const Z = end && lmTail(c), H = Z ? Z.H : lmPast(c), M = lmMine(H); let gone = 0;
    for (const h of H) {
      const s = LM.S[h.t], K = h.run ? null : LM.K[h.k], w = K?.w[h.i], n = LM.N[s[1]], me = h.by > 0 && h.by < 4;
      if (!Y[s[1]]) { let b = n.b; Y[s[1]] = { key: s[1], n: n.nm || NODES[s[1]]?.n || s[1], when: (LM.S[n.a][2] === LM.S[b][2] ? `${LM.S[b][2]}年` : `${LM.S[n.a][2]}到${LM.S[b][2]}年`) + (Z && h.t >= Z.from && !gone++ ? '，你的故事已经讲完了' : '') }; }
      const Q = [], why = [], T = me ? lmText(s[1]).s[K.id][2][h.ap] : null; for (const x of h.why) if (x[0] === 'q' && x !== 'q') { const q = LM.Q[+x.slice(1)]; Q.push(lmText(q[2]).x[q[0]]); } else if (x !== 'me' && x !== 'try') why.push(lmWid(x));
      put({ id: h.id, sec: Y[s[1]], date: `${s[2]}年${n.nm ? '' : '，' + s[0]}`, nm: T ? T[0] + (h.by === 2 ? '，没有成' : '') : lmNm(h), say: h.sub ? `你${WHO[h.sub] ? '托' + WHO[h.sub].n : '派咒骸'}去办的${h.by === 2 ? '，没有办成' : ''}。` : T ? T[1] + T[h.by === 2 ? 3 : 2] : lmSay(h), then: T ? lmSay(h) : '', st: me ? 'me' : h.run ? '' : h.i ? 'new' : '', by: h.by, told: h.why.includes('me') && h.by !== 1, by3: h.by === 3 ? 'a' + h.k : '', mine: M.has(h.id), known: end || me || !(n.bg && (K.h || w.h) && s[1] === (st.path[st.i] === 'november' ? 'culling' : st.path[st.i])) && (M.has(h.id) || !(h.run || K.h || w.h)), dull: !!w?.x, why, q: Q });
    }
  }
  if (webOn(c)) for (const e of NET) {
    const r = st.web.r[e.id]; if (!r) continue; const id = NODES[r.at] ? r.at : '', ch = NODES[id];
    put({ id: 'n:' + e.id, sec: Y[id] ||= { key: id, n: ch?.n || '', when: ch?.date || '' }, date: ch?.date || '', nm: lmLabel(c, e.id, r.r === 'ok') || (r.r === 'ok' ? e.b : e.a), say: lmSwap(c, netText(c, e.id)), st: r.by === 'me' ? 'me' : r.r === 'ok' || r.t && r.why.some(x => x[0] === '@') ? 'new' : '', by: r.by === 'me' ? 1 : r.by === 'try' ? 2 : 0, known: netKnown(c, e.id), why: r.why.map(x => x[0] === '@' ? lmWid(x.slice(1)) : 'n:' + x).filter(x => x[0] !== 'q' || x[1] === ':'), q: [], net: 1, did: r.did });
  }
  const kids = {}, own = new Set(L.flatMap(e => e.why.filter(x => x[0] === 'a'))); for (const e of L) if (e.by3 && own.has(e.by3)) e.mine = true; for (const e of L) { e.why = [...new Set(e.why.map(x => x[0] === 'a' ? 'k' + x.slice(1) : x))].filter(x => by[x]); for (const x of e.why) (kids[x] ||= []).push(e.id); if (e.net) e.mine = e.by === 1 || !!e.did || e.why.some(x => by[x].mine); }
  return { L, by, kids };
}
// 你手里攥着的消息和东西
const lmHeld = c => { if (!lmOn(c)) return { know: [], own: [] }; const s = lmOpen(c); return { know: LM.IN.filter((x, j) => s.kw[j]).map(x => ({ t: x[2], to: x[3].filter(p => lmThere(p, s.t) && s.hp[p] < 4 && (lmNode(c) || !lmDone(c))).map(p => LM.P[p][1]) })), own: LM.IT.filter((x, i) => s.it[i] === 1).map(x => x[1]) }; };

{ const next = storyNext, KEYS = ['n', 's', 'go', 'h', 'head', 'title', 'btn', 'ask', 'askPick', 'd'], fix = (c, o) => { for (const k of KEYS) if (typeof o[k] === 'string') { const t = lmSwap(c, o[k]); if (t !== o[k]) o[k] = t; } };
  storyNext = c => { const s = next(c); if (s && c.st?.w && lmOn(c) && lmDone(c) && LM.C.swap.some(([L]) => lmHas(c, lmOpen(c), L))) { fix(c, s); for (const L of [s.list, s.pick]) if (Array.isArray(L)) for (const o of L) if (!Object.isFrozen(o)) fix(c, o); } return s; }; }
