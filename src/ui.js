{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const TAU = Math.PI * 2, BONE = '#F6F2E6';
// 每一档的颜色：格子底色、格子文字、面板文字。从深蓝一路升温，过了紫、玫红、红、橙，到超特是金色，超特之上越烧越白，最后烧成冰蓝
const FILL = ['#292B31', '#2C344F', '#34437B', '#3953A8', '#3B64D8', '#457EEA', '#7074F2', '#8E5EF4', '#B74EED', '#F247A8', '#FB3D3E', '#FF8526', '#FDC42A', '#FEDF80', '#FCE9A8', '#FBF2D1', '#F8F7EE', '#E3F8FA', '#D1F7FD', '#BFF5FE', '#B0F1FF', '#A3EEFF'];
const FILL2 = ['#1E2026', '#222842', '#2A376B', '#2F4797', '#3257C5', '#3B70D7', '#6467DE', '#8152E0', '#A743DA', '#DF3C9A', '#E73134', '#ED7815', '#ECB620', '#EED176', '#ECDB9D', '#EBE3C3', '#E9E8E0', '#D5E9EB', '#C3E7ED', '#B2E5EE', '#9FE3F1', '#8BE0F4'];
const ON = ['#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000'];
const INK = ['#8C8F99', '#9198AB', '#909DC5', '#89A0DA', '#80A2F3', '#81AEFA', '#9AA0FF', '#B495FF', '#CC90FF', '#FE83C1', '#FF635F', '#FFA05C', '#FFCD53', '#FEDF80', '#FCE9A8', '#FBF2D1', '#F8F7EE', '#E3F8FA', '#D1F7FD', '#BFF5FE', '#B0F1FF', '#A3EEFF'];
// 属性和评级按档位上色。别的名字一律是灰白，特级以上才带颜色，不然满屏都是彩字
const GREY = ['#8C8E9B', '#8C8E9B', '#9DA0B0', '#B0B3C5', '#C2C6D9', '#D2D7EA', '#DEE4F5', '#EBF0FD', BONE], tint = t => typeof t === 'string' ? t : t > 8 ? INK[t] : GREY[t];
// 眼睛外面那一圈刻度
const LASH = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, q = i % 2 ? 41.5 : 38.5; return `M${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}L${(Math.cos(a) * 44).toFixed(1)} ${(Math.sin(a) * 44).toFixed(1)}`; }).join('');
// 眼睛的颜色跟着档位走，只有六眼永远是蓝的，宿傩永远是红的
const iris = (t, who = '') => /^gojo|^eyes$/.test(who) ? '#1AA7F5' : /^sukuna/.test(who) ? '#D4122B' : t > 12 ? '#F0A400' : t > 11 ? '#F2AE1C' : FILL[Math.max(4, t)];
// 几种颜色揉到一起再往深里压，压深的时候颜色跟着变浓，不发灰
const stir = (L, k) => '#' + [1, 3, 5].map(i => Math.round((sum(L.map(h => parseInt(h.slice(i, i + 2), 16))) / L.length / 255) ** 2.2 * k * 255).toString(16).padStart(2, '0')).join('');
const SPEED = [{ n: '常规', ms: 4300, hold: 1700 }, { n: '快速', ms: 1500, hold: 800 }, { n: '瞬间', ms: 0, hold: 60 }];
const HEX = ['out', 'ctl', 'cap', 'eff', 'fight', 'body'];
// RULE 是数值规则的版本号，规则改了就加一：读到旧规则的存档，直接用存档里那份完整的角色接着走
const RULE = 64, KEY = 'jujutsu-net-1', KEY4 = 'jujutsu-wheel-4', KEY3 = 'jujutsu-wheel-3', KEY1 = 'jujutsu-wheel-1';

// 这几个转盘接在上一个后面自己转，不用再点
const CHAIN = { bond: 1000, what: 700, drill: 380, study: 380, ages: 380, yield: 1100, fgrade: 900, ftype: 1300, fdmg: 1300, fdur: 1100, marks: 1100, mark: 1600, felem: 1100, fgift: 1600, forge: 300, sewmenu: 300, visit: 300, choice: 650, luck: 380, how: 260, fatal: 380 }, LINK = new Set(['bond', 'what', 'yield']);

// base 是上一个存档点，每进一个时间节点存一次；picks 是那之后的结果；hero 是刚抽完属性的样子，重走剧情从这里开始
let S = { v: 5, base: null, hero: null, id: 0, picks: [], on: false, auto: false, spd: 0 }, PAST = [];
let now, segs = [], rim = BONE, ang = 0, phase = 'ready', raf = 0, timer = 0, jump = false, landed = 0, last = '', chained = false, arena = false, deep = false, view = null;

// 点醒开始界面那只眼睛挑好的术式，只管一局。这一局已经转过术式的话，先记着留给下一局
const nextWish = { get() { try { return localStorage.getItem('jujutsu-wish') || ''; } catch { return ''; } }, set(v) { try { v ? localStorage.setItem('jujutsu-wish', v) : localStorage.removeItem('jujutsu-wish'); } catch {} }, take() { const v = this.get() || (!S.on && now?.c && now.c.tier === undefined ? S.wish : '') || undefined; this.set(''); return v; } };
const redo = () => { newChar.boon = S.on ? null : S.boon; newChar.wish = S.on ? '' : S.wish || ''; return now = replay(S.base, S.picks, S.on); };
// 记下一步再重放。这一步要是走不通就撤掉，局面留在原处，后面的操作不会跟着堵死
const advance = id => { S.picks.push(id); try { redo(); } catch (e) { S.picks.pop(); throw e; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(k === KEY ? shelve(v) : v)); } catch {} };
// 读过的章节单独放一处，走到下一章才写一回，往后每点一下只写眼下这一章。放不下就照老样子整份存
let shelf = '';
function shelve(v) {
  const B = v.base, H = B?.st?.ch; if (!H || H.length < 2) return v; const old = H.slice(0, -1), id = [v.id, old.length, hash(old.map(h => h.p.length + (h.p[h.p.length - 1]?.t || '')).join('|'))].join('.');
  if (id !== shelf) try { localStorage.setItem(KEY + '-ch', JSON.stringify({ id, ch: old })); shelf = id; } catch { shelf = ''; return v; }
  return { ...v, base: { ...B, st: { ...B.st, ch: H.slice(-1), chx: id } } };
}
// 读回来的时候拼上。对不上号的（比如另开了一个窗口）就把前面几章的字空着，别的都不受影响
function unshelve(v) {
  const st = v?.base?.st; if (!st?.chx) return v; let X = null; try { X = JSON.parse(localStorage.getItem(KEY + '-ch')); } catch {}
  const old = X?.id === st.chx ? X.ch : st.path.slice(0, Math.max(0, st.i)).map(id => ({ id, date: NODES[id].date, n: NODES[id].n, p: [] })); if (X?.id === st.chx) shelf = X.id; st.ch = [...old, ...st.ch]; delete st.chx; return v;
}
// 记录太大就从最早的丢起，免得浏览器存不下
// 剧情里每走一步都把整个角色存一份，下一步从这里接着走
const pack = () => { if (S.on && now.c.st) { S.base = snap(now.c); S.picks = []; } return { ...S, rule: RULE, at: S.on ? null : snap(now.c) }; };
const keep = () => put(KEY, pack()), keepPast = () => { while (PAST.length > 1 && JSON.stringify(PAST).length > 1.8e6) PAST.pop(); put(KEY + '-past', PAST); };
const pct = p => (p >= .9995 ? '100' : (p * 100).toFixed(p < .01 ? 2 : 1)) + '%';
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);

/* ---------- 转盘 ---------- */
// 档位打散了排：相近的两档不挨着，特级那几格也各占一方，不挤在一起
function scatter(L, salt) {
  const n = L.length; if (n < 4) return L;
  let s = hash(salt) % 2147483646 + 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, swap = (A, i, j) => { const x = A[i]; A[i] = A[j]; A[j] = x; };
  const cost = A => {
    let c = 0, a = 0; const hot = [];
    A.forEach((x, i) => {
      const y = A[(i + 1) % n], d = Math.abs(x.o.t - y.o.t);
      c += Math.max(0, 4 - d) ** 2 * (d < 2 ? 3 : 1);
      if (y.size < .05) c += Math.max(0, 3 - Math.abs(x.o.t - A[(i + 2) % n].o.t)) ** 2;
      if (x.o.t > 8) hot.push(a + x.size / 2);
      a += x.size;
    });
    if (hot.length > 1) hot.forEach((h, i) => { const gap = i + 1 < hot.length ? hot[i + 1] - h : 1 - h + hot[0]; c += (Math.max(0, .8 / hot.length - gap) * hot.length) ** 2 * 12; });
    return c;
  };
  let best = L, low = cost(L);
  for (let k = 0; k < 8; k++) {
    const A = [...L]; for (let i = n - 1; i > 0; i--) swap(A, i, Math.floor(rnd() * (i + 1)));
    let c = cost(A);
    for (let q = 0; q < 160; q++) { const i = Math.floor(rnd() * n), j = Math.floor(rnd() * n); swap(A, i, j); const d = cost(A); if (d <= c) c = d; else swap(A, i, j); }
    if (c < low) { low = c; best = A; }
  }
  return best;
}
// 一个结果只占一整块，块有多宽概率就有多大。属性和对手按档位打散，其他的大块小块错开，颜色一样的尽量不挨着
// 鸿运当头去掉最差的三档，天道偏心把一级以上的格子放大一倍
const bend = st => { const L = S.luck; if (!L || S.on || !st.stat || st.key === 'over') return st.list; let l = st.list; if (L.trim > 0) l = l.filter(o => o.t > 3); if (L.bias > 0) l = l.map(o => o.t > 6 ? { ...o, w: o.w * 2 } : o); return l.length ? l : st.list; };
function slice(st) {
  const list = bend(st), W = sum(list.map(o => o.w)); let L = list.map(o => ({ o, size: o.w / W }));
  if (st.stat || st.key === 'foe') L = scatter(L, st.key);
  else {
    const q = [...L].sort((a, b) => b.size - a.size); L = [];
    while (q.length) { const pv = L[L.length - 1], pool = L.length % 2 ? [...q].reverse() : q, s = pool.find(x => !pv || x.o.t !== pv.o.t) || pool[0]; q.splice(q.indexOf(s), 1); L.push(s); }
  }
  let a = 0;
  L.forEach((s, i) => { s.a = a; a += s.size; s.b = a; const p = L[i - 1]; s.alt = p && p.o.t === s.o.t ? !p.alt : false; });
  rim = BONE;
  return L;
}
function draw(cv = $('disc'), segs_ = segs) {
  const D = $('disc').clientWidth, k = Math.min(3, devicePixelRatio || 1), R = D / 2;
  if (!D) return;
  cv.width = cv.height = Math.round(D * k);
  const g = cv.getContext('2d'); g.scale(k, k); g.translate(R, R); g.rotate(-Math.PI / 2);
  const ring = R * .885, r1 = R * .825, r0 = R * .25, u = R / 190;
  // 八个握柄
  g.fillStyle = rim; g.strokeStyle = '#000'; g.lineJoin = 'round';
  for (let i = 0; i < 8; i++) {
    const q = i * TAU / 8, grip = new Path2D();
    grip.rect(ring - 4, -4 * u, 12 * u, 8 * u); grip.moveTo(R * .95 + 8 * u, 0); grip.ellipse(R * .95, 0, 8 * u, 7.5 * u, 0, 0, TAU); grip.rect(R * .985 - 2 * u, -2.2 * u, 4.4 * u, 4.4 * u);
    g.save(); g.rotate(q); g.lineWidth = 4.4 * u; g.stroke(grip); g.fill(grip); g.restore();
  }
  g.beginPath(); g.arc(0, 0, ring, 0, TAU); g.fill(); g.lineWidth = 3 * u; g.stroke();
  g.fillStyle = '#000';
  for (let i = 0; i < 56; i++) { const t = i / 56 * TAU, big = i % 7 === 0; g.beginPath(); g.arc(Math.cos(t) * R * .856, Math.sin(t) * R * .856, (big ? 3.4 : 1.2) * u, 0, TAU); g.fill(); }
  g.beginPath(); g.arc(0, 0, r1 + 1.5 * u, 0, TAU); g.fill();
  // 格子
  for (const s of segs_) {
    g.beginPath(); g.arc(0, 0, r1, s.a * TAU, s.b * TAU); g.arc(0, 0, r0, s.b * TAU, s.a * TAU, true); g.closePath();
    g.fillStyle = (s.alt ? FILL2 : FILL)[s.o.t]; g.fill();
    if (segs_.length > 1) { g.lineWidth = Math.min(1.6 * u, s.size * TAU * R * .12); g.stroke(); }
  }
  // 字竖着排，转到指针下面时刚好是正的。太宽的块隔一段再写一遍，免得名字转到看不见的地方
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const cap = (segs_.length < 5 ? 32 : segs_.length < 9 ? 25 : 21) * u;
  for (const s of segs_) {
    const num = String(s.o.val || s.o.mark || ''), txt = [...(s.o.s || s.o.n).replace(/·/g, '')], n = txt.length + (num ? 1 : 0), k = s.size > .27 ? Math.round(s.size / .17) : 1, arc = s.size / k * TAU;
    let f = 0;
    for (let x = cap; x >= 8.5; x -= .5) if (n * x * 1.07 + 13 * u <= r1 - r0 && (r1 - 7 * u - (n - .5) * x * 1.07) * arc >= x * 1.1) { f = x; break; }
    if (!f) continue;
    const face = x => g.font = `900 ${x}px Stamp,"Songti SC","Noto Serif SC",serif`, nf = num ? Math.min(f, (r1 - 7 * u - f * .55) * arc * .92 / (num.length * (s.o.val ? .6 : 1.02))) : 0;
    g.fillStyle = ON[s.o.t];
    for (let j = 0; j < k; j++) {
      g.save(); g.rotate((s.a + (j + .5) / k * s.size) * TAU);
      const at = (ch, i) => { g.save(); g.translate(r1 - 7 * u - (i + .5) * f * 1.07, 0); g.rotate(Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); };
      if (nf >= 8) { face(nf); at(num, 0); }
      face(f); txt.forEach((ch, i) => at(ch, i + (num ? 1 : 0)));
      g.restore();
    }
  }
}
// 一圈里从 a 到 b 的那一块，半径 100 的坐标，正上方是起点
const slab = (a, b) => { const P = (q, r) => { const t = (q - .25) * TAU; return `${(Math.cos(t) * r).toFixed(2)} ${(Math.sin(t) * r).toFixed(2)}`; }, m = (a + b) / 2, big = (b - a) / 2 > .5 ? 1 : 0; return `M${P(a, 82.5)}A82.5 82.5 0 ${big} 1 ${P(m, 82.5)}A82.5 82.5 0 ${big} 1 ${P(b, 82.5)}L${P(b, 25)}A25 25 0 ${big} 0 ${P(m, 25)}A25 25 0 ${big} 0 ${P(a, 25)}Z`; };
function mark1(hi, soft) {
  const m = $('mark'); m.classList.toggle('on', !!hi); if (!hi) return;
  m.style.transform = `rotate(${ang}deg)`; m.innerHTML = (!soft && hi.b - hi.a < .999 ? `<path d="${slab(hi.b, hi.a + 1)}" fill-opacity=".66"/>` : '') + `<path d="${slab(hi.a, hi.b)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
}
// 停下以后先把下一个盘画好放着，点下去直接换上
let spare = null;
function prep() { const st = now.step; if (!st || st.card || st.key === 'act' || arena || phase !== 'done') return; const L = slice(st), cv = document.createElement('canvas'); draw(cv, L); spare = { st, L, cv }; }
function change() { const q = spare; spare = null; if (q?.st === now.step && q.cv.width) { segs = q.L; const d = $('disc'); d.width = d.height = q.cv.width; d.getContext('2d').drawImage(q.cv, 0, 0); } else { segs = slice(now.step); draw(); } mark1(null); }
const under = () => { const u = ((-ang / 360) % 1 + 1) % 1; return segs.find(s => u < s.b) || segs[segs.length - 1]; };
const roll = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; };

// 先快后慢的那条曲线。系统照它转，脚本照同一条曲线算出转到哪了
const EASE = [.28, .94, .53, 1];
const eased = p => { const [a, b, c, d] = EASE, X = t => ((1 + 3 * a - 3 * c) * t + 3 * c - 6 * a) * t * t + 3 * a * t, Y = t => ((1 + 3 * b - 3 * d) * t + 3 * d - 6 * b) * t * t + 3 * b * t; let l = 0, h = 1, t = p; for (let i = 0; i < 22; i++) { X(t) < p ? l = t : h = t; t = (l + h) / 2; } return Y(t); };
// 指针被一颗颗钉子拨开的动作，先整段算好
const wiggle = (from, to, ms) => { const n = Math.max(2, Math.min(260, Math.round(ms / 16.7))), L = []; let d = 0, k = Math.floor(from / (360 / 56)); for (let i = 0; i <= n; i++) { const q = Math.floor((from + (to - from) * eased(i / n)) / (360 / 56)); if (q !== k) { k = q; d = -15; } d *= .84; L.push({ transform: `rotate(${i < n ? d.toFixed(2) : 0}deg)` }); } return L; };
let halt = () => {};
// aim 是自己选的那一格，没有就随机停
function spin(aim, own) {
  const st = now.step, ms = calm.matches ? 0 : aim ? Math.min(900, SPEED[S.spd].ms) : SPEED[S.spd].ms * (st.ms || 1), from = ang = ang % 360, disc = $('disc');
  const to = aim ? 720 - (aim.a + aim.b) * 180 : 360 * (ms > 2000 ? 6 : ms > 1200 ? 4 : 3) + roll() * 360;
  halt(); naming = null; set('spin'); $('luck').hidden = true; jump = false; panel(); mark1(null); $('cast').className = '';
  $('ask').textContent = own ? '你选了' : st.title; $('go').textContent = '跳过';
  if (!own && !linked(st)) say(st.ask ? [{ t: st.ask }] : now.c.st?.say || []);
  let cur = null, seen = -1e9, over = 0, A = [];
  halt = () => { over = 1; cancelAnimationFrame(raf); A.forEach(a => a.cancel()); };
  const stop = () => { if (over) return; ang = to; disc.style.transform = `rotate(${to}deg)`; halt(); const s = aim || under(); land(st, s, own || s.o, !!own); };
  if (!ms || !disc.animate) return stop();
  A = [disc.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: `cubic-bezier(${EASE})`, fill: 'forwards' }), $('pin').animate(wiggle(from, to, ms), ms)]; A[0].onfinish = stop;
  // 名字一秒换十几次就够看了，面板等慢下来再跟着变，省下来的力气留给转盘
  const look = t => {
    if (over) return; if (jump) return stop(); const p = Math.min(1, (+A[0].currentTime || 0) / ms); ang = from + (to - from) * eased(p); const s = under();
    if (s !== cur && t - seen > 75) { cur = s; seen = t; word(tag(s.o), st.stat ? INK[s.o.t] : s.o.t); if (p > .3) live(st, s.o); }
    raf = requestAnimationFrame(look);
  };
  raf = requestAnimationFrame(look);
}
const linked = st => chained && LINK.has(st.key);
// 招式后面跟着它的数值，练的东西后面跟着涨哪一项
const tag = o => o.val || o.mark ? `${o.n} ${o.val || o.mark}` : o.n;
const flashy = () => SPEED[S.spd].ms && !calm.matches;
// 结果落定。s 是停下的那一格，自己选的事不在转盘上时是 null
function land(st, s, o, own) {
  if (st.key === 'bout') return ruled(st, s, o);
  const had = now.c.st?.flags.length || 0, at = now.c.log.length, more = !own && linked(st), t = o.t || 5;
  undo = own ? null : { base: S.base, picks: [...S.picks], luck: { ...S.luck }, title: st.title };
  if (!S.on && st.stat && st.key !== 'over' && S.luck) { if (S.luck.trim > 0) S.luck.trim--; if (S.luck.bias > 0) S.luck.bias--; }
  advance(own ? '!' + o.id : o.id); last = st.key; if (!now.step) undo = null;
  const c = now.c, next = now.step, l = S.on ? null : c.log[at], tail = c.log[c.log.length - 1];
  if (!next) S.on ? sealTale() : sealHero();
  keep(); if (st.key === 'era') place(); set('done'); landed = performance.now(); mark1(s); panel(); paint(c, st); realm(); clearTimeout(land.t); land.t = setTimeout(prep, 90);
  $('hub').style.color = iris(t);
  // 抽到的档次里只有一个术式时会直接给出，这里就显示那个术式
  const x = !S.on && tail !== l && /art$/.test(tail.key) ? tail.o : o;
  $('ask').textContent = own ? '你选了' : (x === o ? st.title : `抽中${o.n}`) + (S.on ? '' : `，概率 ${pct(s.size)}`); word(x.go || tag(x), st.stat ? INK[x.t || t] : x.t || t); $('sr').textContent = tag(x);
  const text = S.on ? c.st.say : [{ t: tellOf(x, c) }, ...(l.shift ? [{ t: l.shift, k: 'up' }] : [])];
  if (text.length || own || st.key === 'meet') say(text, more);
  // 对手定下来就开打
  const link = next && (next.key === 'act' ? 1100 : next.chain ?? CHAIN[next.key]), flag = S.on && c.st.flags.length > had; chained = !!link;
  $('go').textContent = link ? '跳过' : next ? (S.on ? next.btn : '下一抽') : S.on ? '看结局' : '看评定';
  charms();
  if (flashy() && (o.id === 'g6' || st.key === 'fname')) { unfold('', o.id === 'g6' ? '神兵' : o.n, o.id === 'g6' ? '炉子里炼出了' : '神兵出世'); quake(); }
  if (st.key === 'dname') $('toys').classList.add('on');
  if (flashy() && next?.key !== 'act' && (flag || t >= 10 && !['foe', 'who'].includes(st.key))) burst(flag ? 12 : t);
  // 去调伏魔虚罗也得先把咒词念一遍
  if (link && next.key === 'act' && c.st.ev?.rite === 'mahoraga' && flashy()) timer = setTimeout(() => chant(() => { if (phase === 'done') press(); }), 700);
  else if (link) timer = setTimeout(press, SPEED[S.spd].ms ? link * [1, .55][S.spd] : 30);
  else if (S.auto) timer = setTimeout(press, S.on ? pause() : SPEED[S.spd].hold + (t >= 10 && S.spd < 2 ? 700 : 0) + (l?.shift && S.spd < 2 ? 900 : 0));
}
// 抽完属性、走完剧情各存一次档，也记进记录
function sealHero() { S.hero = S.base = snap(now.c); S.picks = []; S.id = Date.now(); PAST = [{ id: S.id, h: S.hero, b: null }, ...PAST].slice(0, 60); keepPast(); }
// 没打完的这一局也记着：停在哪里、长成了什么样，随时能接着走
function park() {
  if (!S.on || !now.c.st || now.c.st.end) return;
  let r = PAST.find(r => r.id === S.id);
  if (!r) { r = { id: S.id = Date.now(), h: S.hero, b: null }; PAST = [r, ...PAST].slice(0, 60); }
  r.p = snap(now.c); r.rule = RULE; r.luck = S.luck; keepPast();
}
function sealTale() { S.base = snap(now.c); S.picks = []; const o = PAST.find(r => r.id === S.id); if (o) { o.b = S.base; delete o.p; } else PAST = [{ id: S.id, h: S.hero, b: S.base }, ...PAST].slice(0, 60); keepPast(); }
// 自动模式按字数留出看的时间
const pause = () => S.spd === 2 ? 60 : (1300 + $('tell').textContent.length * 62) * [1, .5][S.spd];
function say(list, more, max = 9) {
  const box = $('tell'); if (!more) box.textContent = '';
  for (const n of list) { const p = document.createElement('p'); p.textContent = n.t; if (n.k) p.className = n.k; box.append(p); }
  while (box.childNodes.length > max) box.firstChild.remove();
}
// 抽到术式的时候说一声它擅长打一个还是打一群
const reachOf = id => { const L = [...(MOVES[id] || []), ...(id === 'amber' ? BEAST : [])], w = L.filter(m => WIDE.has(m[0])).length; return !L.length ? '' : !w ? '招式都是冲着一个人去的。' : w === L.length ? '每一招都打得到一群人。' : w * 2 > L.length ? '打一群人比打一个人更拿手。' : '单打和群攻的招都有。'; };
// 咒灵抽到幻兽琥珀，规矩和人不一样
const tellOf = (o, c) => (o.by ? `${o.d}（${o.by}）` : o.d) + (ARTX[o.id]?.t || '') + (o.by && !ARTX[o.id]?.t ? reachOf(o.id) : '') + (o.id === 'amber' && c?.kind?.id === 'curse' ? '不过你是咒灵，身体垮了还能再长回来，想开几次就开几次。' : '');
// 手点：换盘途中、刚停下的一瞬间不响应，免得把下一抽也点掉
function tap() { if (phase === 'swap' || (phase === 'done' || phase === 'card') && performance.now() - landed < 260) return; press(); }
function press() {
  if (phase === 'swap') return;
  clearTimeout(timer);
  if (naming) return settled();
  if (phase === 'spin') { jump = true; return; }
  if (phase === 'play') { jump = true; return curtain(); }
  if (booning()) return endow();
  if (phase === 'pick') return now.step.key === 'act' ? choose(now.step.best()) : spin();
  if (phase === 'end') return S.on ? fresh() : begin();
  if (phase === 'done' && last === 'bout') return perform(now.c.st.fight.s0, now.c.st.fight.log);
  if (now.step?.key === 'bout') return phase === 'ready' ? spin() : bout();
  if (!now.step) return ending(true);
  if (now.step.card) return card();
  if (now.step.key === 'act') { const f = now.c.st.fight; $('pick').className = ''; return phase === 'done' && last !== 'act' && f.log.length ? perform(f.s0, f.log) : offer(); }
  const ask = now.step.pick && !S.auto;
  if (phase === 'ready') return ask ? offer() : spin();
  const go = () => { change(); $('wheel').classList.remove('swap'); fall(); ask ? offer() : spin(); };
  if (!SPEED[S.spd].ms || calm.matches || phase === 'card') return go();
  // 换盘的一瞬间收起重转和指定，不然点下去拿到的还是上一个盘的格子
  phase = 'swap'; $('luck').hidden = true; $('wheel').classList.add('swap'); timer = setTimeout(go, chained ? 90 : 150);
}
// 关键节点停下来让你自己挑，不想挑就交给转盘
function offer() {
  const st = now.step, box = $('pick');
  if (st.key === 'act') return arms();
  const was = arena; set('pick'); panel(); if (was && !arena) paint(now.c); fall(); chained = false; $('cast').className = ''; $('hub').style.color = '';
  $('ask').textContent = '你来选'; word(st.head || (S.on ? here(now.c).n : st.title), 8); say([{ t: st.askPick }]); $('go').textContent = '交给转盘';
  if (st.key === 'order') return queue();
  box.className = st.dense ? 'dense' : '';
  const c = now.c, em = t => `<em class="em" style="color:${INK[t]}">${TIER[t]}</em>`;
  box.innerHTML = st.pick.map((o, i) => {
    const q = S.on ? rival(c, o.ev || o) : null, h = o.h || o.date || '';
    return `<button data-i="${i}">${o.where ? `<span class="where">${o.where}</span>` : ''}${q?.risk > 1 ? `<span class="risk">${q.risk > 2 ? '九死一生' : '可能会死'}</span>` : ''}<b>${esc(o.go || o.n)}</b><small>${q ? `${q.more ? `${'零一两三四五六七八九'[q.more] || q.more}个对手里挑　${em(q.lo)}${q.hi > q.lo ? '到' + em(q.hi) : ''}` : `对上${esc(q.n)}　${em(q.t)}`}${q.sneak ? '　偷袭' : ''}${h ? '　' + esc(h) : ''}` : st.key === 'foe' ? em(o.t) : esc(h)}</small></button>`;
  }).join('');
  if (st.clock) box.insertAdjacentHTML('afterbegin', `<div class="clock"><ol>${NIGHT_S.map((t, i) => `<li class="${i < st.clock.k ? 'past' : i === st.clock.k ? 'now' : ''}">${t}</li>`).join('')}</ol><p>你在${st.clock.at}${st.clock.f ? '，' + st.clock.f : ''}</p></div>`);
}
// 打宿傩的出场顺序：点谁就排到谁后面，也能用箭头一格一格挪
function queue(to) {
  const L = now.step.pick, at = queue.at = to ?? L.indexOf(L.reduce((a, b) => b.w > a.w ? b : a)), q = queueOf(now.c)[at], pals = matesOf(now.c, L[at], L[at].foe).map(a => WHO[a.id].n), mate = new Set(pals), row = [0, 1, 1, 2, 3, 4, 6][at];
  const R = lineNames(now.c).map((n, i) => `<button data-to="${at === [2, 3, 4, 5, 6, 6][i] && i < 1 ? 1 : [2, 3, 4, 5, 6, 6][i]}" class="${i < row ? 'gone' : ''}${mate.has(n) ? ' mate' : ''}"><b>${n}</b><small>${mate.has(n) ? '和你一起打' : i < row ? '先上' : ''}</small></button>`);
  R.splice(row, 0, `<div class="me"><b>你</b><small>${q.s}上</small><button data-to="${at - 1}" aria-label="往前挪"${at ? '' : ' disabled'}>▲</button><button data-to="${at + 1}" aria-label="往后挪"${at < 6 ? '' : ' disabled'}>▼</button></div>`);
  const bar = v => `<s><i style="width:${v}%"></i></s>`;
  $('pick').className = 'queue'; $('pick').innerHTML = `<div class="line">${R.join('')}</div><div class="left"><span>${q.then ? `轮到你时，十影宿傩剩${q.left}%血，后面还有原身` : `轮到你时，原身宿傩剩${q.left}%血`}</span>${q.then ? `<div class="two">${bar(q.left)}${bar(q.then)}</div>` : bar(q.left)}<small>${esc(q.say)}${pals.length ? pals.join('和') + '跟你一起上。' : at ? '' : '没有人帮你。'}</small></div><button data-i="${at}" class="all"><b>就排在这里</b></button>`;
}
/* ---------- 打斗 ---------- */
// 轮到你了：上面写着对手接下来要放什么，下面是眼下能出的招
const TABS = ['术式', '拳脚', '辅助', '队友', '咒具'];
function arms() {
  deck.inspect=false;deck.placing=null;
  const st = now.step, c = now.c, f = c.st.fight, box = $('pick'), p = st.plan, first = last !== 'act', crowdy = f.foes.filter(u => !u.off).length > 1 || f.pals.some(p => p.hp > 0), heat = f.amber + (f.scale || 0), got = arms.lvl, src = f.amber > (arms.amb || 0) ? 'amber' : 'scale'; clearTimeout(timer); arms.lvl = heat; arms.amb = f.amber;
  last = 'act'; focus = -1; set('pick'); chained = false; $('cast').className = ''; panel(); paint(c); realm(); fall();
  $('ask').textContent = (f.chooseRecall?'咒力不足，请收回式神 · ':packOf(f).length?'维持 '+shadowBill(kit(now.c),f)+'/轮 · ':'')+`剩${apLeft(f)}行动点，` + (p.delayed ? p.nm+' → '+p.to+' · 下轮末喷发' : p.moving ? p.nm+' · '+(p.to?'目标'+p.to:'待命') : p.through ? p.nm + ' · ' + p.through : p.call ? `${crowdy ? p.nm : '对手'}要叫出` : crowdy ? `${p.nm}${p.to ? (p.all && p.to === '你' && f.pals.some(p => p.hp > 0) ? '要对范围内目标' : `要对${p.to}`) + '放' : '要'}` : p.miss ? '不可侵将拦截' : '对手要放'); word(p.val ? `${p.n} ${p.val}` : p.n, p.dom ? 12 : 10); $('go').textContent = '替我出招';
  if (!c.st.fresh) { const L = f.log.filter(e => e.by && e.k !== 'tick').slice(-2).map(e => brief(c, e)); const told = new Set(f.log.map(e => e.line)), more = c.st.say.filter(x => !told.has(x.t)); say(L.length ? [...more.slice(-1), ...L].slice(-2) : c.st.say.slice(-2)); }
  // 头一回碰上好几个对手，说一声怎么选人
  if (f.foes.filter(u => !u.off).length > 1 && !S.taught) { S.taught = 1; say([{ t: '点地图上的敌人切换攻击目标。' }], 1, 2); keep(); }
  arms.fresh = new Set(first || !(heat > got) ? [] : st.pick.filter(o => !o.off && o.val && o.g !== 3 && !(o.k === 'amber' && f.amber)).map(o => o.id)); if(first){arms.tab=0;arms.seen=new Set()}
  arms.seen ||= new Set();
  for(const o of st.pick)if(Number.isInteger(o.g))arms.seen.add(o.g);
  if(first || !fieldUnits(f).some(a=>a.key===deck.mover))deck.mover='me';
  if(first)deck.fold=false;
  deck.domainPower={}; deck.ritual = 0; box.className = 'moves'; deck();
  if (first && f.r === 1 && !f.last) document.querySelectorAll('#duo .foe,#duo .pal').forEach((x, i) => { x.style.setProperty('--k', pace() || 1); x.style.setProperty('--d', i * 90 + 'ms'); enterAs(x, x.classList.contains('foe') ? 'in-foe' : 'in-dash', 1100); });
  $('sr').textContent = `轮到你出招，${p.nm}接下来要放${p.n}`;
  if (S.auto) timer = setTimeout(press, [1100, 500, 40][S.spd]);
}
// 换一个人打
function aimAtFoe(i) {
  const f = now.c.st?.fight; if (phase !== 'pick' || now.step?.key !== 'act' || !f || f.at === i || !(f.foes[i]?.hp > 0)) return;
  clearTimeout(timer); f.at = i; keep(); redo(); panel(); paint(now.c); deck();
}
// 招式牌：右上角是咒力，左下角是数值和打几个人，右下角是附带的效果。招多的时候分页，免得往下翻
function chooseSpawn(id,name,count){
  clearTimeout(timer);
  deck.placing={id,name,count,spots:[]};deck.fold=false;deck.mover='me';deck();
  $('stage').scrollIntoView({block:'start',behavior:'instant'});
}
// 视觉底盘：100 绘图单位对应一格。危险区在头像下面，按键在上面。
const gridN=boardSize*100;
const gridPoint=i=>[100*(i%boardSize)+50,100*Math.floor(i/boardSize)+50];
const boardArt=(()=>{
  let lines='',nodes='',edge='';
  const N=gridN;
  for(let i=0;i<=N;i+=100){
    if(i&&i<N)lines+='M'+i+' 0V'+N+'M0 '+i+'H'+N;
    for(let j=0;j<=N;j+=100){
      nodes+='<g transform="translate('+i+' '+j+')"><path d="M-9 0H9M0 -9V9" stroke="#aed0e5" stroke-width=".9" opacity=".7"/><path d="M0 -3 3 0 0 3 -3 0Z" fill="#dae8f3" stroke="#0e152a"/></g>';
    }
  }
  for(let j=0;j<4;j++){
    edge+='<g transform="rotate('+90*j+' '+N/2+' '+N/2+')">';
    for(let n=50;n<N;n+=100)edge+='<path d="M'+(n-12)+' 0h24m-12 0v4" stroke="#b8c8d3"/>';
    edge+='<path d="M35 -3H-3V35" fill="none" stroke="#ebdebb" stroke-width="2"/><path d="M2 18V2H18ZM-3 -9 3 -3 -3 3 -9 -3Z" fill="#f0dfba"/><path d="M24 1h15M1 24v15" stroke="#e6cea4"/></g>';
  }
  return '<path d="'+lines+'" stroke="#080d17" stroke-width="2" opacity=".52"/><path d="'+lines+'" stroke="#bccde4" stroke-width=".9" opacity=".5"/><rect width="'+N+'" height="'+N+'" stroke="#adbfcc" stroke-opacity=".65" stroke-width="1.2"/>'+nodes+edge;
})();
function craterArt(m,r,j){
  const [x,y]=gridPoint(m.cell),enemy=m.by==='foe',due=m.due===r;
  const ink=m.vent?'#ff872b':enemy?'#ff5141':'#ffc65a',edge=enemy?'#ff976b':'#ffe388';
  const cells=battleTiles.filter(i=>inStrike(m,i)).map(gridPoint);
  const X=cells.map(p=>p[0]),Y=cells.map(p=>p[1]);
  const l=Math.min(...X)-48,t=Math.min(...Y)-48,w=Math.max(...X)-l+48,h=Math.max(...Y)-t+48;
  const id='strike-'+j;
  const spikes=Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+')"><path d="M-4 -146 0 -156 4 -146 0 -140Z" fill="currentColor"/><path d="M0 -139v9M12 -138v4M24 -136v4M36 -134v6M48 -130v4M60 -125v4"/></g>').join('');
  const bars=Array.from({length:4},(_,i)=>{
    const length=i%2?h:w;
    let marks='';
    for(let n=16;n<length-15;n+=17)marks+='M'+n+' 2l-5 6';
    return '<g transform="translate('+(i===1||i===2?w:0)+' '+(i>=2?h:0)+') rotate('+i*90+')"><path d="'+marks+'" stroke="currentColor" stroke-width="3" opacity=".65"/><path d="M24 0H0V24" stroke="'+edge+'" stroke-width="3"/></g>';
  }).join('');
  return `<defs>
    <clipPath id="${id}-clip"><rect x="${l}" y="${t}" width="${w}" height="${h}"/></clipPath>
    <radialGradient id="${id}-heat"><stop stop-color="${ink}" stop-opacity=".47"/><stop offset=".5" stop-color="${ink}" stop-opacity=".14"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>
    </defs>
    <g clip-path="url(#${id}-clip)" color="${ink}" class="impact-zone${due?' imminent':''}">
      <rect x="${l}" y="${t}" width="${w}" height="${h}" fill="${enemy?'#b41a17':'#b18120'}" opacity="${due ? .32 : .19}"/>
      <g transform="translate(${x} ${y})">
        <circle r="306" fill="url(#${id}-heat)"/>
        <g opacity=".65" stroke="currentColor">
          <circle r="146"/><circle r="135" stroke-dasharray="49 4 3 4" stroke-width="1.5"/>
          <circle r="107" stroke-dasharray="1 6" stroke-width="1.3"/>${spikes}
          <path d="M0 -132 114 66H-114ZM0 132 114 -66H-114Z" opacity=".53"/>
        </g>
        <circle r="64" stroke="${edge}" stroke-dasharray="19 14" opacity=".72"/>
        <circle r="53" stroke="currentColor" stroke-width="2.5" class="impact-pulse"/>
      </g>
      <g transform="translate(${l} ${t})">
        <rect width="${w}" height="${h}" stroke="currentColor" stroke-width="15" opacity=".14"/>
        <rect width="${w}" height="${h}" stroke="currentColor" stroke-width="4"/>${bars}
      </g>
    </g>`;
}
function paintBattleTiles(stage,grid,danger,round){
  let art=stage.querySelector('.board-ink');
  if(!art){
    art=document.createElement('div');art.className='board-ink';art.setAttribute('aria-hidden','true');
    stage.insertBefore(art,$('duo'));
  }
  art.hidden=!grid;
  if(!grid)return;
  const key=JSON.stringify(danger.map(m=>[m.cell,m.by,m.due===round]));
  if(art.dataset.stamp===key)return;
  art.dataset.stamp=key;
  art.innerHTML='<svg viewBox="0 0 '+gridN+' '+gridN+'" fill="none" aria-hidden="true">'+
    danger.map((m,j)=>craterArt(m,round,j)).join('')+'<g class="street-grid">'+boardArt+'</g></svg>';
}
function stepGlyph(from,to){
  const [x,y]=gridPoint(from),[u,v]=gridPoint(to);
  const angle=Math.atan2(v-y,u-x)*180/Math.PI+90;
  return `<svg class="step-glyph" aria-hidden="true" viewBox="-24 -24 48 48">
    <g transform="rotate(${angle})">
      <path d="M0 -21 20 0 0 21 -20 0Z" fill="#041528" fill-opacity=".75" stroke="currentColor" stroke-opacity=".54"/>
      <path d="M-14 -7 0 -21 14 -7M-5 16 0 21 5 16" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M0 -13 10 6 0 1 -10 6Z" fill="currentColor"/>
      <path d="M0 4 3 7 0 10 -3 7Z" fill="currentColor" opacity=".76"/>
    </g></svg>`;
}
const gateGlyph='<svg class="gate-glyph" aria-hidden="true" viewBox="-42 -42 84 84"><circle r="36" fill="#04171d" fill-opacity=".94"/><g fill="none" stroke="currentColor"><circle r="33" stroke-width="1.2"/><circle class="gate-orbit" r="29" stroke-dasharray="18 4 2 4" stroke-width="2"/><path d="M-10 -30 0 -40 10 -30M-10 30 0 40 10 30M-30 -10 -40 0 -30 10M30 -10 40 0 30 10" stroke-width="2.8"/></g></svg>';
const markerGlyph='<svg class="focus-marks" aria-hidden="true" viewBox="0 0 100 100"><path d="M4 23V10L10 4H23M77 4H90L96 10V23M96 77V90L90 96H77M23 96H10L4 90V77" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M39 3H61L50 10Z" fill="currentColor"/></svg>';
let battleHints=true;
try{battleHints=localStorage.getItem('duels12-intents')!=='off'}catch{}
const predictedTurns=new WeakMap();
function intentPanel(f,bar){
  const map=$('stage').querySelector('.tactics'),grid=map?.querySelector('.squares');
  delete deck.intent;
  if(deck.placing)return;
  const panel=document.createElement('div');
  panel.className='intent-sheet';
  panel.innerHTML=`<style>
  #pick .intent-sheet{flex:1 0 100%;min-width:0;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:5px 8px;border-top:1px solid #635352;padding:7px 0 2px}
  #pick .intent-sheet button{width:auto;min-height:38px;margin:0;padding:5px 9px;line-height:1.35;font-size:13px;white-space:nowrap;border:1px solid #544441;color:#eee2d6;background:#211e20;border-radius:2px}
  #pick .intent-sheet button[aria-pressed=true]{border-color:#fa8976;color:#ffdfce;background:#432320}
  #pick .intent-sheet .intent-toggle{font-weight:800;border-left:3px solid #fb7b64}
  #pick .intent-rail{display:flex;gap:5px;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#b4574d transparent}
  #pick .intent-rail button{flex:none;text-align:left}
  #pick .intent-rail b{color:#ff9a82;margin-right:6px}
  #pick .intent-rail small{display:block;font-size:11px;color:#ddd0c8}
  #pick .intent-sheet output{grid-column:1/-1;color:#e0c7bb;font-size:12px;line-height:1.45}
  #stage .enemy-trace{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:visible}
  #stage .squares:has(.own-zone) .enemy-trace{opacity:.14}
  #stage .squares:has(.enemy-trace) .land.red{display:none}
  </style><button type="button" class="intent-toggle" aria-pressed="${battleHints}">敌情 · ${battleHints?'开':'关'}</button><div class="intent-rail"></div><output aria-live="polite"></output>`;
  bar.append(panel);
  const toggle=panel.querySelector('button'),rail=panel.querySelector('.intent-rail'),note=panel.querySelector('output');
  toggle.onclick=e=>{e.stopPropagation();battleHints=!battleHints;try{localStorage.setItem('duels12-intents',battleHints?'on':'off')}catch{}deck()};
  if(!battleHints){rail.textContent='开启查看整轮行动';return}
  if(!predictedTurns.has(now.step))predictedTurns.set(now.step,{list:forecastRound(kit(now.c),f),at:0});
  const state=predictedTurns.get(now.step),list=state.list;
  if(!list.length){rail.textContent='本轮没有后续敌方行动';return}
  const point=j=>[50+100*(j%6),50+100*Math.floor(j/6)];
  const select=i=>{
    state.at=i;
    const action=deck.intent=list[i];
    Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    const hurt=sum(list.map(a=>a.hurt||0));
    note.textContent=[action.path.length>1?'移动 '+(action.path.length-1)+' 格':action.path.length?'原地':'',action.range,
      hurt?(hurt>=f.hp?'有致命风险':'直伤预计 '+hurt):'', '按现在结束行动推演，出招后重算'].filter(Boolean).join(' · ');
    if(!grid)return;
    grid.querySelector('.enemy-trace')?.remove();
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','enemy-trace');svg.setAttribute('viewBox','0 0 600 600');svg.setAttribute('aria-hidden','true');
    let ink='';
    for(const j of [...list.keys()].sort((a,b)=>Number(a===i)-Number(b===i))){
      const a=list[j],p=a.path,focus=i===j;
      if(!p.length||p.length===1&&!focus)continue;
      const [x,y]=point(p.at(-1)),color=focus?'#ffbe82':'#ff827e';
      ink+='<g opacity="'+(focus?1:.62)+'">';
      if(p.length>1){
        const pts=p.map(point).join(' '),[tx,ty]=point(p.at(-2)),ang=Math.atan2(y-ty,x-tx)*180/Math.PI;
        ink+='<polyline points="'+pts+'" fill="none" stroke="#170f16" stroke-width="10" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-dasharray="11 5" stroke-linejoin="round"/><path transform="translate('+x+' '+y+') rotate('+ang+')" d="M0 0L-25 -13L-18 0L-25 13Z" fill="'+color+'" stroke="#271319" stroke-width="3"/>';
      }
      ink+='<circle cx="'+(x+29)+'" cy="'+(y-29)+'" r="16" fill="#341419" stroke="'+color+'" stroke-width="3"/><text x="'+(x+29)+'" y="'+(y-21)+'" text-anchor="middle" font-size="23" font-weight="900" fill="#fff">'+(j+1)+'</text></g>';
    }
    if(action.aimCell!=null){const [x,y]=point(action.aimCell);ink+='<circle cx="'+x+'" cy="'+y+'" r="42" stroke="#ff6859" stroke-width="5" stroke-dasharray="38 28" fill="none"/>'}
    svg.innerHTML=ink;grid.append(svg);showCastZone();
  };
  list.forEach((a,i)=>{
    const b=document.createElement('button');b.type='button';
    b.innerHTML='<b>'+(i+1)+'</b>'+esc(a.n)+'<small>'+esc(a.nm)+(a.to?' → '+esc(a.to):'')+'</small>';
    b.onclick=e=>{e.stopPropagation();if(!grid){deck.fold=false;state.at=i;deck();return}select(i)};
    rail.append(b);
  });
  if(grid&&deck.mover==='me'&&list.some(a=>a.hurt)&&!f.apCharge){
    const help=document.createElement('button');
    help.type='button';help.textContent='帮我躲';help.style.cssText='grid-column:1;grid-row:2;color:#94eed3;border-color:#468778';
    note.style.gridColumn='2';panel.append(help);
    help.onclick=e=>{
      e.stopPropagation();
      if(!('safe' in state))state.safe=saferStep(kit(now.c),f,list);
      const a=state.safe;
      if(!a){note.textContent='当前没有预计能减少直伤的免费走位。';return}
      const tile=grid.querySelectorAll('.square')[a.cell];
      if(!tile?.dataset.step)return;
      tile.style.boxShadow='inset 0 0 0 3px #74ffcf';
      if(!tile.querySelector('.dodge-hint'))tile.insertAdjacentHTML('beforeend','<b class="dodge-hint" style="position:absolute;bottom:2px;left:2px;background:#97f5d4;color:#102621;padding:1px 4px">避</b>');
      note.textContent='点「避」免费移动，预计少受 '+a.saved+' 直伤。未计黑闪和轮末伤害。';
    };
  }
  select(state.at);
  rail.scrollLeft=Math.max(0,rail.children[state.at].offsetLeft-rail.children[0].offsetLeft-10);
}
function showCastZone(o){
  const map=$('stage').querySelector('.tactics');
  if(!map||deck.placing)return;
  const intent=deck.intent?{...deck.intent,soon:true}:now.step.plans?.[now.c.st.fight.at]||now.step.plan;
  const preview=o?.zone?.length?o:null;
  const cells=preview?.zone||intent?.zone||[];
  map.querySelectorAll('.square').forEach((tile,i)=>{
    tile.classList.toggle('hostile-zone',!preview&&cells.includes(i));
    tile.classList.toggle('own-zone',!!preview&&cells.includes(i));
  });
  const note=$('pick').querySelector('[data-region]');
  if(note)note.textContent=preview?preview.n+' · '+preview.range+' · '+(isMeteor(preview)?'当前覆盖':'预计命中')+preview.count+'人':
    intent?.hunting?intent.nm+' → '+intent.to+' · '+intent.n:intent?.zone?.length?intent.nm+((intent.aim||intent.to)?' → '+(intent.aim||intent.to):'')+' · '+intent.n+' · '+intent.range+(intent.soon?'':' · 下轮'):'暂无攻击范围';
  if(note)note.style.color=preview?'#7fffe8':'#ffac9e';
}
function bindCastZone(button,o){
  if(!o?.zone?.length||o.off)return;
  button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!deck.inspect)showCastZone(o)};
  button.onpointerleave=()=>{if(!deck.inspect)showCastZone()};
  button.onfocus=()=>{if(!deck.inspect)showCastZone(o)};
  button.onblur=()=>{if(!deck.inspect)showCastZone()};
  button.onpointerdown=()=>showCastZone(o);
}
function fieldBoard(f) {
  const box=$('stage');
  let map=box.querySelector('.tactics');
  if (!map) { map=document.createElement('section');map.className='tactics';map.setAttribute('aria-label','战场地图'); }
  box.append(map);
  map.onclick=e=>{
    if(phase!=='pick')return;
    if (now.step?.key==='act' && e.target.closest('.tactics')) {
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(deck.placing){
      const pick=deck.placing;
      if(b.hasAttribute('data-cancelspawn')){deck.placing=null;return deck()}
      if(b.dataset.spawn===undefined)return;
      const cell=+b.dataset.spawn;
      if(!summonSlots(f).includes(cell))return;
      if(pick.spots.includes(cell)){pick.spots=[];return deck()}
      pick.spots.push(cell);
      if(pick.spots.length<pick.count)return deck();
      deck.placing=null;
      return choose(pick.id+'@'+f.at+'@0@'+pick.spots.join(','));
    }
    if(b.dataset.target!==undefined)return aimAtFoe(+b.dataset.target);
    if(b.dataset.step && now.step.pick.some(o=>o.walk && o.id===b.dataset.step))return choose(b.dataset.step);
    if(b.dataset.mover){
      deck.mover=b.dataset.mover;deck();
      const panel=$('pick').querySelector('.pet-panel');
      if(panel && panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:'nearest'});
      return;
    }
    if(b.hasAttribute('data-fold'))deck.fold=!deck.fold;
    return deck();
  }

  };
  const all=fieldUnits(f), goal=aimAt(f), chosen=all.find(a=>a.key===deck.mover)||all[0];
  const moves=now.step.pick.filter(o=>o.walk===chosen.key),steps=moves.filter(o=>!o.order),order=moves.find(o=>o.order);
  const friends=all.filter(a=>a.enemy===undefined&&a.key!=='wild');
  const allowance=walkAllowance(f,chosen.u);
  const isOx=chosen.u.id==='k_ox';
  const chargeCard=isOx&&now.step.pick.find(o=>o.pet===chosen.pal&&o.n==='直撞');
  const showPower=chargeCard&&!chosen.u.stay&&f.q.includes(chosen.key)&&!(chosen.u.cd[chargeCard.move]>0);
  const hint=pinnedHere(f,chosen.u)?'被束缚':!allowance?'移动用尽':!steps.length?'无空位':isOx?(steps[0].ap.cost?'再移 1 点':'八向直走 · 免费'):(steps[0].ap.cost?'再移 1点':'免费')+' · '+allowance+'格';
  const danger=f.meteors||[],warnings=danger.map(m=>(m.by==='foe'?'敌':'我')+(m.vent?'·火山口 ':'·陨 ')+(m.due===f.r?'本':'下')+'轮末').join('　');
  const placing=deck.placing,slots=placing?summonSlots(f):[];
  map.classList.toggle('placing',!!placing);
  const showGrid=placing||!deck.fold||danger.length;
  paintBattleTiles(box,showGrid,danger,f.r);
  const tiles=battleTiles.map(i=>{
    const a=all.find(t=>t.u.cell===i),step=steps.find(t=>t.cell===i);
    if(!a&&placing){
      const ok=slots.includes(i),marked=placing.spots.includes(i);
      return '<button type="button" class="square '+(ok?'summon-spot':'')+(marked?' chosen-spot':'')+'" '+(ok?'data-spawn="'+i+'"':'disabled')+' aria-label="'+(marked?'撤销白犬落点':ok?'召唤到':'空地')+cellName(i)+'">'+(ok?gateGlyph+'<i>'+(marked?'白犬':'召')+'</i>':'')+'</button>';
    }
    if(!a&&isOx&&step){
      const ray=showPower&&oxLine(f,chosen.u,goal,i);
      const power=ray?.cells?.length?oxFactor(ray.cells.length):'';
      const fee=step.ap.cost?'再移 1 点':'免费移动';
      return '<button type="button" class="square walk ox-move'+(power?' lined':'')+(power==='×4'?' full-run':'')+'" data-step="'+step.id+'" aria-label="'+fee+cellName(i)+(power?'，直撞'+power:'')+'"><span>'+(power||'•')+'</span></button>';
    }
    if(!a)return '<button type="button" class="square '+(step?step.ap.cost?'walk dash':'walk':'')+'" '+(step?'data-step="'+step.id+'"':'disabled')+' aria-label="'+(step?step.ap.cost?'再移动1点到':'移动到':'空地')+cellName(i)+'">'+(step?step.ap.cost?'<b>−1</b>':step.steps===1?stepGlyph(chosen.u.cell,i):'<small>'+step.steps+'</small>':'')+'</button>';
    const u=a.u,enemy=a.enemy!==undefined,hero=a.key==='me',active=enemy?f.at===a.enemy:a===chosen;
    const title=esc(a.name),kind=hero?'hero':enemy?'hostile':a.key==='wild'?'wild':'friend';
    const attr=placing?'disabled':enemy?'data-target="'+a.enemy+'"':a.key==='wild'?'disabled':'data-mover="'+a.key+'"';
    return '<button type="button" class="square '+kind+(active?' marked':'')+'" '+attr+' aria-pressed="'+active+'" aria-label="'+title+' '+cellName(i)+' '+(enemy?'选为目标':'调位')+'" title="'+title+'">'+
      (active?markerGlyph:'')+'<span class="unit-tag">'+title+'<s style="--life:'+Math.max(0,Math.min(100,100*u.hp/u.hpM))+'%"></s></span></button>';
  }).join('');
  map.innerHTML=`<style>
  #stage .tactics{position:absolute;display:none;z-index:3;pointer-events:none;color:#edf5ff;font:600 12px system-ui;grid-template-rows:23px 1fr;container-type:inline-size}
  #stage.fight.pick:not(.bout):not(:has(#cast.go)) .tactics{display:grid}
  #stage .mapline{position:absolute;bottom:calc(100% - 1px);width:calc(100% + 26px);left:-13px;min-height:32px;padding:3px 5px;display:flex;align-items:center;gap:8px;background:linear-gradient(100deg,#081d2cf5,#080e18eb 63%,#050912f7);border-block:1px solid #779ebc4a;font-size:clamp(11px,2.2cqw,13px);line-height:1.2;font-variant-numeric:tabular-nums}
  #stage .map-unit{display:flex;align-items:center;gap:7px;white-space:nowrap;min-width:0;color:#b6e7ff}
  #stage .map-unit b{font:800 13px/20px monospace;padding:0 8px;color:#06111e;background:#8ae2ff;clip-path:polygon(5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%,0 5px)}
  #stage .map-unit span{overflow:hidden;text-overflow:ellipsis;max-width:9em}
  #stage .map-hint{color:#c3d1dd;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #stage .mapline strong{margin-left:auto;white-space:nowrap;overflow:auto;scrollbar-width:none;font-weight:650;color:#dedce3}
  #stage .mapline strong.warning{display:flex;align-items:center;gap:6px;color:#ffb39c}
  #stage .mapline strong.warning:before{content:"";flex:none;width:12px;height:14px;background:#ff7051;clip-path:polygon(48% 0,73% 35%,96% 18%,96% 62%,83% 85%,58% 100%,65% 70%,43% 49%,29% 80%,38% 100%,5% 76%,0 36%,29% 47%)}
  #stage .mapline button{pointer-events:auto;flex:none;min-height:24px;line-height:20px;font-size:inherit;color:#bdcfe0;padding:0 6px;border-left:1px solid #576473;white-space:nowrap}
  #stage .mapline button[hidden]{display:none}
  #stage .mapline button:hover{color:white;background:#284455}
  #stage .placing .map-unit{color:#93ffdb}
  #stage .placing .map-unit b{background:#7ceeca}
  #stage .placing .mapline strong{color:#b9ffe9}
  #stage .board-ink{display:none;position:absolute;z-index:1;pointer-events:none;top:calc(var(--board-top) + 21.5px);left:calc(var(--board-left) - 1.5px);width:calc(var(--board-size) + 3px);height:calc(var(--board-size) + 3px);background:linear-gradient(#08122149,#07122026,#090f202f);box-shadow:0 0 0 5px #08121a96,0 0 0 6px #b7c4bd36,0 10px 30px #0006}
  #stage.fight.pick:not(.bout):not(:has(#cast.go)) .board-ink:not([hidden]){display:block}
  #stage .board-ink svg{display:block;width:100%;height:100%;overflow:visible}
  #stage .squares{grid-row:2;position:relative;display:grid;gap:3px;min-height:0;pointer-events:auto}
  #stage .square{position:relative;display:grid;place-items:center;appearance:none;touch-action:manipulation;background:transparent;border:0;border-radius:0;padding:0;opacity:1;min-height:0;overflow:visible;color:white;isolation:isolate;--side:#78e0ff}
  #stage .square>*{pointer-events:none}
  #duo .ink-depth{pointer-events:none;position:absolute;left:-11%;top:66%;width:122%;height:36%;border-radius:51% 45% 55% 46%;background:radial-gradient(ellipse,#010108 28%,#09051b 54%,#43336c 64%,#080314 70%);box-shadow:0 0 0 1px #af9bfc,0 0 9px #694bb5aa,inset 1px 2px 3px #ad9aff88;opacity:0;scale:.12}
  #duo .under-ink .ink-depth{opacity:1;scale:1}
  #duo .unit.me.under-ink #e-me{translate:0 74%;clip-path:inset(0 0 100% 0);opacity:0;filter:brightness(.12) saturate(.3)}
  #duo .ink-motion #e-me{transition:translate .38s ease-out,clip-path .38s ease-out,opacity .26s ease-out,filter .34s}
  #duo .ink-motion.under-ink #e-me{transition:translate .42s .09s ease-in,clip-path .42s .09s ease-in,opacity .17s .35s,filter .26s .08s}
  #duo .ink-motion .ink-depth{transition:scale .28s .18s,opacity .28s .18s}
  #duo .ink-motion.under-ink .ink-depth{transition:scale .24s ease-out,opacity .12s}
  #duo .ink-depth i{position:absolute;inset:6%;border-radius:50%;border:1.5px solid #d3ccff;border-right-color:transparent;border-left-color:#7865db;opacity:0}
  #duo .ink-motion.under-ink .ink-depth i{animation:inkWake 1.48s ease-out infinite}
  #duo .ink-motion.under-ink .ink-depth i:nth-child(2){animation-delay:.24s;border-color:#9b82ff transparent #ece5ff}
  #duo .ink-motion.under-ink .ink-depth i:last-child{animation-delay:.53s}
  @keyframes inkWake{0%{opacity:0;transform:scale(.12)}22%{opacity:.95}100%{opacity:0;transform:scale(1.38,1.68)}}
  #stage .square:disabled{cursor:default;-webkit-text-fill-color:currentColor}
  #stage .square:not(:disabled){cursor:pointer}
  #stage .square:focus-visible{outline:2px solid #fff7c6;outline-offset:-3px}
  #stage .square .land{position:absolute;z-index:5;left:2px;top:2px;padding:2px 3px;border-radius:4px;pointer-events:none;line-height:1.1;font-size:clamp(10px,2.4cqw,13px);font-weight:800;color:#fff;background:#962f42;border:1px solid #ffa2a7}
  #stage .square .land.mint{top:auto;bottom:2px;background:#095458;border-color:#86f7db}
  #stage .square:has(.land.red){outline:1px dashed #ff8790;outline-offset:-3px}
  #stage .squares .square.hostile-zone{background-image:repeating-linear-gradient(135deg,#ef515625 0 3px,#8c141416 3px 9px);box-shadow:inset 0 0 0 1px #ff65588a}
  #stage .squares .square.own-zone{background-image:linear-gradient(#16ffc733,#37d8ff36);box-shadow:inset 0 0 0 2px #63f7db}
  #stage .square.walk.dash{color:#ffd391;background:#9e611d55;box-shadow:inset 0 0 0 1px #ffc47099}
  #stage .square.walk{color:#acfbff;background:linear-gradient(135deg,#0e689c2e,#0b538158);box-shadow:inset 0 0 0 1px #66dbff47,inset 0 0 13px #50ccff34}
  #stage .step-glyph{width:40%;height:40%;max-width:44px;max-height:44px;overflow:visible;filter:drop-shadow(0 1px 2px #04131f) drop-shadow(0 0 5px #21ccff85);transition:transform .15s}
  #stage .square.summon-spot{background:radial-gradient(ellipse at 50% 55%,#001316 11%,#00393267 69%,#02796344);box-shadow:inset 0 0 0 1px #6dffcc8f,inset 0 0 20px #47f2c239;color:#7affca}
  #stage .gate-glyph{width:74%;height:74%;max-width:72px;max-height:72px;filter:drop-shadow(0 0 6px #2cffbc55)}
  #stage .summon-spot i{position:absolute;inset:0;display:grid;place-items:center;font:900 clamp(12px,3.9cqw,24px)/1 var(--big);color:#c9ffeb;text-shadow:0 0 8px #18bf9a}
  #stage .square.chosen-spot{color:#ffe19d;background:#efba4926;box-shadow:inset 0 0 0 1px #efcf82}
  #stage .chosen-spot i{color:#fff1bf;font-size:clamp(9px,2.6cqw,16px);text-shadow:0 0 4px #e78637}
  #stage .square.hostile{--side:#ff8a76}
  #stage .square.friend{--side:#7bf1c1}
  #stage .square.wild{--side:#dfadff}
  #stage .square .focus-marks{position:absolute;inset:0;width:100%;height:100%;color:var(--side);filter:drop-shadow(0 0 3px #06111a)}
  #stage .square .unit-tag{position:absolute;left:50%;transform:translateX(-50%);bottom:1px;min-width:60%;width:max-content;max-width:98%;text-align:center;padding:0 7px 3px;clip-path:polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%);background:#060a12ed;color:var(--side);font:750 clamp(10px,2.5cqw,13px)/1.25 system-ui;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
  #stage .unit-tag s{position:absolute;bottom:0;left:3px;right:4px;height:3px;background:linear-gradient(90deg,var(--side) var(--life),#3e4452 var(--life))}
  #stage .square.marked .unit-tag{color:#fff;min-width:71%;background:linear-gradient(100deg,#061321,#090914 55%,#15151f)}
  #stage .square .rockmark{position:absolute;top:0;right:0;display:grid;place-items:center;width:clamp(14px,3.9cqw,24px);aspect-ratio:1;color:#fff6dd;background:#a12c1b;font:900 clamp(10px,2.7cqw,16px)/1 var(--big);border:1px solid #ff9977;border-radius:3px;box-shadow:0 0 7px #ff572578}
  #stage .square.strike .rockmark{background:#79521a;border-color:#ffdf83}
  #stage .square.crater:is(.walk,.summon-spot):not(.center)::after{content:"";position:absolute;top:2px;right:2px;width:clamp(5px,1.7cqw,9px);aspect-ratio:1;background:#ff8c64;clip-path:polygon(100% 0,100% 100%,0 0)}
  #stage .square.strike:not(.center)::after{background:#ffdb6d}
  #stage .square:not(:disabled):active{background-color:#ddffff42}
  @media(hover:hover) and (pointer:fine){
    #stage .square:is(.walk,.summon-spot):hover{background-color:#54dfdf42;box-shadow:inset 0 0 0 1.5px currentColor,inset 0 0 25px #66daed45}
    #stage .square:hover :is(.step-glyph,.gate-glyph){transform:scale(1.13)}
    #stage .square:is(.hero,.hostile,.friend):not(:disabled):hover{box-shadow:inset 0 0 0 1px var(--side),inset 0 0 18px #eafaff26}
  }
  @container (min-width:430px){
  }
  @container (max-width:390px){
    #stage .mapline{gap:5px;padding-inline:3px}
    #stage .mapline .map-unit{gap:4px;flex-shrink:0;max-width:42%}
    #stage .mapline .map-hint{flex-shrink:2}
    #stage .mapline strong{font-size:10px;flex-shrink:0;max-width:46%}
    #stage .mapline button{padding:0 4px}
    #stage .square .unit-tag{padding:0 2px 2px;clip-path:none;border-radius:2px;max-width:100%;font-size:clamp(9px,2.8cqw,11px)}
    #stage .unit-tag s{left:0;right:0;height:2px}
  }
  @media(prefers-reduced-motion:no-preference){
    #stage .impact-pulse{transform-origin:0 0;animation:wave-mark 2.4s ease-out infinite}
    #stage .imminent .impact-pulse{animation-duration:1.45s}
    #stage .gate-orbit{animation:gate-roll 12s linear infinite;transform-origin:center}
    #stage .square.marked .focus-marks{animation:mark-in .24s ease-out}
    @keyframes wave-mark{from{transform:scale(.82);opacity:.85}to{transform:scale(1.8);opacity:0}}
    @keyframes gate-roll{to{transform:rotate(360deg)}}
    @keyframes mark-in{from{opacity:0;transform:scale(1.18)}to{opacity:1;transform:scale(1)}}
  }
  #stage.fight:not(.bout) #duo .unit :is(.cap,small){display:none}
  #stage.fight.pick:has(.squares) #moods{visibility:hidden}
  #stage.fight:not(.bout){min-height:clamp(398px,54svh,492px)}

  #stage.fight:not(.bout) #duo{top:var(--board-top,78px)}
  #stage.fight:not(.bout) .unit{transition:left .18s ease-out,top .18s ease-out}

  #pick.moves .unit-order:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:6px;font:13px system-ui;color:#b4e7da;margin:5px 0 7px}
  #pick.moves .unit-order :is(button,select){width:auto;max-width:100%;padding:5px 7px;min-height:36px;background:#162533;border:1px solid #426679;border-radius:6px;color:#d3f6ff;font:inherit;touch-action:manipulation}
  #pick.moves .unit-order button{margin-left:auto}

  #pick.moves,#pick.moves .reel,#pick.moves .deck{min-width:0;max-width:100%}
  #pick.moves .deck .off :is(b,small){color:#a3a8bb}
  @media(max-width:919px){
    #stage.fight:has(.tactics){position:relative!important;top:auto;z-index:1}
    #pick.moves .deck button{scroll-margin-top:108px}
    #pick.moves .apbar{scroll-margin-top:108px}
  }
  @media(max-width:919px),(pointer:coarse){
    #pick.moves .reel{display:flex;flex-wrap:wrap;overflow:visible;mask-image:none;-webkit-mask-image:none;gap:4px;position:sticky;top:0;z-index:4;background:#08090e;padding:4px 0}
    #pick.moves .reel button{flex:1 0 auto;padding:0 7px;min-width:48px;max-width:100%;height:42px;font-size:14px;line-height:40px;touch-action:manipulation;background:#171922;color:#bec5d5;border-radius:6px}
    #pick.moves .reel button[aria-selected=true]{background:#38232d;color:#fff;border-color:#ff5547}

  #pick.moves .pet-panel button.auto-cast{padding:7px 10px;min-height:38px;width:auto;font:600 13px system-ui;height:auto;color:#d5efeb;background:#243638;border:1px solid #517277;border-radius:6px}
  #pick.moves .pet-panel .auto-cast[aria-pressed=true]{background:#156752;color:#e0fff0}
    #pick.moves .reel u{top:4px;right:3px;width:5px;height:5px}
    #pick.moves .deck{grid-template-columns:repeat(3,minmax(0,1fr))}
    #pick.moves .deck button{min-width:0}
    #pick.moves .deck button>div{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  }
  #pick.moves .pet-panel{grid-column:1/-1;border:1px solid #427567;border-radius:10px;background:linear-gradient(135deg,#152e30,#111720);padding:10px;color:#c5dfdc;scroll-margin:105px 0 16px}
  #pick.moves .pet-title{display:flex;gap:6px;align-items:center;justify-content:space-between}
  #pick.moves .pet-title b{font:700 16px system-ui;color:#98f1d2}
  #pick.moves .pet-title button{width:auto;font-size:13px;padding:7px;border:1px solid #478e80;background:#142326;color:#cff8eb}
  #stage .square.ox-move>span{font:700 19px system-ui;color:#9de9fc;pointer-events:none}
  #stage .square.ox-move.lined{background:#ad7b283b;box-shadow:inset 0 0 0 1px #e7bc6c99}
  #stage .square.ox-move.lined>span{font-size:clamp(11px,3.2cqw,17px);color:#ffe0a3;text-shadow:0 1px 3px #000}
  #stage .square.ox-move.full-run{background:#b37c2c77;outline:2px solid #ffda87;outline-offset:-2px}
  #stage .square.charge-track:not(.crater):after{content:'';position:absolute;inset:5px;border:1px dashed #ffce68aa;pointer-events:none}
  #stage .square .land.ox{background:#645021;border-color:#ffce68;top:auto;bottom:3px}
  #stage .square .land.lure{top:auto;bottom:2px;left:auto;right:2px;background:#51371c;border-color:#ffd990;color:#fff3af}
  #stage .square:has(.land.lure){outline:2px solid #ffd990;outline-offset:-2px}
  #stage .square:has(.land.red) .land.ready,#stage .square:has(.land.red) .land.spent{left:auto;right:2px}
  #stage .square .land.spent{background:#253746;border-color:#687989}
  #stage .square .land.ready{background:#095c48;border-color:#6ceac9}
  #pick.moves .pet-buttons button.pet-act{text-align:left;display:flex;align-items:stretch;flex-direction:column;gap:4px;padding:9px 10px;white-space:normal}
  #pick.moves .pet-act .fee{float:right;font:600 12px/22px system-ui;color:#b7fff1}
  #pick.moves .pet-act .paid{color:#ffcf77}
  #pick.moves .pet-act .forecast{color:#f0fffe;font:600 14px/20px system-ui}
  #pick.moves .pet-act .effect{color:#c5d5da;font:12px/17px system-ui}
  #pick.moves .pet-panel p{font:12px/1.55 system-ui;margin:6px 0;white-space:normal}
  #pick.moves .pet-buttons{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(138px,100%),1fr))}
  #pick.moves .pet-buttons button{display:block;height:auto;min-height:76px;padding:8px;border:1px solid #49927d;background:#183835;touch-action:manipulation;border-radius:7px}
  #pick.moves .pet-buttons button:disabled{opacity:1;background:#192126;border-color:#35494e}
  #pick.moves .pet-buttons button b{font:600 15px/22px system-ui;white-space:normal}
  #pick.moves .pet-buttons button small{font:12px/18px system-ui;color:#a2e0d2;white-space:normal}
  #pick.moves .pet-buttons button:disabled small{color:#f6b89d}

  #pick.moves .deck button[aria-pressed=true].placing-card{outline:2px solid #74fcd1;outline-offset:-2px}
  </style>
  <div class="mapline" role="status"><span class="map-unit"><span>${esc(chosen.name)}</span></span><span class="map-hint">${hint}</span><strong>${esc(goal.nm)} · ${rangeName(chosen.u,goal)} ${cellGap(chosen.u.cell,goal.cell)}格</strong><button type="button" data-fold ${danger.length?'hidden':''}>${deck.fold?'展开地图':'收起地图'}</button></div>`+
    (showGrid?'<div class="squares" style="grid-row:2">'+tiles+'</div>':'');
  if(showGrid){
    const squares=map.querySelectorAll('.square');
    const markLanding=(cell,kind,text,desc)=>{
      const tile=squares[cell];
      if(!tile||placing)return;
      const badge=document.createElement('span');
      badge.className='land '+kind;badge.textContent=text;
      tile.append(badge);
      tile.setAttribute('aria-label',tile.getAttribute('aria-label')+' · '+desc);
      tile.title=desc;
    };
    const intent=now.step.plans?.[f.at]||now.step.plan;
    if((intent?.zone?.length||intent?.hunting)&&intent.to){
      const unit=all.find(a=>a.u.cell===intent.aimCell);
      if(unit&&(intent.hunting||intent.zone.includes(unit.u.cell)))markLanding(unit.u.cell,'red',goal.regrow?'追':'靶','预计瞄准 · '+(intent.aim||intent.to));
    }
    if(intent?.step!=null)markLanding(intent.step,'red','敌','敌方预计落点 · '+intent.nm);
    for(const a of friends.filter(a=>a.pal!=null&&SK[a.u.id])){
      const ready=f.q.includes(a.key),can=now.step.pick.some(o=>o.pet===a.pal&&!o.off);
      const status=ready?(can?'可':'待'):'已';
      markLanding(a.u.cell,can?'ready':'spent',status,ready?(can?'可以出招':'暂无可用招式'):'本轮已出手');
    }
    if(!placing&&goal.regrow&&chosen.u.id==='k_hare'){
      const lures=hareLures(kit(now.c),f,chosen.pal,steps);
      for(const cell of lures)markLanding(cell,'lure','引','移到这里，预计能引魔虚罗到边线');
      if(lures.length)map.querySelector('.map-hint').textContent='点「引」诱到边线';
    }
    const bull=chosen.pal==null?null:now.step.pick.find(o=>o.pet===chosen.pal&&o.n==='直撞'&&!o.off);
    if(bull){
      if(bull.setup!=null)markLanding(bull.setup,'ox','起','自动对位至此，再直撞');
      for(const j of bull.line)squares[j].classList.add('charge-track');
    }
    const near=bull||isOx?[]:chosen.key==='me'?now.step.pick.filter(o=>o.pet==null&&!o.off&&o.ap?.walk).map(o=>o.ap.route.at(-1)):
      now.step.pick.filter(o=>o.pet===chosen.pal&&!o.off&&o.step!=null).map(o=>o.step);
    for(const cell of new Set(near))markLanding(cell,'mint','近','近战预计落点 · '+chosen.name);
  }
  let control=$('pick').querySelector('.unit-order');
  if(!control){control=document.createElement('div');control.className='unit-order';$('pick').querySelector('.deck').before(control)}
  control.hidden=friends.length<2;
  if(placing)control.hidden=true;
  if(!control.hidden){
    control.innerHTML='<label>操控 <select aria-label="选择操控单位">'+friends.map(a=>'<option value="'+a.key+'"'+(a.key===chosen.key?' selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></label>'+
      (order?'<button type="button" data-position>'+ (chosen.u.stay?'允许跟进':'原地留守')+'</button>':'');
    control.querySelector('select').onchange=e=>{deck.mover=e.target.value;deck.fold=false;deck();if(deck.mover==='me'&&innerWidth<920)$('stage').scrollIntoView({block:'start'})};
    if(order)control.querySelector('button').onclick=e=>{e.stopPropagation();if(phase==='pick'&&now.step?.key==='act')choose(order.id)};
  }
  if(danger.length){
    const row=map.querySelector('.mapline');
    row.querySelector('strong').textContent=warnings;
    row.querySelector('strong').classList.add('warning');
    row.title=warnings;
    map.querySelectorAll('.square').forEach((b,i)=>{
      const list=danger.filter(m=>inStrike(m,i));
      if(!list.length)return;
      const hostile=list.some(m=>m.by==='foe'),center=list.some(m=>m.cell===i);
      b.classList.add('crater',hostile?'danger':'strike');
      const label=list.map(m=>(m.by==='foe'?'敌方':'我方')+(m.vent?'火山口':'陨')+(m.cell===i?'中心':'范围')+(m.due===f.r?' 本轮末':' 下轮末')).join('、');
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+label);
      b.title=label;
      if(center){b.classList.add('center');b.insertAdjacentHTML('beforeend','<b class="rockmark">'+list.filter(m=>m.cell===i).map(m=>m.vent?'火':'陨').join('/')+'</b>')}
    });
  }
  if(placing){
    const name=placing.count===2?(placing.spots.length?'玉犬·黑':'玉犬·白'):placing.name;
    map.querySelector('.mapline').innerHTML='<span class="map-unit"><span>'+esc(name)+'</span></span><strong>点「召」落位 · '+(slots.length-placing.spots.length)+'格</strong><button data-cancelspawn type="button">取消</button>';
  }
  form();
}

function deck() {
  delete deck.intent;
  deck.sure = '';
  if(now.c.st.fight.chooseRecall){
    const f=now.c.st.fight,K=kit(now.c),box=$('pick');
    deck.mover='me';deck.placing=null;deck.inspect=false;deck.fold=false;arms.tab=3;
    fieldBoard(f);
    box.innerHTML='<p>维持需要 '+shadowBill(K,f)+' 咒力，剩余 '+f.ce+'。选择收回的式神，不耗行动点。</p><div class="recall-list" style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div><button data-all class="all">后面都替我打完</button>';
    now.step.pick.forEach((o,i)=>{
      const btn=document.createElement('button');
      const saved=sum(packOf(f).filter(j=>f.pals[j].id===o.recall).map(j=>shadowFee(K,f.pals[j])));
      btn.textContent=o.n+' · 省'+saved;btn.style.cssText='min-height:46px;color:white;background:#302837';
      btn.onclick=e=>{e.stopPropagation();choose(o.id)};
      box.querySelector('.recall-list').append(btn);
    });
    return;
  }
  const more = (now.c.arts || []).map(artById), short = a => a.s && a.s.length < a.n.length ? a.s : a.n, beasts = hasArt(now.c, 'shadow'), names = [more.length ? short(now.c.art) : TABS[0], ...TABS.slice(1, 3), beasts ? '式神' : TABS[3], TABS[4], ...more.map(short), '束缚'], VT = 5 + more.length, order = beasts ? [0, 3, ...more.map((_, k) => 5 + k), 4, 1, 2, VT] : [0, ...more.map((_, k) => 5 + k), 4, 1, 2, 3, VT];
  const f = now.c.st.fight, cards = now.step.pick.map((o, i) => {
    const extra = o.ap.boost ? deck.ritual || 0 : 0, points = o.ap.cost + extra;
    return { ...o, i, extra, points, ...(o.chantBlue && extra>=2?{s:'苍·最大输出',tag:'牵引'}:{}), off:o.off || (extra && points > apLeft(f) ? '差' + (points-apLeft(f)) + '点' : ''),
      val: extra ? o.ap.values[extra] : o.val };
  }).filter(o => !o.pass && !o.walk && o.pet==null && !o.setting);
  const domains=cards.filter(o=>o.domainPower), power=deck.domainPower ||= {};
  const L=cards.filter(o=>!o.domainPower || o.domainPower===(domains.some(t=>t.g===o.g && t.domainPower===power[o.g]) ? power[o.g] : 1)), G = names.map((_, g) => L.filter(o => o.g === g)), pages=order.filter(g=>G[g].length || arms.seen?.has(g)), many=pages.length>1;
  if (!pages.includes(arms.tab)) arms.tab=pages[0]??0;
  // 有急事的那一页点个小点：快不行了或者脑子烧坏了去辅助，黑闪打得出来了去拳脚，刚解锁了去术式，调理好了也去术式
  const red = geared(f) > 0, on = red || hasArt(now.c, 'amber') && f.amber > 0 && !f.burn, has = (g, k) => G[g].some(o => (o.k === k || o.id === k) && !o.off), dot = names.map((_, g) => has(g, 'fire') ? '#FF8A1E' : has(g, 'scale') ? '#FF3B4E' : f.amber < 3 && has(g, 'amber') ? '#5CEBFF' : g === 1 && has(1, 'flash') || g === 4 && has(4, 'flashg') ? '#FF3B30' : g === 2 && (f.hp < f.hpM * .4 && has(2, 'mend') || has(2, 'fix')) ? '#8CF0B0' : g === 3 && beasts && !packOf(f).length && has(3, 'call') ? '#B9B0F0' : 0);
  // 咒力后面跟着“袋”“命”“造血”的，名字多让出那几个字的位置，不然咒力会折成两行
  const card = o => `<button data-i="${o.i}" class="${o.k === 'vow' ? 'vow ' : ''}${o.off ? 'off' : ['amber', 'scale', 'fire'].includes(o.k) || o.held || o.tie || on && o.val && o.g !== 3 ? 'own' : ''}${arms.fresh.has(o.id) ? ' new' : ''}" style="--n:${[...o.s].reduce((n, x) => n + (x < '\u2000' ? .6 : 1), 0)}${o.pay ? `;--em:${Math.ceil(String(o.cost).length * 7.2 + o.pay.length * 12 + 8)}px` : ''}${{ scale: ';--own:#B8323F', amber: ';--own:#2F7F90', fire: ';--own:#C4600E' }[o.k] || (o.held || o.tie ? ';--own:#4A63D6' : '')}"><span><b>${esc(o.s)}</b>${o.off || !o.cost ? '' : `<em>${o.cost}${o.pay ? `<u>${o.pay}</u>` : ''}</em>`}</span><span>` + (o.off ? `<small>${esc(o.off)}</small>` : `<i style="color:${on && o.val && o.g !== 3 && o.k !== 'amber' ? (red ? '#FF7583' : '#5CEBFF') : tint(Math.max(5, o.t))}">${o.val || o.up || ''}${o.val ? `<sup${o.all ? '>群'+o.count : ' class="one">单'}</sup>` : ''}</i><small>${esc(o.tag)}</small>`) + '</span></button>';
  const Z = red ? ['#FF3B4E', '#8A2A38'] : ['#5CEBFF', '#2F7F90']; $('pick').style.setProperty('--z', Z[0]); $('pick').style.setProperty('--own', Z[1]);
  const box = $('pick'); if (!box.querySelector('.deck')) box.innerHTML = '<div class="deck"></div><button data-all class="all"><b>后面都替我打完</b></button>';
  reel(many ? pages.map(g => ({ g, n: names[g], c: dot[g] })) : []);
  const d = box.querySelector('.deck');
  fieldBoard(f);
  let bar = box.querySelector('.apbar');
  if (!bar) {
    bar = document.createElement('div'); bar.className = 'apbar'; d.before(bar);
    bar.style.cssText = 'display:flex;gap:7px;align-items:center;flex-wrap:wrap;padding:8px 0;color:#EEE;font-size:13px';
  }
  const left = apLeft(f), max = f.apMax || 6;
  bar.innerHTML = '<strong style="color:#E4D5FF">行动 ' + left + '/' + max + '</strong><span aria-hidden="true" style="display:flex;gap:3px">' +
    Array.from({length:max}, (_,i) => '<i style="width:7px;height:13px;transform:skew(-12deg);background:' + (i < left ? '#edd09b' : '#514744') + '"></i>').join('') +
    '</span><select aria-label="追加施法" style="background:#201E2C;color:#E4D5FF;border:1px solid #62567F;border-radius:4px;min-height:34px;font-size:13px">' +
    AP_RITUAL.map((n,i) => '<option value="' + i + '"' + (i === deck.ritual ? ' selected' : '') + '>' + n + (i ? ' +' + i + '点' : '施法') + '</option>').join('') +
    '</select><button type="button" data-endturn style="margin-left:auto;width:auto;padding:6px 9px;min-height:34px;color:#E4D5FF;border-color:#655578">结束 · 留1</button>' +
    '<div style="flex-basis:100%;color:#BAAFD2;font-size:12px">' +
    (f.apCharge ? '蓄力中 · 再点原招释放，改用其他耗点招式会中断' :
    deck.ritual ? '攻击术式威力 +' + Math.round((AP_GAIN[deck.ritual]-1)*100) + '% · 紫色数字已含追加消耗' :
    '红格预警 · 点「看范围」试选招式，不消耗行动点') + '</div>';
  if (hasArt(now.c,'infinity')) {
    const n = f.mk?.infinity || 0, badge = document.createElement('div');
    badge.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;flex-basis:100%;align-items:center;font-size:12px;color:#ddd';
    const chip = (label,color) => {
      const el = document.createElement('span');
      el.style.cssText='padding:3px 7px;border:1px solid '+color+'66;border-radius:5px;background:'+color+'13;color:'+color;
      el.textContent=label; badge.append(el);
    };
    chip(f.burn?'熔断中':wallUp(f)?'不可侵 · 每轮 '+holdCost(now.c):'不可侵未开',wallUp(f)?'#9FC9FF':'#B8B5C4');
    if(L.some(o=>o.chantBlue))chip(deck.ritual>=2?'苍 · 最大输出':'苍 · 咏唱可达最大输出','#94cbff');
    if (f.blue && !f.burn) chip('附拳 +50%','#99CFFF');
    if (owns(now.c,'rev')) {
      chip((n===2 || n===1 && (f.lastColor??f.mkLast)==='苍'?'● ':'○ ')+'苍','#83BDFF');
      chip((n===2 || n===1 && (f.lastColor??f.mkLast)==='赫'?'● ':'○ ')+'赫','#FF909A');
      chip(n?'茈 +'+n*22+'%':'茈 · 基础','#D3ACFF');
    }
    if (L.some(o=>o.id==='domain+' || o.id==='open+')) {
      const note = document.createElement('small');
      note.textContent='领域倍率只增加咒力投入和对抗胜率';
      note.style.cssText='color:#c5c2d7;font-size:12px;white-space:normal';
      badge.append(note);
    }
    bar.append(badge);
  }
  bar.querySelector('select').onchange = e => { deck.ritual = +e.target.value; deck(); };
  const levels=domains.filter(o=>!many || o.g===arms.tab);
  if(levels.length>1 && levels.some(o=>o.domainPower>1) && levels.some(o=>!o.off)){
    const label=document.createElement('label'),sel=document.createElement('select');
    label.textContent='领域对抗 · 咒力 ';label.style.cssText='font-size:12px;color:#a9dfff';
    sel.style.cssText='background:#171827;color:white;border:1px solid #515473;border-radius:6px;padding:4px;font:inherit';
    for(const o of levels){
      const desc=o.domainPower===1?'标准':o.domainPower===1.5?'强化':'全力';
      const opt=new Option(desc+' · '+o.cost+'咒力'+(o.off?'（'+o.off+'）':''),o.domainPower);
      opt.selected=L.includes(o);opt.disabled=!!o.off;sel.add(opt);
    }
    sel.onchange=()=>{power[levels[0].g]=+sel.value;deck()};
    label.append(sel);bar.append(label);
  }
  if(!deck.placing){
    const inspect=document.createElement('button'),note=document.createElement('span');
    inspect.type='button';inspect.dataset.inspect='';inspect.textContent=deck.inspect?'退出预览':'看范围';
    inspect.setAttribute('aria-pressed',String(!!deck.inspect));
    inspect.style.cssText='color:#9ff7ef;padding:6px 9px;min-height:34px;border:1px solid #529e9b;border-radius:6px;background:#123136';
    note.dataset.region='';note.style.cssText='font-size:12px;flex:1 1 180px';note.setAttribute('role','status');
    inspect.onclick=e=>{e.stopPropagation();deck.inspect=!deck.inspect;deck.fold=false;deck()};
    bar.append(inspect,note);intentPanel(f,bar);showCastZone();
  }
  const actor=fieldUnits(f).find(a=>a.key===deck.mover && a.pal!=null);
  for(const [unit,label] of [[aimAt(f),'敌'],[actor?.u,'我'],[f.wild,'失控']]){
    if(!unit||unit.hp<=0||deck.placing)continue;
    const q=wheelOf(unit);if(!q)continue;
    const row=document.createElement('span');row.className='adapt-line';
    row.innerHTML='<b>'+label+' · 法轮 '+q.g+' 转</b><span>'+esc(adaptationText(q))+'</span>';
    if(unit.regrow){
      const h=wheelHeal(unit);
      const target=now.step.plans?.[f.at]||now.step.plan;
      const prey=target?.aim||target?.to;
      row.innerHTML='<b>'+esc(prey?'追 '+prey:'魔虚罗')+'</b><span>'+esc((h?'轮末 +'+h:'满血')+' · '+(q.l.length?adaptationText(q):'同距先追脱兔'))+'</span>';
    }
    bar.append(row);
  }
  const commands=actor?now.step.pick.filter(o=>o.pet===actor.pal):[];
  if(commands.length){
    const p=actor.u,target=aimAt(f),spec=SK[p.id],count=f.q.filter(t=>t==='p'+actor.pal).length;
    box.querySelectorAll('[role=tab]').forEach(button=>button.setAttribute('aria-selected','false'));
    for(const el of bar.children)if(!el.matches('strong,span,[data-endturn],[data-inspect]'))el.style.display='none';
    d.style.minHeight='';
    d.innerHTML='<section class="pet-panel" aria-label="式神指挥"><div class="pet-title"><b>'+esc(actor.name)+'</b><button type="button" data-backhero>返回本体</button></div>'+
      '<p>目标 '+esc(target.nm)+'　距离 '+cellGap(p.cell,target.cell)+'格　'+(count?'可出手 '+count+' 次':'本轮已出手')+(p.id==='k_hare'?'　存活 '+p.hares+' 只':'　生命 '+p.hp+'/'+p.hpM)+'</p>'+
      '<div class="pet-buttons">'+commands.map(o=>{
        const ox=o.n==='直撞',charge=o.line.length;
        if(p.id==='k_ox'){
          const move=o.setup!=null?(ox?'自动对位':'自动靠近'):'';
          const push=o.push?'击退'+o.push+'格':'背后受阻';
          const detail=[move,ox?(charge?'冲'+charge+'格 '+oxFactor(charge):'贴身'):'',push].filter(Boolean).join(' · ');
          const state=o.off||(!o.damage&&o.link?o.link:detail);
          return '<button type="button" class="pet-act" data-command="'+esc(o.id)+'" '+(o.off?'disabled':'')+'><b>'+esc(o.n)+(o.ap.cost&&!o.off?' · 1点':'')+'</b>'+
            (o.off?'':'<span class="forecast">'+o.damage+' 伤害</span>')+'<small>'+esc(state)+'</small></button>';
        }
        const route=ox?(o.nSteps?'自动走'+o.nSteps+'格到「起」 → ':'')+(charge?'直冲'+charge+'格，增伤'+oxBonus(charge)+'%':'贴身撞击，无助跑加成'):
          p.id==='mahoraga'?(o.nSteps?'自动走'+o.nSteps+'格 → ':'')+(o.wide?'周身1格 · 命中'+o.count+'人':'相邻单体'):
          o.nSteps?'自动走'+o.nSteps+'格 → 攻击':o.near?'贴身攻击':o.range+(o.wide?' · 覆盖'+o.count+'人':'');
        const effect=p.id==='mahoraga'?({退魔之剑:'正能量斩击，对咒灵触发判定',重拳:'将目标向后打退1格',横扫:'扫过身边八格，不伤友军'}[o.n]||''):ox?'引到边线，清空冲锋路线。直冲4格伤害×4，束缚再加35%':o.n==='甩头'?'最多顶开2格，给直撞留出助跑距离':
          p.dog&&!p.hun?'黑白交替攻击同一目标 +20%':p.hun?'半血以下追猎 +25%':
          p.id==='k_nue'?'雷击，浸湿增伤40%':p.id==='k_elephant'?'浸湿，削弱目标下一招':
          p.id==='k_toad'&&/舌/.test(o.n)?'拉近并束缚，保护本体':
          p.id==='k_orochi'?'束缚并吸引目标下一击':p.id==='k_hare'?'每只1血1攻 · 轮末数量翻倍':
          p.id==='k_deer'?'治疗周围2格内的本体和一名队友':p.id==='k_tiger'?'目标血量越低，伤害越高':'';
        const fee=o.off?'':o.ap.cost?'再移 −1点':o.nSteps?'移动免费':'0点';
        return '<button type="button" class="pet-act" data-command="'+esc(o.id)+'" '+(o.off?'disabled':'')+'><b><span class="fee '+(o.ap.cost?'paid':'')+'">'+fee+'</span>'+esc(o.n)+'</b>'+
          (o.off?'<small>'+esc(o.off)+'</small>':'<span class="forecast">预计伤害 '+o.damage+'</span><small>'+esc(route)+(o.push!=null?(o.push?' · 击退'+o.push+'格':' · 后方受阻'):'')+'</small>')+
          '<span class="effect">'+esc(o.link||effect)+'</span></button>';
      }).join('')+'</div>'+(deck.inspect?'<p>预览中，退出后可出招</p>':p.id==='k_ox'&&count?'<p>金色格显示移位后的直撞倍率</p>':'')+
      '<button type="button" class="auto-cast" aria-pressed="'+!!p.autoAct+'">'+(p.autoAct?'关闭自动出招':'开启自动出招')+'</button></section>';
    d.querySelector('[data-backhero]').onclick=()=>{deck.mover='me';deck()};
    const auto=now.step.pick.find(o=>o.order==='cast'&&o.walk===actor.key);
    const toggle=d.querySelector('.auto-cast');toggle.disabled=!auto;
    toggle.onclick=e=>{e.stopPropagation();if(auto&&phase==='pick')choose(auto.id)};
    for(const button of d.querySelectorAll('[data-command]'))bindCastZone(button,commands.find(o=>o.id===button.dataset.command));
    for(const button of d.querySelectorAll('[data-command]'))button.onclick=e=>{
      e.stopPropagation();
      if(phase!=='pick'||button.disabled)return;
      const id=button.dataset.command;
      if(deck.inspect)return showCastZone(commands.find(o=>o.id===id));
      if(now.step.pick.some(o=>o.id===id&&!o.off))choose(id+'@'+f.at);
    };
    return;
  }
  d.style.minHeight = many ? Math.ceil(Math.max(...G.map(g => g.length)) / (innerWidth < 600 ? 3 : 4)) * 81 - 6 + 'px' : '';
  const page=many?G[arms.tab]:L;
  d.innerHTML=page.map(card).join('');
  if(!page.length)d.innerHTML='<p style="grid-column:1/-1;color:#b4bbcd;padding:12px 0">当前没有符合条件的招式</p>';
  else if(page.every(o=>o.off))d.insertAdjacentHTML('afterbegin','<div role="status" style="grid-column:1/-1;color:#b4bbcd;font-size:12px">本页暂无可用招式，长按可查看详情</div>');
  for (const b of d.querySelectorAll('[data-i]')) {
    const item = L.find(o => o.i === +b.dataset.i);
    bindCastZone(b,item);
    b.style.height = '75px';
    const tag = document.createElement('div');
    tag.style.cssText = 'color:#CEB6FF;font-size:12px;line-height:16px;white-space:nowrap';
    tag.textContent = item.ap.charge ? (item.off ? '共需'+item.ap.full+'点' : '蓄力 '+left+' → '+(item.ap.full-left)+'点') :
      (item.ap.ready ? '释放 ' : '') + item.points + '点' + (isMeteor(item)?' · 下轮末5×5':item.ap.walk ? (item.ap.moveFee?' 含再移1点':' 接近'+item.ap.walk+'格') : item.extra ? ' · ' + AP_RITUAL[item.extra] : item.ap.rank ? ' · ' + item.ap.rank : '');
    if(item.all&&!item.off&&!item.ap.charge&&!item.extra)tag.textContent=item.points+'点 · '+item.range;
    tag.style.fontSize='min(12px, 12cqi)';
    if (item.ap.charge) b.title='现在投入行动点，下轮补足后释放，咒力在释放时扣除';
    if(item.summon&&!item.off&&!item.ap.charge){
      const selected=deck.placing?.id===item.id;
      tag.textContent=item.points+'点 · '+(selected?'点地图「召」':item.fuseAsk?'选素材':'选落点');
      b.classList.add('placing-card');b.setAttribute('aria-pressed',String(selected));
    }
    b.append(tag);
  }
}
// 招式分类那一排：一行写不下就左右滑着看，点哪个选哪个，选中的会自己挪到中间。哪一头还有没露出来的，哪一头就淡下去
const edges = w => { w.classList.toggle('l', w.scrollLeft > 4); w.classList.toggle('r', w.scrollLeft < w.scrollWidth - w.clientWidth - 4); };
function reel(T) {
  const box = $('pick'), key = T.map(t => t.g+":"+t.n).join('|'); let w = box.querySelector('.reel');
  if (!T.length) return w?.remove();
  if (!w || w.dataset.key !== key) {
    w?.remove(); w = document.createElement('div'); w.className = 'reel'; w.dataset.key = key; w.setAttribute('role', 'tablist'); w.setAttribute('aria-label','切换招式分类');
    w.innerHTML = T.map(t => `<button data-tab="${t.g}" role="tab">${t.n}<u hidden></u></button>`).join(''); box.prepend(w); w.onscroll = () => edges(w);
    w.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const L = [...w.children], k = L.findIndex(b => +b.dataset.tab === arms.tab), b = L[(k + d + L.length) % L.length]; toTab(+b.dataset.tab); b.focus({ preventScroll: true }); };
  }
  T.forEach((t, i) => { const b = w.children[i], on = t.g === arms.tab, u = b.lastElementChild; b.setAttribute('aria-selected', on); u.hidden = on || !t.c; if (t.c) u.style.setProperty('--c', t.c); });
  const b = w.children[T.findIndex(t => t.g === arms.tab)]; if (b && w.scrollWidth>w.clientWidth+4 && w.at !== arms.tab) { w.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - w.clientWidth / 2, behavior: w.at === undefined || calm.matches ? 'instant' : 'smooth' }); w.at = arms.tab; }
  edges(w);
}
function toTab(g) { clearTimeout(timer);deck.placing=null; deck.mover='me';arms.tab=g; deck(); }
// 旁白只说谁做了什么，掉了多少血看各自的血条
const nameOfActor = (f, e) => e.mute ? '' : e.by === 'me' ? e.k === 'call' && !e.wild || e.full ? '' : '你' : e.by === 'wild' ? f.wild.nm : (e.by === 'pal' ? f.pals : f.foes)[e.i].nm;
const brief = (c, e) => ({ t: actOf(nameOfActor(c.st.fight, e), e) + '。', k: e.by === 'foe' ? 'foe' : '' });
let mixing = [];
function fuseDraw() {
  const c = now.c, stock = fuseStock(c), K = kit(c), cost = mixing.length > 1 ? K.fz(mixing) : 0, poor = cost > c.st.fight.ce;
  $('fuse-g').innerHTML = stock.map(id => `<button data-mix="${id}" aria-pressed="${mixing.includes(id)}">${SK[id].n}<small>${SK[id].tr}</small></button>`).join('');
  const b = $('fuse-ok'); b.disabled = mixing.length < 2 || poor; b.textContent = mixing.length < 2 ? '再挑几个' : poor ? `咒力不够，要${cost}` : `${isAgito(mixing) ? '嵌合出颚吐' : '嵌合'}，用${cost}咒力`;
  $('fuse-tip').textContent = SK.k_agito.fuse.every(x => stock.includes(x)) ? '只挑鵺、大蛇、圆鹿、虎葬这四种，嵌出来的是颚吐。' : '';
}
function fuseOpen() { mixing = []; fuseDraw(); $('fuse').showModal(); }
$('fuse-g').onclick = e => { const b = e.target.closest('[data-mix]'); if (!b) return; const id = b.dataset.mix; mixing = mixing.includes(id) ? mixing.filter(x => x !== id) : [...mixing, id]; fuseDraw(); };
$('fuse-ok').onclick = () => { $('fuse').close(); chooseSpawn('fz:' + tamedOf(now.c).filter(id => mixing.includes(id)).join('+'),'嵌合兽',1); };
function choose(id) {
  deck.placing=null;
  if(now.c.st.fight.chooseRecall&&!now.step.pick.some(o=>o.id===id))return;
  const from = mark(now.c.st.fight); clearTimeout(timer);
  advance('!' + id); last = 'act'; keep(); perform(from, now.c.st.fight.log);
}
// 打到一半要转盘才有结果的事，领域对抗和退魔之剑。两边的眼睛让开，盘立在中间自己转，转完接着演
function bout() {
  clearTimeout(timer); const st = now.step, f = now.c.st.fight; last = 'act'; chained = false; focus = -1; view = (f.log || []).filter(e => e.pend).pop()?.s || null;
  $('blow').className = $('cast').className = ''; segs = slice(st); set('ready'); panel(); paint(now.c); realm(1); draw(); mark1(null); fall(); $('hub').style.color = '';
  $('ask').textContent = st.title; word(st.title, 8); say([{ t: st.ask }]); $('go').textContent = '转'; timer = setTimeout(() => spin(), 350 * pace());
}
function ruled(st, s, o) {
  advance(o.id); last = 'bout'; keep(); set('done'); landed = performance.now(); mark1(s); $('hub').style.color = iris(o.t);
  $('ask').textContent = `${st.title}，概率 ${pct(s.size)}`; word(o.n, o.t); $('sr').textContent = o.n; $('go').textContent = o.id === 'slay' ? '接着看' : '接着打';
  timer = setTimeout(() => perform(now.c.st.fight.s0, now.c.st.fight.log), 950 * pace());
}
const anyOf = L => { let r = roll() * sum(L.map(o => o.w)); return L.find(o => (r -= o.w) < 0) || L[L.length - 1]; };
function finishFight() { clearTimeout(timer); for (let i = 0; i < 300 && ['act', 'bout'].includes(now.step?.key); i++) { advance(now.step.key === 'bout' ? anyOf(now.step.list).id : '!' + now.step.best()); } last = 'act'; keep(); curtain(); }
// 把刚才这一步里发生的事一件一件演出来
function perform(from, log) {
  jump = false; chained = false; $('cast').className = ''; last = 'act'; view = { ...from }; focus = -1; set('play'); document.documentElement.classList.add('brawl'); panel(); paint(now.c); realm(!log.length); fall();
  $('go').textContent = '跳过'; $('tell').textContent = '';
  const step = (i, sung) => { if (phase !== 'play') return; if (jump || i >= log.length || !flashy()) return curtain(); if (!sung && callsIt(log[i])) return chant(() => step(i, 1), callsIt(log[i]) > 1 ? 2 : 0); timer = setTimeout(() => step(i + 1), scene(log[i])); };
  step(0);
}
// 叫魔虚罗的时候整个屏幕黑下来，把咒词念完，点一下就跳过
const callsIt = e => { const P = now.c.st.fight.pals; return e.call !== undefined ? 1 : e.by !== 'me' || e.pend ? 0 : e.wild ? 1 : e.join !== undefined && P[e.join].id === 'mahoraga' ? (P.findIndex(p => p.id === 'mahoraga') < e.join ? 2 : 1) : 0; };
const CHANT = [[['布瑠部，', '由良由良'], 2300], [['八握剑·异戒神将'], 1700], [['魔虚罗'], 1700]];
const WHEEL = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M-4-14-5.5-60H5.5L4-14ZM-4.5-72-5.5-84H5.5L4.5-72Z"/><circle r="7.5" transform="rotate(${i * 45})" cy="-90"/>`).join('')}<circle r="66" fill="none" stroke-width="11"/><circle r="17" fill="none" stroke-width="8"/></g></svg>`;
function chant(done, from = 0) {
  const box = $('chant'); let i = from, t = 0; clearTimeout(timer);
  const end = () => { clearTimeout(t); box.hidden = true; box.innerHTML = ''; box.onclick = null; done(); };
  const next = () => {
    if (box.hidden) return; if (i >= CHANT.length) return end(); const [L, ms] = CHANT[i]; let n = 0;
    box.className = 's' + i; box.style.setProperty('--k', pace()); box.innerHTML = (i > 1 ? WHEEL : '') + `<p>${L.map(x => `<span>${[...x].map(ch => `<i style="--i:${n++}">${ch}</i>`).join('')}</span>`).join('')}</p>`; $('sr').textContent = L.join(''); i++; t = setTimeout(next, ms * pace());
  };
  box.hidden = false; box.onclick = end; next();
}
// 有专属画面的招
const BYNAME = {}; for (const [k, l] of Object.entries({ bite: '撕咬 追咬 撕裂 猛扑', claw: '扑杀 虎爪 雷爪', tongue: '长舌', coil: '巨口 缠身', hop: '兔群 堆成山', flood: '大水', stomp: '压顶 蹦压', charge: '直撞 甩头 鹿角', dive: '俯冲 带电的翅膀', well: '齐舌 电舌 不知井底', spike: '影中突袭', grasp: '影缚', suck: '苍', ice: '霜凪 直瀑', crush: '重力', red: '赫', purple: '虚式·茈', film: '二十四帧', panel: '冻结一秒 投射咒法', accel: '叠加加速 连环掌', bind: '赤缚', pierce: '穿血', nova: '超新星', arrow: '血箭', sickle: '苅祓', edge: '血刃', say: '不许动 爆炸吧 飞出去 借来的咒言 咒言' })) for (const n of l.split(' ')) BYNAME[n] = k;
// 演多久，打中的那一下在哪儿
const SHOWN = { bite: [820, .33], claw: [820, .32], tongue: [900, .5], coil: [1150, .62], hop: [950, .4], flood: [1100, .42], stomp: [950, .28], charge: [900, .32], dive: [900, .3], well: [1250, .46], spike: [820, .25], grasp: [900, .5], suck: [1050, .74], ice: [950, .6], crush: [950, .3], fire: [980, .47], red: [1150, .46], purple: [1700, .6], blue: [850, .38], film: [1000, .5], panel: [1150, .3], accel: [1150, .67], bind: [1050, .56], pierce: [1050, .43], nova: [1200, .51], arrow: [900, .42], sickle: [950, .44], edge: [820, .32], say: [1200, .47], grand: [1250, .44], gore: [850, .33] };
const isPet = id => /^k_/.test(id || ''), actorOf = (f, e) => (e.by === 'pal' ? f.pals : e.by === 'foe' ? f.foes : [])[e.i] || {};
// 相传术式：谁打的就让谁的头像上去；咒言要说哪句、变成什么样
const SELFIE = new Set(['film', 'panel', 'accel', 'edge']), SAY = { 不许动: ['不许动', 'stop'], 爆炸吧: ['爆炸吧', 'bomb'], 飞出去: ['飞出去', 'fly'], 借来的咒言: ['不许动', 'stop'], 咒言: ['不许动', 'stop'] };
const INNATE = new Set(['red', 'purple', 'bind', 'pierce', 'nova', 'arrow', 'sickle']), BLOODY = { max: 'grand', ext: 'grand', rev: 'red' };
// 对手放出来的式神，照着你自己那几只的样子演
const RIVAL = { 玉犬: ['bite', 'w'], '玉犬·浑': ['bite', 'h'], 鵺: ['dive'], 大蛇: ['coil'], 虾蟆: ['tongue'], 贯牛: ['charge', 'k_ox'], 满象: ['flood'], 脱兔: ['hop', 3], 颚吐: ['claw', 'k_agito'], 八种式神: ['hop', 3], 潜影: ['spike'] };
function kinShown(f, e, H) {
  const k = BYNAME[e.n], me = e.by === 'me', who = me ? 'me' : actorOf(f, e).id || '', to = H[0]?.i !== undefined ? f.foes[H[0].i]?.id : H[0]?.p !== undefined ? f.pals[H[0].p]?.id : 'me';
  if (!H.length) return me ? e.n === '不可侵' ? ['hold'] : (e.n === '解除不可侵' || e.n === '收起无下限') ? ['hold', 'off'] : e.n === '苍·附拳' ? ['wrap'] : e.n === '一起扑上去' ? ['order'] : e.n === '潜影' ? ['sink', who] : null : e.n === '潜影' ? ['sink', who] : null;
  if (!me && e.n === '赤鳞跃动') return ['gore', who]; if (!isPet(who) && !me && RIVAL[e.n]) return RIVAL[e.n]; if (SELFIE.has(k)) return [k, who]; if (INNATE.has(k)) return [k]; if (k === 'say') return [k, [...SAY[e.n], to]];
  if (!me && /^gojo/.test(who) && e.n === '贴身' || me && e.x?.some(t => t.includes('被苍扯得站不稳'))) return ['blue', who];
  return me && BLOODY[e.id] ? [BLOODY[e.id]] : null;
}
// 剪影只给式神用，别人用同名的招只留下牙印和爪痕
function shownAs(f, e) { const k = BYNAME[e.n], id = actorOf(f, e).id, pet = isPet(id); if (!k) return []; if (k === 'bite') { const nm = e.s.pals?.[e.i]?.nm || ''; return [k, !pet ? 'n' : nm.includes('浑') ? 'h' : nm.includes('白') ? 'w' : 'b']; } if (k === 'claw') return [k, e.n === '雷爪' ? 'k_agito' : pet ? 'k_tiger' : '']; if (k === 'charge') return pet ? [k, e.n === '鹿角' ? 'k_deer' : 'k_ox'] : []; if (k === 'stomp') return pet ? [k, e.n === '蹦压' ? 'k_toad' : 'k_elephant'] : []; if (k === 'hop' && pet) return [k, Math.log2(+(/×(\d+)/.exec(e.s.pals?.[e.i]?.nm || '')?.[1] || 1))]; return pet || ['spike', 'grasp', 'suck', 'ice', 'crush'].includes(k) || e.n === '不知井底' ? [k] : []; }
const LOOK = { rest: 'ward', tick: 'tick' }, pace = () => [1, .55, 0][S.spd], FULL = new Set(['rain', 'storm', 'wave', 'sonic', 'fire', 'flood', 'stomp', 'well', 'suck', 'bite', 'claw', 'charge', 'dive', 'coil', 'red', 'purple', 'pierce', 'nova', 'say', 'grand', 'accel', 'film']);
const eyeOf = (by, i) => by === 'me' ? 'e-me' : by === 'wild' ? 'e-w' : (by === 'pal' ? 'e-p' : 'e-f') + i, hitEye = h => h.me ? 'e-me' : h.w ? 'e-w' : h.p !== undefined ? 'e-p' + h.p : 'e-f' + h.i;
// 把 s 里的血量换成 v 里的，用来先演动作后掉血
const oldHp = (s, v) => ({ ...s, hp: v.hp, foes: s.foes.map((u, i) => ({ ...u, hp: v.foes[i].hp })), pals: s.pals.map((p, i) => { const w = v.pals[i]; return { ...p, hp: w && !w.off && !p.off ? w.hp : p.hp }; }), wild: s.wild && { ...s.wild, hp: v.wild?.hp ?? s.wild.hp } });
function scene(e) {
  const c = now.c, f = c.st.fight, H = e.hits || [], me = e.by === 'me', ours = e.by === 'wild' ? H[0]?.i !== undefined : e.by !== 'foe', ids = H.map(hitEye), aside = e.by === 'pal' || e.by === 'foe' && H.length > 0 && !H.some(h => h.me), k = pace() * (aside ? .74 : 1), nm = e.by ? nameOfActor(f, { ...e, mute: 0 }) || '你' : '';
  const src = eyeOf(e.by, e.i), dst = ids[0] || (ours ? 'e-f' + e.s.at : 'e-me'), on = (id, n) => { const x = $(id); if (!x) return; x.classList.remove('cast', 'hit', 'numb'); x.getBoundingClientRect(); x.classList.add(n); }, hurt = n => ids.forEach((id, i) => { if (H[i].v) on(id, n || 'hit'); }), later = (fn, ms) => setTimeout(() => { if (phase === 'play') fn(); }, ms * k);
  const show = how => { view = e.s; gauge(how || 1); realm(); }, fx = (kind, col, z, ms, L = ids.length ? ids : [dst], x) => L.forEach((id, j) => Fx.play(j && FULL.has(kind) ? 'hit' : kind, src, id, col, j ? z * .85 : z, ms * k, x));
  if (!e.by) { if (e.line) say([{ t: e.line }], 1, 2); } else if (e.k !== 'tick') say([brief(c, e)], 1, 2);
  // 十影宿傩倒下，换回原身：名字砸下来，眼睛睁开，血条灌满
  if(e.by==='foe'&&e.n==='肉身再生'){
    show();Fx.play('heal',src,src,'#FFE095',1.25,580*k);blow('再生 +'+e.h,8,'foe');return 660*k;
  }
  if (e.k === 'form') {
    const id = 'e-f' + e.i; focus = e.i; view = { ...e.s, foes: e.s.foes.map((u, i) => i === e.i ? { ...u, hp: 0 } : u) }; gauge(); realm(); $('ask').textContent = '十影宿傩倒下了'; word(e.n, 12); unfold('宿傩', e.n, '十影宿傩倒下了'); quake();
    later(() => { $('cast').className = ''; show(); on(id, 'cast'); Fx.play('storm', id, id, '#FF3B30', 1.5, 1000 * k); blow(e.n, 12, 'foe'); quake(); }, 1500); return 2700 * k;
  }
  if(me&&e.n==='潜影'&&e.s.submerged){
    show();blow('潜影',8,'me');$('ask').textContent='潜影 · 本轮免疫';
    return 740*k;
  }
  if (!e.by) { const emerging=view?.submerged&&!e.s.submerged;show(); blow(e.n, 8, ''); (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 60)); return (e.k === 'note' ? 1200 : e.pop?.length ? 900 : emerging ? 620 : 480) * k; }
  focus = ours ? H[0]?.i ?? -1 : e.i ?? -1; if (e.join !== undefined || e.wild || e.call !== undefined) { view = oldHp(e.s, view); field(c, f, view); }
  const v = Math.max(0, ...H.map(h => (h.v || 0) + (h.chase || 0))); $('ask').textContent = nm; word(v ? `${e.n} ${v}` : e.n, e.t);
  const tough = H[0]?.me ? f.hpM : H[0]?.w ? f.wild.hpM : H[0]?.p !== undefined ? f.pals[H[0].p].hpM : f.foes[H[0]?.i ?? 0].hpM, z = Math.min(1.7, .75 + (H[0]?.v || 0) / tough * 2.4), low = e.c || (ours ? '' : '#FF3B30');
  if (e.call !== undefined) { const id = 'e-f' + e.call; blow('魔虚罗', 12, 'foe'); Fx.play('storm', id, id, '#C9CBD6', 1, 800 * k); on(id, 'cast'); quake(); show(); return 1000 * k; }
  if (e.wild) { show();shadowArrival(f,'wild',k);later(()=>{blow('魔虚罗',12,'');quake()},600);return 1050*k; }
  if (e.recalled?.length) {
    for (const j of e.recalled) {
      shadowArrival(f,j,k,true);
    }
    later(() => { show(); field(c,f,e.s); }, 500);
    return 700*k;
  }
  if (e.join !== undefined) return entrance(e, f, k, show, later);
  if (e.vow) { unfold(me ? '' : nm, me ? e.n : '立下束缚', me ? '立下束缚' : nm); quake(); Fx.play('scale', src, src, '#B36BFF', 1.2, 1000 * k); on(src, 'cast'); show(); later(() => { $('cast').className = ''; }, 950); return 1250 * k; }
  if (e.pend && e.k !== 'dom') { blow(e.n, 12, ours ? 'me' : 'foe'); on(src, 'cast'); show(); return 760 * k; }
  // 领域对抗的盘转完了，直接写谁赢了
  if (e.clash) { show(); blow({ win: '你赢了', tie: '平手', lose: shortOf(f.foes[e.vs].nm) + '赢了' }[e.clash], e.clash === 'win' ? 8 : 10, ''); quake(); if (v) { hurt(); fx('tick', '#fff', z, 620); } (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 300)); return 1250 * k; }
  if (e.k === 'dom' && (e.pend || e.s.dom || e.s.foes.some(u => u.dom))) {
    // 开领域。对方的领域也开着的话，舞台劈成两半，等着转盘分高下
    view = e.pend ? e.s : oldHp(e.s, view); gauge(1); realm(); unfold(me ? '' : nm, me ? artById(e.den)?.dom || domName(c) : e.n); quake(); on(src, 'cast'); if (e.pend) return 1700 * k;
    if(e.n.includes('盖棺铁围山')||e.den==='volcano')later(()=>volcanoFX('盖棺铁围山',src,ids,k),1050);
    later(() => { show(); if (v) { hurt(); fx('tick', '#fff', z, 620); } (e.pop || []).forEach(([id, t]) => pop(id, t, ' trait')); }, 1500); return 2400 * k;
  }
  // 神兵解放：先喊名字，再砸下去
  if (e.relic && !H.length) { unfold('', e.relic, '解放'); quake(); on(src, 'cast'); later(() => { $('cast').className = ''; show(); Fx.play('ward', 'e-me', 'e-me', '#D1F7FD', 1.7, 1000 * k); Fx.play('fix', 'e-me', 'e-me', '', 1.3, 900 * k); blow('刀枪不入', 18, 'me'); quake(); }, 1200); return 2300 * k; }
  if (e.relic) {
    view = oldHp(e.s, view); gauge(1); unfold('', e.relic, '解放'); quake(); on(src, 'cast');
    later(() => { $('cast').className = ''; show(); hurt(); fx(LOOK[e.k] || e.k, e.c || '#D1F7FD', 1.7, 1000); Fx.play('storm', src, dst, e.c || '#D1F7FD', 1.2, 900 * k); blow(e.n, 18, 'me'); quake(); }, 1200); return 2500 * k;
  }
  if(e.flung!=null){
    const box=$('duo'),to=e.s.cells.me;
    const dx=(e.flung%boardSize-to%boardSize)*(box.clientWidth-9)/boardSize;
    const dy=(Math.floor(e.flung/boardSize)-Math.floor(to/boardSize))*(box.clientHeight-20)/boardSize;
    blow(e.n,12,'foe'); Fx.play('hit','e-w','e-me','#ffe5ac',1.4,300*k);
    later(()=>{
      show();field(c,f,e.s);
      box.querySelector('.unit.me')?.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px',offset:.8},{translate:dx*.05+'px '+dy*.05+'px',offset:.9},{translate:'0px 0px'}],{duration:370*k,easing:'ease-out'});
    },115);
    later(()=>{quake();on('e-me','hit')},365);
    return 695*k;
  }
  if(e.ventCell!=null){
    volcanoFX('火山口',src,[e.ventCell],k);
    later(()=>{show();hurt();blow(e.n,e.t,'foe');if(H.some(h=>h.v))quake()},245);
    return 820*k;
  }
  if(e.impact!=null){
    meteorStrike(e.impact,k);
    later(()=>{quake();show();hurt();blow(e.n,e.t,ours?'me':'foe');if(e.risen)Fx.play('heal','e-me','e-me','',1.4,630*k)},620);
    return 1310*k;
  }
  if (e.risen) {
    // 血条先见底，眼睛闭上，再自己睁开
    blow(e.n, e.t, 'foe'); fx(e.k === 'dom' ? 'tick' : LOOK[e.k] || e.k, '#FF3B30', 1.3, 600); later(() => { view = { ...e.s, hp: 0 }; gauge(1); realm(); on('e-me', 'hit'); }, 260);
    later(() => { show(); Fx.play('heal', 'e-me', 'e-me', '', 1.5, 900 * k); Fx.play('fix', 'e-me', 'e-me', '', 1, 900 * k); blow(c.kind.id === 'curse' ? '打不散' : '死里逃生', 8, ''); quake(); }, 1050); return 2000 * k;
  }

  if (e.k === 'tick') { (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 200)); blow(e.n, e.t, ours ? 'me' : 'foe'); show(); hurt(); fx(e.fx || 'tick', e.c || (me ? '' : '#FF3B30'), z, 460); return 430 * k; }
  // 变身：天先黑下来，雷砸在自己身上，再亮出是第几重
  if (e.form) {
    Fx.play('amber', src, dst, '#5CEBFF', .8 + e.form * .2, 1000 * k); on(src, 'cast'); later(() => { blow(e.n, '#5CEBFF', ''); quake(); }, 160);
    later(() => { show(); on(dst, 'hit'); Fx.play('spark', src, dst, '#5CEBFF', 1, 480 * k); }, 560); return 1200 * k;
  }
  blow(e.n, e.t, ours ? 'me' : 'foe'); on(src, 'cast'); (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 430));
  // 停在无下限前面的那些招：打不进去，只亮一圈
  const shut = H.filter(h => h.stop).map(hitEye); if (shut.length) later(() => shut.forEach(id => { const m = H.find(h => hitEye(h) === id); Fx.play(m?.miss || m?.me && !e.s.hold ? 'ward' : 'halt', src, id, '', 1, 720 * k); pop(id, m?.miss || '碰不到', ' shut'); }), 260);
  if (shut.length && shut.length === H.length) { if (e.k !== 'tick') Fx.play('hit', src, dst, '#8FB0FF', .45, 420 * k); later(show, 380); return 860 * k; }
  const self = !ids.length, kin = e.k !== 'dark' && e.k !== 'dom' && kinShown(f, e, H), [mine, form2] = kin || (!self && e.k !== 'dark' && e.k !== 'dom' ? shownAs(f, e) : []), kind = e.fx || (e.id === 'rest' ? 'ward' : mine || LOOK[e.k] || e.k), [run, land] = SHOWN[kind] || [700, 0]; if (['火山口','火砾虫','熔岩掌'].includes(e.n)&&ids.length) volcanoFX(e.n,src,H.filter(h=>!h.stop).map(hitEye),k); else if (e.aid !== undefined) Fx.play('heal', 'e-p' + e.aid, 'e-p' + e.aid, '', 1, 700 * k); else if (self) Fx.play(kind === 'call' ? 'rise' : kind, src, dst, low, z, (kin ? 1000 : 700) * k, form2); else fx(kind, kind === 'red' && e.n === '赫' ? '' : low, z, run, undefined, form2);
  if (e.k === 'dark') later(kokusen, 60);
  if (e.n === '满象·喷水') fx('wave', '#64D6FF', 1.05, 610);
  for (const h of H) {
    if (h.conduct) later(() => { const eye = hitEye(h); Fx.play('shock',eye,eye,'#6EEBFF',1,400*k); pop(eye,'引雷',' trait'); }, 190);
    if (h.arcFrom) later(() => { const eye = hitEye(h); Fx.play('conduct',hitEye(h.arcFrom),eye,'#70E6FF',1,480*k); pop(eye,'传导',' trait'); }, 265);
  }
  const chase = H.some(h => h.chase), boom = Math.max(0, ...H.map(h => h.boom || 0)), wait = land && !self ? run * land : v ? 280 : 120;
  later(() => { if (chase) { view = { ...e.s, foes: e.s.foes.map((u, i) => { const d = H.find(h => h.i === i)?.chase; return d ? { ...u, hp: u.hp + d } : u; }) }; gauge(1); realm(); } else show(); hurt(); if (v && (z > 1.25 && e.k !== 'dark' || boom > 2 || kind === 'fire')) quake(); }, wait);
  // 打中之后跟着来的那些：留下的电、追过去的雷、被电麻、碰到你反被电
  let more = wait > 300 ? 260 : 0; const V = '#5CEBFF', zapped = H.filter(h => h.zap && h.v).map(hitEye), numb = H.filter(h => h.numb).map(hitEye);
  if (zapped.length) later(() => fx('spark', V, 1, 460, zapped), 340 + more);
  if (chase) { later(() => { fx('chase', V, 1, 420, H.filter(h => h.chase).map(hitEye)); hurt(); show('zap'); }, 520 + more); more += 150; }
  if (e.spill) later(() => { Fx.play('tick', src, dst, '#FFE9A8', .9, 480 * k); on(dst, 'hit'); }, 240);
  if (e.back) { later(() => Fx.play('shock', 'e-me', src, V, 1, 380 * k), 430); more += 60; }
  if (run > 900) more += run - 900;
  // 扑出去的就是场上那张头像，它离场的这会儿原位空着
  if (mine && flashy() && isPet(actorOf(f, e).id) && ['bite', 'claw', 'charge', 'dive', 'stomp', 'coil'].includes(kind) && form2 !== 'n' && !(kind === 'claw' && !form2)) { const u = $(src)?.parentElement; u?.classList.add('off-seat'); later(() => u?.classList.remove('off-seat'), run * .93); }
  // 玉犬散了一只，另一只当场变成浑
  if (e.x?.some(t => t.includes('变成了玉犬·浑'))) { const D = H.filter(h => h.p !== undefined && f.pals[h.p]?.dog).map(h => h.p).find(i => e.s.pals[i].hp <= 0), m = D === undefined ? -1 : f.pals.findIndex((q, i) => i !== D && q.pair === f.pals[D].pair && q.dog); if (m >= 0) { later(() => { Fx.play('hun', 'e-p' + D, 'e-p' + m, '', 1, 1500 * k); }, 700 + more); later(() => { blow('玉犬·浑', 12, ''); quake(); }, 1420 + more); more += 1500; } }
  if (numb.length) { later(() => { fx('shock', V, 1, 640, numb); numb.forEach(id => on(id, 'numb')); blow(e.x.some(t => t.includes('冻在原地')) ? '冻住' : '电麻', '#5CEBFF', ''); }, 560 + more); more += 360; }
  return ((v ? 900 : 760) + more) * k;
}
// 式神从影子里钻出来，咒骸从天上掉下来，人从场边冲进来。每种式神落地的时候还带着自己那一手
function shadowArrival(f,i,k,back=false,second=false){
  const id=i==='wild'?'e-w':'e-p'+i,p=i==='wild'?{id:'mahoraga'}:f.pals[i],el=$(id);
  if(!el||!flashy()||!k)return;
  const colors={k_nue:'#ffdd57',k_toad:'#a4ed96',k_deer:'#98ffd3',k_ox:'#ffb452',k_orochi:'#c69aff',k_tiger:'#ff873e',k_elephant:'#73d6ff',mahoraga:'#f6d782'};
  const ms=(back?650:990)*k,delay=second?.105:0;
  const col=colors[p.id]||(p.dog==='b'?'#98acdc':'#f2f3e8');
  // 先量落点再启动头像动画，避免读取到压扁后的高度。
  Fx.play('shadowGate','e-me',id,col,1,ms,{id:p.id,back,delay,side:p.dog==='b'?-1:1});
  const lift=p.id==='k_nue'?-36:p.id==='k_hare'?-29:p.id==='k_elephant'?-5:-15;
  const frames=[
    {offset:0,opacity:0,clipPath:'inset(100% 0 0)',transform:'translateY(46%)',filter:'brightness(0)'},
    {offset:.24,opacity:1,clipPath:'inset(92% 0 0)',transform:'translateY(5%)',filter:'brightness(0)'},
    {offset:.46,opacity:1,clipPath:'inset(0% 0 0)',transform:'translateY('+lift+'%)',filter:'brightness(0)'},
    {offset:.58,opacity:1,clipPath:'inset(0% 0 0)',transform:'translateY(3%)',filter:'brightness(1.42)'},
    {offset:.76,opacity:1,clipPath:'inset(0% 0 0)',transform:'none',filter:'none'},
    {offset:1,opacity:1,clipPath:'inset(0% 0 0)',transform:'none',filter:'none'}
  ];
  const timing={duration:ms*(1-delay),delay:ms*delay,direction:back?'reverse':'normal',fill:back?'forwards':'backwards'};
  el.animate(frames,timing);
  el.parentElement?.querySelector('.cap')?.animate([{opacity:0},{offset:.61,opacity:0},{opacity:1}],timing);
}
function enterAs(el, how, ms) { if (!el || !flashy()) return; el.classList.remove('in-shadow', 'in-drop', 'in-dash', 'in-foe', 'in-merge'); el.getBoundingClientRect(); el.classList.add(how); if (how === 'in-shadow') { const p = document.createElement('i'); p.className = 'pool'; el.prepend(p); setTimeout(() => p.remove(), 1300); } setTimeout(() => el.classList.remove(how), ms); }
function entrance(e, f, k, show, later) {
  const p = f.pals[e.join], id = 'e-p' + e.join, sk = SK[p.id], doll = isDoll(p), mix = p.mix && (p.id === 'k_well' ? 'wellup' : 'merge'), how = mix ? 'in-merge' : sk ? 'in-shadow' : doll ? 'in-drop' : 'in-dash', g = $('stage'), ms = (mix ? 2500 : 1250) * k;
  if(sk&&!mix){
    show();
    shadowArrival(f,e.join,k);
    if(e.join2!==undefined)shadowArrival(f,e.join2,k,false,true);
    return 1010*k;
  }
  show(); for (const n of [id, e.join2 === undefined ? '' : 'e-p' + e.join2]) { const U = n && $(n)?.parentElement; if (U) { U.style.setProperty('--k', k); enterAs(U, how, ms); } }
  // 嵌合兽和不知井底：先在场子中间把材料的影子叠起来，再落到自己的位置上
  if (mix) { later(() => Fx.play(mix, id, id, p.id === 'k_agito' ? 'agito' : '', 1, 2100 * k, p.mix), 40); later(() => { blow(p.nm, p.id === 'k_agito' ? 13 : 12, ''); quake(); }, mix === 'merge' ? 1480 : 1860); return 2550 * k; }
  later(()=>{blow(p.nm,8,'');Fx.play(doll?'tick':'fix',id,id,doll?'#F6F2E6':'',1,720*k);if(doll)quake()},doll?300:260);
  return 1000*k;

}
// 在谁的眼睛上面跳一行小字
function pop(id, t, cls) { const e = $(id)?.parentElement, box = $('hud'); if (!e || !flashy()) return; const S0 = $('stage').getBoundingClientRect(), r = e.getBoundingClientRect(), d = document.createElement('q'); d.textContent = t; d.className = cls; d.style.left = r.left - S0.left + r.width / 2 + 'px'; d.style.top = Math.max(arena ? 58 : 0, r.top - S0.top - 6) + 'px'; box.append(d); setTimeout(() => d.remove(), 1300); }
function blow(t, tier, side) { const e = $('blow'); e.textContent = t; e.style.color = tint(tier); e.style.setProperty('--n', Math.max(3, [...t].length)); e.className = ''; e.getBoundingClientRect(); e.className = 'go ' + side; }
// 演完了，要么又轮到你，要么这一战已经打完
function curtain() {
  clearTimeout(timer); $('chant').hidden = true; view = null; focus = -1; Fx.stop(); $('blow').className = $('cast').className = ''; landed = performance.now();
  const c = now.c, st = now.step, f = c.st.fight;
  if (st?.key === 'act') return arms(); if (st?.key === 'bout') return bout();
  if (!st) sealTale();
  set('done'); panel(); paint(c); realm(); fall(); $('ask').textContent = `打了${Math.min(endOf(f), f.r)}轮`; word(c.st.won ? '赢了' : '输了', c.st.won ? 8 : 10); say(c.st.say.slice(f.log.filter(e => e.line).length).slice(-4)); $('go').textContent = st ? st.btn : '看结局';
  if (c.st.won && flashy()) burst(c.st.ch[c.st.ch.length - 1].flag ? 12 : 8);
  if (S.auto) timer = setTimeout(press, pause());
}
function fresh() { S.wish = nextWish.take(); S.base = S.hero = null; S.picks = []; S.on = false; S.boon = S.luck = undefined; chained = false; redo(); keep(); show(); if (S.auto && phase === 'ready') spin(); }
function begin() {
  // 同一个角色重走剧情另记一条，上一次的结局还留着
  if (PAST.some(r => r.id === S.id && (r.b || r.p))) { S.id = Date.now(); PAST = [{ id: S.id, h: S.hero, b: null }, ...PAST].slice(0, 60); keepPast(); }
  const G = pickGhosts(PAST, S.id); S.base = { ...S.hero, ...(G.length ? { ghosts: G } : {}), web: S.net === 0 ? 0 : S.picks.length + 1 }; S.picks = []; S.on = true; last = ''; chained = false; $('hist').open = false; redo(); card(); }
// 换时间节点：帐整个落下来，写上这一章的名字
function card() {
  advance('go'); last = 'turn'; chained = false; S.base = snap(now.c); S.picks = []; keep(); landed = performance.now();
  title(now.c.st.say); if (S.auto) timer = setTimeout(press, pause());
}
function title(text) {
  const c = now.c, st = c.st, n = here(c);
  place(); set('card'); panel(); fall(); paint(c);
  big(`时间节点 ${st.i + 1} / ${st.path.length}`, n.n, 8, '');
  $('ask').textContent = '时间来到'; word(n.date, 8); say(text); $('sr').textContent = `${n.date}，${n.n}`; $('go').textContent = now.step.btn; $('hub').style.color = '';
}
function burst(t) { const r = $('rays'); r.style.setProperty('--burst', FILL[t]); r.setAttribute('class', ''); r.getBoundingClientRect(); r.setAttribute('class', 'go'); }
const quake = () => { const g = $('stage'); g.classList.remove('jolt'); g.getBoundingClientRect(); g.classList.add('jolt'); };
function kokusen() { const r = $('rays'), g = $('stage'); r.setAttribute('class', ''); g.classList.remove('shake'); g.getBoundingClientRect(); r.setAttribute('class', 'go dark'); g.classList.add('shake'); }

/* ---------- 画面 ---------- */
// 打起来的时候，舞台顶上是两边的血量和咒力，转盘往下让一让
function set(p) {
  if(p==='play' && phase!=='play' && arena && innerWidth<920 && $('stage').getBoundingClientRect().top < -30) $('stage').scrollIntoView({block:'start',behavior:'instant'});
  phase = p; $('luck').hidden = true; const bout = now.step?.key === 'bout' && ['ready', 'spin', 'done'].includes(p) || p === 'done' && last === 'bout'; const crowd = ['team', 'mob', 'third'].filter(k => $('stage').classList.contains(k)); $('stage').className = [p, ...(arena ? ['fight', ...crowd] : [])].join(' ') + (deep ? ' inside' : '') + (naming ? ' naming' : '') + (bout ? ' bout' : ''); $('pick').hidden = p !== 'pick' && !((p === 'play' || bout) && $('pick').className === 'moves'); const h = document.documentElement.classList; h.toggle('choosing', p === 'pick'); if (p !== 'pick' && p !== 'play' && !bout) h.remove('brawl'); }
function word(t, tier) { const h = $('hit'); h.textContent = t; h.style.setProperty('--n', Math.max(4, [...t].reduce((n, x) => n + (x < '\u2000' ? .58 : 1), .15))); h.style.color = tier === undefined ? '' : tint(tier); }
function big(top, text, tier, low) { const [a, b, i] = $('grade').children; a.textContent = top; b.textContent = text; b.style.color = tint(tier); b.style.setProperty('--n', Math.max(3, [...text].length)); i.textContent = low; b.replaceWith(b); }
// 每个时间节点的天色和天际线
function place() {
  const st = now.c.st, id = st && st.i >= 0 ? st.path[st.i] : now.c.era ? pathOf(now.c.era.id)[0] : '', n = NODES[id], g = $('stage');
  document.documentElement.classList.toggle('story', S.on);
  ['--sky', '--sky2', '--dot'].forEach((k, i) => n ? g.style.setProperty(k, n.sky[i]) : g.style.removeProperty(k));
  const town = id || 'home'; if (g.dataset.town !== town) { g.dataset.town = town; Town.draw($('town'), town); }
  const [d, b] = $('when').children; d.textContent = n ? restNow(now.c) ? '大事之后' : n.date : ''; b.textContent = n ? restNow(now.c) ? '余生' : n.n : '';
}
function fall() {
  const c = now.c, H = $('stage').clientHeight;
  if (S.on) {
    const st = c.st, p = (st.i + .3) / st.path.length;
    return $('stage').style.setProperty('--fall', (phase === 'card' || phase === 'end' || !now.step ? H * 1.5 - 2 : (innerWidth < 920 ? 96 : 150) + p * H * .62) + 'px');
  }
  const done = c.log.length;
  const left = !now.step ? 0 : (c.tier === undefined) + (c.art === undefined) + (c.has === undefined) + STATS.filter(s => c.stats[s.id] === undefined).length + (c.want === undefined ? 3 : c.want - c.skills.filter(s => !s.free).length) + !c.branch + !c.kind + !c.era + !c.sex + (c.age === undefined);
  const p = done / (done + left);
  $('stage').style.setProperty('--fall', (now.step ? (innerWidth < 920 ? 112 : 160) + p * H * .86 : H * 1.5) + 'px');
}
const GRADED = new Set(['lv', 'rct', 'gift', 'd-foe', 'd-lv', 'd-rct']);
function cell(id, text, tier, old) {
  const d = $(id.includes('-') ? id : 'r-' + id).lastElementChild; d.textContent = '';
  if (old) { const s = document.createElement('s'); s.textContent = old; d.append(s); }
  d.append(text ?? '—'); d.style.color = text ? (GRADED.has(id) ? INK[tier] : tint(tier ?? 5)) : ''; d.className = (text || '').length > 8 ? 'xs' : (text || '').length > 6 ? 'sm' : '';
  return d;
}
const who = c => !c.kind ? null : !c.branch ? c.kind.n : c.kind.id === 'curse' ? (c.st?.age >= 900 ? '千年' : c.st?.age >= 90 ? '百年' : '') + '咒灵·' + (c.branch.s || c.branch.n) : c.branch.id === 'none' ? '普通人' : c.branch.n;
// half 是先前就打完了的那些局里才有的
const traitOf = c => c.heaven ? { zero: '天与咒缚·零咒力', half: '天与咒缚·肉体', force: '天与咒缚·咒力' }[c.heaven.id] : c.trait ? c.trait.n : c.trait === null ? '无' : c.has ? '有' : null;
const artOf = c => c.art ? (c.art.id === 'amber' && c.kind?.id === 'curse' ? '无限' : '') + c.art.n + (c.arts || []).map(id => '＋' + (artById(id)?.n || '')).join('') : c.lost || c.tier === 'none' ? '无术式' : c.tier ? ART_TIERS[c.tier].n : null;

// 正在做的那具咒骸，和开局抽角色一样一项一项写进面板
const dollNow = c => S.on && !arena && c.st?.doll || null;
function dollSkills(d, extra) { const L = [...d.skills, ...(extra ? [extra] : [])]; $('f-skill').innerHTML = L.length ? L.map(s => `<span style="color:${tint(s.t)}">${esc(s.n)}</span>`).join('') : `<span style="color:${tint(1)}">${d.want === 0 ? '无' : '—'}</span>`; }
function paint(c, st) {
  document.querySelectorAll('#card .on').forEach(e => e.classList.remove('on')); const d = dollNow(c); $('r-clan').firstElementChild.textContent = d ? '外形' : '家族';
  if (d) {
    for (const id of ['r-pair', 'r-span', 'r-era', 'r-lv', 'r-rct', 'kit', 'toys']) $(id).hidden = true;
    cell('kind', d.branch ? d.branch.n : '咒骸', d.branch?.t ?? 3); cell('clan', d.clan?.n, d.clan?.t); cell('art', artOf(d), d.art ? d.art.t : d.tier && d.tier !== 'none' ? ART_TIERS[d.tier].t : 1); cell('trait', d.trait ? d.trait.n : d.trait === null ? '无' : d.has ? '有' : null, d.trait?.t ?? 1); cell('gift', d.stats.gift ? GIFT[d.stats.gift] : null, d.stats.gift);
    dollSkills(d); hexagon(d); lock(st); log(c); ties(c); line(c); $('fin').hidden = true; return;
  }
  const tale = S.on, up = c.st?.ups || {};
  cell('kind', who(c), (c.branch || c.kind)?.t);
  cell('sex', sexText(c), 7); cell('age', ageText(c), 7); $('r-pair').hidden = tale && !c.sex && c.age === undefined;
  cell('clan', c.clan ? c.clan.n : c.kind && c.kind.id !== 'sorcerer' ? '无' : null, c.clan?.t ?? 1);
  cell('art', artOf(c), c.art ? c.art.t : c.tier && c.tier !== 'none' && !c.lost ? ART_TIERS[c.tier].t : 1, c.lost?.n);
  cell('trait', traitOf(c), c.heaven?.t ?? c.trait?.t ?? 1);
  cell('gift', c.stats.gift ? GIFT[c.stats.gift] + (up.gift ? '↑' : '') : null, c.stats.gift);
  cell('era', c.era?.n, c.era?.t);
  $('r-era').hidden = tale; $('r-lv').hidden = !tale; { const s = tale && spanText(c); $('r-span').hidden = !s; if (s) cell('span', s, lifeSpan(c) > 129 ? 12 : 7); }
  if (tale) cell('lv', TIER[c.grade], c.grade);
  const l = rctLv(c); $('r-rct').hidden = !tale; if (tale) { cell('rct', l ? TIER[l] : '不会', l || 1); $('r-rct').firstElementChild.textContent = c.kind.id === 'curse' ? '再生' : '反转'; }
  if (fighting()) duel(c); else { skills(c); hexagon(c, null, null, tale && HEX.some(k => c.first[k] !== c.stats[k]) ? { v: HEX.map(k => c.first[k]), c: '#fff', d: '3 3' } : null); }
  lock(st); log(c); ties(c); line(c);
  $('fin').hidden = phase !== 'end';
}
const lock = st => { const id = st && ROW[st.key], e = id && $('r-' + id)?.lastElementChild; if (e) { e.classList.remove('lock'); e.getBoundingClientRect(); e.classList.add('lock'); } };
// 打斗的时候左边一列换成对手的情况，招式都摆在上面让你挑
const fighting = () => !!now.c.st?.fight && (now.step?.key === 'act' || now.step?.key === 'bout' || last === 'bout' || last === 'act' && phase !== 'spin' && phase !== 'pick');
const foeHex = f => { const [b, o, t, a, e, g] = f.v; return { v: [o, t, a, e, g, b], c: '#FF3B30' }; };
function panel() {
  const on = fighting() || phase === 'spin' && now.step?.key === 'foe', f = fighting();
  $('town').hidden = !!f;
  if(f)nightStreet();
  $('facts').hidden = on; $('duel').hidden = !on; $('know').hidden = f; $('theirs').hidden = !f; if (f) $('kit').hidden = $('toys').hidden = true;
  if (f !== arena) { arena = f; $('stage').classList.toggle('fight', f); if (!f) { gauge.was = null; field.key = ''; $('stage').classList.remove('team', 'mob', 'third'); document.documentElement.classList.remove('crowd'); draw(); realm(1); } }
  gauge(); anvil();
}
// 锻造的时候，手上这件的每一项都写在面板最上面，转到哪一项哪一项就亮着
const FORGE = { fgrade: 1, ftype: 2, fdmg: 3, fdur: 4, marks: 5, mark: 5, felem: 5, fgift: 6, fname: 7 };
const tagged = (n, from, t) => `<span style="color:${INK[t]}">${n}${from ? `<i>（${from}）</i>` : ''}</span>`;
function anvil(st, o) {
  const c = now.c, s = S.on && !arena && c.st, m = s && (s.made || phase === 'done' && last in FORGE && s.forged), box = $('anvil'); box.hidden = !m; if (!m) return;
  const at = o ? FORGE[st.key] : phase === 'done' ? FORGE[last] : FORGE[now.step?.key], d = m.d, body = m.k && onBody(m), small = t => `<i>${t}</i>`, row = (T, i, v) => T.findIndex(x => x[i] === v), h = row(HEFT, 1, m.m), l = row(LAST_, 1, m.b), had = m.q.map(q => tagged(QK[q].n, QK[q].from, QK[q].t)).join(''), L = [
    ['用途', (d ? '防御' : '攻击') + (m.k ? small(body ? '贴身' : '手持') : ''), d ? 5 : 10], ['等级', m.g ? GRADE[m.g] : '', GRADE_T[m.g]], ['类型', TYPE[m.k]?.n, TYPE[m.k]?.t],
    [d ? '防御' : '分量', h < 0 ? '' : d ? THICK[h] + small(lighter(coverOf(m))) : HEFT[h][0], HEFT[h]?.[2]], ['耐久', l < 0 ? '' : LAST_[l][0] + small(breakOf(frailOf(c, m))), LAST_[l]?.[2]],
    ['特性', had || (s.made ? m.n ? `${'零一两三'[m.n]}个` : '' : '没有'), 5],
    ...(m.g > 5 ? [['本事', m.a ? RK[m.a].n : '', 18], ['名字', m.name || (s.made ? '' : m.n), 18]] : [])];
  if (o && L[at]) L[at] = [L[at][0], at === 5 && st.key !== 'marks' ? had + tagged(o.n, QK[o.id]?.from, o.t) : `${o.val ?? o.n}${o.mark ? small(o.mark) : ''}`, o.t];
  box.innerHTML = L.map(([k, v, t], i) => `<div class="${i === at ? 'on' : ''}"><dt>${k}</dt><dd style="color:${v ? INK[Math.max(3, t || 3)] : '#5C5E6B'}">${v || '—'}</dd></div>`).join('');
}
/* ---------- 血量和咒力 ---------- */
// focus 是顶上右边那条血现在写着谁，-1 就是你选中的那个
let focus = -1;
// 场上的人：你在左边，对手在右边，每人一只眼睛。超过一对一的时候，眼睛底下各带一条小血条、名字和接下来要放的招
const HALO = [...document.querySelectorAll('#e-me .halo')].map(e => e.outerHTML).join('');
const eyeSvg = (id, line) => `<svg class="eye" id="${id}" viewBox="-52 -52 104 104" aria-hidden="true">${HALO}<g><circle r="48.5" fill="url(#ink) #000" stroke="${line}" stroke-width="3.4"/><path d="${LASH}" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/><g class="lid"><path d="M-36 0C-21-26 21-26 36 0C21 26-21 26-36 0Z" fill="#F6F2E6"/><g clip-path="url(#almond)"><g class="ball"><circle r="16.5" fill="currentColor" stroke="url(#ink) #000" stroke-width="2.5"/><ellipse rx="4.2" ry="12" fill="url(#ink) #000"/><circle cx="7" cy="-7" r="3" fill="#fff"/></g></g></g></g></svg>`;
const buttonSvg = (id, line) => `<svg class="eye sewn" id="${id}" viewBox="-52 -52 104 104" aria-hidden="true">${HALO}<g><circle r="47" fill="url(#ink) #000" stroke="${line}" stroke-width="3.4" stroke-dasharray="10 6.4"/><g class="lid"><circle r="34" fill="currentColor"/><circle r="26" fill="none" stroke="url(#ink) #000" stroke-opacity=".32" stroke-width="3.5"/><path d="M-10-10L10 10M10-10L-10 10" stroke="#F6F2E6" stroke-width="4.5" stroke-linecap="round"/><g fill="url(#ink) #000"><circle cx="-10" cy="-10" r="4.6"/><circle cx="10" cy="-10" r="4.6"/><circle cx="-10" cy="10" r="4.6"/><circle cx="10" cy="10" r="4.6"/></g></g></g></svg>`;
/* ---------- 换头像 ---------- */
// 自己换的存在这台设备上，网页旁边放着 npc.json 的话，里面的图所有人都看得到。键是人物的编号，同一个人不同时期共用一张
const FKEY = 'jujutsu-faces', okPic = v => typeof v === 'string' && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v), clean = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => /^[\w]+$/.test(k) && okPic(v)));
// 自带的那套图默认不用，大家看到的都是眼珠子，要用在“头像”里自己开
let FACE = {}, FACE0 = {}, useArt = false; try { useArt = localStorage.getItem('jujutsu-drawn') === '1'; } catch {} try { FACE = clean(JSON.parse(localStorage.getItem(FKEY))); } catch {}
const SAME = {}; for (const k in WHO) if (!/^ghost/.test(k)) SAME[WHO[k].n] ||= k; for (const k in FOE) { const n = FOE[k].nm || FOE[k].n; if (n && !FOE[k].who && !WHO[k] && !SAME[n]) SAME[n] = k; }
// 五条悟按年代换样子：小时候、高专、蒙眼的老师、提前脱困、新宿决战
const gojoLook = id => { const c = now?.c, t = c?.st ? whenOf(c) : 0; if (id === 'gojo06' || t >= 2004 && t < 2009) return 'gojo_young'; if (t && t < 2004) return 'gojo_child'; if (id === 'gojo24' || t >= WHEN.shinjuku && t < 2020) return 'gojo_shinjuku'; return t && (flagged(c, 'gojofree') || c.st.flags?.includes('五条悟没有被封印')) ? 'gojo_white' : 'gojo'; };
const faceId = i => { const id = FOE[i]?.who || i; return SAME[WHO[id]?.n || FOE[id]?.nm || FOE[id]?.n] || id; }, faceOf = id => { const k = faceId(id), late = k === SAME['禅院真希'] && now?.c?.st && whenOf(now.c) >= WHEN.shibuya; return FACE[k] || useArt && (late && FACE0.maki_late || id === 'sukunaT' && FACE0.sukuna_ten || k === 'gojo' && FACE0[gojoLook(id)] || (id === 'geto06' || id === 'geto07' || id === 'geto' && now?.c?.st && whenOf(now.c) < WHEN.geto) && FACE0.geto_young || k === SAME['羂索'] && now?.c?.st && Math.floor(whenOf(now.c) / 100) === 18 && FACE0.kamo_meiji || FACE0[k]) || ''; }, thumb = id => { const s = faceOf(id); return s ? `<img class="fc" src="${s}" alt="">` : ''; };
// 自带头像原本朝哪边：打起来我方要朝右看、对面朝左看，反了的就翻过来。正脸的不动
const LOOK_L = new Set('k_dog k_dog_b k_dog_h k_agito k_elephant k_hare geto toji utahime ijichi naobito mai yaga riko yuki naoya kirara higuruma kashimo hakari kamoN maki_late kusakabe shoko k_tiger k_nue k_orochi k_deer jinichi ogi nobu kenjaku24 geto_young kamo_meiji uraume todo panda86 hanami miwa momo mecha ino nanako haruta juzo larue kong eso yorozu uro yuka amai gojo_child gojo_young gojo_white gojo_shinjuku'.split(' ')), LOOK_R = new Set('sukuna nobara maki mahito meimei'.split(' '));
Fx.face = id => { const s = id === 'k_dog_h' ? faceOf(id) || faceOf('k_dog_b') : faceOf(id); if (!s) return null; const k = Object.keys(FACE0).find(k => FACE0[k] === s); return { src: s, left: LOOK_L.has(k), right: LOOK_R.has(k) }; };
function dress(e, id) {
  e?.parentElement?.classList.toggle('makora',id==='mahoraga');
  const s = faceOf(id), g = e?.querySelector(':scope > g:last-of-type'); if (!g) return; let f = g.querySelector('.face'); e.classList.toggle('pic', !!s); if (!s) return f?.remove();
  if (!f) { g.insertAdjacentHTML('beforeend', '<image class="face" x="-46.9" y="-46.9" width="93.8" height="93.8" preserveAspectRatio="xMidYMid slice" clip-path="url(#faceclip)"/>'); f = g.querySelector('.face'); } if (f.getAttribute('href') !== s) f.setAttribute('href', s);
  const k = Object.keys(FACE0).find(k => FACE0[k] === s); f.classList.toggle('lf', LOOK_L.has(k)); f.classList.toggle('rf', LOOK_R.has(k));
}
function refaced() { field.key = ''; if (now) { dress($('e-me'), 'me'); if (arena) gauge(); ties(now.c); } }
const saveFaces = () => { try { localStorage.setItem(FKEY, JSON.stringify(FACE)); return true; } catch { return false; } };
// 能换图的都在这里：人物、咒灵、式神
const roster = () => { const N = { me: '你自己' }, put = (k, n) => { if (n && !N[k]) N[k] = n; }; for (const k in WHO) if (!/^ghost/.test(k)) put(faceId(k), WHO[k].n); for (const k in FOE) if (!/^ghost/.test(k)) put(faceId(k), WHO[faceId(k)]?.n || FOE[k].nm || FOE[k].n); for (const q of SHIKI) put(q.id, q.n); put('k_dog_b', '玉犬·黑'); put('k_dog_h', '玉犬·浑'); put('k_well', '不知井底'); put('k_fuse', '嵌合兽'); return N; };
let hunting = '';
function facesPage() {
  $('faces-eye').setAttribute('aria-pressed', !useArt); $('faces-pic').setAttribute('aria-pressed', useArt);
  const N = roster(), rel = now.c.st?.rel || {}, ff = now.c.st?.fight?.foes.map(u => faceId(u.id)) || [], rank = k => (k === 'me' ? 0 : faceOf(k) ? 1 : ff.includes(k) ? 2 : rel[k] ? 3 : 4), L = Object.keys(N).filter(k => !hunting || N[k].includes(hunting)).sort((a, b) => rank(a) - rank(b));
  $('faces-g').innerHTML = L.map(k => `<button data-face="${k}">${thumb(k) || '<i></i>'}<span>${esc(N[k])}</span></button>`).join('') || '<p>没有这个名字。</p>'; const n = Object.keys(FACE).length; $('faces-n').textContent = n ? `你换了${n}张。` : '还没有换过。';
}
function facesOpen() { hunting = $('faces-q').value = ''; $('faces-m').textContent = ''; facesPage(); $('faces').showModal(); $('faces').scrollTop = 0; }
const load = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u; });
// 裁成小方图。x、y 是看着图上的哪一点，z 放大几倍
function shrink(img, x, y, z, S = 192) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), w = Math.min(img.naturalWidth, img.naturalHeight) / z; c.width = c.height = S; g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.imageSmoothingQuality = 'high'; g.drawImage(img, x - w / 2, y - w / 2, w, w, 0, 0, S, S);
  const p = c.toDataURL('image/webp', .84); return p.startsWith('data:image/webp') ? p : c.toDataURL('image/jpeg', .86);
}
const crop = { k: '', img: null, x: 0, y: 0, z: 1 };
function cropDraw() {
  const { img } = crop, c = $('crop-c'), g = c.getContext('2d'), S = c.width, w = Math.min(img.naturalWidth, img.naturalHeight) / crop.z; crop.x = clamp(crop.x, w / 2, img.naturalWidth - w / 2); crop.y = clamp(crop.y, w / 2, img.naturalHeight - w / 2);
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.drawImage(img, crop.x - w / 2, crop.y - w / 2, w, w, 0, 0, S, S);
}
const pickFace = k => { crop.k = k; $('face-1').value = ''; $('face-1').click(); };
$('face-1').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const img = await load(f); Object.assign(crop, { img, x: img.naturalWidth / 2, y: img.naturalHeight > img.naturalWidth ? img.naturalWidth * .55 : img.naturalHeight / 2, z: 1 }); $('crop-z').value = 1; $('crop-h').textContent = roster()[crop.k] || '头像'; $('crop').showModal(); cropDraw(); } catch { $('faces-m').textContent = '这张图打不开，换一张试试。'; } };
{ const c = $('crop-c'); let at = null; c.onpointerdown = e => { at = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!at) return; const q = Math.min(crop.img.naturalWidth, crop.img.naturalHeight) / crop.z / c.clientWidth; crop.x -= (e.clientX - at[0]) * q; crop.y -= (e.clientY - at[1]) * q; at = [e.clientX, e.clientY]; cropDraw(); }; c.onpointerup = c.onpointercancel = () => at = null; }
$('crop-z').oninput = e => { crop.z = +e.target.value; cropDraw(); };
function setFace(k, v) { const was = FACE[k]; if (v) FACE[k] = v; else delete FACE[k]; if (saveFaces()) return true; if (was) FACE[k] = was; else delete FACE[k]; return false; }
const reopen = () => { refaced(); if ($('faces').open) facesPage(); if ($('unit').open) { const b = $('unit-b').querySelector('.uf'); if (b) b.outerHTML = faceRow(b.dataset.k); } };
$('crop-ok').onclick = () => { const ok = setFace(crop.k, shrink(crop.img, crop.x, crop.y, crop.z)); $('crop').close(); $('faces-m').textContent = ok ? '' : '这台设备存满了，先去掉几张再换。'; reopen(); };
const faceRow = k => `<div class="uf" data-k="${k}">${thumb(k)}<button class="plain" data-face="${k}">${faceOf(k) ? '换一张图' : '换成图片'}</button>${FACE[faceId(k)] ? `<button class="plain" data-eye="${k}">换回眼睛</button>` : ''}</div>`;
$('unit-b').addEventListener('click', e => { const b = e.target.closest('[data-face],[data-eye]'); if (!b) return; if (b.dataset.face) return pickFace(faceId(b.dataset.face)); setFace(faceId(b.dataset.eye)); reopen(); });
$('faces-g').onclick = e => { const b = e.target.closest('[data-face]'); if (b) pickFace(b.dataset.face); }; $('faces-q').oninput = e => { hunting = e.target.value.trim(); facesPage(); };
// 一次选很多张：文件名里写着谁的名字就换给谁
$('faces-all').onclick = () => { $('face-n').value = ''; $('face-n').click(); };
$('face-n').onchange = async e => {
  const N = Object.entries(roster()).sort((a, b) => b[1].length - a[1].length), lost = []; let n = 0, full = false;
  for (const f of e.target.files) { const nm = f.name.normalize('NFC').replace(/\.[^.]*$/, ''), hit = N.find(([, v]) => nm.includes(v)); if (!hit) { lost.push(nm); continue; } try { const i = await load(f), w = i.naturalWidth, h = i.naturalHeight; if (setFace(hit[0], shrink(i, w / 2, h > w ? w * .55 : h / 2, 1))) n++; else full = true; } catch { lost.push(nm); } }
  $('faces-m').textContent = `换好了${n}张。` + (full ? '这台设备存满了，剩下的没存上。' : '') + (lost.length ? `没认出来的有${lost.slice(0, 6).join('、')}${lost.length > 6 ? `等${lost.length}张` : ''}，把文件名改成人物的名字再试。` : ''); reopen();
};
$('faces-out').onclick = () => { if (!Object.keys(FACE).length) { $('faces-m').textContent = '还没有换过图，没有东西可以打包。'; return; } const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(FACE)], { type: 'application/json' })); a.href = u; a.download = 'npc.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
$('faces-in').onclick = () => { $('face-j').value = ''; $('face-j').click(); };
$('face-j').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const o = clean(JSON.parse(await f.text())), n = Object.keys(o).length, was = FACE; if (!n) throw 0; FACE = { ...FACE, ...o }; if (saveFaces()) $('faces-m').textContent = `导入了${n}张。`; else { FACE = was; $('faces-m').textContent = '这台设备存满了，没有导进来。'; } } catch { $('faces-m').textContent = '这个文件不是头像包。'; } reopen(); };
$('faces-no').onclick = e => { if (!Object.keys(FACE).length) return; if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = '再点一次全部去掉'; setTimeout(() => { e.target.dataset.sure = ''; e.target.textContent = '全部换回眼睛'; }, 2500); return; } FACE = {}; saveFaces(); e.target.dataset.sure = ''; e.target.textContent = '全部换回眼睛'; reopen(); };
const fetchFaces = () => window.NPC_FACES || /^http/.test(location.protocol) ? (window.NPC_FACES ? Promise.resolve(window.NPC_FACES) : fetch('npc.json').then(r => r.ok ? r.json() : null)).then(o => { FACE0 = clean(o); if (!Object.keys(FACE0).length) throw 0; reopen(); }) : Promise.reject();
if (useArt) fetchFaces().catch(() => {});
const dressAs = v => { useArt = v; queueMicrotask(() => artLabel()); try { localStorage.setItem('jujutsu-drawn', v ? '1' : ''); } catch {} $('faces-m').textContent = ''; reopen(); if (v && !Object.keys(FACE0).length) fetchFaces().catch(() => { $('faces-m').textContent = '头像没有下载下来，过一会儿再试。'; }); };
const artLabel = () => { $('b-art').textContent = useArt ? '用眼珠子' : '换头像'; $('b-art').setAttribute('aria-pressed', useArt); };
$('b-art').onclick = () => { dressAs(!useArt); artLabel(); }; artLabel();
$('faces-eye').onclick = () => dressAs(false); $('faces-pic').onclick = () => dressAs(true);
// 魔虚罗头上戴着的轮子，八根辐条。平时慢慢转，适应了一样东西就咔地转过去一格，旁边写着它适应了什么
const COG = (() => {
  const spokes=Array.from({length:8},(_,i)=>`<g transform="rotate(${45*i})">
    <path d="M0-15V-83" stroke="#f6d47f" stroke-width="7"/>
    <circle cy="-83" r="11" fill="${i?'#d8a64c':'#fff5bd'}" stroke="#ffecae" stroke-width="3"/>
    <circle cy="-86" cx="-2" r="3" fill="white" stroke="none"/></g>`).join('');
  return `<span class="fa" aria-hidden="true"><i><svg viewBox="-100 -100 200 200">
    <circle r="57" stroke="#523519" stroke-width="16"/><circle r="57" stroke="#ffde88" stroke-width="8"/>
    ${spokes}<circle r="17" stroke="#ffedb7" stroke-width="5" fill="#603b1c"/>
    <path d="M0-12L9 0 0 12-9 0Z" fill="#fff6d2" stroke="none"/>
    <path d="M-9-68L0-48 9-68Z" fill="#fffce9" stroke="none"/>
  </svg></i></span><span class="fit"></span>`;
})();
function adaptationText(q){
  const lines=(q?.l||[]).map(([n,v])=>n+(v===101?' 免疫':v===100?' 已穿透':' −'+v+'%'));
  if(q?.partial)lines.unshift('无下限 1/2');
  return lines.join('　')||'尚未适应';
}
function cog(id, q, was) {
  const u = $(id)?.parentElement, e = u?.querySelector('.fa'); if (!e) return; const g = q?.g || 0, t = u.querySelector('.fit');
  const changed=was!==undefined&&g>was;
  e.style.setProperty('--g',g*45+'deg');
  e.classList.toggle('awakened',g>0);
  if(changed&&flashy()){
    const ring=e.querySelector('svg');
    ring.getAnimations().forEach(a=>a.cancel());
    ring.animate([{transform:'rotate('+was*45+'deg)'},{transform:'rotate('+(g*45+6)+'deg)',offset:.75},{transform:'rotate('+g*45+'deg)'}],{duration:520*pace(),easing:'cubic-bezier(.25,.8,.3,1)'});
    e.animate([{filter:'brightness(1)'},{filter:'brightness(1.9) drop-shadow(0 0 4px #ffc044)',offset:.42},{filter:'brightness(1)'}],{duration:630*pace()});
  }
  const h = (q?.l || []).map(([n, p]) => `<em>${esc([...n].length < 6 ? n : n.includes('·') ? n.split('·').pop() : n.slice(0, 4))} <b>${p > 100 ? '免疫' : p > 99 ? '打穿' : `−${p}%`}</b></em>`).join(''); if (t.dataset.h !== h) { t.dataset.h = h; t.innerHTML = h && '<em>适应</em>' + h; }
}
// 以实际落点为中心，冲击波按棋盘横纵格距扩散。
// 火山口从目标脚下喷发，火砾虫分弧飞向各目标，熔岩掌沿攻击方向铺开裂纹。
function volcanoFX(name,src,targets,k){
  const box=$('duo'),rect=box.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const point=id=>{
    const r=$(id)?.getBoundingClientRect();
    return r&&[r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
  };
  const origin=point(src);if(!origin)return;
  const layer=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5';
  box.append(layer);
  const unit=Math.min(rect.width,rect.height)/boardSize;
  function emit(x,y,w,h,css,frames,delay,ms){
    const p=document.createElement('i');
    p.style.cssText='position:absolute;opacity:0;left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px;'+css;
    layer.append(p);
    p.animate(frames,{duration:k*ms,delay:k*delay,easing:'ease-out'});
  }
  const glow='border-radius:50%;background:radial-gradient(ellipse,#fffbd2,#ffba32 30%,#ff4418 52%,transparent 72%);';
  const fire='background:linear-gradient(0deg,#fffac4,#ffbf37 34%,#ff410d 70%,transparent);clip-path:polygon(0 100%,9% 29%,32% 53%,54% 0,73% 38%,90% 18%,100% 100%);transform-origin:50% 100%;';
  const burst=[{opacity:1,transform:'scale(.12)'},{opacity:.94,offset:.28},{opacity:0,transform:'scale(1.25)'}];
  const plume=[{opacity:0,transform:'scaleY(.01)'},{opacity:1,transform:'scaleY(1)',offset:.46},{opacity:0,transform:'scaleY(.66)'}];
  if(name==='盖棺铁围山'){
    for(let j=0;j<12;j++){
      const h=rect.height*(.36+.2*Math.sin(j*4));
      emit(rect.width*(j+.5)/12,rect.height-h/2,rect.width/7,h,fire,plume,45*(j%4),730);
    }
  }else for(const id of targets){
    const at=typeof id==='number'?[4.5+(id%boardSize+.5)*(rect.width-9)/boardSize,14+(Math.floor(id/boardSize)+.5)*(rect.height-20)/boardSize]:point(id);
    if(!at)continue;
    const [x,y]=at,dx=origin[0]-x,dy=origin[1]-y;
    if(name==='火山口'){
      if(typeof id==='number')for(const j of adjacentTiles(id)){
        const a=x+(j%6-id%6)*(rect.width-9)/6,b=y+(Math.floor(j/6)-Math.floor(id/6))*(rect.height-20)/6;
        emit(a,b+unit*.25,unit,unit*.45,glow,burst,75,420);
        emit(a,b,unit*.72,unit*1.12,fire,plume,150,410);
      }
      emit(x,y+unit*.38,unit*1.65,unit*.5,glow,burst,0,500);
      for(let j=-1;j<=1;j++)emit(x+j*unit*.28,y-unit*.45,unit*.62,unit*1.8,fire,plume,90+Math.abs(j)*65,475);
    }else if(name==='火砾虫'){
      for(let j=-1;j<=1;j++){
        const arc=j*unit*.9;
        emit(x,y,16,9,'border-radius:80% 18%;background:#352123;border:2px solid #ffd974;box-shadow:0 -5px 4px #ff9b38,0 5px 4px #fa481d,0 0 12px #ff5f13',
          [{opacity:1,translate:dx+'px '+dy+'px'},{opacity:1,translate:(dx*.55+arc*.25)+'px '+(dy*.5+arc)+'px',offset:.5},{opacity:1,translate:'0 0'}],(j+1)*41,255);
        emit(x+j*9,y,unit,unit,glow,burst,255+(j+1)*41,300);
      }
    }else{
      emit(x,y,unit*1.35,unit*1.35,glow,[{opacity:.3,translate:dx+'px '+dy+'px'},{opacity:1,translate:'0 0'}],0,265);
      for(let i=0;i<7;i++){
        const a=i*51+13;
        emit(x,y,unit*(.65+.2*Math.sin(i)),5,'background:#ffdf76;box-shadow:0 0 9px #ff4714;transform-origin:left;clip-path:polygon(0 10%,45% 35%,65% 0,100% 52%,65% 60%,45% 100%,0 70%);margin-left:'+unit*(.65+.2*Math.sin(i))/2+'px;rotate:'+a+'deg',
          [{opacity:1,transform:'scaleX(.01)'},{opacity:1,transform:'scaleX(1)',offset:.35},{opacity:0}],255,410);
      }
    }
    emit(x,y,unit*1.4,unit*1.4,glow,burst,265,360);
  }
  setTimeout(()=>layer.remove(),950*k);
}
function meteorStrike(cell,k){
  const box=$('duo'),dx=(box.clientWidth-9)/boardSize,dy=(box.clientHeight-20)/boardSize;
  const cx=4.5+(cell%boardSize+.5)*dx,cy=14+(Math.floor(cell/boardSize)+.5)*dy;
  const layer=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5;isolation:isolate';
  box.append(layer);
  const piece=(w,h,css,frames,delay,duration,easing='linear')=>{
    const node=document.createElement('i');
    node.style.cssText='position:absolute;box-sizing:border-box;left:'+(cx-w/2)+'px;top:'+(cy-h/2)+'px;width:'+w+'px;height:'+h+'px;'+css;
    layer.append(node);
    node.animate(frames,{delay:delay*k,duration:duration*k,easing,fill:'forwards'});
    if(delay)node.style.opacity='0';
    return node;
  };
  piece(dx*15,dy*15,'background:radial-gradient(ellipse,#ff8e2555,rgba(27,5,11,.68) 19%,#100817bb 60%)',
    [{opacity:0},{opacity:1,offset:.45},{opacity:.8,offset:.58},{opacity:0}],0,1080);
  const ring='border-radius:50%;border:2px solid #ffcc73;box-shadow:0 0 16px #ff5020,inset 0 0 18px #ff7027';
  piece(dx*5,dy*5,ring,[{opacity:0,transform:'scale(1.15)'},{opacity:1,offset:.5},{opacity:.9,transform:'scale(.24)'}],0,620,'ease-in');
  const size=Math.max(56,Math.min(dx,dy)*1.65);
  const rock=piece(size,size,'border-radius:47% 53% 43% 55%;background:radial-gradient(circle at 35% 78%,#fff7b1,#ff9723 18%,#db3913 50%,#54101a 77%);box-shadow:0 0 16px #fff39c,0 0 33px #ff4e11',
    [{opacity:0,transform:'translate(32%,-'+(cy+size)+'px) scale(.35)'},{opacity:1,offset:.28},{opacity:1,transform:'translate(0,0) scale(1)',offset:.94},{opacity:0,transform:'scale(1.22)'}],0,660,'ease-in');
  rock.innerHTML='<i style="position:absolute;inset:-210% 4% 30%;background:linear-gradient(transparent,#ff4217aa 55%,#ffdf64);clip-path:polygon(20% 100%,0 17%,33% 56%,48% 0,63% 49%,100% 22%,90% 100%);z-index:-1"></i>';
  for(let j=0;j<9;j++){
    const shard=document.createElement('i');
    shard.style.cssText='position:absolute;left:'+(5+j%3*29)+'%;top:'+(5+Math.floor(j/3)*27)+'%;width:31%;height:30%;background:linear-gradient(140deg,#281523,#67232a 64%,#ff7626);clip-path:polygon(8% 11%,77% 0,99% 55%,68% 99%,0 73%);transform:rotate('+(j*47)+'deg)';
    rock.append(shard);
  }
  piece(dx*6,dy*6,'background:radial-gradient(ellipse,#ffffea 5%,#ffda65 23%,#ff421c99 48%,transparent 72%)',
    [{opacity:1,transform:'scale(.2)'},{opacity:.95,offset:.26},{opacity:0,transform:'scale(1.2)'}],615,470,'ease-out');
  for(let j=0;j<2;j++)piece(dx*5,dy*5,ring,[{opacity:1,transform:'scale(.1)'},{opacity:.85,offset:.65},{opacity:0,transform:'scale(1.05)'}],620+105*j,470,'ease-out');
  for(let j=0;j<26;j++){
    const a=j*2.4,r=.75+(j%7)*.28,x=Math.cos(a)*dx*r,y=Math.sin(a)*dy*r,s=2+j%6;
    piece(s,s*1.7,'background:'+(j%3?'#ffcc54':'#542029')+';box-shadow:0 0 6px #ff531b',
      [{opacity:1,transform:'scale(.4)'},{opacity:1,transform:'translate('+x*.66+'px,'+(y*.66-dy*.53)+'px) rotate(155deg)',offset:.49},{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate(330deg)'}],620+j%5*13,420+j%4*45);
  }
  setTimeout(()=>layer.remove(),1280*k);
}
// 主舞台的单位与特效共用同一套格子坐标。
function form() {
  const box=$('duo'), W=box.clientWidth, H=box.clientHeight, cells=form.cells;
  if(!cells||!W||!H)return;
  const dx=(W-12+3)/boardSize,dy=(H-23+3)/boardSize;
  const size=Math.max(18,Math.min(96,Math.floor(dx*.76),Math.floor(dy-16)));
  for(const el of box.querySelectorAll('.unit')){
    const {at,pal}=el.dataset;
    const i=at!=null?cells.foes[at]:pal!=null?cells.pals[pal]:el.classList.contains('me')?cells.me:cells.wild;
    if(!battleTiles.includes(i))continue;
    const x=6+(i%boardSize+.5)*dx-1.5,y=23+(Math.floor(i/boardSize)+.5)*dy-9;
    el.style.setProperty('--w',size+'px');
    Object.assign(el.style,{width:size+'px',left:(x-size/2)+'px',top:(y-size/2)+'px',right:'auto',bottom:'auto',translate:'none'});
  }
}
addEventListener('resize', () => requestAnimationFrame(()=>{if(arena)nightStreet();form()}));
function field(c, f, v) {
  form.cells=v.cells || mark(f).cells;
  const hero=$('e-me').parentElement;
  if(!hero.querySelector('.ink-depth')){
    hero.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="ink-depth"><i></i><i></i><i></i></span>');
  }
  hero.classList.toggle('under-ink',!!v.submerged);
  hero.classList.toggle('ink-motion',!!flashy()&&phase==='play');
  for (const id of [...tamedOf(c), 'k_dog_b', 'k_dog_h', 'k_well']) Fx.warm(id);
  const box = $('duo'), A = f.foes.map((u, i) => i).filter(i => !v.foes[i].off), k = A.length, P = v.pals.map((p, i) => i).filter(i => v.pals[i].hp > 0 || !v.pals[i].off && field.pals?.includes(i) && phase === 'play'), key = [S.id, A.map(i => i + f.foes[i].nm + (v.foes[i].fit ? '*' : '')), P.map(i => v.pals[i].nm || f.pals[i].id), f.pals.length, v.wild ? 'w' : ''].join('|');
  if (field.key === key && box.childElementCount > 1) return form(); field.key = key; field.pals = P;
  const cap = nm => `<span class="cap"><s><i></i></s><b>${esc(nm)}</b><em></em></span>`;
  [...box.querySelectorAll('.foe,.pal,.wild')].forEach(e => e.remove());
  box.insertAdjacentHTML('beforeend', A.map((i, j) => { const u = f.foes[i], god = v.foes[i].fit; return `<button class="unit foe n${j}${god ? ' god' : ''}" data-at="${i}" tabindex="${k > 1 ? 0 : -1}" aria-label="${esc(u.nm)}">${eyeSvg('e-f' + i, '#FF3B30')}${god ? COG : ''}<small></small>${cap(u.nm)}</button>`; }).join('') + P.map((i, j) => `<div data-pal="${i}" class="unit pal n${j}${f.pals[i].learn ? ' god' : ''}">${(isDoll(f.pals[i]) ? buttonSvg : eyeSvg)('e-p' + i, '#A9BBFF')}${f.pals[i].learn ? COG : ''}<small></small>${cap(v.pals[i].nm || f.pals[i].nm)}</div>`).join('') + (v.wild ? `<div class="unit wild god">${eyeSvg('e-w', '#C9CBD6')}${COG}${cap(f.wild?.nm || '魔虚罗')}</div>` : ''));
  if (v.wild) $('e-w').style.color = '#A7A9B8'; $('stage').classList.toggle('third', !!v.wild);
  box.className = `f${k} p${P.length}`; $('stage').classList.toggle('team', P.length > 0); $('stage').classList.toggle('mob', k > 1); document.documentElement.classList.toggle('crowd', k > 1 || P.length > 0);
  A.forEach(i => { $('e-f' + i).style.color = iris(foeGrade(f.foes[i].id), f.foes[i].id); }); P.forEach(i => $('e-p' + i).style.color = iris(gradeOf(f.pals[i].lv), f.pals[i].id));
  A.forEach(i => dress($('e-f' + i), f.foes[i].id)); P.forEach(i => dress($('e-p' + i), f.pals[i].id === 'k_dog' ? (v.pals[i].nm || f.pals[i].nm).includes('浑') ? faceOf('k_dog_h') ? 'k_dog_h' : 'k_dog_b' : f.pals[i].dog === 'b' ? 'k_dog_b' : 'k_dog' : f.pals[i].id)); if (v.wild) dress($('e-w'), 'mahoraga'); dress($('e-me'), 'me'); 
  // 刚插进来的头像直接落在格子上，不从默认位置滑过去，出场特效才量得到真正的落点
  const placed = [...box.querySelectorAll('.foe,.pal,.wild')];
  for (const u of placed) u.style.transition = 'none';
  form(); box.getBoundingClientRect();
  for (const u of placed) u.style.transition = '';
  requestAnimationFrame(form);
}
// 没选中的先选中，选中的再点一下就翻开他的面板。队友也点得开
$('duo').onclick = e => { const u = e.target.closest('.unit'); if (!u || phase !== 'pick') return; const f = now.c.st?.fight; if (!f) return; if (u.dataset.at !== undefined) { const i = +u.dataset.at; if (!(f.foes[i]?.hp > 0)) return; return f.at === i ? unitPage(i) : aimAtFoe(i); } if (u.dataset.pal !== undefined) return unitPage(+u.dataset.pal, 1); if (u.classList.contains('me')) buffPage(); };
$('g-me').onclick = $('s-me').onclick = () => { if (arena && phase === 'pick') buffPage(); };
// 点自己：身上现在有什么状态，底下是全部状态的说明
function buffPage() {
  const f = now.c.st.fight, L = buffShow(f.bf), row = o => `<p class="tr"><b style="color:${o.c}">${esc(o.n)}</b>${o.r ? `还剩${o.r}轮。` : ''}${esc(o.d)}。</p>`;
  $('unit-h').textContent = '状态'; $('unit-b').innerHTML = faceRow('me') + `<h2>你身上</h2>${L.length ? L.map(row).join('') : '<p class="tr">现在什么都没有。</p>'}` + [['坏的', 0], ['好的', 1]].map(([t, g]) => `<h2>${t}</h2>${Object.values(AIL).filter(b => !!b.good === !!g).map(row0 => row({ ...row0, r: 0 })).join('')}`).join('') + `<p class="tr">对手和你用同一套规则。回血的招能治好流血、灼烧和中毒。${f.big ? '这是大战，坏状态在对手身上少管一轮。' : ''}</p>`;
  clearTimeout(timer); $('unit').showModal(); $('unit').scrollTop = 0;
}
$('g-foe').onclick = () => { if (arena && phase === 'pick') unitPage(now.c.st.fight.at); };
function unitPage(i, pal) {
  const c = now.c, f = c.st.fight, K = kit(c), u = pal ? f.pals[i] : f.foes[i], fo = pal ? null : foeOf(c, u.id), t = pal ? clamp(gradeOf(u.lv), 1, MAX) : foeGrade(u.id), P = pal ? null : now.step.plans?.[i], bar = (k, a, b, x) => `<div class="ub ${k}"><s><i style="width:${b ? clamp(a / b * 100, 0, 100) : 0}%"></i></s><b>${a}<small>/${b}</small></b></div>`, L = [], B = [];
  if (pal) { const q = SK[u.id]; if (q) B.push([q.tr, q.job]); if (isDoll(u) && TRICKS[u.trait]) B.push([TRICKS[u.trait].n, TRICKS[u.trait].d]); if (u.grand) B.push(['拿出了全力', '每一轮出两招，伤口自己会长好']); }
  else {
    if (u.wall) B.push(['无下限', walled(u) ? '可用领域必中、展延近战、破术攻击或适应后的攻击穿透' : '眼下碰得到他']); if (u.learn || u.ring) B.push(['适应', '式神同类攻击第2次减伤60%，第3次起免疫。分身共用进度' + ((ringOf(u)?.fit || []).length ? '，已经适应了' + listOf(ringOf(u).fit.map(x => x[0])) : '')]);
    if (K.foes[i].domS) B.push(['领域', f.dom || K.domS ? `和你的领域撞上，你有${Math.round(clashOdds(K.domS, K.foes[i].domS).win * 100)}%能赢` : '你没有领域，被关进去只能硬扛']); if (K.foes[i].healN && K.foes[i].his.some(o => o.heal)) B.push([CURSED.has(u.id) ? '再生' : '反转术式', `血少于四成会回血，还能用${Math.max(0, K.foes[i].healN - u.heals)}次`]); if (K.foes[i].fixer > u.fix) B.push(['修脑', '术式熔断了能马上修好']);
    if (u.knows) B.push(['记仇', '他记得你最常用的那一招，打在他身上轻两成八']); if (u.vow) B.push(['束缚', '出手重两成，挨打也重两成']);
  }
  if(u.id==='mahoraga'){
    B.push(['退魔之剑','相邻单体，对咒灵触发正能量判定'],['重拳','相邻单体，击退1格'],['横扫','攻击周身八格的敌人']);
    if(u.regrow)B.push(['追击','每轮最多移动一次，优先攻击最近的目标。斜走也算一格。同距先追脱兔，再追本体。脱兔贴边时尽量跟到边线。近身有两个以上目标优先横扫，否则先用退魔之剑，冷却时用重拳。'],['肉身再生','轮末回复最大生命的60%，剩余生命低于40%时只回25%。15轮内必须击倒。']);
    for(const [name,pct] of wheelOf(u)?.l||[])B.push(['适应 · '+name,pct===101?'免疫':pct>=100?'已适应':'伤害降低'+pct+'%']);
  }
  if (!pal) buffShow(u.bf).forEach(o => B.push([o.n, `还剩${o.r}轮，${o.d}`])); const r = pal ? FART[u.id] : fartOf(u.id); if (r) B.push([r.n, fartTell(r) + (u.fc ? `，现在${u.fc}层` : '')]);
  const his = pal ? K.pal(u) : K.foes[i].his.filter(o => !(o.spare || o.ten && !f.ten || o.call && !makoWaits(f)));
  for (const o of his) { const wait = u.cd?.[o.id] > 0 ? `再缓${u.cd[o.id]}招` : !pal && (o.tech || o.dom) && u.burn ? '术式熔断' : o.fire && f.slit !== 3 ? '要先用解和捌' : ''; L.push(`<li class="${wait ? 'off' : ''}"><b style="color:${tint(Math.max(5, o.t))}">${esc(o.n)}${buffOf(o) ? `<i style="font-size:13px;margin-left:8px;color:${AIL[buffOf(o)].c}">${AIL[buffOf(o)].n}</i>` : ''}</b><em>${o.heal ? '回血' : o.call ? '召唤' : o.base}</em><p>${o.base?castArea(f,u,o,pal?aimAt(f):f,[]).label+' · ':''}${esc(!pal&&isVent(u,o)?'锁定地格，下轮末喷发。走出红框即可躲开':pal ? o.d.replace(/你/g, '对手') : o.d)}</p>${wait ? `<small>${wait}</small>` : ''}</li>`); }
  $('unit-h').textContent = u.nm; $('unit-b').innerHTML = faceRow(u.id) + `<div class="top"><div><p class="lv" style="color:${INK[t]}">${TIER[t]}</p>${bar('hpb', Math.max(0, u.hp), u.hpM)}${u.ceM ? bar('ceb', u.ce, u.ceM) : pal ? '' : '<p>没有咒力</p>'}${P ? `<p class="next">${P.soon ? '接下来' : '下一轮'}${P.moving?'':('要'+(P.to && P.to !== '你' ? '对' + esc(P.to) : '')+'放')}<b>${esc(P.n)}</b>${P.val ? P.val : ''}</p>` : ''}</div>${pal ? '' : '<svg id="uh" class="hx" viewBox="0 0 168 198" aria-hidden="true"></svg>'}</div>` + (B.length ? `<h2>本事</h2>${B.map(([n, d]) => `<p class="tr"><b>${esc(n)}</b>${esc(d)}。</p>`).join('')}` : '') + `<h2>招式</h2><ul class="mv">${L.join('')}</ul>`;
  if (!pal) { const his6 = foeHex(fo); hexagon({ stats: Object.fromEntries(HEX.map((k, j) => [k, his6.v[j]])), st: { ups: {} } }, null, null, { v: HEX.map(k => c.stats[k] ?? 0), c: '#5F86FF' }, 'uh'); }
  clearTimeout(timer); $('unit').showModal(); $('unit').scrollTop = 0;
}
// 出手顺序：排在最前面的是下一个动的，竖线后面是下一轮
const TURN = { me: '#F6F2E6', p: '#58C98A', f: '#FF5A4D', w: '#C9CBD6' };
function turns(f, v) {
  const box = $('turns'), name = s => s === 'me' ? '你' : s[0] === 'p' ? (f.pals[+s.slice(1)]?.nm || '友') : s[0] === 'f' ? f.foes[parseInt(s.slice(1))]?.nm.replace(/^.*的(?=.{2,})/, '').replace(/^两面|^十影|^原身|^第六天/, '') || '敌' : '魔', chip = (s, k) => { const n = name(s); return `<li class="${k}" style="--c:${TURN[s[0] === 'm' ? 'me' : s[0] === 'x' ? 'w' : s[0]]}">${esc([...n][0])}</li>`; };
  const alive = s => s[0] === 'f' ? v.foes[parseInt(s.slice(1))]?.hp > 0 : s[0] === 'p' ? v.pals[+s.slice(1)]?.hp > 0 && !v.pals[+s.slice(1)].off : true, q = (v.q || []).filter(alive), nx = phase === 'pick' ? lineup(cloneF(f)).filter(alive) : [], room = Math.floor((box.clientWidth - 8) / 25), A = q.slice(0, room), h = A.map((s, i) => chip(s, i ? '' : 'on')).join('') + (nx.length && A.length + 1 < room ? '<li class="cut"></li>' + nx.slice(0, room - A.length - 1).map(s => chip(s, 'later')).join('') : '');
  if (box.dataset.h !== h) { box.dataset.h = h; box.innerHTML = h; }
}
function gauge(pop) {
  const box = $('hud'), c = now.c; box.hidden = !arena; if (!arena) return;
  const f = c.st.fight, v = view || mark(f), old = gauge.was?.foes.length === v.foes.length ? gauge.was : null, at = focus >= 0 ? focus : v.at, foe = f.foes[at], u = v.foes[at]; field(c, f, v);
  const side = (k, nm, hp, hpM, ce, ceM, tag) => {
    const e = $(k), [b, n] = e.querySelector('p').children; b.textContent = nm; n.textContent = hp; e.style.setProperty('--hp', hp / hpM * 100 + '%'); e.style.setProperty('--ce', (ceM ? ce / ceM * 100 : 0) + '%');
    e.classList.toggle('low', hp / hpM < .3); e.classList.toggle('bare', !ceM); e.querySelector('.ce u').textContent = ceM ? ce : '没有咒力'; e.querySelector('small').innerHTML = tag ? `<i class="${tag[1]}">${tag[0]}</i>` : ''; e.classList.toggle('burnt-out', tag?.[1] === 'burnt');
  };
  const tag = u => u.submerged ? ['潜影 · 免疫','dom'] : u.dom ? ['领域', 'dom'] : u.burn ? ['熔断', 'burnt'] : null; side('g-me', who(c), v.hp, v.hpM || f.hpM, v.ce, f.ceM, tag(v)); side('g-foe', foe.nm, u.hp, foe.hpM, u.ce, foe.ceM, tag(u));
  // 谁掉了血，数字就从谁的眼睛上面跳出来
  const S0 = $('stage').getBoundingClientRect(), unit = (id, hp, hpM, was, cls) => {
    const eye = $(id); if (!eye) return; eye.classList.toggle('low', hp > 0 && hp / hpM < .3); eye.classList.toggle('dead', hp <= 0); const o = eye.parentElement; o.style.setProperty('--hp', hp / hpM * 100 + '%'); o.classList.toggle('gone', hp <= 0);
    if (!pop || !old || was === undefined || was === hp || !flashy()) return;
    const r = o.getBoundingClientRect(), d = document.createElement('q'), x = hp - was; d.textContent = (x > 0 ? '+' : '−') + Math.abs(x); d.className = (x > 0 ? 'heal' : '') + cls + (pop === 'zap' && cls ? ' zap' : ''); d.style.left = r.left - S0.left + r.width / 2 + 'px'; d.style.top = Math.max(arena ? 58 : 0, r.top - S0.top - 6) + 'px'; box.append(d); setTimeout(() => d.remove(), 1300);
  };
  unit('e-me', v.hp, v.hpM || f.hpM, old && old.hpM !== v.hpM && old.hp > v.hp && v.vow !== old.vow ? undefined : old?.hp, ''); const was = i => old && (old.foes[i].off || 0) === (v.foes[i].off || 0) ? old.foes[i] : undefined; f.foes.forEach((x, i) => unit('e-f' + i, v.foes[i].hp, x.hpM, was(i)?.hp, ' foe')); v.pals.forEach((p, i) => unit('e-p' + i, p.hp, f.pals[i].hpM, p.off || old?.pals[i]?.off ? undefined : old?.pals[i]?.hp, '')); if (v.wild && f.wild) unit('e-w', v.wild.hp, f.wild.hpM, old?.wild?.hp, ' foe');
  f.foes.forEach((_, i) => cog('e-f' + i, v.foes[i].fit, was(i)?.fit?.g)); v.pals.forEach((p, i) => cog('e-p' + i, p.fit, old?.pals[i]?.fit?.g)); if (v.wild) cog('e-w', v.wild.fit, old?.wild?.fit?.g);
  mood(c, f, v); turns(f, v);
  $('e-me').style.color = iris(c.grade, c.trait?.id); $('g-n').textContent = Math.min(endOf(f), v.r); gauge.was = v;
}
// 变身以后眼睛外面那一圈雷，重数越高刺得越远。两张来回换，看着就像在跳
const CROWN = [1, 2, 3].map(l => [0, 1].map(k => { let q = l * 97 + k * 31 + 5, d = ''; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, n = 9 + l * 4; for (let i = 0; i < n * 2; i++) { const a = (i + rnd() * .7) / n * Math.PI, z = i % 2 ? 44 : 53 + l * 6 + rnd() * (4 + l * 9); d += (i ? 'L' : 'M') + (Math.cos(a) * z).toFixed(1) + ' ' + (Math.sin(a) * z).toFixed(1); } return d + 'Z'; }));
// 赤鳞跃动开着的时候，眼睛外面是一片一片的鳞，“载”再长一层
const SCALY = (n, r1, r2, off) => { let d = ''; for (let i = 0; i < n; i++) { const p = (k, r) => { const a = (i + k + off) / n * TAU; return (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }; d += `M${p(0, 46)}L${p(0, r1)}Q${p(.2, r2)} ${p(.5, r2 + 9)}Q${p(.8, r2)} ${p(1, r1)}L${p(1, 46)}Z`; } return d; };
function mood(c, f, v) {
  const amber = hasArt(c, 'amber'), on = amber && v.amber > 0 && !v.burn, eye = $('e-me'), put = (e, L) => { const h = L.filter(Boolean).map(([t, x]) => `<span style="color:${x}">${t}</span>`).join(''); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } };
  eye.classList.toggle('lit', on); if (on && mood.lv !== v.amber) { mood.lv = v.amber; [...eye.querySelectorAll('.aura path')].forEach((p, i) => p.setAttribute('d', CROWN[v.amber - 1][i])); }
  const sc = v.scale && !v.burn ? v.scale : 0; eye.classList.toggle('red', sc > 0); if (sc && mood.lv !== 's' + sc) { mood.lv = 's' + sc; const [p, q] = eye.querySelectorAll('.aura path'); p.setAttribute('d', sc > 1 ? SCALY(16, 58, 64, .5) : ''); q.setAttribute('d', SCALY(16, 50, 55, 0)); }
  const Y = '#5CEBFF', W = '#C9D4FF', R = '#FF9A92', O = '#FF9F45', cook = hasArt(c, 'shrine'), A = f.foes.map((x, i) => i).filter(i => !v.foes[i].off), one = A.length < 2, u = v.foes[A[0] ?? 0], P = now.step?.plans;
  // 撑着无下限的人，眼睛外面转着两圈
  const inf = '#8FB0FF'; eye.classList.toggle('held', !!v.hold); f.foes.forEach((x, i) => $('e-f' + i)?.classList.toggle('held', !!v.foes[i].wall && v.foes[i].hp > 0)); f.pals.forEach((x, i) => $('e-p' + i)?.classList.toggle('held', !!x.wall && v.pals[i]?.hp > 0));
  const gds = armedOf(guardsOf(c), v), gw = gds.filter(g => g.wear), gh = gds.find(g => g.hits && !g.wear);
  const stuckOn = f.foes.flatMap((x, i) => { const r = fartOf(x.id), n = v.foes[i].fc; return r && n && v.foes[i].hp > 0 && r.do !== 'ramp' && r.do !== 'jack' ? [[`${r.n}${n}/${r.max}`, '#FF9A92']] : []; });
  const BF = b => buffShow(b).map(o => [`${o.n} ${o.r}轮`, o.c]); put($('s-me'), [...elementBadges(v, v), v.evade > 0 && ['闪身', '#8FF0FF'], v.counter > 0 && ['反击', '#FFC83D'], v.fly > 0 && ['飞掠', '#8FF0FF'], ...BF(v.bf), ...vowsOf(v).map(o => [o.n, '#E3B7FF']), ...stuckOn, ...coreShow(c, v).map(o => [`${o.n}${o.v}`, o.v >= o.max ? '#FFC83D' : '#C9D4FF']), v.bank > 0 && [`定格${v.bank}`, '#A3EEFF'], v.jack > 0 && [`大奖${v.jack}轮`, '#FDC42A'], v.aegis > 0 && ['刀枪不入', '#D1F7FD'], gh && [`${gh.k}还能挡${v.liftN}下`, '#A9BBFF'], gw.length && [`${gw.length > 1 ? '贴身' : gw[0].k} −${Math.round((1 - gw.reduce((a, g) => a * (1 - g.cut), 1)) * 100)}%`, '#A9BBFF'], v.hold && ['无下限', inf], v.blue > 0 && ['苍附拳', '#6E9BFF'], v.amp > 0 && v.foes.some(u => u.wall) && ['裹着展延', W], on && [`琥珀${'一二三'[v.amber - 1]}重`, Y], amber && v.amber > 0 && v.burn && ['雷光熄了', '#8C8E9B'], sc > 0 && [sc > 1 ? '赤鳞·载' : '赤鳞', '#FF7583'], v.multi > 0 && c.art && [`同时施术${v.multi}`, W], bleeds(c) && [v.bag ? `血袋${v.bag}` : v.make ? `能造血${v.make}次` : '在流自己的血', '#FF7583'], v.guard < 1 && ['减伤', W], v.rise > 1 && ['蓄力', '#FFC83D'], v.fguard < 1 && ['招式减半', R], v.slit === 3 && ['被调理好了', O], v.ward && v.foes.some(u => u.dom) && ['挡住必中', W]]);
  const bolts = n => `<svg viewBox="0 0 96 18" preserveAspectRatio="xMaxYMid" class="${n > 4 ? 'full' : ''}" role="img" aria-label="电荷${n}层">${[0, 1, 2, 3, 4].map(i => `<path class="${i < n ? 'on' : ''}" transform="translate(${i * 19 + 3})" d="M10 0 1 10h6l-3 8L15 7H9Z"/>`).join('')}</svg>`;
  put($('s-foe'), one ? [...elementBadges(v, u), ...(u.hp > 0 ? BF(u.bf) : []), ...coreShow(c, v, u).map(o => [`${o.n}${o.v}`, o.v >= o.max ? '#FF8A1E' : '#FFD9A0']), u.vow && ['立了束缚', '#E3B7FF'], u.clap && ['能换位', '#A9BBFF'], u.fc > 0 && ['ramp', 'jack'].includes(fartOf(f.foes[A[0] ?? 0].id)?.do) && [`${fartOf(f.foes[A[0] ?? 0].id).n}${u.fc}`, '#FFB0A8'], u.wall ? ['无下限', inf] : f.foes[A[0] ?? 0].wall && u.hp > 0 && ['碰得到了', '#FFC83D'], (amber || now.c.trait?.id === 'thunder') && [bolts(u.volt), Y], cook && u.slit && [['', '还差捌', '还差解', '调理好了'][u.slit], O], u.crack && [`碎骨${u.crack}`, '#fff'], u.sear && [`灼烧${u.sear}`, '#FF8A1E'], u.chill > 0 && [`结霜${u.chill}`, '#A3EEFF'], u.zip > 0 && [`电荷${u.zip}`, '#FEDF80'], u.numb && [u.numb > 1 ? '动不了' : '电麻', Y], u.weak < 1 && ['招式减半', W]] : []);
  // 好几个对手的时候，状态缩成一两个字贴在各自眼睛上，底下写着他接下来要放的招
  document.querySelectorAll('#duo .foe').forEach(e => {
    const i = +e.dataset.at, u = v.foes[i], p = phase === 'pick' ? P?.[i] : null; e.classList.toggle('on', !one && i === v.at && u.hp > 0);
    put(e.querySelector('small'), one || u.hp <= 0 ? [] : [...elementBadges(v, u, true), ...buffShow(u.bf).map(o => [o.s + o.r, o.c]), ...coreShow(c, v, u).map(o => [`${o.n[0]}${o.v}`, '#FFD9A0']), u.wall && ['无下限', inf], (amber || now.c.trait?.id === 'thunder') && u.volt && [`电${u.volt}`, Y], cook && u.slit && [['', '解', '捌', '调理好'][u.slit], O], u.crack && [`碎${u.crack}`, '#fff'], u.sear && ['烧', '#FF8A1E'], u.chill > 0 && [`霜${u.chill}`, '#A3EEFF'], u.zip > 0 && [`电${u.zip}`, '#FEDF80'], u.numb && [u.numb > 1 ? '定' : '麻', Y], u.weak < 1 && ['弱', W], u.dom ? ['领域', '#fff'] : u.burn && ['熔断', '#FFB020']]);
    const t = e.querySelector('.cap em'); t.textContent = p?.miss ? p.n.slice(0, 5) + ' 碰不到你' : p ? p.n.replace(/^极之番·/, '').slice(0, 6) + (p.val ? ' ' + p.val : '') : ''; t.className = p ? (p.next ? 'next' : p.soon ? '' : 'wait') + (p.to && p.to !== '你' ? ' aside' : '') : '';
  });
  document.querySelectorAll('#duo .pal small').forEach(e => { const p = v.pals[+e.parentElement.dataset.pal]; if (p) put(e, elementBadges(v, p, true)); });
  // 没调伏的魔虚罗接下来要打谁
  const w = document.querySelector('#duo .wild .cap em'), q = phase === 'pick' ? P?.wild : null; if (w) { w.textContent = q ? `要打${q.to} ${q.val || '碰不到'}` : ''; w.className = q?.to === '你' ? 'next' : ''; }
}
/* ---------- 领域 ---------- */
// 眼下谁的领域还开着，舞台就换成谁的景
function realm(quiet) {
  const c = now.c, f = arena && phase !== 'end' ? c.st?.fight : null, v = f && (view || f), d = v ? v.foes.findIndex(u => u.dom > 0 && u.hp > 0) : -1, his = d < 0 ? '' : (FMOVE[moveKey(c, f.foes[d].id)].find(x => x[0] === 'D') || '').slice(1).split('|')[0];
  const den = v?.dom && artById(v.den) || c.art; Realm.set(v?.dom ? { name: den?.dom || '', art: den?.n || '', tone: FILL[den?.t ?? 8] } : null, d >= 0 ? { name: his, art: '', tone: FILL[10] } : null, quiet || !SPEED[S.spd].ms);
  deep = !!v?.dom || d >= 0; $('stage').classList.toggle('inside', deep);
}
// 展开的那一下，领域的名字砸满整个舞台
function unfold(nm, name, top) {
  const e = $('cast'), [a, b] = e.children; a.textContent = top || (nm ? nm + '，' : '') + (name ? '领域展开' : ''); b.textContent = name || '领域展开'; b.style.setProperty('--n', Math.max(3, [...b.textContent].length));
  e.className = ''; e.getBoundingClientRect(); e.className = nm ? 'go foe' : 'go'; clearTimeout(fade); fade = setTimeout(() => e.className = '', [2300, 1500][S.spd]);
}
let fade = 0;
function duel(c, id, name) {
  const f = c.st.fight, live = !id, u = live && f.foes[f.at], foe = foeOf(c, id || u.id), F = id ? fpow(foe) : u.F, help = live ? f.pals.filter(p => p.hp > 0).map(p => p.nm) : allies(c, [id]).map(a => WHO[a.id].n), t = foeGrade(id || u.id);
  cell('d-foe', name || (live ? u.nm : foe.nm), t); cell('d-lv', TIER[t], t);
  const K = live && kit(c), T = live && tempoOf(K, f); cell('d-val', live ? `剩余 ${apLeft(f)} 行动点` : null, 8);
  cell('d-ally', help.length ? help[0] + (help.length > 1 ? (help.length < 3 && live ? '、' + help[1] : `等${help.length}${live && f.pals.every(p => SK[p.id]) ? '只' : '个'}`) : '') : '没有', help.length ? 7 : 1);
  const l = rctLv(c); cell('d-rct', l ? TIER[l] : '不会', l || 1); $('d-rct').firstElementChild.textContent = c.kind.id === 'curse' ? '再生' : '反转';
  if (live) { const box = $('f-foe'); box.textContent = ''; for (const o of K.foes[f.at].his) { if (o.spare || o.ten && !f.ten || o.call && !makoWaits(f)) continue; const e = document.createElement('span'), v = document.createElement('i'); e.textContent = o.n; v.textContent = (o.heal || o.call ? '' : o.base) + (o.base?' · '+castArea(f,f.foes[f.at],o,f,[]).label:''); e.append(v); e.style.color = tint(o.t); if (u.cd[o.id] > 0 || o.tech && u.burn || o.dom && u.burn || o.fire && f.slit !== 3) e.style.opacity = .4; box.append(e); } }
  // 点一下六边形，换成看对手的
  const his = foeHex(foe), key = foe.n; if (duel.key !== key) { duel.key = key; duel.flip = false; }
  duel.again = () => duel(now.c, id, name);
  if (duel.flip) hexagon({ stats: Object.fromEntries(HEX.map((k, i) => [k, his.v[i]])), st: { ups: {} } }, null, null, { v: HEX.map(k => c.stats[k] ?? 0), c: '#5F86FF' }); else hexagon(c, null, null, his);
  $('hex').insertAdjacentHTML('beforeend', `<rect class="turn" x="-10" y="-8" width="66" height="34" fill="transparent"/><text x="2" y="13" class="turn">${duel.flip ? '看自己' : '看对手'}</text>`);
}
// 点左上角换成看对手，点别的地方打开详情
$('hex').onclick = e => { if (e.target.closest('.turn') && !$('duel').hidden && duel.again) { duel.flip = !duel.flip; return duel.again(); } if (HEX.some(k => now.c.stats[k] !== undefined)) hexPage(); };
$('hex').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hexPage(); } };
const ROW = { sex: 'sex', age: 'age', kind: 'kind', branch: 'kind', clan: 'clan', tier: 'art', art: 'art', has: 'trait', trait: 'trait', heaven: 'trait', gift: 'gift', era: 'era', seals: 'art', xtier: 'art', xart: 'art' };
const NEWS = new Set(['skill', 'tool']);
// 转的时候把指针扫过的结果直接写进面板
function live(st, o) {
  const d = dollNow(now.c), c = d || now.c, r = ROW[st.key];
  if (d && ['want', 'skill'].includes(st.key)) { $('know').classList.add('on'); return dollSkills(d, st.key === 'want' ? { n: o.n, t: o.t } : o); }
  if (S.on && !r && !(d && st.stat)) {
    if (st.key in FORGE) return anvil(st, o);
    if (st.key === 'foe') duel(c, o.id, o.n);
    else if (st.key === 'what') hexagon(c, o.on, o.to);
    else if (NEWS.has(st.key)) { $('know').classList.add('on'); skills(c, o); }
    return;
  }
  if (r) { $('r-' + r).classList.add('on'); if (st.key !== 'seals') cell(r, (st.key[0] === 'x' ? artOf(c) + '＋' : '') + (o.c || o.n), o.t); }
  else if (st.stat) hexagon(c, st.stat.id, o.id === 'over' ? 13 : o.id);
  else { $('know').classList.add('on'); skills(c, st.key === 'want' ? { n: o.n, t: o.t } : o); }
}
// 咒具单独占一栏：自己做的写着等级，坏了的划掉，点开看特性和手艺
const isTool = id => TOOLS.some(t => t.id === id);
function wares(c) {
  const L = [...c.skills.filter(s => isTool(s.id)).map(s => ({ n: s.n, t: s.t, m: '特级' })), ...(c.gear || []).map(g => ({ n: g.n, t: GRADE_T[g.g], m: g.bad ? '破损' : GRADE[g.g], bad: g.bad }))], can = owns(c, 'smith');
  $('kit').hidden = arena || !(L.length || can && S.on); $('f-gear').innerHTML = L.map(x => `<span class="${x.bad ? 'bad' : ''}" style="color:${INK[Math.max(3, x.t)]}">${esc(x.n)}<i>${x.m}</i></span>`).join('') || `<span style="color:var(--dim)">还没有做出来</span>`;
}
function toys(c) {
  const L = c.dolls || []; $('toys').hidden = arena || !S.on || !L.length;
  $('f-toys').innerHTML = L.map(d => `<span class="${d.bad ? 'bad' : ''}" style="color:${INK[Math.max(3, d.grade)]}">${esc(d.n)}<i>${d.bad ? '坏了' : d.stay ? '看家' : TIER[d.grade]}</i></span>`).join('');
}
function dollPage() {
  const c = now.c, L = [...(c.dolls || [])].sort((a, b) => b.power - a.power), l = sewLv(c), x = sewXp(c), a = CRAFT_XP[l], b = CRAFT_XP[l + 1], row = (k, v) => v ? `<p><strong>${k}</strong>${v}</p>` : '';
  const card = d => { const s = SHAPE[d.shape], k = CORE[d.core], t = TRICKS[d.trait], art = d.art && artById(d.art), M = dollMoves(c, d), sk = d.skills.map(id => SKILLS.find(q => q.id === id)?.n).filter(Boolean); return `<li><div class="top"><b style="color:${INK[Math.max(3, d.grade)]}">${esc(d.n)}</b><em>${s.n}，${TIER[d.grade]}${d.bad ? '，坏了' : d.stay ? '，在家看门' : ''}</em>${d.bad ? '' : `<button class="plain" data-doll="${d.u}">${d.stay ? '带它出门' : '留它看家'}</button>`}</div>
    <div class="two"><svg class="hx" id="dh${d.u}" viewBox="0 0 168 198" aria-hidden="true"></svg><div>${row(k.n, k.d)}${row(art?.n, art && art.d)}${row(t?.n, t && t.d)}${row('本事', sk.join('、'))}</div></div>
    <p class="nums"><span>血量<b>${newDoll(c, d, HP).hpM}</b></span>${M.map(m => `<span>${m.n}<b>${m.base}</b></span>`).join('')}</p>${d.won ? `<small>跟着你赢过${d.won === 2 ? '两' : cn2(Math.min(99, d.won))}仗</small>` : ''}${d.bad ? '<small>平时选制作咒骸可以把它修好</small>' : ''}</li>`; };
  $('dolls-b').innerHTML = `<div class="lvl"><b>${CRAFT[l]}</b><span>做咒骸的手艺</span></div><div class="bar"><i style="width:${b ? (x - a) / (b - a) * 100 : 100}%"></i></div><p>${b ? `再攒${b - x}点手艺升到${CRAFT[l + 1]}。自己埋头做不会长进，要去跟夜蛾正道学，交情越深他教得越多。` : '手艺已经到顶了。'}你越强、手艺越好，做出来的越厉害，已经做好的也会跟着变强。最多照看${CN[DOLL_MAX]}具，出门带最强的两具，切磋和调伏式神的时候不带。</p>`
    + `<ul class="gears">${L.map(card).join('')}</ul><h2>坏了怎么办</h2><p>被打倒的那具，打完要转一次盘看还修不修得好，照你现在的手艺，有${Math.round(smashRate(c, {}) * 100)}%会彻底坏掉。没坏透的，花一个空闲日子就能修好。</p><details><summary>会转到哪些特性</summary><div class="odds">${TRICK.map(t => `<p><strong>${t.n}</strong>${t.d}</p>`).join('')}</div></details>`;
  L.forEach(d => hexagon(dollChar(d), null, null, null, 'dh' + d.u)); const box = $('dolls'); if (!box.open) { box.showModal(); box.scrollTop = 0; }
}
$('dolls-b').onclick = e => { const b = e.target.closest('[data-doll]'), d = b && dollById(now.c, +b.dataset.doll); if (!d || arena) return; d.stay = d.stay ? 0 : 1; keep(); redo(); toys(now.c); dollPage(); };
// 交情和命运：每个人跟你处到哪一步、打起来帮得上什么忙，还有哪些人的命被你改了
function folkPage() {
  const c = now.c, st = c.st, pip = n => '●'.repeat(n) + '○'.repeat(3 - n), R = kin(c), tail = id => st.follow?.[id] !== undefined ? '，现在跟着你' : '';
  const li = r => { const id = r.id, g = r.b.g, H = HEART[id], done = st.seen['heart_' + id], help = r.b.p > 0 && (HAND[id] ? '打起来会来搭把手' : `打起来能上场，评级${TIER[clamp(gradeOf(palLv(c, id)), 1, MAX)]}`), more = r.k === 'pupil' ? r.lv > 2 ? '已经出师了' : '多教几回，交情会更深' : done ? '该教的已经教过你了' : H && g ? r.lv < 2 ? '再处深一层会教你东西' : '下次见面会教你东西' : ''; return `<li><b>${esc(WHO[id].n)}${tail(id)}</b><em style="color:${r.b.c}">${r.b.n}${g ? `<i>${pip(r.lv)}</i>` : ''}</em>${help || more ? `<p>${[help, more].filter(Boolean).join('，')}。</p>` : ''}</li>`; };
  const F = lastOf(c).filter(o => o.ok && !(webOn(c) && simmed(c, o.F.id))).map(o => o.F), N = lastOf(c).filter(o => !o.ok && st.seen['sc_' + o.F.id]).map(o => o.F), fate = (F, ok) => `<li><b>${F.n}</b><p>${ok ? `<s>${F.was}</s>${F.now}` : F.was}</p></li>`;
  $('folk-b').innerHTML = (R.length ? `<h2>交情</h2><ul class="gears">${R.map(li).join('')}</ul>` : '') + (F.length ? `<h2>被你改了命的人</h2><ul class="gears fates">${F.map(x => fate(x, 1)).join('')}</ul>` : '') + (N.length ? `<h2>没能改变的</h2><ul class="gears fates">${N.map(x => fate(x)).join('')}</ul>` : '')
    + '<h2>怎么插手</h2><p>每个时间节点的大事办完以后，会看到身边还有谁要出事。你自己能去一次，带出门的咒骸每具能去一次，还能托一个朋友跑一趟。你越强、交情越深，越容易成。先前救下来的人，后面的事也会跟着变。</p><h2>怀玉篇和羂索</h2><p>2006年先选阵营。选了保卫天内理子，转盘决定你跟着五条悟，还是跟着夏油杰和理子。跟着五条悟，打赢甚尔她就没事。跟着夏油杰，先看你来不来得及反应那一枪，她死没死都要接着打甚尔。</p><p>2007年转盘决定夏油杰会不会黑化。天内理子活着最要紧，甚尔打没打赢排第二，你和夏油杰的交情也算一点。</p><p>夏油杰不叛逃，羂索就等不到他要的身体。实力到了弱特，平时也可以自己去找羂索，打赢了就除掉了他。涩谷之前没有了羂索，五条悟不会被封印，死灭回游也不会发生。</p>';
  $('folk').showModal(); $('folk').scrollTop = 0;
}
// 同一个人出过好几回事，只看最后那一回
function lastOf(c) { const st = c.st, m = new Map(); for (const F of LIVES) { const ok = lifeOk(c, F.id); if (ok || st.life?.[F.id]) { const k = F.who || F.n; m.delete(k); m.set(k, { F: lifeFor(c, F), ok }); } } return [...m.values()]; }
// 因果：每件事是怎么来的，又带出了哪些事。不知道的先空着，故事结束以后全部翻开。点开一件，只画它前后两层
let netSel = '', netTab = 'me', netOpen = {}, netTop = 0, netBook = null;
const netChip = e => `<button data-net="${e.known ? e.id : ''}" class="${e.known ? e.st : 'dim'}${e.mine && e.known ? ' mine' : ''}"${e.known ? '' : ' disabled'}>${e.known ? `<small>${esc(e.date)}</small>${esc(e.nm)}` : '还不知道'}</button>`;
function netPage() {
  const c = now.c, st = c.st, box = $('net-b'), B = netBook = st && webOn(c) ? lmBook(c) : null, H = B ? lmHeld(c) : null, mine = B ? B.L.filter(e => e.mine && e.known) : [], first = !$('net').open;
  if (first) { netSel = ''; netTop = 0; netTab = mine.length ? 'me' : 'all'; netOpen = {}; if (B?.L.length) netOpen[B.L[B.L.length - 1].sec.key] = 1; }
  if (!B || !B.L.length) box.innerHTML = `<p>${B || !st ? '走完一个时间节点以后，这里会记下发生了什么。' : '这一局用的是原来的剧情，没有演算。'}</p>`;
  else if (netSel && B.by[netSel]) netOne(B, B.by[netSel], box);
  else {
    const S = [], at = {}; for (const e of netTab === 'me' ? mine : B.L) (at[e.sec.key] || S[S.push(at[e.sec.key] = { ...e.sec, L: [] }) - 1]).L.push(e);
    const tab = (k, n) => `<button data-tab="${k}" aria-pressed="${netTab === k}">${n}</button>`;
    box.innerHTML = `<div class="tabs">${tab('me', '你牵出来的')}${tab('all', '全部')}${H.know.length + H.own.length ? tab('know', '你手里的') : ''}</div>` + (netTab === 'know'
      ? (H.own.length ? `<h3>东西</h3><p>${esc(H.own.join('、'))}</p>` : '') + (H.know.length ? `<h3>消息</h3>${H.know.map(x => `<p class="know">${esc(x.t)}${x.to.length ? `<small>讲给${esc(x.to.slice(0, 4).join('、'))}有用</small>` : ''}</p>`).join('')}` : '')
      : `<p class="key"><i></i>照原来的走<i class="new"></i>走了别的路<i class="me"></i>你去过</p><div id="web">${S.length ? S.map(s => netTab === 'me' ? `<h3>${esc(s.n)}<small>${esc(s.when)}</small></h3><div class="ev">${s.L.map(netChip).join('')}</div>` : `<details data-sec="${s.key}"${netOpen[s.key] ? ' open' : ''}><summary><b>${esc(s.n)}</b><small>${esc(s.when)}，${s.L.length}件</small></summary><div class="ev">${s.L.map(netChip).join('')}</div></details>`).join('') : '<p>你还没有牵出什么来。</p>'}</div>`);
  }
  if (first) $('net').showModal(); $('net').scrollTop = netSel ? 0 : netTop; if (netSel) netLines();
}
// 一件事的前因后果：上面两层是怎么来的，下面两层是带出了什么
function netOne(B, e, box) {
  const seen = new Set([e.id]), lay = L => { const o = [...new Set(L)].filter(x => !seen.has(x)).map(x => B.by[x]); o.forEach(x => seen.add(x.id)); return o.sort((a, b) => (b.known - a.known) || (b.mine ? 1 : 0) - (a.mine ? 1 : 0)); }, cut = L => ({ L: L.slice(0, 6), more: L.length - 6 });
  const u1 = cut(lay(e.why)), u2 = cut(lay(u1.L.filter(x => x.known).flatMap(x => x.why))), d1 = cut(lay(B.kids[e.id] || [])), d2 = cut(lay(d1.L.filter(x => x.known).flatMap(x => B.kids[x.id] || [])));
  const row = (o, k) => o.L.length ? `<div class="lay ${k}">${o.L.map(netChip).join('')}${o.more > 0 ? `<span>还有${o.more}件</span>` : ''}</div>` : '';
  const say = [...e.q.map(t => `从一开始就是这样：${t}。`), e.by && e.net ? (e.by === 1 ? '你亲手办成的。' : '你去管过，没有成。') : '', e.told ? '你说过的话在里面起了作用。' : '', e.did ? `你那天晚上做的事推了它一把：${e.did.join('，')}。` : ''].filter(Boolean);
  box.innerHTML = `<button class="plain" data-net="">回到列表</button><div id="web" class="one"><svg aria-hidden="true"></svg>${row(u2, 'far')}${row(u1, 'near')}<div class="hub ${e.st}" data-hub="${e.id}"><small>${esc(e.date)}</small><b>${esc(e.nm)}</b>${e.say ? `<p>${esc(e.say)}</p>` : ''}${e.then ? `<p>${esc(e.then)}</p>` : ''}${say.map(t => `<p class="by">${esc(t)}</p>`).join('')}</div>${row(d1, 'near')}${row(d2, 'far')}</div>`;
}
function netLines() {
  const w = $('web'), s = w?.querySelector('svg'), B = netBook; if (!s) return; const P = [], at = id => w.querySelector(`[data-net="${id}"],[data-hub="${id}"]`), ids = [...w.querySelectorAll('[data-net],[data-hub]')].map(b => b.dataset.net || b.dataset.hub).filter(Boolean);
  for (const id of ids) for (const q of B.by[id].why) { const x = at(q), y = at(id); if (!x || !y) continue; const x1 = x.offsetLeft + x.offsetWidth / 2, y1 = x.offsetTop + x.offsetHeight, x2 = y.offsetLeft + y.offsetWidth / 2, y2 = y.offsetTop; if (y2 <= y1) continue; const m = (y2 - y1) / 2; P.push(`<path class="${id === netSel ? 'from' : q === netSel ? 'to' : ''}" d="M${x1} ${y1}C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}"/>`); }
  s.setAttribute('viewBox', `0 0 ${w.offsetWidth} ${w.offsetHeight}`); s.innerHTML = P.join('');
}
$('deeds').onclick = e => { if (e.target.closest('[data-cause]')) netPage(); };
$('net-b').onclick = e => {
  const t = e.target.closest('[data-tab]'), b = e.target.closest('[data-net]'), d = e.target.closest('details[data-sec]'); if (t) { netTab = t.dataset.tab; netTop = 0; return netPage(); }
  if (b && !b.disabled) { if (!netSel) netTop = $('net').scrollTop; netSel = b.dataset.net; return netPage(); } if (d && e.target.closest('summary')) netOpen[d.dataset.sec] = d.open ? 0 : 1;
};
function gearPage() {
  const c = now.c, T = c.skills.filter(s => isTool(s.id)), G = c.gear || [], can = owns(c, 'smith'), l = craftLv(c), x = c.craft || 0, a = CRAFT_XP[l], b = CRAFT_XP[l + 1];
  const list = L => `<p class="nums">${L.filter(x => x && x[1]).map(([k, v]) => `<span>${k}<b>${v}</b></span>`).join('')}</p>`, D = g => g.d && guardOf(c, g, 0);
  const nums = g => (g.d ? list([['防御', breakOf(coverOf(g))], ['破损', g.g > 5 ? '' : breakOf(frailOf(c, g))], onBody(g) ? D(g).dodge && ['躲开', breakOf(D(g).dodge)] : ['举一次挡', CN[steadyOf(g)] + '下']])
    : list([!g.famed && ['分量', heavyOf(g)], ['破损', g.famed || g.g > 5 ? '' : breakOf(frailOf(c, g))], flashRate(c) && typeOf(g).k !== 'art' && ['黑闪', breakOf(flashRate(c) + (typeOf(g).x.spark || 0))]])) + (typeOf(g).d ? `<p>${typeOf(g).d}</p>` : '');
  const card = (n, t, m, L, foot, g) => `<li><b style="color:${INK[Math.max(3, t)]}">${esc(n)}</b><em>${m}</em>${nums(g)}${L.map(([k, d]) => `<p>${k ? `<strong>${k}</strong>` : ''}${esc(d)}</p>`).join('')}${foot ? `<small>${foot}</small>` : ''}</li>`;
  const mine = g => card(g.n, GRADE_T[g.g], GRADE[g.g] + (g.k ? onBody(g) ? '，贴身' : '，手持' : '') + (g.bad ? '，破损' : ''), g.q.length || g.a ? [...g.q.map(q => [labelOf(QK[q]), aboutOf(QK[q], g)]), ...(g.a ? [[RK[g.a].n, giftOf(g)]] : [])] : [['', '没有特性']], g.bad ? '平时选制作咒具可以把它修好' : '', g);
  const hit = G.filter(g => !g.d), def = G.filter(g => g.d), kinds = L => `<div class="odds">${L.map(t => `<p><strong>${t.n}</strong>${t.d}。</p>`).join('')}</div>`;
  const quirks = (Q, d) => `<div class="odds">${[...Q.filter(q => q.id !== 'elem' && q.lo < 5), ...ELEM, ...Q.filter(q => q.lo > 4)].map(q => `<p><strong>${labelOf(q)}</strong>${aboutOf(q, { g: 5, d, k: d ? 'armor' : 'blade', q: [] })}。<small>${q.lo > 4 ? '特级才有' : q.lo > 1 ? GRADE[q.lo] + '以上' : '四级就能转到'}${q.only ? `，只有${listOf(q.only.map(k => TYPE[k].n))}带得上` : ''}</small></p>`).join('')}</div>`, relics = (R, h) => `<div class="odds">${R.map(r => `<p><strong>${r.n}</strong>${r.d}，${r.e(h)}。</p>`).join('')}</div>`;
  $('gear-b').innerHTML = (can ? `<div class="lvl"><b>${CRAFT[l]}</b><span>${Math.round(smithRate(c) * 100)}%能做成</span></div><div class="bar"><i style="width:${b ? (x - a) / (b - a) * 100 : 100}%"></i></div><p>${b ? `再攒${b - x}点手艺升到${CRAFT[l + 1]}，做成一件涨两点，做坏了涨一点，头一炉做完，同一个空闲日子还能再开一炉。` : '手艺已经到顶了。'}咒操高的人做得更好。${peak(c) ? '再做出好东西也还是极巅，炼出神兵的机会会一直涨。' : ''}头一炉做成了，也可以不开第二炉，坐下来感悟心得，眼下有${Math.round(museRate(c) * 100)}%悟得到，悟到了一项属性涨一级。修咒具要花掉一整个空闲日子。做成以后再转等级，眼下是这样。</p>${table(gradeList(c))}` : G.length || T.length ? '' : '<p>你还没有咒具，也还不会做。抽技巧的时候可能抽到制作咒具，剧情里钻研新招也可能学会。</p>')
    + (hit.length || T.length ? `<h2>攻击咒具</h2><p>打出去多重看你自己的体质，同一件兵器，身子骨越好的人拿着越重。</p>${flashRate(c) ? `<p>每打中一下有${rateS(flashRate(c))}打出黑闪，打中${owns(c, 'flash') ? '两' : '四'}下以后还能稳稳打出一次。</p>` : ''}<ul class="gears">${T.map(s => card(s.n, s.t, '特级', [[labelOf(QK[FAMED[s.id]]), aboutOf(QK[FAMED[s.id]], { g: 5, q: [FAMED[s.id]] })]], '不会破损', { n: s.n, g: 5, q: [FAMED[s.id]], famed: 1 })).join('')}${hit.map(mine).join('')}</ul>` : '')
    + (def.length ? `<h2>防御咒具</h2><p>贴身的自动生效，数值减半。每种只能带一件，不同种的可以都穿上。大盾和纸伞拿在手里，要自己举。</p><ul class="gears">${def.map(mine).join('')}</ul>` : '')
    + `<h2>能做出什么</h2><p>一件咒具最多带三个特性，等级越高带得越多。四级和三级只转得到弱的，冰、火、雷和强的要到一级，最强的只有特级才有。下面写的都是特级的效果。</p>
      <details><summary>攻击咒具</summary><p>特级和神兵分量重，隔一招才能再用。手甲是贴身的，不单独出招，拳脚自动多出它一半的伤害和特性。</p>${kinds(GEAR_TYPE)}${quirks(QUIRK)}</details><details><summary>防御咒具</summary><p>贴身的自动生效，数值减半。大盾和纸伞拿在手里，举起来以后特性才管用，数值不减。每挨一下都有可能破损。下面写的特性是贴身的数值。</p>${kinds(ARMOR_TYPE)}${quirks(QUIRK_D, 1)}</details>
      <details><summary>神兵</summary><p>手艺到了极巅，转等级的盘上才会多出神兵。机会从一成左右起，每做出一件别的，下一件就涨5%，炼出来以后从头算。神兵不会破损，分量和防御都没有差的，必定带三个特性，还有一样自己独有的本事。你给它取个名字，打起来喊出名字能解放一次，一场只有一次。攻击的解放一下打中所有对手，防御的解放能护住你到下一轮结束。</p><p>攻击的神兵会转到这些本事，戴着的手甲减半：</p>${relics(RELIC, 1)}<p>防御的神兵会转到这些，贴身的减半：</p>${relics(RELIC_D, 1)}</details>`;
  $('gear').showModal(); $('gear').scrollTop = 0;
}
function skills(c, extra) {
  const p = $('f-skill'); p.textContent = '';
  const add = (n, t) => { const s = document.createElement('span'); s.textContent = n; s.style.color = tint(t); p.append(s); };
  const talents = BOONS.filter(b => blessed(c, b.id));
  if (talents.length) {
    const row = document.createElement('span');
    row.style.cssText = 'order:1;flex-basis:100%;font-size:14px;line-height:1.6;color:#FBD28C';
    row.textContent = '开局天赋 · ' + talents.map(b => b.n).join('、');
    row.title = talents.map(b => b.n + '　' + b.d).join('\n');
    p.append(row);
  }
  wares(c); toys(c); c.skills.forEach(s => isTool(s.id) || add(skillName(c, s), s.t)); if (c.st) { if (c.kind?.id === 'curse' && c.grade) add(TONGUE[tongue(c)], 3 + tongue(c) * 2); (c.forms || []).forEach(f => add(FORMQ[f].n, FORMQ[f].t)); (c.extra || []).forEach(x => add(x.n, 8)); LABS.forEach(l => labLv(c, l.id) && add(`${l.n}${CN[labLv(c, l.id)]}阶`, l.t)); (c.scars || []).forEach(s => add(SCARS[s.k].n, s.fit ? 7 : 2)); }
  if (extra) add(extra.n, extra.t);
  else if (!c.skills.some(s => !isTool(s.id))) c.want === 0 ? add('无', 1) : c.want ? add(`待抽${SKILL_N[c.want].n}`, 1) : p.append('—');
}
// 六边形的框就是标特，强特和超特往框外面长，超特之上每加一再多伸出去一点
const reach = (v = 0) => v <= 10 ? v / 10 : v <= 12 ? 1 + (v - 10) * .16 : 1.32 + (v - 12) * .06;
function hexagon(c, key, val, ghost, to = 'hex') {
  // 有人伸得太远就把整张图缩小一点，免得字压到下面一行
  const big = Math.max(...HEX.map((id, i) => Math.max(reach(id === key ? val : c.stats[id]), ghost && !ghost.d ? reach(ghost.v[i]) : 0)));
  const cx = 84, cy = 99, r = 53 * Math.min(1, 1.34 / big), P = (i, q) => { const a = (i * 60 - 90) * Math.PI / 180; return [cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q]; };
  const V = HEX.map(id => id === key ? val : c.stats[id]), pts = f => HEX.map((_, i) => P(i, f(i)).map(n => n.toFixed(1)).join()).join(' '), shape = v => pts(i => reach(v[i]) + .02);
  const box = pts(() => 1), main = V.map(v => v ?? 0), foe = ghost && !ghost.d, L = V.map((v, i) => ({ v, i })).filter(o => o.v !== undefined).sort((a, b) => a.v - b.v);
  let h = [1, .68, .35].map(q => `<polygon points="${pts(() => q)}" fill="${q === 1 ? '#fff' : 'none'}" fill-opacity=".06" stroke="${q === 1 ? '#5D6072' : '#2B2D38'}"/>`).join('') + HEX.map((_, i) => { const [x, y] = P(i, 1); return `<path d="M${cx} ${cy}L${x} ${y}" fill="none" stroke="#2B2D38"/>`; }).join('');
  // 对手比你强的那几块，红色会从你的六边形底下露出来
  if (foe) h += `<polygon points="${shape(ghost.v)}" fill="${ghost.c}" fill-opacity=".5"/>`;
  // 每个角是那一项自己的颜色，往中间慢慢化开
  if (L.length) h += `<defs><clipPath id="${to}c"><polygon points="${shape(main)}"/></clipPath>${L.map(({ v, i }) => { const [x, y] = P(i, reach(v) + .02); return `<radialGradient id="${to}g${i}" gradientUnits="userSpaceOnUse" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * Math.max(.6, reach(v)) * 1.05).toFixed(1)}"><stop stop-color="${FILL[v]}"/><stop offset=".4" stop-color="${FILL[v]}" stop-opacity=".72"/><stop offset="1" stop-color="${FILL[v]}" stop-opacity="0"/></radialGradient>`; }).join('')}</defs><g clip-path="url(#${to}c)"><path d="M-80-80H250V280H-80Z" fill="${stir(L.map(o => FILL[o.v]), Math.min(.92, .5 + sum(L.map(o => o.v)) / L.length * .035))}"/>${L.map(({ i }) => `<path d="M-80-80H250V280H-80Z" fill="url(#${to}g${i})"/>`).join('')}</g><polygon points="${box}" fill="none" stroke="url(#inkh) #000" stroke-opacity=".26" stroke-width="1"/><polygon points="${shape(main)}" fill="none" stroke="#F6F2E6" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (ghost) h += `<polygon points="${shape(ghost.v)}" fill="none" stroke="${ghost.c}" stroke-width="${foe ? 2 : 1.4}" stroke-linejoin="round" ${ghost.d ? `stroke-dasharray="${ghost.d}"` : ''}/>`;
  const LX = [0, 2, 2, 0, -2, -2], ups = !key && (c.st ? c.st.ups : c.shift?.ups) || {};
  HEX.forEach((id, i) => {
    const v = V[i], far = Math.max(1, reach(v), ghost && !ghost.d ? reach(ghost.v[i]) : 0), [x, y] = P(i, far), [px, py] = P(i, reach(v) + .02), up = i === 0 || i === 1 || i === 5;
    if (v !== undefined) h += `<circle cx="${px}" cy="${py}" r="3" fill="${INK[v]}" stroke="url(#inkh) #000"/>`;
    const y1 = i === 0 ? y - 21 : i === 3 ? y + 17 : up ? y - 25 : y + 27, u = ups[id];
    h += `<text x="${x + LX[i]}" y="${y1}" class="${id === key ? 'on' : u > 0 ? 'up' : u < 0 ? 'down' : ''}">${nameOf(id)}${u > 0 ? '↑' : u < 0 ? '↓' : ''}</text><text x="${x + LX[i]}" y="${y1 + 15}" class="v" style="fill:${v === undefined ? '#5C5E6B' : INK[v]}">${v === undefined ? '—' : TIER[v]}</text>`;
  });
  if (to === 'hex' && L.length) h += '<text x="168" y="13" class="more">详情 ›</text>';
  $(to).innerHTML = h;
}
// 早先抽的天赋记的还是几级，按现在的叫法写
const called = l => l.title.includes('天赋') ? GIFT[TIER.indexOf(l.o.n)] || l.o.n.replace(/^(超特|妖孽).+$/, GIFT[12]) : l.o.n;
function log(c) {
  $('hist').hidden = !c.log.length;
  $('log').innerHTML = c.log.map(l => `<li><span>${esc(l.title)}</span><b style="color:${(l.key === 'over' || STATS.some(s => s.id === l.key) ? x => INK[x] : tint)(l.o.t)}">${esc(called(l))}</b><i>${l.own ? '自己选的' : l.p === 1 ? '必得' : pct(l.p)}</i><p>${esc(tellOf(l.o, c))}${l.shift ? `<br><span class="up">${esc(l.shift)}</span>` : ''}</p></li>`).join('');
}
// 人物关系：交情好的排前面
const kin = c => c.st ? Object.keys(c.st.rel).map(id => ({ id, ...c.st.rel[id], b: BOND[c.st.rel[id].k] })).sort((x, y) => y.b.g - x.b.g || y.b.p * y.lv - x.b.p * x.lv) : [];
function ties(c) {
  if (phase === 'play') return;
  const l = kin(c), n = c.st ? lastOf(c).filter(o => o.ok && !(webOn(c) && simmed(c, o.F.id))).length : 0; const web = webOn(c) && (Object.keys(c.st.web.r).length || c.st.w?.r.length); $('ties').hidden = !l.length && !n && !web;
  $('ties').children[1].innerHTML = l.map(r => `<li${WHO[r.id].n.length + r.b.n.length > 8 ? ' style="grid-column:1/-1"' : ''}><b>${thumb(r.id)}${esc(WHO[r.id].n)}</b><span style="color:${r.b.c}">${r.b.n}${r.b.g && r.lv > 1 ? `<i>${'●'.repeat(r.lv)}</i>` : ''}</span></li>`).join('');
  $('b-webs').hidden = !web;
  $('b-folk').textContent = n ? `交情和命运，已经改了${n === 2 ? '两' : cn2(n)}个人的命` : '交情和命运';
}
// 时间轴：走过的能展开看，没走到的先列着
let drawn = [];
function line(c) {
  const box = $('line').lastElementChild, st = c.st; $('line').hidden = !st || !st.ch.length;
  if (!st) { box.textContent = ''; drawn = []; return; }
  if (drawn.length > st.path.length || drawn[0] !== undefined && box.dataset.id !== String(S.id)) { box.textContent = ''; drawn = []; }
  // 这一轮还在演，先不写结果，演完会再画一遍
  if (phase === 'play' && box.dataset.id === String(S.id) && drawn.length) return;
  box.dataset.id = S.id;
  st.path.forEach((id, i) => {
    const ch = st.ch[i], n = NODES[id], key = ch ? `${id}|${ch.p.length}|${ch.win}|${ch.flag}|${i === st.ch.length - 1 && phase !== 'end'}` : `${id}|${!!st.end}`;
    if (drawn[i] === key) return; drawn[i] = key;
    let li = box.children[i]; if (!li) { li = document.createElement('li'); box.append(li); }
    li.hidden = !ch && !!st.end;
    if (!ch) { li.style.removeProperty('--c'); li.innerHTML = `<div class="wait"><b>${esc(n.n)}</b><small>${esc(n.date)}</small></div>`; return; }
    li.style.setProperty('--c', ch.flag ? FILL[12] : ch.win === 1 ? BONE : ch.win === 0 ? FILL[10] : '#6D7288');
    li.innerHTML = `<details${i === st.ch.length - 1 && phase !== 'end' ? ' open' : ''}><summary><b>${esc(ch.n)}</b><small>${esc(ch.date)}${ch.win === 1 ? '，胜' : ch.win === 0 ? '，负' : ''}</small></summary><div class="tale">${ch.p.map(p => `<p class="${p.k}">${esc(p.t)}</p>`).join('')}</div></details>`;
  });
  while (box.children.length > st.path.length) box.lastElementChild.remove();
  drawn.length = st.path.length;
}
function ending(fresh) {
  const c = now.c, n = TIER[c.grade], curse = c.kind.id === 'curse', st = c.st;
  place(); set('end'); last = ''; panel(); fall(); paint(c);
  $('hub').style.color = iris(c.grade, c.trait?.id); $('paper').hidden = true; $('b-copy').textContent = '复制属性'; $('b-tale').textContent = '复制剧情';
  $('b-tale').hidden = !st; $('b-again').textContent = st ? '重走剧情' : '再抽一个'; $('go').textContent = st ? '再抽一个' : '开始剧情';
  if (st) {
    big('结局', st.end.n, st.end.t, c.grade === c.firstGrade ? `评级${n}` : `从${TIER[c.firstGrade]}到${n}`);
    $('ask').textContent = `走过${st.ch.length}个时间节点，${st.wins}胜${st.loss}负`; word(st.end.n, st.end.t); say([{ t: st.end.d }]);
    $('deeds').innerHTML = st.flags.length ? '<h2>大事记</h2><ul>' + st.flags.map(f => `<li>${esc(f)}</li>`).join('') + '</ul>' : ''; { const L = lastOf(c), F = L.filter(o => o.ok).map(o => o.F), M = L.filter(o => !o.ok && st.seen['sc_' + o.F.id] && !moot(c, o.F.id)).map(o => o.F), N = M.filter(x => !STILL_HERE.has(x.id)).map(x => x.n), H = M.filter(x => STILL_HERE.has(x.id)); $('deeds').innerHTML += (F.length ? `<h2>他们后来</h2><ul class="later">${F.map(x => `<li>${x.later || x.n + x.now + '。'}</li>`).join('')}</ul>` : '') + (N.length ? `<p class="lost">没能救下来的是${listOf(N)}。</p>` : '') + (H.length ? `<p class="lost">${H.map(x => `${x.n}还是${x.was}。`).join('')}</p>` : ''); }
    { const T = lmFate(c); if (T.length) $('deeds').innerHTML += `<h2>这个世界后来</h2><ul class="later">${T.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`; }
    // 因为你才走成这样的事，从早到晚挑几件
    if (webOn(c) && st.w) { const B = lmBook(c).L.filter(e => e.mine && !e.dull && e.st !== 'me'), k = Math.min(6, B.length), P = Array.from({ length: k }, (_, i) => B[k < 2 ? 0 : Math.round(i * (B.length - 1) / (k - 1))]); if (k) $('deeds').innerHTML += `<h2>你牵出来的</h2><ul>${P.map(e => `<li>${esc(e.date)}，${esc(e.nm)}</li>`).join('')}</ul><div class="acts"><button class="plain" data-cause>${B.length > k ? `一共${B.length}件，从头看一遍` : '看看前因后果'}</button></div>`; }
  } else {
    big('综合评定', n, INK[c.grade], '');
    $('ask').textContent = `穿越到${c.era.date}`; word(c.era.n, c.era.t); say([{ t: c.heaven?.id === 'zero' && c.grade >= 9 ? GRADE_ZERO : (GRADE_D[c.grade] || GRADE_OVER)[curse ? 1 : 0] }]); $('deeds').innerHTML = '';
  }
  // 没活完的寿数还能接着花
  if (st && canOutlive(c)) { const l = restLeft(c), box = $('pick'); box.className = ''; box.hidden = false; box.innerHTML = `<button data-live><b>接着活下去</b><small>${l === Infinity ? '你不会老死，日子还长着，可以接着研究' : `${Math.round(trueAge(c))}岁，还能活${l}年，可以拿来接着研究`}</small></button>`; box.firstChild.onclick = () => { if (phase !== 'end') return; busy(); scrollTo({ top: 0 }); S.base = outlive(snap(now.c)); S.picks = []; S.on = true; redo(); keep(); show(); press(); }; }
  const bl = BOONS.filter(b => blessed(c, b.id)).map(b => b.n);
  $('combo').innerHTML = (bl.length ? `<h2>开局天赋</h2><p>${fated(c) ? '无下限和十种影法术直接到手，天赋全开' : bl.join('、')}</p>` : '') + (c.combos.length ? '<h2>联动</h2>' + c.combos.map(x => `<p><b>${esc(x.n)}</b>${esc(x.d)}</p>`).join('') : '');
  if (fresh && !calm.matches && (st ? st.end.t : c.grade) >= 10) burst(st ? st.end.t : c.grade);
}
// 开局先从一排天赋里挑三个，不想挑就随机
let chosen = [];
const booning = () => phase === 'pick' && $('pick').className === 'boons';
function boons() {
  place(); segs = slice(now.step); draw(); mark1(null); set('pick'); panel(); fall(); paint(now.c); realm(1);
  const box = $('pick'); box.className = 'boons'; box.innerHTML = OFFER.map(b => `<button data-boon="${b.id}"${b.wide ? ' class="wide"' : ''} aria-pressed="${chosen.includes(b.id)}"><b>${b.n}</b><small>${b.d}</small></button>`).join('');
  $('ask').textContent = '开局天赋'; word(chosen.length < 3 ? `还能选${'三两一'[chosen.length]}个` : '选好了', 8); $('tell').textContent = ''; $('go').textContent = chosen.length < 3 ? (chosen.length ? '剩下的随机' : '随机三个') : '开始抽';
}
function endow() {
  while (chosen.length < 3) { const l = OFFER.filter(b => !chosen.includes(b.id)); chosen.push(l[Math.floor(roll() * l.length)].id); }
  S.boon = chosen; chosen = []; S.luck = Object.assign({}, ...BOONS.filter(b => S.boon.includes(b.id)).map(b => b.luck)); $('pick').className = ''; redo(); keep(); show();
  say([{ t: '你带着' + BOONS.filter(b => S.boon.includes(b.id)).map(b => b.n).join('、') + '来到了这个世界。' }, { t: phase === 'pick' ? now.step.askPick : now.step.ask }]);
  if (S.auto) timer = setTimeout(press, SPEED[S.spd].ms ? 900 : 60);
}
// 重转和指定管的都是眼前这个盘：重转是再转一遍，指定是自己把指针挪到想要的那一格
let undo = null, naming = null, grab = null;
function charms() {
  const L = S.luck || {}, st = now.step, idle = !chained && !S.auto && !booning(), back = phase === 'done' && !!undo && !!st;
  const re = idle && back && L.re > 0, own = idle && (naming || back || phase === 'ready' && st && !st.card && !st.pick && st.key !== 'act' && st.key !== 'bout') && L.own > 0;
  $('b-re').hidden = !re; $('b-own').hidden = !own; $('luck').hidden = !re && !own; $('b-re').lastElementChild.textContent = '×' + L.re; $('b-own').innerHTML = naming ? '算了' : `指定<i>×${L.own}</i>`;
}
// 退回刚才那一转之前，用掉一次
function rewind(k) { S.base = undo.base; S.picks = undo.picks; S.luck = { ...undo.luck, [k]: undo.luck[k] - 1 }; undo = null; last = ''; redo(); keep(); segs = slice(now.step); draw(); }
$('b-re').onclick = () => { if (!undo || !(S.luck?.re > 0)) return; busy(); rewind('re'); spin(); };
const LINES = ['ask', 'hit', 'tell', 'go'];
$('b-own').onclick = () => {
  if (naming) return letgo(); if (!(S.luck?.own > 0)) return; busy();
  const back = phase === 'done', seg = under(), k = segs.indexOf(seg), box = $('pick');
  naming = { phase, ang, back, seg: back ? seg : null, s: null, was: LINES.map(id => [$(id).innerHTML, $(id).getAttribute('style') || '']) };
  set('pick'); charms(); mark1(null); $('ask').textContent = back ? undo.title : now.step.title; word('想停在哪', 8); $('go').style.visibility = 'hidden';
  say([{ t: '在盘上点一格，或者用手指拨着盘转。下面的顺序和盘上一样，从指针开始顺时针数。' }]);
  box.className = 'dense'; box.innerHTML = segs.map((_, i) => (k + i) % segs.length).map(i => `<button data-name="${i}" aria-pressed="false"><b style="color:${now.step.stat ? INK[segs[i].o.t] : tint(segs[i].o.t)}">${esc(tag(segs[i].o))}</b></button>`).join('');
};
const turn = (to, ms = 240) => { const from = ang; ang = to; for (const e of [$('disc'), $('mark')]) { e.style.transform = `rotate(${to}deg)`; if (ms && !calm.matches) e.animate?.([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: 'cubic-bezier(.3,.9,.4,1)' }); } };
// 选中一格，把它转到指针底下
function point(s, glide = 1) {
  if (glide) turn(ang + ((-(s.a + s.b) * 180 - ang) % 360 + 540) % 360 - 180);
  if (naming.s === s) return; naming.s = s; mark1(s, 1); word(tag(s.o), now.step.stat ? INK[s.o.t] : s.o.t); $('go').textContent = '停在这'; $('go').style.visibility = s === naming.seg ? 'hidden' : '';
  const i = String(segs.indexOf(s)); for (const b of $('pick').children) b.setAttribute('aria-pressed', b.dataset.name === i);
}
function letgo() { const w = naming; naming = grab = null; turn(w.ang); LINES.forEach((id, i) => { $(id).innerHTML = w.was[i][0]; $(id).setAttribute('style', w.was[i][1]); }); set(w.phase); mark1(w.seg); charms(); }
function settled() { const { s, back, seg } = naming; if (!s || s === seg) return; naming = grab = null; if (back) rewind('own'); else { S.luck.own--; keep(); } spin(segs.find(x => x.o.id === s.o.id)); }
// 手指落在盘上的哪个方向，正上方是零
const spot = e => { const b = $('wheel').getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; return { u: Math.atan2(x, -y) / TAU, r: Math.hypot(x, y) / b.width * 2 }; };
$('disc').onpointerdown = e => { const p = naming && spot(e); if (!p || p.r < .25 || p.r > 1.02) return; grab = { u: p.u, ang, sum: 0, far: 0 }; $('disc').setPointerCapture(e.pointerId); };
$('disc').onpointermove = e => { if (!naming || !grab) return; const u = spot(e).u, d = (((u - grab.u) % 1 + 1.5) % 1 - .5) * 360; grab.u = u; grab.sum += d; grab.far += Math.abs(d); if (grab.far > 4) { turn(grab.ang + grab.sum, 0); point(under(), 0); } };
$('disc').onpointerup = e => { if (!naming || !grab) return; const far = grab.far, u = ((spot(e).u - ang / 360) % 1 + 1) % 1; grab = null; if (far <= 4) point(segs.find(s => u < s.b) || segs[segs.length - 1]); };
$('disc').onpointercancel = () => { grab = null; };
const restNow = c => !!c.st?.rest && c.st.rest.at === c.st.i && !c.st.end;
// 从存档或重开进入：停在下一抽之前
function show() {
  clearTimeout(timer); halt(); view = null; place(); chained = false; last = ''; $('hist').open = !S.on;
  const c = now.c, st = now.step; undo = naming = null; $('go').style.visibility = '';
  if (!S.on && !S.base && !S.picks.length && !S.boon) { if (!S.auto) return boons(); return endow(); }
  if (!st) { segs = slice({ list: eraList(c) }); draw(); mark1(null); ending(); return realm(1); }
  if (st.key === 'act') return arms(); if (st.key === 'bout') return bout();
  segs = slice(st); draw(); mark1(null);
  if (S.on && c.st.fresh) { title(c.st.say); return realm(1); }
  set('ready'); panel(); fall(); paint(c); realm(1); $('hub').style.color = '';
  if (!S.on && st.pick && !S.auto) return offer();
  if (S.on) { const n = here(c); $('ask').textContent = st.card && !n ? '' : st.card ? n.date : restNow(c) ? `余生，${Math.round(trueAge(c))}岁` : `${n.date}，${n.n}`; word(st.card ? n?.n || '开始剧情' : st.title); say(c.st.say); $('go').textContent = st.btn; return charms(); }
  $('ask').textContent = `第 ${c.log.length + 1} 抽`; word(st.title); say([{ t: st.ask }]); $('go').textContent = '抽取'; charms();
}

/* ---------- 背景 ---------- */
// 夜雨路口。路面按棋盘绘制，放在领域和招式特效下层，仅在尺寸改变时重绘。
function boardRect(w,h,foot){
  const lead=foot===60?78:62,avail=h-lead-57-foot-9;
  const tile=Math.max(1,Math.floor((Math.min(w-40,avail)-15)/6));
  const side=tile*6+15;
  return {side,left:Math.floor((w-side)/2),top:lead+34+Math.floor((avail-side)/2)};
}
// 752 · 东大寺南门外。绘图坐标以棋盘左上角为原点，每格 100 单位。
function southGate(g,w,h,left,top,size,lead){
  let seed=752;
  const r=()=> (seed=seed*16807%2147483647)/2147483647;
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  function path(d,c,n=0){
    const p=new Path2D(d);
    if(n){g.strokeStyle=c;g.lineWidth=n;g.stroke(p)}
    else{g.fillStyle=c;g.fill(p)}
  }
  function oval(x,y,a,b,c,t=0){
    g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  function ramp(x,y,X,Y,...colors){
    const t=g.createLinearGradient(x,y,X,Y);
    colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t
  }
  function light(x,y,a,c){
    const t=g.createRadialGradient(x,y,0,x,y,a);t.addColorStop(0,c);t.addColorStop(1,c.slice(0,7)+'00');
    rect(x-a,y-a,a*2,a*2,t)
  }
  function both(draw){for(const s of [1,-1]){g.save();if(s<0){g.translate(600,0);g.scale(-1,1)}draw();g.restore()}}
  const scale=size/600,margin=left/scale+8,roof=(top-lead-33)/scale;
  rect(0,0,w,h,'#141d25');g.save();g.translate(left,top);g.scale(scale,scale);
  rect(-margin,-roof,600+2*margin,roof+900,'#364536');
  // 木廊与边沟
  both(()=>{
    rect(-margin,-8,margin,800,'#283930');
    for(let i=0;i<550;i++)oval(-r()*margin,r()*720,2+r()*7,1+r()*4,['#111f24','#68733d','#49523b','#a19453'][i%4]);
    for(let j=0;j<13;j++){
      rect(-19,j*53,18,51,'#82816b');rect(-17,j*53+2,16,48,'#505854')
    }
    for(let i=0;i<margin/12;i++){
      const x=-73-i*12;
      rect(x,0,11,750,ramp(x,0,x+12,0,'#462727','#955337','#653829'));
      for(let k=0;k<10;k++)rect(x+2+7*r(),700*r(),.7,50*r(),'#26182069');
    }
    rect(-71,0,10,750,'#361a1e');rect(-68,0,4,750,'#cd5322');
    for(let y=12;y<720;y+=118){
      rect(-83,y,30,32,'#1a191c');rect(-80,y+2,25,24,'#a94723');rect(-77,y+4,19,18,'#e57735')
    }
  });
  // 石板以不同大小交错砌筑，棱边向光，石纹随各自的切面变化。
  rect(0,0,600,600,'#222e33');
  for(let j=0;j<15;j++){
    const y=j*40;
    for(let x=0;x<600;){
      let b=57+Math.floor(r()*52);if(600-x-b<36)b=600-x;
      const a=x+1,z=x+b-1,k=y+39,m=1+r()*4;
      const c=['#7d8c8d','#767e82','#747e80','#969991','#829093','#919694'][Math.floor(r()*6)];
      const face=new Path2D('M'+a+' '+(y+m)+'L'+(a+m)+' '+(y+1)+'H'+(z-2)+'L'+z+' '+(y+3)+'V'+(k-2)+'L'+(z-m)+' '+k+'H'+(a+2)+'L'+a+' '+(k-m)+'Z');
      g.save();g.clip(face);
      rect(x,y,b,40,ramp(x,y,x+26,y+53,c,c,'#596c74'));
      for(let n=0;n<42;n++){
        const X=x+r()*b,Y=y+r()*40;
        oval(X,Y,2+r()*13,.4+r()*2,n%2?'#26354b14':'#f3e4d017',-.45+r()*.25)
      }
      rect(x,y,b,2.4,'#dedbb697');rect(x,y,2,40,'#e8e0c55a');
      rect(x,k-1,b,2,'#1a253a6b');
      if(r()<.24){
        let d='M'+(x+b*r())+' '+y;
        for(let i=0;i<6;i++)d+='l'+(r()*14-5)+' '+(2+r()*6);
        g.translate(1,0);path(d,'#fff1c866',1.2);g.translate(-1,0);path(d,'#344049b3',1.2)
      }
      g.restore();
      const moss=x===0||z>580||r()<.18;
      if(moss)for(let n=0;n<18;n++)oval((z>580?z:a)+(z>580?-1:1)*r()*26,y+r()*5,r()*6,r()*3,n%2?'#41582eaa':'#87974698');
      x+=b;
    }
  }
  rect(0,0,600,600,ramp(0,0,540,490,'#122338b3','#2c485956','#172a40a6'));

  // 南阶与石扶手
  for(let j=0;j<14;j++){
    const y=600+j*15;
    rect(102,y,396,15,ramp(0,y,0,y+15,'#d7c09b','#93938a','#757e7c','#3a4346','#1e272a'));
    for(let x=140+j%2*53;x<498;x+=126)rect(x,y,1.5,14,'#3a4545')
  }
  both(()=>{
    rect(0,600,100,180,'#354135');
    rect(79,600,31,200,'#303635');rect(82,600,22,200,'#7a7d70');rect(86,600,6,200,'#bab290');
    rect(73,602,40,33,'#333e40');rect(76,599,34,28,'#888a79');rect(79,602,28,18,'#b4ad93');
    oval(93,609,9,9,'#47493e');oval(91,606,7,6,'#dbbd83')
  });
  // 斜阳在越远的石板上越散，门柱与斗拱在地上留出缺口。
  g.save();g.beginPath();g.rect(0,0,600,600);g.clip();
  const k=Math.abs(g.getTransform().a);
  for(let y=0;y<600;y+=2){
    const spread=8+y*.16,x=188+.46*y,energy=.82*(1-y/720);
    const sun=g.createLinearGradient(x-spread,0,x+226+spread,0),q=spread/(226+2*spread);
    for(const [k,v] of [[0,0],[q,.42],[q*1.65,.79],[.52,.63],[1-q,.28],[1,0]])sun.addColorStop(k,'rgba(255,199,111,'+v*energy+')');
    rect(0,Math.round(y*k)/k,600,(Math.round((y+2)*k)-Math.round(y*k))/k,sun);
  }
  path('M0 0H165L229 109H191L180 90H125L160 154H134L72 63H0ZM421 0H600V165H550L498 87H467Z','#09182d45');
  for(let i=0;i<3900;i++)rect(r()*600,r()*600,1+r()*2,.6+r()*1.4,i%2?'#071d2b30':'#f8e0a433');
  g.restore();

  // 朱门、斗拱、瓦当与开着的门扇
  g.save();g.scale(1,Math.max(.25,roof/164));
  rect(-margin,-180,600+2*margin,180,'#281d24');
  rect(171,-127,258,111,ramp(0,-120,0,-15,'#331c1d','#ac4921','#f6ab48','#ffe6a6'));
  // 门内露出第二进回廊的檐口，日光从廊柱之间透过。
  rect(216,-103,169,53,ramp(0,-103,0,-51,'#f68d3c','#ffe09b'));
  path('M208 -99Q249 -92 277 -116H326Q350 -93 391 -99L385 -90H213Z','#673325');
  for(let x=224;x<394;x+=30){
    rect(x,-94,7,39,'#a94721');rect(x,-94,2,39,'#f58e31');rect(x-3,-91,13,5,'#7b3726')
  }
  rect(215,-70,178,3,'#af5127');rect(215,-61,178,5,'#9b3722');
  light(319,-65,53,'#ffec9cb3');

  for(let y=-56;y<0;y+=10){
    rect(150,y,300,10,ramp(0,y,0,y+10,'#ffc267','#9a4523','#4b2922'));
    rect(224,y,152,2,'#ffe89e')
  }
  both(()=>{
    rect(-margin,-111,margin+167,98,'#61291c');
    for(let x=-margin;x<154;x+=12){rect(x,-109,9,92,'#9a3a20');rect(x,-104,2,84,'#ce632f')}
    for(let y=-98;y<-10;y+=31){rect(-margin,y,margin+153,9,'#421d1a');rect(-margin,y,margin+153,2,'#dc6933')}
    path('M184 -123L228 -93V-31L184 -12Z','#761e16');
    for(let j=0;j<5;j++)rect(187+j*8,-113+j*5,6,93-j*7,'#bc4722');
    for(let j=0;j<3;j++)path('M184 '+(-97+j*33)+'l44 '+(16-j*13)+'v6l-44 '+(-16+j*13)+'Z','#43211e');
    for(let x of [40,167]){
      rect(x-20,-21,40,21,'#343035');rect(x-18,-23,36,13,'#8e8272');rect(x-20,-28,40,6,'#c6aa7e');
      rect(x-14,-113,28,85,ramp(x-14,0,x+14,0,'#5c1717','#c7391b','#f16f29','#a02a14','#451217'));
      rect(x-15,-36,30,6,'#462421');rect(x-15,-36,30,2,'#edb650');
    }
    for(let x=167;x>-margin;x-=64)for(let j=0;j<3;j++){
      rect(x-26+6*j,-107+j*9,52-12*j,11,'#541c1b');rect(x-24+6*j,-107+j*9,48-12*j,6,'#d05626')
    }
  });
  rect(-margin,-119,600+margin*2,14,'#2d1419');rect(-margin,-113,600+margin*2,5,'#bf3b1a');
  // 阴阳瓦：板瓦横向压茬，筒瓦露出一条受光棱。
  for(let x=300-Math.ceil((300+margin)/17)*17;x<600+margin;x+=17){
    const y=-124-Math.min(26,Math.max(0,Math.abs(x-300)-163)**2*.0009);
    for(let j=5;j>=0;j--){
      const Y=y-12*j;
      rect(x,Y-13,17.5,14,ramp(x,Y-13,x,Y,'#192230',r()<.5?'#445566':'#384656','#69717a','#192434'));
      rect(x,Y-1,17,1,'#afaba17d');
    }
    rect(x-2,y-70,6,70,ramp(x-2,0,x+4,0,'#111927','#7d8590','#374453','#162334'));
    for(let i=1;i<5;i++)rect(x-2,y-14*i,6,1.5,'#192130');
    oval(x+1,y,5.8,6,'#131824');oval(x+1,y-1,4.5,4.5,'#6d716f');oval(x+1,y-1,3.4,3.4,'#263444');oval(x+1,y-1,1.45,1.5,'#aca38b')
  }
  for(let j=0;j<320;j++)rect(r()*600,-110+r()*78,.35+r()*.6,r()*9,j%2?'#42141654':'#ffb96e33');
  for(const x of [40,167,433,560]){
    for(const y of [-83,-33])for(const i of [-8,0,8])oval(x+i,y,1.9,1.8,'#efb359');
    rect(x-12,-75,1,37,'#ed945470')
  }

  rect(281,-125,38,45,'#32191a');rect(284,-123,32,39,'#d79837');rect(286,-121,28,35,'#213441');
  path('M290 -106Q300 -104 300 -93Q290 -94 290 -106ZM310 -106Q300 -104 300 -93Q310 -94 310 -106ZM296 -104L300 -114L304 -104','#efbf65',2);
  for(const x of [109,491]){
    rect(x-1,-110,2,38,'#2c1720');light(x,-60,54,'#ff93349f');
    rect(x-13,-78,26,32,'#4e281b');rect(x-10,-75,20,26,'#ffda70');rect(x-6,-74,11,24,'#fff3b0');
    for(let y=-75;y<-45;y+=6)rect(x-10,y,20,1,'#d97927');
    rect(x-15,-80,30,5,'#30171d');rect(x-14,-49,28,5,'#371b21');rect(x-2,-44,4,13,'#d03819')
  }
  g.restore();
  light(306,0,162,'#ffbb4b73');
  // 柱脚香炉
  for(const x of [204,396]){
    g.save();g.translate(x,-5);
    oval(0,0,14,3,'#322724ad');rect(-6,-6,12,6,'#473d32');
    path('M-13 -17H13L9 -7H-9Z','#36423d');rect(-14,-18,28,3,'#caa66b');
    for(let i=-1;i<=1;i++){rect(i*4,-27,1,9,'#69291d');rect(i*4,-28,1,2,'#ffc15a')}
    for(let i=0;i<5;i++)path('M0 -29C'+(12+i*2)+' -39 -20 -42 4 -53S19 -68 7 -76','#fff4ce21',1+i*.65);
    g.restore()
  }
  const maple=new Path2D('M0 3L-6 4L-4 1L-10 -2L-5 -3L-7 -9L-2 -5L0 -13L2 -5L7 -9L5 -3L10 -2L4 1L6 4L0 3L0 8Z');
  function leaf(x,y,a,k,c){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
    g.fillStyle=c;g.fill(maple);rect(-.5,-6,1,13,'#51261977');g.restore()
  }
  const autumn=['#631e1e','#96281a','#b63818','#df5516','#f47c1d','#ffb338','#ffd671'];
  const green=['#132b26','#263b27','#41502a','#697228','#929133','#bfb542','#ebce67'];
  function crown(y,len,angle,palette){
    const branches=[];
    function twig(x,y,t,l,n){
      const X=x+Math.cos(t)*l,Y=y+Math.sin(t)*l;
      branches.push([x,y,X,Y,n]);
      if(n>0){twig(X,Y,t-.36-r()*.44,l*.66,n-1);twig(X,Y,t+.22+r()*.69,l*.69,n-1)}
    }
    twig(-74,y,angle,len,4);
    g.save();g.translate(54,56);
    for(const [x,y,X,Y,n] of branches){
      path('M'+x+' '+y+'L'+X+' '+Y,'#0b1e3080',n*1.4+1);
      if(n<2)for(let i=0;i<9;i++)oval(X+r()*40-20,Y+r()*32-16,4+r()*10,3+r()*5,'#11253930',r()*3)
    }
    g.restore();
    for(const [x,y,X,Y,n] of branches){
      const d='M'+x+' '+y+'L'+X+' '+Y;
      path(d,'#261a1c',n*n*.94+1.7);path(d,'#68402d',n*1.5+.5);
      if(n>1)continue;
      for(let j=0;j<16;j++){
        const t=r()*6.28,m=r()*24,h=Math.sin(t)*m;
        leaf(X+Math.cos(t)*m,Y+h,t+1.57,.48+r()*.68,palette[Math.max(0,Math.min(6,Math.floor(2.5+j/8-h/8+r()-.8)))])
      }
    }
  }
  crown(144,49,-.87,autumn);crown(346,35,-.36,green);crown(571,45,-.82,green);
  g.save();g.translate(600,0);g.scale(-1,1);
  crown(15,44,.7,green);crown(322,38,-1.07,autumn);crown(514,44,.49,autumn);g.restore();
  for(let j=0;j<84;j++){
    const x=j<50?(j%2?600:0)+(j%2?-1:1)*r()*74:r()*600,y=r()*600;
    oval(x+2,y+2,5,2,'#131a2366',.25);
    leaf(x,y,r()*6,.22+r()*.38,autumn[2+Math.floor(r()*5)])
  }

  // 两盏石灯笼
  both(()=>{
    g.save();g.translate(39,672);g.scale(.8,.8);
    oval(12,7,36,12,'#15182780');rect(-18,-13,36,15,'#424638');rect(-15,-16,30,8,'#a2a083');
    rect(-8,-44,16,31,'#50554c');rect(-6,-44,6,29,'#a7a583');rect(-17,-44,34,9,'#888668');
    rect(-14,-68,28,25,'#38342a');rect(-10,-65,20,19,'#ffd777');rect(-1,-65,2,19,'#ac612d');
    path('M-25 -68L-11 -76L0 -87L12 -76L25 -68V-65H-25Z','#484942');
    path('M-26 -69L0 -84L-6 -72L22 -69Z','#a7a991');oval(0,-86,5,6,'#676d5d');
    light(0,-56,42,'#ffae308c');g.restore()
  });
  // 半透明战术网格，保留外围的完整落点。
  for(let j=0;j<=600;j+=100){
    rect(j-1,0,2,600,'#19232988');rect(0,j-1,600,2,'#19232988');
    rect(j,0,1.5,600,'#fff0c69c');rect(0,j,600,1.5,'#fff0c682');
    for(let i=0;i<=600;i+=100){rect(i-5,j-1,10,2,'#fff2c2');rect(i-1,j-5,2,10,'#fff2c2')}
  }
  rect(-margin,610,600+2*margin,200,ramp(0,610,0,710,'#08112200','#0c1019ad'));
  g.restore()
}

// 奈良两章 · 共用六格坐标。按事件切图，通用遭遇不继承上一场的画面。
const naraPlaces={
 n1:['平城京病坊','驱疫　僧人送来的水还在门边，病榻下传来窸窣声。'],
 n2:['佛塔基座','疱疮之灵　棺木落在塔下，石缝间传来数数声。'],
 n3:['长屋王邸','长屋王邸　空宅八年，月下仍有人吟诗。'],
 n5:['平城京东市','卖符　一张符换一斗米。有人顺着咒力找上了门。'],
 southGate:['东大寺南门（752年）','守大佛　想吃香火的东西从四面八方爬向大佛，南门归你守。'],
 n11:['奈良归途','夜路　走了半夜，那盏灯始终在十步之外。'],
 n12:['大佛脚下','偷吃香火　香烟散开，守南门的术师已经看见了你。']
};
function naraPlace(c){
 const st=c?.st,id=st?.ev?.id;
 if(st?.sim)return Object.hasOwn(naraPlaces,c.battleScene)?c.battleScene:'';
 const chapter=st?.path?.[st.i];
 if(chapter==='nara1'&&['n1','n2','n3','n5'].includes(id))return id;
 if(chapter==='nara2')return id==='n8'?'southGate':['n11','n12'].includes(id)?id:'';
 return '';
}
function naraArt(g,w,h,left,top,size,lead,id){
 let seed=parseInt(id.slice(1))*7369;
 const r=()=> (seed=seed*16807%2147483647)/2147483647;
 const pick=a=>a[Math.floor(r()*a.length)];
 const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function P(d,c,n=0){const p=new Path2D(d);if(n){g.lineWidth=n;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function E(x,y,a,b,c,t=0){g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function G(x,y,X,Y,...cols){const q=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));return q}
 const V=(y,a,...cols)=>G(0,y,0,y+a,...cols);
 function glow(x,y,a,c){const q=g.createRadialGradient(x,y,0,x,y,a);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');B(x-a,y-a,a*2,a*2,q)}
 function at(x,y,angle,fn,s=1){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
 function sides(fn){fn();g.save();g.translate(600,0);g.scale(-1,1);fn();g.restore()}
 const k=size/600,m=left/k+5,H=(top-lead-33)/k,W=600+2*m;
 const ward=id==='n1',tower=id==='n2',estate=id==='n3',market=id==='n5',road=id==='n11',altar=id==='n12';
 B(0,0,w,h,'#10151c');g.save();g.translate(left,top);g.scale(k,k);g.lineJoin='round';
 function grain(x,y,a,b,n,cols,len=4){for(let j=0;j<n;j++)E(x+r()*a,y+r()*b,.5+r()*len,.25+r()*1.15,pick(cols),-.25+r()*.5)}
 function boards(x,y,a,b,pal,dy=26){
   B(x,y,a,b,'#1c141a');
   for(let Y=y;Y<y+b;Y+=dy){
    const ht=Math.min(y+b-Y,dy);
    B(x,Y,a,ht-1,V(Y,ht,pick(pal),pal[1],pal[0]));B(x,Y,a,1,'#ffda9361');
    for(let j=0;j<a/9;j++)B(x+r()*(a-55),Y+r()*ht,5+r()*50,.35+r()*.8,j%2?'#160d1840':'#ffe3a81a');
    for(let X=x+40+80*r();X<x+a;X+=150+r()*80){B(X,Y,1,ht,'#170e166e');for(const s of [-4,4])E(X+s,Y+4,1,1,'#170e16a1')}
   }
 }
 function post(x,y,a,b,c='#bc4329'){
   B(x-a/2,y,a,b,G(x-a/2,0,x+a/2,0,'#24151c',c,c,'#40181a','#190f18'));
   B(x-a*.27,y,1.5,b,'#ffd18d73');
   for(const Y of [y+5,y+b-12]){B(x-a*.57,Y,a*1.14,7,'#271922');B(x-a*.57,Y+1,a*1.14,1.6,'#c79553');E(x,Y+4,1.8,1.8,'#dfae59')}
 }
 function roof(x,y,a,dy){
   for(let i=0;i<a;i+=13){
    const Y=y-Math.max(0,Math.abs(i/a-.5)-.31)**2*520;
    B(x+i,Y-dy,14,dy,V(Y-dy,dy,'#111827','#465467','#1d2a35'));
    for(let j=0;j<dy;j+=11)B(x+i,Y-j-3,13,1.4,'#111423');
    B(x+i,Y-dy,5,dy,G(x+i,0,x+i+5,0,'#1c2634','#82919b','#2b394c'));
    E(x+i+2,Y,4.4,4.6,'#121724');E(x+i+2,Y,3,3,'#68717b');E(x+i+2,Y,1.9,2,'#253040')
   }
 }
 function tree(x,y,a,colors){
   at(x,y,0,()=>{
    for(let n=0;n<10;n++){
     let t=r()*6.28,X=Math.cos(t)*a*.68,Y=Math.sin(t)*a*.63;
     P('M0 0Q'+X*.5+' '+Y*.8+' '+X+' '+Y,'#211b22',3+r()*5);
     for(let j=0;j<45;j++){
       const dx=(r()-.5)*a*.72,dy=(r()-.5)*a*.7;
       E(X+dx,Y+dy,a*(.035+r()*.09),a*.034,pick(colors.slice(dy<0?1:0,dy<0?4:3)),r()*3)
     }
    }
   })
 }
 function stone(x,y,a){
   at(x,y,0,()=>{
    E(0,4,32,17,'#07101e66');
    P('M-29 1L-15 -19L4 -23L23 -13L31 3L18 14L-12 15Z','#202936');
    P('M-29 1L-15 -19L4 -23L23 -13L5 -4L-16 8Z','#627377');
    P('M-15 -19L4 -23L23 -13L3 -14L-13 -9Z','#96a59a');
    P('M5 -4L23 -13L31 3L15 11Z','#374651');
    grain(-17,-14,26,9,12,['#34474577','#fff0ba55'],2)
   },a)
 }
 function lamp(x,y,s=1,red=false){
  at(x,y,0,()=>{
   B(-1,-86,2,86,'#1a1318');B(-13,-18,26,38,'#23161c');
   E(0,0,17,22,G(-17,0,17,0,red?'#832022':'#a44b1b',red?'#ff7140':'#ffdb63','#fff7b0',red?'#f44324':'#ffc339','#9e351a'));
   for(let i=-15;i<=15;i+=5)B(-15,i,30,1,'#863219a1');
   for(const j of [-25,20])B(-11,j,22,5,'#312128');
   B(-1,25,2,9,'#d4873f');B(-3,34,6,10,'#b33c21');glow(0,0,66,red?'#ff4a2070':'#ffad2870')
  },s)
 }
 function paper(x,y,t,s=1){
   at(x,y,t,()=>{B(-8,-18,19,42,'#180f1866');B(-10,-20,18,41,'#f0cb76');B(-8,-18,14,1,'#b33826');
   P('M-6 -11H4L-4 -7L3 -3L-6 2M0 -15L0 12L4 8M-6 5L4 3','#82252a',1.6);B(-5,13,8,5,'#b52d24')},s)
 }
 function flame(x,y,s){
  at(x,y,0,()=>{E(0,2,9,3,'#271720');B(-5,-13,10,14,'#d9b076');B(0,-18,1,6,'#332026');P('M0 -14Q-10 -15 2 -32Q1 -26 4 -22Q7 -16 0 -14','#ffb62d');E(0,-19,2,5,'#fffcc5');glow(0,-20,39,'#ffaf298f')},s)
 }
 function steps(y,a,n,warm=false){
  for(let j=0;j<n;j++){
   const w=a+j*11,Y=y+j*13;
   B(300-w/2,Y,w,13,V(Y,13,...(warm?['#ddaa67','#a36d45','#4d2b2a','#1a121d']:['#92a4a8','#5d6e78','#313948','#151926'])));
   B(300-w/2,Y,w,1.5,'#fff1cc81');for(let x=300-w/2+35+17*(j%2);x<300+w/2;x+=90)B(x,Y,1,11,'#16141a75')
  }
 }
 const green=['#0b2726','#214634','#5b742e','#acb240'],blue=['#091525','#112738','#214354','#427278'];
 const wood=['#382025','#824628','#b67139'];
 // 地面材质与庭院的投影
 B(-m,-H,W,H+950,road?'#0c1927':market?'#986338':'#29242b');
 if(ward||altar){
   boards(-m,0,W,850,ward?['#382c28','#776048','#917557']:['#402429','#69352b','#94442c'],ward?30:39);
   if(ward){
    for(const x of [6,303])for(const y of [9,210,411]){
      B(x,y,288,191,'#392e22');B(x+2,y+3,284,184,V(y,186,'#ada06b','#827547','#948456'));
      for(let i=5;i<187;i+=3)B(x+2,y+i,284,.72,'#30251385');
      for(let i=8;i<280;i+=9)B(x+i,y+3,1,184,'#d5b57650');
      for(const z of [x+3,x+278]){B(z,y,8,189,'#344338');for(let j=0;j<186;j+=9)E(z+4,y+j,2,3,'#a8925f')}
    }
    B(-m,0,W,605,G(0,120,540,360,'#19232b99','#24302f51','#25152399'));
    for(let j=0;j<5;j++)P('M'+(150+j*43)+' 0l-132 370h32l132 -370Z','#ffe9ae2c');
   }else{
    B(121,0,358,824,G(121,0,479,0,'#441723','#88242b','#741c2b','#401221'));
    for(const x of [125,465]){
     B(x,0,10,830,'#b57434');B(x+3,0,4,830,'#63232a');
     for(let i=0;i<818;i+=17)E(x+5,i,4,6,'#ffce7577')
    }
    for(let y=50;y<750;y+=100)for(let x=200;x<=400;x+=100)for(let i=0;i<8;i++){
      const t=i*Math.PI/4;E(x+Math.sin(t)*19,y+Math.cos(t)*19,5,13,'#e6a3401f',-t)}
    B(-m,0,W,750,V(0,650,'#f794401f','#180f2755','#030b1bad'));
   }
 }else if(tower){
   for(let y=0;y<780;y+=48)for(let x=-m-111+(y%96?45:0);x<600+m;x+=104){
    const c=pick(['#79848a','#8a8c81','#7a807b','#707d87']);
    B(x,y,102,46,V(y,46,c,'#444b55'));B(x+1,y+1,100,1.5,'#cec4a4');
    grain(x,y,98,43,22,['#ffffff1f','#1b172948'],9)
   }
   for(let j=0;j<16;j++){
     let a=r()*6.28,x=301,y=60,d='M301 60';
     for(let i=0;i<8;i++){x+=Math.cos(a)*35+r()*32-16;y+=Math.sin(a)*35+r()*32-16;d+='L'+x+' '+y}
     P(d,'#232438aa',1+r()*3)
   }
   B(-m,0,W,750,G(0,0,490,600,'#0f142577','#39213b4f','#10172aa1'));
 }else{
   B(-m,0,W,850,market?G(0,0,530,550,'#ab6c3f','#d7ab6a','#9d6942'):estate?V(0,760,'#657787','#41566c','#213043'):V(0,660,'#567383','#344a5e','#162338'));
   grain(-m,0,W,730,3000,['#08192328','#ffffe029'],7);
   if(market){
     for(const a of [167,354])for(let j=0;j<3;j++)P('M'+(a+j*6)+' 0q-60 309 26 719','#71351e36',2+r()*4);
     B(-m,0,W,720,G(0,0,600,0,'#27151eaa','#42301c2a','#34151629','#1611228c'))
   }else if(estate){
     for(let i=0;i<60;i++)P('M0 '+i*11+'q180 -35 340 0t350 -14','#9ad0dc28',2);
     for(let j=0;j<8;j++)at(298+Math.sin(j*1.6)*41,31+j*83,(r()-.5)*.64,()=>{
       let d='';
       for(let i=0;i<10;i++){const t=i*.6283;d+=(i?'L':'M')+(Math.cos(t)*(47+r()*20))+' '+(Math.sin(t)*(26+r()*12))}
       d+='Z';g.translate(0,6);P(d,'#192639a1');g.translate(0,-6);P(d,V(-31,65,'#7994a6b0','#3444599c'));P(d,'#9abbcb69',1.45);
       grain(-36,-18,70,37,30,['#1f354750','#b2ced83d'])
     })
     for(let j=0;j<9;j++){const x=140+j*37;P('M'+x+' 0l-149 500h29l152 -500Z','#a5d7ff19')}
   }else{
     for(let j=0;j<54;j++){
      const y=r()*650;P('M-70 '+y+'L'+(60+r()*490)+' '+(y+50)+'L-40 '+(y+34)+'Z','#0a172933')
     }
     for(let i=0;i<330;i++)E(295+(r()-.5)*160,640*r(),r()*12,1+r()*2,'#ffd48027');
   }
 }
 B(-m,0,W,130,V(0,130,'#0e0c1aab','#10162a00'));
 // 北侧立面按实际留白调整高度。
 g.save();g.scale(1,Math.max(.55,H/180));
 B(-m,-185,W,185,'#191725');
 if(road){
   B(-m,-185,W,185,V(-180,180,'#101730','#39728b','#9ac6b6','#334f56'));
   E(394,-145,21,21,'#fff6d2');glow(394,-145,70,'#d1ffe099');
   for(let j=0;j<3;j++){
     let d='M'+(-m)+' 0';
     for(let x=-m;x<630+m;x+=22)d+='L'+x+' '+(-90+j*24+Math.sin(x/60+j)*18-r()*21);
     P(d+'V0Z',['#37536a','#203b51','#132939'][j])
   }
   P('M110 0L300 -64L320 -64L483 0Z',V(-64,64,'#152e42','#567383'));
   for(let j=0;j<17;j++)E(300,-63+j*4,5+j*5,1,'#e4d1a649');
   sides(()=>{
     for(let j=0;j<21;j++){
      const x=228-j*12+r()*14,y=-51+j*2.7+r()*10,a=1+j*.42;
      B(x-a,y-190,a*2,190,G(x-a,0,x+a,0,'#070e1d','#28414a'));
      P('M'+x+' '+y+'l-13 8h27Z','#111e28');
      for(let i=0;i<5;i++){
        const X=x+45*r()-20,Y=y-55-140*r(),d=12+r()*34;
        P('M'+x+' '+(Y+32)+'L'+X+' '+Y,'#0d1b29',4);
        for(let l=0;l<17;l++)E(X+(r()-.5)*d,Y+(r()-.5)*26,d*r()*.67,2+r()*7,pick(blue.slice(0,3)),-.4+r()*.7)
      }
     }
   });
   for(let j=0;j<6;j++)B(-m,-108+19*j,W,30,V(-108+19*j,30,'#97d5ea00','#539caa30','#6bbecd00'));
   for(let j=0;j<2;j++){
    const x=j?368:237,y=j?-15:-26;
    stone(x,y,.58);B(x-4,y-29,8,26,'#364c54');B(x-9,y-28,18,4,'#132034');
    B(x-7,y-40,14,12,'#213b45');P('M'+(x-12)+' '+(y-40)+'l12 -9 12 9Z','#172231')
   }
   glow(302,-44,85,'#ffb64970');lamp(302,-61,.73,true);
 }else if(market){
   B(-m,-184,W,185,'#46201b');
   for(let x=-m;x<610+m;x+=15){B(x,-182,13,165,G(x,0,x+14,0,'#50241e','#96562a','#723a24'));B(x+2,-170,1,128,'#df98565c')}
   for(let x=0;x<660;x+=120){B(x+8,-123,105,73,'#251722');for(let i=0;i<10;i++)B(x+10+i*10,-119,3,68,'#623324')}
   for(const x of [13,207,393,589])post(x,-170,13,168,'#9c542d');
   boards(-m,-32,W,32,wood,14);
   function shade(x,a,c,d){
     P('M'+x+' -182h'+a+'l12 61h-'+(a+24)+'Z',c);
     for(let i=0;i<6;i++){
       let X=x-12+i*(a+24)/6,b=(a+24)/6;
       P('M'+X+' -132l'+(10-4*i)+' -50h'+(b-4)+'L'+(X+b)+' -132Z',i%2?d:c);
       P('M'+X+' -134h'+b+'v24q-'+b/2+' 12 -'+b+' 0Z',i%2?d:c);
       B(X,-134,b,3,'#ffe0a566');B(X+2,-131,b-4,16,'#25132538')
     }
   }
   shade(-20,210,'#22616c','#356c72');shade(211,178,'#c93f27','#ab2f20');shade(410,210,'#d69335','#f2bd58');
   for(let i=0;i<8;i++)paper(229+i*20,-87,(r()-.5)*.26,.8);
   for(const x of [162,437])lamp(x,-78,.93,true);
   for(let i=0;i<9;i++){const x=[20,60,100,146,194,418,489,533,578][i],y=-41+r()*4;basket(x,y,.93,i%4)}
   boards(225,-50,150,43,wood,19);
   for(let j=0;j<3;j++)paper(249+46*j,-44,-.9,.83);
   for(const x of [37,555])for(let i=0;i<3;i++)E(x+i*11,-80,6,17,i%2?'#c34c26':'#e49a2b',.2);
 }else if(ward||estate){
   for(let x=-m;x<600+m;x+=82){
    B(x,-185,81,169,ward?'#542e23':'#141d32');
    B(x+6,-149,69,103,ward?V(-150,115,'#845038','#f5c675','#cf8655'):V(-150,115,'#1b263f','#638197','#a4ccd1'));
    for(let i=0;i<6;i++)B(x+4+i*14,-150,3,106,'#251b24');
    for(let j=0;j<5;j++)B(x+4,-149+j*22,72,3,'#321e21')
   }
   boards(-m,-42,W,42,ward?wood:['#131b30','#313348','#565060'],14);
   if(ward){
     boards(215,-161,170,156,wood,26);
     for(let j=0;j<2;j++)at(301,-80,j?.43:-.43,()=>{B(-92,-7,184,16,'#2b1619');B(-91,-9,182,13,'#a76c40');B(-91,-8,182,2,'#e2a460');for(let x of [-79,79])E(x,-2,2,2,'#2b1618')});
     paper(300,-83,.09,1.28);
     for(const x of [19,207,394,579])post(x,-189,14,180,'#80422d');
     for(const x of [18,405]){
      B(x,-51,181,46,'#2b1d1b');B(x+2,-62,178,42,'#ceae7d');B(x+5,-60,170,37,'#908063');
      B(x+7,-55,35,27,'#d9c694');
      for(let i=0;i<9;i++){let y=-56+i*4;B(x+49+r()*5,y,112+r()*13,4,i%2?'#635040':'#796852')}
      B(x+49,-57,7,35,'#bbb18c');
      for(let j=0;j<4;j++)E(x+18+j*42,-13,2,2,'#26171d');
      P('M'+(x-1)+' -180h64l-24 91 -16 46 -28 6Z','#fbedd367');
      P('M'+(x+170)+' -180h-54l29 136 30 8Z','#fbedd378')
     }
     lamp(159,-101,.79);flame(374,-10,1.4);
   }else{
     B(219,-175,162,137,V(-180,153,'#080e20','#142032','#2f5061'));
     E(312,-112,37,37,'#d8f5ed');glow(311,-112,87,'#a9f6ff69');
     P('M215 -67L244 -98L271 -83L320 -100L356 -128L394 -80V-30H214Z','#182b3f');
     for(let j=0;j<5;j++)B(228,-58+j*4,141,1,'#75a3ad72');
     for(const x of [23,207,392,578])post(x,-180,17,170,'#514054');
     for(const x of [57,415]){
      for(let j=0;j<25;j++)B(x,-168+j*4,140-j*.78,3,j%3?'#886a439e':'#e5b9698c');
      for(let j=0;j<5;j++)B(x+10+j*24,-161,2,106+r()*31,'#382e32');
      for(let j=0;j<5;j++)at(x+63,-64+j*4,-.25,()=>B(-54,0,104,2,'#916741'))
     }
     steps(-39,172,3);
     roof(-m,-154,W,55);
   }
 }else if(tower){
   B(-m,-185,W,185,V(-180,180,'#181323','#b65534','#413b40'));
   for(let x=0;x<=600;x+=38){
    B(x,-128,34,93,'#6f2825');for(let i=0;i<6;i++)B(x+5*i,-115,3,69,'#351921');
    B(x,-123,33,3,'#d18e51')
   }
   for(let x=0;x<=600;x+=100){post(x,-135,25,102);B(x-26,-43,52,10,'#ada48b');B(x-22,-34,44,13,'#534c49')}
   B(-m,-154,W,31,'#37151c');B(-m,-133,W,6,'#eb8238');
   for(let x=0;x<600;x+=23){B(x,-156,13,17,'#c44e2a');B(x,-141,13,3,'#ffa447')}
   roof(-m,-147,W,60);steps(-36,248,3);
   for(let x of [130,472])lamp(x,-85,.72,true);
   B(237,-172,126,129,'#1b101c');B(246,-170,108,127,V(-165,128,'#100f17','#4c1323','#b03227'));
   for(let i=0;i<15;i++)B(249+i*7,-166,3,123,'#1b101c');
   glow(300,-52,88,'#df262671')
 }else{
   B(-m,-185,W,185,V(-180,180,'#161418','#6b241d','#301621'));
   const gold=V(-180,145,'#704020','#d48d36','#f5c96c','#915029','#50241a');
   for(let x=6;x<600;x+=30){B(x,-162,7,123,'#280f1a');B(x+4,-157,1,121,'#e39242')}
   for(const x of [32,102,498,568])post(x,-190,28,162,'#972615');
   // 只露出盘坐的衣褶与莲座
   E(300,-159,173,56,gold);
   for(let n=0;n<8;n++)P('M145 '+(-182+n*7)+'Q267 '+(-104+n*7)+' 439 '+(-182+n*6),'#6d361c',3.5);
   B(131,-129,338,67,'#6c321c');
   const petal=(x,y,a)=>at(x,y,a,()=>{
     P('M0 0Q-36 -26 0 -56Q36 -26 0 0Z','#57291d');P('M0 -2Q-32 -27 0 -53Q30 -27 0 -2Z',V(-54,52,'#ffe29a','#de9338','#79431d'));
     P('M0 -5L0 -48Q-11 -23 0 -5','#ffe489');P('M4 -8Q20 -32 1 -51','#a2541e',2)
   });
   for(let j=-6;j<=6;j++)petal(300+j*26,-80-Math.abs(j)*2,j*.102);
   for(let j=-5;j<=5;j++)petal(300+j*29,-62-Math.abs(j)*2,j*.1);
   steps(-60,335,5,true);
   for(const x of [68,531]){lamp(x,-108,1.05);for(let i=-2;i<=2;i++)flame(x+i*13,-34,1+r())}
   glow(299,-133,168,'#ffcb472f')
 }
 g.restore();
 function basket(x,y,s,z){
  at(x,y,0,()=>{
   E(1,17,26,11,'#170e1c83');B(-21,0,42,18,G(-21,0,21,0,'#6c331b','#df9648','#68341c'));
   for(let j=0;j<6;j++)B(-21,j*3,42,1,'#603219');
   E(0,0,24,12,'#eeb563');E(0,0,20,10,'#4c251c');
   for(let j=0;j<47;j++){
    const t=r()*6.28,d=Math.sqrt(r());
    E(17*d*Math.cos(t),d*7*Math.sin(t)-3,z?3.6:2,z?3.9:1.1,pick([['#fff9c9','#f8dda4'],['#9eb645','#63752d'],['#ae3525','#eb6033'],['#e7912f','#f7bb3e']][z]),t)
   }
  },s)
 }
 if(tower){
  for(let j=0;j<13;j++){
   let x=40+r()*530,y=50+r()*510;
   E(x,y,8,4,'#1f172669');P('M'+x+' '+y+'l-6 -4 8 -3 5 6Z','#89818797')
  }
  E(300,43,145,46,'#150d23b0');
  at(300,27,-.095,()=>{
   B(-108,-29,216,71,'#1b1019');boards(-105,-27,210,52,['#32171e','#612725','#7b3a2b'],17);
   B(-105,26,210,9,'#47201e');
   for(const x of [-91,78]){B(x,-29,12,69,'#1b161d');B(x+4,-28,2,53,'#a17046');E(x+6,30,3,2,'#cc924b')}
   paper(0,-2,1.57,1.7)
  });
  for(let i=0;i<30;i++){const x=r()*400+100;stone(x,64+r()*32,.07+r()*.3)}
 }else if(altar){
  E(300,48,85,17,'#110e1695');
  for(const x of [263,337])B(x-5,25,10,24,'#a47835');
  E(300,19,62,32,G(237,0,363,0,'#2b2020','#aa763b','#efbe60','#6c5027','#29202a'));
  E(300,1,65,16,'#fac771');E(300,1,58,12,'#322121');
  for(let i=0;i<7;i++){let x=278+i*7;B(x,-32,2,36,'#d33f24');E(x+1,-33,1.8,2,'#fff08a');
   P('M'+x+' -33q-'+(10+r()*32)+' -22 4 -43t'+(r()*45-23)+' -47','#e6f1e855',1+r()*4)}
  for(let i=0;i<100;i++)E(r()*600,r()*320-112,1,1.5,'#ffdc7899')
 }
 sides(()=>{
   if(market){
     for(let i=0;i<3;i++){
      const y=68+i*209;
      at(-4,y,Math.PI/2,()=>{
       boards(-62,-25,139,55,wood,12);
       for(let j=0;j<3;j++)basket(-37+46*j,-7,.77,(i+j)%4);
       B(-67,8,153,48,['#99302b','#173e51','#9c6424'][i]);
       for(let j=0;j<7;j++)B(-67+j*22,8,11,48,'#f5d99d55');
       B(-67,7,153,3,'#f9d387');B(-70,4,6,55,'#58231b');B(80,4,6,55,'#58231b')
      });
      for(let j=0;j<16;j++)E(8+r()*64,y+r()*105,2,1,'#f2ba62',r()*4)
     }
   }else if(ward){
     for(let y=100;y<610;y+=242){
      at(-9,y,0,()=>{B(-23,-66,46,144,'#2a1a1c');B(-20,-65,40,137,'#b7a77d');B(-20,-49,40,112,'#746452');B(-20,-42,40,5,'#918471');
       E(10,91,25,21,'#271f1c');E(10,89,23,18,'#915b36');E(10,88,18,14,'#264256');E(10,83,14,4,'#92a9a767');P('M-8 87q16 -40 36 0','#291b16',3)})
     }
     flame(22,561,1.35);
   }else if(altar){
    boards(-m,0,m+4,720,wood);
    for(let j=0;j<4;j++){let y=96+151*j;E(-6,y,42,18,'#251620');post(-9,y-98,49,99,'#a7371d');flame(29,y+3,1.65)}
   }else{
    for(let j=0;j<210;j++)E(-m*r(),r()*760,8,6,pick(road||estate?blue:green));
    for(let j=0;j<14;j++)stone(-8+r()*26,j*48,.4+r()*.9);
    if(!tower)for(let j=0;j<5;j++){
      const y=90+j*133;
      B(-19,y-153,24,162,G(-19,0,6,0,'#090e19','#37303a','#171624'));
      tree(-2,y-74,47+r()*30,road?blue:pick([blue,['#211d35','#4d3454','#835977','#d49db0']]))
    }
    else for(let y=123;y<610;y+=177)at(5,y,-.18,()=>{
      B(-25,-24,48,71,'#20202c');P('M-21 34V-38L-2 -50L20 -33V34Z','#706875');
      P('M-18 32V-34L-2 -44L13 -30V32Z','#474350');paper(0,-4,.12,.9);
      for(let i=0;i<12;i++)E(r()*44-18,37+r()*13,3,6,pick(['#b51d34','#ff5943']),r()*5)
    })
   }
 });
 if(market){
  sides(()=>{
    for(let i=0;i<3;i++){
     const y=1+i*209;
     P('M17 '+y+'l64 27v136l-65 -24Z','#2d1b2a3a');
     B(18,y+5,3,111,'#eed79b87')
    }
  });
  for(let i=0;i<74;i++){let t=r()*6.28,d=r()*74;E(123+d*Math.cos(t),587+d*Math.sin(t),2.4,1,'#ffdfaa96',t)}
  for(const x of [171,457]){
   B(x-1,605,3,148,'#3d2119');
   for(let i=0;i<7;i++){let a=x-57+i*17;B(a,616,16,79,i%2?'#953823':'#bd5338');B(a,618,2,65,'#f5a956')}
   B(x-58,616,120,3,'#edc07c')
  }
  paper(56,104,.34,.88);paper(479,516,-.78,.74);paper(511,540,-.34,.7);basket(118,619,1.4,0);basket(511,626,1.5,3)}
 if(estate){
  for(let i=0;i<127;i++){let x=r()*600;E(x,r()*615,2+r()*3,1.7,pick(['#f5cfc4cc','#a8627ec2','#ebacba8a']),r()*4)}
  at(120,504,.32,()=>{B(-29,-19,64,42,'#b5b2a0');for(let j=0;j<8;j++)for(let i=0;i<7;i++)B(-20+i*7,-13+j*4,1+r()*3,2,'#313341')});
  glow(295,32,227,'#9eebff45')
 }
 if(road){
   for(let i=0;i<110;i++){
    const x=r()*600,y=r()*640;E(x,y,1.4,1.6,'#ffe47e');glow(x,y,4+r()*9,'#a9f9674a')
   }
   for(let j=0;j<5;j++)B(-m,j*149-26,W,76,V(j*149-26,76,'#a0dada00','#9ccadc2c','#a0dada00'));
   glow(300,0,185,'#ffa73846')
 }
 if(tower||estate||altar)steps(602,366,9,altar);
 if(ward){
  boards(-m,603,W,150,wood);
  for(let i=0;i<17;i++){let t=r()*6.28;E(435+r()*95,586+r()*21,6,2,pick(['#536439','#999249','#776739']),t)}
  for(const x of [29,478])at(x,633,-.07,()=>{
    B(-12,-16,118,42,'#2e1818');B(-12,-19,118,40,'#aa7244');
    for(let n=0;n<3;n++){E(9+34*n,3,15,12,'#3a2726');E(9+34*n,-1,15,12,'#d9cc9b');E(9+34*n,-1,13,10,'#69351d')}
  });
 }
 B(-m,597,W,164,V(597,132,'#0d0f1c00','#0d0f1ccf'));
 for(let j=0;j<=600;j+=100){
  B(j-1,0,2,600,'#11172491');B(0,j-1,600,2,'#11172491');
  B(j,0,1.5,600,'#fff2c894');B(0,j,600,1.5,'#fff2c894');
  for(let i=0;i<=600;i+=100){B(i-5,j-1,10,2,'#fff5cf');B(i-1,j-5,2,10,'#fff5cf')}
 }
 g.restore()
}
function isSouthGate(c){
  const st=c?.st;
  return st?.sim?c.battleScene==='southGate':st?.path?.[st.i]==='nara2'&&st.ev?.id==='n8';
}
function nightStreet(){
  const stage=$('stage');
  let road=$('night-street');
  if(!road){
    const style=document.createElement('style');
    style.textContent=`
      #stage.fight{background:#080e16}
      #stage.fight.south-gate:not(.inside) .board-ink{background:none;box-shadow:none}
      #stage.fight.south-gate:not(.inside) .board-ink .street-grid{display:none}
      #stage.fight.south-gate:not(.inside) .mapline{background:#201b1b;border-color:#96663c;bottom:auto;top:calc(62px - var(--board-top))}
      @media(min-width:920px){#stage.fight.south-gate:not(.inside) .mapline{top:calc(78px - var(--board-top))}}
      @media(max-width:919px){
        #stage.fight.south-gate:not(.bout){height:clamp(436px,min(100vw + 216px,72svh),790px)}
      }
      @media(max-width:919px){
        #stage.fight:not(.bout){height:clamp(398px,min(100vw + 135px,66svh),720px);min-height:398px}
      }
      #stage.fight:not(.bout) .tactics,#stage.fight:not(.bout) #duo{
        inset:var(--board-top) auto auto var(--board-left);
        width:var(--board-size);height:calc(var(--board-size) + 23px);
      }
      #stage.fight:not(.bout) #duo{left:calc(var(--board-left) - 6px);width:calc(var(--board-size) + 12px)}
      #stage.fight .tactics .squares{grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(6,minmax(0,1fr))}
      #stage.fight .tactics .square{box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0}
      #stage.fight :is(#tone,#veil,#town),#night-street{display:none}
      #stage.fight:not(.inside) #night-street{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      #stage.fight.bout #night-street{filter:brightness(.48)}
      #stage.fight #duo .unit{filter:drop-shadow(1px 5px 4px #0009)}
      #stage.fight:not(.bout) #duo .unit.makora{aspect-ratio:1;height:var(--w);overflow:visible}
      #stage.fight:not(.bout) #duo .unit.makora .eye{width:100%;height:100%;margin:0;display:block}
      #stage.fight #duo .fa i{animation:none}
      #stage.fight #duo .fa svg{transition:none;filter:drop-shadow(0 1px 1px #0a0601)}
      #stage.fight #duo .fa.awakened{filter:drop-shadow(0 0 2px #ffd47099)}
      #stage.fight:not(.bout) #duo .unit.makora .fa{left:50%;top:0;width:62%;translate:-50% -25%;z-index:2}
      #pick .adapt-line{display:flex;align-items:center;gap:8px;flex:1 0 100%;min-width:0;max-width:100%;font:600 12px/1.6 system-ui;color:#ffe7af;padding:3px 7px;background:linear-gradient(100deg,#76542344,transparent);border-left:2px solid #e4b964}
      #pick .adapt-line b{white-space:nowrap}
      #pick .adapt-line span{white-space:normal;overflow-wrap:anywhere;color:#f7edd8}
      #stage.fight:not(.bout) #duo .unit.makora .fit{display:none}


    `;
    document.head.append(style);
    road=document.createElement('canvas');road.id='night-street';road.setAttribute('aria-hidden','true');stage.prepend(road);
  }
  const scene=naraPlace(now?.c),gate=!!scene;
  stage.classList.toggle('south-gate',gate);
  const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(2,devicePixelRatio||1);
  const foot=innerWidth>=920?60:46;
  if(!w||h<160||road.dataset.size===[w,h,d,foot,scene].join())return;
  const extra=gate?Math.min(108,Math.max(40,Math.floor((h-330)*.30))):0;
  const {side,left,top:baseTop}=boardRect(w,h-extra,foot),top=baseTop+extra;
  stage.style.setProperty('--board-left',left+'px');
  stage.style.setProperty('--board-top',top+'px');
  stage.style.setProperty('--board-size',side+'px');
  road.dataset.size=[w,h,d,foot,scene].join();road.width=Math.round(w*d);road.height=Math.round(h*d);
  const g=road.getContext('2d'),sx=(side+3)/6,sy=sx;
  g.scale(d,d);
  if(gate){
    const draw=scene==='southGate'?southGate:naraArt;
    draw(g,w,h,left-1.5,top+21.5,side+3,foot===60?78:62,scene);return
  }
  g.fillStyle='#101b25';g.fillRect(0,0,w,h);
  g.save();g.translate(left-1.5,top+21.5);g.scale(sx,sy);
  let seed=371;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function rect(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
  function path(points,color,width){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function light(x,y,a,b,color){
    g.save();g.translate(x,y);g.scale(a,b);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');rect(-1,-1,2,2,grad);g.restore();
  }
  // 磨损的斑马线、路缘砖和导向线。
  rect(.04,-3,.64,12,'#21313c');rect(5.32,-3,.64,12,'#23333d');
  for(const side of [0,1]){
    g.save();if(side){g.translate(6,6);g.rotate(Math.PI)}
    for(let j=-4;j<18;j++){
      rect(0,j*.56,.62,.54,rnd()>.5?'#263540':'#293a45');
      rect(.63,j*.56,.105,.545,'#526069');
      rect(.74,j*.56,.028,.56,'#070c12');
    }
    rect(.85,-3,.034,12,'#b37a36');rect(.93,-3,.014,12,'#977147');
    for(let j=0;j<14;j++)rect(1.12+j*.276,.4,.166,.97,'#82949988');
    rect(1.08,1.56,3.84,.046,'#9ba4a37a');
    for(let j=0;j<3;j++)rect(2.98,1.79+j*.49,.04,.26,'#e1ad51a1');
    for(let j=0;j<2;j++){
      const y=1.72+j*2.52;
      rect(.775,y,.29,.44,'#091118');
      for(let i=0;i<7;i++)rect(.79,y+.03+i*.058,.26,.018,'#425462');
    }
    for(let i=0;i<4;i++)rect(.12,.46+i*.23,.2,.14,'#b59456a1');
    g.restore();
  }
  for(const [x,y] of [[1.47,3.83],[4.66,2.14]]){
    for(let i=0;i<4;i++){
      g.beginPath();g.arc(x,y,.22-i*.047,0,Math.PI*2);
      g.strokeStyle=i?'#43505a':'#040b12';g.lineWidth=i?.012:.04;g.stroke();
    }
  }
  // 破碎路面与碎石。
  function fracture(x,y,a,n){
    const p=[[x,y]];
    for(let i=0;i<n;i++){
      a+=(rnd()-.5)*1.3;const len=.035+.12*rnd();
      x+=Math.cos(a)*len;y+=Math.sin(a)*len;p.push([x,y]);
      if(n>6&&i%4===1)fracture(x,y,a+1.1,4);
    }
    path(p,'#7a8b902e',.028);path(p,'#080f18',.014);
  }
  for(const [x,y] of [[.65,4.72],[4.8,1.34],[2.1,2.8]]){
    for(let i=0;i<7;i++)fracture(x,y,i*.897,5+Math.floor(rnd()*9));
    for(let i=0;i<65;i++){
      const a=rnd()*6.28,r=rnd()**2*.76,l=.01+.082*rnd();
      const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;
      path([[X,Y],[X+l,Y-l*.4]],'#070e16',l*.65);path([[X,Y-l*.3],[X+l,Y-l*.7]],'#71808a93',.009);
    }
  }
  for(let i=0;i<9200;i++)rect(rnd()*6,rnd()*7-.5,.006+rnd()*.035,.004+rnd()*.012,rnd()>.35?'#03091240':'#b4d3d924');
  g.globalCompositeOperation='screen';
  for(const [x,y,tone] of [[.71,1.48,'#24cdf4'],[5.37,4.62,'#ff4942'],[4.85,.14,'#ffa843'],[1.4,5.9,'#6485ff']]){
    light(x,y,2,2.7,tone+'70');light(x,y,.35,1.35,tone+'9c');
    for(let j=0;j<190;j++){
      const dy=(rnd()-.5)*2.9,dx=(rnd()-.5)*(.3+Math.abs(dy)*.67);
      rect(x+dx,y+dy,rnd()*.24,.005+rnd()*.018,tone+(j%4?'26':'50'));
    }
    rect(x-.025,y-.25,.05,.5,'#ffe8c1bb');
  }
  for(let j=0;j<32;j++){
    g.beginPath();g.ellipse(rnd()*6,rnd()*6,.12,.046,0,0,Math.PI*2);g.strokeStyle='#a8d8ec26';g.lineWidth=.008;g.stroke();
  }
  g.restore();
  const shade=g.createLinearGradient(0,0,0,h);
  for(const [at,color] of [[0,'#040710'],[.16,'#07101b99'],[.4,'#060b1122'],[.78,'#080b1422'],[1,'#03050cf5']])shade.addColorStop(at,color);
  rect(0,0,w,h,shade);
}
function scenery() {
  if(arena)nightStreet();
  const st = $('stage'), W = st.clientWidth, H = st.clientHeight; let d = '', y = H * .34, row = 0;
  // 网点越靠近地面越大
  for (; y < H; y += 9, row++) { const r = Math.max(0, (y / H - .32) * 5.2); for (let x = row % 2 * 5.5; x < W + 6; x += 11) d += `M${x - r} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0-${(2 * r).toFixed(2)} 0`; }
  $('tone').setAttribute('viewBox', `0 0 ${W} ${H}`); $('tone').innerHTML = `<path d="${d}" fill-opacity=".55"/>`;
  // 帐的下缘像墨一样往下淌
  const T = Math.round(H * 1.5); let s = 7, x = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let p = `M0 0V${T - 74}`;
  while (x < W) { const w = 15 + rnd() * 20, r = w * .29, l = 8 + rnd() ** 2 * 60 + r * 2, b = T - 74, x1 = x + w / 2 - r, x2 = x + w / 2 + r; p += `Q${x1} ${b} ${x1} ${b + 9}V${b + l - r}A${r} ${r} 0 0 0 ${x2} ${b + l - r}V${b + 9}Q${x2} ${b} ${x + w} ${b}`; x += w; }
  const v = $('veil'), k = Math.min(3, devicePixelRatio || 1), g = v.getContext('2d'); v.width = W * k; v.height = T * k; v.style.height = T + 'px'; g.scale(k, k); g.fill(new Path2D(p + 'V0Z'));
}
[$('lash'), ...document.querySelectorAll('.lash')].forEach(e => e.setAttribute('d', LASH));
{ let d = '', s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 64; i++) { const a = (i + rnd() * .8) / 64 * TAU, w = .012 + rnd() * .03, r = 62 + rnd() * 26; d += `M${Math.cos(a) * r} ${Math.sin(a) * r}L${Math.cos(a - w) * 160} ${Math.sin(a - w) * 160}L${Math.cos(a + w) * 160} ${Math.sin(a + w) * 160}Z`; }
  $('rays').innerHTML = `<path d="${d}"/>`; }

/* ---------- 弹层 ---------- */
const table = list => { const W = sum(list.map(o => o.w)), m = Math.max(...list.map(o => o.w)); return [...list].sort((a, b) => b.w - a.w).map(o => `<div class="odd"><span>${esc(o.n)}</span><u style="--c:${o.t <= 2 ? FILL[4] : FILL[o.t]};width:${(o.w / m * 100).toFixed(1)}%"></u><i>${pct(o.w / W)}</i></div>`).join(''); };
const rateS = p => (p * 100).toFixed(1).replace('.0', '') + '%';
// 战斗的规矩，还有你现在每一招的数值和要花的咒力
function mightTable() {
  const c = now.c; let mine = '';
  const beast = !hasArt(c, 'amber') ? '' : `<h2>幻兽琥珀</h2><p>它是给攻击附魔用的，开它不占出招，每轮能开一次。开了以后，拳脚、术式、黑闪和领域打中都会再劈一道雷，还在对手身上留一层电荷，攒满五层把他电麻，少出一招。落雷和黑闪能把电荷一口气引爆，每一层加两成。${endless(c) ? '你每再开一次就往上叠一重，回8%的血，叠满以后接着开，每次电荷多两层。' : '一辈子只能开一次，一开就是三重，撑到这一战打完。'}术式熔断的时候附魔会先退掉。</p><div><table><tr><th>重数</th><th>附带的雷</th><th>解锁</th></tr><tr><th>一重</th><td>三成</td><td>电磁波、共振、雷速</td></tr><tr><th>二重</th><td>五成，谁碰你谁也被电</td><td>磁暴</td></tr><tr><th>三重</th><td>七成五</td><td>万雷</td></tr></table></div>`;
  if (c.st && !c.st.end && c.st.i >= 0) {
    const st = c.st, keep = [st.fight, st.ev]; st.ev = { kill: 0 }; const f = st.fight = newFight(c, 's1', st.ev), L = menu(c, kit(c), f).filter(o => o.val && o.gi !== 4).sort((a, b) => b.val - a.val); [st.fight, st.ev] = keep;
    const m = L[0].val;
    mine = `<details><summary>你现在每一招的数值和咒力</summary><div><p>你有${f.hpM}血，咒力${f.ceM ? '一共' + f.ceM : '一点都没有'}。</p>${Object.keys(WAYS).map(w => L.filter(o => o.way === w)).filter(l => l.length).map(l => `<h2>${WAYS[l[0].way]}招</h2>` + l.map(o => `<div class="odd two"><span>${esc(o.n)}</span><u style="--c:${FILL[Math.max(4, o.t)]};width:${(o.val / m * 100).toFixed(1)}%"></u><i>${o.val}</i><i>${o.cost ? '咒力' + o.cost : ''}</i></div>`).join('')).join('')}</div></details>`;
  }
  const lv = [['二级', 5.9], ['一级', 7.8], ['标特', 11.4], ['超特', 16], ['超特+1', 18.1], ['超特+4', 21.5]], K = [['虚招', .7], ['常规', 1.05], ['重招', 1.4], ['压箱底', 1.85], ['领域', 1.8]], R = [[4, '准二级'], [6, '准一级'], [7, '一级'], [9, '弱特'], [11, '强特'], [12, '超特'], [13, '超特+1']];
  return beast + `<h2>战斗怎么打</h2><p>战斗里没有转盘，每一招都由你自己挑，按住一张招式牌能看它的说明。招式的数值是多少，对手就掉多少血。上方会预告对手的下一招和走位。移动、召唤和束缚都会影响他选谁、往哪走。对手会找机会补刀，血少时也会考虑治疗。碰运气的只有黑闪、领域对抗、砍在咒灵身上的退魔之剑、咒具会不会破损，还有防御咒具能不能替你躲开。</p><p>对面可能不止一个人，点地图上的敌人切换攻击目标。点「看范围」再点招式，青色格是我方覆盖，红色格是所选敌人的预计攻击。标有「群」的招只打范围内的单位。陨按落地时的位置判定，领域覆盖全场。</p><p>队友会自己出招，式神默认等你指挥。点头像可以切换操控，每人每轮首次移动免费，按体质走1至3格。金色格代表第二次移动，花1行动点，可走剩余步数，至少1格。敌方预计落点标「敌」，近战接近位置标「近」。行动点用完或主动结束后，对手再出手。选了留守的式神不会自己跟进。倒下的队友可以用反转外放拉起来。</p><h2>招式分三类</h2><p>按住一张招式牌，能看到它归在哪一类。咒招靠咒力和术式打出来，体招靠身子骨和手里的兵器打出来，混合招是把咒力或者术式裹在拳脚兵器上，比如黑闪、迳庭拳和领域展延。开了苍·附拳以后，空手的拳脚也算混合招。</p><p>天与咒缚只加重补给的那一头。补咒力的人，咒招重七成五，叫出来的式神也一样，混合招重37.5%。补肉体的人招招都是体招，全都重五成，身上没有咒力，对手察觉不到，所以每一场都先动手，每一轮头一下挨打还轻三成。</p>${hasArt(c, 'shrine') ? '<h2>御厨子</h2><p>开不能凭空放。先用解和捌都砍中同一个人，才算把他调理好了，这时候才能对他咏唱开，用过一次就得重新调理。伏魔御厨子展开以后，领域里的人全都算调理好了，开也能一次烧到所有人。宿傩用开也守这条规矩。</p>' : ''}<h2>新宿的宿傩</h2><p>新宿的宿傩要打两遍。先是借着伏黑惠身体的十影宿傩，打倒以后他换回四条手臂的原身，满血接着打。</p><p>十影宿傩把法阵戴在自己头上，从第二轮起叫出魔虚罗，法阵就换到魔虚罗头上。谁戴着法阵，谁挨过的招再打就没那么疼。魔虚罗活着，原身就还能用十种影法术；魔虚罗一倒，十种影法术也跟着没了。</p><p>原身每一轮多出一招，斩断世界的斩击什么减伤和护具都挡不住。他们三个一下最多掉${Math.round(MAKO.lid * 100)}%的血，神兵解放能打掉${Math.round(MAKO.lid * 200)}%。</p><p>连着用同一招会被看穿，每多用一次少两成。压箱底的招要隔两招才能再放。从第七轮起双方都打红了眼，一轮比一轮重。</p><h2>黑闪</h2><p>拳脚和咒具每打中一下，都有小概率打出黑闪。伤害是平时的${SPARK}倍，咒力回${SPARK_CE * 100}%，血回${SPARK_HP * 100}%，下一招再重三成。${flashRate(c) ? `你现在每一下有${rateS(flashRate(c))}。` : c.heaven?.id === 'zero' ? '你身上没有咒力，打不出来。' : '你现在还打不出来，体术要到准二级，咒强要到三级。'}体术每高一级多0.5%，练成过黑闪再多4%，这一战里打出过一次以后更容易再打出来。</p><p>想稳稳打出来就用黑闪那张牌，练成过的人先打中两下，没练成的先打中四下，拳脚和咒具都算。身上带着咒具的话，咒具那一页也有一张黑闪，用的是你刚用过的那件，它的特性照样生效。原著里打出过黑闪的那几个人，当你的对手和队友时也打得出来。</p><h2>领域对抗</h2><p>两边的领域撞在一起，就停下来转一次盘。胜算看双方的咒强和咒效，两项各占一半，谁高谁的格子大。赢的那一方留下领域，输的那一方术式熔断，平手就两边一起熔断。</p><div><table><tr><th>两项平均</th><th>你赢</th><th>平手</th><th>对方赢</th></tr>${[-3, -1, 0, 1, 3].map(d => { const q = clashOdds(d, 0); return `<tr><th>${d ? `你${d > 0 ? '高' : '低'}${Math.abs(d)}级` : '一样'}</th>${['win', 'tie', 'lose'].map(k => `<td>${Math.round(q[k] * 100)}%</td>`).join('')}</tr>`; }).join('')}</table></div><p>会超级结界术，算你高出两级多。不用结界封闭的开放领域算高出一级多。开领域的时候灌1.5倍咒力也算一级多，灌2倍算两级多。宿傩和羂索这两样都会。</p><h2>咒操</h2><p>咒操管消耗。咒操越高，放同样一招花的咒力越少，撑无下限省得更多。咒操够高还能一心多用，一轮里放过一个术式以后，再放别的术式不占出招，咒力只要六成，标特每轮一次，超特两次，超特+2三次，能这样放的招式牌会亮起来，写着不占招。咒操比对手高的时候，每高一级挨打轻2.5%，最多两成。</p><h2>咒效</h2><p>咒效管伤害。灌进去同样多的咒力，咒效越高打出来越重，花的咒力不会变多。咒效比对手高的时候，每高一级出手再重2.5%，最多两成。</p><h2>无下限</h2><p>不可侵会拦截普通攻击。开启时支付一次咒力，每轮再支付维持费用，咒力不足时解除。术式熔断期间暂停。</p><p>领域必中、展延近战、破术攻击和完成适应后的攻击可以穿透。开领域后的普通攻击依旧会被拦截。</p><p>会无下限的人还能把苍附在拳头上。它不占出招，附一次管到打完，空手的拳脚和黑闪都重五成，打中以后对手被扯得站不稳，下一招轻${Math.round((1 - DRAG) * 100)}%。术式熔断的时候会散掉，恢复以后自己裹回来。</p><p>中了无量空处的人到下一轮结束都动不了，同一场里再中就只定得住当轮。简易领域、落花之情、弥虚葛笼和领域展延都能挡，自己也开领域、对抗赢了也能挡。</p>${hasArt(c, 'shadow') ? `<h2>十种影法术</h2><p>一开始只有玉犬听你的，平时可以选调伏，按顺序一只一只打。打赢了它就归你，还有力气可以接着打下一只，打输了它钻回影子里，下次重新来过。只有魔虚罗输了可能会死。</p><p>已调伏的式神默认待命。点式神可指定招式，或单独开启自动出招。点近战招会自动靠近，第二次走位花1点。贯牛会先找直线起点，冲锋本身不另扣点。叫一只要花一大笔咒力，叫出来以后就不用再花了，所以叫几只、先叫谁要看你剩多少咒力。场上最多站四只，站满了再叫就把血少的那只换下来，换下来的还能再叫，被打散的这一场就叫不出来了。嵌合暗翳庭开着的时候例外，已经在场的、被打散的都能再叫一只，魔虚罗也一样，领域散了以后多出来的那些还留在场上。未调伏的魔虚罗出场先把你拍到场边，可能致命，之后才会攻击对手。满象喷水和不知井底所需的式神被打散或用于嵌合后，相关招式暂时不可用。</p><h2>式神的特性</h2>${SHIKI.map(q => { const ok = tamedOf(c).includes(q.id) || q.fuse?.every(x => tamedOf(c).includes(x)); return `<p${ok ? '' : ' style="opacity:.5"'}><b>${q.n}</b>　${q.tr}${ok ? '' : q.fuse ? '，四种式神到齐才叫得出来' : '，还没调伏'}<br>${q.job}。</p>`; }).join('')}` : ''}<p>数值是招式威力乘上出手的人有多强。拳脚看体质和体术，术式主要看咒强和咒效，咒具只看体质，再乘上它自己藏着的倍数，等级、类型和分量越好，倍数越高。血量看实力和体质。</p><div></div><h2>领域</h2><p>领域开两轮，每轮打完必中一次，开着的时候术式多四分之一。两个领域撞上就转盘分胜负，规矩写在领域对抗那一段。领域自己散掉之后术式也会熔断一轮。身上有两个术式的人，各自的领域都能开，想用哪个就去哪一页找。简易领域、落花之情、弥虚葛笼和领域展延能挡住必中。</p>${mine}<details><summary>同一招在不同对手手里</summary><div><table><tr><th></th>${lv.map(l => `<th>${l[0]}</th>`).join('')}</tr>${K.map(k => `<tr><th>${k[0]}</th>${lv.map(l => `<td>${Math.round(k[1] * worth(l[1]))}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
}
// 六边形点开以后：大图，挑一个人放在一起比，再往下是每一项眼下什么水平、打起来管什么用
let versus = '';
function hexPage(who) {
  const c = now.c, V = c.stats, all = [...HEX, 'gift'].every(k => V[k] !== undefined), f = arena && c.st?.fight, R = [f && ['foe', f.foes[f.at].nm], c.st && c.first && ['first', '刚开局的你'], ['gojo', '五条悟'], ['sukuna', '两面宿傩'], ['yuji86', '虎杖悠仁'], ['dabra', '达布拉']].filter(Boolean);
  versus = who === undefined ? f ? 'foe' : R.some(r => r[0] === versus) && versus !== 'foe' ? versus : '' : versus === who ? '' : who;
  const foe = versus && (versus === 'first' ? { v: HEX.map(k => c.first[k]), c: '#C9D4FF', d: '4 3' } : foeHex(foeOf(c, versus === 'foe' ? f.foes[f.at].id : versus))), nm = R.find(r => r[0] === versus)?.[1];
  // 这一项再高一级，打起来差多少
  const sums = S => { const x = { ...c, stats: S }; x.power = power(x); return { art: worth(level(x, 'm0')), fist: worth(level(x, 'fist')), gear: worth(level(x, 't0')), hp: bulk(x.power, S.body, S.out, S.cap, blendOf(x).mid), ce: tank(S.cap), cost: SWELL(S.out || 1) * thrift(x) }; };
  const A = all && sums(V), gain = k => {
    const v = V[k]; if (!all || k === 'gift' || !v) return ''; if (v >= TIER.length - 1) return '已经到顶了。';
    const B = sums({ ...V, [k]: v + 1 }), p = q => Math.round((B[q] / A[q] - 1) * 100), L = [[c.art && V.out ? 'art' : '', n => `术式重${n}%`], ['fist', n => `拳脚重${n}%`], [c.gear?.some(g => !g.d) || c.skills.some(s => isTool(s.id)) ? 'gear' : '', n => `咒具重${n}%`], ['hp', n => `血多${n}%`], ['ce', n => `咒力多${n}%`]].filter(([q]) => q && p(q) > 0).map(([q, t]) => t(p(q))), d = V.out ? p('cost') : 0;
    if (d) L.push(d > 0 ? `每招多花${d}%咒力` : `每招省${-d}%咒力`); if (k === 'ctl') { if (castsOf(v + 1) > castsOf(v)) L.push('每轮能多放一个术式'); } if ((k === 'out' || k === 'eff') && owns(c, 'domain')) L.push('领域对抗赢面更大'); if (k === 'ctl' || k === 'fight') L.push('更容易多出一招'); return L.length ? `再涨一级，${L.join('，')}。` : '';
  };
  // 咒操眼下已经换来了什么
  const more = c.art && blessed(c, 'multi') ? 1 : 0, has = t => [castsOf(t) + more && `每轮能同时多放${'零一两三四'[castsOf(t) + more]}个术式`, hasArt(c, 'infinity') && t > 9 && `撑无下限省${Math.round((1 - steady(t) ** 2) * 100)}%咒力`].filter(Boolean), own = V.ctl && has(V.ctl).length ? `现在${has(V.ctl).join('，')}。` : '';
  const row = (k, i) => {
    const v = V[k], s = STATS.find(s => s.id === k), was = c.st && c.first?.[k], d = was === undefined || was === false ? 0 : v - was, h = k !== 'gift' && foe ? foe.v[i] : undefined;
    if (v === undefined) return `<li><b>${nameOf(k)}</b><em style="color:var(--dim)">还没抽</em><p>${s.ask}</p></li>`;
    return `<li><b>${nameOf(k)}</b><em style="color:${INK[v]}">${lvn(k, v)}</em>${d ? `<i class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '涨' : '掉'}了${Math.abs(d)}级</i>` : ''}${h !== undefined ? `<u>${esc(nm)}　<span style="color:${INK[h]}">${TIER[h]}</span></u>` : ''}<p>${!v ? '天与咒缚把咒力换走了，这一项永远是零。' : v > 12 && OVER_D[k] ? OVER_D[k] : STAT_D[k][Math.min(12, v) - 1]}</p><small>${k === 'ctl' ? own : k === 'fight' && flashRate(c) ? `现在拳脚和咒具每一下有${rateS(flashRate(c))}打出黑闪。` : ''}${gain(k)}</small></li>`;
  };
  $('hexd-b').innerHTML = `<svg id="hexl" viewBox="-16 0 200 200" role="img" aria-label="六项战斗属性大图"></svg><div class="chips"><span>放在一起比</span>${R.map(([id, n]) => `<button data-who="${id}" aria-pressed="${versus === id}">${esc(n)}</button>`).join('')}</div>`
    + (all ? `<p>实力${TIER[c.grade] || ''}，有${Math.round(A.hp * HP * MINE)}血，咒力${A.ce ? '一共' + A.ce : '一点都没有'}。</p>` : '') + `<ul class="facts">${[...HEX, 'gift'].map(row).join('')}</ul>`;
  hexagon({ stats: V, st: { ups: {} } }, null, null, foe || null, 'hexl');
  if (!$('hexd').open) { $('hexd').showModal(); $('hexd').scrollTop = 0; }
}
$('hexd-b').onclick = e => { const b = e.target.closest('[data-who]'); if (b) hexPage(b.dataset.who); };
function mendPage() {
  const c = now.c, l = rctLv(c), t = rtOf(c), rx = c.rx || 0, nx = SKILLED.find(n => n > rx), pv = SKILLED.filter(n => n <= rx).pop() || 0, curse = c.kind?.id === 'curse';
  $('rct-h').textContent = rctName(c);
  const now1 = l ? `<div class="lvl"><b style="color:${INK[l]}">${TIER[l]}</b><span>一次回${Math.round(playerMend(l) * 100)}%的血</span></div><div class="bar"><i style="width:${nx ? (rx - pv) / (nx - pv) * 100 : 100}%"></i></div><p>${nx ? `熟练度${rx}，攒到${nx}升一级。` : '熟练度已经满了。'}打仗时回血和平时精修都会涨，咒操和咒效涨了也会跟着升。</p><p>${c.rt === 'steady' ? '用过一次要隔一招才能再用。' : '同一场里每多用一次，回的血就少两成半，花的咒力不变，用过一次还要隔一招才能再用。'}</p>` : '<p>你还不会反转术式。抽技巧的时候可能抽到，剧情里钻研新招也可能学会。</p>';
  const spec = '<h2>特性</h2>' + (t && l ? `<div class="spec"><b>${byKind(c, t)}</b><p>${t.d}</p></div>` : `<p>${l ? '还没抽，接着走剧情就会转到。' : '学会以后转一次特性转盘，一个人只有一种。'}</p>`) + `<details><summary>全部特性</summary><div>${RT.map(o => `<p><b>${byKind(c, o)}</b>　${o.d}</p>`).join('')}</div></details>`;
  const rows = Array.from({ length: Math.max(14, l) - 1 }, (_, i) => i + 2).filter(i => i <= 14 || i === l).map(i => { const st = RCT_STEP.filter(x => x.l === i && (!curse || x.k)); return `<li class="${i === l ? 'now' : i < l ? 'got' : ''}"><b style="color:${INK[i]}">${TIER[i]}</b><span>回${Math.round(playerMend(i) * 100)}%</span>${st.map(x => `<em>${curse && x.k || x.n}</em><small>${x.d}</small>`).join('') || (i > 14 ? '<small>咒力越来越省</small>' : '')}</li>`; }).join('');
  $('rct-b').innerHTML = now1 + spec + `<h2>每一级的本事</h2><ul class="steps">${rows}</ul>`; $('rct').showModal(); $('rct').scrollTop = 0;
}
function odds() {
  const cl = k => CLANS.map(o => ({ ...o, w: CLAN_W[k][o.id] })), at = k => Object.keys(ART_W[k]).map(id => ({ ...ART_TIERS[id], w: ART_W[k][id] }));
  const e = { era: now.c.era || ERAS.find(e => e.id === 'finger') }, B = id => branchList({ ...e, kind: { id } });
  const G = [['时代', ERAS], ['身份', kindList(e)], ['咒术师的立场', B('sorcerer')], ['咒灵的诞生根源', B('curse')], ['普通人的处境', B('human')], ['咒骸的构造', B('corpse')], ['性别，人', SEX.person], ['性别，咒灵', SEX.curse], ['年龄，高专教师', ageList({ ...e, kind: { id: 'sorcerer' }, branch: { id: 'teacher' }, log: [], sex: 'm' })], ['诞生了多久，咒灵', ageList({ ...e, kind: { id: 'curse' }, branch: { id: 'school' } })],
    ['家族，咒术高层', cl('elder')], ['家族，其他咒术师', cl('other')], ['术式档次，普通家庭', at('base')], ['术式档次，五条家', at('gojo')], ['术式档次，禅院家', at('zenin')], ['术式档次，加茂家', at('kamo')], ['术式档次，大海森林大地的咒灵', at('bigcurse')],
    ['寻常术式', ARTS.common], ['强力术式', ARTS.strong], ['相传术式，没有对应家族时', ARTS.clan], ['特级术式', ARTS.special], ['身上有几道刻印', SEALS],
    ['有没有特殊体质', [{ n: '有', w: TRAIT_RATE.base, t: 9 }, { n: '没有', w: 100 - TRAIT_RATE.base, t: 3 }]], ['特殊体质，人类', TRAITS.person.filter(t => t.w)], ['特殊体质，咒灵', TRAITS.curse.filter(t => t.w)], ['特殊体质，咒骸', TRAITS.corpse], ['天与咒缚', HEAVEN],
    ['属性等级', [...STAT_W.map((w, i) => ({ n: TIER[i + 1], w, t: i + 1 })), { n: '超特之上', w: OVER_W, t: 13 }]], ['超特之上加几', OVER.map((w, i) => ({ n: TIER[13 + i], w, t: 13 + i }))], ['天赋', STAT_W.map((w, i) => ({ n: GIFT[i + 1], w, t: i + 1 }))], ['技巧数量，咒术师', SKILL_N.map((o, i) => ({ ...o, w: SKILL_N_W.sorcerer[i] }))], ['技巧', SKILLS],
    ['制作咒骸，做成什么样子', SHAPES], ['制作咒骸，特性', TRICK], ['剧情，新认识的人', Object.values(BOND).filter(b => b.w)], ['剧情，立场对立的人', Object.values(BOND).filter(b => b.x).map(b => ({ ...b, w: b.x }))],
    ['平时，练一次有没有用，天赋尚可的人练二级的属性', [{ n: '没有长进', w: 26, t: 2 }, { n: '涨一级', w: 62, t: 7 }, { n: '连涨两级', w: 9, t: 10 }]], ['剧情，打赢之后', GROW.map(o => ({ ...o, w: o.w[0] }))], ['剧情，打输之后', GROW.map(o => ({ ...o, w: o.w[1] }))], ['剧情，高级技巧', SKILLS.filter(k => HIGH[k.id]).map(k => ({ ...k, w: HIGH[k.id] }))], ['剧情，对手要你的命时落败', FATE.map(o => ({ ...o, w: o.w[2] }))]];
  $('odds-b').innerHTML = '<p>格子有多大，概率就有多大，指针停在哪一格就是哪个结果。</p>' + mightTable() + (now.step && !now.step.card && now.step.key !== 'act' ? `<h2>${esc(phase === 'done' || phase === 'card' ? '下一抽，' + now.step.title : now.step.title)}</h2>${table(now.step.list)}` : '') +
    `<h2>基础概率</h2><p>实际转盘会按时代、身份、年纪、家族、特殊体质和前面抽到的属性再调整，下面列的身份是${e.era.n}的。天赋越高，平时和战后越容易涨，每一项都能一路涨到超特，再往上还有超特+1、超特+2，越往上越难涨。五条悟、宿傩、八十年后的虎杖悠仁和达布拉也只到超特+1，再往上是你一个人的。天赋到妖孽就是顶。</p>` + G.map(([n, l]) => `<details><summary>${n}</summary><div>${table(l)}</div></details>`).join('');
  $('odds').showModal();
}
// 从开局到现在涨了哪些、学会了什么
function grown(c, h) {
  const up = STATS.filter(s => c.first && c.stats[s.id] !== c.first[s.id]).map(s => `${s.n}${lvn(s.id, c.first[s.id])}→${lvn(s.id, c.stats[s.id])}`), got = c.skills.filter(s => !h?.skills?.some(x => x.id === s.id)).map(s => skillName(c, s));
  return [c.firstGrade !== c.grade ? `从${TIER[c.firstGrade]}长到${TIER[c.grade]}` : '', up.join('，'), got.length ? '学会了' + got.join('、') : ''].filter(Boolean).join('。');
}
function past() {
  park();
  const row = r => {
    let c; try { c = revive(r.p || r.b || r.h); } catch { return ''; }
    const st = c.st, me = r.id === S.id && S.on && !now.c.st?.end, n = st && (here(c)?.n || '剧情开头');
    const state = !st ? '还没开始剧情' : st.end ? `结局是${st.end.n}，${st.wins}胜${st.loss}负` : `${me ? '正在打的这一局' : '还没打完'}，走到${n}，${st.wins}胜${st.loss}负`, g = st ? grown(c, r.h) : '';
    return `<button class="run" data-id="${r.id}"><b style="color:${INK[c.grade]}">${TIER[c.grade]}</b><span>${esc([who(c), c.sex && c.sex !== 'o' ? sexText(c) : '', ageText(c), c.clan && c.clan.id !== 'none' ? c.clan.n : '', c.era.n].filter(Boolean).join('，'))}</span><small>${esc([artOf(c), c.trait ? traitOf(c) : ''].filter(Boolean).join('，'))}</small><small>${esc(state)}</small>${g ? `<small class="grew">${esc(g)}。</small>` : ''}</button>`;
  };
  $('past-b').innerHTML = PAST.length ? '<p>没打完的点开会从停下的地方接着走，打完的点开看结局。</p>' + [...PAST].sort((a, b) => (b.id === S.id) - (a.id === S.id)).map(row).join('') : '<p>抽完一个完整的角色之后会记在这里。</p>';
  $('past').showModal();
}
function sheet(c) {
  const t = id => lvn(id, c.stats[id]);
  return ['【咒术回战转盘】', `时代：${c.era.date}，${c.era.n}`, `身份：${c.kind.n}，${c.branch.n}`, c.sex && `性别：${sexText(c)}`, c.age !== undefined && `年龄：${ageText(c)}`, c.clan && `家族：${c.clan.n}`, `生得术式：${artOf(c)}${c.lost ? `（原本是${c.lost.n}，被天与咒缚夺走）` : ''}`, `特殊体质：${traitOf(c)}`,
    `体质 ${t('body')}，体术 ${t('fight')}`, `咒强 ${t('out')}，咒操 ${t('ctl')}，咒总量 ${t('cap')}，咒效 ${t('eff')}`, `天赋：${t('gift')}`, `技巧：${c.skills.filter(s => !isTool(s.id)).map(s => skillName(c, s)).join('、') || '无'}`, (c.gear?.length || c.skills.some(s => isTool(s.id))) && `咒具：${[...c.skills.filter(s => isTool(s.id)).map(s => s.n), ...(c.gear || []).map(g => `${g.n}（${GRADE[g.g]}${g.q.length ? '，' + g.q.map(q => QK[q].n).join('、') : ''}）`)].join('、')}`,
    c.dolls?.length && `咒骸：${c.dolls.map(d => `${d.n}（${SHAPE[d.shape].n}，${TIER[d.grade]}）`).join('、')}`, `综合评定：${TIER[c.grade]}`, c.combos.length && `联动：${c.combos.map(x => x.n).join('、')}`].filter(Boolean).join('\n');
}

function tale(c) {
  const st = c.st;
  return [`【${who(c)}的剧情】`, ...st.ch.map(h => `\n${h.date} ${h.n}\n` + h.p.map(p => p.t).join('\n')), `\n结局：${st.end.n}`, `评级：${TIER[c.firstGrade]}到${TIER[c.grade]}，${st.wins}胜${st.loss}负`,
    Object.keys(st.rel).length && '人物关系：' + Object.keys(st.rel).map(id => `${WHO[id].n}（${BOND[st.rel[id].k].n}）`).join('、'), ...lastOf(c).filter(o => o.ok).map((o, i) => (i ? '' : '\n他们后来\n') + (o.F.later || o.F.n + o.F.now + '。'))].filter(Boolean).join('\n');
}

/* ---------- 操作 ---------- */
addEventListener('keydown', () => document.documentElement.classList.add('keys'), true); addEventListener('pointerdown', () => document.documentElement.classList.remove('keys'), true);
const busy = () => { clearTimeout(timer); halt(); };
$('go').onclick = tap; $('hub').onclick = $('disc').onclick = () => naming || tap();
$('b-auto').onclick = () => { if (naming) letgo(); S.auto = !S.auto; if (S.auto) shut(); keep(); label(); if (S.auto && ['ready', 'done', 'card', 'pick'].includes(phase)) press(); if (!S.auto && phase === 'pick') clearTimeout(timer); if (!S.auto && (phase === 'card' || phase === 'done' && !chained)) clearTimeout(timer); };
$('b-spd').onclick = () => { S.spd = (S.spd + 1) % 3; keep(); label(); };
let sure = 0;
$('b-reset').onclick = () => {
  if ((S.picks.length || S.base) && phase !== 'end' && Date.now() - sure > 2500) { sure = Date.now(); $('b-reset').textContent = '确定？'; setTimeout(() => $('b-reset').textContent = '重来', 2500); return; }
  sure = 0; anew();
};
function anew() {
  shut(); park(); busy(); S.wish = nextWish.take(); $('b-reset').textContent = '重来'; $('wheel').classList.remove('swap'); S.auto = false; label(); S.base = S.hero = null; S.picks = []; S.on = false; S.boon = S.luck = undefined; redo(); keep(); show();
}
const shut = () => { $('menu').hidden = true; $('b-menu').setAttribute('aria-expanded', false); };
$('b-odds').onclick = () => { shut(); odds(); }; $('b-past').onclick = () => { shut(); past(); }; $('b-rct').onclick = () => { shut(); mendPage(); }; $('b-net').onclick = () => { shut(); netPage(); }; $('b-webs').onclick = netPage; $('b-face').onclick = () => { shut(); facesOpen(); };
$('b-mode').onclick = () => { S.net = S.net === 0 ? 1 : 0; keep(); label(); if (S.on) { $('b-mode').textContent = '下一局生效'; setTimeout(label, 1400); } };
$('toys').onclick = dollPage; $('toys').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dollPage(); } }; $('b-folk').onclick = folkPage; $('kit').onclick = gearPage; $('kit').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gearPage(); } };
for (const id of ['r-rct', 'd-rct']) { $(id).onclick = mendPage; $(id).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mendPage(); } }; }
$('b-menu').onclick = () => { if (S.auto) return $('b-auto').onclick(); $('menu').hidden = false; $('b-menu').setAttribute('aria-expanded', true); };
document.addEventListener('pointerdown', e => { if (!$('menu').hidden && !e.target.closest('#menu,#b-menu')) shut(); });
document.querySelectorAll('dialog:not(#start)').forEach(d => d.onclick = e => { const b = d.getBoundingClientRect(); if (e.target.closest('[data-close]') || e.target === d && (e.clientX < b.left || e.clientX > b.right)) d.close(); });
$('past-b').onclick = e => { const b = e.target.closest('[data-id]'), o = b && PAST.find(r => String(r.id) === b.dataset.id); if (!o) return; if (o.id === S.id && S.on && !now.c.st?.end) return $('past').close(); busy(); S.auto = false; label(); $('wheel').classList.remove('swap'); S.id = o.id; S.luck = o.luck; S.boon = o.boon || []; S.wish = undefined; S.hero = o.h; S.base = o.p || o.b || o.h; S.on = !!(o.p || o.b); S.picks = []; if (o.p && ![59,60,61,RULE].includes(o.rule)) S.base = renew(JSON.parse(JSON.stringify(o.p)), 0); redo(); keep(); $('past').close(); show(); scrollTo(0, 0); };
async function copy(b, t) {
  try { await navigator.clipboard.writeText(t); b.textContent = '已复制'; }
  catch { const p = $('paper'); p.hidden = false; p.value = t; p.focus(); p.select(); b.textContent = '请手动复制'; }
}
$('b-copy').onclick = e => copy(e.target, sheet(now.c));
$('b-tale').onclick = e => copy(e.target, tale(now.c));
$('b-again').onclick = () => { if (phase !== 'end') return; busy(); scrollTo({ top: 0 }); if (S.on) begin(); else fresh(); };
let held = 0, hold = 0;
$('pick').onclick = e => {
  if (held) return held = 0; if (phase !== 'pick') return;
    if (now.step?.key === 'act' && e.target.closest('[data-endturn]')) return choose('apEnd');
  const bn = e.target.closest('[data-boon]'), nm = e.target.closest('[data-name]');
  if (bn) { const id = bn.dataset.boon; if (chosen.includes(id)) chosen = chosen.filter(x => x !== id); else if (chosen.length < 3) chosen.push(id); return boons(); }
  if (nm) { if (naming) point(segs[+nm.dataset.name]); const y = $('say').getBoundingClientRect().top; if (y < 0) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; } const tab = e.target.closest('[data-tab]'); if (e.target.closest('[data-all]')) return finishFight();
  if (tab) return toTab(+tab.dataset.tab);
  const to = e.target.closest('[data-to]'); if (to) return to.disabled ? 0 : queue(+to.dataset.to);
  const b = e.target.closest('[data-i]'); if (!b) return; clearTimeout(timer); const st = now.step, o = st.pick[b.dataset.i];
  if (st.key === 'act') { if (o.off) return; if(deck.inspect)return showCastZone(o); if (o.risk && deck.sure !== o.id) { deck.sure = o.id; b.classList.add('sure'); b.querySelector('small').textContent = '再点一次'; return say([{ t: o.tip + '。真要叫它就再点一次。', k: 'foe' }]); } if (o.fuseAsk) return fuseOpen();
    const extra = o.ap.boost ? deck.ritual || 0 : 0, f = now.c.st.fight;
    if (extra && o.ap.cost + extra > apLeft(f)) return;
    if(o.summon && !o.ap.charge)return chooseSpawn(o.id,o.n,o.summon);
    return choose(o.id + (extra ? '@' + f.at + '@' + extra : '')); } const s = !o.via && segs.find(s => s.o.id === o.id); if (s) spin(s, o); else land(st, null, o, true);
};
$('pick').onpointerdown = e => {
  held = 0; clearTimeout(hold); const b = e.target.closest('.deck [data-i]'); if (!b || phase !== 'pick') return;
  hold = setTimeout(() => { const raw = now.step.pick[b.dataset.i], extra = raw.ap?.boost ? deck.ritual||0 : 0;
    const o = extra ? {...raw,n:raw.chantBlue&&extra>=2?'苍·最大输出':raw.n,val:raw.ap.values[extra],tip:raw.tip.replace(/^行动点 \d+/, '行动点 '+(raw.ap.cost+extra)+' · '+AP_RITUAL[extra])} : raw; held = 1; b.classList.add('peek'); say([{ t: [o.n + (o.val ? `，数值${o.val}` : '') + (o.cost ? `，要${o.cost}咒力` : ''), o.volt, o.tip, o.off && `现在${o.off}`].filter(Boolean).join('。') + '。' }]); }, 320);
};
$('pick').onpointerup = $('pick').onpointercancel = $('pick').onpointerleave = () => { clearTimeout(hold); $('pick').querySelector('.peek')?.classList.remove('peek'); };
$('pick').oncontextmenu = e => { if (e.target.closest('.deck')) e.preventDefault(); };
function label() { $('b-mode').textContent = S.net === 0 ? '剧情 原来' : '剧情 演算'; $('b-menu').textContent = S.auto ? '停下' : '菜单'; $('b-menu').classList.toggle('run', S.auto); $('b-auto').textContent = S.auto ? '自动 开' : '自动 关'; $('b-auto').setAttribute('aria-pressed', S.auto); $('b-spd').textContent = '速度 ' + SPEED[S.spd].n; }

let wide = 0;
const ro = new ResizeObserver(() => { const w = $('stage').clientWidth * 1e4 + $('stage').clientHeight; if (w === wide || !now) return; wide = w; scenery(); if(arena)form(); Realm.size(); Fx.size(); fall(); spare = null; draw(); });

function open(s) {
  if (s) { const { at, rule, ...x } = s; S = { ...S, ...x, auto: false }; const j = at ? at.log?.length && at : S.on ? S.base : null; if (j && ![59,60,61,62,63,RULE].includes(rule)) { S.base = renew(j, 0); S.picks = []; } }
  redo(); S.picks = S.picks.slice(0, now.used);
  scenery(); label(); show(); ro.observe($('stage'));
  document.fonts?.load('20px Zhouci', '布').catch(() => {});
  document.fonts?.load('900 20px Stamp', '咒').then(() => { spare = null; draw(); }, () => {});
}
// 旧存档：先用当时那一版的规则原样重放，再换算成现在的档位
function lift(src, make) {
  const j = document.createElement('script'); j.src = src;
  j.onload = () => { let m = null; try { m = make(); PAST = m.past; keepPast(); put(KEY, m.S); } catch (e) { console.warn(e); } open(m?.S); };
  j.onerror = () => open(null); document.head.append(j);
}
function start(d) {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  PAST = read(KEY + '-past') || [];
  const mine = d?.v === 5 ? d : d?.picks ? null : unshelve(read(KEY)); if (mine) return open(mine);
  const v4 = d?.v === 4 ? d : d?.picks ? null : read(KEY4), past4 = read(KEY4 + '-past') || [];
  if (v4 && (v4.base || v4.picks?.length || past4.length)) return lift('old4.js', () => moveV4(v4, past4));
  const v3 = d?.v === 3 ? d : d?.picks ? null : read(KEY3), past3 = read(KEY3 + '-past') || [];
  if (v3 && (v3.base || v3.picks?.length || past3.length)) return lift('old3.js', () => moveV3(v3, past3));
  const v1 = d?.picks && !d.v ? d : read(KEY1);
  if (v1 && (v1.picks?.length || v1.past?.length)) return lift('old.js', () => moveOld(v1));
  open(null);
}
// 演到一半出了错不停在那里。每一步的结果都已经存好，从眼下这一步接着走；同一步错两回就不再试
const HOME = (document.currentScript?.src || '').replace(/[^/]*$/, ''); let fell = '';
addEventListener('error', e => {
  if (!e.error || !now || HOME && !(e.filename || '').startsWith(HOME)) return; const at = [S.id, S.on, S.picks.length, now.c?.st?.i].join(); if (at === fell) return;
  fell = at; $('chant').hidden = true; $('chant').innerHTML = ''; Fx.stop(); $('blow').className = $('cast').className = ''; jump = false; show(); if (S.auto) timer = setTimeout(press, 600);
});
// 先显示标题页，避免存档初始化时露出天赋选择页。
const titleScreen = $('start');
titleScreen.addEventListener('cancel', e => e.preventDefault());
titleScreen.addEventListener('keydown', e => { if (e.key === 'Escape') e.preventDefault(); });
function showTitleScreen() {
  if (!titleScreen.open) titleScreen.showModal();
}
showTitleScreen();
addEventListener('pageshow', e => { if (e.persisted) showTitleScreen(); });
const hot = window.claude?.hot;
hot?.snapshot?.(pack);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

/* ---------- 开始界面和公告 ---------- */
const PATCH_NOTES = [{ v: '1.1', d: '2026.12.27', l: ['优化网状叙事🧐'] }], VER = PATCH_NOTES[0].v;
{
  const seen = () => { try { return localStorage.getItem('jujutsu-news'); } catch { return null; } };
  $('ver').textContent = `版本 ${VER} · ${PATCH_NOTES[0].d}`; $('start-ver').textContent = 'v' + VER;
  $('news-b').innerHTML = PATCH_NOTES.map(n => `<h3>v${n.v}</h3><ul>${n.l.map(t => `<li>${t}</li>`).join('')}</ul>`).join('');
  $('start-news').querySelector('i').hidden = seen() === VER;
  if (now?.c?.log?.length) $('start-go').textContent = '继续游戏';
  $('start-news').onclick = () => { $('news').showModal(); $('start-news').querySelector('i').hidden = true; try { localStorage.setItem('jujutsu-news', VER); } catch {} };
  $('start-go').onclick = () => $('start').close();

}
/* ---------- 点三下大眼睛：眼睛醒过来，挑一局的生得术式 ---------- */
{
  const box = $('start'), hit = $('start-eye'), cv = $('start-fx'), still = matchMedia('(prefers-reduced-motion:reduce)'), GROUPS = ['clan', 'special', 'origin', 'strong', 'common'], shade = id => TINT[id] || '#A9BBFF';
  const lid = id => `<svg viewBox="-38 -20 76 42" aria-hidden="true"><path class="sh" d="M-34 0C-20 13 20 13 34 0M-20 9-24 16M0 11V19M20 9 24 16"/><g class="op"><path d="M-34 0C-20-19 20-19 34 0C20 19-20 19-34 0Z" fill="#F6F2E6"/><circle r="13" fill="${shade(id)}" stroke="#000" stroke-width="2.5"/><path d="M0-10 3 0 0 10-3 0Z"/></g></svg>`;
  let taps = 0, tm = 0, busyEye = false, want = '';
  const mine = () => (now?.c?.tier === undefined && !S.on ? S.wish : '') || nextWish.get();
  const badge = () => { const a = artById(mine()); $('start-wish').textContent = a ? a.n : ''; box.style.setProperty('--iris', a ? shade(a.id) : '#5CEBFF'); };
  const early = () => !S.on && now?.c?.tier === undefined;
  const untouched = () => !S.on && !S.base && !S.picks.length && !S.boon;
  function list() {
    $('wish-b').innerHTML = GROUPS.map(t => `<h3>${ART_TIERS[t].n}</h3><div class="arts">${artsIn(t).map(a => `<button data-art="${a.id}" style="--c:${shade(a.id)}" aria-pressed="${a.id === want}">${lid(a.id)}<b>${a.n}</b></button>`).join('')}</div>`).join(''); foot();
  }
  function foot() {
    const a = artById(want), f = $('wish-f'); f.hidden = !a; if (!a) return; f.style.setProperty('--c', shade(a.id));
    f.innerHTML = `<b>${a.n}</b><small>${a.by || ''}</small><p>${a.d}</p><div>${early() ? (untouched() ? '<button data-do="now">就要它，选天赋</button>' : '<button data-do="now">沿用本局</button><button data-do="new">新局选天赋</button>') : `<button data-do="new">新局选天赋</button><button data-do="keep">留到下一局</button>`}${mine() === a.id ? '<button data-do="off">不要了</button>' : ''}</div>`;
  }
  $('wish-b').onclick = e => { const b = e.target.closest('[data-art]'); if (!b) return; want = b.dataset.art; $('wish-b').querySelectorAll('[data-art]').forEach(x => x.setAttribute('aria-pressed', x === b)); foot(); };
  $('wish-f').onclick = e => {
    const d = e.target.closest('[data-do]')?.dataset.do; if (!d) return;
    if (d === 'off') { nextWish.set(''); if (early()) { S.wish = undefined; redo(); keep(); show(); } want = ''; }
    else if (d === 'now') { nextWish.set(''); S.wish = want; redo(); keep(); show(); }
    else { nextWish.set(want); if (d === 'new') { anew(); $('start-go').textContent = '开始游戏'; } }
    badge(); $('wish').close();
    if (d === 'new' || (d === 'now' && untouched())) $('start').close();
  };
  const openWish = () => { want = mine(); list(); const w = $('wish'); w.showModal(); w.scrollTop = 0; if (!still.matches) { const r = hit.getBoundingClientRect(), x = r.left + r.width / 2 - w.getBoundingClientRect().left, y = r.top + r.height / 2; w.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)` }], { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)' }); } };
  // 闭眼，表盘倒着转起来，四周的光全被吸进去，猛地睁开，最后钻进瞳孔里
  function wake() {
    busyEye = true; box.dataset.tap = ''; if (still.matches) { box.classList.add('awake'); busyEye = false; return openWish(); }
    const T = 2900, g = cv.getContext('2d'), k = Math.min(1.5, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight, o = box.getBoundingClientRect(), r = hit.getBoundingClientRect(), X = r.left - o.left + r.width / 2, Y = r.top - o.top + r.height / 2, R = r.width / 2, M = Math.hypot(W, H), TAU = Math.PI * 2;
    cv.width = W * k; cv.height = H * k; cv.hidden = false;
    let s0 = 77; const rnd = () => (s0 = s0 * 16807 % 2147483647) / 2147483647, sg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))), out = q => 1 - (1 - q) ** 3, at = (l, a) => [X + Math.cos(a) * l, Y + Math.sin(a) * l];
    const LINES = Array.from({ length: 70 }, () => [rnd() * TAU, rnd(), .5 + rnd(), rnd()]), CR = Array.from({ length: 11 }, (_, i) => { let a = i / 11 * TAU + rnd() * .4; return Array.from({ length: 8 }, (_, j) => at(R * (1.02 + j * .36), a += (rnd() - .5) * .16 * (j > 0))); }), SH = Array.from({ length: 34 }, () => [rnd() * TAU, .5 + rnd(), 8 + rnd() * 24, rnd() * 6, Math.floor(rnd() * 4)]), COL = ['#F6F2E6', '#5CEBFF', '#8F3DFF', '#FF3B30'];
    const poly = (P, f, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (w) { g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = w; g.stroke(); } g.fillStyle = f; g.fill(); }, OPEN = .5;
    const lidA = box.querySelector('.lid').animate([{ transform: 'none', offset: 0 }, { transform: 'scaleY(.04)', offset: .06 }, { transform: 'scaleY(.04)', offset: OPEN - .012, easing: 'cubic-bezier(.1,1.5,.4,1)' }, { transform: 'scale(1.42)', offset: OPEN + .05 }, { transform: 'scale(1.22)', offset: OPEN + .14 }, { transform: 'scale(1.22)', offset: 1 }], { duration: T });
    const spinA = box.querySelector('.turn').animate([{ transform: 'none', offset: 0 }, { transform: 'none', offset: .12, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: 'rotate(-1080deg)', offset: OPEN, easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: 'rotate(-1440deg)', offset: 1 }], { duration: T });
    const camA = box.querySelector('.dial').animate([0, .1, .2, .3, .4, .46, OPEN].map((t, i) => ({ transform: `translate(${i % 2 ? i * 1.3 : -i * 1.3}px,${i % 3 ? -i : i}px) scale(${1 - .02 * i})`, offset: t })).concat([{ transform: 'scale(1.14)', offset: OPEN + .03 }, { transform: 'none', offset: OPEN + .14 }, { transform: 'none', offset: .8, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'scale(2.6)', offset: 1 }]), { duration: T });
    const t0 = performance.now(); let opened = false;
    const tick = t => {
      const p = Math.min(1, (t - t0) / T); if (!box.open) { [lidA, spinA, camA].forEach(a => a.cancel()); cv.hidden = true; busyEye = false; return; }
      if (p >= OPEN && !opened) { opened = true; box.classList.add('awake'); }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      const dark = p < OPEN ? .82 * sg(p, .02, .2) : 0; if (dark) { g.globalAlpha = dark; g.fillStyle = '#04040C'; g.beginPath(); g.rect(0, 0, W, H); g.arc(X, Y, R * 1.9, 0, TAU, true); g.fill(); g.globalAlpha = 1; }
      if (p > .12 && p < OPEN) { const q = sg(p, .12, OPEN); for (const [a, d, v, c] of LINES) { const u = (q * q * 5 * v + d) % 1, l = R * 1.1 + (M * .72) * (1 - u) ** 1.5, len = (18 + 120 * q) * (.4 + u), a1 = a + u * .7, w = (1 + 4.5 * u) * (.4 + q); g.globalAlpha = Math.min(1, u * 5) * q ** .5; poly([at(l + len, a1 - .06), at(l, a1 + w / l), at(l - 6, a1), at(l, a1 - w / l)], c < .16 ? '#FF3B30' : c < .55 ? '#5CEBFF' : '#F6F2E6'); } g.globalAlpha = 1; }
      const cq = sg(p, .2, .48), cf = 1 - sg(p, OPEN + .02, OPEN + .16); if (cq > 0 && cf > 0) for (const P of CR) { const n = cq * 7, L = P.filter((_, i) => i <= n); if (n < 7) { const i = Math.floor(n), f = n - i; L.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]); } for (const [w, c] of [[9, '#000'], [3.2, '#fff']]) { g.globalAlpha = cf; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.stroke(); } } g.globalAlpha = 1;
      const u = sg(p, OPEN, .82); if (u > 0) {
        if (u < 1) { const n = Math.floor(p * 40); for (let i = 0; i < 46; i++) { const a = (i + ((n * 7 + i * 13) % 10) / 10) / 46 * TAU, l = M * (.36 + ((i * 37 + n * 11) % 17) / 60) + M * .5 * u, w = .012 + ((i * 29) % 7) / 500; g.globalAlpha = (1 - u) ** .6; poly([at(l, a), at(M * 1.2, a - w), at(M * 1.2, a + w)], i % 6 ? '#F6F2E6' : '#5CEBFF'); } g.globalAlpha = 1;
          for (const [a, v, z, sp, c] of SH) { const e = out(sg(u, 0, .8)), [x, y] = at(R * 1.2 + M * .5 * v * e, a), m = z * (1 - sg(u, .3, .85)), q = sp + u * 9; if (m > 1) poly([[x + Math.cos(q) * m * 1.5, y + Math.sin(q) * m * 1.5], [x + Math.cos(q + 2.1) * m, y + Math.sin(q + 2.1) * m], [x + Math.cos(q + 4) * m * .8, y + Math.sin(q + 4) * m * .8]], COL[c], 5); }
          for (let i = 0; i < 4; i++) { const v = sg(u, i * .09, .6 + i * .09); if (v <= 0 || v >= 1) continue; g.globalAlpha = 1 - v; for (const [w, c] of [[22, '#000'], [11, i % 2 ? '#fff' : '#5CEBFF']]) { g.beginPath(); g.arc(X, Y, R + M * .7 * out(v), 0, TAU); g.strokeStyle = c; g.lineWidth = w * (1 - v * .6); g.stroke(); } } g.globalAlpha = 1; }
        const fl = 1 - sg(u, 0, .16); if (fl > 0) { g.globalAlpha = fl; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      }
      const z = sg(p, .84, 1) ** 2.2; if (z > 0) { g.beginPath(); g.arc(X, Y, R * .12 + M * z, 0, TAU); g.fillStyle = '#0B0B0F'; g.fill(); g.lineWidth = 9 * (1 - z); g.strokeStyle = '#5CEBFF'; if (z < 1) g.stroke(); }
      if (p < 1) return requestAnimationFrame(tick); openWish(); setTimeout(() => { cv.hidden = true; busyEye = false; }, 540);
    };
    requestAnimationFrame(tick);
  }
  hit.onclick = () => {
    if (busyEye) return; clearTimeout(tm); taps++; box.dataset.tap = taps; tm = setTimeout(() => { taps = 0; box.dataset.tap = ''; }, 1400);
    if (taps > 2) { taps = 0; clearTimeout(tm); return wake(); }
    if (!still.matches) box.querySelector('.dial').animate([0, -1, 1, -.6, .4, 0].map(m => ({ transform: `translate(${m * 7 * taps}px,${-m * 3 * taps}px) rotate(${m * 1.6 * taps}deg)` })), { duration: 300 });
  };
  badge();
}
}
