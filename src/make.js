// 自定人物：时代、身份、术式、体质、属性、技巧、天赋全由玩家自己挑。抽角色那一套照旧走一遍，每一步都停在挑好的那一格，属性最后照单子填
// 这样定出来的人带着 mine 的记号，不算成就。页面上的事都在 Maker.open 里，ui.js 只管把定好的人送进剧情
const Maker = (() => {
  const SAVE = 'jujutsu-make', STAT_IDS = STATS.map(s => s.id), topOf = id => id === 'gift' ? 12 : TIER.length - 1;
  // 开打以后才管用的那些天赋才摆出来，抽角色时候用的在这里没有意义
  const GIFTS = ['tough', 'first', 'edge', 'multi', 'flash', 'rct', 'charm', 'late', 'heir', 'cicada', 'see', 'back'];
  const roll = L => { const W = L.reduce((a, o) => a + Math.max(0, +o.w || 0), 0); let r = Math.random() * W; for (const o of L) { r -= Math.max(0, +o.w || 0); if (r < 0) return o; } return L[L.length - 1]; };
  // 天与咒缚拿走的那几项、六眼定死的咒操，自己改不了
  const locked = (c, id) => c.heaven && id !== 'gift' && PACT[c.heaven.id].from.includes(id) ? PACT[c.heaven.id].keep : fixed(c, id);
  const allArtsOf = c => Object.keys(tierW(c)).filter(t => t !== 'none').flatMap(t => artList({ ...c, tier: t }).map(a => ({ ...a, tier: t })));

  // 照单子 p 造一个人。单子上没写、或者这个身份用不了的，就随机。opts 里是每一步能挑的格子
  function build(p) {
    const was = [newChar.boon, newChar.wish, newChar.plus]; newChar.boon = [...(p.boon || [])]; newChar.wish = ''; newChar.plus = null; const c = newChar(); [newChar.boon, newChar.wish, newChar.plus] = was; c.mine = 1;
    const opts = {}, take = (s, o) => { const l = { key: s.key, title: s.title, o, p: 1, own: true }; c.shift = null; c.log.push(l); s.put(o); l.shift = c.shift?.t; };
    let arts = null, filled = 0;
    for (let n = 0, s; n < 300 && (s = nextStep(c)); n++) {
      const L = s.list, at = id => L.find(o => String(o.id) === String(id)); let o;
      if (s.key === 'tier') {
        const A = opts.arts = allArtsOf(c), can = L.some(o => o.id === 'none'); arts = (p.arts ? p.arts.filter(id => A.some(a => a.id === id)) : null);
        if (arts && !arts.length && !can) arts = null; opts.bare = can; o = arts ? arts.length ? at(A.find(a => a.id === arts[0]).tier) || { id: A.find(a => a.id === arts[0]).tier, n: '', w: 1, t: 1 } : at('none') : roll(L);
      } else if (s.key === 'art') o = arts && at(arts[0]) || (arts = null, roll(L));
      else if (s.key === 'seals') o = arts ? L.find(q => q.id === 's' + arts.length) || L[0] : L[0];
      else if (s.key === 'xtier') o = at(opts.arts.find(a => a.id === arts[c.arts?.length + 1 || 1])?.tier) || roll(L);
      else if (s.key === 'xart') o = at(arts[c.arts?.length + 1 || 1]) || roll(L);
      else if (s.key === 'has') { opts.trait = traitList(c); const y = p.trait === undefined ? roll(L).id === 'yes' : opts.trait.some(t => t.id === p.trait); o = at(y ? 'yes' : 'no'); }
      else if (s.stat) {
        // 属性一次填完
        if (filled++) break;
        for (const id of STAT_IDS) { const k = locked(c, id); if (k !== undefined) { c.stats[id] = k; continue; } const st = id === s.key ? s : null, v = p.stats?.[id]; c.stats[id] = v ? Math.min(topOf(id), v) : roll((st || { list: STAT_W.map((w, i) => ({ id: i + 1, w })) }).list).id; c.raw[id] = c.stats[id]; c.log.push({ key: id, title: nameOf(id), o: { id: c.stats[id], n: lvn(id, c.stats[id]), t: c.stats[id] }, p: 1, own: true }); }
        c.arted = c.arts?.length || 0; c.over = ''; continue;
      } else if (s.key === 'want' && p.skills) {
        // 挑好的技巧一个个学。有的要先学会前一个才能学，所以多过两遍；学不了的就不要了
        c.want = 0; let left = [...p.skills].slice(0, 8);
        for (let k = 0; k < 3 && left.length; k++) left = left.filter(id => { const q = skillPool(c).find(x => x.id === id); if (!q) return true; c.log.push({ key: 'skill', title: '技巧', o: { ...q, raw: q.n, n: skillName(c, q) }, p: 1, own: true }); c.skills.push(q); c.want++; return false; });
        continue;
      } else if (s.key === 'want' || s.key === 'skill') o = roll(L);
      else { opts[s.key] = L; o = p[s.key] === undefined ? roll(L) : at(p[s.key]) || roll(L); }
      take(s, o);
    }
    opts.skills = skillPool(c); finish(c); c.first = { ...c.stats }; c.firstGrade = c.grade; c.shift = null;
    return { c, opts };
  }
  // 把造好的人抄回单子，往后改一项，别的都不动
  const copy = (c, p) => ({ boon: p.boon || [], hard: p.hard || 0, seals: p.seals || 1, era: c.era.id, kind: c.kind.id, sex: c.sex, branch: c.branch.id, age: c.log.find(l => l.key === 'age')?.o.id, clan: c.log.find(l => l.key === 'clan')?.o.id, arts: c.lost ? [c.lost.id] : c.art ? [c.art.id, ...(c.arts || [])] : [], trait: c.trait?.id || '', heaven: c.heaven?.id, stats: { ...p.stats, ...Object.fromEntries(STAT_IDS.filter(id => locked(c, id) === undefined).map(id => [id, c.stats[id]])) }, skills: c.skills.filter(s => !s.free).map(s => s.id) });

  /* ---------- 页面 ---------- */
  let env = null, P = null, now = null, row = '';
  const $ = id => document.getElementById(id), esc = t => env.esc(t);
  function redo(p) { now = build(p); P = copy(now.c, p); try { localStorage.setItem(SAVE, JSON.stringify(P)); } catch {} draw(); }
  // 一行一样，点开底下摆出能挑的
  function line(key, name, val, L, on, tip = '') {
    const open = row === key;
    return `<li class="${open ? 'open' : ''}"><button data-row="${key}" aria-expanded="${open}"><span>${name}</span><b>${esc(val)}</b></button>${open ? `${tip ? `<p>${tip}</p>` : ''}${L.map(([h, G]) => `${h ? `<h4>${esc(h)}</h4>` : ''}<div class="ops">${G.map(o => `<button data-op="${esc(o.id)}" aria-pressed="${on(o)}">${esc(o.n)}</button>`).join('')}</div>`).join('')}<small class="what"></small>` : ''}</li>`;
  }
  function draw() {
    const { c, opts } = now, E = env, one = (key, name, cur) => opts[key]?.length ? line(key, name, cur, [['', opts[key].map(o => ({ id: o.id, n: key === 'era' ? (o.date.match(/^\d+年/)?.[0] || '') + o.n : o.n }))]], o => String(o.id) === String(P[key])) : '';
    const A = ['common', 'strong', 'clan', 'special', 'origin'].map(t => [ART_TIERS[t]?.n || '别的', opts.arts.filter(a => a.tier === t)]).filter(x => x[1].length), sk = new Set(P.skills), pool = [...c.skills.filter(s => sk.has(s.id)), ...opts.skills.filter(s => !sk.has(s.id))];
    const top = $('make').scrollTop;
    $('make-b').innerHTML = `<div class="mk-top"><b style="color:${E.ink[c.grade]}">${TIER[c.grade]}</b><p>${esc([E.who(c), E.sex(c), E.age(c), c.era.date].filter(Boolean).join('，'))}<br>${esc([E.art(c), c.trait ? E.trait(c) : ''].filter(Boolean).join('，'))}</p></div>
      <div class="two">${LEVELS.slice(0, 2).map((l, i) => `<button data-hard="${i}" aria-pressed="${P.hard === i}">${l.n}</button>`).join('')}</div>
      <h3>来历</h3><ul class="mk">${one('era', '时代', c.era.date + '，' + c.era.n)}${one('kind', '身份', c.kind.n)}${one('branch', '出身', c.branch.n)}${one('sex', '性别', E.sex(c) || '没有')}${one('age', '年纪', E.age(c))}${one('clan', '家族', c.clan?.n || '没有')}
      ${line('arts', '术式', c.lost ? `没有，原本是${c.lost.n}` : E.art(c), [...(opts.bare ? [['', [{ id: '', n: '没有术式' }]]] : []), ...A], o => o.id ? P.arts.includes(o.id) : !P.arts.length, `<span class="ops">${[1, 2, 3, 4].map(n => `<button data-seal="${n}" aria-pressed="${n === seals()}">刻${'一两三四'[n - 1]}个</button>`).join('')}</span>${seals() > 1 ? '点亮的里头，头一个是主要的。' : ''}`)}
      ${opts.trait ? line('trait', '特殊体质', E.trait(c), [['', [{ id: '', n: '没有' }, ...opts.trait.map(t => ({ id: t.id, n: t.n }))]]], o => o.id === (P.trait || '')) : ''}${one('heaven', '咒缚补给', c.heaven?.n || '')}
      ${line('skills', '技巧', c.skills.length ? c.skills.map(s => skillName(c, s)).join('、') : '没有', [['', pool.map(s => ({ id: s.id, n: skillName(c, s) }))]], o => sk.has(o.id), '最多八个，有些要先学会前一个才冒出来。')}
      ${line('boon', '天赋', P.boon.length ? P.boon.map(id => BOONS.find(b => b.id === id).n).join('、') : '没有', [['', GIFTS.map(id => BOONS.find(b => b.id === id)).filter(b => b.lv === undefined || b.lv === P.hard)]], o => P.boon.includes(o.id), '想带几个带几个。')}</ul>
      <h3>属性<button class="plain" data-all="max">全拉满</button><button class="plain" data-all="roll">重掷</button></h3><ul class="st">${STATS.map(s => { const v = c.stats[s.id], k = locked(c, s.id) !== undefined; return `<li><label for="mk-${s.id}">${s.n}</label><input type="range" id="mk-${s.id}" data-st="${s.id}" min="1" max="${topOf(s.id)}" value="${v}"${k ? ' disabled' : ''}><b style="color:${E.ink[v]}">${lvn(s.id, v)}</b>${k ? `<small>${c.heaven ? '天与咒缚拿走了' : '六眼定死的'}</small>` : ''}</li>`; }).join('')}</ul><p class="dim">自己定的人物不算成就，打完照样留在记录里。</p>`;
    $('make').scrollTop = top; if (row) what(cur());
  }
  const cur = () => ({ era: now.c.era, kind: now.c.kind, branch: now.c.branch, clan: now.c.clan, arts: now.c.art, trait: now.c.trait, heaven: now.c.heaven }[row]);
  const what = o => { const e = $('make-b').querySelector('.what'); if (e) e.textContent = o?.d || ''; };
  const seals = () => Math.max(P.seals || 1, P.arts.length || 1);
  const flip = (L, id, max) => L.includes(id) ? L.filter(x => x !== id) : L.length < max ? [...L, id] : L;
  function click(e) {
    const t = s => e.target.closest(s), r = t('[data-row]'), o = t('[data-op]'), h = t('[data-hard]'), a = t('[data-all]'), sl = t('[data-seal]');
    if (sl) return redo({ ...P, seals: +sl.dataset.seal, arts: P.arts.slice(0, +sl.dataset.seal) });
    if (r) { row = row === r.dataset.row ? '' : r.dataset.row; return draw(); }
    if (h) { P.hard = +h.dataset.hard; P.boon = P.boon.filter(id => { const lv = BOONS.find(b => b.id === id).lv; return lv === undefined || lv === P.hard; }); return redo(P); }
    if (a) return redo({ ...P, stats: a.dataset.all === 'max' ? Object.fromEntries(STAT_IDS.map(id => [id, topOf(id)])) : {} });
    if (!o) return; const id = o.dataset.op;
    if (row === 'boon') { const q = { ...P, boon: flip(P.boon, id, 20) }; redo(q); return what(BOONS.find(b => b.id === id)); }
    if (row === 'skills') { const d = now.opts.skills.find(s => s.id === id) || now.c.skills.find(s => s.id === id); redo({ ...P, skills: flip(P.skills, id, 8) }); return what(d); }
    if (row === 'arts') { const d = now.opts.arts.find(s => s.id === id); const k = seals(), A = P.arts; redo({ ...P, arts: !id ? [] : k < 2 ? [id] : A.includes(id) ? flip(A, id, k) : A.length < k ? [...A, id] : [...A.slice(0, k - 1), id] }); return what(d); }
    redo({ ...P, [row]: ['age'].includes(row) && !isNaN(id) ? +id : id });
  }
  // 拖属性的时候只改那一行的字和上头的评级，松手了再整页重画
  function slide(e) { const k = e.target.dataset.st; if (!k) return; const v = +e.target.value, b = e.target.nextElementSibling; b.textContent = lvn(k, v); b.style.color = env.ink[v]; P.stats[k] = v; const c = now.c, was = c.stats[k]; c.stats[k] = v; finish(c); const g = $('make-b').querySelector('.mk-top b'); g.textContent = TIER[c.grade]; g.style.color = env.ink[c.grade]; if (e.type === 'change') redo({ ...P, stats: { ...P.stats, [k]: v } }); else if (was !== v) c.raw[k] = v; }
  function open(x) {
    env = x; const box = $('make'); if (!P) { try { P = JSON.parse(localStorage.getItem(SAVE)); } catch {} } row = '';
    try { redo(P || { hard: x.hard, stats: {} }); } catch (e) { console.warn(e); P = null; redo({ hard: x.hard, stats: {} }); }
    if (!box.dataset.on) { box.dataset.on = 1; $('make-b').addEventListener('click', click); $('make-b').addEventListener('input', slide); $('make-b').addEventListener('change', slide); $('make-roll').onclick = () => { row = ''; redo({ hard: P.hard, boon: P.boon }); }; $('make-go').onclick = () => env.start(now.c, P.hard); }
    if (!box.open) { box.showModal(); box.scrollTop = 0; }
  }
  return { open, build };
})();
