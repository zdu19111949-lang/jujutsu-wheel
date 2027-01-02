{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const TAU = Math.PI * 2, BONE = '#F6F2E6';
// 每一档的颜色：格子底色、格子文字、面板文字。从深蓝一路升温，过了紫、玫红、红、橙，到超特是金色，超特之上越烧越白，最后烧成冰蓝
const FILL = ['#292B31', '#2C344F', '#34437B', '#3953A8', '#3B64D8', '#457EEA', '#7074F2', '#8E5EF4', '#B74EED', '#F247A8', '#FB3D3E', '#FF8526', '#FDC42A', '#FEDF80', '#FCE9A8', '#FBF2D1', '#F8F7EE', '#E3F8FA', '#D1F7FD', '#BFF5FE', '#B0F1FF', '#A3EEFF'];
FILL[11.5] = '#FFA328';
const FILL2 = ['#1E2026', '#222842', '#2A376B', '#2F4797', '#3257C5', '#3B70D7', '#6467DE', '#8152E0', '#A743DA', '#DF3C9A', '#E73134', '#ED7815', '#ECB620', '#EED176', '#ECDB9D', '#EBE3C3', '#E9E8E0', '#D5E9EB', '#C3E7ED', '#B2E5EE', '#9FE3F1', '#8BE0F4'];
const ON = ['#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000', '#000'];
const INK = ['#8C8F99', '#9198AB', '#909DC5', '#89A0DA', '#80A2F3', '#81AEFA', '#9AA0FF', '#B495FF', '#CC90FF', '#FE83C1', '#FF635F', '#FFA05C', '#FFCD53', '#FEDF80', '#FCE9A8', '#FBF2D1', '#F8F7EE', '#E3F8FA', '#D1F7FD', '#BFF5FE', '#B0F1FF', '#A3EEFF'];
INK[11.5] = '#FFB652';
// 属性和评级按档位上色。别的名字一律是灰白，特级以上才带颜色，不然满屏都是彩字
const GREY = ['#8C8E9B', '#8C8E9B', '#9DA0B0', '#B0B3C5', '#C2C6D9', '#D2D7EA', '#DEE4F5', '#EBF0FD', BONE], tint = t => typeof t === 'string' ? t : t > 8 ? INK[t] : GREY[t];
// 眼睛外面那一圈刻度
const LASH = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, q = i % 2 ? 41.5 : 38.5; return `M${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}L${(Math.cos(a) * 44).toFixed(1)} ${(Math.sin(a) * 44).toFixed(1)}`; }).join('');
// 眼睛的颜色跟着档位走，只有六眼永远是蓝的，宿傩永远是红的
// 转到术式的时候，转盘中间的眼睛换成它的样子
const hubGem = id => { const h = $('hub'), on = !!id && Gems.has(id); if (on) $('hub-gem').innerHTML = Gems.iris(id); h.classList.toggle('gemmed', on); };
const iris = (t, who = '') => /^gojo|^eyes$/.test(who) ? '#1AA7F5' : /^sukuna/.test(who) ? '#D4122B' : t > 12 ? '#F0A400' : t > 11 ? '#F2AE1C' : FILL[Math.max(4, t)];
// 几种颜色揉到一起再往深里压，压深的时候颜色跟着变浓，不发灰
const stir = (L, k) => '#' + [1, 3, 5].map(i => Math.round((sum(L.map(h => parseInt(h.slice(i, i + 2), 16))) / L.length / 255) ** 2.2 * k * 255).toString(16).padStart(2, '0')).join('');
const SPEED = [{ n: '常规', ms: 4300, hold: 1700 }, { n: '快速', ms: 1500, hold: 800 }, { n: '瞬间', ms: 0, hold: 60 }];
const HEX = ['out', 'ctl', 'cap', 'eff', 'fight', 'body'];
// RULE 是数值规则的版本号，规则改了就加一：读到旧规则的存档，直接用存档里那份完整的角色接着走
const RULE = 76, KEY = 'jujutsu-net-1', KEY4 = 'jujutsu-wheel-4', KEY3 = 'jujutsu-wheel-3', KEY1 = 'jujutsu-wheel-1';
// 这几版的规则跟现在的存档对得上，不用换算
const FITS = [59, 60, 61, 62, 63, 64, 69, 70, 71, 72, 73, 74, 75, RULE], Box = saveBox(KEY);

// 这几个转盘接在上一个后面自己转，不用再点
const CHAIN = { bond: 1000, what: 700, drill: 380, study: 380, ages: 380, yield: 1100, fgrade: 900, ftype: 1300, fdmg: 1300, fdur: 1100, marks: 1100, mark: 1600, felem: 1100, fgift: 1600, forge: 300, sewmenu: 300, visit: 300, choice: 650, luck: 380, how: 260, fatal: 380 }, LINK = new Set(['bond', 'what', 'yield', 'gain']);

// base 是上一个存档点，每进一个时间节点存一次；picks 是那之后的结果；hero 是刚抽完属性的样子，重走剧情从这里开始
let S = { v: 5, base: null, hero: null, id: 0, picks: [], on: false, auto: false, spd: 0 }, PAST = [];
// 新开的局走哪一种剧情：平常照时间节点走，old 记成 2 才是一天一天过
const byDay = () => S.old === 2, bagsNow = () => BOONS.filter(b => b.bag);
let now, segs = [], rim = BONE, ang = 0, phase = 'ready', raf = 0, timer = 0, jump = false, landed = 0, last = '', chained = false, arena = false, deep = false, view = null;

// 点醒开始界面那只眼睛挑好的术式，只管一局。这一局已经转过术式的话，先记着留给下一局
const nextWish = { get() { try { return localStorage.getItem('jujutsu-wish') || ''; } catch { return ''; } }, set(v) { try { v ? localStorage.setItem('jujutsu-wish', v) : localStorage.removeItem('jujutsu-wish'); } catch {} }, take() { const v = this.get() || (!S.on && now?.c && now.c.tier === undefined ? S.wish : '') || undefined; this.set(''); return v; } };
// 新剧情还没有按日子走的时候存下的那几局，日历对不上了，角色留着，剧情从头来
const stale = j => !!j?.st?.rd && j.st.rd.v !== 3;
const redo = () => { if (S.on && stale(S.base)) { S.base = S.hero && !S.hero.st ? S.hero : null; S.on = false; S.picks = []; } if (S.on && S.base) S.base.way = S.auto ? 1 : S.way || 0; newChar.boon = S.on ? null : S.boon; newChar.plus = S.on ? null : S.plus || null; newChar.wish = S.on ? '' : S.wish || ''; return now = replay(S.base, S.picks, S.on); };
// 记下一步再重放。这一步要是走不通就撤掉，局面留在原处，后面的操作不会跟着堵死
const advance = id => { S.picks.push(id); try { redo(); } catch (e) { S.picks.pop(); throw e; } };
// 浏览器给的地方满了就先腾：自动存的进度、打完的旧记录，从最早的丢起。眼下这一局一定要存上
const full = e => /quota/i.test(e?.name + ' ' + e?.message) || e?.code === 22 || e?.code === 1014;
const put = (k, v) => { for (;;) try { localStorage.setItem(k, JSON.stringify(k === KEY ? packSave(v) : v)); return true; } catch (e) { if (!full(e) || !(Box.room() || thin())) return false; } };
// 记录里丢一局：从最早打完的丢起，没打完的留到最后，正在打的不动
function thin() {
  const at = f => { for (let i = PAST.length - 1; i >= 0; i--) if (PAST[i].id !== S.id && f(PAST[i])) return i; return -1; };
  let i = at(r => !r.p); if (i < 0) i = at(() => true); if (i < 0) return false;
  PAST.splice(i, 1); try { localStorage.setItem(KEY + '-past', JSON.stringify(PAST)); } catch {} return true;
}
// 读过的章节单独放一处，走到下一章才写一回，往后每点一下只写眼下这一章。放不下就照老样子整份存
let shelf = '';
// 这两个原来叫 shelve，和锻造收咒具的那个同名，把它盖掉了，做完一件咒具就卡死
function packSave(v) {
  const B = v.base, H = B?.st?.ch; if (!H || H.length < 2) return v; const old = H.slice(0, -1), id = [v.id, old.length, hash(old.map(h => h.p.length + (h.p[h.p.length - 1]?.t || '')).join('|'))].join('.');
  if (id !== shelf) try { localStorage.setItem(KEY + '-ch', JSON.stringify({ id, ch: old })); shelf = id; } catch { shelf = ''; return v; }
  return { ...v, base: { ...B, st: { ...B.st, ch: H.slice(-1), chx: id } } };
}
// 读回来的时候拼上。对不上号的（比如另开了一个窗口）就把前面几章的字空着，别的都不受影响
function unpackSave(v) {
  const st = v?.base?.st; if (!st?.chx) return v; let X = null; try { X = JSON.parse(localStorage.getItem(KEY + '-ch')); } catch {}
  const old = X?.id === st.chx ? X.ch : st.path.slice(0, Math.max(0, st.i)).map(id => ({ id, date: NODES[id].date, n: NODES[id].n, p: [] })); if (X?.id === st.chx) shelf = X.id; st.ch = [...old, ...st.ch]; delete st.chx; return v;
}
// 剧情里每走一步都把整个角色存一份，下一步从这里接着走
const pack = () => { if (S.on && now.c.st) { award(); S.base = snap(now.c); S.picks = []; } S.t = Date.now(); return { ...S, rule: RULE, at: S.on ? null : snap(now.c) }; };
const keep = () => put(KEY, pack());
// 记录最多六十局，太大了也丢。哪一局不在了，它存下的进度也跟着走
const keepPast = () => { while ((PAST.length > 60 || JSON.stringify(PAST).length > 1.8e6) && thin()); put(KEY + '-past', PAST); Box.drop(e => !PAST.some(r => r.id === e.id)); };
const logRun = r => { PAST = [r, ...PAST]; keepPast(); };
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
// 新剧情的盘都是十二小格，次序从来不变，谁动过手脚一眼看得出来
const ladder = st => { const L = st.list.filter(o => o.k > 0), n = sum(L.map(o => o.k)); let a = 0; return L.map((o, i) => { const s = { o, size: o.k / n, k: o.k, a, alt: false }; a = s.b = i === L.length - 1 ? 1 : a + s.size; return s; }).map((s, i, A) => { const q = A[i - 1]; s.alt = q && q.o.t === s.o.t && !q.o.white === !s.o.white ? !q.alt : false; return s; }); };
function slice(st) {
  if (st.fix) { rim = BONE; return ladder(st); }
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
// 字体切成了一小片一小片，用到哪个字才下哪一片。页面上的字浏览器自己管，画在画布上的要先问一声，没到就等到了再画一遍
const asked = new Set();
function inked(t, again) { const F = document.fonts, f = '900 20px Stamp'; if (!F?.check || asked.has(t) || F.check(f, t)) return; asked.add(t); F.load(f, t).then(again, () => asked.delete(t)); }
function draw(cv = $('disc'), segs_ = segs) {
  const D = $('disc').clientWidth, k = Math.min(3, devicePixelRatio || 1), R = D / 2;
  if (!D) return; inked(segs_.map(s => (s.o.s || s.o.n) + (s.o.val || s.o.mark || '')).join(''), () => { spare = null; draw(); });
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
    g.fillStyle = s.o.white ? s.alt ? '#D9CFBB' : '#EFE6D3' : (s.alt ? FILL2 : FILL)[s.o.t]; g.fill();
    if (s.k > 1) { g.save(); g.lineWidth = .9 * u; g.strokeStyle = s.o.white ? '#0004' : '#0006'; for (let i = 1; i < s.k; i++) { const q = (s.a + s.size * i / s.k) * TAU; g.beginPath(); g.moveTo(Math.cos(q) * r0, Math.sin(q) * r0); g.lineTo(Math.cos(q) * r1, Math.sin(q) * r1); g.stroke(); } g.restore(); g.beginPath(); g.arc(0, 0, r1, s.a * TAU, s.b * TAU); g.arc(0, 0, r0, s.b * TAU, s.a * TAU, true); g.closePath(); }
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
    g.fillStyle = s.o.white ? '#1B1712' : ON[s.o.t];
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
  if (st.must) $('go').style.visibility = ''; advance(own ? '!' + o.id : o.id); last = st.key; if (!now.step) undo = null;
  const c = now.c, next = now.step, l = S.on ? null : c.log[at], tail = c.log[c.log.length - 1];
  if (!next) S.on ? sealTale() : sealHero();
  keep(); if (st.key === 'era') place(); set('done'); landed = performance.now(); mark1(s); panel(); paint(c, st); realm(); clearTimeout(land.t); land.t = setTimeout(prep, 90);
  $('hub').style.color = iris(t); hubGem('');
  // 抽到的档次里只有一个术式时会直接给出，这里就显示那个术式
  const x = !S.on && tail !== l && /art$/.test(tail.key) ? tail.o : o;
  if (!S.on && (st.key === 'art' || x !== o)) hubGem(x.id);
  $('ask').textContent = own ? '你选了' : (x === o ? st.title : `抽中${o.n}`) + (S.on ? '' : `，概率 ${pct(s.size)}`); word(x.go || tag(x), st.stat ? INK[x.t || t] : x.t || t); $('sr').textContent = tag(x);
  const text = S.on ? c.st.say : [{ t: tellOf(x, c) }, ...(l.shift ? [{ t: l.shift, k: 'up' }] : [])];
  if (text.length || own || st.key === 'meet') say(text, more);
  if (own && roadPick(next)) return offer();
  // 对手定下来就开打
  const link = next && (next.key === 'act' ? 1100 : next.chain ?? CHAIN[next.key]), flag = S.on && c.st.flags.length > had; chained = !!link;
  $('go').textContent = link ? '跳过' : next ? (S.on ? next.btn : '下一抽') : S.on ? '看结局' : '看评定';
  charms();
  if (flashy() && (st.key === 'fgrade' && o.g > 5 || st.key === 'fname')) { unfold('', st.key === 'fgrade' ? '神兵' : o.n, st.key === 'fgrade' ? '炉子里炼出了' : '神兵出世'); quake(); }
  if (st.key === 'dname') $('toys').classList.add('on');
  if (flashy() && next?.key !== 'act' && (flag || t >= 10 && !['foe', 'who'].includes(st.key))) burst(flag ? 12 : t);
  // 去调伏魔虚罗也得先把咒词念一遍
  if (link && next.key === 'act' && c.st.ev?.rite === 'mahoraga' && flashy()) timer = setTimeout(() => chant(() => { if (phase === 'done') press(); }), 700);
  else if (link) timer = setTimeout(press, SPEED[S.spd].ms ? link * [1, .55][S.spd] : 30);
  else if (S.auto) timer = setTimeout(press, S.on ? pause() : SPEED[S.spd].hold + (t >= 10 && S.spd < 2 ? 700 : 0) + (l?.shift && S.spd < 2 ? 900 : 0));
}
// 抽完属性、走完剧情各存一次档，也记进记录
function sealHero() { S.hero = S.base = snap(now.c); S.picks = []; S.id = Date.now(); logRun({ id: S.id, h: S.hero, b: null }); }
// 没打完的这一局也记着：停在哪里、长成了什么样，随时能接着走
function park() {
  if (!S.on || !now?.c?.st || now.c.st.end) return;
  let r = PAST.find(r => r.id === S.id);
  if (!r) { r = { id: S.id = Date.now(), h: S.hero, b: null }; PAST = [r, ...PAST]; }
  r.p = snap(now.c); r.at = S.t || Date.now(); r.rule = RULE; r.luck = S.luck; keepPast();
}
function sealTale() { featNew(now.c, 1); S.base = snap(now.c); S.picks = []; const o = PAST.find(r => r.id === S.id); if (o) { o.b = S.base; o.at = Date.now(); delete o.p; keepPast(); } else logRun({ id: S.id, h: S.hero, b: S.base, at: Date.now() }); }
/* ---------- 存档 ---------- */
// 替现在这一刻留一份。kind：0 自己存的，1 大事开始前自动存的，2 读档之前替你留的。困难只有走一步记一步的那一份，不能往回读
function stash(kind = 0) {
  const c = now.c, st = c.st; if (!S.on || !st || st.end || isHard(c) || st.rd?.ph === 'hard') return null;
  const { auto, spd, net, way, taught, t, ...x } = pack(), text = JSON.stringify(x), mark = hash(text) + '.' + text.length, same = Box.list().find(e => e.id === S.id && e.x === mark && (kind || !e.kind)); if (same) return { ...same, again: 1 };
  const w = placeOf(c), e = { id: S.id, at: Date.now(), kind, d: w.day, n: w.n, x: mark };
  if (!kind) return Box.add(e, text);
  // 自动存的等画面动完了再压，免得卡一下
  setTimeout(() => Box.add(e, text), 400); return e;
}
// 坐进一份存下来的局。规则改过的先换算，再从那一刻接着走
function seat(s, first) {
  const { at, rule, ...x } = s; S = first ? { ...S, ...x, auto: false } : { v: 5, base: null, hero: null, id: 0, picks: [], on: false, ...x, spd: S.spd, net: S.net, way: S.way, taught: S.taught, auto: false };
  const j = at ? at.log?.length && at : S.on ? S.base : null; if (j && !FITS.includes(rule)) { S.base = renew(j, 0); S.picks = []; }
}
// 读档。同一局里往回读，先替你把现在的进度留一份；手上是别的局，就原样停好。那一局已经打完了，读回来算新的一局，原来的结局不动
function unstash(k) {
  const e = Box.list().find(e => e.k === k), s = e && Box.read(k); if (!s) return false;
  if (S.on && S.id === e.id) stash(2); park();
  const r = PAST.find(r => r.id === e.id); if (r?.b) { s.id = Date.now(); logRun({ id: s.id, h: s.hero || r.h, b: null }); }
  seat(s); if (S.base?.st) S.base = { ...S.base, st: { ...S.base.st, backs: (S.base.st.backs || 0) + 1 } };
}
// 接着打记录里的一局
function resume(r) { park(); seat({ id: r.id, luck: r.luck, boon: r.boon || [], hero: r.h, base: r.p || r.b || r.h, on: !!(r.p || r.b), rule: r.p ? r.rule : RULE }); }
// 换一局坐：先停下手上的，再把画面整个摆好。读不出来就还是原来那一局
function swapRun(fn) {
  const was = S; busy();
  try { if (fn() === false) throw 0; redo(); } catch (e) { if (e) console.warn(e); S = was; redo(); show(); return false; }
  markTurn.k = ''; $('wheel').classList.remove('swap'); keep(); label(); for (const id of ['past', 'menu', 'start']) if ($(id).open) $(id).close(); show(); scrollTo(0, 0); return true;
}
// 走到哪了：哪一天，什么事，正打着的话打到第几轮
const placeOf = c => { const n = here(c), f = c.st.fight; return { day: (n?.date || c.era.date).replace(/ /g, ''), n: [n?.n, f && !f.over && c.st.ph !== 'road' && `打到第${f.r}轮`].filter(Boolean).join('，') }; };
const whereAt = (c, half) => { if (!c.st) return half ? `角色抽到第${c.log.length}盘` : '角色抽好了，还没开始剧情'; const w = placeOf(c); return [w.day, w.n].filter(Boolean).join('　'); };
// 自动模式按字数留出看的时间
const pause = () => S.spd === 2 ? 60 : (1300 + $('tell').textContent.length * 62) * [1, .5][S.spd];
function say(list, more, max = 9) {
  const box = $('tell'); if (!more) box.textContent = '';
  for (const n of list) { const p = document.createElement('p'); p.textContent = n.t; if (n.k) p.className = n.k; box.append(p); }
  while (box.childNodes.length > max) box.firstChild.remove();
}
// 抽到术式的时候说一声它擅长打一个还是打一群
const reachOf = id => { const L = [...(MOVES[id] || []), ...(id === 'amber' ? BEAST : [])], w = L.filter(m => fromName(m[0]) ?? WIDE.has(m[0])).length; return !L.length ? '' : !w ? '招式都是冲着一个人去的。' : w === L.length ? '每一招都打得到一群人。' : w * 2 > L.length ? '打一群人比打一个人更拿手。' : '单打和群攻的招都有。'; };
// 咒灵抽到幻兽琥珀，规矩和人不一样
const tellOf = (o, c) => (o.by ? `${o.d}（${o.by}）` : o.d) + (Parts.whole() ? ARTX[o.id]?.t || (o.by ? reachOf(o.id) : '') : '') + (o.id === 'amber' && c?.kind?.id === 'curse' ? '不过你是咒灵，身体垮了还能再长回来，想开几次就开几次。' : '');
// 手点：换盘途中、刚停下的一瞬间不响应，免得把下一抽也点掉
function tap() { if (phase === 'swap' || (phase === 'done' || phase === 'card') && performance.now() - landed < 260) return; press(); }
function press() {
  if (phase === 'swap') return;
  clearTimeout(timer);
  if (naming) return settled();
  if (phase === 'spin') { jump = true; return; }
  if (phase === 'play') { jump = true; return curtain(); }
  if (booning()) return endow();
  if (phase === 'pick') { const e = now.step.key === 'era' && eraOn >= 0 && now.step.pick[eraOn]; if (e) { eraOn = -1; return spin(segs.find(s => s.o.id === e.id), e); } return now.step.key === 'act' ? choose(now.step.best()) : spin(); }
  if (phase === 'end') return S.on ? home() : begin();
  if (phase === 'done' && last === 'bout') return perform(now.c.st.fight.s0, now.c.st.fight.log);
  if (now.step?.key === 'bout') return phase === 'ready' ? spin() : bout();
  if (!now.step) return ending(true);
  if (now.step.card) return card();
  if (now.step.pause) { advance('ok'); keep(); last = ''; chained = false; show(); if (now.step?.chain && phase === 'ready') timer = setTimeout(press, S.auto ? 60 : now.step.chain); return; }
  if (now.step.key === 'act') { const f = now.c.st.fight; $('pick').className = ''; return phase === 'done' && last !== 'act' && f.log.length ? perform(f.s0, f.log) : offer(); }
  const ask = now.step.pick && !S.auto;
  if (phase === 'ready') return ask ? offer() : spin();
  const go = () => { change(); $('wheel').classList.remove('swap'); fall(); ask ? offer() : spin(); };
  if (!SPEED[S.spd].ms || calm.matches || phase === 'card') return go();
  // 换盘的一瞬间收起重转和指定，不然点下去拿到的还是上一个盘的格子
  phase = 'swap'; $('luck').hidden = true; $('wheel').classList.add('swap'); timer = setTimeout(go, chained ? 90 : 150);
}
// 关键节点停下来让你自己挑，不想挑就交给转盘
const roadPick = st => S.on && now.c.st?.rd && st?.key === 'ev' && st.pick && !S.auto;
let staying = 0;
function offer() {
  const st = now.step, box = $('pick');
  if (st.key === 'act') return arms();
  const was = arena; set('pick'); panel(); if (was && !arena) paint(now.c); fall(); chained = false; $('cast').className = ''; $('hub').style.color = '';
  $('ask').textContent = '你来选'; word(st.head || (S.on ? chapNow(now.c).n || (now.c.st.rd ? st.title : '') : st.title), 8); if (S.on && now.c.st.rd && st.key === 'ev') { $('ask').textContent = here(now.c).date || '开局'; say([...now.c.st.say, { t: st.askPick, k: 'asking' }]); } else say([{ t: st.askPick }]); $('go').textContent = S.on && now.c.st.rd && st.key === 'ev' ? '让他自己决定' : '交给转盘'; if (st.must) $('go').style.visibility = 'hidden';
  if (st.key === 'order') return queue();
  if (st.key === 'era') return eraLine(st);
  box.className = st.dense ? 'dense' : '';
  const c = now.c, em = t => `<em class="em" style="color:${INK[t]}">${TIER[t]}</em>`;
  box.innerHTML = st.pick.map((o, i) => {
    const q = S.on ? rival(c, o.ev || o) : null, h = o.h || o.date || '';
    return `<button data-i="${i}">${o.where ? `<span class="where">${o.where}</span>` : ''}${q?.risk > 1 ? `<span class="risk">${q.risk > 2 ? '九死一生' : '可能会死'}</span>` : ''}<b>${esc(o.go || o.n)}</b><small>${q ? `${q.more ? `${'零一两三四五六七八九'[q.more] || q.more}个对手里挑　${em(q.lo)}${q.hi > q.lo ? '到' + em(q.hi) : ''}` : `对上${esc(q.n)}　${em(q.t)}`}${q.sneak ? '　偷袭' : ''}${h ? '　' + esc(h) : ''}` : st.key === 'foe' ? em(o.t) : esc(h)}</small></button>`;
  }).join('');
  if (c.st?.ph === 'way') { staying = 0; box.insertAdjacentHTML('beforeend', '<button class="stay" data-stay aria-pressed="false">以后都这么打，别再问了</button>'); }
  if (st.tens) box.insertAdjacentHTML('afterbegin', tenRow(c));
  if (st.clock) box.insertAdjacentHTML('afterbegin', `<div class="clock"><ol>${(st.clock.S || NIGHT_S).map((t, i) => `<li class="${i < st.clock.k ? 'past' : i === st.clock.k ? 'now' : ''}">${t}</li>`).join('')}</ol><p>你在${st.clock.at}${st.clock.f ? '，' + st.clock.f : ''}</p></div>`);
}
// 选时代：十九个年份串在一条线上，一行五个，来回拐着往下走。点一个点，转盘就转过去，上面写那一年出了什么事，按红按钮才真的去
const ERA_AT = { nara: '八世纪', heian: '一千年前', keicho: '1605年', kashimo: '1620年', meiji: '1870年', birth: '1989年', y90: '1991年', y00: '2000年', plasma: '2006年', geto: '2007年', y08: '2008年', yuta: '2017年春', parade: '17年12月', finger: '18年6月', event: '18年9月', shibuya: '10月31日', culling: '18年11月', shinjuku: '12月24日', modulo: '2086年' };
const ERA_ASK = '点一个年份，转盘就会转过去，再按红按钮就从那一年开始。能当什么人要看去了哪一年，懒得挑就交给转盘。';
let eraOn = -1;
function eraLine(st) {
  const box = $('pick'), L = st.pick, K = 5, H = 64, rows = Math.ceil(L.length / K), xy = i => { const r = Math.floor(i / K), c = i % K; return [50 + 100 * (r % 2 ? K - 1 - c : c), r * H + 29]; };
  const way = n => { let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = xy(i), side = x > 250 ? 84 : -84; d += i % K || !i ? `${i ? 'L' : 'M'}${x} ${y}` : `C${x + side} ${y - H} ${x + side} ${y} ${x} ${y}`; } return d; };
  eraOn = -1; say([{ t: ERA_ASK }]); box.className = 'eras'; box.style.setProperty('--H', H + 'px');
  box.innerHTML = `<div class="tl" style="height:${rows * H}px"><svg viewBox="0 0 500 ${rows * H}" preserveAspectRatio="none" aria-hidden="true"><path class="all" d="${way(L.length - 1)}"/><path class="gone" d=""/></svg>${L.map((o, i) => { const [x, y] = xy(i); return `<button data-era="${i}" aria-pressed="false" style="left:${x / 5}%;top:${y - 29}px;--c:${INK[o.t]}"><small>${ERA_AT[o.id] || esc(o.date)}</small><i></i><b>${esc(o.s || o.n)}</b></button>`; }).join('')}</div>`;
  box.querySelector('.tl').onclick = e => { const b = e.target.closest('[data-era]'); if (b) { e.stopPropagation(); eraSee(st, +b.dataset.era, way); } };
}
function eraSee(st, i, way) {
  if (phase !== 'pick') return; const box = $('pick'), same = eraOn === i, o = st.pick[i]; eraOn = same ? -1 : i;
  box.querySelectorAll('[data-era]').forEach((b, j) => b.setAttribute('aria-pressed', j === eraOn)); box.querySelector('.gone').setAttribute('d', eraOn > 0 ? way(eraOn) : '');
  // 再点一下同一个点就放下，还是交给转盘
  if (same) { mark1(null); $('ask').textContent = '你来选'; word(st.head, 8); say([{ t: ERA_ASK }]); $('go').textContent = '交给转盘'; return place(); }
  const s = segs.find(s => s.o.id === o.id), id = Parts.whole() && pathOf(o.id)[0], n = id && NODES[id], g = $('stage'); if (s) { turn(ang + ((-(s.a + s.b) * 180 - ang) % 360 + 540) % 360 - 180); mark1(s, 1); }
  if (n) { ['--sky', '--sky2', '--dot'].forEach((k, j) => g.style.setProperty(k, n.sky[j])); if (g.dataset.town !== id) { g.dataset.town = id; Town.draw($('town'), id); } }
  $('ask').textContent = o.date; word(o.n, o.t); say([{ t: o.d }]); $('go').textContent = '就去这一年';
}
// 打宿傩的出场顺序：点谁就排到谁后面，也能用箭头一格一格挪
// 正常难度一盘棋能倒回三次，退到这一轮刚开始的时候；这一轮还没动过就退到上一轮
// 每一轮开头的局面都留在手上，只留这一盘的。打输了也能倒回去，次数算在一起
const backKey = c => [S.id, c.st.i, c.st.rd?.stage, c.st.rd?.at?.join()].join('.');
function markTurn(f, c) {
  const k = backKey(c); if (markTurn.k !== k) { markTurn.k = k; markTurn.L = []; } const L = markTurn.L, i = L.findIndex(x => x.r >= f.r);
  if (i >= 0 && L[i].r === f.r) return; if (i >= 0) L.splice(i); L.push({ r: f.r, seed: c.st.seed, base: S.base, picks: [...S.picks] }); if (L.length > 9) L.shift();
}
const backMax = c => c.st.sim ? 0 : !isHard(c) ? 3 : blessed(c, 'back') ? 1 : 0, backLeft = (c, k = backKey(c)) => Math.max(0, backMax(c) - (S.rew?.k === k ? S.rew.n : 0));
const backTo = c => { const L = markTurn.k && markTurn.L || [], top = L[L.length - 1]; return top && (top.seed !== c.st.seed ? top : L[L.length - 2]); };
function backTurn() {
  const c = now.c, k = markTurn.k, t = backTo(c); if (!t || backLeft(c, k) < 1 || phase !== 'pick' && !(phase === 'done' && last === 'act')) return; clearTimeout(timer);
  S.rew = { k, n: (S.rew?.k === k ? S.rew.n : 0) + 1, id: S.id, all: (S.rew?.id === S.id ? S.rew.all || 0 : 0) + 1 }; S.base = t.base; S.picks = [...t.picks]; markTurn.L = markTurn.L.slice(0, markTurn.L.indexOf(t) + 1);
  redo(); { const st = now.c.st; st.backs = Math.max(st.backs || 0, S.rew.all); if (st.fight) st.fight.rew = S.rew.n; } keep(); last = ''; field.key = ''; $('go').style.visibility = ''; arms(); say([{ t: `倒回第${t.r}轮了，这一盘还能倒回${'零一两三'[backLeft(now.c, k)]}次。` }]);
}
function queue(to) {
  const L = now.step.pick, at = queue.at = to ?? L.indexOf(L.reduce((a, b) => b.w > a.w ? b : a)), q = queueOf(now.c)[at], pals = q.out ? [] : matesOf(now.c, L[at], L[at].foe).map(a => WHO[a.id].n), mate = new Set(pals), row = [0, 1, 1, 2, 3, 4, 6][at];
  const R = lineNames(now.c).map((n, i) => `<button data-to="${at === [2, 3, 4, 5, 6, 6][i] && i < 1 ? 1 : [2, 3, 4, 5, 6, 6][i]}" class="${i < row ? 'gone' : ''}${mate.has(n) ? ' mate' : ''}"><b>${n}</b><small>${mate.has(n) ? '和你一起打' : i < row ? '先上' : ''}</small></button>`);
  R.splice(row, 0, `<div class="me"><b>你</b><small>${q.s}上</small><button data-to="${at - 1}" aria-label="往前挪"${at ? '' : ' disabled'}>▲</button><button data-to="${at + 1}" aria-label="往后挪"${at < 6 ? '' : ' disabled'}>▼</button></div>`);
  const bar = v => `<s><i style="width:${v}%"></i></s>`;
  $('pick').className = 'queue'; $('pick').innerHTML = `<div class="line">${R.join('')}</div><div class="left"><span>${q.then ? `轮到你时，十影宿傩剩${q.left}%血，后面还有原身` : `轮到你时，原身宿傩剩${q.left}%血`}</span>${q.then ? `<div class="two">${bar(q.left)}${bar(q.then)}</div>` : bar(q.left)}<small>${esc(q.say)}${q.out ? '' : pals.length ? pals.join('和') + '跟你一起上。' : at ? '' : '没有人帮你。'}</small></div><button data-i="${at}" class="all"${q.out ? ' disabled' : ''}><b>${q.out ? '换个位置' : q.id === 'x14' ? '让五条悟看看' : '就排在这里'}</b></button>`;
}
/* ---------- 打斗 ---------- */
// 轮到你了：上面写着对手接下来要放什么，下面是眼下能出的招
const TABS = ['术式', '拳脚', '辅助', '队友', '咒具'];
function arms() {
  deck.inspect=false;deck.placing=null;Picker.leave();OpUI.stop();
  const st = now.step, c = now.c, f = c.st.fight, box = $('pick'), p = st.plan, first = last !== 'act', crowdy = f.foes.filter(u => !u.off).length > 1 || f.pals.some(p => p.hp > 0), heat = f.amber + (f.scale || 0), got = arms.lvl, src = f.amber > (arms.amb || 0) ? 'amber' : 'scale'; clearTimeout(timer); arms.lvl = heat; arms.amb = f.amber;
  last = 'act'; focus = -1; set('pick'); chained = false; $('cast').className = ''; panel(); paint(c); realm(); fall();
  $('ask').textContent = (f.chooseRecall?'咒力不足，请收回式神 · ':shadowBill(kit(now.c),f)?'维持 '+shadowBill(kit(now.c),f)+'/轮 · ':'')+`剩${apLeft(f)}行动点` + (p.quiet ? '' : '，') + (p.quiet ? '' : p.delayed ? p.nm+' → '+p.to+(p.n==='火山口'?' · 下轮末喷发':' · 下轮末落下') : p.moving ? p.nm+' · '+(p.tied?'被束缚，够不着'+p.to:p.to?'目标'+p.to:'待命') : p.through ? p.nm + ' · ' + p.through : p.call ? `${crowdy ? p.nm : '对手'}要叫出` : crowdy ? `${p.nm}${p.to ? (p.all && p.to === '你' && f.pals.some(p => p.hp > 0) ? '要对你们这一片' : `要对${p.to}`) + '放' : '要'}` : p.miss ? '不可侵会挡下来' : '对手要放'); word(p.val ? `${p.n} ${p.val}` : p.n, p.dom ? 12 : 10); $('go').textContent = '替我出招';
  if (!c.st.fresh) { const L = f.log.filter(e => e.by && e.k !== 'tick').slice(-2).map(e => brief(c, e)); const told = new Set(f.log.map(e => e.line)), more = c.st.say.filter(x => !told.has(x.t)); say(L.length ? [...more.slice(-1), ...L].slice(-2) : c.st.say.slice(-2)); }
  // 头一回碰上好几个对手，说一声怎么选人
  if (f.foes.filter(u => !u.off).length > 1 && !S.taught) { S.taught = 1; say([{ t: '点地图上的敌人，就换成打他。' }], 1, 2); keep(); }
  arms.fresh = new Set(first || !(heat > got) ? [] : st.pick.filter(o => !o.off && o.val && o.g !== 3 && !(o.k === 'amber' && f.amber)).map(o => o.id)); if(first){arms.tab=st.pick.some(o=>o.qi)?6+(c.arts||[]).length:0;arms.seen=new Set()}
  arms.seen ||= new Set();
  for(const o of st.pick)if(Number.isInteger(o.g))arms.seen.add(o.g);
  if(first || !fieldUnits(f).some(a=>a.key===deck.mover))deck.mover='me';
  if(first)deck.fold=false;
  deck.domainPower={}; deck.ritual = 0; box.className = 'moves'; deck();
  if (first && f.r === 1 && !f.last) document.querySelectorAll('#duo .foe,#duo .pal').forEach((x, i) => { x.style.setProperty('--k', pace() || 1); x.style.setProperty('--d', i * 90 + 'ms'); enterAs(x, x.classList.contains('foe') ? 'in-foe' : 'in-dash', 1100); });
  $('sr').textContent = p.quiet ? '轮到你出招' : `轮到你出招，${p.nm}接下来要放${p.n}`;
  if (S.auto) timer = setTimeout(press, [1100, 500, 40][S.spd]);
}
// 换一个人打
function aimAtFoe(i) {
  const f = now.c.st?.fight; if (phase !== 'pick' || now.step?.key !== 'act' || !f || f.at === i || !(f.foes[i]?.hp > 0)) return;
  clearTimeout(timer); f.at = i; keep(); redo(); panel(); paint(now.c); deck();
}
// 招式牌：右上角是咒力，左下角是数值和打几个人，右下角是附带的效果。招多的时候分页，免得往下翻
// 格子里摆着什么，叶子翻没翻面
const landArt={
  P:'<svg class="land-art" viewBox="0 0 100 100"><ellipse cx="50" cy="80" rx="35" ry="13" fill="#0008"/><path d="M24 26v48c0 9 52 9 52 0V26Z" fill="#7d7468"/><path d="M60 24v55c9-1 16-3 16-6V26Z" fill="#4b453e"/><path d="M34 30v49M45 31v51" stroke="#a89d8c" stroke-width="3"/><ellipse cx="50" cy="26" rx="26" ry="9" fill="#b7ab98"/><ellipse cx="50" cy="25" rx="16" ry="5" fill="#8d8374"/></svg>',
  R:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M12 62l22-14 18 8 20-13 17 14-9 17-26 7-28-3Z" fill="#6b645a"/><path d="M12 62l22-14 18 8-10 16Z" fill="#8b8274"/><path d="M52 56l20-13 17 14-22 8Z" fill="#9a907f"/></svg>',
  C:'<svg class="land-art" viewBox="0 0 100 100"><rect x="6" y="24" width="88" height="54" rx="9" fill="#a8433a"/><rect x="12" y="30" width="60" height="22" rx="4" fill="#bfe0ec"/><path d="M76 30h12v22H76Z" fill="#8ab7c8"/><circle cx="26" cy="79" r="9" fill="#16181c"/><circle cx="74" cy="79" r="9" fill="#16181c"/><path d="M6 60h88" stroke="#f1d9a0" stroke-width="4"/></svg>',
  B:'<svg class="land-art" viewBox="0 0 100 100"><rect x="5" y="20" width="66" height="56" rx="4" fill="#e6e9ec"/><path d="M71 36h16l8 18v22H71Z" fill="#c3ccd3"/><path d="M76 41h9l5 12H76Z" fill="#3b4f5e"/><path d="M14 30h48M14 40h48" stroke="#9fb0bb" stroke-width="3"/><circle cx="24" cy="78" r="9" fill="#16181c"/><circle cx="80" cy="78" r="9" fill="#16181c"/><path d="M31 52h14M38 45v14" stroke="#3c78a8" stroke-width="5"/></svg>',
  D:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M10 96V14h80v82" fill="none" stroke="#d9b45a" stroke-width="7"/><path d="M18 96V22h64v74" fill="#ffe9a81f"/></svg>',
  W:'<svg class="land-art" viewBox="0 0 100 100"><path d="M4 30h92v50H4Z" fill="#5c5550"/><path d="M4 46h92M4 63h92M28 30v16M62 30v16M16 46v17M48 46v17M80 46v17M30 63v17M66 63v17" stroke="#3a3430" stroke-width="3"/><path d="M4 30h92v6H4Z" fill="#8a8178"/></svg>',
  M:'<svg class="land-art" viewBox="0 0 100 100"><circle cx="34" cy="34" r="11" fill="#e3c6a8"/><path d="M18 84c0-30 32-30 32 0Z" fill="#5d7ea0"/><circle cx="66" cy="40" r="10" fill="#e3c6a8"/><path d="M52 86c0-28 30-28 30 0Z" fill="#a0646a"/></svg>',
  F:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M50 8c8 22 30 28 26 56-2 18-16 28-27 28S22 82 22 62c0-14 10-20 12-34 8 6 10 12 10 20 8-10 10-24 6-40Z" fill="#ff7a2f"/><path d="M50 46c4 12 14 16 12 28-1 9-7 14-13 14s-13-6-13-15c0-8 6-10 7-18 4 3 6 6 6 10 3-5 3-12 1-19Z" fill="#ffd76a"/></svg>',
  S:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M14 86h72M22 70h56M30 54h40M38 38h24" stroke="#cdd6df" stroke-width="7"/></svg>',
  A:'<svg class="land-art" viewBox="0 0 100 100"><path d="M18 0h64v100H18Z" fill="#c9a79a"/><path d="M18 0h12v100H18Z" fill="#8f6d66"/><g fill="#e6cabd" stroke="#6b4a46" stroke-width="2"><ellipse cx="44" cy="20" rx="13" ry="15"/><ellipse cx="68" cy="48" rx="12" ry="14"/><ellipse cx="42" cy="66" rx="13" ry="15"/><ellipse cx="66" cy="88" rx="12" ry="13"/></g><g stroke="#4a2f30" stroke-width="2.4" fill="none"><path d="M37 18q4 3 7 0M47 18q4 3 7 0M42 27q4 4 7 0M61 46q3 3 6 0M70 46q3 3 6 0M65 54q4 4 7 0M35 64q4 3 7 0M45 64q4 3 7 0M40 73q4 4 7 0M59 86q3 3 6 0M68 86q3 3 6 0"/></g></svg>',
  U:'<svg class="land-art" viewBox="0 0 100 100"><path d="M0 26h100v50H0Z" fill="#2f8f63"/><path d="M0 26h100v9H0Z" fill="#7fd0a5"/><path d="M6 40h24v18H6ZM38 40h24v18H38ZM70 40h24v18H70Z" fill="#17303a"/><path d="M10 42l12 14M44 42l10 14M76 42l12 14" stroke="#8fb6c4" stroke-width="2"/><path d="M0 66h100" stroke="#f2e6b8" stroke-width="5"/><path d="M0 76h100v6H0Z" fill="#0c1a14"/></svg>',
  H:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M6 66l40-26 44 10-6 28-60 8Z" fill="#256e4d"/><path d="M46 40l44 10-6 28-34 2Z" fill="#58a783"/><path d="M50 46l34 8-4 18-28 2Z" fill="#0f2227"/><path d="M12 84l20-4M60 86l24-6" stroke="#f2b04a" stroke-width="3"/></svg>',
  V:'<svg class="land-art" viewBox="0 0 100 100"><rect x="5" y="20" width="66" height="56" rx="4" fill="#59626b"/><path d="M11 26h40v44H11Z" fill="#0b0f13"/><path d="M51 26l16-6v56l-16-6Z" fill="#7f8b95"/><path d="M71 36h16l8 18v22H71Z" fill="#4a525a"/><circle cx="24" cy="78" r="9" fill="#101215"/><circle cx="80" cy="78" r="9" fill="#101215"/></svg>',
  J:'<svg class="land-art" viewBox="0 0 100 100"><rect x="5" y="20" width="66" height="56" rx="4" fill="#a7afb5"/><path d="M71 36h16l8 18v22H71Z" fill="#8a949b"/><path d="M16 28l22 18-10 8 24 18M44 26l-8 16 20 6" stroke="#3a4046" stroke-width="5" fill="none"/><path d="M10 48h56" stroke="#c2452d" stroke-width="6"/><circle cx="24" cy="78" r="9" fill="#101215"/><circle cx="80" cy="78" r="9" fill="#101215"/></svg>',
  E:'<svg class="land-art" viewBox="0 0 100 100"><path d="M4 48h92v30H4Z" fill="#0c0d11"/><path d="M12 48c4-16 12-22 38-22s34 6 38 22Z" fill="#caa03a"/><path d="M6 34c12-2 16-14 44-14s32 12 44 14c-10 2-16 8-44 8S16 36 6 34Z" fill="#e9c562"/><path d="M50 20v-10M30 24v-6M70 24v-6" stroke="#e9c562" stroke-width="4"/><path d="M18 52h24v10H18ZM58 52h24v10H58Z" fill="#33414a"/><circle cx="24" cy="80" r="9" fill="#1b1d22" stroke="#8c8f96" stroke-width="3"/><circle cx="76" cy="80" r="9" fill="#1b1d22" stroke="#8c8f96" stroke-width="3"/></svg>',
  T:'<svg class="land-art" viewBox="0 0 100 100"><path d="M20 66v30M80 66v30" stroke="#3a4048" stroke-width="8"/><rect x="2" y="6" width="96" height="62" rx="4" fill="#0b0f16" stroke="#5d6773" stroke-width="4"/><rect x="8" y="12" width="84" height="50" fill="#1e5f92"/><circle cx="50" cy="34" r="13" fill="#f1e3d0"/><path d="M36 30h28v8H36Z" fill="#11151b"/><path d="M28 62c2-18 42-18 44 0Z" fill="#141a22"/><path d="M8 18h84M8 28h84M8 48h84" stroke="#9fdcff" stroke-width="1.5" opacity=".5"/></svg>',
  N:'<svg class="land-art" viewBox="0 0 100 100"><rect x="6" y="36" width="88" height="40" rx="7" fill="#e8edf2"/><path d="M64 40h22l6 16H64Z" fill="#2a3d4c"/><path d="M12 42h44v14H12Z" fill="#c43b3b"/><path d="M30 36V22h16v14M38 22V8" stroke="#8d98a3" stroke-width="5" fill="none"/><path d="M52 10l26-8v24l-26-8Z" fill="#f0b33c"/><circle cx="26" cy="78" r="9" fill="#15181d"/><circle cx="76" cy="78" r="9" fill="#15181d"/></svg>',
  X:'<svg class="land-art" viewBox="0 0 100 100"><path d="M0 0h100v100H0Z" fill="#17131c"/><path d="M10 6c20 10 50 4 78 10M6 40c26 6 60-4 90 6M12 74c30-6 50 6 80-2" stroke="#3b3146" stroke-width="6" fill="none"/></svg>',
  G:'<svg class="land-art" viewBox="0 0 100 100"><g fill="#1d2330" stroke="#5a6680" stroke-width="2"><circle cx="24" cy="30" r="11"/><path d="M8 76c0-34 32-34 32 0Z"/><circle cx="74" cy="28" r="11"/><path d="M58 74c0-34 32-34 32 0Z"/><circle cx="50" cy="44" r="13"/><path d="M30 98c0-42 40-42 40 0Z"/></g><g fill="#ff6a4d"><circle cx="46" cy="43" r="2.4"/><circle cx="55" cy="43" r="2.4"/><circle cx="21" cy="29" r="2"/><circle cx="28" cy="29" r="2"/><circle cx="71" cy="27" r="2"/><circle cx="78" cy="27" r="2"/></g></svg>',
  L:'<svg class="land-art" viewBox="0 0 100 100"><path d="M4 40L50 8l46 32-10 4H14Z" fill="#8a3a2c"/><path d="M18 44h64v46H18Z" fill="#c9a26a"/><path d="M40 52h20v38H40Z" fill="#fff1b8"/><path d="M24 52h10v14H24ZM66 52h10v14H66Z" fill="#fff1b8" opacity=".7"/><path d="M12 90h76v6H12Z" fill="#5d3b28"/></svg>',
  Y:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M-4 60C20 30 40 80 60 48S92 30 104 40" fill="none" stroke="#7df0c8" stroke-width="16" opacity=".28"/><path d="M-4 60C20 30 40 80 60 48S92 30 104 40" fill="none" stroke="#d9fff2" stroke-width="5"/></svg>',
  shade:'<svg class="land-art low" viewBox="0 0 100 100"><path d="M2 2h96v96H2Z" fill="#000" opacity=".62"/><path d="M8 8h84v84H8Z" fill="none" stroke="#ff5a46" stroke-width="3" stroke-dasharray="12 9"/></svg>',
  leaf:'<svg class="leaf" viewBox="0 0 100 100"><path d="M18 78C20 34 52 14 86 16 84 54 60 84 18 78Z" fill="#9fd36a"/><path d="M18 78C38 60 56 44 86 16" stroke="#4d7a2c" stroke-width="4" fill="none"/></svg>',
};
// scene.js 比界面晚下来，用到的时候再去它那里拿，不能一开页就拿
const landPic=k=>LAND_ART[k]||landArt[k]||'';
// 对手的手势，全游戏一样：竖两指斩一条线，攥拳是砸或者推，张开五指是抓是拽，合掌开领域
const handArt=(p=>({
  fist:p('M20 50c-3-12 9-20 16-14 1-10 14-12 18-4 5-6 15-4 16 4 8-3 15 3 14 12v20c0 15-12 24-31 24S20 82 20 68Z','M36 37v15M54 34v17M70 38v14M22 60c12-7 28-7 34 1 4 6 0 12-6 12H38'),
  two:p('M32 52V14c0-8 14-8 14 0v28h4V10c0-8 14-8 14 0v38c10-2 17 4 17 14v8c0 14-10 23-26 23-17 0-27-10-27-25V60c0-6 2-8 4-8Z','M46 42v10M64 48v8M30 64c12-6 26-5 30 3 3 6-1 11-7 11H42'),
  open:p('M26 60V26c0-7 11-7 11 0v18h3V12c0-7 12-7 12 0v32h3V14c0-7 12-7 12 0v34h3V26c0-7 11-7 11 0v40c0 18-12 28-28 28-14 0-22-7-29-18L12 60c-5-8 6-14 11-6Z','M37 44v10M52 44v10M67 48v8'),
  pray:p('M48 6c-8 0-9 8-10 16L30 60 16 78l16 16 16-12ZM52 6c8 0 9 8 10 16l8 38 14 18-16 16-16-12Z','M50 8v74'),
  foot:p('M34 4h28v46c0 10 28 12 28 30v12H26V60c2-18 8-30 8-56Z','M34 74h52M62 40H36'),
  idle:p('M34 8h22v36c0 6 8 8 8 18v18c0 10-6 14-14 14s-14-6-16-14L28 56c-2-8 6-12 6-22Z','M40 60v20M50 62v20')
}))((a,b)=>'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+a+'" fill="#f3d5b5" stroke="#1a1010" stroke-width="6" stroke-linejoin="round"/><path d="'+b+'" fill="none" stroke="#1a1010" stroke-width="4.5" stroke-linecap="round"/></svg>');
// 棋盘底下一行：第几轮、要干成什么，右边挂着这一盘下完要转的小转盘
function goalLine(f){
  const Q=qiOf(f);if(!Q)return '';
  const P=qiPan(f);let a=0;const all=P?sum(P.map(o=>o.k)):0;
  const pie=P?P.filter(o=>o.k>0).map(o=>{const b=a+o.k/all;const pt=q=>{const t=(q-.25)*Math.PI*2;return (50+46*Math.cos(t)).toFixed(1)+' '+(50+46*Math.sin(t)).toFixed(1)};const d='M50 50L'+pt(a)+'A46 46 0 '+(b-a>.5?1:0)+' 1 '+pt(b)+'Z';a=b;return '<path d="'+d+'" fill="'+FILL[o.t]+'" stroke="#0b0e14" stroke-width="2.5"/>'}).join(''):'';
  return '<div class="mapline goal" role="status"><b>'+f.r+'/'+Q.turns+'轮</b><span class="map-hint">'+esc(Q.goal)+'</span>'+(P?'<button type="button" class="coin" data-coin aria-label="下完要转的盘"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#d8b765"/>'+pie+'<circle cx="50" cy="50" r="9" fill="#0b0e14" stroke="#d8b765" stroke-width="3"/></svg></button>':'')+'</div>';
}
const landTile=(f,i)=>(f.land?.[i]?landPic(f.land[i]):'')+(f.qs?.next?.includes?.(i)?landPic('shade'):'')+(f.signs||[]).filter(z=>z.cell===i).map(z=>landPic(z.t)).join('');
function chooseSpawn(id,name,count){
  clearTimeout(timer);
  deck.placing={id,name,count,spots:[]};deck.fold=false;deck.mover='me';if(Glance.slim())deck.aim={id,r:now.c.st.fight.r};deck();
  $('stage').scrollIntoView({block:'start',behavior:'instant'});
}
// 视觉底盘：100 绘图单位对应一格。危险区在头像下面，按键在上面。
const gridN=boardSize*100;
let gridM=600;
const gridPoint=i=>[100*(i%boardSize)+50,100*Math.floor(i/boardSize)+50];
const boardArts={},boardArt=()=>boardArts[boardRows]||=(()=>{
  let lines='',nodes='',edge='';
  const N=gridN,M=boardRows*100;
  for(let i=100;i<N;i+=100)lines+='M'+i+' 0V'+M;
  for(let i=100;i<M;i+=100)lines+='M0 '+i+'H'+N;
  for(let i=0;i<=N;i+=100){
    for(let j=0;j<=M;j+=100){
      nodes+='<g transform="translate('+i+' '+j+')"><path d="M-9 0H9M0 -9V9" stroke="#aed0e5" stroke-width=".9" opacity=".7"/><path d="M0 -3 3 0 0 3 -3 0Z" fill="#dae8f3" stroke="#0e152a"/></g>';
    }
  }
  if(N===M)for(let j=0;j<4;j++){
    edge+='<g transform="rotate('+90*j+' '+N/2+' '+N/2+')">';
    for(let n=50;n<N;n+=100)edge+='<path d="M'+(n-12)+' 0h24m-12 0v4" stroke="#b8c8d3"/>';
    edge+='<path d="M35 -3H-3V35" fill="none" stroke="#ebdebb" stroke-width="2"/><path d="M2 18V2H18ZM-3 -9 3 -3 -3 3 -9 -3Z" fill="#f0dfba"/><path d="M24 1h15M1 24v15" stroke="#e6cea4"/></g>';
  }
  return '<path d="'+lines+'" stroke="#080d17" stroke-width="2" opacity=".52"/><path d="'+lines+'" stroke="#bccde4" stroke-width=".9" opacity=".5"/><rect width="'+N+'" height="'+M+'" stroke="#adbfcc" stroke-opacity=".65" stroke-width="1.2"/>'+nodes+edge;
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
  const key=boardRows+JSON.stringify(danger.map(m=>[m.cell,m.by,m.due===round]));
  if(art.dataset.stamp===key)return;
  art.dataset.stamp=key;
  art.innerHTML='<svg viewBox="0 0 '+gridN+' '+boardRows*100+'" fill="none" aria-hidden="true">'+
    danger.map((m,j)=>craterArt(m,round,j)).join('')+'<g class="street-grid">'+boardArt()+'</g></svg>';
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
// 图上的对手：正常难度写清楚他要干什么、冲着谁，困难只写他的手是什么样
function qiIntent(f,bar,A=qiAims(f)){
  const L=A.map((a,i)=>a?.sign&&f.foes[i]?.hp>0&&{a,u:f.foes[i]}).filter(Boolean);if(!L.length)return;
  const box=document.createElement('div');box.className='aim-sheet';
  box.innerHTML='<style>#pick .aim-sheet{flex:1 0 100%;display:grid;gap:5px;border-top:1px solid #635352;padding-top:7px}#pick .aim-sheet p{display:flex;align-items:center;gap:9px;margin:0;font:600 14px/1.4 system-ui;color:#f4ddd2}#pick .aim-sheet svg{flex:none;width:30px;height:30px}#pick .aim-sheet b{color:#ff9c88;margin-right:6px}</style>'+
    L.map(({a,u})=>'<p>'+handArt[a.sign]+'<span><b>'+esc(u.nm)+'</b>'+(dim(f)?SIGN[a.sign]:esc(a.n)+(a.to?'，冲着'+esc(a.to):'')+(a.cells?.length?'，红格子里的人都会挨着':''))+'</span></p>').join('');
  bar.append(box);
}
function intentPanel(f,bar){
  if(f.qi&&qiOf(f).foe)return qiIntent(f,bar);
  if(dim(f))return qiIntent(f,bar,now.step.plans||[]);
  if(f.foes.every(u=>u.hp<=0||u.veil))return;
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
  </style><button type="button" class="intent-toggle" aria-pressed="${battleHints}">${globalThis.Handy?.duel?'敌情\n'+(battleHints?'':'关'):'敌情 · '+(battleHints?'开':'关')}</button><div class="intent-rail"></div><output aria-live="polite"></output>`;
  bar.append(panel);
  const toggle=panel.querySelector('button'),rail=panel.querySelector('.intent-rail'),note=panel.querySelector('output');
  toggle.onclick=e=>{e.stopPropagation();battleHints=!battleHints;try{localStorage.setItem('duels12-intents',battleHints?'on':'off')}catch{}deck()};
  if(!battleHints){rail.textContent='打开看他们这一轮怎么走';return}
  if(!predictedTurns.has(now.step))predictedTurns.set(now.step,{list:forecastRound(kit(now.c),f),at:0});
  const state=predictedTurns.get(now.step),list=state.list,tight=!!globalThis.Handy?.duel;
  if(tight){const all=sum(list.map(a=>a.hurt||0));toggle.textContent='敌情\n'+(all?'−'+all:'不疼');toggle.classList.toggle('dire',all>=f.hp)}
  if(!list.length){rail.textContent='这一轮他们不会再动了';return}
  const point=j=>[50+100*(j%6),50+100*Math.floor(j/6)];
  const select=i=>{
    state.at=i;
    const action=deck.intent=list[i];
    Array.from(rail.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    const hurt=sum(list.map(a=>a.hurt||0));
    note.textContent=[action.tied?'被束缚，走不动':action.path.length>1?'移动 '+(action.path.length-1)+' 格':action.path.length?'原地':'',action.range,
      hurt?(hurt>=f.hp?'挨上就没命':'大概掉'+hurt+'血'):'', '你现在就结束会是这样，出了招会变'].filter(Boolean).join(' · ');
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
    b.innerHTML='<b>'+(i+1)+'</b>'+esc(a.n)+'<small>'+(tight?[a.hurt?'<mark>−'+a.hurt+'</mark>':'',f.foes.filter(u=>u.hp>0).length>1?esc(a.nm):'',a.to&&a.to!=='你'?'打'+esc(a.to):'',a.range?esc(a.range.replace(/^单体 ?(\d+)格$/,'$1格内一个人')):a.tied?'走不动':''].filter(Boolean).join(' '):esc(a.nm)+(a.to?' → '+esc(a.to):''))+'</small>';
    b.onclick=e=>{e.stopPropagation();if(!grid){deck.fold=false;state.at=i;deck();return}select(i)};
    rail.append(b);
  });
  if(grid&&deck.mover==='me'&&list.some(a=>a.hurt)&&!f.apCharge){
    const help=document.createElement('button');
    help.type='button';help.textContent=tight?'帮我\n躲':'帮我躲';help.style.cssText='grid-column:1;grid-row:2;color:#94eed3;border-color:#468778';
    note.style.gridColumn='2';panel.append(help);
    help.onclick=e=>{
      e.stopPropagation();
      if(!('safe' in state))state.safe=saferStep(kit(now.c),f,list);
      const a=state.safe;
      if(!a){note.textContent='不花行动点走得到的地方，挨打都差不多。';if(tight)say([{t:'这一轮不花行动点躲不掉。'}]);return}
      const tile=grid.querySelectorAll('.square')[a.cell];
      if(!tile?.dataset.step)return;
      tile.style.boxShadow='inset 0 0 0 3px #74ffcf';
      if(!tile.querySelector('.dodge-hint'))tile.insertAdjacentHTML('beforeend','<b class="dodge-hint" style="position:absolute;bottom:2px;left:2px;background:#97f5d4;color:#102621;padding:1px 4px">避</b>');
      note.textContent='点「避」走过去，不花行动点，大概少掉'+a.saved+'血。黑闪和轮末的伤没算在里面。';if(tight)say([{t:'点棋盘上的「避」，能少挨 '+a.saved+'。'}]);
    };
  }
  select(state.at);
  rail.scrollLeft=Math.max(0,rail.children[state.at].offsetLeft-rail.children[0].offsetLeft-10);
}
// 地图开着的时候眼睛旁边那排字收起来了，最要紧的几个写在各人的格子上沿
function tileMood(f,a){
  const u=a.u,own=a.key==='me',t=turfAt(f,u.cell),L=[t&&(t.by==='me')===(a.enemy!==undefined)&&[TURF[t.k].s,TURF[t.k].c],...(own?[]:quirkShow(u,u,f.r,1)),...(own?knackShow(f):a.enemy!==undefined?knackShow(f,u):[]),own&&f.apLoss>0&&['少'+f.apLoss,'#FF9A92'],own&&f.apLoss<0&&['多'+-f.apLoss,'#8FE6A8'],...buffShow((own?f:u).bf).map(o=>[o.s+o.r,o.c])].filter(Boolean).slice(0,3);
  return L.length?'<span class="unit-mood" aria-hidden="true">'+L.map(o=>'<i style="color:'+o[1]+'">'+o[0]+'</i>').join('')+'</span>':'';
}
function showCastZone(o){
  const map=$('stage').querySelector('.tactics');
  if(!map||deck.placing||deck.film)return;
  const intent=deck.intent?{...deck.intent,soon:true}:now.step.plans?.[now.c.st.fight.at]||now.step.plan;
  const preview=o?.zone?.length?o:null;
  const cells=preview?.zone||intent?.zone||[];
  map.querySelectorAll('.square').forEach((tile,i)=>{
    tile.classList.toggle('hostile-zone',!preview&&cells.includes(i));
    tile.classList.toggle('own-zone',!!preview&&cells.includes(i));
  });
  const note=$('pick').querySelector('[data-region]');
  if(note)note.textContent=preview?preview.n+' · '+preview.range+' · '+(isMeteor(preview)?'现在罩着':'打得到')+preview.count+'个人':
    intent?.hunting?intent.nm+' → '+intent.to+' · '+intent.n:intent?.zone?.length?intent.nm+((intent.aim||intent.to)?' → '+(intent.aim||intent.to):'')+' · '+intent.n+(intent.range?' · '+intent.range:'')+(intent.soon?'':' · 下轮'):'暂无攻击范围';
  if(note)note.style.color=preview?'#7fffe8':'#ffac9e';
}
function bindCastZone(button,o){
  if(!o)return;
  const zone=o.zone?.length&&!o.off,G=globalThis.Glance,f=now.c.st.fight;
  const look=()=>{if(zone&&!deck.inspect)showCastZone(o);G?.hover(button,{...o,ink:tint(Math.max(5,o.t||5))},f)};
  const leave=()=>{if(!deck.inspect)showCastZone(G?.item);G?.leave()};
  button.onpointerenter=e=>{if(e.pointerType==='mouse')look()};
  button.onpointerleave=leave;
  button.onfocus=()=>{if(button.matches(':focus-visible'))look()};
  button.onblur=leave;
  if(zone)button.onpointerdown=()=>showCastZone(o);
}
// 手指点的那一下先看介绍，再点同一张才真出招。鼠标和键盘不用，移上去就看得到
let touched='mouse';
const firstTap=(e,id)=>!!globalThis.Glance&&touched!=='mouse'&&e.detail>0&&Glance.armed!==id;
function lookAt(button,o){
  const f=now.c.st.fight;
  if(o.op&&!o.off)return OpUI.start(o);
  if(Glance.slim()){
    // 召唤、挪东西这种要选落点的牌，点牌的同时就把能选的格子亮出来
    const spots=o.off||o.risk||o.ap?.charge?null:o.qi&&o.cells?.length>1?{count:1,cells:o.cells}:o.summon&&!o.fuseAsk&&!o.ask?{count:o.summon}:null;
    if(!spots&&!deck.placing)return aimOn(button,o,f);
    deck.placing=spots&&{id:o.id,name:o.n,spots:[],...spots};deck.fold=false;deck.mover='me';deck.aim={id:o.id,r:f.r};return deck();
  }
  Glance.arm(button,{...o,ink:tint(Math.max(5,o.t||5))},f,()=>showCastZone());
  showCastZone(o.off?null:o);
}
/* ---------- 瞄准：手机上打仗，点了牌就在棋盘上比划 ---------- */
// 够得着的格子描淡边，打得到的格子亮起来，够不着的时候给「站到这儿就打得到」的格子画圈。点他就出招，点别人先换人瞄，点格子照样走过去，走完这一招还选着
const TOO_FAR=/^(还差|隔得太近|让东西挡住)/;
function aimOn(button,o,f){
  const far=TOO_FAR.test(o.off||''),stand=far&&o.pet==null&&o.span?now.step.pick.filter(q=>q.walk==='me'&&q.cell!=null&&inSpan(f,o.span,q.cell,aimAt(f).cell)):[],least=Math.min(...stand.map(q=>q.steps)),spot=stand.filter(q=>q.steps===least).map(q=>q.cell),who=aimAt(f).nm,odds=/^(?:胜|对抗)(\d+%)$/.exec(o.tag||'')?.[1];
  const hint=o.off?{no:1,t:far?o.off+'，'+(spot.length?least>1?'走'+least+'步到带圈的格子就打得到':'点带圈的格子走过去':'这一轮走不到'):'现在用不了，'+o.off}:o.risk?{no:1,t:'它上场会先打你，再点一下才真叫'}:o.span&&o.base!==0&&o.zone?.length?{t:(o.span[0]==='global'?'点「出招」，'+(odds?'跟他的领域对上，有'+odds+'能赢':'谁都躲不掉'):'点'+who+'出招')+(o.count>1&&!odds?'，打得到'+o.count+'个人':'')}:null;
  deck.aim={id:o.id,pet:o.pet,r:f.r};if(o.risk)deck.sure=o.id;
  // 追加施法跟着这张牌走，点一下多花一点行动点，点数不够了就回到不加。不打了也就不加了
  const now0=deck.ritual||0,can=r=>r<AP_RITUAL.length&&o.ap.cost+r<=apLeft(f),rit=o.ap?.boost&&(now0||can(1))?{on:now0>0,n:now0?AP_RITUAL[now0]+' +'+now0+'点':'追加施法',go(){deck.ritual=can(now0+1)?now0+1:0;deck.aim={id:o.id,pet:o.pet,r:f.r};deck()}}:null;
  Glance.arm(button,{...o,hint,rit,ink:tint(Math.max(5,o.t||5))},f,()=>{deck.aim=null;if(deck.ritual){deck.ritual=0;return deck()}aimPaint();showCastZone()});
  showCastZone(o.off?null:o);aimPaint(o,f,spot);
}
// 正在选落点：说明照样铺着，右边只留一个取消
function spotOn(button,o,f){
  const p=deck.placing,t=p.count===2?(p.spots.length?'再点一格放黑的':'先点一格放白的'):'点一个亮着的格子';
  deck.aim={id:o.id,r:f.r};Glance.arm(button,{...o,hint:{t,alone:1},ink:tint(Math.max(5,o.t||5))},f,()=>{deck.aim=deck.placing=null;deck()});
}
function aimPaint(o,f,spot=[]){
  const map=$('stage').querySelector('.tactics');if(!map)return;map.classList.toggle('aiming',!!o);
  const from=o?.from??(o?.pet!=null?f.pals[o.pet].cell:f?.cell),on=o?.span&&o.span[0]!=='global';
  map.querySelectorAll('.square').forEach((q,i)=>{q.classList.toggle('reach',!!on&&i!==from&&inSpan(f,o.span,from,i));q.classList.toggle('stand',spot.includes(i));if(o)q.classList.remove('hostile-zone')});
}
// 换了目标、走了一步，牌重铺过，把刚才那一招再选上
function reAim(){
  if(deck.op)return OpUI.sync();
  OpUI.again();if(deck.op)return;
  const a=deck.aim,f=now.c.st?.fight;if(!a)return;deck.aim=null;
  if(phase!=='pick'||now.step?.key!=='act'||a.r!==f.r||deck.placing&&deck.placing.id!==a.id||deck.film||!Glance.slim())return;
  const o=now.step.pick.find(q=>q.id===a.id);if(!o||o.off&&!TOO_FAR.test(o.off))return;
  const b=a.pet!=null?[...document.querySelectorAll('#pick .pet-act')].find(x=>x.dataset.command===a.id):[...document.querySelectorAll('#pick .deck [data-i]')].find(x=>now.step.pick[x.dataset.i]===o);
  if(b)(deck.placing?spotOn:aimOn)(b,asCast(o),f);
}
function aimTap(b){
  const f=now.c.st.fight,o=Glance.item;if(!deck.aim||!o)return false;
  if(b.dataset.target!==undefined){const i=+b.dataset.target;if(i!==f.at)aimAtFoe(i);else if(!Glance.fire())Glance.nudge();return true}
  if(b.dataset.step)return false;
  if(b.dataset.mover==='me'&&!o.span&&Glance.fire())return true;
  Glance.drop();return true;
}
// 选了追加施法的时候，卡上的数、点数和说明都跟着变
function asCast(o){
  const extra=o.ap?.boost?deck.ritual||0:0;
  return extra?{...o,n:o.chantBlue&&extra>=2?'苍·最大输出':o.n,val:o.ap.values[extra],points:o.ap.cost+extra,off:o.off||(o.ap.cost+extra>apLeft(now.c.st.fight)?'差'+(o.ap.cost+extra-apLeft(now.c.st.fight))+'点':'')}:o;
}
function fieldBoard(f) {
  const box=$('stage');
  let map=box.querySelector('.tactics');
  if (!map) { map=document.createElement('section');map.className='tactics';map.setAttribute('aria-label','战场地图'); }
  box.append(map);
  map.onclick=e=>{
    if(phase!=='pick')return;
    if(deck.film)return Picker.tap(e);
    if (now.step?.key==='act' && e.target.closest('.tactics')) {
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(deck.aim&&!deck.placing&&aimTap(b))return;
    if(b.hasAttribute('data-coin'))return say(qiPan(f).filter(o=>o.k>0).map(o=>({t:o.n+'，十二格里占'+o.k+'格。',k:o.bad?'foe':''})));
    if(deck.placing){
      const pick=deck.placing;
      if(b.hasAttribute('data-cancelspawn')){deck.aim=deck.placing=null;return deck()}
      if(b.dataset.spawn===undefined)return;
      const cell=+b.dataset.spawn;
      if(!(pick.cells||summonSlots(f)).includes(cell))return;
      if(pick.cells){deck.placing=null;return choose(pick.id+'@'+f.at+'@0@'+cell)}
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
  const moves=now.step.pick.filter(o=>o.walk===chosen.key),steps=moves.filter(o=>!o.order&&(chosen.u.id==='k_ox'||o.steps===1)),order=moves.find(o=>o.order);
  const friends=all.filter(a=>a.enemy===undefined&&a.kid===undefined&&a.key!=='wild');
  const allowance=walkAllowance(f,chosen.u);
  const isOx=chosen.u.id==='k_ox';
  const chargeCard=isOx&&now.step.pick.find(o=>o.pet===chosen.pal&&o.n==='直撞');
  const showPower=chargeCard&&!chosen.u.stay&&f.q.includes(chosen.key)&&!(chosen.u.cd[chargeCard.move]>0);
  const free=stepsLeft(f,chosen.u),hint=pinnedHere(f,chosen.u)?'被捆住了，走不了':!allowance?'这一轮不能再走了':!steps.length?'身边没有空格子':isOx?(steps[0].ap.cost?'再跑一次花1点行动点':'沿着一条直线跑，不花行动点'):free?'还能走'+free+'步':'再走一步花1点行动点';
  const danger=f.meteors||[],warnings=danger.map(m=>(m.by==='foe'?'敌':'我')+(m.vent?'·'+m.o.n+' ':'·陨 ')+(m.due===f.r?'本':'下')+'轮末').join('　');
  const placing=deck.placing,slots=placing?placing.cells||summonSlots(f):[];
  map.classList.toggle('placing',!!placing);
  const showGrid=placing||!deck.fold||danger.length;
  paintBattleTiles(box,showGrid,danger,f.r);
  const tiles=battleTiles.map(i=>{
    const a=all.find(t=>t.u.cell===i&&!t.u.veil),step=steps.find(t=>t.cell===i),land=landTile(f,i);
    if(placing?.cells&&slots.includes(i))return '<button type="button" class="square summon-spot" data-spawn="'+i+'" aria-label="'+esc(placing.name)+cellName(i)+'">'+land+gateGlyph+'<i>选</i></button>';
    if(!a&&placing){
      const ok=slots.includes(i),marked=placing.spots.includes(i);
      return '<button type="button" class="square '+(ok?'summon-spot':'')+(marked?' chosen-spot':'')+'" '+(ok?'data-spawn="'+i+'"':'disabled')+' aria-label="'+(marked?'撤销白犬落点':ok?'召唤到':'空地')+cellName(i)+'">'+(ok?gateGlyph+'<i>'+(marked?'白犬':'召')+'</i>':'')+'</button>';
    }
    if(!a&&isOx&&step){
      const ray=showPower&&oxLine(f,chosen.u,goal,i);
      const power=ray?.cells?.length?oxFactor(ray.cells.length):'';
      const fee=step.ap.cost?'花1点行动点跑到':'跑到';
      return '<button type="button" class="square walk ox-move'+(power?' lined':'')+(power==='×4'?' full-run':'')+'" data-step="'+step.id+'" aria-label="'+fee+cellName(i)+(power?'，直撞'+power:'')+'"><span>'+(power||'•')+'</span></button>';
    }
    if(!a&&land&&!step)return '<button type="button" class="square" disabled aria-label="'+LAND[f.land?.[i]]?.n+cellName(i)+'">'+land+'</button>';
    if(!a)return '<button type="button" class="square '+(step?step.ap.cost?'walk dash':'walk':'')+'" '+(step?'data-step="'+step.id+'"':'disabled')+' aria-label="'+(step?step.ap.cost?'花1点行动点走到':'走到':'空地')+cellName(i)+'">'+land+(step?step.ap.cost?'<b>−1</b>':step.steps===1?stepGlyph(chosen.u.cell,i):'<small>'+step.steps+'</small>':'')+'</button>';
    const u=a.u,enemy=a.enemy!==undefined,hero=a.key==='me',active=enemy?f.at===a.enemy:a===chosen;
    const title=esc(a.name),kind=hero?'hero':enemy?'hostile':a.key==='wild'?'wild':'friend';
    const attr=placing||a.kid!==undefined?'disabled':enemy?'data-target="'+a.enemy+'"':a.key==='wild'?'disabled':'data-mover="'+a.key+'"';
    return '<button type="button" class="square '+kind+(active?' marked':'')+'" '+attr+' aria-pressed="'+active+'" aria-label="'+title+' '+cellName(i)+' '+(enemy?'选为目标':'调位')+'" title="'+title+'">'+
      (active?markerGlyph:'')+tileMood(f,a)+'<span class="unit-tag">'+title+'<s style="--life:'+Math.max(0,Math.min(100,100*u.hp/u.hpM))+'%"></s></span></button>';
  }).join('');
  map.innerHTML=`<style>
  #stage .square .land-art{position:absolute;left:4%;top:-14%;width:92%;height:108%;z-index:1;filter:drop-shadow(0 4px 3px #0009)}
  #stage .square .land-art.low{top:0;height:100%;filter:none;opacity:.92}
  #stage .square .leaf{position:absolute;width:46%;left:27%;top:27%;z-index:2;filter:drop-shadow(0 2px 2px #000b);animation:leaf-turn .5s ease-out both}
  #stage.hardest .square .leaf{animation:leaf-turn .5s ease-out both,leaf-gone .4s 1.1s forwards}
  @keyframes leaf-turn{from{transform:rotateY(180deg) rotate(-30deg);opacity:0}to{transform:none;opacity:1}}
  @keyframes leaf-gone{to{opacity:0}}
  #duo .unit.unseen{opacity:0!important;pointer-events:none}
  #duo .unit.kid{pointer-events:none}#duo .unit.kid.ghost{opacity:.72;filter:saturate(.2) brightness(1.5)}#duo .unit.kid.asleep:not(:has(.looks)) .lid{scale:1 .12;transform-origin:50% 50%}#duo .unit.kid.down{filter:grayscale(.85) brightness(.75);rotate:82deg}#duo .unit.kid.down .cap{display:none}
  #stage .mapline.goal{font-size:14px;gap:10px;min-height:40px;padding:2px 6px 2px 10px}
  #stage .mapline.goal b{flex:none;color:#ffd98a;font-weight:800}
  #stage .mapline.goal .map-hint{color:#eef2f6;font-weight:600;white-space:normal;line-height:1.25}
  #stage .mapline .coin{flex:none;margin:-10px 0 -10px auto;width:52px;height:52px;border-radius:50%;pointer-events:auto;padding:0;background:none;border:0;filter:drop-shadow(0 2px 4px #000)}
  #stage .coin svg{width:100%;height:100%;display:block}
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
  #stage .board-ink{display:none;position:absolute;z-index:1;pointer-events:none;top:calc(var(--board-top) + 21.5px);left:calc(var(--board-left) - 1.5px);width:calc(var(--board-size) + 3px);height:calc(var(--board-tall) + 3px);background:linear-gradient(#08122149,#07122026,#090f202f);box-shadow:0 0 0 5px #08121a96,0 0 0 6px #b7c4bd36,0 10px 30px #0006}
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
  #stage .squares .square.aimed{background-image:repeating-linear-gradient(135deg,#ff4a4a3d 0 4px,#8c14142e 4px 10px);box-shadow:inset 0 0 0 2px #ff6558c9}
  #stage .square .hand{position:absolute;z-index:6;right:-5%;top:-16%;width:46%;aspect-ratio:1;padding:3px;border-radius:50%;background:#2a0f12ee;border:2px solid #ff8a76}
  #stage .square .hand svg{display:block;width:100%;height:100%}
  #stage .squares .square.reach{background-image:linear-gradient(#24d6b326,#24d6b326);box-shadow:inset 0 0 0 1px #63f7db6e}
  #stage .square.stand::before{content:'';position:absolute;inset:23%;border-radius:50%;border:2.5px solid #ffe08a;background:#ffe08a26;box-shadow:0 0 0 1.5px #000a,0 0 10px #ffcf5a99;pointer-events:none}
  #stage .aiming .square.walk:not(.stand):not(.reach){opacity:.5}#stage .aiming .square .land.mint{display:none}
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
  #stage .unit-mood{position:absolute;top:1px;left:1px;right:1px;display:flex;flex-wrap:wrap;gap:1px;pointer-events:none;z-index:2}
  #stage .square.friend .unit-mood{left:auto;justify-content:flex-end}
  #stage .unit-mood i{font:700 clamp(9px,2.7cqw,12px)/1.35 system-ui;padding:0 3px;border-radius:2px;background:#090c14e0}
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
  #pick.moves .pet-panel button{container-type:normal}
  #pick.moves .pet-title button{width:auto;white-space:nowrap;font-size:13px;padding:7px;border:1px solid #478e80;background:#142326;color:#cff8eb}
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
  #pick.moves .pet-buttons button[aria-disabled]{opacity:1;background:#192126;border-color:#35494e}
  #pick.moves .pet-buttons button b{font:600 15px/22px system-ui;white-space:normal}
  #pick.moves .pet-buttons button small{font:12px/18px system-ui;color:#a2e0d2;white-space:normal}
  #pick.moves .pet-buttons button[aria-disabled] small{color:#f6b89d}

  #pick.moves .deck button[aria-pressed=true].placing-card{outline:2px solid #74fcd1;outline-offset:-2px}
  </style>
  <div class="mapline" role="status"><span class="map-unit"><span>${esc(chosen.name)}</span></span><span class="map-hint">${hint}</span><strong>${goal.veil?esc(goal.nm)+' · 看不见他在哪':`${esc(goal.nm)} · ${rangeName(chosen.u,goal)} ${cellGap(chosen.u.cell,goal.cell)}格`}</strong><button type="button" data-fold ${danger.length?'hidden':''}>${deck.fold?'展开地图':'收起地图'}</button></div>`+
    (showGrid?'<div class="squares" style="grid-row:2">'+tiles+'</div>':'');
  if(deck.film){Picker.board(map);return form()}
  if(qiOf(f)&&!placing)map.querySelector('.mapline').outerHTML=goalLine(f);
  if(f.qi&&showGrid&&!placing){
    const sq=map.querySelectorAll('.square');
    qiAims(f).forEach((a,i)=>{
      if(!a)return;const u=f.foes[i];
      if(!dim(f)){for(const c of a.cells||[])sq[c]?.classList.add('aimed');if(a.go!==undefined&&a.go!==u.cell)sq[a.go]?.insertAdjacentHTML('beforeend','<span class="land red">到</span>')}
      if(!u.veil)sq[u.cell]?.insertAdjacentHTML('beforeend','<span class="hand">'+handArt[a.sign]+'</span>');
    });
  }
  box.classList.toggle('hardest',dim(f));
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
    const intent=qiOf(f)?.foe||dim(f)?null:now.step.plans?.[f.at]||now.step.plan;
    if((intent?.zone?.length||intent?.hunting)&&intent.to){
      const unit=all.find(a=>a.u.cell===intent.aimCell);
      if(unit&&(intent.hunting||intent.zone.includes(unit.u.cell)))markLanding(unit.u.cell,'red',goal.regrow?'追':'靶','瞄着 · '+(intent.aim||intent.to));
    }
    if(intent?.step!=null)markLanding(intent.step,'red','敌','他待会儿站这里 · '+intent.nm);
    for(const a of friends.filter(a=>a.pal!=null&&SK[a.u.id])){
      const ready=f.q.includes(a.key),can=now.step.pick.some(o=>o.pet===a.pal&&!o.off);
      const status=ready?(can?'可':'待'):'已';
      markLanding(a.u.cell,can?'ready':'spent',status,ready?(can?'可以出招':'现在没有能用的招'):'这一轮出过手了');
    }
    if(!placing&&goal.regrow&&chosen.u.id==='k_hare'){
      const lures=hareLures(kit(now.c),f,chosen.pal,steps);
      for(const cell of lures)markLanding(cell,'lure','引','走到这里，能把魔虚罗引到边上');
      if(lures.length)map.querySelector('.map-hint').textContent='点「引」把它引到边上';
    }
    const bull=chosen.pal==null?null:now.step.pick.find(o=>o.pet===chosen.pal&&o.n==='直撞'&&!o.off);
    if(bull){
      if(bull.setup!=null)markLanding(bull.setup,'ox','起','它先走到这里，再直着撞过去');
      for(const j of bull.line)squares[j].classList.add('charge-track');
    }
    const near=bull||isOx?[]:chosen.key==='me'?now.step.pick.filter(o=>o.pet==null&&o.near!=null).map(o=>o.near):
      now.step.pick.filter(o=>o.pet===chosen.pal&&!o.off&&o.step!=null).map(o=>o.step);
    for(const cell of new Set(near))markLanding(cell,'mint','近','贴上去打要站这里 · '+chosen.name);
  }
  let control=$('pick').querySelector('.unit-order');
  if(!control){control=document.createElement('div');control.className='unit-order';$('pick').querySelector('.deck').before(control)}
  control.hidden=friends.length<2;
  if(placing)control.hidden=true;
  if(!control.hidden){
    control.innerHTML='<label>动谁 <select aria-label="挑现在动谁">'+friends.map(a=>'<option value="'+a.key+'"'+(a.key===chosen.key?' selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></label>'+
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
      const label=list.map(m=>(m.by==='foe'?'敌方':'我方')+(m.vent?m.o.n:'陨')+(m.cell===i?'中心':'范围')+(m.due===f.r?' 本轮末':' 下轮末')).join('、');
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+label);
      b.title=label;
      if(center){b.classList.add('center');b.insertAdjacentHTML('beforeend','<b class="rockmark">'+list.filter(m=>m.cell===i).map(m=>!m.vent?'陨':m.o.n==='火山口'?'火':m.o.n[0]).join('/')+'</b>')}
    });
  }
  if(placing){
    const name=placing.count===2?(placing.spots.length?'玉犬·黑':'玉犬·白'):placing.name;
    map.querySelector('.mapline').innerHTML='<span class="map-unit"><span>'+esc(name)+'</span></span><strong>'+(placing.cells?'点亮着的格子':'点「召」落位 · '+(slots.length-placing.spots.length)+'格')+'</strong><button data-cancelspawn type="button">取消</button>';
  }
  form();
}

function deck() {
  globalThis.Glance?.shut(); globalThis.Handy?.loose(); queueMicrotask(() => { globalThis.Handy?.tidy(deck); reAim(); });
  delete deck.intent;
  deck.sure = '';
  if(now.c.st.fight.chooseRecall){
    const f=now.c.st.fight,K=kit(now.c),box=$('pick');
    deck.mover='me';deck.placing=null;deck.inspect=false;deck.fold=false;arms.tab=3;
    fieldBoard(f);
    box.innerHTML='<p>养着它们要'+shadowBill(K,f)+'咒力，只剩'+f.ce+'了。挑一只收回去，不花行动点。</p><div class="recall-list" style="display:grid;grid-template-columns:1fr 1fr;gap:6px"></div><button data-all class="all">后面都替我打完</button>';
    now.step.pick.forEach((o,i)=>{
      const btn=document.createElement('button');
      const saved=shadowBill(K,f)-shadowBill(K,f,o.recall);
      btn.textContent=o.n+' · 省'+saved;btn.style.cssText='min-height:46px;color:white;background:#302837';
      btn.onclick=e=>{e.stopPropagation();choose(o.id)};
      box.querySelector('.recall-list').append(btn);
    });
    return;
  }
  if(deck.film){fieldBoard(now.c.st.fight);return Picker.panel($('pick'))}
  const more = (now.c.arts || []).map(artById), short = a => a.s && a.s.length < a.n.length ? a.s : a.n, beasts = hasArt(now.c, 'shadow'), names = [more.length ? short(now.c.art) : TABS[0], ...TABS.slice(1, 3), beasts ? '式神' + packSeats(now.c.st.fight) : TABS[3], TABS[4], ...more.map(short), '束缚', '场上'], VT = 5 + more.length, order = beasts ? [VT + 1, 0, 3, ...more.map((_, k) => 5 + k), 4, 1, 2, VT] : [VT + 1, 0, ...more.map((_, k) => 5 + k), 4, 1, 2, 3, VT];
  const f = now.c.st.fight, cards = now.step.pick.map((o, i) => {
    const extra = o.ap.boost ? deck.ritual || 0 : 0, points = o.ap.cost + extra;
    return { ...o, ...(o.qi ? { g: names.length - 1 } : {}), i, extra, points, ...(o.chantBlue && extra>=2?{s:'苍·最大输出',tag:'牵引'}:{}), off:o.off || (extra && points > apLeft(f) ? '差' + (points-apLeft(f)) + '点' : ''),
      val: extra ? o.ap.values[extra] : o.val };
  }).filter(o => !o.pass && !o.walk && o.pet==null && !o.setting);
  const domains=cards.filter(o=>o.domainPower), power=deck.domainPower ||= {};
  const L=cards.filter(o=>!o.domainPower || o.domainPower===(domains.some(t=>t.g===o.g && t.domainPower===power[o.g]) ? power[o.g] : 1)), G = names.map((_, g) => L.filter(o => o.g === g)), pages=order.filter(g=>G[g].length || arms.seen?.has(g)), many=pages.length>1;
  if (!pages.includes(arms.tab)) arms.tab=pages[0]??0;
  // 有急事的那一页点个小点：快不行了或者脑子烧坏了去辅助，黑闪打得出来了去拳脚，刚解锁了去术式，调理好了也去术式
  const red = geared(f) > 0, on = red || hasArt(now.c, 'amber') && f.amber > 0 && !f.burn, has = (g, k) => G[g].some(o => (o.k === k || o.id === k) && !o.off), dot = names.map((_, g) => has(g, 'fire') ? '#FF8A1E' : has(g, 'scale') ? '#FF3B4E' : f.amber < 3 && has(g, 'amber') ? '#5CEBFF' : g === 1 && has(1, 'flash') || g === 4 && has(4, 'flashg') ? '#FF3B30' : g === 2 && (f.hp < f.hpM * .4 && has(2, 'mend') || has(2, 'fix')) ? '#8CF0B0' : g === 3 && beasts && !packOf(f).length && has(3, 'call') ? '#B9B0F0' : 0);
  // 咒力后面跟着“袋”“命”“造血”的，名字多让出那几个字的位置，不然咒力会折成两行
  const card = o => `<button data-i="${o.i}" class="${o.k === 'vow' ? 'vow ' : ''}${o.off ? 'off' : ['amber', 'scale', 'fire'].includes(o.k) || o.held || o.tie || on && o.val && o.g !== 3 ? 'own' : ''}${arms.fresh.has(o.id) ? ' new' : ''}" style="--n:${[...o.s].reduce((n, x) => n + (x < '\u2000' ? .6 : 1), 0)}${o.pay ? `;--em:${Math.ceil(String(o.cost).length * 7.2 + o.pay.length * 12 + 8)}px` : ''}${{ scale: ';--own:#B8323F', amber: ';--own:#2F7F90', fire: ';--own:#C4600E' }[o.k] || (o.held || o.tie ? ';--own:#4A63D6' : '')}"><span><b>${esc(o.s)}</b>${o.off || !o.cost ? '' : `<em>${o.cost}${o.pay ? `<u>${o.pay}</u>` : ''}</em>`}</span><span>` + (o.off ? `<small>${esc(o.off)}</small>` : `<i style="color:${on && o.val && o.g !== 3 && o.k !== 'amber' ? (red ? '#FF7583' : '#5CEBFF') : tint(Math.max(5, o.t))}">${o.val || o.up || ''}${o.val ? `<sup${o.all ? '>群'+o.count : ' class="one">单'}</sup>` : ''}</i><small>${esc(o.tag)}</small>`) + '</span>' + (o.knack ? `<span class="kn${o.knack.on ? ' on' : ''}"><span>${esc(o.knack.t)}</span>${o.knack.st ? `<u>${o.knack.st.w}${[1, 2, 3].map(i => `<s class="${i <= o.knack.st.n ? 'y' : ''}"></s>`).join('')}</u>` : ''}</span>` : '') + '</button>';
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
  // 选落点的时候少了敌情那一行，高度先按住，不然底下的牌会往上跳
  const held = deck.placing && globalThis.Handy?.duel ? bar.offsetHeight : 0; bar.style.minHeight = held ? held + 'px' : '';
  const left = apLeft(f), max = f.apMax || 6, go = (fieldUnits(f).find(a => a.key === deck.mover) || { u: f }).u, goMax = go.id === 'k_ox' ? 1 : strideCap(f, go), goLeft = go.id === 'k_ox' ? +(go.movedRound !== f.r) : pinnedHere(f, go) ? 0 : stepsLeft(f, go), bar6 = (n, k, on) => Array.from({ length: n }, (_, i) => '<i style="width:7px;height:13px;transform:skew(-12deg);background:' + (i < k ? on : '#514744') + '"></i>').join(''); if (f.apCharge || deck.ritual && !globalThis.Handy?.duel) bar.dataset.tip = 1; else delete bar.dataset.tip;
  bar.innerHTML = '<strong style="color:#E4D5FF">行动 ' + left + '/' + max + '</strong><span aria-hidden="true" style="display:flex;gap:3px">' +
    bar6(max, left, '#edd09b') +
    '</span><strong class="go" style="margin-left:5px;color:#9BE7FF">移动 ' + goLeft + '/' + goMax + '</strong><span aria-hidden="true" style="display:flex;gap:3px">' + bar6(goMax, goLeft, '#6FD8F5') +
    '</span><select aria-label="追加施法" style="background:#201E2C;color:#E4D5FF;border:1px solid #62567F;border-radius:4px;min-height:34px;font-size:13px">' +
    AP_RITUAL.map((n,i) => '<option value="' + i + '"' + (i === deck.ritual ? ' selected' : '') + '>' + n + (i ? ' +' + i + '点' : '施法') + '</option>').join('') +
    '</select><button type="button" data-endturn style="margin-left:auto;width:auto;padding:6px 9px;min-height:34px;color:#E4D5FF;border-color:#655578">结束 · 留1</button>' +
    '<div style="flex-basis:100%;color:#BAAFD2;font-size:12px">' +
    (f.apCharge ? '正攒着力气，再点一次这一招就放出来，换别的招就白攒了' :
    deck.ritual ? '术式重' + Math.round((AP_GAIN[deck.ritual]-1)*100) + '%，紫色的数字把多花的也算进去了' :
    '红格是要挨打的地方，点「看范围」先比划一下，不花行动点') + '</div>' + (t => t ? '<div class="ground-note" style="flex-basis:100%;color:#cfcbd8;font-size:12px;line-height:1.55">' + t + '</div>' : '')(GROUND.note(f));
  if (hasArt(now.c,'infinity')) {
    const n = f.mk?.infinity || 0, badge = document.createElement('div'); badge.className = 'mks';
    badge.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;flex-basis:100%;align-items:center;font-size:12px;color:#ddd';
    const chip = (label,color) => {
      const el = document.createElement('span');
      el.style.cssText='padding:3px 7px;border:1px solid '+color+'66;border-radius:5px;background:'+color+'13;color:'+color;
      el.textContent=label; badge.append(el);
    };
    chip(f.burn?'熔断中':wallUp(f)?'不可侵 · 每轮 '+holdCost(now.c):'不可侵没开',wallUp(f)?'#9FC9FF':'#B8B5C4');
    if(L.some(o=>o.chantBlue))chip(deck.ritual>=2?'苍 · 最大输出':'苍 · 咏唱就是最大输出','#94cbff');
    if (f.blue && !f.burn) chip('附拳 +50%','#99CFFF');
    if (owns(now.c,'rev')) {
      chip((n===2 || n===1 && (f.lastColor??f.mkLast)==='苍'?'● ':'○ ')+'苍','#83BDFF');
      chip((n===2 || n===1 && (f.lastColor??f.mkLast)==='赫'?'● ':'○ ')+'赫','#FF909A');
      chip(n?'茈 +'+n*22+'%':'茈 · 基础','#D3ACFF');
    }
    if (L.some(o=>o.id==='domain+' || o.id==='open+')) {
      const note = document.createElement('small');
      note.textContent='多灌的咒力只管领域对上的时候更容易赢，伤害不变';
      note.style.cssText='color:#c5c2d7;font-size:12px;white-space:normal';
      badge.append(note);
    }
    bar.append(badge);
  }
  if (!now.c.st.sim) { markTurn(f, now.c); const n = backLeft(now.c), can = !!backTo(now.c); if (backMax(now.c)) { bar.insertAdjacentHTML('beforeend', `<button type="button" data-back ${n < 1 || !can ? 'disabled' : ''} style="width:auto;padding:6px 9px;min-height:34px;color:#ffe3a6;border:1px solid #7a6536;border-radius:6px;background:#2a2417">倒回这一轮 · ${n}</button>`); bar.querySelector('[data-back]').onclick = e => { e.stopPropagation(); backTurn(); }; } }
  box.querySelector('[data-all]').hidden = isHard(now.c); $('go').style.visibility = isHard(now.c) ? 'hidden' : '';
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
      const more=Math.round((wheelRage(unit)-1)*100);
      const target=now.step.plans?.[f.at]||now.step.plan;
      const prey=target?.aim||target?.to;
      const tied=pinnedHere(f,unit)?'束缚还剩'+(unit.pinUntil-f.r+1)+'轮 · ':'';
      row.innerHTML='<b>'+esc(target?.tied?'够不着'+prey:prey?'追 '+prey:'魔虚罗')+'</b><span>'+esc(tied+(more?'法阵转了'+q.g+'格，出手重'+more+'% · ':'')+(q.l.length?adaptationText(q):hasArt(now.c,'shadow')?'一样近先打脱兔':'什么都还没适应'))+'</span>';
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
      '<p>目标 '+esc(target.nm)+'　距离 '+cellGap(p.cell,target.cell)+'格　'+(count?'可出手 '+count+' 次':'这一轮出过手了')+(p.id==='k_hare'?'　存活 '+p.hares+' 只':'　生命 '+p.hp+'/'+p.hpM)+'</p>'+
      '<div class="pet-buttons">'+commands.map(o=>{
        const ox=o.n==='直撞',charge=o.line.length;
        if(p.id==='k_ox'){
          const move=o.setup!=null?(ox?'先站到位':'先走过去'):'';
          const push=o.push?'顶退'+o.push+'格':'背后没地方退';
          const detail=[move,ox?(charge?'冲'+charge+'格 '+oxFactor(charge):'贴身'):'',push].filter(Boolean).join(' · ');
          const state=o.off||(!o.damage&&o.link?o.link:detail);
          o.tip=[o.link,detail].filter(Boolean).join('，');o.val=o.damage;
          return '<button type="button" class="pet-act" data-command="'+esc(o.id)+'" '+(o.off?'aria-disabled="true"':'')+'><b>'+esc(o.n)+(o.ap.cost&&!o.off?' · 1点':'')+'</b>'+
            (o.off?'':'<span class="forecast">'+o.damage+' 伤害</span>')+'<small>'+esc(state)+'</small></button>';
        }
        const route=ox?(o.nSteps?'先走'+o.nSteps+'格到「起」，':'')+(charge?'直着冲'+charge+'格，重'+oxBonus(charge)+'%':'贴着身撞，没有助跑'):
          p.id==='mahoraga'?(o.nSteps?'先走'+o.nSteps+'格，':'')+(o.wide?'扫身边一圈，打得到'+o.count+'个人':'打身边的一个人'):
          o.nSteps?'先走'+o.nSteps+'格再打':o.near?'贴着身打':o.range+(o.wide?'，打得到'+o.count+'个人':'');
        const effect=p.id==='mahoraga'?({退魔之剑:'带着正能量的一刀，砍在咒灵身上要转一次盘',重拳:'把人打退一格',横扫:'把身边一圈的人全扫一遍，不碰自己人'}[o.n]||''):ox?'先把人引到边上，路上别站人。直着冲满四格有四倍重，捆住了再重三成半':o.n==='甩头'?'最多顶开两格，给下一次直撞留出助跑的地方':
          p.dog&&!p.hun?'黑的白的轮着咬同一个人，重两成':p.hun?'咬血剩一半以下的人，重两成半':
          p.id==='k_nue'?'打在湿透的人身上重四成':p.id==='k_elephant'?'把人浇透，他下一招也轻一些':
          p.id==='k_toad'&&/舌/.test(o.n)?'把人拽过来捆住，护着你':
          p.id==='k_orochi'?'捆到下一轮结束，走不动，下一招只能冲着大蛇去':p.id==='k_hare'?'一只1点血打1下，每一轮结束多出一倍':
          p.id==='k_deer'?'给两格之内的你和伤得最重的队友治伤':p.id==='k_tiger'?'他剩的血越少，咬得越重':'';
        o.tips=[o.link||effect,route];o.tip=o.tips.filter(Boolean).join('，');o.val=o.damage;o.all=o.wide;
        const fee=o.off?'':o.ap.cost?'多走1点':o.nSteps?'白走':'0点';
        return '<button type="button" class="pet-act" data-command="'+esc(o.id)+'" '+(o.off?'aria-disabled="true"':'')+'><b><span class="fee '+(o.ap.cost?'paid':'')+'">'+fee+'</span>'+esc(o.n)+'</b>'+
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
      if(phase!=='pick')return;
      const id=button.dataset.command,cmd=commands.find(o=>o.id===id);
      if(firstTap(e,id))return lookAt(button,cmd);
      if(cmd.off)return;
      if(deck.inspect)return showCastZone(commands.find(o=>o.id===id));
      if(now.step.pick.some(o=>o.id===id&&!o.off))choose(id+'@'+f.at);
    };
    return;
  }
  d.style.minHeight = many ? Math.ceil(Math.max(...G.map(g => g.length)) / (innerWidth < 600 ? 3 : 4)) * 81 - 6 + 'px' : '';
  const page=many?G[arms.tab]:L,tall=page.some(o=>o.knack);
  d.innerHTML=page.map(card).join('');
  if(!page.length)d.innerHTML='<p style="grid-column:1/-1;color:#b4bbcd;padding:12px 0">这一类现在没有招</p>';
  else if(page.every(o=>o.off))d.insertAdjacentHTML('afterbegin','<div role="status" style="grid-column:1/-1;color:#b4bbcd;font-size:12px">这一类的招现在都用不了，点一下看是为什么</div>');
  // 式神那一页头上写：站着几只，这一轮结束要花多少养着，咒力够不够
  if(beasts&&arms.tab===3){
    const K=kit(now.c),n=packHeads(f).length,bill=shadowBill(K,f);
    if(n)d.insertAdjacentHTML('afterbegin','<div role="status" class="keep" style="grid-column:1/-1;color:'+(bill>f.ce?'#FF8A7A':'#b4bbcd')+';font-size:12px;line-height:16px">'+(inDen(f,'shadow')?'领域开着，养着'+two(n)+'只不花咒力':'养着'+two(n)+'只，每一轮花'+bill+'咒力'+(bill>f.ce?'，只剩'+f.ce+'，不够养了':''))+'</div>');
  }
  for (const b of d.querySelectorAll('[data-i]')) {
    const item = L.find(o => o.i === +b.dataset.i);
    bindCastZone(b,item);
    b.style.height = tall ? '96px' : '75px';
    const tag = document.createElement('div');
    tag.style.cssText = 'color:#CEB6FF;font-size:12px;line-height:16px;white-space:nowrap';
    tag.textContent = item.ap.charge ? (item.off ? '共需'+item.ap.full+'点' : '蓄力 '+left+' → '+(item.ap.full-left)+'点') :
      (item.ap.ready ? '释放 ' : '') + item.points + '点' + (isMeteor(item)?' · 下轮末5×5':item.extra ? ' · ' + AP_RITUAL[item.extra] : item.ap.rank ? ' · ' + item.ap.rank : item.span && item.range && !item.all ? ' · ' + item.range : '');
    if(item.all&&item.range&&!item.ap.charge&&!item.extra)tag.textContent=item.points+'点 · '+item.range;
    if(item.ask&&!item.off&&!item.ap.charge)tag.textContent={film:'每8帧1点',out:'1到3点'}[item.ask]||tag.textContent;
    tag.style.fontSize='min(12px, 12cqi)';
    if (item.ap.charge) b.title='这一轮先把行动点放进去，下一轮补够了再放出来，咒力到那时候才扣';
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
function toTab(g) { clearTimeout(timer);deck.aim=null;deck.placing=null;OpUI.stop(); deck.mover='me';arms.tab=g; deck(); }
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
  globalThis.Glance?.shut();if(!String(id).startsWith('walk_'))deck.aim=null;
  deck.placing=null;Picker.leave();OpUI.stop();
  if(now.c.st.fight.chooseRecall&&!now.step.pick.some(o=>o.id===id))return;
  const from = mark(now.c.st.fight); clearTimeout(timer);
  advance('!' + id); last = 'act'; keep(); perform(from, now.c.st.fight.log);
}
// 打到一半要转盘才有结果的事，领域对抗和退魔之剑。两边的眼睛让开，盘立在中间自己转，转完接着演
function bout() {
  clearTimeout(timer); const st = now.step, f = now.c.st.fight; last = 'act'; chained = false; focus = -1; view = (f.log || []).filter(e => e.pend).pop()?.s || null;
  $('blow').className = $('cast').className = ''; segs = slice(st); set('ready'); panel(); paint(now.c); realm(1); draw(); mark1(null); fall(); $('hub').style.color = '';
  $('ask').textContent = st.title; word(st.title, 8); say([{ t: st.ask }]); $('go').style.visibility = ''; $('go').textContent = '转'; timer = setTimeout(() => spin(), 350 * pace());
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
  // 困难里轮到你出招的时候这个按钮是藏起来的，演起来和打完了都要放回来
  $('go').style.visibility = ''; $('go').textContent = '跳过'; $('tell').textContent = '';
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
// 各家术式的招各有各的画面，名字对照在 artfx.js 里，画法在 src/fx/ 里，一家一个文件。扩张术式、极之番、术式反转按是哪家的术式换东西
BYNAME['苍·最大输出'] = BYNAME['苍·牵引'] = 'suck';
const OWN = { ext: 'newtrick', max: 'utmost', rev: 'inverse' };
// 这一场用得着的画面先去下好：两边每个人的招和领域、自己的术式。没下完也照打，那一下先用通用的顶着
function stock(c, f) {
  if (!Parts.web) return; Parts.basic(); for (const id of [c.art?.id, ...(c.arts || [])]) Parts.tech(id);
  if (useArt && !ArtFx.imps && [...f.foes, ...f.pals].some(u => isFiend(u.id) && !faceOf(u.id))) Parts.look('*imps')?.then(ok => { if (ok && arena && now?.c === c) { field.key = ''; gauge(); } });
  for (const o of [...Object.values(kit(c).on), ...f.foes.flatMap(u => foeMoves(c, u)), ...f.pals.flatMap(q => palMoves(c, q))]) {
    const n = o.n0 || o.n; if (o.dom) Parts.den(Realm.OF[n], n); for (const k of [ArtFx.NAME[n], BYNAME[n], RIVAL[n]]) if (k) Parts.look(Array.isArray(k) ? k[0] : k);
  }
}
// 术式定了、走到有背景的事件了，就先把画面去下，真打起来是现成的
function ahead(c) { if (!Parts.web || !Parts.whole()) return; if (S.on) Parts.basic(); for (const id of [c.art?.id, ...(c.arts || [])]) if (id) Parts.tech(id); const at = naraPlace(c); if (MapArt.has(at)) MapArt.get(at); else if (at && !Parts.scenes[at]) Parts.place(at); }
const isPet = id => /^k_/.test(id || ''), actorOf = (f, e) => (e.by === 'pal' ? f.pals : e.by === 'foe' ? f.foes : [])[e.i] || {};
// 相传术式：谁打的就让谁的头像上去；咒言要说哪句、变成什么样
const SELFIE = new Set(['film', 'panel', 'accel', 'edge']), SAY = { 不许动: ['不许动', 'stop'], 爆炸吧: ['爆炸吧', 'bomb'], 飞出去: ['飞出去', 'fly'], 借来的咒言: ['不许动', 'stop'], 咒言: ['不许动', 'stop'] };
const INNATE = new Set(['red', 'purple', 'bind', 'pierce', 'nova', 'arrow', 'sickle']), BLOODY = { max: 'grand', ext: 'grand', rev: 'red' };
// 对手放出来的式神，照着你自己那几只的样子演
const RIVAL = { 玉犬: ['bite', 'w'], '玉犬·浑': ['bite', 'h'], 鵺: ['dive'], 大蛇: ['coil'], 虾蟆: ['tongue'], 贯牛: ['charge', 'k_ox'], 满象: ['flood'], 脱兔: ['hop', 3], 颚吐: ['claw', 'k_agito'], 八种式神: ['hop', 3], 潜影: ['spike'] };
// 这一眼是谁：头像、眼珠颜色、站哪一边
function whoseEye(f, id) { const m = /^e-([fp])(\d+)$/.exec(id), u = m && (m[1] === 'f' ? f.foes : f.pals)[m[2]]; return { id: id === 'e-me' || id === 'e-gap' ? 'me' : id === 'e-w' ? 'mahoraga' : !u ? '' : m[1] === 'f' ? foeFace(u, +m[2]) : petFace(u), c: $(id)?.style.color || '', s: m?.[1] === 'f' ? -1 : 1, gone: id === 'e-gap' }; }
function artShown(f, e, src, dst) {
  if (e.k === 'dark' || e.k === 'dom' || e.vow || e.fx) return null; const n = e.n0 || e.n, me = e.by === 'me', g = me && /^[tug]\d/.test(e.id || '') && now.c.gear?.[+e.id.slice(1)], own = me && !e.hits?.length && (ArtFx.SELF[e.id] || g && ArtFx.HELD[typeOf(g).id]);
  if (!me && n === '贴身' && /^gojo/.test(actorOf(f, e).id || '')) return null;
  const v = own || (e.ar === 'hair' && n === '俯冲' ? 'hairdive' : e.ar === 'mass' && e.id === 'max' ? 'hole' : ArtFx.NAME[n] || g && ArtFx[e.id[0] === 'u' ? 'CRY' : 'GEAR'][typeOf(g).id] || me && !BYNAME[e.n] && OWN[e.id]), [k, o] = Array.isArray(v) ? v : [v];
  return k ? [k, typeof o === 'string' ? o : { a: whoseEye(f, src), b: whoseEye(f, dst), m: e.ar || now.c.art?.id, o, n: e.ate }] : null;
}
function kinShown(f, e, H) {
  const k = BYNAME[e.n], me = e.by === 'me', who = me ? 'me' : actorOf(f, e).id || '', to = H[0]?.i !== undefined ? f.foes[H[0].i]?.id : H[0]?.p !== undefined ? f.pals[H[0].p]?.id : 'me';
  if (!H.length) return me ? e.n === '不可侵' ? ['hold'] : (e.n === '解除不可侵' || e.n === '收起无下限') ? ['hold', 'off'] : e.n === '苍·附拳' ? ['wrap'] : e.n === '一起扑上去' ? ['order'] : e.n === '潜影' ? ['sink', who] : null : e.n === '潜影' ? ['sink', who] : null;
  if (!me && e.n === '赤鳞跃动') return ['gore', who]; if (!isPet(who) && !me && RIVAL[e.n]) return RIVAL[e.n]; if (SELFIE.has(k)) return [k, who]; if (INNATE.has(k)) return [k]; if (k === 'say') return [k, [...SAY[e.n], to]];
  if (!me && /^gojo/.test(who) && e.n === '贴身' || me && e.x?.some(t => t.includes('被苍扯得站不稳'))) return ['blue', who];
  return me && BLOODY[e.id] ? [BLOODY[e.id]] : null;
}
// 剪影只给式神用，别人用同名的招只留下牙印和爪痕
function shownAs(f, e) { const k = BYNAME[e.n], id = actorOf(f, e).id, pet = isPet(id); if (!k) return []; if (k === 'bite') { const nm = e.s.pals?.[e.i]?.nm || ''; return [k, !pet ? 'n' : nm.includes('浑') ? 'h' : nm.includes('白') ? 'w' : 'b']; } if (k === 'claw') return [k, e.n === '雷爪' ? 'k_agito' : pet ? 'k_tiger' : '']; if (k === 'charge') return pet ? [k, e.n === '鹿角' ? 'k_deer' : 'k_ox'] : []; if (k === 'stomp') return pet ? [k, e.n === '蹦压' ? 'k_toad' : 'k_elephant'] : []; if (k === 'hop' && pet) return [k, Math.log2(+(/×(\d+)/.exec(e.s.pals?.[e.i]?.nm || '')?.[1] || 1))]; return pet || ['spike', 'grasp', 'suck', 'ice', 'crush'].includes(k) || e.n === '不知井底' ? [k] : []; }
const LOOK = { rest: 'ward', tick: 'tick' }, PLAIN_LOOK = new Set(['hit', 'cut', 'art', 'ward', 'heal', 'fix', 'rise', 'call', 'tick', 'dark', 'dom']), pace = () => [1, .55, 0][S.spd], FULL = new Set(['rain', 'storm', 'wave', 'sonic', 'fire', 'flood', 'stomp', 'well', 'suck', 'bite', 'claw', 'charge', 'dive', 'coil', 'red', 'purple', 'pierce', 'nova', 'say', 'grand', 'accel', 'film']);
const eyeOf = (by, i) => by === 'me' ? 'e-me' : by === 'wild' ? 'e-w' : (by === 'pal' ? 'e-p' : 'e-f') + i, hitEye = h => h.me ? h.cell === undefined ? 'e-me' : 'e-gap' : h.w ? 'e-w' : h.p !== undefined ? 'e-p' + h.p : 'e-f' + h.i;
// 把 s 里的血量换成 v 里的，用来先演动作后掉血
const oldHp = (s, v) => ({ ...s, hp: v.hp, foes: s.foes.map((u, i) => ({ ...u, hp: v.foes[i].hp })), pals: s.pals.map((p, i) => { const w = v.pals[i]; return { ...p, hp: w && !w.off && !p.off ? w.hp : p.hp }; }), wild: s.wild && { ...s.wild, hp: v.wild?.hp ?? s.wild.hp } });
// 人已经不在那儿了，对手的招照样打在原来那一格上，打中的是残影
function emptySpot(i) {
  const box = $('duo'); if (!$('e-gap')) box.insertAdjacentHTML('beforeend', '<span aria-hidden="true"><i id="e-gap" style="display:block;width:100%;height:100%"></i></span>'); const el = $('e-gap'), dx = (box.clientWidth - 9) / boardSize, dy = (box.clientHeight - 20) / boardSize, w = Math.max(18, Math.min(96, Math.floor(dx * .76), Math.floor(dy - 16)));
  el.style.color = $('e-me').style.color; Object.assign(el.parentElement.style, { position: 'absolute', pointerEvents: 'none', width: w + 'px', height: w + 'px', left: 6 + (i % boardSize + .5) * dx - 1.5 - w / 2 + 'px', top: 23 + (Math.floor(i / boardSize) + .5) * dy - 9 - w / 2 + 'px' });
}
function scene(e) {
  const gone = e.hits?.find(h => h.cell !== undefined); if (gone) emptySpot(gone.cell);
  const c = now.c, f = c.st.fight, H = e.hits || [], me = e.by === 'me', ours = e.by === 'wild' ? H[0]?.i !== undefined : e.by !== 'foe', ids = H.map(hitEye), aside = e.by === 'pal' || e.by === 'foe' && H.length > 0 && !H.some(h => h.me), k = pace() * (aside ? .74 : 1), nm = e.by ? nameOfActor(f, { ...e, mute: 0 }) || '你' : '';
  if (e.from !== undefined) emptySpot(e.from);
  const src = e.from !== undefined ? 'e-gap' : eyeOf(e.by, e.i), dst = ids[0] || (ours ? 'e-f' + e.s.at : 'e-me'), on = (id, n) => { const x = $(id); if (!x) return; x.classList.remove('cast', 'hit', 'numb'); x.getBoundingClientRect(); x.classList.add(n); }, hurt = n => ids.forEach((id, i) => { if (H[i].v) on(id, n || 'hit'); }), later = (fn, ms) => setTimeout(() => { if (phase === 'play' && now?.c === c) fn(); }, ms * k);
  const show = how => { view = e.s; gauge(how || 1); realm(); }, fx = (kind, col, z, ms, L = ids.length ? ids : [dst], x) => L.forEach((id, j) => Fx.play(j && FULL.has(kind) ? 'hit' : kind, src, id, col, j ? z * .85 : z, ms * k, x));
  if (!e.by) { if (e.line) say([{ t: e.line }], 1, 2); } else if (e.k !== 'tick') say([brief(c, e)], 1, 2);
  // 十影宿傩倒下，换回原身：名字砸下来，眼睛睁开，血条灌满
  if (e.k === 'form') {
    const id = 'e-f' + e.i; focus = e.i; view = { ...e.s, foes: e.s.foes.map((u, i) => i === e.i ? { ...u, hp: 0 } : u) }; gauge(); realm(); $('ask').textContent = '十影宿傩倒下了'; word(e.n, 12); unfold('宿傩', e.n, '十影宿傩倒下了'); quake();
    later(() => { $('cast').className = ''; show(); on(id, 'cast'); Fx.play('storm', id, id, '#FF3B30', 1.5, 1000 * k); blow(e.n, 12, 'foe'); quake(); }, 1500); return 2700 * k;
  }
  if(me&&e.n==='潜影'&&e.s.submerged){
    show();blow('潜影',8,'me');$('ask').textContent='潜影 · 本轮免疫';
    return 740*k;
  }
  if (!e.by) { const emerging=view?.submerged&&!e.s.submerged;show(); blow(e.n, 8, ''); (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 60)); return (e.k === 'note' ? 1200 : e.pop?.length ? 900 : emerging ? 620 : 480) * k; }
  // 光是走路：人滑过去就行，不喊名字，也不用等。踩着了火地、撞见了人才多停一会儿让人看清
  if (/^walk/.test(e.id || '') && !H.length) { show(); (e.pop || []).forEach(([id, t]) => pop(id, t, ' trait')); return (e.pop?.length || e.x?.length ? 760 : me ? 260 : 380) * k; }
  focus = ours ? H[0]?.i ?? -1 : e.i ?? -1; if (e.join !== undefined || e.wild || e.call !== undefined) { view = oldHp(e.s, view); field(c, f, view); }
  const v = Math.max(0, ...H.map(h => (h.v || 0) + (h.chase || 0))); $('ask').textContent = nm; word(v ? `${e.n} ${v}` : e.n, e.t);
  const tough = H[0]?.me ? f.hpM : H[0]?.w ? f.wild.hpM : H[0]?.p !== undefined ? f.pals[H[0].p].hpM : f.foes[H[0]?.i ?? 0].hpM, z = Math.min(1.7, .75 + (H[0]?.v || 0) / tough * 2.4), low = e.c || (ours ? '' : '#FF3B30');
  if (e.call !== undefined) { const id = 'e-f' + e.call; blow('魔虚罗', 12, 'foe'); Fx.play('storm', id, id, '#C9CBD6', 1, 800 * k); on(id, 'cast'); quake(); show(); if (e.also === undefined) return 1000 * k;
    // 颚吐跟着出来，人数也喊一声
    const a = 'e-f' + e.also; later(() => { blow('颚吐', 12, 'foe'); Fx.play('storm', a, a, '#FFD95A', 1, 700 * k); on(a, 'cast'); quake(); }, 800); later(() => blow((e.x || []).join('').match(/这下是(.+)$/)?.[1] || '', 13, ''), 1700); return 2600 * k; }
  if (e.wild) { show();shadowArrival(f,'wild',k);later(()=>{blow('魔虚罗',12,'');quake()},600);return 1050*k; }
  // 排好的一整套动作、预定、把人定在画格里，还有收服，各演各的
  const both = (a, b, x) => ({ a: whoseEye(f, a), b: whoseEye(f, b), ...x });
  if (e.film) return Picker.run(e, k, later);
  if (e.op) return OpUI.run(e, k, later);
  if (e.booked) { show(); blow(e.n, 10, 'me up'); on(src, 'cast'); Fx.play('book', src, src, '', 1, 1000 * k, both(src, src, { acts: e.booked })); return 960 * k; }
  if (e.still) { show(); blow(e.n, 4, ''); Fx.play('still', 'e-me', 'e-me', '', 1, 1000 * k, { a: { id: 'me', s: 1 }, b: { id: 'me', c: $('e-me').style.color || '', s: 1 } }); later(() => pop('e-me', '停住了', ' shut'), 260); return 1050 * k; }
  if (e.frozen) { show(); blow(e.n, 10, 'me up'); Fx.play('still', 'e-me', src, '', 1, 1050 * k, both('e-me', src)); on(src, 'numb'); return 1030 * k; }
  if (e.gulp !== undefined) { const id = 'e-f' + e.gulp; view = { ...e.s, foes: e.s.foes.map((u, i) => i === e.gulp ? { ...u, hp: e.was } : u) }; gauge(); blow(e.n, 10, 'me up'); Fx.play('gulp', 'e-me', id, '', 1, 1500 * k, both('e-me', id)); later(() => { view = e.s; gauge(); realm(); pop('e-me', '肚子里多了一只', ' trait'); }, 1080); return 1480 * k; }
  if (e.recalled?.some(j => f.pals[j].jar)) { for (const j of e.recalled) Fx.play('gulp', 'e-me', 'e-p' + j, '', 1, 1400 * k, both('e-me', 'e-p' + j)); later(() => { show(); field(c, f, e.s); }, 980); return 1380 * k; }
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
    const dy=(Math.floor(e.flung/boardSize)-Math.floor(to/boardSize))* (box.clientHeight-20)/boardRows;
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

  if (e.k === 'tick') { (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 200)); if (!e.mum) blow(e.n, e.t, (ours ? 'me' : 'foe') + (e.ms ? ' up' : '')); if (e.from !== undefined) { const face = fu => dress($('e-f' + e.i), foeFace(f.foes[e.i], e.i, { fu })); gauge(); realm(); face(0); later(() => { emptySpot(e.from); fx(e.fx, '', z, e.ms, undefined, { o: e.how }); }, 450); later(() => { show(); face(1); }, 450 + e.ms * .72); return (450 + e.ms) * k; } show(); hurt(); fx(e.fx || 'tick', e.c || (me || e.ms ? '' : '#FF3B30'), z, e.ms || 460, undefined, e.how && { o: e.how }); return (e.ms || 430) * k; }
  // 变身：天先黑下来，雷砸在自己身上，再亮出是第几重
  if (e.form) {
    Fx.play('amber', src, dst, '#5CEBFF', .8 + e.form * .2, 1000 * k); on(src, 'cast'); later(() => { blow(e.n, '#5CEBFF', ''); quake(); }, 160);
    later(() => { show(); on(dst, 'hit'); Fx.play('spark', src, dst, '#5CEBFF', 1, 480 * k); }, 560); return 1200 * k;
  }
  // 有专属画面的招，招名挪到上面去，别压着画面
  const aim = Math.max(0, H.findIndex(h => me ? h.i === e.at : e.by === 'foe' ? e.to === 'w' ? h.w : typeof e.to === 'number' ? h.p === e.to : h.me : 0)), got = x => x && Fx.has(x[0]) ? x : null, kin0 = got(artShown(f, e, src, ids[aim] || dst)), art = typeof kin0?.[1] === 'object' && kin0;
  const self = !ids.length, kin = kin0 || e.k !== 'dark' && e.k !== 'dom' && got(kinShown(f, e, H)), [mine, form2] = kin || !self && e.k !== 'dark' && e.k !== 'dom' && got(shownAs(f, e)) || [], kind = e.fx || (e.id === 'rest' ? 'ward' : mine || LOOK[e.k] || e.k), [run, land] = ArtFx.SHOWN[kind] || SHOWN[kind] || [700, 0];
  Fx.lit = !!e.swath; if (e.swath && k) GROUND.lit($('stage'), e.swath, ours ? low || '#63f7db' : '#FF4A3D', Math.max(620, Math.min(run, 1100)) * k);
  blow(e.n, e.t, (ours ? 'me' : 'foe') + (PLAIN_LOOK.has(kind) ? '' : ' up')); on(src, 'cast'); (e.pop || []).forEach(([id, t]) => later(() => pop(id, t, ' trait'), 430));
  // 第六天魔王把你的好状态吃掉的那一下，冒出一个紫色的欲字
  if ((e.pop || []).some(q => q[1] === '他化自在')) later(() => Fx.play('script', src, ids[aim] || dst, '', z, 1100 * k, { o: ArtFx.NAME['他化自在'][1] }), (run * land + 160) * k);
  // 停在无下限前面的那些招：打不进去，只亮一圈
  const shut = H.filter(h => h.stop && h.cell === undefined).map(hitEye); if (shut.length) later(() => shut.forEach(id => { const m = H.find(h => hitEye(h) === id); Fx.play(m?.miss || m?.me && !e.s.hold ? 'ward' : 'halt', src, id, '', 1, 720 * k); pop(id, m?.miss || '碰不到', ' shut'); }), 260);
  if (shut.length && shut.length === H.length) { if (e.k !== 'tick') Fx.play('hit', src, dst, '#8FB0FF', .45, 420 * k); later(show, 380); return 860 * k; }
  if (['火山口','火砾虫','熔岩掌'].includes(e.n)&&ids.length) volcanoFX(e.n,src,H.filter(h=>!h.stop||h.cell!==undefined).map(hitEye),k); else if (art) { Fx.play(kind, src, ids[aim] || dst, low, z, run * k, form2); ids.forEach((id, j) => { if (j !== aim && !H[j].stop) later(() => Fx.play('hit', id, id, low, z * .8, 460 * k), run * land - 60); }); } else if (e.aid !== undefined) Fx.play('heal', 'e-p' + e.aid, 'e-p' + e.aid, '', 1, 700 * k); else if (self) Fx.play(kind === 'call' ? 'rise' : kind, src, dst, low, z, (kin ? 1000 : 700) * k, form2); else fx(kind, kind === 'red' && e.n === '赫' ? '' : low, z, run, undefined, form2);
  if (e.k === 'dark') later(kokusen, 60);
  if (gone) later(() => pop('e-gap', gone.miss, ' shut'), 420);
  if (e.n === '满象·喷水') fx('wave', '#64D6FF', 1.05, 610);
  for (const h of H) {
    if (h.conduct) later(() => { const eye = hitEye(h); Fx.play('shock',eye,eye,'#6EEBFF',1,400*k); pop(eye,'引雷',' trait'); }, 190);
    if (h.arcFrom) later(() => { const eye = hitEye(h); Fx.play('conduct',hitEye(h.arcFrom),eye,'#70E6FF',1,480*k); pop(eye,'传导',' trait'); }, 265);
  }
  const chase = H.some(h => h.chase), boom = Math.max(0, ...H.map(h => h.boom || 0)), wait = land && (art || !self) ? run * land : v ? 280 : 120;
  later(() => { if (chase) { view = { ...e.s, foes: e.s.foes.map((u, i) => { const d = H.find(h => h.i === i)?.chase; return d ? { ...u, hp: u.hp + d } : u; }) }; gauge(1); realm(); } else show(); hurt(); if (v && (z > 1.25 && e.k !== 'dark' || boom > 2 || kind === 'fire')) quake(); }, wait);
  // 打中之后跟着来的那些：留下的电、追过去的雷、被电麻、碰到你反被电
  let more = wait > 300 ? 260 : 0; const lag = more, V = '#5CEBFF', zapped = H.filter(h => h.zap && h.v).map(hitEye), numb = H.filter(h => h.numb).map(hitEye);
  if (zapped.length) later(() => fx('spark', V, 1, 460, zapped), 340 + more);
  if (chase) { later(() => { fx('chase', V, 1, 420, H.filter(h => h.chase).map(hitEye)); hurt(); show('zap'); }, 520 + more); more += 150; }
  if (e.spill) later(() => { Fx.play('tick', src, dst, '#FFE9A8', .9, 480 * k); on(dst, 'hit'); }, 240);
  if (e.back) { later(() => Fx.play('shock', 'e-me', src, V, 1, 380 * k), 430); more += 60; }
  if (run > 900 && !art) more += run - 900;
  // 扑出去的就是场上那张头像，它离场的这会儿原位空着
  if (mine && flashy() && isPet(actorOf(f, e).id) && ['bite', 'claw', 'charge', 'dive', 'stomp', 'coil'].includes(kind) && form2 !== 'n' && !(kind === 'claw' && !form2)) { const u = $(src)?.parentElement; u?.classList.add('off-seat'); later(() => u?.classList.remove('off-seat'), run * .93); }
  // 玉犬散了一只，另一只当场变成浑
  if (e.x?.some(t => t.includes('变成了玉犬·浑'))) { const D = H.filter(h => h.p !== undefined && f.pals[h.p]?.dog).map(h => h.p).find(i => e.s.pals[i].hp <= 0), m = D === undefined ? -1 : f.pals.findIndex((q, i) => i !== D && q.pair === f.pals[D].pair && q.dog); if (m >= 0) { later(() => { Fx.play('hun', 'e-p' + D, 'e-p' + m, '', 1, 1500 * k); }, 700 + more); later(() => { blow('玉犬·浑', 12, ''); quake(); }, 1420 + more); more += 1500; } }
  if (numb.length) { later(() => { fx('shock', V, 1, 640, numb); numb.forEach(id => on(id, 'numb')); blow(e.x.some(t => t.includes('冻在原地')) ? '冻住' : '电麻', '#5CEBFF', ''); }, 560 + more); more += 360; }
  return (art ? Math.max(run * .95, wait + 480) + more - lag : (v ? 900 : 760) + more) * k;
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
  // 从肚子里吐出来的：黑球落地，摔成一摊黑水，它再从水里站起来
  if (p.jar) { const big = foeGrade(p.jar) > 8; show(); $(id)?.parentElement.animate([{ opacity: 0 }, { opacity: 0 }], ms * .97); Fx.play('spit', 'e-me', id, '', 1, ms, { a: whoseEye(f, 'e-me'), b: whoseEye(f, id), n: foeGrade(p.jar) }); later(() => { blow(p.nm, big ? 12 : 8, 'me up'); if (big) quake(); }, 700); return 1230 * k; }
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
  if (!st) sealTale(); $('go').style.visibility = '';
  set('done'); panel(); paint(c); realm(); fall(); $('ask').textContent = `打了${Math.min(endOf(f), f.r)}轮`; word(c.st.won ? '赢了' : '输了', c.st.won ? 8 : 10); say(c.st.say.slice(f.log.filter(e => e.line).length).slice(-4)); $('go').textContent = st ? st.btn : '看结局';
  if (!c.st.won && !S.auto && backLeft(c, markTurn.k) > 0 && backTo(c)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain again'; b.textContent = `倒回去重打这一轮，还能倒回${'零一两三'[backLeft(c, markTurn.k)]}次`; b.onclick = e => { e.stopPropagation(); backTurn(); }; $('tell').append(b); }
  if (c.st.won && flashy()) burst(c.st.ch[c.st.ch.length - 1].flag ? 12 : 8);
  if (S.auto) timer = setTimeout(press, pause());
}
function fresh() { S.wish = nextWish.take(); S.base = S.hero = null; S.picks = []; S.on = false; S.boon = S.luck = S.plus = undefined; chained = false; redo(); keep(); show(); if (S.auto && phase === 'ready') spin(); }
function begin() {
  // 剧情那一半代码还没到齐就先等着，到了自己接着走。等的时候点了重来就不接了
  const id = S.id, here = () => S.id === id && !S.on && phase === 'end';
  if (!Parts.whole('go', () => { if (here()) begin(); }, p => { if (here()) { $('go').textContent = p < 0 ? '断了，点这里接着下' : `剧情下载中 ${p}%`; } })) return;
  // 同一个角色重走剧情另记一条，上一次的结局还留着
  const again = PAST.some(r => r.id === S.id && (r.b || r.p)); if (again) { S.id = Date.now(); logRun({ id: S.id, h: S.hero, b: null }); }
  // 难度在开始界面挑过了就直接开场。重走一遍的时候重新问
  const G = pickGhosts(PAST, S.id), road = byDay() && roadReady(S.hero); S.base = { ...S.hero, ...(G.length ? { ghosts: G } : {}), ...(road ? { road: 1 } : { web: 0 }), ...(S.hard === undefined || road && again ? {} : { hard: S.hard }) }; S.picks = []; S.on = true; last = ''; chained = false; $('hist').open = false; redo(); card(); }
// 换时间节点：帐整个落下来，写上这一章的名字
function card() {
  advance('go'); last = 'turn'; chained = false; S.base = snap(now.c); S.picks = []; keep(); landed = performance.now();
  // 一件大事刚开了头，自动留一份
  if (now.c.st.rd ? now.c.st.rd.big : now.c.st.i >= 0) stash(1);
  title(now.c.st.say); if (S.auto) timer = setTimeout(press, pause());
}
function title(text) {
  const c = now.c, st = c.st, n = here(c);
  place(); set('card'); panel(); fall(); paint(c);
  big(st.rd ? dayHalf(n.date)[0] : `时间节点 ${st.i + 1} / ${st.path.length}`, chapNow(c).n || n.n || dayHalf(n.date)[1], 8, '');
  $('ask').textContent = '时间来到'; word(st.rd ? n.n ? dayHalf(n.date)[1] : c.branch?.n || '' : n.date, 8); say(text); $('sr').textContent = `${n.date}，${chapNow(c).n || n.n}`; $('go').textContent = now.step.btn; $('hub').style.color = '';
}
function burst(t) { const r = $('rays'); r.style.setProperty('--burst', FILL[t]); r.setAttribute('class', ''); r.getBoundingClientRect(); r.setAttribute('class', 'go'); }
const quake = () => { const g = $('stage'); g.classList.remove('jolt'); g.getBoundingClientRect(); g.classList.add('jolt'); };
function kokusen() { const r = $('rays'), g = $('stage'); r.setAttribute('class', ''); g.classList.remove('shake'); g.getBoundingClientRect(); r.setAttribute('class', 'go dark'); g.classList.add('shake'); }

/* ---------- 画面 ---------- */
// 打起来的时候，舞台顶上是两边的血量和咒力，转盘往下让一让
function set(p) {
  if(p==='play' && phase!=='play' && arena && innerWidth<920 && $('stage').getBoundingClientRect().top < -30) $('stage').scrollIntoView({block:'start',behavior:'instant'});
  if(p!=='pick')globalThis.Glance?.shut();
  phase = p; $('luck').hidden = true; const bout = now.step?.key === 'bout' && ['ready', 'spin', 'done'].includes(p) || p === 'done' && last === 'bout'; const crowd = ['team', 'mob', 'third'].filter(k => $('stage').classList.contains(k)); $('stage').className = [p, ...(arena ? ['fight', ...crowd] : [])].join(' ') + (deep ? ' inside' : '') + (naming ? ' naming' : '') + (bout ? ' bout' : ''); $('pick').hidden = p !== 'pick' && !((p === 'play' || bout) && $('pick').className === 'moves'); const h = document.documentElement.classList; h.toggle('choosing', p === 'pick'); h.toggle('road', !!(S.on && now.c?.st?.rd && !arena)); roadDay(); if (p !== 'pick' && p !== 'play' && !bout) h.remove('brawl'); globalThis.Handy?.stance(arena, now?.c?.st?.fight?.rows); }
function word(t, tier) { const h = $('hit'); h.textContent = t; h.style.setProperty('--n', Math.max(4, [...t].reduce((n, x) => n + (x < '\u2000' ? .58 : 1), .15))); h.style.color = tier === undefined ? '' : tint(tier); }
function big(top, text, tier, low) { const [a, b, i] = $('grade').children; a.textContent = top; b.textContent = text; b.style.color = tint(tier); b.style.setProperty('--n', Math.max(3, [...text].length)); i.textContent = low; b.replaceWith(b); }
// 新剧情里盘底下写的是今天几号
// 从古代来的：上辈子在哪儿，怎么过来的
const eraWord = c => { const W = c.st?.rd?.w; return W?.old && OLD[W.old] ? OLD[W.old].n + { pact: '睡到2018年', heir: '，后人', live: '活到现在' }[W.via] : c.era.n; };
// 年一半，几月几日一半。古代的年头只有三位数
const dayHalf = t => { const i = t.indexOf('年') + 1; return [t.slice(0, i), t.slice(i).trim()]; };
function roadDay() { const c = now.c, D = S.on && c?.road ? c.st?.rd?.day : null, [d, b] = $('when').children; if (D === null) return; if (!D) { d.textContent = c.era.date; b.textContent = c.era.n; return; } const [y, m] = dayHalf(dayCN(D, 1)); d.textContent = y; b.textContent = m; }
// 每个时间节点的天色和天际线
function place() {
  const st = now.c.st, id = st && st.i >= 0 ? st.path[st.i] : now.c.era ? pathOf(now.c.era.id)[0] : '', n = Parts.whole() ? NODES[id] : null, g = $('stage');
  document.documentElement.classList.toggle('story', S.on);
  ['--sky', '--sky2', '--dot'].forEach((k, i) => n ? g.style.setProperty(k, n.sky[i]) : g.style.removeProperty(k));
  const town = id || 'home'; if (g.dataset.town !== town) { g.dataset.town = town; Town.draw($('town'), town); }
  topic(n); roadDay();
}
// 盘底下那行标题。改了什么，标题当场跟着换，换过的是金色
function topic(n) {
  const c = now.c, st = c.st, rest = n && restNow(c), h = n && st && st.i >= 0 && !rest ? chapNow(c) : null, t = n ? rest ? '余生' : h?.n || n.n : '', [d, b] = $('when').children;
  d.textContent = n ? rest ? '大事之后' : n.date : ''; if (b.textContent !== t) { b.textContent = t; b.classList.toggle('turned', !!h?.alt && phase !== 'card'); } b.classList.toggle('alt', !!h?.alt);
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
    for (const id of ['r-pair', 'r-span', 'r-era', 'r-lv', 'r-rct', 'kit', 'toys', 'belly']) $(id).hidden = true;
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
  $('town').hidden = !!f; if (S.on && !f && Parts.whole() && now.c?.st?.i >= 0 && !now.c.st.rd) topic(here(now.c));
  if(f)nightStreet();
  $('facts').hidden = on; $('duel').hidden = !on; $('know').hidden = f; $('theirs').hidden = !f; if (f) $('kit').hidden = $('toys').hidden = $('belly').hidden = true;
  if (f !== arena) { arena = f; $('stage').classList.toggle('fight', f); if (!f) { gauge.was = null; field.key = ''; $('stage').classList.remove('team', 'mob', 'third'); document.documentElement.classList.remove('crowd'); draw(); realm(1); } globalThis.Handy?.stance(arena, now?.c?.st?.fight?.rows); }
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
// 自己换的存在这台设备上，自带的一人一张放在 pic/ 里，文件名是人物的编号，同一个人不同时期共用一张。网页版谁露面才下谁的，离线版全装在页面里
const FKEY = 'jujutsu-faces', okPic = v => typeof v === 'string' && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(v), clean = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => /^[\w]+$/.test(k) && okPic(v)));
// 自带的那套图默认不用，大家看到的都是眼珠子，要用在“头像”里自己开
let FACE = {}, FACE0 = {}, useArt = false; try { useArt = localStorage.getItem('jujutsu-drawn') === '1'; } catch {} try { FACE = clean(JSON.parse(localStorage.getItem(FKEY))); } catch {}
const SAME = {}, sames = () => { for (const k in SAME) delete SAME[k]; for (const k in WHO) if (!/^ghost/.test(k)) SAME[WHO[k].n] ||= k; for (const k in FOE) { const n = FOE[k].nm || FOE[k].n; if (n && !FOE[k].who && !WHO[k] && !SAME[n]) SAME[n] = k; } }; sames(); Parts.then(() => { sames(); if (now?.c) { ahead(now.c); place(); } });
// 五条悟按年代换样子：小时候、高专、蒙眼的老师、提前脱困、新宿决战
const gojoLook = id => { const c = now?.c, t = c?.st ? whenOf(c) : 0; if (id === 'gojo06' || t >= 2004 && t < 2009) return 'gojo_young'; if (t && t < 2004) return 'gojo_child'; if (id === 'gojo24' || t >= WHEN.shinjuku && t < 2020) return 'gojo_shinjuku'; return t && (flagged(c, 'gojofree') || c.st.flags?.includes('五条悟没有被封印')) ? 'gojo_white' : 'gojo'; };
// 普通咒灵没有画好的头像，用画的小像顶上
const IMP = {}, impOf = k => ArtFx.imps?.[k] ? IMP[k] ||= 'data:image/svg+xml,' + encodeURIComponent(ArtFx.imps[k]) : '';
// 嵌合兽拿材料的头像拼：头两只一人半边，背靠背缝在一起，再多的缩小了贴在下面。哪天画了 k_fuse 就用画的
const petFace = q => q.id === 'k_fuse' && q.mix?.length > 1 ? 'k_fuse:' + q.mix.join('+') : q.id, PART = {}, SEWN = {};
const part = s => { const m = PART[s] ||= Object.assign(new Image(), { onload() { document.querySelectorAll('.eye[data-due^="k_fuse:"]').forEach(e => dress(e, e.dataset.due)); }, src: s }); return m.complete && m.naturalWidth ? m : null; };
function stitchFace(k) {
  if (!k.startsWith('k_fuse:')) return ''; if (FACE.k_fuse) return FACE.k_fuse; if (!useArt) return ''; if (FACE0.k_fuse) return FACE0.k_fuse;
  const S = k.slice(7).split('+').map(id => FACE[id] || FACE0[id]).filter(Boolean), key = S.map(s => s.length + s.slice(-40)).join(); if (SEWN[key]) return SEWN[key]; const M = S.map(part); if (M.length < 2 || M.includes(null)) return '';
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = c.getContext('2d'), J = [[128, 0], [139, 34], [118, 68], [139, 104], [118, 140], [139, 176], [118, 212], [128, 256]], path = P => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); };
  M.slice(0, 2).forEach((m, i) => { g.save(); path([[i * 256, 0], ...J, [i * 256, 256]]); g.clip(); if (i) { g.translate(256, 0); g.scale(-1, 1); } g.drawImage(m, -8, -2, 260, 260); g.restore(); });
  g.lineJoin = g.lineCap = 'round'; path(J); g.lineWidth = 11; g.strokeStyle = '#000'; g.stroke(); for (let i = 0; i < 7; i++) { const [a, b] = [J[i], J[i + 1]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; for (const [w, s] of [[11, '#000'], [4.5, '#EFE8D8']]) { g.lineWidth = w; g.strokeStyle = s; path([[x - 11, y - 4], [x + 11, y + 4]]); g.stroke(); } }
  const more = M.slice(2), r = more.length > 1 ? 36 : 44; more.forEach((m, i) => { const x = 128 + (i - (more.length - 1) / 2) * r * 2.1, y = 240 - r; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.drawImage(m, x - r, y - r, r * 2, r * 2); g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 9; g.strokeStyle = '#000'; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#EFE8D8'; g.stroke(); });
  try { return SEWN[key] = c.toDataURL('image/webp', .9); } catch { return ''; }
}
// 没有名字的对手从画好的头像里挑人来演。哪个年代都碰得到的按年代换人，同一场站了好几个就一人一张
const CAST = {
  kaizo: 'np_crack', kaizoB: 'np_crack', oni: 'np_rot', dollman: 'np_hood', priest: 'np_bun', dealer: 'np_glass', overseas: 'np_back', noname: 'np_blind', warden: 'pu_modern_m_10', kidold: 'pu_modern_m_05',
  fuji1: 'pu_heian_m_05', onmyo: 'pu_heian_m_04', gokyo: 'pu_old_m_03', jstar: 'pu_heian_f_07', kebii: 'pu_heian_m_08', raiko: 'pu_heian_m_09 pu_heian_m_06', sohei: 'pu_edo_m_07', gojoE: 'np_silver', zeninE: 'pu_edo_m_09', dojo: 'pu_old_m_07', tsujigiri: 'pu_edo_m_10', ninja: 'pu_old_m_08', samurai: 'pu_edo_m_06',
  batto: 'pu_old_m_09 pu_meiji_m_07', kamoG: 'pu_meiji_m_06 pu_meiji_m_09', kukuru: 'pu_meiji_m_04', hei: 'pu_meiji_m_05', guard: 'pu_meiji_m_09',
}, TROUPE = {
  nara: { fuji1: 'pu_nara_m_05', s1: 'pu_nara_m_09 pu_nara_f_04', s2: 'pu_old_m_01 pu_nara_f_05 pu_nara_m_03', s3: 'pu_nara_m_08 pu_nara_f_06 pu_nara_m_04', thug: 'pu_nara_m_04 pu_nara_m_08', curser1: 'pu_nara_f_03', curserS: 'pu_old_f_01' },
  heian: { s1: 'pu_old_m_05 pu_old_f_02', s2: 'pu_old_m_02 pu_heian_f_04', s3: 'pu_heian_f_08 pu_heian_m_06', thug: 'pu_heian_m_06', curser1: 'pu_heian_f_06 pu_heian_f_10', curserS: 'pu_old_f_03 np_long' },
  edo: { s1: 'pu_old_f_07 pu_edo_m_04', s2: 'pu_edo_m_04 pu_edo_f_07', s3: 'pu_edo_f_05 pu_edo_f_10', thug: 'pu_edo_m_06', curser1: 'pu_edo_f_06', curserS: 'pu_old_f_06 pu_edo_f_04', guard: 'pu_edo_m_04' },
  meiji: { s1: 'pu_meiji_m_03 pu_old_f_10', s2: 'pu_meiji_m_07 pu_meiji_f_05', s3: 'pu_meiji_m_04 pu_meiji_f_03', thug: 'pu_meiji_m_05', curser1: 'pu_meiji_f_04 pu_old_m_10', curserS: 'pu_old_f_09 pu_meiji_f_10' },
  modern: { s1: 'pu_modern_m_01 pu_modern_f_07', s2: 'pu_modern_m_05 pu_modern_f_01', s3: 'np_bow pu_modern_m_04', thug: 'pu_modern_m_06 pu_modern_f_05', curser1: 'np_fur pu_modern_m_08', curserS: 'np_red pu_modern_f_10' },
}, foeFace = (u, i, w) => u.id === 'maou' ? w?.fu === 0 ? 'maou' : 'maou_f' : CAST[u.id] || TROUPE.modern[u.id] ? u.id + '#' + i : u.id, castOf = id => { const [k, i = 0] = id.split('#'), L = ((now?.c ? TROUPE[dynasty(now.c)] : TROUPE.modern)?.[k] || CAST[k])?.split(' '); return L && FACE0[L[i % L.length]] || ''; };
const faceId = i => { i = i.replace(/^j_|#\d+$/g, ''); const id = FOE[i]?.who || i; return SAME[WHO[id]?.n || FOE[id]?.nm || FOE[id]?.n] || id; }, faceOf = id => { const k = faceId(id), late = k === SAME['禅院真希'] && now?.c?.st && whenOf(now.c) >= WHEN.shibuya; return FACE[k] || useArt && (late && FACE0.maki_late || id === 'sukunaT' && FACE0.sukuna_ten || k === 'gojo' && FACE0[gojoLook(id)] || (id === 'geto06' || id === 'geto07' || id === 'geto' && now?.c?.st && whenOf(now.c) < WHEN.geto) && FACE0.geto_young || k === SAME['羂索'] && now?.c?.st && Math.floor(whenOf(now.c) / 100) === 18 && FACE0.kamo_meiji || k === SAME['羂索'] && now?.c?.st?.path && !now.c.st.sim && !inGeto(now.c) && FACE0.kenjaku_old || id === 'sg' && now?.c?.st?.ev?.id === 'f2' && FACE0.sg_juvenile || FACE0[k] || impOf(k) || castOf(id)) || stitchFace(k); }, thumb = id => { const s = faceOf(id); return s ? `<img class="fc" src="${s}" alt="" loading="lazy" onerror="this.remove()">` : ''; };
// 图到了没有。没到就去下，先留着眼珠子，下完再把等着它的那几只换上
const DREW = new Set(), coming = {}, drew = s => { if (s.startsWith('data:') || DREW.has(s)) return true; coming[s] ||= Object.assign(new Image(), { onload() { DREW.add(s); document.querySelectorAll('.eye[data-due]').forEach(e => { if (faceOf(e.dataset.due) === s) dress(e, e.dataset.due); }); }, onerror() { setTimeout(() => { delete coming[s]; }, 5000); }, src: s }); return false; };
// 自带头像原本朝哪边：打起来我方要朝右看、对面朝左看，反了的就翻过来。正脸的不动
const LOOK_L = new Set('k_dog k_dog_b k_dog_h k_agito k_elephant k_hare geto toji utahime ijichi naobito mai yaga riko yuki naoya kirara higuruma kashimo hakari kamoN maki_late kusakabe shoko k_tiger k_nue k_orochi k_deer jinichi ogi nobu kenjaku24 kenjaku kenjaku_old kenjakuX kenjakuT sg_juvenile sukuna mahito jogo geto_young kamo_meiji uraume todo panda86 hanami miwa momo mecha ino nanako haruta juzo larue kong eso yorozu uro yuka amai gojo_child gojo_young gojo_white gojo_shinjuku'.split(' ')), LOOK_R = new Set('nobara maki meimei low_10 teke'.split(' ')), looksL = k => LOOK_L.has(k) || /^(pu|np)_(?!back)/.test(k) || !LOOK_R.has(k) && !!FOE[k] && typeof isFiend === 'function' && isFiend(k) && !FOE[k].who;
Fx.face = id => { const s = id === 'k_dog_h' ? faceOf(id) || faceOf('k_dog_b') : faceOf(id); if (!s || !drew(s)) return null; const k = Object.keys(FACE0).find(k => FACE0[k] === s); return { src: s, left: looksL(k), right: LOOK_R.has(k) }; };
function dress(e, id) {
  e?.parentElement?.classList.toggle('makora',id==='mahoraga');
  const s0 = faceOf(id), s = s0 && drew(s0) ? s0 : '', g = e?.querySelector(':scope > g:last-of-type'); if (!g) return; if (s === s0 && (s || !id.startsWith('k_fuse:'))) delete e.dataset.due; else e.dataset.due = id; let f = g.querySelector('.face'); e.classList.toggle('pic', !!s); if (!s) return f?.remove();
  if (!f) { g.insertAdjacentHTML('beforeend', '<image class="face" x="-46.9" y="-46.9" width="93.8" height="93.8" preserveAspectRatio="xMidYMid slice" clip-path="url(#faceclip)"/>'); f = g.querySelector('.face'); } if (f.getAttribute('href') !== s) f.setAttribute('href', s);
  const k = Object.keys(FACE0).find(k => FACE0[k] === s); f.classList.toggle('lf', looksL(k)); f.classList.toggle('rf', LOOK_R.has(k));
}
function refaced() { field.key = ''; if (now) { dress($('e-me'), 'me'); if (arena) gauge(); ties(now.c); } }
const saveFaces = () => { try { localStorage.setItem(FKEY, JSON.stringify(FACE)); return true; } catch { return false; } };
// 能换图的都在这里：人物、咒灵、式神
const pupilPortraits = {
  "pu_old_m_01": "奈良·男弟子·道圆",
  "pu_nara_m_03": "奈良·男弟子·阿古",
  "pu_nara_m_04": "奈良·男弟子·速人",
  "pu_nara_m_05": "奈良·男弟子·葛城真守",
  "pu_nara_m_06": "奈良·男弟子·淡海广足",
  "pu_nara_m_07": "奈良·男弟子·石上武人",
  "pu_nara_m_08": "奈良·男弟子·赤麻吕",
  "pu_nara_m_09": "奈良·男弟子·山背清人",
  "pu_nara_m_10": "奈良·男弟子·吉野小鹿",
  "pu_old_f_01": "奈良·女弟子·玉依",
  "pu_nara_f_03": "奈良·女弟子·小萩",
  "pu_nara_f_04": "奈良·女弟子·春日花枝",
  "pu_nara_f_05": "奈良·女弟子·葛叶",
  "pu_nara_f_06": "奈良·女弟子·朱实",
  "pu_nara_f_08": "奈良·女弟子·飞鸟乙女",
  "pu_nara_f_09": "奈良·女弟子·穗波",
  "pu_old_m_02": "平安·男弟子·橘赖季",
  "pu_old_m_03": "平安·男弟子·源清纲",
  "pu_old_m_05": "平安·男弟子·贺茂重明",
  "pu_heian_m_04": "平安·男弟子·安倍季衡",
  "pu_heian_m_05": "平安·男弟子·藤原兼房",
  "pu_heian_m_06": "平安·男弟子·小野成章",
  "pu_heian_m_07": "平安·男弟子·行岳",
  "pu_heian_m_08": "平安·男弟子·纪有信",
  "pu_heian_m_09": "平安·男弟子·渡边雪近",
  "pu_heian_m_10": "平安·男弟子·良澄",
  "pu_old_f_02": "平安·女弟子·藤原彰子",
  "pu_old_f_03": "平安·女弟子·椿姬",
  "pu_old_f_04": "平安·女弟子·白川千鹤",
  "pu_heian_f_04": "平安·女弟子·源绫乃",
  "pu_heian_f_05": "平安·女弟子·宇治绯子",
  "pu_heian_f_06": "平安·女弟子·深雪",
  "pu_heian_f_07": "平安·女弟子·藤乃",
  "pu_heian_f_08": "平安·女弟子·伊势小春",
  "pu_heian_f_09": "平安·女弟子·桐壶纱夜",
  "pu_heian_f_10": "平安·女弟子·小野枫",
  "pu_old_m_07": "江户·男弟子·榊原宗次郎",
  "pu_old_m_08": "江户·男弟子·信浓弥吉",
  "pu_edo_m_04": "江户·男弟子·泽村新八",
  "pu_edo_m_05": "江户·男弟子·辰五郎",
  "pu_edo_m_06": "江户·男弟子·长谷川朔",
  "pu_edo_m_07": "江户·男弟子·圆海",
  "pu_edo_m_08": "江户·男弟子·三桥宗庵",
  "pu_edo_m_09": "江户·男弟子·藤堂兵马",
  "pu_edo_m_10": "江户·男弟子·雨宫胧",
  "pu_old_f_06": "江户·女弟子·阿锦",
  "pu_old_f_07": "江户·女弟子·远山千景",
  "pu_old_f_08": "江户·女弟子·小糸",
  "pu_edo_f_04": "江户·女弟子·阿银",
  "pu_edo_f_05": "江户·女弟子·阿绢",
  "pu_edo_f_06": "江户·女弟子·鹿乃",
  "pu_edo_f_07": "江户·女弟子·阿凛",
  "pu_edo_f_08": "江户·女弟子·柳生千代",
  "pu_edo_f_09": "江户·女弟子·阿铃",
  "pu_edo_f_10": "江户·女弟子·澪",
  "pu_old_m_09": "明治·男弟子·神田直人",
  "pu_old_m_10": "明治·男弟子·森川修一",
  "pu_meiji_m_03": "明治·男弟子·久世巡",
  "pu_meiji_m_04": "明治·男弟子·相马清十郎",
  "pu_meiji_m_05": "明治·男弟子·秋山宗介",
  "pu_meiji_m_06": "明治·男弟子·有马文彦",
  "pu_meiji_m_07": "明治·男弟子·岛田隼",
  "pu_meiji_m_08": "明治·男弟子·三浦吉平",
  "pu_meiji_m_09": "明治·男弟子·高杉凛太郎",
  "pu_meiji_m_10": "明治·男弟子·北里拓真",
  "pu_old_f_09": "明治·女弟子·花房琴音",
  "pu_old_f_10": "明治·女弟子·清水百合",
  "pu_meiji_f_03": "明治·女弟子·樱庭文",
  "pu_meiji_f_04": "明治·女弟子·长谷澄江",
  "pu_meiji_f_05": "明治·女弟子·矢岛绫",
  "pu_meiji_f_06": "明治·女弟子·西园寺堇",
  "pu_meiji_f_07": "明治·女弟子·千叶静",
  "pu_meiji_f_08": "明治·女弟子·原田初音",
  "pu_meiji_f_09": "明治·女弟子·水野珠绪",
  "pu_meiji_f_10": "明治·女弟子·三宅咲",
  "pu_modern_m_01": "现代·男弟子·岸本勇太",
  "pu_modern_m_02": "现代·男弟子·川岛隼人",
  "pu_modern_m_04": "现代·男弟子·堀田大地",
  "pu_modern_m_05": "现代·男弟子·青木诚",
  "pu_modern_m_06": "现代·男弟子·赤井航平",
  "pu_modern_m_07": "现代·男弟子·月岛奏",
  "pu_modern_m_08": "现代·男弟子·浅野遥",
  "pu_modern_m_10": "现代·男弟子·白石冬真",
  "pu_modern_f_01": "现代·女弟子·藤森茜",
  "pu_modern_f_02": "现代·女弟子·坂井千寻",
  "pu_modern_f_05": "现代·女弟子·成濑灯",
  "pu_modern_f_06": "现代·女弟子·木下叶月",
  "pu_modern_f_07": "现代·女弟子·秋山琴里",
  "pu_modern_f_09": "现代·女弟子·雨宫凪",
  "pu_modern_f_10": "现代·女弟子·雪村唯"
};
const roster = () => { const N = { me: '你自己' }, put = (k, n) => { if (n && !N[k]) N[k] = n; }; for (const k in WHO) if (!/^ghost/.test(k)) put(faceId(k), WHO[k].n); for (const k in FOE) if (!/^ghost/.test(k)) put(faceId(k), WHO[faceId(k)]?.n || FOE[k].nm || FOE[k].n); for (const q of SHIKI) put(q.id, q.n); put('k_dog_b', '玉犬·黑'); put('k_dog_h', '玉犬·浑'); put('k_well', '不知井底'); put('k_fuse', '嵌合兽'); for(const [key,label] of Object.entries(pupilPortraits))put(key,label); return N; };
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
$('faces-out').onclick = () => { if (!Object.keys(FACE).length) { $('faces-m').textContent = '还没有换过图，没有东西可以打包。'; return; } const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(FACE)], { type: 'application/json' })); a.href = u; a.download = 'faces.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
$('faces-in').onclick = () => { $('face-j').value = ''; $('face-j').click(); };
$('face-j').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const o = clean(JSON.parse(await f.text())), n = Object.keys(o).length, was = FACE; if (!n) throw 0; FACE = { ...FACE, ...o }; if (saveFaces()) $('faces-m').textContent = `导入了${n}张。`; else { FACE = was; $('faces-m').textContent = '这台设备存满了，没有导进来。'; } } catch { $('faces-m').textContent = '这个文件不是头像包。'; } reopen(); };
$('faces-no').onclick = e => { if (!Object.keys(FACE).length) return; if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = '再点一次全部去掉'; setTimeout(() => { e.target.dataset.sure = ''; e.target.textContent = '全部换回眼睛'; }, 2500); return; } FACE = {}; saveFaces(); e.target.dataset.sure = ''; e.target.textContent = '全部换回眼睛'; reopen(); };
const loadFaces = () => { if (!Object.keys(FACE0).length) FACE0 = window.NPC_FACES ? clean(window.NPC_FACES) : Parts.pics(); };
if (useArt) loadFaces();
const dressAs = v => { useArt = v; if (v) loadFaces(); queueMicrotask(() => artLabel()); try { localStorage.setItem('jujutsu-drawn', v ? '1' : ''); } catch {} $('faces-m').textContent = ''; reopen(); };
const artLabel = () => { if ($('menu').open) Menu.paint(); };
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
    const at=typeof id==='number'?[4.5+(id%boardSize+.5)*(rect.width-9)/boardSize,14+(Math.floor(id/boardSize)+.5)*(rect.height-20)/boardRows]:point(id);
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
  const box=$('duo'),dx=(box.clientWidth-9)/boardSize,dy=(box.clientHeight-20)/boardRows;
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
  const dx=(W-12+3)/boardSize,dy=(H-23+3)/boardRows;
  const size=Math.max(18,Math.min(96,Math.floor(dx*.76),Math.floor(dy-16)));
  for(const el of box.querySelectorAll('.unit')){
    const {at,pal}=el.dataset;
    const kid=el.dataset.kid,i=kid!=null?cells.kids?.[kid]:at!=null?cells.foes[at]:pal!=null?cells.pals[pal]:el.classList.contains('me')?cells.me:cells.wild;
    if(kid!=null||at!=null)el.classList.toggle('unseen',kid!=null?i<0:!!form.veil?.[at]);
    if(!battleTiles.includes(i))continue;
    const x=6+(i%boardSize+.5)*dx-1.5,y=23+(Math.floor(i/boardSize)+.5)*dy-9;
    el.style.setProperty('--w',size+'px');
    Object.assign(el.style,{width:size+'px',left:(x-size/2)+'px',top:(y-size/2)+'px',right:'auto',bottom:'auto',translate:'none'});
  }
}
addEventListener('resize', () => requestAnimationFrame(()=>{if(arena)nightStreet();form()}));
function field(c, f, v) {
  {const m=v.cells?v:mark(f);form.cells=m.cells;form.veil=m.veil;}
  const hero=$('e-me').parentElement;
  if(!hero.querySelector('.ink-depth')){
    hero.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="ink-depth"><i></i><i></i><i></i></span>');
  }
  hero.classList.toggle('under-ink',!!v.submerged);
  hero.classList.toggle('ink-motion',!!flashy()&&phase==='play');
  for (const id of [...tamedOf(c), 'k_dog_b', 'k_dog_h', 'k_well']) Fx.warm(id);
  const box = $('duo'), A = f.foes.map((u, i) => i).filter(i => !v.foes[i].off), k = A.length, P = v.pals.map((p, i) => i).filter(i => v.pals[i].hp > 0 || !v.pals[i].off && field.pals?.includes(i) && phase === 'play'), key = [S.id, A.map(i => i + f.foes[i].nm + (v.foes[i].fit ? '*' : '')), P.map(i => v.pals[i].nm || f.pals[i].id), f.pals.length, v.wild ? 'w' : '', (f.kids || []).map(k => k.id).join()].join('|');
  if (field.key === key && box.childElementCount > 1) return form(); field.key = key; field.pals = P; stock(c, f);
  const cap = nm => `<span class="cap"><s><i></i></s><b>${esc(nm)}</b><em></em></span>`, seen = (id, line, who) => MUGS[who] ? eyeSvg(id, line).replace('<g class="lid">', `<g class="looks">${MUGS[who]}</g><g class="lid" style="display:none">`) : eyeSvg(id, line);
  [...box.querySelectorAll('.foe,.pal,.wild,.kid')].forEach(e => e.remove());
  box.insertAdjacentHTML('beforeend', A.map((i, j) => { const u = f.foes[i], god = v.foes[i].fit; return `<button class="unit foe n${j}${god ? ' god' : ''}" data-at="${i}" tabindex="${k > 1 ? 0 : -1}" aria-label="${esc(u.nm)}">${seen('e-f' + i, '#FF3B30', u.id)}${god ? COG : ''}<small></small>${cap(u.nm)}</button>`; }).join('') + P.map((i, j) => `<div data-pal="${i}" class="unit pal n${j}${f.pals[i].learn ? ' god' : ''}">${(isDoll(f.pals[i]) ? buttonSvg : eyeSvg)('e-p' + i, '#A9BBFF')}${f.pals[i].learn ? COG : ''}<small></small>${cap(v.pals[i].nm || f.pals[i].nm)}</div>`).join('') + (v.wild ? `<div class="unit wild god">${eyeSvg('e-w', '#C9CBD6')}${COG}${cap(f.wild?.nm || '魔虚罗')}</div>` : ''));
  (f.kids || []).forEach((u, i) => { box.insertAdjacentHTML('beforeend', `<div class="unit kid${u.down ? ' down' : ''}${u.asleep ? ' asleep' : ''}${u.ghost ? ' ghost' : ''}" data-kid="${i}">${seen('e-k' + i, '#9FE3FF', u.id === 'folk' ? u.asleep || u.down ? 'sleeper' : 'folk' : u.id)}${cap(u.nm)}</div>`); dress($('e-k' + i), u.id); });
  if (v.wild) $('e-w').style.color = '#A7A9B8'; $('stage').classList.toggle('third', !!v.wild);
  box.className = `f${k} p${P.length}`; $('stage').classList.toggle('team', P.length > 0); $('stage').classList.toggle('mob', k > 1); document.documentElement.classList.toggle('crowd', k > 1 || P.length > 0);
  A.forEach(i => { $('e-f' + i).style.color = iris(foeGrade(f.foes[i].id), f.foes[i].id); }); P.forEach(i => $('e-p' + i).style.color = iris(gradeOf(f.pals[i].lv), f.pals[i].id));
  A.forEach(i => dress($('e-f' + i), foeFace(f.foes[i], i))); P.forEach(i => dress($('e-p' + i), f.pals[i].id === 'k_dog' ? (v.pals[i].nm || f.pals[i].nm).includes('浑') ? faceOf('k_dog_h') ? 'k_dog_h' : 'k_dog_b' : f.pals[i].dog === 'b' ? 'k_dog_b' : 'k_dog' : petFace(f.pals[i]))); if (v.wild) dress($('e-w'), 'mahoraga'); dress($('e-me'), 'me'); 
  // 刚插进来的头像直接落在格子上，不从默认位置滑过去，出场特效才量得到真正的落点
  const placed = [...box.querySelectorAll('.foe,.pal,.wild,.kid')];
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
    if (u.wall) B.push(['无下限', walled(u) ? '只有领域和专门破术式的招碰得到他' : '眼下碰得到他']); if (u.learn || u.ring) B.push(['适应', '同一类的招打到第二下就只剩四成，往后更轻。式神的牙和爪子算斩击，冲撞和踩压算打击，跟你自己的招算在一起' + ((ringOf(u)?.fit || []).length ? '，已经适应了' + listOf(ringOf(u).fit.map(x => x[0])) : '')]);
    if (K.foes[i].domS) B.push(['领域', f.dom || K.domS ? `和你的领域撞上，你有${Math.round(clashOdds(K.domS, K.foes[i].domS).win * 100)}%能赢` : '你没有领域，被关进去只能硬扛']); if (K.foes[i].healN && K.foes[i].his.some(o => o.heal)) B.push([CURSED.has(u.id) ? '再生' : '反转术式', `血少于四成会回血，还能用${Math.max(0, K.foes[i].healN - u.heals)}次`]); if (K.foes[i].fixer > u.fix) B.push(['修脑', '术式熔断了能马上修好']);
    if (u.knows) B.push(['记仇', '他记得你最常用的那一招，打在他身上轻两成八']); if (u.vow) B.push(['束缚', '出手重两成，挨打也重两成']);
  }
  if(u.id==='mahoraga'){
    B.push(['退魔之剑','打身边的一个人，砍在咒灵身上要转一次盘'],['重拳','打身边的一个人，打退一格'],['横扫','把身边一圈的人全扫一遍']);
    if(u.regrow)B.push(['追击','先动手的是它。每出一次手都能先走过来，谁近打谁，斜着走也算一格。一样近就先打脱兔，再打你，脱兔贴着边跑，它也会跟到边上。身边有两个人以上就先横扫，不然先用退魔之剑，剑缓着的时候用重拳。'],['法阵','一下打不死它，法阵就转一格，刚才的伤合上一半，出手再重两成，最多翻一倍。挨过的那一类招再打只剩四成，第三下更轻，斩击、打击、火、水、雷、冰、缠绕各算一类，别的术式一招算一类。它没挨过的狠招一口气就能打死它。十五轮之内要把它打倒。']);
    for(const [name,pct] of wheelOf(u)?.l||[])B.push(['适应 · '+name,pct===101?'免疫':pct>=100?'已适应':'伤害降低'+pct+'%']);
  }
  if (!pal) buffShow(u.bf).forEach(o => B.push([o.n, `还剩${o.r}轮，${o.d}`])); const r = pal ? FART[u.id] : fartOf(u.id); if (r) B.push([r.n, fartTell(r) + (u.fc ? `，现在${u.fc}层` : '')]); const qt = quirkTell(u, pal); if (qt) B.unshift([qt.n, qt.d], ...qt.more);
  const his = pal ? K.pal(u) : K.foes[i].his.filter(o => !(o.spare || o.ten && !f.ten || o.call && !makoWaits(f)));
  for (const o of his) { const wait = u.cd?.[o.id] > 0 ? `再缓${u.cd[o.id]}招` : !pal && (o.tech || o.dom) && u.burn ? '术式熔断' : o.fire && f.slit !== 3 ? '要先用解和捌' : ''; L.push(`<li class="${wait ? 'off' : ''}"><b style="color:${tint(Math.max(5, o.t))}">${esc(o.n)}${buffOf(o) ? `<i style="font-size:13px;margin-left:8px;color:${AIL[buffOf(o)].c}">${AIL[buffOf(o)].n}</i>` : ''}</b><em>${o.heal ? '回血' : o.call ? '召唤' : o.base}</em><p>${o.base?castArea(f,u,o,pal?aimAt(f):f,[]).label+' · ':''}${DEED[o.n]&&DEED[o.n]!=='预'?DEED_TIP[DEED[o.n]]+' · ':''}${KNACK[o.n]&&(t=>t?t+'。':'')(pal?knackSay(o,foeStats(u.jar||u.id)).join('，'):knackTell(o,u))||''}${esc(!pal&&o.n==='火山口'?'对准了地上这一格，下一轮结束才喷，走出红框就躲得开':(pal ? o.d.replace(/你/g, '对手') : o.d)+(isVent(u,o)?'。先在地上划出红圈，下一轮结束才落下来，走出去就躲得开':''))}</p>${wait ? `<small>${wait}</small>` : ''}</li>`); }
  $('unit-h').textContent = u.nm; $('unit-b').innerHTML = faceRow(pal ? petFace(u) : foeFace(u, i)) + `<div class="top"><div><p class="lv" style="color:${INK[t]}">${TIER[t]}</p>${bar('hpb', Math.max(0, u.hp), u.hpM)}${u.ceM ? bar('ceb', u.ce, u.ceM) : pal ? '' : '<p>没有咒力</p>'}${P ? `<p class="next">${P.soon ? '接下来' : '下一轮'}${P.moving?'':('要'+(P.to && P.to !== '你' ? '对' + esc(P.to) : '')+'放')}<b>${esc(P.n)}</b>${P.val ? P.val : ''}</p>` : ''}</div>${pal ? '' : '<svg id="uh" class="hx" viewBox="0 0 168 198" aria-hidden="true"></svg>'}</div>` + (B.length ? `<h2>本事</h2>${B.map(([n, d]) => `<p class="tr"><b>${esc(n)}</b>${esc(d)}。</p>`).join('')}` : '') + `<h2>招式</h2><ul class="mv">${L.join('')}</ul>`;
  if (!pal) { const his6 = foeHex(fo); hexagon({ stats: Object.fromEntries(HEX.map((k, j) => [k, his6.v[j]])), st: { ups: {} } }, null, null, { v: HEX.map(k => c.stats[k] ?? 0), c: '#5F86FF' }, 'uh'); }
  clearTimeout(timer); $('unit').showModal(); $('unit').scrollTop = 0;
}
// 出手顺序：排在最前面的是下一个动的，竖线后面是下一轮
const TURN = { me: '#F6F2E6', p: '#58C98A', f: '#FF5A4D', w: '#C9CBD6' };
function turns(f, v) {
  const box = $('turns'), name = s => s === 'me' ? '你' : s[0] === 'p' ? (f.pals[+s.slice(1)]?.nm || '友') : s[0] === 'f' ? f.foes[parseInt(s.slice(1))]?.nm.replace(/^.*的(?=.{2,})/, '').replace(/^两面|^十影|^原身|^第六天/, '') || '敌' : '魔', chip = (s, k) => { const n = name(s); return `<li class="${k}" style="--c:${TURN[s[0] === 'm' ? 'me' : s[0] === 'x' ? 'w' : s[0]]}">${esc([...n][0])}</li>`; };
  const alive = s => s[0] === 'f' ? v.foes[parseInt(s.slice(1))]?.hp > 0 : s[0] === 'p' ? v.pals[+s.slice(1)]?.hp > 0 && !v.pals[+s.slice(1)].off : true, q = (v.q || []).filter(alive), nx = phase === 'pick' ? lineup(cloneF(f)).filter(alive) : [], room = Math.floor(globalThis.Handy?.on ? (box.clientHeight - 6) / 26 : (box.clientWidth - 8) / 25), A = q.slice(0, room), h = A.map((s, i) => chip(s, i ? '' : 'on')).join('') + (nx.length && A.length + 1 < room ? '<li class="cut"></li>' + nx.slice(0, room - A.length - 1).map(s => chip(s, 'later')).join('') : '');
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
  mood(c, f, v); turns(f, v); GROUND.paint($('stage'), v);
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
  const BF = b => buffShow(b).map(o => [`${o.n} ${o.r}轮`, o.c]); put($('s-me'), [...elementBadges(v, v), v.evade > 0 && ['闪身', '#8FF0FF'], v.counter > 0 && ['反击', '#FFC83D'], v.fly > 0 && ['飞掠', '#8FF0FF'], v.apLoss > 0 && [`下轮少${v.apLoss}点`, '#FF9A92'], v.apLoss < 0 && [`下轮多${-v.apLoss}点`, '#8FE6A8'], ...knackShow(v), ...BF(v.bf), ...vowsOf(v).map(o => [o.n, '#E3B7FF']), ...stuckOn, ...coreShow(c, v).map(o => [`${o.n}${o.v}`, o.v >= o.max ? '#FFC83D' : '#C9D4FF']), v.bank > 0 && [`定格${v.bank}`, '#A3EEFF'], v.jack > 0 && [`大奖${v.jack}轮`, '#FDC42A'], v.aegis > 0 && ['刀枪不入', '#D1F7FD'], gh && [`${gh.k}还能挡${v.liftN}下`, '#A9BBFF'], gw.length && [`${gw.length > 1 ? '贴身' : gw[0].k} −${Math.round((1 - gw.reduce((a, g) => a * (1 - g.cut), 1)) * 100)}%`, '#A9BBFF'], v.hold && ['无下限', inf], v.blue > 0 && ['苍附拳', '#6E9BFF'], v.amp > 0 && v.foes.some(u => u.wall) && ['裹着展延', W], on && [`琥珀${'一二三'[v.amber - 1]}重`, Y], amber && v.amber > 0 && v.burn && ['雷光熄了', '#8C8E9B'], sc > 0 && [sc > 1 ? '赤鳞·载' : '赤鳞', '#FF7583'], v.multi > 0 && c.art && [`同时施术${v.multi}`, W], bleeds(c) && [v.bag ? `血袋${v.bag}` : v.make ? `能造血${v.make}次` : '在流自己的血', '#FF7583'], v.guard < 1 && ['减伤', W], v.rise > 1 && ['蓄力', '#FFC83D'], v.fguard < 1 && ['招式减半', R], v.slit === 3 && ['被调理好了', O], v.ward && v.foes.some(u => u.dom) && ['挡住必中', W]]);
  const bolts = n => `<svg viewBox="0 0 96 18" preserveAspectRatio="xMaxYMid" class="${n > 4 ? 'full' : ''}" role="img" aria-label="电荷${n}层">${[0, 1, 2, 3, 4].map(i => `<path class="${i < n ? 'on' : ''}" transform="translate(${i * 19 + 3})" d="M10 0 1 10h6l-3 8L15 7H9Z"/>`).join('')}</svg>`;
  put($('s-foe'), one ? [...elementBadges(v, u), ...quirkShow(f.foes[A[0] ?? 0], u, v.r), ...knackShow(v, u), ...(u.hp > 0 ? BF(u.bf) : []), ...coreShow(c, v, u).map(o => [`${o.n}${o.v}`, o.v >= o.max ? '#FF8A1E' : '#FFD9A0']), u.vow && ['立了束缚', '#E3B7FF'], u.clap && ['能换位', '#A9BBFF'], u.fc > 0 && ['ramp', 'jack'].includes(fartOf(f.foes[A[0] ?? 0].id)?.do) && [`${fartOf(f.foes[A[0] ?? 0].id).n}${u.fc}`, '#FFB0A8'], u.wall ? ['无下限', inf] : f.foes[A[0] ?? 0].wall && u.hp > 0 && ['碰得到了', '#FFC83D'], (amber || now.c.trait?.id === 'thunder') && [bolts(u.volt), Y], cook && u.slit && [['', '还差捌', '还差解', '调理好了'][u.slit], O], u.crack && [`碎骨${u.crack}`, '#fff'], u.sear && [`灼烧${u.sear}`, '#FF8A1E'], u.chill > 0 && [`结霜${u.chill}`, '#A3EEFF'], u.zip > 0 && [`电荷${u.zip}`, '#FEDF80'], u.numb && [u.numb > 1 ? '动不了' : '电麻', Y], u.weak < 1 && ['招式减半', W]] : []);
  // 好几个对手的时候，状态缩成一两个字贴在各自眼睛上，底下写着他接下来要放的招
  document.querySelectorAll('#duo .foe').forEach(e => {
    const i = +e.dataset.at, u = v.foes[i], p = phase === 'pick' ? P?.[i] : null; e.classList.toggle('on', !one && i === v.at && u.hp > 0);
    put(e.querySelector('small'), one || u.hp <= 0 ? [] : [...elementBadges(v, u, true), ...quirkShow(f.foes[i], u, v.r, 1), ...knackShow(v, u), ...buffShow(u.bf).map(o => [o.s + o.r, o.c]), ...coreShow(c, v, u).map(o => [`${o.n[0]}${o.v}`, '#FFD9A0']), u.wall && ['无下限', inf], (amber || now.c.trait?.id === 'thunder') && u.volt && [`电${u.volt}`, Y], cook && u.slit && [['', '解', '捌', '调理好'][u.slit], O], u.crack && [`碎${u.crack}`, '#fff'], u.sear && ['烧', '#FF8A1E'], u.chill > 0 && [`霜${u.chill}`, '#A3EEFF'], u.zip > 0 && [`电${u.zip}`, '#FEDF80'], u.numb && [u.numb > 1 ? '定' : '麻', Y], u.weak < 1 && ['弱', W], u.dom ? ['领域', '#fff'] : u.burn && ['熔断', '#FFB020']]);
    const t = e.querySelector('.cap em'); t.textContent = p?.miss ? p.n.slice(0, 5) + ' 碰不到你' : p ? p.n.replace(/^极之番·/, '').slice(0, 6) + (p.val ? ' ' + p.val : '') : ''; t.className = p ? (p.next ? 'next' : p.soon ? '' : 'wait') + (p.to && p.to !== '你' ? ' aside' : '') : '';
  });
  document.querySelectorAll('#duo .pal small').forEach(e => { const p = v.pals[+e.parentElement.dataset.pal]; if (p) put(e, [...elementBadges(v, p, true), ...quirkShow(f.pals[+e.parentElement.dataset.pal], p, v.r, 1)]); });
  // 没调伏的魔虚罗接下来要打谁
  const w = document.querySelector('#duo .wild .cap em'), q = phase === 'pick' ? P?.wild : null; if (w) { w.textContent = q ? `要打${q.to} ${q.val || '碰不到'}` : ''; w.className = q?.to === '你' ? 'next' : ''; }
}
/* ---------- 领域 ---------- */
// 眼下谁的领域还开着，舞台就换成谁的景
function realm(quiet) {
  const c = now.c, f = arena && phase !== 'end' ? c.st?.fight : null, v = f && (view || f), d = v ? v.foes.findIndex(u => u.dom > 0 && u.hp > 0) : -1, his = d < 0 ? '' : (FMOVE[moveKey(c, f.foes[d].id)].find(x => x[0] === 'D') || '').slice(1).split('|')[0];
  const den = v?.dom && artById(v.den) || c.art; Realm.set(v?.dom ? { name: den?.dom || '', art: den?.n || '', id: den?.id, tone: FILL[den?.t ?? 8] } : null, d >= 0 ? { name: his, art: '', tone: FILL[10] } : null, quiet || !SPEED[S.spd].ms);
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
$('hex').onclick = e => { if (e.target.closest('.turn') && !$('duel').hidden && duel.again) { duel.flip = !duel.flip; return duel.again(); } if (HEX.some(k => now.c.stats[k] !== undefined)) when(hexPage)(); };
$('hex').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); when(hexPage)(); } };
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
const isTool = id => Parts.whole() && TOOLS.some(t => t.id === id);
function wares(c) {
  const L = [...c.skills.filter(s => isTool(s.id)).map(s => ({ n: s.n, t: s.t, m: '特级' })), ...(c.gear || []).map(g => ({ n: g.n, t: GRADE_T[g.g], m: g.bad ? '破损' : GRADE[g.g], bad: g.bad }))], can = owns(c, 'smith');
  $('kit').hidden = arena || !(L.length || can && S.on); $('f-gear').innerHTML = L.map(x => `<span class="${x.bad ? 'bad' : ''}" style="color:${INK[Math.max(3, x.t)]}">${esc(x.n)}<i>${x.m}</i></span>`).join('') || `<span style="color:var(--dim)">还没有做出来</span>`;
}
function toys(c) {
  const L = c.dolls || []; $('toys').hidden = arena || !S.on || !L.length;
  $('f-toys').innerHTML = L.map(d => `<span class="${d.bad ? 'bad' : ''}" style="color:${INK[Math.max(3, d.grade)]}">${esc(d.n)}<i>${d.bad ? '坏了' : d.stay ? '看家' : TIER[d.grade]}</i></span>`).join('');
}
// 咒灵操术：肚子里有多少只，写上最厉害的几只，点开是图鉴
function belly(c) {
  const J = c.jar, none = !J || arena || !S.on || !hasArt(c, 'spirit'); $('belly').hidden = none; if (none) return; const L = Object.keys(J).filter(id => J[id] > 0).sort((a, b) => fpow(FOE[b]) - fpow(FOE[a])).slice(0, 3);
  $('f-belly').innerHTML = `<span style="color:#F6F2E6">${jarCount(J)}只</span>` + L.map(id => `<span style="color:${INK[foeGrade(id)]}">${jarName(id)}${J[id] > 1 ? `<i>${J[id]}只</i>` : ''}</span>`).join('');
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
  wares(c); toys(c); belly(c); c.skills.forEach(s => isTool(s.id) || add(skillName(c, s), s.t)); if (c.st) { if (c.kind?.id === 'curse' && c.grade) add(TONGUE[tongue(c)], 3 + tongue(c) * 2); (c.forms || []).forEach(f => add(FORMQ[f].n, FORMQ[f].t)); (c.extra || []).forEach(x => add(x.n, 8)); LABS.forEach(l => labLv(c, l.id) && add(`${l.n}${CN[labLv(c, l.id)]}阶`, l.t)); (c.scars || []).forEach(s => add(SCARS[s.k].n, s.fit ? 7 : 2)); }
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
  $('ties').children[1].innerHTML = l.map(r => `<li${WHO[r.id].n.length + r.b.n.length > 8 ? ' style="grid-column:1/-1"' : ''}><b>${thumb(r.id)}${esc(WHO[r.id].n)}</b><span style="color:${r.b.c}">${r.b.n}${passed(c, r.id) ? '<i class="late">已故</i>' : r.b.g && r.lv > 1 ? `<i>${'●'.repeat(r.lv)}</i>` : ''}</span></li>`).join('');
  $('b-webs').hidden = !web; $('b-net').classList.toggle('dim', !web);
  $('b-folk').textContent = n ? `交情和命运，已经改了${n === 2 ? '两' : cn2(n)}个人的命` : '交情和命运';
}
// 一仗里每一轮谁掉了多少血，平时收起来，点开才看
const isRound = p => !p.k && /^第[一二三四五六七八九十百]+轮，/.test(p.t);
function chapTale(P) {
  let h = ''; for (let i = 0; i < P.length; i++) {
    if (!isRound(P[i])) { h += `<p class="${P[i].k}">${esc(P[i].t)}</p>`; continue; }
    let j = i; while (j < P.length && isRound(P[j])) j++;
    h += `<details class="rounds"><summary>这一仗打了${j - i === 2 ? '两' : cn2(j - i)}轮，看每一轮</summary>${P.slice(i, j).map(p => `<p>${esc(p.t)}</p>`).join('')}</details>`; i = j - 1;
  } return h;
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
    const ch = st.ch[i], n = NODES[id], key = ch ? `${id}|${ch.n}|${ch.p.length}|${ch.win}|${ch.flag}|${i === st.ch.length - 1 && phase !== 'end'}` : `${id}|${!!st.end}|${chapName(c, id)}`;
    if (drawn[i] === key) return; drawn[i] = key;
    let li = box.children[i]; if (!li) { li = document.createElement('li'); box.append(li); }
    li.hidden = !ch && !!st.end;
    if (!ch) { li.style.removeProperty('--c'); li.innerHTML = `<div class="wait"><b${chapName(c, id) === n.n && !n.swap ? '' : ' class="alt"'}>${esc(chapName(c, id))}</b><small>${esc(n.date)}</small></div>`; return; }
    li.style.setProperty('--c', ch.flag ? FILL[12] : ch.win === 1 ? BONE : ch.win === 0 ? FILL[10] : '#6D7288');
    li.innerHTML = `<details${i === st.ch.length - 1 && phase !== 'end' ? ' open' : ''}><summary><b${ch.alt ? ' class="alt"' : ''}>${esc(ch.n)}</b><small>${esc(ch.date)}${ch.win === 1 ? '，胜' : ch.win === 0 ? '，负' : ''}</small></summary><div class="tale">${chapTale(ch.p)}</div></details>`;
  });
  while (box.children.length > st.path.length) box.lastElementChild.remove();
  drawn.length = st.path.length;
}
function ending(fresh) {
  const c = now.c, n = TIER[c.grade], curse = c.kind.id === 'curse', st = c.st;
  place(); set('end'); last = ''; panel(); fall(); paint(c);
  $('hub').style.color = iris(c.grade, c.trait?.id); $('paper').hidden = true; $('b-copy').textContent = '复制属性'; $('b-tale').textContent = '复制剧情';
  $('b-tale').hidden = !st; $('b-again').textContent = st ? '重走剧情' : '再抽一个'; $('go').textContent = st ? '回主界面' : '开始剧情';
  if (st) {
    big('结局', st.end.n, st.end.t, c.grade === c.firstGrade ? `评级${n}` : `从${TIER[c.firstGrade]}到${n}`);
    $('ask').textContent = `走过${st.ch.length}个时间节点，${st.wins}胜${st.loss}负`; word(st.end.n, st.end.t); say([{ t: st.end.d }]);
    $('deeds').innerHTML = st.flags.length ? '<h2>大事记</h2><ul>' + st.flags.map(f => `<li>${esc(f)}</li>`).join('') + '</ul>' : ''; { const L = lastOf(c), F = L.filter(o => o.ok).map(o => o.F), M = L.filter(o => !o.ok && st.seen['sc_' + o.F.id] && !moot(c, o.F.id)).map(o => o.F), N = M.filter(x => !STILL_HERE.has(x.id)).map(x => x.n), H = M.filter(x => STILL_HERE.has(x.id)); $('deeds').innerHTML += (F.length ? `<h2>他们后来</h2><ul class="later">${F.map(x => `<li>${x.later || x.n + x.now + '。'}</li>`).join('')}</ul>` : '') + (N.length ? `<p class="lost">没能救下来的是${listOf(N)}。</p>` : '') + (H.length ? `<p class="lost">${H.map(x => `${x.n}还是${x.was}。`).join('')}</p>` : ''); }
    { const T = lmFate(c); if (T.length) $('deeds').innerHTML += `<h2>这个世界后来</h2><ul class="later">${T.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`; }
    // 因为你才走成这样的事，从早到晚挑几件
    if (webOn(c) && st.w) { const B = lmBook(c).L.filter(e => e.mine && !e.dull && e.st !== 'me'), k = Math.min(6, B.length), P = Array.from({ length: k }, (_, i) => B[k < 2 ? 0 : Math.round(i * (B.length - 1) / (k - 1))]); if (k) $('deeds').innerHTML += `<h2>你牵出来的</h2><ul>${P.map(e => `<li>${esc(e.date)}，${esc(e.nm)}</li>`).join('')}</ul><div class="acts"><button class="plain" data-cause>${B.length > k ? `一共${B.length}件，从头看一遍` : '看看前因后果'}</button></div>`; }
    if (!st.rd || st.rd.v === 3) hallEnd(c);
  } else {
    big('综合评定', n, INK[c.grade], '');
    $('ask').textContent = `穿越到${c.era.date}`; word(c.era.n, c.era.t); say([{ t: c.heaven?.id === 'zero' && c.grade >= 9 ? GRADE_ZERO : (GRADE_D[c.grade] || GRADE_OVER)[curse ? 1 : 0] }]); $('deeds').innerHTML = '';
  }
  // 没活完的寿数还能接着花
  if (st && !st.rd && canOutlive(c)) { const l = restLeft(c), box = $('pick'); box.className = ''; box.hidden = false; box.innerHTML = `<button data-live><b>接着活下去</b><small>${l === Infinity ? '你不会老死，日子还长着，可以接着研究' : `${fullYears(c)}岁，还能活${Math.max(1, lifeSpan(c) - fullYears(c))}年，可以拿来接着研究`}</small></button>`; box.firstChild.onclick = () => { if (phase !== 'end') return; busy(); scrollTo({ top: 0 }); S.base = outlive(snap(now.c)); S.picks = []; S.on = true; redo(); keep(); show(); press(); }; }
  const bl = BOONS.filter(b => blessed(c, b.id)).map(b => b.n);
  $('combo').innerHTML = (bl.length ? `<h2>开局天赋</h2><p>${fated(c) ? '无下限和十种影法术直接到手，天赋全开' : bl.join('、')}</p>` : '') + (c.combos.length ? '<h2>联动</h2>' + c.combos.map(x => `<p><b>${esc(x.n)}</b>${esc(x.d)}</p>`).join('') : '');
  if (fresh && !calm.matches && (st ? st.end.t : c.grade) >= 10) burst(st ? st.end.t : c.grade);
}
// 结局页：拿到什么成就，这一局要不要存下来。一天一天走的局还有各条线走到了哪一步
function hallEnd(c) {
  const R = c.st.rd, box = $('deeds'), L = R ? rdFront(c, 12).filter(id => id !== 'day') : [], F = (c.st.won9 || []).map(id => FEATS.find(f => f.id === id)).filter(Boolean);
  let h = c.mine ? '' : wonList(F, isHard(c)); if (R) { h += `<h2>这一局有谁在动</h2><ul class="lines">${L.map(id => `<li><span>${esc(LNS[id].n)}</span><s><i style="width:${R.ln[id] * 20}%"></i></s></li>`).join('') || '<li>谁都没有动</li>'}</ul>`;
  const O = oldDeeds(c); if (O.length) h += `<h2>${esc(OLD[wOf(c).old].n)}那辈子</h2><ul>${O.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const D = roadDiff(c); h += `<h2>跟原作不一样的地方</h2>${D.length ? `<ul>${D.slice(0, 12).map(x => `<li>${esc(x)}</li>`).join('')}${D.length > 12 ? `<li>还有${D.length - 12}处</li>` : ''}</ul>` : '<p>一处都没有，原作里的事一件不差地发生了一遍。</p>'}`; }
  const keep9 = `<h2>记录</h2><div class="acts"><span class="kept">这一局已经记下来了。</span><button class="plain" data-look>翻翻以前的</button><button class="plain" data-drop>不留这一局</button></div>`;
  box.innerHTML = R ? h + keep9 + box.innerHTML : h + box.innerHTML + keep9; box.querySelector('[data-look]').onclick = () => past('done');
  box.querySelector('[data-drop]').onclick = e => { const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再点一下就删掉'; return; } PAST = PAST.filter(r => r.id !== S.id); keepPast(); b.parentElement.innerHTML = '<span class="kept">删掉了。</span>'; };
}
// 结局页上这一局新拿到的成就，连着换来的天赋，再挑三个下回可以去拿的
function wonList(F, hard) {
  const N = boonsLeft(+hard).slice(0, 3);
  return (F.length ? `<h2>这一局拿到的成就</h2><ul class="won">${F.map(f => { const b = giftOf(f.id); return `<li${b ? ' class="gift"' : ''}><b>${esc(f.n)}</b><small>${esc(f.d)}</small>${b ? `<i>${gaveOf(f.id)}</i>` : ''}</li>`; }).join('')}</ul>` : '')
    + (N.length ? `<h2>下一局可以去拿</h2><ul class="won next">${N.map(b => `<li><b>${b.n}</b><small>${b.d}</small><i>${b.how}</i></li>`).join('')}</ul>` : '');
}
// 开局先挑天赋，不想挑就随机。能挑哪些看拿到过什么成就，没到手的列在底下，写着怎么拿
let chosen = [], bagged = '', VET = 0;
// 这一版头一回打开的时候手里已经有打着的或者打完的局，就算老玩家，原来那些天赋都留给他。试玩页不算，那里从头挣
function vet(has) { try { let v = localStorage.getItem('jujutsu-vet'); if (v === null) localStorage.setItem('jujutsu-vet', v = has && /(github\.io|netlify\.app)$/.test(location.hostname) ? 1 : 0); VET = +v; } catch {} }
const TEN = '零一二三四五', hardPick = () => +(S.hard === 1), boonsNow = () => offerOf(hardPick(), VET);
// 还没到手的，眼下这个难度就能拿的排前头
const boonsLeft = (hard, got = featList()) => BOONS.filter(b => !b.gone && !b.bag && !boonOpen(b, got, VET)).map(b => ({ b, far: b.f.startsWith('n_') ? hard * 2 : b.f.startsWith('h_') ? 2 - hard * 2 : 1 })).sort((a, b) => a.far - b.far).map(x => x.b);
const booning = () => phase === 'pick' && $('pick').className === 'boons';
function boons() {
  place(); segs = slice(now.step); draw(); mark1(null); set('pick'); panel(); fall(); paint(now.c); realm(1);
  const box = $('pick'), L = boonsNow(), max = boonMax(), Z = boonsLeft(hardPick()); chosen = chosen.filter(id => L.some(b => b.id === id)).slice(0, max); const n = max - chosen.length;
  // 藏着的困难成就换来的行李，只能带一件；练出来的底子不用挑，写一行
  const B = bagsNow().filter(b => featList()[b.f]), P = plusOf(), base = P ? [Object.keys(P.s).map(nameOf).join('、') && Object.keys(P.s).map(nameOf).join('、') + (Object.keys(P.s).length > 1 ? '各高一级' : '高一级'), P.n && `另外多给${'零一两三四'[P.n]}级，转盘定给谁`].filter(Boolean).join('，') : ''; if (!B.some(b => b.id === bagged)) bagged = '';
  box.className = 'boons'; box.innerHTML = (base ? `<p class="base">从前练出来的底子：${base}。</p>` : '') + (B.length ? `<h3 class="bagh">行李，带一件</h3>${B.map(b => `<button data-bag="${b.id}" class="bag" aria-pressed="${bagged === b.id}"><b>${b.n}</b><small>${b.d}</small></button>`).join('')}<h3 class="bagh">天赋</h3>` : '') + L.map(b => `<button data-boon="${b.id}" aria-pressed="${chosen.includes(b.id)}"><b>${b.n}</b><small>${b.d}</small></button>`).join('')
    + (Z.length ? `<div class="locked"><h3>还有${Z.length}个没到手，做到了就归你</h3><ul>${Z.map(b => `<li><b>${b.n}</b><small>${b.d}</small><i>${b.how}</i></li>`).join('')}</ul></div>` : '');
  $('ask').textContent = (S.hard === undefined ? '' : LEVELS[S.hard].n + '，') + '开局天赋'; word(n ? `还能选${TEN[n]}个` : '选好了', 8); $('tell').textContent = ''; $('go').textContent = n ? (chosen.length ? '剩下的随机' : `随机${TEN[max]}个`) : '开始抽';
}
function endow() {
  const A = boonsNow(), max = Math.min(boonMax(), A.length); while (chosen.length < max) { const l = A.filter(b => !chosen.includes(b.id)); chosen.push(l[Math.floor(roll() * l.length)].id); }
  S.boon = [...chosen, ...(bagged ? [bagged] : [])]; S.plus = plusOf(); chosen = []; S.luck = Object.assign({}, ...BOONS.filter(b => S.boon.includes(b.id)).map(b => b.luck)); $('pick').className = ''; redo(); keep(); show();
  if (!(phase === 'pick' && now.step.key === 'era')) say([{ t: '你带着' + BOONS.filter(b => S.boon.includes(b.id)).map(b => b.n).join('、') + '来到了这个世界。' }, { t: phase === 'pick' ? now.step.askPick : now.step.ask }]);
  if (S.auto) timer = setTimeout(press, SPEED[S.spd].ms ? 900 : 60);
}
// 刚拿到的成就从顶上落下来一条，几个一起拿到就挨个来。点一下收走
const boonBy = id => BOONS.find(b => (b.f === id || b.f1 === id) && !b.gone), WON = [];
// 一个成就换来什么，写成一句
const giftOf = id => { const b = boonBy(id); return b ? `${b.bag ? '行李' : '天赋'}「${b.n}」，${b.d}` : PLUS_ONE[id] ? `以后每次开局，${nameOf(PLUS_ONE[id])}都高一级` : PLUS_ANY.includes(id) ? '以后每次开局多给一级，给哪一项由转盘定' : ''; }, gaveOf = (id, w = '换来') => (boonBy(id) ? w : '') + giftOf(id);
function award() { if (!S.on || !now?.c?.st || typeof featNew !== 'function') return; for (const f of featNew(now.c)) WON.push(f); if (WON.length && !award.on) tipWon(); }
function tipWon() {
  const f = WON.shift(), e = $('won'); award.on = !!f; if (!f) return; const b = giftOf(f.id);
  e.innerHTML = `<small>拿到成就</small><b>${esc(f.n)}</b><span>${esc(b ? gaveOf(f.id) : f.d)}</span>`; e.hidden = false; e.className = ''; void e.offsetWidth; e.className = 'in';
  const off = () => { clearTimeout(tipWon.t); e.className = 'out'; tipWon.t = setTimeout(() => { e.hidden = true; tipWon(); }, 260); }; e.onclick = off; clearTimeout(tipWon.t); tipWon.t = setTimeout(off, b ? 5200 : 3600);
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
  const c = now.c, st = now.step; undo = naming = null; $('go').style.visibility = ''; ahead(c);
  if (!S.on && !S.base && !S.picks.length && !S.boon) { if (!S.auto) return boons(); return endow(); }
  if (!st) { segs = slice({ list: eraList(c) }); draw(); mark1(null); ending(); return realm(1); }
  if (st.key === 'act') return arms(); if (st.key === 'bout') return bout();
  segs = slice(st); draw(); mark1(null);
  if (S.on && c.st.fresh) { title(c.st.say); return realm(1); }
  // 新剧情里要挑的直接摆出来，不用先点一下
  if (roadPick(st)) { paint(c); offer(); return realm(1); }
  set('ready'); panel(); fall(); paint(c); realm(1); $('hub').style.color = '';
  if (!S.on && st.pick && !S.auto) return offer();
  if (S.on) { const n = here(c); $('ask').textContent = st.card && !n ? '' : st.card ? n.date : restNow(c) ? `余生，${fullYears(c)}岁` : n.n ? `${n.date}，${chapNow(c).n || n.n}` : n.date; word(st.card ? n?.n || '开始剧情' : st.title); say(c.st.say); $('go').textContent = st.btn; return charms(); }
  $('ask').textContent = `第 ${c.log.length + 1} 抽`; word(st.title); say([{ t: st.ask }]); $('go').textContent = '抽取'; charms();
}

/* ---------- 背景 ---------- */
// 夜雨路口。路面按棋盘绘制，放在领域和招式特效下层，仅在尺寸改变时重绘。
function boardRect(w,h,foot,rows=6){
  if(globalThis.Handy?.on)return Handy.rect(w,h,rows);
  const lead=foot===60?78:62,avail=h-lead-57-foot-9;
  const tile=Math.max(1,Math.floor(Math.min((w-55)/6,(avail-3*(rows-1))/rows)));
  const side=tile*6+15,tall=tile*rows+3*(rows-1);
  return {side,tall,left:Math.floor((w-side)/2),top:lead+34+Math.floor((avail-tall)/2)};
}
// 五个时代 · 按事件切图，通用遭遇不继承上一场的画面。画在 src/scenes/ 里
const naraPlaces={
 n1:['平城京病坊','驱疫　僧人送来的水还在门边，病榻下传来窸窣声。'],
 n2:['佛塔基座','疱疮之灵　棺木落在塔下，石缝间传来数数声。'],
 n3:['长屋王邸','长屋王邸　空宅八年，月下仍有人吟诗。'],
 n5:['平城京东市','卖符　一张符换一斗米。有人顺着咒力找上了门。'],
 southGate:['东大寺南门（752年）','守大佛　想吃香火的东西从四面八方爬向大佛，南门归你守。'],
 n11:['奈良归途','夜路　走了半夜，那盏灯始终在十步之外。'],
 n12:['大佛脚下','偷吃香火　香烟散开，守南门的术师已经看见了你。'],
 e1:['罗生门二楼','罗生门　楼板下是平安京的长街。今晚，拔发的鬼看上了活人。'],
 e2:['藤原家考校','藤原北家　院里打一场，站着的人留下。'],
 e4:['贵人宅邸','贵人的生魂　守到丑时，屏风后忽然响起了脚步声。'],
 e7:['鸟边野','送葬归途　回来的路上，空推车越来越重。'],
 e8:['飞驒山谷 · 进山','随军进山　前队突然跪倒，里梅从高处走了下来。'],
 e9:['飞驒山谷 · 决战','迎战宿傩　宿傩放下碗站了起来。两侧山壁开始崩落。'],
 e12:['飞驒山谷 · 战后','山谷里的兵器　两支队伍的兵器散了一山谷。有人也盯上了你挑中的那几件。'],
 e15:['新尝祭 · 殿门','守殿门　宴席没散之前，谁也不许进出。'],
 e16:['新尝祭 · 宴席','敬酒　宿傩接过酒杯，抬起一根手指。殿柱齐齐断成两截。'],
 e19:['新尝祭 · 宫门外','宫门外的粥　排了两个时辰的队，身后忽然没了声音。'],
 d1:['御前比武场','跳进赛场　第三刀落下，半边看台塌进了坑里。'],
 d3:['禅院家练武场','替禅院家试招　在家主手下撑过一炷香，赏银百两。'],
 d4:['月下别院','暗杀家主　你趁着月色翻进了五条家主的别院。'],
 d5:['江户城外','辻斩　那人不要钱，只试刀。你故意一个人上了桥。'],
 d6:['关原古战场','关原的雾　仗打完好几年了，雾里还能听见喊杀声。'],
 mw1:['安土城遗址','安土城的火　城烧掉二十多年了，山上每到夜里还亮着火光。'],
 d8:['仙台城墙','挑战石流龙　石流龙叼着烟杆坐在城墙上，见你来了，问你能不能让他吃到饱。'],
 d9:['坍塌矿山','塌掉的矿山　矿口的怨气浓得让人站不住脚，下面还埋着几百个人。'],
 d10:['城下道场 · 昼','踢馆　从街头打到街尾，第七家道场的馆主已经等在门口。'],
 d11:['仙台码头','走私咒具　船刚靠岸，藩里的术师也到了。'],
 d13:['海上渔船','夜里的渔船　收网时，网里的东西开口说话了。'],
 d14:['雨中荒野','羂索的推荐　鹿紫云一扛着长棍站在雨里，问你怕不怕打雷。'],
 d17:['雷后荒村','雷后的荒村　鹿紫云一走后，咒灵搬进了空屋。'],
 d18:['城下道场 · 暮','下一个对手　羂索让你先试试这人的斤两，再决定要不要送到鹿紫云一面前。'],
 i1:['加茂寺院','寺院里的灯　灯亮了九个月，每个月都传出一次哭声。'],
 i3:['熊本城外','熊本的亡灵　西南战争刚打完，田里夜夜有人操练。'],
 i5:['明治街道','关灯以后　灯一灭就有人失踪。你打着灯笼，走在队尾。'],
 i7:['第三驿站 · 夜','押送九相图　九个箱子还在，抬箱子的人却一个都没醒过来。'],
 i8:['驿站外 · 晨','劫箱子　守了三天，押送的队伍终于来了。'],
 i11:['铁路隧道','修铁路的山　工人说隧道里有人在哭。'],
 b1:['五条家雪庭','守护摇篮　后半夜，院墙上多了一行脚印。'],
 b4:['五条家回廊','天价悬赏　你接下了六眼的悬赏，护卫已在廊下等你。'],
 b6:['城郊仓库','全城搜捕　术师们搜遍整条街，把你堵在仓库里。'],
 b7:['公寓楼道','停电的楼道　楼道尽头，有东西贴着天花板往这边爬。'],
 p2:['酒店楼梯口','诅咒师集团Q　你守在楼梯口，先撞上了闯进酒店的诅咒师。'],
 p3:['高专结界内','伏击　回到结界里，五条悟刚刚收起无下限。'],
 p12:['薨星宫入口','薨星宫　沿着石阶往下走，穿过古树下的入口。'],
 p9:['冲绳海水浴场','海里的影子　救生员说，水底下有手。']
};
function naraPlace(c){
 const st=c?.st,id=st?.ev?.id;
 if(st?.sim)return Object.hasOwn(naraPlaces,c.battleScene)?c.battleScene:'';
 if(st?.rd){const s=groundOf(c);return Object.hasOwn(naraPlaces,s)?s:'';}
 const far=typeof mapPlace==='function'?mapPlace(c):'';if(far&&Object.hasOwn(naraPlaces,far))return far;
 const chapter=st?.path?.[st.i],own=typeof NODES==='undefined'?'':NODES[chapter]?.ev?.find(e=>e.id===id)?.place;
 if(own&&Object.hasOwn(naraPlaces,own))return own;
 if(chapter==='edo2'&&['d8','d9','d10','d11','d13'].includes(id))return id;
 if(chapter==='edo3'&&['d14','d17','d18'].includes(id))return id;
 if(chapter==='birth'&&['b1','b4','b6','b7'].includes(id))return id;
 if(chapter==='plasma'&&['p2','p3','p9','p12','p13','p14'].includes(id))return id==='p13'?'p3':id==='p14'?'p12':id;
 if(chapter==='meiji1'&&['i1','i2','i3','i5'].includes(id))return id==='i2'?'i1':id;
 if(chapter==='meiji2'&&['i7','i8','i11'].includes(id))return id;
 if(chapter==='edo1'&&['d1','d3','d4','d5','d6','mw1'].includes(id))return id;
 if(chapter==='heian2'&&['e8','e9','e12'].includes(id))return id;
 if(chapter==='heian3'&&['e15','e16','e19'].includes(id))return id;
 if(chapter==='heian1'&&['e1','e2','e4','e5','e7'].includes(id))return id==='e5'?'e4':id;
 if(chapter==='nara1'&&['n1','n2','n3','n5'].includes(id))return id;
 if(chapter==='nara2'&&['n8','n11','n12'].includes(id))return id==='n8'?'southGate':id;
 return commonPlace(st,chapter,id);
}
// 没有专门画过的遭遇，从同一个年代的景里挑一处。咒灵和人各有常去的地方，现代多半还是夜里的路口
const COMMON={nara:['n11 n2','n5 southGate'],heian:['e7 e1','e19 e4'],edo:['d17 d6 d14','d5 d18'],meiji:['i11 i5','i5 i3'],now:['','']};
function commonPlace(st,chapter='',id){
 const foe=st?.fight?.foes?.[0]?.id||[].concat(st?.ev?.foe||[])[0];if(!id||!foe)return '';
 const age=/^(nara|heian|edo|meiji)\d/.exec(chapter)?.[1]||'now';
 if(foe==='umi')return age==='now'?'p9':'d13';if(foe==='dojo')return 'd10';
 const L=COMMON[age][typeof isFiend==='function'&&!isFiend(foe)?1:0].split(' ');let h=7;for(const q of chapter+id+(st.days??''))h=(h*31+q.charCodeAt(0))>>>0;
 return L[h%L.length];
}
const nightAgain=()=>{if(arena)nightStreet()};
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
        #stage.fight.long:not(.bout){height:clamp(470px,min(100vw + 226px,74svh),800px)}
      }
      #stage.fight:not(.bout) .tactics,#stage.fight:not(.bout) #duo{
        inset:var(--board-top) auto auto var(--board-left);
        width:var(--board-size);height:calc(var(--board-tall) + 23px);
      }
      #stage.fight:not(.bout) #duo{left:calc(var(--board-left) - 6px);width:calc(var(--board-size) + 12px)}
      #stage.fight .tactics .squares{grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(var(--rows,6),minmax(0,1fr))}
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
  // 每处背景一个文件，在 src/scenes/ 里。没下完先画夜雨路口，到了马上换
  const fq=now?.c?.st?.fight,rows=fq?.rows||6,mood=sceneMood(fq),scene=naraPlace(now?.c),gate=!!scene,map=MapArt.has(scene),art=map?MapArt.get(scene,nightAgain):null,draw=map?art&&((g,w,h,l,t,s,lead,id,tall)=>MapArt.draw(art,g,w,h,l,t,s,tall,lead)):Parts.scenes[scene],spot=fq?.qi&&PLACES[QI[fq.qi]?.scene]?QI[fq.qi].scene:gate||!now?.c?.st?'':now.c.st.rd?groundOf(now.c):mapPlace(now.c);
  if(gate&&!map&&!draw)Parts.place(scene)?.then(ok=>{if(ok&&arena)nightStreet()});
  stage.classList.toggle('long',rows>6);
  stage.classList.toggle('south-gate',gate);
  const w=stage.clientWidth,h=stage.clientHeight,d=Math.min(2,devicePixelRatio||1);
  const foot=innerWidth>=920?60:46,handy=!!globalThis.Handy?.on;
  const key=[w,h,d,foot,scene,!!draw,handy,rows,mood,spot].join();
  if(!w||h<160||road.dataset.size===key)return;
  const extra=gate&&!handy?Math.min(108,Math.max(40,Math.floor((h-330)*.30))):0;
  const {side,tall,left,top:baseTop}=boardRect(w,h-extra,foot,rows),top=baseTop+extra;
  stage.style.setProperty('--board-left',left+'px');
  stage.style.setProperty('--board-top',top+'px');
  stage.style.setProperty('--board-size',side+'px');stage.style.setProperty('--board-tall',tall+'px');stage.style.setProperty('--rows',rows);
  road.dataset.size=key;road.width=Math.round(w*d);road.height=Math.round(h*d);
  const g=road.getContext('2d'),sx=(side+3)/6,sy=sx;
  g.scale(d,d);
  if(draw){
   const lead=handy?44:foot===60?78:62,T=top+21.5,k=(side+3)/600;draw(g,w,h,left-1.5,T,side+3,lead,scene,tall+3);
   if(!map)Parts.up(g,w,T-178*k*Parts.far(T,k,lead),{b1:'#12162c',b4:'#12162c'}[scene]);
   return}
  if(PLACES[spot]){paintScene(g,w,h,left-1.5,top+21.5,side+3,tall+3,spot,mood);return}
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
// GPT 画的地图，名字在 maps.js 里，网页版那一份到得晚
Parts.then(()=>Object.assign(naraPlaces,MAP_NAMES));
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
// 规矩那几页要用到的数：你现在每一招打多少、同一档的招在不同人手里打多少。字写在 rules.js
function mightOf() {
  const c = now.c; let mine = '';
  if (c.st && !c.st.end && c.st.i >= 0) {
    const st = c.st, keep = [st.fight, st.ev]; st.ev = { kill: 0 }; const f = st.fight = newFight(c, 's1', st.ev), L = menu(c, kit(c), f).filter(o => o.val && o.gi !== 4).sort((a, b) => b.val - a.val); [st.fight, st.ev] = keep;
    const m = L[0].val;
    mine = `<p>你有${f.hpM}血，咒力${f.ceM ? '一共' + f.ceM : '一点都没有'}。</p>${Object.keys(WAYS).map(w => L.filter(o => o.way === w)).filter(l => l.length).map(l => `<h3>${WAYS[l[0].way]}招</h3>` + l.map(o => `<div class="odd two"><span>${esc(o.n)}</span><u style="--c:${FILL[Math.max(4, o.t)]};width:${(o.val / m * 100).toFixed(1)}%"></u><i>${o.val}</i><i>${o.cost ? '咒力' + o.cost : ''}</i></div>`).join('')).join('')}`;
  }
  const lv = [['二级', 5.9], ['一级', 7.8], ['标特', 11.4], ['超特', 16], ['超特+1', 18.1], ['超特+4', 21.5]], K = [['虚招', .7], ['常规', 1.05], ['重招', 1.4], ['压箱底', 1.85], ['领域', 1.8]];
  return { mine, lv, kinds: K, rateS };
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
    ['制作咒骸，做成什么样子', SHAPES], ['制作咒骸，特性', TRICK], ['新认识的人', Object.values(BOND).filter(b => b.w)], ['立场对立的人', Object.values(BOND).filter(b => b.x).map(b => ({ ...b, w: b.x }))],
    ['平时，练一次能涨多少', [{ n: '没有长进', w: 26, t: 2 }, { n: '涨一级', w: 62, t: 7 }, { n: '连涨两级', w: 9, t: 10 }]], ['打赢以后', GROW.map(o => ({ ...o, w: o.w[0] }))], ['打输以后', GROW.map(o => ({ ...o, w: o.w[1] }))], ['高级技巧', SKILLS.filter(k => HIGH[k.id]).map(k => ({ ...k, w: HIGH[k.id] }))], ['输给要你命的对手', FATE.map(o => ({ ...o, w: o.w[2] }))]];
  const step = now.step && !now.step.card && now.step.key !== 'act' ? now.step : null, part = (t, c, a, b) => Rules.card(t, c, `<div class="opts">${G.slice(a, b).map(([n], i) => `<button data-g="${a + i}" aria-pressed="${!i}">${n.replace('，', ' ')}</button>`).join('')}</div><div class="out">${table(G[a][1])}</div>`);
  const U = { ...mightOf(), odds: (step ? Rules.card(phase === 'done' || phase === 'card' ? '下一抽是' + esc(step.title) : esc(step.title), '#FF7A70', table(step.list)) : '')
    + Rules.card('怎么看这些数', '#FFD35C', `<p>转盘上每一格有多宽，转到它的机会就有多大，指针停在哪一格就是哪个结果。</p><p>下面写的是基础概率。真转的时候还会按时代、身份、年纪、家族、特殊体质和前面抽到的属性再调整，身份那几张表是按${e.era.n}算的。</p><p>天赋越高，平时练习和打完仗以后越容易涨。每一项都能一路涨到超特，再往上还有超特+1、超特+2，越往上越难涨。五条悟、宿傩、八十年后的虎杖悠仁和达布拉也只到超特+1，再往上就只有你一个人了。天赋最高是妖孽。</p>`)
    + part('抽身份', '#8FB0FF', 0, 12) + part('抽术式和体质', '#FF9AC8', 12, 27) + part('抽属性和技巧', '#7CF0A8', 27, 34) + part('剧情里', '#C3A2FF', 34, G.length) };
  // 点一个名字，底下那张表就换成它的
  $('odds-b').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); b.parentNode.nextElementSibling.innerHTML = table(G[b.dataset.g][1]); };
  $('odds-t').innerHTML = Rules.TABS.map(([id, n]) => `<button role="tab" data-tab="${id}">${n}</button>`).join(''); $('odds-t').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { Rules.at = b.dataset.tab; Rules.paint(now.c, U); $('odds').scrollTop = 0; } };
  // 还在抽人物的时候先看概率，进了剧情先看怎么打
  Rules.at = now.c.st ? 'fight' : 'odds'; Rules.paint(now.c, U);
  $('odds').showModal();
}
// 从开局到现在涨了哪些、学会了什么
function grown(c, h) {
  const up = STATS.filter(s => c.first && c.stats[s.id] !== c.first[s.id]).map(s => `${s.n}${lvn(s.id, c.first[s.id])}→${lvn(s.id, c.stats[s.id])}`), got = c.skills.filter(s => !h?.skills?.some(x => x.id === s.id)).map(s => skillName(c, s));
  return [c.firstGrade !== c.grade ? `从${TIER[c.firstGrade]}长到${TIER[c.grade]}` : '', up.join('，'), got.length ? '学会了' + got.join('、') : ''].filter(Boolean).join('。');
}
// 几月几日几点
const clockAt = t => { const d = new Date(t); return t > 1e12 ? `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''; };
const KINDS_SAVED = ['你存的', '自动', '读档之前'], levelTag = c => `<em class="${isHard(c) ? 'hard' : ''}">${isHard(c) ? '困难' : '正常'}${c.mine ? '，自定' : ''}</em>`;
const playing = r => r.id === S.id && S.on && !now.c.st?.end;
// 存档那一页放哪几局：没打完的，还有打完了但是留着进度的
function openRuns() { const K = Box.list(); return PAST.filter(r => r.p || playing(r) || r.b && K.some(e => e.id === r.id)).sort((a, b) => playing(b) - playing(a) || (b.at || b.id) - (a.at || a.id)); }
// 存档、记录、成就在同一页里换着看
let TAB = 'save';
function past(tab = 'save') {
  park(); TAB = tab; document.querySelectorAll('#past-t [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  const wake = r => { try { return revive(r.p || r.b || r.h); } catch { return null; } }, K = Box.list();
  const mine = (c, st, day) => `<p>${esc([day, who(c), c.sex && c.sex !== 'o' ? sexText(c) : '', ageText(c), eraWord(c)].filter(Boolean).join('，'))}</p><p class="dim">${esc([artOf(c), c.trait ? traitOf(c) : ''].filter(Boolean).join('，'))}　<i style="color:${INK[c.grade]}">${st && c.firstGrade !== c.grade ? TIER[c.firstGrade] + '到' : ''}${TIER[c.grade]}</i>${st ? `　${st.wins}胜${st.loss}负` : ''}</p>`;
  // 没打完的一局：走到哪了，底下是这一局存下的进度
  const open = r => {
    const c = wake(r); if (!c) return ''; const st = c.st, me = playing(r), end = st?.end, hard = isHard(c), L = K.filter(e => e.id === r.id);
    return `<article class="run${end ? '' : ' open'}${me ? ' me' : ''}" data-id="${r.id}"><div class="top"><b${end ? ` style="color:${INK[end.t] || '#fff'}"` : ''}>${esc(end ? `打完了，${end.n}` : placeOf(c).n || placeOf(c).day)}</b>${levelTag(c)}</div>${mine(c, st, !end && placeOf(c).n ? placeOf(c).day : '')}
      <p class="dim">${me ? '正在打的就是这一局' : clockAt(r.at || r.id) + (end ? '打完的' : '停下的')}${hard && !end ? '。困难只有走一步记一步的这一份，读不回去' : ''}</p>
      ${L.length ? `<ul class="keeps">${L.map(e => `<li data-k="${e.k}"><span><b>${esc([e.d, e.n].filter(Boolean).join('　'))}</b><small>${KINDS_SAVED[e.kind]}，${clockAt(e.at)}</small></span><button class="plain" data-load>读档</button><button class="plain" data-drop>删掉</button></li>`).join('')}</ul>` : ''}
      ${end ? '<p class="dim">读回去算新的一局，这个结局还留在记录里。</p>' : `<footer><button class="plain" data-open>接着打</button>${me && !hard ? '<button class="plain" data-keep>存一份</button>' : ''}${me ? '' : '<button class="plain" data-del>删掉</button>'}</footer>`}</article>`;
  };
  const drawn = r => { const c = wake(r); return c ? `<article class="run drawn" data-id="${r.id}"><div><b>${esc(artOf(c))}<i style="color:${INK[c.grade]}">${TIER[c.grade]}</i></b><small>${esc([who(c), c.sex && c.sex !== 'o' ? sexText(c) : '', ageText(c), eraWord(c)].filter(Boolean).join('，'))}</small></div><button class="plain" data-open>开始剧情</button><button class="plain" data-del>删掉</button></article>` : ''; };
  const done = r => {
    const c = wake(r); if (!c) return ''; const st = c.st, R = st.rd, end = st.end || {}, g = grown(c, r.h);
    const steps = R ? (R.past || []).map(x => { const [k, o] = x.split('.'), B = PLOT[k]; return B && B.open ? [B.n, B.out.find(q => q.id === o)?.n || ''] : null; }).filter(Boolean) : st.ch.map(h => [h.n, h.win === 1 ? '赢' : h.win === 0 ? '输' : '']), lines = R ? rdFront(c, 5).filter(id => id !== 'day') : [];
    return `<article class="run" data-id="${r.id}"><div class="top"><b style="color:${INK[end.t] || '#fff'}">${esc(end.n || '')}</b>${levelTag(c)}<time>${clockAt(r.at || r.id)}</time></div>${mine(c, st)}
      ${steps.length ? `<ol class="steps">${steps.map(([a, o]) => `<li><span class="a">${esc(a)}</span>${o ? `<span class="o">${esc(o)}</span>` : ''}</li>`).join('')}</ol>` : ''}
      ${lines.length ? `<ul class="lines">${lines.map(id => `<li><span>${esc(LNS[id].n)}</span><s><i style="width:${R.ln[id] * 20}%"></i></s></li>`).join('')}</ul>` : ''}
      <p class="how">${esc(end.d || '')}</p>${g ? `<p class="grew">${esc(g)}。</p>` : ''}<footer><button class="plain" data-open>看全程</button><button class="plain" data-del>删掉</button></footer></article>`;
  };
  const L = openRuns(), H = PAST.filter(r => !r.p && !r.b && !playing(r)), D = PAST.filter(r => r.b).sort((a, b) => (b.at || b.id) - (a.at || a.id)), got = featList(), n = Object.keys(got).filter(k => FEATS.some(f => f.id === k)).length;
  $('past-b').innerHTML = tab === 'save' ? (L.map(open).join('') || '<p>还没有打到一半的局。剧情每走一步都会自动记下来，关掉网页再打开，还能接着打。</p>') + (H.length ? `<h3>抽好了还没开始的角色</h3>${H.map(drawn).join('')}` : '')
    : tab === 'done' ? D.map(done).join('') || '<p>打完一局会记在这里。</p>'
    : featPage(got, n);
  if (!$('past').open) { $('past').showModal(); $('past').scrollTop = 0; }
}
// 成就：上面九个格子挑一类，底下每一条都写着怎么拿。藏着的没拿到只给一句提示。正走着的这一局做到几个了也写出来
const FEAT_TABS = [['gift', '有奖励'], ['save', '救人'], ['beat', '强敌'], ['fight', '打法'], ['life', '活法'], ['old', '古代'], ['grow', '练级'], ['lv', '难度'], ['hid', '藏着的']]; let featAt = 'gift'; const GIFT_BY = ['开局天赋', '开局行李', '开局底子'];
const giftKind = f => { const b = boonBy(f.id); return b ? b.bag ? '开局行李' : '开局天赋' : '开局底子'; };
function featPage(got, n) {
  const A = FEATS, next = FEAT_STEP.find(x => n < x), of = t => A.filter(f => t === 'gift' ? giftOf(f.id) : f.g === t), L = of(featAt), head = f => featAt === 'gift' ? giftKind(f) : f.at || '', live = S.on && now.c?.st && !now.c.st.end && !now.c.mine ? now.c : null;
  const row = f => {
    const g = got[f.id], hid = f.hid && !g, b = giftOf(f.id), k = live && !g && f.p && featFits(f, isHard(live)) ? f.p(live) : null;
    return `<li class="${[g && 'got', f.lv === 1 && 'hard'].filter(Boolean).join(' ')}"><b>${hid ? '？？？' : esc(f.n)}</b>${f.lv === undefined ? '' : `<em>${LEVELS[f.lv].n}</em>`}${g ? `<time>${g.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日')}</time>` : ''}<p>${esc(hid ? f.hid : f.d)}</p>${k?.[0] ? `<small>${k[0] < k[1] ? `这一局到现在${k[0]}${k[2]}，还差${k[1] - k[0]}${k[2]}` : '这一局已经够数了，活着打完就拿到'}</small>` : ''}${hid ? '<i>换来一件行李</i>' : b ? `<i>${gaveOf(f.id, g ? '换来' : '能换')}</i>` : ''}</li>`;
  };
  let was = null; const list = L.slice().sort((a, b) => featAt === 'gift' ? GIFT_BY.indexOf(giftKind(a)) - GIFT_BY.indexOf(giftKind(b)) : 0).map(f => { const h = head(f), t = h !== was ? (was === null ? '' : '</ul>') + (h ? `<h3>${h}</h3>` : '') + '<ul class="feats">' : ''; was = h; return t + row(f); }).join('') + '</ul>';
  return `<div class="fsum"><b>${n}<small>/${A.length}</small></b><p>${next ? `再拿${next - n}个，开局能多带一个天赋` : `开局能带${TEN[boonMax(got)]}个天赋`}<s><i style="width:${Math.min(100, n / (next || A.length) * 100)}%"></i></s></p></div>`
    + `<div class="ftabs" role="tablist">${FEAT_TABS.map(([id, t]) => { const X = of(id); return `<button role="tab" data-feat="${id}" aria-selected="${id === featAt}"><b>${t}</b><small>${X.filter(f => got[f.id]).length}/${X.length}</small></button>`; }).join('')}</div>` + list;
}
function sheet(c) {
  const t = id => lvn(id, c.stats[id]);
  return ['【咒术回战转盘】', `时代：${c.st?.rd?.w?.old ? eraWord(c) : c.era.date + '，' + c.era.n}`, `身份：${c.kind.n}，${c.branch.n}`, c.sex && `性别：${sexText(c)}`, c.age !== undefined && `年龄：${ageText(c)}`, c.clan && `家族：${c.clan.n}`, `生得术式：${artOf(c)}${c.lost ? `（原本是${c.lost.n}，被天与咒缚夺走）` : ''}`, `特殊体质：${traitOf(c)}`,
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
// 自动：转盘、选项、打架都替你走下去
function autoRun(on) { if (naming) letgo(); S.auto = !!on; if (S.auto) shut(); keep(); label(); if (S.auto && ['ready', 'done', 'card', 'pick'].includes(phase)) press(); if (!S.auto && phase === 'pick') clearTimeout(timer); if (!S.auto && (phase === 'card' || phase === 'done' && !chained)) clearTimeout(timer); }
// 速度；打架的规矩：每次问、都自己打、都用转盘，下一架开始算
Menu.bind({ get now() { return now; }, get S() { return S; }, get PAST() { return PAST; }, get drawn() { return useArt; }, thumb, placeOf, whereAt, who, sexText, ageText, eraWord, artOf, esc, INK, Box, auto: autoRun, speed: v => { S.spd = v; keep(); label(); }, way: v => { S.way = v; keep(); label(); } });
let sure = 0;
const resetSay = on => { const b = $('b-reset'); b.dataset.sure = on ? 1 : ''; b.querySelector('b').textContent = on ? '再点一下' : '重来'; if (on) b.querySelector('small').textContent = '真要从头再转一个人就再点一下'; else Menu.paint(); };
$('b-reset').onclick = () => {
  if ((S.picks.length || S.base) && phase !== 'end' && Date.now() - sure > 2500) { sure = Date.now(); resetSay(1); setTimeout(() => resetSay(0), 2500); return; }
  sure = 0; anew();
};
function anew() {
  shut(); park(); busy(); S.wish = nextWish.take(); resetSay(0); $('wheel').classList.remove('swap'); S.auto = false; label(); S.base = S.hero = null; S.picks = []; S.on = false; S.boon = S.luck = S.plus = undefined; redo(); keep(); show();
}
// 有些页面要用到后下的那一半代码，没到齐就等到了再开。等的时候要是已经往下走了，就不再跳出来
const when = fn => (...a) => { const at = now, ph = phase; if (Parts.whole('page', () => { if (now === at && phase === ph) fn(...a); })) return fn(...a); say([{ t: '这一页还在下载，好了自己会打开。' }]); };
const shut = Menu.shut;
$('b-home').onclick = () => home();
for (const [b, page] of [['b-save', () => past('save')], ['b-odds', odds], ['b-past', () => past('done')], ['b-rct', mendPage], ['b-net', netPage], ['b-face', facesOpen]]) $(b).onclick = () => { if (!Parts.whole()) $(b).querySelector('small').textContent = '还在下载，下好了自己打开'; when(page)(); }; $('b-webs').onclick = netPage;
for (const [id, page] of [['toys', dollPage], ['kit', gearPage], ['belly', () => Picker.book()]]) { $(id).onclick = when(page); $(id).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); when(page)(); } }; } $('b-folk').onclick = folkPage;
for (const id of ['r-rct', 'd-rct']) { $(id).onclick = when(mendPage); $(id).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); when(mendPage)(); } }; }
$('b-menu').onclick = () => S.auto ? autoRun(false) : Menu.open();
document.querySelectorAll('dialog:not(#start)').forEach(d => d.onclick = e => { const b = d.getBoundingClientRect(); if (e.target.closest('[data-close]') || e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top)) d.close(); });
$('past-t').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { past(b.dataset.tab); $('past').scrollTop = 0; } };
$('past').addEventListener('close', () => { if (titleScreen.open) ready(true); });
$('past-b').onclick = e => {
  const tab = e.target.closest('[data-feat]'); if (tab) { featAt = tab.dataset.feat; past('feat'); $('past-b').querySelector(`[data-feat="${featAt}"]`)?.focus({ preventScroll: true }); return; }
  const hit = s => e.target.closest(s), box = hit('[data-id]'), r = box && PAST.find(r => String(r.id) === box.dataset.id); if (!r) return;
  // 删东西点两下才算
  const twice = b => { if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = '再点一下'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '删掉'; } }, 2500); return false; };
  const k = hit('[data-k]')?.dataset.k, load = hit('[data-load]'), drop = hit('[data-drop]'), keepIt = hit('[data-keep]'), del = hit('[data-del]');
  if (load) { if (!swapRun(() => unstash(k))) load.textContent = '读不出来'; return; }
  if (drop) { if (twice(drop)) { Box.drop(x => x.k === k); past(TAB); } return; }
  if (keepIt) { const x = stash(0); if (!x) { keepIt.textContent = '存满了，先删几份'; return; } past(TAB); const b = $('past-b').querySelector('[data-keep]'); if (b) b.textContent = x.again ? '这里存过了' : '存好了'; $('past-b').querySelector(`[data-k="${x.k}"]`)?.classList.add('new'); return; }
  if (del) { if (twice(del)) { PAST = PAST.filter(x => x !== r); keepPast(); past(TAB); } return; }
  if (!hit('[data-open]')) return;
  if (playing(r)) { $('past').close(); shut(); if (titleScreen.open) titleScreen.close(); return; }
  if (!swapRun(() => resume(r))) hit('[data-open]').textContent = '读不出来';
};
async function copy(b, t) {
  try { await navigator.clipboard.writeText(t); b.textContent = '已复制'; }
  catch { const p = $('paper'); p.hidden = false; p.value = t; p.focus(); p.select(); b.textContent = '请手动复制'; }
}
$('b-copy').onclick = when(e => copy(e.target, sheet(now.c)));
$('b-tale').onclick = e => copy(e.target, tale(now.c));
$('b-again').onclick = () => { if (phase !== 'end') return; busy(); scrollTo({ top: 0 }); if (S.on) begin(); else fresh(); };
let held = 0, hold = 0;
$('pick').onclick = e => {
  if (held) return held = 0; if (phase !== 'pick') return;
    if (now.step?.key === 'act' && e.target.closest('[data-endturn]')) return choose('apEnd');
  const bn = e.target.closest('[data-boon]'), nm = e.target.closest('[data-name]'), sy = e.target.closest('[data-stay]');
  if (sy) { staying = +!staying; sy.setAttribute('aria-pressed', !!staying); sy.textContent = staying ? '以后都这么打，菜单里能改回来' : '以后都这么打，别再问了'; return; }
  const bg = e.target.closest('[data-bag]'); if (bg) { bagged = bagged === bg.dataset.bag ? '' : bg.dataset.bag; return boons(); }
  if (bn) { const id = bn.dataset.boon; if (chosen.includes(id)) chosen = chosen.filter(x => x !== id); else if (chosen.length < boonMax()) chosen.push(id); return boons(); }
  if (nm) { if (naming) point(segs[+nm.dataset.name]); const y = $('say').getBoundingClientRect().top; if (y < 0) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; } const tab = e.target.closest('[data-tab]'); if (e.target.closest('[data-all]')) return finishFight();
  if (tab) return toTab(+tab.dataset.tab);
  const to = e.target.closest('[data-to]'); if (to) return to.disabled ? 0 : queue(+to.dataset.to);
  const b = e.target.closest('[data-i]'); if (!b) return; clearTimeout(timer); const st = now.step, o = st.pick[b.dataset.i];
  if (staying && now.c.st?.ph === 'way') { S.way = o.id === 'hand' ? 1 : 2; staying = 0; label(); }
  if (st.key === 'act') { if (firstTap(e, o.id)) { lookAt(b, asCast(o)); if (o.risk) deck.sure = o.id; return; } if (o.off || deck.placing?.id === o.id && Glance.armed === o.id) return deck.aim ? Glance.drop() : 0; if(deck.inspect)return showCastZone(o); if (o.risk && deck.sure !== o.id) { deck.sure = o.id; b.classList.add('sure'); b.querySelector('small').textContent = '再点一次'; return say([{ t: o.tip + '。真要叫它就再点一次。', k: 'foe' }]); } if (o.fuseAsk) return fuseOpen(); if (o.op) return OpUI.on?.id === o.id ? OpUI.fire() : OpUI.start(o); if (o.ask) return Picker.ask(o);
    const extra = o.ap.boost ? deck.ritual || 0 : 0, f = now.c.st.fight;
    if (extra && o.ap.cost + extra > apLeft(f)) return;
    if(o.qi && o.cells){ if(o.cells.length<2)return choose(o.id+'@'+now.c.st.fight.at+'@0@'+o.cells[0]); clearTimeout(timer); deck.placing={id:o.id,name:o.n,count:1,spots:[],cells:o.cells}; deck.fold=false; deck.mover='me'; deck(); return $('stage').scrollIntoView({block:'start',behavior:'instant'}); }
    if(o.summon && !o.ap.charge)return chooseSpawn(o.id,o.n,o.summon);
    return choose(o.id + (extra ? '@' + f.at + '@' + extra : '')); } const s = !o.via && segs.find(s => s.o.id === o.id); if (s) spin(s, o); else land(st, null, o, true);
};
$('pick').onpointerdown = e => {
  touched = e.pointerType || 'mouse'; held = 0; clearTimeout(hold); const b = e.target.closest('.deck [data-i]'); if (!b || phase !== 'pick' || touched === 'mouse' || now.step?.key !== 'act') return;
  hold = setTimeout(() => { held = 1; lookAt(b, asCast(now.step.pick[b.dataset.i])); }, 320);
};
$('pick').onpointerup = $('pick').onpointercancel = $('pick').onpointerleave = () => clearTimeout(hold);
$('pick').oncontextmenu = e => { if (e.target.closest('.deck')) e.preventDefault(); };
function label() { $('b-menu').textContent = S.auto ? '停下' : '菜单'; $('b-menu').classList.toggle('run', S.auto); Menu.paint(); }

// picker.js 在另一个文件里，要用到这边的东西都从 Desk 拿
globalThis.Desk = { get now() { return now; }, get phase() { return phase; }, get view() { return view; }, set view(v) { view = v; }, esc, deck, form, choose, chooseSpawn, redeck: () => deck(), hush: () => clearTimeout(timer), art: id => { loadFaces(); const k = faceId(id); return FACE[k] || FACE0[k] || ''; }, face: id => { const s = faceOf(id); return s && drew(s) ? s : ''; }, ink: t => INK[t], gauge, realm, field, pop, blow, quake, flashy, word, emptySpot };
let wide = 0;
const ro = new ResizeObserver(() => { const w = $('stage').clientWidth * 1e4 + $('stage').clientHeight; if (w === wide || !now) return; wide = w; scenery(); if(arena)form(); Realm.size(); Fx.size(); fall(); spare = null; draw(); });

/* ---------- 开始界面 ---------- */
// 手上有打到一半的局，头一档就是继续；挑哪一档，大按钮就写哪一档的事。转盘拨到哪一格也算挑了哪一档
const pending = () => S.on ? !now.c.st?.end : !!now.c.log?.length;
// 离最后那一天还有多久
const daysLeft = c => { const d = c.st?.rd?.day, n = d ? dayNo('2018-12-24') - d : 0; return n > 730 ? `还有${Math.round(n / 365.25)}年` : n > 0 ? `还有${n}天` : ''; };
// 故事停在哪一句。打架的流水账跳过去，太短的往前多带一句，引号要成对
function lastLine(c) {
  const A = c.st?.ch || [], n = (s, q) => s.split(q).length;
  for (let i = A.length - 1; i >= 0 && i > A.length - 4; i--) for (let j = A[i].p.length - 1; j >= 0; j--) {
    const t = A[i].p[j].t || ''; if (!t || /\d+血|^第.{1,3}轮|行动点|^这一次的对手/.test(t)) continue;
    const S = t.match(/[^。！？]+[。！？]*[”’]?/g) || [t]; let s = S.pop(); while (S.length && ((S[S.length - 1] + s).length < 42 || n(s, '“') < n(s, '”'))) s = S.pop() + s; return s;
  }
  return '';
}
// 街上的大屏幕写什么，楼上亮几扇窗。拿到一个成就亮一扇，新亮的那几扇会闪几下
function street() {
  const c = now.c, left = pending() && S.on ? daysLeft(c) : ''; let n = 0, old = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('jujutsu-feats')) || {}).length; old = +localStorage.getItem('jujutsu-lit') || 0; if (n !== old) localStorage.setItem('jujutsu-lit', n); } catch {}
  Gate.street(left ? '离新宿决战' : '12月24日', left || '新宿决战', n, Math.min(n, old));
}
let LV = 0;
function pickLevel(l) {
  const was = LV; LV = l; const on = pending(), run = l === 'go', o = LEVELS[l], b = $('start-go'), c = now.c;
  for (const x of $('start-lv').children) x.setAttribute('aria-pressed', x.dataset.lv === String(l));
  const L = run ? [[S.on ? LEVELS[+isHard(c)].n : LEVELS[S.hard]?.n, whereAt(c, now.step)].filter(Boolean).join('　'), S.on ? lastLine(c) : ''] : [o.k, o.off ? '' : !on ? nextGift(l) : S.on ? '现在这一局会留在存档里，随时能接着打。' : now.step ? '抽到一半的这个角色不会留下来。' : '现在这个角色会留在存档里。'];
  b.innerHTML = `<b>${run ? '继续游戏' : o.off ? '还没做好' : on ? '新开一局' : '开始游戏'}<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M1 1V23L19 13.5Q20 12 19 10.5Z" fill="currentColor"/></svg></b>${L.filter(Boolean).map((t, i) => `<small class="${run && L[1] ? i ? 'hook' : 'dim' : i ? 'dim' : ''}">${esc(t)}</small>`).join('')}`;
  // 点着换的时候，卡片上的字从右边一行一行滑进来；用手拨的时候换得快，就直接换
  if (was !== l && $('start').open && !Gate.moving && !matchMedia('(prefers-reduced-motion:reduce)').matches) [...b.children].forEach((x, i) => x.animate?.([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: i * 45, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }));
  b.setAttribute('aria-disabled', !run && !!o.off); Gate.face(run ? S.on ? +isHard(c) : S.hard || 0 : l);
}
// stay：从别的页面退回来，刚才挑的那一档还留着
function ready(stay) {
  const box = $('start'), b = $('start-go'), on = pending(), n = openRuns().length;
  Gate.gold = bagsNow().every(b => featList()[b.f]); Gate.wake(); box.classList.remove('load'); box.classList.toggle('going', on);
  b.disabled = false; b.onclick = () => { if (Gate.busy) return; if (LV === 'go') return Gate.dive(() => box.close()); if (!LEVELS[LV].off) newRun(LV); };
  $('start-make').disabled = false; $('start-make').onclick = () => Gate.busy || makeOpen();
  for (const id of ['start-save', 'start-past']) $(id).disabled = false; $('start-save').querySelector('i').textContent = n || '';
  pickLevel(stay === true && (LV !== 'go' || on) ? LV : on ? 'go' : S.hard || 0); street();
}
// 回到开始界面。手上这一局就停在这里
function home() { shut(); if (S.auto) autoRun(false); keep(); showTitleScreen(); ready(); }
// 下一个能换到的天赋，写在开始按钮底下
const nextGift = l => { const b = boonsLeft(l)[0]; return b ? `天赋「${b.n}」：${b.how.replace(/^(正常|困难)难度，/, '')}` : ''; };
// 自己定人物。定好了直接进剧情，手上没打完的那一局照旧停进存档
function makeOpen() { Maker.open({ ink: INK, esc, who, art: artOf, trait: traitOf, sex: sexText, age: ageText, hard: LV === 1 || LV === 'go' && S.hard === 1 ? 1 : 0, start: makeGo }); }
function makeGo(c, hard) {
  // 剧情那一半代码还没到齐就先等着，在按钮上写下到哪了
  const b = $('make-go'), say = t => { b.textContent = t; }; if (!Parts.whole('go', () => { say('开始剧情'); if ($('make').open) makeGo(c, hard); }, p => say(p < 0 ? '断了，再点一下' : `剧情下载中 ${p}%`))) return;
  S.hard = hard; anew(); S.hero = S.base = snap(c); S.picks = []; S.boon = c.boon; S.luck = {}; S.id = Date.now(); logRun({ id: S.id, h: S.hero, b: null }); redo(); $('make').close(); begin(); Gate.dive(() => $('start').close());
}
const newRun = l => { S.hard = l; anew(); Gate.dive(() => $('start').close()); };
Gate.onpick = pickLevel;
$('start-lv').onclick = e => { const l = e.target.closest('[data-lv]')?.dataset.lv; if (l && !Gate.busy) pickLevel(l === 'go' ? l : +l); };
for (const [id, tab] of [['start-save', 'save'], ['start-past', 'done']]) $(id).onclick = () => {
  // 这两页要用到后下的那一半代码，没到齐就在按钮上写下到哪了
  const b = $(id), t = b.dataset.t ||= b.firstChild.textContent, show1 = x => { b.firstChild.textContent = x; }; if (Parts.whole('page', () => { show1(t); if ($('start').open) past(tab); }, p => show1(p < 0 ? '断了，再点一下' : `下载中${p}%`))) { show1(t); past(tab); }
};
// 开始按钮：剧情还在下就写下到哪了，断在半路就让人点一下接着下
const waiting = p => { $('start').classList.add('load'); const b = $('start-go'); b.disabled = p >= 0; b.textContent = p < 0 ? '没下载完，点这里接着下' : `正在加载剧情 ${p}%`; b.style.setProperty('--p', p + '%'); b.onclick = () => Parts.resume(); };
function open(s) {
  // 存档停在剧情里的，等代码到齐了才能接着算
  const later = () => !Parts.whole('go', () => open(s), waiting); if (s && (s.on || !FITS.includes(s.rule)) && later()) return;
  if (s) seat(s, 1); vet(s?.on || PAST.some(r => r.b || r.p));
  try { redo(); S.picks = S.picks.slice(0, now.used); scenery(); label(); show(); } catch (e) { if (e instanceof ReferenceError && later()) return; throw e; }
  ro.observe($('stage')); ready();
  // 开头忙完了，把剩下的字也一片片下好，后面就不会先出一下别的字体
  setTimeout(async () => { if (!navigator.connection?.saveData) for (const f of [...document.fonts || []]) if (f.status === 'unloaded') await f.load().catch(() => {}); }, 3000);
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
  const mine = d?.v === 5 ? d : d?.picks ? null : unpackSave(read(KEY)); if (mine) return open(mine);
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
  if (!e.error || !now || HOME && !(e.filename || '').startsWith(HOME)) return;
  // 后一半代码还没到就用上了：等到齐了，从这一步重来
  if (e.error instanceof ReferenceError && !Parts.whole('go', () => { redo(); show(); }, p => { $('go').textContent = p < 0 ? '断了，点这里接着下' : `还在下载 ${p}%`; })) return; const at = [S.id, S.on, S.picks.length, now.c?.st?.i].join(); if (at === fell) return;
  fell = at; $('chant').hidden = true; $('chant').innerHTML = ''; Fx.stop(); $('blow').className = $('cast').className = ''; jump = false; show(); if (S.auto) timer = setTimeout(press, 600);
});
// 先显示标题页，避免存档初始化时露出天赋选择页。
const titleScreen = $('start');
titleScreen.addEventListener('cancel', e => e.preventDefault());
titleScreen.addEventListener('keydown', e => {
  if (e.key === 'Escape') return e.preventDefault(); if (e.target !== titleScreen && !e.target.closest('#start-lv') || $('start-go').disabled) return;
  // 键盘：左右键拨转盘，回车开始
  if (e.key === 'Enter' && e.target === titleScreen) return $('start-go').click();
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], L = pending() ? ['go', 0, 1, 2] : [0, 1, 2]; if (d) { pickLevel(L[(L.indexOf(LV) + d + L.length) % L.length]); e.preventDefault(); }
});
function showTitleScreen() {
  if (!titleScreen.open) { titleScreen.tabIndex = -1; titleScreen.showModal(); titleScreen.focus(); }
}
showTitleScreen();
addEventListener('pageshow', e => { if (e.persisted) showTitleScreen(); });
const hot = window.claude?.hot;
hot?.snapshot?.(pack);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

/* ---------- 开始界面和公告 ---------- */
// 最新的写在最前面，版本号和日期跟着第一条走。写给玩家看，一条说一件事，点三下大眼睛那个不写
const PATCH_NOTES = [
  { v: '2.1', d: '2027.01.02', l: [
    '剧情换回一站一站往前走的走法，每一站都会停下来让你自己选去做什么🧐',
    '每一站能做的事补到了三四件以上，看不懂的剧情都重新写过，前面做过的事后面会有人提起来',
    '选年代改成一条时间线，想从哪一年开始就点哪一年',
    '战国删掉了，第六天魔王改成在江户、明治和2018年出现，它会当着你的面把沙门信玄吞下去，两只的本事一起用',
    '咒灵、咒骸和不会老死的人不用再签羂索的契约，一年一年自己活到后面的年代',
    '出云多了八岐大蛇，八颗头全砍下来能拿到天丛云',
    '想和五条悟一起打宿傩，要先转一个实力鉴定的盘，他觉得你够强才会让你一起上',
    '成就全部重写，一共一百三十七个，每一个都写清楚怎么拿',
    '调伏式神单独成了一个环节，先定在哪里调伏，再看有没有人看见',
    '百鬼夜行可以不发生，没有羂索的涩谷也会换成另外一晚',
    '现代的战场换成了五十多张新地图，很多招式的特效重新画过',
    '手机上的菜单和打仗界面重新排过，走路的时候会写还能走几步',
    '2.0 里没打完的那一局还在，打开就能接着玩',
  ] },
  { v: '2.0', d: '2027.01.01', l: [
    '剧情整个重写了，从开局那年一天天往下走，一直走到新宿决战🧐',
    '五条悟、夏油杰、羂索他们都会自己拿主意，没人插手就照原作走，你改了一处，后面跟着全变',
    '从古代开局能过完一辈子，那时候改掉的事到了现代还算数',
    '新宿决战有十五种，对手是谁看你这一局怎么走，救下来的人那天会赶来帮忙',
    '开局先挑难度，困难只看得到对手的手势，也不能倒回',
    '正常难度随时能存好几份档，大事开始前还会自动存一份',
    '空下来的日子能接活、找人切磋，攒够了钱去买咒具',
    '加了七十八个成就',
    '开始界面重画了，手机和电脑各一套',
    '1.1 里没打完的那一局还在，打开就能接着玩',
  ] },
  { v: '1.2', d: '2026.12.31', l: [
    '打仗换成六乘六的棋盘，走位、距离、地形全都算数🧐',
    '每一招都有自己的打法，能铺火、结冰、立墙、埋雷、换位、打断',
    '能力值练上去，招式本身也会变，不只是伤害变大',
    '对手和咒灵各有各的特性，老套的招全换了一遍',
    '咒灵操术能收咒灵了，漩涡想扔几只就扔几只',
    '投射咒法能把一秒里的动作先排好，再一口气演完',
    '两个新的开局天赋，骨骼惊奇和不落俗套，更容易抽到好术式',
    '新画了四十多处战场，两百来张头像',
    '点招式会浮出介绍和范围图，手机上再点一下才出招',
    '手机上打仗一屏看全，横过来也能打',
  ] },
  { v: '1.1', d: '2026.12.27', l: ['优化网状叙事🧐'] },
], VER = PATCH_NOTES[0].v;
{
  const seen = () => { try { return localStorage.getItem('jujutsu-news'); } catch { return null; } };
  $('ver').textContent = `版本 ${VER} · ${PATCH_NOTES[0].d}`; $('start-ver').textContent = 'v' + VER;
  $('news-b').innerHTML = PATCH_NOTES.map(n => `<h3>v${n.v}<small>${n.d}</small></h3><ul>${n.l.map(t => `<li>${t}</li>`).join('')}</ul>`).join('');
  $('start-news').querySelector('i').hidden = seen() === VER;
  $('start-news').onclick = () => { $('news').showModal(); $('start-news').querySelector('i').hidden = true; try { localStorage.setItem('jujutsu-news', VER); } catch {} };

}
/* ---------- 点三下大眼睛：眼睛醒过来，挑一局的生得术式 ---------- */
{
  const box = $('start'), hit = $('start-eye'), cv = $('start-fx'), still = matchMedia('(prefers-reduced-motion:reduce)'), GROUPS = ['clan', 'special', 'origin', 'strong', 'common'], shade = Gems.hue, six = box.querySelector('.six');
  let taps = 0, tm = 0, busyEye = false, want = '';
  const mine = () => (now?.c?.tier === undefined && !S.on ? S.wish : '') || nextWish.get();
  const badge = () => { const a = artById(mine()); $('start-wish').textContent = a ? a.n : ''; box.style.setProperty('--iris', a ? shade(a.id) : '#5CEBFF');
    // 挑好的术式一直在大眼睛里，光也是它的颜色
    if (a) { box.style.setProperty('--gem', Gems.glow(a.id)); six.innerHTML = Gems.iris(a.id); box.classList.add('awake'); } else { box.style.removeProperty('--gem'); six.innerHTML = Gems.six(); } Gate.stir?.(); };
  const early = () => !S.on && now?.c?.tier === undefined;
  const untouched = () => !S.on && !S.base && !S.picks.length && !S.boon;
  function list() {
    let i = 0; $('wish-b').innerHTML = GROUPS.map(t => `<h3>${ART_TIERS[t].n}</h3><div class="arts">${artsIn(t).map(a => `<button data-art="${a.id}" style="--c:${shade(a.id)};--g:${Gems.glow(a.id)};--i:${Math.min(16, i++)}" aria-pressed="${a.id === want}">${Gems.eye(a.id, t[0])}<b>${a.n}</b></button>`).join('')}</div>`).join(''); foot();
  }
  function foot() {
    const a = artById(want), f = $('wish-f'); f.hidden = !a; if (!a) return; f.style.setProperty('--c', shade(a.id)); f.style.setProperty('--g', Gems.glow(a.id));
    f.innerHTML = `<div class="who">${Gems.eye(a.id, 'f')}<span><b>${a.n}</b><small>${a.by || ''}</small></span></div><p>${a.d}</p><div class="do">${early() ? (untouched() ? '<button data-do="now">就要它</button>' : '<button data-do="now">这一局就用</button><button data-do="new">重新开一局</button>') : `<button data-do="new">重新开一局</button><button data-do="keep">留到下一局</button>`}${mine() === a.id ? '<button data-do="off">不要了</button>' : ''}</div>`;
  }
  $('wish-b').onclick = e => { const b = e.target.closest('[data-art]'); if (!b) return; want = b.dataset.art; $('wish-b').querySelectorAll('[data-art]').forEach(x => x.setAttribute('aria-pressed', x === b)); foot(); };
  $('wish-f').onclick = e => {
    const d = e.target.closest('[data-do]')?.dataset.do; if (!d) return;
    if (d === 'off') { box.classList.remove('awake'); nextWish.set(''); if (early()) { S.wish = undefined; redo(); keep(); show(); } want = ''; }
    else if (d === 'now') { nextWish.set(''); S.wish = want; redo(); keep(); show(); }
    else { nextWish.set(want); if (d === 'new') anew(); }
    // 挑完回到开始界面，接着挑难度
    badge(); $('wish').close(); ready(true);
  };
  // 没挑中的眼睛隔一会儿有一只眨一下
  let winks = 0; const wink = () => { if (!$('wish').open) { clearInterval(winks); winks = 0; return; } const B = [...$('wish-b').querySelectorAll('[aria-pressed=false]')].filter(b => { const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }), b = B[Math.floor(Math.random() * B.length)]; if (!b) return; b.classList.add('bl'); setTimeout(() => b.classList.remove('bl'), 130); };
  const openWish = () => { want = mine(); list(); if (!still.matches) { const b = $('wish-b'); b.classList.add('in'); setTimeout(() => b.classList.remove('in'), 900); winks ||= setInterval(wink, 700); } const w = $('wish'); w.showModal(); w.scrollTop = 0; if (!still.matches) { const r = hit.getBoundingClientRect(), x = r.left + r.width / 2 - w.getBoundingClientRect().left, y = r.top + r.height / 2; w.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)` }], { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)' }); } };
  // 闭眼，表盘倒着转起来，四周的光全被吸进去，猛地睁开，最后钻进瞳孔里
  function openEye() {
    busyEye = true; box.dataset.tap = ''; if (still.matches) { box.classList.add('awake'); Gate.stir(); busyEye = false; return openWish(); }
    const T = 2900, g = cv.getContext('2d'), k = Math.min(1.5, devicePixelRatio || 1), W = box.clientWidth, H = box.clientHeight, o = box.getBoundingClientRect(), r = hit.getBoundingClientRect(), X = r.left - o.left + r.width / 2, Y = r.top - o.top + r.height / 2, R = r.width / 2, M = Math.hypot(W, H), TAU = Math.PI * 2;
    cv.width = W * k; cv.height = H * k; cv.hidden = false;
    let s0 = 77; const rnd = () => (s0 = s0 * 16807 % 2147483647) / 2147483647, sg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a))), out = q => 1 - (1 - q) ** 3, at = (l, a) => [X + Math.cos(a) * l, Y + Math.sin(a) * l];
    const LINES = Array.from({ length: 70 }, () => [rnd() * TAU, rnd(), .5 + rnd(), rnd()]), CR = Array.from({ length: 11 }, (_, i) => { let a = i / 11 * TAU + rnd() * .4; return Array.from({ length: 8 }, (_, j) => at(R * (1.02 + j * .36), a += (rnd() - .5) * .16 * (j > 0))); }), SH = Array.from({ length: 34 }, () => [rnd() * TAU, .5 + rnd(), 8 + rnd() * 24, rnd() * 6, Math.floor(rnd() * 4)]), COL = ['#F6F2E6', '#5CEBFF', '#8F3DFF', '#FF3B30'];
    const poly = (P, f, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (w) { g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = w; g.stroke(); } g.fillStyle = f; g.fill(); }, OPEN = .5;
    const lidA = box.querySelector('.lid').animate([{ transform: 'none', offset: 0 }, { transform: 'scaleY(.04)', offset: .06 }, { transform: 'scaleY(.04)', offset: OPEN - .012, easing: 'cubic-bezier(.1,1.5,.4,1)' }, { transform: 'scale(1.42)', offset: OPEN + .05 }, { transform: 'scale(1.22)', offset: OPEN + .14 }, { transform: 'scale(1.22)', offset: 1 }], { duration: T });
    const spinA = box.querySelector('.turn').animate([{ transform: 'none', offset: 0 }, { transform: 'none', offset: .12, easing: 'cubic-bezier(.7,0,.9,.6)' }, { transform: 'rotate(-1080deg)', offset: OPEN, easing: 'cubic-bezier(.1,.7,.3,1)' }, { transform: 'rotate(-1440deg)', offset: 1 }], { duration: T });
    const camA = box.querySelector('.dial').animate([0, .1, .2, .3, .4, .46, OPEN].map((t, i) => ({ transform: `translate(${i % 2 ? i * 1.3 : -i * 1.3}px,${i % 3 ? -i : i}px) scale(${1 - .02 * i})`, offset: t })).concat([{ transform: 'scale(1.14)', offset: OPEN + .03 }, { transform: 'none', offset: OPEN + .14 }, { transform: 'none', offset: .8, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'scale(2.6)', offset: 1 }]), { duration: T });
    const lampA = [...box.querySelectorAll('.e-lit, .g-aura')].map(e => e.animate([{ opacity: 1, offset: 0 }, { opacity: 0, offset: .05 }, { opacity: 0, offset: OPEN - .01 }, { opacity: 1, offset: OPEN + .015 }, { opacity: 1, offset: 1 }], { duration: T }));
    const t0 = performance.now(); let opened = false;
    const tick = t => {
      const p = Math.min(1, (t - t0) / T); if (!box.open) { [lidA, spinA, camA, ...lampA].forEach(a => a.cancel()); cv.hidden = true; busyEye = false; return; }
      if (p >= OPEN && !opened) { opened = true; box.classList.add('awake'); Gate.stir(); }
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
    if (busyEye || Gate.busy || Gate.dragged) return; clearTimeout(tm); taps++; box.dataset.tap = taps; tm = setTimeout(() => { taps = 0; box.dataset.tap = ''; }, 1400);
    if (taps > 2) { taps = 0; clearTimeout(tm); return openEye(); }
    if (!still.matches) box.querySelector('.dial').animate([0, -1, 1, -.6, .4, 0].map(m => ({ transform: `translate(${m * 7 * taps}px,${-m * 3 * taps}px) rotate(${m * 1.6 * taps}deg)` })), { duration: 300 });
  };
  badge();
}
}
