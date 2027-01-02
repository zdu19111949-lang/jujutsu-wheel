// 招式浮窗：点招式卡（电脑上是鼠标移上去）的时候浮在招式上方，左边是介绍，右边是范围小图。
// 手机上第一下是看，再点同一张才出招，armed 记着这会儿看的是哪一招。范围全用 fight.js 算好的 span、zone，不另算一套。
// 手机上打仗（根上有 duel）是另一种摆法：范围直接画在棋盘上，画和点都在 ui.js 的「瞄准」那一段。竖着的时候说明铺在棋盘和招式中间那一条（strip），横着还是浮在牌上面，不带小图。
globalThis.Glance = (() => {
  const css = `
#glance{position:fixed;z-index:40;display:flex;align-items:flex-end;gap:7px;pointer-events:none;color:#efe8da;font:13px/19px "PingFang SC","Noto Sans SC",system-ui,sans-serif;text-align:left}
#glance[hidden]{display:none}
#glance>*{box-sizing:border-box;margin:0;background:#121016f7;border:1px solid #6b6252;box-shadow:inset 0 2px var(--c,#b9a286),0 8px 26px #000d}
#glance.armed>*{pointer-events:auto}
#glance .gl-say{flex:1;min-width:0;display:flex;flex-direction:column;max-height:var(--h)}
#glance .gl-in{min-height:0;padding:10px 11px 8px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#glance p{margin:0}#glance p+p{margin-top:6px}
#glance .gl-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:6px}
#glance .gl-top b{font:900 19px/24px var(--big);color:var(--c,#f6f2e6)}
#glance .gl-top i{flex:none;font:900 19px/24px var(--big);font-style:normal;color:#f6f2e6}
#glance .gl-top small{margin-right:4px;font:12px/16px "PingFang SC",system-ui,sans-serif;color:#b9b2a5}
#glance .gl-chips{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px}
#glance .gl-chips span{padding:0 6px;border:1px solid #57503f;background:#1d1a1b;font-size:12px;line-height:19px;color:#ded5c3;white-space:nowrap}
#glance .gl-chips .ap{border-color:#8d7542;color:#ffe0a0}#glance .gl-chips .ce{border-color:#3f6c86;color:#a5dcff}
#glance .gl-up{color:#d8c4ff}#glance .gl-up b{margin-right:6px;font-weight:700;color:#b79bf2}
#glance .gl-rest{color:#a9a39a;font-size:12px;line-height:18px}
#glance .gl-do{flex:none;padding:6px 11px 7px;border-top:1px solid #3b362f;color:#7ff5de;font-weight:700}#glance .gl-do.no{color:#ff9a90}
#glance .gl-map{flex:none;padding:8px 9px 7px;text-align:center}
#glance .gl-map figcaption{margin-bottom:5px;font-size:12.5px;line-height:17px;font-weight:700;color:#f1e7d2;white-space:nowrap}
#glance .gl-map svg{display:block;margin:0 auto}
#glance .gl-key{display:flex;justify-content:center;gap:9px;margin-top:5px;font-size:12px;line-height:16px;color:#c9c2b4;white-space:nowrap}
#glance .gl-key i{display:inline-block;width:9px;height:9px;margin-right:4px;border:1px solid #58b9ab;background:#24504c;vertical-align:-1px}#glance .gl-key .hit{background:#63f7db;border-color:#63f7db}#glance .gl-key .far{background:none;border-style:dashed;border-color:#ff9a90}
#glance.strip{display:grid;grid-template-columns:minmax(0,1fr) 78px;align-items:stretch;gap:0;pointer-events:auto;background:#131118;border:1px solid #6b6252;box-shadow:inset 0 2px var(--c,#b9a286)}
#glance.strip[hidden]{display:none}#glance.strip>*{background:none;border:0;box-shadow:none}
#glance .st-say{min-width:0;min-height:0;display:flex;flex-direction:column;gap:3px;padding:7px 4px 6px 10px}#glance .st-say p+p{margin:0}
#glance .st-top{flex:none;display:flex;align-items:baseline;gap:7px;white-space:nowrap;overflow:hidden}#glance .st-top b{font:900 18px/22px var(--big);color:var(--c,#f6f2e6)}#glance .st-top i{font:900 18px/22px var(--big);font-style:normal;color:#f6f2e6}#glance .st-top span{font-size:12px;line-height:18px;color:#cfc6b5}
#glance .st-d{flex:none;max-height:calc(var(--ln,2)*18px);margin-bottom:auto!important;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--ln,2);font-size:13px;line-height:18px;color:#d5cebf}
#glance .gl-foot{flex:none;display:flex;align-items:center;gap:8px;min-width:0}#glance .gl-foot p{flex:1;min-width:0}#glance .gl-foot button{position:relative;flex:none;height:25px;margin:-3px 0;padding:0 9px;border:1px solid #7a6aa8;border-radius:2px;background:#262038;color:#dccfff;font:700 12.5px/1 "PingFang SC","Noto Sans SC",system-ui,sans-serif;white-space:nowrap}#glance .gl-foot button::after{content:"";position:absolute;inset:-9px -6px}#glance .gl-foot button.on{background:#5a45a0;border-color:#c3adff;color:#fff}
#glance .gl-say>.gl-foot{padding-right:10px}
#glance .gl-opts{display:flex;gap:5px;flex:none}#glance .gl-say>.gl-opts{padding:0 10px 8px}#glance .gl-opts button{flex:1 1 0;min-width:0;min-height:34px;padding:3px 4px;border:1px solid #6b6252;border-radius:2px;background:#211e26;color:#ded5c3;font:700 14px/16px "PingFang SC","Noto Sans SC",system-ui,sans-serif;pointer-events:auto}#glance .gl-opts small{display:block;font:500 11px/14px "PingFang SC",system-ui,sans-serif;color:#b9b2a5}#glance .gl-opts.long{align-items:stretch}#glance .gl-opts.long button{font-size:13px;line-height:17px;font-weight:600;text-align:left;padding:5px 7px}#glance .gl-opts [aria-pressed=true]{background:#f1e7d2;border-color:#fff;color:#120e10}#glance .gl-opts [aria-pressed=true] small{color:#5b5245}#glance .gl-opts [disabled]{opacity:.42}#glance.strip .gl-opts{margin:2px 0 auto}#glance .st-more{display:none}#glance .st-do{flex:none;font-size:13.5px;line-height:19px;font-weight:700;color:#7ff5de;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#glance .gl-foot .st-do{font-size:13px;line-height:16px;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}#glance .st-do.no{color:#ffb08f}
#glance .st-btn.one{grid-template-rows:1fr;padding-block:26px}#glance .st-btn{display:grid;grid-template-rows:1fr 34px;gap:4px;padding:6px 6px 6px 4px}#glance .st-btn button{min-width:0;width:100%;margin:0;padding:0;border:1px solid #6b6252;border-radius:2px;background:#211e26;color:#d9d1c1;font:700 14px/1.2 "PingFang SC","Noto Sans SC",system-ui,sans-serif}
#glance .st-btn [data-fire]{background:#c42b20;border-color:#f0695b;color:#fff8ec;font:900 19px/1.1 var(--big);letter-spacing:.06em}#glance .st-btn [data-fire][disabled]{background:#26222b;border-color:#4a4552;color:#8d8797}
#glance.strip.open{align-items:start}#glance.strip.open .st-say{max-height:inherit;overflow:auto;overscroll-behavior:contain;padding-bottom:12px}#glance.strip.open .st-d{display:block;overflow:visible;max-height:none;font-size:14.5px;line-height:22px}#glance.strip.open .st-more{display:block;font-size:14px;line-height:21px;color:#b9b2a5}#glance.strip.open .st-more p{margin-top:8px}#glance.strip.open .st-btn{grid-template-rows:60px 38px}
@media (prefers-reduced-motion:no-preference){#glance.pop{animation:gl-pop .13s ease-out}@keyframes gl-pop{from{opacity:0;transform:translateY(5px)}}}`;
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let box, card = null, armed = '', item = null, undo = null, timer = 0;
  function build() {
    if (box) return; const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    box = document.createElement('div'); box.id = 'glance'; box.hidden = true; box.setAttribute('role', 'tooltip'); document.body.append(box);
    // 看着介绍的时候点别处就收起来。点在棋盘上只收，不会顺带走一步，点浮窗自己也收
    addEventListener('click', e => {
      if (!armed || e.target.closest?.('.deck [data-i],.pet-act,.op-pad')) return; const own = e.target.closest?.('#glance'), map = e.target.closest?.('.tactics');
      if (own && e.target.closest('[data-opt]')) { e.stopPropagation(); e.preventDefault(); return OpUI.opt(e.target.closest('[data-opt]').dataset.opt); } if (item?.op && own && !duel()) { e.stopPropagation(); e.preventDefault(); return e.target.closest('[data-rit]') ? item.rit.go() : fire(); }
      // 手机上点棋盘交给「瞄准」，点说明展开来看全文，点别处收起来
      if (duel()) {
        if (map) return; if (!own) return drop(); e.stopPropagation(); e.preventDefault();
        if (e.target.closest('[data-rit]')) return item.rit.go(); if (e.target.closest('[data-fire]')) return fire(); if (!box.classList.contains('strip') || e.target.closest('[data-x]')) return drop(); return open(!box.classList.contains('open'));
      }
      drop(); if (map || own) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) drop(); });
    addEventListener('resize', drop); addEventListener('scroll', e => { if (!box.hidden && !box.contains(e.target)) drop(); }, true);
  }
  // 长说明是逗号接起来的一串，范围、人数、行动点在别的地方有了就不再说一遍，招的种类和属性单拎出来做小牌子
  function facts(o) {
    const chips = [], rest = [];
    // 分好段的说明：打中会怎样放前面，范围右边画着了就不再说，剩下的放后面
    if (o.tips) {
      const [does, reach, mind] = o.tips.map(t => (t || '').split('。').filter(Boolean)), R = [...(o.pet != null ? reach : (reach || []).slice(1)), ...(mind || [])];
      for (const t of R) /^算(体|咒|混合)招$/.test(t) ? chips.push(t.slice(1)) : rest.push(t); return { chips, main: does.length ? does.join('。') + '。' : '', rest: rest.length ? rest.join('。') + '。' : '' };
    }
    for (const t of (o.tip || '').replace(/^行动点 [^，（]*(（[^）]*）)?，?/, '').split('，')) {
      if (!t || t === o.range || /^预计命中\d+人$/.test(t)) continue;
      if (/^(体|咒|混合)招$/.test(t)) chips.push(t); else if (/^.{1,4}属性$/.test(t)) { if (t !== '咒力属性') chips.push(t.slice(0, -2)); } else rest.push(t);
    }
    // 式神的特性是最要紧的一句，从那一串里拎出来放在前面
    const all = rest.join('，').replace(/。?$/, rest.length ? '。' : ''), tr = all.match(/特性([^。]+。)/);
    return { chips, main: tr ? tr[1].replace('，', '　') : '', rest: tr ? all.replace(/，?特性[^。]+。/, '。').replace(/^。/, '') : all };
  }
  const then = o => o.risk ? '它上场会先打你，再点一下才真叫' : o.ap?.charge ? '再点一下开始蓄力' : o.ask === 'film' ? '再点一下排动作' : o.ask === 'uzu' ? '再点一下挑咒灵' : o.ask === 'out' ? '再点一下挑一只' : o.fuseAsk ? '再点一下选素材' : o.summon || o.cells?.length > 1 ? '再点一下，去棋盘上选位置' : '再点一下出招';
  // 最底下一行：接下来点哪儿，右边是追加施法，点一下多花一点，打得更重
  const foot = (k, h, o) => `<div class="gl-foot"><p class="${k}${h.no ? ' no' : ''}">${esc(h.t)}</p>${o.rit ? `<button type="button" data-rit ${o.rit.on ? 'class="on"' : ''}>${esc(o.rit.n)}</button>` : ''}</div>`;
  // 出招以前先挑一样的那种招，几个按钮排成一排
  const opts = o => o.opts?.length ? `<div class="gl-opts${o.opts.some(q => q.n.length > 7) ? ' long' : ''}">${o.opts.map(q => `<button type="button" data-opt="${esc(q.id)}" aria-pressed="${!!q.on}"${q.off ? ' disabled' : ''}>${esc(q.n)}${q.d ? `<small>${esc(q.d)}</small>` : ''}</button>`).join('')}</div>` : '';
  function words(o, touch) {
    const { chips, main, rest } = facts(o), ap = o.ask === 'film' ? '每8帧1点' : o.ask === 'out' ? '1到3点' : o.ap?.charge ? `共要${o.ap.full}点` : `${o.points ?? o.ap?.cost ?? 0}点`;
    return `<div class="gl-say"><div class="gl-in"><div class="gl-top"><b>${esc(o.n)}</b>${o.val ? `<i><small>${o.all ? '每人' : '伤害'}</small>${o.val}</i>` : o.up ? `<i>${esc(o.up)}</i>` : ''}</div>`
      + `<div class="gl-chips"><span class="ap">${ap}</span>${o.cost ? `<span class="ce">${o.cost}咒力</span>` : ''}${o.pay ? `<span>${{ 袋: '用血袋', 命: '流自己的血', 造血: '现造血' }[o.pay] || esc(o.pay)}</span>` : ''}${o.ap?.rank ? `<span>${esc(o.ap.rank)}</span>` : ''}${chips.map(t => `<span>${esc(t)}</span>`).join('')}</div>`
      + (main || o.trick || o.d ? `<p>${esc(main || (o.trick || o.d) + '。')}</p>` : '') + (o.volt ? `<p>${esc(o.volt)}。</p>` : '') + (o.next ? `<p class="gl-up"><b>往上练</b>${esc(o.next)}。</p>` : '') + (rest ? `<p class="gl-rest">${esc(rest)}</p>` : '')
      + `</div>${opts(o)}${o.hint ? foot('gl-do', o.hint, o) : o.off ? `<p class="gl-do no">现在用不了，${esc(o.off)}</p>` : touch ? `<p class="gl-do">${then(o)}</p>` : ''}</div>`;
  }
  const duel = () => document.documentElement.classList.contains('duel'), phone = () => duel() && innerWidth < innerHeight;
  // 棋盘底下到招式分类上面正好空着一条，说明就铺在那儿。点一下说明就往下展开，看全文
  function strip(o) {
    const { chips, main, rest } = facts(o), ap = o.ask === 'film' ? '每8帧1点' : o.ask === 'out' ? '1到3点' : o.ap?.charge ? `共要${o.ap.full}点` : `${o.points ?? o.ap?.cost ?? 0}点`, d = main || (o.trick || o.d || '') + '。', h = o.hint || { t: then(o) }, go = o.go || (o.ap?.charge ? '蓄力' : o.summon || o.cells?.length > 1 ? '选位置' : o.ask ? '接着选' : '出招');
    return `<div class="st-say"><p class="st-top"><b>${esc(o.n)}</b>${o.val ? `<i>${o.val}</i>` : o.up ? `<i>${esc(o.up)}</i>` : ''}<span>${ap}</span>${o.cost ? `<span>${o.cost}咒力</span>` : ''}${o.span && o.range ? `<span>${esc(o.range)}</span>` : ''}</p>${opts(o) || `<p class="st-d">${esc(d)}</p>`}`
      + `<div class="st-more">${o.opts?.length ? `<p>${esc(d)}</p>` : ''}${o.volt ? `<p>${esc(o.volt)}。</p>` : ''}${o.next ? `<p class="gl-up"><b>往上练</b>${esc(o.next)}。</p>` : ''}${rest || chips.length ? `<p>${esc([chips.length ? '算' + chips.join('、') + '。' : '', rest].join(''))}</p>` : ''}</div>${foot('st-do', h, o)}</div>`
      + (h.alone ? '<div class="st-btn one"><button type="button" data-x>取消</button></div>' : `<div class="st-btn"><button type="button" data-fire ${o.off ? 'disabled' : ''}>${go}</button><button type="button" data-x>取消</button></div>`);
  }
  // 展开就是往下长，字有多少长多少，底下放不下了才在里面滑
  function open(on) { const B = $('stage').getBoundingClientRect().bottom + 2; box.classList.toggle('open', on); box.style.minHeight = on ? innerHeight - parseFloat(box.dataset.t) - parseFloat(box.dataset.b) + 'px' : ''; box.style.maxHeight = on ? innerHeight - B - 6 + 'px' : ''; box.style.bottom = on ? 'auto' : box.dataset.b; box.style.top = on ? B + 'px' : box.dataset.t; }
  // 范围小图照着眼下的棋盘画：淡的是够得着的格子，亮的是打得到的格子，够不着就用虚线画出本来会打到哪
  function chart(f, o, S) {
    const me = o.pet != null ? f.pals[o.pet].cell : f.cell, kind = o.span?.[0], end = o.from ?? me, aim = aimAt(f), hid = aim?.veil;
    let reach = [], hit = o.hits || o.zone || [], far = [], name = (o.range || '').replace(/^单点 (\d)格$/, '$1格内一个人').replace(/^单点 (\d)~(\d)格$/, '隔$1到$2格打一个').replace(/^近身$/, '贴着身打').replace(' · ', '，');
    if (o.span) {
      if (kind !== 'global' && (kind !== 'pulse' || !hit.length)) reach = battleTiles.filter(j => j !== end && inSpan(f, o.span, end, j));
      // 从自己身上打出去的招，够不着的时候只画够得着哪儿；落在他那边的，用虚线画出本来会打到哪
      if (!hit.length && kind === 'global') hit = battleTiles; if (!hit.length && aim && !hid && !['pulse', 'ring', 'arc', 'fan', 'wave', 'ray', 'rush'].includes(kind)) far = spanCells(f, o.span, end, aim.cell, { n: o.n }, aim, []); name ||= '全场';
    } else if (o.cells) { hit = o.cells; name = '在这几格里选'; }
    else if (o.on === 'spawn') { reach = summonSlots(f); name = '选一格放下'; }
    else if (o.on === 'pal') { hit = f.pals.filter(p => p.hp > 0 && !p.off).map(p => p.cell); name = '对队友'; }
    else if (o.on === 'pack') { hit = packOf(f).map(i => f.pals[i].cell); name = '场上的式神'; }
    else if (o.ask === 'film') { reach = battleTiles.filter(j => j !== me); hit = []; name = '走到哪打到哪'; }
    else { hit = [me]; name = '对自己'; }
    const H = new Set(hit), R = new Set(reach), F = new Set(far), at = i => [i % 6 * 20 + 10, Math.floor(i / 6) * 20 + 10], P = o.line?.length ? [me, ...o.line] : end !== me ? [me, end] : [];
    let g = battleTiles.map(i => { const [x, y] = at(i), wall = f.land?.[i] && lineAt(f, i); return `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${wall ? '#4b4640' : H.has(i) ? '#3fd0b7' : R.has(i) ? '#24504c' : '#23212a'}"${H.has(i) ? ' stroke="#9dffec"' : F.has(i) ? ' stroke="#ff9a90" stroke-dasharray="3 2"' : ''}/>`; }).join('');
    if (P.length) g += `<polyline points="${P.map(i => at(i).join()).join(' ')}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="1 3.4" stroke-linecap="round"/><circle cx="${at(end)[0]}" cy="${at(end)[1]}" r="6.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    for (const a of fieldUnits(f)) {
      if (a.u.hp <= 0 || a.u.off || a.u.veil || a.u.cell == null) continue; const [x, y] = at(a.u.cell), own = a.key === 'me', foe = !own && (a.enemy !== undefined || a.key === 'wild');
      g += own ? `<circle cx="${x}" cy="${y}" r="7.6" fill="#f6f2e6" stroke="#121016"/><text x="${x}" y="${y + 3.8}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#121016">你</text>`
        : `<circle cx="${x}" cy="${y}" r="5" fill="${foe ? '#ff5b4d' : '#8fe6a8'}" stroke="#121016" stroke-width="1.4"/>` + (a.u === aim ? `<circle cx="${x}" cy="${y}" r="7.6" fill="none" stroke="#ffd2c9" stroke-width="1.3"/>` : '');
    }
    const n = o.count, key = !o.span ? '' : `<p class="gl-key">${reach.length ? '<span><i></i>够得着</span>' : ''}${far.length ? '<span><i class="far"></i>眼下够不着</span>' : hit.length ? `<span><i class="hit"></i>打到${n > 0 ? n + '人' : '这里'}</span>` : ''}</p>`;
    return `<figure class="gl-map"><figcaption>${esc(name)}</figcaption><svg width="${6 * S}" height="${boardRows * S}" viewBox="0 0 120 ${boardRows * 20}" aria-hidden="true">${g}</svg>${key}</figure>`;
  }
  function show(b, o, f, touch) {
    build(); clearTimeout(timer); if (card && card !== b) card.removeAttribute('aria-describedby'); card = b; b.setAttribute('aria-describedby', 'glance');
    // 手机竖着：两块占满一行，浮在分类那一排的上面，招式和分类都还点得到。横着和电脑上：贴着这张卡的上沿
    const D = (b.closest('.deck') || b).getBoundingClientRect(), R = b.getBoundingClientRect(), T = $('pick').querySelector('.reel')?.getBoundingClientRect(), slim = innerWidth < innerHeight && innerWidth < 700;
    const edge = slim ? T && T.top < D.top && D.top - T.top < 70 ? T.top : D.top : R.top, W = Math.min(slim ? innerWidth - 14 : Math.max(D.width, 340), 470), L = slim ? 7 : Math.max(D.left, Math.min(R.left + R.width / 2 - W / 2, D.right - W)), under = edge < 190 && innerHeight - R.bottom > edge, room = Math.min((under ? innerHeight - R.bottom : edge) - 16, slim ? 330 : 360);
    if (touch && phone()) {
      const top = $('stage').getBoundingClientRect().bottom + 2, tabs = T && T.top < D.top && D.top - T.top < 70, low = innerHeight - (!tabs ? D.top - 4 : T.top - top < 92 ? T.bottom + 1 : T.top - 4); // 替式神挑招的时候没有敌情那一行，矮了就把分类那一排也盖上
       box.innerHTML = strip(o); box.className = 'armed strip'; box.dataset.t = top + 'px'; box.dataset.b = low + 'px';
      box.style.cssText = `left:7px;right:7px;top:${top}px;bottom:${low}px;--ln:${Math.max(1, Math.min(5, Math.floor((innerHeight - low - top - 60) / 18)))};${o.ink ? '--c:' + o.ink : ''}`; box.hidden = false;
      // 底下那句提示要是占了两行，说明就少露一行，免得把招名挤掉一半
      const say = box.querySelector('.st-say'), tall = () => [...say.children].reduce((h, e) => h + (e.offsetHeight ? e.offsetHeight + 3 : 0), 10); for (let n = +box.style.getPropertyValue('--ln'); say && n > 1 && tall() > say.clientHeight; n--) box.style.setProperty('--ln', n - 1); return;
    }
    box.className = ''; const fresh = box.hidden; box.innerHTML = words(o, touch) + (touch && duel() || o.op ? '' : chart(f, o, Math.max(11, Math.min(20, Math.floor((room - 62) / boardRows))))); box.style.cssText = `width:${W}px;left:${Math.max(7, Math.min(L, innerWidth - W - 7))}px;${under ? `top:${R.bottom + 8}px` : `bottom:${innerHeight - edge + 8}px`};--h:${Math.max(140, room)}px;${o.ink ? '--c:' + o.ink : ''}`;
    box.classList.toggle('armed', touch); box.classList.toggle('pop', fresh); box.hidden = false;
  }
  function shut() { clearTimeout(timer); if (!box) return; box.hidden = true; card?.classList.remove('peek'); card?.removeAttribute('aria-describedby'); card = item = undo = null; armed = ''; }
  // 真出招：等于又点了一下那张牌
  function fire() { if (!card?.isConnected || item?.off) return false; card.click(); return true; }
  function drop() { const back = undo; if (box?.hidden) return; shut(); back?.(); }
  return {
    get armed() { return armed; }, get item() { return item; }, shut, drop, fire, slim: duel,
    // 够不着还硬点，那行字闪一下
    nudge() { const e = box?.querySelector('.st-do,.gl-do'); e?.animate?.([{ transform: 'none' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 220 }); },
    // 鼠标移上去：稍等一下再浮，免得一路划过去闪个不停
    hover(b, o, f) { if (armed) return; build(); clearTimeout(timer); if (box.hidden) timer = setTimeout(() => b.isConnected && show(b, o, f, false), 110); else show(b, o, f, false); },
    leave() { if (armed) return; clearTimeout(timer); timer = setTimeout(shut, 70); },
    // 手指点第一下，或者按住不放
    arm(b, o, f, back) { shut(); show(b, o, f, true); armed = o.id; item = o; undo = back; b.classList.add('peek'); }
  };
})();
