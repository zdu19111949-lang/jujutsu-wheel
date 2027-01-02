// 菜单：点开铺满整个屏幕。最上面是这一局走到哪了，每一页写着里面有什么、现在怎么样，底下三样打法点了当场就改
const Menu = (() => {
  // 手上这一局和查名字的那几样都在 ui.js 里，bind 的时候一起交过来
  let D = null; const $ = id => document.getElementById(id);
  const SAY = {
    spd: ['转盘慢慢停，出招的画面放完', '转得快，停得短', '不放画面，直接出结果'],
    way: ['开打之前问一句，自己打还是用转盘', '都上棋盘，一招一招自己出', '转一次盘定输赢，不上棋盘'],
    auto: ['打开以后转盘、选项、打架都替你走', '都在替你走，点「停下」就停'],
  };
  const put = (id, small, em = '') => { const b = $(id), s = b.querySelector('small'), e = b.querySelector('em'); if (s) s.textContent = small; if (e) e.textContent = em; };
  const part = (...L) => [...new Set(L.filter(Boolean))].join('，');
  // 你的样子：换了头像就用头像，没换就是转盘中间那只眼睛
  function face() {
    const pic = D.thumb('me'); if (pic) return pic; const e = $('hub').querySelector('svg').cloneNode(true);
    e.removeAttribute('id'); e.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); e.querySelector('defs')?.remove(); return e.outerHTML;
  }
  // 手上这个人。没抽完写抽到第几盘，剧情里写到了哪天、哪件事，打着仗写第几轮
  function card(c) {
    const st = c.st, at = st && !st.end ? D.placeOf(c) : null, lv = c.grade ? `<i style="color:${D.INK[c.grade]}">${TIER[c.grade]}</i>` : '';
    const top = st ? st.end ? `打完了，${st.end.n}` : at.n || at.day : c.log.length ? D.whereAt(c, !c.grade) : '还没开始抽';
    const man = part(st && at?.n ? at.day : '', D.who(c), c.sex && c.sex !== 'o' ? D.sexText(c) : '', c.age !== undefined ? D.ageText(c) : '', c.era && !st?.sim && !top.includes(D.eraWord(c)) ? D.eraWord(c) : ''), f = st?.fight, foes = f && !f.over && !st.end ? f.foes.filter(u => u.hp > 0).map(u => u.nm) : [];
    const art = c.art || c.lost ? D.esc(D.artOf(c)) : '', war = st && !st.sim ? `${st.wins}胜${st.loss}负` : '';
    return `<span class="pic" style="color:${D.INK[c.grade || 8]}">${face()}</span><div><b>${D.esc(top)}</b>${man ? `<p>${D.esc(man)}</p>` : ''}${foes.length ? `<p>对面是${D.esc(foes.slice(0, 4).join('、'))}${foes.length > 4 ? `，一共${foes.length}个` : ''}</p>` : ''}<p class="lv">${[art, lv, war, st?.sim ? '' : isHard(c) ? '困难' : '正常'].filter(Boolean).map(x => `<span>${x}</span>`).join('<u></u>')}</p></div>`;
  }
  function paint() {
    const m = $('menu'), c = D?.now?.c; if (!m.open || !c) return; const S = D.S; const st = c.st, live = st?.fight && !st.fight.over && !st.end, full = Parts.whole();
    m.classList.toggle('hard', isHard(c)); $('menu-me').innerHTML = card(c);
    for (const [k, v] of [['spd', S.spd], ['way', S.way || 0], ['auto', +!!S.auto]]) { const r = m.querySelector(`[data-set=${k}]`); r.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v)); r.querySelector('small').textContent = SAY[k][v]; }
    const mine = D.Box.list().filter(e => e.id === S.id).length, left = D.PAST.filter(r => r.p && r.id !== S.id).length, done = D.PAST.filter(r => r.b).length, got = Object.keys(featList()).length;
    put('b-save', isHard(c) ? '困难只留走一步记一步的那一份' : '走一步记一步，也能自己多存几份', mine ? `这局${mine}份` : left ? `${left}局没打完` : '');
    put('b-past', '打完的每一局，还有拿到的成就', part(done && `${done}局`, got && `成就${got}个`));
    put('b-net', $('b-net').classList.contains('dim') ? '改掉一件事才有' : '你改掉了什么，别人又换了什么打算');
    put('b-odds', '仗怎么打，每一格有多大');
    const lv = full && c.stats?.ctl ? rctLv(c) : 0; $('b-rct').querySelector('b').textContent = full ? rctName(c) : '反转术式';
    put('b-rct', lv ? `一次回${Math.round(playerMend(lv) * 100)}%的血，看特性和下一级` : '还不会，看看怎么学', lv ? TIER[lv] : '');
    put('b-face', D.drawn ? '用着画好的，能换自己的图' : '用着眼珠子，能换画好的');
    put('b-home', '停在这儿，回来接着打'); if (!$('b-reset').dataset.sure && !st?.sim) put('b-reset', st && !st.end ? '这一局收进存档，从头再转一个人' : '从头再转一个人');
    $('menu-go').innerHTML = `<b>${live ? '接着打' : '接着玩'}<svg viewBox="0 0 21 25" aria-hidden="true"><path d="M1 1L20 12.5L1 24Z"/></svg></b><small>${D.esc(st ? st.end ? st.end.n : D.whereAt(c) : c.log.length ? D.whereAt(c, !c.grade) : '还没开始抽')}</small>`;
  }
  function open() { const m = $('menu'); if (m.open) return; m.showModal(); m.scrollTop = 0; paint(); $('b-menu').setAttribute('aria-expanded', true); }
  const shut = () => { if ($('menu').open) $('menu').close(); };
  function bind(desk) {
    D = desk; const { speed, way, auto } = D;
    $('menu').addEventListener('close', () => $('b-menu').setAttribute('aria-expanded', false));
    $('menu').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) ({ spd: speed, way, auto })[b.closest('[data-set]').dataset.set](+b.dataset.v); });
    $('menu-news').onclick = () => $('start-news').onclick();
  }
  return { open, shut, paint, bind };
})();
