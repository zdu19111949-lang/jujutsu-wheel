// 打斗的时候舞台上那些拳头、刀光和雷。画在两只眼睛之间，打在谁身上就在谁那边炸开
const Fx = (() => {
  const TAU = Math.PI * 2, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const out = p => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3, lerp = (a, b, p) => a + (b - a) * p, rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  let W = 0, H = 0, k = 1, g = null, live = [], raf = 0, seed = 7, cur = null, dim = new Map();
  const at = id => { const e = ($(id) || $('e-me')).getBoundingClientRect(), s = $('stage').getBoundingClientRect(); return [e.left - s.left + e.width / 2, e.top - s.top + e.height / 2, e.width / 104]; };
  const poly = (P, fill, line, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } if (fill) { g.fillStyle = fill; g.fill(); } };
  const star = (x, y, r, n, s, inner = .45) => { const R = rng(s); return Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU, z = r * (i % 2 ? inner * (.8 + R() * .4) : .72 + R() * .5); return [x + Math.cos(a) * z, y + Math.sin(a) * z]; }); };
  const boom = (x, y, r, q, c, s) => { if (q <= 0 || q >= 1) return; const z = r * (.5 + .7 * out(q)); g.globalAlpha = 1 - q ** 3; poly(star(x, y, z * 1.15, 13, s), '#000'); poly(star(x, y, z, 13, s), c); poly(star(x, y, z * .55, 11, s + 3), '#fff'); g.globalAlpha = 1; };
  const ring = (x, y, r, w, c, a) => { g.globalAlpha = Math.max(0, a); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.globalAlpha = 1; };
  // 从一头刺到另一头的一束线
  const dash = (a, b, q, c, s, n = 11) => { const R = rng(s), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; for (let i = 0; i < n; i++) { const o = (R() - .5) * 74 * a[2], p = q * 1.5 - R() * .5, h = Math.min(1, Math.max(0, p)), t = Math.max(0, h - .3 - R() * .25), w = 1.2 + R() * 3.4; if (h <= 0) continue; const x1 = a[0] + dx * t - uy * o, y1 = a[1] + dy * t + ux * o, x2 = a[0] + dx * h - uy * o * .5, y2 = a[1] + dy * h + ux * o * .5; poly([[x1, y1], [x2 - uy * w, y2 + ux * w], [x2 + ux * 9, y2 + uy * 9], [x2 + uy * w, y2 - ux * w]], c); } };
  const zig = (a, b, s, j, n = 9) => { const R = rng(s); return Array.from({ length: n + 1 }, (_, i) => { const p = i / n, z = i && i < n ? (R() - .5) * j : 0; return [lerp(a[0], b[0], p) + z * .4, lerp(a[1], b[1], p) + z]; }); };
  const line = (P, c, w) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'miter'; g.stroke(); };
  // 往任意方向劈的一道雷，左右抖动总是横着来的方向
  const fork = (a, b, s, j, n = 8) => { const R = rng(s), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return Array.from({ length: n + 1 }, (_, i) => { const p = i / n, z = i && i < n ? (R() - .5) * j : 0; return [lerp(a[0], b[0], p) - dy / L * z, lerp(a[1], b[1], p) + dx / L * z]; }); };
  const jolt = (P, c, z) => { if (z <= .05) return; line(P, '#000', 12 * z); line(P, c, 7 * z); line(P, '#fff', 2.6 * z); };
  const white = v => { if (v <= 0) return; g.globalAlpha = v; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }, spin = (x, y, r, an) => [x + Math.cos(an) * r, y + Math.sin(an) * r];
  /* ---------- 扑出去打人的是它自己那张头像，跟场上的眼珠子一个样子 ---------- */
  const wingP = new Path2D('M-20 4C-30-22-52-34-74-26L-64-20-76-10-62-8-68 4-54 2-50 12-38 6-28 14Z'), almond = new Path2D('M-36 0C-21-26 21-26 36 0C21 26-21 26-36 0Z');
  let face = () => null, side = '#A9BBFF'; const PIC = {};
  const picOf = id => { const f = face(id); if (!f) return null; const im = PIC[f.src] ||= Object.assign(new Image(), { src: f.src }); return im.complete && im.naturalWidth ? { im, ...f } : null; };
  // o：d 朝向，an 转多少，w h 压扁拉长，al 透明度，wing 长翅膀
  const beast = (id, x, y, r, o = {}) => {
    const al = o.al ?? 1, R = r * .78; if (R <= 1 || al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(o.an || 0); g.scale(o.w || 1, o.h || 1); g.lineJoin = 'round';
    if (o.wing) for (const m of [1, -1]) { g.save(); g.scale(m * r / 50, r / 50); g.rotate((o.flap || 0) * .5); g.strokeStyle = '#000'; g.lineWidth = 9; g.stroke(wingP); g.strokeStyle = o.rim || '#FFE36B'; g.lineWidth = 4; g.stroke(wingP); g.fillStyle = '#0B0714'; g.fill(wingP); g.restore(); }
    const disc = (rr, c) => { g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fillStyle = c; g.fill(); }, P = picOf(id); disc(R + 3.5, '#000'); disc(R, '#0B0714');
    g.save(); g.beginPath(); g.arc(0, 0, R * .96, 0, TAU); g.clip();
    if (P) { if ((o.d || 1) > 0 ? P.left : P.right) g.scale(-1, 1); const k = R * 1.93 / Math.min(P.im.naturalWidth, P.im.naturalHeight), w = P.im.naturalWidth * k, h = P.im.naturalHeight * k; g.drawImage(P.im, -w / 2, -h / 2, w, h); }
    else { g.scale(R / 48.5, R / 48.5); g.fillStyle = '#F6F2E6'; g.fill(almond); disc(15, o.iris || '#FFC22E'); g.beginPath(); g.ellipse(0, 0, 4.5, 14, 0, 0, TAU); g.fillStyle = '#000'; g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(246,242,230,.85)'; g.lineWidth = Math.max(1, R * .035); g.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, c = Math.cos(an), n = Math.sin(an), l = i % 6 ? .9 : .84; g.moveTo(c * R * l, n * R * l); g.lineTo(c * R * .96, n * R * .96); } g.stroke();
    g.strokeStyle = o.ring || side; g.lineWidth = Math.max(2, R * .075); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    g.restore();
  };
  // 一条从粗到细的带子
  const tape = (P, w0, w1, c, rim, rw = 3) => {
    if (P.length < 2) return; const L = [], M = [], n = P.length - 1;
    P.forEach((q, i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / n) / 2; L.push([q[0] - dy / l * w, q[1] + dx / l * w]); M.unshift([q[0] + dy / l * w, q[1] - dx / l * w]); });
    const Q = [...L, ...M]; poly(Q, '', '#000', rw * 2 + 4); if (rim) poly(Q, '', rim, rw * 2); poly(Q, c);
  };
  // 弯弯的一刀，h 是划到哪儿了
  const slash = (x, y, an, l, w, bend, h, c) => { g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l + l * h, -bend - w, -l + 2 * l * h, 0); g.quadraticCurveTo(-l + l * h, -bend + w, -l, 0); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#000'; g.stroke(); g.lineWidth = 5; g.strokeStyle = c; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); };
  // 飞溅、炸开的线、烟尘、地上的裂纹。q 都是从 0 走到 1
  const splat = (x, y, r, q, c, s, n = 13) => { if (q <= 0 || q >= 1) return; const R = rng(s + 5), L = Array.from({ length: n }, () => { const an = R() * TAU, v = .5 + R() * .75, d = r * (.24 + v * .8 * out(q * 1.3)), m = (3 + R() * 6.5) * (1 - q ** 1.6), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d + 50 * q * q, l = m * (1.2 + 3.4 * (1 - q)); return [X, Y, m, X - Math.cos(an) * l, Y - Math.sin(an) * l - 26 * q * m * .12, an]; }); for (const [e, f] of [[2.6, '#000'], [0, c]]) for (const [X, Y, m, tx, ty, an] of L) { g.beginPath(); g.arc(X, Y, m + e, an - 1.5, an + 1.5); g.lineTo(tx - Math.cos(an) * e * 1.6, ty - Math.sin(an) * e * 1.6); g.closePath(); g.fillStyle = f; g.fill(); } };
  const rays = (x, y, r, q, c, s, n = 14) => { if (q <= 0 || q >= 1) return; const R = rng(s + 11), e = out(q * 1.3); for (let i = 0; i < n; i++) { const an = (i + R() * .7) / n * TAU, l = r * (.7 + R() * .6), A = spin(x, y, l * lerp(.3, .86, e), an), B = spin(x, y, l * lerp(.5, 1.12, e), an), w = 7 * (1 - q), nx = -Math.sin(an) * w, ny = Math.cos(an) * w; const P = [A, [(A[0] + B[0]) / 2 + nx, (A[1] + B[1]) / 2 + ny], B, [(A[0] + B[0]) / 2 - nx, (A[1] + B[1]) / 2 - ny]]; poly(P, '', '#000', 5); poly(P, i % 3 ? c : '#fff'); } };
  const puff = (x, y, r, q, c, s, n = 9) => { if (q <= 0 || q >= 1) return; const R = rng(s + 17), L = Array.from({ length: n }, (_, i) => { const m = i / (n - 1) * 2 - 1; return [x + m * r * (.35 + .75 * out(q)), y - R() * r * .34 * out(q) - (1 - Math.abs(m)) * 6, r * (.15 + R() * .12) * Math.sin(Math.min(1, .25 + q) * Math.PI * .8 + .3) * (1 - q ** 3)]; }).filter(o => o[2] > .5); for (const [m, f] of [[4, '#000'], [0, c]]) for (const [px, py, pr] of L) { g.beginPath(); g.arc(px, py, pr + m, 0, TAU); g.fillStyle = f; g.fill(); } };
  const crack = (x, y, r, q, c, s, n = 7) => { if (q <= 0 || q >= 1) return; g.globalAlpha = 1 - q ** 4; for (let i = 0; i < n; i++) { const an = Math.PI * (i + .5) / n * 2, e = out(q * 2.2), P = fork([x, y], [x + Math.cos(an) * r * e, y + Math.sin(an) * r * .3 * e], s + i * 7, 18, 5); line(P, '#000', 7); line(P, c, 2.4); } g.globalAlpha = 1; };
  const pool = (x, y, rx, al = 1) => { if (rx <= 0) return; g.globalAlpha = al; for (const [m, c] of [[1.08, '#000'], [1, '#5B4FA8'], [.93, '#05030A']]) { g.beginPath(); g.ellipse(x, y, rx * m, rx * .23 * m, 0, 0, TAU); g.fillStyle = c; g.fill(); } g.globalAlpha = 1; };
  const night = v => { if (v <= 0) return; g.globalAlpha = Math.min(1, v); g.fillStyle = '#07040F'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }, seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const RIM = { k_dog: '#F6F2E6', k_nue: '#FFE36B', k_toad: '#FF8FB0', k_orochi: '#C9BFF5', k_hare: '#F6F2E6', k_elephant: '#6FB7FF', k_deer: '#8CF0B0', k_ox: '#FF9F45', k_tiger: '#FF7A3C' };
  const aim = (a, b) => { const d = Math.sign(b[0] - a[0]) || 1; return [d, Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) || 1) * d]; };
  // T：hit 什么时候打中，back 什么时候往回走，r 打中时多大，off 停在对手前面多远，arc 跳多高
  const lunge = (id, a, b, p, T) => {
    const d = aim(a, b)[0], q = seg(p, 0, T.hit) ** (T.ease || 2), ret = out(seg(p, T.back, .92)), R0 = a[2] * 52, R1 = T.r * b[2], hx = b[0] - d * (T.off || 0) * b[2], hy = b[1] + (T.dy || 0) * b[2], al = 1 - seg(p, .93, 1);
    const at = t => [lerp(a[0], hx, t), lerp(a[1], hy, t) - Math.sin(t * Math.PI) * (T.arc || 0) * b[2]], rad = t => lerp(R0, R1, t) / .78, t = q * (1 - ret), [x, y] = at(t);
    if (q < 1) for (let i = 3; i; i--) { const m = Math.max(0, q - i * .12); beast(id, ...at(m), rad(m), { d, al: .13 * (4 - i) }); }
    beast(id, x + (T.wag || 0), y + (T.sink || 0), rad(t), { d, al, an: T.an || 0, w: T.w, h: T.h });
    return [x, y];
  };
  const DRAW = {
    // 阴影沿脚下的曲线流动。收回沿原路逆行，只在落点附近显出术式色。
    shadowGate(a,b,p,c,z,s,info={}) {
      const {id,back,delay=0,side:dir=1}=info;
      if(p<=delay)return;
      const t=back?1-p:seg(p,delay,1),R=rng(s),ink='#060813',rim='#97d5d1';
      const r=Math.max(13,b[2]*52),x=b[0],y=b[1]+.81*r,ax=a[0],ay=a[1]+a[2]*40;
      const dx=x-ax,dy=y-ay,d=Math.hypot(dx,dy)||1;
      const grow=out(seg(t,0,.34)),open=out(seg(t,.18,.46))*(1-seg(t,.62,.97)**2);
      g.save();g.lineJoin='round';g.lineCap='round';
      // 三道不规则的墨痕，前端汇合，尾端向落点收束
      if(t<.64){
        g.globalAlpha=1-seg(t,.34,.64);
        for(let j=-1;j<=1;j++){
          const edge=[],other=[];
          for(let k=0;k<=20;k++){
            const v=k/20,q=grow*lerp(seg(t,.29,.64),1,v),sin=Math.sin(q*Math.PI);
            const bend=r*sin*(dir*.16+j*.17+.06*Math.sin(9*q+j)+.035*R());
            const X=ax+dx*q-dy/d*bend,Y=ay+dy*q+dx/d*bend;
            const w=r*(j?.044:.15)*(.36+Math.sin(Math.PI*v)+R()*.26)*grow;
            edge.push([X+w*dy/d,Y-w*dx/d]);other.unshift([X-w*dy/d,Y+w*dx/d]);
          }
          poly(edge.concat(other),ink);if(j===dir)line(edge,rim,.8)
        }
      }
      g.restore();
      if(open<=0)return;
      g.translate(x,y);g.scale(r,r);
      const oval=(X,Y,w,h,paint,rot=0)=>{g.beginPath();g.ellipse(X,Y,w,h,rot,0,TAU);g.fillStyle=paint;g.fill()};
      const ring=(X,Y,w,h,paint,n=.04,start=0,end=TAU)=>{
        g.beginPath();g.ellipse(X,Y,w,h,0,start,end);g.strokeStyle=paint;g.lineWidth=n;g.stroke()
      };
      const burst=seg(t,.31,.90),lift=Math.sin(burst*Math.PI);
      const heavy=['k_elephant','k_ox','mahoraga'].includes(id);
      g.save();g.scale(open*(heavy?1.4:1.19),open*.39);
      const P=[];
      for(let i=0;i<80;i++){
        const th=TAU*i/80,rad=.97+.052*Math.sin(th*7-t*10)+.045*Math.cos(th*11+t*9)+R()*.08;
        P.push([Math.cos(th)*rad,Math.sin(th)*rad])
      }
      poly(P,ink,rim,.038);
      for(let j=0;j<4;j++)ring(0,0,.92-j*.12,.82-j*.12,j%2?'#47637a':c,.034,t*6+j*1.73,t*6+j*1.73+.83);
      g.restore();
      for(let j=0;j<24;j++){
        const sign=j%2?1:-1,u=seg(t,.21+R()*.21,.68+R()*.25);
        const X=sign*(.35+R()*.67+u*.53),Y=-Math.sin(u*Math.PI)*(.21+R()**2*1.45);
        const w=Math.sin(u*Math.PI)*(.02+.042*R());
        if(w>.001)oval(X,Y,w,w*2.3,j%5?ink:rim,sign*(.26+u*.6))
      }
      if(lift>0){
        for(let j=0;j<10;j++){
          const sign=j%2?1:-1,X=sign*(.35+R()*.65),h=lift*(.4+R()*1.25);
          poly([[X-.18,0],[X-.1,-h*.4],[X+sign*.23,-h],[X+.13,-h*.32],[X+.17,0]],ink)
        }
      }
      const u=seg(t,.42,.97),v=out(u),alpha=Math.sin(u*Math.PI);
      if(!alpha)return;
      g.globalAlpha=alpha;
      g.translate(0,-.76);
      // 每种式神的形状只占头像外围，不挡中央。
      if(id==='mahoraga'){
        g.rotate(v*Math.PI/4);ring(0,0,1.23,1.23,c,.095);
        for(let i=0;i<8;i++){g.rotate(TAU/8);line([[0,.87],[0,1.43]],c,.08);oval(0,1.43,.145,.145,ink);ring(0,1.43,.145,.145,c,.063)}
      }else if(id==='k_hare'){
        for(let j=-2;j<=2;j++){
          const X=j*.71*v,Y=.83-alpha*(1.52+R()*.72);
          oval(X,Y,.17,.15,c);for(const m of [-1,1])oval(X+m*.09,Y-.22,.054,.19,c,m*.26)
        }
      }else if(id==='k_deer'){
        for(const m of [-1,1]){
          const pts=[[m*.65,-.24],[m*1.16,-.84],[m*1.2,-1.46],[m*.99,-1.93]];
          line(pts,c,.083);line([pts[1],[m*1.65,-1.27],[m*1.75,-1.65]],c,.06);
          line([pts[2],[m*.75,-1.22],[m*.62,-1.48]],c,.048)
        }
        ring(0,0,1.42*v,1.42*v,c,.027)
      }else if(id==='k_ox'){
        for(const m of [-1,1]){
          g.save();g.scale(m,1);g.beginPath();g.moveTo(.58,-.19);g.quadraticCurveTo(1.9,-.2,1.73,-1.47*v);g.quadraticCurveTo(1.39,-.55,.56,-.66);g.fillStyle=c;g.fill();g.restore()
        }
        ring(0,.75,1.9*v,.37*v,c,.057)
      }else if(id==='k_nue'){
        for(const m of [-1,1])for(let j=0;j<3;j++){
          const X=m*(1.55+R()*.37)*v,Y=-1.56+j*.61;
          const bolt=[[m*.52,.1],[X*.8,Y*.67],[X*.58,Y*.72],[X,Y]];
          line(bolt,ink,.135);line(bolt,c,.071);line(bolt,'#fffce5',.024)
        }
      }else if(id==='k_dog'){
        for(const m of [-1,1]){
          g.save();g.scale(m,1);g.translate(.76+.25*(1-v),0);
          for(let i=0;i<3;i++){
            const q=i*.29;
            poly([[q,-1.12+q],[q+.26,-.92+q],[q-.12,.14+q*.57],[q+.03,-.54+q]],dir===1?'#f9f4dd':ink,c,.036)
          }
          g.restore()
        }
      }else if(id==='k_elephant'||id==='k_toad'){
        if(heavy)for(const m of [-1,1]){
          g.save();g.scale(m,1);g.translate(.12*v,.2);g.scale(1,alpha);
          g.beginPath();g.moveTo(.34,.68);g.quadraticCurveTo(1.42,.16,1.12,-1.45);
          g.quadraticCurveTo(1.7,-1.14,1.54,-.48);g.lineTo(1.91,-.91);
          g.quadraticCurveTo(1.8,.45,.34,.68);g.fillStyle='#2485c8';g.fill();
          g.strokeStyle='#bfefff';g.lineWidth=.066;g.stroke();g.restore()
        }
        for(let j=0;j<3;j++)ring(0,.77,(1.95-j*.34)*v,(.6-j*.11)*v,c,.074-j*.015);
        for(let j=0;j<14;j++){
          const X=(j%2?1:-1)*(.71+v*R()),Y=.7-alpha*(.47+R()*(heavy?1.67:.65));
          ring(X,Y,.035+R()*.071,.098,c,.031)
        }
      }else if(id==='k_orochi'){
        for(let j=0;j<4;j++)ring(0,.73-j*.54*v,1.3-j*.115,.49,c,.1,v*7+j*2,v*7+j*2+4.4)
      }else{
        const tiger=id==='k_tiger';g.globalAlpha*=.74;
        for(let j=-1;j<=1;j++){
          const X=j*.32,blade=[[X-dir*(.62+v*.66),.95],[X+dir*.41,-.72],[X+dir*1.22,-1.42],[X+dir*.25,-.23]];
          poly(blade,c,ink,.045)
        }
        if(tiger)for(let m of [-1,1])ring(0,0,1.27,1.27,c,.08,m*1.57,m*1.57+1.24)
      }
    },
    conduct(a,b,p,c,z,s) {
      const t=out(seg(p,0,.45)), tip=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
      const seed=s+31*Math.floor(p*13), path=fork(a,tip,seed,25,12);
      g.globalAlpha=1-seg(p,.52,1); g.shadowColor='#55CFFF'; g.shadowBlur=10;
      jolt(path,'#44CFFF',z*(1-p*.6));
      for(let i=2;i<11;i+=3) jolt(fork(path[i],[path[i][0]+14,path[i][1]+(i%2?24:-24)],seed+i,10,5),'#B2F5FF',.38*z);
      if(p>.32) { const r=(6+39*out(seg(p,.32,1)))*b[2]; g.strokeStyle='#B9F9FF'; g.lineWidth=2.5; g.beginPath(); g.ellipse(b[0],b[1],r,r*.66,0,0,TAU); g.stroke(); }
    },
    hit(a, b, p, c, z, s) { if (p < .42) dash(a, b, p / .42, c || '#F6F2E6', s); boom(b[0], b[1], 66 * z * b[2], (p - .3) / .7, c || '#FF3B30', s); },
    cut(a, b, p, c, z, s) { const R = rng(s); for (let i = 0; i < 4; i++) { const t0 = .1 + i * .11, q = (p - t0) / .42; if (q <= 0 || q >= 1) continue; const an = -.75 + (R() - .5) * 1.3 + (i % 2) * 1.5, l = 128 * z * b[2], w = 8 * z * (1 - q) + 1, h = out(q * 3), x = b[0] + (R() - .5) * 40, y = b[1] + (R() - .5) * 34; g.save(); g.translate(x, y); g.rotate(an); g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w * 2, -l + 2 * l * h, 0); g.quadraticCurveTo(0, w * 2, -l, 0); g.lineWidth = 7; g.strokeStyle = '#000'; g.stroke(); g.lineWidth = 3; g.strokeStyle = c || '#FF3B30'; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); } },
    art(a, b, p, c, z, s) {
      c = c || '#5F86FF'; const q = p / .42; if (q < 1) { const e = q * q, x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(e * Math.PI) * 26, r = (9 + 13 * out(q * 2)) * z * b[2]; for (let i = 5; i; i--) { const f = Math.max(0, e - i * .055); g.globalAlpha = .16 * (6 - i); g.fillStyle = c; g.beginPath(); g.arc(lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * 26, r * (1.1 - i * .13), 0, TAU); g.fill(); } g.globalAlpha = 1; poly(star(x, y, r * 1.5, 9, s + Math.floor(p * 40), .62), c, '#000', 4); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .55, 0, TAU); g.fill(); }
      const u = (p - .4) / .6; if (u > 0) { boom(b[0], b[1], 74 * z * b[2], u, c, s); ring(b[0], b[1], 120 * z * b[2] * out(u), 9 * (1 - u), c, 1 - u); g.fillStyle = c; for (let i = 0; i < 26; i++) { const an = i / 26 * TAU, d = (42 + (i % 3) * 24 + 78 * out(u)) * z * b[2]; g.beginPath(); g.arc(b[0] + Math.cos(an) * d, b[1] + Math.sin(an) * d, Math.max(0, 7 * (1 - u) - (i % 3)), 0, TAU); g.fill(); } }
    },
    bolt(a, b, p, c, z, s) { c = c || '#5CEBFF'; if (p < .66) { const n = Math.floor(p * 22); for (let i = 0; i < 3; i++) { const P = zig(a, b, s + n * 7 + i * 31, 74 * z); line(P, '#000', 12 * z); line(P, c, 7 * z); line(P, '#fff', 2.6 * z); } } boom(b[0], b[1], 70 * z * b[2], (p - .18) / .82, c, s); },
    dark(a, b, p, c, z, s) { if (p < .8) { const n = Math.floor(p * 20), R = rng(s + n); for (let i = 0; i < 7; i++) { const an = R() * TAU, l = (90 + R() * 150) * z, P = zig(b, [b[0] + Math.cos(an) * l, b[1] + Math.sin(an) * l], s + n * 5 + i * 17, 60, 6); line(P, '#FF2A1A', 9 * z); line(P, '#000', 5 * z); } } const q = (p - .05) / .95; if (q > 0 && q < 1) { const r = 78 * z * b[2] * (.6 + .6 * out(q)); g.globalAlpha = 1 - q ** 3; poly(star(b[0], b[1], r, 15, s), '#000', '#FF2A1A', 5); poly(star(b[0], b[1], r * .4, 9, s + 5), '#FF2A1A'); g.globalAlpha = 1; } },
    holy(a, b, p, c, z, s) { DRAW.art(a, b, p, '#FFE9A8', z, s); const u = (p - .4) / .6; if (u > 0) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + u, d = 90 * out(u) * b[2], x = b[0] + Math.cos(an) * d, y = b[1] + Math.sin(an) * d, r = 14 * (1 - u); poly([[x, y - r], [x + r * .2, y - r * .2], [x + r, y], [x + r * .2, y + r * .2], [x, y + r], [x - r * .2, y + r * .2], [x - r, y], [x - r * .2, y - r * .2]], '#fff'); } },
    call(a, b, p, c, z, s) { const f = [W / 2, H + 10, a[2]]; DRAW.hit(f, b, p, c || '#F6F2E6', z, s); },
    heal(a, b, p, c, z, s) { const R = rng(s); ring(a[0], a[1], 78 * a[2] * out(p), 8 * (1 - p), '#8CF0B0', 1 - p); for (let i = 0; i < 16; i++) { const d = R() * .35, q = (p - d) / (1 - d); if (q <= 0) continue; const x = a[0] + (R() - .5) * 116 * a[2], y = a[1] + 50 * a[2] - q * (60 + R() * 70) * a[2], r = (5 + R() * 7) * (1 - q * .5) * a[2]; g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? '#8CF0B0' : '#fff'; g.fillRect(x - r, y - r * .32, r * 2, r * .64); g.fillRect(x - r * .32, y - r, r * .64, r * 2); } g.globalAlpha = 1; },
    fix(a, b, p, c, z, s) { for (let i = 0; i < 4; i++) { const q = Math.min(1, Math.max(0, p * 1.7 - i * .2)); g.globalAlpha = 1 - p ** 3; g.strokeStyle = i % 2 ? '#fff' : '#8CF0B0'; g.lineWidth = 6 - i; g.beginPath(); g.arc(a[0], a[1], (92 - i * 13) * a[2], -Math.PI / 2 + i, -Math.PI / 2 + i + TAU * q); g.stroke(); } g.globalAlpha = 1; },
    ward(a, b, p) { const q = out(p * 1.6); g.globalAlpha = 1 - p ** 2; for (const [r, w, c] of [[86, 9, '#000'], [86, 4, '#A9BBFF'], [70, 2, '#fff']]) { g.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + Math.PI / 6; g.lineTo(a[0] + Math.cos(an) * r * q * a[2], a[1] + Math.sin(an) * r * q * a[2]); } g.closePath(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.globalAlpha = .16 * (1 - p); g.fillStyle = '#A9BBFF'; g.fill(); g.globalAlpha = 1; },
    rise(a, b, p) { for (let i = 0; i < 4; i++) { const q = p * 1.5 - i * .14; if (q <= 0 || q >= 1) continue; const y = a[1] + (52 - q * 108) * a[2], w = 40 * a[2]; g.globalAlpha = Math.sin(q * Math.PI); const P = [[a[0] - w, y + 17], [a[0], y], [a[0] + w, y + 17]]; line(P, '#000', 11); line(P, i % 2 ? '#fff' : '#FFC83D', 6); } g.globalAlpha = 1; },
    // 玉犬：狗头张着嘴扑过来，一口合上，咬住了还甩两下。x 是 w 白、b 黑、h 浑
    bite(a, b, p, c, z, s, x) {
      const big = x === 'h', w = b[2] * (big ? 1.25 : 1), hitting = p > .3 && p < .62;
      if (x !== 'n') lunge(big ? 'k_dog_h' : x === 'b' ? 'k_dog_b' : 'k_dog', a, b, p, { hit: .3, back: .6, off: 46, arc: 30, r: big ? 56 : 42, wag: hitting ? Math.sin(p * 90) * 5 : 0 });
      // 两排牙在对手身上合上
      const shut = seg(p, .24, .36) ** 2, al = seg(p, .2, .24) * (1 - seg(p, .6, .76)); if (al > 0) { g.globalAlpha = al; for (const m of [-1, 1]) { const Y = b[1] + m * lerp(58, 9, shut) * w; const P = [[b[0] - 36 * w, Y + m * 19 * w]]; for (let i = 0; i <= 8; i++) P.push([b[0] + (-31 + i * 7.75) * w, Y + m * (i % 2 ? -2 : 12) * w - m * (1 - Math.abs(i / 4 - 1)) * 5 * w]); P.push([b[0] + 36 * w, Y + m * 19 * w]); poly(P, '#F6F2E6', '#000', 6); } g.globalAlpha = 1; }
      const u = seg(p, .36, 1); splat(b[0], b[1], (big ? 128 : 92) * b[2] * z, u, '#FF2A2A', s, big ? 20 : 12); if (big) rays(b[0], b[1], 120 * b[2], u, '#F6F2E6', s);
    },
    // 虎葬、颚吐：虎头在后面一闪，三道弯爪痕一道接一道撕下来
    claw(a, b, p, c, z, s, x) {
      c = x === 'k_agito' ? '#FFE36B' : '#FF7A3C'; const d = aim(a, b)[0], w = b[2] * Math.min(1.25, z);
      if (x) lunge(x, a, b, p, { hit: .2, back: .6, off: 56, arc: 22, r: 44 });
      for (let i = -1; i < 2; i++) { const t = .16 + (i + 1) * .055, q = out(seg(p, t, t + .16)), f = 1 - seg(p, .56, .82); if (q <= 0 || f <= 0) continue; slash(b[0] + i * 23 * w * d, b[1] + i * 7 * w, Math.PI * .5 + d * .5, (76 - Math.abs(i) * 11) * w, 8 * w * f, 24 * w * d, q, c); }
      const u = seg(p, .3, .95); splat(b[0], b[1], 104 * w, u, '#FF2A2A', s, 14); if (x === 'k_agito' && p < .72) for (let i = 0; i < 3; i++) jolt(fork(spin(b[0], b[1], 30 * w, i * 2.1 + s), spin(b[0], b[1], 98 * w, i * 2.1 + s + .5), s + i + Math.floor(p * 26) * 3, 30, 6), c, .8 * (1 - p));
    },
    // 虾蟆：舌头甩出去，在对手身上绕三圈，绷直了往回一拽
    tongue(a, b, p, c, z, s) {
      const q = out(seg(p, 0, .24)), pull = seg(p, .5, .6), back = seg(p, .72, .95), t = q * (1 - back), sag = (1 - pull) * 34 * a[2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, d = aim(a, b)[0], jerk = -d * 9 * Math.sin(pull * Math.PI);
      if (t > .02) { const P = Array.from({ length: 17 }, (_, i) => { const m = i / 16 * t, o = Math.sin(i / 16 * TAU * 1.1 + p * 16) * sag * Math.sin(i / 16 * Math.PI); return [lerp(a[0], b[0] - d * 34 * b[2], m) + nx * o, lerp(a[1], b[1], m) + ny * o]; }); tape(P, 11 * a[2] + 4, 13 * b[2], '#FF6F91', '', 1); tape(P.map(v => [v[0], v[1] - 2]), 3, 4, '#FFC6D4', '', 0); if (q < 1) { const e = P[16]; for (const [r, f] of [[15, '#000'], [11, '#FF6F91'], [4, '#FFC6D4']]) { g.beginPath(); g.arc(e[0], e[1], r * b[2], 0, TAU); g.fillStyle = f; g.fill(); } } }
      const al = 1 - back; g.globalAlpha = al; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const m = out(seg(p, .22 + i * .07, .34 + i * .07)); if (m <= 0) continue; const y = b[1] + (i - 1) * 21 * b[2], rx = (50 - 5 * pull) * b[2]; for (const [w, f] of [[19, '#000'], [13, i % 2 ? '#F45C82' : '#FF6F91'], [3, '#FFC6D4']]) { g.beginPath(); g.ellipse(b[0] + jerk, y, rx, 13 * b[2], .14 * d, d > 0 ? Math.PI : 0, d > 0 ? Math.PI - Math.PI * m : Math.PI * m, d > 0); g.strokeStyle = f; g.lineWidth = w * b[2]; g.stroke(); } } g.globalAlpha = 1;
      splat(b[0], b[1], 84 * b[2], seg(p, .52, .95), '#FFB3C7', s, 10);
    },
    // 大蛇：从脚底下盘上来，一圈比一圈紧，最后蛇头从上面咬下来
    coil(a, b, p, c, z, s) {
      const T = 3, u = out(seg(p, 0, .5)) * T, R = 58 * b[2] * (1.1 - .16 * out(seg(p, .5, .62))), al = 1 - seg(p, .84, 1), yy = t => b[1] + R * (.86 - 1.42 * t / T), w = 17 * b[2], arc = (i, back) => { const m = Math.min(1, back ? (u - i) * 2 : (u - i) * 2 - 1); if (m <= 0) return; const y = yy(i + (back ? .25 : .75)); for (const [lw, f, D] of [[w + 7, '#000'], [w, back ? '#6E669A' : '#D9D2F2'], back ? null : [w * .34, '#8E86B8', [5, 7]]].filter(Boolean)) { g.beginPath(); if (D) g.setLineDash(D); g.ellipse(b[0], y, R, R * .24, -.12, back ? 0 : Math.PI, back ? -Math.PI * m : Math.PI - Math.PI * m, true); g.strokeStyle = f; g.lineWidth = lw; g.lineCap = D ? 'butt' : 'round'; g.stroke(); g.setLineDash([]); } };
      g.globalAlpha = al; pool(b[0], b[1] + 60 * b[2], 78 * b[2] * out(p * 5), al); g.globalAlpha = al;
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(b[0], b[1], 50 * b[2], 0, TAU, true); g.clip('evenodd'); for (let i = 0; i < T; i++) arc(i, 1); g.restore(); g.globalAlpha = al; for (let i = 0; i < T; i++) arc(i, 0); g.globalAlpha = 1;
      const d = aim(a, b)[0], k = seg(p, .6, .68), t = out(seg(p, .34, .56)) * (1 - out(seg(p, .72, .92))); beast('k_orochi', lerp(a[0], b[0] - d * 14 * b[2], t), lerp(a[1], b[1] - (74 - 34 * k) * b[2], t), lerp(a[2] * 52, 38 * b[2], t) / .78, { d, al: 1 - seg(p, .93, 1) });
      const v = seg(p, .66, 1); splat(b[0], b[1] - 20 * b[2], 90 * b[2], v, '#FF2A2A', s, 11); rays(b[0], b[1], 100 * b[2], v, '#D9D2F2', s, 10);
    },
    // 脱兔：一大群兔子一浪一浪地蹦过去，撞上就弹开
    hop(a, b, p, c, z, s, x) {
      const R = rng(s), d = aim(a, b)[0], L = Array.from({ length: 10 + 5 * (+x || 0) }, () => [R() * .42, (R() - .5) * 1.7, 20 + R() * 34, .7 + R() * .55, R()]).sort((m, n) => m[1] - n[1]);
      for (const [t0, lane, hi, sz, v] of L) { const q = seg(p, t0, t0 + .4); if (q <= 0 || q >= 1) continue; const e = q * 1.16, X = t => lerp(a[0] - d * 20, b[0], t), Y = t => lerp(a[1], b[1], Math.min(1, t)) + lane * 40 * b[2] + 16 - Math.abs(Math.sin(t * Math.PI * 2.5)) * hi, hit = e > 1, x0 = hit ? b[0] - d * (e - 1) * 300 : X(e), y0 = hit ? Y(1) - Math.sin((e - 1) / .16 * Math.PI) * 26 : Y(e), an = hit ? -d * (e - 1) * 14 : Math.atan2(Y(e + .01) - Y(e), Math.abs(X(e + .01) - X(e)) || 1) * d * .7; beast('k_hare', x0, y0, 30 * sz * b[2], { d, an, fill: '#F6F2E6', rim: '#9A93B5', eye: '#E0142E', al: 1 - seg(q, .92, 1) }); }
      for (let i = 0; i < 3; i++) puff(b[0], b[1] + (34 - i * 26) * b[2], 58 * b[2], seg(p, .34 + i * .14, .72 + i * .14), '#E9E4F0', s + i, 6);
    },
    // 鵺：从天上收着翅膀砸下来，带下来一道雷
    dive(a, b, p, c, z, s) {
      const Y = '#FFE36B', n = Math.floor(p * 26);
      if (p > .28 && p < .7) for (let i = 0; i < 3; i++) jolt(fork([b[0] + (i - 1) * 46, -20], [b[0] + (i - 1) * 9, b[1]], s + n * 7 + i * 31, 60, 9), Y, (i === 1 ? 1.5 : .7) * (1 - seg(p, .28, .7)));
      lunge('k_nue', a, b, p, { hit: .3, back: .58, ease: 1.6, arc: 120, dy: -18, r: 42 });
      white(p > .28 && p < .33 ? .5 : 0); const u = seg(p, .3, 1); rays(b[0], b[1], 116 * b[2], u, Y, s, 16); if (u > 0 && u < .75) for (let i = 0; i < 4; i++) jolt(fork(spin(b[0], b[1], 42 * b[2], i * 1.57 + n), spin(b[0], b[1], 82 * b[2], i * 1.57 + n + .5), s + i * 9 + n, 22, 4), Y, .6 * (1 - u));
    },
    // 满象的大水：一道卷着头的浪推过整个场子
    flood(a, b, p, c, z, s) {
      const d = aim(a, b)[0], gy = b[1] + 66 * b[2], h = 158 * b[2] * Math.sin(Math.min(1, .3 + p * 1.1) * Math.PI * .62), len = 300 * b[2] + W * .35, X = (d > 0 ? -60 : W + 60) + d * (W + len + 90) * (p ** .92), w = (m, o) => { g.beginPath(); g.moveTo(-len, 0); g.bezierCurveTo(-len * .7, -h * .16 * m, -len * .55, -h * .5 * m, -h * .62 - o, -h * .92 * m); g.bezierCurveTo(-h * .3 - o, -h * 1.12 * m, h * .22 - o, -h * 1.02 * m, h * .3 - o, -h * .56 * m); g.bezierCurveTo(h * .1 - o, -h * .82 * m, -h * .22 - o, -h * .66 * m, -h * .16 - o, -h * .36 * m); g.bezierCurveTo(-h * .12 - o, -h * .14 * m, h * .06 - o, -h * .04, h * .34 - o, 0); g.closePath(); };
      if (h <= 0) return; g.save(); g.translate(X, gy); g.scale(d, 1); g.lineJoin = 'round'; w(1, 0); g.strokeStyle = '#000'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#1F55C9'; g.fill(); w(.8, h * .17); g.fillStyle = '#3E8BEF'; g.fill(); w(.56, h * .34); g.fillStyle = '#8CC8FF'; g.fill();
      const R = rng(s), F = [[.3, -.56, .1], [.27, -.7, .11], [.18, -.85, .12], [.04, -.98, .12], [-.14, -1.03, .11], [-.33, -1.02, .1], [-.52, -.95, .08], [.2, -.5, .07], [.06, -.63, .06]]; for (const [m, f] of [[4, '#000'], [0, '#F2FAFF']]) for (const [fx, fy, r] of F) { g.beginPath(); g.arc(fx * h, fy * h, r * h * (.85 + .2 * Math.sin(p * 30 + fx * 9)) + m, 0, TAU); g.fillStyle = f; g.fill(); }
      for (let i = 0; i < 14; i++) { const t = (R() + p * 2.4) % 1; g.beginPath(); g.arc((.1 + R() * .7) * h + t * 34, -h * (.6 + R() * .55) + t * t * h * .7, (1.5 + R() * 4) * (1 - t * .6), 0, TAU); g.fillStyle = i % 2 ? '#8CC8FF' : '#F2FAFF'; g.fill(); } g.restore();
      const t = seg((X - b[0]) * d, -20, 260 * b[2]); splat(b[0], b[1], 120 * b[2], t, '#8CC8FF', s, 16);
    },
    // 满象整只从天上砸下来
    stomp(a, b, p, c, z, s, x) {
      x = x === 'k_toad' ? x : 'k_elephant'; const col = RIM[x];
      const q = seg(p, 0, .28) ** 2.2, sq = Math.sin(seg(p, .28, .5) * Math.PI), al = 1 - seg(p, .62, .8), gy = b[1] + 58 * b[2], r = 88 * b[2]; g.globalAlpha = .5 * q * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(b[0], gy, r * (.3 + .7 * q), 13 * b[2], 0, 0, TAU); g.fill(); g.globalAlpha = 1;
      crack(b[0], gy, 170 * b[2], seg(p, .28, 1), '#6FB7FF', s, 9);
      lunge(x, a, b, p, { hit: .28, back: .62, ease: 1.5, arc: 150, dy: -6, r: x === 'k_toad' ? 44 : 56, sink: sq * 20 * b[2], w: 1 + .22 * sq, h: 1 - .26 * sq }); puff(b[0], gy, 150 * b[2], seg(p, .28, .9), '#CFE6FF', s, 13); splat(b[0], gy - 10, 150 * b[2], seg(p, .28, .95), '#6FB7FF', s, 20);
    },
    // 贯牛、圆鹿：低着头撞过来，顶着人往前推
    charge(a, b, p, c, z, s, x) {
      const deer = x === 'k_deer', id = deer ? 'k_deer' : 'k_ox', col = RIM[id], [d, an] = aim(a, b), q = seg(p, 0, .3) ** 2.4, hit = seg(p, .3, .4), al = 1 - seg(p, .6, .78), r = 62 * b[2], X = lerp(a[0], b[0] - d * r * .5, q) + d * 13 * out(hit) * b[2], Y = lerp(a[1], b[1], q), gy = Y + 52 * b[2];
      if (p < .34) { for (let i = -4; i < 5; i++) { const o = i * 13 * b[2], l = (70 + (i * i * 37) % 90) * (.3 + q); tape([[X - d * (l + 40), Y + o - (Y - a[1]) * .1], [X - d * 26, Y + o]], .5, 5, i % 2 ? '#fff' : col, '', 1); } for (let i = 0; i < 4; i++) { const t = q - i * .2; if (t > 0) puff(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + 50 * b[2], 30 * b[2], .2 + i * .2, '#D8CBB8', s + i, 5); } }
      const u = seg(p, .3, 1); crack(b[0], b[1] + 56 * b[2], 150 * b[2] * (deer ? .7 : 1), u, col, s, 9); if (deer && u > 0) for (let i = 0; i < 3; i++) ring(b[0], b[1], 130 * b[2] * out(u * 1.3 - i * .15), 7 * (1 - u), i % 2 ? '#fff' : col, u * 1.3 > i * .15 ? 1 - u : 0);
      lunge(id, a, b, p, { hit: .3, back: .58, ease: 2.4, off: 40 - 13 * out(hit), r: 44, w: 1 - .2 * Math.sin(hit * Math.PI) }); white(p > .3 && p < .345 ? .55 : 0); rays(b[0], b[1], (deer ? 104 : 140) * b[2], u, deer ? col : '#FFE1B0', s, 18); puff(b[0], b[1] + 56 * b[2], 110 * b[2], seg(p, .34, .95), '#D8CBB8', s, 10);
    },
    // 影中突袭：对手脚下摊开一片影子，一把黑刃捅上来
    spike(a, b, p, c, z, s) {
      const al = 1 - seg(p, .74, 1), gy = b[1] + 58 * b[2], w = b[2], q = out(seg(p, .18, .3)), dn = seg(p, .62, .8); pool(b[0], gy, 88 * w * out(seg(p, 0, .18)) * (1 - .6 * seg(p, .8, 1)), al);
      const blade = (x, h, m, tilt) => { if (h <= 2) return; const tip = [x + tilt * h, gy - h], k = [x + tilt * h * .55, gy - h * .55]; poly([[x - m, gy], [k[0] - m * .8, k[1]], tip, [k[0] + m * .8, k[1]], [x + m, gy]], '#120C22', '#000', 9); poly([[x - m, gy], [k[0] - m * .8, k[1]], tip, [x, gy]], '#4A4080'); line([[x, gy], tip], '#D9D2F2', 2); };
      const R = rng(s); for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 25 * w, t = out(seg(p, .22 + R() * .08, .36)) * (1 - dn); blade(b[0] + o, (52 + R() * 34) * w * t, 6 * w, o / 320); } blade(b[0], 152 * w * q * (1 - dn), 13 * w, .03);
      const u = seg(p, .24, .95); splat(b[0], b[1] - 8 * w, 100 * w, u, '#FF2A2A', s, 13); rays(b[0], b[1], 104 * w, seg(p, .24, .7), '#D9D2F2', s, 10);
    },
    // 影缚：影子里伸出来好几条手臂，从四周卷住对手
    grasp(a, b, p, c, z, s) {
      const w = b[2], gy = b[1] + 58 * w, al = 1 - seg(p, .84, 1), R = rng(s); pool(b[0], gy, 92 * w * out(seg(p, 0, .2)), al); g.globalAlpha = al;
      for (let i = 0; i < 7; i++) { const m = i % 2 ? 1 : -1, bx = b[0] + m * (74 - i * 8) * w, t = out(seg(p, .1 + i * .035, .4 + i * .035)), wrap = seg(p, .36, .56), N = 16, top = 84 - i * 13, P = []; for (let j = 0; j <= N * t; j++) { const k = j / N, X = bx + m * Math.sin(k * 3.1) * 22 * w * (1 - .8 * wrap) - m * k ** 1.7 * (92 - i * 6) * w * (.45 + .55 * wrap), Y = gy - Math.sin(k * 1.9) * (top + 26) * w + k ** 3 * 14 * w + Math.sin(p * 20 + i + k * 5) * 2; P.push([X, Y]); } tape(P, 15 * w, 3, '#120C22', '#6E62B0', 2); } g.globalAlpha = 1;
      const u = seg(p, .56, 1); if (u > 0) for (let i = 0; i < 2; i++) ring(b[0], b[1], (92 - 34 * out(u * 1.4 - i * .2)) * w, 5 * (1 - u), '#8E86B8', 1 - u);
    },
    // 苍：周围的一切打着旋被吸进一个蓝球里，缩到最小再弹开
    suck(a, b, p, c, z, s) {
      const R = rng(s), w = b[2] * Math.min(1.2, z), on = Math.sin(seg(p, 0, .78) * Math.PI) ** .5, u = seg(p, .74, 1); night(.42 * on);
      if (p < .78) for (let i = 0; i < 30; i++) { const a0 = R() * TAU + p * 6, t = (p * 2 + R()) % 1, d = (178 * (1 - t) ** 1.4 + 26) * w, sw = .55 + R() * .4, P = Array.from({ length: 7 }, (_, j) => spin(b[0], b[1], d * (1 + .1 * (6 - j)), a0 - sw * (6 - j) / 6 + t * 2.4)); g.globalAlpha = on * Math.min(1, t * 4); tape(P, .5, (1.5 + R() * 5) * (.5 + t), i % 4 ? '#6E8CFF' : '#fff', '', 0); if (i % 6 === 0) poly(star(P[6][0], P[6][1], 7 * w, 3, s + i, .7), '#3A2A24', '#000', 3); } g.globalAlpha = 1;
      const r = 50 * w * on * (1 + .05 * Math.sin(p * 60)); if (r > 1 && p < .78) { const G = g.createRadialGradient(b[0] - r * .25, b[1] - r * .3, r * .05, b[0], b[1], r); G.addColorStop(0, '#fff'); G.addColorStop(.25, '#A9C2FF'); G.addColorStop(.62, '#2F4DF0'); G.addColorStop(1, '#0B1266'); g.beginPath(); g.arc(b[0], b[1], r + 5, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(b[0], b[1], r, 0, TAU); g.fillStyle = G; g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(b[0], b[1], r * (1.28 + i * .2), r * (.3 + i * .08), p * 4 + i * 1.05, .3, 4.4); g.strokeStyle = i % 2 ? '#fff' : '#8FB0FF'; g.lineWidth = 3 - i * .6; g.stroke(); } }
      white(p > .74 && p < .78 ? .5 : 0); if (u > 0) { ring(b[0], b[1], 150 * w * out(u), 12 * (1 - u), '#8FB0FF', 1 - u); rays(b[0], b[1], 140 * w, u, '#8FB0FF', s, 18); }
    },
    // 冰：冰晶从脚下一簇一簇长起来，冻住以后碎成一片
    ice(a, b, p, c, z, s) {
      const R = rng(s), w = b[2] * Math.min(1.2, z), gy = b[1] + 56 * w, br = seg(p, .62, 1); g.globalAlpha = .75 * (1 - br); g.beginPath(); g.ellipse(b[0], gy, 104 * w * out(seg(p, 0, .3)), 18 * w, 0, 0, TAU); g.fillStyle = '#CFF1FF'; g.fill(); g.globalAlpha = 1;
      const C = Array.from({ length: 11 }, (_, i) => { const m = i / 10 * 2 - 1; return [m * 66, m * .62 + (R() - .5) * .2, 74 + (1 - Math.abs(m)) * 58 + R() * 24, 11 + R() * 7, R() * .14]; }).sort((x, y) => Math.abs(y[0]) - Math.abs(x[0]) || 0);
      if (br <= 0) for (const [o, an, h, m, t] of C) { const q = out(seg(p, .06 + t, .3 + t)); if (q <= 0) continue; g.save(); g.translate(b[0] + o * w, gy); g.rotate(an); const H1 = h * w * q, M = m * w; poly([[-M, 0], [-M * .9, -H1 * .72], [0, -H1], [M * .9, -H1 * .72], [M, 0]], '#6CC4EC', '#000', 7); poly([[-M, 0], [-M * .9, -H1 * .72], [0, -H1], [-M * .1, -H1 * .62], [-M * .1, 0]], '#D8F6FF'); line([[-M * .1, 0], [-M * .1, -H1 * .62], [0, -H1]], '#fff', 1.6); g.restore(); }
      white(p > .6 && p < .645 ? .45 : 0); if (br > 0) for (let i = 0; i < 26; i++) { const an = R() * TAU, v = 50 + R() * 120, e = out(br), X = b[0] + Math.cos(an) * v * w * e, Y = b[1] + Math.sin(an) * v * w * .8 * e + 70 * br * br, r = (5 + R() * 11) * w * (1 - br), t = R() * 6 + br * 5; const P = [spin(X, Y, r * 1.5, t), spin(X, Y, r, t + 2), spin(X, Y, r * .8, t + 4)]; poly(P, i % 2 ? '#D8F6FF' : '#6CC4EC', '#000', 3); }
    },
    // 重力：头顶上一圈一圈往下压，地面陷下去，碎石反倒浮了起来
    crush(a, b, p, c, z, s) {
      const V = '#B07BFF', w = b[2], gy = b[1] + 58 * w, on = Math.sin(Math.min(1, p * 1.15) * Math.PI), R = rng(s); if (on > 0) { const G = g.createLinearGradient(b[0] - 84 * w, 0, b[0] + 84 * w, 0); G.addColorStop(0, 'rgba(70,24,140,0)'); G.addColorStop(.3, 'rgba(60,20,125,.62)'); G.addColorStop(.7, 'rgba(60,20,125,.62)'); G.addColorStop(1, 'rgba(70,24,140,0)'); g.globalAlpha = on; g.fillStyle = G; g.fillRect(b[0] - 84 * w, b[1] - 190 * w, 168 * w, gy - b[1] + 190 * w); g.globalAlpha = 1; }
      crack(b[0], gy, 150 * w, seg(p, .24, 1), V, s, 10); for (let i = 0; i < 6; i++) { const q = p * 1.9 - i * .17; if (q <= 0 || q >= 1) continue; const e = q ** 2.2, y = lerp(b[1] - 170 * w, gy, e), rx = lerp(52, 82, e) * w; g.globalAlpha = Math.min(1, q * 4) * (1 - seg(q, .86, 1)); for (const [l, f] of [[10, '#000'], [5, i % 2 ? '#E3CCFF' : V]]) { g.beginPath(); g.ellipse(b[0], y, rx, rx * .2, 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const m = i / 8 * 2 - 1, q = seg(p, .28 + R() * .1, .95), sz = (6 + R() * 9) * w; if (q <= 0 || q >= 1) continue; const y = gy - Math.sin(q * Math.PI) * (26 + R() * 44) * w; poly(star(b[0] + m * 106 * w, y, sz, 4, s + i, .8), '#4A3560', '#000', 5); }
    },
    // 不知井底：一群带翅膀的虾蟆围上来，舌头一起缠住，再顺着舌头放电
    well(a, b, p, c, z, s) {
      const n = 6, w = b[2], R = rng(s), t = out(seg(p, 0, .24)), k = out(seg(p, .22 , .34)) * (1 - seg(p, .76, .84)), off = seg(p, .8, 1), Y = '#FFE36B', fr = Math.floor(p * 26), F = Array.from({ length: n }, (_, i) => { const an = Math.PI * (1.04 + .92 * i / (n - 1)) + (R() - .5) * .16, e = spin(b[0], b[1] + 14 * w, (112 + 14 * (i % 2)) * w, an), X = Math.min(W - 24, Math.max(24, e[0])), y = Math.max(30, e[1]), f = Math.sin(p * 40 + i * 1.7); return [lerp(a[0], X, t) + off * (X - b[0]) * .9, lerp(a[1], y, t) + f * 3 - off * 60, f]; });
      night(.3 * k); F.forEach(([x, y], i) => { if (k <= 0) return; const e = [lerp(x, b[0] + (i - 2.5) * 7 * w, k), lerp(y + 5, b[1], k)], m = [(x + e[0]) / 2 + (i - 2.5) * 5, (y + e[1]) / 2 + 12 * (1 - seg(p, .36, .44))], P = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [(1 - u) ** 2 * x + 2 * u * (1 - u) * m[0] + u * u * e[0], (1 - u) ** 2 * (y + 5) + 2 * u * (1 - u) * m[1] + u * u * e[1]]; }); tape(P, 5 * w, 7 * w, '#FF6F91', '', 1); if (p > .44 && p < .78) jolt(fork([x, y + 5], e, s + i * 13 + fr * 5, 20, 6), Y, .55); });
      if (k > 0) for (let i = 0; i < 3; i++) for (const [l, f] of [[14, '#000'], [9, '#FF6F91'], [2, '#FFC6D4']]) { g.globalAlpha = k; g.beginPath(); g.ellipse(b[0], b[1] + (i - 1) * 20 * w, 50 * w, 12 * w, i % 2 ? .2 : -.2, 0, Math.PI); g.strokeStyle = f; g.lineWidth = l * w; g.lineCap = 'round'; g.stroke(); } g.globalAlpha = 1;
      F.forEach(([x, y, f], i) => beast(face('k_well') ? 'k_well' : 'k_toad', x, y, 30 * w * (.5 + .5 * t), { wing: !face('k_well'), flap: f, rim: i % 2 ? Y : '#FF8FB0', eye: Y, al: 1 - off })); if (p > .44 && p < .8) for (let i = 0; i < 5; i++) jolt(fork(spin(b[0], b[1], 30 * w, i * 1.26 + fr), spin(b[0], b[1], 80 * w, i * 1.26 + fr + .4), s + i * 7 + fr, 24, 5), Y, .8 * (1 - seg(p, .5, .8))); white(p > .44 && p < .475 ? .4 : 0); rays(b[0], b[1], 118 * w, seg(p, .46, .95), Y, s, 14);
    },
    // 鵺和虾蟆的影子叠在一起，散开就是一群长翅膀的虾蟆
    wellup(a, b, p, c, z, s) {
      const M = [W / 2, H * .44], r = Math.min(72, W * .19), t = seg(p, .06, .24), q = seg(p, .3, .5) ** 2, al = 1 - seg(p, .52, .56), o = r * 1.5 * (1 - q), fl = Math.sin(p * 46), gy = M[1] + r * 1.1; night(.62 * Math.min(1, p * 8) * (1 - seg(p, .8, 1)));
      pool(M[0] - o, gy, r * 1.05 * out(seg(p, 0, .12)), al); pool(M[0] + o, gy, r * 1.05 * out(seg(p, 0, .12)), al); if (al > 0) { const rise = out(t), y = lerp(gy, M[1], rise); beast('k_toad', M[0] + o, y, r, { h: rise, w: 1.25 - .25 * rise, rim: RIM.k_toad, eye: '#FF8FB0', al }); beast('k_nue', M[0] - o, y - 8 * rise, r, { h: rise, w: (1.25 - .25 * rise) * (1 + .1 * fl), rim: RIM.k_nue, al: al * (1 - .4 * q) }); if (q > 0) for (let i = 0; i < 6; i++) tape([[M[0] - o, M[1] + (i - 2.5) * 13], [M[0], M[1] + (i - 2.5) * 6 + Math.sin(p * 40 + i) * 8], [M[0] + o, M[1] + (i - 2.5) * 13]], 3, 3, i % 2 ? RIM.k_nue : RIM.k_toad, '', 1); }
      white(p > .5 && p < .54 ? .75 : 0); const u = seg(p, .51, .8); rays(M[0], M[1], r * 2.3, u, RIM.k_nue, s, 18); splat(M[0], M[1], r * 2, u, '#5B4FA8', s, 18);
      const R = rng(s); if (p > .52) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + R(), e = out(seg(p, .52, .68)), g2 = seg(p, .68 + i * .008, .9 + i * .008) ** 1.6, S = spin(M[0], M[1], r * (1.1 + R() * .7) * e, an + e * .8), x = lerp(S[0], b[0], g2), y = lerp(S[1], b[1], g2) - Math.sin(g2 * Math.PI) * 26; if (g2 < 1) beast(face('k_well') ? 'k_well' : 'k_toad', x, y, (24 + R() * 10) * (1 - .4 * g2), { wing: !face('k_well'), flap: Math.sin(p * 60 + i), rim: i % 2 ? RIM.k_nue : RIM.k_toad }); } ring(b[0], b[1], 90 * b[2] * out(seg(p, .88, 1)), 8 * (1 - seg(p, .88, 1)), RIM.k_nue, p > .88 ? 1 - seg(p, .88, 1) : 0);
    },
    // 嵌合兽：挑中的几只各从一滩影子里站起来，被扯着打转，拧成一团，再从里面炸开。x 是材料
    merge(a, b, p, c, z, s, x) {
      const L = (Array.isArray(x) ? x : []).filter(i => RIM[i]), n = L.length || 1, ag = c === 'agito', V = ag ? '#FFE36B' : '#A99BFF', mv = seg(p, .56, .68) ** 1.5, M0 = [W / 2, H * .45], M = [lerp(M0[0], b[0], mv), lerp(M0[1], b[1], mv)], r = Math.min(56, W * .34 / Math.sqrt(n)), rx = Math.min(W * .34, 60 + n * 22), ry = n < 3 ? 0 : H * .19, sp = seg(p, .24, .54), pull = 1 - sp ** 1.7, fr = Math.floor(p * 26);
      night(.7 * Math.min(1, p * 9) * (1 - seg(p, .82, 1)));
      if (sp < 1) { const Q = L.map((id, i) => { const an = (n === 2 ? Math.PI : -Math.PI / 2 - (n % 2 ? 0 : Math.PI / n)) + i / n * TAU + sp * sp * 5, up = out(seg(p, .02 + i * .028, .16 + i * .028)); return { id, an, up, x: M[0] + Math.cos(an) * rx * pull, y: M[1] + Math.sin(an) * (ry || rx * sp * .5) * pull }; }).sort((m, k) => m.y - k.y);
        for (const o of Q) pool(o.x, o.y + r * .92, r * o.up, 1 - sp); if (sp > 0) for (const o of Q) { const P = Array.from({ length: 12 }, (_, j) => { const t = j / 11, an = o.an - t * 1.5 * sp, d = 1 - t; return [M[0] + Math.cos(an) * rx * pull * d, M[1] + Math.sin(an) * (ry || rx * sp * .5) * pull * d]; }); tape(P, 26 * (1 - sp * .4), 9, '#0B0714', RIM[o.id], 1.5); }
        const core = r * .9 * sp; if (core > 1) { g.beginPath(); g.arc(M[0], M[1], core + 5, 0, TAU); g.fillStyle = V; g.fill(); g.beginPath(); g.arc(M[0], M[1], core, 0, TAU); g.fillStyle = '#05030A'; g.fill(); }
        for (const o of Q) beast(o.id, o.x, lerp(o.y + r * .9, o.y, o.up), r * (1 - .45 * sp), { h: o.up, w: 1.3 - .3 * o.up, an: sp * sp * 2.2, d: Math.cos(o.an) > .1 ? -1 : 1, jaw: .4, rim: RIM[o.id], fill: o.id === 'k_hare' ? '#F6F2E6' : '', eye: RIM[o.id] }); }
      else if (p < .69) { const k = r * (.95 + .12 * Math.sin(p * 90)); for (const [m, f, e] of [[1.36, '#000', 0], [1.24, V, 0], [1.1, '#05030A', 2]]) poly(star(M[0], M[1], k * m, 11, s + fr * 3 + e, .74), f); L.forEach((id, i) => { const an = i / n * TAU + p * 26, [ex, ey] = spin(M[0], M[1], k * .45, an); g.beginPath(); g.ellipse(ex, ey, 6, 3.4, an, 0, TAU); g.fillStyle = RIM[id]; g.fill(); }); for (let i = 0; i < 4; i++) jolt(fork(spin(M[0], M[1], k * .8, i * 1.57 + fr), spin(M[0], M[1], k * 1.9, i * 1.57 + fr + .5), s + i * 9 + fr, 26, 5), V, .7); }
      white(p > .68 && p < .715 ? .85 : 0); const u = seg(p, .68, 1); if (u > 0) { const w = b[2]; if (ag && u < .7) for (let i = 0; i < 5; i++) jolt(fork([b[0] + (i - 2) * 42, -20], [b[0] + (i - 2) * 10, b[1] + 20 * w], s + fr * 7 + i * 31, 56, 9), V, (i === 2 ? 1.7 : .8) * (1 - u / .7)); for (let i = 0; i < 3; i++) ring(b[0], b[1], 210 * w * out(u * 1.2 - i * .14), 13 * (1 - u), i % 2 ? '#fff' : V, u * 1.2 > i * .14 ? 1 - u : 0); rays(b[0], b[1], 170 * w, u, V, s, 22); L.forEach((id, i) => splat(b[0], b[1], 150 * w, u, RIM[id] === '#F6F2E6' ? '#5B4FA8' : RIM[id], s + i * 13, 7)); puff(b[0], b[1] + 56 * w, 110 * w, u, '#2A2145', s, 11); }
    },
    // 玉犬·浑：散掉的那只化成白影流过来，绕着活下来的转，里面探出一颗更大的头。a 是散掉的那只
    hun(a, b, p, c, z, s) {
      const w = b[2], R = rng(s), M = [Math.min(W - 80 * w, Math.max(120 * w, b[0] + 26 * w)), b[1] - 8 * w], h = out(seg(p, .4, .56)), jaw = seg(p, .56, .64), al = 1 - seg(p, .86, 1); night(.6 * Math.min(1, p * 7) * al);
      if (p < .56) for (let i = 0; i < 9; i++) { const t = seg(p, i * .018, .4 + i * .016), a0 = R() * TAU, P = []; for (let j = 0; j < 12; j++) { const k = Math.max(0, t - j * .028), e = k ** .8, d = Math.sin(k * Math.PI) * (50 + R() * 6) * w + 40 * w * k * (1 - seg(k, .8, 1)); P.unshift([lerp(a[0], b[0], e) + Math.cos(a0 + k * 7) * d, lerp(a[1], b[1], e) + Math.sin(a0 + k * 7) * d * .8]); } if (t > 0 && t < 1) tape(P, 1, 11 * w, i % 3 ? '#F6F2E6' : '#C9BFF5', '', 1); }
      if (p > .3 && p < .9) for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + p * 2, l = (70 + 24 * Math.sin(p * 30 + i * 2)) * w * seg(p, .3, .45) * al; tape([spin(b[0], b[1], 34 * w, an), spin(b[0], b[1], 34 * w + l * .6, an + .16), spin(b[0], b[1], 34 * w + l, an + .4)], 15 * w, 1, '#0B0714', '#F6F2E6', 1.2); }
      if (h > 0) { const k = Math.sin(p * 90) * 2.4 * jaw * al; beast('k_dog_h', M[0] + k, lerp(M[1] + 40 * w, M[1], h), 82 * w * h * (1 + .08 * Math.sin(jaw * Math.PI)), { d: 1, an: -.1 * jaw, ring: '#FF3B30', iris: '#FF3B30', al }); if (jaw > 0) for (let i = 0; i < 4; i++) { const q = seg(p, .6 + i * .07, .8 + i * .07); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; for (const [l, f] of [[12, '#000'], [6, i % 2 ? '#fff' : '#FF3B30']]) { g.beginPath(); g.arc(M[0] + 40 * w, M[1] + 6 * w, (26 + 170 * out(q)) * w, -.62, .62); g.strokeStyle = f; g.lineWidth = l * (1 - q * .5); g.stroke(); } } g.globalAlpha = 1; }
      white(p > .4 && p < .43 ? .6 : 0); splat(b[0], b[1], 130 * w, seg(p, .4, .8), '#F6F2E6', s, 16);
    },
    /* ---------- 相传术式 ---------- */
    // 不可侵：一圈套一圈，越往里挤得越密，飞过来的东西越走越慢，全停在外面。x 是 off 就倒着散开
    hold(a, b, p, c, z, s, x) {
      const w = a[2], R = rng(s), off = x === 'off', q = off ? 1 - out(p) : out(seg(p, 0, .5)), al = off ? 1 - p : 1 - seg(p, .8, 1), r0 = 60 * w; night(.38 * al * Math.min(1, p * 6));
      const G = g.createRadialGradient(a[0], a[1], r0 * .8, a[0], a[1], r0 * 2); G.addColorStop(0, 'rgba(110,140,255,0)'); G.addColorStop(.35, 'rgba(90,120,255,.42)'); G.addColorStop(1, 'rgba(90,120,255,0)'); g.globalAlpha = al * q; g.fillStyle = G; g.beginPath(); g.arc(a[0], a[1], r0 * 2, 0, TAU); g.fill(); g.globalAlpha = 1;
      for (let i = 0; i < 7; i++) { const t = off ? 1 : out(seg(p, i * .05, .3 + i * .05)), r = r0 + 74 * w * .62 ** i * (off ? 1 + 1.6 * p : 1) + (1 - t) * 90 * w; g.globalAlpha = al * t; for (const [l, f] of [[6 - i * .5, '#000'], [3.4 - i * .35, i % 2 ? '#fff' : '#8FA5FF']]) { g.beginPath(); g.arc(a[0], a[1], r, p * (i % 2 ? 2 : -2) + i, p * (i % 2 ? 2 : -2) + i + TAU * (.55 + .06 * i)); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1;
      if (!off) for (let i = 0; i < 22; i++) { const an = R() * TAU, v = .5 + R(), d = r0 * 1.12 + 190 * w * Math.exp(-6 * v * p), P = spin(a[0], a[1], d, an), Q = spin(a[0], a[1], d + 46 * w * Math.exp(-7 * p), an); g.globalAlpha = al * Math.min(1, p * 8); line([Q, P], '#000', 6); line([Q, P], i % 3 ? '#C7D2FF' : '#fff', 2.6); } g.globalAlpha = 1;
    },
    // 打在无下限上：最后一寸永远走不完，只在面前荡开几层
    halt(a, b, p, c, z, s) {
      const an = Math.atan2(a[1] - b[1], a[0] - b[0]), w = b[2], al = 1 - p ** 3, X = spin(b[0], b[1], 66 * w, an);
      for (let i = 0; i < 5; i++) { const t = out(seg(p, i * .05, .35 + i * .05)), r = (62 + 40 * .6 ** i) * w; g.globalAlpha = al * t; for (const [l, f] of [[8 - i, '#000'], [4.4 - i * .6, i % 2 ? '#fff' : '#8FA5FF']]) { g.beginPath(); g.arc(b[0], b[1], r, an - .9 * t, an + .9 * t); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } }
      for (let i = 0; i < 4; i++) { const q = seg(p, i * .1, .6 + i * .1); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; g.save(); g.translate(...spin(b[0], b[1], 98 * w, an)); g.rotate(an); for (const [l, f] of [[7, '#000'], [3, '#C7D2FF']]) { g.beginPath(); g.ellipse(0, 0, 9 * w * out(q), 40 * w * out(q), 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } g.restore(); }
      g.globalAlpha = 1; const u = seg(p, .05, .6); poly(star(X[0], X[1], 24 * w * (1 - u), 8, s), '#fff', '#000', 4);
    },
    // 赫：指尖攒出一点红，射出去，把沿路和对手一起往外推
    red(a, b, p, c, z, s) {
      c = c || '#FF2B3D'; const R = rng(s), w = b[2] * Math.min(1.25, Math.max(.9, z)), d = aim(a, b)[0], an = Math.atan2(b[1] - a[1], b[0] - a[0]), F = [a[0] + d * 46 * a[2], a[1] - 8 * a[2]], orb = (x, y, r) => { if (r <= 0) return; const G = g.createRadialGradient(x, y, r * .05, x, y, r); G.addColorStop(0, '#fff'); G.addColorStop(.32, '#FFD0D0'); G.addColorStop(.6, c); G.addColorStop(1, '#4A000C'); g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); };
      night(.5 * Math.min(1, p * 6) * (1 - seg(p, .5, .9)));
      if (p < .36) { const q = p / .36; for (let i = 0; i < 16; i++) { const t = (q * 1.6 + R()) % 1, k = R() * TAU, r1 = (92 * (1 - t) + 14) * a[2]; g.globalAlpha = t * Math.min(1, q * 4); tape([spin(...F, r1 + 24 * a[2], k), spin(...F, r1, k + .2)], .5, 4, i % 3 ? c : '#fff', '', 0); } g.globalAlpha = 1; orb(...F, (6 + 13 * out(q) + Math.sin(p * 120) * 1.5) * a[2]); for (let i = 0; i < 2; i++) ring(...F, (60 - 38 * ((q * 2 + i * .5) % 1)) * a[2], 2.5, c, ((q * 2 + i * .5) % 1)); }
      else if (p < .47) { const q = (p - .36) / .11, H1 = [lerp(F[0], b[0], q), lerp(F[1], b[1], q)], L = Math.max(0, q - .8), T1 = [lerp(F[0], b[0], L), lerp(F[1], b[1], L)]; tape([T1, [(T1[0] + H1[0]) / 2, (T1[1] + H1[1]) / 2], H1], 4, 34 * w, c, '#000', 2); tape([T1, H1], 1, 13 * w, '#fff', '', 0); orb(...H1, 26 * w); }
      const u = seg(p, .45, 1); if (u <= 0) return; white(u < .09 ? .7 : 0);
      for (let i = 0; i < 14; i++) { const k = an + (i / 13 - .5) * 2.5 + (R() - .5) * .14, e = out(u * 1.25), l = (150 + R() * 130) * w, P = Array.from({ length: 6 }, (_, j) => spin(b[0], b[1], lerp(l * e * .35, l * e, j / 5), k + (j / 5) ** 2 * .5 * (i % 2 ? 1 : -1))); g.globalAlpha = 1 - u ** 2; tape(P, 15 * w * (1 - u), .5, i % 4 ? c : '#fff', '#000', 1.5); } g.globalAlpha = 1;
      boom(b[0], b[1], 112 * w, u, c, s); for (let i = 0; i < 3; i++) ring(b[0], b[1], (230 - i * 50) * w * out(u * 1.2 - i * .1), 14 * (1 - u), i % 2 ? '#fff' : c, u > i * .1 ? 1 - u : 0); crack(b[0], b[1] + 56 * w, 160 * w, u, c, s, 8);
    },
    // 虚式·茈：蓝的红的绕着手转，撞成一颗紫的，推过去的地方全没了
    purple(a, b, p, c, z, s) {
      const V = '#A23BFF', R = rng(s), w = b[2], d = aim(a, b)[0], F = [a[0] + d * 40 * a[2], a[1]], ux = b[0] - F[0], uy = b[1] - F[1], L = Math.hypot(ux, uy) || 1, E = [b[0] + ux / L * 340, b[1] + uy / L * 340], nx = -uy / L, ny = ux / L, fl = Math.floor(p * 40);
      const ball = (x, y, r, C) => { if (r <= 0) return; const G = g.createRadialGradient(x - r * .2, y - r * .25, r * .04, x, y, r); C.forEach((k, i) => G.addColorStop(i / (C.length - 1), k)); g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.fillStyle = '#000'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); };
      night(.74 * Math.min(1, p * 6) * (1 - seg(p, .8, 1)));
      if (p < .4) { const q = p / .4, r = lerp(92, 0, q ** 3) * a[2], k = q * q * 11, B = spin(...F, r, k), C = spin(...F, r, k + Math.PI); for (let i = 1; i < 9; i++) { const m = Math.max(0, q - i * .022), r2 = lerp(92, 0, m ** 3) * a[2]; g.globalAlpha = .1 * (9 - i) * .6; for (const [o, f] of [[0, '#4F78FF'], [Math.PI, '#FF2B3D']]) { g.beginPath(); g.arc(...spin(...F, r2, m * m * 11 + o), (20 - i) * a[2], 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1; ball(...B, 20 * a[2] * out(q * 4), ['#fff', '#8FB0FF', '#2F4DF0', '#0B1266']); ball(...C, 20 * a[2] * out(q * 4), ['#fff', '#FFB0B0', '#FF2B3D', '#5A0010']); if (q > .55) for (let i = 0; i < 3; i++) jolt(fork(B, C, s + fl * 7 + i * 13, 34, 6), V, .5 * q); return; }
      white(p < .44 ? .9 : p < .47 ? .4 : 0);
      const q = seg(p, .47, .72) ** 1.5, r = lerp(30 * a[2], 104 * w, Math.min(1, q * 1.6)) * out(seg(p, .4, .47)), X = lerp(F[0], E[0], q), Y = lerp(F[1], E[1], q), fade = 1 - seg(p, .78, 1), h = 78 * w;
      if (q > 0) { for (const [m, f] of [[1.16, '#000'], [1.04, V], [.95, '#fff'], [.86, '#08020F']]) { g.globalAlpha = fade; poly([[F[0] + nx * 16 * m, F[1] + ny * 16 * m], [X + nx * h * m, Y + ny * h * m], [X - nx * h * m, Y - ny * h * m], [F[0] - nx * 16 * m, F[1] - ny * 16 * m]], f); } for (let i = 0; i < 16; i++) { const t = R() * q, o = (R() - .5) * 1.4, y = lerp(16, h, t / (q || 1)), sx = lerp(F[0], E[0], t) + nx * y * o, sy = lerp(F[1], E[1], t) + ny * y * o; g.fillStyle = i % 3 ? V : '#E5C8FF'; g.beginPath(); g.arc(sx, sy, (1.5 + R() * 3.5) * fade, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (q < 1) { ball(X, Y, r, ['#fff', '#F0D9FF', '#B95CFF', '#6A12D6', '#1C0440']); for (let i = 0; i < 6; i++) { const k = i * 1.05 + fl; jolt(fork(spin(X, Y, r * .8, k), spin(X, Y, r * 1.5, k + .5), s + fl * 3 + i, 26, 5), i % 2 ? '#FF4B6A' : '#6E8CFF', .6); } for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(X, Y, r * (1.2 + i * .16), r * (.34 + i * .1), p * 9 + i, .2, 4.8); g.strokeStyle = i % 2 ? '#fff' : '#D9A8FF'; g.lineWidth = 3; g.stroke(); } }
      const u = seg(p, .58, 1); rays(b[0], b[1], 170 * w, u, '#D9A8FF', s, 18); ring(b[0], b[1], 260 * w * out(u), 16 * (1 - u), V, u > 0 ? 1 - u : 0);
    },
    // 苍·附拳：两颗小小的苍绕着自己转，最后贴在两只拳头上
    wrap(a, b, p, c, z, s) {
      const w = a[2], R = rng(s), al = 1 - seg(p, .84, 1); night(.3 * al * Math.min(1, p * 6));
      for (let j = 0; j < 2; j++) { const at = t => { const e = out(t); return [a[0] + Math.cos(t * 8 + j * Math.PI) * lerp(120, 0, e) * w + (j ? -1 : 1) * 46 * w * e, a[1] + Math.sin(t * 8 + j * Math.PI) * lerp(70, 0, e) * w + 30 * w * e]; }, q = seg(p, 0, .6), P = Array.from({ length: 12 }, (_, i) => at(Math.max(0, q - (11 - i) * .022))), [x, y] = at(q), r = (13 + 9 * out(q) + Math.sin(p * 50) * 1.4) * w; g.globalAlpha = al; tape(P, 1, 15 * w, '#6E8CFF', '#000', 1.5); for (let i = 0; i < 10; i++) { const t = (p * 2.4 + R()) % 1, k = R() * TAU; tape([spin(x, y, (62 * (1 - t) + 20) * w, k), spin(x, y, (52 * (1 - t) + 14) * w, k + .4)], .5, 3.5 * t + 1, i % 3 ? '#8FB0FF' : '#fff', '', 0); } for (const [m, f] of [[r + 4, '#000'], [r, '#2F4DF0'], [r * .66, '#8FB0FF'], [r * .34, '#fff']]) { g.beginPath(); g.arc(x, y, m, 0, TAU); g.fillStyle = f; g.fill(); } } g.globalAlpha = 1;
      const u = seg(p, .58, 1); if (u > 0) ring(a[0], a[1], 120 * w * out(u), 9 * (1 - u), '#8FB0FF', 1 - u);
    },
    // 裹着苍的拳头：先把人往这边扯，再一拳砸实
    blue(a, b, p, c, z, s, x) {
      const w = b[2] * Math.min(1.2, Math.max(.9, z)), d = aim(a, b)[0], R = rng(s), X = [b[0] - d * 34 * w, b[1]];
      if (p < .42) for (let i = 0; i < 18; i++) { const t = (p * 3 + R()) % 1, k = R() * TAU, r = (150 * (1 - t) + 18) * w; g.globalAlpha = t * Math.min(1, p * 9); tape([spin(...X, r * 1.25, k - .3), spin(...X, r * 1.1, k - .12), spin(...X, r, k)], .5, 5, i % 4 ? '#6E8CFF' : '#fff', '', 0); } g.globalAlpha = 1;
      lunge(x || 'me', a, b, p, { hit: .36, back: .62, off: 58, ease: 3, r: 44 });
      if (p > .2 && p < .66) { const r = (12 + 14 * seg(p, .2, .38)) * w; for (const [m, f] of [[r + 4, '#000'], [r, '#2F4DF0'], [r * .62, '#A9C2FF'], [r * .3, '#fff']]) { g.beginPath(); g.arc(...X, m * (1 - seg(p, .5, .66)), 0, TAU); g.fillStyle = f; g.fill(); } }
      const u = seg(p, .37, 1); white(u > 0 && u < .06 ? .35 : 0); boom(b[0], b[1], 88 * w, u, '#6E8CFF', s); rays(b[0], b[1], 134 * w, u, '#A9C2FF', s, 14); ring(b[0], b[1], 150 * w * out(u), 11 * (1 - u), '#8FB0FF', u > 0 ? 1 - u : 0);
    },
    // 二十四帧：一格一格的胶片从自己铺到对手面前，人就照着格子跳过去
    film(a, b, p, c, z, s, x) {
      const M = '#7FE3C4', N = 6, w = b[2], d = aim(a, b)[0], n = Math.min(N, Math.floor(seg(p, .22, .5) * (N + .99))), al = 1 - seg(p, .66, .84), at = i => { const t = i / N; return [lerp(a[0], b[0] - d * 40 * w, t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 34 * w + (i % 2 ? 9 : -9) * w]; };
      for (let i = 0; i <= N; i++) { const q = out(seg(p, i * .026, .1 + i * .026)); if (q <= 0) continue; const [X, Y] = at(i), h = 31 * w * q, m = 25 * w, on = i === n && p > .22; g.save(); g.globalAlpha = al * (on ? 1 : i < n ? .55 : .9); g.translate(X, Y); g.rotate((i % 2 ? .07 : -.07) * d); poly([[-m - 3, -h - 9 * w], [m + 3, -h - 9 * w], [m + 3, h + 9 * w], [-m - 3, h + 9 * w]], '#07130F', '#000', 5); poly([[-m, -h], [m, -h], [m, h], [-m, h]], on ? 'rgba(127,227,196,.5)' : 'rgba(127,227,196,.16)', M, on ? 4 : 2); g.fillStyle = on ? '#fff' : M; for (const k of [-1, 1]) for (let j = 0; j < 5; j++) g.fillRect((-20 + j * 9.4) * w, k * (h + 4.5 * w) - 2 * w, 5 * w, 4 * w); g.restore(); }
      g.globalAlpha = 1; if (p > .14 && p < .8) { const [X, Y] = at(p < .22 ? 0 : n); for (let i = 1; i < 3; i++) if (n - i >= 0) beast(x || 'me', ...at(n - i), 40 * w, { d, al: al * .3 / i, ring: M }); beast(x || 'me', X, Y, (n === N ? 58 : 44) * w, { d, al, ring: M }); }
      const u = seg(p, .5, 1); boom(b[0], b[1], 86 * w * Math.max(.9, z), u, M, s); rays(b[0], b[1], 118 * w, u, '#D9FFF2', s, 12);
    },
    // 冻结一秒：一掌拍上去，人被拍进一张薄薄的画格里动不了，过一会儿整块碎掉
    panel(a, b, p, c, z, s, x) {
      const M = '#7FE3C4', R = rng(s), w = b[2], d = aim(a, b)[0], q = seg(p, .26, .34), br = seg(p, .74, 1), h = 64 * w, m = 54 * w, sk = .16 * d; if (p < .5) lunge(x || 'me', a, b, p * 1.25, { hit: .32, back: .46, off: 64, ease: 3, r: 42 });
      if (q > 0 && br <= 0) { const e = out(q), sx = lerp(1.7, 1, e), jit = p < .4 ? Math.sin(p * 200) * 3 : 0; g.save(); g.translate(b[0] + jit, b[1]); g.transform(1, sk * .4, sk, 1, 0, 0); g.scale(sx, sx); g.globalAlpha = e; poly([[-m, -h], [m, -h], [m, h], [-m, h]], 'rgba(127,227,196,.34)', '#000', 13); poly([[-m, -h], [m, -h], [m, h], [-m, h]], '', '#fff', 6); poly([[-m, -h], [m, -h], [m, h], [-m, h]], '', M, 3); g.fillStyle = 'rgba(255,255,255,.42)'; for (const [o, l] of [[-34, 13], [-14, 5]]) poly([[(o - l) * w, h], [(o + l) * w, h], [(o + l + 52) * w, -h], [(o - l + 52) * w, -h]].map(v => [Math.max(-m, Math.min(m, v[0])), v[1]]), 'rgba(255,255,255,.32)'); for (const k of [-1, 1]) for (let j = 0; j < 7; j++) { g.fillStyle = '#000'; g.fillRect((-48 + j * 15) * w - 1, k * (h + 9 * w) - 5 * w, 9 * w, 9 * w); g.fillStyle = M; g.fillRect((-47 + j * 15) * w, k * (h + 9 * w) - 4 * w, 7 * w, 7 * w); } if (p > .58) for (let i = 0; i < 6; i++) { const P = fork([6 * w, -4 * w], spin(6 * w, -4 * w, 76 * w * seg(p, .58, .72), i * 1.05 + .3), s + i * 7, 16, 5); line(P, '#000', 5); line(P, '#fff', 2); } g.restore(); }
      const u = seg(p, .27, .6); ring(b[0], b[1], 120 * w * out(u), 9 * (1 - u), '#D9FFF2', u > 0 ? 1 - u : 0); if (br > 0) { white(br < .1 ? .4 : 0); for (let i = 0; i < 24; i++) { const X0 = (R() - .5) * 2 * m, Y0 = (R() - .5) * 2 * h, e = out(br), X = b[0] + X0 * (1 + 1.5 * e), Y = b[1] + Y0 * (1 + e) + 90 * br * br, r = (9 + R() * 13) * w * (1 - br), t = R() * 6 + br * 4; poly([spin(X, Y, r * 1.4, t), spin(X, Y, r, t + 2), spin(X, Y, r * .8, t + 4)], i % 3 ? M : '#fff', '#000', 4); } }
    },
    // 叠加加速：来回穿过对手，一趟比一趟快，最后一下撞实
    accel(a, b, p, c, z, s, x) {
      const M = '#7FE3C4', w = b[2], T = [0, .22, .37, .48, .56, .62, .67], S1 = i => i ? spin(b[0], b[1], (128 - i * 6) * w, i * 2.35 + (s % 3)) : [a[0], a[1]], d0 = aim(a, b)[0];
      for (let i = 0; i < T.length - 1; i++) { const q = seg(p, T[i], T[i + 1]), f = 1 - seg(p, T[i + 1], T[i + 1] + .16); if (q <= 0 || f <= 0) continue; const A = S1(i), B = i === T.length - 2 ? [b[0], b[1]] : S1(i + 1), e = q ** 1.3, H1 = [lerp(A[0], B[0], e), lerp(A[1], B[1], e)], t = Math.max(0, e - .75) + (1 - f) * .6, K = [lerp(A[0], B[0], Math.min(e, t)), lerp(A[1], B[1], Math.min(e, t))], d = Math.sign(B[0] - A[0]) || d0; g.globalAlpha = f; tape([K, H1], 1, (13 + i * 3) * w, M, '#000', 2); tape([K, H1], .5, 5 * w, '#fff', '', 0); g.globalAlpha = 1; if (q < 1) { for (let k = 3; k; k--) { const m = Math.max(0, e - k * .11); beast(x || 'me', lerp(A[0], B[0], m), lerp(A[1], B[1], m), 38 * w, { d, al: .13 * (4 - k), ring: M }); } beast(x || 'me', ...H1, (40 + i * 2) * w, { d, ring: M, w: 1 + i * .05, h: 1 - i * .03 }); } if (i && q > .4) { const v = seg(p, T[i], T[i] + .2); poly(star(b[0] + Math.cos(i * 2) * 26 * w, b[1] + Math.sin(i * 2) * 26 * w, 34 * w * (1 - v), 8, s + i), '#fff', '#000', 4); } }
      const u = seg(p, .66, 1); white(u > 0 && u < .08 ? .55 : 0); boom(b[0], b[1], 108 * w * Math.max(.9, z), u, M, s); rays(b[0], b[1], 150 * w, u, '#D9FFF2', s, 18); ring(b[0], b[1], 200 * w * out(u), 13 * (1 - u), M, u > 0 ? 1 - u : 0); if (u > 0 && u < .8) { g.globalAlpha = 1 - u; const e = spin(b[0], b[1], 60 * w * out(u), d0 > 0 ? 0 : Math.PI); beast(x || 'me', b[0] - (e[0] - b[0]) * .7, b[1], 44 * w, { d: d0, al: 1 - seg(u, .4, .8), ring: M }); g.globalAlpha = 1; }
    },
    // 赤缚：几股血绳甩过去，交叉着勒住，越勒越紧
    bind(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2], al = 1 - seg(p, .84, 1), tight = seg(p, .5, .62), d = aim(a, b)[0];
      for (let j = 0; j < 4; j++) { const t = out(seg(p, j * .03, .26 + j * .03)), back = seg(p, .7, .88), m = j - 1.5; if (t <= 0 || back >= 1) continue; const P = Array.from({ length: 15 }, (_, i) => { const k = lerp(back, t, i / 14), o = Math.sin(k * Math.PI) * (m * 34 + Math.sin(k * 9 + p * 18 + j) * 8) * (1 - .8 * tight) * w; return [lerp(a[0], b[0] - d * 30 * w, k), lerp(a[1], b[1] + m * 12 * w, k) + o]; }); tape(P, 5 * w, 8 * w, K, '#000', 1.5); tape(P.map(v => [v[0], v[1] - 1.5]), 1, 2.4, '#FF8D98', '', 0); }
      const sq = 1 - .13 * tight + .02 * Math.sin(p * 70) * tight; for (let i = 0; i < 5; i++) { const t = out(seg(p, .22 + i * .045, .4 + i * .045)); if (t <= 0) continue; g.save(); g.globalAlpha = al; g.translate(b[0], b[1] + (i < 2 ? 0 : (i - 3) * 27 * w)); g.rotate(i < 2 ? (i ? -.72 : .72) : (i - 3) * .1); g.lineCap = 'round'; for (const [l, f] of [[14, '#000'], [8.5, i % 2 ? '#B00D22' : K], [2.2, '#FF8D98']]) { g.beginPath(); g.ellipse(0, 0, 59 * w * sq, 13 * w, 0, d > 0 ? Math.PI : 0, (d > 0 ? Math.PI : 0) + TAU * t); g.strokeStyle = f; g.lineWidth = l * w; g.stroke(); } g.restore(); }
      const u = seg(p, .56, 1); splat(b[0], b[1], 98 * w, u, K, s, 13); ring(b[0], b[1], (110 - 44 * out(u)) * w, 6 * (1 - u), '#FF5C6C', u > 0 ? 1 - u : 0);
    },
    // 穿血：血全压进两掌中间，细细一线穿过去，人还没反应过来背后已经溅开了
    pierce(a, b, p, c, z, s) {
      const K = '#E0142E', R = rng(s), w = b[2], d = aim(a, b)[0], F = [a[0] + d * 48 * a[2], a[1]], ux = b[0] - F[0], uy = b[1] - F[1], L = Math.hypot(ux, uy) || 1, X = ux / L, Y = uy / L, an = Math.atan2(uy, ux), far = [b[0] + X * 420, b[1] + Y * 420];
      night(.45 * Math.min(1, p * 6) * (1 - seg(p, .45, .8)));
      if (p < .42) { const q = p / .4, r = lerp(30, 8, Math.min(1, q) ** 2) * a[2]; for (let i = 0; i < 26; i++) { const t = seg(q, R() * .5, .55 + R() * .4), k = R() * TAU, D = (120 + R() * 60) * a[2] * (1 - t * t), P = spin(...F, D, k + t * 3), Q = spin(...F, D + 16 * a[2], k + t * 3 - .12); if (t < 1) tape([Q, P], 1, (3 + R() * 6) * a[2], K, '#000', 1); } for (const m of [-1, 1]) { g.save(); g.translate(...F); g.rotate(an); g.beginPath(); g.moveTo(-26 * a[2], m * (r + 20 * a[2])); g.quadraticCurveTo(6 * a[2], m * (r + 15 * a[2]), 25 * a[2], m * (r + 1)); for (const [l, f] of [[13, '#000'], [7, '#F6F2E6']]) { g.strokeStyle = f; g.lineWidth = l * a[2]; g.lineCap = 'round'; g.stroke(); } g.restore(); } for (const [m, f] of [[r + 4, '#000'], [r, K], [r * .5, '#FFB3BB']]) { g.beginPath(); g.arc(...F, m, 0, TAU); g.fillStyle = f; g.fill(); } }
      const q = seg(p, .4, .44), v = 1 - seg(p, .56, .74); if (q > 0 && v > 0) { const e = [lerp(F[0], far[0], q), lerp(F[1], far[1], q)]; for (const [l, f] of [[21, '#000'], [13, K], [4.5, '#fff']]) line([F, e], f, l * v * w); for (let i = 0; i < 4; i++) { const t = .2 + i * .2, u = seg(p, .42 + i * .02, .7), C = [lerp(F[0], b[0], t), lerp(F[1], b[1], t)]; if (u <= 0 || u >= 1) continue; g.save(); g.globalAlpha = 1 - u; g.translate(...C); g.rotate(an); for (const [l, f] of [[6, '#000'], [3, i % 2 ? '#fff' : '#FF8D98']]) { g.beginPath(); g.ellipse(0, 0, 7 * w, (12 + 36 * out(u)) * w, 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } g.restore(); } }
      white(p > .4 && p < .435 ? .6 : 0); const u = seg(p, .43, 1); if (u > 0) { splat(b[0] + X * 34 * w, b[1] + Y * 34 * w, 138 * w, u, K, s, 20); for (let i = 0; i < 9; i++) { const k = an + (R() - .5) * .8, l = (90 + R() * 120) * w * out(u * 1.4); tape([spin(b[0], b[1], l * .4, k), spin(b[0], b[1], l, k)], 9 * w * (1 - u), .5, K, '#000', 1.5); } const r = 12 * w * (1 - seg(u, .6, 1)); for (const [m, f] of [[r * 1.7, '#000'], [r * 1.3, '#FF5C6C'], [r, '#12000A']]) { g.beginPath(); g.arc(b[0], b[1], m, 0, TAU); g.fillStyle = f; g.fill(); } }
    },
    // 超新星：血珠一颗颗悬在四周，停一拍，同时炸开
    nova(a, b, p, c, z, s) {
      const K = '#E0142E', R = rng(s), w = b[2], N = 9, u = seg(p, .5, 1); night(.45 * Math.min(1, p * 5) * (1 - u));
      for (let i = 0; i < N; i++) { const k = i / N * TAU + (R() - .5) * .3, D = (84 + (i % 3) * 17) * w, X = Math.min(W - 16, Math.max(16, b[0] + Math.cos(k + p * .9) * D)), Y = b[1] + Math.sin(k + p * .9) * D * .92, t = out(seg(p, i * .02, .24 + i * .02)), sh = seg(p, .4, .5);
        if (u <= 0 && t > 0) { const x = lerp(a[0], X, t), y = lerp(a[1], Y, t) - Math.sin(t * Math.PI) * 50, r = (12 + R() * 4) * w * (1 - .55 * sh) * (1 + .08 * Math.sin(p * 40 + i)); for (const [m, f] of [[r + 4, '#000'], [r, K]]) { g.beginPath(); g.arc(x, y, m, 0, TAU); g.fillStyle = f; g.fill(); } g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .3, 0, TAU); g.fillStyle = '#FFD0D5'; g.fill(); if (sh > 0) ring(x, y, r + (1 - sh) * 26 * w, 3, '#FF8D98', sh); }
        if (u > 0) { const v = seg(u, i * .012, .8); if (v < 1) { for (let j = 0; j < 7; j++) { const an = j / 7 * TAU + i, l = (j % 2 ? 40 : 66) * w * out(v * 1.6); tape([spin(X, Y, l * .3 * v, an), spin(X, Y, l, an)], 10 * w * (1 - v), .5, K, '#000', 1.5); } poly(star(X, Y, 24 * w * (1 - v), 8, s + i), '#fff', '#000', 3); } } }
      white(u > 0 && u < .08 ? .6 : 0); boom(b[0], b[1], 100 * w * Math.max(.9, z), u, K, s); splat(b[0], b[1], 150 * w, u, K, s + 3, 22);
    },
    // 血箭：三支血箭各拐各的弯，一支接一支扎进去
    arrow(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2]; for (let i = 0; i < 4; i++) { const q = seg(p, i * .07, .38 + i * .07), m = [-1.3, 1.1, -.5, .5][i], at = t => [lerp(a[0], b[0], t) + Math.sin(t * Math.PI * 2) * 16 * m, lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * 92 * m * w]; if (q > 0 && q < 1) { const e = q ** 1.4, P = Array.from({ length: 9 }, (_, j) => at(Math.max(0, e - (8 - j) * .035))); tape(P, .5, 9 * w, K, '#000', 2); const A = P[8], B = P[6], k = Math.atan2(A[1] - B[1], A[0] - B[0]); poly([spin(...A, 22 * w, k), spin(...A, 12 * w, k + 2.3), spin(...A, 4 * w, k + Math.PI), spin(...A, 12 * w, k - 2.3)], '#FF4B5E', '#000', 5); } splat(b[0], b[1] + m * 14 * w, 78 * w, seg(p, .37 + i * .07, .8 + i * .05), K, s + i * 9, 8); }
    },
    // 苅祓：血拧成一把转着的圆刃，贴着地切过去
    sickle(a, b, p, c, z, s) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0], grow = out(seg(p, 0, .18)), q = seg(p, .18, .74), X = lerp(a[0] + d * 40 * a[2], b[0] + d * 170 * w, q ** 1.25), Y = lerp(a[1], b[1], Math.min(1, q * 1.7)) + Math.sin(q * Math.PI) * 14, r = 36 * w * grow, al = 1 - seg(p, .66, .76), hit = Math.abs(X - b[0]) < 60 * w;
      if (al > 0) { g.globalAlpha = al; tape([[X - d * 120 * w * q, Y], [X - d * 40 * w, Y], [X, Y]], 1, r * 1.1, 'rgba(224,20,46,.45)', '', 0); const B = []; for (let i = 0; i < 24; i++) { const k = i / 24 * TAU + p * 46 * d; B.push(spin(X, Y, r * (i % 4 === 0 ? 1.28 : i % 4 === 1 ? 1.02 : .92), k)); } poly(B, K, '#000', 8); for (const [m, f] of [[.68, '#7A0014'], [.5, '#FF6B7B'], [.32, '#12000A']]) { g.beginPath(); g.arc(X, Y, r * m, 0, TAU); g.fillStyle = f; g.fill(); } g.globalAlpha = 1; if (hit) splat(X, Y, 80 * w, .15 + (p * 9 % 1) * .6, '#FF4B5E', s + Math.floor(p * 9), 9); }
      const u = seg(p, .42, 1); if (u > 0) { slash(b[0], b[1], d * .06, 92 * w, 9 * w * (1 - u), 6, out(u * 4), K); splat(b[0], b[1], 116 * w, u, K, s, 16); }
    },
    // 血刃：贴上去两刀
    edge(a, b, p, c, z, s, x) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0]; lunge(x || 'me', a, b, p, { hit: .28, back: .6, off: 60, r: 42 });
      for (let i = 0; i < 2; i++) { const q = out(seg(p, .24 + i * .13, .38 + i * .13)), f = 1 - seg(p, .56 + i * .06, .8); if (q > 0 && f > 0) slash(b[0], b[1] + (i ? 8 : -8) * w, i ? d * .6 : -d * .7, 92 * w, 9 * w * f, 26 * w * d, q, K); } splat(b[0], b[1], 104 * w, seg(p, .32, .95), K, s, 15);
    },
    // 咒言：话从嘴里一个字一个字砸过去。x 是 [那句话, 变成什么样, 对手是谁]
    say(a, b, p, c, z, s, x) {
      const [T, how, who] = x || ['不许动', 'stop'], Y1 = '#FFE27A', R = rng(s), w = b[2], d = aim(a, b)[0], an = Math.atan2(b[1] - a[1], b[0] - a[0]), C = [...T], HOT = how === 'bomb' ? '#FF5A1E' : Y1, u = seg(p, .46, 1), glyph = (ch, X, Y, h, r, al, f = '#fff') => { if (h < 1 || al <= 0) return; g.save(); g.globalAlpha = al; g.translate(X, Y); g.rotate(r); g.font = `900 ${h}px Stamp,"Noto Serif SC",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = h * .24; g.strokeText(ch, 0, 0); g.strokeStyle = HOT; g.lineWidth = h * .09; g.strokeText(ch, 0, 0); g.fillStyle = f; g.fillText(ch, 0, 0); g.restore(); };
      night(.42 * Math.min(1, p * 6) * (1 - seg(p, .5, .9)));
      for (let i = 0; i < 5; i++) { const q = seg(p, i * .06, .36 + i * .06); if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) ** .7; for (const [l, f] of [[12, '#000'], [6, i % 2 ? '#fff' : Y1]]) { g.beginPath(); g.arc(a[0], a[1], lerp(46 * a[2], Math.hypot(b[0] - a[0], b[1] - a[1]), out(q)), an - .5, an + .5); g.strokeStyle = f; g.lineWidth = l * (1 - q * .6); g.stroke(); } } g.globalAlpha = 1;
      // 嘴边的蛇目纹
      const mk = Math.sin(seg(p, 0, .4) * Math.PI); if (mk > 0) for (const m of [-1, 1]) { g.save(); g.globalAlpha = mk; g.translate(a[0] + m * 24 * a[2], a[1] + 21 * a[2]); for (const [l, f] of [[8, '#000'], [3.4, Y1]]) { g.beginPath(); g.arc(0, 0, 9 * a[2], 0, TAU); g.moveTo(3 * a[2], 0); g.arc(0, 0, 3 * a[2], 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } g.restore(); }
      if (p < .5) C.forEach((ch, i) => { const q = seg(p, .06 + i * .07, .32 + i * .07); if (q <= 0 || q >= 1) return; const e = q ** 1.8; glyph(ch, lerp(a[0] + d * 30 * a[2], b[0], e), lerp(a[1], b[1], e) - Math.sin(e * Math.PI) * 24, lerp(16, 60, e) * w, (i - 1) * .14, 1); });
      if (how === 'stop') { const al = 1 - seg(p, .84, 1), k = out(seg(p, .42, .54)); C.forEach((ch, i) => { const t = out(seg(p, .32 + i * .07, .4 + i * .07)), o = (i - (C.length - 1) / 2) * 48; if (t > 0) glyph(ch, Math.min(W - 78 * w, Math.max(78 * w, b[0])) + o * w, b[1] + (i % 2 ? 7 : -5) * w, lerp(96, 50, t) * w, (i - 1) * -.09, t * al); }); if (k > 0) { g.globalAlpha = al; for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2 + Math.PI / 4, A = spin(b[0], b[1], 150 * w, q), B = spin(b[0], b[1], lerp(150, 64, k) * w, q); tape([A, B], 3 * w, 15 * w, Y1, '#000', 2); poly([spin(...B, 17 * w, q + Math.PI), spin(...B, 14 * w, q + 1.4), spin(...B, 14 * w, q - 1.4)], '#fff', '#000', 5); } for (const [r, l] of [[70, 5], [78, 2]]) ring(b[0], b[1], r * w, l, Y1, al * k); g.globalAlpha = 1; } ring(b[0], b[1], 170 * w * out(u), 12 * (1 - u), '#fff', u > 0 ? 1 - u : 0); white(u > 0 && u < .06 ? .4 : 0); }
      if (how === 'bomb') { if (p > .38 && p < .47) poly(star(b[0], b[1], 70 * w * seg(p, .38, .47), 11, s + Math.floor(p * 60)), '#fff', HOT, 9); white(u > 0 && u < .08 ? .75 : 0); if (u > 0) { puff(b[0], b[1] + 44 * w, 150 * w, u, '#5A4A44', s, 12); for (let i = 0; i < 3; i++) boom(b[0] + (i - 1) * 40 * w, b[1] + (i % 2 ? -22 : 14) * w, (i === 1 ? 122 : 78) * w, seg(u, Math.abs(i - 1) * .1, 1), i === 1 ? HOT : '#FFB03A', s + i * 5); rays(b[0], b[1], 176 * w, u, '#FFB03A', s, 18); ring(b[0], b[1], 220 * w * out(u), 14 * (1 - u), HOT, 1 - u); for (let i = 0; i < 12; i++) { const k = R() * TAU, D = (60 + R() * 120) * w * out(u); poly(star(b[0] + Math.cos(k) * D, b[1] + Math.sin(k) * D + 80 * u * u, (6 + R() * 8) * w * (1 - u), 4, s + i, .8), '#3A2A24', '#000', 4); } } }
      if (how === 'fly') { const wall = d > 0 ? W - 6 : 6, q = seg(p, .46, .62), X = lerp(b[0], wall - d * 30 * w, q ** .7), Y = b[1] - Math.sin(q * Math.PI) * 26 * w, v = seg(p, .6, 1); if (q > 0) { for (let i = 0; i < 12; i++) { const o = (R() - .5) * 120 * w, l = (60 + R() * 130) * w, x1 = lerp(b[0] - d * 90 * w, wall, q); g.globalAlpha = 1 - v; tape([[x1 - d * l, b[1] + o], [x1, b[1] + o * .8]], .5, 5 * w, i % 3 ? Y1 : '#fff', '#000', 1); } g.globalAlpha = 1; if (v < .55) { g.globalAlpha = .82 * (1 - seg(v, .3, .55)); g.beginPath(); g.arc(b[0], b[1], 53 * w, 0, TAU); g.fillStyle = '#0B0714'; g.fill(); g.globalAlpha = 1; for (let i = 3; i; i--) beast(who, lerp(b[0], X, 1 - i * .2), Y, 48 * w, { d: -d, al: .12 * (4 - i) * (1 - q * .5), an: d * i * .3 }); beast(who, X, Y, 50 * w, { d: -d, an: d * (q * 5.4 + v * .3), al: 1 - seg(v, .3, .55) }); } } if (v > 0) { for (let i = 0; i < 8; i++) { const e = spin(wall, b[1], (90 + R() * 50) * w * out(v * 2), (d > 0 ? Math.PI / 2 : -Math.PI / 2) + (i + .5) / 8 * Math.PI), P = fork([wall, b[1]], e, s + i * 7, 26, 5); g.globalAlpha = 1 - v ** 3; line(P, '#000', 9); line(P, '#fff', 3); } g.globalAlpha = 1; boom(wall - d * 12, b[1], 92 * w, v, Y1, s); puff(wall - d * 40 * w, b[1] + 48 * w, 96 * w, v, '#D9D2C6', s, 9); } }
    },
    // 赤鳞跃动以后的一拳：脸上带着血纹撞上去，身上的鳞一片片炸开
    gore(a, b, p, c, z, s, x) {
      const K = '#E0142E', w = b[2], d = aim(a, b)[0], u = seg(p, .32, 1); lunge(x || 'me', a, b, p, { hit: .31, back: .58, off: 54, ease: 3, r: 46 });
      if (p < .4) for (let i = 0; i < 6; i++) { const q = seg(p, i * .02, .3 + i * .02) ** 2, o = (i - 2.5) * 13 * w; if (q <= 0) continue; const at = t => [lerp(a[0], b[0] - d * 60 * w, t), lerp(a[1], b[1], t) + o]; g.globalAlpha = 1 - seg(p, .3, .4); tape([at(Math.max(0, q - .5)), at(q)], .5, 7 * w, i % 3 ? K : '#FF8D98', '#000', 1.5); } g.globalAlpha = 1;
      if (u > 0) { white(u < .07 ? .4 : 0); boom(b[0], b[1], 92 * w * Math.max(.9, z), u, K, s); for (let i = 0; i < 14; i++) { const k = i / 14 * TAU + s % 3, [X, Y] = spin(b[0], b[1], (52 + 78 * out(u)) * w, k), m = 11 * (1 - u) * w; poly([spin(X, Y, m * 1.7, k), spin(X, Y, m, k + 1.57), spin(X, Y, m * 1.1, k + Math.PI), spin(X, Y, m, k - 1.57)], i % 2 ? K : '#FFB3BB', '#000', 4); } }
    },
    // 潜影：人沉进自己的影子里，只剩一圈波纹，再从里面冒出来
    sink(a, b, p, c, z, s, x) {
      const w = a[2], gy = a[1] + 52 * w, dn = seg(p, .16, .42) ** 1.6 * (1 - out(seg(p, .68, .84))), al = 1 - seg(p, .88, 1); night(.34 * al * Math.min(1, p * 7));
      g.globalAlpha = al; g.beginPath(); g.arc(a[0], a[1], 55 * w, 0, TAU); g.fillStyle = '#0B0714'; g.fill(); g.globalAlpha = 1; pool(a[0], gy, 92 * w * out(seg(p, 0, .2)), al);
      g.save(); g.beginPath(); g.rect(0, 0, W, gy); g.clip(); beast(x || 'me', a[0], a[1] + 112 * w * dn, 66 * w, { d: 1, al }); g.restore();
      for (let i = 0; i < 4; i++) { const q = seg(p, .3 + i * .1, .62 + i * .1); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; for (const [l, f] of [[6, '#000'], [3, i % 2 ? '#D9D2F2' : '#6E62B0']]) { g.beginPath(); g.ellipse(a[0], gy, (24 + 84 * q) * w, (6 + 19 * q) * w, 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1; splat(a[0], gy - 6 * w, 80 * w, seg(p, .38, .72), '#2A2148', s, 9); splat(a[0], gy - 6 * w, 80 * w, seg(p, .68, .98), '#2A2148', s + 4, 9);
    },
    // 一起扑上去：影子贴着地铺到对手脚下
    order(a, b, p, c, z, s) {
      const w = a[2], al = 1 - seg(p, .75, 1), d = aim(a, b)[0], gy = a[1] + 56 * w; night(.34 * al * Math.min(1, p * 7)); pool(a[0], gy, 86 * w * out(p * 3), al);
      for (let i = 0; i < 6; i++) { const t = out(seg(p, .1 + i * .04, .55 + i * .04)), m = i - 2.5; if (t <= 0) continue; const P = Array.from({ length: 15 }, (_, j) => { const k = j / 14 * t; return [lerp(a[0], b[0], k), lerp(gy, b[1] + 56 * b[2], k) + Math.sin(k * 8 + i * 2 + p * 10) * 9 + m * 16 * Math.sin(k * Math.PI)]; }); g.globalAlpha = al; tape(P, 22 * w, 2, '#0B0714', '#6E62B0', 2); } g.globalAlpha = 1; pool(b[0], b[1] + 58 * b[2], 90 * b[2] * out(seg(p, .4, .7)), al);
      for (let i = 0; i < 2; i++) { const q = seg(p, i * .12, .5 + i * .12); g.globalAlpha = q > 0 && q < 1 ? 1 - q : 0; for (const [l, f] of [[10, '#000'], [5, i ? '#fff' : '#8E86B8']]) { g.beginPath(); g.arc(a[0], a[1], (50 + 110 * out(q)) * w, (d > 0 ? 0 : Math.PI) - .8, (d > 0 ? 0 : Math.PI) + .8); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1;
    },
    // 极之番、扩张术式：咒力从四面八方收回来，再从对手脚下整根顶上去
    grand(a, b, p, c, z, s) {
      c = c || '#8FA5FF'; const R = rng(s), w = b[2] * Math.min(1.25, Math.max(.9, z)), n = Math.floor(p * 30), u = seg(p, .42, 1), k = Math.sin(seg(p, .4, 1) * Math.PI) ** .4; night(.6 * Math.min(1, p * 6) * (1 - seg(p, .75, 1)));
      if (p < .44) { for (let i = 0; i < 24; i++) { const t = (p * 2.6 + R()) % 1, q = R() * TAU, r = (190 * (1 - t) ** 1.3 + 24) * a[2]; g.globalAlpha = Math.min(1, t * 3) * (1 - seg(p, .36, .44)); tape([spin(a[0], a[1], r * 1.3, q - .35), spin(a[0], a[1], r * 1.12, q - .15), spin(a[0], a[1], r, q)], .5, 6 * a[2], i % 4 ? c : '#fff', '#000', 1); } g.globalAlpha = 1; ring(a[0], a[1], (62 + 5 * Math.sin(p * 70)) * a[2], 5, c, 1 - seg(p, .36, .44)); }
      if (u > 0) { const h = 74 * w * k, gy = b[1] + 62 * w; for (const [m, f] of [[1.2, '#000'], [1, c], [.6, '#fff']]) { const P = [[b[0] - h * m * 1.25, gy]]; for (let i = 0; i <= 8; i++) P.push([b[0] - h * m * (1 + .1 * Math.sin(i * 2 + n)), gy - (gy + 20) * i / 8 * out(u * 5)]); for (let i = 8; i >= 0; i--) P.push([b[0] + h * m * (1 + .1 * Math.sin(i * 2.3 + n)), gy - (gy + 20) * i / 8 * out(u * 5)]); P.push([b[0] + h * m * 1.25, gy]); poly(P, f); } for (let i = 0; i < 3; i++) { const q = (u * 2 + i / 3) % 1; g.globalAlpha = (1 - q) * (1 - u); g.beginPath(); g.ellipse(b[0], gy - q * gy, h * (1.3 + q * .4), 15 * w, 0, 0, TAU); g.strokeStyle = i % 2 ? '#fff' : c; g.lineWidth = 5; g.stroke(); } g.globalAlpha = 1; white(u < .07 ? .7 : 0); crack(b[0], gy, 190 * w, u, c, s, 9); rays(b[0], b[1], 170 * w, u, c, s, 14); ring(b[0], b[1], 230 * w * out(u), 14 * (1 - u), c, 1 - u); }
    },
    // 落雷：从天上直着劈下来，电荷越多越粗
    sky(a, b, p, c, z, s) {
      const n = Math.floor(p * 24), k = Math.min(4, 1 + Math.round(z * 2)); if (p < .62) for (let i = k - 1; i >= 0; i--) jolt(fork([b[0] + (i % 2 ? 1 : -1) * i * 34, -20], [b[0], b[1] + 8], s + n * 7 + i * 31, 78 * z, 9), c, z * (i ? .7 : 1.6) * (1 - p * .6));
      white(p < .1 ? .55 * z : 0); boom(b[0], b[1], 84 * z * b[2], (p - .1) / .9, c, s); ring(b[0], b[1], 150 * z * b[2] * out(p * 1.2), 12 * (1 - p), c, 1 - p * 1.1);
    },
    // 长棍连戳三下
    jab(a, b, p, c, z, s) {
      const d = Math.sign(b[0] - a[0]);
      for (let i = 0; i < 3; i++) {
        const q = (p - .02 - i * .17) / .34; if (q <= 0 || q >= 1) continue; const h = out(q * 1.8), o = (i - 1) * 26 * a[2], A = [a[0] + d * 34 * a[2], a[1] + o * 1.4], B = [b[0], b[1] + o * .7], at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)], K = [at(Math.max(0, h - .8) + (q > .6 ? (q - .6) * .6 : 0)), at(h)];
        line(K, '#000', 17); line(K, '#F6F2E6', 9); if (h > .92) { for (let j = 0; j < 4; j++) jolt(fork(B, spin(B[0], B[1], (56 + j * 8) * b[2], j * 1.6 + i), s + j * 13 + Math.floor(p * 26) * 3, 40, 5), c, .55); poly(star(B[0], B[1], 38 * z * b[2] * (1 - q * .4), 9, s + i), c, '#000', 5); }
      }
    },
    // 电磁波：一道越来越宽的光，照到的地方烧起来
    wave(a, b, p, c, z, s) {
      const q = out(p / .34), k = p < .6 ? 1 : 1 - (p - .6) / .4, d = Math.sign(b[0] - a[0]), h = 58 * b[2] * k, x0 = a[0] + d * 22 * a[2], x = lerp(x0, b[0] + d * 130, q), y = lerp(a[1], b[1], q);
      if (k > 0) {
        for (const [m, f] of [[1.22, '#000'], [1, c], [.52, '#fff']]) poly([[x0, a[1] - 9 * m * k], [x, y - h * m * q], [x, y + h * m * q], [x0, a[1] + 9 * m * k]], f);
        for (let i = 0; i < 6; i++) { const t = (i / 6 + p * 2.4) % 1, xx = lerp(x0, x, t), yy = lerp(a[1], y, t), hh = lerp(9, h * q, t) * .92; g.beginPath(); g.moveTo(xx, yy - hh); g.quadraticCurveTo(xx + d * hh * .7, yy, xx, yy + hh); g.strokeStyle = '#000'; g.lineWidth = 3 * k; g.stroke(); }
      }
      boom(b[0], b[1], 80 * z * b[2], (p - .3) / .7, '#FF8A1E', s);
    },
    // 共振：一圈圈吼声推过去，对手从里面裂开
    sonic(a, b, p, c, z, s) {
      const an = b[0] > a[0] ? 0 : Math.PI, D = Math.hypot(b[0] - a[0], b[1] - a[1]) + 40;
      for (let i = 0; i < 7; i++) { const q = p * 1.75 - i * .12; if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q ** 3; for (const [w, f] of [[15, '#000'], [7, i % 2 ? '#fff' : c]]) { g.beginPath(); g.arc(a[0], a[1], lerp(24, D, q), an - .52, an + .52); g.strokeStyle = f; g.lineWidth = w; g.stroke(); } g.globalAlpha = 1; }
      const u = (p - .34) / .66, R = rng(s); if (u > 0) { g.globalAlpha = 1 - u ** 4; for (let i = 0; i < 10; i++) { const e = spin(b[0], b[1], (46 + R() * 54) * b[2] * out(u * 2.4), i / 10 * TAU + R() * .5), P = fork(b, e, s + i * 7, 30, 5); line(P, '#000', 10); line(P, '#fff', 4); } g.globalAlpha = 1; }
    },
    // 雷速：人变成一道雷，在对手身上来回穿
    blink(a, b, p, c, z, s) {
      const R = rng(s), N = 7; let from = [a[0], a[1]];
      for (let i = 0; i < N; i++) {
        const an = i * 2.4 + R() * .8, to = spin(b[0], b[1], (78 + R() * 30) * b[2], an), q = (p - i * .1) / .36;
        if (q > 0 && q < 1) { const h = Math.min(1, q * 3.2), t = Math.max(0, (q - .45) / .55), at = k => [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; jolt(fork(at(t), at(h), s + i * 17 + Math.floor(p * 28) * 5, 18, 5), c, 1.1 * (1 - t)); if (h === 1) { const [x, y] = spin(b[0], b[1], 26 * b[2], an + 1); poly(star(x, y, 24 * (1 - t) * b[2], 8, s + i), '#fff', '#000', 5); } }
        from = to;
      }
    },
    // 磁暴：从身上往外推开一圈一圈，把对手的咒力从身上刮下来
    storm(a, b, p, c, z, s) {
      const M = Math.hypot(W, H) * .8;
      for (let i = 0; i < 6; i++) { const q = p * 1.5 - i * .1; if (q <= 0 || q >= 1) continue; const e = M * out(q); g.globalAlpha = 1 - q ** 2; for (const [w, f] of [[16, '#000'], [8, i % 2 ? '#fff' : c]]) { g.beginPath(); for (let k = 0; k < 56; k++) { const an = k / 56 * TAU, j = e * (1 + .06 * Math.sin(k * 1.57 + i * 2 + Math.floor(p * 24))); g.lineTo(a[0] + Math.cos(an) * j, a[1] + Math.sin(an) * j * .72); } g.closePath(); g.lineJoin = 'miter'; g.strokeStyle = f; g.lineWidth = w * (1 - q * .6); g.stroke(); } g.globalAlpha = 1; }
      const u = (p - .25) / .75, R = rng(s); if (u > 0) { g.globalAlpha = 1 - u ** 2; for (let i = 0; i < 30; i++) { const l = (4 + R() * 9) * b[2], [x, y] = spin(b[0], b[1], (34 + R() * 130 * out(u)) * b[2], R() * TAU); g.fillStyle = '#000'; g.fillRect(x - l / 2 - 2, y - l / 2 - 2, l + 4, l + 4); g.fillStyle = i % 3 ? '#4F7BFF' : '#fff'; g.fillRect(x - l / 2, y - l / 2, l, l); } g.globalAlpha = 1; }
    },
    // 万雷：先在四处乱劈，再一起落到对手头上
    rain(a, b, p, c, z, s) {
      const R = rng(s), n = Math.floor(p * 26); g.globalAlpha = .62 * Math.min(1, p * 8) * (1 - p ** 4); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (let i = 0; i < 13; i++) { const x = R() * W, y = H * (.5 + R() * .4), q = (p - R() * .4) / .24; if (q > 0 && q < 1) jolt(fork([x, -20], [lerp(x, b[0], .3), y], s + n * 5 + i * 19, 70, 9), c, .9 * (1 - q)); }
      if (p > .36 && p < .9) for (let i = 0; i < 5; i++) jolt(fork([b[0] + (i - 2) * 58, -20], [b[0] + (i - 2) * 6, b[1]], s + n * 11 + i * 23, 80, 9), c, (i === 2 ? 2.2 : 1.1) * (1 - (p - .36) / .54));
      white(p > .36 && p < .46 ? .8 : 0); boom(b[0], b[1], 118 * z * b[2], (p - .38) / .62, c, s); ring(b[0], b[1], 240 * b[2] * out((p - .38) / .62), 16 * (1 - p), '#fff', p > .38 ? 1 - p : 0);
    },
    // 变身：天黑下来，一柱雷砸在自己身上
    amber(a, b, p, c, z, s) {
      const n = Math.floor(p * 24), w = 58 * a[2] * z * (1 - (p / .6) ** 3); g.globalAlpha = .6 * Math.min(1, p * 7) * (1 - p ** 5); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      if (p < .6) { for (const [m, f] of [[1.45, '#000'], [1.2, c], [.62, '#fff']]) poly([[a[0] - w * m * .55, -10], [a[0] + w * m * .55, -10], [a[0] + w * m, a[1] + 20], [a[0], a[1] + 20 + w * m * .7], [a[0] - w * m, a[1] + 20]], f); for (let i = 0; i < 5; i++) jolt(fork([a[0] + (i - 2) * 82, -20], [a[0] + (i - 2) * 30 * a[2], a[1] + 34], s + n * 7 + i * 29, 74, 8), c, 1 - p); }
      white(p < .08 ? .85 : 0); for (let i = 0; i < 3; i++) ring(a[0], a[1], 210 * a[2] * z * out(p * 1.3 - i * .16), 13 * (1 - p), i % 2 ? '#fff' : c, p * 1.3 > i * .16 ? 1 - p : 0);
      const u = (p - .3) / .7; if (u > 0) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + s, q = [spin(a[0], a[1], 50 * a[2], an), spin(a[0], a[1], (74 + 60 * out(u)) * a[2], an + .2)]; jolt(fork(...q, s + n * 3 + i * 11, 30, 5), c, .75 * (1 - u)); }
    },
    // 赤鳞跃动：血从四面八方涌进眼睛，外面长出一圈鳞
    scale(a, b, p, c, z, s) {
      c = c || '#FF3B4E'; g.globalAlpha = .45 * Math.min(1, p * 7) * (1 - p ** 4); g.fillStyle = '#1A0006'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + s % 5, q = Math.min(1, p * 2.4 - i * .05); if (q <= 0) continue; const P = fork(spin(a[0], a[1], 240 * a[2], an), spin(a[0], a[1], (240 - 186 * out(q)) * a[2], an + .25), s + i * 7, 46, 7), w = 1 - Math.max(0, p - .55) / .45; if (w > .05) { line(P, '#000', 13 * w); line(P, c, 7 * w); } }
      const u = (p - .34) / .66; if (u > 0) { for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, [x, y] = spin(a[0], a[1], (58 + 52 * out(u)) * a[2], an), m = 15 * (1 - u) * a[2]; g.save(); g.translate(x, y); g.rotate(an + Math.PI / 4); g.fillStyle = '#000'; g.fillRect(-m - 3, -m - 3, 2 * m + 6, 2 * m + 6); g.fillStyle = i % 2 ? c : '#FFB3BB'; g.fillRect(-m, -m, 2 * m, 2 * m); g.restore(); } ring(a[0], a[1], 190 * a[2] * out(u), 12 * (1 - u), c, 1 - u); }
    },
    // 打中以后留在身上的那点电
    spark(a, b, p, c, z, s) { const n = Math.floor(p * 14); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + n * 1.7 + s % 7; jolt(fork(spin(b[0], b[1], 40 * b[2], an), spin(b[0], b[1], (62 + (i * n % 3) * 8) * b[2], an + .7), s + n * 5 + i * 7, 26, 4), c, .62 * (1 - p)); } },
    // 电麻：满身的电从一头窜到另一头
    shock(a, b, p, c, z, s) { const n = Math.floor(p * 16), R = rng(s + n * 13); for (let i = 0; i < 6; i++) { const an = R() * TAU, l = 66 * b[2]; jolt(fork(spin(b[0], b[1], l, an), spin(b[0], b[1], l, an + 2.4 + R() * 1.4), s + n * 7 + i * 5, 54, 7), i % 2 ? '#fff' : c, 1.05 * (1 - p ** 3)); } ring(b[0], b[1], 72 * b[2], 5, n % 2 ? '#fff' : c, 1 - p); },
    // 追雷：斜着从天上补的一道
    chase(a, b, p, c, z, s) { const n = Math.floor(p * 22), x = b[0] - Math.sign(b[0] - a[0]) * 90; if (p < .7) jolt(fork([x, -20], [b[0], b[1]], s + n * 7, 60, 8), c, 1.2 * (1 - p)); boom(b[0], b[1], 48 * b[2], (p - .1) / .9, '#fff', s); },
    burn(a, b, p, c, z, s) { const R = rng(s); for (let i = 0; i < 18; i++) { const d = R() * .4, x = b[0] + (R() - .5) * 104 * b[2], h = (24 + R() * 40) * b[2], q = (p - d) / (1 - d); if (q <= 0) continue; const y = b[1] + 46 * b[2] - q * (50 + h), w = (9 + h * .16) * (1 - q), t = Math.sin(q * 9 + i) * 7; poly([[x - w, y], [x + t, y - h * (1 - q * .4)], [x + w, y], [x, y + w]], i % 3 ? c || '#FF8A1E' : '#fff', '#000', 5 * (1 - q)); } },
    // 开：先拉弓，一支火箭飞过去，落地以后烧成一片
    fire(a, b, p, c, z, s) {
      const d = Math.sign(b[0] - a[0]) || 1, dx = b[0] - a[0], dy = b[1] - a[1], an = Math.atan2(dy, dx), w = b[2];
      if (p < .34) {
        const q = out(p / .3), k = a[2] * 1.15, x = a[0] + d * 30 * k, y = a[1]; g.save(); g.translate(x, y); g.rotate(an);
        for (const [l, f] of [[15, '#000'], [8, '#FF7A1E'], [3, '#FFE9A8']]) { g.beginPath(); g.arc(-12 * k, 0, 52 * k, -1.15, 1.15); g.strokeStyle = f; g.lineWidth = l; g.stroke(); }
        for (const [l, f] of [[7, '#000'], [2.4, '#FFE9A8']]) line([[10 * k, -47 * k], [(6 - 46 * q) * k, 0], [10 * k, 47 * k]], f, l);
        for (const [l, f] of [[17, '#000'], [10, '#FF7A1E'], [4, '#fff']]) line([[(6 - 46 * q) * k, 0], [58 * k, 0]], f, l); poly(star(58 * k, 0, (16 + 12 * q) * k, 9, s + Math.floor(p * 40)), '#FF7A1E', '#000', 5); g.restore();
      } else if (p < .48) {
        const q = (p - .34) / .14, h = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], t = [lerp(a[0], b[0], Math.max(0, q - .5)), lerp(a[1], b[1], Math.max(0, q - .5))]; line([t, h], '#000', 30 * w); line([t, h], '#FF7A1E', 20 * w); line([t, h], '#fff', 7 * w); poly(star(h[0], h[1], 34 * w, 9, s + Math.floor(p * 60)), '#FFB03A', '#000', 5);
      }
      const u = (p - .47) / .53; if (u <= 0) return;
      g.globalAlpha = .5 * (1 - u); g.fillStyle = '#FF4A12'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; boom(b[0], b[1], 128 * z * w, u, '#FF7A1E', s); ring(b[0], b[1], 210 * w * out(u), 15 * (1 - u), '#FFD27A', 1 - u);
      const R = rng(s + 9); for (let i = 0; i < 30; i++) { const o = R() * .45, q = (u - o) / (1 - o), x = b[0] + (R() - .5) * 230 * w, h = (46 + R() * 86) * w; if (q <= 0) continue; const y = b[1] + 62 * w - q * h * .7, m = (12 + h * .17) * (1 - q), t = Math.sin(q * 9 + i) * 9; poly([[x - m, y], [x + t, y - h * (1 - q * .35)], [x + m, y], [x, y + m]], i % 3 ? (i % 2 ? '#FF7A1E' : '#FF3B12') : '#FFE9A8', '#000', 5 * (1 - q)); }
    },
    tick(a, b, p, c, z, s) { const R = rng(s); if (p < .5) for (let i = 0; i < 22; i++) { const an = R() * TAU, q = Math.min(1, p / .5 + R() * .2), d1 = Math.hypot(W, H) * .6 * (1 - q), d2 = d1 + 60 + R() * 70, w = 1.5 + R() * 3; poly([[b[0] + Math.cos(an) * d1, b[1] + Math.sin(an) * d1], [b[0] + Math.cos(an + w * .006) * d2, b[1] + Math.sin(an + w * .006) * d2], [b[0] + Math.cos(an - w * .006) * d2, b[1] + Math.sin(an - w * .006) * d2]], '#fff'); } boom(b[0], b[1], 60 * z * b[2], (p - .4) / .6, c || '#F6F2E6', s); },
  };
  function frame(now) {
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); live = live.filter(o => now - o.t0 < o.ms); const was = dim; dim = new Map();
    for (const o of live) { cur = o; g.save(); side = o.a[0] > W * .6 ? '#FF3B30' : '#A9BBFF'; try { DRAW[o.kind](o.a, o.b, Math.max(0, (now - o.t0) / o.ms), o.c, o.z, o.s, o.x); } catch (err) { o.ms = 0; console.error(o.kind, err); } g.restore(); } // 某一招画坏了只丢掉那一招，别把后面的一起卡住
    cur = null; for (const id of was.keys()) if (!dim.has(id) && $(id)) $(id).style.opacity = ''; for (const [id, v] of dim) if ($(id)) $(id).style.opacity = 1 - v;
    raf = live.length ? requestAnimationFrame(frame) : 0; if (!raf) $('fx').hidden = true;
  }
  return {
    size() { const s = $('stage'), cv = $('fx'), w = s.clientWidth, h = s.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; k = Math.min(1.5, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g = cv.getContext('2d'); },
    // kind 是打法，from 和 to 是哪只眼睛打哪只眼睛，c 是颜色，z 是轻重
    play(kind, from, to, c, z = 1, ms = 620, x) { if (calm.matches || !DRAW[kind]) return; this.size(); if (!W) return; const a = at(from), b = at(to); $('fx').hidden = false; live.push({ kind, from, to, a, b, c, z, x, s: seed = seed * 16807 % 2147483647, t0: performance.now(), ms }); if (!raf) raf = requestAnimationFrame(frame); },
    stop() { live = []; },
    // 头像从界面那边拿，warm 是提前把图读进来
    set face(fn) { face = fn; }, warm(id) { picOf(id); },
    DRAW,
    // 各家术式的特效写在 artfx.js 里，用的是同一套画笔。hide 是画的时候先把场上那张头像藏起来，0 是出手的 1 是挨打的
    tools: { TAU, out, lerp, rng, seg, poly, star, boom, ring, dash, zig, line, fork, jolt, white, spin, beast, tape, slash, splat, rays, puff, crack, pool, night, aim, lunge, picOf, hide(i, v = 1) { if (!cur || v <= 0) return; if (cur.hide) return cur.hide(i, v); const id = i ? cur.to : cur.from; dim.set(id, Math.min(1, Math.max(v, dim.get(id) || 0))); }, get g() { return g; }, get W() { return W; }, get H() { return H; } },
    // 把某一帧画到别的画布上，做预览图用
    paint(ctx, w, h, kind, a, b, p, c, z, s, x, hide = () => {}) { const old = [g, W, H, side, cur]; g = ctx; W = w; H = h; cur = { hide }; g.save(); try { DRAW[kind](a, b, p, c, z, s, x); } finally { g.restore(); [g, W, H, side, cur] = old; } },
  };
})();
