// 手机上打仗的排法：棋盘、对手下一步、行动点和招式全放在一屏里，招多了就在底下那一格里面滑
// 屏幕宽到 920 还是左右两栏，不走这里。横过来拿的时候棋盘在左，招式在右
// 根上的两个记号：handy 是棋盘按手机的尺寸摆，duel 是整页锁成一屏，打完就松开
globalThis.Handy = (() => {
  // 只跑规则的地方没有页面，屏幕和根节点等真用到了再拿
  let small, root; const $ = id => document.getElementById(id), look = () => { root ||= document.documentElement; return (small ||= matchMedia('(max-width:919px)')).matches; };
  const css = `
:root.handy{--side:max(222px,min(100vw - 80px,var(--vh)*100 - 72px - 303px - 20px - var(--extra,0px)));--bh:var(--side);--stw:100vw;--spare:calc(var(--vh)*100 - 72px - 303px - var(--extra,0px) - var(--bh));--vista:max(0px,min(var(--spare),20px),min(var(--spare) - 14px,96px))}
:root.handy.tall{--side:max(204px,min(100vw - 80px,(var(--vh)*100 - 72px - 246px - 20px - var(--extra,0px))*.75));--bh:calc(var(--side)*4/3);--spare:calc(var(--vh)*100 - 72px - 246px - var(--extra,0px) - var(--bh))}
.handy #stage.fight{height:calc(72px + var(--vista) + var(--bh))!important;min-height:0!important;position:relative!important;top:auto;z-index:1}
.handy #stage.fight #hud>div{height:44px;width:calc(50% - 14px);padding:2px 17px 0 8px;clip-path:polygon(0 0,100% 0,calc(100% - 11px) 100%,0 100%)}
.handy #stage.fight #hud>#g-foe{padding:2px 8px 0 17px;clip-path:polygon(0 0,100% 0,100% 100%,11px 100%)}
/* 血条和信息栏都不垫黑板，景从后面透出来。顶上压暗一层，领域再亮字也看得清 */
.handy #stage.fight #hud::before{content:"";position:absolute;z-index:-1;inset:0 0 auto;height:68px;background:linear-gradient(#04060bd0,#04060b94 60%,#04060b00)}
.handy #stage.fight #hud>div{background:linear-gradient(#0a0b0f8c,#0a0b0f2e)}.handy #stage.fight #hud :is(p,.ce u){text-shadow:0 0 2px #000,0 1px 3px #000,0 0 6px #000c}.handy #stage.fight #hud :is(.hp,.ce span){box-shadow:0 0 0 1px #0009}
.handy #hud p{font-size:13px;line-height:16px}.handy #hud p span{font-size:13px}
.handy .fight .hp{height:8px;margin-top:1px}.handy .fight .ce{height:13px;gap:5px}.handy .fight .ce u{font-size:11px;line-height:13px}
.handy #g-n{font-size:16px;line-height:18px;padding-top:4px}.handy #g-n::after{font-size:11px;line-height:12px}
.handy #stage .square .unit-tag{padding:0 1px 2px;font-size:clamp(9.5px,2.9cqw,12px);letter-spacing:-.3px}.handy #cast{inset:46px 0 8px}.handy .fight #when{display:none!important}
.handy #stage.bout #wheel{top:calc(50px + var(--vista));--d:calc(var(--side) + 12px)}
.handy #stage.fight .mapline{top:calc(44px - var(--board-top))!important;bottom:auto!important;left:calc(3px - var(--board-left))!important;width:calc(var(--stw) - 6px)!important;height:21px;min-height:0!important;padding:0 5px!important;gap:7px!important;background:linear-gradient(90deg,#0b0c10b3,#0b0c1000 42%,#0b0c1000 58%,#0b0c10b3)!important;border:0!important;font-size:11.5px!important;text-shadow:0 0 2px #000,0 1px 3px #000,0 0 6px #000c}.handy #stage.fight .mapline.goal{background:#0b0c10a6!important}
.handy #stage .mapline.goal .map-hint{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px!important}.handy #stage .mapline.goal .coin{width:20px;height:20px;margin:0}.handy.roomy #stage .mapline.goal .coin{position:absolute;top:187px;right:0;width:34px;height:34px}.handy #stage .mapline [data-fold]{display:none}.handy #stage .mapline :is(.map-unit,.map-hint,strong){max-width:none!important;font-size:11.5px!important}
.handy #stage .square.walk>small{display:none}.handy #stage .step-glyph{width:44%;height:44%}
.handy #stage .mapline strong{min-width:0}.handy #stage .mapline [data-cancelspawn]{min-height:21px;padding:0 10px;color:#ffd9a0;border-left:1px solid #a38d72}
.handy .fight #turns{inset:71px auto 6px 3px;width:32px;height:auto;flex-direction:column;justify-content:flex-start;gap:3px}
.handy .fight #turns li{width:23px;height:23px}.handy .fight #turns .on{width:29px;height:29px}.handy .fight #turns .cut{width:18px;height:2px;margin:1px 0}
.handy .fight #b-menu,.handy #side button,.handy.duel .pick~#say #go{position:absolute;inset:auto 3px auto auto;width:34px;min-width:0;height:36px;margin:0;padding:0;display:grid;place-items:center;text-align:center;white-space:normal;border:1px solid #6a6152;border-radius:2px;background:#14120fdd;color:#efe6d3;font:700 12px/14px "PingFang SC","Noto Sans SC",system-ui,sans-serif;letter-spacing:0;-webkit-tap-highlight-color:transparent}
.handy .fight #b-menu{top:71px}
.handy .fight #b-menu{align-content:center;gap:2px;background:var(--bone);border:0;color:#000;clip-path:none;font-weight:900}.handy .fight #b-menu::before{width:15px;height:10px;background:linear-gradient(#000 2px,transparent 0 4px,#000 0 6px,transparent 0 8px,#000 0)}.handy .fight #b-menu.run{background:var(--red)}.handy .fight #b-menu.run::before{width:10px;height:10px;background:#000}
#side{display:none}.handy.duel .fight #side{display:block;position:absolute;z-index:3;top:151px;right:0;width:37px}
.handy #side button{position:relative;inset:auto;margin:0 0 4px}.handy #side button[aria-pressed=true]{background:#a2e8ec;border-color:#a2e8ec;color:#071d21}
.handy #side .undo{position:absolute;top:40px;right:3px;color:#ffe3a6;border-color:#7a6536}.handy #side .undo[aria-disabled=true]{opacity:.45}.handy #side .undo[hidden],.handy:not(.roomy) #side .undo{display:none}.handy.duel .fight:not(.pick) #side{opacity:.35;pointer-events:none}
.handy.duel .pick~#say #go{top:111px;right:3px;z-index:3;background:#3a1512;border-color:#c9503f;color:#fff1df}
.handy.duel main{position:relative;display:flex;flex-direction:column;height:calc(var(--vh)*100);overflow:hidden}
.handy.duel :is(#card,#more){display:none}.handy.duel #stage{flex:none}
.handy.duel #say{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:stretch;gap:5px;width:100%;max-width:none;margin:0;padding:3px 7px max(5px,env(safe-area-inset-bottom))}
.handy.duel #say:has(#tell.open),.handy.duel .fight:not(.pick)~#say{padding-top:27px}
.handy.duel #say>div:first-child{display:none}
.handy.duel #say #tell{flex:none;display:flex;flex-direction:column;justify-content:flex-end;height:19px;min-height:0!important;margin:0;overflow:hidden;font-size:12.5px;line-height:19px}
.handy.duel #tell p{flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.handy.duel #say #tell.open{position:absolute;z-index:8;left:7px;right:7px;bottom:calc(var(--vh)*100 - 72px - var(--vista) - var(--bh) + 3px);height:auto;max-height:calc(var(--bh) + 6px);overflow:auto;overscroll-behavior:contain;justify-content:flex-start;padding:9px 12px 10px;background:#0b0b0ff5;border:1px solid #6b6252;border-left:3px solid #d9c08c;box-shadow:0 6px 26px #000d;font-size:14px;line-height:21px}
.handy.duel #tell.open p{white-space:normal;overflow:visible}.handy.duel #tell.open p+p{margin-top:4px}
.handy.duel .fight:not(.pick)~#say #tell{position:absolute;z-index:6;left:0;width:var(--stw);top:calc(72px + var(--vista) + var(--bh));height:auto;min-height:112px!important;justify-content:flex-start;padding:8px 14px;background:linear-gradient(#000 84%,transparent);font-size:15px;line-height:23px}
.handy.duel .fight:not(.pick)~#say #tell p{white-space:normal}
.handy.duel .fight:not(.pick)~#say #go{position:absolute;z-index:7;inset:auto 8px max(8px,env(safe-area-inset-bottom)) 8px;width:auto;height:46px;background:#15161cf5;border:1px solid #8b8172;color:var(--bone);font-size:17px}
.handy.duel .fight.bout~#say>div:first-child{display:block;position:absolute;z-index:7;left:14px;right:14px;top:calc(76px + var(--vista) + var(--bh))}
.handy.duel .fight.bout~#say #tell{padding-top:70px;min-height:150px!important}
.handy.duel .fight.bout~#say #go{background:var(--red);color:#000;border:0}
.handy.duel #pick:not([hidden]){flex:1;min-width:0;min-height:0;margin:0;display:flex;flex-direction:column;gap:5px}
.handy.duel #pick>*{flex:none}.handy.duel #pick>[data-all]{display:none}
.handy.duel #pick>:is(.film,.recall-list){flex:1;min-height:0;overflow-y:auto}
.handy.duel #pick.moves .reel{order:2;position:static;display:flex;flex-wrap:nowrap;overflow-x:auto;margin:0;padding:0;gap:3px;background:none}
.handy.duel #pick.moves .reel button[role=tab]{flex:1 0 auto;min-width:42px;height:32px;padding:0 5px;font-size:14px;line-height:30px}
.handy.duel #pick.moves .apbar{order:1;display:flex;flex-wrap:wrap;gap:5px 6px!important;padding:0!important;border:0;background:none}
.handy.duel #pick.moves .apbar>strong{font-size:13px!important;line-height:32px;white-space:nowrap}
.handy.duel #pick.moves .apbar>select{display:none}
.handy.duel #pick.moves .apbar:has(.unit-order:not([hidden]))>strong+span{display:none!important}.handy.duel #pick.moves .apbar>.go{margin-left:2px!important}.handy.duel #pick.moves .apbar>[data-endturn]{order:6;height:32px;min-height:0!important;padding:0 12px!important;font-size:14px}
.handy.duel #pick.moves .apbar>[data-back]{height:32px;min-height:0!important;padding:0 8px!important;font-size:12.5px;white-space:nowrap}.handy.duel.roomy #pick.moves .apbar>[data-back],.handy.duel #pick.moves .apbar>:is([data-inspect],[data-region]),.handy.duel #pick.moves .apbar:not([data-tip])>div:first-of-type{display:none}
.handy.duel #pick.moves .apbar>.mks{order:7;flex:1 0 100%;flex-wrap:nowrap!important;gap:4px!important;overflow-x:auto;scrollbar-width:none;font-size:11px!important}
.handy.duel #pick.moves .apbar>.mks>*{flex:none;padding:1px 6px!important;font-size:11px!important;line-height:16px;white-space:nowrap!important}
.handy.duel #pick .adapt-line{order:8;padding:1px 6px;font-size:11.5px;line-height:17px;flex-wrap:nowrap}.handy.duel #pick .adapt-line b{display:inline;font:800 12.5px/17px var(--big);color:#ffd98a}.handy.duel #pick .adapt-line span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.handy.duel #pick .intent-sheet{order:-1;flex:1 0 100%;display:flex;align-items:stretch;gap:4px;padding:0;border:0}
.handy.duel #pick .intent-sheet>button{flex:none;min-height:34px;padding:1px 7px;font-size:12px;line-height:15px;text-align:center;white-space:pre-line}
.handy.duel #pick .intent-sheet>.intent-toggle.dire{background:#8d1b14;border-color:#ff7a66;color:#fff}
.handy.duel #pick .intent-rail{flex:1;min-width:0;align-items:center;gap:4px;scrollbar-width:none;font-size:12px;color:#c9bdb2}
.handy.duel #pick .intent-rail button{min-height:34px;max-width:156px;padding:1px 8px;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:17px}
.handy.duel #pick .intent-rail b{display:inline;margin-right:5px;font:900 13px/17px var(--big);color:#ff9a82}.handy.duel #pick .intent-rail small{overflow:hidden;text-overflow:ellipsis;font-size:10.5px;line-height:14px}.handy.duel #pick .intent-rail small mark{background:none;color:#ff9a82;font-weight:700}
.handy.duel #pick .intent-sheet output{display:none}
.handy.duel #pick .aim-sheet{order:-1;flex:1 0 100%;gap:3px;padding:0;border:0}.handy.duel #pick .aim-sheet p{gap:6px;min-height:34px;padding:2px 8px;border:1px solid #544441;background:#211e20;font-size:13px;line-height:15px}.handy.duel #pick .aim-sheet svg{width:24px;height:24px}.handy.duel #pick .aim-sheet b{display:inline;font:700 13px/15px system-ui,sans-serif}
.handy.duel #pick.moves .unit-order:not([hidden]){order:4;flex:0 1 auto;min-width:0;margin:0;gap:5px;font-size:0;flex-wrap:nowrap}.handy.duel #pick.moves .unit-order :is(button,select){height:32px;min-height:0;max-width:92px;padding:0 5px;font-size:12.5px}
.handy.duel #pick.moves .deck{order:4;flex:1;min-height:0!important;grid-auto-rows:max-content;overflow-y:auto;overscroll-behavior:contain;grid-template-columns:repeat(auto-fill,minmax(106px,1fr));gap:5px;padding-bottom:6px;scrollbar-width:none}
.handy.duel #pick .deck::-webkit-scrollbar,.handy.duel #pick .intent-rail::-webkit-scrollbar,.handy.duel #pick .mks::-webkit-scrollbar{display:none}
.handy.duel #pick .deck.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),#0006);mask-image:linear-gradient(#000 calc(100% - 26px),#0006)}
.handy.duel #pick.moves .deck button[data-i]{height:auto!important;min-height:60px;padding:4px 7px}.handy.duel #pick .deck .kn:not(.on){display:none}
.handy.duel #pick .deck [data-i] b{font-size:min(15px,calc((100cqi - var(--em,26px))/var(--n)));line-height:18px}.handy.duel #pick .deck [data-i] em{font-size:11px;line-height:18px}
.handy.duel #pick .deck [data-i] i{font-size:16px;line-height:18px}.handy.duel #pick .deck [data-i] small{font-size:11px;line-height:15px}
.handy.duel #pick .deck [data-i] .kn{margin:0;padding:0;border:0;font-size:10.5px;line-height:13px}
.handy.duel #pick .deck [data-i]>*{flex:none}.handy.duel #pick .deck [data-i]>div{font-size:min(11.5px,11cqi)!important;line-height:14px!important}
.handy.duel #pick .deck>:is(.ground-note,label){grid-column:1/-1}.handy.duel #pick .deck>.ground-note{padding:2px 2px 0}
.handy.duel #pick .pet-panel{display:grid;grid-template-columns:1fr auto;gap:4px 6px;padding:7px 8px}.handy.duel #pick .pet-panel button{container-type:normal}.handy.duel #pick .pet-panel>*{grid-column:1/-1}.handy.duel #pick .pet-panel p{margin:0}.handy.duel #pick .pet-title{grid-column:1}.handy.duel #pick .pet-title button,.handy.duel #pick .pet-panel button.auto-cast{flex:none;width:auto;height:30px;min-height:0;padding:0 9px;font-size:12.5px;line-height:28px;white-space:nowrap}.handy.duel #pick .pet-panel button.auto-cast{grid-area:1/2}.handy.duel #pick .pet-buttons button{min-height:0;padding:6px 9px}
@media(max-width:385px){.handy.duel #pick.moves .unit-order:not([hidden]) :is(button,select){max-width:64px;padding:0 3px;font-size:11.5px}.handy.duel #pick.moves .apbar>[data-endturn]{padding:0 8px!important}}
@media(max-width:919px) and (orientation:landscape){
:root.handy{--side:max(190px,min(var(--vh)*100 - 76px,54vw - 80px));--stw:calc(var(--side) + 80px);--vista:0px!important}:root.handy.tall{--side:max(150px,min((var(--vh)*100 - 76px)*.75,54vw - 80px))}
.handy.duel main{flex-direction:row}.handy.duel #stage.fight{width:var(--stw);height:calc(var(--vh)*100)!important}
.handy.duel #say{height:100%}.handy.duel .pick~#say #go{inset:111px auto auto calc(var(--stw) - 37px)}
.handy.duel #say #tell.open{left:calc(var(--stw) + 7px);top:5px;bottom:auto;max-height:calc(100% - 10px)}
.handy.duel .fight:not(.pick)~#say #tell{left:var(--stw);right:0;width:auto;top:0}.handy.duel .fight:not(.pick)~#say #go{left:calc(var(--stw) + 8px)}
.handy.duel .fight.bout~#say>div:first-child{left:calc(var(--stw) + 14px);top:6px}
}`;
  let made = 0;
  function build() {
    if (made) return; made = 1; const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    // 右边那一排小按钮，点了等于点原来的那几个
    const box = document.createElement('div'); box.id = 'side'; box.innerHTML = '<button type="button" data-to="[data-all]">替我<br>打完</button><button type="button" class="undo" data-to="[data-back]" hidden></button>'; $('stage').append(box);
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); $('pick').querySelector(b.dataset.to)?.click(); };
    // 一行放不下的话点一下就展开，看完点哪里都收起来
    $('tell').addEventListener('click', e => { if (!root.classList.contains('duel')) return; e.stopPropagation(); $('tell').classList.toggle('open'); });
    addEventListener('click', e => { const t = $('tell'); if (!t.classList.contains('open') || t.contains(e.target)) return; t.classList.remove('open'); if ($('stage').contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
    small.addEventListener('change', () => stance(...last));
  }
  // 打仗的时候换成手机这一套。打完了整页松开，照样能往下翻
  let last = [false];
  function stance(arena, high = 6) {
    last = [arena, high]; const on = look() && !!arena, c = $('stage').classList; if (on) build(); else if (rows) { rows = 0; root.style.removeProperty('--extra'); }
    const duel = on && (c.contains('pick') || c.contains('play') || c.contains('bout')); if (duel && !root.classList.contains('duel')) scrollTo(0, 0);
    root.classList.toggle('handy', on); root.classList.toggle('duel', duel); root.classList.toggle('tall', on && high > 6); if (!duel) $('tell').classList.remove('open');
  }
  // 棋盘上面至少给远景留二十来个像素，格子已经小到 34 的矮屏就不留了
  const rect = (w, h, rows = 6) => { const fit = q => Math.floor(Math.min((w - 93) / 6, (h - 68 - q - 3 * rows) / rows)), tile = Math.max(6, fit(20), Math.min(fit(0), 34)), side = tile * 6 + 15, tall = tile * rows + 3 * (rows - 1); return { side, tall, left: Math.floor((w - side) / 2), top: 44 + Math.max(0, Math.floor(h - 70 - tall - (h - 70 - tall > 12 ? 2 : (h - 70 - tall) / 2))) }; };
  // 每次重铺招式以后收拾一下：地形说明和领域投多少咒力挪到招式后面，底下还有就淡出去
  const edge = d => d.classList.toggle('more', d.scrollHeight - d.scrollTop - d.clientHeight > 10);
  let was = '', rows = 0;
  // 操控谁那一格平时并在行动点那一行，重铺之前先挪出来，不然会跟着行动点一起被清掉
  function loose() { const o = $('pick').querySelector('.apbar .unit-order'); if (o) $('pick').querySelector('.deck')?.before(o); }
  function tidy(D) {
    if (!root?.classList.contains('duel')) return; const pick = $('pick'), d = pick.querySelector('.deck'), bar = pick.querySelector('.apbar');
    const all = $('side')?.querySelector('[data-to="[data-all]"]'); if (all) all.style.display = pick.querySelector('[data-all]')?.hidden ? 'none' : '';
    root.classList.toggle('roomy', $('stage').clientHeight >= 308);
    const U = $('side')?.querySelector('.undo'), B = bar?.querySelector('[data-back]'); if (U) { U.hidden = !B; if (B) { const n = B.textContent.match(/\d+/)?.[0] || 0; U.innerHTML = '倒回<br>' + n + '次'; B.textContent = '倒回' + n + '次'; U.setAttribute('aria-disabled', B.disabled); } }
    if (bar) { const n = bar.querySelectorAll(':scope>.mks,:scope>.adapt-line').length * 23 + Math.max(0, bar.querySelectorAll('.aim-sheet p').length - 1) * 37; if (n > rows) { rows = n; root.style.setProperty('--extra', n + 'px'); } }
    const who = pick.querySelector('.unit-order'); if (who && bar) bar.append(who);
    if (!d) return; if (bar) for (const e of bar.querySelectorAll(':scope>.ground-note,:scope>label')) d.append(e);
    const tab = pick.querySelector('[role=tab][aria-selected=true]')?.dataset.tab + '|' + D.mover; if (tab !== was) { was = tab; d.scrollTop = 0; } d.onscroll = () => edge(d); requestAnimationFrame(() => edge(d));
  }
  return { get on() { return !!root?.classList.contains('handy'); }, get duel() { return !!root?.classList.contains('duel'); }, stance, rect, tidy, loose };
})();
