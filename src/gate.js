// 开始界面的动静。转盘能用手拨，拨到哪一格就是哪个难度，天色和眼睛跟着换；点下去从瞳孔里钻进游戏
// 这里只管画面，挑了哪一档要干什么在 ui.js 的 pickLevel
const Gate = (() => {
  const box = globalThis.document?.getElementById?.('start'); if (!box) return {}; // 没有页面的时候（跑检查）什么也不用做
  const $ = s => box.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)');
  const spin = $('.spin'), pin = $('.g-pin'), dial = $('.dial'), hub = $('#start-eye'), ball = $('.g-ball'), edge = $('.g-edge'), shade = $('.g-shade'), lash = $('.g-lash'), brow = $('.g-brow'), almond = box.querySelectorAll('.g-almond'), lit = box.querySelectorAll('.e-lit'), aura = $('.g-aura'), cone = $('.e-cone'), pool = $('.e-pool'), glint = $('.e-glint');
  // 一圈三格，正常、困难、地狱平分，各占一百二十度。MID 是每一格正中间在哪
  const MID = [0, 120, 240], wrap = (a, n) => ((a + n / 2) % n + n) % n - n / 2, under = a => Math.floor(((a + 60) % 360 + 360) % 360 / 120);
  // 眼睛的样子：u 上眼皮抬多高（负的就是闭上），l 下眼皮，t 往哪边斜，s 眼珠多大，x、y 往哪儿看
  const LOOK = [{ u: 1, l: 1, t: 0, s: 1, y: -3 }, { u: .64, l: .74, t: -9, s: .8, y: 1 }, { u: -.55, l: 1, t: 0, s: 1, y: -3 }];
  const E = { ...LOOK[2], x: 0 }, W = { ...E }, n1 = v => v.toFixed(1), EPS = { u: .004, l: .004, t: .05, s: .004, x: .05, y: .05 };
  let at = 0, rot = 0, vel = 0, goal = null, tip = 0, raf = 0, last = 0, drag = null, dragged = -1e9, busy = false, wink = 0, rest = 0, onpick = null, awake = false, gold = false, lamp = -1, aim = 1e9, far = 0, unit = 1, shown = -1, waves = [], waving = 0;
  // 光从瞳孔照到路口有多远，眼睛里的一格是几个像素。转屏以后要重新量
  const measure = () => { far = cone.clientHeight || 0; unit = (dial.clientWidth || dial.getBoundingClientRect().width) / 208; aim = 1e9; };
  function draw() {
    const { u, l, t, s, x, y } = E, a = 4 - t * .5, b = 1 + t * .9, U = `M-47 ${n1(a)}C-31 ${n1(a - u * 26)} -9 ${n1(a - u * 31)} 8 ${n1(a - u * 29 + t * .6)}C27 ${n1(a - u * 26 + t)} 39 ${n1(b - u * 13)} 48 ${n1(b)}`, D = `${U}C37 ${n1(b + l * 13)} 23 ${n1(a + l * 17)} 4 ${n1(a + l * 17)}C-17 ${n1(a + l * 17)} -33 ${n1(a + l * 10)} -47 ${n1(a)}Z`;
    for (const p of almond) p.setAttribute('d', D); edge.setAttribute('d', U); shade.setAttribute('d', U + 'L48-40H-47Z');
    ball.setAttribute('transform', `translate(${n1(x)} ${n1(y)}) scale(${s.toFixed(3)})`); brow.setAttribute('transform', `translate(0 ${n1((1 - u) * 9)}) rotate(${n1(t * 1.4)})`); lash.style.opacity = Math.max(0, Math.min(1, (.05 - u) * 2.2)).toFixed(2);
    spin.style.transform = `rotate(${rot.toFixed(2)}deg)`; pin.style.transform = `rotate(${n1(tip)}deg)`;
    // 眼睛睁多大，光就有多亮；眼珠往哪边看，光就往哪边照
    const v = Math.max(0, Math.min(1, (u + .12) / .76)); if (Math.abs(v - lamp) > .004) { lamp = v; for (const e of lit) e.style.opacity = v.toFixed(2); aura.style.opacity = v.toFixed(2); }
    if (Math.abs(x + y * 99 - aim) > .04) { aim = x + y * 99; glint.style.translate = `calc(-50% + ${n1((x + 8) * unit)}px) calc(-50% + ${n1((y - 6) * unit)}px)`; if (far) { cone.style.transform = `rotate(${n1(-x * .55)}deg)`; pool.style.transform = `translateX(${n1(Math.tan(x * .0096) * far)}px)`; } }
  }
  function run() { if (!raf && box.open) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; const dt = Math.min(.034, Math.max(.001, (now - last) / 1000)), was = rot; last = now; let go = !!drag;
    if (!drag && goal !== null) { vel += ((goal - rot) * 95 - vel * 13) * dt; rot += vel * dt; if (Math.abs(goal - rot) < .05 && Math.abs(vel) < .8) { rot = goal; goal = null; vel = 0; } else go = true; }
    else if (!drag && vel) { rot += vel * dt; if (!busy) vel *= Math.exp(-.95 * dt); go = true; if (Math.abs(vel) < 60) settle(); }
    // 钉子一颗颗蹭过指针
    const peg = r => Math.floor((-r - 3) / 15); if (peg(rot) !== peg(was)) tip = Math.max(-22, Math.min(22, tip - Math.sign(rot - was) * 16)); tip *= Math.exp(-15 * dt); if (Math.abs(tip) > .3) go = true; else tip = 0;
    for (const k in W) { const d = (wink && k === 'u' ? -.55 : W[k]) - E[k]; if (Math.abs(d) > EPS[k]) { E[k] += d * (1 - Math.exp(-(wink ? 34 : 15) * dt)); go = true; } else E[k] += d; }
    draw(); if (go) { raf = requestAnimationFrame(tick); }
  }
  // 停下来，对正眼下这一格
  function settle() { const l = under(-rot); goal = rot + wrap(-MID[l] - rot, 360); if (l !== at) onpick?.(l); }
  // 眨一下，闭着的那一刻把眼珠换掉
  function blink(swap) { if (still.matches) return swap?.(); wink = 1; run(); setTimeout(() => { swap?.(); wink = waves.some(w => !w.on) ? 1 : 0; run(); }, 120); }
  const mood = () => Object.assign(W, LOOK[at], { x: 0 });
  // 天色、街道、眼珠一起换成第 l 档的
  function put(l) { shown = l; box.dataset.at = l; box.dataset.eye = l === 1 ? '1' : gold ? '3' : '0'; if (l === at) mood(); else Object.assign(W, LOOK[l], { x: 0 }); }
  // 转到第 l 档。按钮的颜色当场就换，天色等那一圈颜色盖过来再换
  function face(l) {
    const first = shown < 0; at = l; box.dataset.ui = l; if (!drag) { goal = rot + wrap(-MID[l] - rot, 360); vel = 0; }
    if (first || still.matches || !box.open) { put(l); if (still.matches) { Object.assign(E, W); rot = goal ?? rot; goal = null; draw(); } else run(); return; }
    if (l === (waves.length ? waves[waves.length - 1].l : shown)) { if (!waves.length) put(l); return run(); }
    // 眼睛里装着术式的时候，天色不跟着难度走，眨一下眼就行
    if (box.classList.contains('awake')) { if (l !== 2 && E.u > 0) blink(() => put(l)); else put(l); return run(); }
    splash(l);
  }
  /* 换难度的那一下：眼睛闭上，光灭掉；新的颜色从转盘边上炸出去，把整条街盖住；盖满了就换天色，再从转盘往外退开，眼睛睁开，光重新照到路上 */
  const INKS = [['#1F3BE0', '#8FB0FF'], ['#D01A1C', '#FF9A70'], ['#2A1266', '#9A78F0']], SHUT = 60, COVER = 180, CLEAR = 380;
  function splash(l) {
    const cv = $('.e-wave'), k = Math.min(1.5, devicePixelRatio || 1), W0 = box.clientWidth, H0 = box.clientHeight; if (waves.length > 2) waves.shift();
    let q = (Math.random() * 1e6 | 0) + 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, N = 46, spikes = () => Array.from({ length: N }, (_, i) => i % 2 ? .05 + .2 * rnd() : -.04 * rnd());
    waves.push({ l, t: performance.now(), on: 0, out: spikes(), inn: spikes(), a: rnd() * 6, lines: Array.from({ length: 30 }, () => [rnd() * 6.2832, .012 + .03 * rnd(), 1.1 + .7 * rnd()]) });
    wink = 1; run(); dial.animate([{ scale: 1 }, { scale: .93, offset: .26 }, { scale: 1.07, offset: .56 }, { scale: 1 }], { duration: 620, easing: 'ease-in-out' });
    if (waving) return; cv.width = W0 * k; cv.height = H0 * k; cv.hidden = false;
    const g = cv.getContext('2d'), b = box.getBoundingClientRect(), d = dial.getBoundingClientRect(), X = d.left - b.left + d.width / 2, Y = d.top - b.top + d.width * .538, R0 = unit * 101.3, M = Math.max(Math.hypot(X, Y), Math.hypot(W0 - X, Y), Math.hypot(X, H0 - Y), Math.hypot(W0 - X, H0 - Y)) * 1.06;
    // 一圈带尖的边。j 是尖得多厉害，贴着转盘的时候是圆的
    const edge = (r, S, j, a) => S.forEach((v, i) => { const t = a + i / N * 6.2832, e = r * (1 + v * j); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(t) * e, Y + Math.sin(t) * e); });
    const rim = (w, r, S, j, a, light) => { g.beginPath(); edge(r, S, j, a); g.closePath(); g.lineJoin = 'miter'; g.strokeStyle = '#000'; g.lineWidth = 15; g.stroke(); g.strokeStyle = light; g.lineWidth = 5; g.stroke(); };
    const frame = now => {
      if (!waves.length || !box.open) { waves = []; waving = 0; cv.hidden = true; return; } waving = requestAnimationFrame(frame); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W0, H0);
      for (const w of waves) {
        const t = now - w.t - SHUT; if (t <= 0) continue; const [ink, light] = INKS[w.l], p = Math.min(1, t / COVER), c = Math.max(0, Math.min(1, (t - COVER) / CLEAR));
        const ro = R0 + (M * 1.1 - R0) * (1 - (1 - p) ** 2), e = c * c * (3 - 2 * c), ri = R0 + (M * 1.12 - R0) * e, j = Math.min(1, (ri - R0) / (R0 * .6)), a = w.a + t * .0006;
        if (p >= 1 && !w.on) { w.on = 1; put(w.l); if (!waves.some(v => !v.on)) { wink = 0; run(); } if (w.l !== 2) shine(); else run(); }
        g.beginPath(); if (p < 1) { edge(ro, w.out, 1, a); g.closePath(); } else g.rect(0, 0, W0, H0);
        if (j > 0) { edge(ri, w.inn, j, -a); g.closePath(); } else { g.moveTo(X + R0, Y); g.arc(X, Y, R0, 0, 6.2832); } g.fillStyle = ink; g.fill('evenodd');
        // 往外冲的线，只画在颜色里头
        g.save(); g.clip('evenodd'); g.fillStyle = light; g.globalAlpha = .34 * (1 - c * .6); g.beginPath(); for (const [s, v, z] of w.lines) { const r1 = Math.max(ri, R0) * z; g.moveTo(X + Math.cos(s) * r1, Y + Math.sin(s) * r1); g.lineTo(X + Math.cos(s - v) * M * 1.3, Y + Math.sin(s - v) * M * 1.3); g.lineTo(X + Math.cos(s + v) * M * 1.3, Y + Math.sin(s + v) * M * 1.3); } g.fill(); g.restore();
        if (p < 1) rim(w, ro, w.out, 1, a, light); if (j > 0 && c < 1) rim(w, ri, w.inn, j, -a, light);
      }
      waves = waves.filter(w => now - w.t < SHUT + COVER + CLEAR);
    };
    waving = requestAnimationFrame(frame);
  }
  // 光重新照下来：背后的光芒往外一弹，光柱从瞳孔一路伸到路口，路口再亮起一圈
  function shine() {
    lit[0].animate([{ scale: .7 }, { scale: 1.1, offset: .5 }, { scale: 1 }], { duration: 520, delay: 40, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); if (!far) return;
    cone.animate([{ scale: '.5 0' }, { scale: '1 1' }], { duration: 250, delay: 110, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' }); pool.animate([{ scale: .1, opacity: 0 }, { scale: 1.35, opacity: 1, offset: .5 }, { scale: 1, opacity: 1 }], { duration: 420, delay: 300, easing: 'ease-out', fill: 'backwards' });
  }
  // 换到一半要去干别的，直接落到最后那一档
  function calm() { if (!waves.length) return; waves = []; wink = 0; put(at); run(); }
  // 代码下完了：转盘从正转着的地方接过来，眼睛睁开
  function wake() { if (awake) return; awake = true; measure(); if (!still.matches && box.classList.contains('load')) { const m = getComputedStyle(spin).transform.match(/matrix\(([^,]+),([^,]+)/); if (m) rot = Math.atan2(+m[2], +m[1]) * 180 / Math.PI; } }
  /* 手 */
  const mid = () => { const r = hub.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }, turn = e => { const [x, y] = mid(); return Math.atan2(e.clientY - y, e.clientX - x) * 180 / Math.PI; };
  function gaze(e) { if (at === 2 || still.matches || busy) return; const [x, y, w] = mid(), dx = (e.clientX - x) / w, dy = (e.clientY - y) / w, k = 9 / Math.max(1, Math.hypot(dx, dy) * 1.4); W.x = dx * k; W.y = LOOK[at].y + dy * k * .8; rest = performance.now() + 1500; run(); }
  box.addEventListener('pointermove', gaze); box.addEventListener('pointerdown', gaze);
  for (const el of [dial, hub]) {
    el.addEventListener('pointerdown', e => { if (busy || !awake || drag || e.button) return; drag = { id: e.pointerId, a: turn(e), t: performance.now(), d: 0, v: 0 }; vel = 0; goal = null; try { el.setPointerCapture(e.pointerId); } catch {} run(); });
    el.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId) return; const a = turn(e), d = wrap(a - drag.a, 360), t = performance.now(); drag.a = a; drag.d += Math.abs(d); if (drag.d < 3) return; rot += d; drag.v = drag.v * .55 + d / Math.max(8, t - drag.t) * 450; drag.t = t; const l = under(-rot); if (l !== at) onpick?.(l); });
    const up = e => {
      if (drag?.id !== e.pointerId) return; const g = drag; drag = null; run();
      // 没拨动就是点了一下：点在哪一格就转到哪一格。点在眼睛上归别处管
      if (g.d < 3) { goal = rot + wrap(-MID[at] - rot, 360); if (el === dial && e.type === 'pointerup') onpick?.(under(turn(e) + 90 - rot)); return; }
      dragged = performance.now(); const v = performance.now() - g.t > 90 ? 0 : Math.max(-1300, Math.min(1300, g.v * 1.25)); if (Math.abs(v) > 100) vel = v; else settle();
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  // 光画得比屏幕大，老浏览器里别让它把整页顶歪了
  box.addEventListener('scroll', () => { if (box.scrollTop || box.scrollLeft) box.scrollTop = box.scrollLeft = 0; });
  addEventListener('resize', () => { if (box.open && awake) { measure(); draw(); } });
  // 没人碰的时候隔一阵眨一下眼，偶尔往旁边看看
  setInterval(() => { if (!box.open || document.hidden || !awake || busy || drag || waves.length || still.matches || at === 2) return; if (performance.now() > rest) { W.x = Math.random() < .5 ? 0 : (Math.random() - .5) * 13; W.y = LOOK[at].y; } if (Math.random() < .62) blink(); else run(); }, 2600);
  // 从瞳孔里钻进去：转盘飞转，眼睛睁大，黑下来以后换成游戏的画面
  function dive(done) {
    if (still.matches || !box.open || busy || !box.animate) return done(); calm(); busy = true; const [, , w] = mid(), r = ball.getBoundingClientRect(), d = dial.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, hole = $('.hole'), M = Math.hypot(innerWidth, innerHeight) * 1.1, A = [], play = (el, f, o) => A.push(el.animate(f, { fill: 'forwards', ...o }));
    if (at === 2) at = 0; Object.assign(W, { u: 1.24, l: 1.2, t: 0, x: 0, y: -3, s: 1.12 }); goal = null; vel = 1500; run();
    const tall = getComputedStyle($('.town')).display !== 'none', big = Math.max(6, 2700 / d.width); for (const el of [$('h2'), $('.play'), ...box.querySelectorAll('.row>*')]) play(el, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(46px)', opacity: 0 }], { duration: 190, easing: 'ease-in' });
    if (tall) { const B = $('.town').getBoundingClientRect(); $('.town').style.transformOrigin = `${X - B.left}px ${Y - B.top}px`; play($('.town'), [{ transform: 'none' }, { transform: 'scale(3.4)' }], { duration: 640, easing: 'cubic-bezier(.7,0,.9,.5)' }); }
    for (const e of lit) play(e, [{ opacity: 1 }, { opacity: 0 }], { duration: e === lit[0] ? 420 : 160 });
    dial.style.transformOrigin = `${X - d.left}px ${Y - d.top}px`; play(dial, [{ transform: 'scale(1)' }, { transform: 'scale(.94)', offset: .22, easing: 'cubic-bezier(.7,0,.9,.5)' }, { transform: `scale(${big})` }], { duration: 640 });
    const from = w * .17 / 20; hole.style.left = X + 'px'; hole.style.top = Y + 'px'; play(hole, [{ scale: 0 }, { scale: from * .6, offset: .4, easing: 'cubic-bezier(.75,0,.95,.55)' }, { scale: M / 10 }], { duration: 640 });
    setTimeout(() => {
      const v = document.createElement('i'); v.style.cssText = 'position:fixed;inset:0;z-index:99;background:#000;pointer-events:none'; document.body.append(v); done();
      v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }).onfinish = () => v.remove(); setTimeout(() => v.remove(), 900);
      A.forEach(a => a.cancel()); dial.style.transformOrigin = ''; busy = false; vel = 0; goal = null; mood(); Object.assign(E, W); rot = -MID[at]; draw();
    }, 650);
  }
  // 竖着拿手机看到的那条街：大屏幕上的两行字，楼上亮着的窗。窗排好了次序，从下往上慢慢亮
  const WIN = '246.5,322 106.5,322 223.5,322 124.5,322 77.5,322 246.5,300 116.5,311 223.5,311 90.5,322 69.5,322 106.5,311 290.5,300 215.5,322 124.5,289 223.5,300 215.5,300 290.5,322 106.5,300 266.5,289 266.5,300 254.5,311 53.5,300 61.5,322 90.5,300 254.5,289 238.5,267 116.5,322 246.5,278 53.5,289 274.5,311 282.5,322 90.5,256 69.5,289 98.5,322 238.5,311 254.5,300 98.5,278 106.5,289 274.5,267 238.5,278 298.5,289 69.5,278 53.5,278 298.5,311 77.5,311 274.5,256 77.5,278 266.5,267 266.5,256 98.5,289 266.5,278 254.5,278 290.5,245 266.5,212 282.5,300 290.5,289 61.5,289 246.5,267 61.5,300 274.5,234 290.5,267 53.5,311 282.5,289 298.5,256 53.5,234 53.5,245 69.5,234 274.5,212 298.5,234 61.5,256 282.5,278 298.5,267 290.5,223 274.5,245 282.5,212 282.5,245 282.5,223 69.5,245'.split(' ').map(p => p.split(','));
  function street(a, b, n, old) {
    const [t1, t2] = box.querySelectorAll('.g-say text'); t1.textContent = a; t2.textContent = b; t2.style.fontSize = b.length > 5 ? '14px' : '';
    const d = L => L.map(([x, y]) => `M${x} ${y}h5v6.5h-5z`).join(''); $('.g-lit').innerHTML = `<path d="${d(WIN.slice(0, old))}"/><path class="g-now" d="${d(WIN.slice(old, n))}"/>`;
  }
  return { face, calm, wake, dive, blink, street, get busy() { return busy; }, get dragged() { return performance.now() - dragged < 120; }, set onpick(f) { onpick = f; }, set gold(v) { gold = v; } };
})();
