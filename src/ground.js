/* ---------- 棋盘地面上的东西怎么画 ---------- */
// 火地、冰面、墙、埋着的钉子都画在头像底下的一层。画面演到哪一刻，就照那一刻的样子铺
const GROUND = (() => {
  const line = 'stroke="#000" stroke-width="2.6" stroke-linejoin="round"', flower = (x, y, r, c) => [0, 1, 2, 3, 4].map(i => { const k = i * 1.2566 - 1.57; return `<circle cx="${(x + Math.cos(k) * r).toFixed(1)}" cy="${(y + Math.sin(k) * r).toFixed(1)}" r="${(r * .82).toFixed(1)}" fill="${c}" ${line}/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${(r * .62).toFixed(1)}" fill="#FFD23C" ${line}/>`;
  const ART = {
    fire: `<path fill="#D8281A" ${line} d="M5 55C1 43 11 39 10 27c7 3 9 9 8 14 4-6 4-16 1-26 12 7 18 18 16 28 4-4 5-10 4-16 11 8 15 19 9 28z"/><path fill="#FF8A1E" d="M12 54c-2-8 5-10 6-17 4 4 5 8 3 12 5-3 7-10 6-16 7 7 10 15 8 21z"/><path fill="#FFE98A" d="M19 54c-1-5 3-7 4-11 4 4 6 7 5 11z"/>`,
    ice: `<path fill="#A9E6FF" fill-opacity=".62" ${line} d="M4 16 20 4 46 6 57 26 51 50 27 57 6 45z"/><path fill="none" stroke="#fff" stroke-width="2.2" d="M20 4 29 27 6 45M29 27 57 26M29 27 27 57M29 27 51 50M11 23l7 4M41 13l6 4M38 45l6 4"/>`,
    miasma: `<circle cx="17" cy="39" r="12" fill="#5F8A24" ${line}/><circle cx="42" cy="41" r="13" fill="#7DAA34" ${line}/><circle cx="29" cy="26" r="14" fill="#A6D94A" ${line}/><path fill="#F4F8E6" stroke="#1C2A08" stroke-width="2" d="M19 25a10 10 0 0 1 20 0c0 4-2 6-4 7v5H23v-5c-2-1-4-3-4-7z"/><circle cx="25" cy="26" r="2.9" fill="#1C2A08"/><circle cx="33.4" cy="26" r="2.9" fill="#1C2A08"/><path d="M27 32.500v4M31 32.500v4" stroke="#1C2A08" stroke-width="1.8"/>`,
    bloom: `<path d="M16 54C16 46 14 42 15 34M42 56C43 46 44 40 43 30M29 58C29 52 29 50 30 46" fill="none" stroke="#2F6B34" stroke-width="4"/>${flower(16, 27, 7, '#FF9FC8')}${flower(43, 22, 8, '#FFC2DC')}${flower(30, 43, 6, '#F07AB0')}`,
    water: `<path fill="#2B83AB" fill-opacity=".88" ${line} d="M3 34C5 20 17 14 31 14s26 7 27 20-12 21-28 21S1 47 3 34z"/><path d="M10 30c6-5 12-5 18 0s13 5 21 0M15 42c5-4 10-4 15 0s10 4 16 0" fill="none" stroke="#D6F6FF" stroke-width="2.8" stroke-linecap="round"/>`,
    spike: `<path fill="#DCE2EC" ${line} d="M5 53 13 29 21 53zM20 54 30 16 40 54zM39 53 47 31 55 53z"/><path d="M13 29 16 52M30 16 34 53M47 31 50 52" stroke="#7C8698" stroke-width="2.4"/>`,
    rubble: `<path fill="#8C7B60" ${line} d="M17 29 25 15 39 18 38 30 27 35z"/><path fill="#A9977A" ${line} d="M5 50 9 35 21 31 29 43 24 54z"/><path fill="#CDB98F" ${line} d="M27 52 32 32 47 29 56 43 49 55z"/>`,
    light: `<circle cx="30" cy="31" r="19" fill="#FFF0A8" fill-opacity=".5" stroke="#FFE27A" stroke-width="3"/><path d="M30 3V10M30 52V59M2 31H9M51 31H58M10 11l5 5M45 46l5 5M50 11l-5 5M15 46l-5 5" stroke="#FFF6D0" stroke-width="3.4" stroke-linecap="round"/>`,
    shade: `<path fill="#07050E" stroke="#7A5CE0" stroke-width="3" d="M4 37C6 25 18 21 31 22s25 5 25 16-13 17-27 17S2 49 4 37z"/><path d="M15 37c5-5 24-6 30 0M21 45c5-3 13-3 18 0" fill="none" stroke="#9C82F0" stroke-width="2.4" stroke-linecap="round"/>`,
    web: `<g fill="none" stroke="#000" stroke-width="5" opacity=".55"><path d="M30 3V57M3 30H57M11 11 49 49M49 11 11 49"/></g><g fill="none" stroke="#F6F2FF" stroke-width="2.2"><path d="M30 3V57M3 30H57M11 11 49 49M49 11 11 49"/><path d="M30 11 44 16 49 30 44 44 30 49 16 44 11 30 16 16zM30 21 37 23 39 30 37 37 30 39 23 37 21 30 23 23z"/></g>`,
    track: `<path d="M5 47C16 17 44 17 55 47" fill="none" stroke="#000" stroke-width="8"/><path d="M5 47C16 17 44 17 55 47" fill="none" stroke="#CDBBFF" stroke-width="4.4" stroke-dasharray="8 5"/><path fill="#CDBBFF" ${line} d="M47 33 57 49 41 49z"/>`,
  };
  const block = ([a, b, c], o = 1, more = '') => `<g fill-opacity="${o}"><path fill="${a}" ${line} d="M4 18 15 6H57L47 18z"/><path fill="${b}" ${line} d="M4 18H47V57H4z"/><path fill="${c}" ${line} d="M47 18 57 6V45L47 57z"/></g>${more}`, brick = '<path d="M5 31H46M5 44H46M20 19V31M34 31V44M16 44V56" stroke="#000" stroke-opacity=".4" stroke-width="2.2"/>', shine = '<path d="M10 24 20 52M17 23 24 42" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/>';
  const WALL = { 冰墙: block(['#F2FDFF', '#9FE4FF', '#5FB4D8'], .92, shine), 结界: block(['#EFE8FF', '#BFA8FF', '#8468DC'], .72, shine), 石手: block(['#DED6C4', '#A9A08C', '#776F5C'], 1, brick), 树根: block(['#D0A274', '#8C5A34', '#5A3A22'], 1, '<path d="M9 56C13 44 9 34 14 19M22 56C20 42 27 34 23 19M36 56C40 42 33 32 38 19" fill="none" stroke="#3E2614" stroke-width="3.4"/>'), 卡车: block(['#FF9A8A', '#D8402E', '#8C2418'], 1, `<path fill="#CFE8F4" ${line} d="M9 24H27V36H9z"/><circle cx="15" cy="55" r="5" fill="#222" stroke="#000"/><circle cx="36" cy="55" r="5" fill="#222" stroke="#000"/>`) };
  const MINE = { 血珠: `<circle cx="30" cy="31" r="15" fill="#E0142E" ${line}/><circle cx="25" cy="25" r="4.6" fill="#FFD0D5"/>`, 钉子: '<path d="M30 14V45M21 15H39" stroke="#000" stroke-width="10" stroke-linecap="round"/><path d="M30 14V45M21 15H39" stroke="#DCE2EC" stroke-width="5" stroke-linecap="round"/>', 牙齿: `<path fill="#FFFBEE" ${line} d="M17 20C17 11 27 13 30 16 33 13 43 11 43 20 43 30 40 47 35 47 32 47 32 37 30 37S28 47 25 47C20 47 17 30 17 20z"/>`, 咒具: `<path fill="#B99CFF" ${line} d="M30 12 43 30 30 48 17 30z"/>` };
  // 自己动手的招留在地上的东西。t 是那一件，n 是叠了几层
  const THINGS = {
    blue: () => `<circle cx="30" cy="30" r="25" fill="none" stroke="#6E8CFF" stroke-width="3" stroke-dasharray="22 12"/><circle cx="30" cy="30" r="15" fill="#2F4DF0" ${line}/><circle cx="30" cy="30" r="9" fill="#A9C2FF"/><circle cx="27" cy="26" r="4" fill="#fff"/><path d="M8 24C14 8 40 4 50 18M52 36C46 52 20 56 10 42" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,
    cut: t => [[8, 46, 52, 16], [12, 12, 50, 50], [30, 4, 28, 57]].slice(0, t.n).map(([a, b, c, d]) => { const x = (c - a) * .1, y = (d - b) * .1; return `<path d="M${a} ${b}L${(a + c) / 2 + y} ${(b + d) / 2 - x}L${c} ${d}L${(a + c) / 2 - y} ${(b + d) / 2 + x}Z" fill="#12040A" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M${a} ${b}L${(a + c) / 2 + y} ${(b + d) / 2 - x}L${c} ${d}L${(a + c) / 2 - y} ${(b + d) / 2 + x}Z" fill="#12040A" stroke="#FF3B30" stroke-width="2.4" stroke-linejoin="round"/>`; }).join(''),
  };
  const css = `#stage .ground-layer{display:none;position:absolute;z-index:1;pointer-events:none;top:calc(var(--board-top) + 23px);left:var(--board-left);width:var(--board-size);height:var(--board-size);grid-template:repeat(6,1fr)/repeat(6,1fr);gap:3px}
#stage.fight:not(.bout) .ground-layer:not([hidden]){display:grid}
.ground-layer i{position:relative;min-width:0;min-height:0;border-radius:3px;box-shadow:inset 0 0 0 1.5px #63f7db99;background:#0c1a2255}
.ground-layer .foe{box-shadow:inset 0 0 0 1.5px #ff6d5ccc;background:#2a0d1255}.ground-layer .wall{box-shadow:none;background:none}.ground-layer .thing{box-shadow:none;background:none}.ground-layer .t-blue svg{inset:-21%;width:142%;height:142%}.ground-layer .mine{box-shadow:none;background:none;border:1.5px dashed #ffd98a99;border-radius:50%;margin:12%}
.ground-layer svg{position:absolute;inset:2%;width:96%;height:96%;overflow:visible;filter:drop-shadow(0 1px 1px #000a)}
.ground-layer b{position:absolute;right:1px;bottom:0;padding:0 3px;font:800 10px/13px system-ui;color:#fff;background:#090c14d9;border-radius:2px}
@media(prefers-reduced-motion:no-preference){.ground-layer .fire{animation:ground-glow 1.1s ease-in-out infinite alternate}@keyframes ground-glow{from{opacity:.84}to{opacity:1}}.ground-layer .fire svg{animation:ground-fire .9s ease-in-out infinite alternate;transform-origin:50% 95%}.ground-layer .water svg,.ground-layer .light svg,.ground-layer .miasma svg{animation:ground-sway 2.4s ease-in-out infinite alternate}@keyframes ground-fire{from{transform:scaleY(.93)}to{transform:scaleY(1.05) skewX(-2deg)}}@keyframes ground-sway{from{opacity:.82;transform:translateY(1px)}to{opacity:1;transform:translateY(-1px)}}}`;
  // 火地、冰面、尖刺、花田底下铺 GPT 画的地砖，一格一块，四块轮着来
  const TILE = { fire: 'fire', ice: 'ice', spike: 'thorns', bloom: 'vegetation' }, BARE = new Set(['fire', 'ice', 'spike']), tiles = () => Object.entries(TILE).map(([k, n]) => [0, 1, 2, 3].map(i => MapArt.has(`t_${n}_${i}`) ? `.ground-layer .${k}.v${i}{background:url(${MapArt.url(`t_${n}_${i}`)}) center/101% 101%}` : '').join('')).join('\n');
  const pic = d => `<svg viewBox="0 0 60 60" aria-hidden="true">${d}</svg>`, at = c => `grid-area:${Math.floor(c / 6) + 1}/${c % 6 + 1}`;
  let sheet;
  // v 是那一刻的样子。没有变就不重画
  function paint(stage, v) {
    let e = stage.querySelector('.ground-layer'); const T = v.turf || [], M = v.mines || [], W = v.walls || [], Q = v.things || []; if (!e && !T.length && !M.length && !W.length && !Q.length) return;
    if (!e) { e = document.createElement('div'); e.className = 'ground-layer'; e.setAttribute('aria-hidden', 'true'); const s = document.createElement('style'); s.textContent = css + tiles(); stage.append(s); const ink = stage.querySelector('.board-ink'); ink ? ink.after(e) : stage.prepend(e); }
    const key = v.r + JSON.stringify([T.map(t => [t.cell, t.k, t.by, t.due]), M.map(m => [m.cell, m.n]), W.map(w => [w.cell, w.n]), Q.map(t => [t.k, t.c, t.n, t.due])]); if (e.dataset.key === key) return; e.dataset.key = key;
    e.innerHTML = T.map(t => `<i class="${t.k} ${t.by} v${(t.cell * 7 + Math.floor(t.cell / 6) * 3) % 4}" style="${at(t.cell)}">${BARE.has(t.k) && MapArt.has(`t_${TILE[t.k]}_0`) ? '' : pic(ART[t.k] || '')}<b>${TURF[t.k].s}${Math.max(1, t.due - v.r + 1)}</b></i>`).join('') + Q.map(t => `<i class="thing t-${t.k}" style="${at(t.c)}">${pic(THINGS[t.k]?.(t) || '')}${THING[t.k]?.show ? `<b>${THING[t.k].show(t, v)}</b>` : ''}</i>`).join('') + M.map(m => `<i class="mine" style="${at(m.cell)}">${pic(MINE[m.n] || MINE.咒具)}</i>`).join('') + W.map(w => `<i class="wall" style="${at(w.cell)}">${pic(WALL[w.n] || WALL.石手)}</i>`).join('');
    e.hidden = !e.innerHTML;
  }
  // 棋盘底下的一行说明：地上现在有什么，踩上去会怎么样
  function note(f) {
    const L = []; for (const by of ['foe', 'me']) for (const k of new Set((f.turf || []).filter(t => t.by === by).map(t => t.k))) L.push(`<span style="color:${by === 'me' ? '#8ff0d8' : '#ff9c8c'}">${by === 'me' ? '你的' : '他的'}${TURF[k].n}</span> ${TURF[k].d}`);
    for (const k of new Set((f.things || []).map(t => t.k))) if (THING[k]?.say) L.push(`<span style="color:${THING[k].c}">${THING[k].n}</span> ${THING[k].say}`); if (f.walls?.length) L.push(`<span style="color:#8ff0d8">${f.walls[0].n}</span> 谁都走不过去，躲在后面挨远处的打只有一半`); if (f.mines?.length) L.push(`<span style="color:#8ff0d8">埋着的${f.mines[0].n}</span> 他踩上去就炸`); return L.join('<br>');
  }
  // 一招打了哪几格：地从近到远亮一下，头像盖在上面。c 是格子，o 是从哪一格亮起
  function lit(stage, { c, o }, tone, ms) {
    if (!sheet) { sheet = document.createElement('style'); sheet.textContent = `#stage .swath{display:none;position:absolute;z-index:1;pointer-events:none;top:calc(var(--board-top) + 23px);left:var(--board-left);width:var(--board-size);height:var(--board-size);grid-template:repeat(6,1fr)/repeat(6,1fr);gap:3px}
#stage.fight:not(.bout) .swath{display:grid}
.swath i{min-width:0;min-height:0;border-radius:3px;background:var(--c);box-shadow:inset 0 0 0 2px #fff8;opacity:0;animation:swath var(--ms) ease-out both}
@keyframes swath{0%{opacity:0;transform:scale(.55)}16%{opacity:.62;transform:none}60%{opacity:.5}100%{opacity:0;transform:none}}
@media(prefers-reduced-motion:reduce){.swath i{animation:none;opacity:.5}}`; stage.append(sheet); }
    const e = document.createElement('div'), far = Math.max(1, ...c.map(j => cellGap(o, j))); e.className = 'swath'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--c', tone); e.style.setProperty('--ms', Math.round(ms * .72) + 'ms');
    e.innerHTML = c.map(j => `<i style="${at(j)};animation-delay:${Math.round(cellGap(o, j) / far * ms * .28)}ms"></i>`).join(''); const under = stage.querySelector('.ground-layer') || stage.querySelector('.board-ink'); under ? under.after(e) : stage.prepend(e); setTimeout(() => e.remove(), ms + 40);
  }
  return { paint, note, lit };
})();
